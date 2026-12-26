import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["quick-start/index.html", "solutions/elderly-parent-expense-tracker/index.html", "blog/how-to-handle-awkward-money-conversations/index.html", "solutions/client-payment-records/index.html", "blog/how-to-track-who-paid-you-back-for-a-group-expense/index.html", "reviews/index.html", "solutions/roommate-expense-tracker/index.html", "blog/how-to-split-costs-when-people-pay-at-different-times/index.html", "compare/index.html", "blog/index.html", "solutions/expense-tracker-for-couples/index.html"]);
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';

const base = 'a98816c9f7f48d0701dcd08362b9276715e89dae';
const routes = [
  'tools/group-payback-calculator',
  'blog/how-to-handle-awkward-money-conversations',
  'blog/how-to-track-who-paid-you-back-for-a-group-expense',
  'blog/how-to-remind-a-group-to-pay-you-back-without-spamming-everyone',
  'blog/how-to-split-costs-when-people-pay-at-different-times',
  'blog/when-to-collect-money-before-a-group-trip',
  'blog/how-to-keep-track-of-money-between-family-members',
  'blog/why-simple-loans-dont-stay-simple',
  'solutions/group-payback-tracker',
  'solutions/shared-expense-tracker',
  'solutions/roommate-expense-tracker',
  'solutions/expense-tracker-for-couples',
  'solutions/family-reimbursement-tracker',
  'solutions/elderly-parent-expense-tracker',
  'solutions/client-payment-records',
  'tools',
  'solutions',
  'blog',
  'compare',
  'features',
  'quick-start',
  'reviews',
];
const text = element => element.textContent.replace(/\s+/g, ' ').trim();
const attr = (doc, selector, key) => doc.querySelectorAll(selector).map(n => n.getAttribute(key));
const schema = html => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map(match => JSON.parse(match[1]));
const nextSteps = html => html.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/g);
const scripts = html => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match => match[1]);
const measured = doc => doc.querySelectorAll('[data-track-location]').map(node =>
  JSON.stringify([...node.attributes].filter(([k]) => k.startsWith('data-') || k === 'href').sort())).sort();

function retain(current, previous, label) {
  const remaining = current.slice();
  for (const item of previous) {
    const i = remaining.indexOf(item);
    assert.notEqual(i, -1, label + ' missing ' + item);
    remaining.splice(i, 1);
  }
}

// Exercise the released DOM directly. No normalization through historical
// layout fixtures: earlier editorial suites cover their respective revisions.
for (const route of routes) {
  test('Reader content and live controls /' + route + '/', () => {
    const file = route + '/index.html';
    const raw = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    const baseHtml = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    const doc = parseStaticPage(raw);
    const prior = parseStaticPage(baseHtml.replace(/<aside\s+class="lt-anniversaryNotice"[^>]*>[\s\S]*?<\/aside>/g, ''));
    assert.equal(doc.querySelector('html').getAttribute('lang'), 'en');
    assert.ok(doc.querySelector('body').className.split(' ').includes('reader-page'));
    assert.ok(doc.querySelector('#nav .identity[href="/"]'));
    assert.ok(doc.querySelector('button[aria-controls="navigation"]'));
    assert.ok(doc.querySelector('#navigation'));
    assert.ok(doc.querySelector('.read-progress'));
    assert.ok(scripts(raw).includes('/scripts/reader.js'));
    assert.ok(attr(doc, 'link[href]', 'href').includes('/styles/reader.css'));
    assert.doesNotMatch(raw, /user-scalable=no|scripts\/preview\.js/);
    assert.deepEqual(schema(projectContinuation(raw,file)), schema(baseHtml));
    assert.deepEqual(nextSteps(raw), nextSteps(baseHtml));
    assert.deepEqual(measured(doc), measured(prior));
    assert.deepEqual(attr(doc, 'link[rel="canonical"]', 'href'), attr(prior, 'link[rel="canonical"]', 'href'));
    assert.deepEqual(attr(doc, 'time', 'datetime').sort(), attr(prior, 'time', 'datetime').sort());
    assert.equal(doc.querySelectorAll('h1').length, 1);
    // Only the explicitly reviewed couples H1 uses its exact historical snapshot here; current raw H1 is asserted by the continuation guard.
    assert.equal(text((file==='solutions/expense-tracker-for-couples/index.html'?parseStaticPage(projectContinuation(raw,file)):doc).querySelector('h1')), text(prior.querySelector('h1')));
    const ids = attr(doc, '[id]', 'id');
    assert.equal(new Set(ids).size, ids.length);
    retain(ids, attr(prior, '[id]', 'id'), 'anchor');
    retain(attr(doc, 'a[href]', 'href'), attr(prior, 'a[href]', 'href'), 'link');
    retain(scripts(raw), scripts(baseHtml)
      .filter(src => !src.includes('/assets/js/') && !/\/(sales|anniversary-announcement)\.js\?/.test(src)), 'controller');
    for (const selector of ['td','th','summary']) {
      retain(doc.querySelectorAll(selector).map(text), prior.querySelectorAll(selector).map(text), selector);
    }
    if (route.startsWith('blog/')) {
      assert.equal(doc.querySelectorAll('.reading .lt-pageMeta time').length, 2);
      assert.ok(doc.querySelector('.outline a'));
      assert.equal(doc.querySelector('.banner time'), null);
    }
    if (route === 'tools/group-payback-calculator') {
      for (const button of doc.querySelectorAll('[data-copy-output]')) {
        assert.ok(button.closest('#gpc-results'));
        const key = button.getAttribute('data-copy-output');
        assert.ok(doc.querySelector('#gpc-results [data-output="' + key + '"]'));
      }
      assert.equal(doc.querySelectorAll('[data-copy-output]').length, 5);
      assert.ok(doc.querySelector('#gpc-results #group-payback-primary-download'));
      assert.ok(doc.querySelector('#gpc-results [data-iphone-handoff-qr]'));
      assert.ok(doc.querySelector('.example-art[role="img"]'));
      assert.ok(doc.querySelector('.app-art[role="img"]'));
      assert.ok(doc.querySelector('[data-calculator-fallback]'));
      assert.equal(text(doc.querySelector('.ring strong')), '$20');
    }
  });
}
