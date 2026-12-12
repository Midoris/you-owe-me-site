import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseStaticPage } from '../tests/helpers/static-dom.mjs';

// Static product examples, not another financial model or native-app test.
const document = parseStaticPage(readFileSync(new URL('../solutions/personal-loan-repayment-tracker/index.html', import.meta.url), 'utf8'));
const find = (selector, scope = document) => {
  const node = scope.querySelector(selector);
  assert.ok(node, selector);
  return node;
};
const amounts = text => [...text.matchAll(/\$([\d,]+(?:\.\d{1,2})?)/g)].map(match => {
  const [whole, fraction = ''] = match[1].replaceAll(',', '').split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
});
const first = find('#loan-example');
const results = find('.plrt-record-once__results', first).children.filter(node => node.tagName === 'div');
const result = label => {
  const node = results.find(row => label.test(find('dt', row).textContent));
  assert.ok(node, String(label));
  return node;
};
const whole = result(/Whole loan left/), installment = result(/Unpaid installment/), reminder = result(/Enabled plan reminder/);
const original = amounts(find('dt', whole).textContent)[0];
const payment = amounts(find('.plrt-record-once__event strong', first).textContent)[0];
const regular = amounts(find('.plrt-record-once__loan', first).textContent)[0];
const remaining = amounts(find('dd', whole).textContent)[0];
const unpaid = amounts(find('dd', installment).textContent)[0];

test('a real $150 payment updates the whole loan, installment and enabled reminder in one fictional USD example', () => {
  assert.deepEqual([original, payment, regular, remaining, unpaid], [120000n, 15000n, 20000n, 105000n, 5000n]);
  assert.equal(original - payment, remaining);
  assert.equal(regular - payment, unpaid);
  assert.equal(amounts(find('dd', reminder).textContent)[0], unpaid);
  assert.match(find('dd', reminder).textContent, /Due 1 November/);
  assert.match(find('.plrt-record-once__context', first).textContent, /Fictional example.*USD.*No interest.*1 Nov 2026/);
  assert.match(find('.plrt-record-once__event', first).textContent, /recorded a payment.*received/s);
});

test('later repayments are allocated once, while additional borrowing increases the remaining loan', () => {
  const lines = find('.plrt-record-once__continuation', first).querySelectorAll('li');
  assert.equal(lines.length, 2);
  const later = amounts(lines[0].textContent), advance = amounts(lines[1].textContent);
  assert.deepEqual(later, [30000n, 5000n, 20000n, 5000n, 75000n]);
  assert.equal(later[0], later[1] + later[2] + later[3]);
  assert.equal(later[1], unpaid);
  assert.equal(later[2], regular);
  assert.equal(remaining - later[0], later[4]);
  assert.deepEqual(advance, [10000n, 85000n]);
  assert.equal(later[4] + advance[0], advance[1]);
  assert.match(lines[1].textContent, /borrowed.*Earlier payments stay in history/s);
});

test('two same-currency loans total $1,450 after the first payment, not after the later $300 payment', () => {
  const separate = find('.plrt-mini-record');
  assert.match(find('h3', separate).textContent, /After the first payment: two USD loans/);
  const values = separate.querySelectorAll('dd').map(node => amounts(node.textContent)[0]);
  assert.deepEqual(values, [105000n, 40000n, 145000n]);
  assert.equal(values[0], remaining);
  assert.equal(values[0] + values[1], values[2]);
  const context = find('#separate-loans-heading').closest('section').textContent;
  assert.match(context, /USD for both loans/);
  assert.match(find('.plrt-relationship-map').getAttribute('aria-label'), /After the first \$150 payment.*\$1,050.*\$400.*\$1,450/);
});

test('in-progress history is context rather than a second subtraction, and plans do not stand in for actual payments', () => {
  const progress = find('#in-progress-heading').closest('section');
  const rows = progress.querySelectorAll('tbody tr');
  const current = rows.find(row => /definitely still owed now/.test(row.textContent));
  const uncertain = rows.find(row => /earlier payments are uncertain/.test(row.textContent));
  assert.match(find('td', current).textContent, /Current remaining balance/);
  assert.match(find('td', uncertain).textContent, /separate unresolved note/i);
  assert.match(find('.plrt-rule-callout', progress).textContent, /remaining balance is the live amount.*Paid before tracking.*must not reduce that balance a second time/s);
  const history = find('#same-record-heading').closest('section').textContent;
  assert.match(history, /real payment.*real entry updates/s);
  assert.match(history, /Changing or ending a plan does not delete.*real payments/s);
  const reminders = find('#reminder-heading').closest('section').textContent;
  assert.match(reminders, /With reminders enabled.*next unpaid installment/s);
  assert.match(reminders, /real entry updates the loan/s);
});

test('the static app illustration, browser tool, PDF and actual money transfers keep distinct boundaries', () => {
  assert.equal(first.querySelectorAll('input, button, select, textarea, form').length, 0);
  const route = '/tools/personal-loan-payment-tracker/#worked-example';
  assert.equal(find('.plrt-hero .plrt-button').getAttribute('href'), route);
  assert.equal(find('.plrt-record-once__tools a', first).getAttribute('href'), route);
  assert.match(find('.plrt-record-once__tools', first).textContent, /browser calculation does not set app reminders/);
  assert.match(find('.plrt-boundary-note').textContent, /not a binding contract or a regulated bank statement/);
  assert.match(find('.plrt-hero .plrt-support-line').textContent, /One active repayment plan is free/);
  assert.match(find('.plrt-final .plrt-support-line').textContent, /does not move money/);
  const boundaries = find('#boundaries-heading').closest('section').textContent;
  assert.match(boundaries, /Move, withdraw, or collect payments/);
  assert.match(boundaries, /Guarantee that another person will pay/);
  assert.match(find('#loan-fit-heading').closest('section').textContent, /request for money is not a loan or an agreement/);
});
