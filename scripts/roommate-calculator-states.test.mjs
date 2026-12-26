import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/roommate-bill-split-calculator/index.html", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {normalizeReviewedFrenchBorrowSmsSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedLoanTrackerSnapshotSource,normalizeReviewedRoommateCalculatorStatesSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {readSeoDateHistoricalRegistry} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const {contentRegistry}=await readSeoDateHistoricalRegistry();
const read=f=>projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),base='6fbe197c652bf1d76d15cdfb4a2e1b613e60e11f',old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'});
const file='tools/roommate-bill-split-calculator/index.html',html=read(file),source=read('scripts/roommate-bill-split-calculator.js'),model=createRequire(import.meta.url)('./roommate-bill-split-model.js');
const action=name=>`[data-action="${name}"]`,controls=(e,prefix)=>e.document.querySelectorAll('input,select').filter(n=>n.id.startsWith(prefix)),edit=(e,node,value,type='input')=>e.edit('#'+node.id,value,type),flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
function fixture(options={}){
 const e=pageRuntime(html,options),decorate=node=>{const matches=node.matches.bind(node);node.matches=selector=>selector.split(',').some(part=>{const prefix=part.trim().match(/^([\w-]+)?\[([\w-]+)\^=["']([^"']*)["']\]$/);return prefix?(!prefix[1]||node.tagName===prefix[1])&&(node.getAttribute(prefix[2])||'').startsWith(prefix[3]):matches(part);});};
 [e.document,...e.document.querySelectorAll('*')].forEach(decorate);const create=e.document.createElement;e.document.createElement=tag=>{const node=create(tag);decorate(node);return node;};
 e.confirmations=[];e.window.confirm=text=>{e.confirmations.push(text);return options.confirm!==false;};e.window.matchMedia=query=>({matches:query==='(prefers-reduced-motion: reduce)'&&Boolean(options.reduceMotion)});e.window.RoommateBillSplitModel=model;e.run(source);return e;
}
function pending(e){const requests=[];e.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>requests.push({text,resolve(){e.copied.push(text);resolve();},reject}));return requests;}
const admissions=JSON.parse(read('tests/fixtures/roommate-calculator-states-reviewed-admissions.json'));

test('roommate states inverses remain exact, parent-safe, idempotent and mutation-sensitive on five scoped paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'styles/roommate-bill-split-calculator.css','scripts/roommate-bill-split-calculator.js','content/content-registry.mjs','sitemap.xml'].sort());
 for(const[f,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedLoanTrackerSnapshotSource(read(f),f),before=old(f);let restored=current;
  for(const[now,was]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,f);restored=restored.replace(now,()=>was);}
  assert.equal(restored,before,f);assert.equal(normalizeReviewedRoommateCalculatorStatesSource(current,f),before,f);assert.equal(normalizeReviewedRoommateCalculatorStatesSource(before,f),before,f+': parent');assert.equal(normalizeReviewedRoommateCalculatorStatesSource(normalizeReviewedRoommateCalculatorStatesSource(current,f),f),before,f+': twice');assert.equal(normalizeReviewedRoommateCalculatorStatesSource(Buffer.from(current),f).toString(),before,f+': Buffer');assert.equal(normalizeReviewedRoommateCalculatorStatesSource(current,'unknown/'+f),current,f+': path');assert.equal(normalizeReviewedSeoSource(current,f),normalizeReviewedSeoSource(before,f),f+': chain');
  for(const[now]of pairs){for(const pos of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,pos)+'\nUNREVIEWED CHANGE\n'+now.slice(pos));assert.notEqual(normalizeReviewedRoommateCalculatorStatesSource(changed,f),before,f);assert.notEqual(normalizeReviewedSeoSource(changed,f),normalizeReviewedSeoSource(before,f),f);}assert.notEqual(normalizeReviewedRoommateCalculatorStatesSource(current+now,f),before,f+': duplicate');}
 }
});

test('actual initial state is two roommates and one empty bill, with no result, no hidden reverse balances and no dynamic copy',async()=>{
 const e=fixture();assert.equal(controls(e,'roommate-name-').length,2);assert.equal(controls(e,'expense-amount-').length,1);assert.equal(controls(e,'expense-amount-')[0].value,'');assert.equal(controls(e,'expense-description-')[0].value,'');assert.equal(e.query(action('load-example')).textContent,'Load example month');assert.equal(e.query('[data-result-warning]').textContent,'Add a shared bill or previous balance to see who owes whom.');assert.ok(e.query('[data-result-warning]').className.includes('roommate-empty-instruction'));
 for(const n of e.document.querySelectorAll('.roommate-results-panel .roommate-result-block'))assert.equal(n.hidden,true);assert.equal(e.query('.roommate-audit-details').hidden,true);assert.equal(e.query('.roommate-see-result').hidden,true);
 for(const selector of['[data-settlement-list]','[data-balance-summary]','[data-monthly-summary]','[data-generated-message]','[data-detailed-summary]'])assert.equal(e.query(selector).textContent,'');
 for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.equal(e.copied.length,0);}
 await e.click(action('copy-static-message'));assert.equal(e.copied.length,1,'independent static example stays usable');assert.deepEqual(e.events,[]);
});

test('repayment-only results wait for an original balance and recover to valid previous-only and settled results',async()=>{
 const e=fixture();await e.click(action('add-repayment'));edit(e,controls(e,'repayment-amount-')[0],'15');assert.equal(e.query('[data-result-warning]').textContent,'Add the original bill or previous balance before applying a repayment.');assert.equal(e.query('[data-settlement-list]').textContent,'');assert.equal(e.query('[data-detailed-summary]').textContent,'');assert.equal(e.query('.roommate-audit-details').hidden,true);for(const a of['copy-generated-message','copy-detailed-summary'])await e.click(action(a));assert.equal(e.copied.length,0);
 await e.click(action('add-previous-balance'));edit(e,controls(e,'previous-amount-')[0],'40');assert.equal(e.query('[data-settlement-list]').textContent,'Roommate 1 owes Roommate 2 $25.00');assert.equal(e.query('.roommate-audit-details').hidden,false);assert.equal(e.query('.roommate-see-result').hidden,false);await e.click(action('copy-detailed-summary'));assert.match(e.copied.at(-1),/Roommate 1 pays Roommate 2 \$25.00/);
 edit(e,controls(e,'repayment-amount-')[0],'40');assert.equal(e.query('[data-settlement-list]').textContent,'Everyone is settled up.');await e.click(action('copy-generated-message'));assert.equal(e.copied.at(-1),'Hey everyone - the roommate balance is settled.');assert.deepEqual(e.events,[]);
});

for(const kind of['named bill','bill note','repayment note','previous note'])test(`${kind} with omitted amount is inline-invalid, blocks both copies and focuses its amount`,async()=>{
 const e=fixture();await e.click(action('load-example'));let input,amount;
 if(kind.startsWith('bill')||kind==='named bill'){await e.click(action('add-expense'));input=controls(e,kind==='named bill'?'expense-description-':'expense-note-').at(-1);amount=controls(e,'expense-amount-').at(-1);}
 else{const previous=kind==='previous note';await e.click(action(previous?'add-previous-balance':'add-repayment'));input=controls(e,previous?'previous-note-':'repayment-note-').at(-1);amount=controls(e,previous?'previous-amount-':'repayment-amount-').at(-1);}
 edit(e,input,'Needs an amount');assert.equal(amount.getAttribute('aria-invalid'),'true');assert.match(amount.closest('.roommate-entry-card').querySelector('.roommate-validation').textContent,/Enter an amount/);
 for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.equal(e.copied.length,0);assert.equal(e.document.activeElement,amount);}edit(e,input,'');assert.equal(amount.getAttribute('aria-invalid'),'false');await e.click(action('copy-generated-message'));assert.equal(e.copied.length,1,'untouched empty rows can be ignored');
});

test('normalization handles case, whitespace, NFC and generated fallback collisions without changing typed names or money',async()=>{
 for(const names of[['Alex',' alex '],['Alex  Smith','alex\tSmith'],['Amélie','Ame\u0301lie'],['','Roommate 1']]){
  const e=fixture();names.forEach((name,i)=>edit(e,controls(e,'roommate-name-')[i],name));const ids=controls(e,'roommate-name-').map(n=>n.id);edit(e,controls(e,'expense-amount-')[0],'60');const expected=names.map((name,i)=>(name.trim()||`Roommate ${i+1}`)+` (${i+1})`);
  assert.equal(e.query('[data-settlement-list]').textContent,`${expected[1]} owes ${expected[0]} $30.00`);assert.match(e.query('#roommate-message').textContent,/Matching names are numbered/);assert.deepEqual(controls(e,'roommate-name-').map(n=>n.value),names);assert.deepEqual(controls(e,'roommate-name-').map(n=>n.id),ids);
  const payer=controls(e,'expense-paid-by-')[0];assert.deepEqual(payer.querySelectorAll('option').map(n=>n.textContent),expected);assert.deepEqual(e.document.querySelectorAll('.roommate-pill span').map(n=>n.textContent),expected);assert.deepEqual(e.document.querySelectorAll('[data-roommate-remove]').map(n=>n.getAttribute('aria-label')),expected.map(n=>'Remove '+n));
  for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.ok(e.copied.at(-1).includes(expected[0]));assert.ok(e.copied.at(-1).includes(expected[1]));}assert.deepEqual(e.events,[]);
 }
});

test('literal numbered-name collision falls back to numbering all labels uniquely and resolves without changing input values',async()=>{
 const e=fixture();await e.click(action('add-roommate'));['Alex','Alex','Alex (1)'].forEach((name,i)=>edit(e,controls(e,'roommate-name-')[i],name));edit(e,controls(e,'expense-amount-')[0],'90');const names=controls(e,'expense-paid-by-')[0].querySelectorAll('option').map(n=>n.textContent);assert.deepEqual(names,['Alex (1)','Alex (2)','Alex (1) (3)']);assert.equal(new Set(names).size,3);assert.deepEqual(controls(e,'roommate-name-').map(n=>n.value),['Alex','Alex','Alex (1)']);edit(e,controls(e,'roommate-name-')[1],'Maya');assert.deepEqual(controls(e,'expense-paid-by-')[0].querySelectorAll('option').map(n=>n.textContent),['Alex','Maya','Alex (1)']);assert.doesNotMatch(e.query('#roommate-message').textContent,/Matching/);
});

test('active guest conflicts use distinct display labels, while deleting its name remains a true validation failure',async()=>{
 const e=fixture();await e.click('[data-preset="guest"]');const guest=controls(e,'guest-name-')[0];edit(e,guest,'Alex');assert.match(e.query('[data-bill-breakdown]').textContent,/Alex \(4\) usage share/);assert.equal(controls(e,'expense-paid-by-')[0].querySelectorAll('option')[0].textContent,'Alex (1)');assert.equal(guest.value,'Alex');assert.deepEqual(controls(e,'guest-responsibility-')[0].querySelectorAll('option').map(n=>[n.value,n.textContent]),[['direct','Guest pays'],['host','Host pays']]);
 edit(e,guest,'');assert.equal(guest.getAttribute('aria-invalid'),'true');assert.match(guest.closest('.roommate-entry-card').querySelector('.roommate-validation').textContent,/Add a name or label/);for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.equal(e.copied.length,0);assert.equal(e.document.activeElement,guest);}edit(e,guest,'Lee');await e.click(action('copy-detailed-summary'));assert.equal(e.copied.length,1);assert.doesNotMatch(e.copied[0],/Alex \(1\)/);
});

test('unchanged labels never write existing options; unrelated document options remain untouched when labels change',async()=>{
 const e=fixture(),payer=controls(e,'expense-paid-by-')[0],option=payer.querySelector('option'),writes=[];let text=option.textContent;Object.defineProperty(option,'textContent',{get:()=>text,set(value){writes.push(value);text=value;}});edit(e,controls(e,'expense-amount-')[0],'20');e.edit('#roommate-billing-period','December');assert.deepEqual(writes,[]);
 const outside=e.document.createElement('select'),foreign=e.document.createElement('option');foreign.value=option.value;foreign.textContent='Unrelated';outside.appendChild(foreign);e.document.body.appendChild(outside);edit(e,controls(e,'roommate-name-')[1],'Roommate 1');assert.equal(foreign.textContent,'Unrelated');assert.equal(writes.length,1,'existing label changes once when matching names require numbering');
});

for(const outcome of['resolve','reject'])test(`pending generated/detailed clipboard ${outcome} cannot restore stale UI after every supported edit or reset`,async()=>{
 const mutations=[e=>edit(e,controls(e,'expense-amount-')[0],'1801'),e=>edit(e,controls(e,'expense-description-')[0],'December rent'),e=>edit(e,controls(e,'expense-note-')[0],'Updated'),e=>edit(e,controls(e,'roommate-name-')[0],'New name'),e=>e.edit('#roommate-currency','€','change'),e=>e.edit('#roommate-billing-period','New period'),e=>e.edit('#roommate-message-tone','short','change'),e=>e.click(action('start-blank')),e=>e.click(action('load-example')),e=>e.click('[data-preset="away"]')];
 for(const mutation of mutations)for(const a of['copy-generated-message','copy-detailed-summary']){
  const e=fixture();await e.click(action('load-example'));const requests=pending(e);let fallbacks=0;e.document.execCommand=()=>{fallbacks++;return true;};await e.click(action(a));assert.equal(requests.length,1);await mutation(e);const other=e.query(action('add-expense'));other.focus();if(outcome==='resolve')requests[0].resolve();else requests[0].reject(Error('Late denial'));await flush();assert.equal(fallbacks,0);assert.equal(e.query('[data-generated-copy-status]').textContent,'');assert.equal(e.query('[data-detailed-copy-status]').textContent,'');assert.equal(e.document.activeElement,other);assert.equal(e.document.querySelectorAll('textarea').length,0);assert.deepEqual(e.events,[]);
 }
});

test('static clipboard operations remain independent of edits and obsolete status timers cannot erase a newer dynamic success',async()=>{
 const e=fixture(),requests=pending(e);await e.click(action('copy-static-message'));e.edit('#roommate-billing-period','Changed');requests[0].resolve();await flush();assert.equal(e.query('[data-static-copy-status]').textContent,'Copied');await e.click(action('load-example'));e.window.navigator.clipboard.writeText=async text=>{e.copied.push(text);};await e.click(action('copy-generated-message'));const timers=e.timers.splice(0);e.edit('#roommate-message-tone','short','change');await e.click(action('copy-generated-message'));for(const timer of timers)timer();assert.equal(e.query('[data-generated-copy-status]').textContent,'Copied');assert.deepEqual(e.events,[]);
});

test('preset scrolling respects reduced motion, native result link only enables on valid data and electricity anchor stays reachable in markup',async()=>{
 for(const reduceMotion of[false,true]){const e=fixture({reduceMotion});await e.click('[data-preset="away"]');assert.equal(e.scrolls.at(-1).args[0].behavior,reduceMotion?'auto':'smooth');assert.equal(e.query('.roommate-see-result').hidden,false);edit(e,controls(e,'expense-amount-')[0],'1.001');assert.equal(e.query('.roommate-see-result').hidden,true);}
 const doc=parseStaticPage(html);assert.equal(doc.querySelector('.roommate-see-result').getAttribute('href'),'#results-title');assert.match(html,/data-expense-list><\/div>\s*<a class="roommate-see-result" href="#results-title" hidden>See result<\/a>\s*<details class="roommate-presets">/);assert.equal(doc.querySelectorAll('a').find(n=>n.getAttribute('href')==='#electricity-example').getAttribute('href'),'#electricity-example');assert.ok(doc.querySelector('#electricity-example').closest('.roommate-electricity-example'));assert.equal(doc.querySelector('#electricity-example [data-action="load-preset"]').getAttribute('data-preset'),'away');
});

test('raw search copy, scoped dates and unchanged app/runtime contracts match the directed scope',()=>{
 const doc=parseStaticPage(html),before=parseStaticPage(old(file)),description='Split bills for 2–8 roommates. Divide fixed charges equally, estimate usage by days at home and see who owes whom after repayments.';for(const selector of['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]),expected=graph(old(file));Object.assign(expected['@graph'].find(n=>n['@type']==='WebPage'),{description,dateModified:'2026-12-12'});assert.deepEqual(graph(html),expected);for(const selector of['title','h1'])assert.equal(doc.querySelector(selector).textContent,before.querySelector(selector).textContent);assert.equal(contentRegistry.find(e=>e.url==='/tools/roommate-bill-split-calculator/').updated,'2026-12-12');assert.equal(doc.querySelector('.lt-heroBody').textContent,'Split rent, utilities and groceries for 2–8 roommates. See who owes whom after repayments and unpaid balances from last month.');assert.equal(doc.querySelector('.lt-heroSupport').textContent,'Split a bill equally, enter agreed amounts or use days at home for utilities.');assert.match(doc.querySelector('.roommate-app-continuation').textContent,/If a roommate owes you \$40 and sends \$15, record both amounts in You Owe Me on iPhone or iPad\. You can check the \$25 left before following up\./);
 const attrs=n=>Object.fromEntries([...n.attributes]);assert.deepEqual(doc.querySelectorAll('a[href]').filter(n=>!n.className.includes('roommate-see-result')).map(attrs),before.querySelectorAll('a[href]').map(attrs));assert.deepEqual(attrs(doc.querySelector('[data-iphone-handoff]')),attrs(before.querySelector('[data-iphone-handoff]')));assert.deepEqual(attrs(doc.querySelector('[data-iphone-handoff-qr]')),attrs(before.querySelector('[data-iphone-handoff-qr]')));const badge=doc.querySelector('.lt-appStoreBtn img'),oldBadge=before.querySelector('.lt-appStoreBtn img');assert.equal(badge.getAttribute('src'),'/images/shared/app-store/download-on-the-app-store-black.svg');for(const attr of['alt','width','height'])assert.equal(badge.getAttribute(attr),oldBadge.getAttribute(attr));assert.equal(createHash('sha256').update(readFileSync(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');
 for(const f of['scripts/roommate-bill-split-model.js','scripts/iphone-handoff.mjs','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/site-locales.mjs'])assert.equal(f==='content/site-locales.mjs'?normalizeReviewedFrenchBorrowSmsSource(read(f),f):read(f),old(f),f);
});

test('all new CSS is English scoped and preserves hidden states, visible guest check, readable narrow action and 44px native shortcut',()=>{
 const f='styles/roommate-bill-split-calculator.css',css=read(f),before=old(f);assert.ok(css.startsWith(before));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');for(const rule of added.matchAll(/([^{}]+)\{([^{}]*)\}/g))for(const selector of rule[1].split(/,\s*\n/))assert.ok(selector.trim().startsWith('html.roommate-calc-editorial-document[lang="en"] body.roommate-bill-page'),selector);for(const pattern of[/@media \(max-width: 1100px\)/,/display: none !important/,/min-height: 44px/,/outline: 3px solid #355428/,/z-index: auto/,/float: none/,/margin: \.2rem 0 0/,/text-transform: none/,/letter-spacing: normal/,/max-width: 100%/])assert.match(added,pattern);
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json')),parent=JSON.parse(old('tests/fixtures/reviewed-asset-versions.json'));for(const f of['scripts/roommate-bill-split-calculator.js','styles/roommate-bill-split-calculator.css']){const map=versions[f].additional,expectedGit=Object.entries(parent[f].additional).find(([key])=>key.length===40)[1],expectedSha=Object.entries(parent[f].additional).find(([key])=>key.length===64)[1];assert.equal(map[execFileSync('git',['hash-object',f],{encoding:'utf8'}).trim()],expectedGit);assert.equal(map[createHash('sha256').update(read(f)).digest('hex')],expectedSha);}
});
