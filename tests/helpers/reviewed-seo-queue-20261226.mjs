import {beforeStoreAge} from './store-age-history.mjs';
import {beforeHomeRefresh} from './home-locales-history.mjs';
import {restoreReviewedContinuationDateSource} from './reviewed-seo-continuation-dates-20261226.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

// Per-page exact admissions; every historical suite also opts into fixed paths.
const approvedFiles={
 'seo-queue-16-reviewed.json':'tools/personal-loan-payment-tracker/index.html',
 'seo-queue-17-reviewed.json':'tools/couple-shared-expense-balance-calculator/index.html',
 'seo-queue-19-reviewed.json':'tools/couple-expense-split-method-calculator/index.html',
 'seo-queue-20-reviewed.json':'tools/payment-plan-calculator/index.html',
 'seo-queue-01-reviewed.json':'tools/split-expense-calculator/index.html',
 'seo-queue-03-reviewed.json':'index.html',
 'seo-queue-04-reviewed.json':'blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html',
 'seo-queue-05-reviewed.json':'blog/how-to-remind-someone-they-owe-you-money-politely/index.html',
 'seo-queue-06-reviewed.json':'blog/how-to-politely-say-no-when-people-ask-for-money/index.html',
 'seo-queue-08-reviewed.json':'fr/blog/comment-demander-de-l-argent-a-un-ami/index.html',
 'seo-queue-09-reviewed.json':'blog/how-to-ask-family-for-temporary-financial-help/index.html',
 'seo-queue-11-reviewed.json':'pt/ferramentas/calculadora-dividir-despesas/index.html',
 'seo-queue-12-reviewed.json':'blog/what-is-a-running-balance-between-two-people/index.html',
 'seo-queue-13-reviewed.json':'tools/roommate-bill-split-calculator/index.html',
};
// A later per-page commit can add its fixture without changing an earlier one.
export const seoQueueReviewFiles=Object.keys(approvedFiles).filter(name=>fs.existsSync(new URL('../fixtures/'+name,import.meta.url)));
export const seoQueueReviews = Object.fromEntries(seoQueueReviewFiles.flatMap(name => Object.entries(JSON.parse(fs.readFileSync(new URL('../fixtures/'+name,import.meta.url),'utf8')).files)));
for(const name of seoQueueReviewFiles)assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(new URL('../fixtures/'+name,import.meta.url),'utf8')).files),[approvedFiles[name]]);
const hash = source => createHash('sha256').update(source).digest('hex');
const root = fileURLToPath(new URL('../../',import.meta.url));
const sitemapFixture=new URL('../fixtures/seo-queue-batch2-sitemap-reviewed.json',import.meta.url);
export const seoQueueSitemapReview=fs.existsSync(sitemapFixture)?JSON.parse(fs.readFileSync(sitemapFixture,'utf8')):null;
const dateFixture=new URL('../fixtures/seo-queue-batch2-date-infrastructure-reviewed.json',import.meta.url);
export const seoQueueDateInfrastructureReview=fs.existsSync(dateFixture)?JSON.parse(fs.readFileSync(dateFixture,'utf8')):{};
const datePaths=['content/content-registry.mjs','content/site-locales.mjs'];
export function restoreReviewedSeoQueueSource(source,file){
 source=beforeStoreAge(source,file);
 if(file==='index.html')source=beforeHomeRefresh(source,file);
 source=restoreReviewedContinuationDateSource(source,file);
 const review=file==='sitemap.xml'?seoQueueSitemapReview?.states.find(r=>r.after===hash(source)):datePaths.includes(file)?seoQueueDateInfrastructureReview[file]?.states.find(r=>r.after===hash(source)):seoQueueReviews[file];
 if(!review||hash(source)!==review.after)return source;
 let restored=Buffer.isBuffer(source)?source.toString('utf8'):source;
 for(const [now,before] of review.fragments){assert.equal(restored.split(now).length,2,file+': unique SEO admission');restored=restored.replace(now,()=>before)}
 assert.equal(hash(restored),review.before,file+': exact immutable SEO parent');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
export function createSeoQueueHistoricalReader(paths){
 assert.ok(Array.isArray(paths));assert.equal(new Set(paths).size,paths.length);
 for(const file of paths)assert.ok(file==='sitemap.xml'||datePaths.includes(file)||Object.values(approvedFiles).includes(file),'explicit SEO historical path: '+file);
 const allowed=new Set(paths);
 return function readSeoQueueHistorical(file,...options){
  const source=fs.readFileSync(file,...options);
  if(!(typeof file==='string'||file instanceof URL))return source;
  const absolute=file instanceof URL?fileURLToPath(file):path.resolve(file);
  const relative=path.relative(root,absolute).split(path.sep).join('/');
  return allowed.has(relative)?restoreReviewedSeoQueueSource(source,relative):source;
 };
}
export function createSeoQueueHistoricalProjection(paths){
 assert.ok(Array.isArray(paths));assert.equal(new Set(paths).size,paths.length);
 for(const file of paths)assert.ok(file==='sitemap.xml'||datePaths.includes(file)||Object.values(approvedFiles).includes(file),'explicit SEO historical path: '+file);
 const allowed=new Set(paths);
 return (source,file)=>allowed.has(file)?restoreReviewedSeoQueueSource(source,file):source;
}
const moduleData=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
export function readSeoDateHistoricalConfiguration(){
 const file='content/site-locales.mjs',source=fs.readFileSync(new URL('../../'+file,import.meta.url),'utf8');
 return import(moduleData(restoreReviewedSeoQueueSource(source,file)));
}
export function readSeoDateHistoricalRegistry(){
 const localeFile='content/site-locales.mjs',file='content/content-registry.mjs';
 const localeSource=restoreReviewedSeoQueueSource(fs.readFileSync(new URL('../../'+localeFile,import.meta.url),'utf8'),localeFile);
 let source=restoreReviewedSeoQueueSource(fs.readFileSync(new URL('../../'+file,import.meta.url),'utf8'),file);
 source=source.replace('from "./site-locales.mjs"','from '+JSON.stringify(moduleData(localeSource)));
 return import(moduleData(source));
}
