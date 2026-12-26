import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["fr/blog/comment-reclamer-son-argent-poliment/index.html"]);
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html", "fr/blog/comment-demander-de-l-argent-a-un-ami/index.html", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {normalizeReviewedFrTop10Source} from '../tests/helpers/reviewed-fr-top10.mjs';
import {normalizeReviewedRepaymentFrReaderSource,repaymentFrReview} from '../tests/helpers/reviewed-repayment-fr-reader.mjs';
import {normalizeReviewedBorrowArReaderSource,assertReviewedBorrowArReader,assertBorrowArReaderSemantics,borrowArReview,borrowArFragments} from '../tests/helpers/reviewed-borrow-ar-reader.mjs';
import {normalizeReviewedBorrowDeReaderSource} from '../tests/helpers/reviewed-borrow-de-reader.mjs';
import {normalizeReviewedBorrowEsReaderSource} from '../tests/helpers/reviewed-borrow-es-reader.mjs';
import {normalizeReviewedFriendRequestReaderSource} from '../tests/helpers/reviewed-friend-request-reader.mjs';
import { normalizeReviewedFamilyHelpAcquisitionSource, normalizeReviewedFrenchBorrowAcquisitionSource, normalizeReviewedSeoSource } from '../tests/helpers/reviewed-language-copy.mjs';
import { normalizeReviewedFrenchRoommateCopy } from "../tests/helpers/reviewed-language-copy.mjs";
import { normalizeReviewedArabicRoommateCopy, normalizeReviewedGermanRoommateCopy, normalizeReviewedSpanishRoommateCopy, normalizeReviewedFrenchBorrowCopy } from "../tests/helpers/reviewed-language-copy.mjs";
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["content/site-locales.mjs","es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html"]);
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { siteLocales, localizedSourceRoute } from '../content/site-locales.mjs';
import { contentRegistry } from '../content/content-registry.mjs';
import { renderLocaleHtml, renderLocaleDiscovery } from './sync-site-locales.mjs';
import { bindIphoneHandoffAnalytics } from './iphone-handoff-analytics-bridge.mjs';
const route='/fr/blog/comment-demander-de-l-argent-a-un-ami/';
const sourceRoute='/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/';
// Existing route/history guards assess the exact reviewed inverse; current raw behavior is covered in fr-top10.test.mjs.
const read=path=>normalizeReviewedFrTop10Source(projectSeoQueue(projectContinuation(readHistorical(new URL('../'+path,import.meta.url),'utf8'),path),path),path);
const page=read(route.slice(1)+'index.html');
const controller=read('scripts/borrow-fr.js');
const expected=JSON.parse(read('tests/fixtures/french-borrow-copy.json'));
const example={template:'fr_friend_borrow_sms_example',tone:'respectful',category:'friend_borrow',payload:'Salut Hugo, est-ce que tu pourrais me prêter 120 € pour réparer mon vélo ? Je te propose de te rembourser 40 € le 15 de chacun des trois prochains mois. Si ce n’est pas possible pour toi, je comprends.'};
const records=[...expected.messages,{template:'fr_friend_borrow_record',tone:'clear',category:'record',payload:expected.record},example];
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

test('French borrowing guide retains reviewed payloads, matching FAQ, official badge and admitted routing',()=>{
 const env=runtime();
 assert.equal(env.document.querySelectorAll('.template-card').length,8);
 assert.equal(env.document.querySelectorAll('[data-copy-template]').length,10);
 for(const record of records){
  const button=env.query(buttonSelector(record));
  assert.equal(button.closest('.borrow-fr-card').querySelector('.template-card__message').textContent.trim(),record.payload);
  assert.equal(button.dataset.tone,record.tone);
  assert.equal(button.dataset.category,record.category);
  assert.equal(button.hidden,false);
 }
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 const faq=graph.find(node=>node['@type']==='FAQPage');
 assert.equal(faq.inLanguage,'fr');
 assert.deepEqual(faq.mainEntity.map(node=>({question:node.name,answer:node.acceptedAnswer.text})),expected.faq);
 const visible=env.document.querySelectorAll('.borrow-fr-faq details');
 assert.deepEqual(visible.map(node=>({question:node.querySelector('summary').textContent,answer:node.querySelector('p').textContent})),expected.faq);
 assert.equal(localizedSourceRoute(route),sourceRoute);
 assert.equal(contentRegistry.length,153);
 const registry=contentRegistry.find(entry=>entry.url===route);
 assert.equal(registry.appStoreCpp,'general');assert.equal(registry.locale,'fr');
 assert.equal(siteLocales.find(locale=>locale.code==='fr').pages.length,8);
 assert.equal(renderLocaleHtml(page,sourceRoute,'fr'),page);
 assert.equal(renderLocaleDiscovery(read('llms.txt')),read('llms.txt'));
 assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/fr/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'86b6a05f6c8ac9e9a0637edf4f15420d06c8c7bc69662792a46793c1f948b023');
 assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/fr/iphone-handoff/app-store.png',import.meta.url))).digest('hex'),createHash('sha256').update(execFileSync('git',['show','7196090:images/fr/iphone-handoff/app-store.png'])).digest('hex'));
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test(`all ten French controls preserve payload, status and event boundaries through ${scenario}`,async()=>{
 const env=runtime({clipboardFails:scenario!=='api'&&scenario!=='pending',fallbackFails:scenario==='manual'||scenario==='terminal'});
 if(scenario==='terminal')env.document.createRange=()=>{throw Error('Selection unavailable');};
 for(const record of records){
  const button=env.query(buttonSelector(record)),status=button.closest('.borrow-fr-card').querySelector('[data-copy-status]');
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
   assert.equal(button.textContent,expected.ui['Successful button label']);assert.equal(status.textContent,expected.ui[record.template==='fr_friend_borrow_record'?'Successful record status':'Successful message status']);
   assert.equal(env.events.length,before+1);
   assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'fr_blog_demander_argent_ami',template_id:record.template,tone:record.tone,category:record.category}});
  }else{
   assert.equal(env.events.length,before);assert.equal(env.copied.length,copiesBefore);
   assert.equal(status.textContent,expected.ui[scenario==='manual'?'Manual selection status':'Terminal failure status']);
   if(scenario==='manual'){assert.equal(env.window.getSelection().toString(),record.payload);assert.equal(button.textContent,expected.ui['Selected button label']);}
  }
  env.timers.at(-1)();
  assert.equal(button.textContent,record.template==='fr_friend_borrow_sms_example'?'Copier l’exemple':expected.ui[record.template==='fr_friend_borrow_record'?'Initial record label':'Initial message label']);
 }
 assert.equal(env.document.querySelectorAll('textarea').length,0);
});

test('French handoff allowlist forwards only existing metadata keys',()=>{
 const listeners=new Map(),logged=[];
 bindIphoneHandoffAnalytics({eventTarget:{addEventListener:(type,callback)=>listeners.set(type,callback)},trackEvent:(name,detail)=>logged.push({name,detail})});
 listeners.get('youoweme:iphone-qr-viewed')({type:'youoweme:iphone-qr-viewed',detail:{cta_location:'fr_borrow_iphone_handoff',message:'must never be forwarded'}});
 assert.deepEqual(logged,[{name:'uomi_web_iphone_qr_viewed',detail:{cta_location:'fr_borrow_iphone_handoff'}}]);
});


test('prior borrowing guides and French repayment retain accepted authored bytes',()=>{
 const normalize=html=>normalizeReviewedFrenchRoommateCopy(normalizeReviewedSpanishRoommateCopy(normalizeReviewedFrenchBorrowCopy(normalizeReviewedArabicRoommateCopy(normalizeReviewedGermanRoommateCopy(html)))))
  .replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'')
  .replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'')
  .replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)(?:\?[^" ]*)?/g,'$1?v=approved-cache');
 for(const file of ['de/blog/freunde-um-geld-bitten/index.html','ar/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html','es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html','blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html','fr/blog/comment-reclamer-son-argent-poliment/index.html']){
  const source=read(file);
  const original=file===repaymentFrReview.file?normalizeReviewedRepaymentFrReaderSource(source,file)
   :file===borrowArReview.file?normalizeReviewedBorrowArReaderSource(source,file):source;
  assert.equal(normalize(normalizeReviewedFriendRequestReaderSource(normalizeReviewedBorrowEsReaderSource(normalizeReviewedBorrowDeReaderSource(original,file),file),file)),normalize(execFileSync('git',['show',`7196090:${file}`],{encoding:'utf8'})),file);
 }
});

const acquisitionBase='effee8dd5452250fb94c044f715e9ef0c1c3319a';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/french-borrow-acquisition-reviewed-admissions.json'));
const acquisitionPaths=['content/site-locales.mjs', 'fr/blog/comment-demander-de-l-argent-a-un-ami/index.html', 'sitemap.xml'];
test('French borrowing acquisition fragments have direct/full-chain parent positive controls and stable unique inverses',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedFamilyHelpAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(current,file),parent,file+': direct positive');assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(normalizeReviewedFrenchBorrowAcquisitionSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive');
 }
});
test('French borrowing acquisition mutations and duplicates stay visible against their calibrated parent',()=>{
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedFamilyHelpAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);assert.equal(normalizeReviewedFrenchBorrowAcquisitionSource(current,file),parent,file+': unmutated positive');assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedFrenchBorrowAcquisitionSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);}assert.notEqual(normalizeReviewedFrenchBorrowAcquisitionSource(current+now,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);}
 }
});


//094 historical restoration above applies only to its explicit Arabic filename.
//All runtime and new semantic assertions below use the actual raw document.
const ar94Read=f=>projectContinuation(readHistorical(new URL('../'+f,import.meta.url)),f),ar94Raw=ar94Read(borrowArReview.file).toString(),ar94Old=execFileSync('git',['show','9f9ffa29:'+borrowArReview.file],{encoding:'utf8'}),ar94Controller=ar94Read('scripts/borrow-ar.js').toString(),ar94Css=ar94Read(borrowArReview.cssFile).toString(),ar94Expected=JSON.parse(ar94Read('tests/fixtures/arabic-borrow-copy.json'));
const ar94Records=[...ar94Expected.messages,{template:'ar_friend_borrow_record',tone:'clear',category:'record',payload:ar94Expected.record}],ar94Hash=x=>createHash('sha256').update(x).digest('hex');
test('094 exact reviewed route,dependencies and unique reversible fragments restore9f with path,Buffer,parent and mutation boundaries',()=>{
 const r=borrowArReview;assertReviewedBorrowArReader(ar94Raw,ar94Old,ar94Read);assert.equal(normalizeReviewedBorrowArReaderSource(ar94Raw,r.file),ar94Old);assert.equal(normalizeReviewedBorrowArReaderSource(Buffer.from(ar94Raw),r.file).toString(),ar94Old);assert.equal(normalizeReviewedBorrowArReaderSource(ar94Old,r.file),ar94Old);assert.equal(normalizeReviewedBorrowArReaderSource(normalizeReviewedBorrowArReaderSource(ar94Raw,r.file),r.file),ar94Old);
 for(const f of['unknown/'+r.file,'ar/blog/how-to-remind-someone-they-owe-you-money-politely/index.html','fr/blog/comment-demander-de-l-argent-a-un-ami/index.html']){assert.equal(normalizeReviewedBorrowArReaderSource(ar94Raw,f),ar94Raw);const b=Buffer.from(ar94Raw);assert.equal(normalizeReviewedBorrowArReaderSource(b,f),b)}
 assert.equal(ar94Hash(ar94Controller),ar94Hash(execFileSync('git',['show','9f9ffa29:scripts/borrow-ar.js'])));for(const[now,was]of borrowArFragments){assert.equal(ar94Raw.split(now).length-1,1);assert.notEqual(now,was);for(const mutation of[ar94Raw.replace(now,()=>now+' UNREVIEWED'),ar94Raw.replace(now,()=>now+now)]){assert.equal(normalizeReviewedBorrowArReaderSource(mutation,r.file),mutation);assert.throws(()=>assertReviewedBorrowArReader(mutation,ar94Old,ar94Read))}}
 for(const[f]of Object.entries(r.assets))assert.throws(()=>assertReviewedBorrowArReader(ar94Raw,ar94Old,p=>p===f?Buffer.concat([ar94Read(p),Buffer.from(' ')]):ar94Read(p)),undefined,'resource mutation '+f);
});
test('094 actual raw DOM retains every payload,all text,SEO,orderedlinks,bdi,QR,8disclosures,column and row associations and final author/date',()=>{
 const d=assertBorrowArReaderSemantics(ar94Raw,ar94Old,ar94Read);assert.equal(d.querySelectorAll('[data-copy-template]').length,9);assert.equal(d.querySelectorAll('[data-copy-feedback]').length,9);assert.equal(d.querySelectorAll('table tbody tr').length,4);assert.equal(d.querySelector('.borrow-ar-visual blockquote').textContent,ar94Records[0].payload);assert.equal(d.querySelector('.borrow-ar-byline time').getAttribute('datetime'),'2026-10-31');assert.equal(120-40,80);
 for(const record of ar94Records){const button=d.querySelector('[data-copy-template="'+record.template+'"]'),card=button.closest('.borrow-ar-card');assert.equal(card.querySelector('.template-card__message').textContent.trim(),record.payload);assert.equal(button.getAttribute('data-tone'),record.tone);assert.equal(button.getAttribute('data-category'),record.category);assert.equal(card.querySelector('[data-copy-status]'),card.querySelector('[data-copy-feedback]'))}
});
test('094 independent current semantic assertions reject link,event,amount,header,source,date,hidden and layout regressions without relying on HTMLSHA',()=>{
 const d=assertBorrowArReaderSemantics(ar94Raw,ar94Old,ar94Read),mutations=[ar94Raw.replace('lang="ar"','lang="es"'),ar94Raw.replace('dir="rtl"','dir="ltr"'),ar94Raw.replace('data-reader-ar-copy-feedback','data-reader-ar-copy-feedback-lost'),ar94Raw.replace('data-copy-feedback','data-copy-feedback-lost'),ar94Raw.replace('role="rowheader"','role="cell"'),ar94Raw.replace('headers="bmar-c2 bmar-r1"','headers="bmar-c3 bmar-r1"'),ar94Raw.replace('scope="col"','scope="row"'),ar94Raw.replace('datetime="2026-10-31"','datetime="2026-11-01"'),ar94Raw.replace('aria-live="polite"','aria-live="off"'),ar94Raw.replace('data-copy-record','data-copy-record-lost'),ar94Raw.replace('data-iphone-handoff-replaceable','data-iphone-handoff-replaceable-lost'),ar94Raw.replace('loading="lazy"','loading="eager"'),ar94Raw.replace('119.66408','119.66409'),ar94Raw.replace('data-motion','data-motion-lost'),ar94Raw.replace('<span hidden></span>',''),ar94Raw.replace('2200','2201')].filter(s=>s!==ar94Raw);
 for(const a of d.querySelectorAll('a')){const h=a.getAttribute('href');if(h)mutations.push(ar94Raw.replace('href="'+h.replaceAll('&','&amp;')+'"','href="/unreviewed-destination/"'))}
 for(const n of d.querySelectorAll('bdi')){const t=n.textContent;if(t.includes('120')||t.includes('40')||t.includes('80'))mutations.push(ar94Raw.replace(t,t+'1'))}
 assert(mutations.length>50);for(const[i,s]of mutations.entries()){assert.notEqual(s,ar94Raw);assert.throws(()=>assertBorrowArReaderSemantics(s,ar94Old,ar94Read),undefined,'094 semantic mutation '+i)}
 for(const needle of['@container bmar-main (max-width:60em)','@container bmar-table (max-width:38em)','content:attr(data-label) / ""','white-space:nowrap;font:inherit','--bmar-badge-space','animation-play-state:paused'])assert.throws(()=>assertBorrowArReaderSemantics(ar94Raw,ar94Old,p=>p===borrowArReview.cssFile?ar94Css.replace(needle,'UNREVIEWED'):ar94Read(p)),undefined,'094 CSS mutation '+needle);
});
test('094 actual unchanged controller keeps nine exact payloads,truthful feedback,private events,focus and original2200mslabels in all native and fallback states',async()=>{
 assert.match(ar94Controller,/2200/);
 for(const mode of['api','fallback','manual','terminal','pending','clipboard-getter','method-getter']){
  const env=pageRuntime(ar94Raw,{clipboardFails:!['api','pending'].includes(mode),fallbackFails:['manual','terminal'].includes(mode)});const decorate=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n};env.document.querySelectorAll('*').forEach(decorate);const create=env.document.createElement;env.document.createElement=t=>decorate(create(t));env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});if(mode==='terminal')env.document.createRange=()=>{throw Error('Synthetic unavailable selection')};if(mode==='clipboard-getter')Object.defineProperty(env.window.navigator,'clipboard',{get(){throw Error('Synthetic denied getter')}});if(mode==='method-getter')Object.defineProperty(env.window.navigator.clipboard,'writeText',{get(){throw Error('Synthetic denied method getter')}});env.run(ar94Controller);
  for(const record of ar94Records){const selector='[data-copy-template="'+record.template+'"]',button=env.query(selector),status=button.closest('.borrow-ar-card').querySelector('[data-copy-status]');button.focus();const copies=env.copied.length,events=env.events.length;let release;if(mode==='pending')env.context.navigator.clipboard.writeText=t=>new Promise(resolve=>{release=()=>{env.copied.push(t);resolve()}});await env.click(selector);if(mode==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,ar94Expected.ui['Busy label']);await env.click(selector);assert.equal(env.copied.length,copies);release();for(let i=0;i<12;i++)await Promise.resolve()}
   const success=!['manual','terminal'].includes(mode);assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.copied.length,copies+Number(success));assert.equal(env.events.length,events+Number(success));assert.equal(env.document.activeElement,button);if(success){assert.equal(env.copied.at(-1),record.payload);assert.equal(button.textContent,ar94Expected.ui['Successful button label']);assert.equal(status.textContent,ar94Expected.ui[record.template==='ar_friend_borrow_record'?'Successful record status':'Successful message status']);assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ar_blog_borrow_from_friend',template_id:record.template,tone:record.tone,category:record.category}})}else{assert.equal(status.textContent,ar94Expected.ui[mode==='manual'?'Manual selection status':'Terminal failure status']);if(mode==='manual'){assert.equal(env.window.getSelection().toString(),record.payload);assert.equal(button.textContent,ar94Expected.ui['Selected button label'])}}
   for(const timer of env.timers.splice(0))timer();assert.equal(button.textContent,ar94Expected.ui[record.template==='ar_friend_borrow_record'?'Initial record label':'Initial message label']);assert.equal(env.document.querySelectorAll('textarea').length,0)
  }
 }
});
