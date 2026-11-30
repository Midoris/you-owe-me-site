import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
const read = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const [html, source, transfer] = await Promise.all([read('tools/split-expense-calculator/index.html'), read('scripts/split-expense-calculator.js'), read('scripts/tool-transfer.js')]);
const plain = value => JSON.parse(JSON.stringify(value));
const tick = () => new Promise(resolve => setImmediate(resolve));
function runtime(options = {}) {
  const document = parseStaticPage(html); document.documentElement = {lang:'en'};
  document.getElementById = id => document.querySelector(`[id="${id}"]`);
  const make = document.createElement;
  document.createElement = tag => {const node = make(tag); node.focus = () => document.activeElement = node; return node;};
  const copied = [], shared = [], requests = [], navigations = [], events = [], confirmations = [];
  const storage = new Map(options.storage || []);
  const window = {document, matchMedia: () => ({matches:false, addEventListener(){}}),
    confirm: message => {confirmations.push(message); return options.confirm !== false;},
    setTimeout: () => 1, clearTimeout(){}, dispatchEvent: event => events.push(plain(event)),
  };
  const navigator = {userAgent: options.ua || 'iPhone', platform:'iPhone', maxTouchPoints:1,
    clipboard: {writeText: async text => copied.push(text)}, share: async payload => shared.push(payload)};
  const context = vm.createContext({window,document,navigator,crypto:webcrypto,AbortController,
    sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},
    location:{assign:url=>navigations.push(url)}, CustomEvent:class {constructor(type,init){this.type=type;this.detail=init.detail;}},
    fetch:async (...args)=>{requests.push(args);return {ok:true};},setTimeout:window.setTimeout,clearTimeout:window.clearTimeout,
  });
  vm.runInContext(transfer,context);
  vm.runInContext(source.replace('  if (document.readyState === "loading")', '  window.audit = {state,calculate,render,parseAmountMinor,buildSummaryText,preparedTransfer,removePerson,useExample,clearAll};\n  if (document.readyState === "loading")'),context);
  const query = selector => {const node=document.querySelector(selector);assert.ok(node,selector);return node;};
  const edit = (selector,value,type='input') => {const node=query(selector);node.value=value;node.dispatchEvent({type});};
  const action = name => query(`[data-action="${name}"]`).dispatchEvent({type:'click'});
  return {api:window.audit,document,window,query,edit,action,copied,shared,requests,navigations,events,storage,confirmations};
}
function setRows(env, amounts, {payers = [], included = [], people = 3} = {}) {
  const participants = Array.from({length:people},(_,i)=>({id:`p${i}`,name:`Person ${i}`}));
  env.api.state.people=participants;
  env.api.state.expenses=amounts.map((amount,i)=>({id:`e${i}`,amount,description:`Cost ${i}`,paidBy:participants[payers[i] || 0].id,includedPeople:(included[i] || participants.map((_,j)=>j)).map(j=>participants[j].id)}));
  env.api.render();return participants;
}
function conserved(result) {
  const minor = value => Math.round(value*100);
  assert.equal(result.net.reduce((sum,row)=>sum+minor(row.share),0),minor(result.total));
  assert.equal(result.net.reduce((sum,row)=>sum+minor(row.paid),0),minor(result.total));
  assert.equal(result.net.reduce((sum,row)=>sum+minor(row.net),0),0);
  const remaining = new Map(result.net.map(row=>[row.name,minor(row.net)]));
  for(const payment of result.transfers){const value=minor(payment.amount);assert.ok(Number.isSafeInteger(value)&&value>0);remaining.set(payment.from,remaining.get(payment.from)+value);remaining.set(payment.to,remaining.get(payment.to)-value);}
  assert.ok([...remaining.values()].every(value=>value===0));
}

test('fractional-cent splits allocate once in displayed people order and all settlements exactly cancel net balances',()=>{
  const env=runtime();
  for(const amount of ['1','0.29','90.50','0.01','0.02','10.01','1000000.00']) for(const count of [2,3,4,8,12]) {
    setRows(env,[amount],{people:count});const result=env.api.calculate();assert.equal(result.issues.length,0);conserved(result);
  }
  setRows(env,['1']);assert.deepEqual(plain(env.api.calculate().net.map(row=>row.share)),[.34,.33,.33]);
  env.api.state.expenses[0].includedPeople=['p2','p0','p1'];conserved(env.api.calculate());
  assert.deepEqual(plain(env.api.calculate().net.map(row=>row.share)),[.34,.33,.33]);
  setRows(env,['0.29'],{people:2});assert.deepEqual(plain(env.api.calculate().net.map(row=>row.share)),[.15,.14]);
  assert.match(env.api.buildSummaryText(env.api.calculate()),/Any leftover cents are added to shares in the order people are listed/);
  setRows(env,['90']);assert.doesNotMatch(env.api.buildSummaryText(env.api.calculate()),/leftover cents/);
});

test('selective expenses, several payers and opposing balances conserve every cent',()=>{
  const env=runtime();setRows(env,['90','60','30'],{payers:[0,1,2],included:[[0,1,2],[0,1,2],[0,2]]});
  const result=env.api.calculate();conserved(result);
  assert.deepEqual(plain(result.transfers),[{from:'Person 2',to:'Person 0',amount:25},{from:'Person 2',to:'Person 1',amount:10}]);
  setRows(env,['0.01','0.29','90.50','1'],{people:5,payers:[1,4,2,0],included:[[0,2,4],[0,1,3],[1,2,4],[3,4]]});conserved(env.api.calculate());
  setRows(env,Array(30).fill('1000000.00'),{people:12,payers:Array.from({length:30},(_,i)=>i%12)});conserved(env.api.calculate());
});

test('money interpretation rejects fractional cents, nonfinite/huge/negative/empty amounts without rounding them into a result',()=>{
  const env=runtime();
  for(const input of ['', ' ', '0', '-1', 'NaN', 'Infinity', '1e308', '1e2', '0.001', '1.234', '1000000.01', '1,2', '1,,2', '12,50', '1,23,456', ',123', '1,234.567']) {
    assert.equal(env.api.parseAmountMinor(input),null,input);setRows(env,[input]);assert.equal(env.api.calculate().validCount,0,input);assert.doesNotMatch(env.api.buildSummaryText(env.api.calculate()),/Infinity|NaN/);
  }
  for(const [input,wanted] of [['.01',1],['0.29',29],['1,234.56',123456],['1000000.00',100000000]]) assert.equal(env.api.parseAmountMinor(input),wanted);
});

test('a partial result warns visibly and Copy/Share refuse it with focus on the first invalid row',async()=>{
  const env=runtime();env.edit('#currency-symbol','USD');setRows(env,['100','0.001']);
  assert.match(env.query('[data-settlement]').textContent,/Only complete expenses are included/);
  env.action('copy-summary');await tick();assert.equal(env.copied.length,0);assert.equal(env.document.activeElement.id,'amount-e1');assert.equal(env.query('#amount-e1').getAttribute('aria-invalid'),'true');
  env.action('share-summary');await tick();assert.equal(env.shared.length,0);assert.match(env.query('[data-copy-status]').textContent,/Expense 2/);
  assert.equal(env.requests.length,0);
  env.edit('#amount-e1','50');env.action('copy-summary');await tick();assert.equal(env.copied.length,1);assert.match(env.copied[0],/Share of expenses:/);conserved(env.api.calculate());
  env.action('add-expense');env.action('copy-summary');await tick();assert.equal(env.copied.length,1);assert.match(env.query('[data-copy-status]').textContent,/Expense 3/);
});

test('missing payer and participants focus the actual fields and never invent a different payer',async()=>{
  const env=runtime();env.edit('#currency-symbol','USD');setRows(env,['100','20']);
  env.api.state.expenses[1].paidBy='missing';env.api.render();assert.equal(env.api.state.expenses[1].paidBy,'');
  env.action('copy-summary');await tick();assert.equal(env.document.activeElement.id,'paid-e1');assert.equal(env.copied.length,0);
  env.edit('#paid-e1','p1','change');env.api.state.expenses[1].includedPeople=[];env.api.render();env.action('share-summary');await tick();
  assert.equal(env.document.activeElement.id,'included-e1');assert.equal(env.shared.length,0);
});

test('removing a payer is blocked until their expenses are explicitly reassigned or removed',()=>{
  const env=runtime();setRows(env,['90']);const before=plain(env.api.state);
  env.api.removePerson('p0');assert.deepEqual(plain(env.api.state.people),before.people);assert.deepEqual(plain(env.api.state.expenses),before.expenses);assert.match(env.query('#people-message').textContent,/Reassign or remove/);
  env.edit('#paid-e0','p1','change');env.api.removePerson('p0');assert.equal(env.api.state.people.length,2);assert.equal(env.api.state.expenses[0].paidBy,'p1');conserved(env.api.calculate());
});

test('English example/reset cancellation preserves entered rows, names and currency; accepted reset still works',()=>{
  for(const action of ['use-example','clear-all']) {
    const env=runtime({confirm:false});env.edit('#currency-symbol','EUR');setRows(env,['125.75']);const before=plain(env.api.state);
    env.action(action);assert.deepEqual(plain(env.api.state),before);assert.equal(env.confirmations.length,1);assert.equal(env.query('#currency-symbol').value,'EUR');
  }
  const yes=runtime();yes.edit('#currency-symbol','GBP');yes.action('use-example');assert.equal(yes.api.calculate().total,180);yes.edit('#currency-symbol','EUR');yes.action('clear-all');assert.equal(yes.api.calculate().validCount,0);
});

test('native transfer is retained for matching cents but a genuine rounding mismatch keeps Store fallback and explains it',async()=>{
  const exact=runtime();exact.edit('#currency-symbol','USD');setRows(exact,['90']);assert.ok(exact.api.preparedTransfer().draft);exact.action('track-split');await tick();assert.equal(exact.requests.length,1);assert.equal(exact.navigations.length,1);
  const request=JSON.parse(exact.requests[0][1].body);assert.equal(request.draft.costs[0].amount,9000);assert.deepEqual(Object.keys(request).sort(),['action','draft','reference']);
  const restored=runtime({storage:[...exact.storage]});assert.equal(restored.api.calculate().total,90);assert.equal(restored.storage.size,0);conserved(restored.api.calculate());
  const mismatch=runtime();mismatch.edit('#currency-symbol','USD');setRows(mismatch,['90.50']);assert.equal(mismatch.api.preparedTransfer().mismatch,true);assert.equal(mismatch.api.preparedTransfer().draft,null);
  assert.equal(mismatch.query('[data-tool-transfer]').hidden,true);assert.equal(mismatch.query('.split-result-app-card').hidden,false);
  assert.match(mismatch.query('[data-split-transfer-limit]').textContent,/Copy the summary or start a new record/);assert.equal(mismatch.query('[data-split-transfer-limit]').hidden,false);
  mismatch.action('track-split');await tick();assert.equal(mismatch.requests.length,0);assert.equal(mismatch.navigations.length,0);
  mismatch.action('copy-summary');await tick();assert.equal(mismatch.copied.length,1);conserved(mismatch.api.calculate());
  // This was accepted by the unchanged native module: it assigns the residual to
  // payer p1, while the web assigns the first cent to displayed person p0.
  const reordered=runtime();reordered.edit('#currency-symbol','USD');setRows(reordered,['10'],{payers:[1]});
  assert.ok(reordered.window.UomiToolTransfer.prepare(reordered.api.state));
  assert.equal(reordered.api.preparedTransfer().mismatch,true);assert.equal(reordered.api.preparedTransfer().draft,null);
  assert.equal(reordered.query('.split-result-app-card').hidden,false);reordered.action('track-split');await tick();assert.equal(reordered.requests.length,0);conserved(reordered.api.calculate());
});

test('zero-balance copy describes no reimbursement, never proves completed external payments, and events carry no ledger fields',async()=>{
  const env=runtime();env.edit('#currency-symbol','USD');setRows(env,['100','100'],{people:2,payers:[0,1]});env.action('copy-summary');await tick();
  assert.match(env.copied[0],/No reimbursement is needed/);assert.doesNotMatch(env.copied[0],/Everyone is settled/);
  for(const event of env.events)assert.deepEqual(Object.keys(event.detail),['eventName']);assert.equal(env.requests.length,0);
});


test('removing an entered English expense confirms before mutation, including an invalid amount',()=>{
  for(const amount of ['1','1.001']) {
    const env=runtime({confirm:false}), id=env.api.state.expenses[0].id;
    env.edit(`#amount-${id}`,amount);
    const before=plain(env.api.state), events=plain(env.events);
    env.query(`#expense-validation-${id}`).closest('.expense-card').querySelector('.remove-action').dispatchEvent({type:'click'});
    assert.deepEqual(plain(env.api.state),before);assert.deepEqual(plain(env.events),events);
    assert.equal(env.confirmations.length,1);assert.match(env.confirmations[0],/Remove this expense.*cannot be undone/);
    assert.equal(env.requests.length,0);
  }
  const accepted=runtime(), id=accepted.api.state.expenses[0].id;accepted.edit(`#amount-${id}`,'1');
  accepted.query(`#expense-validation-${id}`).closest('.expense-card').querySelector('.remove-action').dispatchEvent({type:'click'});
  assert.equal(accepted.confirmations.length,1);assert.ok(!accepted.api.state.expenses.some(row=>row.id===id));
  assert.equal(accepted.api.calculate().validCount,0);
});

test('empty expense rows and unedited example data do not ask for an extra deletion confirmation',()=>{
  const empty=runtime({confirm:false});empty.action('add-expense');
  const emptyId=empty.api.state.expenses.at(-1).id;
  empty.query(`#expense-validation-${emptyId}`).closest('.expense-card').querySelector('.remove-action').dispatchEvent({type:'click'});
  assert.equal(empty.confirmations.length,0);assert.equal(empty.api.state.expenses.length,1);
  const initial=runtime({confirm:false}), initialId=initial.api.state.expenses[0].id;
  initial.query(`#expense-validation-${initialId}`).closest('.expense-card').querySelector('.remove-action').dispatchEvent({type:'click'});
  assert.equal(initial.confirmations.length,0);assert.ok(!initial.api.state.expenses.some(row=>row.id===initialId));
  const loaded=runtime({confirm:false});loaded.action('use-example');const exampleId=loaded.api.state.expenses[0].id;
  loaded.query(`#expense-validation-${exampleId}`).closest('.expense-card').querySelector('.remove-action').dispatchEvent({type:'click'});
  assert.equal(loaded.confirmations.length,0);assert.equal(loaded.api.state.expenses.length,2);
});
