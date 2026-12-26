import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

// Per-page exact admissions; every historical suite also opts into fixed paths.
const approvedFiles={
 'seo-queue-01-reviewed.json':'tools/split-expense-calculator/index.html',
 'seo-queue-03-reviewed.json':'index.html',
 'seo-queue-04-reviewed.json':'blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html',
 'seo-queue-05-reviewed.json':'blog/how-to-remind-someone-they-owe-you-money-politely/index.html',
 'seo-queue-06-reviewed.json':'blog/how-to-politely-say-no-when-people-ask-for-money/index.html',
};
// A later per-page commit can add its fixture without changing an earlier one.
export const seoQueueReviewFiles=Object.keys(approvedFiles).filter(name=>fs.existsSync(new URL('../fixtures/'+name,import.meta.url)));
export const seoQueueReviews = Object.fromEntries(seoQueueReviewFiles.flatMap(name => Object.entries(JSON.parse(fs.readFileSync(new URL('../fixtures/'+name,import.meta.url),'utf8')).files)));
for(const name of seoQueueReviewFiles)assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(new URL('../fixtures/'+name,import.meta.url),'utf8')).files),[approvedFiles[name]]);
const hash = source => createHash('sha256').update(source).digest('hex');
const root = fileURLToPath(new URL('../../',import.meta.url));
export function restoreReviewedSeoQueueSource(source,file){
 const review=seoQueueReviews[file];
 if(!review||hash(source)!==review.after)return source;
 let restored=Buffer.isBuffer(source)?source.toString('utf8'):source;
 for(const [now,before] of review.fragments){assert.equal(restored.split(now).length,2,file+': unique SEO admission');restored=restored.replace(now,()=>before)}
 assert.equal(hash(restored),review.before,file+': exact immutable SEO parent');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
export function createSeoQueueHistoricalReader(paths){
 assert.ok(Array.isArray(paths));assert.equal(new Set(paths).size,paths.length);
 for(const file of paths)assert.ok(Object.values(approvedFiles).includes(file),'explicit SEO historical path: '+file);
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
 for(const file of paths)assert.ok(Object.values(approvedFiles).includes(file),'explicit SEO historical path: '+file);
 const allowed=new Set(paths);
 return (source,file)=>allowed.has(file)?restoreReviewedSeoQueueSource(source,file):source;
}
