import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const script=read('scripts/repayment-reminder-text-examples.js');
const html=read('blog/how-to-politely-say-no-when-people-ask-for-money/index.html');
const eventName='youoweme:tool-template-copy',selector=id=>`[data-copy-template="${id}"]`;
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const runTimers=e=>{for(const timer of e.timers.splice(0))timer();};
function fixture(options={}){
  const e=pageRuntime(html,options);
  if(options.globalFeedback)for(const n of e.document.querySelectorAll('[data-copy-feedback]'))n.parentNode.removeChild(n);
  // Conditional browser focus model only: the shared fixture's native select()
  // merely marks selection. This does not claim observed Chrome BODY behavior.
  if(options.focusModel){
    const connected=n=>Object.defineProperty(n,'isConnected',{get:()=>e.document.contains(n)});[e.document,...e.document.querySelectorAll('*')].forEach(connected);
    const create=e.document.createElement;e.document.createElement=tag=>{const n=create(tag);connected(n);if(tag==='textarea')n.select=()=>{if(options.selectThrows)throw Error('Selection denied');n.focus();};return n;};
    const remove=e.document.body.removeChild.bind(e.document.body);e.document.body.removeChild=n=>{const active=e.document.activeElement===n,result=remove(n);if(active)e.document.activeElement=e.document.body;return result;};
  }
  e.run(script);e.buttons=e.document.querySelectorAll('[data-copy-template]');return e;
}
function feedback(e,b){return b.closest('.template-card').querySelector('[data-copy-feedback]')||e.query('[data-copy-status]');}
function pendingClipboard(e){const pending=[];e.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({text,resolve(){e.copied.push(text);resolve();},reject}));return pending;}
const click=(e,b)=>e.click(selector(b.getAttribute('data-copy-template')));
function assertEvent(e,b,page='polite_no_answer'){const card=b.closest('.template-card');assert.deepEqual(e.events.at(-1),{type:eventName,detail:{page,template_id:b.getAttribute('data-copy-template'),tone:card.getAttribute('data-tone'),category:card.getAttribute('data-category')}});}

for(const sameCard of[false,true])test(`late old native rejection cannot invoke fallback after a newer Copy; same card=${sameCard}`,async()=>{
  const e=fixture(),pending=pendingClipboard(e),first=e.buttons[0],last=e.buttons[sameCard?0:1];let fallbacks=0;e.document.execCommand=()=>{fallbacks++;return true;};
  await click(e,first);await click(e,last);pending[1].resolve();await flush();const message=feedback(e,last).textContent;
  pending[0].reject(Error('Older denial'));await flush();assert.equal(fallbacks,0);assert.deepEqual(e.copied,[pending[1].text]);assert.equal(e.events.length,1);assertEvent(e,last);assert.equal(feedback(e,last).textContent,message);
});

test('obsolete native success cannot replace current status or emit stale metadata; native writes are never retried',async()=>{
  const e=fixture({globalFeedback:true}),pending=pendingClipboard(e),first=e.buttons[0],last=e.buttons[1],label=last.textContent;
  await click(e,first);await click(e,last);pending[1].resolve();await flush();const message=feedback(e,last).textContent;pending[0].resolve();await flush();
  assert.equal(e.copied.length,2,'both real native completions occur; no compensation/retry');assert.equal(e.events.length,1);assertEvent(e,last);assert.equal(feedback(e,last).textContent,message);runTimers(e);assert.equal(last.textContent,label);
});

test('shared global status has operation ownership and old timers cannot clear the next card result',async()=>{
  const e=fixture({globalFeedback:true}),first=e.buttons[0],last=e.buttons[1],firstLabel=first.textContent;
  await click(e,first);const oldTimers=e.timers.splice(0);await click(e,last);const latest=feedback(e,last).textContent;
  for(const timer of oldTimers)timer();assert.equal(first.textContent,firstLabel);assert.equal(last.textContent,'Copied');assert.equal(feedback(e,last).textContent,latest);runTimers(e);assert.equal(feedback(e,last).textContent,'');
});

test('local feedback remains independent while same-button repeats supersede old label/status resets',async()=>{
  const e=fixture(),first=e.buttons[0],last=e.buttons[1],label=first.textContent;
  await click(e,first);const old=e.timers.splice(0);await click(e,first);for(const timer of old)timer();assert.equal(first.textContent,'Copied');assert.match(feedback(e,first).textContent,/^Copied /);
  const firstTimers=e.timers.splice(0);await click(e,last);for(const timer of firstTimers)timer();assert.equal(first.textContent,label);assert.equal(feedback(e,first).textContent,'');assert.match(feedback(e,last).textContent,/^Copied /);runTimers(e);
});

test('a current failure resets a previous Copied label and queued old timers cannot clear manual feedback',async()=>{
  const options={},e=fixture(options),b=e.buttons[0],label=b.textContent;await click(e,b);const old=e.timers.splice(0);options.clipboardFails=true;options.fallbackFails=true;await click(e,b);
  assert.equal(b.textContent,label);assert.equal(e.events.length,1);const message=feedback(e,b).textContent;assert.match(message,/Copy did not work/);for(const timer of old)timer();assert.equal(feedback(e,b).textContent,message);assert.equal(e.document.querySelectorAll('textarea').length,0);
});

for(const outcome of['true','false','throw','select-throw'])test(`conditional fallback focus/cleanup contract: ${outcome}`,async()=>{
  const options={focusModel:true,selectThrows:outcome==='select-throw'},e=fixture(options),b=e.buttons[0];e.window.navigator.clipboard=undefined;
  e.document.execCommand=()=>{if(outcome==='throw')throw Error('Copy denied');if(outcome==='false')return false;e.copied.push(e.document.querySelector('textarea').value);return true;};b.focus();await click(e,b);
  assert.equal(e.document.querySelectorAll('textarea').length,0);assert.ok(e.document.activeElement===b,'restores initiating button');assert.equal(e.events.length,outcome==='true'?1:0);assert.equal(e.copied.length,outcome==='true'?1:0);if(outcome!=='true')assert.match(feedback(e,b).textContent,/copy it manually/);
});

test('late current denial restores the current actual control and never steals intentionally moved fallback focus',async()=>{
  const e=fixture({focusModel:true}),pending=pendingClipboard(e),b=e.buttons[0],other=e.buttons[1];b.focus();await click(e,b);other.focus();pending[0].reject(Error('Denied later'));await flush();assert.ok(e.document.activeElement===other,'preserves the current actual control');
  e.window.navigator.clipboard=undefined;e.document.execCommand=()=>{other.focus();return false;};b.focus();await click(e,b);assert.ok(e.document.activeElement===other,'preserves the current actual control');assert.equal(e.document.querySelectorAll('textarea').length,0);
});

test('fallback never restores a control disconnected during the operation',async()=>{
  const e=fixture({focusModel:true}),b=e.buttons[0],other=e.buttons[1];e.window.navigator.clipboard=undefined;other.focus();
  e.document.execCommand=()=>{other.parentNode.removeChild(other);return false;};await click(e,b);assert.equal(other.isConnected,false);assert.ok(e.document.activeElement===b,'uses the connected initiating button instead of a removed prior control');assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.events.length,0);
});

test('personalized tools still copy exact visible text and expose only fixed template metadata',async()=>{
  const e=pageRuntime(read('tools/repayment-reminder-text-examples/index.html'));e.run(script);
  for(const input of e.document.querySelectorAll('.repayment-customizer input'))e.edit('#'+input.id,input.getAttribute('data-placeholder')==='[amount]'?'137.29':'Synthetic private value');
  const b=e.document.querySelector('[data-copy-template]'),card=b.closest('.template-card'),text=card.querySelector('.template-card__message').textContent.trim();await click(e,b);assert.equal(e.copied.at(-1),text);assertEvent(e,b,'repayment_reminder_text_examples');assert.deepEqual(Object.keys(e.events.at(-1).detail).sort(),['category','page','template_id','tone']);assert.doesNotMatch(JSON.stringify(e.events),/Synthetic private|137.29/);
});
