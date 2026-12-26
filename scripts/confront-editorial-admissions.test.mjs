import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html"]);
import {normalizeReviewedConfrontReaderSource} from '../tests/helpers/reviewed-confront-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedPaymentPlanEditorialSource,normalizeReviewedConfrontEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>projectContinuation(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file);
const base='ddbecc88bd23a94ec2690a7c75b14664fccc70a7';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/confront-editorial-reviewed-admissions.json'));
const allowed=['blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html','styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/content-registry.mjs','sitemap.xml'];
test('confrontation page page reviewed fragments reverse only exact unique changes on seven agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPaymentPlanEditorialSource(normalizeReviewedConfrontReaderSource(read(file),file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedConfrontEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedConfrontEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('confrontation page asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within confrontation page page fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPaymentPlanEditorialSource(normalizeReviewedConfrontReaderSource(read(file),file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
