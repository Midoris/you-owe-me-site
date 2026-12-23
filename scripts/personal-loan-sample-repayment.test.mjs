import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import test from 'node:test';
import { parseStaticPage } from '../tests/helpers/static-dom.mjs';
import { normalizeReviewedLoanSolutionEditorialSource, normalizeReviewedSeoSource } from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const solution = read('solutions/personal-loan-repayment-tracker/index.html');
const reviewedOriginalSolution = execFileSync('git', ['show', '9f9ffa29e9e0e199339aa4150a39f10ab9e9047d:solutions/personal-loan-repayment-tracker/index.html'], {encoding:'utf8'});
const tool = read('tools/personal-loan-payment-tracker/index.html');
const script = read('scripts/personal-loan-payment-tracker.js');
const route = '/tools/personal-loan-payment-tracker/#worked-example';

// Use the real controller with the existing small DOM fixture. Native anchor
// scrolling, layout, keyboard behavior, and history are checked in the browser.
function runtime(saved) {
  const document = parseStaticPage(tool), storage = new Map(saved || []), writes = [];
  const decorate = node => {
    node.removeAttribute = name => node.attributes.delete(name);
    const matches = node.matches.bind(node);
    node.matches = s => (!s.includes(':checked') || node.checked) && matches(s.replace(':checked', ''));
    Object.defineProperty(node, 'checked', {
      get: () => node._checked ?? node.hasAttribute('checked'),
      set: value => {
        if (value && node.getAttribute('type') === 'radio') {
          document.querySelectorAll(`input[name="${node.getAttribute('name')}"]`).forEach(peer => { peer._checked = false; });
        }
        node._checked = value;
      },
    });
    node.dataset = {};
    node.replaceChildren = (...children) => { node.textContent = ''; node.append(...children); };
    node.focus = () => { document.activeElement = node; };
    node.scrollIntoView = () => {};
    node.reset = () => node.querySelectorAll('input, select').forEach(input => { delete input._value; });
    node.showModal = () => { node.open = true; };
    node.close = () => { node.open = false; };
  };
  [document, ...document.querySelectorAll('*')].forEach(decorate);
  document.getElementById = id => document.querySelector('#' + id);
  const create = document.createElement;
  document.createElement = tag => { const node = create(tag); decorate(node); return node; };
  const context = vm.createContext({ document, location: { hash: '#worked-example' },
    addEventListener() {}, matchMedia: () => ({ matches: true }), confirm: () => true,
    localStorage: { getItem: key => storage.get(key) || null,
      setItem: (key, value) => { storage.set(key, value); writes.push([key, value]); },
      removeItem: key => storage.delete(key) },
    fetch() { throw Error('The sample must not make a network request'); },
  });
  vm.runInContext(script, context);
  const query = s => { const node = document.querySelector(s); assert.ok(node, s); return node; };
  const click = s => query(s).dispatchEvent({ type: 'click', preventDefault() {} });
  const submit = s => query(s).dispatchEvent({ type: 'submit', preventDefault() {} });
  return { document, storage, writes, query, click, submit, api: context.PersonalLoanPaymentTracker };
}

test('hero and Record once link to an explicit sample load while preserving static proof and Store attributes', () => {
  const actual = parseStaticPage(solution), reviewed = parseStaticPage(reviewedOriginalSolution);
  const attrs = node => Object.fromEntries([...node.attributes]);
  for (const selector of ['.plrt-hero .plrt-button','.plrt-hero-example a','#loan-example .plrt-record-once__tools a']) {
    assert.deepEqual(attrs(actual.querySelector(selector)), attrs(reviewed.querySelector(selector)));
    assert.equal(actual.querySelector(selector).textContent.trim(), reviewed.querySelector(selector).textContent.trim());
  }
  assert.equal(actual.querySelector('.plrt-hero .plrt-button').textContent.trim(), 'Try the free web example');
  assert.equal(actual.querySelector('.plrt-hero-example a').textContent.trim(), 'See the breakdown');
  for (const selector of ['.lt-appStoreBtn','[data-iphone-handoff]','[data-loan-offer]','[data-track-location]']) assert.deepEqual(actual.querySelectorAll(selector).map(attrs), reviewed.querySelectorAll(selector).map(attrs));
  assert.equal(actual.querySelector('.plrt-record-once__results').textContent, reviewed.querySelector('.plrt-record-once__results').textContent);
  assert.equal(actual.querySelector('.plrt-record-once__continuation').textContent, reviewed.querySelector('.plrt-record-once__continuation').textContent);
  const doc = parseStaticPage(normalizeReviewedLoanSolutionEditorialSource(reviewedOriginalSolution, 'solutions/personal-loan-repayment-tracker/index.html')), hero = doc.querySelector('.plrt-hero');
  assert.equal(hero.querySelector('.plrt-button').getAttribute('href'), route);
  assert.equal(hero.querySelector('.plrt-button').textContent, 'See a sample repayment');
  const content = hero.querySelector('.plrt-hero__content').children.filter(n => n.tagName !== '#text');
  assert.equal(content[content.indexOf(hero.querySelector('.plrt-hero__answer')) + 1], hero.querySelector('.plrt-actions'));
  assert.equal(doc.querySelector('#loan-example .plrt-record-once__tools a').getAttribute('href'), route);
  assert.equal(hero.querySelectorAll("a").find(n => n.getAttribute("href") === "#loan-example").textContent, 'See how the plan stays current');
  const base = parseStaticPage(execFileSync('git', ['show', 'f23337ba:solutions/personal-loan-repayment-tracker/index.html'], { encoding: 'utf8' }));
  for (const selector of ['.lt-appStoreBtn', '[data-iphone-handoff]']) {
    assert.deepEqual(doc.querySelectorAll(selector).map(n => [...n.attributes]), base.querySelectorAll(selector).map(n => [...n.attributes]));
  }
  assert.equal(doc.querySelector('.plrt-record-once__results').textContent, base.querySelector('.plrt-record-once__results').textContent);
});

test('the anchor does not load or save; explicit example then real payment controller produces $850 → $750', () => {
  const r = runtime();
  assert.equal(r.query('#plpt-snapshot-data').hidden, true);
  assert.equal(r.query('#worked-example [data-action="load-example"]').hidden, false);
  const initialWrites = r.writes.length; // Existing availability probe is unchanged.
  r.click('#worked-example [data-action="load-example"]');
  assert.equal(r.query('#plpt-current-balance').textContent, '$850.00');
  assert.equal(r.query('#plpt-activity-body').children.length, 3);
  assert.equal(r.document.activeElement.id, 'current-loan-snapshot');
  assert.equal(r.query('#plpt-snapshot-data a').getAttribute('href'), '#plpt-activity-form');
  assert.equal(r.query('#plpt-activity-type').value, 'payment');
  r.query('#plpt-activity-amount').value = '100';
  r.submit('#plpt-activity-form');
  assert.equal(r.query('#plpt-current-balance').textContent, '$750.00');
  assert.equal(r.query('#plpt-activity-body').children.length, 4);
  assert.equal(r.query('#plpt-history-body').children.length, 4);
  const cells = r.query('#plpt-history-body').children[3].children.map(n => n.textContent);
  assert.equal(cells[1], 'Payment received');
  assert.equal(cells[2], '$100.00');
  assert.equal(cells[5], '$750.00');
  assert.equal(r.writes.length, initialWrites);
  assert.equal(r.storage.size, 0);
});

test('sample navigation and explicit load leave a saved ordinary tracker untouched; ordinary input still calculates', () => {
  const r = runtime();
  r.query('#plpt-start-balance').value = '500';
  r.submit('#plpt-starting-form');
  assert.equal(r.query('#plpt-current-balance').textContent, '$500.00');
  r.query('#plpt-activity-amount').value = '125';
  r.submit('#plpt-activity-form');
  assert.equal(r.query('#plpt-current-balance').textContent, '$375.00');
  r.click('#plpt-save-tracker');
  const saved = r.storage.get(r.api.STORAGE_KEY);
  const fresh = runtime([[r.api.STORAGE_KEY, saved]]);
  assert.equal(fresh.query('#plpt-snapshot-data').hidden, true);
  assert.equal(fresh.query('#plpt-saved-found').hidden, false);
  fresh.click('#worked-example [data-action="load-example"]');
  assert.equal(fresh.query('#plpt-current-balance').textContent, '$850.00');
  assert.equal(fresh.storage.get(r.api.STORAGE_KEY), saved);
  fresh.click('#plpt-restore-saved');
  assert.equal(fresh.query('#plpt-current-balance').textContent, '$375.00');
});

test('without the controller there are no dead sample/form controls, and exact diff admissions retain unrelated edits', () => {
  const doc = parseStaticPage(tool);
  assert.ok(doc.querySelector('#worked-example'));
  assert.ok(doc.querySelector("#worked-example noscript").querySelectorAll("a").find(n => n.getAttribute("href") === "#loan-payment-tracker"));
  assert.equal(doc.querySelector('.plpt-workspace').hidden, true);
  assert.ok(doc.querySelectorAll('[data-action="load-example"]').every(n => n.hidden));
  assert.match(doc.querySelector('#worked-example').textContent, /\$850.*\$750/s);
  for (const file of ['solutions/personal-loan-repayment-tracker/index.html', 'tools/personal-loan-payment-tracker/index.html', 'scripts/personal-loan-payment-tracker.js', 'styles/personal-loan-payment-tracker.css', 'styles/personal-loan-repayment-tracker.css']) {
    const current = read(file), marker = '\n/* unrelated edit must survive */';
    assert.equal(normalizeReviewedSeoSource(current + marker, file), normalizeReviewedSeoSource(current, file) + marker);
  }
});
