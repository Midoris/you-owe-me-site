import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const html = readFileSync(new URL("../compare/best-way-to-track-ious-between-people/index.html", import.meta.url), "utf8");
const controller = readFileSync(new URL("./best-way-ious-copy.js", import.meta.url), "utf8");
const selector = '[data-copy-text-target="simple-iou-template"]';

function runtime(options = {}) {
  const env = pageRuntime(html, options);
  env.button = env.query(selector);
  env.target = env.query("#simple-iou-template");
  env.status = env.query("[data-copy-status]");
  env.copy = () => env.click(selector);
  env.run(controller);
  return env;
}

async function flushPromises() {
  for (let index = 0; index < 15; index += 1) await Promise.resolve();
}

await test("the readable template remains available while uninitialized or failed setup keeps Copy hidden", () => {
  const env = pageRuntime(html);
  assert.equal(env.query(selector).hidden, true);
  assert.match(env.query("#simple-iou-template").textContent, /Borrower name.*lender name/);
  env.document.addEventListener = () => { throw Error("Setup failed"); };
  assert.throws(() => env.run(controller), /Setup failed/);
  assert.equal(env.query(selector).hidden, true);
});

await test("each native success copies exactly the visible record and resets to the original label after repeat clicks", async () => {
  const env = runtime();
  assert.equal(env.button.hidden, false);
  await env.copy();
  await env.copy();
  assert.deepEqual(env.copied, [env.target.textContent.trim(), env.target.textContent.trim()]);
  assert.equal(env.button.textContent, "Copied");
  assert.equal(env.status.textContent, "Copied.");
  for (const callback of env.timers) callback();
  assert.equal(env.button.textContent, "Copy text");
  assert.equal(env.status.textContent, "");
  assert.equal(env.events.length, 0);
});

await test("synchronous native throws and asynchronous denial focus the actual text with persistent truthful feedback", async () => {
  for (const synchronous of [false, true]) {
    const env = runtime({ clipboardFails: true });
    if (synchronous) env.window.navigator.clipboard.writeText = () => { throw Error("Denied"); };
    await env.copy();
    assert.equal(env.copied.length, 0);
    assert.equal(env.selections.at(-1), env.target);
    assert.equal(env.document.activeElement, env.target);
    assert.equal(env.button.textContent, "Copy text");
    assert.equal(env.status.textContent, "Copy did not work. Select the text and copy it manually.");
    assert.equal(env.events.length, 0);
  }
});

await test("missing Clipboard API uses the real legacy result, cleans temporary text, and restores successful focus", async () => {
  for (const outcome of ["success", "false", "throw", "select-throw"]) {
    const env = runtime();
    env.window.navigator.clipboard = undefined;
    env.button.focus();
    if (outcome === "select-throw") {
      const createElement = env.document.createElement;
      env.document.createElement = (tag) => {
        const node = createElement(tag);
        if (tag === "textarea") node.select = () => { throw Error("Selection denied"); };
        return node;
      };
    }
    const removeChild = env.document.body.removeChild.bind(env.document.body);
    env.document.body.removeChild = (node) => {
      if (env.document.activeElement === node) env.document.activeElement = env.document.body;
      return removeChild(node);
    };
    env.document.execCommand = () => {
      if (outcome === "throw") throw Error("Copy denied");
      if (outcome === "success") env.copied.push(env.document.querySelector("textarea[readonly]").value);
      return outcome === "success";
    };
    await env.copy();
    assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
    if (outcome === "success") {
      assert.equal(env.copied.at(-1), env.target.textContent.trim());
      assert.equal(env.document.activeElement, env.button);
      assert.equal(env.status.textContent, "Copied.");
    } else {
      assert.equal(env.copied.length, 0);
      assert.equal(env.document.activeElement, env.target);
      assert.match(env.status.textContent, /copy it manually/);
    }
  }
});

await test("an older pending completion cannot overwrite a newer failure or select its text", async () => {
  for (const olderOutcome of ["resolve", "reject"]) {
    const env = runtime();
    const requests = [];
    env.window.navigator.clipboard.writeText = () => new Promise((resolve, reject) => requests.push({ resolve, reject }));
    await env.copy();
    await env.copy();
    requests[1].reject(Error("Current denial"));
    await flushPromises();
    const selections = env.selections.length;
    requests[0][olderOutcome](olderOutcome === "resolve" ? undefined : Error("Old denial"));
    await flushPromises();
    assert.equal(env.button.textContent, "Copy text");
    assert.match(env.status.textContent, /copy it manually/);
    assert.equal(env.selections.length, selections);
    assert.equal(env.events.length, 0);
  }
});

await test("old success timers cannot erase a later manual-copy failure", async () => {
  const env = runtime();
  await env.copy();
  const previousTimers = [...env.timers];
  env.window.navigator.clipboard.writeText = () => Promise.reject(Error("Denied"));
  await env.copy();
  for (const callback of previousTimers) callback();
  assert.equal(env.button.textContent, "Copy text");
  assert.match(env.status.textContent, /copy it manually/);
});

await test("changed or replaced text suppresses a pending success claim", async () => {
  for (const change of ["text", "replacement"]) {
    const env = runtime();
    let resolve;
    env.window.navigator.clipboard.writeText = () => new Promise((done) => { resolve = done; });
    await env.copy();
    if (change === "text") env.target.textContent = "A different record.";
    else {
      const replacement = env.document.createElement("pre");
      replacement.id = "simple-iou-template";
      replacement.textContent = env.target.textContent;
      env.target.parentNode.appendChild(replacement);
      env.target.parentNode.removeChild(env.target);
    }
    resolve();
    await flushPromises();
    assert.equal(env.button.textContent, "Copy text");
    assert.equal(env.status.textContent, "");
  }
});

await test("selection errors retain visible text and manual instructions without falsely claiming selection", async () => {
  const env = runtime({ clipboardFails: true });
  env.document.createRange = () => { throw Error("Range unavailable"); };
  await env.copy();
  assert.equal(env.document.activeElement, env.target);
  assert.equal(env.status.textContent, "Copy did not work. Select the text and copy it manually.");
  assert.equal(env.events.length, 0);
});

await test("an explicit native false result cannot claim a successful copy", async () => {
  for (const asynchronous of [false, true]) {
    const env = runtime();
    env.window.navigator.clipboard.writeText = () => asynchronous ? Promise.resolve(false) : false;
    await env.copy();
    assert.equal(env.button.textContent, "Copy text");
    assert.equal(env.copied.length, 0);
    assert.equal(env.document.activeElement, env.target);
    assert.match(env.status.textContent, /copy it manually/);
    assert.equal(env.events.length, 0);
  }
});
