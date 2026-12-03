import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const html = read("tools/polite-payback-reminder-generator/index.html");
const controller = read("scripts/polite-payback-reminder-generator.js");
const ownUpdate = "Repayment update when I owe someone";
const eventType = "youoweme:payback-generator-event";
const copyEvents = (env) => env.events.filter((event) => event.detail.eventName.startsWith("payback_generator_copy_"));

async function flushPromises() {
  for (let index = 0; index < 15; index += 1) await Promise.resolve();
}

function generatorRuntime(options = {}) {
  const env = pageRuntime(html, options);
  env.window.confirm = () => options.confirm !== false;
  env.run(controller);
  env.populate = (overrides = {}) => {
    const values = {
      relationship: "Friend",
      situation: "First reminder",
      tone: "Polite",
      name: "Alex",
      amount: "$45",
      context: "dinner and tickets",
      timing: "Friday",
      remaining: "",
      partial: "",
      length: "Balanced",
      ...overrides,
    };
    env.edit("#payback-situation", values.situation, "change");
    for (const [key, value] of Object.entries(values)) {
      if (key !== "situation") env.query("#payback-" + key).value = value;
    }
  };
  env.generate = () => {
    env.submitPrevented = false;
    env.query("#payback-generator-form").dispatchEvent({
      type: "submit",
      preventDefault() { env.submitPrevented = true; },
    });
  };
  env.message = (key = "clear") => env.query(`[data-result-card="${key}"] .payback-result-message`);
  env.copy = (key = "clear") => env.click(`[data-copy-result="${key}"]`);
  return env;
}

await test("the complete form stays disabled until handlers install and failed setup leaves static help", () => {
  const before = pageRuntime(html);
  const controls = before.query("#payback-controls");
  assert.equal(controls.hasAttribute("disabled"), true);
  for (const control of before.document.querySelectorAll("#payback-generator-form input,#payback-generator-form select,#payback-generator-form button")) {
    assert.equal(control.closest("fieldset[disabled]"), controls);
  }
  assert.equal(before.query("#payback-loading-help").hidden, false);
  assert.equal(before.query('#payback-loading-help a').getAttribute("href"), "#payback-static-result-title");
  const queryAll = before.document.querySelectorAll.bind(before.document);
  before.document.querySelectorAll = (selector) => {
    if (selector === "[data-payback-event]") throw Error("Simulated setup failure");
    return queryAll(selector);
  };
  assert.throws(() => before.run(controller), /setup failure/);
  assert.equal(controls.hasAttribute("disabled"), true);
  assert.equal(before.query("#payback-loading-help").hidden, false);

  const installed = generatorRuntime();
  assert.equal(installed.query("#payback-controls").hasAttribute("disabled"), false);
  assert.equal(installed.query("#payback-loading-help").hidden, true);
  installed.generate();
  assert.equal(installed.submitPrevented, true);
});

await test("all 300 relationship, situation and tone combinations retain three usable drafts", () => {
  const relationships = ["Friend", "Family member", "Partner", "Roommate", "Client", "Other"];
  const tones = ["Friendly", "Polite", "Direct", "Firm", "Apologetic / reassuring"];
  const env = generatorRuntime();
  const situations = env.query("#payback-situation").querySelectorAll("option").map((option) => option.value);
  assert.equal(situations.length, 10);
  for (const relationship of relationships) {
    for (const situation of situations) {
      for (const tone of tones) {
        env.populate({ relationship, situation, tone, partial: "$20", remaining: "$25" });
        env.generate();
        assert.equal(env.document.querySelectorAll("[data-result-card]").length, 3);
        for (const key of ["short", "clear", "context"]) {
          assert.ok(env.message(key).textContent.length > 40);
          assert.doesNotMatch(env.message(key).textContent, /undefined|NaN|Infinity|<script>/);
        }
      }
    }
  }
});

await test("borrower updates never invent a payment date from a tone default", () => {
  for (const tone of ["Friendly", "Polite", "Direct", "Firm", "Apologetic / reassuring"]) {
    const env = generatorRuntime();
    env.populate({ situation: ownUpdate, tone, timing: "", partial: "$25", remaining: "$50", amount: "$75", context: "groceries" });
    env.generate();
    for (const key of ["short", "clear", "context"]) {
      assert.match(env.message(key).textContent, /I can send \$25 now/);
      assert.match(env.message(key).textContent, /cannot confirm a date for the rest yet/);
      assert.doesNotMatch(env.message(key).textContent, /this week|as soon as possible|when you have a moment|by Friday/);
    }
    env.edit("#payback-timing", "Friday");
    env.generate();
    assert.match(env.message().textContent, /remaining \$50 by Friday/);
  }
});

await test("every optional borrower amount combination remains honest with timing blank", () => {
  for (const [partial, remaining] of [["", ""], ["$20", ""], ["", "$25"], ["$20", "$25"]]) {
    const env = generatorRuntime();
    env.populate({ situation: ownUpdate, timing: "", partial, remaining });
    env.generate();
    for (const key of ["short", "clear", "context"]) {
      assert.match(env.message(key).textContent, /cannot confirm/i);
      assert.doesNotMatch(env.message(key).textContent, /I will send|by this week|as soon as possible/);
    }
  }
});

await test("situation-specific amount and timing drafts restore without reversing their meaning", () => {
  const env = generatorRuntime();
  env.populate({ amount: "$45", timing: "Requested Friday" });
  env.edit("#payback-situation", ownUpdate, "change");
  assert.equal(env.query("#payback-amount").value, "");
  assert.equal(env.query("#payback-timing").value, "");
  assert.equal(env.query('label[for="payback-partial"]').textContent, "Amount I can send now (optional)");
  assert.equal(env.query('label[for="payback-timing"]').textContent, "Date I can repay the rest (optional)");
  env.edit("#payback-amount", "$75");
  env.edit("#payback-timing", "My Monday");
  env.edit("#payback-partial", "$25");
  env.edit("#payback-remaining", "$50");
  env.edit("#payback-situation", "Promised date was missed", "change");
  assert.equal(env.query("#payback-timing").value, "");
  assert.equal(env.query('label[for="payback-timing"]').textContent, "Date they missed (optional)");
  env.edit("#payback-timing", "by Last Tuesday");
  env.generate();
  assert.match(env.message().textContent, /Since Last Tuesday has passed/);
  assert.doesNotMatch(env.message().textContent, /Since by Last Tuesday/);
  env.edit("#payback-situation", "First reminder", "change");
  assert.equal(env.query("#payback-amount").value, "$45");
  assert.equal(env.query("#payback-timing").value, "Requested Friday");
  env.edit("#payback-situation", ownUpdate, "change");
  assert.equal(env.query("#payback-amount").value, "$75");
  assert.equal(env.query("#payback-timing").value, "My Monday");
  assert.equal(env.query("#payback-partial").value, "$25");
  assert.equal(env.query("#payback-remaining").value, "$50");
});

await test("partial repayments use the received and remaining text without performing math", () => {
  const env = generatorRuntime();
  env.populate({ situation: "Partial repayment received", amount: "$999", partial: "EUR 3", remaining: "USD 25" });
  env.generate();
  assert.equal(env.query("[data-main-amount]").hidden, true);
  assert.equal(env.query('label[for="payback-partial"]').textContent, "Amount already received (optional)");
  assert.match(env.message().textContent, /thanks for sending EUR 3/);
  assert.match(env.message().textContent, /USD 25 remaining/);
  assert.doesNotMatch(env.message().textContent, /999|996|22/);
});

await test("all three preferred versions and borrower optional lines retain their jobs", () => {
  for (const [length, recommended] of [["Short text", "short"], ["Balanced", "clear"], ["More context", "context"]]) {
    const env = generatorRuntime();
    env.populate({ situation: ownUpdate, length });
    env.query("#payback-timing-hard").checked = true;
    env.query("#payback-statement").checked = true;
    env.generate();
    assert.ok(env.query(`[data-result-card="${recommended}"]`).className.includes("is-recommended"));
    assert.match(env.message("context").textContent, /talk this through/);
    assert.match(env.message("context").textContent, /my record of what remains/);
  }
});

await test("edits, mode changes and loading a sample immediately invalidate old drafts", async () => {
  for (const change of ["input", "mode", "example"]) {
    const env = generatorRuntime();
    env.populate();
    env.generate();
    if (change === "input") env.edit("#payback-amount", "$70");
    else if (change === "mode") env.edit("#payback-situation", ownUpdate, "change");
    else await env.click('[data-action="use-example"]');
    assert.equal(env.query("#payback-results").hidden, true);
    assert.equal(env.document.querySelectorAll("[data-copy-result]").length, 0);
    assert.equal(copyEvents(env).length, 0);
  }
});

await test("Cancel loading a sample protects current details and other cached situations", async () => {
  const env = generatorRuntime({ confirm: false });
  env.populate({ name: "", context: "", amount: "$45", timing: "" });
  env.edit("#payback-situation", ownUpdate, "change");
  await env.click('[data-action="use-example"]');
  assert.equal(env.query("#payback-situation").value, ownUpdate);
  env.edit("#payback-situation", "First reminder", "change");
  assert.equal(env.query("#payback-amount").value, "$45");
  assert.equal(env.events.filter((event) => event.detail.eventName === "payback_generator_use_example").length, 0);
});

await test("loaded and edited samples remain explicitly fictional until Clear fields", async () => {
  const env = generatorRuntime();
  await env.click('[data-action="use-example"]');
  env.generate();
  assert.match(env.message().textContent, /^\[Fictional example\]/);
  env.edit("#payback-name", "Different name");
  env.generate();
  assert.match(env.message().textContent, /^\[Edited fictional example\]/);
  await env.click('[data-action="clear-fields"]');
  assert.equal(env.query("#payback-results").hidden, true);
  assert.equal(env.query("#payback-name").value, "");
  assert.equal(env.query("#payback-amount").value, "");
  assert.equal(env.document.activeElement, env.query("#payback-situation"));
  env.populate();
  env.generate();
  assert.doesNotMatch(env.message().textContent, /fictional/i);
});

await test("each Copy uses its exact displayed draft and only approved categorical analytics", async () => {
  const env = generatorRuntime();
  env.populate({ name: "PRIVATE NAME", amount: "PRIVATE AMOUNT", context: "PRIVATE CONTEXT", timing: "PRIVATE TIMING" });
  env.generate();
  for (const key of ["short", "clear", "context"]) {
    const text = env.message(key).textContent;
    await env.copy(key);
    assert.equal(env.copied.at(-1), text);
    const event = copyEvents(env).at(-1);
    assert.equal(event.type, eventType);
    assert.deepEqual(event.detail, {
      eventName: "payback_generator_copy_" + key,
      relationship: "Friend",
      situation: "First reminder",
      tone: "Polite",
      preferred_version: "Balanced",
      include_timing_hard_line: true,
      include_statement_line: false,
    });
    assert.doesNotMatch(JSON.stringify(event), /PRIVATE|AMOUNT|CONTEXT|TIMING/);
  }
});

await test("legacy success, denial and selection errors clean up and report truthfully", async () => {
  for (const outcome of ["true", "false", "throw", "select-throw"]) {
    const env = generatorRuntime();
    env.populate();
    env.generate();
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
      if (outcome === "true") env.copied.push(env.query("textarea[readonly]").value);
      return outcome === "true";
    };
    await env.copy("context");
    assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
    assert.equal(copyEvents(env).length, outcome === "true" ? 1 : 0);
    if (outcome !== "true") {
      assert.match(env.query("[data-copy-status]").textContent, /manually/);
      assert.equal(env.selections.at(-1), env.message("context"));
    }
  }
});

await test("native rejection and synchronous throws select the exact requested draft", async () => {
  for (const synchronous of [false, true]) {
    const env = generatorRuntime({ clipboardFails: true });
    env.populate();
    env.generate();
    if (synchronous) env.window.navigator.clipboard.writeText = () => { throw Error("Copy denied"); };
    await env.copy("short");
    assert.equal(copyEvents(env).length, 0);
    assert.equal(env.selections.at(-1), env.message("short"));
    assert.equal(env.document.activeElement, env.message("short"));
  }
});

await test("old copy requests cannot report success after edits, examples, regeneration or clear", async () => {
  for (const change of ["input", "example", "regenerate", "clear"]) {
    for (const outcome of ["resolve", "reject"]) {
      const env = generatorRuntime();
      env.populate();
      env.generate();
      let settle;
      env.window.navigator.clipboard.writeText = () => new Promise((resolve, reject) => {
        settle = outcome === "resolve" ? resolve : reject;
      });
      await env.copy();
      if (change === "input") env.edit("#payback-name", "New name");
      else if (change === "example") await env.click('[data-action="use-example"]');
      else if (change === "regenerate") env.generate();
      else await env.click('[data-action="clear-fields"]');
      const status = env.query("[data-copy-status]").textContent;
      settle(outcome === "resolve" ? undefined : Error("Old denial"));
      await flushPromises();
      assert.equal(copyEvents(env).length, 0);
      assert.equal(env.query("[data-copy-status]").textContent, status);
      assert.equal(env.selections.length, 0);
    }
  }
});

await test("only the latest request for an output can claim success or reset its status", async () => {
  const env = generatorRuntime();
  env.populate();
  env.generate();
  const requests = [];
  env.window.navigator.clipboard.writeText = (text) => new Promise((resolve, reject) => {
    requests.push({ text, resolve, reject });
  });
  await env.copy("clear");
  await env.copy("clear");
  requests[1].resolve();
  await flushPromises();
  requests[0].reject(Error("Old request denied"));
  await flushPromises();
  assert.equal(copyEvents(env).length, 1);
  assert.equal(env.query('[data-copy-result="clear"]').textContent, "Copied");
  const previousTimer = env.timers.at(-1);
  await env.copy("clear");
  requests[2].reject(Error("Current request denied"));
  await flushPromises();
  previousTimer();
  assert.match(env.query("[data-copy-status]").textContent, /manually/);
  assert.equal(env.query('[data-copy-result="clear"]').textContent, "Copy clear message");
});

await test("different outputs retain their own current Copy success while feedback follows the latest request", async () => {
  const env = generatorRuntime();
  env.populate();
  env.generate();
  const requests = [];
  env.window.navigator.clipboard.writeText = (text) => new Promise((resolve, reject) => {
    requests.push({ text, resolve, reject });
  });
  await env.copy("short");
  await env.copy("context");
  requests[1].resolve();
  await flushPromises();
  const latestStatus = env.query("[data-copy-status]").textContent;
  requests[0].resolve();
  await flushPromises();
  assert.equal(copyEvents(env).length, 2);
  assert.equal(env.query("[data-copy-status]").textContent, latestStatus);
  assert.equal(env.query('[data-copy-result="short"]').textContent, "Copied");
  assert.equal(env.query('[data-copy-result="context"]').textContent, "Copied");
});
