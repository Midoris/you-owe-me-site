import {beforeStoreAge} from '../tests/helpers/store-age-history.mjs';
import {beforeHomeRefresh} from '../tests/helpers/home-locales-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {seoQueueReviews,restoreReviewedSeoQueueSource,createSeoQueueHistoricalReader} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
const root=new URL('../',import.meta.url),read=file=>fs.readFileSync(new URL(file,root),'utf8');
const hash=source=>createHash('sha256').update(source).digest('hex');
for(const[file,review]of Object.entries(seoQueueReviews)){
 test(file+': current raw SEO fields match the approved text and exact reviewed page',()=>{
  const current=read(file),dom=parseStaticPage(current);assert.equal(hash(beforeHomeRefresh(beforeStoreAge(current,file),file)),review.after);
  assert.equal(dom.querySelector('title').textContent,review.expected_title);
  for(const[selector,key]of [['meta[property="og:title"]','og'],['meta[name="twitter:title"]','twitter']])assert.equal(dom.querySelector(selector).getAttribute('content'),review.expected_titles?.[key]||review.expected_title,selector);
  for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(dom.querySelector(selector).getAttribute('content'),review.expected_description,selector);
  const graph=JSON.parse(current.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const checks=review.jsonld_checks||[{type:'WebPage',property:'name',value:review.expected_title},{type:'WebPage',property:'description',value:review.expected_description}];
  for(const check of checks)assert.equal(graph.find(x=>x['@type']===check.type)[check.property],check.value);
  for(const check of review.text_checks||[]){const href=check.selector.match(/^a\[href="(.*?)"\]$/)?.[1];const node=href?dom.querySelectorAll("a[href]").find(n=>n.getAttribute("href")===href):dom.querySelector(check.selector);assert.ok(node,check.selector);assert.equal(node.textContent,check.text,check.selector);}
 });
 test(file+': exact inverse restores only the approved metadata changes',()=>{
  const current=read(file),parent=execFileSync('git',['show','9f3001f593456935384e05c8e1f0402a2661f588:'+file],{cwd:root,encoding:'utf8'});assert.equal(hash(parent),review.before);assert.equal(restoreReviewedSeoQueueSource(current,file),parent);assert.equal(restoreReviewedSeoQueueSource(parent,file),parent);assert.equal(restoreReviewedSeoQueueSource(Buffer.from(current),file).toString(),parent);assert.equal(restoreReviewedSeoQueueSource(restoreReviewedSeoQueueSource(current,file),file),parent);
  assert.equal(restoreReviewedSeoQueueSource(current,'wrong/'+file),current);assert.equal(restoreReviewedSeoQueueSource(current+' ',file),current+' ');
  for(const[fragment]of review.fragments){assert.equal(current.split(fragment).length,2);for(const position of[0,Math.floor(fragment.length/2),fragment.length]){const changed=current.replace(fragment,()=>fragment.slice(0,position)+'UNREVIEWED'+fragment.slice(position));assert.equal(restoreReviewedSeoQueueSource(changed,file),changed)}assert.equal(restoreReviewedSeoQueueSource(current+fragment,file),current+fragment)}
 });
 test(file+': historical reads require explicit paths and preserve raw current reads',()=>{
  const current=read(file),projected=createSeoQueueHistoricalReader([file])(new URL(file,root),'utf8');assert.equal(hash(projected),review.before);assert.equal(read(file),current);assert.equal(createSeoQueueHistoricalReader([])(new URL(file,root),'utf8'),current);assert.throws(()=>createSeoQueueHistoricalReader(['unknown/'+file]));assert.throws(()=>createSeoQueueHistoricalReader([file,file]));assert.equal(createSeoQueueHistoricalReader([file])(new URL('quick-start/index.html',root),'utf8'),read('quick-start/index.html'));
 });
}
