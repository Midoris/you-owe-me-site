import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/outils/calculateur-partage-depenses/index.html", "de/tools/ausgaben-aufteilen/index.html", "ar/tools/split-expense-calculator/index.html", "it/strumenti/calcolatore-spese-condivise/index.html"]);
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["pt/ferramentas/calculadora-dividir-despesas/index.html"]);
import {normalizeReviewedSplitPlReaderSource} from '../tests/helpers/reviewed-split-pl-reader.mjs';
import {normalizeReviewedSplitItReaderSource} from '../tests/helpers/reviewed-split-it-reader.mjs';
import {normalizeReviewedSplitPtReaderSource} from '../tests/helpers/reviewed-split-pt-reader.mjs';
import {normalizeReviewedSplitJaReaderSource} from '../tests/helpers/reviewed-split-ja-reader.mjs';
import {normalizeReviewedSplitFrReaderSource} from '../tests/helpers/reviewed-split-fr-reader.mjs';
import {normalizeReviewedSplitArReaderSource, assertReviewedSplitArReader, splitArReview, splitArFragments} from '../tests/helpers/reviewed-split-ar-reader.mjs';
import {createHash} from 'node:crypto';
import {normalizeReviewedSplitDeReaderSource, assertReviewedSplitDeReader, splitDeReview, splitDeFragments} from '../tests/helpers/reviewed-split-de-reader.mjs';
import {normalizeReviewedSplitEsReaderSource, assertReviewedSplitEsReader, splitEsReview, splitEsFragments} from '../tests/helpers/reviewed-split-es-reader.mjs';
import {normalizeReviewedPortugueseSplitOpeningSource} from "../tests/helpers/reviewed-language-copy.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/herramientas/calculadora-de-gastos-compartidos/index.html","ja/tools/split-expense-calculator/index.html"]);
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {createIphoneHandoff} from './iphone-handoff.mjs';
const base='f357375b3e175131a8cf9b145e9fa28476da4356';
const read=file=>projectSeoQueue(projectContinuation(readHistorical(new URL('../'+file,import.meta.url),'utf8'),file),file);
const previous=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const source=read('scripts/split-expense-calculator.js');
const paths={en:'tools/split-expense-calculator/index.html',es:'es/herramientas/calculadora-de-gastos-compartidos/index.html',de:'de/tools/ausgaben-aufteilen/index.html',ar:'ar/tools/split-expense-calculator/index.html',fr:'fr/outils/calculateur-partage-depenses/index.html',ja:'ja/tools/split-expense-calculator/index.html','pt-BR':'pt/ferramentas/calculadora-dividir-despesas/index.html',it:'it/strumenti/calcolatore-spese-condivise/index.html',pl:'pl/narzedzia/kalkulator-podzialu-wydatkow/index.html'};
const dependencies=['arabic-number-input','french-number-input','portuguese-number-input','italian-number-input','polish-number-input','split-expense-locale','tool-transfer'].map(name=>read('scripts/'+name+'.js'));
const plain=x=>JSON.parse(JSON.stringify(x));
function runtime(lang='en',options={}) {
  const raw=options.parent?previous(paths[lang]):readCurrentSource(paths[lang]);const doc=parseStaticPage(options.legacyPortuguese?normalizeReviewedPortugueseSplitOpeningSource(lang==='pt-BR'?normalizeReviewedSplitPtReaderSource(projectSeoQueue(raw,paths[lang]),paths[lang]):raw,paths[lang]):raw);doc.documentElement={lang};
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
 const reviewedSplitReaders=new Map([
  ['es',normalizeReviewedSplitEsReaderSource],
  ['de',normalizeReviewedSplitDeReaderSource],
  ['ar',normalizeReviewedSplitArReaderSource],
  ['fr',normalizeReviewedSplitFrReaderSource],
  ['ja',normalizeReviewedSplitJaReaderSource],
  ['pt-BR',normalizeReviewedSplitPtReaderSource],
  ['it',normalizeReviewedSplitItReaderSource],
  ['pl',normalizeReviewedSplitPlReaderSource],
 ]);
 for(const lang of Object.keys(paths).filter(lang=>lang!=='en')){
  const source=read(paths[lang]),restore=reviewedSplitReaders.get(lang);
  const markup=restore?restore(source,paths[lang]):source;
  assert.equal(normalizeReviewedPortugueseSplitOpeningSource(markup,paths[lang]),previous(paths[lang]),lang+': markup');
  const e=runtime(lang,{legacyPortuguese:lang==='pt-BR'}),p=runtime(lang,{parent:true});
  for(const env of [e,p]){name(env,0,'Alex');name(env,1,'Alex');enter(env,'90');}
  assert.deepEqual(plain(labels(e)),plain(labels(p)),lang+': names');assert.equal(e.query('[data-settlement]').textContent,p.query('[data-settlement]').textContent,lang+': settlement');assert.equal(e.query('.person-row button').getAttribute('aria-label'),p.query('.person-row button').getAttribute('aria-label'),lang+': accessible label');assert.equal(e.query('#people-message').textContent,p.query('#people-message').textContent,lang+': help');assert.equal(e.query('[data-tool-transfer]').hidden,p.query('[data-tool-transfer]').hidden,lang+': Clip');
 }
});


test('literal numbered-name collisions trigger a unique suffix for every displayed person',()=>{
 const e=runtime();enter(e,'90');name(e,0,'Alex');name(e,1,'Alex');name(e,2,'Alex (1)');assert.deepEqual(plain(labels(e)),['Alex (1)','Alex (2)','Alex (1) (3)']);assert.equal(new Set(labels(e)).size,3);assert.deepEqual(plain(e.api.state.people.map(p=>p.name)),['Alex','Alex','Alex (1)']);assert.equal(e.api.preparedTransfer().draft,null);
});

// 080 reader checks operate on the active Spanish page independently of the
// exact inverse used solely by the historical markup assertion above.
const splitEsBytes=file=>projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file);
const splitEsBaseline=execFileSync('git',['show','9f9ffa29:'+splitEsReview.file],{encoding:'utf8'});
test('080 active Spanish reader preserves all source content, controllers, table associations and reversible fragments',()=>{
 const current=read(splitEsReview.file);assertReviewedSplitEsReader(current,splitEsBaseline,splitEsBytes);
 assert.equal(normalizeReviewedSplitEsReaderSource(current,splitEsReview.file),splitEsBaseline);
 assert.equal(normalizeReviewedSplitEsReaderSource(Buffer.from(current),splitEsReview.file).toString(),splitEsBaseline);
 assert.equal(normalizeReviewedSplitEsReaderSource(current,'unrelated/'+splitEsReview.file),current);
 assert.equal(createHash('sha256').update(current).digest('hex'),splitEsReview.after);
 assert.equal(createHash('sha256').update(splitEsBaseline).digest('hex'),splitEsReview.before);
 assert.equal(createHash('sha256').update(read(splitEsReview.cssFile)).digest('hex'),splitEsReview.css);
 for(const[now,before]of splitEsFragments){assert.equal(current.split(now).length,2);assert.equal(splitEsBaseline.split(before).length,2)}
});
test('080 active document and presentation reject every single copy, action, URL, table, metadata and dependency mutation',()=>{
 const current=read(splitEsReview.file),mutants=[];assertReviewedSplitEsReader(current,splitEsBaseline,splitEsBytes);
 const each=(re,change)=>{for(const m of current.matchAll(re))mutants.push(current.slice(0,m.index)+change(m)+current.slice(m.index+m[0].length))};
 each(/<a\b[^>]*>/g,m=>m[0].replace(/href="([^"]*)"/,'href="$1?changed=1"'));
 each(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/g,m=>m[0].replace('>','>changed '));
 each(/<b>\$\d+<\/b>/g,m=>m[0].replace('$','$9'));
 each(/<p\b[^>]*>[\s\S]*?<\/p>/g,m=>m[0].replace('>','>changed '));
 each(/<meta\b[^>]*>/g,m=>m[0].replace(/(content|charset)="/,'$1="changed '));
 each(/(?:data-action|data-track-location|data-cta-location|data-source-page|data-source-cluster|data-step-analytics-id|data-iphone-handoff-replaces|headers|data-label|aria-live|aria-describedby|datetime)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 each(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g,m=>m[0].replace('src="','src="/changed'));
 for(let i=0;i<mutants.length;i++){assert.notEqual(mutants[i],current,'mutation '+i);assert.throws(()=>assertReviewedSplitEsReader(mutants[i],splitEsBaseline,splitEsBytes),undefined,'active mutation '+i);assert.equal(normalizeReviewedSplitEsReaderSource(mutants[i],splitEsReview.file),mutants[i],'must not invert mutation '+i)}
 for(const[file,token]of[[splitEsReview.cssFile,'animation-play-state:paused'],[splitEsReview.cssFile,'content:attr(data-label)'],['scripts/reader-split-es.js','current === prior'],['scripts/split-expense-calculator.js','MAX_PEOPLE = 12']]){
  const changed=read(file).replace(token,'changed');assert.notEqual(changed,read(file));assert.throws(()=>assertReviewedSplitEsReader(current,splitEsBaseline,f=>f===file?changed:splitEsBytes(f)),undefined,file);
 }
});
test('080 example presentation moves once only after an actual load and cancels before pending work',()=>{
 function fixture({reduced=false,changed=true,hasResult=true}={}){
  const listeners=new Map(),microtasks=[],frames=[],calls=[];let loaded=false;
  const title={focus:args=>calls.push(['focus',JSON.parse(JSON.stringify(args))]),scrollIntoView:args=>calls.push(['scroll',JSON.parse(JSON.stringify(args))])};
  const prior={},next={},button={getAttribute:()=> 'use-example'},root={classList:{remove(){},add(){}},contains:n=>n===button,querySelector:selector=>selector==='.expense-card'?(loaded&&changed?next:prior):selector==='#results-title'?title:selector==='.settlement-item'&&hasResult?{}:null};
  const document={querySelector:()=>root,addEventListener:(name,fn)=>listeners.set(name,[...(listeners.get(name)||[]),fn])};
  vm.runInNewContext(read('scripts/reader-split-es.js'),{document,window:{},performance:{now:()=>0},MutationObserver:class{constructor(){}observe(){}},queueMicrotask:fn=>microtasks.push(fn),requestAnimationFrame:fn=>frames.push(fn),matchMedia:()=>({matches:reduced})});
  const emit=(name,e={})=>(listeners.get(name)||[]).forEach(fn=>fn(e));
  return{calls,emit,click:()=>emit('click',{target:{closest:()=>button}}),otherClick:()=>emit('click',{target:{closest:()=>null}}),load:()=>loaded=true,flush:()=>{while(microtasks.length)microtasks.shift()();while(frames.length)frames.shift()()}};
 }
 for(const reduced of[false,true]){const f=fixture({reduced});f.click();f.load();f.flush();assert.deepEqual(f.calls,[['focus',{preventScroll:true}],['scroll',{block:'start',inline:'nearest',behavior:reduced?'instant':'smooth'}]]);f.flush();assert.equal(f.calls.length,2)}
 for(const options of[{changed:false},{hasResult:false}]){const f=fixture(options);f.click();f.load();f.flush();assert.deepEqual(f.calls,[])}
 for(const[name,event]of[['pointerdown',{}],['wheel',{}],['touchmove',{}],['keydown',{key:'Escape'}],['keydown',{key:'Tab'}],['keydown',{key:'PageDown'}]]){const f=fixture();f.click();f.load();f.emit(name,event);f.flush();assert.deepEqual(f.calls,[],name)}
 const other=fixture();other.click();other.load();other.otherClick();other.flush();assert.deepEqual(other.calls,[]);
 const repeat=fixture();repeat.click();repeat.click();repeat.load();repeat.flush();assert.equal(repeat.calls.length,2);
});
test('080 local copy presentation owns only completed current replies including Share AbortError',()=>{
 function fixture({visible=false}={}){
  const listeners=new Map(),frames=[],calls=[],classes=new Set(),observed=[],pending=[];let observer,clock=0,last;
  const feedback={textContent:'',contains:n=>n===feedback,getBoundingClientRect:()=>({width:240,height:60,top:visible?100:820,bottom:visible?160:880}),scrollIntoView:args=>calls.push(JSON.parse(JSON.stringify(args)))};
  const make=action=>{let disabled=false;const b={getAttribute:()=>action};Object.defineProperty(b,'disabled',{get:()=>disabled,set:value=>{if(value!==disabled)pending.push({target:b,type:'attributes',attributeName:'disabled',oldValue:disabled?'':null});disabled=value}});return b};
  const copyButton=make('copy-summary'),shareButton=make('share-summary');
  const root={contains:n=>n===copyButton||n===shareButton,classList:{add:n=>classes.add(n),remove:n=>classes.delete(n)},querySelector:s=>s==='[data-copy-status]'?feedback:s==='[data-action="copy-summary"]'?copyButton:s==='[data-action="share-summary"]'?shareButton:null};
  const document={body:{},querySelector:()=>root,addEventListener:(name,fn)=>listeners.set(name,[...(listeners.get(name)||[]),fn])};
  const context=vm.createContext({document,window:{},performance:{now:()=>clock},innerHeight:844,queueMicrotask(){throw Error('Copy must not load example')},requestAnimationFrame:fn=>frames.push(fn),MutationObserver:class{constructor(fn){observer=fn}observe(n,options){observed.push({n,options})}}});
  vm.runInContext(read('scripts/split-expense-locale.js'),context);vm.runInContext(read('scripts/reader-split-es.js'),context);
  const strings=context.window.UomiSplitExpenseLocales.es;
  const emit=(type,e={})=>(listeners.get(type)||[]).forEach(fn=>fn(e));
  const deliver=()=>{const records=pending.splice(0);observer(records)};
  return{copyButton,shareButton,feedback,calls,classes,observed,strings,emit,clock:n=>clock=n,
   click:(b,start=true)=>{emit('click',{target:{closest:()=>b}});last=b;if(start){b.disabled=true;if(b===shareButton){feedback.textContent='';pending.push({target:feedback,type:'childList'})}}},
   flush:()=>{while(frames.length)frames.shift()()},
   respond:(text,b=last)=>{b.disabled=false;feedback.textContent=text;pending.push({target:feedback,type:'childList'});deliver()},
   abort:(b,batch=false)=>{b.disabled=false;if(!batch)deliver()}
  };
 }
 for(const reversed of[false,true]){
  const f=fixture(),a=reversed?f.shareButton:f.copyButton,b=reversed?f.copyButton:f.shareButton;
  const textA=f.strings[reversed?'Shared result.':'Copied summary and calculator link.'],textB=f.strings[reversed?'Copied summary and calculator link.':'Shared result.'];
  f.click(a);f.click(b);f.respond(textA,a);f.flush();assert.equal(f.calls.length,0,'old answer while B pending');
  f.respond(textB,b);f.flush();assert.equal(f.calls.length,1);assert.equal(f.calls[0].behavior,'instant');assert.equal(f.classes.size,0);f.respond(textA,a);f.flush();assert.equal(f.calls.length,1,'operation ends after first response');
  assert.deepEqual(f.observed.map(o=>o.n),[f.feedback,f.copyButton,f.shareButton]);assert.deepEqual(JSON.parse(JSON.stringify(f.observed[1].options.attributeFilter)),['disabled']);
 }
 for(const batch of[false,true]){
  const f=fixture();f.click(f.copyButton);f.click(f.shareButton);f.abort(f.shareButton,batch);f.respond(f.strings['Copied summary and calculator link.'],f.copyButton);f.flush();assert.equal(f.calls.length,0,'Share AbortError then old Copy, batch='+batch);
 }
 const visible=fixture({visible:true});visible.click(visible.copyButton);visible.respond(visible.strings['Copied summary and calculator link.']);visible.flush();assert.equal(visible.calls.length,0);
 const late=fixture();late.click(late.copyButton);late.clock(701);late.respond(late.strings['Copied summary and calculator link.']);late.flush();assert.equal(late.calls.length,0);
 for(const[type,event]of[['pointerdown',{}],['wheel',{}],['touchmove',{}],['input',{}],['change',{}],['keydown',{key:'Tab'}],['keydown',{key:'PageDown'}],['focusin',{target:{matches:()=>false}}]]){
  const f=fixture();f.click(f.copyButton);f.respond(f.strings['Copied summary and calculator link.']);f.emit(type,event);f.flush();assert.equal(f.calls.length,0,type);
 }
 const old=fixture();old.feedback.textContent=old.strings['Copied summary and calculator link.'];old.click(old.copyButton);old.flush();assert.equal(old.calls.length,0,'old message is not a new result');
 const blocked=fixture();blocked.click(blocked.copyButton,false);blocked.respond(blocked.strings['Copied summary and calculator link.']);blocked.flush();assert.equal(blocked.calls.length,0,'no started source action');
 const changed=fixture();changed.click(changed.copyButton);changed.respond(changed.strings['Copied summary and calculator link.']);changed.feedback.textContent=changed.strings['Shared result.'];changed.flush();assert.equal(changed.calls.length,0,'changed reply before frame');
});

// 085 reader checks operate on the active German page independently of the
// exact inverse used solely by the historical markup assertion above.
const splitDeBytes=file=>projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file);
const splitDeBaseline=execFileSync('git',['show','9f9ffa29:'+splitDeReview.file],{encoding:'utf8'});
test('085 active German reader preserves all source content, controllers, table associations and reversible fragments',()=>{
 const current=read(splitDeReview.file);assertReviewedSplitDeReader(current,splitDeBaseline,splitDeBytes);
 assert.equal(normalizeReviewedSplitDeReaderSource(current,splitDeReview.file),splitDeBaseline);
 assert.equal(normalizeReviewedSplitDeReaderSource(Buffer.from(current),splitDeReview.file).toString(),splitDeBaseline);
 assert.equal(normalizeReviewedSplitDeReaderSource(current,'unrelated/'+splitDeReview.file),current);
 assert.equal(createHash('sha256').update(current).digest('hex'),splitDeReview.after);
 assert.equal(createHash('sha256').update(splitDeBaseline).digest('hex'),splitDeReview.before);
 assert.equal(createHash('sha256').update(read(splitDeReview.cssFile)).digest('hex'),splitDeReview.css);
 for(const[now,before]of splitDeFragments){assert.equal(current.split(now).length,2);assert.equal(splitDeBaseline.split(before).length,2)}
});
test('085 active document and presentation reject every single copy, action, URL, table, metadata and dependency mutation',()=>{
 const current=read(splitDeReview.file),mutants=[];assertReviewedSplitDeReader(current,splitDeBaseline,splitDeBytes);
 const each=(re,change)=>{for(const m of current.matchAll(re))mutants.push(current.slice(0,m.index)+change(m)+current.slice(m.index+m[0].length))};
 each(/<a\b[^>]*>/g,m=>m[0].replace(/href="([^"]*)"/,'href="$1?changed=1"'));
 each(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/g,m=>m[0].replace('>','>changed '));
 each(/<b>\d+ \$<\/b>/g,m=>m[0].replace(' $','9 $'));
 each(/<span class="se-money">[^<]+<\/span>/g,m=>m[0].replace('>','>9'));
 each(/class="se-money"/g,m=>m[0].replace('se-money','changed-money'));
 each(/<p\b[^>]*>[\s\S]*?<\/p>/g,m=>m[0].replace('>','>changed '));
 each(/<meta\b[^>]*>/g,m=>m[0].replace(/(content|charset)="/,'$1="changed '));
 each(/(?:data-action|data-track-location|data-cta-location|data-source-page|data-source-cluster|data-step-analytics-id|data-iphone-handoff-replaces|headers|data-label|aria-live|aria-describedby|datetime)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 each(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g,m=>m[0].replace('src="','src="/changed'));
 for(let i=0;i<mutants.length;i++){assert.notEqual(mutants[i],current,'mutation '+i);assert.throws(()=>assertReviewedSplitDeReader(mutants[i],splitDeBaseline,splitDeBytes),undefined,'active mutation '+i);assert.equal(normalizeReviewedSplitDeReaderSource(mutants[i],splitDeReview.file),mutants[i],'must not invert mutation '+i)}
 for(const[file,token]of[[splitDeReview.cssFile,'animation-play-state:paused'],['styles/reader-split-es.css','content:attr(data-label)'],['scripts/reader-split-de.js','current === prior'],['scripts/split-expense-calculator.js','MAX_PEOPLE = 12']]){
  const changed=read(file).replace(token,'changed');assert.notEqual(changed,read(file));assert.throws(()=>assertReviewedSplitDeReader(current,splitDeBaseline,f=>f===file?changed:splitDeBytes(f)),undefined,file);
 }
});
test('085 example presentation moves once only after an actual load and cancels before pending work',()=>{
 function fixture({reduced=false,changed=true,hasResult=true}={}){
  const listeners=new Map(),microtasks=[],frames=[],calls=[];let loaded=false;
  const title={focus:args=>calls.push(['focus',JSON.parse(JSON.stringify(args))]),scrollIntoView:args=>calls.push(['scroll',JSON.parse(JSON.stringify(args))])};
  const prior={},next={},button={getAttribute:()=> 'use-example'},root={classList:{remove(){},add(){}},contains:n=>n===button,querySelector:selector=>selector==='.expense-card'?(loaded&&changed?next:prior):selector==='#results-title'?title:selector==='.settlement-item'&&hasResult?{}:null};
  const document={querySelector:()=>root,addEventListener:(name,fn)=>listeners.set(name,[...(listeners.get(name)||[]),fn])};
  vm.runInNewContext(read('scripts/reader-split-de.js'),{document,window:{},performance:{now:()=>0},MutationObserver:class{constructor(){}observe(){}},queueMicrotask:fn=>microtasks.push(fn),requestAnimationFrame:fn=>frames.push(fn),matchMedia:()=>({matches:reduced})});
  const emit=(name,e={})=>(listeners.get(name)||[]).forEach(fn=>fn(e));
  return{calls,emit,click:()=>emit('click',{target:{closest:()=>button}}),otherClick:()=>emit('click',{target:{closest:()=>null}}),load:()=>loaded=true,flush:()=>{while(microtasks.length)microtasks.shift()();while(frames.length)frames.shift()()}};
 }
 for(const reduced of[false,true]){const f=fixture({reduced});f.click();f.load();f.flush();assert.deepEqual(f.calls,[['focus',{preventScroll:true}],['scroll',{block:'start',inline:'nearest',behavior:reduced?'instant':'smooth'}]]);f.flush();assert.equal(f.calls.length,2)}
 for(const options of[{changed:false},{hasResult:false}]){const f=fixture(options);f.click();f.load();f.flush();assert.deepEqual(f.calls,[])}
 for(const[name,event]of[['pointerdown',{}],['wheel',{}],['touchmove',{}],['keydown',{key:'Escape'}],['keydown',{key:'Tab'}],['keydown',{key:'PageDown'}]]){const f=fixture();f.click();f.load();f.emit(name,event);f.flush();assert.deepEqual(f.calls,[],name)}
 const other=fixture();other.click();other.load();other.otherClick();other.flush();assert.deepEqual(other.calls,[]);
 const repeat=fixture();repeat.click();repeat.click();repeat.load();repeat.flush();assert.equal(repeat.calls.length,2);
});
test('085 local copy presentation owns only completed current replies including Share AbortError',()=>{
 function fixture({visible=false}={}){
  const listeners=new Map(),frames=[],calls=[],classes=new Set(),observed=[],pending=[];let observer,clock=0,last;
  const feedback={textContent:'',contains:n=>n===feedback,getBoundingClientRect:()=>({width:240,height:60,top:visible?100:820,bottom:visible?160:880}),scrollIntoView:args=>calls.push(JSON.parse(JSON.stringify(args)))};
  const make=action=>{let disabled=false;const b={getAttribute:()=>action};Object.defineProperty(b,'disabled',{get:()=>disabled,set:value=>{if(value!==disabled)pending.push({target:b,type:'attributes',attributeName:'disabled',oldValue:disabled?'':null});disabled=value}});return b};
  const copyButton=make('copy-summary'),shareButton=make('share-summary');
  const root={contains:n=>n===copyButton||n===shareButton,classList:{add:n=>classes.add(n),remove:n=>classes.delete(n)},querySelector:s=>s==='[data-copy-status]'?feedback:s==='[data-action="copy-summary"]'?copyButton:s==='[data-action="share-summary"]'?shareButton:null};
  const document={body:{},querySelector:()=>root,addEventListener:(name,fn)=>listeners.set(name,[...(listeners.get(name)||[]),fn])};
  const context=vm.createContext({document,window:{},performance:{now:()=>clock},innerHeight:844,queueMicrotask(){throw Error('Copy must not load example')},requestAnimationFrame:fn=>frames.push(fn),MutationObserver:class{constructor(fn){observer=fn}observe(n,options){observed.push({n,options})}}});
  vm.runInContext(read('scripts/split-expense-locale.js'),context);vm.runInContext(read('scripts/reader-split-de.js'),context);
  const strings=context.window.UomiSplitExpenseLocales.de;
  const emit=(type,e={})=>(listeners.get(type)||[]).forEach(fn=>fn(e));
  const deliver=()=>{const records=pending.splice(0);observer(records)};
  return{copyButton,shareButton,feedback,calls,classes,observed,strings,emit,clock:n=>clock=n,
   click:(b,start=true)=>{emit('click',{target:{closest:()=>b}});last=b;if(start){b.disabled=true;if(b===shareButton){feedback.textContent='';pending.push({target:feedback,type:'childList'})}}},
   flush:()=>{while(frames.length)frames.shift()()},
   respond:(text,b=last)=>{b.disabled=false;feedback.textContent=text;pending.push({target:feedback,type:'childList'});deliver()},
   abort:(b,batch=false)=>{b.disabled=false;if(!batch)deliver()}
  };
 }
 for(const reversed of[false,true]){
  const f=fixture(),a=reversed?f.shareButton:f.copyButton,b=reversed?f.copyButton:f.shareButton;
  const textA=f.strings[reversed?'Shared result.':'Copied summary and calculator link.'],textB=f.strings[reversed?'Copied summary and calculator link.':'Shared result.'];
  f.click(a);f.click(b);f.respond(textA,a);f.flush();assert.equal(f.calls.length,0,'old answer while B pending');
  f.respond(textB,b);f.flush();assert.equal(f.calls.length,1);assert.equal(f.calls[0].behavior,'instant');assert.equal(f.classes.size,0);f.respond(textA,a);f.flush();assert.equal(f.calls.length,1,'operation ends after first response');
  assert.deepEqual(f.observed.map(o=>o.n),[f.feedback,f.copyButton,f.shareButton]);assert.deepEqual(JSON.parse(JSON.stringify(f.observed[1].options.attributeFilter)),['disabled']);
 }
 for(const batch of[false,true]){
  const f=fixture();f.click(f.copyButton);f.click(f.shareButton);f.abort(f.shareButton,batch);f.respond(f.strings['Copied summary and calculator link.'],f.copyButton);f.flush();assert.equal(f.calls.length,0,'Share AbortError then old Copy, batch='+batch);
 }
 const visible=fixture({visible:true});visible.click(visible.copyButton);visible.respond(visible.strings['Copied summary and calculator link.']);visible.flush();assert.equal(visible.calls.length,0);
 const late=fixture();late.click(late.copyButton);late.clock(701);late.respond(late.strings['Copied summary and calculator link.']);late.flush();assert.equal(late.calls.length,0);
 for(const[type,event]of[['pointerdown',{}],['wheel',{}],['touchmove',{}],['input',{}],['change',{}],['keydown',{key:'Tab'}],['keydown',{key:'PageDown'}],['focusin',{target:{matches:()=>false}}]]){
  const f=fixture();f.click(f.copyButton);f.respond(f.strings['Copied summary and calculator link.']);f.emit(type,event);f.flush();assert.equal(f.calls.length,0,type);
 }
 const old=fixture();old.feedback.textContent=old.strings['Copied summary and calculator link.'];old.click(old.copyButton);old.flush();assert.equal(old.calls.length,0,'old message is not a new result');
 const blocked=fixture();blocked.click(blocked.copyButton,false);blocked.respond(blocked.strings['Copied summary and calculator link.']);blocked.flush();assert.equal(blocked.calls.length,0,'no started source action');
 const changed=fixture();changed.click(changed.copyButton);changed.respond(changed.strings['Copied summary and calculator link.']);changed.feedback.textContent=changed.strings['Shared result.'];changed.flush();assert.equal(changed.calls.length,0,'changed reply before frame');
});

// 092 inverse is confined to the historical markup assertion. These checks
// inspect the actual Arabic document and execute its unchanged controller.
const splitArBytes=file=>projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file);
const splitArBaseline=execFileSync('git',['show','9f9ffa29:'+splitArReview.file],{encoding:'utf8'});
test('092 Arabic reader preserves original content, isolated numbers, assets and reversible fragments',()=>{
 const current=read(splitArReview.file);
 assertReviewedSplitArReader(current,splitArBaseline,splitArBytes);
 assert.equal(normalizeReviewedSplitArReaderSource(current,splitArReview.file),splitArBaseline);
 assert.equal(normalizeReviewedSplitArReaderSource(Buffer.from(current),splitArReview.file).toString(),splitArBaseline);
 assert.equal(normalizeReviewedSplitArReaderSource(current,'unrelated/'+splitArReview.file),current);
 for(const [value,pin] of [[current,splitArReview.after],[splitArBaseline,splitArReview.before],[read(splitArReview.cssFile),splitArReview.css]])assert.equal(createHash('sha256').update(value).digest('hex'),pin);
 for(const [now,before] of splitArFragments){assert.equal(current.split(now).length,2);assert.equal(splitArBaseline.split(before).length,2)}
});
test('092 active DOM independently rejects each metadata, link, number, action and dependency mutation',()=>{
 const current=read(splitArReview.file),mutants=[];
 assertReviewedSplitArReader(current,splitArBaseline,splitArBytes);
 const each=(re,change)=>{for(const m of current.matchAll(re))mutants.push(current.slice(0,m.index)+change(m)+current.slice(m.index+m[0].length))};
 each(/<a\b[^>]*>/g,m=>m[0].replace(/href="([^"]*)"/,'href="$1?changed=1"'));
 each(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/g,m=>m[0].replace('>','>changed '));
 each(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/g,m=>m[0].replace('>','>9'));
 each(/<bdi\b[^>]*>/g,m=>m[0].replace('dir="ltr"','dir="rtl"'));
 each(/<p\b[^>]*>[\s\S]*?<\/p>/g,m=>m[0].replace('>','>changed '));
 each(/<meta\b[^>]*>/g,m=>m[0].replace(/(content|charset)="/,'$1="changed '));
 each(/(?:data-action|data-track-location|data-cta-location|data-source-page|data-source-cluster|data-step-analytics-id|data-iphone-handoff-replaces|headers|data-label|aria-live|aria-describedby|datetime)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 each(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g,m=>m[0].replace('src="','src="/changed'));
 each(/(?:aria-labelledby|aria-label|aria-controls)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 for(const token of ['فتح القائمة','إغلاق','Sam → Alex','Sam → Mia','25 $','10 $']){
  let start=0;
  while((start=current.indexOf(token,start))!==-1){mutants.push(current.slice(0,start)+'changed-'+current.slice(start));start+=token.length}
 }
 for(let i=0;i<mutants.length;i++){
  assert.notEqual(mutants[i],current,'mutation '+i);
  assert.throws(()=>assertReviewedSplitArReader(mutants[i],splitArBaseline,splitArBytes),undefined,'active mutation '+i);
  assert.equal(normalizeReviewedSplitArReaderSource(mutants[i],splitArReview.file),mutants[i],'must not invert mutation '+i);
 }
 for(const [file,token] of [[splitArReview.cssFile,'animation-play-state:paused'],['styles/reader-split-es.css','content:attr(data-label)'],['scripts/reader-split-localized.js','current === prior'],['scripts/split-expense-calculator.js','MAX_PEOPLE = 12'],['scripts/arabic-number-input.js','normalizeAmount']]){
  const changed=read(file).replace(token,'changed');assert.notEqual(changed,read(file));
  assert.throws(()=>assertReviewedSplitArReader(current,splitArBaseline,f=>f===file?changed:splitArBytes(f)),undefined,file);
 }
});
test('092 actual Arabic controller retains parsing, exact bidi example, edit, reset and native preparation',async()=>{
 const current=runtime('ar'),prior=runtime('ar',{parent:true});
 // Align only ephemeral IDs, so independent runs compare every financial field.
 Object.assign(current.api.state,plain(prior.api.state));current.api.render();
 for(const raw of ['12.50','١٢٫٥٠','1,234.50','١٬٢٣٤٫٥٠','0.01','٠٫٠١','1000000','1000000.01','١٬٢٣٤.٥٠','-1','0']){
  for(const env of [current,prior])enter(env,raw);
  assert.deepEqual(plain(current.api.calculate()),plain(prior.api.calculate()),raw);
  assert.equal(current.query('.expense-validation').textContent,prior.query('.expense-validation').textContent,raw+': validation');
  assert.equal(current.query('[data-settlement]').textContent,prior.query('[data-settlement]').textContent,raw+': settlements');
 }
 for(const env of [current,prior])env.action('use-example');
 Object.assign(current.api.state,plain(prior.api.state));current.api.render();
 assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(prior.api.state)));
 assert.equal(current.api.buildSummaryText(current.api.calculate()),prior.api.buildSummaryText(prior.api.calculate()));
 current.action('copy-summary');prior.action('copy-summary');await tick();
 assert.deepEqual(current.copied,prior.copied);
 assert.deepEqual(plain(current.api.preparedTransfer()),plain(prior.api.preparedTransfer()));
 for(const env of [current,prior]){name(env,0,'اسم طويل Alex');env.action('add-person');env.action('add-expense')}
 assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(prior.api.state)));
 for(const env of [current,prior])env.action('clear-all');
 assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(prior.api.state)));
 noSideEffects(current);noSideEffects(prior);
});
