import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["de/tools/ausgaben-aufteilen/index.html", "ar/tools/split-expense-calculator/index.html"]);
import {normalizeReviewedSplitJaReaderSource} from '../tests/helpers/reviewed-split-ja-reader.mjs';
import {normalizeReviewedSplitFrReaderSource} from '../tests/helpers/reviewed-split-fr-reader.mjs';
import {normalizeReviewedSplitArReaderSource} from '../tests/helpers/reviewed-split-ar-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {normalizeReviewedRoommateCalcAcquisitionSource, normalizeReviewedSplitAcquisitionSource, normalizeReviewedSeoSource, normalizeReviewedSplitEditorialSource, normalizeReviewedBorrowEditorialSource, normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => projectContinuation(readFileSync(new URL('../' + file, import.meta.url), 'utf8'),file);
const base = '2a639ab6a51b2d8f587acbbdc15eb939eaee3073';
const admissions = JSON.parse(read('tests/fixtures/split-editorial-reviewed-admissions.json'));
const allowed = new Set(['tools/split-expense-calculator/index.html', 'scripts/split-expense-calculator.js', 'content/site-locales.mjs']);

test('editorial admissions reverse only unique literal fragments on the reviewed page and controller', () => {
  assert.deepEqual(Object.keys(admissions).sort(), [...allowed].sort());
  for (const [file, pairs] of Object.entries(admissions)) {
    assert.ok(allowed.has(file), file);
    const current = normalizeReviewedBorrowEditorialSource(read(file), file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, before);
    }
    assert.equal(restored, previous, file);
    assert.equal(normalizeReviewedSplitEditorialSource(current, file), previous, file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(previous, file), file);
  }
});

test('the CSS asset admission accepts only its reviewed blob and keeps other hashes visible', () => {
  const file = 'styles/split-expense-calculator.css';
  const current = execFileSync('git', ['hash-object', file], {encoding: 'utf8'}).trim();
  const previous = execFileSync('git', ['rev-parse', base + ':' + file], {encoding: 'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file, current), previous);
  assert.equal(normalizeReviewedAssetHash(file, 'unreviewed-' + current), 'unreviewed-' + current);
  assert.equal(normalizeReviewedAssetHash('styles/unreviewed.css', current), current);
});

test('unreviewed changes inside admitted fragments and duplicate fragments remain observable', () => {
  for (const [file, pairs] of Object.entries(admissions)) {
    const current = normalizeReviewedBorrowEditorialSource(read(file), file);
    const baseline = normalizeReviewedSeoSource(execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'}), file);
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedSeoSource(changed, file), baseline, file);
      assert.notEqual(normalizeReviewedSeoSource(current + now, file), baseline, file);
    }
  }
});

const acquisitionBase = '905ace3e8b5f70f9f4247a959ecdf0925df3c534';
const acquisitionAdmissions = JSON.parse(read('tests/fixtures/split-acquisition-reviewed-admissions.json'));
const acquisitionPaths = ['ar/tools/split-expense-calculator/index.html','content/content-registry.mjs','content/site-locales.mjs','de/tools/ausgaben-aufteilen/index.html','es/herramientas/calculadora-de-gastos-compartidos/index.html','fr/outils/calculateur-partage-depenses/index.html','it/strumenti/calcolatore-spese-condivise/index.html','ja/tools/split-expense-calculator/index.html','pl/narzedzia/kalkulator-podzialu-wydatkow/index.html','pt/ferramentas/calculadora-dividir-despesas/index.html','scripts/split-expense-calculator.js','sitemap.xml','styles/split-expense-calculator.css','tools/split-expense-calculator/index.html'];

test('calculator acquisition admissions have direct/full-chain parent positive controls and stable unique inverses',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedRoommateCalcAcquisitionSource(normalizeReviewedSplitArReaderSource(normalizeReviewedSplitFrReaderSource(normalizeReviewedSplitJaReaderSource(read(file),file),file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let reversed=current;
  for(const [now,before] of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(reversed.split(now).length,2,file);reversed=reversed.replace(now,()=>before);}
  assert.equal(reversed,parent,file);assert.equal(normalizeReviewedSplitAcquisitionSource(current,file),parent,file+': direct positive');assert.equal(normalizeReviewedSplitAcquisitionSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedSplitAcquisitionSource(normalizeReviewedSplitAcquisitionSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedSplitAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedSplitAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive');
 }
});

test('calculator acquisition mutations and duplicated fragments stay visible against their calibrated parent',()=>{
 for(const [file,pairs] of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedRoommateCalcAcquisitionSource(normalizeReviewedSplitArReaderSource(normalizeReviewedSplitFrReaderSource(normalizeReviewedSplitJaReaderSource(read(file),file),file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);
  assert.equal(normalizeReviewedSplitAcquisitionSource(current,file),parent,file+': unmutated positive');assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive');
  for(const [now] of pairs){for(const position of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedSplitAcquisitionSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);}assert.notEqual(normalizeReviewedSplitAcquisitionSource(current+now,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);}
 }
});
