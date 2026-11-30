import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {normalizeReviewedPaybackEditorialSource, normalizeReviewedSeoSource, normalizeReviewedBorrowEditorialSource, normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const base = '5e1c53985065f49bc7b8a9070a5415cbf493ad46';
const admissions = JSON.parse(read('tests/fixtures/borrow-editorial-reviewed-admissions.json'));
const allowed = new Set(['blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html', 'scripts/friend-borrow-money-answer.js', 'scripts/friend-borrow-post-copy.js', 'styles/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward.css', 'scripts/iphone-handoff-analytics-bridge.mjs', 'scripts/analytics.js', 'content/site-locales.mjs']);

test('editorial admissions reverse only unique literal fragments on the reviewed page and controller', () => {
  assert.deepEqual(Object.keys(admissions).sort(), [...allowed].sort());
  for (const [file, pairs] of Object.entries(admissions)) {
    assert.ok(allowed.has(file), file);
    const current = normalizeReviewedPaybackEditorialSource(read(file),file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, before);
    }
    assert.equal(restored, previous, file);
    assert.equal(normalizeReviewedBorrowEditorialSource(current, file), previous, file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(previous, file), file);
  }
});

test('the CSS asset admission accepts only its reviewed blob and keeps other hashes visible', () => {
  const file = 'styles/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward.css';
  const current = execFileSync('git', ['hash-object', file], {encoding: 'utf8'}).trim();
  const previous = execFileSync('git', ['rev-parse', base + ':' + file], {encoding: 'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file, current), previous);
  assert.equal(normalizeReviewedAssetHash(file, 'unreviewed-' + current), 'unreviewed-' + current);
  assert.equal(normalizeReviewedAssetHash('styles/unreviewed.css', current), current);
});

test('unreviewed changes inside admitted fragments and duplicate fragments remain observable', () => {
  for (const [file, pairs] of Object.entries(admissions)) {
    const current = normalizeReviewedPaybackEditorialSource(read(file),file);
    const baseline = normalizeReviewedSeoSource(execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'}), file);
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedSeoSource(changed, file), baseline, file);
      assert.notEqual(normalizeReviewedSeoSource(current + now, file), baseline, file);
    }
  }
});
