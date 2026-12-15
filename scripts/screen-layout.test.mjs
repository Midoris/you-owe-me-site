import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {normalizeReviewedScreenLayoutSource as restore} from '../tests/helpers/reviewed-language-copy.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const changes = JSON.parse(read('tests/fixtures/screen-layout-reviewed-admissions.json'));
const base = 'f6d55f17d6cb5a60550cc54fcbb357f140e1ef45';
const style = '/styles/app-screens.css?v=20261215-1';

test('Only reviewed screenshot dependencies, examples and captions differ from the previous release', () => {
  assert.equal(Object.keys(changes).length, 42);
  for (const [file, edits] of Object.entries(changes)) {
    const html = read(file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding:'utf8'});
    assert.equal(restore(html, file), previous, file);
    assert.equal(restore(Buffer.from(html), file).toString(), previous, file);
    assert.equal(restore(html, 'other/' + file), html, file);
    assert.equal(html.split(style).length, 2, file);
    assert.ok(html.indexOf(style) < html.indexOf('</head>'), file);
    for (const [current] of edits) {
      assert.equal(html.split(current).length, 2, current);
      assert.notEqual(restore(html + current, file), previous + current);
      const changed = html.replace(current, () => current.slice(0, 7) + '!' + current.slice(7));
      assert.notEqual(restore(changed, file), previous);
    }
    const controls = s => s.match(/<(?:a|script|img|link|meta)\b[^>]+>/g)
      .filter(t => !t.includes('screens-734/') && !t.includes(style));
    assert.deepEqual(controls(html), controls(previous), file);
    const doc = parseStaticPage(html);
    for (const img of doc.querySelectorAll('img')) {
      const src = img.getAttribute('src') || '';
      if (!src.includes('screens-734/')) continue;
      assert.doesNotMatch(src, /-full\.webp$/);
      if (src.endsWith('-screen.webp')) assert.ok(src.includes('/guide/'), src);
      if (img.parentNode?.tagName === 'picture') {
        const source = img.parentNode.querySelector('source');
        if (source) assert.equal(source.getAttribute('srcset'), src, src);
      }
    }
  }
});

test('The payment history has intrinsic height and its own caption row, with small artwork corners', () => {
  const css = read('styles/app-screens.css');
  assert.match(css, /\.money-owed-balance-preview\s*\{\s*aspect-ratio: auto;\s*grid-template-rows: auto auto;/);
  assert.match(css, /figure\.lt-detailHeroVisual:has\([^{]+\{\s*width: min\(100%, 320px\)/);
  assert.match(css, /lt-detailHeroVisual img[^{}]+\{\s*width: 100%;\s*height: auto;\s*max-height: none;\s*border-radius: 12px;/);
  assert.match(css, /lt-coreFeatureCard > a\[href[^{}]+> picture\s*\{[^}]*width: 100%;[^}]*border-radius: 5px;/);
  const html = read('solutions/app-to-track-money-owed/index.html');
  const hero = parseStaticPage(html).querySelector('.money-owed-balance-preview');
  assert.equal(hero.querySelector('img').getAttribute('src'), '/images/shared/screens-734/en/guide/tickets-alex.webp');
  assert.equal(hero.querySelector('a').getAttribute('href'), '/images/shared/screens-734/en/alex-screen-full.webp');
  assert.match(hero.querySelector('img').getAttribute('alt'), /Alex.*\$90.*\$30.*\$120/);
  assert.doesNotMatch(html, /on June [18]\b/);
});

test('Home thumbnails enlarge on all three sites and examples use their own screenshots', () => {
  for (const lang of ['en','pt','ja']) {
    const doc = parseStaticPage(read(lang === 'en' ? 'index.html' : lang + '/index.html'));
    const links = doc.querySelectorAll('.lt-coreFeatureCard a').filter(a => a.querySelector('img'));
    assert.equal(links.length, 3, lang);
    for (const a of links) {
      assert.ok(a.getAttribute('aria-label'));
      assert.equal(a.getAttribute('href'), a.querySelector('img').getAttribute('src').replace('.webp','-full.webp'));
    }
  }
  for (const [route, screen] of [['features','running-balance'],['quick-start','first-record']]) {
    const html = read(route + '/index.html');
    assert.ok(html.includes('/guide/' + screen + '.webp'));
    assert.doesNotMatch(html, /balances shown are separate from the fictional Alex/);
    assert.match(html, /<source srcset="[^"]+\/sync.webp"[^>]*>\s*<img src="[^"]+\/sync.webp" alt="Balance Sync/);
  }
});
