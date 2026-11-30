import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeCoParentAnalytics} from './co-parent-page-analytics.mjs';

const route = '/tools/co-parent-expense-reimbursement-tracker/';
function fixture(hostname = 'you-owe-me.com', mode = 'qr') {
  const events = [], observed = [], listeners = new Map();
  const element = () => ({addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener() {}});
  const jump = element(), qr = {...element(), complete: true, naturalWidth: 472};
  const documentRef = {documentElement: {dataset: {cpHandoff: mode}}, querySelector: selector => selector.endsWith(' img') ? qr : jump};
  const windowRef = {
    location: {hostname, pathname: route},
    CustomEvent: class {constructor(type, options) {this.type=type;this.detail=options.detail;}},
    dispatchEvent: event => events.push(event),
  };
  let loads = 0, onView;
  const options = {windowRef, documentRef, loadAnalytics: async () => {loads++;}, createViewTracker: value => {
    onView = value.onView; return {register: node => observed.push(node), disconnect() {}};
  }};
  return {options, events, jump, qr, observed, listeners, view: node => onView(node), loads: () => loads};
}

test('localhost and review hosts never load remote analytics or attach tracking listeners', async () => {
  for (const host of ['127.0.0.1', 'localhost', '::1', 'preview.example.com']) {
    const f = fixture(host); assert.equal(await initializeCoParentAnalytics(f.options), null);
    assert.equal(f.loads(), 0); assert.equal(f.observed.length, 0); assert.equal(f.listeners.size, 0);
  }
  const wrongRoute = fixture(); wrongRoute.options.windowRef.location.pathname = '/__qa/ios/';
  assert.equal(await initializeCoParentAnalytics(wrongRoute.options), null); assert.equal(wrongRoute.loads(), 0);
});

test('shared analytics loads once before handoff events, with only the public fixed CTA value', async () => {
  const f = fixture();
  await Promise.all([initializeCoParentAnalytics(f.options), initializeCoParentAnalytics(f.options)]);
  assert.equal(f.loads(), 1); assert.deepEqual(f.observed, [f.jump, f.qr]);
  f.view(f.jump); f.view(f.jump); f.listeners.get('click')(); f.listeners.get('click')(); f.view(f.qr); f.view(f.qr);
  assert.deepEqual(f.events.map(event => event.type), [
    'youoweme:iphone-handoff-offer-viewed', 'youoweme:iphone-handoff-requested', 'youoweme:iphone-qr-viewed',
  ]);
  for (const event of f.events) assert.deepEqual(event.detail, {cta_location: 'co_parent_tracker_iphone_handoff'});
});

test('iOS relies on shared badge events and never registers or emits QR events', async () => {
  const f = fixture('www.you-owe-me.com', 'badge'); await initializeCoParentAnalytics(f.options);
  assert.equal(f.loads(), 1); assert.equal(f.observed.length, 0); assert.equal(f.events.length, 0);
});

test('QR impression registration waits for a decoded image; analytics failure does not affect the page', async () => {
  const f = fixture(); f.qr.complete=false; f.qr.naturalWidth=0;
  await initializeCoParentAnalytics(f.options); assert.deepEqual(f.observed, [f.jump]);
  f.qr.complete=true; f.qr.naturalWidth=472; f.listeners.get('load')(); assert.deepEqual(f.observed, [f.jump, f.qr]);
  const failed=fixture(); failed.options.loadAnalytics=async () => {throw Error('blocked');};
  assert.equal(await initializeCoParentAnalytics(failed.options), null); assert.equal(failed.listeners.size, 0);
});
