import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {bindIphoneHandoffAnalytics, IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT} from './iphone-handoff-analytics-bridge.mjs';
import {appStoreCppUrls} from '../content/content-registry.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedSeoSource, normalizeReviewedBorrowEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';

const route = '/tools/co-parent-expense-reimbursement-tracker/';
const location = 'co_parent_tracker_iphone_handoff';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));

function harness() {
  const registered = [], links = new Map();
  const document = {readyState: 'loading', title: 'Co-parent Expense Reimbursement Tracker | You Owe Me', addEventListener() {}, querySelectorAll: selector => links.get(selector) || [], querySelector: () => null};
  const window = {location: {pathname: route, hostname: 'localhost', origin: 'http://localhost', href: 'http://localhost' + route}, navigator: {}, addEventListener() {}};
  const context = vm.createContext({window, document, URL, Set, Map, console,
    localizedSourceRoute: () => null, isSiteAnalyticsHost: () => false, isProposalSenderPath: () => false,
    bindProposalSenderAnalytics() {}, bindIphoneHandoffAnalytics() {}, FIREBASE_CONFIG: {},
    createAppStoreCtaViewTracker: () => ({register: link => registered.push(link)}),
  });
  const source = read('scripts/analytics.js').replace(/^import[\s\S]*?from ["'][^"']+["'];\n/gm, '');
  vm.runInContext(source + '\nglobalThis.api = {getPageMetadata, getAppStoreEventPayload, bindAppStoreCtaViews, bindAppStoreClicks, bindMediumClicks, bindTrackedLinkClicks};', context);
  return {api: context.api, window, links, registered};
}

function link({privateRoot = false, href = appStoreCppUrls['family-reimbursements'], ctaLocation = 'co_parent_tracker_hero', hero = true} = {}) {
  return {href, target: '', textContent: 'PRIVATE SUMMARY MUST NOT BE READ', listeners: [],
    dataset: {ctaLocation, amount: 'PRIVATE AMOUNT', description: 'PRIVATE DESCRIPTION', rows: 'PRIVATE ROWS', summary: 'PRIVATE SUMMARY'},
    getAttribute: name => name === 'aria-label' ? 'Download You Owe Me to track family reimbursements on the App Store' : null,
    querySelector: () => ({}),
    closest: selector => selector === '[data-loan-private]' ? (privateRoot ? {} : null) : selector === '.cp-hero' ? (hero ? {} : null) : selector === '#main' ? {} : null,
    addEventListener(type, listener) {this.listeners.push({type, listener});},
  };
}

test('the parent tracker uses the existing family metadata for its canonical and index routes', () => {
  const h = harness();
  for (const pathname of [route, route + 'index.html']) {
    h.window.location.pathname = pathname;
    assert.deepEqual(plain(h.api.getPageMetadata()), {page_type: 'tool', cluster: 'family_reimbursements', app_store_cpp: 'family_reimbursements'});
  }
});

test('public App Store payloads contain only existing marketing fields and identify the two CTA placements', () => {
  const h = harness();
  for (const [ctaLocation, hero, surface] of [['co_parent_tracker_hero', true, 'hero'], ['co_parent_tracker_app', false, 'inline']]) {
    const payload = plain(h.api.getAppStoreEventPayload(link({ctaLocation, hero})));
    assert.deepEqual(Object.keys(payload).sort(), ['sale_active', 'sale_name', 'sale_id', 'source_page_path', 'page_title', 'cta_location', 'cta_surface', 'cta_cluster', 'app_store_cpp', 'app_store_intended_cpp', 'app_store_button_variant', 'link_url', 'app_store_destination_url', 'link_text'].sort());
    assert.equal(payload.cta_location, ctaLocation); assert.equal(payload.cta_surface, surface);
    assert.equal(payload.cta_cluster, 'family_reimbursements'); assert.equal(payload.app_store_cpp, 'family_reimbursements');
    assert.equal(payload.app_store_destination_url, appStoreCppUrls['family-reimbursements']);
    assert.doesNotMatch(JSON.stringify(payload), /PRIVATE/);
  }
});

test('all four shared link binders skip the private workspace via its existing privacy alias', () => {
  const page = parseStaticPage(read(route.slice(1) + 'index.html'));
  const workspace = page.querySelector('#cp-workspace');
  assert.ok(workspace.hasAttribute('data-private-root')); assert.ok(workspace.hasAttribute('data-loan-private'));
  for (const [method, selector] of [['bindAppStoreCtaViews', "a[href*='apps.apple.com']"], ['bindAppStoreClicks', "a[href*='apps.apple.com']"], ['bindMediumClicks', "a[href*='medium.com']"], ['bindTrackedLinkClicks', 'a[data-track-event]']]) {
    const h = harness(), privateLink = link({privateRoot: true, href: method === 'bindTrackedLinkClicks' ? '/private-ledger' : undefined});
    const publicLink = link({href: method === 'bindTrackedLinkClicks' ? '/tools/' : undefined});
    h.links.set(selector, [privateLink, publicLink]); h.api[method]();
    assert.equal(privateLink.listeners.length, 0, method); assert.ok(!h.registered.includes(privateLink), method);
    assert.ok(publicLink.listeners.length || h.registered.includes(publicLink), method);
  }
});

test('only the approved parent handoff location reaches the three existing events, with no caller data', () => {
  const listeners = new Map(), logged = [];
  const eventTarget = {addEventListener: (name, listener) => listeners.set(name, listener)};
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  const types = [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT];
  for (const type of types) {
    listeners.get(type)({type, detail: {cta_location: location, amount: 12345, description: 'PRIVATE', rows: ['PRIVATE'], summary: 'PRIVATE'}});
    listeners.get(type)({type, detail: {cta_location: location + '_unapproved'}});
  }
  assert.equal(location.length <= 40, true);
  assert.deepEqual(logged, ['uomi_web_iphone_handoff_offer_viewed', 'uomi_web_iphone_handoff_requested', 'uomi_web_iphone_qr_viewed'].map(name => ({name, params: {cta_location: location}})));
});

test('shared analytics admissions reverse only the exact parent registration and class mapping', () => {
  const admissions = JSON.parse(read('tests/fixtures/co-parent-analytics-reviewed-admissions.json'));
  for (const [file, edits] of Object.entries(admissions)) {
    const source = read(file), previous = execFileSync('git', ['show', '1e627667384bb90c1b3b1c05863c7e0ce007470e:' + file], {encoding: 'utf8'});
    let reversed = normalizeReviewedBorrowEditorialSource(source, file);
    for (const [current, old] of edits) {assert.equal(reversed.split(current).length, 2); reversed = reversed.replace(current, old);}
    assert.equal(reversed, previous, file);
    assert.equal(normalizeReviewedSeoSource(source, file), normalizeReviewedSeoSource(previous, file), file);
    assert.notEqual(normalizeReviewedSeoSource(source + '\n// UNREVIEWED\n', file), normalizeReviewedSeoSource(previous, file));
  }
});
