import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(['tools/split-expense-calculator/index.html']);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';

const base = '2a639ab6a51b2d8f587acbbdc15eb939eaee3073';
const file = 'tools/split-expense-calculator/index.html';
const old = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
const current = projectSeoQueue(readFileSync(new URL('../' + file, import.meta.url), 'utf8'),file);
const before = parseStaticPage(old), after = parseStaticPage(current);
const canonical = 'https://you-owe-me.com/tools/split-expense-calculator/';
const values = (doc, selector, attribute) => [...new Set(doc.querySelectorAll(selector).map(node => node.getAttribute(attribute)))].sort();
const attrs = node => Object.fromEntries([...node.attributes]);
const normalize = value => value.replace(/&(?:ldquo|rdquo);/g, '"').replace(/&(?:lsquo|rsquo);/g, "'").replace(/&(?:mdash|ndash);/g, '-').replace(/&nbsp;/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim();

test('the established search identity, canonical and all published language alternates remain intact', () => {
  for (const selector of ['title', 'h1']) assert.equal(after.querySelector(selector).textContent, before.querySelector(selector).textContent, selector);
  assert.equal(after.querySelector('.lt-heroBody').textContent.trim(), 'Enter what each person paid to see who owes what.', 'approved EN-only hero copy');
  for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]', 'meta[name="apple-itunes-app"]', 'link[rel="canonical"]']) assert.deepEqual(attrs(after.querySelector(selector)), attrs(before.querySelector(selector)), selector);
  assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs), before.querySelectorAll('link[rel="alternate"]').map(attrs));
});

test('locale rendering preserves the reviewed English page and its fresh controller cache version', () => {
  assert.equal(renderLocaleHtml(current, '/tools/split-expense-calculator/', 'en'), current);
});

test('shorter discovery retains every existing destination, action, tracking hook and script dependency', () => {
  const resolve = href => new URL(href, canonical).href;
  const destinations = new Set(values(after, 'a[href]', 'href').map(resolve));
  for (const href of values(before, 'a[href]', 'href')) assert.ok(destinations.has(resolve(href)), href);
  for (const attribute of ['id', 'data-action', 'data-track-location', 'data-cta-location', 'data-step-analytics-id']) {
    const retained = new Set(values(after, '[' + attribute + ']', attribute));
    for (const value of values(before, '[' + attribute + ']', attribute)) assert.ok(retained.has(value), attribute + '=' + value);
  }
  const ids = after.querySelectorAll('[id]').map(node => node.getAttribute('id'));
  assert.equal(new Set(ids).size, ids.length, 'reorganization must not duplicate IDs');
  const paths = doc => values(doc, 'script[src]', 'src').map(src => new URL(src, canonical).pathname).sort();
  assert.deepEqual(paths(after), paths(before), 'cache versions may change, script dependencies may not');
  assert.deepEqual(values(after, 'a[href*="apps.apple.com"]', 'href'), values(before, 'a[href*="apps.apple.com"]', 'href'));
});

test('equal division, both payers and selective membership keep their original worked examples', () => {
  const text = normalize(after.querySelector('#main').textContent);
  for (const token of ['$98', '12.25', '1,200', '1,600', '800', '400', 'Alex', 'Mia', 'Sam', '$90', '$60', '$30', '$25', '$10']) assert.ok(text.includes(token), token);
  const example = normalize(after.querySelector('#two-payer-example').textContent);
  for (const token of ['1,200', '400', '800']) assert.ok(example.includes(token));
});

test('edited FAQ remains visible, nonempty and exactly aligned with its structured answers', () => {
  const schema = [...current.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => {const value = JSON.parse(match[1]); return value['@graph'] || [value];});
  const faq = schema.find(node => node['@type'] === 'FAQPage').mainEntity;
  const visible = after.querySelectorAll('.faq-list details');
  assert.ok(visible.length > 0); assert.equal(visible.length, faq.length);
  for (const [index, node] of visible.entries()) {
    assert.equal(normalize(node.querySelector('summary').textContent), normalize(faq[index].name));
    assert.equal(normalize(node.querySelector('p').textContent), normalize(faq[index].acceptedAnswer.text));
  }
});
