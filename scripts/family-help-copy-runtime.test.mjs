import { beforeStoreAge } from '../tests/helpers/store-age-history.mjs';
import {normalizeReviewedOfferingHelpReaderSource,offeringHelpReaderReview} from '../tests/helpers/reviewed-offering-help-reader.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8');
const [html,helperHtml,script]=await Promise.all([
  read('blog/how-to-ask-family-for-temporary-financial-help/index.html'),
  read('blog/how-to-support-someone-financially-without-confusion/index.html'),
  read('scripts/temporary-financial-help-answer.js'),
]);
const giftVersion=JSON.parse(await read('tests/fixtures/family-help-gift-copy-20261210.json'));
const ids=['ask-dad-groceries-example','gentle-parent-ask','ask-with-repayment-plan','uncertain-repayment-date','ask-sibling-temporary-help','delayed-income-ask','rent-help-ask','bill-groceries-help-ask',giftVersion.current.template_id,'confirm-after-yes','reply-if-no','simple-family-money-ask'];
const eventName='youoweme:temporary-financial-help-copy';
const selector=id=>`[data-copy-template="${id}"]`;
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const runTimers=env=>{for(const timer of env.timers.splice(0))timer();};
function fixture(options={},source=html){const env=pageRuntime(source,options);env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(script);return env;}
function feedback(env,button){const card=button.closest('.template-card, .temporary-help-card');return card?.querySelector('[data-copy-feedback]')||button.closest('[data-copy-scope]')?.querySelector('[data-copy-status]')||env.query('[data-copy-status]');}
function assertEvent(actual,type,id){assert.deepEqual(actual,{type:eventName,detail:{copy_type:type,id}});}

test('all eleven original family templates plus hero example and the prepared record copy exactly visible text with both fixed event types',async()=>{
  const env=fixture();
  assert.deepEqual(env.document.querySelectorAll('[data-copy-template]').map(b=>b.getAttribute('data-copy-template')).sort(),[...ids].sort());
  assert.equal(env.document.querySelectorAll('[data-copy-text-target]').length,1);
  for(const button of env.document.querySelectorAll('[data-copy-template], [data-copy-text-target]')){
    const type=button.hasAttribute('data-copy-template')?'template':'record';
    const id=button.getAttribute(type==='template'?'data-copy-template':'data-copy-text-target');
    const source=type==='template'?env.query(`[data-template-id="${id}"] .template-card__message`):env.query('#'+id);
    if(type==='template')assert.equal(source.textContent.trim(),source.getAttribute('data-template'));
    const label=button.textContent;button.focus();
    await env.click(type==='template'?selector(id):`[data-copy-text-target="${id}"]`);
    assert.equal(env.copied.at(-1),source.textContent.trim());assertEvent(env.events.at(-1),type,id);
    assert.equal(env.document.activeElement,button);if(id==='ask-dad-groceries-example')assert.equal(feedback(env,button).textContent,'Text copied.');else assert.match(feedback(env,button).textContent,/^Copied /);
    runTimers(env);assert.equal(button.textContent,label);assert.equal(feedback(env,button).textContent,'');
  }
  assert.equal(env.events.length,13);assert.deepEqual(env.scrolls,[]);
  assert.equal(env.document.querySelectorAll('input, select, textarea, form').length,0);
});

for(const fallbackFails of[false,true])test(`hidden textarea fallback cleans up and restores its initiating button; failure=${fallbackFails}`,async()=>{
  const env=fixture({clipboardFails:true,fallbackFails}),button=env.query(selector('gentle-parent-ask')),label=button.textContent;
  button.focus();await env.click(selector('gentle-parent-ask'));
  assert.equal(env.document.activeElement,button);assert.equal(env.document.querySelectorAll('textarea').length,0);
  assert.equal(env.events.length,fallbackFails?0:1);
  if(fallbackFails){assert.equal(button.textContent,'Selected');assert.equal(feedback(env,button).textContent,'Text selected. Choose Copy or use your keyboard.');assert.equal(env.selections.length,1);assert.equal(env.scrolls.length,1);}
  runTimers(env);assert.equal(button.textContent,label);
});

test('full manual fallback remains truthful when text selection is unavailable and execCommand throws',async()=>{
  const env=fixture({clipboardFails:true}),button=env.query(selector('simple-family-money-ask')),label=button.textContent;
  env.document.execCommand=()=>{throw new Error('Clipboard denied');};env.window.getSelection=null;
  button.focus();await env.click(selector('simple-family-money-ask'));
  assert.equal(button.textContent,label);assert.equal(env.document.activeElement,button);
  assert.equal(env.document.querySelectorAll('textarea').length,0);assert.equal(env.events.length,0);
  assert.equal(feedback(env,button).textContent,'Copy did not work. Select the text and copy it manually.');
});

test('a fallback does not restore the button if another control took focus during the copy command',async()=>{
  const env=fixture({clipboardFails:true}),button=env.query(selector('gentle-parent-ask')),other=env.query(selector('reply-if-no'));
  env.document.execCommand=()=>{other.focus();return true;};button.focus();await env.click(selector('gentle-parent-ask'));
  assert.equal(env.document.activeElement,other);assert.equal(env.events.length,1);assert.equal(env.document.querySelectorAll('textarea').length,0);
});

test('a deferred normal clipboard success never steals focus from another control',async()=>{
  const env=fixture();let finish;env.window.navigator.clipboard.writeText=()=>new Promise(resolve=>{finish=resolve;});
  env.query(selector('gentle-parent-ask')).focus();await env.click(selector('gentle-parent-ask'));
  const other=env.query(selector('reply-if-no'));other.focus();finish();await flush();
  assert.equal(env.document.activeElement,other);assert.equal(env.events.length,1);
});

test('a deferred clipboard denial restores the control focused before fallback, without scrolling it',async()=>{
  const env=fixture();let deny;env.window.navigator.clipboard.writeText=()=>new Promise((resolve,reject)=>{deny=reject;});
  env.query(selector('gentle-parent-ask')).focus();await env.click(selector('gentle-parent-ask'));
  const other=env.query(selector('reply-if-no'));other.focus();
  const focus=other.focus.bind(other),focusOptions=[];other.focus=options=>{focusOptions.push(options);focus();};
  deny(new Error('Denied later'));await flush();
  assert.equal(env.document.activeElement,other);assert.equal(focusOptions.length,1);assert.equal(focusOptions[0].preventScroll,true);
  assert.equal(env.events.length,1);assert.equal(env.copied.length,1);assert.equal(env.document.querySelectorAll('textarea').length,0);
});

test('same pending button ignores a duplicate click while an older different-button denial cannot overwrite a new copy',async()=>{
  const same=fixture(),requests=[];same.window.navigator.clipboard.writeText=text=>new Promise(resolve=>requests.push(()=>{same.copied.push(text);resolve();}));await same.click(selector('gentle-parent-ask'));await same.click(selector('gentle-parent-ask'));assert.equal(requests.length,1);requests[0]();await flush();assert.equal(same.events.length,1);
  const env=fixture(),pending=[];let fallbacks=0;env.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({resolve(){env.copied.push(text);resolve();},reject}));env.document.execCommand=()=>{fallbacks++;return true;};
  const first=env.query(selector('gentle-parent-ask')),last=env.query(selector('reply-if-no'));first.focus();await env.click(selector('gentle-parent-ask'));last.focus();await env.click(selector('reply-if-no'));pending[1].resolve();await flush();const status=feedback(env,last).textContent;pending[0].reject(new Error('Older request denied'));await flush();assert.equal(fallbacks,0);assert.equal(env.copied.length,1);assert.equal(env.events.length,1);assert.equal(env.selections.length,0);assert.equal(env.document.activeElement,last);assert.equal(last.textContent,'Copied');assert.equal(feedback(env,last).textContent,status);
});

test('rapid mixed results retain authored labels and old timers cannot clear a newer result',async()=>{
  for(const outcomes of[[true,true],[true,false],[false,true],[false,false]]){
    const options={},env=fixture(options),button=env.query(selector('gentle-parent-ask')),label=button.textContent;
    for(const success of outcomes){options.clipboardFails=!success;options.fallbackFails=!success;await env.click(selector('gentle-parent-ask'));}
    const latest=button.textContent,status=feedback(env,button).textContent;
    for(const oldTimer of env.timers.splice(0,2))oldTimer();
    assert.equal(button.textContent,latest);assert.equal(feedback(env,button).textContent,status);
    runTimers(env);assert.equal(button.textContent,label);
    assert.equal(env.events.length,outcomes.filter(Boolean).length);assert.equal(env.copied.length,outcomes.filter(Boolean).length);
  }
});

test('only the latest different-button result emits success when native promises finish out of order',async()=>{
  for(const outcomes of[[true,true],[true,false],[false,true],[false,false]]){
    const env=fixture(),pending=[];env.document.execCommand=()=>false;env.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({finish(){if(outcomes[pending.indexOf(this)]){env.copied.push(text);resolve();}else reject(new Error('Denied'));}}));
    const button=env.query(selector('reply-if-no')),label=button.textContent;await env.click(selector('gentle-parent-ask'));await env.click(selector('reply-if-no'));pending[1].finish();await flush();const latest=button.textContent,status=feedback(env,button).textContent;pending[0].finish();await flush();assert.equal(button.textContent,latest);assert.equal(feedback(env,button).textContent,status);assert.equal(env.events.length,outcomes[1]?1:0);assert.equal(env.copied.length,outcomes.filter(Boolean).length);runTimers(env);assert.equal(button.textContent,label);
  }
});

test('unchanged helper-side consumer keeps every template/record and legacy scoped status fallback',async()=>{
  const helperHtml=normalizeReviewedOfferingHelpReaderSource(beforeStoreAge(await read(offeringHelpReaderReview.file),offeringHelpReaderReview.file),offeringHelpReaderReview.file); // This historical shared-status fixture alone sees 9f.
  const env=fixture({},helperHtml),buttons=env.document.querySelectorAll('[data-copy-template], [data-copy-text-target]');
  assert.ok(buttons.length>1);assert.equal(env.document.querySelectorAll('[data-copy-feedback]').length,0);
  const kinds=new Set();
  for(const button of buttons){
    const type=button.hasAttribute('data-copy-template')?'template':'record',id=button.getAttribute(type==='template'?'data-copy-template':'data-copy-text-target');kinds.add(type);
    const source=type==='template'?env.query(`[data-template-id="${id}"] .template-card__message`):env.query('#'+id),label=button.textContent;
    await env.click(type==='template'?selector(id):`[data-copy-text-target="${id}"]`);assert.equal(env.copied.at(-1),source.textContent.trim());assertEvent(env.events.at(-1),type,id);
    assert.match(feedback(env,button).textContent,/^Copied /);runTimers(env);assert.equal(button.textContent,label);
  }
  assert.deepEqual([...kinds].sort(),['record','template']);assert.equal(env.events.length,buttons.length);
});

test('record labels and legacy helper shared-status timers stay independently owned',async()=>{
  const helperHtml=normalizeReviewedOfferingHelpReaderSource(beforeStoreAge(await read(offeringHelpReaderReview.file),offeringHelpReaderReview.file),offeringHelpReaderReview.file); // This historical shared-status fixture alone sees 9f.
  const options={},env=fixture(options),record=env.query('[data-copy-text-target]');
  const id=record.getAttribute('data-copy-text-target'),label=record.textContent;
  await env.click(`[data-copy-text-target="${id}"]`);options.clipboardFails=true;options.fallbackFails=true;
  await env.click(`[data-copy-text-target="${id}"]`);const current=feedback(env,record).textContent;
  for(const oldTimer of env.timers.splice(0,2))oldTimer();assert.equal(feedback(env,record).textContent,current);assert.equal(record.textContent,'Selected');
  runTimers(env);assert.equal(record.textContent,label);assert.equal(env.events.length,1);

  const helperOptions={},helper=fixture(helperOptions,helperHtml),templates=helper.document.querySelectorAll('[data-copy-template]');
  // Exercise the original document-wide fallback when optional scoped statuses are unavailable.
  for(const status of helper.document.querySelectorAll('[data-copy-status]').slice(1))status.parentNode.removeChild(status);
  const first=templates[0],second=templates[1];assert.ok(second);
  assert.equal(feedback(helper,first),feedback(helper,second));
  await helper.click(selector(first.getAttribute('data-copy-template')));helperOptions.clipboardFails=true;helperOptions.fallbackFails=true;
  await helper.click(selector(second.getAttribute('data-copy-template')));const latest=feedback(helper,second).textContent;
  for(const oldTimer of helper.timers.splice(0,2))oldTimer();assert.equal(feedback(helper,second).textContent,latest);
  runTimers(helper);assert.equal(helper.events.length,1);
});


test('current gift version copies its explicit non-repayable request with unchanged event fields and truthful fallback',async()=>{
 const gift=giftVersion.current;
 for(const options of[{}, {clipboardFails:true}, {clipboardFails:true,fallbackFails:true}]){
  const env=fixture(options),button=env.query(selector(gift.template_id)),card=button.closest('.template-card'),source=card.querySelector('.template-card__message'),continuation=env.query('.family-help-continuation'),parent=continuation.parentNode,label=button.textContent;
  assert.equal(env.document.querySelectorAll('[data-copy-template]').length,12);assert.equal(env.document.querySelectorAll('[data-copy-text-target]').length,1);assert.equal(env.document.querySelectorAll(selector(giftVersion.previous_template_id)).length,0);
  const cards=env.document.querySelectorAll('#ask-family-money-templates [data-template-id]');assert.equal(cards[0].getAttribute('data-template-id'),'gentle-parent-ask');assert.equal(cards[1],card);
  assert.equal(card.querySelector('h3').textContent,gift.heading);assert.equal(card.getAttribute('data-tone'),gift.tone);assert.equal(card.getAttribute('data-category'),gift.category);assert.equal(button.getAttribute('aria-label'),gift.aria_label);assert.equal(source.textContent,gift.payload);assert.equal(source.getAttribute('data-template'),gift.payload);
  button.focus();await env.click(selector(gift.template_id));assert.equal(env.document.activeElement,button);assert.equal(env.document.querySelectorAll('textarea').length,0);
  if(options.fallbackFails){assert.equal(env.events.length,0);assert.equal(env.copied.length,0);assert.equal(button.textContent,'Selected');assert.equal(env.selections.at(-1).textContent,gift.payload);assert.equal(feedback(env,button).textContent,'Text selected. Choose Copy or use your keyboard.');}
  else{assert.equal(env.copied.at(-1),gift.payload);assert.equal(env.events.length,1);assertEvent(env.events[0],'template',gift.template_id);assert.equal(feedback(env,button).textContent,'Copied '+gift.heading+'.');}
  assert.equal(continuation.parentNode,parent);assert.equal(env.document.querySelectorAll('.family-help-continuation').length,1);assert.match(continuation.textContent,/Enter only the \$120 loan.*Record a \$30 repayment.*\$90 left/);assert.equal(env.document.querySelectorAll('input,select,textarea,form').length,0);runTimers(env);assert.equal(button.textContent,label);assert.equal(feedback(env,button).textContent,'');
 }
});

for(const fallbackFails of [false,true])test(`054 actual eleven local-feedback controls preserve payloads, authored labels, event fields and cleanup; fallback failure=${fallbackFails}`,async()=>{
 const env=fixture({clipboardFails:true,fallbackFails},helperHtml),buttons=env.document.querySelectorAll('[data-copy-template],[data-copy-text-target]');assert.equal(buttons.length,11);assert.equal(env.document.querySelectorAll('[data-copy-feedback]').length,11);
 for(const button of buttons){const type=button.hasAttribute('data-copy-template')?'template':'record',id=button.getAttribute(type==='template'?'data-copy-template':'data-copy-text-target'),source=type==='template'?env.query(`[data-template-id="${id}"] .template-card__message`):env.query('#'+id),label=button.textContent,before=env.events.length;button.focus();await env.click(type==='template'?selector(id):`[data-copy-text-target="${id}"]`);await flush();assert.equal(env.document.activeElement,button);assert.equal(env.document.querySelectorAll('textarea').length,0);if(fallbackFails){assert.equal(env.events.length,before);assert.equal(button.textContent,'Selected');assert.equal(feedback(env,button).textContent,'Text selected. Use your keyboard to copy it.');assert.equal(env.selections.at(-1).textContent.trim(),source.textContent.trim())}else{assert.equal(env.copied.at(-1),source.textContent.trim());assert.equal(button.textContent,'Copied');assertEvent(env.events.at(-1),type,id);assert.match(feedback(env,button).textContent,/^Copied /)}runTimers(env);assert.equal(button.textContent,label);assert.equal(feedback(env,button).textContent,'')}
});
test('054 actual page without its eleven optional local statuses still exercises native original scoped and document-wide fallback scenarios',async()=>{
 const current=fixture({},helperHtml);for(const n of current.document.querySelectorAll('[data-copy-feedback]'))n.parentNode.removeChild(n);assert.equal(current.document.querySelectorAll('[data-copy-feedback]').length,0);const buttons=current.document.querySelectorAll('[data-copy-template],[data-copy-text-target]');assert.equal(buttons.length,11);for(const b of buttons){const type=b.hasAttribute('data-copy-template')?'template':'record',id=b.getAttribute(type==='template'?'data-copy-template':'data-copy-text-target'),source=type==='template'?current.query(`[data-template-id="${id}"] .template-card__message`):current.query('#'+id),label=b.textContent;await current.click(type==='template'?selector(id):`[data-copy-text-target="${id}"]`);await flush();assert.equal(current.copied.at(-1),source.textContent.trim());assertEvent(current.events.at(-1),type,id);assert.match(feedback(current,b).textContent,/^Copied /);runTimers(current);assert.equal(b.textContent,label)}
 const options={},helper=fixture(options,helperHtml);for(const n of helper.document.querySelectorAll('[data-copy-feedback]'))n.parentNode.removeChild(n);for(const n of helper.document.querySelectorAll('[data-copy-status]').slice(1))n.parentNode.removeChild(n);const templates=helper.document.querySelectorAll('[data-copy-template]'),first=templates[0],second=templates[1];assert.equal(feedback(helper,first),feedback(helper,second));await helper.click(selector(first.getAttribute('data-copy-template')));options.clipboardFails=true;options.fallbackFails=true;await helper.click(selector(second.getAttribute('data-copy-template')));await flush();const latest=feedback(helper,second).textContent;for(const t of helper.timers.splice(0,2))t();assert.equal(feedback(helper,second).textContent,latest);runTimers(helper);assert.equal(helper.events.length,1);
});

test('054 current deferred success/failure, same and mixed buttons keep legacy events and authored labels while each local live node owns its timer',async()=>{
 const historical=normalizeReviewedOfferingHelpReaderSource(helperHtml,offeringHelpReaderReview.file),selectors=[selector('clarify-before-saying-yes'),selector('offer-help-gift'),'[data-copy-text-target="supporter-record-template"]'];
 for(const pair of [[0,1],[2,2],[2,0],[0,2]])for(const outcomes of [[true,true],[true,false],[false,true],[false,false]])for(const order of [[0,1],[1,0]])for(const fallback of [false,true]){
  const snapshots=[];for(const page of [helperHtml,historical]){const e=fixture({},page),pending=[];e.document.execCommand=()=>fallback;e.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({finish(i){if(outcomes[i]){e.copied.push(text);resolve()}else reject(Error('Synthetic refusal'))}}));await e.click(selectors[pair[0]]);await e.click(selectors[pair[1]]);for(const i of order){pending[i].finish(i);await flush()}const buttons=e.document.querySelectorAll('[data-copy-template],[data-copy-text-target]');assert.equal(e.document.querySelectorAll('textarea').length,0);for(const b of buttons){assert.equal(b.getAttribute('type'),'button');assert.equal(b.hasAttribute('disabled'),false);if(page===helperHtml){assert.equal(b.hasAttribute('aria-busy'),false);const status=feedback(e,b);assert(status.hasAttribute('data-copy-feedback'));if(b.textContent==='Copied')assert.match(status.textContent,/^Copied /);if(b.textContent==='Selected')assert.equal(status.textContent,'Text selected. Use your keyboard to copy it.')}}snapshots.push({copied:e.copied,events:e.events,labels:buttons.map(n=>n.textContent)});runTimers(e);for(const b of buttons){assert.equal(b.textContent,b.hasAttribute('data-copy-text-target')?'Copy record':'Copy text');assert.equal(feedback(e,b).textContent,'')}}assert.deepEqual(snapshots[0],snapshots[1],JSON.stringify({pair,outcomes,order,fallback}))
 }
 for(const page of [helperHtml,historical]){const e=fixture({},page);e.window.navigator.clipboard.writeText=()=>{throw Error('Historical synchronous clipboard error')};await assert.rejects(e.click(selectors[0]),/Historical synchronous clipboard error/)}
});
