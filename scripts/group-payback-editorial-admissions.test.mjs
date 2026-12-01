import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedKeepTrackEditorialSource,normalizeReviewedGroupPaybackEditorialSource,normalizeReviewedSeoSource,normalizeReviewedKoreanMoneyOwedIntegration,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const base='3498cbd25f10b9f81bf71b841e357f5ec8e5ab17';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/group-payback-editorial-reviewed-admissions.json'));
const allowed=['tools/group-payback-calculator/index.html','styles/group-payback-calculator.css','scripts/group-payback-calculator.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','content/content-registry.mjs','sitemap.xml','scripts/generate-iphone-handoff-qr.swift','images/shared/iphone-handoff/manifest.json'];
test('group-payback tool and exact QR extension reviewed fragments reverse only exact unique changes on nine agreed paths',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedKeepTrackEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(previous.includes(now),false,file);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedGroupPaybackEditorialSource(previous,file),previous,file);
  assert.equal(normalizeReviewedGroupPaybackEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedGroupPaybackEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
  if(file.endsWith("index.html"))assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current),normalizeReviewedKoreanMoneyOwedIntegration(previous));
 }
});
test('group-payback asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/group-payback-calculator.css','scripts/group-payback-calculator.js','scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','images/shared/iphone-handoff/manifest.json']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within group-payback tool and exact QR extension fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedKeepTrackEditorialSource(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   if(file.endsWith("index.html")){assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(current+now),normalizeReviewedKoreanMoneyOwedIntegration(old(file)));}
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
