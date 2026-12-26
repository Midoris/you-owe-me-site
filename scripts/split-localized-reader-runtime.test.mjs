import {restoreReviewedSplitTop10Source} from '../tests/helpers/reviewed-split-top10.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=read('scripts/reader-split-localized.js');
const keys={copy:'Copied summary and calculator link.',deny:'Couldn’t copy the result.',share:'Shared result.',fallback:'Sharing wasn’t available, so the result was copied.',shareDeny:'Couldn’t share or copy the result.'};
const arabic={
 [keys.copy]:'تم نسخ الملخّص ورابط الحاسبة.',
 [keys.deny]:'تعذّر نسخ النتيجة.',
 [keys.share]:'تمت مشاركة النتيجة.',
 [keys.fallback]:'لم تتوفّر المشاركة، فتم نسخ النتيجة.',
 [keys.shareDeny]:'تعذّرت مشاركة النتيجة ونسخها.'
};

function runtime({lang='ar',optIn=true,feedbackPresent=true,buttonsPresent=true,reduced=false}={}){
 const handlers=new Map(),frames=[],microtasks=[],classes=new Set(),observers=[],calls=[];
 const env={clock:0,selection:'original selected \u2067النص\u2069',documentActive:null};
 const feedback={textContent:'',contains:node=>node===feedback,getBoundingClientRect:()=>env.box};
 env.box={top:825,bottom:875,width:300,height:50};
 const buttons=Object.fromEntries(['use-example','copy-summary','share-summary'].map(action=>[action,{
  disabled:false,action,
  getAttribute:name=>name==='data-action'?action:null,
  closest:selector=>selector==='[data-action]'?buttons[action]:null,
  matches:()=>false
 }]));
 const title={
  focus:options=>{env.documentActive=title;calls.push({type:'focus',options})},
  scrollIntoView:options=>calls.push({type:'exampleScroll',options})
 };
 feedback.scrollIntoView=options=>calls.push({type:'feedbackScroll',options});
 env.expense={original:true};
 const root={
  querySelector:selector=>selector==='[data-copy-status]'?(feedbackPresent?feedback:null):selector==='.expense-card'?env.expense:selector==='#results-title'?title:selector==='.settlement-item'?{real:true}:buttonsPresent?Object.values(buttons).find(b=>selector==='[data-action="'+b.action+'"]'):null,
  contains:node=>Object.values(buttons).includes(node),
  classList:{add:value=>classes.add(value),remove:value=>classes.delete(value)}
 };
 const document={
  documentElement:{lang},body:{},
  querySelector:selector=>optIn&&selector==='.reader-split-localized[data-reader-split-localized]'?root:null,
  get activeElement(){return env.documentActive},
  addEventListener:(name,handler)=>{if(!handlers.has(name))handlers.set(name,[]);handlers.get(name).push(handler)}
 };
 class Observer{
  constructor(callback){this.callback=callback;this.targets=[];observers.push(this)}
  observe(target,options){this.targets.push({target,options})}
 }
 const french=Object.fromEntries(Object.values(keys).map(key=>[key,'FR '+key]));
 const sandbox={document,window:{UomiSplitExpenseLocales:{ar:arabic,fr:french,de:Object.fromEntries(Object.values(keys).map(k=>[k,'WRONG DE']))}},MutationObserver:Observer,performance:{now:()=>env.clock},innerHeight:844,matchMedia:()=>({matches:reduced}),queueMicrotask:fn=>microtasks.push(fn),requestAnimationFrame:fn=>frames.push(fn)};
 vm.runInNewContext(source,sandbox,{filename:'reader-split-localized.js'});
 const emit=(name,event={})=>{for(const handler of handlers.get(name)||[])handler(event)};
 const click=action=>{const button=buttons[action];env.documentActive=button;emit('click',{target:button});return button};
 const mutations=records=>observers[0]?.callback(records);
 const disable=action=>{const b=buttons[action];b.disabled=true;mutations([{type:'attributes',target:b,attributeName:'disabled',oldValue:null}])};
 const respond=(action,text,{fresh=true}={})=>{
  const b=buttons[action];b.disabled=false;if(text!==undefined)feedback.textContent=text;
  mutations([{type:'attributes',target:b,attributeName:'disabled',oldValue:''},...(fresh?[{type:'childList',target:feedback}]:[])]);
 };
 const flush=()=>{while(microtasks.length)microtasks.shift()();while(frames.length)frames.shift()()};
 return Object.assign(env,{root,document,feedback,buttons,title,handlers,observers,calls,classes,emit,click,disable,respond,flush,french});
}

test('localized presentation derives solely from frozen085 scope and current document-language lookup',()=>{
 const expected=read('scripts/reader-split-de.js')
  .replace('German calculator presentation only.','Opt-in localized calculator presentation only.')
  .replace("'.reader-split-de[data-reader-split-de]'","'.reader-split-localized[data-reader-split-localized]'")
  .replace('window.UomiSplitExpenseLocales?.de','window.UomiSplitExpenseLocales?.[document.documentElement.lang]');
 assert.equal(source,expected);
 for(const file of['scripts/split-expense-calculator.js','scripts/split-expense-locale.js','scripts/arabic-number-input.js','scripts/tool-transfer.js'])assert.equal(restoreReviewedSplitTop10Source(read(file),file),execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'}),file+' original bytes after exact reviewed EN opt-in');
 assert.doesNotMatch(source,/writeText|dispatchEvent|textContent\s*=|innerHTML|localStorage|sessionStorage|setTimeout|setInterval/);
});

test('missing opt-in or optional feedback/buttons has no effects and no observer of the calculator tree',()=>{
 const absent=runtime({optIn:false});assert.equal(absent.handlers.size,0);assert.equal(absent.observers.length,0);
 for(const options of[{feedbackPresent:false},{buttonsPresent:false}])assert.doesNotThrow(()=>runtime(options));
 const e=runtime();assert.equal(e.observers.length,1);assert.equal(e.observers[0].targets.length,3);
 for(const {target,options}of e.observers[0].targets){assert.notEqual(target,e.root);if(target===e.feedback)assert.deepEqual(JSON.parse(JSON.stringify(options)),{subtree:true,childList:true,characterData:true});else assert.deepEqual(JSON.parse(JSON.stringify(options)),{attributes:true,attributeFilter:['disabled'],attributeOldValue:true})}
});

for(const reduced of[false,true])test('real example replacement focuses the existing result once and retains inline-nearest direction, reduced='+reduced,()=>{
 const e=runtime({reduced});e.click('use-example');e.expense={changed:true};e.flush();
 assert.equal(e.documentActive,e.title);assert.equal(e.calls.length,2);assert.equal(e.calls[0].options.preventScroll,true);
 assert.deepEqual(JSON.parse(JSON.stringify(e.calls[1].options)),{block:'start',inline:'nearest',behavior:reduced?'instant':'smooth'});
 const blocked=runtime();blocked.click('use-example');blocked.flush();assert.equal(blocked.calls.length,0);
});

for(const action of['copy-summary','share-summary'])for(const outcome of action==='copy-summary'?['copy','deny']:['share','fallback','shareDeny'])test(action+' handles fresh '+outcome+' locally without changing the bidi payload or focus',()=>{
 const e=runtime();e.click(action);e.disable(action);e.respond(action,arabic[keys[outcome]]);e.flush();
 assert.equal(e.calls.length,1);assert.equal(e.calls[0].type,'feedbackScroll');assert.equal(e.calls[0].options.inline,'nearest');
 assert.equal(e.documentActive,e.buttons[action]);assert.equal(e.selection,'original selected \u2067النص\u2069');assert.equal(e.classes.size,0);
});

test('current-language dictionary is used exactly and visible feedback never scrolls',()=>{
 const e=runtime({lang:'fr'});e.click('copy-summary');e.disable('copy-summary');e.respond('copy-summary',arabic[keys.copy]);e.flush();assert.equal(e.calls.length,0);
 const f=runtime({lang:'fr'});f.box={top:30,bottom:80,width:300,height:50};f.click('copy-summary');f.disable('copy-summary');f.respond('copy-summary',f.french[keys.copy]);f.flush();assert.equal(f.calls.length,0);
 const g=runtime({lang:'fr'});g.click('copy-summary');g.disable('copy-summary');g.respond('copy-summary',g.french[keys.copy]);g.flush();assert.equal(g.calls.length,1);
});

for(const event of['pointerdown','wheel','touchmove','input','change'])test('user '+event+' cancels both example and pending copy presentation',()=>{
 const e=runtime();e.click('use-example');e.expense={changed:true};e.emit(event,{});e.flush();assert.equal(e.calls.length,0);
 const f=runtime();f.click('copy-summary');f.disable('copy-summary');f.emit(event,{});f.respond('copy-summary',arabic[keys.copy]);f.flush();assert.equal(f.calls.length,0);
});
for(const key of['Tab','Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' ','Spacebar'])test('navigation key '+JSON.stringify(key)+' cancels a pending response',()=>{
 const e=runtime();e.click('copy-summary');e.disable('copy-summary');e.emit('keydown',{key});e.respond('copy-summary',arabic[keys.copy]);e.flush();assert.equal(e.calls.length,0);
});

test('late permission response, stale feedback, disabled operation and delayed frame cannot move the viewport',()=>{
 const late=runtime();late.click('copy-summary');late.disable('copy-summary');late.clock=701;late.respond('copy-summary',arabic[keys.copy]);late.flush();assert.equal(late.calls.length,0);
 const frame=runtime();frame.click('copy-summary');frame.disable('copy-summary');frame.respond('copy-summary',arabic[keys.copy]);frame.clock=701;frame.flush();assert.equal(frame.calls.length,0);
 const stale=runtime();stale.feedback.textContent=arabic[keys.copy];stale.click('copy-summary');stale.disable('copy-summary');stale.respond('copy-summary',undefined,{fresh:false});stale.flush();assert.equal(stale.calls.length,0);
 const changed=runtime();changed.click('copy-summary');changed.disable('copy-summary');changed.respond('copy-summary',arabic[keys.copy]);changed.feedback.textContent=arabic[keys.deny];changed.flush();assert.equal(changed.calls.length,0);
});

test('CopyA pending, ShareB AbortError, then old CopyA success cannot reclaim presentation',()=>{
 const e=runtime();e.click('copy-summary');e.disable('copy-summary');e.click('share-summary');e.disable('share-summary');e.respond('share-summary',undefined,{fresh:false});e.respond('copy-summary',arabic[keys.copy]);e.flush();assert.equal(e.calls.length,0);
 const reverse=runtime();reverse.click('share-summary');reverse.disable('share-summary');reverse.click('copy-summary');reverse.disable('copy-summary');reverse.respond('share-summary',arabic[keys.shareDeny]);reverse.respond('copy-summary',arabic[keys.copy]);reverse.flush();assert.equal(reverse.calls.length,1);
});

test('intentional focus changes cancel while native readonly fallback retains manual selection',()=>{
 const moved=runtime();moved.click('copy-summary');moved.disable('copy-summary');moved.emit('focusin',{target:{matches:()=>false}});moved.respond('copy-summary',arabic[keys.copy]);moved.flush();assert.equal(moved.calls.length,0);
 const fallback=runtime();fallback.click('copy-summary');fallback.disable('copy-summary');fallback.emit('focusin',{target:{matches:s=>s==='textarea[readonly]'}});fallback.respond('copy-summary',arabic[keys.deny]);fallback.flush();assert.equal(fallback.calls.length,1);assert.equal(fallback.selection,'original selected \u2067النص\u2069');
});
