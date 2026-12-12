import {normalizeReviewedPortugueseSplitOpeningSource} from "../tests/helpers/reviewed-language-copy.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {createIphoneHandoff} from './iphone-handoff.mjs';
const base='f357375b3e175131a8cf9b145e9fa28476da4356';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const previous=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const source=read('scripts/split-expense-calculator.js');
const paths={en:'tools/split-expense-calculator/index.html',es:'es/herramientas/calculadora-de-gastos-compartidos/index.html',de:'de/tools/ausgaben-aufteilen/index.html',ar:'ar/tools/split-expense-calculator/index.html',fr:'fr/outils/calculateur-partage-depenses/index.html',ja:'ja/tools/split-expense-calculator/index.html','pt-BR':'pt/ferramentas/calculadora-dividir-despesas/index.html',it:'it/strumenti/calcolatore-spese-condivise/index.html',pl:'pl/narzedzia/kalkulator-podzialu-wydatkow/index.html'};
const dependencies=['arabic-number-input','french-number-input','portuguese-number-input','italian-number-input','polish-number-input','split-expense-locale','tool-transfer'].map(name=>read('scripts/'+name+'.js'));
const plain=x=>JSON.parse(JSON.stringify(x));
function runtime(lang='en',options={}) {
  const raw=(options.parent?previous:read)(paths[lang]);const doc=parseStaticPage(options.legacyPortuguese?normalizeReviewedPortugueseSplitOpeningSource(raw,paths[lang]):raw);doc.documentElement={lang};
  const decorate=node=>{node.focus=()=>{doc.activeElement=node;};node.removeEventListener=(type,callback)=>node.listeners.set(type,(node.listeners.get(type)||[]).filter(item=>item.callback!==callback));Object.defineProperty(node,'dataset',{get:()=>Object.fromEntries([...node.attributes].filter(([key])=>key.startsWith('data-')).map(([key,value])=>[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),value]))});};
  [doc,...doc.querySelectorAll('*')].forEach(decorate);const make=doc.createElement;doc.createElement=tag=>{const node=make(tag);decorate(node);return node;};doc.getElementById=id=>doc.querySelector('#'+id);doc.visibilityState='visible';
  const storage=new Map(options.storage||[]),writes=[],requests=[],events=[],copied=[],shared=[],confirmations=[],controls={confirm:true};
  const media=()=>({matches:!!options.desktop,listeners:[],addEventListener(type,fn){this.listeners.push(fn);},removeEventListener(){},fire(){this.listeners.forEach(fn=>fn());}});const width=media(),pointer=media();
  const window={document:doc,matchMedia:q=>q.includes('min-width')?width:pointer,confirm:message=>{confirmations.push(message);return controls.confirm;},setTimeout:()=>1,clearTimeout(){},dispatchEvent:event=>events.push(plain(event))};
  const navigator={userAgent:options.ua||(options.desktop?'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)':'iPhone'),platform:options.platform||(options.desktop?'MacIntel':'iPhone'),maxTouchPoints:options.touch??(options.desktop?0:1),clipboard:{writeText:options.clipboard|| (async text=>copied.push(text))},share:options.share||(async payload=>shared.push(payload))};window.navigator=navigator;
  const context=vm.createContext({window,document:doc,navigator,crypto:webcrypto,AbortController,sessionStorage:{getItem:key=>storage.get(key),removeItem:key=>storage.delete(key),setItem:(key,value)=>{writes.push([key,value]);storage.set(key,value);}},location:{assign(){throw Error('This test must not navigate to a native continuation');}},fetch:()=>{requests.push('unexpected');throw Error('This test must not upload');},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout});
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

test('duplicate English names number every label consistently while preserving typed state and financial values',async()=>{
 const e=runtime();enter(e,'90');const before=financial(e);name(e,0,'Alex');name(e,1,'Alex');
 assert.deepEqual(plain(labels(e)),['Alex (1)','Alex (2)','Person 3']);assert.deepEqual(financial(e),before);
 assert.equal(e.query('#people-message').textContent,'Matching names are numbered.');assert.equal(e.query('[data-people-summary]').textContent,'People (3): edit or remove');
 assert.deepEqual(e.doc.querySelectorAll('.person-row input').map(n=>n.value),['Alex','Alex','Person 3']);
 assert.deepEqual(e.doc.querySelectorAll('.person-row button').map(n=>n.getAttribute('aria-label')),['Remove Alex (1)','Remove Alex (2)','Remove Person 3']);
 assert.deepEqual(e.doc.querySelectorAll('select option').map(n=>n.textContent),['Alex (1)','Alex (2)','Person 3']);
 for(const selector of ['[data-paid]','[data-share]','[data-net]']){assert.match(e.query(selector).textContent,/Alex \(1\)/);assert.match(e.query(selector).textContent,/Alex \(2\)/);}
 assert.match(e.query('[data-settlement]').textContent,/Alex \(2\) owes Alex \(1\)/);assert.doesNotMatch(e.query('[data-settlement]').textContent,/Alex owes Alex/);
 e.action('copy-summary');await tick();e.action('share-summary');await tick();assert.match(e.copied[0],/Alex \(2\) owes Alex \(1\)/);assert.match(e.shared[0].text,/Alex \(2\) owes Alex \(1\)/);
 assert.equal(e.api.preparedTransfer().draft,null);assert.equal(e.query('[data-tool-transfer]').hidden,true);e.action('track-split');await tick();assert.deepEqual(e.requests,[]);
 const direct=e.window.UomiToolTransfer.prepare(e.api.state);assert.deepEqual(plain(direct.participants.map(p=>p.name)),['Alex','Alex','Person 3']);
 name(e,1,'Mia');assert.deepEqual(plain(labels(e)),['Alex','Mia','Person 3']);assert.equal(e.query('#people-message').textContent,'');assert.equal(e.query('[data-tool-transfer]').hidden,false);assert.equal(e.query('.person-row button').getAttribute('aria-label'),'Remove Alex');noSideEffects(e);
});

test('matching detection includes fallback collisions, case, collapsed Unicode whitespace and NFC without altering raw names',()=>{
 for(const names of [['alex',' ALEX '],['Alex Smith','Alex\t  Smith'],['José','Jose\u0301'],['Person 2',''],['A B','A\u00a0B']]){
  const e=runtime();enter(e,'90');name(e,0,names[0]);name(e,1,names[1]);assert.ok(labels(e).slice(0,2).every((n,i)=>n.endsWith(' ('+(i+1)+')')),JSON.stringify(names));assert.equal(labels(e)[2],'Person 3');assert.equal(e.api.state.people[1].name,names[1]);assert.equal(e.query('[data-tool-transfer]').hidden,true);assert.equal(e.api.preparedTransfer().draft,null);e.width.fire();assert.equal(e.query('[data-tool-transfer]').hidden,true);
 }
});

test('resize cannot resurrect the English full-app card for incomplete rows; valid and matching-name states recover correctly',()=>{
 const e=runtime('en',{desktop:true});enter(e,'90');assert.equal(e.query('.split-result-app-card').hidden,false);e.action('add-expense');assert.equal(e.query('.split-result-app-card').hidden,true);e.width.matches=false;e.width.fire();e.width.matches=true;e.width.fire();assert.equal(e.query('.split-result-app-card').hidden,true);
 const second=e.api.state.expenses[1];e.edit('#amount-'+second.id,'60');assert.equal(e.query('.split-result-app-card').hidden,false);name(e,0,'Alex');name(e,1,'Alex');e.width.fire();assert.equal(e.query('.split-result-app-card').hidden,false);assert.equal(e.query('[data-tool-transfer]').hidden,true);noSideEffects(e);
});

test('current English edits, accepted example/reset and actual structural changes clear obsolete action feedback',async()=>{
 const e=runtime();enter(e,'90');e.action('add-expense');e.action('copy-summary');assert.match(e.query('[data-copy-status]').textContent,/Expense 2:/);e.action('use-example');assert.equal(e.query('[data-copy-status]').textContent,'');
 e.action('copy-summary');await tick();assert.match(e.query('[data-copy-status]').textContent,/Copied/);name(e,0,'Alex changed');assert.equal(e.query('[data-copy-status]').textContent,'');
 e.action('copy-summary');await tick();e.action('clear-all');assert.equal(e.query('[data-copy-status]').textContent,'');assert.equal(e.query('[data-result-actions]').hidden,true);
});

test('late clipboard/share results keep true success events but cannot restore feedback after English edits/reset',async()=>{
 let resolveCopy;const e=runtime('en',{clipboard:()=>new Promise(resolve=>resolveCopy=resolve)});enter(e,'90');e.action('copy-summary');e.action('use-example');resolveCopy();await tick();assert.equal(e.query('[data-copy-status]').textContent,'');assert.equal(e.events.filter(x=>x.detail.eventName==='split_summary_copied').length,1);
 let resolveShare;const s=runtime('en',{share:()=>new Promise(resolve=>resolveShare=resolve)});enter(s,'90');s.action('share-summary');name(s,0,'Edited');resolveShare();await tick();assert.equal(s.query('[data-copy-status]').textContent,'');assert.equal(s.events.filter(x=>x.detail.eventName==='split_summary_shared').length,1);
 let rejectShare;const f=runtime('en',{share:()=>new Promise((_,reject)=>rejectShare=reject)});enter(f,'90');f.action('share-summary');f.action('clear-all');rejectShare(new Error('unavailable'));await tick();assert.equal(f.query('[data-copy-status]').textContent,'');assert.deepEqual(f.copied,[]);assert.equal(f.events.some(x=>x.detail.eventName==='split_share_fallback_copied'),false);
});

test('all other locale markup and duplicate-name behavior match the exact production parent',()=>{
 for(const lang of Object.keys(paths).filter(lang=>lang!=='en')){
  assert.equal(normalizeReviewedPortugueseSplitOpeningSource(read(paths[lang]),paths[lang]),previous(paths[lang]),lang+': markup');const e=runtime(lang,{legacyPortuguese:lang==='pt-BR'}),p=runtime(lang,{parent:true});
  for(const env of [e,p]){name(env,0,'Alex');name(env,1,'Alex');enter(env,'90');}
  assert.deepEqual(plain(labels(e)),plain(labels(p)),lang+': names');assert.equal(e.query('[data-settlement]').textContent,p.query('[data-settlement]').textContent,lang+': settlement');assert.equal(e.query('.person-row button').getAttribute('aria-label'),p.query('.person-row button').getAttribute('aria-label'),lang+': accessible label');assert.equal(e.query('#people-message').textContent,p.query('#people-message').textContent,lang+': help');assert.equal(e.query('[data-tool-transfer]').hidden,p.query('[data-tool-transfer]').hidden,lang+': Clip');
 }
});


test('literal numbered-name collisions trigger a unique suffix for every displayed person',()=>{
 const e=runtime();enter(e,'90');name(e,0,'Alex');name(e,1,'Alex');name(e,2,'Alex (1)');assert.deepEqual(plain(labels(e)),['Alex (1)','Alex (2)','Alex (1) (3)']);assert.equal(new Set(labels(e)).size,3);assert.deepEqual(plain(e.api.state.people.map(p=>p.name)),['Alex','Alex','Alex (1)']);assert.equal(e.api.preparedTransfer().draft,null);
});
