import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedReminderHeroSource,normalizeReviewedPoliteNoAcquisitionSource,normalizeReviewedRoommateWorkflowSource,normalizeReviewedPoliteNoFinancialHelpSource,normalizeReviewedPaybackEditorialSource,normalizeReviewedPoliteNoEditorialSource,normalizeReviewedSeoSource,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const base='2b00149fbccc6698d99cba7993043fbce0557e96';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/polite-no-editorial-reviewed-admissions.json'));
const financialHelpAdmissions=JSON.parse(read('tests/fixtures/polite-no-financial-help-reviewed-admissions.json'));
const financialHelpBase='bc6b3701266f5871f1bdb37af73b26bb26cf7c37';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/polite-no-acquisition-reviewed-admissions.json'));
const acquisitionBase='7247917479df0cb1ef96c0c59e309340a5c2aefd';
const acquisitionPaths=['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','styles/polite-money-reminder-answer.css'];
const allowed=['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js','content/content-registry.mjs','sitemap.xml'];
test('polite refusal reviewed fragments reverse only exact unique changes on five agreed paths',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedReminderHeroSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before]of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,file),parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(parent,file),parent,file+': reviewed parent remains stable');
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(Buffer.from(current),file).toString(),parent,file);
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,'unreviewed/'+file),current,'wrong path stays observable');
 }
 assert.deepEqual(Object.keys(financialHelpAdmissions).sort(),['blog/how-to-politely-say-no-when-people-ask-for-money/index.html','content/content-registry.mjs','sitemap.xml'].sort());
 for(const [file,pairs] of Object.entries(financialHelpAdmissions)){
  const current=normalizeReviewedRoommateWorkflowSource(read(file),file),previous=execFileSync('git',['show',financialHelpBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedPoliteNoFinancialHelpSource(current,file),previous,file);
  assert.equal(normalizeReviewedPoliteNoFinancialHelpSource(Buffer.from(current),file).toString(),previous,file);
 }
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPaybackEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedPoliteNoEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedPoliteNoEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
 }
});
test('refusal asset aliases admit only exact reviewed hashes and retain older reviewed versions',()=>{
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json'));
 for(const file of ['styles/polite-money-reminder-answer.css','scripts/repayment-reminder-text-examples.js']){
  const map=versions[file],hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();
  assert.ok(map.additional[hash]);assert.equal(normalizeReviewedAssetHash(file,hash),map.additional[hash]);
  const sha=createHash('sha256').update(read(file)).digest('hex');assert.ok(map.additional[sha]);assert.equal(normalizeReviewedAssetHash(file,sha),map.additional[sha]);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(map.current)assert.equal(normalizeReviewedAssetHash(file,map.current),map.previous);
 }
});
test('mutations within polite refusal fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedReminderHeroSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});
  assert.equal(normalizeReviewedPoliteNoAcquisitionSource(current,file),parent,file+': unmutated positive control');
  for(const [now]of pairs){assert.equal(current.split(now).length,2,file+': calibrated unique mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedPoliteNoAcquisitionSource(changed,file),parent,file);
   assert.notEqual(normalizeReviewedPoliteNoAcquisitionSource(current+now,file),parent,file);
  }
 }
 for(const [fixture,normalize] of [[admissions,normalizeReviewedPaybackEditorialSource],[financialHelpAdmissions,normalizeReviewedRoommateWorkflowSource]])for(const [file,pairs] of Object.entries(fixture)){
  const current=normalize(read(file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+': calibrated unique mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
