import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {normalizeReviewedFirstRequestAcquisitionSource,normalizeReviewedReminderTimingSource,normalizeReviewedPoliteNoEditorialSource,normalizeReviewedSeoSource, normalizeReviewedReminderEditorialSource, normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const base = '1614fae29abd0b5bfa4a05ae934253fcd458d7fd';
const admissions = JSON.parse(read('tests/fixtures/reminder-editorial-reviewed-admissions.json'));
const timingAdmissions = JSON.parse(read('tests/fixtures/reminder-timing-reviewed-admissions.json'));
const timingBase = '1a87b90f3a14e8d4af265847561e912875d3bc80';
const timingPaths = ['blog/how-to-remind-someone-they-owe-you-money-politely/index.html', 'content/content-registry.mjs', 'sitemap.xml'];
const allowed = new Set(['blog/how-to-remind-someone-they-owe-you-money-politely/index.html', 'scripts/polite-reminder-post-copy.js', 'scripts/repayment-reminder-text-examples.js', 'styles/polite-money-reminder-answer.css']);

test('editorial admissions reverse only unique literal fragments on the reviewed page and controller', () => {
  assert.deepEqual(Object.keys(timingAdmissions).sort(), timingPaths.sort());
  for (const [file, pairs] of Object.entries(timingAdmissions)) {
    const current = normalizeReviewedFirstRequestAcquisitionSource(read(file), file);
    const parent = execFileSync('git', ['show', timingBase + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.ok(now.length > 0);
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, () => before);
    }
    assert.equal(restored, parent, file);
    assert.equal(normalizeReviewedReminderTimingSource(current, file), parent, file);
    assert.equal(normalizeReviewedReminderTimingSource(Buffer.from(current), file).toString(), parent, file);
    assert.equal(normalizeReviewedReminderTimingSource(current, 'unreviewed/' + file), current, 'wrong path stays observable');
  }
  assert.deepEqual(Object.keys(admissions).sort(), [...allowed].sort());
  for (const [file, pairs] of Object.entries(admissions)) {
    assert.ok(allowed.has(file), file);
    const current = normalizeReviewedPoliteNoEditorialSource(read(file),file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, before);
    }
    assert.equal(restored, previous, file);
    assert.equal(normalizeReviewedReminderEditorialSource(current, file), previous, file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(previous, file), file);
  }
});

test('the CSS asset admission accepts only its reviewed blob and keeps other hashes visible', () => {
  const file = 'styles/polite-money-reminder-answer.css';
  const current = execFileSync('git', ['hash-object', file], {encoding: 'utf8'}).trim();
  const previous = execFileSync('git', ['rev-parse', base + ':' + file], {encoding: 'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file, current), previous);
  assert.equal(normalizeReviewedAssetHash(file, 'unreviewed-' + current), 'unreviewed-' + current);
  assert.equal(normalizeReviewedAssetHash('styles/unreviewed.css', current), current);
});

test('unreviewed changes inside admitted fragments and duplicate fragments remain observable', () => {
  for (const [file, pairs] of Object.entries(timingAdmissions)) {
    const current = normalizeReviewedFirstRequestAcquisitionSource(read(file), file);
    const parent = execFileSync('git', ['show', timingBase + ':' + file], {encoding: 'utf8'});
    assert.equal(normalizeReviewedReminderTimingSource(current, file), parent, file + ': unmutated positive control');
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedReminderTimingSource(changed, file), parent, file);
      assert.notEqual(normalizeReviewedReminderTimingSource(current + now, file), parent, file);
    }
  }
  for (const [file, pairs] of Object.entries(admissions)) {
    const current = normalizeReviewedPoliteNoEditorialSource(read(file),file);
    const baseline = normalizeReviewedSeoSource(execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'}), file);
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedSeoSource(changed, file), baseline, file);
      assert.notEqual(normalizeReviewedSeoSource(current + now, file), baseline, file);
    }
  }
});
