import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/blog/comment-reclamer-son-argent-poliment/index.html", "de/blog/geld-freundlich-zurueckfordern/index.html"]);
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
import {normalizeReviewedRepaymentFrReaderSource,repaymentFrReview} from '../tests/helpers/reviewed-repayment-fr-reader.mjs';
import {normalizeReviewedRepaymentDeReaderSource,assertRepaymentDeReaderPins,assertRepaymentDeReaderSemantics,repaymentDeReview,repaymentDeFragments} from '../tests/helpers/reviewed-repayment-de-reader.mjs';
import {normalizeReviewedPoliteTextsReaderSource} from '../tests/helpers/reviewed-polite-texts-reader.mjs';
import {normalizeReviewedRepaymentEsReaderSource,assertRepaymentEsReaderPins,assertRepaymentEsReaderSemantics,assertRepaymentEsHiddenRules,repaymentEsReaderReview,repaymentEsReaderFragments} from '../tests/helpers/reviewed-repayment-es-reader.mjs';
import { normalizeReviewedFrenchRoommateCopy } from "../tests/helpers/reviewed-language-copy.mjs";
import { normalizeReviewedGermanRoommateCopy, normalizeReviewedSpanishRoommateCopy, normalizeReviewedGermanBorrowCopy, normalizeReviewedArabicBorrowCopy, normalizeReviewedFrenchBorrowCopy } from "../tests/helpers/reviewed-language-copy.mjs";
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createHistoricalReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["es/blog/como-pedir-que-te-devuelvan-dinero/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { siteLocales, localizedSourceRoute } from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import { contentRegistry } from '../content/content-registry.mjs';
import { renderLocaleHtml, renderLocaleDiscovery } from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/ar/blog/how-to-remind-someone-they-owe-you-money-politely/';
const sourceRoute='/blog/how-to-remind-someone-they-owe-you-money-politely/';
const read=path=>projectSeoQueue(projectContinuation(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/repayment-ar.js');
const expected=JSON.parse(read('tests/fixtures/arabic-repayment-copy.json'));
const records=[...expected.messages,{template:'ar_repayment_record',tone:'neutral',payload:expected.record}];
function runtime(options={}) {
 const env=pageRuntime(page,options);
 const remove=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(remove);
 const create=env.document.createElement;
 env.document.createElement=tag=>remove(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(controller);
 return env;
}
const buttonSelector=record=>`[data-copy-template="${record.template}"]`;

test('Arabic repayment guide retains reviewed payloads, matching FAQ, official badge and admitted routing',()=>{
 assert.match(read('images/ar/app-store/download-on-the-app-store-black.svg'),/Badge_AR_RGB_blk/);
 const env=runtime();
 assert.equal(env.document.querySelectorAll('.template-card').length,10);
 assert.equal(env.document.querySelectorAll('[data-copy-template]').length,11);
 for(const record of records){
  const button=env.query(buttonSelector(record));
  assert.equal(button.closest('.repayment-ar-card').querySelector('.template-card__message').textContent.trim(),record.payload);
  assert.equal(button.dataset.tone,record.tone);
  assert.equal(button.dataset.category,'repayment');
  assert.equal(button.hidden,false);
 }
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 const faq=graph.find(node=>node['@type']==='FAQPage');
 assert.equal(faq.inLanguage,'ar');
 assert.deepEqual(faq.mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 const visible=env.document.querySelectorAll('.repayment-ar-faq details');
 assert.deepEqual(visible.map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),sourceRoute);
 assert.equal(contentRegistry.length,153);
 const registry=contentRegistry.find(entry=>entry.url===route);
 assert.equal(registry.appStoreCpp,'general');assert.equal(registry.locale,'ar');
 assert.equal(siteLocales.find(locale=>locale.code==='ar').pages.length,8);
 assert.equal(renderLocaleHtml(page,sourceRoute,'ar'),page);
 assert.equal(renderLocaleDiscovery(read('llms.txt')),read('llms.txt'));
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../images/ar/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'1824fcf05bd3d5a01d0992f6eae6f6d5b26e4a2db07a144d56fa0e12216c238d');
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../images/ar/iphone-handoff/app-store.png',import.meta.url))).digest('hex'),createHash('sha256').update(execFileSync('git',['show','b8f7ed5:images/ar/iphone-handoff/app-store.png'])).digest('hex'));
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`all eleven Arabic controls preserve payload, status and event boundaries through ${scenario}`,async()=>{
 const env=runtime({clipboardFails:scenario!=='api'&&scenario!=='pending',fallbackFails:scenario==='manual'||scenario==='terminal'});
 if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection unavailable');};
 for(const record of records){
  const button=env.query(buttonSelector(record)),status=button.closest('.repayment-ar-card').querySelector('[data-copy-status]');
  button.focus();
  const before=env.events.length,copiesBefore=env.copied.length;
  let release;
  if(scenario==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{env.copied.push(text);resolve();};});
  await env.click(buttonSelector(record));
  if(scenario==='pending'){
   assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,expected.ui['Busy label']);
   await env.click(buttonSelector(record));assert.equal(env.events.length,before);assert.equal(env.copied.length,copiesBefore);
   release();for(let i=0;i<10;i++)await Promise.resolve();
  }
  assert.equal(button.hasAttribute('aria-busy'),false);
  assert.equal(env.document.activeElement,button);
  if(['api','fallback','pending'].includes(scenario)){
   assert.equal(env.copied.at(-1),record.payload);assert.equal(env.copied.length,copiesBefore+1);
   assert.equal(button.textContent,expected.ui['Successful button label']);assert.equal(status.textContent,expected.ui['Successful live status']);
   assert.equal(env.events.length,before+1);
   assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ar_repayment_messages',template_id:record.template,tone:record.tone,category:'repayment'}});
  }else{
   assert.equal(env.events.length,before);assert.equal(env.copied.length,copiesBefore);
   assert.equal(status.textContent,expected.ui[scenario==='manual'?'Manual selection status':'Terminal failure status']);
   if(scenario==='manual')assert.equal(env.window.getSelection().toString(),record.payload);
  }
  env.timers.at(-1)();
  assert.equal(button.textContent,expected.ui[record.template==='ar_repayment_record'?'Initial record label':'Initial message label']);
 }
 assert.equal(env.document.querySelectorAll('textarea').length,0);
});

test('Arabic handoff allowlist forwards only existing metadata keys',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(type,callback)=>listeners.set(type,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'ar_repayment_iphone_handoff',message:'must never be forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'ar_repayment_iphone_handoff'}}]);
});


test('prior repayment guides retain all authored bytes outside generated counterparts and shared cache',()=>{
 const normalize=html=>normalizeReviewedFrenchRoommateCopy(normalizeReviewedSpanishRoommateCopy(normalizeReviewedFrenchBorrowCopy(normalizeReviewedArabicBorrowCopy(normalizeReviewedGermanBorrowCopy(normalizeReviewedGermanRoommateCopy(html)))))).replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)(?:\?[^" ]*)?/g,'$1?v=approved-cache');
 for(const file of ['de/blog/geld-freundlich-zurueckfordern/index.html','fr/blog/comment-reclamer-son-argent-poliment/index.html','es/blog/como-pedir-que-te-devuelvan-dinero/index.html','blog/how-to-remind-someone-they-owe-you-money-politely/index.html']){
  const source=read(file);
  const original=file===repaymentFrReview.file?normalizeReviewedRepaymentFrReaderSource(source,file)
   :file==='es/blog/como-pedir-que-te-devuelvan-dinero/index.html'?normalizeReviewedRepaymentEsReaderSource(source,file):normalizeReviewedRepaymentDeReaderSource(source,file);
  assert.equal(normalize(normalizeReviewedPoliteTextsReaderSource(original,file)),normalize(execFileSync('git',['show',`b8f7ed5:${file}`],{encoding:'utf8'})),file);
 }
});

//078 historical inversion is restricted to its one entry above; these tests use actual raw.
const esReaderFile=repaymentEsReaderReview.file,esReaderRaw=read(esReaderFile),esReaderOriginal=execFileSync('git',['show','9f9ffa29:'+esReaderFile],{encoding:'utf8',maxBuffer:10*1024*1024}),esReaderCss=read(repaymentEsReaderReview.cssFile),esReaderControllers=Object.fromEntries(Object.keys(repaymentEsReaderReview.controllers).map(f=>[f,read(f)])),esReaderShared=Object.fromEntries(Object.keys(repaymentEsReaderReview.sharedStyles).map(f=>[f,read(f)]));
const esOriginalDom=pageRuntime(esReaderOriginal).document,esCopyRecords=esOriginalDom.querySelectorAll('[data-template-id]').map(n=>({id:n.getAttribute('data-template-id'),payload:n.querySelector('.template-card__message').textContent.trim(),tone:n.querySelector('[data-copy-template]').getAttribute('data-tone'),record:n.querySelector('[data-copy-template]').hasAttribute('data-copy-record')}));
function esReaderRuntime(options={}){const env=pageRuntime(readCurrentSource("es/blog/como-pedir-que-te-devuelvan-dinero/index.html"),options),remove=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n};env.document.querySelectorAll('*').forEach(remove);const create=env.document.createElement;env.document.createElement=t=>remove(create(t));env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(esReaderControllers['scripts/repayment-es.js']);return env}
test('078 reader exact pins cover9f, currentHTML, ownCSS, frozen presentation and unchanged controllers',()=>{assertRepaymentEsReaderPins(esReaderRaw,esReaderOriginal,esReaderCss,esReaderControllers,esReaderShared);assert.equal(normalizeReviewedRepaymentEsReaderSource(esReaderOriginal,esReaderFile),esReaderOriginal);assert.equal(normalizeReviewedRepaymentEsReaderSource(normalizeReviewedRepaymentEsReaderSource(esReaderRaw,esReaderFile),esReaderFile),esReaderOriginal);assert.equal(normalizeReviewedRepaymentEsReaderSource(Buffer.from(esReaderRaw),esReaderFile).toString(),esReaderOriginal);assert.equal(normalizeReviewedRepaymentEsReaderSource(esReaderRaw,'other/'+esReaderFile),esReaderRaw)});
test('078 active DOM independently preserves all authored content,11payloads,9disclosures, SEO, metadata, source links and table associations',()=>{assertRepaymentEsReaderSemantics(esReaderRaw,esReaderOriginal,esReaderCss);assert.equal(renderLocaleHtml(esReaderRaw,sourceRoute,'es'),esReaderRaw)});
test('078 reviewed inverse rejects mutations and duplicates while real current semantics reject changed source actions and data',()=>{assert.doesNotThrow(()=>assertRepaymentEsReaderSemantics(esReaderRaw,esReaderOriginal,esReaderCss));for(const[now]of repaymentEsReaderFragments){for(const i of[0,Math.floor(now.length/2),now.length]){const changed=esReaderRaw.replace(now,()=>now.slice(0,i)+'UNREVIEWED'+now.slice(i));assert.equal(normalizeReviewedRepaymentEsReaderSource(changed,esReaderFile),changed);assert.throws(()=>assertRepaymentEsReaderPins(changed,esReaderOriginal,esReaderCss,esReaderControllers,esReaderShared))}assert.equal(normalizeReviewedRepaymentEsReaderSource(esReaderRaw+now,esReaderFile),esReaderRaw+now)}
for(const[was,now]of[['Cómo pedir que','Cómo reclamar que'],['cuándo puedes devolvérmelos','ahora devuélvemelos'],['90 EUR','91 EUR'],['2026-10-27','2026-10-26'],['<wbr>',''],['headers="reminder-es-col-situation"','headers="other"'],['data-tone="friendly"','data-tone="angry"'],['data-copy-template="es_repayment_first"','data-copy-template="changed"'],['data-track-location="es_repayment_reminder_app_store"','data-track-location="other"'],['>Cerrar<','>Close<'],['<span hidden></span>',''],['/scripts/repayment-es.js?v=20261027-1','/scripts/repayment-es.js?v=changed'],['/styles/reader-locale-start.css','/styles/changed.css']]){assert.ok(esReaderRaw.includes(was),was);assert.throws(()=>assertRepaymentEsReaderSemantics(esReaderRaw.replace(was,now),esReaderOriginal,esReaderCss),was)}
for(const m of esReaderRaw.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)){const i=m.index+m[0].indexOf('href="')+6,changed=esReaderRaw.slice(0,i)+m[1]+'-UNREVIEWED'+esReaderRaw.slice(i+m[1].length);assert.throws(()=>assertRepaymentEsReaderSemantics(changed,esReaderOriginal,esReaderCss),'each original URL including both Store links '+m[1])}
assert.throws(()=>assertRepaymentEsReaderPins(esReaderRaw,esReaderOriginal,esReaderCss+'/*mutation*/',esReaderControllers,esReaderShared));for(const f of Object.keys(esReaderControllers))assert.throws(()=>assertRepaymentEsReaderPins(esReaderRaw,esReaderOriginal,esReaderCss,{...esReaderControllers,[f]:esReaderControllers[f]+'/*mutation*/'},esReaderShared),f);for(const f of Object.keys(esReaderShared))assert.throws(()=>assertRepaymentEsReaderPins(esReaderRaw,esReaderOriginal,esReaderCss,esReaderControllers,{...esReaderShared,[f]:esReaderShared[f]+'/*mutation*/'}),f);});
for(const scenario of['api','fallback','manual','terminal','pending','clipboardGetter','writeGetter','repeat'])test('078 real unchanged controller:11payloads, original statuses/events and2200mslabels through '+scenario,async()=>{const env=esReaderRuntime({clipboardFails:['fallback','manual','terminal'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)});if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection denied')};if(scenario==='clipboardGetter')Object.defineProperty(env.context.navigator,'clipboard',{get(){throw Error('Clipboard getter denied')}});if(scenario==='writeGetter')Object.defineProperty(env.context.navigator.clipboard,'writeText',{get(){throw Error('writeText getter denied')}});assert.equal(esCopyRecords.length,11);
for(const record of esCopyRecords){const selector='[data-copy-template="'+record.id+'"]',button=env.query(selector),status=button.closest('.repayment-es-card').querySelector('[data-copy-status]');assert.equal(button.hidden,false);button.focus();const count=env.events.length,copies=env.copied.length;let release;if(scenario==='pending')env.context.navigator.clipboard.writeText=t=>new Promise(resolve=>{release=()=>{env.copied.push(t);resolve()}});await env.click(selector);if(scenario==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,record.record?'Copiar registro':'Copiar mensaje');await env.click(selector);assert.equal(env.events.length,count);assert.equal(env.copied.length,copies);release();for(let n=0;n<12;n++)await Promise.resolve()}if(scenario==='repeat')await env.click(selector);assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);const success=!['manual','terminal'].includes(scenario),times=scenario==='repeat'?2:1;if(success){assert.equal(env.copied.at(-1),record.payload);assert.equal(env.copied.length,copies+times);assert.equal(status.textContent,record.record?'Registro copiado.':'Mensaje copiado. Revisa los datos antes de enviarlo.');assert.equal(button.textContent,'Copiado');assert.equal(env.events.length,count+times);assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'es_blog_como_pedir_que_te_devuelvan_dinero',template_id:record.id,tone:record.tone,category:'repayment'}})}else{assert.equal(env.events.length,count);assert.equal(env.copied.length,copies);assert.equal(status.textContent,scenario==='manual'?'Texto seleccionado. Usa la opción de copiar de tu dispositivo.':'No se pudo copiar. Selecciona el texto y cópialo manualmente.');if(scenario==='manual')assert.equal(env.window.getSelection().toString(),record.payload)}env.timers.at(-1)();assert.equal(button.textContent,record.record?'Copiar registro':'Copiar mensaje')}assert.equal(env.document.querySelectorAll('textarea').length,0);assert.match(esReaderControllers['scripts/repayment-es.js'],/2200/)});

test('078 QR preserves the exact replaced badge space only in the eligible visible panel and retains original image/controller behavior',()=>{
 assert.match(read('images/es/app-store/download-on-the-app-store-black.svg'),/width="119\.66407" height="40"/);
 assert.match(esReaderCss,/--reminder-es-badge-space:calc\(154px \* 40 \/ 119\.66407 \+ 16px\)/);
 assert.match(esReaderCss,/\.repayment-es-handoff:has\(>\.iphone-handoff:not\(\[hidden\]\)\)\{[^}]*display:flex;flex-direction:column/);
 assert.match(esReaderCss,/\.repayment-es-store:not\(\[hidden\]\)\{display:block;inline-size:154px;max-inline-size:100%;margin-block:16px 0;flex:none\}/);
 assert.match(esReaderCss,/\.iphone-handoff__visible-layout\{min-block-size:200px\}/);
 assert.match(esReaderCss,/\.repayment-es-handoff:has\(>\.repayment-es-store\[hidden\]\)>\.iphone-handoff:not\(\[hidden\]\)\{padding-block:calc\(16px \+ var\(--reminder-es-badge-space\) \/ 2\)\}/);
 assert.match(esReaderCss,/\.iphone-handoff__qr\{width:200px;height:200px;flex:none\}/);
 assert.match(esReaderRaw,/data-iphone-handoff-qr[^>]+loading="lazy"/);
 assert.doesNotThrow(()=>assertRepaymentEsHiddenRules(esReaderCss));
 for(const css of['a[hidden]{display:block}','div:has(> [hidden]) > a[hidden]{display:flex}','[hidden]:is(a){display:grid}'])assert.throws(()=>assertRepaymentEsHiddenRules(esReaderCss+css));
 for(const css of['a:not([hidden]){display:block}','div:has(> a[hidden]){display:flex}','a[hidden]{display:none}'])assert.doesNotThrow(()=>assertRepaymentEsHiddenRules(esReaderCss+css));
});

//086: the inverse above is historical only. These checks always use the actual
//current German document and its original controller, never normalized HTML.
const deReaderFile=repaymentDeReview.file;
const deReaderRaw=read(deReaderFile);
const deReaderOriginal=execFileSync('git',['show','9f9ffa29:'+deReaderFile],{encoding:'utf8',maxBuffer:10*1024*1024});
const deReaderRead=file=>projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file);
const deReaderAssert=raw=>assertRepaymentDeReaderSemantics(raw,deReaderOriginal,deReaderRead);

test('086 exact reviewed inverse is route-bound, byte-bound, idempotent and rejects every changed fragment',()=>{
 assertRepaymentDeReaderPins(deReaderRaw,deReaderOriginal,deReaderRead);
 assert.equal(normalizeReviewedRepaymentDeReaderSource(deReaderRaw,deReaderFile),deReaderOriginal);
 assert.equal(normalizeReviewedRepaymentDeReaderSource(deReaderOriginal,deReaderFile),deReaderOriginal);
 assert.equal(normalizeReviewedRepaymentDeReaderSource(normalizeReviewedRepaymentDeReaderSource(deReaderRaw,deReaderFile),deReaderFile),deReaderOriginal);
 assert.equal(normalizeReviewedRepaymentDeReaderSource(Buffer.from(deReaderRaw),deReaderFile).toString(),deReaderOriginal);
 assert.equal(normalizeReviewedRepaymentDeReaderSource(deReaderRaw,'other/'+deReaderFile),deReaderRaw);
 for(const[current]of repaymentDeFragments){
  for(const offset of[0,Math.floor(current.length/2),current.length]){
   const changed=deReaderRaw.replace(current,()=>current.slice(0,offset)+'UNREVIEWED'+current.slice(offset));
   assert.equal(normalizeReviewedRepaymentDeReaderSource(changed,deReaderFile),changed);
   assert.throws(()=>assertRepaymentDeReaderPins(changed,deReaderOriginal,deReaderRead),'changed reviewed fragment');
  }
  assert.equal(normalizeReviewedRepaymentDeReaderSource(deReaderRaw+current,deReaderFile),deReaderRaw+current);
 }
});

test('086 independent active DOM preserves all original text, eleven raw messages, actions, SEO, disclosures and table associations',()=>{
 assert.doesNotThrow(()=>deReaderAssert(deReaderRaw));
 assert.equal(renderLocaleHtml(deReaderRaw,sourceRoute,'de'),deReaderRaw);
 const original=pageRuntime(deReaderOriginal).document;
 for(const node of original.querySelectorAll('meta')){
  const markup=[...deReaderRaw.matchAll(/<meta\b[^>]*>/g)].find(m=>m[0].includes(node.getAttribute('content')))?.[0];
  if(markup){const changed=deReaderRaw.replace(markup,markup.replace('content="','content="UNREVIEWED'));assert.throws(()=>deReaderAssert(changed),'each original meta value')}
 }
 //Every URL, including both App Store actions, has its own negative probe.
 for(const match of deReaderRaw.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)){
  const index=match.index+match[0].indexOf('href="')+6;
  const changed=deReaderRaw.slice(0,index)+match[1]+'-UNREVIEWED'+deReaderRaw.slice(index+match[1].length);
  assert.throws(()=>deReaderAssert(changed),'each original URL '+match[1]);
 }
 for(const[from,to]of[
  ['Geliehenes Geld <em>freundlich zurückfordern</em>','Geliehenes Geld <em>sofort zurückfordern</em>'],
  ['Wann könntest du sie mir zurückzahlen?','Wann wirst du sie zurückzahlen?'],
  ['2026-10-31','2026-10-30'],['Lena leiht Alex','Lena schenkt Alex'],
  ['headers="rmd-col-0"','headers="rmd-col-3"'],['data-label="Vorgang"','data-label="Betrag"'],
  ['scope="col"','scope="row"'],['aria-live="polite"','aria-live="off"'],
  ['data-track-location="de_repayment_iphone_handoff"','data-track-location="changed"'],
  ['data-cta-location="de_repayment_iphone_handoff"','data-cta-location="changed"'],
  ['data-iphone-handoff-replaces="de-repayment-app-download"','data-iphone-handoff-replaces="changed"'],
  ['data-tone="friendly"','data-tone="angry"'],['data-category="repayment"','data-category="borrowing"'],
  ['data-copy-template="de_repayment_first_reminder"','data-copy-template="changed"'],
  ['data-template-id="de_repayment_record"','data-template-id="changed"'],
  ['<span class="rmd-money">120 €</span>','<span class="rmd-money">121 €</span>'],
  ['>80 €<','>81 €<'],['>50 €<','>51 €<'],['>40 €<','>41 €<'],['>30 €<','>31 €<'],
  ['aria-hidden="true" data-motion','aria-hidden="false" data-motion'],
  ['/images/home/de/timeline.webp','/images/home/de/loans.webp'],['width="780" height="1695"','width="780" height="1600"'],
  ['/styles/reader-locale-start.css','/styles/changed.css'],
  ['/scripts/repayment-de.js?v=20261031-1','/scripts/repayment-de.js?v=changed'],
  ['/scripts/reader-borrow-message-es.js','/scripts/changed.js'],['>Menü öffnen<','>Open menu<']
 ]){
  assert.ok(deReaderRaw.includes(from),'mutation exists: '+from);
  assert.throws(()=>deReaderAssert(deReaderRaw.replace(from,to)),'independent active mutation '+from);
 }
 const real=deReaderRead;
 for(const file of[repaymentDeReview.cssFile,...Object.keys(repaymentDeReview.assets)]){
  const mutated=path=>path===file?Buffer.concat([real(path),Buffer.from('MUTATION')]):real(path);
  assert.throws(()=>assertRepaymentDeReaderPins(deReaderRaw,deReaderOriginal,mutated),'exact current asset '+file);
 }
});

function deReaderRuntime(options={}){
 const env=pageRuntime(deReaderRaw,options),remove=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node};
 env.document.querySelectorAll('*').forEach(remove);
 const create=env.document.createElement;env.document.createElement=tag=>remove(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(deReaderRead('scripts/repayment-de.js').toString());
 return env;
}
for(const scenario of['api','fallback','manual','terminal','pending','clipboardGetter','writeGetter','repeat']){
 test('086 actual German controller keeps eleven exact payloads, DE events and2200ms labels through '+scenario,async()=>{
  const fixture=JSON.parse(read('tests/fixtures/german-repayment-copy.json'));
  const entries=fixture.messages.concat({payload:fixture.record,template:'de_repayment_record',tone:'neutral'});
  const env=deReaderRuntime({clipboardFails:['fallback','manual','terminal'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)});
  if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection denied')};
  if(scenario==='clipboardGetter')Object.defineProperty(env.context.navigator,'clipboard',{get(){throw Error('Clipboard getter denied')}});
  if(scenario==='writeGetter')Object.defineProperty(env.context.navigator.clipboard,'writeText',{get(){throw Error('writeText getter denied')}});
  for(const entry of entries){
   const selector='[data-copy-template="'+entry.template+'"]',button=env.query(selector),status=button.closest('.repayment-de-card').querySelector('[data-copy-status]');
   assert.equal(button.hidden,false);button.focus();const eventCount=env.events.length,copyCount=env.copied.length;
   let release;if(scenario==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{env.copied.push(text);resolve()}});
   await env.click(selector);
   if(scenario==='pending'){
    assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,'Wird kopiert…');
    await env.click(selector);assert.equal(env.events.length,eventCount);assert.equal(env.copied.length,copyCount);
    release();for(let n=0;n<12;n++)await Promise.resolve();
   }
   if(scenario==='repeat')await env.click(selector);
   assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);
   if(!['manual','terminal'].includes(scenario)){
    const times=scenario==='repeat'?2:1;assert.equal(env.copied.at(-1),entry.payload);assert.equal(env.copied.length,copyCount+times);
    assert.equal(status.textContent,'Text kopiert.');assert.equal(button.textContent,'Kopiert');assert.equal(env.events.length,eventCount+times);
    assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'de_repayment_messages',template_id:entry.template,tone:entry.tone,category:'repayment'}});
   }else{
    assert.equal(env.events.length,eventCount);assert.equal(env.copied.length,copyCount);
    assert.equal(status.textContent,scenario==='manual'?fixture.ui['Manual selection status']:fixture.ui['Terminal failure status']);
    if(scenario==='manual')assert.equal(env.window.getSelection().toString(),entry.payload);
   }
   env.timers.at(-1)();assert.equal(button.textContent,entry.template==='de_repayment_record'?'Vorlage kopieren':'Nachricht kopieren');
  }
  assert.equal(env.document.querySelectorAll('textarea').length,0);
  assert.match(deReaderRead('scripts/repayment-de.js').toString(),/2200/);
 });
}
