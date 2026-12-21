import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estimate, example, parseAmount } from './payoff-model.mjs';

const loan = (balance, rate = 0, minimum = 0) => ({ balance, rate, minimum });
const snow = (loans, budget) => estimate(loans, budget, 'snowball');
const ice = (loans, budget) => estimate(loans, budget, 'avalanche');

test('in-app USD examples match including first payments and partial final month', () => {
  for (const [budget, months, early, costs] of [
    [15000, 11, 3, [12709, 11960]],
    [17500, 10, 3, [10889, 10026]],
    [20000, 8, 2, [9572, 8612]],
  ]) {
    for (const [index, plan] of [snow(example, budget), ice(example, budget)].entries()) {
      assert.deepEqual(plan.first, {month: index ? 6 : early, closed: [0]});
      assert.equal(plan.month, months);
      assert.equal(plan.interest, costs[index]);
      assert.deepEqual(plan.payments, index ? [5000, budget - 5000] : [budget - 5000, 5000]);
      assert.equal((months - 1) * budget + plan.final, 150000 + costs[index]);
    }
  }
});

test('minimums precede ranking, equal rates favor smaller balances, ties use entry order', () => {
  const loans = [loan(10000, 0, 500), loan(11000, 0, 5000)];
  assert.deepEqual(snow(loans, 7000).payments, [500, 6500]);
  assert.deepEqual(snow(loans, 7000), ice(loans, 7000));
  assert.deepEqual(snow([loan(10100), loan(10000, 1200)], 1000).payments, [0, 1000]);
  assert.deepEqual(ice([loan(100), loan(100)], 75).payments, [75, 0]);
});

test('caps minimums, redirects extra immediately and reports simultaneous payoffs', () => {
  const loans = [loan(100, 0, 500), loan(500), loan(200), loan(900)];
  const result = ice(loans, 700);
  assert.deepEqual(result.payments, [100, 400, 200, 0]);
  assert.deepEqual(result.first, {month: 1, closed: [0, 2]});
  assert.equal(result.final, 300);
  assert.equal(result.interest, 0);
  assert.equal(snow(loans, 5000).final, 1700);
  assert.deepEqual(snow(example, 9000), {shortfall: 1000, month: 1});
});

test('half-even rounding and interest owed separately while another loan closes', () => {
  assert.equal(snow([loan(50, 1200), loan(150, 1200)], 500).interest, 2);
  // Loan 2 accrues $10 twice, then $0.20 on the remaining $20 principal.
  const result = snow([loan(100000, 0, 100000), loan(100000, 1200)], 100000);
  assert.equal(result.interest, 2020);
  assert.equal(result.month, 3);
});

test('underpayment and horizon produce no misleading payoff', () => {
  assert.ok(ice([loan(10000, 1200), loan(1)], 100).error);
  assert.ok(snow([loan(600), loan(1)], 1).error.includes('50 years'));
  assert.equal(snow([loan(599), loan(1)], 1).month, 600);
});

test('money and percent input reject invalid or ambiguous numbers', () => {
  for (const input of ['', '-1', '1e4', '0.001', '1,000', 'Infinity', 'NaN', '0', '101']) {
    assert.equal(parseAmount(input, 10000), null);
  }
  assert.equal(parseAmount('0', 10000, true), 0);
  assert.equal(parseAmount('12,3', 10000), 1230);
  assert.equal(parseAmount('12.34', 10000), 1234);
});

test('both public pages include the static comparison, measured base Store and canonical URL', () => {
  for (const route of ['solutions/debt-payoff-planner', 'tools/debt-payoff-calculator']) {
    const html = readFileSync(new URL('../' + route + '/index.html', import.meta.url), 'utf8');
    assert.ok(html.includes('rel="canonical" href="https://you-owe-me.com/' + route + '/"'));
    for (const value of ['$108.89', '$100.26', '$8.63', 'data-iphone-handoff-qr', 'id1147058670?pt=117888502&amp;ct=website_cta&amp;mt=8']) assert.ok(html.includes(value));
    assert.ok(!html.includes('ppid='));
    for (const [,json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g)) JSON.parse(json);
  }
});
