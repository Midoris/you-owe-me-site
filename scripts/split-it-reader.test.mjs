import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {webcrypto,createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {splitItReview as r,splitItFragments as fragments,normalizeReviewedSplitItReaderSource as normalize,assertReviewedSplitItReader as guard,assertSplitItSemantics as semantics} from '../tests/helpers/reviewed-split-it-reader.mjs';
const read=f=>readStoreAgeParent(new URL('../'+f,import.meta.url)),source=read(r.file).toString(),original=execFileSync('git',['show','9f9ffa29:'+r.file],{encoding:'utf8'});
const plain=x=>JSON.parse(JSON.stringify(x)),flush=async()=>{for(let i=0;i<16;i++)await Promise.resolve()};
function runtime(html=source,options={}){
 const doc=parseStaticPage(html);doc.documentElement={lang:'it'};
 const decorate=e=>{e.focus=()=>{doc.activeElement=e};e.select=()=>{doc.activeElement=e};e.removeEventListener=(type,fn)=>e.listeners.set(type,(e.listeners.get(type)||[]).filter(x=>x.callback!==fn));Object.defineProperty(e,'dataset',{get:()=>Object.fromEntries([...e.attributes].filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v]))})};
 [doc,...doc.querySelectorAll('*')].forEach(decorate);const create=doc.createElement;doc.createElement=t=>{const e=create(t);decorate(e);return e};doc.getElementById=id=>doc.querySelector('#'+id);doc.visibilityState='visible';
 const copied=[],events=[],requests=[],timers=[],storage=new Map();doc.execCommand=()=>{if(options.fallbackFails)return false;copied.push(doc.querySelector('textarea').value);return true};
 const window={document:doc,matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),confirm:()=>true,setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){},dispatchEvent:e=>events.push(plain(e))};
 const navigator={userAgent:'iPhone',platform:'iPhone',maxTouchPoints:1,clipboard:{writeText:options.write|| (async text=>{if(options.clipboardFails)throw Error('local denied');copied.push(text)})}};window.navigator=navigator;
 const context=vm.createContext({window,document:doc,navigator,crypto:webcrypto,AbortController,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{assign(){throw Error('must not navigate')}},fetch:(...args)=>{requests.push(args);throw Error('must not upload')},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout});
 for(const file of ['scripts/split-expense-locale.js','scripts/tool-transfer.js','scripts/italian-number-input.js'])vm.runInContext(read(file).toString(),context);
 const controller=read('scripts/split-expense-calculator.js').toString(),point='  if (document.readyState === "loading")';assert.equal(controller.split(point).length,2);
 vm.runInContext(controller.replace(point,'  window.readerAudit={state,calculate,preparedTransfer,buildSummaryText};\n'+point),context);
 const query=s=>{const e=doc.querySelector(s);assert(e,s);return e};
 const action=a=>query('[data-action="'+a+'"]').dispatchEvent({type:'click'});
 const edit=(selector,value)=>{const e=query(selector);e.value=value;e.dispatchEvent({type:'input'})};
 return{doc,api:window.readerAudit,query,action,edit,copied,events,requests,timers};
}
test('120 exact route, source/CSS/dependencies and ten unique literal fragments restore immutable9f',()=>{
 guard(source,original,read);assert.equal(normalize(source,r.file),original);assert.equal(normalize(Buffer.from(source),r.file).toString(),original);assert.equal(normalize(original,r.file),original);assert.equal(normalize(normalize(source,r.file),r.file),original);
 for(const file of ['elsewhere/'+r.file,'it/soluzioni/app-per-segnare-chi-ti-deve-soldi/index.html','tools/split-expense-calculator/index.html'])assert.equal(normalize(source,file),source);
 for(const[now,was]of fragments){assert(now&&was);assert.equal(source.split(now).length,2);assert.notEqual(now,was);for(const at of [0,Math.floor(now.length/2),now.length]){const mutated=source.replace(now,()=>now.slice(0,at)+'UNREVIEWED'+now.slice(at));assert.equal(normalize(mutated,r.file),mutated);assert.throws(()=>guard(mutated,original,read))}assert.equal(normalize(source+now,r.file),source+now)}
});
test('120 raw active semantics independently protect source values, actions, SEO, table and readonly controllers',()=>{
 semantics(source,original,read);
 const changes=[['Calcolatore per <em>dividere le spese</em>','Calcolatore per <em>dividere i debiti</em>'],['href="#calculator"','href="#missing"'],['ct=website_cta','ct=unreviewed'],['?v=splitacq20261207-1','?v=changed'],['data-action="use-example"','data-action="another-example"'],['headers="it-split-col-2 it-split-row-1"','headers="it-split-col-1"'],['>90 €</strong>','>91 €</strong>'],['>120 €</b>','>121 €</b>'],['datetime="2026-11-06"','datetime="2026-11-07"'],['tabindex="-1"','tabindex="0"']];
 for(const[a,b]of changes){assert(source.includes(a),a);const changed=source.replace(a,b);assert.equal(normalize(changed,r.file),changed);assert.throws(()=>semantics(changed,original,read),a);assert.throws(()=>guard(changed,original,read),a)}
 for(const token of ['@container split-it-section (max-width:10em)','visibility:hidden;pointer-events:none','data-iphone-handoff-instruction']){const css=read(r.cssFile).toString();assert(css.includes(token));const changed=css.replace(token,'UNREVIEWED');assert.throws(()=>semantics(source,original,f=>f===r.cssFile?Buffer.from(changed):read(f)),undefined,token);assert.throws(()=>guard(source,original,f=>f===r.cssFile?Buffer.from(changed):read(f)),undefined,token)}
 for(const file of [r.cssFile,'scripts/split-expense-calculator.js','scripts/reader-split-localized.js']){const altered=f=>f===file?Buffer.concat([read(f),Buffer.from('\nUNREVIEWED')]):read(f);assert.throws(()=>guard(source,original,altered),file)}
});
test('120 current DOM computes original example and Italian grouping, fractions, cents, invalid entries and reset',()=>{
 for(const html of [original,source]){
  const e=runtime(html);assert.equal(e.api.calculate().total,180);assert.equal(e.api.state.people.length,3);assert.equal(e.api.state.expenses.length,3);assert.match(e.query('[data-settlement]').textContent,/25,00 €/);assert.match(e.query('[data-settlement]').textContent,/10,00 €/);
  for(const[value,total]of [['1.234,50',1234.5],['1.234',1234],['12,5',12.5],['12.34',12.34],['0,01',.01]]){e.action('clear-all');const id=e.api.state.expenses[0].id;e.edit('#amount-'+id,value);assert.equal(e.api.calculate().total,total,value);assert.equal(e.requests.length,0)}
  e.action('clear-all');e.edit('#amount-'+e.api.state.expenses[0].id,'12,3456');assert(e.api.calculate().issues.length>0);e.action('use-example');assert.equal(e.api.calculate().total,180);assert.equal(e.api.state.currency,'€');
  const n=e.api.state.people[0].id;e.edit('#person-'+n,'Un nome molto lungo — esempio locale');assert.match(e.query('[data-settlement]').textContent,/Un nome molto lungo/);e.action('add-person');assert.equal(e.api.state.people.length,4);e.action('add-expense');assert.equal(e.api.state.expenses.length,4);
 }
});
test('120 copy native success, local fallback and refusal use current markup with original payload/status/events',async()=>{
 for(const options of [{},{clipboardFails:true},{clipboardFails:true,fallbackFails:true}])for(const html of [original,source]){
  const e=runtime(html,options);e.action('use-example');const expected=e.api.buildSummaryText(e.api.calculate());e.action('copy-summary');await flush();const status=e.query('[data-copy-status]').textContent;
  if(options.fallbackFails){assert.equal(status,'Non è stato possibile copiare il risultato.');assert.equal(e.copied.length,0)}else{assert.equal(status,'Riepilogo e link al calcolatore copiati.');assert.equal(e.copied.at(-1),expected);assert.match(expected,/https:\/\/you-owe-me.com\/it\/strumenti\/calcolatore-spese-condivise\//);assert(e.events.some(e=>e.type==='youoweme:split-calculator-event'&&e.detail.eventName==='split_summary_copied'))}
  assert.equal(e.query('[data-action="copy-summary"]').disabled,false);assert.equal(e.doc.querySelectorAll('textarea').length,0);assert.equal(e.requests.length,0);
 }
});

test('120 native current semantics retain the exact ten pre-SEO negative failure diagnostics',()=>{
 const calibration=JSON.parse(read('tests/fixtures/seo-continuation-066-reviewed.json')).semanticNegativeCalibration,hash=s=>createHash('sha256').update(s).digest('hex');assert.equal(calibration.cases.length,10);assert.equal(calibration.positiveOldAndCurrent,true);
 const priorHelper=execFileSync('git',['show',calibration.helperBase+':tests/helpers/reviewed-split-it-reader.mjs'],{encoding:'utf8'});assert.equal(hash(priorHelper),calibration.helperSHA256);assert.doesNotThrow(()=>semantics(source,original,read));
 for(const check of calibration.cases){const changed=source.replace(check.from,check.to);assert.notEqual(changed,source);let error;try{semantics(changed,original,read)}catch(e){error=e}assert.ok(error,check.from+' must fail');assert.equal(hash(error.message),check.diagnosticSHA256,check.from+' exact original diagnostic');assert.equal(error.code,check.code);assert.equal(error.operator,check.operator)}
});
