import * as core from './co-parent-expenses-core.mjs';

const $ = (id) => document.getElementById(id);
const KEY = 'yom.co-parent-expenses.v1';
const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const today = localDate();
const clone = (value) => JSON.parse(JSON.stringify(value));
const fields = {
  expense: ['date','description','amount','payer','share','status'],
  reimbursement: ['date','amount','direction'],
};
let own = core.createState(today.slice(0,7));
let drafts = {};
let sample = null;
let editing = {expense:null,reimbursement:null};
let undo = null;
let lastSavedRaw = null;
let protectedStorage = false;
let conflict = false;
let storageAvailable = true;
let confirmAction = null;
let confirmTrigger = null;
let statementText = '';

function current() { return sample || own; }
function month() { return current().months.find(m => m.period === current().activePeriod); }
function announce(text, error = false, focus = false) {
  const node = $(error ? 'cp-error' : 'cp-status');
  node.textContent = text;
  node.hidden = !text;
  if (focus) { node.tabIndex = -1; node.focus(); }
}
function clearError() {
  announce('', true);
  document.querySelectorAll('[aria-invalid="true"]').forEach(n => n.removeAttribute('aria-invalid'));
}
function fail(message, field) {
  announce(message, true);
  if (field) { $(field).setAttribute('aria-invalid','true'); $(field).focus(); }
  else { $('cp-error').tabIndex = -1; $('cp-error').focus(); }
}
function validateDrafts(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.keys(raw).length > 120) return {};
  const result = {};
  for (const [period, parts] of Object.entries(raw)) {
    if (!core.validPeriod(period) || !parts || typeof parts !== 'object') continue;
    result[period] = {};
    for (const [kind, names] of Object.entries(fields)) {
      if (!parts[kind] || typeof parts[kind] !== 'object') continue;
      result[period][kind] = {};
      for (const name of names) {
        const value = parts[kind][name];
        if (typeof value === 'string' && value.length <= 200) result[period][kind][name] = value;
      }
      const editId = parts[kind]._editingId;
      const savedMonth = own.months.find(m => m.period === period);
      const rows = kind === 'expense' ? savedMonth?.expenses : savedMonth?.reimbursements;
      if (typeof editId === 'string' && rows?.some(row => row.id === editId)) result[period][kind]._editingId = editId;
    }
  }
  return result;
}
function load() {
  try {
    lastSavedRaw = localStorage.getItem(KEY);
    if (!lastSavedRaw) return;
    const raw = JSON.parse(lastSavedRaw);
    if (raw.version !== 1 || !raw.state) throw new Error('Unrecognized saved format');
    own = core.validateState(raw.state);
    drafts = validateDrafts(raw.drafts);
  } catch (error) {
    if (lastSavedRaw) {
      protectedStorage = true;
      announce('Your saved record could not be read. It has not been replaced. Open a valid record file, or clear this browser’s record to start again.', true);
    } else storageAvailable = false;
  }
}
function save() {
  if (sample || protectedStorage || conflict) return;
  try {
    const stored = localStorage.getItem(KEY);
    if (stored !== lastSavedRaw) {
      conflict = true;
      announce('Your entries changed in another tab. Save a record file from this view before reloading to use the latest saved entries.', true);
      render();
      return;
    }
    const raw = JSON.stringify({version:1,state:own,drafts});
    localStorage.setItem(KEY, raw);
    lastSavedRaw = raw;
    storageAvailable = true;
  } catch { storageAvailable = false; }
  saveStatus();
}
function saveStatus() {
  $('cp-save-status').textContent = sample
    ? protectedStorage
      ? 'Example only. Your saved record could not be read and remains untouched. Return to your entries to choose a recovery option.'
      : conflict
        ? 'Example only. Saving your own view is paused because another tab changed it. Return to your entries to save a record file before reloading.'
        : !storageAvailable
          ? 'Example only. Your own entries are not saved in this browser. Return to your entries to save a record file before reloading; unsaved changes may be lost.'
          : 'Example only. Your own entries are unchanged; reloading returns to them.'
    : protectedStorage ? 'The unreadable saved copy is protected from replacement.'
    : conflict ? 'Saving paused because another tab changed these entries.'
    : storageAvailable ? 'Your entries save automatically in this browser on this device.'
    : 'Not saved: browser storage is unavailable or full. Keep this tab open and save a record file.';
  if (protectedStorage || conflict || !storageAvailable) $('cp-storage-tools').open = true;
}
function rememberDrafts() {
  if (sample || month().locked || conflict || protectedStorage) return;
  drafts[own.activePeriod] = {};
  for (const [kind, names] of Object.entries(fields)) {
    drafts[own.activePeriod][kind] = Object.fromEntries(names.map(name => [name,$(`cp-${kind}-${name}`).value]));
    if (editing[kind]) drafts[own.activePeriod][kind]._editingId = editing[kind];
  }
  save();
}
function defaultDate() { return today.startsWith(current().activePeriod) ? today : `${current().activePeriod}-01`; }
function resetForm(kind) {
  $(`cp-${kind}-form`).reset();
  $(`cp-${kind}-date`).value = defaultDate();
  editing[kind] = null;
  $(`cp-${kind}-cancel`).hidden = true;
  $(`cp-${kind}-save`).textContent = kind === 'expense' ? 'Add expense' : 'Add reimbursement';
}
function fillDrafts() {
  for (const [kind, names] of Object.entries(fields)) {
    resetForm(kind);
    $(`cp-${kind}-feedback`).textContent = '';
    if (!sample) for (const name of names) {
      const value = drafts[own.activePeriod]?.[kind]?.[name];
      if (typeof value === 'string') $(`cp-${kind}-${name}`).value = value;
    }
    if (!sample && drafts[own.activePeriod]?.[kind]?._editingId) {
      editing[kind] = drafts[own.activePeriod][kind]._editingId;
      $(`cp-${kind}-cancel`).hidden = false;
      $(`cp-${kind}-save`).textContent = 'Save changes';
    }
  }
}
function setState(next, message, {allowUndo = true} = {}) {
  if (!sample && (conflict || protectedStorage)) {
    fail('Saving is paused. Open a saved record file or clear this browser’s record before changing entries.'); return false;
  }
  const validated = core.validateState(next);
  if (allowUndo) undo = {state:clone(current()),drafts:clone(drafts),sample:!!sample};
  if (sample) sample = validated; else own = validated;
  clearError(); save(); render(); announce(message);
  return true;
}
function confirmChange(text, action) {
  confirmAction = action;
  confirmTrigger = document.activeElement;
  $('cp-confirm-text').textContent = text;
  $('cp-confirm').showModal();
  $('cp-confirm-cancel').focus();
}
function closeConfirm(proceed) {
  const action = confirmAction;
  confirmAction = null;
  $('cp-confirm').close();
  confirmTrigger?.focus();
  if (proceed) action?.();
}
function text(tag, value, className) {
  const node = document.createElement(tag); node.textContent = value;
  if (className) node.className = className;
  return node;
}
const money = value => core.formatMoney(value,current().currency);
const direction = value => value > 0 ? `Other parent to reimburse you: ${money(value)}` : value < 0 ? `You to reimburse other parent: ${money(-value)}` : 'Nothing left to reimburse';
function renderRows(kind, rows) {
  const list = $(kind === 'expense' ? 'cp-expenses' : 'cp-reimbursements'); list.replaceChildren();
  if (!rows.length) { list.append(text('li',kind === 'expense' ? 'No expenses recorded for this month.' : 'No reimbursements recorded for this month.','cp-empty')); return; }
  for (const row of rows) {
    const li = document.createElement('li');
    li.className = `cp-entry${row.status === 'excluded' ? ' cp-entry--excluded' : ''}`;
    li.append(text('strong',kind === 'expense' ? row.description : `${row.direction === 'other-to-you' ? 'Other parent → You' : 'You → Other parent'}`));
    const details = kind === 'expense'
      ? `${row.date} · ${money(row.amount)} · Paid by ${row.paidBy === 'you' ? 'You' : 'Other parent'} · Other parent’s share: ${row.otherSharePct}%${row.status === 'excluded' ? ' · Excluded from balance' : ' · Agreed'}`
      : `${row.date} · ${money(row.amount)} · Actual reimbursement`;
    li.append(text('p',details));
    if (!month().locked && (sample || (!conflict && !protectedStorage))) {
      const actions = document.createElement('div'); actions.className = 'cp-actions';
      for (const action of ['Edit','Remove']) {
        const button = text('button',action); button.type = 'button'; button.className = 'cp-button cp-secondary';
        button.setAttribute('aria-label',`${action} ${kind === 'expense' ? row.description : `reimbursement of ${money(row.amount)} on ${row.date}`}`);
        button.addEventListener('click',() => action === 'Edit' ? editRow(kind,row) : removeRow(kind,row));
        actions.append(button);
      }
      li.append(actions);
    }
    list.append(li);
  }
}
function render() {
  const state = current(), m = month(), result = core.calculateMonth(state);
  const locked = m.locked || (!sample && (conflict || protectedStorage));
  $('cp-mode').textContent = sample ? 'Example mode · Fictional entries' : 'Your entries';
  $('cp-return').hidden = !sample;
  $('cp-example').hidden = !!sample;
  $('cp-period').replaceChildren(...state.months.map(item => {const o = text('option',`${item.period}${item.locked ? ' · closed' : ''}`); o.value=item.period; return o;}));
  $('cp-period').value = state.activePeriod;
  const hasHistory = state.months.length > 1 || m.expenses.length > 0 || m.reimbursements.length > 0;
  $('cp-start-period').value = state.months[0].period;
  $('cp-start-period').disabled = hasHistory || !!sample || locked;
  $('cp-start-period').closest('.cp-field').hidden = hasHistory || !!sample;
  $('cp-currency').value = state.currency;
  $('cp-currency').disabled = hasHistory || !!sample || locked;
  $('cp-locked-note').hidden = !m.locked;
  for (const kind of Object.keys(fields)) {
    $(`cp-${kind}-form`).querySelectorAll('input,select,button').forEach(node => node.disabled = locked);
    const date = $(`cp-${kind}-date`);
    date.min = `${m.period}-01`;
    const [y,mo] = m.period.split('-').map(Number);
    date.max = `${m.period}-${new Date(Date.UTC(y,mo,0)).getUTCDate()}`;
  }
  renderRows('expense',m.expenses); renderRows('reimbursement',m.reimbursements);
  const meaningful = hasHistory;
  for (const kind of Object.keys(fields)) {
    const feedback = $(`cp-${kind}-feedback`);
    if (feedback.textContent) feedback.textContent = `Current balance: ${direction(result.closing)}.`;
  }
  $('cp-result').hidden = !meaningful;
  $('cp-empty-result').hidden = meaningful;
  $('cp-next').closest('section').hidden = !meaningful;
  $('cp-result-title').textContent = sample ? 'Example monthly balance' : 'Your monthly balance';
  $('cp-example-edit').hidden = !sample;
  for (const kind of Object.keys(fields)) $(`cp-${kind}-view`).hidden = !meaningful;
  const breakdown = $('cp-result-breakdown'); breakdown.replaceChildren();
  breakdown.append(
    text('p',result.closing > 0 ? 'Other parent to reimburse you' : result.closing < 0 ? 'You to reimburse other parent' : 'Nothing left to reimburse','cp-balance-direction'),
    text('p',money(Math.abs(result.closing)),'cp-balance'),
  );
  const dl = document.createElement('dl'); dl.className = 'cp-breakdown';
  const parts = [
    ['Carried balance',result.opening === 0 ? money(0) : direction(result.opening)],
    ['You paid (agreed expenses)',money(result.youPaid)],
    ['Other parent paid (agreed expenses)',money(result.otherPaid)],
    ['Other parent’s share of what you paid',`+ ${money(result.otherShareOfYourPayments)}`],
    ['Your share of what the other parent paid',`− ${money(result.yourShareOfOtherPayments)}`],
    ['Reimbursed to you',`− ${money(result.received)}`],
    ['Reimbursed by you',`+ ${money(result.sent)}`],
  ];
  for (const [label,value] of parts) {
    const row = document.createElement('div'); row.append(text('dt',label),text('dd',value)); dl.append(row);
  }
  breakdown.append(dl);
  if (result.excludedCount) breakdown.append(text('p',`${result.excludedCount} excluded expense${result.excludedCount === 1 ? '' : 's'} (${money(result.excludedAmount)}) do not affect this balance.`,'cp-help'));
  statementText = meaningful ? `${sample ? 'FICTIONAL EXAMPLE — these are not your entries.\n\n' : ''}${core.buildStatement(state,localDate())}` : '';
  $('cp-statement').textContent = statementText;
  $('cp-copy').disabled = !meaningful;
  $('cp-print').disabled = !meaningful;
  $('cp-app').hidden = false;
  $('cp-next').disabled = locked || !meaningful;
  $('cp-next').textContent = m.locked ? 'This month is closed' : 'Continue to next month';
  $('cp-backup').disabled = !!sample;
  $('cp-restore').disabled = !!sample;
  $('cp-clear').disabled = !!sample;
  $('cp-undo').hidden = !undo || undo.sample !== !!sample;
  saveStatus();
}
function input(kind,name) { return $(`cp-${kind}-${name}`).value.trim(); }
function parse(kind,name,parser) {
  try { return parser(input(kind,name)); }
  catch (e) { fail(e.message,`cp-${kind}-${name}`); throw e; }
}
function submit(kind,event) {
  event.preventDefault(); clearError();
  if (month().locked) { fail('This month is closed. Add entries in the latest month.'); return; }
  try {
    const date = parse(kind,'date',value => {if (!core.validDate(value) || !value.startsWith(current().activePeriod+'-')) throw new Error('Choose a valid date within the selected month.');return value;});
    const amount = parse(kind,'amount',core.parseMoney);
    const row = {id:editing[kind] || crypto.randomUUID(),date,amount};
    if (kind === 'expense') {
      row.description = parse(kind,'description',value => {if (!value || value.length > 120) throw new Error('Describe the expense in 1–120 characters.');return value;});
      row.paidBy = input(kind,'payer'); row.otherSharePct = parse(kind,'share',core.parseShare); row.status = input(kind,'status');
    } else row.direction = input(kind,'direction');
    const method = kind === 'expense' ? core.upsertExpense : core.upsertReimbursement;
    const wasEdit = !!editing[kind];
    const next = method(current(),row);
    if (setState(next,`${kind === 'expense' ? 'Expense' : 'Reimbursement'} ${wasEdit ? 'updated' : 'added'}. The summary has been updated.`)) {
      resetForm(kind); rememberDrafts();
      $(`cp-${kind}-feedback`).textContent = `${wasEdit ? 'Updated.' : 'Added.'} ${direction(core.calculateMonth(current()).closing)}.`;
      $(`cp-${kind}-view`).focus();
    }
  } catch (error) { if (!$('cp-error').textContent) fail(error.message); }
}
function editRow(kind,row) {
  clearError(); editing[kind] = row.id;
  for (const name of fields[kind]) {
    let value = name === 'amount' ? (row.amount/100).toFixed(2) : row[name];
    if (name === 'payer') value = row.paidBy;
    if (name === 'share') value = row.otherSharePct;
    $(`cp-${kind}-${name}`).value = value;
  }
  $(`cp-${kind}-cancel`).hidden = false;
  $(`cp-${kind}-save`).textContent = 'Save changes';
  $(`cp-${kind}-${kind === 'expense' ? 'description' : 'date'}`).focus();
  // Editing is a draft; the saved row changes only when Save changes is pressed.
  rememberDrafts();
}
function removeRow(kind,row) {
    confirmChange(`Remove this ${kind} of ${money(row.amount)}? The balance and summary will change. You can undo this in this open tab until your next change or reload.`,() => {
    const method = kind === 'expense' ? core.removeExpense : core.removeReimbursement;
    if (setState(method(current(),row.id),`${kind === 'expense' ? 'Expense' : 'Reimbursement'} removed.`)) {
      if (editing[kind] === row.id) resetForm(kind);
      rememberDrafts(); $('cp-undo').focus();
    }
  });
}
function download(contents,name) {
  const url = URL.createObjectURL(new Blob([contents],{type:'application/json'}));
  const a = document.createElement('a'); a.href=url; a.download=name; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

load();
for (const kind of Object.keys(fields)) {
  $(`cp-${kind}-form`).noValidate = true;
  $(`cp-${kind}-form`).addEventListener('submit',event => submit(kind,event));
  $(`cp-${kind}-form`).addEventListener('input',rememberDrafts);
  $(`cp-${kind}-form`).addEventListener('change',rememberDrafts);
  $(`cp-${kind}-cancel`).addEventListener('click',() => {resetForm(kind);rememberDrafts();announce('Edit canceled. The saved entry is unchanged.');$(`cp-${kind}-date`).focus();});
}
$('cp-example').addEventListener('click',() => {rememberDrafts();sample=core.makeSample();undo=null;clearError();announce('');for(const kind of Object.keys(fields)) $(`cp-${kind}-feedback`).textContent='';fillDrafts();render();$('cp-result-title').focus();});
$('cp-return').addEventListener('click',() => {sample=null;undo=null;clearError();announce('');for(const kind of Object.keys(fields)) $(`cp-${kind}-feedback`).textContent='';fillDrafts();render();$('cp-mode').tabIndex=-1;$('cp-mode').focus();});
$('cp-period').addEventListener('change',() => {
  // Do not save fields under the newly selected period.
  const next = core.selectMonth(current(),$('cp-period').value);
  if (sample) sample=next;else own=next;
  save();clearError();fillDrafts();render();
});
for (const id of ['cp-start-period','cp-currency']) $(id).addEventListener('change',() => {
  try {
    const next=core.createState($('cp-start-period').value,$('cp-currency').value);
    if (setState(next,'Month settings updated.')) {fillDrafts();rememberDrafts();}
  } catch(e) {fail(e.message,id);render();}
});
$('cp-next').addEventListener('click',() => {
  confirmChange('Continue to the next month? This month will become read-only and its remaining balance will carry forward once. Check corrections first. Save a record file before continuing if you may need to revise this month later. You can undo this in this open tab until your next change or reload.',() => {
    try {if (setState(core.continueMonth(current()),'Next month opened. Only the remaining balance was carried forward.')) {fillDrafts();$('cp-expense-date').focus();}}
    catch(e) {fail(e.message);}
  });
});
$('cp-undo').addEventListener('click',() => {
  if (!undo || undo.sample !== !!sample || conflict || protectedStorage) return;
  if (sample) sample=undo.state;else own=undo.state;
  drafts=undo.drafts;undo=null;save();clearError();fillDrafts();render();announce('Last change undone. The summary has been updated.',false,true);
});
$('cp-confirm-cancel').addEventListener('click',() => closeConfirm(false));
$('cp-confirm-proceed').addEventListener('click',() => closeConfirm(true));
$('cp-confirm').addEventListener('cancel',event => {event.preventDefault();closeConfirm(false);});
$('cp-copy').addEventListener('click',async () => {
  try {await navigator.clipboard.writeText(statementText);announce('Summary copied. You can paste it into a message.');}
  catch {const range=document.createRange();range.selectNodeContents($('cp-statement'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);$('cp-statement').focus();announce('Copy is unavailable in this browser. The summary is selected; use your device’s Copy command.');}
});
$('cp-print').addEventListener('click',() => window.print());
$('cp-backup').addEventListener('click',() => {download(core.serialize(own),`co-parent-expenses-${own.activePeriod}.json`);announce('Record file saved. It contains all recorded months. Keep it somewhere private; use the statement above when sharing.');});
$('cp-restore').addEventListener('change',async event => {
  const file=event.target.files[0]; event.target.value=''; if (!file) return;
  try {
    if (file.size>core.limits.fileBytes) throw new Error('Choose a record file smaller than 1 MB.');
    const restored=core.restore(await file.text());
    confirmChange(`Open this ${restored.currency} record file (${restored.months.length} month${restored.months.length===1?'':'s'})? It will replace the entries currently shown. Save your current record file first if you want to keep both.`,() => {
      undo=null;own=restored;drafts={};sample=null;conflict=false;protectedStorage=false;
      try {lastSavedRaw=localStorage.getItem(KEY);} catch {lastSavedRaw=null;}
      save();clearError();fillDrafts();render();announce('Saved record opened in this browser.',false,true);
    });
  } catch(e) {fail(`Could not open this record file. Your entries are unchanged. ${e.message}`);}
});
$('cp-clear').addEventListener('click',() => confirmChange('Clear all your recorded months and drafts from this browser? Save a record file first if you want to keep them. Already saved files and copied summaries will remain.',() => {
  try {localStorage.removeItem(KEY);lastSavedRaw=null;}
  catch {fail('Could not clear browser storage. Your entries are still here. Check your browser’s site data controls, or save a record file before trying again.');return;}
  own=core.createState(today.slice(0,7));drafts={};undo=null;sample=null;conflict=false;protectedStorage=false;
  clearError();fillDrafts();render();announce('Your entries and drafts have been cleared from this browser.',false,true);
}));
window.addEventListener('storage',event => {
  if (event.key===KEY && event.newValue!==lastSavedRaw) {conflict=true;announce('Entries changed in another tab. Save a record file from this view, then reload to use the latest saved entries.',true);render();}
});
$('cp-workspace').hidden=false;
$('cp-start').hidden=false;
$('cp-skip').href='#cp-tracker-title';
$('cp-skip').textContent='Skip to tracker';
fillDrafts();render();
