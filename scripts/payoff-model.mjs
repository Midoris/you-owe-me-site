// Money in cents, fixed annual rates in basis points. Input limits keep
// balance * rate within Number.MAX_SAFE_INTEGER (principal never grows).
export const example = [
  { balance: 30000, rate: 0, minimum: 5000 },
  { balance: 120000, rate: 1800, minimum: 5000 },
];

export function parseAmount(value, max, allowZero = false) {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'));
  return cents <= max && (allowZero || cents > 0) ? cents : null;
}

// APR in basis points / 12 months. Round exact half cents to even.
function monthlyInterest(principal, rate) {
  const product = principal * rate;
  const whole = Math.floor(product / 120000);
  const remainder = product % 120000;
  return whole + Number(remainder > 60000 || (remainder === 60000 && whole % 2 === 1));
}

export function estimate(loans, budget, strategy) {
  const principal = loans.map(loan => loan.balance);
  const accrued = loans.map(() => 0);
  const due = i => principal[i] + accrued[i];
  let interest = 0;
  let first, payments;
  for (let month = 1; month <= 600; month++) {
    const order = loans.map((_, i) => i).filter(i => due(i));
    const paid = loans.map(() => 0);
    let left = budget;
    let charges = 0;
    function pay(i, amount) {
      const interestPaid = Math.min(amount, accrued[i]);
      accrued[i] -= interestPaid;
      principal[i] -= amount - interestPaid;
      paid[i] += amount;
      left -= amount;
    }
    for (const i of order) {
      const charge = monthlyInterest(principal[i], loans[i].rate);
      accrued[i] += charge;
      charges += charge;
      pay(i, Math.min(due(i), loans[i].minimum));
    }
    interest += charges;
    if (left < 0) return { shortfall: -left, month };
    order.sort((a, b) => {
      const balance = due(a) - due(b);
      const rate = loans[b].rate - loans[a].rate;
      return strategy === 'snowball' ? balance || rate || a - b : rate || balance || a - b;
    });
    for (const i of order) pay(i, Math.min(left, due(i)));
    if (month === 1) payments = paid;
    const closed = order.filter(i => !due(i));
    if (closed.length && !first) first = { month, closed: closed.sort() };
    if (closed.length === order.length) return { month, interest, first, payments, final: budget - left };
    if (order.length === 1 && charges >= budget) {
      return { error: 'The remaining debt is growing or staying level. Try a larger monthly budget.' };
    }
  }
  return { error: 'Debt remains after 50 years. Check rates or try a larger monthly budget.' };
}
