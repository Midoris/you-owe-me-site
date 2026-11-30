/** Local-only co-parent bookkeeping. All money is integer cents; no I/O. */
export const currencies = Object.freeze(['USD', 'EUR', 'GBP', 'CAD', 'AUD']);
export const limits = Object.freeze({rowAmount: 10_000_000, totalAmount: 1_000_000_000, rows: 1000, months: 120, fileBytes: 1_000_000});
const clone = value => structuredClone(value);
const fail = message => { throw new Error(message); };
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const keys = (value, names) => object(value) && Object.keys(value).length === names.length && names.every(name => Object.hasOwn(value, name));
const identifier = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
const integer = (value, max = limits.rowAmount, min = 1) => Number.isSafeInteger(value) && value >= min && value <= max;
export function validPeriod(value) { return typeof value === 'string' && /^(20\d{2})-(0[1-9]|1[0-2])$/.test(value); }
export function validDate(value) {
  return typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
}
export function nextPeriod(period) {
  if (!validPeriod(period)) fail('Choose a month from 2000 to 2099.');
  const [year, month] = period.split('-').map(Number);
  const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`;
  if (!validPeriod(next)) fail('The next month is outside the supported range.');
  return next;
}
export function parseMoney(text) {
  if (typeof text !== 'string' || !/^(0|[1-9]\d{0,5})(\.\d{1,2})?$/.test(text.trim())) fail('Enter an amount with up to two decimal places, using a decimal point.');
  const [whole, fraction = ''] = text.trim().split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!integer(cents)) fail('Enter an amount above 0 and no more than 100,000.00.');
  return cents;
}
export function parseShare(text) {
  if (typeof text !== 'string' || !/^(0|[1-9]\d{0,2})$/.test(text.trim()) || Number(text) > 100) fail('Enter the other parent’s agreed share as a whole percentage from 0 to 100.');
  return Number(text);
}
export function formatMoney(cents, currency) {
  if (!currencies.includes(currency) || !integer(cents, limits.totalAmount, -limits.totalAmount)) fail('Check the currency and amount.');
  return `${currency} ${cents < 0 ? '-' : ''}${Math.floor(Math.abs(cents) / 100).toLocaleString('en-US')}.${String(Math.abs(cents) % 100).padStart(2, '0')}`;
}
export function createState(period, currency = 'USD') {
  return validateState({version: 1, currency, activePeriod: period, months: [{period, opening: 0, carriedFrom: null, locked: false, expenses: [], reimbursements: []}]});
}
function totals(month) {
  const result = {period: month.period, opening: month.opening, youPaid: 0, otherPaid: 0, otherShareOfYourPayments: 0, yourShareOfOtherPayments: 0, received: 0, sent: 0, excludedCount: 0, excludedAmount: 0, closing: month.opening};
  for (const row of month.expenses) {
    if (row.status === 'excluded') { result.excludedCount++; result.excludedAmount += row.amount; continue; }
    // Assign the rounded cent to the other parent's share, then use the exact remainder for You.
    const otherShare = Math.floor((row.amount * row.otherSharePct + 50) / 100);
    if (row.paidBy === 'you') { result.youPaid += row.amount; result.otherShareOfYourPayments += otherShare; }
    else { result.otherPaid += row.amount; result.yourShareOfOtherPayments += row.amount - otherShare; }
  }
  for (const row of month.reimbursements) result[row.direction === 'other-to-you' ? 'received' : 'sent'] += row.amount;
  result.closing += result.otherShareOfYourPayments - result.yourShareOfOtherPayments - result.received + result.sent;
  return result;
}
export function validateState(raw) {
  if (!keys(raw, ['version', 'currency', 'activePeriod', 'months']) || raw.version !== 1 || !currencies.includes(raw.currency) || !validPeriod(raw.activePeriod) || !Array.isArray(raw.months) || raw.months.length < 1 || raw.months.length > limits.months) fail('This saved file is not a supported tracker. Nothing was replaced.');
  let rowCount = 0, gross = 0;
  const ids = new Set();
  for (let index = 0; index < raw.months.length; index++) {
    const month = raw.months[index], previous = raw.months[index - 1];
    if (!keys(month, ['period', 'opening', 'carriedFrom', 'locked', 'expenses', 'reimbursements']) || !validPeriod(month.period) || !integer(month.opening, limits.totalAmount, -limits.totalAmount) || month.locked !== (index < raw.months.length - 1) || !Array.isArray(month.expenses) || !Array.isArray(month.reimbursements)) fail('Check the saved month, opening balance and locked history. Nothing was replaced.');
    if (index === 0 ? month.carriedFrom !== null || month.opening !== 0 : month.period !== nextPeriod(previous.period) || month.carriedFrom !== previous.period || month.opening !== totals(previous).closing) fail('The saved carry-forward does not match the previous month. Nothing was replaced.');
    rowCount += month.expenses.length + month.reimbursements.length;
    if (rowCount > limits.rows) fail('This tracker supports up to 1,000 expense and reimbursement entries.');
    for (const row of [...month.expenses, ...month.reimbursements]) {
      if (!object(row) || !identifier(row.id) || ids.has(row.id) || !validDate(row.date) || !row.date.startsWith(month.period + '-') || !integer(row.amount)) fail('Check each entry’s unique ID, date, amount and month. Nothing was replaced.');
      ids.add(row.id); gross += row.amount;
    }
    for (const row of month.expenses) {
      if (!keys(row, ['id', 'date', 'description', 'amount', 'paidBy', 'otherSharePct', 'status']) || typeof row.description !== 'string' || row.description.trim().length < 1 || row.description.length > 120 || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(row.description) || !['you', 'other'].includes(row.paidBy) || !integer(row.otherSharePct, 100, 0) || !['agreed', 'excluded'].includes(row.status)) fail('Check the expense description, payer, agreed share and status. Nothing was replaced.');
    }
    for (const row of month.reimbursements) if (!keys(row, ['id', 'date', 'amount', 'direction']) || !['other-to-you', 'you-to-other'].includes(row.direction)) fail('Check the reimbursement direction. Nothing was replaced.');
    if (gross > limits.totalAmount || Math.abs(totals(month).closing) > limits.totalAmount) fail('This tracker exceeds the supported total amount. Nothing was replaced.');
  }
  if (!raw.months.some(month => month.period === raw.activePeriod)) fail('The selected month is missing. Nothing was replaced.');
  return clone(raw);
}
export function calculateMonth(state, period = state.activePeriod) {
  const clean = validateState(state), month = clean.months.find(item => item.period === period);
  if (!month) fail('Choose an existing month.');
  return totals(month);
}
function change(state, period, update) {
  const clean = validateState(state), month = clean.months.find(item => item.period === period);
  if (!month) fail('Choose an existing month.');
  if (month.locked) fail('This month was carried forward and is read-only. Check corrections with the other parent before starting a new tracker.');
  update(month); return validateState(clean);
}
function upsert(state, row, collection, period) {
  return change(state, period, month => {
    const index = month[collection].findIndex(item => item.id === row?.id);
    if (index === -1) month[collection].push(clone(row)); else month[collection][index] = clone(row);
  });
}
function remove(state, id, collection, period) {
  return change(state, period, month => {
    const index = month[collection].findIndex(item => item.id === id);
    if (index === -1) fail('This entry is no longer in the month.');
    month[collection].splice(index, 1);
  });
}
export function upsertExpense(state, row, period = state.activePeriod) { return upsert(state, row, 'expenses', period); }
export function upsertReimbursement(state, row, period = state.activePeriod) { return upsert(state, row, 'reimbursements', period); }
export function removeExpense(state, id, period = state.activePeriod) { return remove(state, id, 'expenses', period); }
export function removeReimbursement(state, id, period = state.activePeriod) { return remove(state, id, 'reimbursements', period); }
export function selectMonth(state, period) {
  const clean = validateState(state); clean.activePeriod = period; return validateState(clean);
}
export function continueMonth(state, period = state.activePeriod) {
  const clean = validateState(state), month = clean.months.find(item => item.period === period);
  if (!month) fail('Choose an existing month.');
  const next = nextPeriod(period);
  if (clean.months.some(item => item.period === next)) { clean.activePeriod = next; return clean; }
  if (month.locked || clean.months.at(-1).period !== period) fail('Continue from the latest month.');
  month.locked = true;
  clean.months.push({period: next, opening: totals(month).closing, carriedFrom: period, locked: false, expenses: [], reimbursements: []});
  clean.activePeriod = next; return validateState(clean);
}
export function serialize(state) { return JSON.stringify(validateState(state), null, 2); }
export function restore(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > limits.fileBytes) fail('Choose a tracker backup smaller than 1 MB. Nothing was replaced.');
  let parsed;
  try { parsed = JSON.parse(text); } catch { fail('This file is not valid JSON. Nothing was replaced.'); }
  return validateState(parsed);
}
export function makeSample() {
  let state = createState('2026-01');
  state = upsertExpense(state, {id: 'sample-school', date: '2026-01-08', description: 'School supplies', amount: 10000, paidBy: 'you', otherSharePct: 50, status: 'agreed'});
  return upsertReimbursement(state, {id: 'sample-reimbursement', date: '2026-01-15', amount: 1500, direction: 'other-to-you'});
}
export function buildStatement(state, asOf, period = state.activePeriod) {
  const clean = validateState(state);
  if (!validDate(asOf)) fail('Use a valid statement date.');
  const month = clean.months.find(item => item.period === period);
  if (!month) fail('Choose an existing month.');
  const result = totals(month), money = amount => formatMoney(amount, clean.currency);
  const balance = amount => amount > 0 ? `Other parent to reimburse You: ${money(amount)}` : amount < 0 ? `You to reimburse Other parent: ${money(-amount)}` : `Nothing left to reimburse: ${money(0)}`;
  const agreed = month.expenses.filter(row => row.status === 'agreed'), excluded = month.expenses.filter(row => row.status === 'excluded');
  const expenseLine = row => {
    const otherShare = Math.floor((row.amount * row.otherSharePct + 50) / 100);
    return `${row.date} | ${row.description} | ${money(row.amount)} | Paid by ${row.paidBy === 'you' ? 'You' : 'Other parent'} | Other parent’s agreed share: ${row.otherSharePct}% (${money(otherShare)})`;
  };
  return [
    'Co-parent expense reimbursement statement', `Period: ${period} | Currency: ${clean.currency}`, `Prepared: ${asOf}`, 'Labels: You = the parent who prepared this statement; Other parent = the other parent.', '',
    'Agreed expenses', ...(agreed.length ? agreed.map(expenseLine) : ['No agreed expenses recorded.']), '',
    'Reimbursements already made', ...(month.reimbursements.length ? month.reimbursements.map(row => `${row.date} | ${row.direction === 'other-to-you' ? 'Other parent → You' : 'You → Other parent'} | ${money(row.amount)}`) : ['No reimbursements recorded.']), '',
    'How the balance is calculated', `Opening balance — ${balance(result.opening)}`, `You paid toward agreed expenses: ${money(result.youPaid)}`, `Other parent paid toward agreed expenses: ${money(result.otherPaid)}`, `Other parent’s share of expenses You paid: +${money(result.otherShareOfYourPayments)}`, `Your share of expenses Other parent paid: −${money(result.yourShareOfOtherPayments)}`, `Received from Other parent: −${money(result.received)}`, `Sent to Other parent: +${money(result.sent)}`, 'Opposing amounts are offset to show one net balance.', balance(result.closing), '',
    'Excluded from this balance', ...(excluded.length ? excluded.map(row => `${expenseLine(row)} | EXCLUDED — not included in the balance`) : ['No excluded expenses.']), '',
    'Please check these entries against your records. This is a static copy; later edits will not update it. Payments are made separately.'
  ].join('\n');
}
