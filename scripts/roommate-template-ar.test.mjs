import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["ar/tools/split-expense-calculator/index.html"]);
import {normalizeReviewedSplitArReaderSource} from '../tests/helpers/reviewed-split-ar-reader.mjs';
import {normalizeReviewedOwedRecordArReaderSource} from '../tests/helpers/reviewed-owed-record-ar-reader.mjs';
import {normalizeReviewedRoommateDeReaderSource,roommateDeReaderReview,roommateDeReaderFragments,assertRoommateDeReaderCurrent,assertRoommateDeReaderSemantics} from '../tests/helpers/reviewed-roommate-de-reader.mjs';
import {normalizeReviewedRoommateEsReaderSource,roommateEsReaderReview,roommateEsReaderFragments,assertReviewedRoommateReaderCurrent,assertReviewedRoommateReaderSemantics} from '../tests/helpers/reviewed-roommate-es-reader.mjs';
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import {normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/herramientas/plantilla-gastos-piso-compartido/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedArabicRoommateCopy } from '../tests/helpers/reviewed-language-copy.mjs';
import { localizedSourceRoute, sharedAssetVersions } from '../content/site-locales.mjs';
import { renderLocaleHtml } from './sync-site-locales.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/ar/tools/roommate-expense-tracker-template/';
const read=path=>normalizeReviewedRoommateTemplateReaderSource(projectContinuation(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/roommate-expense-tracker-template-ar.js');
const expected=JSON.parse(read('tests/fixtures/arabic-roommate-template-copy.json'));
function runtime(options={}){
 const env=pageRuntime(page,options);
 const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(decorate);
 const create=env.document.createElement;
 env.document.createElement=tag=>decorate(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(controller);return env;
}

test('Arabic roommate page retains exact summary payload,9matching FAQ and completed counterpart',()=>{
 const env=runtime();
 assert.equal(env.query('#roommate-summary-message').textContent,expected.message);
 assert.equal(env.query('[data-copy-target]').hidden,false);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].inLanguage,'ar');
 assert.match(page,/<html lang="ar" dir="rtl">/);
 const downloadLinks=env.document.querySelectorAll('a').filter(node=>node.hasAttribute('download'));
 assert.equal(downloadLinks.length,5);
 assert.ok(downloadLinks.every(node=>node.getAttribute('download')==='سجل-مصاريف-السكن-المشترك.'+(node.getAttribute('href').endsWith('.csv')?'csv':'xlsx')));
 assert.deepEqual(graph.find(node=>node['@type']==='FAQPage').mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 assert.deepEqual(env.document.querySelectorAll('.roommate-template-faq-list details').map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),'/tools/roommate-expense-tracker-template/');
 assert.equal(renderLocaleHtml(page,'/tools/roommate-expense-tracker-template/','ar'),page);
 assert.ok(!page.includes('DRAFT-NOT-FOR-RELEASE'));
 const googleLinks=env.document.querySelectorAll('a').filter(node=>node.getAttribute('href')?.includes('docs.google.com/spreadsheets/'));
 assert.equal(googleLinks.length,3);
 assert.ok(googleLinks.every(node=>node.getAttribute('href')==='https://docs.google.com/spreadsheets/d/1YfoZDO570huUrkOhaaZzW-t3v_-SsdMvb9BKgxxXIEs/copy'));
 assert.ok(!page.includes('money-story'));
 assert.match(page,/width="1536" height="1024"/);
 assert.equal(env.query('.roommate-template-file-meta').textContent,`ملف Excel · ${Math.round(fs.statSync(new URL('../downloads/ar/roommate-expense-tracker-template.xlsx',import.meta.url)).size/1024)} كيلوبايت`);
});

test('Arabic related cards preserve the original analytics metadata shape and stable source key',()=>{
 const env=runtime(),original=pageRuntime(read('tools/roommate-expense-tracker-template/index.html'));
 const cards=env.document.querySelectorAll('.best-next-step__card'),old=original.document.querySelectorAll('.best-next-step__card');
 assert.equal(cards.length,4);
 for(let i=0;i<4;i++){
  const attrs=Object.fromEntries([...cards[i].attributes].filter(([key])=>key.startsWith('data-')));
  const expectedAttrs=Object.fromEntries([...old[i].attributes].filter(([key])=>key.startsWith('data-')));
  expectedAttrs['data-track-location']='ar_'+expectedAttrs['data-track-location'];
  expectedAttrs['data-step-destination']=cards[i].getAttribute('href');
  assert.deepEqual(attrs,expectedAttrs);
  assert.equal(attrs['data-source-page'],'tools_roommate_expense_tracker_template');
 }
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`Arabic summary copy preserves exact payload and private data boundary through ${scenario}`,async()=>{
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

test('Arabic template handoff forwards only the existing allowlisted location',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(name,callback)=>listeners.set(name,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'ar_roommate_template_iphone_handoff',household:'never forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'ar_roommate_template_iphone_handoff'}}]);
});

test('English workbook,CSV,hero,builder,story and Arabic Store assets remain byte-identical to approved production',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','downloads/roommate-expense-tracker-template.csv','images/tools/roommate-expense-tracker-template/roommate-expense-tracker-spreadsheet-hero.webp','scripts/build-roommate-expense-tracker-workbook.mjs','scripts/generate-roommate-expense-tracker-assets.py','assets/js/money-story.mjs','styles/money-story.css','images/es/app-store/download-on-the-app-store-black.svg','images/es/iphone-handoff/app-store.png','downloads/es/plantilla-gastos-piso-compartido.xlsx','downloads/es/plantilla-gastos-piso-compartido.csv','images/es/tools/plantilla-gastos-piso-compartido/plantilla-gastos-piso-compartido-hero.webp','images/de/app-store/download-on-the-app-store-black.svg','images/de/iphone-handoff/app-store.png','downloads/de/wg-kasse-vorlage.xlsx','downloads/de/wg-kasse-vorlage.csv','images/de/tools/wg-kasse-vorlage/wg-kasse-vorlage-hero.webp','images/ar/app-store/download-on-the-app-store-black.svg','images/ar/iphone-handoff/app-store.png']){
  const hash=value=>createHash('sha256').update(value).digest('hex');
  assert.equal(normalizeReviewedAssetHash(file,hash(projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file))),hash(execFileSync('git',['show','5d543c6:'+file])),file);
 }
 const normalize=html=>normalizeReviewedArabicRoommateCopy(html)
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)=")([^"?]+)(?:\?[^" ]*)?(")/g,(original,start,reference,end)=>{
   const path=new URL(reference,'https://you-owe-me.com/tools/roommate-expense-tracker-template/').pathname;
   return sharedAssetVersions[path]?start+reference+'?v=approved-cache'+end:original;
  });
 const readers = new Map([
  ['ar/tools/split-expense-calculator/index.html', normalizeReviewedSplitArReaderSource],
  ['de/tools/wg-kasse-vorlage/index.html', normalizeReviewedRoommateDeReaderSource],
  ['es/herramientas/plantilla-gastos-piso-compartido/index.html', normalizeReviewedRoommateEsReaderSource],
  ['ar/blog/how-to-keep-track-of-who-owes-you-money/index.html', normalizeReviewedOwedRecordArReaderSource],
 ]);
 for(const file of ['tools/roommate-expense-tracker-template/index.html','es/herramientas/plantilla-gastos-piso-compartido/index.html','de/tools/wg-kasse-vorlage/index.html','ar/tools/split-expense-calculator/index.html','ar/blog/how-to-keep-track-of-who-owes-you-money/index.html']){
  const source = read(file);
  const restore = readers.get(file);
  const authored = restore ? restore(source,file) : source;
  assert.equal(normalize(authored),normalize(execFileSync('git',['show','5d543c6:'+file],{encoding:'utf8'})),file);
 }
});

//081: historical restoration above is restricted to the one Spanish filename.
//All admission, controller and presentation checks below use current rawHTML.
const roommateEsBytes=f=>projectContinuation(readHistorical(new URL('../'+f,import.meta.url)),f);
const roommateEsRaw=roommateEsBytes(roommateEsReaderReview.file).toString('utf8');
const roommateEsOriginal=execFileSync('git',['show','9f9ffa29:'+roommateEsReaderReview.file],{encoding:'utf8'});
const roommateEsCss=roommateEsBytes(roommateEsReaderReview.cssFile).toString('utf8');
test('081 exact reviewed source, unique9f inverse, parent/path/Buffer safety and all current resources',()=>{
 const r=roommateEsReaderReview;assertReviewedRoommateReaderCurrent(roommateEsRaw,roommateEsOriginal,roommateEsBytes);assert.equal(normalizeReviewedRoommateEsReaderSource(roommateEsRaw,r.file),roommateEsOriginal);const buffer=Buffer.from(roommateEsRaw);assert.equal(normalizeReviewedRoommateEsReaderSource(buffer,r.file).toString(),roommateEsOriginal);assert.equal(normalizeReviewedRoommateEsReaderSource(roommateEsOriginal,r.file),roommateEsOriginal);assert.equal(normalizeReviewedRoommateEsReaderSource(normalizeReviewedRoommateEsReaderSource(roommateEsRaw,r.file),r.file),roommateEsOriginal);for(const file of['unknown/'+r.file,'de/tools/wg-kasse-vorlage/index.html']){assert.equal(normalizeReviewedRoommateEsReaderSource(roommateEsRaw,file),roommateEsRaw);assert.equal(normalizeReviewedRoommateEsReaderSource(buffer,file),buffer)}const prior=execFileSync('git',['show','1c7462e:'+r.file],{encoding:'utf8'});assert.equal(normalizeReviewedRoommateEsReaderSource(prior,r.file),prior);
});
test('081 actual DOM independently keeps all authored text, metadata,8downloads,60ordered links, controls,5tables and10disclosures',()=>{assertReviewedRoommateReaderSemantics(roommateEsRaw,roommateEsOriginal,roommateEsCss);assert.equal((roommateEsRaw.match(/data-copy-target=/g)||[]).length,1);assert.equal((roommateEsRaw.match(/class="read-progress" aria-hidden="true"/g)||[]).length,1)});
test('081 historical inverse and active guard reject fragment/URL/schema/amount/hidden/asset/controller mutations',()=>{
 const r=roommateEsReaderReview;assert.doesNotThrow(()=>assertReviewedRoommateReaderCurrent(roommateEsRaw,roommateEsOriginal,roommateEsBytes));assert.doesNotThrow(()=>assertReviewedRoommateReaderSemantics(roommateEsRaw,roommateEsOriginal,roommateEsCss));
 for(const[now,was]of roommateEsReaderFragments){assert(now&&was);assert.notEqual(now,roommateEsRaw);assert.equal(roommateEsRaw.split(now).length,2);for(const pos of[0,Math.floor(now.length/2),now.length]){const mutated=roommateEsRaw.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(normalizeReviewedRoommateEsReaderSource(mutated,r.file),mutated);assert.throws(()=>assertReviewedRoommateReaderCurrent(mutated,roommateEsOriginal,roommateEsBytes))}assert.equal(normalizeReviewedRoommateEsReaderSource(roommateEsRaw+now,r.file),roommateEsRaw+now)}
 for(const[from,to]of[['lang="es"','lang="en"'],['1980 €','1981 €'],['200 €','201 €'],['660 €','661 €'],['2026-10-31','2026-10-30'],['<h1>','<h1 hidden>'],['<h1>','<h1 aria-hidden="true">'],['<h1>','<h1 style="display:none">'],['<script type="application/ld+json">','<script type="application/ld+json">{"unreviewed":true}'],['data-copy-target="roommate-summary-message"','data-copy-target="wrong"'],['aria-live="polite"','aria-live="off"'],['headers="rt-es-table-1-c2 rt-es-table-1-r1"','headers="wrong"'],['class="read-progress" aria-hidden="true"','class="read-progress" aria-hidden="false"'],['comparti<wbr>do','compartido'],['movi<wbr>miento,','movimiento,'],['<i></i><i></i><i></i>','<i></i><i></i>'],['data-reader-workbook-feedback','data-wrong-hook'],['/scripts/roommate-expense-tracker-template-es.js?v=es20261031','/scripts/roommate-expense-tracker-template-es.js?v=wrong'],['/styles/reader-locale-start.css','/styles/wrong.css']]){assert(roommateEsRaw.includes(from),from);assert.throws(()=>assertReviewedRoommateReaderSemantics(roommateEsRaw.replace(from,to),roommateEsOriginal,roommateEsCss),undefined,from)}
 for(const m of roommateEsRaw.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)){const i=m.index+m[0].indexOf('href="')+6,mutated=roommateEsRaw.slice(0,i)+m[1]+'-UNREVIEWED'+roommateEsRaw.slice(i+m[1].length);assert.throws(()=>assertReviewedRoommateReaderSemantics(mutated,roommateEsOriginal,roommateEsCss),undefined,'each original URL/parameters including both AppStorelinks '+m[1])}
 for(const file of new Set([...Object.keys(r.controllers),...Object.keys(r.stylePins),...Object.keys(r.assetPins)]))assert.throws(()=>assertReviewedRoommateReaderCurrent(roommateEsRaw,roommateEsOriginal,f=>f===file?Buffer.concat([roommateEsBytes(f),Buffer.from('UNREVIEWED')]):roommateEsBytes(f)),undefined,file);
 for(const needle of r.layoutNeedles){assert(roommateEsCss.includes(needle));assert.throws(()=>assertReviewedRoommateReaderCurrent(roommateEsRaw,roommateEsOriginal,f=>f===r.cssFile?roommateEsCss.replace(needle,'UNREVIEWED'):roommateEsBytes(f)),undefined,needle)}
});
function roommateEsRuntime(options={}){
 const env=pageRuntime(readCurrentSource(roommateEsReaderReview.file),options),decorate=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n};env.document.querySelectorAll('*').forEach(decorate);const create=env.document.createElement;env.document.createElement=t=>decorate(create(t));env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(roommateEsBytes(roommateEsReaderReview.sourceController).toString());return env;
}
for(const scenario of['api','fallback','manual','terminal','pending','clipboardGetter','writeGetter','repeat'])test('081 unchanged current controller preserves payload, states,privacy and2400mslabel through '+scenario,async()=>{
 const env=roommateEsRuntime({clipboardFails:['fallback','manual','terminal'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)}),button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status'),payload=env.query('#roommate-summary-message').textContent.trim();assert.equal(button.hidden,false);button.focus();if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection denied')};if(scenario==='clipboardGetter')Object.defineProperty(env.context.navigator,'clipboard',{get(){throw Error('Clipboard getter denied')}});if(scenario==='writeGetter')Object.defineProperty(env.context.navigator.clipboard,'writeText',{get(){throw Error('writeText getter denied')}});let release;if(scenario==='pending')env.context.navigator.clipboard.writeText=t=>new Promise(resolve=>{release=()=>{env.copied.push(t);resolve()}});await env.click('[data-copy-target]');if(scenario==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,'Copiando…');await env.click('[data-copy-target]');assert.equal(env.copied.length,0);release();for(let i=0;i<12;i++)await Promise.resolve()}if(scenario==='repeat')await env.click('[data-copy-target]');assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);if(!['manual','terminal'].includes(scenario)){assert.deepEqual(env.copied,scenario==='repeat'?[payload,payload]:[payload]);assert.equal(status.textContent,'Mensaje del resumen copiado.');assert.equal(button.textContent,'Copiado')}else{assert.equal(env.copied.length,0);assert.equal(status.textContent,scenario==='manual'?'El texto está seleccionado. Usa la opción de copiar de tu dispositivo.':'No se pudo copiar. Selecciona el mensaje y cópialo manualmente.');if(scenario==='manual')assert.equal(env.window.getSelection().toString(),payload)}assert.equal(env.events.length,0);assert.equal(env.document.querySelectorAll('textarea').length,0);env.timers.at(-1)();assert.equal(button.textContent,'Copiar mensaje del resumen');assert.match(roommateEsBytes(roommateEsReaderReview.sourceController).toString(),/2400/)
});
function workbookFeedbackFixture(){
 const env=pageRuntime(readCurrentSource(roommateEsReaderReview.file)),button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status'),source=env.query('#roommate-summary-message'),root=env.query('[data-reader-workbook-feedback]');let now=0,observer,box={top:850,bottom:900,width:230,height:50},selection={isCollapsed:true};const frames=[],calls=[];button.hidden=false;button.focus();for(const n of[env.document,...env.document.querySelectorAll('*')])Object.defineProperty(n,'isConnected',{get:()=>env.document.contains(n)});status.getBoundingClientRect=()=>box;status.scrollIntoView=o=>calls.push(o);env.context.Element=button.constructor;env.context.performance={now:()=>now};env.context.innerHeight=844;env.context.requestAnimationFrame=cb=>frames.push(cb);env.context.addEventListener=env.window.addEventListener.bind(env.window);env.context.MutationObserver=class{constructor(cb){observer=cb}observe(){}};env.window.getSelection=()=>selection;env.run(roommateEsBytes(roommateEsReaderReview.uiFile).toString());return{env,button,status,source,root,calls,click:()=>button.dispatchEvent({type:'click'}),message:value=>{status.textContent=value;observer([{target:status}])},flush:()=>{let n=0;while(frames.length){assert(++n<20);frames.shift()()}},time:value=>now=value,box:value=>box=value,select:value=>selection=value,documentEvent:(type,props={})=>env.document.dispatchEvent({type,...props}),globalEvent:type=>(env.listeners.get(type)||[]).forEach(fn=>fn({type}))}
}
test('081 optional UI never scrolls an already visible response and has no copy/text/event/timer side effects',()=>{const f=workbookFeedbackFixture();f.box({top:200,bottom:250,width:230,height:50});f.click();f.message('Fresh original response');f.flush();assert.equal(f.calls.length,0);assert.equal(f.status.textContent,'Fresh original response');assert.equal(f.env.copied.length,0);assert.equal(f.env.events.length,0);assert.equal(f.env.timers.length,0)});
test('081 optional UI enforces deadline while queued and at most two corrections for its own message',()=>{let f=workbookFeedbackFixture();f.click();f.time(699);f.message('Fresh');f.flush();assert.equal(f.calls.length,1);assert.equal(f.calls[0].behavior,'instant');f.documentEvent('scroll');f.flush();assert.equal(f.calls.length,2);f.documentEvent('scroll');f.flush();assert.equal(f.calls.length,2);f=workbookFeedbackFixture();f.click();f.message('Queued');f.time(701);f.flush();assert.equal(f.calls.length,0);f=workbookFeedbackFixture();f.click();f.time(701);f.message('Late');f.flush();assert.equal(f.calls.length,0)});
test('081 optional UI cancels navigation,foreign selection/focus,hash and resize before delayed feedback',()=>{for(const scenario of['pointerdown','wheel','touchmove','keydown','focusin','selectionchange','hashchange','resize']){const f=workbookFeedbackFixture();f.click();if(scenario==='focusin')f.env.query('h1').dispatchEvent({type:'focusin'});else if(scenario==='selectionchange'){f.select({isCollapsed:false,anchorNode:f.env.query('h1'),focusNode:f.env.query('h1')});f.documentEvent(scenario)}else if(['hashchange','resize'].includes(scenario))f.globalEvent(scenario);else f.documentEvent(scenario,{key:'PageDown'});f.message('Original response after user left');f.flush();assert.equal(f.calls.length,0,scenario);assert.equal(f.status.textContent,'Original response after user left');assert.equal(f.env.copied.length,0);assert.equal(f.env.timers.length,0)}});
test('081 optional UI ignores busy repeated activation and obsolete frames cannot interfere with latest operation',()=>{let f=workbookFeedbackFixture();f.click();f.button.setAttribute('aria-busy','true');f.button.dispatchEvent({type:'pointerdown'});f.click();f.message('First real operation');f.flush();assert.equal(f.calls.length,1);assert.equal(f.button.getAttribute('aria-busy'),'true');f=workbookFeedbackFixture();f.click();f.message('Old queued');f.click();f.message('Latest actual response');f.flush();assert.equal(f.calls.length,1);assert.equal(f.status.textContent,'Latest actual response')});

//088 active checks always consume raw current source, never historical restoration.
const roommateDeBytes=f=>projectContinuation(readHistorical(new URL('../'+f,import.meta.url)),f);
const roommateDeRaw=roommateDeBytes(roommateDeReaderReview.file).toString('utf8');
const roommateDeOriginal=execFileSync('git',['show','9f9ffa29:'+roommateDeReaderReview.file],{encoding:'utf8'});
const roommateDeCss=roommateDeBytes(roommateDeReaderReview.cssFile).toString('utf8');
test('088 exact current source/resources and reversible unique9f fragments stay path,Buffer,parent and mutation bound',()=>{
 const r=roommateDeReaderReview;assertRoommateDeReaderCurrent(roommateDeRaw,roommateDeOriginal,roommateDeBytes);assert.equal(normalizeReviewedRoommateDeReaderSource(roommateDeRaw,r.file),roommateDeOriginal);const buffer=Buffer.from(roommateDeRaw);assert.equal(normalizeReviewedRoommateDeReaderSource(buffer,r.file).toString(),roommateDeOriginal);assert.equal(normalizeReviewedRoommateDeReaderSource(roommateDeOriginal,r.file),roommateDeOriginal);assert.equal(normalizeReviewedRoommateDeReaderSource(normalizeReviewedRoommateDeReaderSource(roommateDeRaw,r.file),r.file),roommateDeOriginal);for(const f of['unknown/'+r.file,'es/herramientas/plantilla-gastos-piso-compartido/index.html']){assert.equal(normalizeReviewedRoommateDeReaderSource(roommateDeRaw,f),roommateDeRaw);assert.equal(normalizeReviewedRoommateDeReaderSource(buffer,f),buffer)}const prior=execFileSync('git',['show','5d543c6:'+r.file],{encoding:'utf8'});assert.equal(normalizeReviewedRoommateDeReaderSource(prior,r.file),prior);
 for(const[now,was]of roommateDeReaderFragments){assert(now&&was);assert.notEqual(now,roommateDeRaw);assert.equal(roommateDeRaw.split(now).length,2);for(const pos of[0,Math.floor(now.length/2),now.length]){const mutated=roommateDeRaw.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(normalizeReviewedRoommateDeReaderSource(mutated,r.file),mutated);assert.throws(()=>assertRoommateDeReaderCurrent(mutated,roommateDeOriginal,roommateDeBytes))}assert.equal(normalizeReviewedRoommateDeReaderSource(roommateDeRaw+now,r.file),roommateDeRaw+now)}
});
test('088 active DOM independently preserves SEO,all authored text,ordered downloads,5tables,10details and actual200payment940/400/540',()=>{assertRoommateDeReaderSemantics(roommateDeRaw,roommateDeOriginal,roommateDeCss);assert.equal((roommateDeRaw.match(/data-copy-target=/g)||[]).length,1);assert.equal((roommateDeRaw.match(/class="read-progress" aria-hidden="true"/g)||[]).length,1)});
test('088 current semantic guard refuses every link/parameter,content,control,AX,asset,script and layout mutation independently',()=>{
 const r=roommateDeReaderReview;assert.doesNotThrow(()=>assertRoommateDeReaderCurrent(roommateDeRaw,roommateDeOriginal,roommateDeBytes));assert.doesNotThrow(()=>assertRoommateDeReaderSemantics(roommateDeRaw,roommateDeOriginal,roommateDeCss));
 for(const[from,to]of[['lang="de"','lang="en"'],['1.980 €','1.981 €'],['940 €','941 €'],['400 €','401 €'],['540 €','541 €'],['200 €','201 €'],['660 €','661 €'],['2026-10-31','2026-10-30'],['<h1>','<h1 hidden>'],['<h1>','<h1 aria-hidden="true">'],['<h1>','<h1 style="display:none">'],['<script type="application/ld+json">','<script type="application/ld+json">{"unreviewed":true}'],['data-copy-target="roommate-summary-message"','data-copy-target="wrong"'],['aria-live="polite"','aria-live="off"'],['headers="rt-de-table-1-c2 rt-de-table-1-r1"','headers="wrong"'],['class="read-progress" aria-hidden="true"','class="read-progress" aria-hidden="false"'],['rt-de-balance motion-paused','rt-de-balance'],['<i></i><i></i><i></i>','<i></i><i></i>'],['data-reader-workbook-feedback','data-wrong-hook'],['/scripts/roommate-expense-tracker-template-de.js?v=de20261031','/scripts/roommate-expense-tracker-template-de.js?v=wrong'],['/styles/reader-locale-start.css','/styles/wrong.css']]){assert(roommateDeRaw.includes(from),from);assert.throws(()=>assertRoommateDeReaderSemantics(roommateDeRaw.replace(from,to),roommateDeOriginal,roommateDeCss),undefined,from)}
 for(const m of roommateDeRaw.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)){const i=m.index+m[0].indexOf('href="')+6,mutated=roommateDeRaw.slice(0,i)+m[1]+'-UNREVIEWED'+roommateDeRaw.slice(i+m[1].length);assert.throws(()=>assertRoommateDeReaderSemantics(mutated,roommateDeOriginal,roommateDeCss),undefined,'every original URL/parameters including both Store destinations '+m[1])}
 for(const file of new Set([...Object.keys(r.controllers),...Object.keys(r.stylePins),...Object.keys(r.assetPins)]))assert.throws(()=>assertRoommateDeReaderCurrent(roommateDeRaw,roommateDeOriginal,f=>f===file?Buffer.concat([roommateDeBytes(f),Buffer.from('UNREVIEWED')]):roommateDeBytes(f)),undefined,file);
 for(const needle of r.layoutNeedles){assert(roommateDeCss.includes(needle));assert.throws(()=>assertRoommateDeReaderCurrent(roommateDeRaw,roommateDeOriginal,f=>f===r.cssFile?roommateDeCss.replace(needle,'UNREVIEWED'):roommateDeBytes(f)),undefined,needle)}
});
function roommateDeRuntime(options={}){
 const env=pageRuntime(roommateDeRaw,options),decorate=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n};env.document.querySelectorAll('*').forEach(decorate);const create=env.document.createElement;env.document.createElement=t=>decorate(create(t));env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(roommateDeBytes(roommateDeReaderReview.sourceController).toString());return env;
}
for(const scenario of['api','fallback','manual','terminal','pending','clipboardGetter','writeGetter','repeat'])test('088 unchanged current controller preserves payload, states,privacy and2400mslabel through '+scenario,async()=>{
 const env=roommateDeRuntime({clipboardFails:['fallback','manual','terminal'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)}),button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status'),payload=env.query('#roommate-summary-message').textContent.trim();assert.equal(button.hidden,false);button.focus();if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection denied')};if(scenario==='clipboardGetter')Object.defineProperty(env.context.navigator,'clipboard',{get(){throw Error('Clipboard getter denied')}});if(scenario==='writeGetter')Object.defineProperty(env.context.navigator.clipboard,'writeText',{get(){throw Error('writeText getter denied')}});let release;if(scenario==='pending')env.context.navigator.clipboard.writeText=t=>new Promise(resolve=>{release=()=>{env.copied.push(t);resolve()}});await env.click('[data-copy-target]');if(scenario==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,'Wird kopiert…');await env.click('[data-copy-target]');assert.equal(env.copied.length,0);release();for(let i=0;i<12;i++)await Promise.resolve()}if(scenario==='repeat')await env.click('[data-copy-target]');assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);if(!['manual','terminal'].includes(scenario)){assert.deepEqual(env.copied,scenario==='repeat'?[payload,payload]:[payload]);assert.equal(status.textContent,'Nachricht zur Abrechnung kopiert.');assert.equal(button.textContent,'Kopiert')}else{assert.equal(env.copied.length,0);assert.equal(status.textContent,scenario==='manual'?'Der Text ist markiert. Nutze die Kopierfunktion deines Geräts.':'Kopieren hat nicht funktioniert. Markiere die Nachricht und kopiere sie manuell.');if(scenario==='manual')assert.equal(env.window.getSelection().toString(),payload)}assert.equal(env.events.length,0);assert.equal(env.document.querySelectorAll('textarea').length,0);env.timers.at(-1)();assert.equal(button.textContent,'Nachricht kopieren');assert.match(roommateDeBytes(roommateDeReaderReview.sourceController).toString(),/2400/)
});
