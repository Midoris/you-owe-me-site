import {beforeStoreAge} from './store-age-history.mjs';
import {beforeHomeRefresh} from './home-locales-history.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const continuationRouteMap=JSON.parse(fs.readFileSync(new URL('../fixtures/seo-continuation-route-map.json',import.meta.url),'utf8'));
assert.deepEqual(Object.keys(continuationRouteMap).map(Number),Array.from({length:86},(_,i)=>i+21));
const allowed=new Set(Object.values(continuationRouteMap));assert.equal(allowed.size,86);
export const continuationReviews={};
for(const[rank,file]of Object.entries(continuationRouteMap)){
 const fixture=new URL('../fixtures/seo-continuation-'+rank.padStart(3,'0')+'-reviewed.json',import.meta.url);
 if(!fs.existsSync(fixture))continue;const entry=JSON.parse(fs.readFileSync(fixture,'utf8'));assert.equal(entry.rank,Number(rank));assert.deepEqual(Object.keys(entry.files),[file]);continuationReviews[file]=entry.files[file];
}
const hash=s=>createHash('sha256').update(s).digest('hex');
export function restoreReviewedContinuationSource(source,file){
 source=beforeStoreAge(source,file);
 if(file==='de/index.html'||file==='pl/index.html')source=beforeHomeRefresh(source,file);
 const review=continuationReviews[file];if(!review||hash(source)!==review.after)return source;
 let result=Buffer.isBuffer(source)?source.toString('utf8'):source;
 for(const[now,before]of review.fragments){assert.equal(result.split(now).length,2,file+': unique continuation fragment');result=result.replace(now,()=>before)}
 assert.equal(hash(result),review.before,file+': exact continuation parent');return Buffer.isBuffer(source)?Buffer.from(result):result;
}
export function createContinuationHistoricalProjection(paths){
 assert.ok(Array.isArray(paths));assert.equal(new Set(paths).size,paths.length);for(const file of paths)assert.ok(allowed.has(file),'fixed continuation path: '+file);const selected=new Set(paths);
 return(source,file)=>selected.has(file)?restoreReviewedContinuationSource(source,file):source;
}
export function createContinuationHistoricalReader(paths){
 const project=createContinuationHistoricalProjection(paths),root=fileURLToPath(new URL('../../',import.meta.url));
 return(file,...options)=>{const source=fs.readFileSync(file,...options);if(!(typeof file==='string'||file instanceof URL))return source;const absolute=file instanceof URL?fileURLToPath(file):path.resolve(file);return project(source,path.relative(root,absolute).split(path.sep).join('/'))};
}
