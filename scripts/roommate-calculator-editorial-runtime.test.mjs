import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const require=createRequire(import.meta.url),model=require('./roommate-bill-split-model.js');
const html=read('tools/roommate-bill-split-calculator/index.html'),script=read('scripts/roommate-bill-split-calculator.js');
const action=name=>`[data-action="${name}"]`;
const controls=(e,prefix)=>e.document.querySelectorAll('input,select').filter(n=>n.id.startsWith(prefix));
const edit=(e,node,value,type='input')=>e.edit('#'+node.id,value,type);
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
function fixture(options={}){
  const e=pageRuntime(html,options);
  // The existing small DOM does not implement attribute-prefix selectors used
  // by the actual custom-share validator. Add only that browser behavior here.
  const decorate=node=>{const matches=node.matches.bind(node);node.matches=selector=>selector.split(',').some(part=>{
    const prefix=part.trim().match(/^([\w-]+)?\[([\w-]+)\^=["']([^"']*)["']\]$/);
    return prefix?(!prefix[1]||node.tagName===prefix[1])&&(node.getAttribute(prefix[2])||'').startsWith(prefix[3]):matches(part);
  });};
  [e.document,...e.document.querySelectorAll('*')].forEach(decorate);const create=e.document.createElement;e.document.createElement=tag=>{const node=create(tag);decorate(node);return node;};
  e.confirmations=[];e.window.confirm=text=>{e.confirmations.push(text);return options.confirm!==false;};e.window.RoommateBillSplitModel=model;e.run(script);return e;
}
function inputs(e){return e.document.querySelectorAll('input,select').map(n=>[n.id,n.value,n.checked]);}
const rooms=[{id:'a',name:'Alex'},{id:'b',name:'Blair'}],bill={id:'bill',amount:'100',description:'Bill',paidBy:'a',includedIds:['a','b'],mode:'simple'};

test('money grouping accepts real thousands and rejects malformed grouping without changing exact minor units',()=>{
  for(const text of['1,2','1,,2','12,34.50',',123','1,250,','1 250.50','-1','1.001','NaN','1e20'])assert.ok(Number.isNaN(model.parseMoney(text)),text);
  for(const[text,cents]of[['1,250.50',125050],['12,345,678.01',1234567801],['.01',1],['1.',100],['0',0]])assert.equal(model.parseMoney(text),cents);
  assert.equal(model.parseMoney('1000000000000'),model.MAX_MONEY_CENTS);assert.ok(Number.isNaN(model.parseMoney('1000000000000.01')));
});

test('direct model summaries never present a complete settle-up when a bill or adjustment is invalid',()=>{
  const cases=[{expenses:[bill,{...bill,id:'bad',mode:'custom',customShares:{a:'10',b:'10'}}]},
    {expenses:[bill],repayments:[{id:'bad',fromId:'a',toId:'a',amount:'10'}]},
    {expenses:[bill],previousBalances:[{id:'bad',debtorId:'a',creditorId:'b',amount:'10.001'}]}];
  for(const state of cases){const result=model.calculate({roommates:rooms,...state}),text=model.buildCopySummary(result);assert.match(text,/INCOMPLETE/);assert.doesNotMatch(text,/SETTLE UP|pays|should receive|\$50/);}
  const valid=model.calculate({roommates:rooms,expenses:[bill,{...bill,id:'empty',description:'',amount:''}],repayments:[{id:'empty',amount:''}]});
  assert.equal(valid.errors.length,0);assert.equal(valid.adjustmentErrors.length,0);assert.match(model.buildCopySummary(valid),/Blair pays Alex \$50.00/);
});

test('custom sum errors remain observable without assigning dollar units to non-dollar amounts',async()=>{
  const custom=model.validateExpense({...bill,mode:'custom',customShares:{a:'10',b:'10'}},rooms).find(e=>e.field==='customShares');
  assert.equal(custom.message,'Custom shares currently add up to 20.00. They need to add up to 100.00 in the selected currency.');
  const fixed=model.validateExpense({...bill,mode:'fixedUsage',fixedAmount:'30',fixedSplitType:'custom',fixedCustomShares:{a:'10',b:'10'},billingDays:'30',usageDetails:{a:{daysPresent:'30',weight:'1'},b:{daysPresent:'30',weight:'1'}}},rooms).find(e=>e.field==='fixedCustomShares');
  assert.equal(fixed.message,'Custom fixed shares must add up to 30.00 in the selected currency.');
  for(const currency of['€','£','TOK']){
    const e=fixture();e.edit('#roommate-currency',currency==='TOK'?'custom':currency,'change');if(currency==='TOK')e.edit('#roommate-currency-custom','TOK');
    const radio=e.document.querySelectorAll('input').find(n=>n.type==='radio'&&n.value==='custom');radio.dispatchEvent({type:'change'});
    const share=controls(e,'custom-share-')[0];edit(e,share,'599');
    const error=share.closest('.roommate-entry-card').querySelector('.roommate-validation');assert.match(error.textContent,/1,799.00.*1,800.00 in the selected currency/);assert.doesNotMatch(error.textContent,/\$/);assert.equal(share.getAttribute('aria-invalid'),'true');
    await e.click(action('copy-detailed-summary'));assert.equal(e.copied.length,0);assert.equal(e.document.activeElement,share);
  }
});

test('the current worked example and every advanced preset preserve exact outputs and netting disclosure',async()=>{
  const e=fixture();assert.equal(e.query('[data-settlement-list]').textContent,'Alex owes Maya $410.00Sam owes Maya $550.00');
  await e.click(action('copy-detailed-summary'));assert.equal(e.copied.at(-1),e.query('[data-detailed-summary]').textContent);assert.match(e.copied.at(-1),/combine everyone's net balance/);
  for(const tone of['friendly','direct','short']){e.edit('#roommate-message-tone',tone,'change');await e.click(action('copy-generated-message'));assert.equal(e.copied.at(-1),e.query('[data-generated-message]').textContent);assert.match(e.copied.at(-1),/Alex owes Maya \$410/);}
  for(const card of e.document.querySelectorAll('.roommate-message-card')){const message=card.querySelector('[data-message-text]');card.querySelector(action('copy-static-message')).dispatchEvent({type:'click'});await flush();assert.equal(e.copied.at(-1),message.textContent.trim());}
  for(const[preset,total,method]of[['ordinary','$60.00','Simple split'],['away','$120.00','Fixed + usage'],['fixed-usage','$210.00','Fixed + usage'],['guest','$160.00','Fixed + usage'],['weighted','$150.00','Fixed + usage']]){
    await e.click(`[data-preset="${preset}"]`);assert.ok(e.query('[data-monthly-summary]').textContent.includes(total));assert.match(e.query('[data-bill-breakdown]').textContent,new RegExp(method.replace('+','\\+')));
    assert.doesNotMatch(e.query('[data-detailed-summary]').textContent,/INCOMPLETE/);
  }
  assert.equal(e.confirmations.length,0,'unmodified examples do not prompt');
});

test('an invalid bill hides settlement amounts, exposes incomplete previews and blocks both dynamic copies with field focus',async()=>{
  const e=fixture(),amount=controls(e,'expense-amount-')[0];edit(e,amount,'1.001');
  assert.match(e.query('[data-settlement-list]').textContent,/not available/);assert.doesNotMatch(e.query('[data-settlement-list]').textContent,/owes|\$410/);
  assert.match(e.query('[data-detailed-summary]').textContent,/INCOMPLETE/);assert.match(e.query('[data-generated-message]').textContent,/Fix the highlighted/);
  assert.equal(e.query('[data-result-warning]').hidden,false);assert.match(e.query('[data-result-warning]').textContent,/valid rows only/);
  for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.equal(e.copied.length,0);assert.equal(e.document.activeElement,amount);}
  await e.click(action('copy-static-message'));assert.equal(e.copied.length,1,'independent static wording remains available');
  edit(e,amount,'1800');await e.click(action('copy-generated-message'));assert.equal(e.copied.length,2);assert.equal(e.query('[data-result-warning]').hidden,true);
});

test('invalid repayments and previous balances block copying at their own first invalid field',async()=>{
  for(const[type,add,prefix]of[['repayment','add-repayment','repayment-amount-'],['previous','add-previous-balance','previous-amount-']]){
    const e=fixture();await e.click(action(add));const amount=controls(e,prefix).at(-1);edit(e,amount,'2.001');await e.click(action('copy-detailed-summary'));
    assert.equal(e.copied.length,0,type);assert.equal(e.document.activeElement,amount);assert.match(e.query('[data-detailed-summary]').textContent,/INCOMPLETE/);
  }
});

test('repayment-only credits agree across primary result, detail and copied message without inventing an old debt',async()=>{
  const e=fixture();await e.click(action('start-blank'));await e.click(action('add-repayment'));edit(e,controls(e,'repayment-amount-')[0],'15');
  assert.match(e.query('[data-settlement-list]').textContent,/Roommate 2 owes Roommate 1 \$15.00/);assert.match(e.query('[data-assumptions]').textContent,/do not establish an earlier debt/);
  for(const a of['copy-generated-message','copy-detailed-summary']){await e.click(action(a));assert.match(e.copied.at(-1),/does not establish an earlier debt|do not establish an earlier debt/);assert.match(e.copied.at(-1),/\$15/);}
});

test('replacement confirmation preserves all edited inputs and results on Cancel, then accepts the requested replacement',async()=>{
  for(const selector of[action('load-example'),action('start-blank'),'[data-preset="away"]']){
    const options={confirm:false},e=fixture(options);edit(e,controls(e,'expense-amount-')[0],'1801');const before=inputs(e),result=e.query('[data-detailed-summary]').textContent;
    await e.click(selector);assert.deepEqual(inputs(e),before);assert.equal(e.query('[data-detailed-summary]').textContent,result);assert.equal(e.confirmations.length,1);
    options.confirm=true;await e.click(selector);assert.notDeepEqual(inputs(e),before);assert.equal(e.confirmations.length,2);
  }
});

test('destructive financial and linked roommate removals preserve records on Cancel, including invalid entered amounts',async()=>{
  for(const kind of['bill','repayment','previous','person']){
    const options={confirm:false},e=fixture(options);edit(e,controls(e,'expense-amount-')[0],'1.001');
    if(kind==='previous'){await e.click(action('add-previous-balance'));edit(e,controls(e,'previous-amount-')[0],'25');}
    const prefix={bill:'expense-amount-',repayment:'repayment-amount-',previous:'previous-amount-',person:'roommate-name-'}[kind];
    const node=controls(e,prefix)[0],container=node.closest(kind==='person'?'.roommate-person-row':'.roommate-entry-card'),remove=container.querySelector('button');
    const before=inputs(e),result=e.query('[data-detailed-summary]').textContent;remove.dispatchEvent({type:'click'});await flush();
    assert.deepEqual(inputs(e),before,kind);assert.equal(e.query('[data-detailed-summary]').textContent,result);assert.equal(e.confirmations.length,1);
    options.confirm=true;remove.dispatchEvent({type:'click'});await flush();assert.equal(e.confirmations.length,2);assert.notDeepEqual(inputs(e),before);
    if(kind==='person')assert.equal(controls(e,'repayment-amount-').length,0,'linked payment removed only after confirmation');
  }
});

test('an empty added bill can be removed without confirmation',async()=>{
  const e=fixture({confirm:false});await e.click(action('start-blank'));await e.click(action('add-expense'));const empty=controls(e,'expense-amount-').at(-1);empty.closest('.roommate-entry-card').querySelector('button').dispatchEvent({type:'click'});await flush();assert.equal(e.confirmations.length,0);
});

for(const outcome of['success','false','throw'])test(`copy fallback ${outcome} is truthful, cleans up, and restores existing focus`,async()=>{
  const e=fixture({clipboardFails:true}),button=e.query(action('copy-generated-message'));button.focus();
  if(outcome==='false')e.document.execCommand=()=>false;if(outcome==='throw')e.document.execCommand=()=>{throw Error('Denied');};
  await e.click(action('copy-generated-message'));assert.equal(e.document.querySelectorAll('textarea').length,0);assert.equal(e.document.activeElement,button);
  const status=e.query('[data-generated-copy-status]').textContent;
  if(outcome==='success'){assert.equal(status,'Copied');assert.equal(e.copied.length,1);}else{assert.equal(e.copied.length,0);assert.equal(status,'Text selected. Use your keyboard to copy it.');assert.equal(e.selections.length,1);}
});

test('unavailable selection gives manual-copy instructions without stale success feedback',async()=>{
  const options={},e=fixture(options);await e.click(action('copy-generated-message'));options.clipboardFails=true;options.fallbackFails=true;e.window.getSelection=null;await e.click(action('copy-generated-message'));
  assert.equal(e.query('[data-generated-copy-status]').textContent,'Copy did not work. Select the text and copy it manually.');assert.equal(e.copied.length,1);assert.equal(e.document.querySelectorAll('textarea').length,0);
});

test('late native denial cannot overwrite a newer copy, and fallback restores the latest actual control without scrolling',async()=>{
  const e=fixture(),pending=[];e.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({resolve(){e.copied.push(text);resolve();},reject}));let fallbacks=0;e.document.execCommand=()=>{fallbacks++;return true;};
  await e.click(action('copy-generated-message'));await e.click(action('copy-detailed-summary'));pending[1].resolve();await flush();pending[0].reject(Error('Old denial'));await flush();assert.equal(fallbacks,0);assert.equal(e.copied.length,1);assert.equal(e.copied[0],e.query('[data-detailed-summary]').textContent);
  await e.click(action('copy-generated-message'));const other=e.query(action('add-expense'));other.focus();const focus=other.focus.bind(other),calls=[];other.focus=options=>{calls.push(options?.preventScroll);focus();};pending[2].reject(Error('Late denial'));await flush();assert.equal(e.document.activeElement,other);assert.deepEqual(calls,[true]);assert.equal(fallbacks,1);
});

test('copy fallback does not steal focus moved during execCommand and no financial events or network are emitted',async()=>{
  const e=fixture({clipboardFails:true}),other=e.query(action('add-expense'));e.document.execCommand=()=>{other.focus();return true;};await e.click(action('copy-generated-message'));assert.equal(e.document.activeElement,other);assert.deepEqual(e.events,[]);assert.equal(e.document.querySelectorAll('textarea').length,0);
});

async function previousBalanceFixture(repaid) {
  const e=fixture();await e.click(action('start-blank'));
  edit(e,controls(e,'roommate-name-')[0],'Alex');edit(e,controls(e,'roommate-name-')[1],'Maya');
  e.edit('#roommate-billing-period','Move-out review');await e.click(action('add-previous-balance'));
  edit(e,controls(e,'previous-amount-')[0],'40');
  if(repaid){await e.click(action('add-repayment'));edit(e,controls(e,'repayment-amount-')[0],String(repaid));}
  return e;
}

test('raw current tones copy an old balance with optional actual repayment without inventing new monthly bills',async()=>{
  for(const repaid of[0,20,40]){
    const e=await previousBalanceFixture(repaid),remaining=40-repaid;
    const settlement=remaining?`Alex owes Maya $${remaining}`:'everyone is settled up';
    const after=repaid?'After repayments and previous balances are counted':'After the previous balance is counted';
    const expected=remaining?{
      friendly:`Hey everyone - here's the roommate settle-up. ${after}, ${settlement}.`,
      direct:`Roommate settle-up: ${settlement}.`,short:`${settlement}.`,
    }:{friendly:'Hey everyone - the roommate balance is settled.',direct:'Roommate settle-up: everyone is settled up.',short:'Everyone is settled up.'};
    const detail=e.query('[data-detailed-summary]').textContent;assert.match(detail,/Billing period: Move-out review/);assert.match(detail,/previous balance owed \$40.00/);
    for(const tone of['friendly','direct','short']){
      e.edit('#roommate-message-tone',tone,'change');assert.equal(e.query('[data-generated-message]').textContent,expected[tone]);
      await e.click(action('copy-generated-message'));assert.equal(e.copied.at(-1),expected[tone]);assert.doesNotMatch(e.copied.at(-1),/this month|monthly bills/i);assert.equal(e.query('[data-detailed-summary]').textContent,detail);
    }
    assert.deepEqual(e.events,[]);
  }
});

test('raw current neutral tones preserve ordinary bills, computed settlements and a chosen nonmonthly period',async()=>{
  const e=fixture();e.edit('#roommate-billing-period','Final move-out costs');const detail=e.query('[data-detailed-summary]').textContent;
  const expected={friendly:"Hey everyone - here's the roommate settle-up. After the repayments already made, Alex owes Maya $410 and Sam owes Maya $550.",direct:'Roommate settle-up: Alex owes Maya $410 and Sam owes Maya $550.',short:'Alex owes Maya $410 and Sam owes Maya $550.'};
  for(const tone of['friendly','direct','short']){e.edit('#roommate-message-tone',tone,'change');await e.click(action('copy-generated-message'));assert.equal(e.copied.at(-1),expected[tone]);assert.equal(e.query('[data-detailed-summary]').textContent,detail);}
  assert.match(detail,/Billing period: Final move-out costs/);assert.match(e.query('[data-settlement-list]').textContent,/Alex owes Maya \$410.00Sam owes Maya \$550.00/);assert.deepEqual(e.events,[]);
});

test('all current tones retain empty, incomplete and repayment-only warning precedence over neutral settle-up copy',async()=>{
  const empty=fixture();await empty.click(action('start-blank'));
  const repayment=fixture();await repayment.click(action('start-blank'));await repayment.click(action('add-repayment'));edit(repayment,controls(repayment,'repayment-amount-')[0],'15');
  const invalid=await previousBalanceFixture(0);edit(invalid,controls(invalid,'previous-amount-')[0],'1.001');
  for(const tone of['friendly','direct','short']){
    empty.edit('#roommate-message-tone',tone,'change');await empty.click(action('copy-generated-message'));assert.equal(empty.copied.at(-1),'Hey everyone - I am adding the shared household bills here so we can settle up from one clear record.');
    repayment.edit('#roommate-message-tone',tone,'change');await repayment.click(action('copy-generated-message'));assert.equal(repayment.copied.at(-1),'The repayments entered produce these suggested offsets: Roommate 2 owes Roommate 1 $15. No bills or previous balance were entered; this does not establish an earlier debt.');
    invalid.edit('#roommate-message-tone',tone,'change');assert.equal(invalid.query('[data-generated-message]').textContent,'Fix the highlighted bills or adjustments before preparing a settle-up message.');await invalid.click(action('copy-generated-message'));assert.equal(invalid.copied.length,0);assert.equal(invalid.document.activeElement,controls(invalid,'previous-amount-')[0]);
  }
  for(const e of[empty,repayment,invalid])assert.deepEqual(e.events,[]);
});
