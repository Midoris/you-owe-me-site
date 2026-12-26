import {inverse as top10Inverse,routeReviews} from '../tests/helpers/reviewed-payback-top10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedSplitAcquisitionSource,normalizeReviewedFirstRequestAcquisitionSource,normalizeReviewedMoneyOwedEditorialSource,normalizeReviewedPaybackEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>top10Inverse(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file);
const base='cedbd217ccbbb4df5a54bb054d2b4fdc00483b4a';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/payback-editorial-reviewed-admissions.json'));
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/first-request-acquisition-reviewed-admissions.json'));
const acquisitionBase='46735bc81883c22e245f1cc5ef2776dbdd1baa59';
const acquisitionPaths=['blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html','styles/blog-first-repayment-request.css','content/content-registry.mjs','sitemap.xml'];
const allowed=['blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html','styles/blog-first-repayment-request.css','content/content-registry.mjs','sitemap.xml','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs'];
test('first repayment request reviewed fragments reverse only exact unique changes on six agreed paths',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedSplitAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before]of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);
  assert.equal(normalizeReviewedFirstRequestAcquisitionSource(current,file),parent,file);
  assert.equal(normalizeReviewedFirstRequestAcquisitionSource(parent,file),parent,file+': parent is stable through repeated historical normalization');
  assert.equal(normalizeReviewedFirstRequestAcquisitionSource(Buffer.from(current),file).toString(),parent,file);
  assert.equal(normalizeReviewedFirstRequestAcquisitionSource(current,'unreviewed/'+file),current,'wrong path stays observable');
 }
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedMoneyOwedEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedPaybackEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedPaybackEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('first request asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/blog-first-repayment-request.css','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within first repayment request fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedSplitAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});
  assert.equal(normalizeReviewedFirstRequestAcquisitionSource(current,file),parent,file+': unmutated positive control');
  for(const [now]of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedFirstRequestAcquisitionSource(changed,file),parent,file);
   assert.notEqual(normalizeReviewedFirstRequestAcquisitionSource(current+now,file),parent,file);
  }
 }
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedMoneyOwedEditorialSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
