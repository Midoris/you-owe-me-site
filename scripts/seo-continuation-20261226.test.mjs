import {beforeStoreAge} from '../tests/helpers/store-age-history.mjs';
import {beforeHomeRefresh} from '../tests/helpers/home-locales-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {continuationReviews,restoreReviewedContinuationSource as inverse,createContinuationHistoricalReader} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
const root=new URL('../',import.meta.url),read=file=>fs.readFileSync(new URL(file,root),'utf8'),hash=s=>createHash('sha256').update(s).digest('hex');
const nodes=v=>Array.isArray(v)?v.flatMap(nodes):v&&typeof v==='object'?[v,...Object.values(v).flatMap(nodes)]:[];
for(const[file,review]of Object.entries(continuationReviews)){
 test(file+': continuation current raw metadata and JSON-LD match the exact approved source',()=>{
  const raw=read(file),dom=parseStaticPage(raw);assert.equal(hash(beforeHomeRefresh(beforeStoreAge(raw,file),file)),review.after);assert.equal(dom.querySelector('title').textContent,review.expected_title);if(review.expected_h1)assert.equal(dom.querySelector('h1').textContent.replace(/\s+/g,' ').trim(),review.expected_h1);
  for(const[key,value]of Object.entries(review.expected_meta)){const selector='meta['+(key.startsWith('og:')?'property':'name')+'="'+key+'"]';assert.equal(dom.querySelector(selector)?.getAttribute('content'),value,selector)}
  const schema=[...raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>nodes(JSON.parse(m[1])));
  for(const check of review.jsonld_checks)assert.ok(schema.some(n=>(Array.isArray(n['@type'])?n['@type']:[n['@type']]).includes(check.type)&&n[check.property]===check.value),JSON.stringify(check));
 });
 test(file+': continuation inverse is path/hash/Buffer bound and restores its immutable parent',()=>{
  const current=read(file),parent=execFileSync('git',['show','59227b8732c101e8137402d7c1cd17dbb9bf1e39:'+file],{cwd:root,encoding:'utf8',maxBuffer:4*1024*1024});assert.equal(hash(parent),review.before);assert.equal(inverse(current,file),parent);assert.equal(inverse(Buffer.from(current),file).toString(),parent);assert.equal(inverse(parent,file),parent);assert.equal(inverse(inverse(current,file),file),parent);assert.equal(inverse(current,'wrong/'+file),current);assert.equal(inverse(current+' ',file),current+' ');
  for(const[fragment]of review.fragments){assert.equal(current.split(fragment).length,2);for(const pos of[0,Math.floor(fragment.length/2),fragment.length]){const changed=current.replace(fragment,()=>fragment.slice(0,pos)+'UNREVIEWED'+fragment.slice(pos));assert.equal(inverse(changed,file),changed)}assert.equal(inverse(current+fragment,file),current+fragment)}
 });
 test(file+': continuation historical read requires an explicit fixed path while native reads remain current',()=>{
  const current=read(file);assert.equal(hash(createContinuationHistoricalReader([file])(new URL(file,root),'utf8')),review.before);assert.equal(createContinuationHistoricalReader([])(new URL(file,root),'utf8'),current);assert.equal(read(file),current);assert.throws(()=>createContinuationHistoricalReader(['unknown/'+file]));assert.throws(()=>createContinuationHistoricalReader([file,file]));
 });
}
