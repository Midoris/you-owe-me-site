import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const html = read("blog/how-to-split-rent-utilities-and-groceries-with-roommates/index.html");
const controller = read("scripts/roommate-splitting-guide.js");
const targets = [
  "roommate-bill-agreement-template",
  "friendly-monthly-summary",
  "one-roommate-paid-first",
  "partial-repayment-included",
  "move-out-settle-up",
];
const firstMessage = targets[1];
const secondMessage = targets[2];
const eventName = "youoweme:roommate-splitting-copy";
const copyEvents = (env) => env.events.filter((event) => event.type === eventName);

async function flushPromises() {
  for (let index = 0; index < 15; index += 1) await Promise.resolve();
}

function copyRuntime(options = {}) {
  const env = pageRuntime(html, options);
  env.run(controller);
  env.copy = (target) => env.click(`[data-copy-target="${target}"]`);
  env.target = (id) => env.query("#" + id);
  env.button = (id) => env.query(`[data-copy-target="${id}"]`);
  env.status = (id) => env.button(id).closest("[data-copy-scope]").querySelector("[data-copy-status]");
  return env;
}

await test("five static Copy controls are hidden without initialization and keep manually readable text", () => {
  const env = pageRuntime(html);
  const buttons = env.document.querySelectorAll(".rms-copy-button[data-copy-target]");
  assert.equal(buttons.length, 5);
  for (const button of buttons) {
    assert.equal(button.hidden, true);
    const target = env.query("#" + button.getAttribute("data-copy-target"));
    assert.ok(target.textContent.trim().length > 80);
    assert.equal(target.getAttribute("tabindex"), "-1");
  }
  env.document.addEventListener = () => { throw Error("Handler setup failed"); };
  assert.throws(() => env.run(controller), /Handler setup failed/);
  for (const button of buttons) assert.equal(button.hidden, true);
});

await test("successful setup enables all five exact copy jobs with the existing event contract", async () => {
  const env = copyRuntime();
  for (const targetId of targets) {
    assert.equal(env.button(targetId).hidden, false);
    const expectedText = env.target(targetId).textContent.trim();
    await env.copy(targetId);
    assert.equal(env.copied.at(-1), expectedText);
    assert.equal(env.button(targetId).textContent, "Copied");
    assert.deepEqual(copyEvents(env).at(-1), {
      type: eventName,
      detail: { page: "roommate_splitting_guide", target: targetId },
    });
    assert.doesNotMatch(JSON.stringify(copyEvents(env).at(-1)), /Here’s|remaining amount|amount received|rent|groceries|summary\]/);
  }
});

await test("secure contexts with a missing Clipboard write method use the actual legacy outcome", async () => {
  for (const succeeds of [true, false]) {
    const env = copyRuntime();
    env.window.navigator.clipboard = {};
    env.document.execCommand = () => {
      if (succeeds) env.copied.push(env.query("textarea[readonly]").value);
      return succeeds;
    };
    await env.copy(firstMessage);
    assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
    assert.equal(copyEvents(env).length, succeeds ? 1 : 0);
    if (succeeds) assert.equal(env.copied[0], env.target(firstMessage).textContent.trim());
    else {
      assert.equal(env.selections.at(-1), env.target(firstMessage));
      assert.match(env.status(firstMessage).textContent, /copy it manually/);
    }
  }
});

await test("native synchronous throws and rejected promises select the actual target with truthful feedback", async () => {
  for (const synchronous of [false, true]) {
    const env = copyRuntime({ clipboardFails: true });
    if (synchronous) env.window.navigator.clipboard.writeText = () => { throw Error("Native copy denied"); };
    await env.copy("roommate-bill-agreement-template");
    assert.equal(env.copied.length, 0);
    assert.equal(copyEvents(env).length, 0);
    assert.equal(env.selections.at(-1), env.target("roommate-bill-agreement-template"));
    assert.equal(env.document.activeElement, env.target("roommate-bill-agreement-template"));
    assert.equal(env.status("roommate-bill-agreement-template").textContent, "Copy did not work. Select the text and copy it manually.");
  }
});

await test("legacy false returns, exceptions and selection failures clean temporary DOM and never emit success", async () => {
  for (const outcome of ["false", "throw", "select-throw"]) {
    const env = copyRuntime();
    env.window.navigator.clipboard = undefined;
    if (outcome === "select-throw") {
      const createElement = env.document.createElement;
      env.document.createElement = (tag) => {
        const node = createElement(tag);
        if (tag === "textarea") node.select = () => { throw Error("Selection denied"); };
        return node;
      };
    }
    env.document.execCommand = () => {
      if (outcome === "throw") throw Error("Copy denied");
      return false;
    };
    await env.copy(secondMessage);
    assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
    assert.equal(copyEvents(env).length, 0);
    assert.equal(env.selections.at(-1), env.target(secondMessage));
    assert.match(env.status(secondMessage).textContent, /copy it manually/);
  }
});

await test("legacy focus restoration is decided before removing the focused textarea", async () => {
  const env = copyRuntime();
  env.window.navigator.clipboard = undefined;
  const button = env.button(firstMessage);
  button.focus();
  const createElement = env.document.createElement;
  env.document.createElement = (tag) => {
    const node = createElement(tag);
    if (tag === "textarea") node.select = () => node.focus();
    return node;
  };
  const removeChild = env.document.body.removeChild.bind(env.document.body);
  env.document.body.removeChild = (node) => {
    if (env.document.activeElement === node) env.document.activeElement = env.document.body;
    return removeChild(node);
  };
  env.document.execCommand = () => true;
  await env.copy(firstMessage);
  assert.equal(env.document.activeElement, button);
  assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
  assert.equal(copyEvents(env).length, 1);
});

await test("a legacy operation that intentionally moves focus does not have that focus overwritten", async () => {
  const env = copyRuntime();
  env.window.navigator.clipboard = undefined;
  const elsewhere = env.document.querySelectorAll('a').find((link) => link.getAttribute('href') === '#rent-title');
  env.document.execCommand = () => { elsewhere.focus(); return true; };
  await env.copy(firstMessage);
  assert.equal(env.document.activeElement, elsewhere);
});

await test("an older completion in the same status scope cannot label its button or count as success", async () => {
  for (const oldOutcome of ["resolve", "reject"]) {
    const env = copyRuntime();
    const requests = [];
    env.window.navigator.clipboard.writeText = (text) => new Promise((resolve, reject) => {
      requests.push({ text, resolve, reject });
    });
    await env.copy(firstMessage);
    await env.copy(secondMessage);
    requests[1].resolve();
    await flushPromises();
    requests[0][oldOutcome](oldOutcome === "resolve" ? undefined : Error("Old denial"));
    await flushPromises();
    assert.deepEqual(copyEvents(env).map((event) => event.detail.target), [secondMessage]);
    assert.equal(env.button(firstMessage).textContent, "Copy text");
    assert.equal(env.button(secondMessage).textContent, "Copied");
    assert.equal(env.status(secondMessage).textContent, "Copied.");
    assert.equal(env.selections.length, 0);
  }
});

await test("repeated requests for the same target keep only the newest completion", async () => {
  const env = copyRuntime();
  const requests = [];
  env.window.navigator.clipboard.writeText = () => new Promise((resolve, reject) => requests.push({ resolve, reject }));
  await env.copy(firstMessage);
  await env.copy(firstMessage);
  requests[1].reject(Error("Current denial"));
  await flushPromises();
  requests[0].resolve();
  await flushPromises();
  assert.equal(copyEvents(env).length, 0);
  assert.match(env.status(firstMessage).textContent, /copy it manually/);
  assert.equal(env.button(firstMessage).textContent, "Copy text");
});

await test("old status and button timers cannot erase newer manual-copy feedback", async () => {
  const env = copyRuntime();
  await env.copy(firstMessage);
  const oldTimers = [...env.timers];
  env.window.navigator.clipboard.writeText = () => Promise.reject(Error("Current denial"));
  await env.copy(secondMessage);
  for (const callback of oldTimers) callback();
  assert.match(env.status(secondMessage).textContent, /copy it manually/);
  assert.equal(env.button(secondMessage).textContent, "Copy text");
});

await test("a pending copy cannot claim the success of content that changed or was replaced", async () => {
  for (const change of ["text", "replacement"]) {
    const env = copyRuntime();
    let resolve;
    env.window.navigator.clipboard.writeText = () => new Promise((done) => { resolve = done; });
    await env.copy(firstMessage);
    const original = env.target(firstMessage);
    if (change === "text") original.textContent = "Different text after Copy was requested.";
    else {
      const replacement = env.document.createElement("p");
      replacement.id = firstMessage;
      replacement.textContent = original.textContent;
      original.parentNode.appendChild(replacement);
      original.parentNode.removeChild(original);
    }
    resolve();
    await flushPromises();
    assert.equal(copyEvents(env).length, 0);
    assert.equal(env.button(firstMessage).textContent, "Copy text");
    assert.equal(env.status(firstMessage).textContent, "");
  }
});

await test("separate agreement and message scopes retain independent current feedback", async () => {
  const env = copyRuntime();
  const requests = [];
  env.window.navigator.clipboard.writeText = () => new Promise((resolve) => requests.push(resolve));
  await env.copy("roommate-bill-agreement-template");
  await env.copy(firstMessage);
  requests[1]();
  await flushPromises();
  requests[0]();
  await flushPromises();
  assert.equal(copyEvents(env).length, 2);
  assert.equal(env.status(firstMessage).textContent, "Copied.");
  assert.equal(env.status("roommate-bill-agreement-template").textContent, "Copied.");
});

await test("selection API failure leaves a visible focusable target and avoids an inaccurate selection claim", async () => {
  const env = copyRuntime({ clipboardFails: true });
  env.document.createRange = () => { throw Error("Selection API unavailable"); };
  await env.copy(firstMessage);
  assert.equal(env.document.activeElement, env.target(firstMessage));
  assert.equal(copyEvents(env).length, 0);
  assert.equal(env.status(firstMessage).textContent, "Copy did not work. Select the text and copy it manually.");
  assert.doesNotMatch(env.status(firstMessage).textContent, /is selected/);
});

await test("unregistered or disabled controls cannot emit a fabricated static target event", async () => {
  const env = copyRuntime();
  env.button(firstMessage).disabled = true;
  await env.copy(firstMessage);
  const rogue = env.document.createElement("button");
  rogue.className = "rms-copy-button";
  rogue.setAttribute("data-copy-target", "not-a-copy-job");
  env.document.body.appendChild(rogue);
  rogue.dispatchEvent({ type: "click" });
  assert.equal(copyEvents(env).length, 0);
  assert.equal(env.copied.length, 0);
});
