import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const html = read("tools/repayment-receipt-generator/index.html");
const controller = read("scripts/repayment-receipt-generator.js");
const fixtures = JSON.parse(read("tests/fixtures/receipt-editorial-runtime-cases.json"));
const outputSelectors = {
  message: "[data-output-message]",
  summary: "[data-output-summary]",
  record: "[data-output-record]",
};

async function flushPromises() {
  for (let index = 0; index < 15; index += 1) await Promise.resolve();
}

function receiptRuntime(options = {}) {
  const env = pageRuntime(html, options);
  env.window.confirm = () => options.confirm !== false;
  env.run(controller);
  env.submit = () => env.query("#receipt-generator-form").dispatchEvent({
    type: "submit",
    preventDefault() {},
  });
  env.populate = (overrides = {}) => {
    const values = {
      currency: "$",
      amount: "120",
      date: "2026-12-03",
      method: "Bank transfer",
      "paid-by": "Alex",
      "received-by": "Maya",
      reason: "concert tickets",
      "balance-before": "200",
      note: "",
      tone: "Friendly",
      "output-length": "Both",
      ...overrides,
    };
    for (const [key, value] of Object.entries(values)) {
      env.query("#receipt-" + key).value = value;
    }
  };
  env.summary = () => env.query(outputSelectors.summary).textContent;
  env.message = () => env.query(outputSelectors.message).textContent;
  return env;
}

await test("all three tones across all four statuses produce and copy each genuine output", async () => {
  const cases = [
    ["120", "200", "Partially paid"],
    ["200.01", "200.01", "Fully settled"],
    ["200.01", "200", "Overpaid"],
    ["120", "", "Payment received"],
  ];
  for (const tone of ["Friendly", "Neutral", "More formal"]) {
    for (const [amount, balance, status] of cases) {
      const env = receiptRuntime();
      env.populate({ tone, amount, "balance-before": balance });
      env.submit();
      assert.equal(env.query("[data-result-status]").textContent, status);
      assert.equal(env.query("#receipt-results").hidden, false);
      for (const [target, selector] of Object.entries(outputSelectors)) {
        const text = env.query(selector).textContent;
        assert.ok(text.length > 40);
        assert.doesNotMatch(text, /undefined|NaN|Infinity|Invalid Date/);
        await env.click(`[data-copy-target="${target}"]`);
        assert.equal(env.copied.at(-1), text);
      }
    }
  }
});

await test("seven independently calculated fixtures reconcile exact cents", () => {
  const fieldNames = {
    paidBy: "paid-by",
    receivedBy: "received-by",
    balanceBefore: "balance-before",
  };
  for (const fixture of fixtures) {
    const env = receiptRuntime();
    const values = Object.fromEntries(Object.entries(fixture.input).map(([key, value]) => [
      fieldNames[key] || key,
      value,
    ]));
    env.populate(values);
    env.submit();
    assert.equal(env.query("[data-result-status]").textContent, fixture.expected.status);
    assert.equal(env.query("[data-result-support]").textContent, fixture.expected.support);
  }
});

await test("invalid decimal inputs expose the right field and never retain stale output", () => {
  const invalidAmounts = [
    "", "0", "-0.01", "abc", "Infinity", "0.001", "1.001",
    "90071992547409.92", "1e2", "0x10", "NaN", "1,234.56",
  ];
  for (const amount of invalidAmounts) {
    const env = receiptRuntime();
    env.populate({ amount });
    env.submit();
    assert.equal(env.query("#receipt-results").hidden, true, amount);
    assert.equal(env.query("#receipt-amount").getAttribute("aria-invalid"), "true");
    assert.equal(env.document.activeElement, env.query("#receipt-amount"));
    assert.equal(env.summary(), "");
  }
  for (const balance of ["-0.01", "abc", "200.001", "90071992547409.92"]) {
    const env = receiptRuntime();
    env.populate({ "balance-before": balance });
    env.submit();
    assert.equal(env.query("#receipt-results").hidden, true, balance);
    assert.equal(env.document.activeElement, env.query("#receipt-balance-before"));
  }
});

await test("largest exact cents and one-cent remainders never round during display", () => {
  const env = receiptRuntime();
  env.populate({ amount: "90071992547409.91", "balance-before": "" });
  env.submit();
  assert.match(env.summary(), /Amount received: \$90,071,992,547,409\.91/);
  env.populate({ amount: "90071992547409.90", "balance-before": "90071992547409.91" });
  env.submit();
  assert.equal(env.query("[data-result-support]").textContent, "Remaining balance: $0.01");
  env.populate({ amount: ".29", "balance-before": ".30" });
  env.submit();
  assert.equal(env.query("[data-result-support]").textContent, "Remaining balance: $0.01");
});

await test("only amount is needed and placeholder names or dates never become receipt facts", () => {
  const env = receiptRuntime();
  assert.equal(env.query("#receipt-date").value, "");
  env.query("#receipt-amount").value = "45";
  env.submit();
  assert.equal(env.query("[data-result-status]").textContent, "Payment received");
  assert.doesNotMatch(env.message(), /today| on |Alex|Maya|concert/);
  assert.match(env.summary(), /Paid by: Not specified\nReceived by: Not specified/);
  assert.match(env.summary(), /Date received: Not specified/);
  assert.match(env.query(outputSelectors.record).textContent, /^Received \$45\.00\./);
});

await test("valid calendar dates render and cleared dates stay omitted", () => {
  const env = receiptRuntime();
  env.populate({ date: "2026-02-31" });
  env.submit();
  assert.doesNotMatch(env.message(), /March|February|today/);
  env.edit("#receipt-date", "2028-02-29");
  assert.match(env.message(), /February 29, 2028/);
  env.edit("#receipt-date", "");
  assert.doesNotMatch(env.message(), /February|today| on /);
  assert.match(env.summary(), /Date received: Not specified/);
});

await test("edited examples stay fictional until Clear fields starts an empty real receipt", async () => {
  const env = receiptRuntime();
  await env.click('[data-action="use-example"]');
  assert.match(env.summary(), /^\[Example receipt\]/);
  env.edit("#receipt-amount", "45");
  assert.match(env.summary(), /^\[Edited example receipt\]/);
  assert.equal(env.query("#receipt-results-title").textContent, "Edited example receipt");
  assert.match(env.query("[data-example-instructions]").textContent, /fictional/);
  await env.click('[data-action="clear-fields"]');
  assert.equal(env.query("#receipt-date").value, "");
  assert.equal(env.query("#receipt-amount").value, "");
  assert.equal(env.query("#receipt-results").hidden, true);
  assert.equal(env.summary(), "");
  assert.equal(env.document.activeElement, env.query("#receipt-amount"));
  env.edit("#receipt-amount", "45");
  env.submit();
  assert.doesNotMatch(env.summary(), /example/i);
});

await test("Cancel loading an example preserves the current form and output", async () => {
  const env = receiptRuntime({ confirm: false });
  env.populate();
  env.submit();
  const previousSummary = env.summary();
  await env.click('[data-action="use-example"]');
  assert.equal(env.summary(), previousSummary);
  assert.equal(env.query("#receipt-amount").value, "120");
  assert.equal(env.query("#receipt-results-title").textContent, "Your repayment confirmation");
});

await test("invalid edits remove old outputs and corrected input restores the current receipt", async () => {
  const env = receiptRuntime();
  env.populate();
  env.submit();
  env.edit("#receipt-amount", "-1");
  assert.equal(env.summary(), "");
  assert.equal(env.query("#receipt-results").hidden, true);
  await env.click('[data-copy-target="summary"]');
  assert.equal(env.copied.length, 0);
  env.edit("#receipt-amount", "80");
  assert.equal(env.query("#receipt-results").hidden, false);
  assert.match(env.summary(), /Amount received: \$80\.00/);
  assert.equal(env.query("#receipt-amount-error").textContent, "");
});

await test("the stored Both option shows all three outputs and narrower choices remain usable", () => {
  const env = receiptRuntime();
  env.populate();
  env.submit();
  assert.equal(env.query('[value="Both"]').textContent, "All three");
  for (const card of env.document.querySelectorAll("[data-output-card]")) {
    assert.ok(!card.className.includes("is-hidden"));
  }
  env.edit("#receipt-output-length", "Short message", "change");
  assert.ok(env.query('[data-output-card="summary"]').className.includes("is-hidden"));
  assert.ok(env.query('[data-output-card="record"]').className.includes("is-hidden"));
  env.edit("#receipt-output-length", "Receipt summary", "change");
  assert.ok(env.query('[data-output-card="message"]').className.includes("is-hidden"));
  assert.ok(!env.query('[data-output-card="summary"]').className.includes("is-hidden"));
});

await test("legacy copy truthfully handles success, denial, selection failure and exceptions", async () => {
  for (const outcome of ["true", "false", "throw", "select-throw"]) {
    const env = receiptRuntime();
    env.populate();
    env.submit();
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
    await env.click('[data-copy-target="summary"]');
    assert.equal(env.document.querySelectorAll("textarea[readonly]").length, 0);
    const expectedStatus = outcome === "true"
      ? "Copied"
      : "Couldn’t copy automatically. Select the text and copy it manually.";
    assert.equal(env.query("[data-copy-status]").textContent, expectedStatus);
    if (outcome !== "true") {
      assert.equal(env.selections.at(-1), env.query(outputSelectors.summary));
      assert.equal(env.copied.length, 0);
    }
  }
});

await test("native denial and synchronous exceptions select the requested output for manual copying", async () => {
  for (const throwsSynchronously of [false, true]) {
    const env = receiptRuntime({ clipboardFails: true });
    env.populate();
    env.submit();
    if (throwsSynchronously) {
      env.window.navigator.clipboard.writeText = () => { throw Error("Native copy denied"); };
    }
    await env.click('[data-copy-target="message"]');
    assert.match(env.query("[data-copy-status]").textContent, /manually/);
    assert.equal(env.selections.at(-1), env.query(outputSelectors.message));
    assert.equal(env.copied.length, 0);
  }
});

await test("late copy success or denial cannot relabel edited, cleared or invalid outputs", async () => {
  for (const change of ["amount", "tone", "clear", "invalid"]) {
    for (const outcome of ["resolve", "reject"]) {
      const env = receiptRuntime();
      env.populate();
      env.submit();
      let settle;
      env.window.navigator.clipboard.writeText = () => new Promise((resolve, reject) => {
        settle = outcome === "resolve" ? resolve : reject;
      });
      await env.click('[data-copy-target="summary"]');
      if (change === "clear") await env.click('[data-action="clear-fields"]');
      else if (change === "tone") env.edit("#receipt-tone", "Neutral", "change");
      else env.edit("#receipt-amount", change === "invalid" ? "-1" : "80");
      settle(outcome === "resolve" ? undefined : Error("Old request denied"));
      await flushPromises();
      assert.equal(env.query("[data-copy-status]").textContent, "");
      assert.equal(env.selections.length, 0);
    }
  }
});

await test("the newest copy request owns feedback and stale timers cannot erase it", async () => {
  const env = receiptRuntime();
  env.populate();
  env.submit();
  const requests = [];
  env.window.navigator.clipboard.writeText = (text) => new Promise((resolve, reject) => {
    requests.push({ text, resolve, reject });
  });
  await env.click('[data-copy-target="summary"]');
  await env.click('[data-copy-target="message"]');
  requests[1].resolve();
  await flushPromises();
  requests[0].reject(Error("Old request denied"));
  await flushPromises();
  assert.equal(env.query("[data-copy-status]").textContent, "Copied");
  const oldTimer = env.timers.at(-1);
  await env.click('[data-copy-target="record"]');
  requests[2].reject(Error("Current request denied"));
  await flushPromises();
  oldTimer();
  assert.match(env.query("[data-copy-status]").textContent, /manually/);
  assert.equal(env.selections.at(-1), env.query(outputSelectors.record));
});
