import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/outils/calculateur-partage-depenses/index.html", "de/tools/ausgaben-aufteilen/index.html", "ar/tools/split-expense-calculator/index.html", "it/strumenti/calcolatore-spese-condivise/index.html"]);
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/split-expense-calculator/index.html", "pt/ferramentas/calculadora-dividir-despesas/index.html", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {restoreReviewedTop10LocaleCache} from "../tests/helpers/reviewed-top10-locale-cache.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["content/site-locales.mjs","es/herramientas/calculadora-de-gastos-compartidos/index.html","ja/tools/split-expense-calculator/index.html"]);
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {restoreReviewedSplitTop10Source,splitTop10Review} from '../tests/helpers/reviewed-split-top10.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>projectSeoQueue(projectContinuation(readHistorical(new URL('../'+file,import.meta.url),'utf8'),file),file);
const priorCache=new Map();
function prior(file){if(!priorCache.has(file))priorCache.set(file,execFileSync('git',['show',splitTop10Review.base+':'+file],{cwd:root,encoding:'utf8'}));return priorCache.get(file);}
const paths={en:'tools/split-expense-calculator/index.html',es:'es/herramientas/calculadora-de-gastos-compartidos/index.html',de:'de/tools/ausgaben-aufteilen/index.html',ar:'ar/tools/split-expense-calculator/index.html',fr:'fr/outils/calculateur-partage-depenses/index.html',ja:'ja/tools/split-expense-calculator/index.html','pt-BR':'pt/ferramentas/calculadora-dividir-despesas/',it:'it/strumenti/calcolatore-spese-condivise/index.html',pl:'pl/narzedzia/kalkulator-podzialu-wydatkow/index.html'};
paths['pt-BR']+='index.html';
const dependencies=['arabic-number-input','french-number-input','portuguese-number-input','italian-number-input','polish-number-input','split-expense-locale','tool-transfer'].map(x=>'scripts/'+x+'.js');
const plain=x=>JSON.parse(JSON.stringify(x));
const tick=()=>new Promise(resolve=>setImmediate(resolve));

function runtime(lang='en',options={}){
  const load=options.parent?prior:read;
  let html=load(paths[lang]);if(!options.parent)html=readCurrentSource(paths[lang]);
  if(options.withoutOptIn)html=html.replace(' data-split-result-copy="top10-20261226"','');
  if(options.malformed)html=html.replace('data-split-settled-title="For your next split"','data-split-settled-title=""');
  const doc=parseStaticPage(html);doc.documentElement={lang};
  const decorate=node=>{node.focus=()=>{doc.activeElement=node;};Object.defineProperty(node,'dataset',{get:()=>Object.fromEntries([...node.attributes].filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v]))});};
  [doc,...doc.querySelectorAll('*')].forEach(decorate);const make=doc.createElement;doc.createElement=tag=>{const node=make(tag);decorate(node);return node;};doc.getElementById=id=>doc.querySelector('#'+id);
  const events=[],copied=[],shared=[],requests=[],navigations=[],writes=[],storage=new Map(options.storage||[]);
  const window={document:doc,matchMedia:()=>({matches:!!options.desktop,addEventListener(){}}),confirm:()=>true,setTimeout:()=>1,clearTimeout(){},dispatchEvent:e=>events.push(plain(e))};
  const navigator={userAgent:options.desktop?'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)':'iPhone',platform:options.desktop?'MacIntel':'iPhone',maxTouchPoints:options.desktop?0:1,clipboard:{writeText:options.copy||(async text=>copied.push(text))},share:options.share||(async data=>shared.push(data))};window.navigator=navigator;
  let random=0;const seededMath=Object.create(Math);seededMath.random=()=>++random/1000;
  class FixedDate extends Date{static now(){return 1700000000000;}}
  const ctx=vm.createContext({window,document:doc,navigator,Date:FixedDate,Math:seededMath,crypto:webcrypto,AbortController,sessionStorage:{getItem:key=>storage.get(key),removeItem:key=>storage.delete(key),setItem:(key,value)=>{writes.push([key,value]);storage.set(key,value);}},location:{assign:url=>navigations.push(url)},fetch:async(...args)=>{requests.push(args);return options.fetch?options.fetch(...args):{ok:true};},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout});
  dependencies.forEach(file=>vm.runInContext(load(file),ctx));
  vm.runInContext(load('scripts/split-expense-calculator.js').replace('  if (document.readyState === "loading")','  window.audit={state,calculate,render,preparedTransfer,buildSummaryText};\n  if (document.readyState === "loading")'),ctx);
  const query=selector=>{const node=doc.querySelector(selector);assert.ok(node,selector);return node;};
  const action=name=>query(`[data-action="${name}"]`).dispatchEvent({type:'click'});
  const edit=(selector,value,type='input')=>{const node=query(selector);node.value=value;node.dispatchEvent({type});};
  return {doc,window,api:window.audit,query,action,edit,events,copied,shared,requests,navigations,writes,storage};
}
function settle(e){const people=e.api.state.people;e.api.state.expenses=people.map((p,i)=>({id:'equal-'+i,description:'Equal',amount:'30',paidBy:p.id,includedPeople:people.map(p=>p.id)}));e.api.render();}
function snapshot(e){return plain({state:e.api.state,result:e.api.calculate(),draft:e.api.preparedTransfer(),resultText:['[data-summary]','[data-paid]','[data-share]','[data-net]','[data-settlement]','[data-result-app-title]','[data-result-app-message]','[data-copy-status]'].map(s=>[s,e.query(s).textContent]),visibility:['[data-result-actions]','.split-result-app-card','[data-tool-transfer]'].map(s=>[s,e.query(s).hidden]),events:e.events,copied:e.copied,shared:e.shared,writes:e.writes,requests:e.requests,storage:[...e.storage]});}

test('EN opts in using actual visible nodes, with distinct debt and settled copy and unchanged result math',async()=>{
  const e=runtime();assert.equal(e.api.calculate().validCount,0);assert.equal(e.query('[data-result-actions]').hidden,true);
  e.action('use-example');assert.deepEqual(plain(e.api.calculate().transfers),[{from:'Sam',to:'Alex',amount:25},{from:'Sam',to:'Mia',amount:10}]);
  assert.equal(e.query('[data-result-app-title]').textContent,'Track who’s paid');
  assert.equal(e.query('[data-result-app-message]').textContent,'Enter each balance in You Owe Me. Every payment you record updates what’s left. Only you need the app.');
  assert.equal(e.query('.split-result-app-card').hidden,false);assert.equal(e.doc.querySelectorAll('#results-title').length,1);assert.equal(e.query('#results-title').textContent,'Who owes whom');assert.equal(e.doc.querySelectorAll('.settlement-block h4').length,0);
  assert.equal(e.query('.split-result-app-card').getAttribute('aria-labelledby'),e.query('[data-result-app-title]').id);
  assert.equal(e.query('#split-result-primary-download').getAttribute('aria-label'),'Download You Owe Me on the App Store to track shared expenses');
  e.action('copy-summary');await tick();assert.match(e.copied[0],/Sam owes Alex \$25/);assert.match(e.copied[0],/Sam owes Mia \$10/);
  settle(e);assert.equal(e.api.calculate().transfers.length,0);assert.equal(e.query('[data-result-app-title]').textContent,'For your next split');
  assert.equal(e.query('[data-result-app-message]').textContent,'Add expenses to You Owe Me as you go. You can check everyone’s balance without starting a new calculation.');
  assert.equal(e.query('[data-settlement]').textContent,'No reimbursement is needed based on these expenses.');
  e.api.state.expenses[0].amount='';e.api.render();assert.equal(e.query('.split-result-app-card').hidden,true);
  assert.deepEqual(e.requests,[]);assert.deepEqual(e.writes,[]);assert.deepEqual(e.navigations,[]);
});

test('absent or incomplete EN opt-in retains original controller copy without changing dictionary or transfer shape',()=>{
  for(const options of [{withoutOptIn:true},{malformed:true}]){
    const e=runtime('en',options);e.action('use-example');assert.equal(e.query('[data-result-app-title]').textContent,'Getting paid back in parts?');
    assert.equal(e.query('[data-result-app-message]').textContent,'Enter what’s owed in You Owe Me. Record each payment to see what’s left. Only you need the app.');
    settle(e);assert.equal(e.query('[data-result-app-title]').textContent,'Keep future shared costs in one place');assert.equal(e.query('[data-result-app-message]').textContent,'Use You Owe Me for your next shared costs and repayments.');
    assert.equal(e.window.UomiSplitExpenseLocales.en,undefined);assert.deepEqual(e.requests,[]);
  }
});

for(const lang of Object.keys(paths).filter(x=>x!=='en'))test(lang+' has byte-identical HTML and identical real runtime, summaries, drafts, events and storage with the shared opt-in inactive',async()=>{
  assert.equal(read(paths[lang]),prior(paths[lang]));const now=runtime(lang),before=runtime(lang,{parent:true});
  assert.deepEqual(snapshot(now),snapshot(before),lang+' initial');
  now.action('use-example');before.action('use-example');assert.deepEqual(snapshot(now),snapshot(before),lang+' example');
  now.action('copy-summary');before.action('copy-summary');await tick();assert.deepEqual(snapshot(now),snapshot(before),lang+' copied');
  now.action('share-summary');before.action('share-summary');await tick();assert.deepEqual(snapshot(now),snapshot(before),lang+' shared');
  settle(now);settle(before);assert.deepEqual(snapshot(now),snapshot(before),lang+' settled');
  now.api.state.expenses[0].amount='';before.api.state.expenses[0].amount='';now.api.render();before.api.render();assert.deepEqual(snapshot(now),snapshot(before),lang+' incomplete');
  now.action('clear-all');before.action('clear-all');assert.deepEqual(snapshot(now),snapshot(before),lang+' clear');
});

test('reviewed source adapters admit only the exact unique approved diff and reject wrong paths, mutations and duplicates',()=>{
  for(const [file,review]of Object.entries(splitTop10Review.files)){
    const current=restoreReviewedTop10LocaleCache(read(file),file),old=prior(file);assert.equal(restoreReviewedSplitTop10Source(current,file),old);
    assert.equal(restoreReviewedSplitTop10Source(old,file),old);assert.equal(restoreReviewedSplitTop10Source(Buffer.from(current),file).toString(),old);
    assert.equal(restoreReviewedSplitTop10Source(current,'wrong/'+file),current);
    for(const [fragment]of review.fragments){
      assert.equal(current.split(fragment).length,2);
      for(const position of [0,Math.floor(fragment.length/2),fragment.length]){
        const changed=current.replace(fragment,()=>fragment.slice(0,position)+'UNREVIEWED'+fragment.slice(position));
        assert.equal(restoreReviewedSplitTop10Source(changed,file),changed);assert.notEqual(restoreReviewedSplitTop10Source(changed,file),old);
      }
      assert.equal(restoreReviewedSplitTop10Source(current+fragment,file),current+fragment);
    }
  }
});

test('protected metadata, financial dependencies and App Store attribution remain unchanged; extension is route-owned',()=>{
  const current=parseStaticPage(read(paths.en)),before=parseStaticPage(prior(paths.en));const attrs=n=>Object.fromEntries([...n.attributes]);
  for(const selector of ['head meta','link[rel="canonical"]','link[rel="alternate"]','time','script[type="application/ld+json"]'])assert.deepEqual(current.querySelectorAll(selector).map(n=>[attrs(n),n.textContent]),before.querySelectorAll(selector).map(n=>[attrs(n),n.textContent]),selector);
  for(const file of dependencies.concat(['private-continuation/split/index.html','private-continuation/split/locale.js','styles/reader-split-calculator.css','scripts/iphone-handoff.mjs','scripts/analytics.js']))assert.equal(read(file),prior(file),file);
  const store=d=>d.querySelectorAll('a[href]').map(n=>n.getAttribute('href')).filter(x=>x.includes('apps.apple.com'));
  assert.deepEqual(store(current),store(before));assert.equal(current.querySelectorAll('[data-result-app-title]').length,1);assert.equal(current.querySelectorAll('[data-result-app-message]').length,1);
  const css=read('styles/reader-split-top10.css');assert.doesNotMatch(css,/@import|https?:|content\s*:/);assert.match(css,/\.settlement-list\{min-height:0\}/);assert.match(css,/width:136px!important/);
  assert.equal(current.querySelectorAll('link').filter(n=>n.getAttribute('href')==='/styles/reader-split-top10.css?v=20261226-1').length,1);
});
