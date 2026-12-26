import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["ja/tools/split-expense-calculator/index.html"]);
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedSplitJaReaderSource,assertReviewedSplitJaReader,assertSplitJaActiveSemantics,splitJaReview,splitJaFragments} from '../tests/helpers/reviewed-split-ja-reader.mjs';
const read=f=>readHistorical(new URL('../'+f,import.meta.url),'utf8');
const bytes=f=>readHistorical(new URL('../'+f,import.meta.url));
const previous=f=>execFileSync('git',['show','9f9ffa29:'+f],{encoding:'utf8'});
const file=splitJaReview.file,active=read(file),original=previous(file);
const paths={ja:file};
const source=read('scripts/split-expense-calculator.js');
const dependencies=['split-expense-locale','tool-transfer'].map(name=>read('scripts/'+name+'.js'));
const plain=x=>JSON.parse(JSON.stringify(x));
const originalMessage="割り勘・精算の結果\n\n共有した費用の合計：18,000円\n\n支払った金額：\n悠太：9,000円を支払い\n美咲：6,000円を支払い\n葵：3,000円を支払い\n\nそれぞれの負担額：\n悠太：6,500円を負担\n美咲：5,000円を負担\n葵：6,500円を負担\n\n精算のための支払い：\n葵から悠太へ2,500円\n葵から美咲へ1,000円\n\n自分の金額で計算する：https://you-owe-me.com/ja/tools/split-expense-calculator/";
function runtime(lang='ja',options={}) {
  const raw=options.parent?previous(paths[lang]):readCurrentSource(paths[lang]);const doc=parseStaticPage(raw);doc.documentElement={lang};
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


test('106 exact final route/bytes restore only original9f; Buffer/idempotence/unique fragments remain strict',()=>{
 assert.equal(normalizeReviewedSplitJaReaderSource(active,file),original);
 assert.equal(normalizeReviewedSplitJaReaderSource(original,file),original);
 for(const path of ['ja/solutions/app-to-track-money-owed/index.html','/ja/tools/split-expense-calculator/','fr/outils/calculateur-partage-depenses/index.html'])assert.equal(normalizeReviewedSplitJaReaderSource(active,path),active);
 const result=normalizeReviewedSplitJaReaderSource(Buffer.from(active),file);assert(Buffer.isBuffer(result));assert.deepEqual(result,Buffer.from(original));assert.deepEqual(normalizeReviewedSplitJaReaderSource(result,file),result);
 for(const[now,was]of splitJaFragments){assert.equal(active.split(now).length,2);assert(was.length>0);const duplicate=active+now;assert.equal(normalizeReviewedSplitJaReaderSource(duplicate,file),duplicate)}
 for(const mutation of [active+' ',active.replace('charset="utf-8"','charset="UTF-8"')]){assert.notEqual(mutation,active);assert.equal(normalizeReviewedSplitJaReaderSource(mutation,file),mutation)}
});
test('106 independent current DOM preserves full source metadata/copy/control/hooks/table/QR/scripts and all original Japanese labels',()=>{
 const d=assertReviewedSplitJaReader(active,original,bytes);assert.equal(d.querySelectorAll('.faq-list details').length,13);
});
test('106 independent active checks reject real semantic mutations without relying on HTML checksum',()=>{
 const changes=[
 ['maxlength="6"','maxlength="5"'],['value="円"','value="USD"'],
 ['aria-label="通貨の記号または名前"','aria-label="Wrong currency"'],
 ['data-action="use-example"','data-action="wrong-example"'],
 ['data-reader-split-ja-money','data-wrong-split-ja-money'],
 ['data-iphone-handoff-replaces="split-result-primary-download"','data-iphone-handoff-replaces="wrong-download"'],
 ['src="/images/ja/iphone-handoff/app-store.png"','src="/images/fr/iphone-handoff/app-store.png"'],
 ['href="https://apps.apple.com/app/id1147058670?pt=117888502&amp;ct=website_cta&amp;mt=8"','href="https://apps.apple.com/app/id1147058670?pt=117888502&amp;ct=wrong_cta&amp;mt=8"'],
 ['headers="sj-col-1" data-label="費用"','headers="wrong-column" data-label="費用"'],
 ['id="results-title" tabindex="-1"','id="results-title" tabindex="0"'],
 ['data-copy-status','data-wrong-copy-status'],
 ['精算の計算ツール</em>','間違いの計算ツール</em>'],
 ['<b>2,500円</b>','<b>2,501円</b>'],
 ['datetime="2026-11-05"','datetime="2026-11-04"'],
 ['src="/scripts/split-expense-calculator.js?v=splitacq20261207-1"','src="/scripts/split-expense-calculator.js?v=wrong"'],
 ['async src="/scripts/reader-split-ja.js"','async src="/scripts/wrong-reader-split-ja.js"']
 ];
 for(const[from,to]of changes){assert(active.includes(from),from);const value=active.replace(from,to);assert.throws(()=>assertSplitJaActiveSemantics(value,original),undefined,from);assert.equal(normalizeReviewedSplitJaReaderSource(value,file),value)}
 assert.throws(()=>assertSplitJaActiveSemantics(active.replace('</article>','<span id="results-title"></span></article>'),original));
});
test('106 every loaded style, actual controller, formatter, official badge and QR refuses altered binary bytes',()=>{
 for(const f of [splitJaReview.cssFile,...Object.keys(splitJaReview.assets)])assert.throws(()=>assertReviewedSplitJaReader(active,original,p=>p===f?Buffer.concat([bytes(p),Buffer.from('mutation')]):bytes(p)),undefined,f);
});
test('106 actual current controller and original9f give the exact Japanese18000example,2-person taxi,copy and events',async()=>{
 const current=runtime(),prior=runtime('ja',{parent:true});for(const e of [current,prior]){
 assert.equal(e.api.calculate().total,18000);assert.deepEqual(plain(e.api.state.people.map(p=>p.name)),['悠太','美咲','葵']);assert.deepEqual(plain(e.api.calculate().transfers.map(t=>[t.from,t.to,t.amount])),[['葵','悠太',2500],['葵','美咲',1000]]);
 e.action('use-example');e.action('copy-summary');await tick();assert.equal(e.copied[0],originalMessage);assert.equal(e.events.filter(x=>x.detail.eventName==='split_summary_copied').length,1);assert.deepEqual(e.requests,[]);assert.deepEqual(e.writes,[]);
 }
 assert.deepEqual(plain(current.api.calculate()),plain(prior.api.calculate()));assert.deepEqual(plain(cleanState(current.api.state)),plain(cleanState(prior.api.state)));assert.equal(current.query('[data-settlement]').textContent,prior.query('[data-settlement]').textContent);
});
test('106 accepted/invalid values, yen/prefix/custom currencies, names, exclusion, add/remove and reset retain original calculations and text',()=>{
 for(const value of ['9000','1,234.50','1234.50','0','0.01','-1','abc','1000000'])for(const symbol of ['円','¥','$','USD','A+B','€€€€€€','WWWWWW']){
 const a=runtime(),b=runtime('ja',{parent:true});for(const e of [a,b]){e.action('clear-all');enter(e,value);e.edit('#currency-symbol',symbol);name(e,0,'悠太');name(e,1,'WWWWWW');e.action('add-expense');e.action('add-person')}
 assert.deepEqual(plain(a.api.calculate()),plain(b.api.calculate()),value+symbol);assert.deepEqual(plain(cleanState(a.api.state)),plain(cleanState(b.api.state)));for(const sel of ['[data-settlement]','[data-summary]','[data-paid]','[data-share]','[data-net]','#people-message'])assert.equal(a.query(sel).textContent,b.query(sel).textContent,sel);assert.deepEqual(a.requests,[]);
 }
});
test('106 copy refusal and native share outcomes keep exact original feedback and successful event counts',async()=>{
 for(const options of [{},{clipboard:()=>Promise.reject(Error('denied'))},{share:()=>Promise.reject(Error('unavailable'))}]){
 const a=runtime('ja',options),b=runtime('ja',{...options,parent:true});for(const e of [a,b]){e.action('use-example');e.action(options.share?'share-summary':'copy-summary');await tick()}
 assert.equal(a.query('[data-copy-status]').textContent,b.query('[data-copy-status]').textContent);assert.deepEqual(a.events,b.events);assert.deepEqual(a.copied,b.copied);assert.deepEqual(a.requests,[]);
 }
});
test('106 presentation formatter stays narrow, text-node-only and selection-safe without changing finance/copy/navigation',()=>{
 const s=read('scripts/reader-split-ja.js');for(const token of ["body.reader-split-expense-ja[data-reader-split-ja-money]",".result-item > strong, .settlement-item","Node.TEXT_NODE","intersectsNode(output)","observer.disconnect()","observer.observe(results, options)","group.className = 'sj-money-group'","code.className = 'sj-currency-code'","document.createElement('wbr')"])assert(s.includes(token),token);
 assert.doesNotMatch(s,/innerHTML|outerHTML|fetch\(|sendBeacon|clipboard|dispatchEvent|\.focus\(|scrollIntoView|sessionStorage|localStorage/);
});
