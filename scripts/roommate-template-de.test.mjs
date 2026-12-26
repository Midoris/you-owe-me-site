import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["de/tools/ausgaben-aufteilen/index.html"]);
import {normalizeReviewedRoommateEsReaderSource} from '../tests/helpers/reviewed-roommate-es-reader.mjs';
import {normalizeReviewedSplitDeReaderSource} from '../tests/helpers/reviewed-split-de-reader.mjs';
import {normalizeReviewedOwedRecordDeReaderSource,assertOwedRecordDeReaderCurrent,owedRecordDeReview,owedRecordDeFragments} from '../tests/helpers/reviewed-owed-record-de-reader.mjs';
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import {normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/herramientas/plantilla-gastos-piso-compartido/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedGermanRoommateCopy } from '../tests/helpers/reviewed-language-copy.mjs';
import { localizedSourceRoute, sharedAssetVersions } from '../content/site-locales.mjs';
import { renderLocaleHtml } from './sync-site-locales.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/de/tools/wg-kasse-vorlage/';
const read=path=>normalizeReviewedRoommateTemplateReaderSource(projectContinuation(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/roommate-expense-tracker-template-de.js');
const expected=JSON.parse(read('tests/fixtures/german-roommate-template-copy.json'));
function runtime(options={}){
 const env=pageRuntime(page,options);
 const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(decorate);
 const create=env.document.createElement;
 env.document.createElement=tag=>decorate(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(controller);return env;
}

test('German roommate page retains exact summary payload,9matching FAQ and completed counterpart',()=>{
 const env=runtime();
 assert.equal(env.query('#roommate-summary-message').textContent,expected.message);
 assert.equal(env.query('[data-copy-target]').hidden,false);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].inLanguage,'de');
 assert.deepEqual(graph.find(node=>node['@type']==='FAQPage').mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 assert.deepEqual(env.document.querySelectorAll('.roommate-template-faq-list details').map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),'/tools/roommate-expense-tracker-template/');
 assert.equal(renderLocaleHtml(page,'/tools/roommate-expense-tracker-template/','de'),page);
 assert.ok(!page.includes('DRAFT-NOT-FOR-RELEASE'));
 const googleLinks=env.document.querySelectorAll('a').filter(node=>node.getAttribute('href')?.includes('docs.google.com/spreadsheets/'));
 assert.equal(googleLinks.length,3);
 assert.ok(googleLinks.every(node=>node.getAttribute('href')==='https://docs.google.com/spreadsheets/d/1c_QrkV15vF5yLdkbDmNZydmWYlAJQC82Ij92ydCjZMA/copy'));
 assert.ok(!page.includes('money-story'));
 assert.match(page,/width="1536" height="1024"/);
 assert.equal(env.query('.roommate-template-file-meta').textContent,`Excel-Datei · ${Math.round(fs.statSync(new URL('../downloads/de/wg-kasse-vorlage.xlsx',import.meta.url)).size/1024)} KB`);
});

test('German related cards preserve the original analytics metadata shape and stable source key',()=>{
 const env=runtime(),original=pageRuntime(read('tools/roommate-expense-tracker-template/index.html'));
 const cards=env.document.querySelectorAll('.best-next-step__card'),old=original.document.querySelectorAll('.best-next-step__card');
 assert.equal(cards.length,4);
 for(let i=0;i<4;i++){
  const attrs=Object.fromEntries([...cards[i].attributes].filter(([key])=>key.startsWith('data-')));
  const expectedAttrs=Object.fromEntries([...old[i].attributes].filter(([key])=>key.startsWith('data-')));
  expectedAttrs['data-track-location']='de_'+expectedAttrs['data-track-location'];
  expectedAttrs['data-step-destination']=cards[i].getAttribute('href');
  assert.deepEqual(attrs,expectedAttrs);
  assert.equal(attrs['data-source-page'],'tools_roommate_expense_tracker_template');
 }
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`German summary copy preserves exact payload and private data boundary through ${scenario}`,async()=>{
 const env=runtime({clipboardFails:!['api','pending'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)});
 if(scenario==='terminal')env.document.createRange=()=>{throw Error('No selection');};
 const button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status');
 button.focus();let release;
 if(scenario==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{env.copied.push(text);resolve();};});
 await env.click('[data-copy-target]');
 if(scenario==='pending'){
  assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,expected.ui.busy);
  await env.click('[data-copy-target]');assert.equal(env.copied.length,0);
  release();for(let i=0;i<10;i++)await Promise.resolve();
 }
 assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);
 if(['api','fallback','pending'].includes(scenario)){
  assert.deepEqual(env.copied,[expected.message]);assert.equal(button.textContent,expected.ui.success);assert.equal(status.textContent,expected.ui.successStatus);
 }else{
  assert.equal(env.copied.length,0);assert.equal(status.textContent,expected.ui[scenario==='manual'?'manual':'failure']);
  if(scenario==='manual')assert.equal(env.window.getSelection().toString(),expected.message);
 }
 assert.equal(env.events.length,0);assert.equal(env.document.querySelectorAll('textarea').length,0);
 env.timers.at(-1)();assert.equal(button.textContent,expected.ui.initial);
});

test('German template handoff forwards only the existing allowlisted location',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(name,callback)=>listeners.set(name,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'de_roommate_template_iphone_handoff',household:'never forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'de_roommate_template_iphone_handoff'}}]);
});

test('English workbook,CSV,hero,builder,story and German Store assets remain byte-identical to approved production',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','downloads/roommate-expense-tracker-template.csv','images/tools/roommate-expense-tracker-template/roommate-expense-tracker-spreadsheet-hero.webp','scripts/build-roommate-expense-tracker-workbook.mjs','scripts/generate-roommate-expense-tracker-assets.py','assets/js/money-story.mjs','styles/money-story.css','images/es/app-store/download-on-the-app-store-black.svg','images/es/iphone-handoff/app-store.png','downloads/es/plantilla-gastos-piso-compartido.xlsx','downloads/es/plantilla-gastos-piso-compartido.csv','images/es/tools/plantilla-gastos-piso-compartido/plantilla-gastos-piso-compartido-hero.webp','images/de/app-store/download-on-the-app-store-black.svg','images/de/iphone-handoff/app-store.png']){
  const hash=value=>createHash('sha256').update(value).digest('hex');
  assert.equal(normalizeReviewedAssetHash(file,hash(projectContinuation(readStoreAgeParent(new URL('../'+file,import.meta.url)),file))),hash(execFileSync('git',['show','1c7462e:'+file])),file);
 }
 const normalize=html=>normalizeReviewedGermanRoommateCopy(html)
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)=")([^"?]+)(?:\?[^" ]*)?(")/g,(original,start,reference,end)=>{
   const path=new URL(reference,'https://you-owe-me.com/tools/roommate-expense-tracker-template/').pathname;
   return sharedAssetVersions[path]?start+reference+'?v=approved-cache'+end:original;
  });
 for(const file of ['tools/roommate-expense-tracker-template/index.html','es/herramientas/plantilla-gastos-piso-compartido/index.html','de/tools/ausgaben-aufteilen/index.html','de/blog/wer-schuldet-mir-geld/index.html'])assert.equal(normalize(normalizeReviewedRoommateEsReaderSource(normalizeReviewedSplitDeReaderSource(normalizeReviewedOwedRecordDeReaderSource(read(file),file),file),file)),normalize(execFileSync('git',['show','1c7462e:'+file],{encoding:'utf8'})),file);
});

const recordDeBytes=f=>projectContinuation(readHistorical(new URL('../'+f,import.meta.url)),f);
const recordDeRaw=f=>recordDeBytes(f).toString('utf8');
test('083 exact route/HTML/CSS/assets, immutable1c/9f parents, buffers and literal unique inverse fragments',()=>{
 const review=owedRecordDeReview,source=recordDeRaw(review.file),old=execFileSync('git',['show','9f9ffa29:'+review.file],{encoding:'utf8'}),hash=v=>createHash('sha256').update(v).digest('hex');
 assert.equal(hash(source),review.after);assert.equal(hash(old),review.before);assertOwedRecordDeReaderCurrent(source,old,recordDeBytes);assert.equal(normalizeReviewedOwedRecordDeReaderSource(source,review.file),old);assert.equal(normalizeReviewedOwedRecordDeReaderSource(Buffer.from(source),review.file).toString(),old);assert.equal(normalizeReviewedOwedRecordDeReaderSource(old,review.file),old);assert.equal(normalizeReviewedOwedRecordDeReaderSource(normalizeReviewedOwedRecordDeReaderSource(source,review.file),review.file),old);for(const wrong of['unknown/'+review.file,'de/tools/ausgaben-aufteilen/index.html'])assert.equal(normalizeReviewedOwedRecordDeReaderSource(source,wrong),source);
 for(const[now,was]of owedRecordDeFragments){assert(now&&was);assert.notEqual(now,source);assert.equal(source.split(now).length,2);for(const i of[0,Math.floor(now.length/2),now.length]){const mutated=source.replace(now,()=>now.slice(0,i)+'UNREVIEWED'+now.slice(i));assert.equal(normalizeReviewedOwedRecordDeReaderSource(mutated,review.file),mutated);assert.throws(()=>assertOwedRecordDeReaderCurrent(mutated,old,recordDeBytes))}assert.equal(normalizeReviewedOwedRecordDeReaderSource(source+now,review.file),source+now)}
 const prior=execFileSync('git',['show','1c7462e:'+review.file],{encoding:'utf8'});assert.equal(normalizeReviewedOwedRecordDeReaderSource(prior,review.file),prior);
});
test('083 active source refuses changed metadata,9-line record,3 hooks/parameters, dates, tables and real linkedCSS/dependencies',()=>{
 const r=owedRecordDeReview,s=recordDeRaw(r.file),old=execFileSync('git',['show','9f9ffa29:'+r.file],{encoding:'utf8'}),css=recordDeRaw(r.cssFile);
 for(const[from,to]of [['lang="de"','lang="en"'],['<title>','<title>Wrong'],['id="simple-record"','id="wrong-record"'],['data-copy-page="money_owed_record"','data-copy-page="wrong"'],['data-template-id="money-owed-blank-record"','data-template-id="wrong"'],['data-copy-template="record-confirmation-short"','data-copy-template="wrong"'],['80 USD','81 USD'],['headers="or-de-1-c2 or-de-1-r1"','headers="wrong"'],['class="rb-tableWrap or-table"','class="rb-tableWrap"'],['Kopiert: Diese Vorlage','Kopiert: Wrong'],['ct=website_cta','ct=wrong'],['datetime="2026-10-20"','datetime="2026-10-21"'],['reader-locale-status.js','wrong-status.js'],['data-reader-status-slot','data-wrong-status-slot']]){assert(s.includes(from),from);assert.throws(()=>assertOwedRecordDeReaderCurrent(s.replace(from,to),old,recordDeBytes),undefined,from)}
 for(const needle of['grid-area:2/1','content:attr(data-label) / ""','overflow-wrap:anywhere;word-break:normal','@media(scripting:none)']){assert(css.includes(needle));assert.throws(()=>assertOwedRecordDeReaderCurrent(s,old,f=>f===r.cssFile?css.replace(needle,'WRONG'):recordDeBytes(f)),undefined,needle)}
 const file='scripts/recordkeeping-guide-es.js';assert.throws(()=>assertOwedRecordDeReaderCurrent(s,old,f=>f===file?recordDeRaw(f)+'//unreviewed handler':recordDeBytes(f)));
});
test('083 raw active3payloads copy exact newlines with original German status and tracking through native/fallback/refusal',async()=>{
 const source=recordDeRaw(owedRecordDeReview.file),controller=recordDeRaw('scripts/recordkeeping-guide-es.js');
 for(const options of[{},{clipboardFails:true},{clipboardFails:true,fallbackFails:true}]){const e=pageRuntime(source,options);e.document.documentElement={lang:'de'};e.document.body=e.query('body');const create=e.document.createElement;e.document.createElement=t=>{const n=create(t);n.select=()=>{};return n};e.run(controller);
 for(const id of['money-owed-blank-record','record-confirmation-full','record-confirmation-short']){const card=e.query('[data-template-id="'+id+'"]'),b=card.querySelector('button'),label=b.textContent,payload=card.querySelector('[data-template]').getAttribute('data-template'),before=e.events.length;await e.click('[data-copy-template="'+id+'"]');for(let i=0;i<20;i++)await Promise.resolve();assert.equal(e.document.querySelectorAll('textarea').length,0);if(options.fallbackFails){assert.equal(e.events.length,before);assert.equal(e.query('[data-copy-status]').textContent,'Kopieren nicht möglich. Markiere den Text und kopiere ihn manuell.')}else{assert.equal(e.copied.at(-1),payload);assert.equal(b.textContent,'Kopiert');assert.equal(e.query('[data-copy-status]').textContent,'Kopiert: '+card.querySelector('h3').textContent+'.');assert.deepEqual(e.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'money_owed_record',template_id:id,tone:'clear',category:card.getAttribute('data-category')}})}for(const timer of e.timers.splice(0))timer();assert.equal(b.textContent,label)} }
});
