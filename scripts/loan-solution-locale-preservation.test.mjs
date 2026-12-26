import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/split-expense-calculator/index.html", "fr/blog/comment-demander-de-l-argent-a-un-ami/index.html", "pt/ferramentas/calculadora-dividir-despesas/index.html", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {restoreReviewedSplitTop10Source,splitTop10Review} from '../tests/helpers/reviewed-split-top10.mjs';
import {createHash} from 'node:crypto';
import {normalizeReviewedSplitPtReaderSource,splitPtReview} from '../tests/helpers/reviewed-split-pt-reader.mjs';
import {normalizeReviewedHomeSeoMenuSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["content/site-locales.mjs","es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html","es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html","es/blog/como-pedir-que-te-devuelvan-dinero/index.html","es/herramientas/calculadora-de-gastos-compartidos/index.html","es/herramientas/plantilla-gastos-piso-compartido/index.html","es/index.html","es/soluciones/app-para-registrar-dinero-adeudado/index.html","es/soluciones/seguimiento-de-prestamos-personales/index.html","ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html","ja/blog/how-to-keep-track-of-who-owes-you-money/index.html","ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html","ja/index.html","ja/solutions/app-to-track-money-owed/index.html","ja/solutions/personal-loan-repayment-tracker/index.html","ja/tools/roommate-expense-tracker-template/index.html","ja/tools/split-expense-calculator/index.html"]);import {execFileSync} from 'node:child_process';import {siteLocales,sharedAssetVersions} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
const base='c715c1dd5f36a385c3af3ad7b997ea600aa5c376',route='/solutions/personal-loan-repayment-tracker/',path='content/site-locales.mjs',read=f=>projectSeoQueue(readHistorical(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'});
const addition='      "/solutions/personal-loan-repayment-tracker/": {\n        "/scripts/analytics.js": "editorial20261201-20",\n      },\n',anchor='      "/blog/how-to-keep-track-of-who-owes-you-money/": {\n        "/scripts/analytics.js": "editorial20261201-17",\n      },\n';
test('loan solution cache governance adds exactly one English route mapping and preserves every other metadata object',async()=>{
 const reviewedSource=normalizeReviewedHomeSeoMenuSource(read(path),path);assert.equal(reviewedSource,old(path).replace(anchor,anchor+addition));const reviewed=await import('data:text/javascript;base64,'+Buffer.from(reviewedSource).toString('base64'));const prior=await import('data:text/javascript;base64,'+Buffer.from(old(path)).toString('base64'));assert.deepEqual(reviewed.sharedAssetVersions,prior.sharedAssetVersions);assert.deepEqual(reviewed.siteLocales.filter(l=>l.code!=='en'),prior.siteLocales.filter(l=>l.code!=='en'));const en=structuredClone(reviewed.siteLocales.find(l=>l.code==='en'));assert.deepEqual(en.assetVersionsByRoute[route],{'/scripts/analytics.js':'editorial20261201-20'});delete en.assetVersionsByRoute[route];assert.deepEqual(en,prior.siteLocales.find(l=>l.code==='en'));
});
// 113 only: preserve both renderer versions, with two separately signed
// input/output pairs. Unknown bytes are never inverted or silently admitted.
function reviewedPtRendererResult(source,job,locales,legacy){
 const hash=s=>createHash('sha256').update(s).digest('hex');
 const file=job.route.slice(1)+'index.html';
 assert.equal(file,splitPtReview.file);
 assert.equal(hash(source),splitPtReview.after);
 const original=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'});
 assert.equal(hash(original),splitPtReview.before);
 const result=renderLocaleHtml(source,job.english,job.language,locales);
 const query=legacy?splitPtReview.legacy.previousQuery:splitPtReview.legacy.currentQuery;
 assert.equal(result.split(query).length,2,'one exact PT controller query');
 assert.equal(hash(result),legacy?splitPtReview.legacy.after:splitPtReview.after);
 if(!legacy)assert.equal(result,source,'current renderer remains idempotent');
 const restored=normalizeReviewedSplitPtReaderSource(result,file);
 assert.equal(hash(restored),legacy?splitPtReview.legacy.before:splitPtReview.before);
 assert.equal(restored,renderLocaleHtml(original,job.english,job.language,locales),'exact old/new renderer square');
 assert.equal(renderLocaleHtml(normalizeReviewedSplitPtReaderSource(source,file),job.english,job.language,locales),restored);
 return restored;
}
test('final loan solution roundtrip retains query20 while all69 other reviewed renderer jobs retain exact results',async()=>{
 const prior=await import('data:text/javascript;base64,'+Buffer.from(old(path)).toString('base64'));const current=read(route.slice(1)+'index.html');assert.match(current,/analytics\.js\?v=editorial20261201-20/);assert.equal(renderLocaleHtml(current,route,'en'),current);const jobs=new Map();for(const locale of siteLocales)for(const page of locale.pages.filter(p=>p.complete)){jobs.set('en:'+page.en,{language:'en',route:page.en,english:page.en});jobs.set(locale.code+':'+page[locale.code],{language:locale.code,route:page[locale.code],english:page.en});}let count=0;for(const job of jobs.values()){if(job.language==='en'&&job.route===route)continue;const source=read(job.route.slice(1)+'index.html');
 const reviewedPt=job.route.slice(1)+'index.html'===splitPtReview.file;
 const rendered=reviewedPt?reviewedPtRendererResult(source,job,siteLocales,false):renderLocaleHtml(source,job.english,job.language,siteLocales);
 const oldRendered=reviewedPt?reviewedPtRendererResult(source,job,prior.siteLocales,true):renderLocaleHtml(source,job.english,job.language,prior.siteLocales);
 if(job.language==='en'&&job.route==='/tools/split-expense-calculator/'){
  const file='tools/split-expense-calculator/index.html',tag='split-expense-calculator.js?v=split-top10-20261226-1';
  assert.equal(source.split(tag).length,2,'one explicit current EN controller query');
  assert.equal(restoreReviewedSplitTop10Source(source,file),execFileSync('git',['show',splitTop10Review.base+':'+file],{encoding:'utf8'}),'exact approved pilot source, unknown content is not admitted');
  assert.equal(rendered,source,'current EN cache declaration remains idempotent');
  assert.equal(prior.siteLocales.find(l=>l.code==='en').assetVersionsByRoute[job.route]['/scripts/split-expense-calculator.js'],'editorial20261130','immutable historical cache declaration');
  assert.equal(oldRendered,source.replace(tag,'split-expense-calculator.js?v=editorial20261130'),'historical renderer differs only by the approved EN query');
 }else assert.equal(normalizeReviewedHomeSeoMenuSource(rendered,job.route.slice(1)+'index.html'),normalizeReviewedHomeSeoMenuSource(oldRendered,job.route.slice(1)+'index.html'),job.route);
 count++;}assert.equal(jobs.size,70);assert.equal(count,69);
});
