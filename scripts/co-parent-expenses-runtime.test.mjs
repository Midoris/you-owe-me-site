import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';
import * as core from './co-parent-expenses-core.mjs';

// Execute the actual controller with a minimal DOM/storage boundary. Browser rendering is checked separately.
const source = (await readFile(new URL('./co-parent-expenses.js', import.meta.url), 'utf8')).replace(/^import \* as core from '.\/co-parent-expenses-core\.mjs';/, 'const core = __core;');
const html = await readFile(new URL('../tools/co-parent-expense-reimbursement-tracker/index.html', import.meta.url), 'utf8');
const KEY = 'yom.co-parent-expenses.v1';
const stored = state => JSON.stringify({version: 1, state, drafts: {}});
function memory(initial = null) {
  const values = new Map(initial === null ? [] : [[KEY, initial]]);
  return {values, failGet: false, failSet: false, failRemove: false,
    getItem(key) { if (this.failGet) throw Error('storage get blocked'); return values.get(key) ?? null; },
    setItem(key, value) { if (this.failSet) throw Error('storage full'); values.set(key, value); },
    removeItem(key) { if (this.failRemove) throw Error('storage removal blocked'); values.delete(key); }
  };
}
function app(storage = memory()) {
  let document;
  class Node {
    constructor(tag = 'div', id = '') { this.tagName = tag.toUpperCase(); this.id = id; this.children = []; this.listeners = {}; this.attributes = {}; this._value = ''; this._text = ''; this.hidden = false; this.disabled = false; this.open = false; }
    get value() { return this._value; } set value(value) { this._value = String(value); }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.children = []; }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = [...nodes]; this._text = ''; }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    removeAttribute(name) { delete this.attributes[name]; }
    addEventListener(type, listener) { (this.listeners[type] ||= []).push(listener); }
    async emit(type, extra = {}) { for (const listener of this.listeners[type] || []) await listener({target: this, preventDefault() {}, ...extra}); }
    async click() { if (!this.disabled) await this.emit('click'); }
    focus() { document.activeElement = this; }
    closest() { return this.section ||= new Node('section'); }
    querySelectorAll() { return this.controls || []; }
    reset() { for (const node of this.controls || []) node.value = node.defaultValue ?? ''; }
    showModal() { this.open = true; }
    close() { this.open = false; }
  }
  const nodes = new Map();
  for (const match of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bid="(cp-[^"]+)"[^>]*>/g)) {
    const element = new Node(match[1], match[2]);
    for (const flag of ['hidden', 'disabled', 'open']) element[flag] = new RegExp(`\\s${flag}(?:[\\s>]|=)`).test(match[0]);
    nodes.set(match[2], element);
  }
  const node = id => { if (!nodes.has(id)) throw Error(`Missing real HTML element: ${id}`); return nodes.get(id); };
  const fieldNames = {expense: ['date', 'description', 'amount', 'payer', 'share', 'status'], reimbursement: ['date', 'amount', 'direction']};
  const defaults = {'expense-share': '50', 'expense-payer': 'you', 'expense-status': 'agreed', 'reimbursement-direction': 'other-to-you'};
  for (const [kind, names] of Object.entries(fieldNames)) {
    node(`cp-${kind}-form`).controls = [...names.map(name => node(`cp-${kind}-${name}`)), node(`cp-${kind}-save`), node(`cp-${kind}-cancel`)];
    for (const name of names) node(`cp-${kind}-${name}`).defaultValue = defaults[`${kind}-${name}`] || '';
  }
  document = {activeElement: null, getElementById: node, createElement: tag => new Node(tag), querySelectorAll: () => [...nodes.values()].filter(n => n.attributes['aria-invalid'] === 'true'), createRange: () => ({selectNodeContents() {}})};
  const copied = [], downloads = [], events = {}, requests = [];
  const context = vm.createContext({__core: core, document, localStorage: storage, crypto: {randomUUID}, TextEncoder, Blob, console,
    Date: class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-11-30T12:00:00Z'])); } },
    navigator: {clipboard: {writeText: async text => copied.push(text)}},
    URL: {createObjectURL: blob => {downloads.push(blob); return 'blob:local-test';}, revokeObjectURL() {}},
    setTimeout: callback => callback(), fetch: (...args) => {requests.push(args); throw Error('Network is forbidden');},
    window: {addEventListener: (type, listener) => events[type] = listener, print() {}, getSelection: () => ({removeAllRanges() {}, addRange() {}})}
  });
  vm.runInContext(source, context, {filename: 'co-parent-expenses.js'});
  const set = (kind, values) => {for (const [name, value] of Object.entries(values)) node(`cp-${kind}-${name}`).value = value;};
  const submit = kind => node(`cp-${kind}-form`).emit('submit');
  const snapshot = () => storage.values.has(KEY) ? JSON.parse(storage.values.get(KEY)).state : null;
  const buttons = (id, label) => {const all = []; const walk = n => {if (n.tagName === 'BUTTON' && n.textContent === label) all.push(n); n.children.forEach(walk);}; walk(node(id)); return all;};
  return {node, storage, copied, downloads, requests, events, set, submit, snapshot, buttons,
    async addExpense(values = {}) {set('expense', {date: '2026-11-05', description: 'School supplies', amount: '100', payer: 'you', share: '50', status: 'agreed', ...values}); await submit('expense');},
    async confirm(id) {await node(id).click(); assert.equal(node('cp-confirm').open, true); await node('cp-confirm-proceed').click();},
  };
}

test('actual controller copies exactly the visible committed statement; no network or hidden draft data', async () => {
  const ui = app(); await ui.addExpense();
  ui.set('reimbursement', {date: '2026-11-10', amount: '15', direction: 'other-to-you'}); await ui.submit('reimbursement');
  assert.match(ui.node('cp-expense-feedback').textContent, /USD 35\.00/);
  assert.doesNotMatch(ui.node('cp-expense-feedback').textContent, /USD 50\.00/);
  ui.set('expense', {description: 'UNSAVED PRIVATE DRAFT'}); await ui.node('cp-expense-form').emit('input');
  const visible = ui.node('cp-statement').textContent;
  assert.match(visible, /USD 35.00/); assert.doesNotMatch(visible, /UNSAVED PRIVATE DRAFT/);
  await ui.node('cp-copy').click(); assert.equal(ui.copied[0], visible);
  assert.match(ui.node('cp-status').textContent, /Summary copied/); assert.deepEqual(ui.requests, []);
});

test('editing draft survives reload with its row identity and updates once instead of duplicating', async () => {
  const storage = memory(), first = app(storage); await first.addExpense();
  const originalId = first.snapshot().months[0].expenses[0].id;
  await first.buttons('cp-expenses', 'Edit')[0].click();
  first.set('expense', {amount: '80', description: 'Corrected school supplies'}); await first.node('cp-expense-form').emit('input');
  const reloaded = app(storage);
  assert.equal(reloaded.node('cp-expense-save').textContent, 'Save changes'); assert.equal(reloaded.node('cp-expense-amount').value, '80');
  await reloaded.submit('expense');
  const rows = reloaded.snapshot().months[0].expenses;
  assert.equal(rows.length, 1); assert.equal(rows[0].id, originalId); assert.equal(rows[0].amount, 8000);
  assert.match(reloaded.node('cp-statement').textContent, /USD 40.00/);
});

test('sample mutations, undo, continuation and reload never replace the own record or own draft', async () => {
  const storage = memory(), ui = app(storage); await ui.addExpense({amount: '80'});
  ui.set('expense', {description: 'OWN UNFINISHED DRAFT', amount: '17.'}); await ui.node('cp-expense-form').emit('input');
  const raw = storage.values.get(KEY);
  await ui.node('cp-example').click(); assert.match(ui.node('cp-mode').textContent, /Example/); assert.equal(ui.node('cp-app').hidden, false);
  await ui.buttons('cp-expenses', 'Edit')[0].click(); ui.set('expense', {amount: '60'}); await ui.submit('expense');
  await ui.confirm('cp-next'); await ui.node('cp-undo').click();
  assert.equal(storage.values.get(KEY), raw);
  await ui.node('cp-return').click(); assert.equal(ui.node('cp-expense-description').value, 'OWN UNFINISHED DRAFT'); assert.equal(ui.node('cp-expense-amount').value, '17.');
  const reload = app(storage); assert.equal(reload.snapshot().months[0].expenses[0].amount, 8000); assert.match(reload.node('cp-mode').textContent, /Your entries/);
});

test('continuation carries once, old month is read-only, reload persists and undo restores the source', async () => {
  const ui = app(); await ui.addExpense(); await ui.confirm('cp-next');
  let state = ui.snapshot(); assert.equal(state.months.length, 2); assert.equal(state.months[1].opening, 5000); assert.equal(state.months[1].expenses.length, 0);
  await ui.node('cp-undo').click(); state = ui.snapshot(); assert.equal(state.months.length, 1); assert.equal(state.months[0].locked, false); assert.equal(state.months[0].expenses.length, 1);
  await ui.confirm('cp-next');
  const reload = app(ui.storage); assert.equal(reload.node('cp-period').value, '2026-12');
  reload.node('cp-period').value = '2026-11'; await reload.node('cp-period').emit('change');
  assert.equal(reload.node('cp-next').disabled, true); assert.equal(reload.node('cp-expense-save').disabled, true); assert.equal(reload.buttons('cp-expenses', 'Edit').length, 0);
  await reload.node('cp-next').click(); assert.equal(reload.snapshot().months.length, 2);
});

test('invalid restore leaves current state and storage unchanged; valid restore needs explicit confirmation', async () => {
  const ui = app(); await ui.addExpense(); const raw = ui.storage.values.get(KEY), statement = ui.node('cp-statement').textContent;
  ui.node('cp-restore').files = [{size: 20, text: async () => '{"version":2}'}]; await ui.node('cp-restore').emit('change');
  assert.equal(ui.storage.values.get(KEY), raw); assert.equal(ui.node('cp-statement').textContent, statement); assert.match(ui.node('cp-error').textContent, /Could not open this record file\. Your entries are unchanged/);
  const backup = core.serialize(core.makeSample()); ui.node('cp-restore').files = [{size: backup.length, text: async () => backup}]; await ui.node('cp-restore').emit('change');
  assert.equal(ui.node('cp-confirm').open, true); assert.equal(ui.storage.values.get(KEY), raw);
  await ui.node('cp-confirm-cancel').click(); assert.equal(ui.storage.values.get(KEY), raw);
});

test('clear failure keeps records and drafts visible and stored, and makes no false success claim', async () => {
  const storage = memory(), ui = app(storage); await ui.addExpense();
  ui.set('expense', {description: 'Unfinished note'}); await ui.node('cp-expense-form').emit('input');
  const raw = storage.values.get(KEY), statement = ui.node('cp-statement').textContent;
  storage.failRemove = true; await ui.confirm('cp-clear');
  assert.equal(storage.values.get(KEY), raw); assert.equal(ui.node('cp-statement').textContent, statement); assert.equal(ui.node('cp-expense-description').value, 'Unfinished note');
  assert.match(ui.node('cp-error').textContent, /could not|couldn’t|unable|not clear/i); assert.doesNotMatch(ui.node('cp-status').textContent, /have been cleared/);
});

test('storage full keeps usable in-memory result and advertises that it is not saved', async () => {
  const storage = memory(), ui = app(storage); storage.failSet = true; await ui.addExpense();
  assert.equal(storage.values.has(KEY), false); assert.match(ui.node('cp-statement').textContent, /USD 50.00/);
  assert.match(ui.node('cp-save-status').textContent, /Not saved/);
  await ui.node('cp-backup').click(); assert.equal(ui.downloads.length, 1);
  const backup = core.restore(await ui.downloads[0].text()); assert.equal(backup.months[0].expenses.length, 1);
});

test('unreadable saved data is protected, and multi-tab changes pause writes without overwriting either copy', async () => {
  const bad = memory('{broken'), protectedUI = app(bad); await protectedUI.addExpense(); assert.equal(bad.values.get(KEY), '{broken'); assert.match(protectedUI.node('cp-save-status').textContent, /protected/);
  const storage = memory(), ui = app(storage); await ui.addExpense(); const first = storage.values.get(KEY), other = stored(core.makeSample());
  storage.values.set(KEY, other); ui.events.storage({key: KEY, newValue: other});
  assert.match(ui.node('cp-save-status').textContent, /Saving paused/); assert.equal(ui.node('cp-expense-save').disabled, true); assert.equal(storage.values.get(KEY), other);
  await ui.node('cp-backup').click(); const backup = core.restore(await ui.downloads[0].text());
  assert.equal(backup.months[0].period, JSON.parse(first).state.months[0].period); assert.equal(backup.months[0].expenses.length, 1);
});

test('remove confirmation, cancel and undo preserve financial values and edit identity', async () => {
  const ui = app(); await ui.addExpense(); const raw = ui.storage.values.get(KEY);
  await ui.buttons('cp-expenses', 'Remove')[0].click(); await ui.node('cp-confirm-cancel').click(); assert.equal(ui.storage.values.get(KEY), raw);
  await ui.buttons('cp-expenses', 'Remove')[0].click(); await ui.node('cp-confirm-proceed').click(); assert.equal(ui.snapshot().months[0].expenses.length, 0);
  await ui.node('cp-undo').click(); assert.equal(ui.snapshot().months[0].expenses.length, 1); assert.match(ui.node('cp-statement').textContent, /USD 50.00/);
});


test('the app continuation stays visible for empty, own-result and fictional-example states', async () => {
  const ui = app();
  assert.equal(ui.node('cp-result').hidden, true); assert.equal(ui.node('cp-app').hidden, false);
  await ui.addExpense(); assert.equal(ui.node('cp-result').hidden, false); assert.equal(ui.node('cp-app').hidden, false);
  await ui.node('cp-example').click(); assert.equal(ui.node('cp-app').hidden, false); assert.match(ui.node('cp-statement').textContent, /^FICTIONAL EXAMPLE/);
  await ui.node('cp-return').click(); assert.equal(ui.node('cp-app').hidden, false); assert.doesNotMatch(ui.node('cp-statement').textContent, /^FICTIONAL EXAMPLE/);
});

test('file tools stay collapsed normally and open for storage unavailable, corruption and tab conflicts', async () => {
  const normal = app(); assert.equal(normal.node('cp-storage-tools').open, false);
  await normal.addExpense(); assert.equal(normal.node('cp-storage-tools').open, false);
  const unavailable = memory(); unavailable.failGet = true;
  const blocked = app(unavailable); assert.equal(blocked.node('cp-storage-tools').open, true); assert.match(blocked.node('cp-save-status').textContent, /Not saved/);
  const corrupt = app(memory('{broken')); assert.equal(corrupt.node('cp-storage-tools').open, true); assert.match(corrupt.node('cp-save-status').textContent, /protected/);
  const storage = memory(), conflict = app(storage); await conflict.addExpense();
  const other = stored(core.makeSample()); storage.values.set(KEY, other); conflict.events.storage({key: KEY, newValue: other});
  assert.equal(conflict.node('cp-storage-tools').open, true); assert.equal(storage.values.get(KEY), other);
  const full = memory(), notSaved = app(full); full.failSet = true; await notSaved.addExpense(); assert.equal(notSaved.node('cp-storage-tools').open, true);
});

test('record files contain recorded months without form drafts and opening one preserves closed-month semantics', async () => {
  const source = app(); await source.addExpense(); await source.confirm('cp-next');
  source.set('expense', {description: 'UNFINISHED NOT IN FILE', amount: '13.'}); await source.node('cp-expense-form').emit('input');
  await source.node('cp-backup').click(); const fileText = await source.downloads[0].text();
  assert.doesNotMatch(fileText, /UNFINISHED NOT IN FILE|drafts/);
  const fileState = core.restore(fileText); assert.equal(fileState.months[0].locked, true); assert.equal(fileState.months[1].opening, 5000);
  const target = app(); await target.addExpense({amount: '10'});
  target.node('cp-restore').files = [{size: fileText.length, text: async () => fileText}]; await target.node('cp-restore').emit('change');
  assert.match(target.node('cp-confirm-text').textContent, /replace the entries currently shown/);
  await target.node('cp-confirm-proceed').click(); assert.deepEqual(target.snapshot(), fileState); assert.match(target.node('cp-status').textContent, /Saved record opened/);
  target.node('cp-period').value = '2026-11'; await target.node('cp-period').emit('change');
  assert.equal(target.node('cp-expense-save').disabled, true); assert.equal(target.buttons('cp-expenses', 'Edit').length, 0);
});

test('example mode keeps a truthful unsaved warning and returning allows the in-memory record to be saved as a file', async () => {
  const storage = memory(), ui = app(storage); storage.failSet = true; await ui.addExpense();
  assert.equal(storage.values.has(KEY), false);
  await ui.node('cp-example').click();
  assert.match(ui.node('cp-save-status').textContent, /own entries are not saved/i);
  assert.match(ui.node('cp-save-status').textContent, /Return to your entries.*record file.*before reloading/i);
  assert.doesNotMatch(ui.node('cp-save-status').textContent, /reloading returns to them/i);
  await ui.node('cp-return').click(); assert.match(ui.node('cp-save-status').textContent, /Not saved/);
  await ui.node('cp-backup').click(); const ownFile = core.restore(await ui.downloads[0].text());
  assert.equal(ownFile.months[0].period, '2026-11'); assert.equal(ownFile.months[0].expenses[0].amount, 10000);
  assert.equal(core.calculateMonth(ownFile).closing, 5000);
});

test('example mode preserves a multi-tab warning and returning still permits exporting this view', async () => {
  const storage = memory(), ui = app(storage); await ui.addExpense();
  const other = stored(core.makeSample()); storage.values.set(KEY, other); ui.events.storage({key: KEY, newValue: other});
  await ui.node('cp-example').click();
  assert.match(ui.node('cp-save-status').textContent, /paused.*another tab/i);
  assert.doesNotMatch(ui.node('cp-save-status').textContent, /reloading returns to them/i);
  await ui.node('cp-return').click(); assert.match(ui.node('cp-save-status').textContent, /Saving paused/);
  await ui.node('cp-backup').click(); const ownFile = core.restore(await ui.downloads[0].text());
  assert.equal(ownFile.months[0].period, '2026-11'); assert.equal(ownFile.months[0].expenses[0].amount, 10000);
  assert.equal(storage.values.get(KEY), other);
});

test('example mode does not mask an unreadable protected saved record or replace its bytes', async () => {
  const storage = memory('{broken'), ui = app(storage);
  await ui.node('cp-example').click();
  assert.match(ui.node('cp-save-status').textContent, /saved record could not be read.*untouched/i);
  assert.match(ui.node('cp-save-status').textContent, /Return to your entries.*recovery/i);
  assert.doesNotMatch(ui.node('cp-save-status').textContent, /reloading returns to them/i);
  await ui.node('cp-return').click(); assert.match(ui.node('cp-save-status').textContent, /protected/);
  assert.equal(storage.values.get(KEY), '{broken');
});
