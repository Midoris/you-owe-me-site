import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedPoliteNoFinancialHelpSource,normalizeReviewedLoanSolutionEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const base='c715c1dd5f36a385c3af3ad7b997ea600aa5c376';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/loan-solution-editorial-reviewed-admissions.json'));
const allowed=['solutions/personal-loan-repayment-tracker/index.html','styles/personal-loan-repayment-tracker.css','content/content-registry.mjs','sitemap.xml','content/site-locales.mjs','scripts/iphone-handoff.mjs'];
test('personal loan solution and exact English route cache reviewed fragments reverse only exact unique changes on six agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPoliteNoFinancialHelpSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(previous.includes(now),false,file);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedLoanSolutionEditorialSource(previous,file),previous,file);
  assert.equal(normalizeReviewedLoanSolutionEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedLoanSolutionEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('loan solution asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/personal-loan-repayment-tracker.css','scripts/iphone-handoff.mjs']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within personal loan solution and exact English route cache fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPoliteNoFinancialHelpSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+': unique mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));assert.notEqual(changed,current,file+': mutation applied');
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
