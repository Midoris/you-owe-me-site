import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/outils/calculateur-partage-depenses/index.html", "fr/blog/suivre-qui-vous-doit-de-l-argent/index.html"]);
import {normalizeReviewedSplitFrReaderSource} from '../tests/helpers/reviewed-split-fr-reader.mjs';
import {normalizeReviewedOwedRecordFrReaderSource} from '../tests/helpers/reviewed-owed-record-fr-reader.mjs';
import {normalizeReviewedRoommateArReaderSource,assertRoommateArReaderCurrent,assertRoommateArReaderSemantics,roommateArReaderReview,roommateArReaderFragments} from '../tests/helpers/reviewed-roommate-ar-reader.mjs';
import {normalizeReviewedRoommateDeReaderSource} from '../tests/helpers/reviewed-roommate-de-reader.mjs';
import {normalizeReviewedRoommateEsReaderSource} from '../tests/helpers/reviewed-roommate-es-reader.mjs';
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import {normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/herramientas/plantilla-gastos-piso-compartido/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedFrenchRoommateCopy } from '../tests/helpers/reviewed-language-copy.mjs';
import { localizedSourceRoute, sharedAssetVersions } from '../content/site-locales.mjs';
import { renderLocaleHtml } from './sync-site-locales.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/fr/outils/tableau-depenses-colocation/';
const read=path=>normalizeReviewedRoommateTemplateReaderSource(projectContinuation(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/roommate-expense-tracker-template-fr.js');
const expected=JSON.parse(read('tests/fixtures/french-roommate-template-copy.json'));
function runtime(options={}){
 const env=pageRuntime(page,options);
 const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(decorate);
 const create=env.document.createElement;
 env.document.createElement=tag=>decorate(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(controller);return env;
}

test('French roommate page retains exact summary payload,9matching FAQ and completed counterpart',()=>{
 const env=runtime();
 assert.equal(env.query('#roommate-summary-message').textContent,expected.message);
 assert.equal(env.query('[data-copy-target]').hidden,false);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].inLanguage,'fr');
 assert.match(page,/<html lang="fr" dir="ltr">/);
 const downloadLinks=env.document.querySelectorAll('a').filter(node=>node.hasAttribute('download'));
 assert.equal(downloadLinks.length,5);
 assert.ok(downloadLinks.every(node=>node.getAttribute('download')==='tableau-depenses-colocation.'+(node.getAttribute('href').endsWith('.csv')?'csv':'xlsx')));
 assert.deepEqual(graph.find(node=>node['@type']==='FAQPage').mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 assert.deepEqual(env.document.querySelectorAll('.roommate-template-faq-list details').map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),'/tools/roommate-expense-tracker-template/');
 assert.equal(renderLocaleHtml(page,'/tools/roommate-expense-tracker-template/','fr'),page);
 assert.ok(!page.includes('DRAFT-NOT-FOR-RELEASE'));
 const googleLinks=env.document.querySelectorAll('a').filter(node=>node.getAttribute('href')?.includes('docs.google.com/spreadsheets/'));
 assert.equal(googleLinks.length,3);
 assert.ok(googleLinks.every(node=>node.getAttribute('href')==='https://docs.google.com/spreadsheets/d/1SNejIjROIYOCkkxMwin6baV6V24mLtZb-uTPgDYUWDc/copy'));
 assert.ok(!page.includes('money-story'));
 assert.match(page,/width="1536" height="1024"/);
 assert.equal(env.query('.roommate-template-file-meta').textContent,`Fichier Excel · ${Math.round(fs.statSync(new URL('../downloads/fr/tableau-depenses-colocation.xlsx',import.meta.url)).size/1024)} Ko`);
});

test('French related cards preserve the original analytics metadata shape and stable source key',()=>{
 const env=runtime(),original=pageRuntime(read('tools/roommate-expense-tracker-template/index.html'));
 const cards=env.document.querySelectorAll('.best-next-step__card'),old=original.document.querySelectorAll('.best-next-step__card');
 assert.equal(cards.length,4);
 for(let i=0;i<4;i++){
  const attrs=Object.fromEntries([...cards[i].attributes].filter(([key])=>key.startsWith('data-')));
  const expectedAttrs=Object.fromEntries([...old[i].attributes].filter(([key])=>key.startsWith('data-')));
  expectedAttrs['data-track-location']='fr_'+expectedAttrs['data-track-location'];
  expectedAttrs['data-step-destination']=cards[i].getAttribute('href');
  assert.deepEqual(attrs,expectedAttrs);
  assert.equal(attrs['data-source-page'],'tools_roommate_expense_tracker_template');
 }
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`French summary copy preserves exact payload and private data boundary through ${scenario}`,async()=>{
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

test('French template handoff forwards only the existing allowlisted location',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(name,callback)=>listeners.set(name,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'fr_roommate_template_iphone_handoff',household:'never forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'fr_roommate_template_iphone_handoff'}}]);
});

test('English workbook,CSV,hero,builder,story and French Store assets remain byte-identical to approved production',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','downloads/roommate-expense-tracker-template.csv','images/tools/roommate-expense-tracker-template/roommate-expense-tracker-spreadsheet-hero.webp','scripts/build-roommate-expense-tracker-workbook.mjs','scripts/generate-roommate-expense-tracker-assets.py','assets/js/money-story.mjs','styles/money-story.css','images/es/app-store/download-on-the-app-store-black.svg','images/es/iphone-handoff/app-store.png','downloads/es/plantilla-gastos-piso-compartido.xlsx','downloads/es/plantilla-gastos-piso-compartido.csv','images/es/tools/plantilla-gastos-piso-compartido/plantilla-gastos-piso-compartido-hero.webp','images/de/app-store/download-on-the-app-store-black.svg','images/de/iphone-handoff/app-store.png','downloads/de/wg-kasse-vorlage.xlsx','downloads/de/wg-kasse-vorlage.csv','images/de/tools/wg-kasse-vorlage/wg-kasse-vorlage-hero.webp','images/ar/app-store/download-on-the-app-store-black.svg','images/ar/iphone-handoff/app-store.png','downloads/ar/roommate-expense-tracker-template.xlsx','downloads/ar/roommate-expense-tracker-template.csv','images/ar/tools/roommate-expense-tracker-template/roommate-expense-tracker-template-hero.webp','images/fr/app-store/download-on-the-app-store-black.svg','images/fr/iphone-handoff/app-store.png']){
  const hash=value=>createHash('sha256').update(value).digest('hex');
  assert.equal(normalizeReviewedAssetHash(file,hash(readStoreAgeParent(new URL('../'+file,import.meta.url)))),hash(execFileSync('git',['show','19c0038:'+file])),file);
 }
 const normalize=html=>normalizeReviewedFrenchRoommateCopy(html)
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)=")([^"?]+)(?:\?[^" ]*)?(")/g,(original,start,reference,end)=>{
   const path=new URL(reference,'https://you-owe-me.com/tools/roommate-expense-tracker-template/').pathname;
   return sharedAssetVersions[path]?start+reference+'?v=approved-cache'+end:original;
  });
 const reviewedReaders=new Map([
  ['fr/outils/calculateur-partage-depenses/index.html',normalizeReviewedSplitFrReaderSource],
  ['de/tools/wg-kasse-vorlage/index.html',normalizeReviewedRoommateDeReaderSource],
  ['es/herramientas/plantilla-gastos-piso-compartido/index.html',normalizeReviewedRoommateEsReaderSource],
  ['ar/tools/roommate-expense-tracker-template/index.html',normalizeReviewedRoommateArReaderSource],
  ['fr/blog/suivre-qui-vous-doit-de-l-argent/index.html',normalizeReviewedOwedRecordFrReaderSource],
 ]);
 for(const file of ['tools/roommate-expense-tracker-template/index.html','es/herramientas/plantilla-gastos-piso-compartido/index.html','de/tools/wg-kasse-vorlage/index.html','ar/tools/roommate-expense-tracker-template/index.html','fr/outils/calculateur-partage-depenses/index.html','fr/blog/suivre-qui-vous-doit-de-l-argent/index.html']){
  const current=read(file),restore=reviewedReaders.get(file);
  assert.equal(normalize(restore?restore(current,file):current),normalize(execFileSync('git',['show','19c0038:'+file],{encoding:'utf8'})),file);
 }
});


// 095 Arabic inverse belongs only to the historical comparison above. These
// assertions read the active page and reject individual real DOM mutations.
const ar095Bytes=file=>projectContinuation(readHistorical(new URL('../'+file,import.meta.url)),file);
const ar095Baseline=execFileSync('git',['show','9f9ffa29:'+roommateArReaderReview.file],{encoding:'utf8'});
test('095 active Arabic workbook preserves the complete source, actions, isolates and unique inverse',()=>{
 const current=ar095Bytes(roommateArReaderReview.file).toString();
 assertRoommateArReaderCurrent(current,ar095Baseline,ar095Bytes);
 assert.equal(normalizeReviewedRoommateArReaderSource(current,roommateArReaderReview.file),ar095Baseline);
 assert.equal(normalizeReviewedRoommateArReaderSource(Buffer.from(current),roommateArReaderReview.file).toString(),ar095Baseline);
 assert.equal(normalizeReviewedRoommateArReaderSource(current,'unrelated/'+roommateArReaderReview.file),current);
 for(const [now,prior] of roommateArReaderFragments){
  assert.equal(current.split(now).length,2);assert.equal(ar095Baseline.split(prior).length,2);
  const duplicate=current.replace(now,now+now);
  assert.equal(normalizeReviewedRoommateArReaderSource(duplicate,roommateArReaderReview.file),duplicate,'duplicate fragment is never inverted');
  assert.throws(()=>assertRoommateArReaderCurrent(duplicate,ar095Baseline,ar095Bytes),undefined,'duplicate active fragment');
 }
});
test('095 independent active semantics reject every individual link, money, table, UI and metadata mutation',()=>{
 const current=ar095Bytes(roommateArReaderReview.file).toString(),mutants=[];
 const each=(re,change)=>{for(const m of current.matchAll(re))mutants.push(current.slice(0,m.index)+change(m)+current.slice(m.index+m[0].length))};
 each(/<a\b[^>]*>/g,m=>m[0].replace(/href="([^"]*)"/,'href="$1?changed=1"'));
 each(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/g,m=>m[0].replace('>','>9'));
 each(/<bdi\b[^>]*>/g,m=>m[0].replace(/dir="[^"]*"/,'dir="auto"'));
 each(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/g,m=>m[0].replace('>','>changed '));
 each(/<p\b[^>]*>[\s\S]*?<\/p>/g,m=>m[0].replace('>','>changed '));
 each(/<meta\b[^>]*>/g,m=>m[0].replace(/(content|charset)="/,'$1="changed '));
 each(/(?:data-copy-target|data-track-event|data-track-location|data-cta-location|data-step-analytics-id|data-source-page|headers|scope|data-label|aria-live|aria-labelledby|aria-controls|aria-label|datetime|download)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 each(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g,m=>m[0].replace('src="','src="/changed'));
 each(/<span class="roommate-template-amount">/g,m=>m[0].replace('roommate-template-amount','changed-money'));
 each(/(?:فتح القائمة|إغلاق)/g,m=>'changed-'+m[0]);
 for(let i=0;i<mutants.length;i++){
  assert.notEqual(mutants[i],current,'mutation '+i);
  assert.throws(()=>assertRoommateArReaderSemantics(mutants[i],ar095Baseline,ar095Bytes),undefined,'active mutation '+i);
  assert.equal(normalizeReviewedRoommateArReaderSource(mutants[i],roommateArReaderReview.file),mutants[i],'mutation is never inverted '+i);
 }
 for(const [file,token] of [[roommateArReaderReview.cssFile,'animation-play-state:paused'],['styles/reader-roommate-template.css','prefers-reduced-motion'],['scripts/reader-roommate-template-feedback.js','700'],['scripts/roommate-expense-tracker-template-ar.js','2400']]){
  const bytes=ar095Bytes(file).toString(),changed=bytes.replace(token,'changed');assert.notEqual(changed,bytes);
  assert.throws(()=>assertRoommateArReaderSemantics(current,ar095Baseline,f=>f===file?changed:ar095Bytes(f)),undefined,file);
 }
});
test('095 actual Arabic controller copies, selects and rejects safely on the real active HTML',async()=>{
 const payload=JSON.parse(ar095Bytes('tests/fixtures/arabic-roommate-template-copy.json'));
 for(const mode of ['api','fallback','manual','terminal','pending']){
  const env=pageRuntime(ar095Bytes(roommateArReaderReview.file).toString(),{clipboardFails:!['api','pending'].includes(mode),fallbackFails:['manual','terminal'].includes(mode)});
  const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node};env.document.querySelectorAll('*').forEach(decorate);const create=env.document.createElement;env.document.createElement=tag=>decorate(create(tag));
  env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
  if(mode==='terminal')env.document.createRange=()=>{throw Error('Local selection denied')};
  env.run(ar095Bytes('scripts/roommate-expense-tracker-template-ar.js').toString());
  const button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status');button.focus();let release;
  if(mode==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>release=()=>{env.copied.push(text);resolve()});
  await env.click('[data-copy-target]');
  if(mode==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');await env.click('[data-copy-target]');assert.equal(env.copied.length,0);release();for(let i=0;i<12;i++)await Promise.resolve()}
  assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);
  if(['api','fallback','pending'].includes(mode)){assert.deepEqual(env.copied,[payload.message]);assert.equal(status.textContent,payload.ui.successStatus)}
  else{assert.equal(env.copied.length,0);assert.equal(status.textContent,payload.ui[mode==='manual'?'manual':'failure']);if(mode==='manual')assert.equal(env.window.getSelection().toString(),payload.message)}
  assert.deepEqual(env.events,[]);assert.equal(env.document.querySelectorAll('textarea').length,0);env.timers.at(-1)();assert.equal(button.textContent,payload.ui.initial);
 }
});
