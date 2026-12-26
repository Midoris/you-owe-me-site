import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Exact reviewed pilot only. Unknown bytes and wrong paths remain observable.
export const splitTop10Review = JSON.parse(readFileSync(new URL('../fixtures/split-top10-reviewed.json', import.meta.url), 'utf8'));
const hash = source => createHash('sha256').update(source).digest('hex');
export function restoreReviewedSplitTop10Source(source, file) {
  const review = splitTop10Review.files[file];
  if (!review || hash(source) !== review.after) return source;
  let restored = Buffer.isBuffer(source) ? source.toString('utf8') : source;
  for (const [now, before] of review.fragments) {
    assert.equal(restored.split(now).length, 2, file + ': unique reviewed fragment');
    restored = restored.replace(now, () => before);
  }
  assert.equal(hash(restored), review.before, file + ': exact immutable parent');
  return Buffer.isBuffer(source) ? Buffer.from(restored) : restored;
}
