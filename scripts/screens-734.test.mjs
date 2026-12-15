import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {normalizeReviewedScreenLayoutSource as priorLayout, normalizeReviewedScreensSource as restore} from '../tests/helpers/reviewed-language-copy.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url));
const changes = JSON.parse(read('tests/fixtures/screens-734-reviewed-admissions.json'));
const parent = 'f6c31c00411146f98811fa64d5ea6650278863a6';
const folder = 'images/shared/screens-734/';
const pages = Object.keys(changes);

test('Screenshot edits reverse exactly on their reviewed pages, preserving all unrelated markup', () => {
  assert.equal(pages.length, 42);
  for (const file of pages) {
    const before = execFileSync('git', ['show', parent + ':' + file], {encoding: 'utf8'});
    const html = priorLayout(read(file).toString(), file);
    assert.equal(restore(html, file), before, file);
    assert.equal(restore(Buffer.from(html), file).toString(), before, file);
    assert.equal(restore(html, 'elsewhere/' + file), html);
    assert.equal(restore(before, file), before);
    const protectedTags = s => s.match(/<(?:script|link|h1)\b[^>]*>|<[^>]*(?:apps\.apple\.com|iphone-handoff__qr|data-track-location)[^>]*>/gi);
    assert.deepEqual(protectedTags(html), protectedTags(before), file);
    for (const [current, , count] of changes[file]) {
      assert.equal(html.split(current).length, count + 1, file);
      assert.ok(restore(html + current, file).includes(current), file);
      const mutated = html.replace(current, () => current.slice(0, 5) + '!' + current.slice(5));
      assert.notEqual(restore(mutated, file), before, file);
    }
  }
});

test('Every versioned screenshot is linked, localized and served as dimensioned WebP, including full-size links', () => {
  const paths = new Set();
  const dimensions = key => {
    const bytes = read(key);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', key);
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ', key);
    assert.ok(bytes.length < 125000, key);
    return [bytes.readUInt16LE(26), bytes.readUInt16LE(28)];
  };
  for (const file of pages) {
    const html = read(file).toString();
    const locale = file.match(/^(ar|de|es|fr|it|ja|ko|pl|pt)\//)?.[1] || 'en';
    assert.doesNotMatch(html, /images\/shared\/app-screenshots\/|images\/pages\/features\/(?:main\.png|stats-[\w-]+\.webp)|images\/shared\/product-screenshots\/(?:money_messages|ask_for_loan)\./);
    const refs = html.match(/images\/shared\/screens-734\/[\w/-]+\.webp/g);
    assert.ok(refs?.length, file);
    for (const path of refs) {
      assert.ok(path.startsWith(folder + locale + '/'), path);
      paths.add(path);
    }
    const doc = parseStaticPage(html);
    for (const img of doc.querySelectorAll('img')) {
      const src = img.getAttribute('src');
      if (!src?.includes(folder)) continue;
      const key = src.slice(src.indexOf(folder));
      assert.ok(img.getAttribute('alt')?.trim(), key);
      assert.deepEqual(dimensions(key), ['width','height'].map(a => Number(img.getAttribute(a))), key);
    }
    for (const a of doc.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      if (!href.includes(folder)) continue;
      const full = href.slice(href.indexOf(folder));
      assert.ok(dimensions(full)[0] >= 1024, full);
      const img = a.querySelector('img');
      if (img) assert.ok(img.getAttribute('src').replace('/guide/', '/').endsWith(full.replace('-full.webp', '.webp').replace('/guide/', '/')), href);
    }
  }
  assert.equal(paths.size, 100);
  // Keep prior public URLs working, without using bare screens as inline illustrations.
  const retired = ['alex-screen', 'check-in-screen', 'draft-screen', 'history-screen',
    'laptop-payment-screen', 'live-link-screen', 'loans-screen', 'monthly-screen',
    'overview-screen-full', 'overview-screen', 'plan-screen', 'split-screen',
    'tickets-screen', 'timeline-screen'];
  for (const name of retired) {
    const path = folder + 'en/' + name + '.webp';
    assert.ok(!paths.has(path), path);
    assert.deepEqual(dimensions(path), name.endsWith('-full') ? [1080, 2347] : [780, 1695]);
    paths.add(path);
  }
  for (const path of paths) dimensions(path);
  const files = readdirSync(new URL('../' + folder, import.meta.url), {recursive:true}).filter(x => x.endsWith('.webp'));
  assert.deepEqual(new Set(files.map(f => folder + f)), paths);
});

test('Localized Stats captions identify sample data and keep the English feature link', () => {
  for (const [language, caption] of Object.entries({
    ar: 'شاشات التطبيق مع بيانات تجريبية.',
    de: 'App-Ansichten mit Beispieldaten.',
    es: 'Pantallas de la app con datos de ejemplo.',
    fr: 'Écrans de l’app avec des données d’exemple.'
  })) {
    const html = read(language + '/index.html').toString();
    const section = html.split('<!-- stats-overview:start -->')[1].split('<!-- stats-overview:end -->')[0];
    assert.ok(section.includes('aria-labelledby="home-stats-caption"'));
    assert.ok(section.includes('<figcaption id="home-stats-caption">' + caption + '</figcaption>'));
    assert.match(section, /href="\/features\//);
    assert.equal(section.split(folder + language + '/stats').length, 3);
  }
});
