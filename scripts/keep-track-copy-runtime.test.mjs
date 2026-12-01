import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('blog/how-to-keep-track-of-who-owes-you-money/index.html');
const script=read('scripts/repayment-reminder-text-examples.js');
const jobs=[
 {id:'money-owed-blank-record',category:'record',body:'Who owes whom: [name] owes [name]\nCurrency: [currency]\nOriginal amount: [amount]\nReason and date: [reason], [date]\nRepayments: [date] - [amount actually paid]\nTotal repaid: [amount]\nStill owed: [original amount minus total repaid]\nStatus: [unpaid / partly paid / paid / needs checking]\nNext payment or check-in: [date or not agreed]'},
 {id:'record-confirmation-full',category:'confirmation',body:'Just keeping my notes clear - I have the original amount as [amount], [amount paid] paid back, and [remaining amount] still open for [reason]. Does that match your side?'},
 {id:'record-confirmation-short',category:'confirmation',body:'I am updating my record so I do not lose track. I have [remaining amount] still open for [reason]. Let me know if I missed anything.'},
];
const selector=id=>`[data-copy-template="${id}"]`;
const card=(e,id)=>e.query(`[data-template-id="${id}"]`);
const runTimers=e=>{for(const timer of e.timers.splice(0))timer();};
function runtime(options={}){const e=pageRuntime(html,options);e.run(script);return e;}
function assertEvent(e,job){assert.deepEqual(e.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'money_owed_record',template_id:job.id,tone:'clear',category:job.category}});assert.deepEqual(Object.keys(e.events.at(-1).detail).sort(),['category','page','template_id','tone']);assert.doesNotMatch(JSON.stringify(e.events.at(-1)),/\[amount|\[name|\[reason|original amount|remaining amount|Currency:|https?:/);}

test('three unchanged record payloads are readable and match their literal authored previews and local status hooks',()=>{
 const e=pageRuntime(html);assert.equal(e.document.querySelectorAll('[data-copy-template]').length,3);assert.equal(e.document.querySelectorAll('[data-copy-feedback]').length,3);
 for(const job of jobs){const c=card(e,job.id),quote=c.querySelector('.template-card__message'),feedback=c.querySelector('[data-copy-feedback]');assert.equal(quote.getAttribute('data-template'),job.body);assert.equal(quote.textContent.trim(),job.body);assert.equal(c.getAttribute('data-tone'),'clear');assert.equal(c.getAttribute('data-category'),job.category);assert.equal(c.closest('[data-copy-page]').getAttribute('data-copy-page'),'money_owed_record');assert.equal(feedback.getAttribute('role'),'status');assert.equal(feedback.getAttribute('aria-live'),'polite');assert.equal(feedback.textContent,'');assert.equal(c.querySelectorAll('input, textarea').length,0);}
 assert.equal(jobs[0].body.split('\n').length,9);assert.match(jobs[0].body,/amount actually paid/);assert.match(jobs[1].body,/Does that match your side\?/);assert.match(jobs[2].body,/Let me know if I missed anything/);
});
test('each native Clipboard success copies exactly the chosen visible record and only its fixed four-key metadata',async()=>{
 const e=runtime();
 for(const job of jobs){const button=e.query(selector(job.id)),label=button.textContent;button.focus();await e.click(selector(job.id));assert.equal(e.copied.at(-1),card(e,job.id).querySelector('.template-card__message').textContent.trim());assert.equal(e.copied.at(-1),job.body);assertEvent(e,job);assert.equal(e.document.activeElement,button);assert.equal(button.textContent,'Copied');assert.match(card(e,job.id).querySelector('[data-copy-feedback]').textContent,/^Copied /);assert.equal(e.query('[data-copy-status]').textContent,'');runTimers(e);assert.equal(button.textContent,label);assert.equal(card(e,job.id).querySelector('[data-copy-feedback]').textContent,'');}
 assert.equal(e.events.length,3);assert.equal(e.copied.length,3);assert.equal(e.document.querySelectorAll('textarea').length,0);
});
for(const outcome of ['true','false','throw'])test(`native denial and legacy ${outcome} keep truthful card feedback, focus, metadata and temporary-DOM cleanup`,async()=>{
 const e=runtime({clipboardFails:true,fallbackFails:outcome==='false'});if(outcome==='throw')e.document.execCommand=()=>{throw Error('Clipboard unavailable');};
 for(const job of jobs){const button=e.query(selector(job.id));button.focus();const count=e.events.length,writes=e.copied.length;await e.click(selector(job.id));const success=outcome==='true';assert.equal(e.events.length,count+Number(success));assert.equal(e.copied.length,writes+Number(success));assert.equal(e.document.activeElement,button);assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.query('[data-copy-status]').textContent,'');if(success){assert.equal(e.copied.at(-1),job.body);assertEvent(e,job);assert.match(card(e,job.id).querySelector('[data-copy-feedback]').textContent,/^Copied /);}else{assert.notEqual(button.textContent,'Copied');assert.match(card(e,job.id).querySelector('[data-copy-feedback]').textContent,/Copy did not work.*copy it manually/);}runTimers(e);}
});
test('static examples retain actual repayments and exclude the buyer from three agreed group-gift contributions',()=>{
 const e=pageRuntime(html);const rows=e.document.querySelectorAll('.mow-ledger-table tbody tr').map(row=>row.querySelectorAll('td').map(td=>td.textContent.trim()));assert.equal(rows.length,4);assert.deepEqual(rows.map(row=>row.slice(2,5)),[['$80','$30','$50'],['$18','$18','$0'],['$42','$0','$42'],['$120','$75','$45']]);assert.equal(80-30,50);assert.equal(18-18,0);assert.equal(42-0,42);assert.equal(120-75,45);
 const section=e.query('#group-gift-paybacks-title').parentNode,text=section.textContent;assert.match(text,/three other contributors each owe \$40/);assert.match(text,/Anna.*paid \$40 and is settled/);assert.match(text,/Ben.*paid \$35 and still owes \$5/);assert.match(text,/Leo.*paid \$0 and still owes \$40/);assert.equal(3*40,120);assert.equal(40+35+0,75);assert.equal(0+5+40,45);
});
