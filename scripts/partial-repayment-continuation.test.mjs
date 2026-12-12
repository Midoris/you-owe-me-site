import {normalizeReviewedPartialRepaymentOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseStaticPage } from '../tests/helpers/static-dom.mjs';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedSeoSource, normalizeReviewedReminderEditorialSource } from '../tests/helpers/reviewed-language-copy.mjs';

const base = '6fa28c172e835cf894b7417550caf7f0f5ca3e33';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const old = path => execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8' });
const articlePath = 'blog/how-to-remind-someone-they-owe-you-money-politely/index.html';
const toolPath = 'tools/partial-repayment-calculator/index.html';
const scriptPath = 'scripts/partial-repayment-calculator.js';
const article = normalizeReviewedReminderEditorialSource(read(articlePath), articlePath), tool = read(toolPath), script = read(scriptPath);
const cardSelector = '[data-template-id="partial-repayment-reminder"]';
const route = '/tools/partial-repayment-calculator/#partial-repayment-calculator';
const attrs = n => [...n.attributes];
const bns = html => html.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];
function runtime(options = {}) {
  const r = pageRuntime(tool, options);
  r.run(script);
  const submit = () => r.query('#partial-repayment-form').dispatchEvent({ type: 'submit', preventDefault() {} });
  return { ...r, submit };
}

test('partial-reminder card has one native calculator action beside the unchanged primary Copy text', () => {
  const d = parseStaticPage(article), before = parseStaticPage(old(articlePath));
  const card = d.querySelector(cardSelector), original = before.querySelector(cardSelector);
  assert.deepEqual(attrs(card.querySelector('[data-copy-template]')), attrs(original.querySelector('[data-copy-template]')));
  assert.equal(card.querySelector('blockquote').textContent, original.querySelector('blockquote').textContent);
  assert.deepEqual(attrs(card.querySelector('blockquote')), attrs(original.querySelector('blockquote')));
  const links = card.querySelectorAll('a');
  assert.equal(links.filter(n => n.getAttribute('href').includes('/tools/partial-repayment-calculator/')).length, 1);
  const action = links.find(n => n.getAttribute('href') === route);
  assert.equal(action.textContent, 'Calculate what’s left');
  assert.ok(card.children.indexOf(action) < card.children.indexOf(card.querySelector('[data-copy-template]')));
  assert.equal(action.getAttribute('data-track-event'), null);
  assert.ok(links.some(n => n.getAttribute('href') === '/blog/how-to-follow-up-after-a-partial-repayment/'));
  assert.equal(bns(article), bns(old(articlePath)));
  assert.equal(d.querySelector('[data-post-copy-app-prompt]').textContent, before.querySelector('[data-post-copy-app-prompt]').textContent);
  assert.deepEqual(d.querySelectorAll('[data-iphone-handoff]').map(attrs), before.querySelectorAll('[data-iphone-handoff]').map(attrs));
});

test('the one official badge is moved unchanged into the existing short-message card; metadata and other links persist', () => {
  const d = parseStaticPage(normalizeReviewedPartialRepaymentOpeningSource(tool, toolPath)), before = parseStaticPage(old(toolPath));
  assert.equal(d.querySelectorAll('.lt-appStoreBtn').length, 1);
  const badge = d.querySelector('.lt-appStoreBtn'), previous = before.querySelector('.lt-appStoreBtn');
  assert.deepEqual(attrs(badge), attrs(previous));
  assert.deepEqual(attrs(badge.querySelector('img')), attrs(previous.querySelector('img')));
  assert.equal(badge.textContent.trim(), previous.textContent.trim());
  const context = d.querySelector('[data-result-app]');
  assert.equal(context.hidden, true);
  assert.equal(context.querySelector('p').textContent, 'Track future repayments and what’s still owed in You Owe Me.');
  const messageCard = badge.closest('.prc-output-card');
  assert.ok(messageCard.querySelector('[data-summary="remaining"]'));
  assert.ok(messageCard.querySelector('[data-copy-output="message"]'));
  assert.ok(messageCard.children.indexOf(context) > messageCard.children.indexOf(messageCard.querySelector('[data-copy-output="message"]')));
  assert.equal(d.querySelector('#partial-repayment-calculator').getAttribute('tabindex'), '-1');
  assert.equal(bns(tool), bns(old(toolPath)));
  for (const path of [articlePath, toolPath]) {
    const current = parseStaticPage(read(path)), prior = parseStaticPage(old(path));
    for (const selector of ['link[rel="canonical"]', 'link[rel="alternate"]']) assert.deepEqual(current.querySelectorAll(selector).map(attrs), prior.querySelectorAll(selector).map(attrs));
  }
  // Relocation preserves every preexisting tool link and its attributes.
  assert.deepEqual(d.querySelectorAll('a').map(attrs).sort(), before.querySelectorAll('a').map(attrs).sort());
});

test('real controller shows continuation for $120−$40=$80 and hides it for closed, overpaid, invalid and cleared states', async () => {
  const r = runtime();
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('#prc-original', '120');
  r.edit('[name="repaymentAmount"]', '40');
  r.submit();
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$80.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
  r.query('[data-copy-output="message"]').focus();
  await r.click('[data-copy-output="message"]');
  assert.equal(r.document.activeElement, r.query('[data-copy-output="message"]'));
  assert.equal(r.copied.at(-1), "I've received $40.00 of the $120.00. That leaves $80.00. Does that match your records?");
  r.edit('[name="repaymentAmount"]', '120');
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$0.00');
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('[name="repaymentAmount"]', '140');
  assert.equal(r.query('[data-result-status]').textContent, 'Overpaid');
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('#prc-original', 'invalid');
  assert.equal(r.query('[data-result-app]').hidden, true);
  assert.equal(r.query('[data-copy-output="message"]').disabled, true);
  await r.click('[data-action="clear-fields"]');
  assert.equal(r.query('[data-result-app]').hidden, true);
  await r.click('[data-example="temporary-support"]');
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$270.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
  r.edit('#prc-original', '120');
  await r.click('[data-action="clear-fields"]');
  r.edit('#prc-original', '120');r.edit('[name="repaymentAmount"]', '40');r.submit();
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$80.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
});

test('calculation and generated copy functions remain byte-identical to base for both perspectives', () => {
  const prior = old(scriptPath);
  const start = prior.indexOf('  function cleanText('), end = prior.indexOf('  function setError(');
  assert.ok(start > 0 && end > start);
  const historicalScript = normalizeReviewedPartialRepaymentOpeningSource(script, scriptPath);
  assert.equal(historicalScript.slice(historicalScript.indexOf('  function cleanText('), historicalScript.indexOf('  function setError(')), prior.slice(start, end));
});


test('literal admissions reverse exactly this diff and keep unrelated edits observable', () => {
  const fixture = JSON.parse(read('tests/fixtures/partial-repayment-continuation-reviewed-admissions.json'));
  assert.equal(Object.keys(fixture).length, 5);
  for (const [file, edits] of Object.entries(fixture)) {
    const current = read(file); let restored = normalizeReviewedReminderEditorialSource(current, file);
    for (const [now, previous] of edits) {
      assert.equal(restored.split(now).length - 1, 1, file);
      restored = restored.replace(now, previous);
    }
    assert.equal(restored, old(file), file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(old(file), file), file);
    const marker = '\n/* unrelated change */';
    assert.equal(normalizeReviewedSeoSource(current + marker, file), normalizeReviewedSeoSource(current, file) + marker);
  }
  const file = toolPath;
  const altered = tool.replace('class="prc-remaining-amount"', 'class="prc-remaining-amount" data-unreviewed="yes"');
  assert.match(normalizeReviewedSeoSource(altered, file), /data-unreviewed="yes"/);
});


test('clipboard fallback restores the connected invoking control on success, false, exception, and total failure', async () => {
  for (const mode of ['success', 'false', 'exception', 'failure']) {
    const r = runtime({ clipboardFails: true });
    r.edit('#prc-original', '120'); r.edit('[name="repaymentAmount"]', '40'); r.submit();
    const create = r.document.createElement;
    r.document.createElement = tag => {
      const node = create(tag);
      if (tag === 'textarea') node.select = () => { r.document.activeElement = node; };
      return node;
    };
    if (mode === 'false' || mode === 'failure') r.document.execCommand = () => false;
    if (mode === 'exception') r.document.execCommand = () => { throw Error('Clipboard denied'); };
    const button = r.query('[data-copy-output="message"]'); button.focus();
    await r.click('[data-copy-output="message"]');
    assert.equal(r.document.activeElement, button, mode);
    assert.equal(r.document.querySelector('textarea'), null, mode);
    if (mode !== 'success') { assert.match(r.query('[data-copy-status]').textContent, /Copy did not work/); assert.equal(r.copied.length, 0); }
    else assert.equal(r.copied.at(-1), r.query('[data-output="message"]').textContent, mode);
  }
});
