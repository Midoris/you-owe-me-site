import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {normalizeReviewedScreensSource,normalizeReviewedStoreNotesSource as restore} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => normalizeReviewedScreensSource(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), file);
const notes = JSON.parse(read('tests/fixtures/store-notes-reviewed-admissions.json'));
const parent = 'e108f48ad4cca4581fb1e4088a2205fcb0871c8c';

test('Store note removals preserve every other byte and all links on the reviewed pages', () => {
  assert.equal(Object.keys(notes).length, 68);
  for (const [file, changes] of Object.entries(notes)) {
    const html = read(file);
    const before = execFileSync('git', ['show', parent + ':' + file], {encoding: 'utf8'});
    assert.equal(restore(html, file), before, file);
    assert.equal(restore(before, file), before, file);
    assert.equal(restore(Buffer.from(html), file).toString(), before, file);
    assert.equal(restore(html, 'other/' + file), html);
    assert.deepEqual(html.match(/<(?:a|link|img|script|meta)\b[^>]*>/gi), before.match(/<(?:a|link|img|script|meta)\b[^>]*>/gi), file);
    assert.doesNotMatch(html, /homepage-hero-pricing|iphone-handoff__reassurance|in-app purchases|アプリ内課金|앱 내 구입|In-App-Käufe|achats intégrés|compras dentro|acquisti in-app|zakupy w aplikacji|مشتريات داخل التطبيق/i, file);
    for (const [current, previous] of changes) {
      assert.ok(current.length < previous.length);
      assert.equal(html.split(current).length, 2, file);
      const mid = Math.floor(current.length / 2);
      const edited = html.replace(current, () => current.slice(0, mid) + '!' + current.slice(mid));
      assert.notEqual(restore(edited, file), before);
      assert.notEqual(restore(html + current, file), before);
    }
  }
});
