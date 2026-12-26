import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-family-for-temporary-financial-help/index.html"]);
import {inverse as top10Inverse} from '../tests/helpers/reviewed-family-top10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedHomeLedgerSource,normalizeReviewedFamilyHelpAcquisitionSource,normalizeReviewedRoommateCalcEditorialSource,normalizeReviewedFamilyHelpEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>top10Inverse(projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base='a8f7f138b10a4b23307bf4d785ecb4c8f79dc0af';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/family-help-editorial-reviewed-admissions.json'));
const allowed=['blog/how-to-ask-family-for-temporary-financial-help/index.html','styles/temporary-financial-help-answer.css','scripts/temporary-financial-help-answer.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/content-registry.mjs','sitemap.xml'];
test('family-help page reviewed fragments reverse only exact unique changes on seven agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedRoommateCalcEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedFamilyHelpEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedFamilyHelpEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('family-help asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/temporary-financial-help-answer.css','scripts/temporary-financial-help-answer.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within family-help page fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedRoommateCalcEditorialSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});

const acquisitionBase='4fe7b8d68fda262421b59169610b2160651aacea';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/family-help-acquisition-reviewed-admissions.json'));
const acquisitionPaths=['blog/how-to-ask-family-for-temporary-financial-help/index.html', 'content/content-registry.mjs', 'sitemap.xml'];
test('family-help acquisition fragments have direct/full-chain parent positive controls and stable unique inverses',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedHomeLedgerSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(current,file),parent,file+': direct positive');assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyHelpAcquisitionSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive');
 }
});
test('family-help acquisition mutations and duplicates stay visible against their calibrated parent',()=>{
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedHomeLedgerSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);assert.equal(normalizeReviewedFamilyHelpAcquisitionSource(current,file),parent,file+': unmutated positive');assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedFamilyHelpAcquisitionSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);}assert.notEqual(normalizeReviewedFamilyHelpAcquisitionSource(current+now,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);}
 }
});
