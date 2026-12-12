import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {createIphoneHandoff} from './iphone-handoff.mjs';
const base='905ace3e8b5f70f9f4247a959ecdf0925df3c534';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const previous=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const source=read('scripts/split-expense-calculator.js');
const paths={en:'tools/split-expense-calculator/index.html',es:'es/herramientas/calculadora-de-gastos-compartidos/index.html',de:'de/tools/ausgaben-aufteilen/index.html',ar:'ar/tools/split-expense-calculator/index.html',fr:'fr/outils/calculateur-partage-depenses/index.html',ja:'ja/tools/split-expense-calculator/index.html','pt-BR':'pt/ferramentas/calculadora-dividir-despesas/index.html',it:'it/strumenti/calcolatore-spese-condivise/index.html',pl:'pl/narzedzia/kalkulator-podzialu-wydatkow/index.html'};
const dependencies=['arabic-number-input','french-number-input','portuguese-number-input','italian-number-input','polish-number-input','split-expense-locale','tool-transfer'].map(name=>read('scripts/'+name+'.js'));
const plain=x=>JSON.parse(JSON.stringify(x));
function runtime(lang='en',options={}) {
  const doc=parseStaticPage((options.parent?previous:read)(paths[lang]));doc.documentElement={lang};
  const decorate=node=>{node.focus=()=>{doc.activeElement=node;};node.removeEventListener=(type,callback)=>node.listeners.set(type,(node.listeners.get(type)||[]).filter(item=>item.callback!==callback));Object.defineProperty(node,'dataset',{get:()=>Object.fromEntries([...node.attributes].filter(([key])=>key.startsWith('data-')).map(([key,value])=>[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),value]))});};
  [doc,...doc.querySelectorAll('*')].forEach(decorate);const make=doc.createElement;doc.createElement=tag=>{const node=make(tag);decorate(node);return node;};doc.getElementById=id=>doc.querySelector('#'+id);doc.visibilityState='visible';
  const storage=new Map(options.storage||[]),writes=[],requests=[],events=[],copied=[],confirmations=[],controls={confirm:true};
  const width={matches:!!options.desktop,addEventListener(){},removeEventListener(){}},pointer={matches:!!options.desktop,addEventListener(){},removeEventListener(){}};
  const window={document:doc,matchMedia:q=>q.includes('min-width')?width:pointer,confirm:message=>{confirmations.push(message);return controls.confirm;},setTimeout:()=>1,clearTimeout(){},dispatchEvent:event=>events.push(plain(event))};
  const navigator={userAgent:options.ua||(options.desktop?'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)':'iPhone'),platform:options.platform||(options.desktop?'MacIntel':'iPhone'),maxTouchPoints:options.touch??(options.desktop?0:1),clipboard:{writeText:async text=>copied.push(text)}};window.navigator=navigator;
  const context=vm.createContext({window,document:doc,navigator,crypto:webcrypto,AbortController,sessionStorage:{getItem:key=>storage.get(key),removeItem:key=>storage.delete(key),setItem:(key,value)=>{writes.push([key,value]);storage.set(key,value);}},location:{assign(){throw Error('This test must not navigate to a native continuation');}},fetch:()=>{requests.push('unexpected');throw Error('This test must not upload');},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout});
  dependencies.forEach(script=>vm.runInContext(script,context));
  const controller=options.parent?previous('scripts/split-expense-calculator.js'):source;
  vm.runInContext(controller.replace('  if (document.readyState === "loading")','  window.audit={state,calculate,render,preparedTransfer,restoreReturnState};\n  if (document.readyState === "loading")'),context);
  const query=selector=>{const node=doc.querySelector(selector);assert.ok(node,selector);return node;};
  const edit=(selector,value,type='input')=>{const node=query(selector);if(typeof value==='boolean')node.checked=value;else node.value=value;node.dispatchEvent({type});};
  const action=name=>query(`[data-action="${name}"]`).dispatchEvent({type:'click'});
  return {api:window.audit,doc,window,navigator,storage,writes,requests,events,copied,confirmations,controls,query,edit,action,width,pointer};
}
const cleanState=state=>({currency:state.currency,people:state.people.map(p=>p.name),expenses:state.expenses.map(e=>({description:e.description,amount:e.amount,paidBy:state.people.findIndex(p=>p.id===e.paidBy),includedPeople:e.includedPeople.map(id=>state.people.findIndex(p=>p.id===id))})),nextPersonNumber:state.nextPersonNumber,nextExpenseNumber:state.nextExpenseNumber,message:state.message});
const enter=(env,amount)=>env.edit('#amount-'+env.api.state.expenses[0].id,amount);
const noSideEffects=env=>{assert.deepEqual(env.requests,[]);assert.deepEqual(env.writes,[]);for(const e of env.events)assert.deepEqual(Object.keys(e.detail),['eventName']);};

test('English starts blank; names and currency cannot expose a prefilled result, while an actual 90 is valid',()=>{
 const e=runtime();assert.equal(e.api.state.people.length,3);assert.equal(e.api.state.expenses[0].amount,'');assert.equal(e.api.state.expenses[0].description,'');assert.equal(e.api.calculate().validCount,0);assert.equal(e.query('[data-example-marker]').hidden,true);assert.deepEqual(e.events,[]);
 e.edit('#person-'+e.api.state.people[0].id,'Alex');e.edit('#currency-symbol','EUR');assert.equal(e.api.calculate().validCount,0);assert.equal(e.query('[data-result-actions]').hidden,true);assert.deepEqual(e.events,[]);
 enter(e,'90');assert.equal(e.api.calculate().total,90);assert.equal(e.query('[data-example-marker]').hidden,true);assert.equal(e.query('.split-result-app-card').hidden,false);assert.equal(e.query('[data-tool-transfer]').hidden,false);assert.equal(e.events.filter(x=>x.detail.eventName==='split_result_ready').length,1);assert.equal(e.events.filter(x=>x.detail.eventName==='split_transfer_offer_viewed').length,1);e.edit('#currency-symbol','USD');assert.equal(e.events.length,2);const clip=e.query('[data-tool-transfer]');assert.equal(clip.tagName,'details');assert.equal(clip.open,false);clip.open=true;clip.dispatchEvent({type:'toggle'});assert.equal(e.events.length,2);noSideEffects(e);
});

test('explicit example origin survives every kind of edit and invalid rows; accepted/cancelled reset preserves its contract',()=>{
 const e=runtime();e.action('use-example');assert.equal(e.api.calculate().total,180);assert.deepEqual(plain(e.api.calculate().transfers),[{from:'Sam',to:'Alex',amount:25},{from:'Sam',to:'Mia',amount:10}]);const marker=e.query('[data-example-marker]');assert.equal(marker.hidden,false);assert.match(marker.textContent,/Started from an example/);
 const first=e.api.state.expenses[0],people=e.api.state.people;e.edit('#person-'+people[0].id,'Alex changed');e.edit('#currency-symbol','GBP');enter(e,'');assert.equal(marker.hidden,false);enter(e,'-1');assert.equal(marker.hidden,false);e.edit('#paid-'+first.id,people[1].id,'change');for(const person of people)e.edit('#included-'+first.id+'-'+person.id,false,'change');assert.equal(marker.hidden,false);assert.equal(e.query('.split-result-app-card').hidden,true);
 const before=plain(e.api.state);e.controls.confirm=false;e.action('use-example');assert.deepEqual(plain(e.api.state),before);e.action('clear-all');assert.deepEqual(plain(e.api.state),before);assert.equal(marker.hidden,false);
 e.controls.confirm=true;e.action('clear-all');assert.equal(e.api.state.expenses[0].amount,'');assert.equal(e.api.state.expenses[0].description,'');assert.equal(marker.hidden,true);assert.equal(e.api.calculate().validCount,0);assert.equal(e.query('[data-result-actions]').hidden,true);noSideEffects(e);
});

test('old same/cross-language accepted snapshots restore after blank initialization with neutral UI and no new storage keys',()=>{
 for(const incoming of ['en','fr']){
  const old=runtime(incoming,{parent:true});const draft=old.window.UomiToolTransfer.prepare(old.api.state);assert.ok(draft);const snapshot={locale:incoming,state:plain(old.api.state),transferAttempt:{fingerprint:JSON.stringify(draft),reference:'a'.repeat(64)}};
  const e=runtime('en',{storage:[['uomi-exp003-return',JSON.stringify(snapshot)]]});assert.equal(e.api.calculate().total,90);assert.deepEqual(plain(e.window.UomiToolTransfer.prepare(e.api.state)),plain(draft));assert.equal(e.storage.size,0);assert.equal(e.query('[data-example-marker]').hidden,false);assert.match(e.query('[data-example-marker]').textContent,/^Restored calculation\./);enter(e,'');assert.equal(e.query('[data-example-marker]').hidden,false);noSideEffects(e);
 }
 const rejected=runtime('en',{storage:[['uomi-exp003-return','{"state":{}}']]});assert.equal(rejected.api.calculate().validCount,0);assert.equal(rejected.query('[data-example-marker]').hidden,true);assert.equal(rejected.storage.size,0);noSideEffects(rejected);
});

test('all eight translated seeds and number semantics stay exact; every locale keeps full app beside compatible Clip',()=>{
 for(const lang of Object.keys(paths)){
  const current=runtime(lang),parent=runtime(lang,{parent:true});
  if(lang==='pt-BR'){
   assert.equal(current.api.state.expenses[0].amount,'');assert.equal(current.api.state.expenses[0].description,'');assert.equal(current.api.calculate().validCount,0);assert.equal(current.query('[data-example-marker]').hidden,true);
   current.action('use-example');assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(parent.api.state)),lang+': explicit seed');assert.equal(current.query('[data-example-marker]').hidden,false);
  }else if(lang!=='en'){assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(parent.api.state)),lang+': seed');assert.equal(current.query('[data-example-marker]').hidden,parent.query('[data-example-marker]').hidden,lang+': marker');}
  const people=current.api.state.people;current.api.state.expenses=[{id:'own-cost',description:'Own cost',amount:'',paidBy:people[0].id,includedPeople:people.map(p=>p.id)}];current.api.render();enter(current,'90');assert.equal(current.api.calculate().total,90,lang);assert.ok(current.api.preparedTransfer().draft,lang);assert.equal(current.query('[data-tool-transfer]').hidden,false,lang+': Clip');assert.equal(current.query('.split-result-app-card').hidden,false,lang+': full app');
  for(const amount of ['90.50','0.29','0.01','1000000.00']){
   for(const env of [current,parent]){const ps=env.api.state.people;env.api.state.expenses=[{id:'own-cost',description:'Own cost',amount,paidBy:ps[0].id,includedPeople:ps.map(p=>p.id)}];env.api.render();}
   const result=env=>{const r=plain(env.api.calculate());r.net=r.net.map(({id,...row})=>row);return r;};assert.deepEqual(result(current),result(parent),lang+': '+amount);
  }
  noSideEffects(current);
 }
});

test('incomplete/mismatched splits, iPad, Android and desktop retain the exact action/device boundaries',()=>{
 const e=runtime();enter(e,'90.50');assert.equal(e.api.preparedTransfer().mismatch,true);assert.equal(e.query('[data-tool-transfer]').hidden,true);assert.equal(e.query('.split-result-app-card').hidden,false);e.action('add-expense');assert.equal(e.query('.split-result-app-card').hidden,true);assert.equal(e.query('[data-tool-transfer]').hidden,true);
 for(const device of [{ua:'Macintosh',platform:'MacIntel',touch:5,show:true},{ua:'Android Mobile',show:false},{desktop:true,show:true}]){const env=runtime('en',device);enter(env,'120');assert.equal(env.query('.split-result-app-card').hidden,!device.show);assert.equal(env.query('[data-tool-transfer]').hidden,true);noSideEffects(env);}noSideEffects(e);
});

test('actual compact result markup binds stock QR pending/failure/focus/resize behavior to the retained ordinary action',()=>{
 const e=runtime('en',{desktop:true});enter(e,'120');const roots=e.doc.querySelectorAll('[data-iphone-handoff]');assert.equal(roots.length,1);const root=roots[0],badge=e.doc.getElementById(root.dataset.iphoneHandoffReplaces),qr=root.querySelector('[data-iphone-handoff-qr]');assert.ok(badge.matches('a[data-iphone-handoff-replaceable]'));assert.equal(root.contains(badge),false);assert.equal(root.querySelector('a').getAttribute('href'),badge.getAttribute('href'));assert.equal(root.hidden,true);assert.equal(badge.hidden,false);
 qr.complete=false;qr.naturalWidth=0;const controller=createIphoneHandoff({documentRef:e.doc,windowRef:e.window,root});assert.equal(root.hidden,false);assert.equal(badge.hidden,false);badge.focus();qr.complete=true;qr.naturalWidth=472;qr.dispatchEvent({type:'load'});assert.equal(badge.hidden,false);e.doc.activeElement=e.doc.body;badge.dispatchEvent({type:'focusout'});assert.equal(badge.hidden,true);root.querySelector('a').focus();e.width.matches=false;controller.updateEligibility();assert.equal(root.hidden,true);assert.equal(badge.hidden,false);assert.equal(e.doc.activeElement,badge);e.width.matches=true;controller.updateEligibility();e.doc.activeElement=e.doc.body;badge.dispatchEvent({type:'focusout'});assert.equal(badge.hidden,true);qr.dispatchEvent({type:'error'});assert.equal(badge.hidden,false);controller.destroy();assert.equal(badge.hidden,false);noSideEffects(e);
});
