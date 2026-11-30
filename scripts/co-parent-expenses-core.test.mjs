import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as core from './co-parent-expenses-core.mjs';
const expense = (changes = {}) => ({id: 'school', date: '2026-01-08', description: 'School supplies', amount: 10000, paidBy: 'you', otherSharePct: 50, status: 'agreed', ...changes});
const reimbursement = (changes = {}) => ({id: 'payment', date: '2026-01-15', amount: 1500, direction: 'other-to-you', ...changes});
const base = () => core.createState('2026-01');

test('useful one-parent example shows 100 paid, 50 agreed share, 15 received and 35 open', () => {
  const sample = core.makeSample(), total = core.calculateMonth(sample);
  assert.equal(total.youPaid, 10000); assert.equal(total.otherShareOfYourPayments, 5000);
  assert.equal(total.received, 1500); assert.equal(total.closing, 3500);
  const statement = core.buildStatement(sample, '2026-01-31');
  assert.match(statement, /School supplies/); assert.match(statement, /Other parent to reimburse You: USD 35\.00/);
  assert.match(statement, /Period: 2026-01 \| Currency: USD/); assert.match(statement, /Prepared: 2026-01-31/); assert.match(statement, /You = the parent who prepared this statement/);
  assert.match(statement, /Opposing amounts are offset/); assert.match(statement, /static copy/);
  assert.deepEqual(core.restore(core.serialize(sample)), sample);
});

test('two months, an original expense correction after a merchant refund, reimbursement and exclusion', () => {
  let state = core.upsertExpense(base(), expense({amount: 2000}));
  assert.equal(core.calculateMonth(state).closing, 1000);
  state = core.continueMonth(state);
  state = core.upsertExpense(state, expense({id: 'sport', date: '2026-02-08', amount: 10000}));
  // A USD20 merchant refund is reflected by correcting the agreed expense to USD80, never by adding a reimbursement.
  state = core.upsertExpense(state, expense({id: 'sport', date: '2026-02-08', amount: 8000}));
  assert.equal(core.calculateMonth(state).closing, 5000);
  state = core.upsertReimbursement(state, reimbursement({date: '2026-02-15'}));
  assert.equal(core.calculateMonth(state).closing, 3500);
  state = core.upsertExpense(state, expense({id: 'sport', date: '2026-02-08', amount: 6000}));
  state = core.upsertExpense(state, expense({id: 'unconfirmed', date: '2026-02-12', description: 'Not yet agreed', amount: 9000, status: 'excluded'}));
  const total = core.calculateMonth(state);
  assert.equal(total.closing, 2500); assert.equal(total.excludedCount, 1); assert.equal(total.excludedAmount, 9000);
  assert.match(core.buildStatement(state, '2026-02-28'), /Not yet agreed.*EXCLUDED — not included in the balance/);
  assert.equal(core.calculateMonth(state, '2026-01').closing, 1000);
});

test('both parents pay, shares vary, and actual partial reimbursements work in both directions', () => {
  let state = core.upsertExpense(base(), expense({amount: 10000, otherSharePct: 60})); // Other owes 60
  state = core.upsertExpense(state, expense({id: 'other', amount: 8000, paidBy: 'other', otherSharePct: 25})); // You owe 60
  assert.equal(core.calculateMonth(state).closing, 0);
  state = core.upsertReimbursement(state, reimbursement({amount: 1000}));
  state = core.upsertReimbursement(state, reimbursement({id: 'part2', amount: 500}));
  assert.equal(core.calculateMonth(state).closing, -1500); // Actual excess money is not silently clipped.
  state = core.upsertReimbursement(state, reimbursement({id: 'sent', amount: 2000, direction: 'you-to-other'}));
  const total = core.calculateMonth(state);
  assert.equal(total.received, 1500); assert.equal(total.sent, 2000); assert.equal(total.closing, 500);
  const text = core.buildStatement(state, '2026-01-31');
  assert.match(text, /Other parent paid toward agreed expenses: USD 80.00/);
  assert.match(text, /Your share of expenses Other parent paid: −USD 60.00/);
});

test('cent allocation rounds the other parent share half-up and preserves the remainder', () => {
  for (const paidBy of ['you', 'other']) for (const otherSharePct of [0, 1, 33, 50, 67, 99, 100]) {
    const state = core.upsertExpense(base(), expense({amount: 101, paidBy, otherSharePct}));
    const otherShare = Math.floor((101 * otherSharePct + 50) / 100), total = core.calculateMonth(state);
    assert.equal(total.closing, (paidBy === 'you' ? otherShare : -(101 - otherShare)) || 0);
  }
  assert.equal(core.calculateMonth(core.upsertExpense(base(), expense({amount: 1}))).closing, 1);
  assert.equal(core.calculateMonth(core.upsertExpense(base(), expense({amount: 1, paidBy: 'other'}))).closing, 0);
  for (const currency of core.currencies) assert.equal(core.createState('2026-01', currency).currency, currency);
  for (const currency of ['JPY', 'KWD', 'FAK', '', null]) assert.throws(() => core.createState('2026-01', currency));
});

test('strict decimal parsing never rounds fractional cents, accepts exact maximum and 0–100 shares', () => {
  for (const [text, cents] of [['0.01', 1], ['1.1', 110], ['0.29', 29], ['100000.00', 10000000], [' 2.50 ', 250]]) assert.equal(core.parseMoney(text), cents);
  for (const text of ['', ' ', '0', '0.00', '-1', '+1', '1.001', '.1', '1.', '1,000', '1e2', 'NaN', 'Infinity', '100000.01', '1000000', '01', null, 1]) assert.throws(() => core.parseMoney(text), String(text));
  for (const value of ['0', '50', '100']) assert.equal(core.parseShare(value), Number(value));
  for (const value of ['', '-1', '101', '50.5', 'NaN', '01', 50]) assert.throws(() => core.parseShare(value));
  assert.equal(core.formatMoney(-123456, 'USD'), 'USD -1,234.56'); assert.equal(core.formatMoney(0, 'EUR'), 'EUR 0.00');
});

test('continue carries exactly once through repeat, back, restore and zero balance without duplicating rows', () => {
  const source = core.makeSample(), before = structuredClone(source);
  const next = core.continueMonth(source);
  assert.deepEqual(source, before); assert.equal(next.months.length, 2); assert.equal(next.months[1].opening, 3500);
  assert.equal(next.months[0].locked, true); assert.equal(next.months[1].expenses.length, 0); assert.equal(next.months[1].reimbursements.length, 0);
  const back = core.selectMonth(next, '2026-01');
  const repeated = core.continueMonth(core.restore(core.serialize(back)));
  assert.deepEqual(repeated, next);
  assert.throws(() => core.upsertExpense(back, expense({amount: 20000})));
  assert.throws(() => core.removeReimbursement(back, 'sample-reimbursement'));
  assert.throws(() => core.upsertReimbursement(back, reimbursement()));
  assert.equal(core.calculateMonth(core.continueMonth(base())).closing, 0);
  assert.equal(core.continueMonth(core.createState('2026-12')).activePeriod, '2027-01');
  assert.throws(() => core.continueMonth(core.createState('2099-12')));
});

test('editing and deletion are immutable and restore permits an undo snapshot', () => {
  const first = core.upsertExpense(base(), expense()), snapshot = core.serialize(first);
  const second = core.upsertExpense(first, expense({amount: 8000}));
  assert.equal(first.months[0].expenses[0].amount, 10000); assert.equal(second.months[0].expenses.length, 1);
  assert.equal(core.calculateMonth(second).closing, 4000);
  assert.equal(core.calculateMonth(core.removeExpense(second, 'school')).closing, 0);
  assert.deepEqual(core.restore(snapshot), first);
  let payment = core.upsertReimbursement(first, reimbursement());
  payment = core.upsertReimbursement(payment, reimbursement({amount: 2000}));
  assert.equal(payment.months[0].reimbursements.length, 1);
  assert.equal(core.calculateMonth(core.removeReimbursement(payment, 'payment')).closing, 5000);
  assert.throws(() => core.removeExpense(first, 'missing'));
});

test('invalid dates, unsupported periods, fractional cents and malformed entries are rejected without mutation', () => {
  for (const value of ['2026-02-30', '2026-13-01', '2025-02-29', '1999-01-01', '2100-01-01', '2026-1-01', null]) assert.equal(core.validDate(value), false);
  assert.equal(core.validDate('2024-02-29'), true);
  for (const value of ['2026-00', '2026-13', '2026-1', '1900-01']) assert.throws(() => core.createState(value));
  for (const changes of [{amount: 0}, {amount: -1}, {amount: 1.5}, {amount: NaN}, {amount: Infinity}, {amount: 10000001}, {date: '2026-02-01'}, {otherSharePct: 50.5}, {otherSharePct: 101}, {otherSharePct: -1}, {paidBy: 'someone'}, {status: 'requested'}, {description: ''}, {description: 'a'.repeat(121)}, {description: 'two\nlines'}, {id: ''}]) {
    const state = base(), before = structuredClone(state);
    assert.throws(() => core.upsertExpense(state, expense(changes))); assert.deepEqual(state, before);
  }
});

test('recovery is atomic: whitelist every object, reject duplicates and tampered carry or locks', () => {
  const valid = core.continueMonth(core.makeSample());
  for (const mutate of [
    s => s.version = 2, s => s.notes = 'private', s => s.currency = 'JPY', s => s.activePeriod = '2026-03',
    s => s.months[0].privateNote = 'secret', s => s.months[0].expenses[0].contact = 'hidden', s => s.months[0].reimbursements[0].attachment = 'hidden',
    s => s.months[0].locked = false, s => s.months[1].opening++, s => s.months[1].carriedFrom = null, s => s.months[1].period = '2026-03',
    s => s.months[1].expenses.push(expense({id: 'sample-school', date: '2026-02-01'})),
    s => s.months[0].reimbursements[0].direction = 'merchant-refund', s => s.months[0].expenses[0].amount = '10000'
  ]) {
    const bad = structuredClone(valid); mutate(bad); const snapshot = structuredClone(bad);
    assert.throws(() => core.restore(JSON.stringify(bad))); assert.deepEqual(bad, snapshot);
    assert.deepEqual(core.calculateMonth(valid).closing, 3500);
  }
  assert.throws(() => core.restore('{')); assert.throws(() => core.restore(' '.repeat(core.limits.fileBytes + 1)));
  assert.throws(() => core.buildStatement(valid, '2026-02-30'));
});

test('row count, aggregate and month chain limits are enforced', () => {
  const state = base();
  state.months[0].expenses = Array.from({length: 1001}, (_, i) => expense({id: `r${i}`, amount: 1}));
  assert.throws(() => core.validateState(state));
  state.months[0].expenses = Array.from({length: 101}, (_, i) => expense({id: `r${i}`, amount: 10000000}));
  assert.throws(() => core.validateState(state));
  let history = base();
  for (let i = 1; i < 120; i++) history = core.continueMonth(history);
  assert.equal(history.months.length, 120); assert.throws(() => core.continueMonth(history));
});

test('valid maximum-length Unicode descriptions still round-trip through the file-size limit', () => {
  const state = base();
  state.months[0].expenses = Array.from({length: 1000}, (_, i) => expense({id: `unicode${i}`, description: '漢'.repeat(120), amount: 1}));
  const serialized = core.serialize(state);
  assert.ok(new TextEncoder().encode(serialized).length <= core.limits.fileBytes);
  assert.deepEqual(core.restore(serialized), state);
});

test('privacy boundary: the runtime contains no transport, analytics, storage, URL or account integration', async () => {
  const source = await readFile(new URL('./co-parent-expenses-core.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|gtag|dataLayer|firebase|location|URLSearchParams)\b/);
  assert.doesNotMatch(source, /^\s*import\s/m);
  const text = core.buildStatement(core.makeSample(), '2026-01-31');
  assert.doesNotMatch(text, /https?:|mailto:|@|utm_|sample-school|sample-reimbursement/);
  assert.deepEqual(Object.keys(core.restore(core.serialize(core.makeSample()))), ['version', 'currency', 'activePeriod', 'months']);
});
