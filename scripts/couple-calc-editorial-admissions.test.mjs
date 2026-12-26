import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/couple-shared-expense-balance-calculator/index.html"]);
import {normalizeReviewedCoupleBalanceReaderSource} from '../tests/helpers/reviewed-couple-balance-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedLoanSolutionEditorialSource,normalizeReviewedCoupleCalcEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>normalizeReviewedCoupleBalanceReaderSource(projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base='1f37d90b36835e1202aa8baa8ccb2725eb823a00';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/couple-calc-editorial-reviewed-admissions.json'));
const allowed=['tools/couple-shared-expense-balance-calculator/index.html','styles/couple-shared-expense-balance-calculator.css','scripts/couple-shared-expense-balance-calculator.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/content-registry.mjs','sitemap.xml','scripts/generate-iphone-handoff-qr.swift','images/shared/iphone-handoff/manifest.json'];
test('couple calculator and exact stock QR extension reviewed fragments reverse only exact unique changes on nine agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedLoanSolutionEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(previous.includes(now),false,file);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedCoupleCalcEditorialSource(previous,file),previous,file);
  assert.equal(normalizeReviewedCoupleCalcEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedCoupleCalcEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('couple calculator asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/couple-shared-expense-balance-calculator.css','scripts/couple-shared-expense-balance-calculator.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','images/shared/iphone-handoff/manifest.json']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within couple calculator and exact stock QR extension fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedLoanSolutionEditorialSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+':mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));assert.notEqual(changed,current,file+':mutation applied');
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
