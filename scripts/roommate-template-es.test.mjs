import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {normalizeReviewedSplitEsReaderSource} from '../tests/helpers/reviewed-split-es-reader.mjs';
import {normalizeReviewedOwedRecordEsReaderSource,assertOwedRecordEsReaderCurrent,owedRecordEsReview,owedRecordEsFragments} from '../tests/helpers/reviewed-owed-record-es-reader.mjs';
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import {normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html","es/herramientas/calculadora-de-gastos-compartidos/index.html","es/herramientas/plantilla-gastos-piso-compartido/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedSpanishRoommateCopy } from '../tests/helpers/reviewed-language-copy.mjs';
import { localizedSourceRoute, sharedAssetVersions } from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import { renderLocaleHtml } from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/es/herramientas/plantilla-gastos-piso-compartido/';
const read=path=>normalizeReviewedRoommateTemplateReaderSource(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/roommate-expense-tracker-template-es.js');
const expected=JSON.parse(read('tests/fixtures/spanish-roommate-template-copy.json'));
function runtime(options={}){
 const env=pageRuntime(readCurrentSource("es/herramientas/plantilla-gastos-piso-compartido/index.html"),options);
 const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(decorate);
 const create=env.document.createElement;
 env.document.createElement=tag=>decorate(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(controller);return env;
}

test('Spanish roommate page retains exact summary payload,9matching FAQ and completed counterpart',()=>{
 const env=runtime();
 assert.equal(env.query('#roommate-summary-message').textContent,expected.message);
 assert.equal(env.query('[data-copy-target]').hidden,false);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].inLanguage,'es');
 assert.deepEqual(graph.find(node=>node['@type']==='FAQPage').mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 assert.deepEqual(env.document.querySelectorAll('.roommate-template-faq-list details').map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),'/tools/roommate-expense-tracker-template/');
 assert.equal(renderLocaleHtml(page,'/tools/roommate-expense-tracker-template/','es'),page);
 assert.ok(!page.includes('DRAFT-NOT-FOR-RELEASE'));
 const googleLinks=env.document.querySelectorAll('a').filter(node=>node.getAttribute('href')?.includes('docs.google.com/spreadsheets/'));
 assert.equal(googleLinks.length,3);
 assert.ok(googleLinks.every(node=>node.getAttribute('href')==='https://docs.google.com/spreadsheets/d/1rpvufnqDbfxjsDsJvkicy2aV1FagcIWCe06CbXXcShM/copy'));
 assert.ok(!page.includes('money-story'));
 assert.match(page,/width="1536" height="1024"/);
 assert.equal(env.query('.roommate-template-file-meta').textContent,`Archivo de Excel · ${Math.round(fs.statSync(new URL('../downloads/es/plantilla-gastos-piso-compartido.xlsx',import.meta.url)).size/1024)} KB`);
});

test('Spanish related cards preserve the original analytics metadata shape and stable source key',()=>{
 const env=runtime(),original=pageRuntime(read('tools/roommate-expense-tracker-template/index.html'));
 const cards=env.document.querySelectorAll('.best-next-step__card'),old=original.document.querySelectorAll('.best-next-step__card');
 assert.equal(cards.length,4);
 for(let i=0;i<4;i++){
  const attrs=Object.fromEntries([...cards[i].attributes].filter(([key])=>key.startsWith('data-')));
  const expectedAttrs=Object.fromEntries([...old[i].attributes].filter(([key])=>key.startsWith('data-')));
  expectedAttrs['data-track-location']='es_'+expectedAttrs['data-track-location'];
  expectedAttrs['data-step-destination']=cards[i].getAttribute('href');
  assert.deepEqual(attrs,expectedAttrs);
  assert.equal(attrs['data-source-page'],'tools_roommate_expense_tracker_template');
 }
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`Spanish summary copy preserves exact payload and private data boundary through ${scenario}`,async()=>{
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

test('Spanish template handoff forwards only the existing allowlisted location',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(name,callback)=>listeners.set(name,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'es_roommate_template_iphone_handoff',household:'never forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'es_roommate_template_iphone_handoff'}}]);
});

test('English workbook,CSV,hero,builder,story and Spanish Store assets remain byte-identical to approved production',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','downloads/roommate-expense-tracker-template.csv','images/tools/roommate-expense-tracker-template/roommate-expense-tracker-spreadsheet-hero.webp','scripts/build-roommate-expense-tracker-workbook.mjs','scripts/generate-roommate-expense-tracker-assets.py','assets/js/money-story.mjs','styles/money-story.css','images/es/app-store/download-on-the-app-store-black.svg','images/es/iphone-handoff/app-store.png']){
  const hash=value=>createHash('sha256').update(value).digest('hex');
  assert.equal(normalizeReviewedAssetHash(file,hash(readStoreAgeParent(new URL('../'+file,import.meta.url)))),hash(execFileSync('git',['show','839db23:'+file])),file);
 }
 const normalize=html=>normalizeReviewedSpanishRoommateCopy(html)
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)=")([^"?]+)(?:\?[^" ]*)?(")/g,(original,start,reference,end)=>{
   const path=new URL(reference,'https://you-owe-me.com/tools/roommate-expense-tracker-template/').pathname;
   return sharedAssetVersions[path]?start+reference+'?v=approved-cache'+end:original;
  });
 for(const file of ['tools/roommate-expense-tracker-template/index.html','es/herramientas/calculadora-de-gastos-compartidos/index.html','es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html']){
  const actual=file==='es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html'
   ?normalizeReviewedOwedRecordEsReaderSource(read(file),file)
   :file==='es/herramientas/calculadora-de-gastos-compartidos/index.html'
    ?normalizeReviewedSplitEsReaderSource(read(file),file):read(file);
  assert.equal(normalize(actual),normalize(execFileSync('git',['show','839db23:'+file],{encoding:'utf8'})),file);
 }
});

const owedEsFile=owedRecordEsReview.file;
const readOwedEsRaw=file=>readHistorical(new URL('../'+file,import.meta.url));
const owedEsRaw=readOwedEsRaw(owedEsFile).toString('utf8');
const owedEsOriginal=execFileSync('git',['show','9f9ffa29:'+owedEsFile],{encoding:'utf8'});

test('076 exact route inverse restores 9f with Buffer, historical fixtures, unique fragments and strict mutation guards',()=>{
 assert.equal(normalizeReviewedOwedRecordEsReaderSource(owedEsRaw,owedEsFile),owedEsOriginal);
 assert.equal(normalizeReviewedOwedRecordEsReaderSource(owedEsOriginal,owedEsFile),owedEsOriginal);
 assert.equal(normalizeReviewedOwedRecordEsReaderSource(normalizeReviewedOwedRecordEsReaderSource(owedEsRaw,owedEsFile),owedEsFile),owedEsOriginal);
 const buffer=normalizeReviewedOwedRecordEsReaderSource(Buffer.from(owedEsRaw),owedEsFile);assert(Buffer.isBuffer(buffer));assert.equal(buffer.toString(),owedEsOriginal);
 for(const wrong of ['other/'+owedEsFile,'es/herramientas/calculadora-de-gastos-compartidos/index.html','tools/roommate-expense-tracker-template/index.html'])assert.equal(normalizeReviewedOwedRecordEsReaderSource(owedEsRaw,wrong),owedEsRaw);
 let restored=owedEsRaw;
 for(const [after,before]of owedRecordEsFragments){assert(after);assert(before);assert.notEqual(after,owedEsRaw);assert.equal(restored.split(after).length,2);restored=restored.replace(after,()=>before);for(const at of[0,Math.floor(after.length/2),after.length]){const changed=owedEsRaw.replace(after,()=>after.slice(0,at)+'\nUNREVIEWED\n'+after.slice(at));assert.equal(normalizeReviewedOwedRecordEsReaderSource(changed,owedEsFile),changed)}const duplicate=owedEsRaw+after;assert.equal(normalizeReviewedOwedRecordEsReaderSource(duplicate,owedEsFile),duplicate)}assert.equal(restored,owedEsOriginal);
});

test('076 actual HTML and linked dependencies retain every Spanish record, cell, link, metadata, hook, disclosure and source event binding',()=>{
 assertOwedRecordEsReaderCurrent(owedEsRaw,owedEsOriginal,readOwedEsRaw);
 assert.equal(renderLocaleHtml(owedEsRaw,'/blog/how-to-keep-track-of-who-owes-you-money/','es'),owedEsRaw);
});

test('076 active checks reject real on-disk HTML, CSS and unique copy-handler mutations',()=>{
 const directory=fs.mkdtempSync('/private/tmp/yom076-review-');
 try{
  const htmlMutations=[['<html lang="es">','<html lang="en">'],['Quién te debe dinero: registro sencillo y plantilla','Quién te debe dinero: different'],['content="index, follow"','content="noindex"'],['data-copy-template="money-owed-blank-record"','data-copy-template="record-confirmation-short"'],['Total devuelto: [importe]','Total devuelto: [importe changed]'],['data-tone="clear"','data-tone="other"'],['data-copy-page="money_owed_record"','data-copy-page="wrong"'],['aria-live="polite"','aria-live="off"'],['data-label="Pendiente"','data-label="wrong"'],['30 USD</td>','31 USD</td>'],['No es una captura de la app.','Es una captura de la app.'],['datetime="2026-10-27"','datetime="2026-10-28"'],['ct=website_cta','ct=other'],['/scripts/reader-locale-status.js','/scripts/not-reviewed.js']];
  for(const [from,to]of htmlMutations){assert(owedEsRaw.includes(from));const changed=owedEsRaw.replace(from,to),file=directory+'/index.html';fs.writeFileSync(file,changed);const actual=fs.readFileSync(file,'utf8');assert.throws(()=>assertOwedRecordEsReaderCurrent(actual,owedEsOriginal,readOwedEsRaw));assert.equal(normalizeReviewedOwedRecordEsReaderSource(actual,owedEsFile),actual)}
  for(const [file,from,to]of [[owedRecordEsReview.cssFile,'white-space:pre-wrap','white-space:nowrap'],['scripts/recordkeeping-guide-es.js','button.addEventListener("click", function () {\n        var templateId','button.addEventListener("keydown", function () {\n        var templateId'],['scripts/reader-locale-guides.js','disclosure.append(summary, nav)','disclosure.append(summary)'],['scripts/reader-locale-status.js','slot.append(status)','slot.append(button)']]){
   const source=readOwedEsRaw(file).toString();assert.equal(source.split(from).length,2,'076 unique mutation target');const local=directory+'/mutation';fs.writeFileSync(local,source.replace(from,to));const read=file2=>file2===file?fs.readFileSync(local):readOwedEsRaw(file2);assert.throws(()=>assertOwedRecordEsReaderCurrent(owedEsRaw,owedEsOriginal,read));
  }
 }finally{fs.rmSync(directory,{recursive:true,force:true})}
});

test('076 original and active Spanish controller copy all three exact payloads and preserve truthful success, denial and cleanup',async()=>{
 const script=readOwedEsRaw('scripts/recordkeeping-guide-es.js').toString();
 for(const html of [owedEsOriginal,owedEsRaw])for(const mode of ['native','fallback','false','throw']){
  const env=pageRuntime(html,{clipboardFails:mode!=='native',fallbackFails:mode==='false'});env.document.documentElement={lang:'es'};if(mode==='throw')env.document.execCommand=()=>{throw Error('local denied')};env.run(script);
  const cards=env.document.querySelectorAll('[data-template-id]');assert.equal(cards.length,3);const status=env.query('[data-copy-status]');assert.equal(status.getAttribute('aria-live'),'polite');
  for(const card of cards){const id=card.getAttribute('data-template-id'),button=card.querySelector('[data-copy-template]'),label=button.textContent,payload=card.querySelector('[data-template]').getAttribute('data-template').trim(),before=env.events.length,writes=env.copied.length;assert.equal(card.closest('[data-copy-page]').getAttribute('data-copy-page'),'money_owed_record');await env.click('[data-copy-template="'+id+'"]');const success=mode==='native'||mode==='fallback';assert.equal(env.events.length,before+Number(success));assert.equal(env.copied.length,writes+Number(success));assert.equal(env.document.querySelectorAll('textarea').length,0);
   if(success){assert.equal(env.copied.at(-1),payload);assert.equal(button.textContent,'Copiado');assert.equal(status.textContent,'Copiado: '+card.querySelector('h3').textContent+'.');assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'money_owed_record',template_id:id,tone:'clear',category:card.getAttribute('data-category')}});assert.deepEqual(Object.keys(env.events.at(-1).detail).sort(),['category','page','template_id','tone']);for(const timer of env.timers.splice(0))timer();assert.equal(button.textContent,label);assert.equal(status.textContent,'')}else{assert.equal(button.textContent,label);assert.equal(status.textContent,'No se pudo copiar. Selecciona el texto y cópialo manualmente.')}
  }
 }
});

test('076 no-JS correction removes exactly the legacy stylesheet line from published 3aa7717f and preserves every inline fallback',()=>{
 const published=execFileSync('git',['show','3aa7717fe2fec6ad3ae3f99cef4d6eaabd9cc05e:'+owedEsFile],{encoding:'utf8'});
 const line='    <noscript><link rel="stylesheet" href="/assets/css/noscript.css" /></noscript>\n';
 assert.equal(published.split(line).length,2,'exactly one published legacy noscript link');
 const priorCell=execFileSync('git',['show','ddd0b9b2:'+owedEsFile],{encoding:'utf8'});
 assert.equal(published.replace(line,''),priorCell,'exact published no-JS correction before cell grouping');
 const cell='<td role="cell" data-label="Suele bastar con"><a href="/tools/running-balance-calculator/">Calculadora de saldo acumulado (en inglés)</a> o una app de saldo acumulado</td>';
 const grouped=cell.replace('><a','><span><a').replace('</td>','</span></td>');
 assert.equal(priorCell.split(cell).length,2,'exactly one original mixed-content cell');
 const expected=priorCell.replace(cell,grouped);
 assert.equal(owedEsRaw,expected,'only reviewed cell wrapper follows exact published no-JS correction');
 assert.equal(owedEsRaw.includes(line),false);
 const inline=html=>[...html.matchAll(/<noscript><style>[\s\S]*?<\/style><\/noscript>/g)].map(m=>m[0]);
 assert.equal(inline(published).length,1);assert.deepEqual(inline(owedEsRaw),inline(published));
 assert.equal(createHash('sha256').update(owedEsRaw).digest('hex'),owedRecordEsReview.after);
 for(const mutation of [owedEsRaw+'\nUNREVIEWED',owedEsRaw.replace('.or-copy-action{display:none}', '.or-copy-action{display:block}'),owedEsRaw.replace(grouped,grouped.replace('</span></td>','</td>'))]){
  assert.notEqual(mutation,owedEsRaw);assert.notEqual(mutation,expected);
  assert.equal(normalizeReviewedOwedRecordEsReaderSource(mutation,owedEsFile),mutation);
 }
});
