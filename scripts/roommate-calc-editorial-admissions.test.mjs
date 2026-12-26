import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["content/content-registry.mjs", "content/site-locales.mjs"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedMoneyOwedAcquisitionSource,normalizeReviewedRoommateCalcAcquisitionSource,normalizeReviewedRunningBalanceEditorialSource,normalizeReviewedRoommateCalcEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file);
const base='745deaf88aec297d9cb5f5e8903d756d88ef48a1';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/roommate-calc-editorial-reviewed-admissions.json'));
const allowed=['tools/roommate-bill-split-calculator/index.html','styles/roommate-bill-split-calculator.css','scripts/roommate-bill-split-model.js','scripts/roommate-bill-split-calculator.js','content/content-registry.mjs','sitemap.xml'];
test('roommate calculator page reviewed fragments reverse only exact unique changes on six agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedRunningBalanceEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedRoommateCalcEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedRoommateCalcEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('roommate calculator asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/roommate-bill-split-calculator.css','scripts/roommate-bill-split-model.js','scripts/roommate-bill-split-calculator.js']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within roommate calculator page fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedRunningBalanceEditorialSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});

const acquisitionBase='aa15b717fdf9f933471a777f8710c9f6579058af';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/roommate-calc-acquisition-reviewed-admissions.json'));
const acquisitionPaths=['content/content-registry.mjs','scripts/roommate-bill-split-calculator.js','sitemap.xml','styles/roommate-bill-split-calculator.css','tools/roommate-bill-split-calculator/index.html'];
test('roommate acquisition fragments reverse to the explicit parent with direct/full-chain positive controls',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedMoneyOwedAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(current,file),parent,file+': direct positive');assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(normalizeReviewedRoommateCalcAcquisitionSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive');
 }
});
test('roommate acquisition mutations and duplicate fragments remain observable against the calibrated parent',()=>{
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedMoneyOwedAcquisitionSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);assert.equal(normalizeReviewedRoommateCalcAcquisitionSource(current,file),parent,file+': unmutated positive');assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedRoommateCalcAcquisitionSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);}assert.notEqual(normalizeReviewedRoommateCalcAcquisitionSource(current+now,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);}
 }
});
