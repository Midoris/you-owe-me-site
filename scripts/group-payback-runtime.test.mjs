import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),html=read('tools/group-payback-calculator/index.html'),script=read('scripts/group-payback-calculator.js');
const model=createRequire(import.meta.url)('./group-payback-calculator.js');
const person=(id,payer=false,share=0,paid=0)=>({id,name:id,isPayer:payer,customShareCents:share,paidBackCents:paid});
const calculate=(overrides={})=>model.calculateFromState({totalCents:10000,currency:'$',reason:'Synthetic cost',splitMode:'equal',payerIncluded:true,people:[person('payer',true),person('Alex')],...overrides});
const flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};
function runtime(options={}){
 const e=pageRuntime(html,options);e.confirmations=[];e.window.confirm=text=>{e.confirmations.push(text);return options.confirm!==false;};e.context.confirm=e.window.confirm;
 const connect=n=>{
  if(!Object.getOwnPropertyDescriptor(n,'isConnected'))Object.defineProperty(n,'isConnected',{get:()=>e.document.contains(n)});
  if(!Object.getOwnPropertyDescriptor(n,'name'))Object.defineProperty(n,'name',{get:()=>n.getAttribute('name')||''});
  if(!Object.getOwnPropertyDescriptor(n,'disabled')?.get){const disabled=n.disabled??n.hasAttribute('disabled');Object.defineProperty(n,'disabled',{configurable:true,get:()=>n.hasAttribute('disabled'),set:value=>{if(value)n.setAttribute('disabled','');else n.removeAttribute('disabled');}});n.disabled=disabled;}
 };e.document.querySelectorAll('*').forEach(connect);const create=e.document.createElement;e.document.createElement=tag=>{const n=create(tag);connect(n);return n;};
 e.connectAll=()=>e.document.querySelectorAll('*').forEach(connect);

 const timers=new Map();let id=0;e.context.setTimeout=e.window.setTimeout=fn=>{timers.set(++id,fn);return id;};e.context.clearTimeout=e.window.clearTimeout=id=>timers.delete(id);e.runTimers=()=>{for(const[id,fn]of[...timers]){timers.delete(id);fn();}};
 e.context.dispatchEvent=e.window.dispatchEvent;e.run(script);e.connectAll();assert.equal(e.query('#gpc-total').value,'');assert.equal(e.query('#gpc-reason').value,'');assert.equal(e.document.querySelectorAll('[data-person-row]').length,2);assert.equal(e.query('#gpc-total-error').textContent,'');assert.equal(e.query('#gpc-results').hidden,true);e.query('[data-action="load-example"]').dispatchEvent({type:'click'});e.connectAll();e.rows=()=>{e.connectAll();return e.document.querySelectorAll('[data-person-row]');};e.row=i=>e.rows()[i];e.field=(i,name)=>e.row(i).querySelector(`[data-person-${name}]`);e.editPerson=(i,name,value)=>{const f=e.field(i,name);f.value=value;f.dispatchEvent({type:'input'});};e.radio=async(name,value)=>{e.document.querySelectorAll(`input[name="${name}"]`).forEach(n=>{n.checked=n.value===value;});const n=e.query(`input[name="${name}"][value="${value}"]`);n.dispatchEvent({type:'change'});await flush();};return e;
}
test('strict money keeps every supported cent and rejects malformed/subcent/unsafe amounts',()=>{
 assert.equal(model.parseAmount('90071992547409.90'),Number.MAX_SAFE_INTEGER-1);assert.equal(model.formatMoney(Number.MAX_SAFE_INTEGER,'$'),'$90,071,992,547,409.91');
 for(const raw of ['1.001','0.004','1,2,3','1,,2','1 2','90071992547409.92','1'+'0'.repeat(308)])assert.ok(Number.isNaN(model.parseAmount(raw)),raw);
 assert.equal(model.parseAmount('1,250.50'),125050);
});
test('custom mismatch and invalid paidback prevent a complete-looking model copy',()=>{
 const mismatch=calculate({splitMode:'custom',people:[person('payer',true,2500),person('Alex',false,5000)]});assert.ok(mismatch.hardMessages.length);assert.doesNotMatch(model.buildRecordNote(mismatch),/Still open: \$50/);
 const invalid=calculate({people:[person('payer',true),{...person('Alex',false,0,5000),paidBackInvalid:true}]});assert.ok(invalid.hardMessages.length);assert.doesNotMatch(model.buildGroupUpdate(invalid),/Everyone is settled/);
});
test('clearing optional paidback means zero, never a previous recorded amount',()=>{
 const e=runtime();e.editPerson(1,'paid-back','');assert.match(e.query('[data-output="groupUpdate"]').textContent,/Alex.*\$60\.00/);assert.doesNotMatch(e.query('[data-output="groupUpdate"]').textContent,/Alex and Maya have paid in full/);
});
test('current payer removal cannot invent another payer or delete actual repayments',()=>{
 const e=runtime(),before=e.query('[data-output="recordNote"]').textContent;e.row(0).querySelector('[data-action="remove-person"]').dispatchEvent({type:'click'});assert.equal(e.rows().length,6);assert.equal(e.query('[data-output="recordNote"]').textContent,before);
});
test('positive repayment on a zero share is an excess to check, not settled',()=>{
 const r=calculate({totalCents:1,people:[person('payer',true),person('Alex',false,0,100)]});assert.equal(r.rows[1].statusKey,'overpaid');assert.doesNotMatch(model.buildRecordNote(r),/All shares are settled/);assert.match(model.buildRecordNote(r),/\$1\.00.*more|excess.*\$1\.00|overpaid.*\$1\.00/i);
});
test('legacy false must not announce success or emit Copy metadata',async()=>{
 const e=runtime();e.context.navigator.clipboard=undefined;e.document.execCommand=()=>false;await e.click('[data-copy-output="groupUpdate"]');assert.doesNotMatch(e.query('[data-copy-status]').textContent,/^Copied/);assert.equal(e.events.length,0);assert.equal(e.document.querySelectorAll('textarea').length,0);
});

test('golden allocation and first-person cent remainder conserve total exactly',()=>{
 const r=calculate({totalCents:36000,people:[person('payer',true),person('Alex',false,0,6000),person('Maya',false,0,6000),person('Leo',false,0,3000),person('Sam'),person('Nina')]});assert.equal(r.valid,true);assert.equal(r.expectedBackCents,30000);assert.equal(r.paidBackCents,15000);assert.equal(r.stillOpenCents,15000);
 for(const total of [1,3,100,Number.MAX_SAFE_INTEGER]){const c=calculate({totalCents:total,people:[person('payer',true),person('A'),person('B')]});assert.equal(c.rows.reduce((sum,row)=>sum+BigInt(row.shareCents),0n),BigInt(total));assert.ok(c.rows.every(row=>Number.isSafeInteger(row.shareCents)&&row.shareCents>=0));}
});
test('payer-excluded custom shares and explicit zero remain supported',()=>{
 const r=calculate({totalCents:100,payerIncluded:false,splitMode:'custom',people:[person('payer',true,NaN),person('A',false,0),person('B',false,100)]});assert.equal(r.valid,true);assert.equal(r.payerOwnShareCents,0);assert.equal(r.expectedBackCents,100);assert.equal(r.rows[1].statusKey,'none');
});
test('all relevant pure cents and combined returned amounts stay within the safe range',()=>{
 for(const value of [-1,0.1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'100'])assert.equal(calculate({totalCents:value}).valid,false);
 const r=calculate({totalCents:100,people:[person('payer',true),person('A',false,0,Number.MAX_SAFE_INTEGER),person('B',false,0,1)]});assert.equal(r.valid,false);assert.match(r.hardMessages.join(' '),/combined amounts/);assert.equal(r.rows.length,0);
 for(const people of [[],[person('A')],[person('A'),person('B')],[person('A',true),person('B',true)]])assert.equal(calculate({people}).valid,false);
});
test('excess is separate from another person open share, and all previews respect that state',()=>{
 const r=calculate({totalCents:15000,people:[person('payer',true),person('A',false,0,6000),person('B')]});assert.equal(r.stillOpenCents,5000);assert.equal(r.overpaidCents,1000);assert.match(model.buildGroupUpdate(r),/A paid \$10\.00 more/);assert.match(model.buildRecordNote(r),/B: share \$50\.00, paid back \$0\.00, still owes \$50\.00/);assert.doesNotMatch(model.buildClosingMessage(r),/is settled/);
 const noOpen=calculate({people:[person('payer',true),person('A',false,0,6000)]});assert.doesNotMatch(model.buildIndividualReminder(null,noOpen),/Everyone is settled/);
});
test('date-only check-ins validate Gregorian days independently of Apia skipped local midnight',()=>{
 const file=new URL('./group-payback-calculator.js',import.meta.url).pathname;
 const program=`const m=require(${JSON.stringify(file)});const base={totalCents:100,people:[{id:'a',isPayer:true},{id:'b'}]};console.log(JSON.stringify(['2011-12-30','2011-02-29','0100-01-01','9999-12-31'].map(checkInDate=>m.calculateFromState({...base,checkInDate}).valid)));`;
 assert.deepEqual(JSON.parse(execFileSync(process.execPath,['-e',program],{encoding:'utf8',env:{...process.env,TZ:'Pacific/Apia'}})),[true,false,true,true]);
});
test('invalid raw payback survives Add and custom-mode rerenders while all output Copy stays blocked',async()=>{
 const e=runtime();e.editPerson(1,'paid-back','1.001');assert.equal(e.query('[data-result-status]').textContent,'Check fields');assert.equal(e.field(1,'paid-back').getAttribute('aria-invalid'),'true');assert.match(e.row(1).querySelector('[data-paid-hint]').textContent,/12\.50 or 12,50/);assert.equal(e.field(1,'paid-back').getAttribute('aria-describedby'),e.row(1).querySelector('[data-paid-hint]').id);
 await e.click('[data-action="add-person"]');assert.equal(e.field(1,'paid-back').value,'1.001');await e.radio('splitMode','custom');assert.equal(e.field(1,'paid-back').value,'1.001');
 for(const b of e.document.querySelectorAll('[data-copy-output]'))assert.equal(b.disabled,true);assert.equal(e.document.querySelectorAll('[data-row-copy]').length,0);await e.click('[data-copy-output="recordNote"]');assert.equal(e.copied.length,0);assert.equal(e.document.activeElement,e.field(1,'paid-back'));
});
test('eligible custom blank errors; explicit0 works; invalid draft returns after equal and custom',async()=>{
 const e=runtime();await e.radio('splitMode','custom');e.editPerson(1,'share','');assert.equal(e.query('[data-result-status]').textContent,'Check fields');assert.equal(e.field(1,'share').value,'');await e.radio('splitMode','equal');assert.equal(e.query('[data-result-status]').textContent,'Open paybacks');await e.radio('splitMode','custom');assert.equal(e.field(1,'share').value,'');assert.equal(e.query('[data-result-status]').textContent,'Check fields');e.editPerson(1,'share','60');assert.notEqual(e.query('[data-result-status]').textContent,'Check fields');
});
test('payer change is blocked with any recorded or invalid payback and restores the prior radio',async()=>{
 for(const invalid of [false,true]){const e=runtime();if(invalid)e.editPerson(1,'paid-back','bad');const before=e.query('[data-output="recordNote"]').textContent;const next=e.field(1,'payer');e.document.querySelectorAll('[data-person-payer]').forEach(n=>{n.checked=n===next;});next.focus();next.dispatchEvent({type:'change'});assert.equal(e.field(0,'payer').checked,true);assert.equal(e.field(1,'payer').checked,false);assert.equal(e.query('[data-output="recordNote"]').textContent,before);assert.equal(e.document.activeElement,next);assert.match(e.row(1).querySelector('[data-row-hint]').textContent,/Changing who paid first/);if(invalid)assert.equal(e.field(1,'paid-back').value,'bad');}
});
test('safe zero-payback payer selection remains available',async()=>{
 const e=runtime();for(let i=1;i<6;i++)e.editPerson(i,'paid-back','0');const next=e.field(1,'payer');e.document.querySelectorAll('[data-person-payer]').forEach(n=>{n.checked=n===next;});next.dispatchEvent({type:'change'});assert.match(e.query('[data-output="recordNote"]').textContent,/Paid first by Alex/);assert.equal(e.field(1,'payer').checked,true);assert.equal(e.field(0,'paid-back').value,'0.00');
});
test('Cancel nonpayer removal and replacement preserves invalid draft, all records and focus',async()=>{
 const e=runtime({confirm:false});e.editPerson(1,'paid-back','bad');const before=e.query('[data-output="recordNote"]').textContent;const button=e.row(1).querySelector('[data-action="remove-person"]');button.focus();button.dispatchEvent({type:'click'});assert.equal(e.rows().length,6);assert.equal(e.field(1,'paid-back').value,'bad');assert.equal(e.document.activeElement,button);await e.click('[data-action="load-example"]');await e.click('[data-action="start-blank"]');assert.equal(e.confirmations.length,3);assert.equal(e.field(1,'paid-back').value,'bad');assert.equal(e.query('[data-output="recordNote"]').textContent,before);assert.equal(e.events.length,0);
});
test('accepted removal preserves every remaining raw draft and puts focus on persistent Add',()=>{
 const e=runtime();e.editPerson(1,'paid-back','bad');e.row(5).querySelector('[data-action="remove-person"]').dispatchEvent({type:'click'});assert.equal(e.rows().length,5);assert.equal(e.field(1,'paid-back').value,'bad');assert.equal(e.document.activeElement,e.query('[data-action="add-person"]'));
});
test('untouched sample reload and alreadyblank reset do not ask; dirty accepted replacement does',async()=>{
 const e=runtime();await e.click('[data-action="load-example"]');assert.equal(e.confirmations.length,0);e.edit('#gpc-total','777');await e.click('[data-action="start-blank"]');assert.equal(e.confirmations.length,1);await e.click('[data-action="start-blank"]');assert.equal(e.confirmations.length,1);assert.equal(e.query('#gpc-total').value,'');
});
test('all5 Copy jobs use exact visible preview, only fixed4key metadata, and correct availability',async()=>{
 const e=runtime();e.edit('#gpc-reason','PRIVATE_REASON');e.editPerson(1,'name','PRIVATE_NAME');e.editPerson(1,'note','PRIVATE_NOTE');const expected=['groupUpdate','individualReminder','partialAcknowledgment','recordNote'];
 for(const key of expected){const b=e.query(`[data-copy-output="${key}"]`);b.focus();const text=e.query(`[data-output="${key}"]`).textContent;await e.click(`[data-copy-output="${key}"]`);assert.equal(e.copied.at(-1),text);assert.equal(e.document.activeElement,b);assert.match(b.closest('.gpc-output-card').querySelector('[data-copy-feedback]').textContent,/Copied/);}
 assert.equal(e.query('[data-copy-output="closingMessage"]').disabled,true);for(let i=1;i<6;i++)e.editPerson(i,'paid-back','60');assert.equal(e.query('[data-copy-output="closingMessage"]').disabled,false);await e.click('[data-copy-output="closingMessage"]');assert.equal(e.copied.at(-1),e.query('[data-output="closingMessage"]').textContent);assert.equal(e.query('[data-copy-output="individualReminder"]').disabled,true);assert.equal(e.query('[data-copy-output="partialAcknowledgment"]').disabled,true);
 assert.equal(e.events.length,5);assert.deepEqual(e.events.map(x=>x.detail.template_id),[...expected,'closingMessage']);for(const event of e.events){assert.equal(event.type,'youoweme:tool-template-copy');assert.deepEqual(Object.keys(event.detail).sort(),['category','page','template_id','tone']);assert.equal(event.detail.page,'group_payback_calculator');assert.equal(event.detail.tone,'neutral');assert.equal(event.detail.category,'group_payback');assert.doesNotMatch(JSON.stringify(event),/PRIVATE|360|60|30/);}
});
test('row Copy emits only fixed row_update, never person id or private note',async()=>{
 const e=runtime();e.editPerson(1,'note','PRIVATE_NOTE');e.connectAll();const b=e.document.querySelector('[data-row-copy]');b.focus();const id=b.getAttribute('data-row-copy');await e.click(`[data-row-copy="${id}"]`);assert.equal(e.document.activeElement,b);assert.equal(e.events[0].detail.template_id,'row_update');assert.doesNotMatch(JSON.stringify(e.events),new RegExp(id+'|PRIVATE_NOTE'));assert.doesNotMatch(e.copied[0],/PRIVATE_NOTE/);assert.match(b.closest('td').querySelector('[data-copy-feedback]').textContent,/Copied/);
});
for(const outcome of ['true','false','throw','select-throw'])test(`legacy ${outcome} reports truthfully and always cleans temporary DOM/restores current focus`,async()=>{
 const e=runtime();e.context.navigator.clipboard=undefined;const b=e.query('[data-copy-output="groupUpdate"]');b.focus();if(outcome==='select-throw'){const create=e.document.createElement;e.document.createElement=tag=>{const n=create(tag);if(tag==='textarea')n.select=()=>{throw Error('selection denied');};return n;};}e.document.execCommand=()=>{if(outcome==='throw')throw Error('denied');if(outcome==='true')e.copied.push(e.document.querySelector('textarea').value);return outcome==='true';};await e.click('[data-copy-output="groupUpdate"]');assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.document.activeElement,b);assert.equal(e.events.length,outcome==='true'?1:0);assert.equal(e.copied.length,outcome==='true'?1:0);assert.match(b.closest('.gpc-output-card').querySelector('[data-copy-feedback]').textContent,outcome==='true'?/^Copied\./:/manually/);
});
test('late older denial cannot fallback over a newer successful Copy',async()=>{
 const e=runtime();let reject;e.context.navigator.clipboard.writeText=()=>new Promise((_,no)=>{reject=no;});await e.click('[data-copy-output="groupUpdate"]');e.context.navigator.clipboard.writeText=async text=>{e.copied.push(text);};await e.click('[data-copy-output="recordNote"]');let fallbacks=0;e.document.execCommand=()=>{fallbacks++;return true;};reject(Error('old denial'));await flush();assert.equal(fallbacks,0);assert.equal(e.copied.length,1);assert.equal(e.events.length,1);assert.equal(e.events[0].detail.template_id,'recordNote');
});
test('new calculation invalidates pending Copy and old success label without stale event/fallback',async()=>{
 for(const outcome of ['resolve','reject']){const e=runtime(),b=e.query('[data-copy-output="groupUpdate"]'),label=b.textContent;await e.click('[data-copy-output="groupUpdate"]');let settle;e.context.navigator.clipboard.writeText=()=>new Promise((yes,no)=>{settle=outcome==='resolve'?yes:no;});await e.click('[data-copy-output="groupUpdate"]');assert.equal(b.textContent,label);e.edit('#gpc-total','bad');let fallback=0;e.document.execCommand=()=>{fallback++;return true;};settle(outcome==='reject'?Error('old denied'):undefined);await flush();e.runTimers();assert.equal(b.textContent,label);assert.equal(fallback,0);assert.equal(e.events.length,1);assert.equal(b.closest('.gpc-output-card').querySelector('[data-copy-feedback]').textContent,'');}
});
test('rapid mixed outcomes restore authored labels and use global status when local hooks absent',async()=>{
 const e=runtime();e.document.querySelectorAll('[data-copy-feedback]').forEach(n=>n.parentNode.removeChild(n));const b=e.query('[data-copy-output="groupUpdate"]'),label=b.textContent;await e.click('[data-copy-output="groupUpdate"]');e.context.navigator.clipboard=undefined;e.document.execCommand=()=>false;await e.click('[data-copy-output="groupUpdate"]');assert.match(e.query('[data-copy-status]').textContent,/manually/);e.runTimers();assert.equal(b.textContent,label);assert.equal(e.query('[data-copy-status]').textContent,'');assert.equal(e.events.length,1);
});
test('late current denial and fallback do not steal a new connected focus or intentionally changed focus',async()=>{
 const e=runtime();let reject;e.context.navigator.clipboard.writeText=()=>new Promise((_,no)=>{reject=no;});await e.click('[data-copy-output="groupUpdate"]');const other=e.query('#gpc-reason');other.focus();reject(Error('denied'));await flush();assert.equal(e.document.activeElement,other);e.context.navigator.clipboard=undefined;e.document.execCommand=()=>{other.focus();return false;};await e.click('[data-copy-output="groupUpdate"]');assert.equal(e.document.activeElement,other);
});

test('corrected row error hint clears even while another row is still invalid',()=>{
 const e=runtime();e.editPerson(1,'paid-back','bad');e.editPerson(2,'paid-back','bad');assert.match(e.row(1).querySelector('[data-paid-hint]').textContent,/valid paid-back/);e.editPerson(1,'paid-back','60');assert.equal(e.field(1,'paid-back').getAttribute('aria-invalid'),'false');assert.equal(e.row(1).querySelector('[data-paid-hint]').textContent,'');assert.match(e.row(2).querySelector('[data-paid-hint]').textContent,/valid paid-back/);assert.equal(e.query('[data-result-status]').textContent,'Check fields');e.editPerson(2,'paid-back','60');assert.equal(e.row(2).querySelector('[data-paid-hint]').textContent,'');assert.equal(e.query('[data-result-status]').textContent,'Open paybacks');
});

test('changing selected reminder invalidates old success and denial without labelling the new preview Copied',async()=>{
 for(const outcome of ['resolve','reject']){const e=runtime();let settle;e.context.navigator.clipboard.writeText=()=>new Promise((yes,no)=>{settle=outcome==='resolve'?yes:no;});await e.click('[data-copy-output="individualReminder"]');const select=e.query('[data-reminder-select]'),options=select.querySelectorAll('option');select.value=options[1].value;select.dispatchEvent({type:'change'});const preview=e.query('[data-output="individualReminder"]').textContent;let fallback=0;e.document.execCommand=()=>{fallback++;return true;};settle(outcome==='reject'?Error('old denied'):undefined);await flush();assert.equal(fallback,0);assert.equal(e.events.length,0);assert.equal(e.query('[data-output="individualReminder"]').textContent,preview);assert.doesNotMatch(e.query('[data-copy-output="individualReminder"]').textContent,/Copied/);}
});

test('valid closing describes the current entered record without claiming a status mutation, including zero shares',()=>{
 const r=calculate({splitMode:'custom',people:[person('payer',true,10000),person('A',false,0)]});assert.equal(r.valid,true);assert.equal(model.buildClosingMessage(r),'Thanks, everyone. Based on the amounts entered, there are no open shares for Synthetic cost.');assert.doesNotMatch(model.buildClosingMessage(r),/marked|paid\./);
});

test('unnamed second-row payer has role-independent Person2 label in header, table, aria and copied record',async()=>{
 const e=runtime();await e.click('[data-action="start-blank"]');e.edit('#gpc-total','100');const next=e.field(1,'payer');e.document.querySelectorAll('[data-person-payer]').forEach(n=>{n.checked=n===next;});next.dispatchEvent({type:'change'});assert.equal(e.query('#gpc-payer-name').value,'');assert.equal(e.row(1).querySelector('[data-action="remove-person"]').getAttribute('aria-label'),'Remove Person 2');const status=e.query('[data-status-table]').textContent;assert.match(status,/Person 2 \(paid first\)/);assert.doesNotMatch(status,/You \(paid first\)/);assert.match(e.query('[data-output="recordNote"]').textContent,/Paid first by Person 2\./);assert.match(e.query('[data-output="recordNote"]').textContent,/You: share \$50\.00, paid back \$0\.00, still owe \$50\.00/);assert.match(e.query('[data-output="groupUpdate"]').textContent,/You still owe \$50\.00/);await e.click('[data-copy-output="recordNote"]');assert.equal(e.copied.at(-1),e.query('[data-output="recordNote"]').textContent);
});
test('pure unnamed display names depend only on input index, not payer role',()=>{
 const r=calculate({people:[{id:'a',name:'',isPayer:false},{id:'b',name:'',isPayer:true}]});assert.deepEqual(r.rows.map(row=>row.name),['You','Person 2']);assert.equal(r.payerName,'Person 2');assert.deepEqual(r.rows.map(row=>row.shareCents),[5000,5000]);assert.equal(r.stillOpenCents,5000);
});

test('top payer name edits update the actual payer, record and aria, while roster name edits update the header',async()=>{
 const e=runtime();await e.click('[data-action="start-blank"]');e.edit('#gpc-total','100');e.editPerson(1,'name','Maya');const header=e.query('#gpc-payer-name');header.focus();e.edit('#gpc-payer-name','Sam');assert.equal(header.value,'Sam');assert.equal(e.field(0,'name').value,'Sam');assert.equal(e.row(0).querySelector('[data-action="remove-person"]').getAttribute('aria-label'),'Remove Sam');assert.match(e.query('[data-output="recordNote"]').textContent,/Paid first by Sam\./);await e.click('[data-copy-output="recordNote"]');assert.match(e.copied.at(-1),/Paid first by Sam\./);e.editPerson(0,'name','Alex');assert.equal(header.value,'Alex');assert.match(e.query('[data-output="recordNote"]').textContent,/Paid first by Alex\./);
});
test('top-name sequential typing preserves the separating space and other invalid raw drafts',()=>{
 const e=runtime();e.editPerson(1,'paid-back','bad');const header=e.query('#gpc-payer-name');header.focus();e.edit('#gpc-payer-name','Alex');e.edit('#gpc-payer-name',header.value+' ');assert.equal(header.value,'Alex ');e.edit('#gpc-payer-name',header.value+'Smith');assert.equal(header.value,'Alex Smith');assert.equal(e.field(0,'name').value,'Alex Smith');assert.equal(e.field(1,'paid-back').value,'bad');assert.equal(e.query('[data-result-status]').textContent,'Check fields');assert.equal(e.document.activeElement,header);e.editPerson(1,'paid-back','60');assert.match(e.query('[data-output="recordNote"]').textContent,/Paid first by Alex Smith\./);
});
