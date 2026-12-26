import {normalizeReviewedSevenLocaleSource} from '../tests/helpers/reviewed-ja-es-localizations-20261226.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/personal-loan-payment-tracker/index.html"]);
import {normalizeReviewedLoanTrackerReaderSource} from '../tests/helpers/reviewed-loan-tracker-reader.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createHistoricalReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["tools/personal-loan-payment-tracker/index.html"]);
import {createRequire} from 'node:module';
import vm from 'node:vm';
import test from 'node:test';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
const require=createRequire(import.meta.url),model=require('./personal-loan-payment-tracker.js');
const read=p=>normalizeReviewedSevenLocaleSource(projectSeoQueue(readHistorical(new URL('../'+p,import.meta.url),'utf8'),p),p);
const html=read('tools/personal-loan-payment-tracker/index.html'),script=read('scripts/personal-loan-payment-tracker.js');
const key=model.STORAGE_KEY,limitMessage='This tracker supports up to 10,000 installments. Track the balance without a regular plan, or enter a different plan only if you have agreed it.';
const base={perspective:'lent',personName:'Alex',loanName:'Synthetic loan',currency:'$',inProgress:false,startBalanceCents:10000,trackingStartDate:'2026-01-01',paidBeforeCents:0,planEnabled:false,regularPaymentCents:0,frequency:'monthly',firstDueDate:'',activities:[]};
const activity=(id,type,amount,date='2026-02-01',order=0)=>({id,type,date,amountCents:amount,note:'',order});
const calc=s=>model.calculateTracker({...base,...s},{asOfDate:'2026-12-01'});
const payload=s=>JSON.stringify({version:1,data:{...base,...s}});
const code=(fn,value)=>assert.throws(fn,e=>e instanceof RangeError&&e.code===value);

function runtime(options={}){
  const document=parseStaticPage(readCurrentSource("tools/personal-loan-payment-tracker/index.html")),storage=new Map(options.saved||[]),writes=[],blobs=[],downloads=[],copied=[],events=[],confirmations=[],timers=[],listeners=new Map();
  function decorate(node){
    node.removeAttribute = name => node.attributes.delete(name);
    const matches=node.matches.bind(node);node.matches=s=>(!s.includes(':checked')||node.checked)&&matches(s.replace(':checked',''));
    for(const name of['type','name'])Object.defineProperty(node,name,{get:()=>node.getAttribute(name)||'',set:value=>node.setAttribute(name,value)});
    Object.defineProperty(node,'selected',{get:()=>node.hasAttribute('selected'),set:v=>v?node.setAttribute('selected',''):node.attributes.delete('selected')});
    Object.defineProperty(node,'checked',{get:()=>node._checked??node.hasAttribute('checked'),set:value=>{if(value&&node.type==='radio')document.querySelectorAll(`input[name="${node.name}"]`).forEach(n=>{n._checked=false;});node._checked=value;}});
    node.dataset=new Proxy({}, {get:(_,p)=>node.getAttribute('data-'+String(p).replace(/[A-Z]/g,c=>'-'+c.toLowerCase())),set:(_,p,v)=>{node.setAttribute('data-'+String(p).replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),v);return true;}});
    node.replaceChildren=(...children)=>{node.textContent='';node.append(...children);};node.focus=()=>{document.activeElement=node;};node.scrollIntoView=()=>{};
    node.reset=()=>node.querySelectorAll('input,select').forEach(input=>{delete input._value;delete input._checked;});
    node.showModal=()=>{node.open=true;};node.close=()=>{node.open=false;};node.remove=()=>node.parentNode?.removeChild(node);
    node.click=()=>{if(node.tagName==='a')downloads.push({href:node.href,download:node.download});else node.dispatchEvent({type:'click',preventDefault(){}});};
    node.select=()=>{};
  }
  [document,...document.querySelectorAll('*')].forEach(decorate);document.getElementById=id=>document.querySelector('#'+id);document.activeElement=document.querySelector('body');
  const create=document.createElement;document.createElement=tag=>{const node=create(tag);decorate(node);return node;};
  class Clock extends Date{constructor(...args){super(...(args.length?args:['2026-12-01T12:00:00Z']));}static now(){return Date.parse('2026-12-01T12:00:00Z');}}
  const context=vm.createContext({document,Date:Clock,location:{hash:''},navigator:{clipboard:{writeText:async text=>copied.push(text)}},
    confirm:message=>{confirmations.push(message);return options.confirm!==false;},matchMedia:()=>({matches:true}),
    addEventListener:(name,fn)=>listeners.set(name,fn),dispatchEvent:e=>events.push(e),setTimeout:fn=>timers.push(fn),print(){},
    Blob:class extends Blob{constructor(parts,opts){super(parts,opts);blobs.push(this);}},URL:{createObjectURL:()=>`blob:local/${blobs.length}`,revokeObjectURL(){}},
    localStorage:{getItem:k=>{if(options.readError&&k===key)throw Error('Read denied');return storage.has(k)?storage.get(k):null;},
      setItem:(k,v)=>{if(options.writeError&&k===key)throw Error('Quota');storage.set(k,v);writes.push([k,v]);},
      removeItem:k=>{if(options.removeError&&k===key)throw Error('Remove denied');storage.delete(k);}},
    fetch(){throw Error('Financial records must not make a network request');},
  });
  vm.runInContext(script,context);
  const query=s=>{const n=document.querySelector(s);assert.ok(n,s);return n;};
  const click=s=>query(s).dispatchEvent({type:'click',preventDefault(){}}),submit=s=>query(s).dispatchEvent({type:'submit',preventDefault(){}});
  const edit=(s,value)=>{query(s).value=value;query(s).dispatchEvent({type:'input',preventDefault(){}});};
  const radio=(name,value)=>{const n=query(`input[name="${name}"][value="${value}"]`);n.checked=true;n.dispatchEvent({type:'change',preventDefault(){}});};
  const start=(amount='500',plan=false)=>{edit('#plpt-start-balance',amount);edit('#plpt-tracking-start','2026-01-01');radio('plan-mode',plan?'regular':'none');if(plan){edit('#plpt-regular-payment','100');edit('#plpt-first-due','2026-01-31');query('#plpt-frequency').value='monthly';}submit('#plpt-starting-form');};
  const add=(type,amount,date='2026-02-01',note='')=>{query('#plpt-activity-type').value=type;edit('#plpt-activity-amount',amount);edit('#plpt-activity-date',date);edit('#plpt-activity-note',note);submit('#plpt-activity-form');};
  return{document,context,storage,writes,blobs,downloads,copied,events,confirmations,timers,query,click,submit,edit,radio,start,add};
}

test('strict money parsing and display preserve the final safe cent without rounding or malformed grouping',()=>{
  for(const text of['1,2','1,,2','12,34.50','1 250.50','-1','+1','NaN','1e20','1.001','90071992547409.92'])assert.ok(Number.isNaN(model.parseMoney(text)),text);
  assert.equal(model.parseMoney('1,250.50'),125050);assert.equal(model.parseMoney('.01'),1);assert.equal(model.parseMoney('  '),null);
  assert.equal(model.parseMoney('90,071,992,547,409.91'),Number.MAX_SAFE_INTEGER);assert.equal(model.formatMoney(Number.MAX_SAFE_INTEGER,'€'),'€90,071,992,547,409.91');
});

test('monthly extensions retain Jan31/leap anchors and append after payoff without rewriting paid history',()=>{
  for(const[year,feb]of[['2026','28'],['2028','29']]){
    const result=calc({planEnabled:true,regularPaymentCents:10000,firstDueDate:`${year}-01-31`,activities:[activity('b','borrowing',30000,`${year}-01-01`)]});
    assert.deepEqual(result.schedule.map(r=>r.dueDate),[`${year}-01-31`,`${year}-02-${feb}`,`${year}-03-31`,`${year}-04-30`]);
  }
  for(const[date,next]of[['2026-03-10','2026-03-31'],['2026-03-31','2026-04-30']]){
    const result=calc({planEnabled:true,regularPaymentCents:10000,firstDueDate:'2026-01-31',activities:[activity('p','payment',10000,'2026-01-31'),activity('b','borrowing',10000,date,1)]});
    assert.equal(result.schedule[0].dueDate,'2026-01-31');assert.equal(result.schedule[0].status,'Paid');assert.equal(result.schedule[1].dueDate,next);
  }
  assert.equal(model.nextDueAfter('2026-12-01','weekly','0100-01-01')>'2026-12-01',true,'large skipped period count must not stop before the event');
});

test('schedule/date/aggregate bounds explicitly reject unsupported inputs instead of returning a truncated payoff',()=>{
  const plan={planEnabled:true,regularPaymentCents:100,firstDueDate:'2026-01-01'};
  assert.equal(calc({...plan,startBalanceCents:1000000}).schedule.length,10000);
  code(()=>calc({...plan,startBalanceCents:1000100}),'schedule-limit');
  code(()=>calc({...plan,startBalanceCents:1000000,activities:[activity('b','borrowing',100)]}),'schedule-limit');
  code(()=>calc({...plan,startBalanceCents:200,firstDueDate:'9999-12-31'}),'date-range');
  for(const frequency of['toString','constructor','__proto__'])code(()=>calc({...plan,frequency}),'plan');
  code(()=>calc({startBalanceCents:Number.MAX_SAFE_INTEGER,activities:[activity('b','borrowing',1)]}),'amount-total');
  code(()=>calc({activities:[activity('a','payment',Number.MAX_SAFE_INTEGER),activity('b','payment',1,'2026-02-02',1)]}),'amount-total');
  assert.equal(calc({startBalanceCents:Number.MAX_SAFE_INTEGER,activities:[activity('p','payment',1)]}).remainingBalanceCents,Number.MAX_SAFE_INTEGER-1);
});

test('no-plan history and summaries describe actual balance changes, not nonexistent installment excess',()=>{
  for(const perspective of['lent','borrowed'])for(const payment of[12500,50000,60000]){
    const state={...base,perspective,startBalanceCents:50000,activities:[activity('p','payment',payment)]},r=calc(state),text=model.summaryText(state,r);
    assert.equal(r.history[0].appliedToText,'Applied to the loan balance');assert.equal(r.schedule.length,0);assert.equal(r.projectedPayoffDate,null);
    assert.match(text,payment<50000?/No next payment date is set/:payment===50000?/recorded balance is zero/:/Check the recorded amounts/);
  }
  assert.equal(calc({activities:[activity('b','borrowing',1000)]}).history[0].appliedToText,'Added to the loan balance');
});

test('invalid setup updates and activity add/edit preserve the last valid snapshot and focus the precise error',()=>{
  const e=runtime();e.start('500');e.add('payment','125');assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');
  e.edit('#plpt-start-balance','1,2');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');assert.equal(e.document.activeElement.id,'plpt-start-balance');
  e.edit('#plpt-start-balance','500');e.edit('#plpt-tracking-start','2026-03-01');e.submit('#plpt-starting-form');assert.equal(e.document.activeElement.id,'plpt-tracking-start');assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');
  e.edit('#plpt-tracking-start','2026-01-01');e.submit('#plpt-starting-form');e.add('payment','1.001');assert.equal(e.document.activeElement.id,'plpt-activity-amount');assert.equal(e.query('#plpt-activity-body').children.length,1);
  e.click('#plpt-activity-body button[data-action="edit-activity"]');assert.equal(e.query('#plpt-activity-amount').value,'1.001');assert.equal(e.query('#plpt-add-activity').textContent,'Add payment');assert.equal(e.query('#plpt-pending-activity').hidden,false);e.click('#plpt-cancel-edit');e.click('#plpt-activity-body button[data-action="edit-activity"]');e.edit('#plpt-activity-amount','1,2');e.submit('#plpt-activity-form');assert.equal(e.query('#plpt-add-activity').textContent,'Save changes');assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');
  e.edit('#plpt-activity-amount','100');e.submit('#plpt-activity-form');assert.equal(e.query('#plpt-current-balance').textContent,'$400.00');assert.equal(e.query('#plpt-activity-body').children.length,1);
});

test('valid and invalid setup updates retain the existing Edit draft identity instead of appending a duplicate payment',()=>{
  const e=runtime();e.start('500');e.add('payment','125');e.click('#plpt-activity-body button[data-action="edit-activity"]');e.edit('#plpt-activity-amount','100');
  e.edit('#plpt-start-balance','1.001');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-add-activity').textContent,'Save changes');assert.equal(e.query('#plpt-activity-amount').value,'100');
  e.edit('#plpt-start-balance','600');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-add-activity').textContent,'Save changes');assert.equal(e.query('#plpt-activity-amount').value,'100');
  e.submit('#plpt-activity-form');assert.equal(e.query('#plpt-activity-body').children.length,1);assert.equal(e.query('#plpt-current-balance').textContent,'$500.00');
});

test('summary legacy copy cleans up and restores connected focus for true, false and throwing execCommand',async()=>{
  for(const outcome of['true','false','throw']){
    const e=runtime(),button=e.query('#plpt-copy-summary');e.start();e.context.navigator.clipboard=undefined;button.focus();
    e.document.execCommand=()=>{if(outcome==='throw')throw Error('Copy denied');if(outcome==='false')return false;e.copied.push(e.document.querySelector('textarea').value);return true;};
    e.click('#plpt-copy-summary');for(let i=0;i<8;i++)await Promise.resolve();
    assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.document.activeElement,button);assert.equal(e.copied.length,outcome==='true'?1:0);
    assert.equal(e.query('#plpt-output-status').textContent,outcome==='true'?'Loan summary copied.':'The summary could not be copied automatically. Select the summary text and copy it manually.');assert.deepEqual(e.events,[]);
  }
});

test('setup and additional borrowing schedule overflow preserve valid state and do not change agreed terms',()=>{
  const e=runtime();e.start('10000',true);e.edit('#plpt-regular-payment','1');e.submit('#plpt-starting-form');const prior=e.query('#plpt-current-balance').textContent;
  e.edit('#plpt-start-balance','10001');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-current-balance').textContent,prior);assert.equal(e.query('#plpt-regular-payment-error').textContent,limitMessage);assert.equal(e.query('#plpt-regular-payment').value,'1');
  e.edit('#plpt-start-balance','10000');e.submit('#plpt-starting-form');e.add('borrowing','1');assert.equal(e.query('#plpt-current-balance').textContent,prior);assert.equal(e.query('#plpt-activity-body').children.length,0);assert.equal(e.query('#plpt-activity-amount-error').textContent,limitMessage);
});

test('deleting a payment that covered later borrowing rejects overflow before removing any history',()=>{
  const e=runtime();e.start('10000',true);e.edit('#plpt-regular-payment','1');e.submit('#plpt-starting-form');e.add('payment','10001','2026-01-02');e.add('borrowing','1','2026-02-01');
  assert.equal(e.query('#plpt-current-balance').textContent,'$0.00');const count=e.query('#plpt-activity-body').children.length;
  e.click('#plpt-activity-body button[data-action="delete-activity"]');e.click('#plpt-confirm-delete-activity');assert.equal(e.query('#plpt-activity-body').children.length,count);assert.equal(e.query('#plpt-current-balance').textContent,'$0.00');assert.match(e.query('#plpt-live-status').textContent,/No entries were changed/);assert.equal(e.document.activeElement.id,'plpt-regular-payment');
});

test('Delete cancellation restores its existing row trigger; successful Delete focuses the persistent activity action after rendering',()=>{
  const e=runtime();e.click('#worked-example [data-action="load-example"]');const trigger=e.query('#plpt-activity-body button[data-action="delete-activity"]');trigger.focus();e.click('#plpt-activity-body button[data-action="delete-activity"]');
  e.click('#plpt-delete-dialog [data-dialog-cancel]');assert.equal(e.document.activeElement,trigger);assert.equal(e.query('#plpt-activity-body').children.length,3);assert.equal(e.query('#plpt-current-balance').textContent,'$850.00');
  e.click('#plpt-activity-body button[data-action="delete-activity"]');e.click('#plpt-confirm-delete-activity');assert.equal(e.query('#plpt-activity-body').children.length,2);assert.equal(e.query('#plpt-current-balance').textContent,'$1,000.00');assert.equal(e.document.activeElement.id,'plpt-add-activity');assert.equal(e.query('#plpt-live-status').textContent,'Activity deleted. Current remaining balance is $1,000.00.');
});

test('unsupported projected dates and aggregate overflow cannot replace current UI data',()=>{
  const e=runtime();e.start('100',true);const balance=e.query('#plpt-current-balance').textContent;e.edit('#plpt-first-due','9999-12-31');e.edit('#plpt-regular-payment','50');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-current-balance').textContent,balance);assert.equal(e.document.activeElement.id,'plpt-first-due');
  const big=runtime();big.start('90071992547409.91');big.add('borrowing','.01');assert.equal(big.query('#plpt-current-balance').textContent,'$90,071,992,547,409.91');assert.equal(big.query('#plpt-activity-body').children.length,0);assert.match(big.query('#plpt-activity-amount-error').textContent,/total payments.*90,071,992,547,409.91/);
});

test('ordinary v1 restores with exact safe-cent edit and save roundtrip, while paid-before is not counted twice',()=>{
  const raw=payload({inProgress:true,startBalanceCents:Number.MAX_SAFE_INTEGER,paidBeforeCents:50000,activities:[activity('p','payment',1)]}),e=runtime({saved:[[key,raw]]});e.click('#plpt-restore-saved');
  assert.equal(e.query('#plpt-start-balance').value,'90071992547409.91');assert.equal(e.query('#plpt-current-balance').textContent,'$90,071,992,547,409.90');assert.equal(e.query('#plpt-paid-before-result').textContent,'$500.00');
  e.click('#plpt-activity-body button[data-action="edit-activity"]');assert.equal(e.query('#plpt-activity-amount').value,'0.01');e.submit('#plpt-activity-form');e.click('#plpt-save-tracker');assert.equal(e.query('#plpt-replace-dialog').open,true);e.click('#plpt-confirm-replace');
  const saved=JSON.parse(e.storage.get(key));assert.equal(saved.version,1);assert.equal(saved.data.startBalanceCents,Number.MAX_SAFE_INTEGER);assert.equal(saved.data.activities[0].amountCents,1);
});

test('invalid or unsupported saved v1 remains visible and byte-exact; new Save always requires Replace',()=>{
  const invalids=['{bad',JSON.stringify({version:2,data:base}),payload({activities:[activity('bad','payment',100,'2026-02-30')]}),payload({activities:[activity('id','payment',100),activity('id','payment',100,'2026-02-02',1)]}),payload({planEnabled:true,frequency:'toString',regularPaymentCents:100,firstDueDate:'2026-01-01'}),payload({planEnabled:true,startBalanceCents:1000100,regularPaymentCents:100,firstDueDate:'2026-01-01'})];
  for(const raw of invalids){const e=runtime({saved:[[key,raw]]});assert.equal(e.query('#plpt-saved-found').hidden,false);assert.match(e.query('#plpt-saved-status').textContent,/saved copy has not been changed/i);assert.equal(e.storage.get(key),raw);e.click('#plpt-restore-saved');assert.equal(e.query('#plpt-snapshot-data').hidden,true);e.start();e.click('#plpt-save-tracker');assert.equal(e.query('#plpt-replace-dialog').open,true);assert.equal(e.storage.get(key),raw);e.click('#plpt-replace-dialog [data-dialog-cancel]');assert.equal(e.storage.get(key),raw);e.click('#plpt-save-tracker');e.click('#plpt-confirm-replace');assert.notEqual(e.storage.get(key),raw);}
});

test('failed saved deletion is truthful at initial notice and active tracker; retry succeeds without deleting tab data',()=>{
  for(const active of[false,true]){const options={saved:[[key,payload({})]],removeError:true},e=runtime(options);if(active)e.click('#plpt-restore-saved');const raw=e.storage.get(key);e.click(active?'#plpt-remove-saved':'#plpt-delete-saved-from-notice');e.click('#plpt-confirm-remove-saved');assert.equal(e.storage.get(key),raw);assert.match(e.query('#plpt-saved-status').textContent,/could not be removed/);assert.doesNotMatch(e.query('#plpt-output-status').textContent,/removed from this device/);options.removeError=false;e.click(active?'#plpt-remove-saved':'#plpt-delete-saved-from-notice');e.click('#plpt-confirm-remove-saved');assert.equal(e.storage.has(key),false);assert.equal(e.query('#plpt-live-status').textContent,'Saved tracker removed from this device.');if(active)assert.equal(e.query('#plpt-current-balance').textContent,'$100.00');}
});

test('read/write failure preserves stored raw data and never treats unreadable state as permission to replace',()=>{
  const raw=payload({}),options={saved:[[key,raw]],readError:true},e=runtime(options);e.start();e.click('#plpt-save-tracker');assert.equal(e.storage.get(key),raw);assert.equal(e.query('#plpt-replace-dialog').open,false);assert.match(e.query('#plpt-output-status').textContent,/not allowing.*read/);
  options.readError=false;options.writeError=true;e.click('#plpt-save-tracker');e.click('#plpt-confirm-replace');assert.equal(e.storage.get(key),raw);assert.match(e.query('#plpt-output-status').textContent,/not allowing local saving/);assert.equal(e.query('#plpt-restore-saved').disabled,false);
});

test('meaningful demo/restore replacement Cancel preserves unsaved setup, history and Edit identity',()=>{
  const options={confirm:false,saved:[[key,payload({startBalanceCents:70000})]]},e=runtime(options);e.start('500');e.add('payment','125');e.click('#plpt-activity-body button[data-action="edit-activity"]');e.edit('#plpt-activity-amount','100');
  for(const selector of['#worked-example [data-action="load-example"]','#plpt-restore-saved']){e.click(selector);assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');assert.equal(e.query('#plpt-activity-amount').value,'100');assert.equal(e.query('#plpt-add-activity').textContent,'Save changes');}
  e.submit('#plpt-activity-form');assert.equal(e.query('#plpt-current-balance').textContent,'$400.00');assert.equal(e.query('#plpt-activity-body').children.length,1);options.confirm=true;e.click('#worked-example [data-action="load-example"]');assert.equal(e.query('#plpt-current-balance').textContent,'$850.00');assert.equal(e.storage.get(key),options.saved[0][1]);
});

test('untouched examples do not prompt, but unsubmitted setup and activity drafts are protected',()=>{
  const options={confirm:false},e=runtime(options);e.click('#worked-example [data-action="load-example"]');e.click('#worked-example [data-action="load-example"]');assert.equal(e.confirmations.length,0);e.edit('#plpt-activity-amount','100');e.click('#worked-example [data-action="load-example"]');assert.equal(e.confirmations.length,1);assert.equal(e.query('#plpt-activity-amount').value,'100');
  const f=runtime({confirm:false});f.edit('#plpt-person-name','Synthetic person');f.click('#worked-example [data-action="load-example"]');assert.equal(f.confirmations.length,1);assert.equal(f.query('#plpt-snapshot-data').hidden,true);
});

test('actual CSV download forces formula-looking text literal, preserves escaping and has no network/event payload',async()=>{
  const e=runtime();e.edit('#plpt-person-name','=1+1');e.edit('#plpt-loan-name','@SUM(1,2)');e.edit('#plpt-currency','+TOK');e.start('500');e.add('payment','125','2026-02-01','-1, "synthetic"');e.click('#plpt-export');
  assert.equal(e.blobs.length,1);const csv=await e.blobs[0].text();assert.match(csv,/Person,'=1\+1/);assert.match(csv,/Loan,"'@SUM\(1,2\)"/);assert.match(csv,/Currency,'\+TOK/);assert.match(csv,/"'-1, ""synthetic"""/);assert.match(csv,/Current remaining balance,'\+TOK375.00/);assert.equal(e.downloads[0].download,'personal-loan-payment-log-2026-12-01.csv');assert.deepEqual(e.events,[]);assert.match(e.downloads[0].href,/^blob:local\//);
});

test('optional empty paid-before means zero and copied no-plan summary has no invented schedule or success payment',async()=>{
  const e=runtime();e.radio('loan-stage','in-progress');e.start('500');e.add('payment','125');assert.equal(e.query('#plpt-paid-before-result').textContent,'$0.00');assert.equal(e.query('#plpt-current-balance').textContent,'$375.00');e.click('#plpt-copy-summary');await Promise.resolve();assert.match(e.copied[0],/No next payment date is set/);assert.doesNotMatch(e.copied[0],/Check the recorded amounts|due .*2026/);assert.deepEqual(e.events,[]);
});

// Execute the authored current controller; historical inverses are never used in this harness.
test('qualified recommendation uses current balance and actual history in both loan directions, retaining plan reasons',()=>{
  const future={planEnabled:true,regularPaymentCents:10000,frequency:'monthly',firstDueDate:'2027-01-01'};
  const cases=[
    ['no-plan empty history',{},false],
    ['one actual payment',{activities:[activity('p','payment',1000)]},false],
    ['repeated actual payments',{activities:[activity('p1','payment',1000),activity('p2','payment',1000,'2026-02-02',1)]},true],
    ['additional actual borrowing',{activities:[activity('b','borrowing',1000)]},true],
    ['one future installment',{...future},false],
    ['several future installments',{...future,startBalanceCents:30000},true],
    ['partly covered future installment',{...future,activities:[activity('p','payment',5000)]},true],
    ['due today',{...future,firstDueDate:'2026-12-01'},true],
    ['overdue',{...future,firstDueDate:'2026-11-01'},true],
    ['fully paid after repeated payments',{activities:[activity('p1','payment',5000),activity('p2','payment',5000,'2026-02-02',1)]},false],
    ['overpaid after repeated payments',{activities:[activity('p1','payment',5000),activity('p2','payment',6000,'2026-02-02',1)]},false],
    ['planned paid with borrowing history',{...future,activities:[activity('b','borrowing',1000),activity('p','payment',11000,'2026-02-02',1)]},false],
    ['planned overpaid',{...future,activities:[activity('p','payment',11000)]},false],
  ];
  for(const perspective of['lent','borrowed'])for(const[label,state,expected]of cases){
    const raw=payload({...state,perspective}),e=runtime({saved:[[key,raw]]});
    e.click('#plpt-restore-saved');
    const result=e.query('#plpt-result-content'),ongoing=e.query('#plpt-ongoing-next-step'),simple=e.query('#plpt-simple-next-step');
    assert.equal(result.hidden,false,label);assert.equal(ongoing.hidden,!expected,`${perspective}: ${label}`);assert.equal(simple.hidden,expected,label);
    assert.equal(result.children.find(node=>node.tagName!=='#text'),ongoing);assert.equal(ongoing.closest('#current-loan-snapshot'),null);assert.equal(ongoing.closest('.plpt-workspace'),null);
    assert.equal(simple.tagName,'section');assert.ok(simple.querySelector('.lt-sectionEyebrow'));assert.ok(simple.querySelector('h2'));
    const links=ongoing.querySelectorAll('a[href]');assert.equal(links.length,1);assert.equal(links[0].getAttribute('href'),'#plpt-product-title');assert.equal(links[0].hasAttribute('data-track-event'),false);assert.equal(ongoing.querySelectorAll('h2').length,0);
    assert.equal(e.storage.get(key),raw,label);assert.equal(e.writes.filter(([k])=>k===key).length,0);assert.deepEqual(e.events,[]);
  }
  assert.match(normalizeReviewedLoanTrackerReaderSource(html,"tools/personal-loan-payment-tracker/index.html"),/personal-loan-payment-tracker\.js\?v=loantracker20261212-1/);assert.match(normalizeReviewedLoanTrackerReaderSource(html,"tools/personal-loan-payment-tracker/index.html"),/personal-loan-payment-tracker\.css\?v=loantracker20261212-1/);
});

test('current recommendation follows valid edits and reset without changing invalid drafts or saving a tracker',()=>{
  const e=runtime();assert.equal(e.query('#plpt-result-content').hidden,true);
  e.edit('#plpt-start-balance','not an amount');e.submit('#plpt-starting-form');assert.equal(e.query('#plpt-result-content').hidden,true);
  e.start('500');assert.equal(e.query('#plpt-ongoing-next-step').hidden,true);assert.equal(e.query('#plpt-simple-next-step').hidden,false);
  e.add('payment','100');assert.equal(e.query('#plpt-ongoing-next-step').hidden,true);
  e.add('payment','100','2026-02-02');assert.equal(e.query('#plpt-ongoing-next-step').hidden,false);assert.equal(e.query('#plpt-simple-next-step').hidden,true);
  const valid=e.query('#plpt-current-balance').textContent;e.add('payment','1.001','2026-02-03');assert.equal(e.query('#plpt-current-balance').textContent,valid);assert.equal(e.query('#plpt-ongoing-next-step').hidden,false);
  e.add('payment','300','2026-02-03');assert.equal(e.query('#plpt-ongoing-next-step').hidden,true);assert.equal(e.query('#plpt-simple-next-step').hidden,false);
  e.add('borrowing','50','2026-02-04');assert.equal(e.query('#plpt-ongoing-next-step').hidden,false);
  e.click('#plpt-start-over');e.click('#plpt-confirm-start-over');assert.equal(e.query('#plpt-result-content').hidden,true);
  e.start('100');assert.equal(e.query('#plpt-ongoing-next-step').hidden,true);assert.equal(e.query('#plpt-simple-next-step').hidden,false);
  assert.equal(e.writes.filter(([k])=>k===key).length,0);assert.equal(e.storage.has(key),false);assert.deepEqual(e.events,[]);
});
