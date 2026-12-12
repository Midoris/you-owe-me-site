import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {normalizeReviewedHomeLedgerSource,normalizeReviewedHomeAcquisitionSource, normalizeReviewedReminderTimingSource, normalizeReviewedHomeSeoMenuSource, normalizeReviewedRoommateEditorialSource, normalizeReviewedSeoSource, normalizeReviewedHomeEditorialSource, normalizeReviewedKoreanMoneyOwedIntegration, normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const base = 'f051d9e90efba8a06c9713b3269d25de7452ae29';
const admissions = JSON.parse(read('tests/fixtures/home-editorial-reviewed-admissions.json'));
const seoMenuAdmissions = JSON.parse(read('tests/fixtures/home-seo-menu-reviewed-admissions.json'));
const seoMenuBase = '56d4f7f398092ac68e6dcaa22e85ba893d2f4475';
const acquisitionAdmissions = JSON.parse(read('tests/fixtures/home-acquisition-reviewed-admissions.json'));
const acquisitionBase = 'ad672154789b16b4bf4bb032e730ac3d2183e739';
const allowed = new Set(['index.html', 'styles/landing-cleanup.css', 'content/content-registry.mjs']);

test('editorial admissions reverse only unique literal fragments on the reviewed page and controller', () => {
  assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),['index.html','styles/landing-cleanup.css'].sort());
  for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
    const current=normalizeReviewedHomeLedgerSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
    for(const [now,before] of pairs){assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
    assert.equal(restored,parent,file);
    assert.equal(normalizeReviewedHomeAcquisitionSource(current,file),parent,file+': direct parent positive control');
    assert.equal(normalizeReviewedHomeAcquisitionSource(parent,file),parent,file+': parent stability');
    assert.equal(normalizeReviewedHomeAcquisitionSource(normalizeReviewedHomeAcquisitionSource(current,file),file),parent,file+': idempotence');
    assert.equal(normalizeReviewedHomeAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');
    assert.equal(normalizeReviewedHomeAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');
    assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive control');
  }

  assert.deepEqual(Object.keys(seoMenuAdmissions).sort(), ['index.html','assets/js/main.js','content/site-locales.mjs','content/content-registry.mjs','sitemap.xml'].sort());
  for (const [file, pairs] of Object.entries(seoMenuAdmissions)) {
    const current=normalizeReviewedReminderTimingSource(read(file),file), previous=execFileSync('git',['show',seoMenuBase+':'+file],{encoding:'utf8'});let restored=current;
    for (const [now,before] of pairs) {assert.notEqual(now,current);assert.ok(now.length>0);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
    assert.equal(restored,previous,file);
    assert.equal(normalizeReviewedHomeSeoMenuSource(current,file),previous,file);
    assert.equal(normalizeReviewedHomeSeoMenuSource(Buffer.from(current),file).toString(),previous,file);
  }
  assert.deepEqual(Object.keys(admissions).sort(), [...allowed].sort());
  for (const [file, pairs] of Object.entries(admissions)) {
    assert.ok(allowed.has(file), file);
    const current = normalizeReviewedRoommateEditorialSource(read(file), file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, before);
    }
    assert.equal(restored, previous, file);
    assert.equal(normalizeReviewedHomeEditorialSource(current, file), previous, file);
    if (file === "index.html") assert.equal(normalizeReviewedKoreanMoneyOwedIntegration(current), normalizeReviewedKoreanMoneyOwedIntegration(previous));
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(previous, file), file);
  }
});

test('the CSS asset admission accepts only its reviewed blob and keeps other hashes visible', () => {
  const file = 'styles/landing-cleanup.css';
  const current = execFileSync('git', ['hash-object', file], {encoding: 'utf8'}).trim();
  const previous = execFileSync('git', ['rev-parse', base + ':' + file], {encoding: 'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file, current), previous);
  assert.equal(normalizeReviewedAssetHash(file, 'unreviewed-' + current), 'unreviewed-' + current);
  assert.equal(normalizeReviewedAssetHash('styles/unreviewed.css', current), current);
});

test('unreviewed changes inside admitted fragments and duplicate fragments remain observable', () => {
  for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
    const current=normalizeReviewedHomeLedgerSource(read(file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);
    assert.equal(normalizeReviewedHomeAcquisitionSource(current,file),parent,file+': unmutated positive control');
    assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive control');
    for(const [now] of pairs){
      for(const position of [0,Math.floor(now.length/2),now.length]){
        const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));
        assert.notEqual(normalizeReviewedHomeAcquisitionSource(changed,file),parent,file);
        assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);
      }
      assert.notEqual(normalizeReviewedHomeAcquisitionSource(current+now,file),parent,file);
      assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);
    }
  }

  for (const [file, pairs] of Object.entries(admissions)) {
    const current = normalizeReviewedRoommateEditorialSource(read(file),file);
    const baseline = normalizeReviewedSeoSource(execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'}), file);
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedSeoSource(changed, file), baseline, file);
      if (file === "index.html") assert.notEqual(normalizeReviewedKoreanMoneyOwedIntegration(changed), normalizeReviewedKoreanMoneyOwedIntegration(execFileSync("git", ["show", base + ":" + file], {encoding: "utf8"})));
      assert.notEqual(normalizeReviewedSeoSource(current + now, file), baseline, file);
    }
  }
  for (const [file, pairs] of Object.entries(seoMenuAdmissions)) {
    const current = normalizeReviewedReminderTimingSource(read(file), file);
    const parent = execFileSync('git', ['show', seoMenuBase + ':' + file], {encoding: 'utf8'});
    assert.equal(normalizeReviewedHomeSeoMenuSource(current, file), parent, file + ': unmutated positive control');
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedHomeSeoMenuSource(changed, file), parent, file);
      assert.notEqual(normalizeReviewedHomeSeoMenuSource(current + now, file), parent, file);
    }
  }
});
