import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html"]);
import {normalizeReviewedEsTop10Source} from "../tests/helpers/reviewed-es-top10.mjs";
import {normalizeReviewedRepaymentArReaderSource,assertRepaymentArReaderPins,assertRepaymentArReaderSemantics,repaymentArReaderReview,repaymentArReaderFragments} from '../tests/helpers/reviewed-repayment-ar-reader.mjs';
import {normalizeReviewedBorrowDeReaderSource, assertReviewedBorrowDeReader, borrowDeReview, borrowDeFragments} from '../tests/helpers/reviewed-borrow-de-reader.mjs';
import {normalizeReviewedBorrowEsReaderSource, assertReviewedBorrowEsReader, borrowEsReview, borrowEsFragments} from '../tests/helpers/reviewed-borrow-es-reader.mjs';
import {normalizeReviewedFriendRequestReaderSource} from '../tests/helpers/reviewed-friend-request-reader.mjs';
import { normalizeReviewedArabicRoommateCopy, normalizeReviewedGermanRoommateCopy, normalizeReviewedSpanishRoommateCopy, normalizeReviewedArabicBorrowCopy } from "../tests/helpers/reviewed-language-copy.mjs";
import assert from 'node:assert/strict';
import vm from 'node:vm';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { siteLocales, localizedSourceRoute } from '../content/site-locales.mjs';
import { contentRegistry } from '../content/content-registry.mjs';
import { renderLocaleHtml, renderLocaleDiscovery } from './sync-site-locales.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/ar/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/';
const sourceRoute='/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/';
const read=path=>projectSeoQueue(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/borrow-ar.js');
const expected=JSON.parse(read('tests/fixtures/arabic-borrow-copy.json'));
const records=[...expected.messages,{template:'ar_friend_borrow_record',tone:'clear',category:'record',payload:expected.record}];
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

test('Arabic borrowing guide retains reviewed payloads, matching FAQ, official badge and admitted routing',()=>{
 assert.match(read('images/ar/app-store/download-on-the-app-store-black.svg'),/Badge_AR_RGB_blk/);
 const env=runtime();
 assert.equal(env.document.querySelectorAll('.template-card').length,8);
 assert.equal(env.document.querySelectorAll('[data-copy-template]').length,9);
 for(const record of records){
  const button=env.query(buttonSelector(record));
  assert.equal(button.closest('.borrow-ar-card').querySelector('.template-card__message').textContent.trim(),record.payload);
  assert.equal(button.dataset.tone,record.tone);
  assert.equal(button.dataset.category,record.category);
  assert.equal(button.hidden,false);
 }
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 const faq=graph.find(node=>node['@type']==='FAQPage');
 assert.equal(faq.inLanguage,'ar');
 assert.deepEqual(faq.mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 const visible=env.document.querySelectorAll('.borrow-ar-faq details');
 assert.deepEqual(visible.map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),sourceRoute);
 assert.equal(contentRegistry.length,153);
 const registry=contentRegistry.find(entry=>entry.url===route);
 assert.equal(registry.appStoreCpp,'general');assert.equal(registry.locale,'ar');
 assert.equal(siteLocales.find(locale=>locale.code==='ar').pages.length,8);
 assert.equal(renderLocaleHtml(page,sourceRoute,'ar'),page);
 assert.equal(renderLocaleDiscovery(read('llms.txt')),read('llms.txt'));
 assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/ar/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'1824fcf05bd3d5a01d0992f6eae6f6d5b26e4a2db07a144d56fa0e12216c238d');
 assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/ar/iphone-handoff/app-store.png',import.meta.url))).digest('hex'),createHash('sha256').update(execFileSync('git',['show','dc93b99:images/ar/iphone-handoff/app-store.png'])).digest('hex'));
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`all nine Arabic controls preserve payload, status and event boundaries through ${scenario}`,async()=>{
 const env=runtime({clipboardFails:scenario!=='api'&&scenario!=='pending',fallbackFails:scenario==='manual'||scenario==='terminal'});
 if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection unavailable');};
 for(const record of records){
  const button=env.query(buttonSelector(record)),status=button.closest('.borrow-ar-card').querySelector('[data-copy-status]');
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
   assert.equal(button.textContent,expected.ui['Successful button label']);assert.equal(status.textContent,expected.ui[record.template==='ar_friend_borrow_record'?'Successful record status':'Successful message status']);
   assert.equal(env.events.length,before+1);
   assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ar_blog_borrow_from_friend',template_id:record.template,tone:record.tone,category:record.category}});
  }else{
   assert.equal(env.events.length,before);assert.equal(env.copied.length,copiesBefore);
   assert.equal(status.textContent,expected.ui[scenario==='manual'?'Manual selection status':'Terminal failure status']);
   if(scenario==='manual'){assert.equal(env.window.getSelection().toString(),record.payload);assert.equal(button.textContent,expected.ui['Selected button label']);}
  }
  env.timers.at(-1)();
  assert.equal(button.textContent,expected.ui[record.template==='ar_friend_borrow_record'?'Initial record label':'Initial message label']);
 }
 assert.equal(env.document.querySelectorAll('textarea').length,0);
});

test('Arabic handoff allowlist forwards only existing metadata keys',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(type,callback)=>listeners.set(type,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'ar_borrow_iphone_handoff',message:'must never be forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'ar_borrow_iphone_handoff'}}]);
});


test('previous borrowing guides and Arabic repayment guide preserve accepted authored bytes',()=>{
 const normalize=html=>normalizeReviewedSpanishRoommateCopy(normalizeReviewedArabicBorrowCopy(normalizeReviewedArabicRoommateCopy(normalizeReviewedGermanRoommateCopy(html))))
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)(?:\?[^" ]*)?/g,'$1?v=approved-cache');
 for(const file of ['de/blog/freunde-um-geld-bitten/index.html','es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html','blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html','ar/blog/how-to-remind-someone-they-owe-you-money-politely/index.html'])
  assert.equal(normalize(normalizeReviewedFriendRequestReaderSource(normalizeReviewedBorrowEsReaderSource(normalizeReviewedBorrowDeReaderSource(file===repaymentArReaderReview.file?normalizeReviewedRepaymentArReaderSource(read(file),file):read(file),file),file),file)),normalize(execFileSync('git',['show',`dc93b99:${file}`],{encoding:'utf8'})),file);
});

// 077 historical reader-layer assertions run after the exact signed top10 inverse.
// scripts/es-top10.test.mjs independently checks the current document and runtime.
const esBorrowBaseline=execFileSync('git',['show','9f9ffa29:'+borrowEsReview.file],{encoding:'utf8'});
const esBorrowReaderRead=file=>normalizeReviewedEsTop10Source(read(file),file);
const esBorrowActive=()=>esBorrowReaderRead(borrowEsReview.file);
test('077 Spanish reader preserves the original data and exact inverse with active UI checks',()=>{
 const active=esBorrowActive();
 assertReviewedBorrowEsReader(active,esBorrowBaseline,esBorrowReaderRead);
 assert.equal(createHash('sha256').update(esBorrowBaseline).digest('hex'),borrowEsReview.before);
 assert.equal(createHash('sha256').update(active).digest('hex'),borrowEsReview.after);
 assert.equal(createHash('sha256').update(esBorrowReaderRead(borrowEsReview.cssFile)).digest('hex'),borrowEsReview.css);
 assert.equal(normalizeReviewedBorrowEsReaderSource(active,borrowEsReview.file),esBorrowBaseline);
 assert.equal(normalizeReviewedBorrowEsReaderSource(active,'unrelated/index.html'),active);
 for(const[current,prior]of borrowEsFragments){assert.equal(active.split(current).length,2);assert.equal(esBorrowBaseline.split(prior).length,2)}
});
test('077 mutations of every original copy, CTA, table value, feedback, metadata and local presentation remain visible',()=>{
 const active=esBorrowActive(),mutants=[];
 assertReviewedBorrowEsReader(active,esBorrowBaseline,esBorrowReaderRead);
 const each=(re,change)=>{for(const m of active.matchAll(re))mutants.push(active.slice(0,m.index)+change(m)+active.slice(m.index+m[0].length))};
 each(/<(?:blockquote|pre) class="template-card__message"[^>]*>[\s\S]*?<\/(?:blockquote|pre)>/g,m=>m[0].replace('>','>changed '));
 each(/<a\b[^>]*>/g,m=>m[0].replace(/href="([^"]*)"/,'href="$1?changed=1"'));
 each(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/g,m=>m[0].replace('>','>changed '));
 each(/(?:data-track-location|data-cta-location|data-iphone-handoff-replaces|data-copy-template|data-copy-text-target|aria-live|headers|data-label|datetime)="[^"]*"/g,m=>m[0].replace('="','="changed-'));
 each(/<meta\b[^>]*>/g,m=>m[0].replace(/(content|charset)="/,'$1="changed '));
 each(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g,m=>m[0].replace('src="','src="/changed'));
 each(/<p\b[^>]*>[\s\S]*?<\/p>/g,m=>m[0].replace('>','>changed '));
 for(let i=0;i<mutants.length;i++){
  const mutant=mutants[i];assert.notEqual(mutant,active,'mutation '+i);
  assert.throws(()=>assertReviewedBorrowEsReader(mutant,esBorrowBaseline,read),undefined,'active DOM mutation '+i);
  assert.equal(normalizeReviewedBorrowEsReaderSource(mutant,borrowEsReview.file),mutant,'inverse must not hide mutation '+i);
 }
 for(const[file,token]of[[borrowEsReview.cssFile,'animation-play-state:paused'],[borrowEsReview.cssFile,'white-space:pre-wrap'],['scripts/reader-borrow-message-es.js','700'],['scripts/borrow-es.js','2200']]){
  const changed=esBorrowReaderRead(file).replace(token,'changed');assert.notEqual(changed,esBorrowReaderRead(file));
  assert.throws(()=>assertReviewedBorrowEsReader(active,esBorrowBaseline,f=>f===file?changed:esBorrowReaderRead(f)),undefined,file+' mutation');
 }
});
function esBorrowRuntime(html,options={}){
 const env=pageRuntime(html,options),remove=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node};
 env.document.querySelectorAll('*').forEach(remove);const create=env.document.createElement;env.document.createElement=tag=>remove(create(tag));
 env.window.getSelection=()=>options.selectionFails?null:({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(read('scripts/borrow-es.js'));return env;
}
test('077 original and active Spanish pages execute all nine unchanged copy actions and fallback states',async()=>{
 const baseline=esBorrowRuntime(esBorrowBaseline),records=baseline.document.querySelectorAll('.borrow-es-card').filter(c=>c.querySelector('button')).map(c=>({
  payload:c.querySelector('.template-card__message').textContent.trim(),
  selector:c.querySelector('button').hasAttribute('data-copy-text-target')?'[data-copy-text-target]':'[data-copy-template="'+c.querySelector('button').getAttribute('data-copy-template')+'"]',
  template:c.querySelector('button').getAttribute('data-copy-template')
 }));assert.equal(records.length,9);
 for(const html of[esBorrowBaseline,esBorrowActive()])for(const scenario of['success','legacy','manual','terminal']){
  const env=esBorrowRuntime(html,{clipboardFails:scenario!=='success',fallbackFails:['manual','terminal'].includes(scenario),selectionFails:scenario==='terminal'});
  for(const record of records){
   const button=env.query(record.selector),status=button.closest('.borrow-es-card').querySelector('[data-copy-status]'),events=env.events.length;
   await env.click(record.selector);assert.equal(button.hasAttribute('aria-busy'),false);
   if(['success','legacy'].includes(scenario)){
    assert.equal(env.copied.at(-1),record.payload);assert.equal(env.events.length,events+1);
    assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'es_blog_como_pedir_dinero_prestado_a_un_amigo',template_id:record.template?'es_friend_borrow_'+record.template.replaceAll('-','_'):'es_friend_borrow_record',tone:record.template?'respectful':'clear',category:record.template?'friend_borrow':'record'}});
    assert.equal(button.textContent,'Copiado');assert.equal(status.textContent,record.template?'Mensaje copiado. Revisa los datos antes de enviarlo.':'Registro copiado.');
   }else{
    assert.equal(env.events.length,events);assert.equal(status.textContent,scenario==='manual'?'Texto seleccionado. Usa la opción de copiar de tu dispositivo.':'No se pudo copiar. Selecciona el mensaje y cópialo manualmente.');
    if(scenario==='manual')assert.equal(env.window.getSelection().toString(),record.payload);
   }
   env.timers.at(-1)();assert.equal(button.textContent,record.template?'Copiar mensaje':'Copiar registro');
  }
  assert.equal(env.document.querySelectorAll('textarea').length,0);
 }
});
test('077/078 opt-in UI owns only fresh local feedback and yields to every user navigation',()=>{
 function fixture({visible=false,foreignFocus=false,now=0}={}){
  const handlers=new Map(),frames=[],scrolls=[],classes=new Set();let observer,clock=now;
  const root={contains:n=>n===button,classList:{add:n=>classes.add(n),remove:n=>classes.delete(n),contains:n=>classes.has(n)}};
  const feedback={textContent:'',isConnected:true,contains:n=>n===feedback,getBoundingClientRect:()=>({width:200,height:40,top:visible?100:820,bottom:visible?140:860}),scrollIntoView:args=>scrolls.push(args)};
  const card={querySelector:()=>feedback};let focusCalls=0;
  const button={closest:()=>card,isConnected:true,focus:args=>{assert.deepEqual(JSON.parse(JSON.stringify(args)),{preventScroll:true});focusCalls++;document.activeElement=button}};
  const document={body:{},activeElement:foreignFocus?{}:card,querySelector:()=>root,addEventListener:(name,fn)=>handlers.set(name,[...(handlers.get(name)||[]),fn])};
  vm.runInNewContext(read('scripts/reader-borrow-message-es.js'),{document,innerHeight:844,performance:{now:()=>clock},requestAnimationFrame:fn=>frames.push(fn),MutationObserver:class{constructor(fn){observer=fn}observe(){}}});
  const emit=(name,event={})=>(handlers.get(name)||[]).forEach(fn=>fn(event));
  const flush=()=>{while(frames.length)frames.shift()()};
  return {document,root,button,feedback,scrolls,classes,focusCalls:()=>focusCalls,tick:value=>clock=value,click:()=>emit('click',{target:{closest:()=>button}}),respond:()=>{feedback.textContent='Registro copiado.';observer([{target:feedback}]);flush()},emit,flush};
 }
 const active=fixture();active.click();assert.equal(active.focusCalls(),1);active.respond();assert.equal(active.scrolls.length,1);assert.equal(active.scrolls[0].behavior,'instant');active.tick(701);active.emit('scroll');assert.equal(active.scrolls.length,1);assert.equal(active.classes.size,0);
 const visible=fixture({visible:true});visible.click();visible.respond();assert.equal(visible.scrolls.length,0);
 const mouse=fixture({foreignFocus:true});mouse.click();assert.equal(mouse.focusCalls(),0);
 const late=fixture();late.click();late.tick(701);late.respond();assert.equal(late.scrolls.length,0);
 for(const [type,event]of[['pointerdown',{}],['wheel',{}],['touchmove',{}],['keydown',{key:'Tab'}],['keydown',{key:'Escape'}],['keydown',{key:'PageDown'}],['focusin',{target:{matches:()=>false}}]]){
  const env=fixture();env.click();env.emit(type,event);env.respond();assert.equal(env.scrolls.length,0,'cancel '+type);
 }
 const duplicate=fixture();duplicate.click();duplicate.click();duplicate.respond();duplicate.emit('scroll');duplicate.flush();duplicate.emit('scroll');duplicate.flush();assert.ok(duplicate.scrolls.length<=2,'no repeated scroll lock');
});

// 087: historical comparisons above still execute their complete prior guards.
// These checks inspect the actual German page and all active dependencies.
test('087 German request reader has an exact, unique, route-bound and Buffer-safe inverse', () => {
 const raw = file => readHistorical(new URL('../' + file, import.meta.url));
 const active = raw(borrowDeReview.file);
 const prior = execFileSync('git', ['show', '9f9ffa29:' + borrowDeReview.file]);
 assert.equal(createHash('sha256').update(prior).digest('hex'), borrowDeReview.before);
 assert.equal(createHash('sha256').update(active).digest('hex'), borrowDeReview.after);
 for (const [current, original] of borrowDeFragments) {
  assert.equal(active.toString().split(current).length, 2, 'unique current fragment');
  assert.equal(prior.toString().split(original).length, 2, 'unique original fragment');
 }
 const restored = normalizeReviewedBorrowDeReaderSource(active, borrowDeReview.file);
 assert.ok(Buffer.isBuffer(restored));
 assert.deepEqual(restored, prior);
 assert.equal(normalizeReviewedBorrowDeReaderSource(active.toString(), borrowDeReview.file), prior.toString());
 assert.strictEqual(normalizeReviewedBorrowDeReaderSource(restored, borrowDeReview.file), restored);
 assert.strictEqual(normalizeReviewedBorrowDeReaderSource(active, 'fr/blog/comment-demander-de-l-argent-a-un-ami/index.html'), active);
 assert.strictEqual(normalizeReviewedBorrowDeReaderSource(active, '../' + borrowDeReview.file), active);
});

test('087 real German DOM preserves every message, hook, schema, table, date, QR and active CSS', () => {
 const raw = file => readHistorical(new URL('../' + file, import.meta.url));
 const active = raw(borrowDeReview.file);
 const prior = execFileSync('git', ['show', '9f9ffa29:' + borrowDeReview.file]);
 assertReviewedBorrowDeReader(active, prior, raw);
 assert.equal(renderLocaleHtml(active.toString(), '/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/', 'de'), active.toString(), 'raw locale generator remains idempotent');
 assert.deepEqual(raw('scripts/borrow-de.js'), execFileSync('git', ['show', '9f9ffa29:scripts/borrow-de.js']), 'original controller stays byte-exact');
});

test('087 source, dependency and duplicate mutations remain observable to both guards', () => {
 const raw = file => readHistorical(new URL('../' + file, import.meta.url));
 const active = raw(borrowDeReview.file).toString();
 const prior = execFileSync('git', ['show', '9f9ffa29:' + borrowDeReview.file], {encoding:'utf8'});
 const unique = (source, needle, replacement) => {
  assert.equal(source.split(needle).length, 2, needle);
  return source.replace(needle, replacement);
 };
 const payload = '<blockquote class="template-card__message">Hey [Name], könntest du mir [Betrag und Währung] für [Anlass] leihen? Ich kann dir das Geld am [Datum] zurückzahlen. Wenn es bei dir gerade nicht passt, verstehe ich das.</blockquote>';
 const mutations = [
  unique(active, payload, payload.replace('verstehe ich das.', 'musst du helfen.')),
  unique(active, 'id="nachricht-1"', 'id="nachricht-falsch"'),
  unique(active, 'href="#nachrichten">Zu den 8 Nachrichten', 'href="#app">Zu den 8 Nachrichten'),
  unique(active, 'headers="bmd-col-3" data-label="Noch zurückzuzahlen">Noch kein erhaltener Betrag.', 'headers="bmd-col-falsch" data-label="Noch zurückzuzahlen">Noch kein erhaltener Betrag.'),
  unique(active, 'data-copy-template="de_friend_borrow_short_ask" data-tone="respectful"', 'data-copy-template="de_friend_borrow_short_ask" data-tone="aggressive"'),
  unique(active, 'datetime="2026-10-31"', 'datetime="2026-11-01"'),
  active + borrowDeFragments[0][0],
 ];
 for (const changed of mutations) {
  assert.throws(() => assertReviewedBorrowDeReader(changed, prior, raw));
  assert.notEqual(normalizeReviewedBorrowDeReaderSource(changed, borrowDeReview.file), prior);
 }
 const assets = [
  ['scripts/borrow-de.js', 'root.addEventListener("click", async function (event)', 'root.addEventListener("keyup", async function (event)'],
  ['scripts/borrow-de.js', 'return legacyCopy(text);', 'return true;'],
  ['scripts/borrow-de.js', 'page: "de_blog_freunde_um_geld_bitten"', 'page: "wrong_page"'],
  [borrowDeReview.cssFile, '.reader-borrow-message-de .bmes-feedback-space{grid-column:1;grid-row:1/span 2;grid-template-rows:subgrid;pointer-events:none}', '.reader-borrow-message-de .bmes-feedback-space{display:none}'],
 ];
 for (const [file, needle, replacement] of assets) {
  const changed = Buffer.from(unique(raw(file).toString(), needle, replacement));
  assert.throws(() => assertReviewedBorrowDeReader(active, prior, candidate => candidate === file ? changed : raw(candidate)), file);
 }
});

//093 only: historical source restoration above never supplies the DOM or
//controller for these independent current-document checks.
const repaymentReaderRaw=()=>read(repaymentArReaderReview.file);
const repaymentReaderOriginal=execFileSync('git',['show','9f9ffa29:'+repaymentArReaderReview.file],{encoding:'utf8',maxBuffer:10*1024*1024});
const repaymentReaderRead=file=>readHistorical(new URL('../'+file,import.meta.url));
const repaymentReaderFixture=JSON.parse(read('tests/fixtures/arabic-repayment-copy.json'));
const repaymentReaderRecords=[...repaymentReaderFixture.messages,{template:'ar_repayment_record',tone:'neutral',payload:repaymentReaderFixture.record}];
test('093 exact inverse is unique, path-bound, SHA-bound, Buffer-safe and idempotent; unreviewed edits stay observable',()=>{
 const raw=repaymentReaderRaw(),file=repaymentArReaderReview.file;
 assertRepaymentArReaderPins(raw,repaymentReaderOriginal,repaymentReaderRead);
 assert.equal(normalizeReviewedRepaymentArReaderSource(raw,file),repaymentReaderOriginal);
 assert.equal(normalizeReviewedRepaymentArReaderSource(repaymentReaderOriginal,file),repaymentReaderOriginal);
 assert.equal(normalizeReviewedRepaymentArReaderSource(normalizeReviewedRepaymentArReaderSource(raw,file),file),repaymentReaderOriginal);
 const buffer=normalizeReviewedRepaymentArReaderSource(Buffer.from(raw),file);assert(Buffer.isBuffer(buffer));assert.equal(buffer.toString(),repaymentReaderOriginal);
 assert.equal(normalizeReviewedRepaymentArReaderSource(raw,'other/'+file),raw);
 for(const[current]of repaymentArReaderFragments){assert.equal(raw.split(current).length-1,1);for(const replacement of[current+'\n<!-- unreviewed093 -->',current+current]){const mutated=raw.replace(current,replacement);assert.equal(normalizeReviewedRepaymentArReaderSource(mutated,file),mutated);assert.notEqual(normalizeReviewedRepaymentArReaderSource(mutated,file),repaymentReaderOriginal);assert.throws(()=>assertRepaymentArReaderPins(mutated,repaymentReaderOriginal,repaymentReaderRead))}}
});
test('093 actual reader retains all source text, metadata, original bdi, tables, hooks, 11 payloads, QR, scripts and raw locale idempotence',()=>{
 const raw=repaymentReaderRaw();assertRepaymentArReaderSemantics(raw,repaymentReaderOriginal,repaymentReaderRead);
 assert.equal(renderLocaleHtml(raw,'/blog/how-to-remind-someone-they-owe-you-money-politely/','ar'),raw);
 assert.equal(repaymentReaderRead('scripts/repayment-ar.js').toString(),execFileSync('git',['show','9f9ffa29:scripts/repayment-ar.js'],{encoding:'utf8'}));
});
test('093 independent active guards reject precise payload, metadata, event, script, QR, table, live-region and ownership mutations',()=>{
 const raw=repaymentReaderRaw(),mutate=(from,to)=>{assert.equal(raw.split(from).length-1,1,from);return raw.replace(from,to)};
 const title=raw.match(/<title>[\s\S]*?<\/title>/)[0];
 const firstPayload='<blockquote class="template-card__message">'+repaymentReaderRecords[0].payload+'</blockquote>';
 const firstButton=raw.match(/<button class="copy-button"[^>]*data-copy-template="ar_repayment_first_reminder"[^>]*>[\s\S]*?<\/button>/)[0];
 const status='<p class="repayment-ar-copy-status" role="status" aria-live="polite" data-copy-status data-copy-feedback></p>';
 const changes=[
  [title,title.replace('</title>',' changed</title>')],
  ['<html lang="ar" dir="rtl">','<html lang="ar" dir="ltr">'],
  ['data-copy-template="ar_repayment_first_reminder"','data-copy-template="ar_repayment_wrong"'],
  ['data-template-id="ar_repayment_record"','data-template-id="ar_repayment_other"'],
  [firstPayload,firstPayload.replace('؟','!')],
  ['<pre class="template-card__message">'+repaymentReaderFixture.record,'<pre class="template-card__message">'+repaymentReaderFixture.record.replace('\n',' ')],
  ['id="rma-col-3"','id="rma-missing-col"'],
  ['data-reader-ar-copy-feedback','data-reader-ar-unrelated'],
  ['src="/scripts/repayment-ar.js?v=20261031-1"','src="/scripts/repayment-ar.js?v=unreviewed"'],
  ['data-track-location="ar_repayment_iphone_handoff"','data-track-location="unreviewed"'],
  ['data-iphone-handoff-replaces="ar-repayment-app-download"','data-iphone-handoff-replaces="wrong-store"'],
  ['data-copy-record','data-copy-not-record'],
  [firstButton+status,(firstButton+status).replace('aria-live="polite"','aria-live="off"')],
 ];
 for(const[from,to]of changes){const mutated=mutate(from,to);assert.throws(()=>assertRepaymentArReaderSemantics(mutated,repaymentReaderOriginal,repaymentReaderRead),from);assert.notEqual(normalizeReviewedRepaymentArReaderSource(mutated,repaymentArReaderReview.file),repaymentReaderOriginal)}
 for(const file of[repaymentArReaderReview.cssFile,'scripts/repayment-ar.js','scripts/reader-repayment-message-ar.js','tests/fixtures/arabic-repayment-copy.json']){const changed=f=>f===file?Buffer.concat([repaymentReaderRead(f),Buffer.from('\n/* unreviewed mutation */')]):repaymentReaderRead(f);assert.throws(()=>assertRepaymentArReaderPins(raw,repaymentReaderOriginal,changed),file)}
 const controller=repaymentReaderRead('scripts/repayment-ar.js').toString(),binding='root.addEventListener("click", async function (event) {';assert.equal(controller.split(binding).length-1,1);const altered=f=>f==='scripts/repayment-ar.js'?Buffer.from(controller.replace(binding,'root.addEventListener("mouseover", async function (event) {')):repaymentReaderRead(f);assert.throws(()=>assertRepaymentArReaderSemantics(raw,repaymentReaderOriginal,altered));
});
function repaymentReaderRuntime(html,options){
 const env=pageRuntime(html,options),remove=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n};env.document.querySelectorAll('*').forEach(remove);const create=env.document.createElement;env.document.createElement=tag=>remove(create(tag));env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});env.run(read('scripts/repayment-ar.js'));return env;
}
test('093 actual and 9f controllers preserve all eleven exact API, fallback, manual and terminal outcomes and original analytics',async()=>{
 for(const html of[repaymentReaderOriginal,repaymentReaderRaw()])for(const scenario of['api','fallback','manual','terminal']){
  const env=repaymentReaderRuntime(html,{clipboardFails:scenario!=='api',fallbackFails:['manual','terminal'].includes(scenario)});
  if(scenario==='terminal')env.document.createRange=()=>{throw Error('Local selection unavailable')};
  for(const record of repaymentReaderRecords){const selector=`[data-copy-template="${record.template}"]`,button=env.query(selector),status=button.closest('.repayment-ar-card').querySelector('[data-copy-status]'),n=env.events.length,copies=env.copied.length;button.focus();await env.click(selector);assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);const success=['api','fallback'].includes(scenario);assert.equal(status.textContent,repaymentReaderFixture.ui[success?'Successful live status':scenario==='manual'?'Manual selection status':'Terminal failure status']);assert.equal(env.events.length,n+(success?1:0));assert.equal(env.copied.length,copies+(success?1:0));if(success){assert.equal(env.copied.at(-1),record.payload);assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ar_repayment_messages',template_id:record.template,tone:record.tone,category:'repayment'}})}else if(scenario==='manual')assert.equal(env.window.getSelection().toString(),record.payload);assert.equal(env.document.querySelectorAll('textarea').length,0)}
 }
});
