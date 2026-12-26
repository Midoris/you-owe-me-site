import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/payment-plan-calculator/index.html"]);
import {normalizeReviewedRepeatedBorrowingReaderSource} from '../tests/helpers/reviewed-repeated-borrowing-reader.mjs';
import {normalizeReviewedPaymentPlanReaderSource} from '../tests/helpers/reviewed-payment-plan-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedRepeatBorrowingOpeningSource,normalizeReviewedGroupPaybackEditorialSource,normalizeReviewedRepeatBorrowEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>{const source=normalizeReviewedRepeatedBorrowingReaderSource(projectSeoQueue(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file),file);return file==='tools/payment-plan-calculator/index.html'?normalizeReviewedPaymentPlanReaderSource(source,file):source;};
const base='99a26f00af2eb4f8d50c2180c10565b5a36311a7';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/repeat-borrowing-editorial-reviewed-admissions.json'));
const allowed=['blog/how-to-handle-a-friend-who-keeps-borrowing-money/index.html','styles/friend-keeps-borrowing-money.css','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/content-registry.mjs','sitemap.xml','tools/payment-plan-calculator/index.html','scripts/payment-plan-calculator.js'];
test('repeat-borrowing article and exact prior calendar repair reviewed fragments reverse only exact unique changes on eight agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedGroupPaybackEditorialSource(normalizeReviewedRepeatBorrowingOpeningSource(read(file),file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedRepeatBorrowEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedRepeatBorrowEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('repeat-borrowing and calendar asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/friend-keeps-borrowing-money.css','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','scripts/payment-plan-calculator.js']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within repeat-borrowing article and exact prior calendar repair fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedGroupPaybackEditorialSource(normalizeReviewedRepeatBorrowingOpeningSource(read(file),file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+':mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));assert.notEqual(changed,current,file+':mutation applied');
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
