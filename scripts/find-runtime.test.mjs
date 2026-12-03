import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const html = readFileSync(new URL("../find/index.html", import.meta.url), "utf8");
const controller = readFileSync(new URL("./find.js", import.meta.url), "utf8");
const expectedCounts = {
  all: 68,
  "someone-owes": 23,
  "i-owe": 14,
  family: 17,
  caregiving: 4,
  roommates: 7,
  "temporary-support": 16,
  repayments: 39,
  "formal-debt": 1,
  "client-records": 3,
  "privacy-data": 3,
  couples: 6,
  "shared-expenses": 32,
  "running-balance": 28,
  tools: 17,
  compare: 4,
};
const hasClass = (node, name) => (node.getAttribute("class") || "").split(/\s+/).includes(name);
const visibleCards = (env) => [...env.document.querySelectorAll("[data-find-card]")]
  .filter((card) => !hasClass(card, "is-hidden") && !card.hidden);
const linkedCard = (env, destination) => [...env.document.querySelectorAll("[data-find-card]")]
  .find((card) => [...card.querySelectorAll("a.lt-cardCta")].some((link) => link.getAttribute("href") === destination));

await test("static and failed initialization keep all resources available and ineffective filters hidden", () => {
  for (const failureIndex of [0, 7, 15]) {
    const env = pageRuntime(html);
    const buttons = [...env.document.querySelectorAll("[data-filter]")];
    assert.equal(env.query(".find-filters").hidden, true);
    assert.equal(env.query(".find-filter-count").hidden, true);
    assert.equal(visibleCards(env).length, 68);
    assert.equal(env.document.querySelectorAll(".find-start-card").length, 27);
    buttons[failureIndex].addEventListener = () => { throw Error("Listener setup failed"); };
    assert.throws(() => env.run(controller), /Listener setup failed/);
    assert.equal(env.query(".find-filters").hidden, true);
    assert.equal(env.query(".find-filter-count").hidden, true);
    assert.equal(visibleCards(env).length, 68);
  }
});

await test("all sixteen working filters retain focus, pressed state, exact counts, and static starting routes", async () => {
  const env = pageRuntime(html);
  env.run(controller);
  assert.equal(env.query(".find-filters").hidden, false);
  assert.equal(env.query(".find-filter-count").hidden, false);
  assert.equal(env.query(".find-filter-count").textContent, "Showing all 68 resources.");
  for (const [filter, expected] of Object.entries(expectedCounts)) {
    const button = env.query(`[data-filter="${filter}"]`);
    button.focus();
    await env.click(`[data-filter="${filter}"]`);
    assert.equal(visibleCards(env).length, expected, filter);
    assert.equal(env.document.activeElement, button);
    for (const current of env.document.querySelectorAll("[data-filter]")) {
      assert.equal(current.getAttribute("aria-pressed"), String(current === button));
    }
    const message = filter === "all"
      ? "Showing all 68 resources."
      : `Showing ${expected} matching ${expected === 1 ? "resource" : "resources"}.`;
    assert.equal(env.query(".find-filter-count").textContent, message);
    for (const card of env.document.querySelectorAll(".find-start-card")) {
      assert.equal(hasClass(card, "is-hidden"), false);
    }
  }
  await env.click('[data-filter="all"]');
  assert.equal(visibleCards(env).length, 68);
  assert.equal(env.events.length, 0);
});

await test("borrowers find the bidirectional message tool while received-payment receipts reach recipients and family", async () => {
  const env = pageRuntime(html);
  env.run(controller);
  const generator = linkedCard(env, "/tools/polite-payback-reminder-generator/");
  const receipt = linkedCard(env, "/tools/repayment-receipt-generator/");
  await env.click('[data-filter="i-owe"]');
  assert.ok(visibleCards(env).includes(generator));
  assert.ok(!visibleCards(env).includes(receipt));
  for (const filter of ["someone-owes", "family"]) {
    await env.click(`[data-filter="${filter}"]`);
    assert.ok(visibleCards(env).includes(receipt));
  }
  assert.match(receipt.textContent, /After you receive a repayment/);
  const borrower = [...env.document.querySelectorAll(".find-start-card")]
    .find((card) => card.querySelector("h3").textContent.includes("I owe someone"));
  assert.ok([...borrower.querySelectorAll("a")].some((link) =>
    link.getAttribute("href") === "/tools/polite-payback-reminder-generator/"));
  assert.match(borrower.textContent, /Ask the recipient to confirm money received/);
});

await test("filter changes use no navigation, persistence, or analytics and each new instance starts at All", async () => {
  for (const href of ["https://you-owe-me.com/find/?filter=i-owe#browse", "https://you-owe-me.com/find/#family"]) {
    const env = pageRuntime(html);
    const touches = [];
    env.window.location = { href, search: new URL(href).search, hash: new URL(href).hash };
    env.window.history = { pushState: () => touches.push("push"), replaceState: () => touches.push("replace") };
    env.window.localStorage = { getItem: () => touches.push("read"), setItem: () => touches.push("write") };
    env.run(controller);
    assert.equal(visibleCards(env).length, 68);
    assert.equal(env.query('[data-filter="all"]').getAttribute("aria-pressed"), "true");
    await env.click('[data-filter="family"]');
    assert.deepEqual(touches, []);
    assert.equal(env.events.length, 0);
  }
});

await test("missing directory dependencies leave initialization closed without breaking static content", () => {
  for (const selector of [".find-filter-count", "[data-filter]", ".find-filters"]) {
    const env = pageRuntime(html);
    const group = env.query(".find-filters");
    for (const node of [...env.document.querySelectorAll(selector)]) node.parentNode.removeChild(node);
    assert.doesNotThrow(() => env.run(controller));
    assert.equal(group.hidden, true);
    assert.equal(visibleCards(env).length, 68);
  }
});
