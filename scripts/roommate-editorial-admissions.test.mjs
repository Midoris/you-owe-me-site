import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {inverse as top10Inverse} from '../tests/helpers/reviewed-roommates-top10.mjs';
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {normalizeReviewedRoommateExampleSource,normalizeReviewedRoommateAcquisitionSource,normalizeReviewedHomeSeoMenuSource,normalizeReviewedRoommateWorkflowSource,normalizeReviewedPoliteNoEditorialSource,normalizeReviewedRoommateEditorialSource,normalizeReviewedSeoSource,normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>normalizeReviewedRoommateTemplateReaderSource(top10Inverse(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base='cb3fa6404b90d1445d5d32fc406457a2c75a52ac';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/roommate-editorial-reviewed-admissions.json'));
const workflowAdmissions=JSON.parse(read('tests/fixtures/roommate-workflow-reviewed-admissions.json'));
const workflowBase='f7cff8e92f2e072f9555c3c0108b8bba82d7c27e';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/roommate-acquisition-reviewed-admissions.json'));
const acquisitionBase='c9686a153ed807e8daae2e03eeb73e7ed67c9b1c';
const allowed=['tools/roommate-expense-tracker-template/index.html','styles/roommate-expense-tracker-template.css','scripts/build-roommate-expense-tracker-workbook.mjs','content/content-registry.mjs','sitemap.xml'];
test('roommate reviewed fragments reverse only exact unique changes on five agreed paths',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions),['tools/roommate-expense-tracker-template/index.html']);
 for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedRoommateExampleSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);
  assert.equal(normalizeReviewedRoommateAcquisitionSource(current,file),parent,file+': direct parent positive control');
  assert.equal(normalizeReviewedRoommateAcquisitionSource(parent,file),parent,file+': parent stability');
  assert.equal(normalizeReviewedRoommateAcquisitionSource(normalizeReviewedRoommateAcquisitionSource(current,file),file),parent,file+': idempotence');
  assert.equal(normalizeReviewedRoommateAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');
  assert.equal(normalizeReviewedRoommateAcquisitionSource(current,'unreviewed/'+file),current,file+': wrong path');
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': complete chain positive control');
 }

 assert.deepEqual(Object.keys(workflowAdmissions).sort(),['tools/roommate-expense-tracker-template/index.html','scripts/roommate-expense-tracker-template.js','content/content-registry.mjs','sitemap.xml'].sort());
 for(const [file,pairs] of Object.entries(workflowAdmissions)){
  const current=normalizeReviewedHomeSeoMenuSource(read(file),file),previous=execFileSync('git',['show',workflowBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedRoommateWorkflowSource(current,file),previous,file);
  assert.equal(normalizeReviewedRoommateWorkflowSource(Buffer.from(current),file).toString(),previous,file);
 }
 assert.deepEqual(Object.keys(admissions).sort(),allowed.sort());
 for(const [file,pairs] of Object.entries(admissions)){
  const current=normalizeReviewedPoliteNoEditorialSource(read(file),file),previous=old(file);let restored=current;
  for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,previous,file);
  assert.equal(normalizeReviewedRoommateEditorialSource(current,file),previous,file);
  assert.equal(normalizeReviewedRoommateEditorialSource(Buffer.from(current),file).toString(),previous,file);
  assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file);
 }
});
test('new roommate asset admissions accept only the reviewed blob, not arbitrary or unknown versions',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','scripts/build-roommate-expense-tracker-workbook.mjs','styles/roommate-expense-tracker-template.css','scripts/validate-roommate-expense-tracker-integration.mjs']){
  const hash=execFileSync('git',['hash-object',file],{encoding:'utf8'}).trim();const previous=execFileSync('git',['rev-parse',base+':'+file],{encoding:'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file,hash),previous);
  assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+hash),'unreviewed-'+hash);
  assert.equal(normalizeReviewedAssetHash('unreviewed/'+file,hash),hash);
  if(file!=='styles/roommate-expense-tracker-template.css'){const sha=x=>createHash('sha256').update(x).digest('hex');const currentSha=sha(readStoreAgeParent(new URL('../'+file,import.meta.url)));const previousSha=sha(execFileSync('git',['show',base+':'+file]));assert.equal(normalizeReviewedAssetHash(file,currentSha),previousSha);assert.equal(normalizeReviewedAssetHash(file,'unreviewed-'+currentSha),'unreviewed-'+currentSha);}
 }
});
test('mutations within roommate fragments and duplicate fragments remain observable to historical guards',()=>{
 for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedRoommateExampleSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});
  assert.equal(normalizeReviewedRoommateAcquisitionSource(current,file),parent,file+': unmutated positive control');
  const historicalParent=normalizeReviewedSeoSource(parent,file);
  assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive control');
  for(const [now] of pairs){
   for(const position of [0,Math.floor(now.length/2),now.length]){
    const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));
    assert.notEqual(normalizeReviewedRoommateAcquisitionSource(changed,file),parent,file);
    assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);
   }
   assert.notEqual(normalizeReviewedRoommateAcquisitionSource(current+now,file),parent,file);
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);
  }
 }

 for(const [fixture,normalize] of [[admissions,normalizeReviewedPoliteNoEditorialSource],[workflowAdmissions,normalizeReviewedHomeSeoMenuSource]])for(const [file,pairs] of Object.entries(fixture)){
  const current=normalize(normalizeReviewedRoommateExampleSource(read(file),file),file),baseline=normalizeReviewedSeoSource(old(file),file);
  for(const [now] of pairs){assert.equal(current.split(now).length,2,file+': calibrated mutation target');const middle=Math.floor(now.length/2);const changed=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED CHANGE\n'+now.slice(middle));
   assert.notEqual(normalizeReviewedSeoSource(changed,file),baseline,file);
   assert.notEqual(normalizeReviewedSeoSource(current+now,file),baseline,file);
  }
 }
});
