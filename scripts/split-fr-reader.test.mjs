import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/outils/calculateur-partage-depenses/index.html"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedSplitFrReaderSource,assertReviewedSplitFrReader,assertSplitFrActiveSemantics,splitFrReview,splitFrFragments} from '../tests/helpers/reviewed-split-fr-reader.mjs';
const read=f=>projectContinuation(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f);
const bytes=f=>projectContinuation(readStoreAgeParent(new URL('../'+f,import.meta.url)),f);
const previous=f=>execFileSync('git',['show','9f9ffa29:'+f],{encoding:'utf8'});
const file=splitFrReview.file,active=read(file),original=previous(file);
const paths={fr:file};
const source=read('scripts/split-expense-calculator.js');
const dependencies=['split-expense-locale','tool-transfer','french-number-input'].map(name=>read('scripts/'+name+'.js'));
const plain=x=>JSON.parse(JSON.stringify(x));
const originalMessage="⁦Résumé des dépenses partagées⁩\n\n⁦Total des dépenses partagées : ⁦180 $⁩⁩\n\n⁦Montants payés :⁩\n⁦⁨Alex⁩ a payé ⁦90 $⁩⁩\n⁦⁨Mia⁩ a payé ⁦60 $⁩⁩\n⁦⁨Sam⁩ a payé ⁦30 $⁩⁩\n\n⁦Part de chacun :⁩\n⁦Part attribuée à ⁨Alex⁩ : ⁦65 $⁩⁩\n⁦Part attribuée à ⁨Mia⁩ : ⁦50 $⁩⁩\n⁦Part attribuée à ⁨Sam⁩ : ⁦65 $⁩⁩\n\n⁦Règlements à effectuer :⁩\n⁦⁨Sam⁩ doit ⁦25 $⁩ à ⁨Alex⁩⁩\n⁦⁨Sam⁩ doit ⁦10 $⁩ à ⁨Mia⁩⁩\n\n⁦Calculez votre propre partage : ⁦https://you-owe-me.com/fr/outils/calculateur-partage-depenses/⁩⁩";
function runtime(lang='fr',options={}) {
  const raw=(options.parent?previous:read)(paths[lang]);const doc=parseStaticPage(raw);doc.documentElement={lang};
  const decorate=node=>{node.focus=()=>{doc.activeElement=node;};node.removeEventListener=(type,callback)=>node.listeners.set(type,(node.listeners.get(type)||[]).filter(item=>item.callback!==callback));Object.defineProperty(node,'dataset',{get:()=>Object.fromEntries([...node.attributes].filter(([key])=>key.startsWith('data-')).map(([key,value])=>[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),value]))});};
  [doc,...doc.querySelectorAll('*')].forEach(decorate);const make=doc.createElement;doc.createElement=tag=>{const node=make(tag);decorate(node);return node;};doc.getElementById=id=>doc.querySelector('#'+id);doc.visibilityState='visible';
  const storage=new Map(options.storage||[]),writes=[],requests=[],events=[],copied=[],shared=[],confirmations=[],controls={confirm:true};
  const media=()=>({matches:!!options.desktop,listeners:[],addEventListener(type,fn){this.listeners.push(fn);},removeEventListener(){},fire(){this.listeners.forEach(fn=>fn());}});const width=media(),pointer=media();
  const window={document:doc,matchMedia:q=>q.includes('min-width')?width:pointer,confirm:message=>{confirmations.push(message);return controls.confirm;},setTimeout:()=>1,clearTimeout(){},dispatchEvent:event=>events.push(plain(event))};
  const navigator={userAgent:options.ua||(options.desktop?'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)':'iPhone'),platform:options.platform||(options.desktop?'MacIntel':'iPhone'),maxTouchPoints:options.touch??(options.desktop?0:1),clipboard:{writeText:options.clipboard|| (async text=>copied.push(text))},share:options.share||(async payload=>shared.push(payload))};window.navigator=navigator;
  let randomIndex=0;const stableMath=Object.create(Math);stableMath.random=()=>++randomIndex/1000;class FixedDate extends Date{static now(){return 1700000000000}};
  const context=vm.createContext({Date:FixedDate,Math:stableMath,window,document:doc,navigator,crypto:webcrypto,AbortController,sessionStorage:{getItem:key=>storage.get(key),removeItem:key=>storage.delete(key),setItem:(key,value)=>{writes.push([key,value]);storage.set(key,value);}},location:{assign(){throw Error('This test must not navigate to a native continuation');}},fetch:()=>{requests.push('unexpected');throw Error('This test must not upload');},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout});
  dependencies.forEach(script=>vm.runInContext(script,context));
  const controller=options.parent?previous('scripts/split-expense-calculator.js'):source;
  vm.runInContext(controller.replace('  if (document.readyState === "loading")','  window.audit={state,calculate,render,preparedTransfer,restoreReturnState,buildSummaryText};\n  if (document.readyState === "loading")'),context);
  const query=selector=>{const node=doc.querySelector(selector);assert.ok(node,selector);return node;};
  const edit=(selector,value,type='input')=>{const node=query(selector);if(typeof value==='boolean')node.checked=value;else node.value=value;node.dispatchEvent({type});};
  const action=name=>query(`[data-action="${name}"]`).dispatchEvent({type:'click'});
  return {api:window.audit,doc,window,navigator,storage,writes,requests,events,copied,shared,confirmations,controls,query,edit,action,width,pointer};
}
const cleanState=state=>({currency:state.currency,people:state.people.map(p=>p.name),expenses:state.expenses.map(e=>({description:e.description,amount:e.amount,paidBy:state.people.findIndex(p=>p.id===e.paidBy),includedPeople:e.includedPeople.map(id=>state.people.findIndex(p=>p.id===id))})),nextPersonNumber:state.nextPersonNumber,nextExpenseNumber:state.nextExpenseNumber,message:state.message});
const enter=(env,amount)=>env.edit('#amount-'+env.api.state.expenses[0].id,amount);
const noSideEffects=env=>{assert.deepEqual(env.requests,[]);assert.deepEqual(env.writes,[]);for(const e of env.events)assert.deepEqual(Object.keys(e.detail),['eventName']);};


const tick=()=>new Promise(resolve=>setImmediate(resolve));
const name=(e,index,value)=>e.edit('#person-'+e.api.state.people[index].id,value);
const labels=e=>e.api.calculate().net.map(row=>row.name);
const financial=e=>plain(e.api.calculate().net.map(({name,...row})=>row));


test('099 exact inverse admits only the final route and bytes; original, other paths, Buffer and repeated calls stay strict',()=>{
 assert.equal(normalizeReviewedSplitFrReaderSource(active,file),original);
 assert.equal(normalizeReviewedSplitFrReaderSource(original,file),original);
 assert.equal(normalizeReviewedSplitFrReaderSource(active,'fr/solutions/application-suivi-argent-du/index.html'),active);
 const result=normalizeReviewedSplitFrReaderSource(Buffer.from(active),file);assert(Buffer.isBuffer(result));assert.deepEqual(result,Buffer.from(original));
 assert.deepEqual(normalizeReviewedSplitFrReaderSource(result,file),result);
 for(const[current,prior]of splitFrFragments){assert.equal(active.split(current).length,2,'unique current literal');assert(prior.length>0);const duplicate=active+current;assert.equal(normalizeReviewedSplitFrReaderSource(duplicate,file),duplicate)}
 for(const value of [active+' ',active.replace('Novembre','NOVEMBRE'),active.replace('charset="utf-8"','charset="UTF-8"')].filter(x=>x!==active))assert.equal(normalizeReviewedSplitFrReaderSource(value,file),value);
});
test('099 current DOM independently preserves every heading, paragraph, FAQ, control, parameter, schema, date and source resource',()=>{
 assertReviewedSplitFrReader(active,original,bytes);
 assert.equal(assertSplitFrActiveSemantics(active,original).querySelectorAll('.faq-list details').length,13);
});
test('099 independent active checks reject semantic mutations without relying on the HTML hash',()=>{
 const cases=[
 ['maxlength="6"','maxlength="5"'],['aria-label="Symbole de la devise"','aria-label="Wrong currency"'],
 ['data-action="copy-summary"','data-action="wrong-copy"'],['data-action="use-example"','data-action="wrong-example"'],
 ['id="results-title" tabindex="-1"','id="results-title" tabindex="0"'],
 ['headers="sf-col-1" data-label="Dépense"','headers="wrong-column" data-label="Dépense"'],
 ['data-label="Payé par"','data-label="Wrong payer"'],
 ['data-iphone-handoff-replaces="split-result-primary-download"','data-iphone-handoff-replaces="wrong-store"'],
 ['src="/images/fr/iphone-handoff/app-store.png"','src="/images/de/iphone-handoff/app-store.png"'],
 ['ct=website_cta&amp;mt=8','ct=wrong_cta&amp;mt=8'],['datetime="2026-11-14"','datetime="2026-11-13"'],
 ['data-track-location="split_expense_result_app_store_cta"','data-track-location="wrong_event"'],
 ['data-reader-split-fr-money','data-wrong-reader-money'],['id="currency-symbol"','id="wrong-currency"'],
 ['data-copy-status','data-wrong-copy-status'],['data-settlement','data-wrong-settlement'],
 ['<span>Calculateur</span>','<span>Calculatrice</span>'],['Partagez une facture à parts égales','Partagez une facture en changeant les données'],
 ['<script src="/scripts/french-number-input.js?v=fr20261020"></script>','<script src="/scripts/french-number-input.js?v=wrong"></script>'],
 ['<script async src="/scripts/reader-split-fr.js"></script>','<script async src="/scripts/reader-split-fr-wrong.js"></script>']
 ];
 for(const[from,to]of cases){assert(active.includes(from),from);const changed=active.replace(from,to);assert.throws(()=>assertSplitFrActiveSemantics(changed,original),undefined,from);assert.equal(normalizeReviewedSplitFrReaderSource(changed,file),changed)}
 const duplicate=active.replace('</article>','<input id="currency-symbol" type="text"></article>');assert.throws(()=>assertSplitFrActiveSemantics(duplicate,original));
});
test('099 all pinned local CSS and runtime dependencies reject altered bytes',()=>{
 for(const f of [splitFrReview.cssFile,...Object.keys(splitFrReview.assets)])assert.throws(()=>assertReviewedSplitFrReader(active,original,n=>n===f?Buffer.concat([bytes(n),Buffer.from('mutation')]):bytes(n)),undefined,f);
});
test('099 actual French controllers preserve the 180-dollar example and exact copied Unicode message from approved9f',async()=>{
 const current=runtime(),prior=runtime('fr',{parent:true});
 for(const e of [current,prior]){e.action('use-example');e.action('copy-summary');await tick();assert.equal(e.api.calculate().total,180);assert.equal(e.copied[0],originalMessage);assert.equal(e.events.filter(x=>x.detail.eventName==='split_summary_copied').length,1);assert.deepEqual(e.requests,[]);assert.deepEqual(e.writes,[])}
 assert.deepEqual(plain(current.api.calculate()),plain(prior.api.calculate()));assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(prior.api.state)));
 assert.equal(current.query('[data-settlement]').textContent,prior.query('[data-settlement]').textContent);
 assert.match(current.copied[0],/\u2068Alex\u2069/u);assert.match(current.copied[0],/\u2066/u);
});
test('099 accepted/invalid French amount formats, people, exclusion, currency and duplicates keep original calculations and output',()=>{
 for(const value of ['1 234,56','1\u00a0234,56','1\u202f234,56','1234.56','90,50','90.50','1,234','1.234','0','-1','0.01','1000000']){
  const a=runtime(),b=runtime('fr',{parent:true});for(const e of [a,b]){enter(e,value);e.edit('#currency-symbol','A+B');name(e,0,'Alex');name(e,1,'Alex');}
  assert.deepEqual(plain(a.api.calculate()),plain(b.api.calculate()),value);assert.equal(a.query('[data-settlement]').textContent,b.query('[data-settlement]').textContent,value);assert.equal(a.query('#people-message').textContent,b.query('#people-message').textContent,value);assert.deepEqual(a.requests,[]);
 }
});
test('099 copy failure, share success and clipboard fallback retain exact statuses and successful event counts',async()=>{
 const pairs=[{}, {clipboard:()=>Promise.reject(new Error('denied'))},{share:()=>Promise.reject(new Error('unavailable'))}];
 for(const options of pairs){const a=runtime('fr',options),b=runtime('fr',{...options,parent:true});for(const e of [a,b]){e.action('use-example');e.action(options.share?'share-summary':'copy-summary');await tick()}
  assert.equal(a.query('[data-copy-status]').textContent,b.query('[data-copy-status]').textContent);assert.deepEqual(a.events,b.events);assert.deepEqual(a.copied,b.copied);assert.deepEqual(a.requests,[]);
 }
});
test('099 late clipboard completion retains the exact inherited9f French status and one true successful event after reset',async()=>{
 for(const parent of [false,true]){let resolve;const e=runtime('fr',{parent,clipboard:()=>new Promise(r=>resolve=r)});e.action('use-example');e.action('copy-summary');e.action('clear-all');assert.equal(e.query('[data-copy-status]').textContent,'');resolve();await tick();assert.equal(e.query('[data-copy-status]').textContent,'Le r\u00e9sum\u00e9 et le lien du calculateur ont \u00e9t\u00e9 copi\u00e9s.');assert.equal(e.events.filter(x=>x.detail.eventName==='split_summary_copied').length,1);assert.deepEqual(e.requests,[]);}
});
