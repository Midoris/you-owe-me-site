import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html"]);
import {inverse} from '../tests/helpers/reviewed-borrow-top10.mjs';
import {normalizeReviewedFriendRequestReaderSource} from '../tests/helpers/reviewed-friend-request-reader.mjs';
import {normalizeReviewedBorrowHeroSource} from "../tests/helpers/reviewed-language-copy.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';

const base = '5e1c53985065f49bc7b8a9070a5415cbf493ad46';
const file = 'blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html';
const canonical = 'https://you-owe-me.com/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/';
const pdf = '/downloads/borrowing-money-from-a-friend-text-examples.pdf';
const old = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
const current = normalizeReviewedBorrowHeroSource(normalizeReviewedFriendRequestReaderSource(inverse(projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file),file),file);
const before = parseStaticPage(old), after = parseStaticPage(current);
const attrs = node => Object.fromEntries([...node.attributes]);
const values = (doc, selector, attribute) => [...new Set(doc.querySelectorAll(selector).map(node => node.getAttribute(attribute)))].sort();
const normalize = value => value.replace(/&(?:ldquo|rdquo);/g, '"').replace(/&(?:lsquo|rsquo);/g, "'").replace(/&(?:mdash|ndash);/g, '-').replace(/&nbsp;/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim();
const store = doc => doc.querySelectorAll('a[href]').filter(node => new URL(node.getAttribute('href'), canonical).hostname === 'apps.apple.com');

test('borrowing search identity and all nine published alternates survive the editorial change', () => {
  for (const selector of ['title', 'h1', '.lt-heroBody']) assert.equal(after.querySelector(selector).textContent, before.querySelector(selector).textContent, selector);
  for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]', 'meta[name="apple-itunes-app"]', 'link[rel="canonical"]']) assert.deepEqual(attrs(after.querySelector(selector)), attrs(before.querySelector(selector)), selector);
  const alternates = doc => doc.querySelectorAll('link[rel="alternate"]').map(attrs);
  assert.equal(alternates(after).length, 9); assert.deepEqual(alternates(after), alternates(before));
  assert.equal(renderLocaleHtml(current, '/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/', 'en'), current);
});

test('all original destinations, anchors, analytics identities, Store campaigns and QR attributes remain', () => {
  const resolve = href => {
    const url = new URL(href, canonical);
    // Only this downloadable asset may get a new cache version; its route and download action stay fixed.
    if (url.origin === new URL(canonical).origin && url.pathname === pdf) url.search = '';
    return url.href;
  };
  const destinations = new Set(values(after, 'a[href]', 'href').map(resolve));
  for (const href of values(before, 'a[href]', 'href')) assert.ok(destinations.has(resolve(href)), href);
  for (const attribute of ['id', 'data-track-location', 'data-cta-location', 'data-step-analytics-id', 'data-copy-scope']) {
    const retained = new Set(values(after, '[' + attribute + ']', attribute));
    for (const value of values(before, '[' + attribute + ']', attribute)) assert.ok(retained.has(value), attribute + '=' + value);
  }
  const ids = after.querySelectorAll('[id]').map(node => node.getAttribute('id'));
  assert.equal(new Set(ids).size, ids.length);
  const paths = doc => values(doc, 'script[src]', 'src').map(src => new URL(src, canonical).pathname).sort();
  assert.deepEqual(paths(after), paths(before));
  assert.equal(store(before).length, 5); assert.equal(store(after).length, 6);
  for (const original of store(before)) {
    const key = original.hasAttribute('data-track-location') ? 'data-track-location' : 'data-cta-location';
    const preserved = store(after).find(node => node.getAttribute(key) === original.getAttribute(key));
    const expected = attrs(original);
    if (original.getAttribute(key) === 'friend_borrow_post_copy_app_store_cta') Object.assign(expected, {id: 'friend-borrow-post-copy-primary-download', 'data-iphone-handoff-replaceable': ''});
    assert.deepEqual(attrs(preserved), expected);
  }
  const fallback = store(after).find(node => node.getAttribute('data-cta-location') === 'friend_borrow_post_copy_qr_fallback');
  assert.deepEqual(attrs(fallback), {class: 'iphone-handoff__fallback', href: store(before)[0].getAttribute('href'), 'data-cta-location': 'friend_borrow_post_copy_qr_fallback'});
  const roots = after.querySelectorAll('[data-iphone-handoff]');
  assert.equal(roots.length, 2);
  const previousRoot = before.querySelector('[data-iphone-handoff]');
  const storyRoot = roots.find(node => node.getAttribute('data-cta-location') === previousRoot.getAttribute('data-cta-location'));
  assert.deepEqual(attrs(storyRoot), attrs(previousRoot));
  assert.deepEqual(attrs(storyRoot.querySelector('[data-iphone-handoff-qr]')), attrs(previousRoot.querySelector('[data-iphone-handoff-qr]')));
  const postCopyRoot = roots.find(node => node.getAttribute('data-cta-location') === 'friend_borrow_post_copy_iphone_handoff');
  assert.deepEqual(attrs(postCopyRoot), {class: 'iphone-handoff friend-borrow-post-copy__iphone-handoff', 'data-iphone-handoff': '', 'data-iphone-handoff-mode': 'visible', 'data-cta-location': 'friend_borrow_post_copy_iphone_handoff', 'data-iphone-handoff-replaces': 'friend-borrow-post-copy-primary-download', 'aria-labelledby': 'friend-borrow-post-copy-iphone-handoff-title', hidden: ''});
  assert.deepEqual(attrs(postCopyRoot.querySelector('[data-iphone-handoff-qr]')), {class: 'iphone-handoff__qr', 'data-iphone-handoff-qr': '', src: '/images/shared/iphone-handoff/repayment-plan.png', width: '472', height: '472', alt: 'QR code to open You Owe Me on the App Store.', loading: 'lazy'});
  const download = doc => doc.querySelectorAll('a[href]').find(node => new URL(node.getAttribute('href'), canonical).pathname === pdf);
  for (const attribute of ['download', 'data-track-event', 'data-track-location']) assert.equal(download(after).getAttribute(attribute), download(before).getAttribute(attribute));
});

test('eight different copy jobs retain IDs, categories and their three eligible follow-up actions', () => {
  const cards = doc => doc.querySelectorAll('.template-card[data-template-id]');
  const metadata = card => ({id: card.getAttribute('data-template-id'), tone: card.getAttribute('data-tone'), category: card.getAttribute('data-category'), button: card.querySelector('[data-copy-template]').getAttribute('data-copy-template'), eligible: card.querySelector('[data-copy-template]').hasAttribute('data-friend-borrow-post-copy-eligible')});
  assert.equal(cards(after).length, 8);
  assert.deepEqual(cards(after).map(metadata).sort((a,b) => a.id.localeCompare(b.id)), cards(before).map(metadata).sort((a,b) => a.id.localeCompare(b.id)));
  for (const card of cards(after)) {
    const message = card.querySelector('[data-template]');
    assert.ok(message.textContent.trim());
    assert.equal(normalize(message.textContent), normalize(message.getAttribute('data-template')), card.getAttribute('data-template-id'));
  }
  const eligibility = doc => doc.querySelectorAll('[data-friend-borrow-post-copy-eligible]').map(node => [node.getAttribute('data-copy-template'), node.getAttribute('data-copy-text-target')]);
  assert.equal(eligibility(after).length, 3); assert.deepEqual(eligibility(after), eligibility(before));
  assert.equal(after.querySelectorAll('[data-friend-borrow-post-copy]').length, 1);
  assert.equal(after.querySelectorAll('[data-friend-borrow-tracking-home]').length, 1);
  const uncertain = normalize(after.querySelector('[data-template-id="cannot-promise-exact-date"] [data-template]').textContent);
  assert.match(uncertain, /can't promise a repayment date/i); assert.match(uncertain, /update you by \[date\]/);
});

test('the proposal remains private by default, with its existing fields and explicit sharing warning', () => {
  const builder = after.querySelector('[data-proposal-builder]');
  assert.ok(builder.hasAttribute('data-loan-private')); assert.ok(builder.hasAttribute('hidden'));
  for (const id of ['proposal-amount', 'proposal-currency', 'proposal-count', 'proposal-cadence', 'proposal-first-date']) assert.deepEqual(attrs(after.querySelector('#' + id)), attrs(before.querySelector('#' + id)), id);
  for (const hook of ['data-proposal-copy', 'data-proposal-share']) {
    const action = builder.querySelector('[' + hook + ']');
    assert.deepEqual(attrs(action), attrs(before.querySelector('[' + hook + ']')));
    assert.equal(normalize(action.textContent), normalize(before.querySelector('[' + hook + ']').textContent));
  }
  assert.equal(after.querySelector('#proposal-privacy').textContent, before.querySelector('#proposal-privacy').textContent);
  assert.ok(current.indexOf('id="proposal-privacy"') < current.indexOf('data-proposal-copy'));
  assert.equal(after.querySelectorAll('[data-proposal-builder]').length, 1);
});

test('the standalone story and six visible FAQ answers preserve their useful content', () => {
  const fallback = after.querySelector('#money-story-fallback');
  assert.equal(fallback.querySelectorAll('li').length, 8);
  for (const amount of ['$120', '$40', '$80', '$50', '$30', '$90']) assert.ok(fallback.textContent.includes(amount), amount);
  assert.ok(after.querySelectorAll('a[href]').some(node => node.getAttribute('href') === '#money-story-end' && /Skip story/.test(node.textContent)));
  for (const hook of ['data-story-begin', 'data-story-stage', 'data-story-steps', 'data-story-cta']) assert.equal(after.querySelectorAll('[' + hook + ']').length, 1);
  const schema = [...current.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => {const value = JSON.parse(match[1]); return value['@graph'] || [value];});
  const faq = schema.find(node => node['@type'] === 'FAQPage').mainEntity;
  const visible = after.querySelectorAll('.faq-list details');
  assert.equal(visible.length, 6); assert.equal(visible.length, faq.length);
  for (const [index, node] of visible.entries()) {
    assert.equal(normalize(node.querySelector('summary').textContent), normalize(faq[index].name));
    assert.equal(normalize(node.querySelector('p').textContent), normalize(faq[index].acceptedAnswer.text));
  }
});

test('the unchanged price/IAP disclosure stays outside badge actions and hidden handoff containers', () => {
  const prompt = after.querySelector('[data-friend-borrow-post-copy]');
  const prices = prompt.querySelectorAll('.friend-borrow-post-copy__price');
  assert.equal(prices.length, 1);
  const price = prices[0];
  assert.equal(price.textContent, before.querySelector('.friend-borrow-post-copy__price').textContent);
  assert.equal(price.parentNode, prompt.querySelector('.friend-borrow-post-copy__copy'));
  assert.equal(prompt.querySelector('.friend-borrow-post-copy__actions').contains(price), false);
  assert.equal(price.closest('[data-iphone-handoff]'), null);
  for (let node = price; node && node !== prompt.parentNode; node = node.parentNode) assert.equal(node.hasAttribute('hidden'), false);
});

test('the compact generated BNS keeps every original analytics attribute and resolves destination clusters from registry', async () => {
  const {contentRegistry} = await import('../content/content-registry.mjs');
  const {renderBestNextStep} = await import('./best-next-step-component.mjs');
  const byUrl = new Map(contentRegistry.map(entry => [entry.url, entry]));
  const route = new URL(canonical).pathname;
  const snippet = renderBestNextStep(byUrl.get(route), byUrl);
  const cards = doc => doc.querySelectorAll('.best-next-step__card').map(attrs);
  assert.equal(cards(after).length, 4);
  assert.deepEqual(cards(after), cards(before));
  assert.ok(current.includes(snippet));
  assert.deepEqual(cards(after).map(card => card['data-destination-cluster']), ['temporary-support', 'repayments', 'temporary-support', 'temporary-support']);
});
