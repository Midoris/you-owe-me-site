import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import { pageRuntime } from "../tests/helpers/additional-page-runtime.mjs";

const html = await readFile(new URL("../blog/how-to-follow-up-after-a-partial-repayment/index.html", import.meta.url), "utf8");
const script = await readFile(new URL("./partial-repayment-follow-up.js", import.meta.url), "utf8");
const original = "#partial-original";
const repaid = "#partial-repaid";
const warm = '[data-copy-text-target="partial-helper-warm"]';
const clear = '[data-copy-text-target="partial-helper-clear"]';

function setup(options = {}) {
  const env = pageRuntime(html, options);
  env.editAmount = (input, value, validity = {}) => {
    env.query(input).validity = validity;
    env.edit(input, value);
  };
  env.query(original).validity = {};
  env.query(repaid).validity = {};
  env.run(script);
  return env;
}

async function assertNoGeneratedCopy(env) {
  const previousCopies = env.copied.length;
  assert.equal(env.query(".partial-helper-messages").hidden, true);
  for (const [button, message] of [[warm, "#partial-helper-warm"], [clear, "#partial-helper-clear"]]) {
    assert.equal(env.query(button).disabled, true);
    assert.equal(env.query(message).textContent, "");
    await env.click(button);
  }
  assert.equal(env.copied.length, previousCopies);
}

test("no amount request appears until both amounts are entered", async () => {
  const staticPage = pageRuntime(html);
  assert.equal(staticPage.query(".partial-helper-messages").hidden, true);
  assert.equal(staticPage.query(warm).hasAttribute("disabled"), true);
  assert.equal(staticPage.query(clear).hasAttribute("disabled"), true);
  const env = setup();
  assert.equal(env.query("[data-remaining-output]").textContent, "Add amounts above");
  await assertNoGeneratedCopy(env);
  env.editAmount(original, "75");
  await assertNoGeneratedCopy(env);
  assert.equal(env.query("[data-helper-warning]").hidden, true);
});

test("the existing warm and clear reminders copy the exact positive part-payment balance", async () => {
  const env = setup();
  env.editAmount(original, "75");
  env.editAmount(repaid, "40");
  env.edit("#partial-name", "Alex");
  env.edit("#partial-context", "dinner and parking");
  env.edit("#partial-timing", "Friday");
  assert.equal(env.query("[data-remaining-output]").textContent, "$35");
  assert.equal(env.query("[data-helper-warning]").hidden, true);
  assert.equal(env.query("[data-helper-receipt]").hidden, true);
  assert.equal(env.query(".partial-helper-messages").hidden, false);
  await env.click(warm);
  await env.click(clear);
  assert.equal(env.query(clear).closest("[data-copy-scope]").querySelector("[data-copy-status]").textContent, "Copied message.");
  assert.equal(env.query("#partial-repayment-texts [data-copy-status]").textContent, "");
  assert.deepEqual(env.copied, [
    "Hey Alex, Thanks for sending $40. I still have $35 remaining from dinner and parking. Could you send the rest when you get a chance?",
    "Hey Alex, Thanks for the $40 repayment. That leaves $35 still open from dinner and parking. Could you send it by Friday, or let me know what works?",
  ]);
});

test("exact cents and zero repaid work; equality replaces reminders with the receipt", async () => {
  const env = setup();
  env.editAmount(original, "0.30");
  env.editAmount(repaid, "0.20");
  assert.equal(env.query("[data-remaining-output]").textContent, "$0.10");
  await env.click(clear);
  assert.match(env.copied.at(-1), /\$0\.20 repayment.*\$0\.10 still open/);

  env.editAmount(repaid, "0");
  await env.click(warm);
  assert.equal(env.copied.at(-1), "I still have $0.30 remaining. Could you send the rest when you get a chance?");

  env.editAmount(repaid, ".30");
  assert.equal(env.query("[data-remaining-output]").textContent, "Paid in full");
  assert.equal(env.query("[data-helper-receipt]").hidden, false);
  assert.equal(env.query("[data-helper-receipt] a").getAttribute("href"), "/tools/repayment-receipt-generator/");
  await assertNoGeneratedCopy(env);

  env.editAmount(repaid, "0");
  env.editAmount(original, "0");
  assert.equal(env.query("[data-remaining-output]").textContent, "No balance to repay");
  assert.equal(env.query("[data-helper-receipt]").hidden, true);
  await assertNoGeneratedCopy(env);
});

test("native bad input, negatives, precision, exponents and overpayment cannot copy a request", async () => {
  for (const [input, value, validity, guidance] of [
    [original, "", { badInput: true }, /Original amount: Use regular decimal notation/],
    [repaid, "-15", { rangeUnderflow: true }, /Amount already repaid: Enter zero or more/],
    [original, "-1", { rangeUnderflow: true }, /Original amount: Enter zero or more/],
    [repaid, "40.123", { stepMismatch: true }, /Amount already repaid:.*two decimal places/],
    [repaid, "40.100", {}, /Amount already repaid:.*two decimal places/],
    [original, "1e2", {}, /Original amount:.*such as 75 or 75.25/],
    [original, "90071992547409.92", {}, /Original amount: This amount is too large/],
    [repaid, "75.01", {}, /amount already repaid is higher than the original amount/],
  ]) {
    const env = setup();
    env.editAmount(original, "75");
    env.editAmount(repaid, "40");
    env.editAmount(input, value, validity);
    assert.equal(env.query("[data-remaining-output]").textContent, "Check amounts");
    assert.equal(env.query("[data-helper-warning]").hidden, false);
    assert.match(env.query("[data-helper-warning]").textContent, guidance);
    assert.equal(env.query(input).getAttribute("aria-invalid"), "true");
    assert.equal(env.query(input).getAttribute("aria-describedby"), "partial-helper-warning");
    assert.equal(env.query("[data-helper-receipt]").hidden, true);
    await assertNoGeneratedCopy(env);

    env.editAmount(input, input === original ? "75" : "40");
    assert.equal(env.query(input).hasAttribute("aria-invalid"), false);
    assert.equal(env.query(input).hasAttribute("aria-describedby"), false);
    assert.equal(env.query("[data-helper-warning]").hidden, true);
    assert.equal(env.query("[data-remaining-output]").textContent, "$35");
    assert.equal(env.query(warm).disabled, false);
  }
});

test("a stale displayed request is revalidated at copy time; standalone examples remain copyable", async () => {
  const env = setup();
  env.editAmount(original, "75");
  env.editAmount(repaid, "40");
  env.query(repaid).value = "75";
  await env.click(warm);
  assert.equal(env.copied.length, 0);
  assert.equal(env.query("[data-remaining-output]").textContent, "Paid in full");
  const id = "friendly-partial-repayment-follow-up";
  await env.click(`[data-copy-template="${id}"]`);
  assert.equal(env.copied[0], env.query(`[data-template-id="${id}"] .template-card__message`).textContent.trim());
  await env.click('[data-copy-template="quick-example-message"]');
  assert.equal(env.copied[1], env.query('[data-template-id="quick-example-message"] .template-card__message').textContent.trim());
  assert.match(env.query('[data-copy-template="quick-example-message"]').closest("[data-copy-scope]").querySelector("[data-copy-status]").textContent, /^Copied /);
  assert.equal(env.query(".partial-helper-results [data-copy-status]").textContent, "");
  const tableId = env.query("[data-copy-table]").getAttribute("data-copy-table");
  await env.click(`[data-copy-table="${tableId}"]`);
  assert.match(env.copied[2], /\t/);
  assert.equal(env.query(`[data-copy-table="${tableId}"]`).closest("[data-copy-scope]").querySelector("[data-copy-status]").textContent, "Copied table.");
});

const legacyHtml=execFileSync('git',['show','9f9ffa29:blog/how-to-follow-up-after-a-partial-repayment/index.html'],{encoding:'utf8'});
const legacyScript=execFileSync('git',['show','9f9ffa29:scripts/partial-repayment-follow-up.js'],{encoding:'utf8'});
const authored=pageRuntime(legacyHtml);
const staticCopies=authored.document.querySelectorAll('[data-copy-template]').map(button=>{
 const id=button.getAttribute('data-copy-template'),card=button.closest('.template-card'),heading=card.querySelector('h3');
 return {selector:`[data-copy-template="${id}"]`,id,type:'template',text:card.querySelector('.template-card__message').textContent.trim(),status:'Copied '+(heading?heading.textContent.trim():'message')+'.',owner:'.template-card'};
});
assert.equal(staticCopies.length,13);
const tableText=authored.query('#partial-tracker-table').querySelectorAll('tr').map(row=>row.children.map(cell=>cell.textContent.replace(/\s+/g,' ').trim()).join('\t')).join('\n');
const allCopies=[...staticCopies,
 {selector:warm,id:'partial-helper-warm',type:'helper',text:'Hey Alex, Thanks for sending $40. I still have $35 remaining from dinner and parking. Could you send the rest when you get a chance?',status:'Copied message.',owner:'.partial-helper-message'},
 {selector:clear,id:'partial-helper-clear',type:'helper',text:'Hey Alex, Thanks for the $40 repayment. That leaves $35 still open from dinner and parking. Could you send it by Friday, or let me know what works?',status:'Copied message.',owner:'.partial-helper-message'},
 {selector:'[data-copy-table="partial-tracker-table"]',id:'partial-tracker-table',type:'table',text:tableText,status:'Copied table.',owner:'.partial-table-actions'}];
function enterExample(env){env.edit(original,'75');env.edit(repaid,'40');env.edit('#partial-name','Alex');env.edit('#partial-context','dinner and parking');env.edit('#partial-timing','Friday');}
function assertLocalBindings(env){
 assert.equal(env.document.querySelectorAll('.rf-local-status').length,16);
 for(const action of allCopies){const button=env.query(action.selector),scope=button.closest('[data-copy-scope]');assert.equal(scope,button.closest(action.owner),action.id+' nearest native scope');assert.equal(scope.querySelectorAll('[data-copy-status]').length,1,action.id+' one local status');assert.equal(scope.querySelector('[data-copy-status]').getAttribute('aria-live'),'polite');}
}
function globalStatuses(env){return env.document.querySelectorAll('[data-copy-status]').filter(n=>!n.className.split(/\s+/).includes('rf-local-status'));}

test('all16 actions use their exact native local status, preserve neighbours/globals and retain original payload/events',async()=>{
 for(const denied of[false,true]){
  const env=setup({clipboardFails:denied});enterExample(env);assertLocalBindings(env);assert.equal(globalStatuses(env).length,2);
  for(const action of allCopies){const button=env.query(action.selector),local=button.closest('[data-copy-scope]').querySelector('[data-copy-status]'),neighbours=env.document.querySelectorAll('.rf-local-status').filter(n=>n!==local),previous=neighbours.map(n=>n.textContent),count=env.events.length,copies=env.copied.length;
   button.focus();await env.click(action.selector);
   assert.equal(local.textContent,denied?'Copy did not work. Select the text and copy it manually.':action.status);
   assert.deepEqual(neighbours.map(n=>n.textContent),previous,action.id+' neighbours preserved');assert.deepEqual(globalStatuses(env).map(n=>n.textContent),['','']);assert.equal(env.document.activeElement,button);
   assert.equal(env.events.length,count+(denied?0:1));assert.equal(env.copied.length,copies+(denied?0:1));if(!denied){assert.equal(env.copied.at(-1),action.text);assert.deepEqual(env.events.at(-1),{type:'youoweme:partial-repayment-copy',detail:{page:'partial_repayment_follow_up',copy_type:action.type,id:action.id}})}assert.equal(env.document.querySelector('textarea'),null);
  }
 }
});

test('9f fallback keeps all16 original successful and denied exact common statuses without reader scopes',async()=>{
 for(const denied of[false,true]){const env=pageRuntime(legacyHtml,{clipboardFails:denied});env.query(original).validity={};env.query(repaid).validity={};env.run(legacyScript);enterExample(env);
  assert.equal(env.document.querySelectorAll('.rf-local-status').length,0);
  for(const action of allCopies){await env.click(action.selector);const status=action.type==='helper'?env.query('.partial-helper-results [data-copy-status]'):env.query('#partial-repayment-texts [data-copy-status]');assert.equal(status.textContent,denied?'Copy did not work. Select the text and copy it manually.':action.status);if(!denied)assert.equal(env.copied.at(-1),action.text);}
 }
});

test('local binding rejects a missing scope, removed live hook and duplicate status rather than using a global alternative',()=>{
 assertLocalBindings(pageRuntime(html));
 const changedScope=html.replace('data-category="partial-repayment" data-copy-scope>','data-category="partial-repayment">');assert.notEqual(changedScope,html);assert.throws(()=>assertLocalBindings(pageRuntime(changedScope)));
 const status='<p class="repayment-copy-status rf-local-status" aria-live="polite" data-copy-status></p>';assert.ok(html.includes(status));assert.throws(()=>assertLocalBindings(pageRuntime(html.replace(status,status.replace(' data-copy-status','')))));assert.throws(()=>assertLocalBindings(pageRuntime(html.replace(status,status+status))));
});

test('repeat on one or two buttons keeps fresh ownership, original labels and two real success events',async()=>{
 for(const same of[true,false]){const env=setup(),a=staticCopies[1],b=same?a:staticCopies[2],first=env.query(a.selector),second=env.query(b.selector),firstLabel=first.textContent,secondLabel=second.textContent;
  await env.click(a.selector);const oldTimers=[...env.timers];await env.click(b.selector);assert.equal(env.events.length,2);assert.equal(second.textContent,'Copied');
  oldTimers.forEach(timer=>timer());assert.equal(second.textContent,'Copied');assert.equal(second.closest('[data-copy-scope]').querySelector('[data-copy-status]').textContent,b.status);
  env.timers.slice(oldTimers.length).forEach(timer=>timer());assert.equal(first.textContent,firstLabel);assert.equal(second.textContent,secondLabel);assert.equal(second.closest('[data-copy-scope]').querySelector('[data-copy-status]').textContent,'');
 }
});

test('reverse promise completion tracks every success while only the owning response/timer changes its button and status',async()=>{
 for(const same of[true,false])for(const rejectOld of[false,true]){const env=setup(),pending=[];env.context.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({text,resolve,reject}));const a=staticCopies[1],b=same?a:staticCopies[2];await env.click(a.selector);await env.click(b.selector);assert.equal(pending.length,2);pending[1].resolve();for(let i=0;i<10;i++)await Promise.resolve();const button=env.query(b.selector),status=button.closest('[data-copy-scope]').querySelector('[data-copy-status]');assert.equal(status.textContent,b.status);assert.equal(button.textContent,'Copied');
  if(rejectOld)pending[0].reject(Error('older denied'));else pending[0].resolve();for(let i=0;i<10;i++)await Promise.resolve();assert.equal(env.events.length,rejectOld?1:2);assert.deepEqual(env.events.map(e=>e.detail.id),rejectOld?[b.id]:[b.id,a.id]);assert.equal(status.textContent,b.status);assert.equal(button.textContent,'Copied');env.timers.forEach(t=>t());assert.equal(button.textContent,'Copy text');assert.equal(status.textContent,'');
 }
});

test('original controller negative control reproduces the same-button stale Copied label and early shared-status clearing',async()=>{
 const env=pageRuntime(legacyHtml);env.query(original).validity={};env.query(repaid).validity={};env.run(legacyScript);const action=staticCopies[1];await env.click(action.selector);const oldTimers=[...env.timers];await env.click(action.selector);oldTimers.forEach(t=>t());assert.equal(env.query(action.selector).textContent,'Copy text');assert.equal(env.query('#partial-repayment-texts [data-copy-status]').textContent,'');env.timers.slice(oldTimers.length).forEach(t=>t());assert.equal(env.query(action.selector).textContent,'Copied');assert.equal(env.events.length,2);
});

test('current ownership also preserves the newest shared fallback on9f markup after reversed responses and old timers',async()=>{
 const env=pageRuntime(legacyHtml),pending=[];env.query(original).validity={};env.query(repaid).validity={};env.run(script);env.context.navigator.clipboard.writeText=()=>new Promise(resolve=>pending.push(resolve));const a=staticCopies[1],b=staticCopies[2];await env.click(a.selector);await env.click(b.selector);pending[1]();for(let i=0;i<10;i++)await Promise.resolve();const firstTimers=[...env.timers];assert.equal(env.query('#partial-repayment-texts [data-copy-status]').textContent,b.status);pending[0]();for(let i=0;i<10;i++)await Promise.resolve();assert.equal(env.events.length,2);assert.equal(env.query('#partial-repayment-texts [data-copy-status]').textContent,b.status);env.timers.slice(firstTimers.length).forEach(t=>t());assert.equal(env.query('#partial-repayment-texts [data-copy-status]').textContent,b.status);firstTimers.forEach(t=>t());assert.equal(env.query('#partial-repayment-texts [data-copy-status]').textContent,'');
});

const ownershipEdits=[
  [
    "(function () {\n  var copyStates = new WeakMap();\n  var statusOwners = new WeakMap();\n  function ready(callback) {\n    if (document.readyState === \"loading\") {\n",
    "(function () {\n  function ready(callback) {\n    if (document.readyState === \"loading\") {\n"
  ],
  [
    "  }\n\n  function announce(button, message, operation) {\n    var status = findStatus(button);\n    if (status && statusOwners.get(status) === operation) {\n      status.textContent = message;\n      window.setTimeout(function () {\n        if (statusOwners.get(status) !== operation) return;\n        status.textContent = \"\";\n      }, 1800);\n",
    "  }\n\n  function announce(button, message) {\n    var status = findStatus(button);\n    if (status) {\n      status.textContent = message;\n      window.setTimeout(function () {\n        status.textContent = \"\";\n      }, 1800);\n"
  ],
  [
    "    if (!text || button.disabled) return;\n\n    var previous = copyStates.get(button);\n    var originalText = previous ? previous.originalText : button.textContent;\n    var operation = { originalText: originalText };\n    copyStates.set(button, operation);\n    var status = findStatus(button);\n    if (status) {\n      statusOwners.set(status, operation);\n      status.textContent = \"\";\n    }\n    button.textContent = originalText;\n    function isCurrent() {\n      return copyStates.get(button) === operation;\n    }\n\n    copyText(text).then(function () {\n      trackCopy(type, id);\n      if (!isCurrent()) return;\n      button.textContent = \"Copied\";\n      announce(button, \"Copied \" + label + \".\", operation);\n\n      window.setTimeout(function () {\n        if (copyStates.get(button) !== operation) return;\n        button.textContent = originalText;\n      }, 1800);\n    }).catch(function () {\n      if (!isCurrent()) return;\n      announce(button, \"Copy did not work. Select the text and copy it manually.\", operation);\n    });\n  }\n",
    "    if (!text || button.disabled) return;\n\n    var originalText = button.textContent;\n\n    copyText(text).then(function () {\n      button.textContent = \"Copied\";\n      announce(button, \"Copied \" + label + \".\");\n      trackCopy(type, id);\n\n      window.setTimeout(function () {\n        button.textContent = originalText;\n      }, 1800);\n    }).catch(function () {\n      announce(button, \"Copy did not work. Select the text and copy it manually.\");\n    });\n  }\n"
  ]
];
test('only the reviewed ownership changes alter the controller, with unique fragments and negative source controls',()=>{
 const sha=s=>createHash('sha256').update(s).digest('hex');let restored=script;
 for(const[now,was]of ownershipEdits){assert.equal(restored.split(now).length,2);restored=restored.replace(now,()=>was)}assert.equal(restored,legacyScript);
 assert.equal(sha(script),'36043e5e8c369e2be8c1658a844dadccba456e4e5fe9f4c9945b4d412708a55a');assert.equal(sha(legacyScript),'c2487e2b441b18cfca6d8641172d149e7b023548d5fa73c4c8f63cafe9545b54');assert.match(html,/src="\/scripts\/partial-repayment-follow-up\.js\?v=reader047-copy-1"/);
 for(const[now]of ownershipEdits){for(const changed of[script.replace(now,now+'/* changed */'),script.replace(now,''),script.replace(now,now+now)])assert.notEqual(sha(changed),'36043e5e8c369e2be8c1658a844dadccba456e4e5fe9f4c9945b4d412708a55a')}
});
