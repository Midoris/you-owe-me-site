import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const fixture=new URL('../fixtures/seo-continuation-052-infrastructure-reviewed.json',import.meta.url);
export const continuationDateReviews=JSON.parse(fs.readFileSync(fixture,'utf8')).files;
assert.deepEqual(Object.keys(continuationDateReviews),['content/content-registry.mjs','sitemap.xml']);
const hash=s=>createHash('sha256').update(s).digest('hex');
export function restoreReviewedContinuationDateSource(source,file){
 const review=continuationDateReviews[file];if(!review||hash(source)!==review.after)return source;
 let restored=Buffer.isBuffer(source)?source.toString('utf8'):source;
 for(const[now,before]of review.fragments){assert.equal(restored.split(now).length,2,file+': unique continuation date admission');restored=restored.replace(now,()=>before)}
 assert.equal(hash(restored),review.before,file+': exact continuation date parent');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
