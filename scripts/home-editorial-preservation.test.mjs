import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {normalizeReviewedRoommateEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';

const base = 'f051d9e90efba8a06c9713b3269d25de7452ae29';
const old = file => execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const previous = old('index.html'), current = read('index.html');
const stripTemplates = html => html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, '');
const before = parseStaticPage(previous), after = parseStaticPage(current);
const activeBefore = parseStaticPage(stripTemplates(previous)), activeAfter = parseStaticPage(stripTemplates(current));
const attrs = node => Object.fromEntries([...node.attributes]);
const approvedDescription = "You Owe Me tracks IOUs, shared costs and personal loans on iPhone and iPad. Record repayments as they happen and see the balance with each person.";
const sortedAttrs = nodes => nodes.map(node => JSON.stringify(Object.fromEntries([...node.attributes].sort(([a], [b]) => a.localeCompare(b))))).sort();
const exactBlock = (html, marker) => html.match(new RegExp('<!-- ' + marker + ':start -->[\\s\\S]*?<!-- ' + marker + ':end -->'))?.[0];
const backup = html => html.match(/<template id="homepage-interactive-story-backup">[\s\S]*?<\/template>/)?.[0];

function containsAll(currentValues, previousValues, label) {
  const remaining = [...currentValues];
  for (const value of previousValues) {
    const index = remaining.indexOf(value);
    assert.notEqual(index, -1, label + ': ' + value);
    remaining.splice(index, 1);
  }
}

test('home keeps its exact search identity, structured data, eleven alternates and current cache governance', () => {
  for (const selector of ['title', 'h1', '.lt-heroLead', '.homepage-hero-participation']) assert.equal(activeAfter.querySelector(selector).textContent, activeBefore.querySelector(selector).textContent, selector);
  const expectedMeta=before.querySelectorAll('meta').map(node=>{const value=attrs(node);if(value.name==='description'||value.property==='og:description'||value.name==='twitter:description')value.content=approvedDescription;return value;});
  assert.deepEqual(after.querySelectorAll('meta').map(attrs), expectedMeta);
  assert.deepEqual(attrs(after.querySelector('link[rel="canonical"]')), attrs(before.querySelector('link[rel="canonical"]')));
  assert.equal(after.querySelectorAll('link[rel="alternate"]').length, 11);
  assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs), before.querySelectorAll('link[rel="alternate"]').map(attrs));
  const schema = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  assert.deepEqual(schema(current), schema(previous));
  assert.equal(schema(current).flatMap(value => value['@graph'] || [value]).some(value => value['@type'] === 'FAQPage'), false);
  const head = html => html.match(/<head>[\s\S]*?<\/head>/)[0];
  assert.equal(head(current), head(previous).replace('./styles/landing-cleanup.css?v=20261025-basics-1', './styles/landing-cleanup.css?v=editorial20261130-4').replaceAll("Track money between people without awkward conversations. Keep IOUs, personal loans, repayment plans that adapt to real payments, reminders, timelines, and shared balances clear.", approvedDescription));
  assert.equal(renderLocaleHtml(current, '/', 'en'), current);
  assert.ok(after.querySelector('html').className.split(/\s+/).includes('homepage-editorial-document'));
});

test('all original active and source links, Store attributes and anchor IDs remain, including native closed content', () => {
  for (const [now, beforeDoc, expectedAnchors] of [[activeAfter, activeBefore, 82], [after, before, 87]]) {
    assert.equal(beforeDoc.querySelectorAll('a[href]').length, expectedAnchors);
    containsAll(sortedAttrs(now.querySelectorAll('a[href]')), sortedAttrs(beforeDoc.querySelectorAll('a[href]')), 'anchor attributes');
    containsAll(now.querySelectorAll('[id]').map(node => node.id), beforeDoc.querySelectorAll('[id]').map(node => node.id), 'id');
    const store = doc => doc.querySelectorAll('a[href]').filter(node => new URL(node.getAttribute('href'), 'https://you-owe-me.com/').hostname === 'apps.apple.com');
    assert.deepEqual(sortedAttrs(store(now)), sortedAttrs(store(beforeDoc)));
    assert.deepEqual(store(now).flatMap(node => node.querySelectorAll('img').map(attrs)), store(beforeDoc).flatMap(node => node.querySelectorAll('img').map(attrs)));
  }
  const ids = activeAfter.querySelectorAll('[id]').map(node => node.id);
  assert.equal(ids.length, new Set(ids).size);
  for (const attribute of ['data-track-location', 'data-cta-location', 'data-step-analytics-id', 'data-source-page', 'data-step-intent']) containsAll(after.querySelectorAll('[' + attribute + ']').map(node => node.getAttribute(attribute)), before.querySelectorAll('[' + attribute + ']').map(node => node.getAttribute(attribute)), attribute);
});

test('the generated hub, import block and inactive story backup remain byte-identical to live baseline', () => {
  assert.equal(backup(current), backup(previous)); assert.ok(backup(current));
  for (const marker of ['best-next-step', 'loan-import-offer']) { assert.ok(exactBlock(previous, marker)); assert.equal(exactBlock(current, marker), exactBlock(previous, marker), marker); }
  assert.equal(activeAfter.querySelectorAll('[data-money-story]').length, 0);
  assert.equal(activeAfter.querySelectorAll('[data-story-track]').length, 0);
  assert.doesNotMatch(current, /<script[^>]+src="[^"]*money-story\.mjs/);
  const dependencyAttrs=node=>{const value=attrs(node);if(value.src==='./assets/js/main.js?v=homeseo20261207-1')value.src='./assets/js/main.js?v=kohome20261106';return value;};
  assert.deepEqual(after.querySelectorAll('script[src]').map(dependencyAttrs), before.querySelectorAll('script[src]').map(attrs));
});

test('all twenty-one genuine review blocks, their attribution and the separate teaser stay exact', () => {
  const quotes = html => [...html.matchAll(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/g)].map(match => match[0]).sort();
  assert.deepEqual(quotes(stripTemplates(current)), quotes(stripTemplates(previous)));
  const reviews = doc => doc.querySelectorAll('.lt-reviewQuote').map(node => ({quote: node.textContent, label: node.parentNode.querySelector('.lt-reviewLabel')?.textContent || '', attribution: node.parentNode.querySelector('.lt-reviewAttribution')?.textContent || '', stars: attrs(node.parentNode.querySelector('.lt-stars'))})).sort((a,b) => a.quote.localeCompare(b.quote));
  assert.equal(reviews(activeAfter).length, 21); assert.deepEqual(reviews(activeAfter), reviews(activeBefore));
  const teaser = html => html.match(/<figure class="homepage-review-teaser">[\s\S]*?<\/figure>/)?.[0];
  assert.ok(teaser(previous)); assert.equal(teaser(current), teaser(previous));
});

test('all ten FAQ wrapper identities, questions, answers and links survive native disclosures', () => {
  const oldFaq = activeBefore.querySelectorAll('.lt-faqList article'), faq = activeAfter.querySelectorAll('.lt-faqList article');
  assert.equal(faq.length, 10); assert.equal(oldFaq.length, 10);
  for (let index = 0; index < oldFaq.length; index++) {
    const entry = faq[index], original = oldFaq[index];
    assert.deepEqual(attrs(entry), attrs(original));
    assert.equal(entry.querySelectorAll('details').length, 1);
    assert.equal(entry.querySelector('summary').textContent.trim(), original.querySelector('h3').textContent.trim());
    assert.equal(entry.querySelector('p').textContent, original.querySelector('p').textContent);
    assert.deepEqual(sortedAttrs(entry.querySelectorAll('a[href]')), sortedAttrs(original.querySelectorAll('a[href]')));
  }
});

test('the static example and three basics retain their meaning while capabilities precede long proof', () => {
  const sample = activeAfter.querySelector('.homepage-balance-example');
  for (const text of ['May → August', '$160', 'Alex owes you', '$340 covered · $180 repaid']) assert.ok(sample.textContent.includes(text), text);
  assert.match(sample.textContent, /Example/i);
  assert.deepEqual(activeAfter.querySelectorAll('.homepage-basics-steps li').map(node => node.textContent), activeBefore.querySelectorAll('.homepage-basics-steps li').map(node => node.textContent));
  const proof = current.indexOf('aria-labelledby="proof-title"');
  for (const hook of ['id="core-capabilities-title"', 'id="home-stats-title"', 'id="included-title"']) assert.ok(current.indexOf(hook) < proof && current.indexOf(hook) > 0, hook);
  assert.ok(activeAfter.querySelector('.lt-proofSection').querySelector('details summary'));
  const anniversaryDetails = activeAfter.querySelector('.lt-anniversaryCallout').closest('details');
  assert.ok(anniversaryDetails && anniversaryDetails.querySelector('summary'));
});

test('all new cleanup CSS is appended under the English document class', () => {
  assert.equal(read('styles/landing.css'), old('styles/landing.css'));
  const css = read('styles/landing-cleanup.css'), previousCss = old('styles/landing-cleanup.css');
  assert.ok(css.startsWith(previousCss));
  const added = css.slice(previousCss.length).replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.ok(rules.length > 0);
  const selectors = text => {
    const result = []; let depth = 0, start = 0;
    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      if (char === '(' || char === '[') depth++;
      if (char === ')' || char === ']') depth--;
      if (char === ',' && depth === 0) {result.push(text.slice(start, index)); start = index + 1;}
    }
    result.push(text.slice(start)); return result;
  };
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.homepage-editorial-document[lang="en"]'), selector);
});

test('the substantive update changes only the homepage registry date and its one sitemap lastmod', () => {
  const previousRegistry = old('content/content-registry.mjs');
  const start = previousRegistry.indexOf('    url: "/",\n');
  const end = previousRegistry.indexOf('  {\n    url: "/10-years/",', start);
  assert.ok(start > 0 && end > start);
  const entry = previousRegistry.slice(start, end);
  assert.equal(entry.split('updated: "2026-10-30"').length, 2);
  const expected = previousRegistry.slice(0, start) + entry.replace('updated: "2026-10-30"', 'updated: "2026-11-30"') + previousRegistry.slice(end);
  assert.equal(normalizeReviewedRoommateEditorialSource(read('content/content-registry.mjs'), 'content/content-registry.mjs'), expected);
  const previousSitemap = old('sitemap.xml');
  const exactEntry = '<loc>https://you-owe-me.com/</loc>\n    <lastmod>2026-10-30</lastmod>';
  assert.equal(previousSitemap.split(exactEntry).length, 2);
  assert.equal(normalizeReviewedRoommateEditorialSource(read('sitemap.xml'), 'sitemap.xml'), previousSitemap.replace(exactEntry, exactEntry.replace('2026-10-30', '2026-11-30')));
});
