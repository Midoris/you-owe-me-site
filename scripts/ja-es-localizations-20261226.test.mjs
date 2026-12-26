import { beforeStoreAge } from '../tests/helpers/store-age-history.mjs';
import {beforeHomeRefresh} from '../tests/helpers/home-locales-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["es/herramientas/calculadora-de-gastos-compartidos/index.html", "es/blog/como-pedir-que-te-devuelvan-dinero/index.html", "tools/index.html", "find/index.html", "solutions/roommate-expense-tracker/index.html", "es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html"]);
import {readSeoDateHistoricalConfiguration} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["sitemap.xml", "content/content-registry.mjs", "content/site-locales.mjs", "tools/personal-loan-payment-tracker/index.html"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import {siteLocales,completedCounterparts,localizedRegistryEntries,localizedSourceRoute,localeAssetVersion} from '../content/site-locales.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import fs from 'node:fs';
import {contentRegistry} from '../content/content-registry.mjs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {sevenLocaleReview,normalizeReviewedSevenLocaleSource,beforeSevenLocaleConfiguration} from '../tests/helpers/reviewed-ja-es-localizations-20261226.mjs';
import {createHistoricalReader,projectHistoricalRead,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs';

const source='/tools/personal-loan-payment-tracker/';
function fixture(lang,links){return `<!doctype html><html lang="${lang}"><head><link rel="canonical" href="https://you-owe-me.com/" /></head><body><nav id="nav"><ul class="links"></ul></nav><article>${links}</article><div id="copyright"><ul></ul></div></body></html>`;}
for(const code of ['ja','es'])test(`${code} manual tracker renderer preserves the exact two English import anchors and localizes every other ordinary completed target`,()=>{
  const locale=siteLocales.find(l=>l.code===code),target=locale.pages.find(p=>p.en===source),marker=code==='ja'?`（${locale.shared.englishFallback}）`:` (${locale.shared.englishFallback})`;
  const hashes=['','#import-loan-history','#loan-import-guide','#plpt-app','#import-loan-history-extra','#IMPORT-LOAN-HISTORY','#loan-import-guide-extra'];
  const links=hashes.map((hash,index)=>`<a id="case-${index}" href="${source}${hash}">TOKEN${marker}</a>`).join('')+`<a id="explicit-en" href="${source}" lang="en">TOKEN${marker}</a>`;
  const html=renderLocaleHtml(fixture(code,links),source,code),doc=parseStaticPage(html);
  for(const [index,hash]of hashes.entries()){
    const anchor=doc.querySelector('#case-'+index),keep=['#import-loan-history','#loan-import-guide'].includes(hash);
    assert.equal(anchor.getAttribute('href'),(keep?source:target[code])+hash);
    assert.equal(anchor.textContent,'TOKEN'+(keep?marker:''));
  }
  assert.equal(doc.querySelector('#explicit-en').getAttribute('href'),source);
  assert.equal(doc.querySelector('#explicit-en').textContent,'TOKEN'+marker);
  assert.equal(renderLocaleHtml(html,source,code),html,'renderer idempotence');
});
test('import-anchor exception never extends to other locale codes or to another completed source',()=>{
  const es=siteLocales.find(l=>l.code==='es'),locale={...es,code:'zz',label:'ZZ',pages:es.pages.map(p=>({...p,zz:p.es.replace('/es/','/zz/')}))};
  const locales=siteLocales.filter(l=>l.code!=='zz').concat(locale);
  const html=renderLocaleHtml(fixture('zz',`<a id="a" href="${source}#import-loan-history">TOKEN</a>`),source,'zz',locales);
  assert.equal(parseStaticPage(html).querySelector('#a').getAttribute('href'),'/zz/herramientas/registro-de-pagos-de-prestamos-personales/#import-loan-history');
  for(const code of ['ja','es']){
    const target=siteLocales.find(l=>l.code===code).pages.find(p=>p.en==='/solutions/personal-loan-repayment-tracker/');
    const rendered=renderLocaleHtml(fixture(code,`<a id="a" href="${target.en}#import-loan-history">TOKEN</a>`),target.en,code);
    assert.equal(parseStaticPage(rendered).querySelector('#a').getAttribute('href'),target[code]+'#import-loan-history');
  }
  assert.throws(()=>renderLocaleHtml(fixture('unknown',''),source,'unknown'),/Unreviewed locale counterpart/);
});
for(const code of ['ja','es'])test(`${code} additions have reciprocal exact alternate/switch families and collapsed discovery with every completed page`,()=>{
  const locale=siteLocales.find(l=>l.code===code);
  for(const page of locale.pages.filter(p=>p.complete)){
    const html=renderLocaleHtml(fixture(code,''),page.en,code),doc=parseStaticPage(html);
    const family=completedCounterparts(page.en).map(p=>({hreflang:p.code,href:'https://you-owe-me.com'+p.route})).concat({hreflang:'x-default',href:'https://you-owe-me.com'+page.en});
    assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(n=>({hreflang:n.getAttribute('hreflang'),href:n.getAttribute('href')})),family);
    const nav=doc.querySelector('nav[class="'+locale.sectionClass+'"]');
    assert.ok(nav);assert.equal(nav.parentNode.tagName,'details');assert.equal(nav.parentNode.hasAttribute('open'),false);
    assert.deepEqual(nav.querySelectorAll('a').map(a=>a.getAttribute('href')),locale.pages.filter(p=>p.complete).map(p=>p[code]));
    assert.equal(nav.querySelectorAll('[aria-current="page"]').length,1);
    assert.equal(nav.querySelector('[aria-current="page"]').getAttribute('href'),page[code]);
    assert.equal(doc.querySelector('.site-language-switch').querySelectorAll('a').filter(a=>a.getAttribute('aria-current')==='page').length,1);
  }
});
for(const code of ['ja','es'])test(`${code} semantic footer receives the exact switch while original div remains equivalent and arbitrary elements stay unsupported`,()=>{
  const source='/features/',base=fixture(code,'TOKEN');
  const div=renderLocaleHtml(base,source,code),footer=renderLocaleHtml(base.replace('<div id="copyright">','<footer id="copyright">').replace('</ul></div>','</ul></footer>'),source,code);
  assert.equal(footer.replace('<footer id="copyright">','<div id="copyright">').replace('</ul></footer>','</ul></div>'),div);
  const doc=parseStaticPage(footer),switcher=doc.querySelector('.site-language-switch');assert.ok(switcher);
  assert.deepEqual(switcher.querySelectorAll('a').map(a=>({href:a.getAttribute('href'),hreflang:a.getAttribute('hreflang')})),completedCounterparts(source).map(c=>({href:c.route,hreflang:c.code})));
  assert.equal(switcher.querySelectorAll('[aria-current="page"]').length,1);
  const aside=renderLocaleHtml(base.replace('<div id="copyright">','<aside id="copyright">').replace('</ul></div>','</ul></aside>'),source,code);
  assert.equal(parseStaticPage(aside).querySelector('.site-language-switch'),null);
});
for(const code of ['ja','es'])test(`${code} accessible English-fallback cleanup is exact for completed native links and preserves unknown, English, importer and case variants`,()=>{
 const locale=siteLocales.find(l=>l.code===code),native=locale.pages.find(p=>p.en==='/features/')[code],marker=code==='ja'?'（'+locale.shared.englishFallback+'）':' ('+locale.shared.englishFallback+')';
 const cases=[
  ['native',native,false,true],['native-hash',native+'#balance-sync',false,true],['native-query',native+'?view=1#balance-sync',false,true],
  ['mapped','/features/#balance-sync',false,true],['unknown','/'+code+'/unknown/',false,false],['case',native.toUpperCase(),false,false],
  ['explicit-native',native,true,false],['explicit-source','/features/',true,false],
  ['import','/tools/personal-loan-payment-tracker/#import-loan-history',false,false],['guide','/tools/personal-loan-payment-tracker/#loan-import-guide',false,false],
 ];
 const input=cases.map(([id,href,english])=>`<a id="${id}" href="${href}"${english?' lang="en"':''} aria-label="TOKEN${marker}">TOKEN${marker}</a>`).join('');
 const doc=parseStaticPage(renderLocaleHtml(fixture(code,input),'/features/',code));
 for(const[id,,english,cleaned]of cases){const anchor=doc.querySelector('#'+id);assert.equal(anchor.getAttribute('aria-label'),'TOKEN'+(cleaned?'':marker),id);if(english)assert.equal(anchor.getAttribute('lang'),'en');}
 const wrongMarker=marker.replace(locale.shared.englishFallback,locale.shared.englishFallback+'X'),wrong=parseStaticPage(renderLocaleHtml(fixture(code,`<a id="wrong-marker" href="${native}" aria-label="TOKEN${wrongMarker}">TOKEN</a>`),'/features/',code));assert.equal(wrong.querySelector('#wrong-marker').getAttribute('aria-label'),'TOKEN'+wrongMarker);
 const zz={...locale,code:'zz',label:'ZZ',pages:locale.pages.map(p=>({...p,zz:p[code].replace('/'+code+'/','/zz/')}))},other=siteLocales.concat(zz),unknown=parseStaticPage(renderLocaleHtml(fixture('zz',`<a id="other-locale" href="${native.replace('/'+code+'/','/zz/')}" aria-label="TOKEN${marker}">TOKEN</a>`),'/features/','zz',other));assert.equal(unknown.querySelector('#other-locale').getAttribute('aria-label'),'TOKEN'+marker);
});
test('all 23 actual JA/ES documents including hidden mobile anchors have no stale English accessibility label on a completed native link',()=>{
 let checked=0;for(const code of ['ja','es']){const locale=siteLocales.find(l=>l.code===code),routes=new Set(locale.pages.filter(p=>p.complete).map(p=>p[code])),marker=code==='ja'?'（'+locale.shared.englishFallback+'）':'('+locale.shared.englishFallback+')';for(const page of locale.pages.filter(p=>p.complete)){
  checked++;const doc=parseStaticPage(fs.readFileSync(new URL('..'+page[code]+'index.html',import.meta.url),'utf8'));
  for(const anchor of doc.querySelectorAll('a[href][aria-label]')){if(anchor.getAttribute('lang')==='en')continue;const href=anchor.getAttribute('href').split(/[?#]/)[0];if(routes.has(href))assert.ok(!anchor.getAttribute('aria-label').includes(marker),page[code]+' '+anchor.getAttribute('href'));}
 }}assert.equal(checked,23);
});

const newPages=[
 {code:'ja',route:'/ja/features/',source:'/features/'},
 {code:'ja',route:'/ja/tools/personal-loan-payment-tracker/',source:'/tools/personal-loan-payment-tracker/'},
 {code:'ja',route:'/ja/compare/best-way-to-track-ious-between-people/',source:'/compare/best-way-to-track-ious-between-people/'},
 {code:'es',route:'/es/funciones/',source:'/features/'},
 {code:'es',route:'/es/herramientas/registro-de-pagos-de-prestamos-personales/',source:'/tools/personal-loan-payment-tracker/'},
 {code:'ja',route:'/ja/solutions/shared-expense-tracker/',source:'/solutions/shared-expense-tracker/'},
 {code:'ja',route:'/ja/solutions/roommate-expense-tracker/',source:'/solutions/roommate-expense-tracker/'},
];
const oldRoutes={
 ja:['/ja/','/ja/solutions/app-to-track-money-owed/','/ja/blog/how-to-keep-track-of-who-owes-you-money/','/ja/solutions/personal-loan-repayment-tracker/','/ja/tools/split-expense-calculator/','/ja/blog/how-to-remind-someone-they-owe-you-money-politely/','/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/','/ja/tools/roommate-expense-tracker-template/'],
 es:['/es/','/es/soluciones/app-para-registrar-dinero-adeudado/','/es/blog/como-llevar-el-control-de-quien-te-debe-dinero/','/es/blog/como-pedir-dinero-prestado-a-un-amigo/','/es/blog/como-pedir-que-te-devuelvan-dinero/','/es/soluciones/seguimiento-de-prestamos-personales/','/es/herramientas/calculadora-de-gastos-compartidos/','/es/herramientas/plantilla-gastos-piso-compartido/'],
};
const read=file=>projectContinuation(projectSeoQueue(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file);
const fileFor=route=>route==='/'?'index.html':route.slice(1)+'index.html';
const normalize=text=>String(text).replace(/\s+/g,' ').trim();
const graph=html=>[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match=>{const value=JSON.parse(match[1]);return value['@graph']||[value];});
const expectedPriorFiles=[
 'content/site-locales.mjs','scripts/sync-site-locales.mjs','scripts/app-language-support-scope.mjs','sitemap.xml','llms.txt',
 ...Object.values(oldRoutes).flat().map(fileFor),...new Set(newPages.map(p=>fileFor(p.source))),
 'tools/index.html','solutions/index.html','find/index.html',
];
test('native gate pins exactly the 29 reviewed existing files and every opt-in path, mutation and adjacent native read stays observable',()=>{
 const hash=value=>createHash('sha256').update(value).digest('hex');
 assert.equal(expectedPriorFiles.length,29);assert.deepEqual(Object.keys(sevenLocaleReview).sort(),[...expectedPriorFiles].sort());
 for(const file of expectedPriorFiles){
  const url=new URL('../'+file,import.meta.url),rawCurrent=fs.readFileSync(url,'utf8'),raw=beforeHomeRefresh(projectContinuation(projectSeoQueue(beforeStoreAge(rawCurrent,file),file),file),file),review=sevenLocaleReview[file];
  assert.equal(hash(raw),review.after,file+' native current byte gate');
  const opted=createHistoricalReader([file]),none=createHistoricalReader([]),prior=["sitemap.xml", "content/site-locales.mjs", "tools/personal-loan-payment-tracker/index.html", "es/herramientas/calculadora-de-gastos-compartidos/index.html", "es/blog/como-pedir-que-te-devuelvan-dinero/index.html", "tools/index.html", "find/index.html", "solutions/roommate-expense-tracker/index.html", "es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html"].includes(file)?projectHistoricalRead(raw,url,new Set([file])):opted(url,'utf8');
  assert.equal(hash(prior),review.before);assert.equal(none(url,'utf8'),rawCurrent,'fixed empty opt-in cannot expand with new admissions');
  assert.equal(opted(new URL('../robots.txt',import.meta.url),'utf8'),fs.readFileSync(new URL('../robots.txt',import.meta.url),'utf8'),'adjacent source stays native');
  if(file.endsWith('.html'))assert.equal(readCurrentSource(file),rawCurrent,'functional source is the native current file');
  for(const value of [raw+'UNREVIEWED',raw.replace(review.pairs[0][0],review.pairs[0][0]+'UNREVIEWED')]){
   assert.equal(projectHistoricalRead(value,url,new Set([file])),value,'unknown string source remains exact');
   assert.equal(projectHistoricalRead(Buffer.from(value),url,new Set([file])).toString(),value,'unknown Buffer source remains exact');
   assert.equal(projectHistoricalRead(value,url,new Set()),value,'unknown source cannot be admitted by another suite');
  }
 }
 assert.throws(()=>createHistoricalReader(['unknown/index.html']));
});
test('actual configuration exports preserve every old metadata object, route/cache function result and registry entry',async()=>{
 const {siteLocales,completedCounterparts,localizedSourceRoute,localeAssetVersion,localizedRegistryEntries}=await readSeoDateHistoricalConfiguration();
 const prior=beforeSevenLocaleConfiguration;
 for(const locale of siteLocales){
  const old=prior.siteLocales.find(l=>l.code===locale.code),copy=structuredClone(locale),oldPaths=new Set(old.pages.map(p=>p[locale.code]));
  assert.deepEqual(locale.pages.filter(p=>oldPaths.has(p[locale.code])),old.pages,locale.code+' original metadata objects');
  copy.pages=copy.pages.filter(p=>oldPaths.has(p[locale.code]));
  if(['ja','es'].includes(locale.code)){
   const extra=['/scripts/personal-loan-payment-tracker-localized.js','/scripts/personal-loan-payment-tracker-'+locale.code+'.js','/styles/reader-loan-payment-tracker-localized.css'];
   assert.deepEqual(locale.versionedAssets,old.versionedAssets.concat(extra));copy.versionedAssets=old.versionedAssets;
  }
  if(locale.code==='en'){
   assert.deepEqual(copy.assetVersionsByRoute['/tools/personal-loan-payment-tracker/'],{'/scripts/analytics.js':'editorial20261201-12'});
   delete copy.assetVersionsByRoute['/tools/personal-loan-payment-tracker/'];
  }
  assert.deepEqual(copy,old,locale.code+' only exact reviewed config additions');
  for(const page of old.pages){
   assert.deepEqual(completedCounterparts(page.en),prior.completedCounterparts(page.en),page.en+' prior family remains exact');
   assert.deepEqual(localizedSourceRoute(page[locale.code]),prior.localizedSourceRoute(page[locale.code]),page[locale.code]+' actual route export');
   for(const asset of old.versionedAssets)assert.equal(localeAssetVersion(locale,asset,page,page[locale.code]),prior.localeAssetVersion(old,asset,page,page[locale.code]),asset+' old cache result');
  }
 }
 const sources=contentRegistry.filter(p=>!p.locale),oldEntries=prior.localizedRegistryEntries(sources),actual=new Map(localizedRegistryEntries(sources).map(e=>[e.url,e]));
 for(const entry of oldEntries){const expected=structuredClone(entry);for(const field of ['relatedPages','relatedTools','relatedSolutions'])expected[field]=expected[field].map(route=>newPages.find(page=>page.code===entry.locale&&page.source===route)?.route||route);assert.deepEqual(actual.get(entry.url),expected,entry.url+' original registry object except exact new counterpart links');}
});
test('real current renderer is idempotent on every current job, old JA/ES changes are only approved renderer output and five EN sources only gain language annotations',()=>{
 const jobs=new Map();for(const locale of siteLocales)for(const page of locale.pages.filter(p=>p.complete)){
  jobs.set('en:'+page.en,{code:'en',route:page.en,source:page.en});jobs.set(locale.code+':'+page[locale.code],{code:locale.code,route:page[locale.code],source:page.en});
 }
 for(const job of jobs.values()){const raw=read(fileFor(job.route));assert.equal(renderLocaleHtml(raw,job.source,job.code),raw,job.route+' actual renderer idempotence');}
 const hubLinks={
  'tools/index.html':['/ja/tools/personal-loan-payment-tracker/','/es/herramientas/registro-de-pagos-de-prestamos-personales/'],
  'solutions/index.html':['/ja/solutions/shared-expense-tracker/','/ja/solutions/roommate-expense-tracker/'],
  'find/index.html':['/ja/tools/personal-loan-payment-tracker/','/es/herramientas/registro-de-pagos-de-prestamos-personales/','/ja/solutions/roommate-expense-tracker/','/ja/compare/best-way-to-track-ious-between-people/','/ja/solutions/shared-expense-tracker/']
 };
 for(const [file,approved]of Object.entries(hubLinks)){
  const raw=beforeStoreAge(read(file),file),prior=normalizeReviewedSevenLocaleSource(raw,file),anchors=html=>parseStaticPage(html).querySelectorAll('a').map(a=>({attributes:Object.fromEntries(a.attributes),text:a.textContent})),remaining=anchors(raw);
  for(const before of anchors(prior)){const index=remaining.findIndex(a=>JSON.stringify(a)===JSON.stringify(before));assert.notEqual(index,-1,file+' every original link text and attribute stays exact');remaining.splice(index,1);}
  assert.deepEqual(remaining.map(a=>a.attributes.href),approved,file+' exact approved discovery additions only');
  for(const added of remaining){const code=added.attributes.href.startsWith('/ja/')?'ja':'es';assert.equal(added.attributes.lang,code);assert.equal(added.attributes.hreflang,code);assert.equal(added.text,code==='ja'?'日本語':'Español');}
 }
 const strip=html=>html.replace(/\s*<!-- locale-alternates:start -->[\s\S]*?<!-- locale-alternates:end -->/g,'').replace(/\s*<!-- locale-switch:start -->[\s\S]*?<!-- locale-switch:end -->/g,'');
 for(const source of new Set(newPages.map(p=>p.source))){const file=fileFor(source),raw=beforeStoreAge(read(file),file),prior=normalizeReviewedSevenLocaleSource(raw,file);assert.equal(strip(raw),strip(prior),source+' only counterpart annotations');}
 for(const code of ['ja','es'])for(const route of oldRoutes[code]){
  const file=fileFor(route),raw=beforeHomeRefresh(beforeStoreAge(read(file),file),file),prior=normalizeReviewedSevenLocaleSource(raw,file),metadata=beforeSevenLocaleConfiguration.siteLocales.find(l=>l.code===code).pages.find(p=>p[code]===route);
  let expected=renderLocaleHtml(prior,metadata.en,code);
  if(route==='/ja/solutions/app-to-track-money-owed/'){
   let changed=0;expected=expected.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,open,body,close)=>{const node=JSON.parse(body);if(node['@type']!=='FAQPage')return all;let text=body;for(const question of node.mainEntity)if(question.name.includes('Android')){const answer=question.acceptedAnswer.text,next=answer.replace('Live Link（英語）','Live Link').replace('Balance Sync（英語）','Balance Sync');assert.notEqual(answer,next);changed++;text=text.replace(JSON.stringify(answer),JSON.stringify(next));}return open+text+close;});assert.equal(changed,1,'only the approved Android FAQ has the two label-token updates');
  }
  assert.equal(raw,expected,route+' owned generated changes plus the exact approved FAQ correction');
  if(route==='/ja/blog/how-to-keep-track-of-who-owes-you-money/'){
   const current=parseStaticPage(raw),before=parseStaticPage(prior),payloads=d=>d.querySelectorAll('[data-copy-template]').map(button=>{const card=button.closest('[data-template-id]');return[button.getAttribute('data-copy-template'),button.textContent,button.getAttribute('aria-label'),card.querySelector('.template-card__message').textContent,card.querySelector('.template-card__message').getAttribute('data-template')];});
   assert.equal(current.querySelectorAll('[data-copy-template]').length,3,'native current guide retains three actual controls');assert.deepEqual(payloads(current),payloads(before),'all native current labels, accessible names and selectable payloads stay exact');
  }

 }
});
function assertLocaleSchema(html,page){
 const doc=parseStaticPage(html),main=doc.querySelector('#main,main'),schemas=graph(html);assert.ok(schemas.length);
 const pageTypes=new Set(['WebPage','Article','BlogPosting','WebSite','CollectionPage','WebApplication']);
 const expectedType=page.source==='/features/'?'CollectionPage':'WebPage';
 assert.equal(schemas.filter(s=>s['@type']===expectedType).length,1,'one required '+expectedType+' schema');
 assert.equal(schemas.filter(s=>s['@type']==='FAQPage').length,1,'one required FAQ schema');
 if(page.source==='/tools/personal-loan-payment-tracker/')assert.equal(schemas.filter(s=>s['@type']==='WebApplication').length,1,'one required browser-tool schema');
 for(const schema of schemas){
  if(pageTypes.has(schema['@type'])){assert.equal(schema.inLanguage,page.code,schema['@type']+' language');assert.equal(schema.url,'https://you-owe-me.com'+page.route,schema['@type']+' canonical URL');}
  if(schema.inLanguage!==undefined)assert.equal(schema.inLanguage,page.code,schema['@type']+' declared language');
  if(schema['@type']!=='FAQPage')continue;
  const expected=schema.mainEntity.map(question=>[normalize(question.name),normalize(question.acceptedAnswer.text)]),names=new Set(expected.map(pair=>pair[0]));
  const actual=main.querySelectorAll('details').map(details=>{const summary=details.querySelector('summary');return[normalize(summary?.textContent||''),normalize(details.children.filter(n=>n.tagName!=='summary'&&n.tagName!=='#text').map(n=>n.textContent).join(' '))];}).filter(pair=>names.has(pair[0]));
  assert.equal(new Set(actual.map(pair=>pair[0])).size,actual.length,'one visible block per structured question');
  assert.deepEqual(actual,expected,'visible FAQ question/answer pairs and order match structured data exactly');
 }
 return schemas;
}
test('reviewed seven-localization outer inverses retain exact baseline SHA, path and fragment bounds and reject every mutation or duplicate',()=>{
 const hash=value=>createHash('sha256').update(value).digest('hex');
 assert.equal(sevenLocaleReview['content/site-locales.mjs'].before,'3ba8be4911be271e7c4b4f62c96fd427dcefea752ad8f3ede71d69d0bc3a45c9');
 assert.equal(beforeSevenLocaleConfiguration.japanesePages.length,8);assert.equal(beforeSevenLocaleConfiguration.spanishPages.length,8);
 for(const[file,review]of Object.entries(sevenLocaleReview)){
  const raw=beforeHomeRefresh(beforeStoreAge(read(file),file),file);assert.equal(hash(raw),review.after,file+' exact reviewed current SHA');
  const prior=normalizeReviewedSevenLocaleSource(raw,file);assert.equal(hash(prior),review.before,file+' exact original SHA');
  assert.equal(normalizeReviewedSevenLocaleSource(prior,file),prior);assert.equal(normalizeReviewedSevenLocaleSource(prior,file),normalizeReviewedSevenLocaleSource(normalizeReviewedSevenLocaleSource(raw,file),file));
  assert.equal(normalizeReviewedSevenLocaleSource(Buffer.from(raw),file).toString(),prior);assert.equal(normalizeReviewedSevenLocaleSource(raw,'unknown/'+file),raw);
  let restored=raw;
  for(const[now,was]of review.pairs){
   assert.ok(now&&now.length<10000);assert.notEqual(now,raw,'no whole-file inverse');assert.notEqual(now,was);assert.equal(restored.split(now).length,2,file+' unique fragment');restored=restored.replace(now,()=>was);
   for(const offset of [0,Math.floor(now.length/2),now.length]){const changed=raw.replace(now,()=>now.slice(0,offset)+'UNREVIEWED'+now.slice(offset));assert.equal(normalizeReviewedSevenLocaleSource(changed,file),changed,'mutation remains visible');}
   assert.equal(normalizeReviewedSevenLocaleSource(raw+now,file),raw+now,'duplicate remains visible');
  }
  assert.equal(restored,prior);assert.equal(normalizeReviewedSevenLocaleSource(raw+'\nUNRELATED\n',file),raw+'\nUNRELATED\n','full-SHA guard fails closed outside admitted fragments');
 }
});

test('exactly seven reviewed additions preserve all sixteen prior JA/ES route identities and keep manual tools distinct from loan solutions',()=>{
 for(const code of ['ja','es']){
  const locale=siteLocales.find(l=>l.code===code),actual=locale.pages.filter(p=>p.complete).map(p=>p[code]),expected=oldRoutes[code].concat(newPages.filter(p=>p.code===code).map(p=>p.route));
  assert.deepEqual([...actual].sort(),[...expected].sort());assert.equal(new Set(actual).size,actual.length);
  for(const route of oldRoutes[code])assert.ok(fs.existsSync(new URL('..'+route+'index.html',import.meta.url)),route);
  const manual=locale.pages.find(p=>p.en==='/tools/personal-loan-payment-tracker/'),solution=locale.pages.find(p=>p.en==='/solutions/personal-loan-repayment-tracker/');
  assert.notEqual(manual[code],solution[code]);
 }
});
test('Japanese tools navigation typography is restricted to the exact three new guides and leaves every other route and locale plain',()=>{
 const routes=new Set(['/ja/compare/best-way-to-track-ious-between-people/','/ja/solutions/shared-expense-tracker/','/ja/solutions/roommate-expense-tracker/']);
 const ja=siteLocales.find(l=>l.code==='ja');
 for(const page of ja.pages){
  const input=fixture('ja','').replace('<div id="copyright"><ul>','<div id="copyright"><ul><li><a href="/tools/">TOKEN</a></li>');
  const doc=parseStaticPage(renderLocaleHtml(input,page.en,'ja'));
  for(const selector of ['#nav a[href="/tools/"]','#copyright a[href="/tools/"]']){
   const anchor=doc.querySelector(selector);assert.ok(anchor);assert.equal(anchor.querySelectorAll('.ja-term').length,routes.has(page.ja)?1:0);assert.equal(anchor.querySelectorAll('wbr').length,routes.has(page.ja)?1:0);
   assert.equal(normalize(anchor.textContent),ja.shared.navigation.tools+'（'+ja.shared.englishFallback+'）');
  }
  if(routes.has(page.ja)){
   const locales=siteLocales.map(l=>l.code==='ja'?{...l,pages:l.pages.map(p=>p.ja===page.ja?{...p,ja:p.ja.slice(0,-1)+'-unknown/'}:p)}:l);
   const mutated=parseStaticPage(renderLocaleHtml(input,page.en,'ja',locales));assert.equal(mutated.querySelectorAll('#nav .ja-term,#copyright .ja-term').length,0,'unknown route remains observable');
  }
 }
 const es=parseStaticPage(renderLocaleHtml(fixture('es',''),'/features/','es'));assert.equal(es.querySelectorAll('.ja-term').length,0);
});

for(const page of newPages){
 test(`${page.route} raw HTML has self canonical, exact reciprocal language family, registry/sitemap/discovery and no indexing block`,()=>{
  const html=read(fileFor(page.route)),doc=parseStaticPage(html),locale=siteLocales.find(l=>l.code===page.code),family=completedCounterparts(page.source);
  assert.equal(doc.querySelector('html').getAttribute('lang'),page.code);
  assert.equal(doc.querySelectorAll('link[rel="canonical"]').length,1);
  assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'),'https://you-owe-me.com'+page.route);
  const expected=family.map(p=>({hreflang:p.code,href:'https://you-owe-me.com'+p.route})).concat({hreflang:'x-default',href:'https://you-owe-me.com'+page.source});
  assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(n=>({hreflang:n.getAttribute('hreflang'),href:n.getAttribute('href')})),expected);
  for(const counterpart of family){
   const other=parseStaticPage(read(fileFor(counterpart.route)));
   assert.equal(other.querySelector(`link[hreflang="${page.code}"]`).getAttribute('href'),'https://you-owe-me.com'+page.route);
  }
  assert.equal(renderLocaleHtml(html,page.source,page.code),html,'actual authored HTML is idempotent');
  const entry=contentRegistry.find(p=>p.url===page.route);assert.ok(entry);assert.equal(entry.translationOf,page.source);assert.equal(entry.locale,page.code);assert.equal(entry.appStoreCpp,'general');
  const sitemap=read('sitemap.xml');assert.equal(sitemap.split('<loc>https://you-owe-me.com'+page.route+'</loc>').length-1,1);
  assert.ok(read('llms.txt').includes('https://you-owe-me.com'+page.route));
  for(const robots of doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]'))assert.doesNotMatch(robots.getAttribute('content'),/noindex|none/i);
  const nav=doc.querySelector('nav[class="'+locale.sectionClass+'"]');assert.ok(nav);assert.equal(nav.parentNode.tagName,'details');assert.equal(nav.parentNode.hasAttribute('open'),false);
  assert.deepEqual(nav.querySelectorAll('a').map(a=>a.getAttribute('href')),locale.pages.filter(p=>p.complete).map(p=>p[page.code]));
 });
 test(`${page.route} essential HTML, labels, assets, anchors, schema and Store attribution remain usable without executing scripts`,()=>{
  const html=read(fileFor(page.route)),doc=parseStaticPage(html),main=doc.querySelector('#main,main');assert.ok(main);
  assert.equal(doc.querySelectorAll('h1').length,1);assert.ok(normalize(doc.querySelector('h1').textContent));assert.ok(normalize(main.textContent).length>1000);
  const ids=doc.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'unique IDs');
  for(const attribute of ['aria-labelledby','aria-describedby'])for(const element of doc.querySelectorAll('['+attribute+']'))for(const id of element.getAttribute(attribute).trim().split(/\s+/))assert.ok(doc.querySelector('[id="'+id+'"]'),attribute+': '+id);
  for(const element of doc.querySelectorAll('input,select,textarea')){
   if(['hidden','submit','button'].includes(element.getAttribute('type')))continue;
   const id=element.id;assert.ok(element.getAttribute('aria-label')||element.getAttribute('aria-labelledby')||element.closest('label')||(id&&doc.querySelector('label[for="'+id+'"]')),element.tagName+'#'+id+' accessible label');
  }
  for(const anchor of doc.querySelectorAll('a[href]')){
   const href=anchor.getAttribute('href');if(!href||/^(?:mailto:|tel:|javascript:)/i.test(href))continue;
   const url=new URL(href,'https://you-owe-me.com'+page.route);
   if(url.hostname==='apps.apple.com'){
    assert.equal(url.pathname,'/app/id1147058670');assert.equal(url.searchParams.get('pt'),'117888502');assert.equal(url.searchParams.get('ct'),'website_cta');assert.equal(url.searchParams.get('mt'),'8');assert.equal(url.searchParams.get('ppid'),null);continue;
   }
   if(url.origin!=='https://you-owe-me.com')continue;
   const file=url.pathname.endsWith('/')?fileFor(url.pathname):url.pathname.slice(1);
   assert.ok(fs.existsSync(new URL('../'+file,import.meta.url)),href+' existing local target');
   if(url.hash&&file.endsWith('.html'))assert.ok(parseStaticPage(read(file)).querySelector('[id="'+decodeURIComponent(url.hash.slice(1))+'"]'),href+' fragment');
  }
  for(const element of doc.querySelectorAll('img[src],script[src],link[rel="stylesheet"]')){
   const reference=element.getAttribute(element.tagName==='link'?'href':'src'),url=new URL(reference,'https://you-owe-me.com'+page.route);
   assert.equal(url.origin,'https://you-owe-me.com','local resource '+reference);assert.ok(fs.existsSync(new URL('..'+url.pathname,import.meta.url)),reference);
   if(element.tagName==='img')assert.notEqual(element.getAttribute('alt'),null,'image alt attribute');
  }
  assertLocaleSchema(html,page);
  for(const button of doc.querySelectorAll('[data-copy-text-target]')){const target=doc.querySelector('[id="'+button.getAttribute('data-copy-text-target')+'"]');assert.ok(target&&normalize(target.textContent),'copy target is authored in static HTML');assert.ok(button.hasAttribute('hidden'),'copy action only appears after its runtime is available');}
  if(page.source==='/tools/personal-loan-payment-tracker/'){
   assert.ok(doc.querySelector('noscript'),'manual tracker script-disabled fallback');
   assert.doesNotMatch(html,/loan-import-entry\.mjs|data-loan-import-open|<iframe|api\.you-owe-me/);
   for(const hash of ['#import-loan-history','#loan-import-guide'])for(const anchor of doc.querySelectorAll('a[href="'+page.source+hash+'"]'))assert.ok(normalize(anchor.textContent).includes(page.code==='ja'?'英語':'inglés'));
  }
 });
}
test('raw schema guards reject CollectionPage/WebApplication language or URL drift, declared FAQ language drift and swapped visible answers',()=>{
 const mutate=(html,type,change)=>{let count=0;const result=html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,open,body,close)=>{const value=JSON.parse(body),nodes=value['@graph']||[value];let changed=false;for(const node of nodes)if(node['@type']===type){count++;change(node);changed=true;}return changed?open+JSON.stringify(value)+close:all;});assert.equal(count,1);return result;};
 for(const page of newPages){
  const html=read(fileFor(page.route));assertLocaleSchema(html,page);
  const type=page.source==='/features/'?'CollectionPage':page.source==='/tools/personal-loan-payment-tracker/'?'WebApplication':'WebPage';
  const wrongLanguage=mutate(html,type,node=>node.inLanguage='wrong-language'),wrongURL=mutate(html,type,node=>node.url='https://you-owe-me.com/wrong/'),wrongFAQLanguage=mutate(html,'FAQPage',node=>node.inLanguage='wrong-language');
  assert.throws(()=>assertLocaleSchema(wrongLanguage,page));
  assert.throws(()=>assertLocaleSchema(wrongURL,page));
  assert.throws(()=>assertLocaleSchema(wrongFAQLanguage,page));
  for(const required of [page.source==='/features/'?'CollectionPage':'WebPage','FAQPage',...(page.source==='/tools/personal-loan-payment-tracker/'?['WebApplication']:[])]){
   let removed=0;const missing=html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(all,open,body,close)=>{const value=JSON.parse(body);if(value['@graph']){const keep=value['@graph'].filter(node=>{if(node['@type']!==required)return true;removed++;return false;});return keep.length===value['@graph'].length?all:open+JSON.stringify({...value,'@graph':keep})+close;}if(value['@type']!==required)return all;removed++;return '';});
   assert.equal(removed,1,'required schema existed before removal');assert.throws(()=>assertLocaleSchema(missing,page),'missing '+required+' must fail the raw guard');
  }
 }
 for(const page of newPages.filter(p=>p.source==='/features/')){
  const html=read(fileFor(page.route)),faq=graph(html).find(n=>n['@type']==='FAQPage'),[a,b]=faq.mainEntity.slice(0,2).map(q=>'<p>'+q.acceptedAnswer.text+'</p>');
  assert.equal(html.split(a).length,2);assert.equal(html.split(b).length,2);
  const changed=html.replace(a,'VISIBLE_ANSWER_SWAP').replace(b,a).replace('VISIBLE_ANSWER_SWAP',b);
  assert.throws(()=>assertLocaleSchema(changed,page),'both answer strings still exist but belong to the wrong questions');
 }
});

function trackerFor(code,{audit=false}={}){
 const store=new Map(),capture={},context=vm.createContext({module:{exports:{}},console,document:{body:{appendChild(){}},createElement:()=>({click(){capture.filename=this.download;},remove(){}})},Blob:class{constructor(parts,options){this.parts=parts;this.options=options;}},URL:{createObjectURL(blob){capture.blob=blob;return 'blob:local-regression';},revokeObjectURL(){}},setTimeout(){},localStorage:{getItem:key=>store.has(key)?store.get(key):null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)}});
 vm.runInContext(read('scripts/personal-loan-payment-tracker-'+code+'.js'),context);
 let runtime=read('scripts/personal-loan-payment-tracker-localized.js');
 if(audit){const marker='    STORAGE_KEY: STORAGE_KEY,';assert.equal(runtime.split(marker).length,2,'one exact in-memory private-helper exposure point');runtime=runtime.replace(marker,`    __regression:{exportState:function(state){trackerState=state;resultState=calculateTracker(state,{asOfDate:'2026-12-26'});var guard=guardCompleteSnapshot,text=setText;guardCompleteSnapshot=function(){return true;};setText=function(){};try{downloadCsv();}finally{guardCompleteSnapshot=guard;setText=text;}},readSaved:readSaved,centsToInput:centsToInput,setCurrent:function(state){trackerState=state;moneyCurrency=state?state.currency:locale.defaultCurrency;els={startBalance:{value:'10.50'},paidBefore:{value:'0'},regularPayment:{value:'2.00'}};}},\n`+marker);}
 vm.runInContext(runtime,context);
 return {api:context.module.exports,locale:context.PersonalLoanPaymentTrackerLocale,store,capture};
}
const activity=(id,type,date,amountCents,order)=>({id,type,date,amountCents,order,note:''});
const state=(code,extra={})=>Object.assign({perspective:'lent',personName:'',loanName:'',currency:code==='ja'?'円':'$',inProgress:false,paidBeforeCents:0,startBalanceCents:0,planEnabled:false,activities:[]},extra);
for(const code of ['ja','es']){
 test(`${code} money parser accepts native exact values and rejects fractions of JPY, ambiguous grouping, unsafe integers and unsupported syntax`,()=>{
  const {api}=trackerFor(code),parse=api.parseMoney;
  for(const value of ['',null,undefined,'   '])assert.equal(parse(value),null);
  for(const value of ['-1','1e3','NaN','Infinity','1/2','$12','12 345','12.3456','1,,200','1.2.3'])assert.ok(Number.isNaN(parse(value,'$')),value);
  assert.equal(parse('１２３．４５','$'),12345);assert.equal(parse('.50','$'),50);
  assert.equal(parse('90071992547409.91','$'),Number.MAX_SAFE_INTEGER);assert.ok(Number.isNaN(parse('90071992547409.92','$')));
  for(const currency of ['JPY','円','¥','￥','ＪＰＹ']){
   assert.equal(parse('123',currency),12300);assert.ok(Number.isNaN(parse('123.45',currency)),currency+' no silent fractional yen');
   assert.equal(parse('90071992547409',currency),9007199254740900);assert.ok(Number.isNaN(parse('90071992547410',currency)));
  }
  if(code==='ja'){
   assert.equal(parse('１２，３４５','円'),1234500);assert.equal(parse('1,200.50','$'),120050);
   for(const value of ['1,20','1,200,50','1200,50','12,345.67'])assert.ok(Number.isNaN(parse(value,'円')),value);
  }else{
   for(const value of ['1200,50','1200.50','1.200,50','1,200.50'])assert.equal(parse(value,'$'),120050,value);
   for(const value of ['1,200','1.200','1,23,456','1.234,567','1,234.567'])assert.ok(Number.isNaN(parse(value,'$')),value+' ambiguous grouping');
   for(const value of ['1,200,000','1.200.000'])assert.equal(parse(value,'$'),120000000,value);
   assert.ok(Number.isNaN(parse('123,45','JPY')));
  }
 });
 test(`${code} independent loan ledger arithmetic preserves history, paid-before context, plan allocations and overpayments`,()=>{
  const {api}=trackerFor(code),scale=code==='ja'?100:1,cent=amount=>amount*100*scale;
  const options={asOfDate:'2026-09-16'};
  const snapshot=state(code,{startBalanceCents:cent(1200),planEnabled:true,regularPaymentCents:cent(200),frequency:'monthly',firstDueDate:'2026-08-01',activities:[activity('a','payment','2026-08-01',cent(150),0),activity('b','payment','2026-09-01',cent(300),1),activity('c','borrowing','2026-09-15',cent(100),2)]});
  const result=api.calculateTracker(snapshot,options);
  assert.equal(result.remainingBalanceCents,cent(850));assert.equal(result.paidSinceCents,cent(450));assert.equal(result.additionalBorrowingCents,cent(100));
  assert.deepEqual(Array.from(result.schedule.slice(0,3),r=>r.appliedCents),[cent(200),cent(200),cent(50)]);
  assert.deepEqual(Array.from(result.history,r=>r.balanceAfterCents),[cent(1050),cent(750),cent(850)]);
  assert.equal(result.nextInstallment.dueDate,'2026-10-01');assert.equal(result.nextInstallment.plannedCents-result.nextInstallment.appliedCents,cent(150));assert.equal(result.projectedPayoffDate,'2027-02-01');
  const prior=api.calculateTracker(state(code,{startBalanceCents:cent(700),inProgress:true,paidBeforeCents:cent(300),activities:[activity('p','payment','2026-09-01',cent(100),0)]}),options);
  assert.equal(prior.remainingBalanceCents,cent(600));assert.equal(prior.paidBeforeCents,cent(300));assert.equal(prior.paidSinceCents,cent(100));assert.equal(prior.schedule.length,0);
  const excess=api.calculateTracker(state(code,{startBalanceCents:cent(100),activities:[activity('p','payment','2026-09-01',cent(120),0)]}),options);
  assert.equal(excess.remainingBalanceCents,0);assert.equal(excess.overpaymentCents,cent(20));assert.equal(excess.planStatus,'Check recorded amounts');
  const credit=api.calculateTracker(state(code,{startBalanceCents:cent(200),planEnabled:true,regularPaymentCents:cent(200),frequency:'monthly',firstDueDate:'2026-08-01',activities:[activity('p','payment','2026-08-01',cent(250),0),activity('b','borrowing','2026-09-10',cent(100),1)]}),options);
  assert.equal(credit.remainingBalanceCents,cent(50));assert.equal(credit.schedule.at(-1).plannedCents,cent(50));
  const summary=api.summaryText(snapshot,result);assert.ok(summary.includes(api.formatMoney(cent(850),snapshot.currency)));assert.doesNotMatch(summary,/undefined|NaN|D\d{4}|Use |Payment recorded|Ahead of plan/);
 });
 test(`${code} date boundaries remain ISO and monthly schedules retain their anchor through short months and leap years`,()=>{
  const {api}=trackerFor(code);
  assert.ok(api.parseDate('2024-02-29'));for(const value of ['2026-02-29','2026-04-31','2026-13-01','2026-00-01','2026-01-00','2026/01/01','26-01-01'])assert.equal(api.parseDate(value),null,value);
  assert.equal(api.addMonthsFromAnchor('2026-01-31',1),'2026-02-28');assert.equal(api.addMonthsFromAnchor('2026-01-31',2),'2026-03-31');assert.equal(api.addMonthsFromAnchor('2024-01-31',1),'2024-02-29');
  assert.equal(api.addDays('2026-12-31',1),'2027-01-01');assert.equal(api.addDays('2024-02-28',1),'2024-02-29');
  assert.equal(api.addFrequencyFromAnchor('2026-12-25','weekly',1),'2027-01-01');
  assert.ok(api.formatDate('2026-08-01'));assert.doesNotMatch(api.formatDate('2026-08-01'),/August|Invalid/);
 });
 test(`${code} all JPY entry points reject fractional minor units and invalid/oversized schedules fail before results`,()=>{
  const {api}=trackerFor(code),base=state(code,{currency:'JPY',startBalanceCents:10000});
  for(const patch of [{startBalanceCents:10001},{paidBeforeCents:1},{planEnabled:true,regularPaymentCents:101,frequency:'monthly',firstDueDate:'2026-08-01'},{activities:[activity('x','payment','2026-08-01',1,0)]},{activities:[activity('x','borrowing','2026-08-01',1,0)]}])assert.throws(()=>api.calculateTracker({...base,...patch}),error=>error.code==='currency-precision');
  assert.throws(()=>api.calculateTracker(state(code,{currency:'$',startBalanceCents:Number.MAX_SAFE_INTEGER,activities:[activity('x','borrowing','2026-08-01',1,0)]})),error=>error.code==='amount-total');
  assert.throws(()=>api.calculateTracker(state(code,{currency:'$',startBalanceCents:10001,planEnabled:true,regularPaymentCents:1,frequency:'monthly',firstDueDate:'2026-08-01'})),error=>error.code==='schedule-limit');
  assert.throws(()=>api.calculateTracker(state(code,{startBalanceCents:100,activities:[activity('x','payment','2026-02-30',100,0)]})),error=>error.code==='activity');
 });
 test(`${code} actual CSV export keeps the initial recorded due date after paying the first installment, with approved label, BOM, ISO dates and formula-safe cells`,()=>{
  const {api,locale,capture}=trackerFor(code,{audit:true});
  const snapshot=state(code,{currency:'$',personName:'=1+1',loanName:'Synthetic, "quoted" record',startBalanceCents:120000,trackingStartDate:'2026-01-01',planEnabled:true,regularPaymentCents:20000,frequency:'monthly',firstDueDate:'2026-01-31',activities:[activity('first','payment','2026-01-31',20000,0)]});
  const result=api.calculateTracker(snapshot,{asOfDate:'2026-12-26'});assert.equal(result.nextInstallment.dueDate,'2026-02-28');assert.equal(result.remainingBalanceCents,100000);
  api.__regression.exportState(snapshot);assert.ok(capture.blob);assert.equal(capture.blob.options.type,'text/csv;charset=utf-8');
  const csv=capture.blob.parts.join('');assert.equal(csv.charCodeAt(0),0xFEFF);assert.match(capture.filename,/\d{4}-\d{2}-\d{2}\.csv$/);
  const rows=[];let row=[],field='',quoted=false;
  for(let i=1;i<csv.length;i++){const c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\r'||c==='\n')&&!quoted){if(c==='\r'&&csv[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field='';}else field+=c;}row.push(field);rows.push(row);assert.equal(quoted,false);
  const label=code==='ja'?'記録上の初回返済期日':'Primer vencimiento del registro';
  assert.equal(locale.messages.D0186,label);const initial=rows.filter(r=>r[0]===label);assert.equal(initial.length,1);assert.equal(initial[0][1],'2026-01-31','initial record date must never become the pending installment date');
  const next=rows.filter(r=>r[0]===locale.messages.D0191);assert.equal(next.length,1);assert.ok(next[0][1].includes('2026-02-28'));
  assert.ok(rows.some(r=>r[0]===locale.messages.D0177&&r[1]==="'=1+1"));assert.ok(rows.some(r=>r[0]===locale.messages.D0178&&r[1]===snapshot.loanName));
  assert.ok(rows.some(r=>r[0]==='2026-01-31'&&r[2]===api.formatMoney(20000,'$')));assert.ok(rows.some(r=>r[0]==='2'&&r[1]==='2026-02-28'));
 });
 test(`${code} valid saved JPY restores independently of an empty tab or fractional current USD and leaves bytes and USD decimals intact`,()=>{
  const {api,store}=trackerFor(code,{audit:true}),audit=api.__regression;
  const saved=state(code,{currency:'JPY',startBalanceCents:10000,trackingStartDate:'2026-01-01',activities:[activity('saved','payment','2026-02-01',2000,0)]});
  const bytes=JSON.stringify({version:api.STORAGE_VERSION,data:saved});store.set(api.STORAGE_KEY,bytes);
  const usd=state(code,{currency:'$',startBalanceCents:1050,trackingStartDate:'2026-01-01',activities:[activity('current','payment','2026-02-01',200,0)]});
  for(const current of [null,usd]){
   audit.setCurrent(current);const restored=audit.readSaved();assert.equal(restored.error,'');assert.ok(restored.state);assert.equal(restored.state.currency,'JPY');assert.equal(restored.state.startBalanceCents,10000);assert.equal(restored.state.activities[0].amountCents,2000);
   assert.equal(api.calculateTracker(restored.state,{asOfDate:'2026-12-26'}).remainingBalanceCents,8000);assert.equal(store.get(api.STORAGE_KEY),bytes,'read never mutates saved bytes');
   assert.equal(audit.centsToInput(1050,'$'),'10.50','JPY validation must not truncate a current USD input');assert.equal(audit.centsToInput(250,'$'),'2.50');assert.equal(audit.centsToInput(10000,'JPY'),'100');assert.equal(api.parseMoney('10.50','$'),1050);
  }
  assert.equal(api.calculateTracker(usd,{asOfDate:'2026-12-26'}).remainingBalanceCents,850);assert.equal(usd.startBalanceCents,1050);assert.equal(usd.activities[0].amountCents,200);assert.equal(store.get(api.STORAGE_KEY),bytes);
  const corrupt=JSON.stringify({version:api.STORAGE_VERSION,data:{...saved,activities:[activity('bad','payment','2026-02-01',2001,0)]}});store.set(api.STORAGE_KEY,corrupt);audit.setCurrent(usd);assert.equal(audit.readSaved().state,null);assert.equal(store.get(api.STORAGE_KEY),corrupt,'invalid fractional JPY remains recoverable, never overwritten');
 });
}
test('new JA/ES saved records use separate explicit keys and preserve the English key',()=>{
 const ja=trackerFor('ja'),es=trackerFor('es');
 assert.equal(ja.api.STORAGE_KEY,'uomi_personal_loan_payment_tracker_ja_v1');assert.equal(es.api.STORAGE_KEY,'uomi_personal_loan_payment_tracker_es_v1');assert.notEqual(ja.api.STORAGE_KEY,es.api.STORAGE_KEY);
 assert.ok(read('scripts/personal-loan-payment-tracker.js').includes('var STORAGE_KEY = "uomi_personal_loan_payment_tracker_v1";'));
});
