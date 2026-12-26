import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
import {normalizeReviewedRemindTop10Source} from '../tests/helpers/reviewed-remind-top10.mjs';
import {normalizeReviewedPoliteTextsReaderSource} from '../tests/helpers/reviewed-polite-texts-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {normalizeReviewedReminderHeroSource,normalizeReviewedReminderAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';

const base = '1614fae29abd0b5bfa4a05ae934253fcd458d7fd';
const file = 'blog/how-to-remind-someone-they-owe-you-money-politely/index.html';
const canonical = 'https://you-owe-me.com/blog/how-to-remind-someone-they-owe-you-money-politely/';
const old = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
const rawCurrent = normalizeReviewedRemindTop10Source(projectSeoQueue(readFileSync(new URL('../' + file, import.meta.url), 'utf8'),file),file);
const current = normalizeReviewedReminderAcquisitionSource(normalizeReviewedPoliteTextsReaderSource(rawCurrent,file),file);
const before = parseStaticPage(old), after = parseStaticPage(current);
const values = (doc, selector, attribute) => [...new Set(doc.querySelectorAll(selector).map(node => node.getAttribute(attribute)))].sort();
const attrs = node => Object.fromEntries([...node.attributes]);
const normalize = value => value.replace(/&(?:ldquo|rdquo);/g, '"').replace(/&(?:lsquo|rsquo);/g, "'").replace(/&(?:mdash|ndash);/g, '-').replace(/&nbsp;/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim();

test('the reminder retains its search identity, canonical, published alternates and fresh authored cache URLs', () => {
  for (const selector of ['title', 'h1', '.lt-heroBody']) assert.equal(after.querySelector(selector).textContent, before.querySelector(selector).textContent, selector);
  for (const selector of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:url"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]', 'meta[name="apple-itunes-app"]', 'link[rel="canonical"]']) assert.deepEqual(attrs(after.querySelector(selector)), attrs(before.querySelector(selector)), selector);
  assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs), before.querySelectorAll('link[rel="alternate"]').map(attrs));
  assert.equal(renderLocaleHtml(current, '/blog/how-to-remind-someone-they-owe-you-money-politely/', 'en'), current);
});

test('shorter reminder copy keeps every original destination, anchor, analytics location and dependency', () => {
  const resolve = href => new URL(href, canonical).href;
  const destinations = new Set(values(after, 'a[href]', 'href').map(resolve));
  for (const href of values(before, 'a[href]', 'href')) assert.ok(destinations.has(resolve(href)), href);
  for (const attribute of ['id', 'data-track-location', 'data-cta-location', 'data-step-analytics-id', 'data-copy-page']) {
    const retained = new Set(values(after, '[' + attribute + ']', attribute));
    for (const value of values(before, '[' + attribute + ']', attribute)) assert.ok(retained.has(value), attribute + '=' + value);
  }
  const ids = after.querySelectorAll('[id]').map(node => node.getAttribute('id'));
  assert.equal(new Set(ids).size, ids.length);
  const paths = doc => values(doc, 'script[src]', 'src').map(src => new URL(src, canonical).pathname).sort();
  assert.deepEqual(paths(after), paths(before));
  assert.deepEqual(values(after, 'a[href*="apps.apple.com"]', 'href'), values(before, 'a[href*="apps.apple.com"]', 'href'));
  assert.deepEqual(after.querySelectorAll('[data-iphone-handoff]').map(attrs), before.querySelectorAll('[data-iphone-handoff]').map(attrs));
  assert.deepEqual(after.querySelectorAll('[data-iphone-handoff-qr]').map(attrs), before.querySelectorAll('[data-iphone-handoff-qr]').map(attrs));
  assert.equal(after.querySelectorAll('a[href*="apps.apple.com"]').length, before.querySelectorAll('a[href*="apps.apple.com"]').length);
});

test('all eight copy situations keep their IDs, categories and gift-versus-repayment continuation boundary', () => {
  const cards = doc => doc.querySelectorAll('.template-card[data-template-id]');
  const metadata = card => ({id: card.getAttribute('data-template-id'), tone: card.getAttribute('data-tone'), category: card.getAttribute('data-category'), eligible: card.hasAttribute('data-post-copy-app-eligible'), button: card.querySelector('[data-copy-template]').getAttribute('data-copy-template')});
  assert.deepEqual(cards(after).map(metadata).sort((a, b) => a.id.localeCompare(b.id)), cards(before).map(metadata).sort((a, b) => a.id.localeCompare(b.id)));
  for (const card of cards(after)) {
    const message = card.querySelector('[data-template]');
    assert.ok(message.textContent.trim());
    assert.equal(normalize(message.textContent), normalize(message.getAttribute('data-template')), card.getAttribute('data-template-id'));
  }
  const partial = after.querySelector('[data-template-id="partial-repayment-reminder"]');
  assert.ok(partial.querySelectorAll('a[href]').some(node => node.getAttribute('href') === '/tools/partial-repayment-calculator/#partial-repayment-calculator'));
  assert.ok(partial.querySelector('a[href="/blog/how-to-follow-up-after-a-partial-repayment/"]'));
  for (const id of ['promised-help-check-in', 'promised-gift-timing']) assert.equal(after.querySelector('[data-template-id="' + id + '"]').hasAttribute('data-post-copy-app-eligible'), false);
  assert.equal(after.querySelectorAll('[data-post-copy-app-prompt]').length, 1);
  assert.equal(after.querySelectorAll('[data-reminder-tracking-home]').length, 1);
});

test('reader-visible scenarios and FAQ structured answers remain useful and aligned', () => {
  const body = normalize(after.querySelector('#main').textContent);
  for (const term of ['WhatsApp', 'partial repayment', 'promised', 'gift', 'help', 'remaining', 'date', 'friend']) assert.ok(body.toLowerCase().includes(term.toLowerCase()), term);
  const schema = [...current.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => {const value = JSON.parse(match[1]); return value['@graph'] || [value];});
  const faq = schema.find(node => node['@type'] === 'FAQPage').mainEntity;
  const visible = after.querySelectorAll('.faq-list details');
  assert.ok(visible.length > 0); assert.equal(visible.length, faq.length);
  for (const [index, node] of visible.entries()) {
    assert.equal(normalize(node.querySelector('summary').textContent), normalize(faq[index].name));
    assert.equal(normalize(node.querySelector('p').textContent), normalize(faq[index].acceptedAnswer.text));
  }
});


test('the single price and IAP disclosure stays in common copy when the desktop QR hides the badge', () => {
  const prompt = after.querySelector('[data-post-copy-app-prompt]');
  const prices = prompt.querySelectorAll('.polite-reminder-post-copy__price');
  assert.equal(prices.length, 1);
  const price = prices[0], copy = prompt.querySelector('.lt-appContinuation__copy');
  const actions = prompt.querySelector('.polite-reminder-post-copy__actions');
  assert.equal(price.textContent, before.querySelector('.polite-reminder-post-copy__price').textContent);
  assert.equal(price.parentNode, copy);
  assert.equal(actions.contains(price), false);
  assert.ok(copy.children.indexOf(price) > copy.children.indexOf(copy.querySelector('[data-app-language-support-anchor]')));
  assert.ok(copy.children.indexOf(price) < copy.children.indexOf(actions));
  assert.equal(price.closest('[data-iphone-handoff]'), null);
  for (let node = price; node && node !== prompt.parentNode; node = node.parentNode) assert.equal(node.hasAttribute('hidden'), false);
});


test('the actual reminder proof action preserves its identity and points to a real native first-record section', () => {
  const parent=execFileSync('git',['show','32f4c92237f21036775be58ccfd33ecb6226523c:'+file],{encoding:'utf8'});
  const original=parseStaticPage(parent),doc=parseStaticPage(rawCurrent),selector='[data-track-location="polite_reminder_post_copy_solution_cta"]';
  const links=doc.querySelectorAll(selector);assert.equal(links.length,1);
  const link=links[0],previous=original.querySelector(selector),nowUrl=new URL(link.getAttribute('href'),canonical),oldUrl=new URL(previous.getAttribute('href'),canonical);
  assert.equal(nowUrl.origin,oldUrl.origin);assert.equal(nowUrl.pathname,oldUrl.pathname);assert.ok(nowUrl.hash);
  const currentAttrs=attrs(link);currentAttrs.href=previous.getAttribute('href');assert.deepEqual(currentAttrs,attrs(previous),'same measured action and static event attributes');
  const destination=parseStaticPage(readFileSync(new URL('../'+nowUrl.pathname.slice(1)+'index.html',import.meta.url),'utf8'));assert.equal(destination.querySelectorAll(nowUrl.hash).length,1,'exact proof fragment exists once');
  const prompts=doc.querySelectorAll('[data-post-copy-app-prompt]');assert.equal(prompts.length,1);assert.equal(prompts[0].parentNode,doc.querySelector('[data-reminder-tracking-home]'),'unchanged default home');assert.ok(prompts[0].contains(link));
  assert.equal(prompts[0].querySelector('.polite-reminder-post-copy__price'),null);
  const priorApproved=parseStaticPage(normalizeReviewedReminderHeroSource(normalizeReviewedPoliteTextsReaderSource(rawCurrent,file),file));assert.equal(priorApproved.querySelector('.polite-reminder-post-copy__boundary').textContent,original.querySelector('.polite-reminder-post-copy__boundary').textContent,'narrow inverse retains historical boundary guard');
  const jobs=d=>d.querySelectorAll('.template-card[data-template-id]').map(card=>({attributes:attrs(card),message:attrs(card.querySelector('[data-template]')),visible:card.querySelector('[data-template]').textContent,button:attrs(card.querySelector('[data-copy-template]'))}));
  assert.deepEqual(jobs(priorApproved),jobs(original),'all eight historical message versions remain exact through the reviewed inverse');
  assert.equal(renderLocaleHtml(rawCurrent,'/blog/how-to-remind-someone-they-owe-you-money-politely/','en'),rawCurrent,'raw English renderer idempotence');
});
