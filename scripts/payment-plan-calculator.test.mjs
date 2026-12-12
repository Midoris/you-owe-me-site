import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('tools/payment-plan-calculator/index.html'),script=read('scripts/payment-plan-calculator.js');
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
function runtime(options={}){
  const e=pageRuntime(html,options);e.window.CustomEvent=e.context.CustomEvent;e.confirmations=[];e.window.confirm=text=>{e.confirmations.push(text);return options.confirm!==false;};
  for(const select of e.document.querySelectorAll('select'))Object.defineProperty(select,'value',{get:()=>select._value??(select.querySelectorAll('option').find(o=>o.hasAttribute('selected'))||select.querySelector('option'))?.getAttribute('value')??'',set:v=>{select._value=v;}});

  const connect=node=>Object.defineProperty(node,'isConnected',{get:()=>e.document.contains(node)});
  e.document.querySelectorAll('*').forEach(connect);
  const create=e.document.createElement;e.document.createElement=tag=>{const node=create(tag);connect(node);return node;};
  const timers=new Map();let nextTimer=0;e.window.setTimeout=fn=>{timers.set(++nextTimer,fn);return nextTimer;};e.window.clearTimeout=id=>timers.delete(id);e.runTimers=()=>{for(const[id,fn]of [...timers]){timers.delete(id);fn();}};
  e.run(script);e.set=(values)=>{for(const[id,value]of Object.entries(values))e.edit('#pp-'+id,value);};e.submit=()=>e.query('#payment-plan-form').dispatchEvent({type:'submit',preventDefault(){}});
  e.mode=value=>{e.document.querySelectorAll('input[name="pp-mode"]').forEach(n=>{n.checked=false;});e.query(`input[name="pp-mode"][value="${value}"]`).checked=true;e.query(`input[name="pp-mode"][value="${value}"]`).dispatchEvent({type:'change'});};return e;
}
function exampleRuntime(options={}){const e=runtime(options);e.query('[data-action="load-example"]').dispatchEvent({type:'click'});return e;}
test('subcent and overflow inputs never become a copied repaid or nonfinite plan',()=>{
  const e=exampleRuntime();e.set({total:'0.004',repaid:'0',extra:'0','regular-payment':'0.01'});assert.equal(e.query('#payment-plan-results').hidden,true);assert.equal(e.query('[data-copy-output="summary"]').disabled,true);
  e.set({total:'1e308','regular-payment':'1e308'});assert.equal(e.query('#payment-plan-results').hidden,true);assert.doesNotMatch(e.query('[data-output="summary"]').textContent,/∞|NaN/);
});
test('planned upfront clearing is conditional and does not mark actual money repaid',()=>{
  const e=exampleRuntime();e.set({total:'100',repaid:'0',extra:'100'});assert.equal(e.query('[data-summary="remaining"]').textContent,'$100.00');assert.equal(e.query('[data-summary="count"]').textContent,'0');assert.doesNotMatch(e.query('[data-result-status]').textContent,/Fully repaid/);assert.match(e.query('[data-output="summary"]').textContent,/planned|Planned/);
});
test('monthly target uses the original day anchor and excludes March31 after a March30 target',()=>{
  const e=exampleRuntime();e.set({total:'100',repaid:'0',extra:'0','first-payment-date':'2026-01-31','target-date':'2026-03-30'});e.mode('date');assert.equal(e.query('[data-summary="plan"]').textContent,'$50.00 monthly');assert.equal(e.query('[data-summary="count"]').textContent,'2');assert.equal(e.query('[data-summary="finalDate"]').textContent,'February 28, 2026');
});
test('legacy false does not claim Copy success or log a successful copy',async()=>{
  const e=exampleRuntime();e.window.navigator.clipboard=undefined;e.document.execCommand=()=>false;await e.click('[data-copy-output="summary"]');assert.equal(e.events.filter(x=>x.detail?.eventName==='payment_plan_copy_summary').length,0);assert.equal(e.copied.length,0);assert.equal(e.document.querySelectorAll('textarea').length,0);assert.doesNotMatch(e.query('[data-copy-status]').textContent,/^Copied$/);
});

const model=createRequire(import.meta.url)('./payment-plan-calculator.js');
const raw=(overrides={})=>({mode:'amount',currency:'$',total:'720',repaid:'200',extra:'0',regularPayment:'200',frequencyAmount:'monthly',frequencyDate:'monthly',firstPaymentAmount:'2026-07-01',firstPaymentDate:'2026-07-01',targetDate:'2026-09-01',perspective:'repaying',...overrides});
const calc=overrides=>model.calculate(raw(overrides));
const output=(result,kind='buildSummary')=>model[kind](result.values,result);
function conserved(result){assert.equal(result.state,'plan');const p=result.plan;assert.equal(BigInt(p.paymentCents)*BigInt(Math.max(0,p.numberOfPayments-1))+BigInt(p.finalPaymentCents),BigInt(result.amounts.remainingAfterExtraCents));assert.ok(p.finalPaymentCents>0&&p.finalPaymentCents<=p.paymentCents);if(!p.truncated)assert.equal(result.schedule.at(-1).balanceCents,0);}

test('exact strict money parsing and maximum formatting never round an entered cent',()=>{
  for(const text of ['',null,undefined])assert.equal(model.parseMoney(text),null);
  for(const text of ['-1','+1','1e2','NaN','Infinity','1.001','1,2','1,,2','12,34.50','1 250.50','90071992547409.92'])assert.ok(Number.isNaN(model.parseMoney(text)),text);
  for(const [text,cents]of [['1,250.50',125050],['.01',1],['0',0],['90071992547409.91',Number.MAX_SAFE_INTEGER]])assert.equal(model.parseMoney(text),cents);
  assert.equal(model.formatMoneyFromCents(Number.MAX_SAFE_INTEGER,'€'),'€90,071,992,547,409.91');
});
test('authored 720 minus 200 produces exact 200/200/120 and both perspectives are proposals',()=>{
  for(const perspective of ['repaying','receiving']){const r=calc({perspective});conserved(r);assert.deepEqual(r.schedule.map(row=>row.paymentCents),[20000,20000,12000]);assert.deepEqual(r.schedule.map(row=>model.inputValueFromDate(row.date)),['2026-07-01','2026-08-01','2026-09-01']);assert.match(output(r,'buildMessage'),/\$120\.00/);assert.match(output(r),/Regular payments: 3/);assert.match(output(r),/Proposed terms/);}
});
test('actual and planned remain separate through partial, full, zero and excess cases',()=>{
  const partial=calc({total:'100',repaid:'20',extra:'30',regularPayment:'20'});conserved(partial);assert.equal(partial.amounts.remainingBeforeExtraCents,8000);assert.equal(partial.amounts.remainingAfterExtraCents,5000);assert.equal(partial.schedule[0].dateText,'Before regular payments');assert.match(output(partial),/If the planned upfront payment of \$30\.00 is paid, \$50\.00/);
  const full=calc({total:'100',repaid:'20',extra:'80',regularPayment:'',firstPaymentAmount:''});assert.equal(full.state,'plan');assert.equal(full.plan.upfrontOnly,true);assert.equal(full.plan.numberOfPayments,0);assert.match(output(full,'buildRecord'),/not recorded as paid/);assert.doesNotMatch(output(full),/Fully repaid/);
  assert.equal(calc({total:'100',repaid:'100',regularPayment:'',firstPaymentAmount:''}).state,'settled');assert.equal(calc({total:'100',repaid:'101'}).state,'overpaid');
  for(const overrides of [{total:'100',extra:'100.01'},{total:'100',repaid:'100',extra:'.01'},{total:'100',repaid:'101',extra:'1'}])assert.equal(calc(overrides).state,'invalid');
});
test('one cent and maximum cents conserve principal in both modes',()=>{
  for(const mode of ['amount','date'])for(const total of ['.01','1.00','90071992547409.91']){const r=calc({mode,total,repaid:'0',extra:'0',regularPayment:'90071992547409.91'});conserved(r);assert.doesNotMatch(output(r),/NaN|Infinity/);}
});
test('monthly original anchor, leap year, target equality and maximum last date are exact',()=>{
  for(const year of [2024,2026]){const r=calc({total:'40',repaid:'0',regularPayment:'10',firstPaymentAmount:`${year}-01-31`});conserved(r);assert.deepEqual(r.schedule.map(row=>model.inputValueFromDate(row.date)),[`${year}-01-31`,`${year}-02-${year===2024?'29':'28'}`,`${year}-03-31`,`${year}-04-30`]);}
  const same=calc({mode:'date',total:'10',repaid:'0',firstPaymentDate:'9999-12-31',targetDate:'9999-12-31'});conserved(same);assert.equal(same.plan.numberOfPayments,1);
  assert.equal(calc({total:'20',repaid:'0',regularPayment:'10',firstPaymentAmount:'9999-12-31'}).state,'invalid');
  for(const date of ['2026-02-29','2024-02-30','2026-1-01','0000-01-01','0099-12-31','10000-01-01'])assert.equal(model.parseInputDate(date),null,date);
  assert.equal(model.inputValueFromDate(model.parseInputDate('0100-01-31')),'0100-01-31');conserved(calc({total:'1',repaid:'0',regularPayment:'1',firstPaymentAmount:'0100-01-31'}));
});
test('calendar weekly and biweekly steps remain on their original calendar dates across DST',()=>{
  const start=model.parseInputDate('2026-03-01');assert.equal(model.inputValueFromDate(model.advanceByFrequency(start,'weekly',2)),'2026-03-15');assert.equal(model.inputValueFromDate(model.advanceByFrequency(start,'biweekly',2)),'2026-03-29');
});
test('5000 supported regular payments retain a true final date and first480 only;5001 rejects',()=>{
  const r=calc({total:'50',repaid:'0',regularPayment:'.01',frequencyAmount:'weekly'});conserved(r);assert.equal(r.plan.numberOfPayments,5000);assert.equal(r.schedule.length,480);assert.equal(r.plan.truncated,true);assert.equal(r.plan.finalPaymentCents,1);assert.notEqual(r.schedule.at(-1).date.getTime(),r.plan.finalDate.getTime());
  const bad=calc({total:'50.01',repaid:'0',regularPayment:'.01',frequencyAmount:'weekly'});assert.equal(bad.state,'invalid');assert.match(bad.error,/5,000/);assert.doesNotMatch(output(bad),/Final payment|50\.01/);
  const target=model.inputValueFromDate(model.advanceByFrequency(model.parseInputDate('2026-01-01'),'weekly',5000));assert.equal(calc({mode:'date',firstPaymentDate:'2026-01-01',targetDate:target,frequencyDate:'weekly'}).state,'invalid');
});
test('pure errors reject unknown enums and missing dates rather than silently choosing a schedule',()=>{
  for(const overrides of [{mode:'toString'},{perspective:'constructor'},{frequencyAmount:'toString'},{firstPaymentAmount:''},{mode:'date',targetDate:'2026-06-30'}]){const r=calc(overrides);assert.equal(r.state,'invalid');assert.ok(r.errors.length);assert.equal(output(r),'Check the fields before using a payment plan.');}
});

test('actual overpayment never becomes positive still-owed money in any output',()=>{
  const e=exampleRuntime();e.set({total:'100',repaid:'120',extra:'0'});assert.equal(e.query('[data-summary="remaining"]').textContent,'$0.00');
  for(const kind of ['message','summary','record']){const text=e.query(`[data-output="${kind}"]`).textContent;assert.match(text,/exceed.*\$20\.00/);assert.doesNotMatch(text,/Still owed[^\n]*\$20\.00/);}
});
test('a single payment never suggests paying the entered larger regular cap',()=>{
  const e=exampleRuntime();e.set({total:'100',repaid:'0',extra:'0','regular-payment':'200'});assert.equal(e.query('[data-summary="plan"]').textContent,'$100.00 one payment');
  for(const kind of ['message','summary','record']){const text=e.query(`[data-output="${kind}"]`).textContent;assert.match(text,/\$100\.00/);assert.doesNotMatch(text,/\$200\.00/);}
});
test('live invalid draft clears snapshots, disables dynamic Copy, and explicit Update focuses its field',()=>{
  const e=exampleRuntime();const input=e.query('#pp-total');input.focus();e.set({total:'1,2'});assert.equal(e.document.activeElement,input);assert.equal(input.getAttribute('aria-invalid'),'true');assert.equal(e.query('[data-copy-output="message"]').disabled,true);assert.doesNotMatch(e.query('[data-output="summary"]').textContent,/520|Final payment date/);
  e.query('#pp-purpose').focus();e.submit();assert.equal(e.document.activeElement,input);e.set({total:'720'});assert.equal(input.getAttribute('aria-invalid'),'false');assert.equal(e.query('[data-copy-output="summary"]').disabled,false);
});
test('each dynamic Copy is exactly the visible preview; captured event metadata excludes private content',async()=>{
  const e=exampleRuntime();e.set({purpose:'PRIVATE purpose', 'repaying-person':'PRIVATE payer','receiving-person':'PRIVATE recipient',extra:'20'});
  for(const target of ['message','summary','record']){const button=e.query(`[data-copy-output="${target}"]`);button.focus();const visible=e.query(`[data-output="${target}"]`).textContent;await e.click(`[data-copy-output="${target}"]`);assert.equal(e.copied.at(-1),visible);assert.equal(e.document.activeElement,button);assert.equal(button.closest('.pp-output-card').querySelector('[data-copy-feedback]').textContent,'Copied');}
  const copiedEvents=e.events.filter(x=>/payment_plan_copy_/.test(x.detail?.eventName||''));assert.equal(copiedEvents.length,3);for(const event of copiedEvents){assert.deepEqual(Object.keys(event.detail).sort(),['copy_target','eventName','frequency','mode','perspective']);assert.doesNotMatch(JSON.stringify(event),/PRIVATE|520|720/);}
});
test('all five static templates copy their actual text even while the calculator is invalid',async()=>{
  const e=exampleRuntime();e.set({total:''});const buttons=e.document.querySelectorAll('[data-copy-template]');assert.equal(buttons.length,5);
  for(let i=0;i<buttons.length;i++){const button=buttons[i],label=button.textContent;button.dispatchEvent({type:'click'});await flush();assert.equal(e.copied.at(-1),button.closest('.pp-template-card').querySelector('[data-template-text]').textContent);assert.equal(button.textContent,'Copied');e.runTimers();assert.equal(button.textContent,label);}
  assert.equal(e.events.filter(x=>/payment_plan_copy_/.test(x.detail?.eventName||'')).length,0);
});
for(const outcome of ['true','false','throw'])test(`legacy ${outcome}: cleanup, focus and truthful local feedback`,async()=>{
  const e=exampleRuntime();e.window.navigator.clipboard=undefined;const button=e.query('[data-copy-output="summary"]');button.focus();e.document.execCommand=()=>{if(outcome==='throw')throw Error('denied');if(outcome==='true')e.copied.push(e.document.querySelector('textarea').value);return outcome==='true';};
  await e.click('[data-copy-output="summary"]');assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.document.activeElement,button);assert.equal(e.copied.length,outcome==='true'?1:0);assert.equal(e.events.filter(x=>x.detail?.eventName==='payment_plan_copy_summary').length,outcome==='true'?1:0);assert.match(button.closest('.pp-output-card').querySelector('[data-copy-feedback]').textContent,outcome==='true'?/^Copied$/:/manually/);e.runTimers();assert.equal(button.textContent,'Copy summary');
});
test('legacy cleanup respects intentional focus change during the native operation',async()=>{
  const e=exampleRuntime();e.window.navigator.clipboard=undefined;const other=e.query('#pp-purpose');e.document.execCommand=()=>{other.focus();return true;};await e.click('[data-copy-output="summary"]');assert.equal(e.document.activeElement,other);assert.equal(e.document.querySelectorAll('textarea').length,0);
});
test('an older native denial cannot fallback over a newer successful Copy',async()=>{
  const e=exampleRuntime();let rejectOld;e.window.navigator.clipboard.writeText=()=>new Promise((_,reject)=>{rejectOld=reject;});await e.click('[data-copy-output="message"]');
  e.window.navigator.clipboard.writeText=async text=>{e.copied.push(text);};await e.click('[data-copy-output="summary"]');const latest=e.copied[0];let attempts=0;e.document.execCommand=()=>{attempts++;return true;};rejectOld(Error('late denied'));await flush();assert.equal(attempts,0);assert.deepEqual(e.copied,[latest]);assert.equal(e.events.filter(x=>/payment_plan_copy_/.test(x.detail?.eventName||'')).length,1);
});
test('output revision makes denied or successful old requests obsolete without changing clipboard or events',async()=>{
  for(const outcome of ['reject','resolve']){const e=exampleRuntime();let settle;e.window.navigator.clipboard.writeText=()=>new Promise((resolve,reject)=>{settle=outcome==='resolve'?resolve:reject;});await e.click('[data-copy-output="summary"]');e.set({total:'invalid'});let attempts=0;e.document.execCommand=()=>{attempts++;return true;};settle(outcome==='reject'?Error('denied'):undefined);await flush();assert.equal(attempts,0);assert.equal(e.events.filter(x=>/payment_plan_copy_/.test(x.detail?.eventName||'')).length,0);assert.notEqual(e.query('[data-copy-output="summary"]').textContent,'Copied');}
});
test('late denied fallback restores the current connected focus, not an old initiating button',async()=>{
  const e=exampleRuntime();let reject;e.window.navigator.clipboard.writeText=()=>new Promise((_,no)=>{reject=no;});await e.click('[data-copy-output="summary"]');const other=e.query('#pp-purpose');other.focus();reject(Error('denied'));await flush();assert.equal(e.document.activeElement,other);assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.copied.length,1);
});
test('rapid mixed outcomes retain authored labels and newer local feedback',async()=>{
  const e=exampleRuntime();const button=e.query('[data-copy-output="summary"]'),label=button.textContent;await e.click('[data-copy-output="summary"]');e.window.navigator.clipboard=undefined;e.document.execCommand=()=>false;await e.click('[data-copy-output="summary"]');assert.equal(button.textContent,'Select and copy');e.runTimers();assert.equal(button.textContent,label);assert.equal(button.closest('.pp-output-card').querySelector('[data-copy-feedback]').textContent,'');
});
test('meaningful replacement confirmation Cancel preserves invalid drafts and current output',async()=>{
  const e=exampleRuntime({confirm:false});e.set({total:'bad','purpose':'my draft'});const before=e.query('[data-output="summary"]').textContent;const focus=e.query('#pp-total');focus.focus();await e.click('[data-action="load-example"]');await e.click('[data-action="clear-fields"]');assert.equal(e.confirmations.length,2);assert.equal(e.query('#pp-total').value,'bad');assert.equal(e.query('#pp-purpose').value,'my draft');assert.equal(e.query('[data-output="summary"]').textContent,before);assert.equal(e.document.activeElement,focus);
});
test('untouched example reload and empty Clear avoid prompts; accepted dirty replacements reset baseline',async()=>{
  const e=exampleRuntime();await e.click('[data-action="load-example"]');await e.click('[data-action="load-example"]');assert.equal(e.confirmations.length,0);e.set({total:'701'});await e.click('[data-action="clear-fields"]');assert.equal(e.confirmations.length,1);assert.equal(e.query('#pp-total').value,'');await e.click('[data-action="clear-fields"]');assert.equal(e.confirmations.length,1);e.set({total:'50'});await e.click('[data-action="load-example"]');assert.equal(e.confirmations.length,2);assert.equal(e.query('#pp-total').value,'720');assert.equal(e.query('[data-summary="remaining"]').textContent,'$520.00');
});

test('same-button pending Copy after a previous success cannot leave Copied on a revised output',async()=>{
  const e=exampleRuntime(),button=e.query('[data-copy-output="summary"]'),label=button.textContent,feedback=button.closest('.pp-output-card').querySelector('[data-copy-feedback]');await e.click('[data-copy-output="summary"]');assert.equal(button.textContent,'Copied');let resolve;e.window.navigator.clipboard.writeText=()=>new Promise(yes=>{resolve=yes;});await e.click('[data-copy-output="summary"]');assert.equal(button.textContent,label);assert.equal(feedback.textContent,'');e.set({total:'721'});resolve();await flush();e.runTimers();assert.equal(button.textContent,label);assert.equal(feedback.textContent,'');assert.equal(e.events.filter(x=>x.detail?.eventName==='payment_plan_copy_summary').length,1);
});
test('a successful-copy announcement is cleared as soon as its dynamic preview changes',async()=>{
  const e=exampleRuntime(),button=e.query('[data-copy-output="record"]'),label=button.textContent;await e.click('[data-copy-output="record"]');assert.equal(button.textContent,'Copied');e.set({extra:'20'});assert.equal(button.textContent,label);assert.equal(button.closest('.pp-output-card').querySelector('[data-copy-feedback]').textContent,'');
});
test('local feedback is optional: older markup uses the existing global status',async()=>{
  const e=exampleRuntime();e.document.querySelectorAll('[data-copy-feedback]').forEach(n=>n.parentNode.removeChild(n));await e.click('[data-copy-output="summary"]');assert.equal(e.query('[data-copy-status]').textContent,'Copied');e.runTimers();assert.equal(e.query('[data-copy-status]').textContent,'');
});
test('receiving-only name means the recipient, and one-payment copy has a single actual payment amount',()=>{
  const r=calc({perspective:'receiving',receivingPerson:'Sam',total:'100',repaid:'0',regularPayment:'200'});assert.match(output(r,'buildMessage'),/the person repaying Sam/);assert.doesNotMatch(output(r),/Final smaller payment/);assert.match(output(r),/Single payment: \$100\.00/);
});


for(const [timezone,first,weeklyTarget,biweeklyTarget,monthlyBetween,monthlyTarget] of [
  ['America/Santiago','2026-09-06','2026-09-20','2026-10-04','2026-11-05','2026-11-06'],
  ['America/New_York','2026-03-08','2026-03-22','2026-04-05','2026-05-07','2026-05-08'],
])test(`date-mode deadlines compare calendar days across DST in ${timezone}`,()=>{
  const sourcePath=new URL('./payment-plan-calculator.js',import.meta.url).pathname;
  const cases=[['weekly',weeklyTarget,3],['biweekly',biweeklyTarget,3],['monthly',monthlyBetween,2],['monthly',monthlyTarget,3]];
  const program=`const m=require(${JSON.stringify(sourcePath)});const cases=${JSON.stringify(cases)};console.log(JSON.stringify(cases.map(([frequency,target,count])=>{const r=m.calculate({mode:'date',total:'300',repaid:'0',extra:'0',firstPaymentDate:${JSON.stringify(first)},targetDate:target,frequencyDate:frequency});return{state:r.state,count:r.plan?.numberOfPayments,payment:r.plan?.paymentCents,final:r.plan&&m.inputValueFromDate(r.plan.finalDate),dates:r.schedule.map(row=>m.inputValueFromDate(row.date))};})));`;
  const results=JSON.parse(execFileSync(process.execPath,['-e',program],{encoding:'utf8',env:{...process.env,TZ:timezone}}));
  for(let i=0;i<cases.length;i++){const[frequency,target,count]=cases[i],r=results[i];assert.equal(r.state,'plan');assert.equal(r.count,count,frequency+' target '+target);assert.equal(r.payment,30000/count);assert.equal(r.dates[0],first);assert.ok(r.dates.every(date=>date<=target));if(frequency!=='monthly'||target===monthlyTarget)assert.equal(r.final,target);else assert.equal(r.final,timezone==='America/Santiago'?'2026-10-06':'2026-04-08');}
});


test('untouched clean start has empty amounts and names, future dates, no errors, no proposal and disabled dynamic Copy',async()=>{
 const e=runtime();
 for(const id of['total','regular-payment','purpose','repaying-person','receiving-person'])assert.equal(e.query('#pp-'+id).value,'',id);
 for(const id of['repaid','extra'])assert.equal(e.query('#pp-'+id).value,'0',id);
 assert.equal(e.query('#pp-currency').value,'$');
 const now=new Date(),future=new Date(now.getFullYear(),now.getMonth()+1,1),expected=model.inputValueFromDate(future);
 for(const id of['first-payment-amount','first-payment-date'])assert.equal(e.query('#pp-'+id).value,expected);
 assert.ok(e.query('#pp-target-date').value>expected);
 assert.equal(e.query('#payment-plan-results').hidden,true);assert.equal(e.query('[data-form-status]').textContent,'');
 for(const n of e.document.querySelectorAll('.pp-validation'))assert.equal(n.textContent,'');
 for(const target of['message','summary','record']){assert.equal(e.query('[data-output="'+target+'"]').textContent,'');assert.equal(e.query('[data-copy-output="'+target+'"]').disabled,true);await e.click('[data-copy-output="'+target+'"]');}
 assert.equal(e.copied.length,0);assert.equal(e.events.length,0);
});
test('incomplete drafts stay quiet until Submit, stale results disappear immediately, valid input recalculates without stealing focus',async()=>{
 const e=runtime();e.query('#pp-total').focus();e.set({total:'720'});
 assert.equal(e.query('#pp-regular-payment').getAttribute('aria-invalid'),'false');assert.equal(e.query('#pp-regular-error').textContent,'');assert.equal(e.query('[data-form-status]').textContent,'');assert.equal(e.query('#payment-plan-results').hidden,true);
 e.set({'regular-payment':'200'});assert.equal(e.query('#payment-plan-results').hidden,false);assert.equal(e.document.activeElement,e.query('#pp-total'));assert.equal(e.query('[data-summary="remaining"]').textContent,'$720.00');
 e.set({'regular-payment':''});assert.equal(e.query('#payment-plan-results').hidden,true);assert.equal(e.query('[data-copy-output="summary"]').disabled,true);assert.equal(e.query('[data-output="summary"]').textContent,'');assert.equal(e.query('#pp-regular-error').textContent,'');
 e.submit();assert.equal(e.document.activeElement,e.query('#pp-regular-payment'));assert.equal(e.query('#pp-regular-payment').getAttribute('aria-invalid'),'true');
 e.set({'regular-payment':'200'});e.submit();assert.equal(e.document.activeElement,e.query('#payment-plan-results'));assert.equal(e.query('#payment-plan-results').hidden,false);
 await e.click('[data-action="clear-fields"]');assert.equal(e.document.activeElement,e.query('#pp-total'));assert.equal(e.query('#payment-plan-results').hidden,true);assert.equal(e.query('[data-form-status]').textContent,'');assert.equal(e.query('#pp-regular-error').textContent,'');assert.equal(e.query('[data-copy-output="summary"]').disabled,true);
});
test('only explicit Load uses historical Maya example, marks its dates, and focuses the generated proposal',async()=>{
 const e=runtime();await e.click('[data-action="load-example"]');assert.equal(e.confirmations.length,0);assert.equal(e.query('#pp-total').value,'720');assert.equal(e.query('#pp-repaid').value,'200');assert.equal(e.query('#pp-first-payment-amount').value,'2026-07-01');assert.equal(e.query('#pp-target-date').value,'2026-09-01');assert.equal(e.query('[data-summary="remaining"]').textContent,'$520.00');assert.equal(e.query('[data-summary="finalSmall"]').textContent,'$120.00');assert.match(e.query('[data-result-intro]').textContent,/Example.*2026/);assert.equal(e.document.activeElement,e.query('#payment-plan-results'));
 e.set({total:'721'});assert.equal(e.query('[data-result-intro]').textContent,'Editing the example. Clear fields to start your own plan.');
});

test('Clear closes only form/result disclosures; editing leaves disclosure choices intact and the example remains marked',async()=>{
 const e=exampleRuntime(),details=[...e.query('#payment-plan-form').querySelectorAll('details'),...e.query('#payment-plan-results').querySelectorAll('details')],worked=e.query('#payment-plan-examples').closest('details');
 for(const n of details)n.setAttribute('open','');worked.setAttribute('open','');
 e.set({total:'721'});for(const n of details)assert.equal(n.hasAttribute('open'),true);assert.match(e.query('[data-result-intro]').textContent,/Editing the example/);
 e.set({'regular-payment':''});assert.equal(e.query('[data-example-edit-note]').hidden,false);assert.match(e.query('[data-example-edit-note]').textContent,/Clear fields/);
 await e.click('[data-action="clear-fields"]');for(const n of details)assert.equal(n.hasAttribute('open'),false);assert.equal(worked.hasAttribute('open'),true);assert.equal(e.query('[data-example-edit-note]').hidden,true);
 e.set({total:'600','regular-payment':'200'});assert.equal(e.query('[data-result-intro]').hidden,true);assert.equal(e.query('[data-result-intro]').textContent,'');
});
test('explicit result navigation respects reduced motion and the January31 worked example counts payments inclusively',()=>{
 const e=runtime(),scrolls=[];e.window.matchMedia=query=>({matches:query==='(prefers-reduced-motion: reduce)'});e.query('#payment-plan-results').scrollIntoView=options=>scrolls.push(options);e.set({total:'600','regular-payment':'200','first-payment-amount':'2027-01-31'});e.submit();assert.equal(scrolls.at(-1).behavior,'auto');assert.equal(e.document.activeElement,e.query('#payment-plan-results'));assert.equal(e.query('[data-summary="finalDate"]').textContent,'March 31, 2027');
 e.set({'regular-payment':'150'});assert.equal(e.query('[data-summary="count"]').textContent,'4');assert.equal(e.query('[data-summary="finalDate"]').textContent,'April 30, 2027');
});
