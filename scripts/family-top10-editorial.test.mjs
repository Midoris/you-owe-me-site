import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-family-for-temporary-financial-help/index.html"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {routeReviews,inverse} from '../tests/helpers/reviewed-family-top10.mjs';

const file='blog/how-to-ask-family-for-temporary-financial-help/index.html';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const rawCurrent=read(file),raw=projectSeoQueue(rawCurrent,file),before=inverse(raw,file),css=read('styles/reader-family-request.css');
const copier=read('scripts/temporary-financial-help-answer.js'),helper=read('scripts/family-top10-copy-feedback.js');
const old=parseStaticPage(before),sha=s=>createHash('sha256').update(s).digest('hex');
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,omit=[])=>Object.fromEntries([...n.attributes].filter(([k])=>!omit.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const approved={
 'ask-dad-groceries-example':'Hi Dad, could you lend me $80 for groceries until Friday? I get paid then and can pay you back. It’s okay if you can’t.',
 'simple-family-money-ask':'Hi [Name], I’m short [amount] for [purpose]. Could you help? Before you decide, can we talk about whether it would be a gift or a loan and when I could repay you or check in? It’s okay to say no.'};
const eventName='youoweme:temporary-financial-help-copy';
function semantic(source){
 const d=parseStaticPage(source);
 assert.equal(d.querySelector('.temporary-help-hero .lt-eyebrow'),null);
 assert.equal(text(d.querySelector('.lt-heroBody')),'Say what you need and whether you’re asking for a gift or a loan. Give them room to say no.');
 assert.equal(text(d.querySelector('.temporary-help-note')),'You Owe Me doesn’t lend money or arrange financial help.');
 for(const [id,message] of Object.entries(approved)){
  const node=d.querySelector(`[data-template-id="${id}"] .template-card__message`);
  assert.equal(text(node),message);assert.equal(node.getAttribute('data-template'),message);
 }
 const card=d.querySelector('.family-help-continuation');
 assert.equal(text(card.querySelector('h2')),'Track only what you agreed to repay');
 assert.equal(text(card.querySelector('.family-top10-repayment')),'Enter only the $120 loan in You Owe Me. Record a $30 repayment and you’ll see $90 left.');
 assert.deepEqual(card.querySelectorAll('.family-top10-repayment strong').map(text),['$90 left']);
 assert.deepEqual(card.querySelectorAll('.family-request-split b').map(text),['$80','$120']);
 assert.equal(text(card.querySelector('.temporary-help-app-pricing')),'Set a reminder on your iPhone or iPad for the next check-in.');
 assert.equal(card.querySelectorAll('.lt-primaryCta').length,0);
 assert.equal(text(card.querySelector('.family-top10-tracking-link')),'See how tracking works');
 assert.equal(text(card.querySelector('[data-iphone-handoff-instruction]')),'Scan with your iPhone');
 assert.equal(text(card.querySelector('.iphone-handoff__fallback')),'View on the App Store');
}

test('raw family Round1 exact payloads, gift/loan boundary and thirty-dollar partial repayment',()=>semantic(raw));
test('raw family preserves SEO/FAQ, all other templates, thirteen controls, links, images and manual record',()=>{
 const d=parseStaticPage(raw);
 assert.equal(raw.match(/<head>[\s\S]*?<\/head>/)[0].replace('/styles/reader-family-request.css?v=top10-20261226-1','/styles/reader-family-request.css'),before.match(/<head>[\s\S]*?<\/head>/)[0]);
 assert.equal(text(d.querySelector('.faq-list')),text(old.querySelector('.faq-list')));
 assert.equal(text(d.querySelector('#temporary-support-record-template')),text(old.querySelector('#temporary-support-record-template')));
 assert.equal(d.querySelectorAll('[data-copy-template], [data-copy-text-target]').length,13);
 for(const card of old.querySelectorAll('[data-template-id]')){
  const id=card.getAttribute('data-template-id'),current=d.querySelector(`[data-template-id="${id}"]`);
  assert.deepEqual(attrs(current),attrs(card));
  assert.deepEqual(attrs(current.querySelector('button')),attrs(card.querySelector('button')));
  if(!approved[id])assert.equal(current.textContent,card.textContent,id);
 }
 const records=(doc,sel)=>doc.querySelectorAll(sel).map(n=>JSON.stringify(attrs(n,['class']))).sort();
 assert.deepEqual(records(d,'a[href]'),records(old,'a[href]'));
 assert.deepEqual(records(d,'img,source'),records(old,'img,source'));
 assert.deepEqual(attrs(d.querySelector('#family-help-app-download')),attrs(old.querySelector('#family-help-app-download')));
 assert.equal(raw.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0],before.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0]);
 assert.match(css,/iphone-handoff__qr\{width:177px;height:177px/);
 assert.match(css,/\.is-copy-success \[data-copy-feedback\]\{position:absolute!important/);
 assert.doesNotMatch(css,/\.is-copy-success[^}]*display:none/);
 assert.equal(d.querySelectorAll('input,select,textarea,form').length,0);
});

for(const options of [{},{clipboardFails:true},{clipboardFails:true,fallbackFails:true}])test('raw family full copy runtime '+JSON.stringify(options),async()=>{
 const e=pageRuntime(rawCurrent,options);e.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>e.selections.at(-1)?.textContent.trim()||''});
 e.run(copier);e.run(helper);
 for(const button of e.document.querySelectorAll('[data-copy-template], [data-copy-text-target]')){
  const type=button.hasAttribute('data-copy-template')?'template':'record',id=button.getAttribute(type==='template'?'data-copy-template':'data-copy-text-target');
  const selector=type==='template'?`[data-copy-template="${id}"]`:`[data-copy-text-target="${id}"]`;
  const card=button.closest('.template-card, .temporary-help-card'),source=type==='template'?e.query(`[data-template-id="${id}"] .template-card__message`):e.query('#'+id);
  const expected=approved[id]|| (type==='template'?text(old.querySelector(`[data-template-id="${id}"] .template-card__message`)):text(old.querySelector('#'+id)));
  assert.equal(text(source),expected);
  const previousEvents=e.events.length;button.focus();await e.click(selector);
  if(options.fallbackFails){assert.equal(e.events.length,previousEvents);assert.equal(button.textContent,'Selected');assert.equal(card.className.split(/\s+/).includes('is-copy-success'),false);assert.equal(text(e.selections.at(-1)),expected);assert.match(text(card.querySelector('[data-copy-feedback]')),/Text selected/);}
  else{assert.equal(e.copied.at(-1).replace(/\s+/g,' ').trim(),expected);assert.equal(e.events.length,previousEvents+1);assert.deepEqual(e.events.at(-1),{type:eventName,detail:{copy_type:type,id}});assert.equal(button.textContent,'Copied');assert.equal(card.className.split(/\s+/).includes('is-copy-success'),true);assert.ok(card.querySelector('[data-copy-feedback]').textContent);}
  assert.equal(e.document.activeElement,button);assert.equal(e.document.querySelectorAll('textarea').length,0);
  for(const timer of e.timers.splice(0))timer();
 }
 assert.doesNotMatch(JSON.stringify(e.events),/Hi Dad|\$80|for groceries|\[Name\]/);
});

test('family success presentation does not hide a later failure or bind the sibling guide',async()=>{
 const options={},e=pageRuntime(rawCurrent,options);e.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>e.selections.at(-1)?.textContent.trim()||''});e.run(copier);e.run(helper);
 const selector='[data-copy-template="ask-dad-groceries-example"]',button=e.query(selector),card=button.closest('.template-card');await e.click(selector);assert.equal(card.className.split(/\s+/).includes('is-copy-success'),true);
 options.clipboardFails=true;options.fallbackFails=true;await e.click(selector);assert.equal(card.className.split(/\s+/).includes('is-copy-success'),false);assert.equal(button.textContent,'Selected');
 const sibling=pageRuntime(read('blog/how-to-support-someone-financially-without-confusion/index.html'));sibling.run(helper);assert.equal(sibling.listeners.size,0);
});

test('family inverse is path/hash bound, exact, idempotent and leaves every unknown mutation visible',()=>{
 for(const review of routeReviews){const source=projectSeoQueue(read(review.file),review.file),previous=inverse(source,review.file);assert.equal(sha(source),review.after);assert.equal(sha(previous),review.before);assert.equal(inverse(previous,review.file),previous);assert.equal(inverse(Buffer.from(source),review.file).toString(),previous);assert.equal(inverse(source,'unknown/'+review.file),source);for(const[now]of review.pairs){assert.equal(source.split(now).length,2);for(const position of [0,Math.floor(now.length/2),now.length]){const changed=source.replace(now,()=>now.slice(0,position)+'UNREVIEWED'+now.slice(position));assert.equal(inverse(changed,review.file),changed);}assert.equal(inverse(source+now,review.file),source+now);}}
});
test('family raw semantic guards reject wrong loan, gift and repayment outcomes and mismatched copy payload',()=>{
 for(const[from,to]of [['Record a $30 repayment','Record a $40 repayment'],['<strong>$90 left</strong>','<strong>$80 left</strong>'],['<b>$80</b>','<b>$120</b>'],['You Owe Me doesn’t lend money','You Owe Me lends money'],['data-template="'+approved['ask-dad-groceries-example']+'"','data-template="wrong copied message"']]){assert.ok(raw.includes(from));assert.throws(()=>semantic(raw.replace(from,to)));}
});
