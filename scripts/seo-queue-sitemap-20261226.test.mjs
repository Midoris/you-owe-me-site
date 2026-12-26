import { beforeStoreAge } from '../tests/helpers/store-age-history.mjs';
import {restoreReviewedContinuationDateSource as projectContinuationDate} from '../tests/helpers/reviewed-seo-continuation-dates-20261226.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {seoQueueSitemapReview as review,seoQueueDateInfrastructureReview,restoreReviewedSeoQueueSource as inverse} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
test('SEO sitemap history admits only the four exact cumulative page-date commits',()=>{
 const parent=execFileSync('git',['show',review.base+':sitemap.xml'],{encoding:'utf8'});assert.equal(hash(parent),review.before);
 for(const state of review.states){let source=parent;for(const[now,before]of state.fragments){assert.equal(source.split(before).length,2);source=source.replace(before,()=>now)}assert.equal(hash(source),state.after);assert.equal(inverse(source,'sitemap.xml'),parent);assert.equal(inverse(Buffer.from(source),'sitemap.xml').toString(),parent);assert.equal(inverse(source,'unknown/sitemap.xml'),source);assert.equal(inverse(inverse(source,'sitemap.xml'),'sitemap.xml'),parent);
  for(const[now]of state.fragments){for(const pos of[0,Math.floor(now.length/2),now.length]){const changed=source.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(inverse(changed,'sitemap.xml'),changed)}assert.equal(inverse(source+now,'sitemap.xml'),source+now)}assert.equal(inverse(source+' ','sitemap.xml'),source+' ');
 }
 const rawCurrent=fs.readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8'), current=projectContinuationDate(rawCurrent,'sitemap.xml');assert.ok([review.before,...review.states.map(s=>s.after)].includes(hash(current)));assert.equal(inverse(current,'sitemap.xml'),parent);
});
for(const[file,admission]of Object.entries(seoQueueDateInfrastructureReview))test(file+': infrastructure dates retain exact cumulative parents and expose every unknown edit',()=>{
 const parent=execFileSync('git',['show',admission.base+':'+file],{encoding:'utf8',maxBuffer:4*1024*1024});assert.equal(hash(parent),admission.before);
 for(const state of admission.states){let source=parent;for(const[now,before]of state.fragments){assert.equal(source.split(before).length,2);source=source.replace(before,()=>now)}assert.equal(hash(source),state.after);assert.equal(inverse(source,file),parent);assert.equal(inverse(Buffer.from(source),file).toString(),parent);assert.equal(inverse(source,'unknown/'+file),source);assert.equal(inverse(inverse(source,file),file),parent);
  for(const[now]of state.fragments){for(const pos of[0,Math.floor(now.length/2),now.length]){const changed=source.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(inverse(changed,file),changed)}assert.equal(inverse(source+now,file),source+now)}assert.equal(inverse(source+' ',file),source+' ');
 }
 const rawCurrent=fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'), current=projectContinuationDate(beforeStoreAge(rawCurrent,file),file);assert.ok([admission.before,...admission.states.map(s=>s.after)].includes(hash(current)));assert.equal(inverse(current,file),parent);
});
