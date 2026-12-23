import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const html = await readFile(new URL("../blog/how-to-split-parent-expenses-with-siblings-fairly/index.html", import.meta.url), "utf8");
const script = await readFile(new URL("./sibling-contribution-plan.js", import.meta.url), "utf8");

function planner(options) {
  const env = pageRuntime(html, options);
  const q = env.query;
  const form = q("#sibling-plan-form");
  const printed = [];
  env.window.print = () => printed.push(q("#plan-summary-text").textContent);
  env.window.confirm = () => true;
  form.reset = () => {
    form.dispatchEvent({ type: "reset" });
    form.querySelectorAll("input, textarea").forEach((field) => {
      field.checked = false;
      field.value = field.getAttribute("value") || "";
    });
  };
  if (options && options.reducedMotion) env.window.matchMedia = query => ({matches: query === "(prefers-reduced-motion: reduce)"});
  env.run(script);
  function build() { form.dispatchEvent({ type: "submit", preventDefault() {} }); }
  function checkUnavailable() {
    assert.equal(q("#result-generated").hidden, true);
    assert.equal(q("#plan-summary-text").textContent, "");
    assert.equal(q("#copy-plan").disabled, true);
    assert.equal(q("#print-plan").disabled, true);
  }
  assert.equal(q("#result-generated").hidden, true);
  assert.equal(q("#copy-plan").hasAttribute("disabled"), true);
  assert.equal(q("#print-plan").hasAttribute("disabled"), true);
  env.edit("#plan-name", "Household expenses");
  const method = q("#contribution-method-equal");
  method.checked = true;
  method.dispatchEvent({ type: "change" });
  env.edit("#participant-1-name", "Alex");
  env.edit("#participant-1-financial", "50%");
  env.edit("#participant-2-name", "Blair");
  build();
  return { ...env, q, printed, build, checkUnavailable };
}

test("an edited contribution disables copy and print until the updated summary is built", async () => {
  const { q, edit, click, build, copied, printed, checkUnavailable } = planner();
  const original = q("#plan-summary-text").textContent;
  await click("#copy-plan");
  await click("#print-plan");
  assert.deepEqual(copied, [original]);
  assert.deepEqual(printed, [original]);

  edit("#participant-1-financial", "30%");
  checkUnavailable();
  assert.match(q("#result-empty").textContent, /Update the plan summary/);
  assert.equal(q("#build-plan").textContent, "Update plan summary");
  assert.equal(q("[data-copy-status]").textContent, "");
  assert.equal(q("#contribution-method-equal").checked, true);
  await click("#copy-plan");
  await click("#print-plan");
  assert.equal(copied.length, 1);
  assert.equal(printed.length, 1);

  edit("#excluded-expenses", "Property repairs");
  edit("#review-date", "2027-03-20", "change");
  build();
  const updated = q("#plan-summary-text").textContent;
  assert.match(updated, /Alex: Financial contribution — 30%/);
  assert.match(updated, /Excluded expenses: Property repairs/);
  assert.match(updated, /Review date: 2027-03-20/);
  assert.doesNotMatch(updated, /50%/);
  assert.equal(q("#copy-plan").disabled, false);
  assert.equal(q("#print-plan").disabled, false);
  await click("#copy-plan");
  await click("#print-plan");
  assert.equal(copied.at(-1), updated);
  assert.equal(printed.at(-1), updated);
});

test("participant additions and removals require an update while a rejected removal preserves the current plan", async () => {
  const { q, edit, click, build, checkUnavailable } = planner();
  await click("[data-remove-participant]");
  assert.match(q("#participants-error").textContent, /at least two people/);
  assert.equal(q("#result-generated").hidden, false);
  assert.equal(q("#print-plan").disabled, false);

  await click("#add-participant");
  checkUnavailable();
  build();
  assert.equal(q("#planner-error-summary").hidden, false);
  checkUnavailable();

  edit("#participant-3-name", "Casey");
  build();
  assert.match(q("#plan-summary-text").textContent, /Casey/);
  const removeCasey = q("#participant-3-name").closest("[data-participant-row]").querySelector("[data-remove-participant]");
  assert.equal(removeCasey.getAttribute("aria-label"), "Remove Casey");
  removeCasey.dispatchEvent({ type: "click" });
  checkUnavailable();
  build();
  assert.equal(q("#planner-error-summary").hidden, true);
  assert.doesNotMatch(q("#plan-summary-text").textContent, /Casey/);
  assert.match(q("#plan-summary-text").textContent, /Blair/);
});

test("invalid submissions keep earlier output unavailable, and a confirmed reset returns to the blank state", async () => {
  const { q, edit, click, build, window, checkUnavailable } = planner();
  window.confirm = () => false;
  await click("#clear-planner");
  assert.equal(q("#result-generated").hidden, false);
  assert.match(q("#plan-summary-text").textContent, /Alex/);

  q("#plan-name").value = "";
  build();
  checkUnavailable();
  assert.equal(q("#planner-error-summary").hidden, false);
  assert.match(q("#result-empty").textContent, /Update the plan summary/);

  window.confirm = () => true;
  await click("#clear-planner");
  checkUnavailable();
  assert.equal(q("#planner-error-summary").hidden, true);
  assert.match(q("#result-empty").textContent, /after you complete the required fields/);
  assert.equal(q("#build-plan").textContent, "Create plan summary");
  assert.equal(q("#contribution-method-equal").checked, false);
  assert.equal(q("#participant-1-name").value, "");
});

test("a pending plan copy cannot announce or start a clipboard fallback after an edit, rebuild, or reset", async () => {
  for (const transition of ["edit", "rebuild", "reset"]) {
    const { q, edit, click, build, window, document, selections } = planner();
    let finishCopy;
    let fallbackAttempts = 0;
    document.execCommand = () => { fallbackAttempts += 1; return true; };
    window.navigator.clipboard.writeText = () => new Promise((resolve, reject) => {
      finishCopy = transition === "edit" ? resolve : () => reject(Error("Clipboard denied"));
    });

    await click("#copy-plan");
    if (transition === "reset") {
      await click("#clear-planner");
    } else {
      edit("#participant-1-financial", "30%");
      if (transition === "rebuild") build();
    }
    finishCopy();
    for (let i = 0; i < 10; i++) await Promise.resolve();
    assert.equal(q("[data-copy-status]").textContent, "");
    assert.equal(fallbackAttempts, 0);
    assert.equal(selections.length, 0);
  }
});

test("clipboard denial leaves the current summary available for manual copy", async () => {
  const { q, click, selections } = planner({ clipboardFails: true, fallbackFails: true });
  await click("#copy-plan");
  assert.match(q("[data-copy-status]").textContent, /copy it manually/);
  assert.deepEqual(selections, [q("#plan-summary-text")]);
  assert.equal(q("#result-generated").hidden, false);
});

async function flushCopyPromises() { for (let i = 0; i < 16; i++) await Promise.resolve(); }
function deferredCopies(env) {
  const pending = [];
  env.window.navigator.clipboard.writeText = text => new Promise((resolve, reject) => pending.push({ text, resolve, reject }));
  return pending;
}
const scriptButton = id => `[data-copy-script="${id}"]`;

test("copy feedback stays beside its action and rapid repeats keep the original button label", async () => {
  const env = planner(), {q, click, timers} = env;
  await click(scriptButton("script-open"));
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "script-open");
  assert.equal(q(scriptButton("script-open")).textContent, "Copied");
  const oldTimers = [...timers];
  await click(scriptButton("script-open"));
  assert.equal(q(scriptButton("script-open")).textContent, "Copied");
  oldTimers.forEach(callback => callback());
  assert.equal(q(scriptButton("script-open")).textContent, "Copied");
  assert.equal(q("[data-copy-status]").textContent, "Copied");
  timers.at(-1)();
  assert.equal(q(scriptButton("script-open")).textContent, "Copy");
  await click("#copy-plan");
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "copy-plan");
  assert.equal(q("[data-copy-status]").textContent, "Plan summary copied.");
});

test("reverse script completions cannot move or replace the latest response", async () => {
  const env = planner(), {q, click, selections} = env, pending = deferredCopies(env);
  await click(scriptButton("script-open"));
  await click(scriptButton("script-compare"));
  assert.equal(pending.length, 2);
  assert.deepEqual(pending.map(copy => copy.text), [q("#script-open").textContent, q("#script-compare").textContent]);
  pending[1].resolve(); await flushCopyPromises();
  assert.equal(q("[data-copy-status]").textContent, "Copied");
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "script-compare");
  pending[0].resolve(); await flushCopyPromises();
  assert.equal(q(scriptButton("script-open")).textContent, "Copy");
  assert.equal(q(scriptButton("script-compare")).textContent, "Copied");
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "script-compare");
  assert.equal(selections.length, 0);
});

test("an obsolete clipboard rejection cannot start fallback or select an older message", async () => {
  const env = planner(), {q, click, document, selections} = env, pending = deferredCopies(env);
  let fallback = 0; document.execCommand = () => { fallback += 1; return true; };
  await click(scriptButton("script-care"));
  await click(scriptButton("script-confirm"));
  pending[1].resolve(); await flushCopyPromises();
  pending[0].reject(Error("Obsolete request")); await flushCopyPromises();
  assert.equal(fallback, 0); assert.equal(selections.length, 0);
  assert.equal(q("[data-copy-status]").textContent, "Copied");
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "script-confirm");
  assert.equal(q(scriptButton("script-care")).textContent, "Copy");
});

test("a repeated same-button request ignores the earlier completion and obsolete timers", async () => {
  const env = planner(), {q, click, timers} = env, pending = deferredCopies(env);
  await click(scriptButton("script-open")); await click(scriptButton("script-open"));
  pending[1].resolve(); await flushCopyPromises();
  const currentTimers = [...timers];
  pending[0].resolve(); await flushCopyPromises();
  assert.equal(q(scriptButton("script-open")).textContent, "Copied");
  assert.equal(q("[data-copy-status]").textContent, "Copied");
  assert.equal(timers.length, currentTimers.length);
  currentTimers.at(-1)();
  assert.equal(q(scriptButton("script-open")).textContent, "Copy");
});

test("plan and message copies respect the latest request in either completion order", async () => {
  for (const firstPlan of [true, false]) {
    const env = planner(), {q, click, selections, document} = env, pending = deferredCopies(env);
    let fallback = 0; document.execCommand = () => { fallback += 1; return true; };
    await click(firstPlan ? "#copy-plan" : scriptButton("script-open"));
    await click(firstPlan ? scriptButton("script-open") : "#copy-plan");
    pending[1].resolve(); await flushCopyPromises();
    pending[0].reject(Error("Earlier response")); await flushCopyPromises();
    assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), firstPlan ? "script-open" : "copy-plan");
    assert.equal(q("[data-copy-status]").textContent, firstPlan ? "Copied" : "Plan summary copied.");
    assert.equal(fallback, 0); assert.equal(selections.length, 0);
  }
});

test("current message denial preserves original text and selects only that message for manual copy", async () => {
  const {q, click, selections} = planner({clipboardFails: true, fallbackFails: true});
  const original = q("#script-care").textContent;
  await click(scriptButton("script-care"));
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "script-care");
  assert.equal(q("[data-copy-status]").textContent, "We could not copy this message. Select the text and copy it manually.");
  assert.deepEqual(selections, [q("#script-care")]);
  assert.equal(q("#script-care").textContent, original);
  assert.equal(q(scriptButton("script-care")).textContent, "Copy");
});

test("an expired status timer cannot erase a newer plan response", async () => {
  const {q, click, timers} = planner();
  await click(scriptButton("script-confirm"));
  const previous = [...timers];
  await click("#copy-plan");
  previous.forEach(callback => callback());
  assert.equal(q("[data-copy-status]").textContent, "Plan summary copied.");
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"), "copy-plan");
});

test("the reviewed copy changes leave planner construction, validation, revision and print logic exact", () => {
  const previous = execFileSync("git", ["show", "9f9ffa29:scripts/sibling-contribution-plan.js"], {encoding:"utf8"});
  assert.equal(createHash("sha256").update(previous).digest("hex"), "039169ff4c50e73cba0a1f7c63d0235a479fd48e4071e17b9693e636e594129f");
  const oldScroll = '      document.getElementById("plan-result").scrollIntoView({ behavior: "smooth", block: "start" });';
  const newScroll = '      var reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;\n      document.getElementById("plan-result").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });';
  assert.equal(script.split(newScroll).length, 2);
  const reviewed = script.replace(newScroll, oldScroll);
  const between = (source, start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
  for (const [start,end] of [["  function copyText(", "  ready(function"], ["    function hideResult(", "    function invalidateResult("], ["    function invalidateResult(", "    copyButton.addEventListener("], ["    printButton.addEventListener(", "    document.querySelectorAll(\"[data-copy-script]\")"]]) {
    assert.ok(previous.includes(start) && previous.includes(end)); assert.equal(between(reviewed,start,end),between(previous,start,end),start);
  }
  assert.equal((html.match(/data-copy-status/g)||[]).length,1);
  assert.equal((html.match(/data-sibling-feedback-for=/g)||[]).length,5);
  assert.doesNotMatch(html,/reader-sibling-plan\.js/);
});

test("creating a plan preserves smooth scrolling normally and uses instant for reduced motion", () => {
  for (const reducedMotion of [false, true]) {
    const env = planner({reducedMotion});
    const resultScroll = env.scrolls.find(scroll => scroll.node === env.q("#plan-result"));
    assert.equal(resultScroll.args[0].behavior, reducedMotion ? "instant" : "smooth");
    assert.equal(resultScroll.args[0].block, "start");
  }
});

test("copy feedback never scrolls after explicit user navigation or a delayed promise", async () => {
  for (const kind of ["wheel", "touchmove", "pointerdown", "keydown", "delayed"]) {
    const env = planner(), {q, click, scrolls, window} = env, pending = deferredCopies(env), frames = [];
    window.requestAnimationFrame = callback => frames.push(callback);
    window.innerHeight = 844;
    q("#copy-plan").getBoundingClientRect = () => ({top:700,bottom:744});
    q("[data-copy-status]").getBoundingClientRect = () => ({top:805,bottom:875});
    env.run("var testCopyClock = 0; Date.now = function () { return testCopyClock; };");
    const before = scrolls.length;
    await click("#copy-plan");
    if (kind === "delayed") env.run("testCopyClock = 1000;");
    else window.dispatchEvent({type:kind});
    pending[0].resolve(); await flushCopyPromises();
    frames.forEach(callback => callback());
    assert.equal(q("[data-copy-status]").textContent, "Plan summary copied.");
    assert.equal(scrolls.length, before, kind);
  }
});

test("a fresh current copy may reveal its adjacent status without moving a later action", async () => {
  const env = planner(), {q, click, scrolls, window} = env, frames = [];
  window.requestAnimationFrame = callback => frames.push(callback); window.innerHeight = 844;
  q("#copy-plan").getBoundingClientRect = () => ({top:700,bottom:744});
  q("[data-copy-status]").getBoundingClientRect = () => ({top:805,bottom:875});
  const before = scrolls.length;
  await click("#copy-plan"); frames.shift()();
  assert.equal(scrolls.length,before+1);
  assert.equal(scrolls.at(-1).node,q("[data-copy-status]"));
  assert.equal(scrolls.at(-1).args[0].behavior,"instant");
  await click("#copy-plan");
  await click(scriptButton("script-open"));
  const afterLatest=scrolls.length;
  frames.shift()();
  assert.equal(scrolls.length,afterLatest);
  assert.equal(q("[data-copy-status]").parentNode.getAttribute("data-sibling-feedback-for"),"script-open");
});


test("the manual planner never falls back to a network form submission", () => {
  const env=pageRuntime(html);
  assert.equal(env.query("#sibling-plan-form").getAttribute("method"),"dialog");
  assert.equal(env.query("#sibling-plan-form").getAttribute("action"),null);
});
