// Shared exact source assertions for separately reviewed page changes.
import assert from 'node:assert/strict';

export function assertExactReviewedInverses({files, admissions, readSource, readBase, normalize, normalizeAll, prepareCurrent = source => source}) {
  assert.deepEqual(Object.keys(admissions).sort(), [...files].sort(), 'Exact admitted source paths');
  let fragments = 0, mutatedInputs = 0, duplicateInputs = 0;
  for (const file of files) {
    const current = prepareCurrent(readSource(file), file);
    const previous = readBase(file);
    assert.equal(typeof current, 'string', file + ': current UTF-8 text');
    assert.equal(typeof previous, 'string', file + ': base UTF-8 text');
    assert.ok(Array.isArray(admissions[file]) && admissions[file].length, file + ': literal inverse list');
    let restored = current;
    for (const pair of admissions[file]) {
      assert.equal(pair.length, 2, file + ': literal pair');
      const [now, was] = pair;
      assert.equal(typeof now, 'string');
      assert.equal(typeof was, 'string');
      assert.ok(now.length > 0, file + ': nonempty current fragment');
      assert.notEqual(now, current, file + ': no whole-file allowance');
      assert.equal(restored.split(now).length, 2, file + ': unique inverse target');
      restored = restored.replace(now, () => was);
      fragments++;
    }
    assert.equal(restored, previous, file + ': exact original bytes');
    assert.equal(normalize(current, file), previous, file + ': direct inverse');
    assert.equal(normalize(previous, file), previous, file + ': parent safety');
    assert.equal(normalize(normalize(current, file), file), previous, file + ': idempotence');
    const bufferResult = normalize(Buffer.from(current), file);
    assert.ok(Buffer.isBuffer(bufferResult), file + ': Buffer preserved');
    assert.equal(bufferResult.toString(), previous, file + ': Buffer inverse');
    assert.equal(normalize(current, 'unknown/' + file), current, file + ': path isolation');
    const baseline = normalizeAll(previous, file);
    assert.equal(normalizeAll(current, file), baseline, file + ': historical chain');
    for (const [now] of admissions[file]) {
      assert.equal(current.split(now).length, 2, file + ': unique mutation target');
      for (const offset of [0, Math.floor(now.length / 2), now.length]) {
        const changed = current.replace(now, () => now.slice(0, offset) + '\nUNREVIEWED CHANGE\n' + now.slice(offset));
        assert.notEqual(changed, current, file + ': mutation applied');
        assert.notEqual(normalize(changed, file), previous, file + ': direct mutation observed');
        assert.notEqual(normalizeAll(changed, file), baseline, file + ': historical mutation observed');
        mutatedInputs++;
      }
      assert.notEqual(normalize(current + now, file), previous, file + ': direct duplicate observed');
      assert.notEqual(normalizeAll(current + now, file), baseline, file + ': historical duplicate observed');
      duplicateInputs++;
    }
    const outside = '\n/* unrelated edit must remain observable */';
    assert.equal(normalize(current + outside, file), previous + outside, file + ': unrelated edit retained');
    assert.equal(normalizeAll(current + outside, file), baseline + outside, file + ': historical unrelated edit retained');
  }
  return {paths: files.length, fragments, mutatedInputs, duplicateInputs};
}
