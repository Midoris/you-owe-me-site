import { estimate, example, parseAmount } from './payoff-model.mjs';

const usd = cents => (cents / 100).toLocaleString('en-US', {style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0});
const results = document.querySelector('#results');

function showComparison(loans, budget, names) {
  const snow = estimate(loans, budget, 'snowball');
  const ice = estimate(loans, budget, 'avalanche');
  if (snow.shortfall || ice.shortfall) {
    const plan = snow.shortfall ? snow : ice;
    return "Month " + plan.month + " requires " + usd(budget + plan.shortfall) + " for minimums. Increase the budget by at least " + usd(plan.shortfall) + ".";
  }
  if (snow.error && ice.error === snow.error) return snow.error;
  if (snow.error || ice.error) {
    return [snow.error && 'Snowball — ' + snow.error, ice.error && 'Avalanche — ' + ice.error].filter(Boolean).join(' ');
  }
  const cards = results.querySelectorAll('.strategy');
  [snow, ice].forEach((plan, index) => {
    const card = cards[index];
    const rows = plan.payments.map((amount, i) => {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = names[i];
      const value = document.createElement('strong');
      value.textContent = usd(amount);
      row.append(label, value);
      row.style.setProperty('--share', (100 * amount / budget) + '%');
      return row;
    });
    card.querySelector('.payments').replaceChildren(...rows);
    card.querySelector('.first').textContent = plan.first.closed.map(i => names[i]).join(' & ') + ' paid off in month ' + plan.first.month;
    card.querySelector('.finish').textContent = 'All paid in ' + plan.month + (plan.month === 1 ? ' month' : ' months');
    card.querySelector('.interest').textContent = usd(plan.interest) + ' interest';
    card.querySelector('.last').textContent = 'Final month total ' + usd(plan.final);
  });
  const gap = snow.interest - ice.interest;
  const months = ice.first.month - snow.first.month;
  results.querySelector('.summary').textContent = [
    months ? (months > 0 ? 'Snowball' : 'Avalanche') + ' clears the first loan ' + Math.abs(months) + (Math.abs(months) === 1 ? ' month' : ' months') + ' sooner.' : 'The first payoff comes in the same month either way.',
    gap ? (gap > 0 ? 'Avalanche' : 'Snowball') + ' costs ' + usd(Math.abs(gap)) + ' less in interest.' : 'Both cost the same in interest.'
  ].join(' ');
}

const choices = document.querySelector('#choices');
if (choices) {
  choices.hidden = false;
  for (const button of choices.children) {
    button.addEventListener('click', () => {
      for (const option of choices.children) option.setAttribute('aria-pressed', String(option === button));
      document.querySelector('#extra').textContent = '$' + (Number(button.value) - 100);
      showComparison(example, Number(button.value) * 100, ['Mia', 'Oak Bank']);
    });
  }
}

const calculator = document.querySelector('#calculator');
if (calculator) {
  const get = id => document.getElementById(id);
  const rows = get('loans');
  const budget = get('budget');
  const comparison = get('comparison');
  const error = get('error');
  const fields = [
    ['balance', 'Balance ($)', 999999999, false],
    ['rate', 'APR (%)', 10000, true],
    ['minimum', 'Min. ($)', 999999999, true],
  ];
  function invalidate() {
    comparison.hidden = true;
    error.hidden = true;
    calculator.querySelectorAll('[aria-describedby]').forEach(input => input.removeAttribute('aria-describedby'));
    calculator.dataset.example = 'false';
    get('mode').textContent = 'Your numbers · Compare to update';
    get('remove').hidden = rows.children.length <= 2;
    get('add').hidden = rows.children.length >= 4;
    calculator.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
  }
  function addLoan(data) {
    const row = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = 'Loan ' + (rows.children.length + 1);
    row.append(legend);
    for (const [key, title] of fields) {
      const label = document.createElement('label');
      label.textContent = title;
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      if (data) input.value = data[key] / 100;
      label.append(input);
      row.append(label);
    }
    rows.append(row);
  }
  function fail(message, input) {
    if (input.closest('fieldset')) input.closest('fieldset').append(error);
    else input.after(error);
    input.setAttribute('aria-describedby', 'error');
    error.textContent = message;
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus({ preventScroll: true });
    (input.closest('fieldset') || input).scrollIntoView({ block: 'center' });
  }
  function calculate(scroll = true) {
    const sample = calculator.dataset.example === 'true';
    comparison.hidden = true;
    error.hidden = true;
    const loans = [];
    const names = [];
    for (const row of rows.children) {
      const name = row.querySelector('legend').textContent;
      const loan = {};
      const inputs = row.querySelectorAll('input');
      for (const [index, [key, title, limit, zero]] of fields.entries()) {
        const input = inputs[index];
        loan[key] = parseAmount(input.value, limit, zero);
        if (!input.value.trim()) return fail(name + ' — enter ' + title + (zero ? ' or 0.' : '.'), input);
        if (loan[key] === null) return fail(name + ' — ' + title + ' must be between ' +
          (zero ? '0' : '0.01') + ' and ' + limit / 100 + ' with up to two decimal places.', input);
      }
      loans.push(loan);
      names.push(name);
    }
    const total = parseAmount(budget.value, 999999999);
    if (!total) return fail('Enter a monthly budget from $0.01 to $9,999,999.99 with up to two decimal places.', budget);
    const problem = showComparison(loans, total, names);
    if (problem) return fail('At ' + usd(total) + ' a month — ' + problem, budget);
    if (!sample) get('mode').textContent = 'Your numbers · Estimate below';
    get('basis').textContent = (sample ? 'Example' : 'Your estimate') + ' · ' + usd(total) + ' monthly budget';
    get('inputs').textContent = loans.map((loan, i) =>
      names[i] + ' — ' + usd(loan.balance) + ' at ' + loan.rate / 100 + '%, ' + usd(loan.minimum) + ' minimum.'
    ).join(' ');
    comparison.hidden = false;
    if (scroll) {
      comparison.focus({ preventScroll: true });
      comparison.scrollIntoView({ block: 'start' });
    }
  }
  function reset(sample) {
    calculator.append(error);
    rows.replaceChildren();
    for (const loan of example) addLoan(sample ? loan : null);
    budget.value = sample ? '175' : '';
    invalidate();
    if (sample) {
      calculator.dataset.example = 'true';
      get('mode').textContent = 'Example · Edit any amount to start';
      calculate(false);
    } else rows.querySelector('input').focus();
  }
  calculator.addEventListener('input', invalidate);
  calculator.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input')) calculate();
  });
  get('add').onclick = () => {
    addLoan();
    invalidate();
    rows.lastElementChild.querySelector('input').focus();
  };
  get('remove').onclick = () => {
    rows.lastElementChild.remove();
    invalidate();
    rows.lastElementChild.querySelector('input').focus();
  };
  get('clear').onclick = () => reset(false);
  get('reset').onclick = () => reset(true);
  get('calculate').onclick = () => calculate();
  calculator.hidden = false;
  reset(true);
}
