import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["pt/ferramentas/calculadora-dividir-despesas/index.html"]);
import {restoreReviewedSplitTop10Source} from '../tests/helpers/reviewed-split-top10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash,webcrypto} from 'node:crypto';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {normalizeReviewedSplitPtReaderSource,assertReviewedSplitPtReader,assertSplitPtActiveSemantics,assertSplitPtPresentation,splitPtReview,splitPtFragments} from '../tests/helpers/reviewed-split-pt-reader.mjs';
const file=splitPtReview.file,jsFile='scripts/split-expense-calculator.js';
const read=f=>projectSeoQueue(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f);
const bytes=f=>projectSeoQueue(readStoreAgeParent(new URL('../'+f,import.meta.url)),f);
const old=f=>execFileSync('git',['show','9f9ffa29:'+f],{encoding:'utf8',maxBuffer:12*1024*1024});
const plain=x=>JSON.parse(JSON.stringify(x));
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const sha=value=>createHash('sha256').update(value).digest('hex');
const active=read(file),original=old(file);
const dependencies=['portuguese-number-input','split-expense-locale','tool-transfer'];
function runtime(options={}) {
 const lang=options.lang||'pt-BR',source=options.parent?old(file):readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8');const e=pageRuntime(source,options);e.document.documentElement={lang};const confirmations=[],requests=[],navigations=[],shared=[],storage=new Map(options.storage||[]),controls={width:options.width||390};
 for(const node of e.document.querySelectorAll('[data-action="copy-summary"], [data-action="share-summary"]'))Object.defineProperty(node,'disabled',{get(){return this._disabled??this.hasAttribute('disabled');},set(value){this._disabled=!!value;if(value&&e.document.activeElement===this)e.document.activeElement=e.document.body;}});
 e.window.document=e.document;e.window.matchMedia=q=>({matches:q.includes('min-width')?controls.width>=768:!!options.desktop,addEventListener(){}});e.window.confirm=message=>{confirmations.push(message);return options.confirm!==false;};Object.assign(e.context.navigator,{userAgent:options.desktop?'Mozilla/5.0 Macintosh':'iPhone',platform:options.desktop?'MacIntel':'iPhone',maxTouchPoints:options.desktop?0:1,share:async payload=>{shared.push(plain(payload));if(options.share)await options.share(payload);}});if(options.clipboard)e.context.navigator.clipboard={writeText:options.clipboard};if(options.getter)Object.defineProperty(e.context.navigator,'clipboard',{get(){throw Error('getter unavailable');}});
 Object.assign(e.context,{crypto:webcrypto,AbortController,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{assign:url=>navigations.push(url)},fetch:async(...args)=>{requests.push(args);throw Error('No network in this test');}});
 dependencies.forEach(name=>e.run(read('scripts/'+name+'.js')));
 const controller=options.parent?old(jsFile):read(jsFile);e.run(controller.replace('  if (document.readyState === "loading")','  window.audit={state,calculate,render,preparedTransfer,transferState,buildSummaryText,useExample,clearAll,restoreReturnState,refreshResultContinuationForViewport,completeResultForAction};\n  if (document.readyState === "loading")'));
 return {...e,api:e.window.audit,confirmations,requests,navigations,shared,storage,controls,action:async name=>e.click(`[data-action="${name}"]`)};
}
const enter=(e,amount)=>e.edit('#amount-'+e.api.state.expenses[0].id,amount),name=(e,i,value)=>e.edit('#person-'+e.api.state.people[i].id,value);
const stateShape=s=>({currency:s.currency,people:s.people.map(p=>p.name),expenses:s.expenses.map(x=>({description:x.description,amount:x.amount,paidBy:s.people.findIndex(p=>p.id===x.paidBy),included:x.includedPeople.map(id=>s.people.findIndex(p=>p.id===id))})),nextPersonNumber:s.nextPersonNumber,message:s.message});
const resultShape=r=>({total:r.total,valid:r.validCount,names:r.net.map(n=>n.name),numbers:r.net.map(n=>[n.paid,n.share,n.net]),transfers:plain(r.transfers),rounded:r.roundedExpenses,issues:r.issues.map(n=>[n.index,n.field,n.message])});
const metadataOnly=e=>{assert.equal(e.requests.length,0);assert.equal(e.navigations.length,0);for(const event of e.events)assert.deepEqual(Object.keys(event.detail),['eventName']);};

test('113 exact current and legacy renderer inverses accept only this route, signed bytes and unique fragments',()=>{
 assert.equal(sha(original),splitPtReview.before);
 assert.equal(normalizeReviewedSplitPtReaderSource(active,file),original);
 const legacy=active.replace(splitPtReview.legacy.currentQuery,splitPtReview.legacy.previousQuery);
 const oldLegacy=original.replace(splitPtReview.legacy.currentQuery,splitPtReview.legacy.previousQuery);
 assert.equal(sha(legacy),splitPtReview.legacy.after);assert.equal(sha(oldLegacy),splitPtReview.legacy.before);
 assert.equal(normalizeReviewedSplitPtReaderSource(legacy,file),oldLegacy);
 for(const value of [active,legacy]){
  const result=normalizeReviewedSplitPtReaderSource(Buffer.from(value),file);
  assert(Buffer.isBuffer(result));assert.equal(result.toString(),value===active?original:oldLegacy);
  assert.deepEqual(normalizeReviewedSplitPtReaderSource(result,file),result);
  for(const other of ['/pt/ferramentas/calculadora-dividir-despesas/','unrelated/'+file,'de/tools/ausgaben-aufteilen/index.html'])assert.equal(normalizeReviewedSplitPtReaderSource(value,other),value);
  for(const mutation of [value+' ',value.replace('charset="utf-8"','charset="UTF-8"'),value.replace(/ptsplit(?:opening20261212-1|example20261114)/,'wrong-version')])assert.equal(normalizeReviewedSplitPtReaderSource(mutation,file),mutation);
 }
 for(const[now,was]of splitPtFragments){assert.equal(active.split(now).length,2);assert(was.length);assert.equal(normalizeReviewedSplitPtReaderSource(active+now,file),active+now)}
});
test('113 independent active DOM and every loaded asset preserve the reviewed source and presentation',()=>{
 assertReviewedSplitPtReader(active,original,bytes);
 assert.equal(restoreReviewedSplitTop10Source(read(jsFile),jsFile),old(jsFile),'original controller bytes after the exact EN-only opt-in; locale no-op is checked separately');
 for(const asset of [splitPtReview.cssFile,splitPtReview.uiFile,...Object.keys(splitPtReview.assets)])assert.throws(()=>assertReviewedSplitPtReader(active,original,p=>p===asset?Buffer.concat([bytes(p),Buffer.from('mutation')]):bytes(p)),undefined,asset);
});
test('113 active semantic guards reject each original link and tracking attribute, all messages and table data without the HTML hash',()=>{
 const d=assertSplitPtActiveSemantics(active,original);
 const substitutions=[
  ['maxlength="6"','maxlength="5"'],['data-pt-split-opening','data-wrong-split-opening'],
  ['data-reader-split-pt hidden','data-wrong-split-pt hidden'],['data-copy-status','data-wrong-copy-status'],
  ['data-iphone-handoff-replaces="split-result-primary-download"','data-iphone-handoff-replaces="wrong-primary"'],
  ['class="menu" type="button"','class="menu" type="submit"'],['aria-labelledby="toggle-label"','aria-labelledby="wrong-label"'],
  ['>Abrir menu<','>Wrong menu<'],['>Fechar<','>Wrong close<'],
  ['class="sym close"','class="sym wrong-close"'],['aria-hidden="true"></div>','aria-hidden="false"></div>'],
  ['dividir despesas</em>','wrong despesas</em>'],['data-value="R$ 80"','data-value="R$ 81"'],
  ['data-value="R$ 120"','data-value="R$ 121"'],['data-person="Você" data-value="R$ 40"','data-person="Você" data-value="R$ 41"'],
  ['class="sp-transfer" data-value="R$ 40"','class="sp-transfer" data-value="R$ 41"'],
  ['class="sp-two-people motion-paused" aria-hidden="true" data-motion','class="sp-two-people motion-paused" aria-hidden="true"'],
  ['<th scope="col" role="columnheader">','<th scope="row" role="columnheader">'],['data-label="Despesa"','data-label="Wrong expense"'],
  ['src="/scripts/reader-split-pt.js"','src="/scripts/wrong-split-pt.js"'],
  ['src="/scripts/reader.js"></script>\n    <span hidden>','src="/scripts/reader.js"></script>\n    <span>'],
  ['datetime="2026-12-12"','datetime="2026-12-11"']
 ];
 for(const[from,to]of substitutions){assert(active.includes(from),from);const mutation=active.replace(from,to);assert.throws(()=>assertSplitPtActiveSemantics(mutation,original),undefined,from);assert.equal(normalizeReviewedSplitPtReaderSource(mutation,file),mutation)}
 // Mutate each occurrence separately, not only the first CTA/query or FAQ.
 for(const selector of ['a[href]','td','th','summary'])for(const node of d.querySelectorAll(selector)){
  const value=node.textContent.trim();if(!value||!active.includes(value))continue;
  const mutation=active.replace(value,value+' changed');assert.throws(()=>assertSplitPtActiveSemantics(mutation,original),undefined,selector+':'+value);
 }
 for(const token of ['href="','data-track-location="','data-iphone-handoff-source="']){
  const regex=new RegExp(token+'[^"\\n]*"','g');
  for(const match of active.matchAll(regex)){
   const at=match.index,mutation=active.slice(0,at)+match[0].slice(0,-1)+'-mutation"'+active.slice(at+match[0].length);
   assert.throws(()=>assertSplitPtActiveSemantics(mutation,original),undefined,token+' at '+at);
  }
 }
});
test('113 actual CSS and UI guards independently reject removal of table, focus, money, QR, status and cancellation rules',()=>{
 const css=read(splitPtReview.cssFile),ui=read(splitPtReview.uiFile);
 for(const token of ['font-size:clamp(27px,8.35vw,40px)','min-height:49px','outline:3px solid #287258','thead tr{width:max-content','content:attr(data-label) / ""','white-space:normal!important','padding-block:51.734375px','iphone-handoff__instruction[hidden]','animation-play-state:paused','prefers-reduced-motion:reduce','@media(scripting:none)','sp-feedback-space:before','scroll-margin-block:18px']){
  assert(css.includes(token),token);assert.throws(()=>assertSplitPtPresentation(css.split(token).join('removed'),ui),undefined,token);
 }
 for(const token of ['body.reader-split-pt [data-reader-split-pt]','performance.now() + 700','previousFocus: document.activeElement','event.target === operation.previousFocus','selectionchange','visibilitychange','attributeOldValue: true','feedback.textContent.trim() !== message']){
  assert(ui.includes(token),token);assert.throws(()=>assertSplitPtPresentation(css,ui.split(token).join('removed')),undefined,token);
 }
});
test('113 executes the actual current DOM and source9f controller: initial blank state, explicit180example, exact copy/share and metadata',async()=>{
 const a=runtime(),b=runtime({parent:true});
 for(const e of[a,b]){
  assert.deepEqual(plain(e.api.state.people.map(p=>p.name)),['Pessoa 1','Pessoa 2','Pessoa 3']);assert.equal(e.api.state.expenses[0].amount,'');assert.equal(e.api.calculate().validCount,0);assert.equal(e.query('[data-result-actions]').hidden,true);
  await e.action('use-example');assert.equal(e.api.calculate().total,180);assert.deepEqual(plain(e.api.calculate().net.map(n=>[n.name,n.paid,n.share])),[['Lucas',90,65],['Marina',60,50],['Bruno',30,65]]);assert.deepEqual(plain(e.api.calculate().transfers.map(n=>[n.from,n.to,n.amount])),[['Bruno','Lucas',25],['Bruno','Marina',10]]);
  await e.action('copy-summary');await e.action('share-summary');metadataOnly(e);
 }
 assert.equal(a.copied[0],b.copied[0]);assert.equal(a.shared[0].text,b.shared[0].text);assert.match(a.copied[0],/Lucas/);assert.match(a.copied[0],/R\$ 25/);assert.match(a.copied[0],/R\$ 10/);assert.match(a.copied[0],/https:\/\/you-owe-me.com\/pt\/ferramentas\/calculadora-dividir-despesas\//);
 assert.deepEqual(a.events,b.events);assert.deepEqual(plain(resultShape(a.api.calculate())),plain(resultShape(b.api.calculate())));
});
test('113 actual DOM preserves PT amounts, grouping, currencies, cents, names, inclusion, addition/removal and clear confirmations',async()=>{
 for(const value of ['1.234,50','1234,50','12.50','10','0,29','-1','1,2,3','', '1000000.01'])for(const currency of ['R$','CHFCHF','WWWWWW','€€€€€€']){
  const a=runtime(),b=runtime({parent:true});for(const e of[a,b]){enter(e,value);e.edit('#currency-symbol',currency);name(e,0,' José ');name(e,1,'JOSE\u0301');await e.action('add-expense');await e.action('add-person');}
  assert.deepEqual(plain(stateShape(a.api.state)),plain(stateShape(b.api.state)),value+currency);assert.deepEqual(plain(resultShape(a.api.calculate())),plain(resultShape(b.api.calculate())),value+currency);
  for(const selector of ['[data-settlement]','[data-summary]','[data-paid]','[data-share]','[data-net]','#people-message'])assert.equal(a.query(selector).textContent,b.query(selector).textContent,selector);
  assert.equal(a.api.buildSummaryText(a.api.calculate()),b.api.buildSummaryText(b.api.calculate()));metadataOnly(a);
 }
 for(const confirm of [true,false]){
  const a=runtime({confirm}),b=runtime({parent:true,confirm});for(const e of[a,b]){enter(e,'12,50');name(e,0,'Pessoa minha');await e.action('use-example');await e.action('clear-all');await e.click('.expense-card .remove-action');}
  assert.deepEqual(plain(stateShape(a.api.state)),plain(stateShape(b.api.state)));assert.deepEqual(a.confirmations,b.confirmations);
 }
 const cents=runtime();enter(cents,'10');assert.deepEqual(plain(cents.api.calculate().net.map(n=>n.share)),[3.34,3.33,3.33]);
});
for(const mode of ['api','fallback','getter','denied'])test('113 actual '+mode+' copy retains exact feedback, manual selection, focus and event against9f',async()=>{
 const options={clipboardFails:mode==='fallback'||mode==='denied',getter:mode==='getter',fallbackFails:mode==='denied'};
 const a=runtime(options),b=runtime({...options,parent:true});for(const e of[a,b]){enter(e,'120');e.query('[data-action="copy-summary"]').focus();await e.action('copy-summary');assert.equal(e.document.activeElement,e.query('[data-action="copy-summary"]'));metadataOnly(e)}
 assert.equal(a.query('[data-copy-status]').textContent,b.query('[data-copy-status]').textContent);assert.deepEqual(a.copied,b.copied);assert.deepEqual(a.events,b.events);
});
for(const outcome of ['resolve','deny','abort'])test('113 actual native Share '+outcome+' preserves source feedback, payload, fallback and events',async()=>{
 const options={share:outcome==='resolve'?undefined:()=>Promise.reject(Object.assign(Error(outcome),{name:outcome==='abort'?'AbortError':'Error'}))};
 const a=runtime(options),b=runtime({...options,parent:true});for(const e of[a,b]){await e.action('use-example');await e.action('share-summary');metadataOnly(e)}
 assert.equal(a.query('[data-copy-status]').textContent,b.query('[data-copy-status]').textContent);assert.deepEqual(a.shared,b.shared);assert.deepEqual(a.copied,b.copied);assert.deepEqual(a.events,b.events);
});
for(const action of ['copy-summary','share-summary'])test('113 pending '+action+' after edits cannot revive stale result or take current field focus',async()=>{
 let finish;const pending=()=>new Promise(resolve=>{finish=resolve;});const e=runtime(action==='copy-summary'?{clipboard:pending}:{share:pending});enter(e,'120');await e.action(action);const other=e.query('#currency-symbol');other.focus();enter(e,'bad');finish();await tick();assert.equal(e.document.activeElement,other);assert.equal(e.query('[data-copy-status]').textContent,'');assert.equal(e.query('[data-action="copy-summary"]').disabled,true);metadataOnly(e);
});
