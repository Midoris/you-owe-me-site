import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';

const read = file => readFile(new URL('../'+file,import.meta.url),'utf8');
const script = await read('scripts/repayment-reminder-text-examples.js');
const route = 'blog/how-to-politely-say-no-when-people-ask-for-money/index.html';
const html = await read(route);
const eventName = 'youoweme:tool-template-copy';
const consumers = [
  [route,15,'repayment_reminder_text_examples'],
  ['tools/repayment-reminder-text-examples/index.html',23,'repayment_reminder_text_examples'],
  ['blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html',3,'blog_how_to_ask_someone_to_pay_you_back_without_being_rude'],
  ['blog/how-to-remind-a-group-to-pay-you-back-without-spamming-everyone/index.html',8,'group_payback_reminder_workflow'],
  ['blog/how-to-remind-someone-they-owe-you-money-politely/index.html',8,'blog_how_to_remind_someone_they_owe_you_money_politely'],
  ['blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html',8,'confront_money_answer'],
  ['blog/how-to-track-who-paid-you-back-for-a-group-expense/index.html',4,'group_payback_guide'],
  ['blog/how-to-keep-track-of-who-owes-you-money/index.html',3,'money_owed_record'],
  ['blog/can-one-person-track-shared-money-without-everyone-installing-an-app/index.html',3,'one_person_app_answer'],
  ['blog/how-to-split-costs-when-people-pay-at-different-times/index.html',3,'split_timing_answer'],
  ['blog/am-i-wrong-for-asking-for-my-money-back/index.html',6,'am_i_wrong_money_back_article'],
  ['blog/how-to-handle-a-friend-who-keeps-borrowing-money/index.html',8,'repayment_reminder_text_examples'],
];
const selector = id => `[data-copy-template="${id}"]`;
const timers = env => {for(const timer of env.timers.splice(0))timer();};
const flush = async () => {for(let i=0;i<12;i++)await Promise.resolve();};
const typography = text => text.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').trim();

test('all 92 authored jobs on the 12 shared consumers copy exact displayed text and reset after rapid repeat',async()=>{
  let count=0;
  for(const [file,expectedCount,page] of consumers){
    const source=await read(file);assert.match(source,/scripts\/repayment-reminder-text-examples\.js/);
    const env=pageRuntime(source);env.run(script);
    const buttons=env.document.querySelectorAll('[data-copy-template]');assert.equal(buttons.length,expectedCount,file);
    for(const button of buttons){
      const id=button.getAttribute('data-copy-template'),card=env.query(`[data-template-id="${id}"]`);
      const original=button.textContent,body=card.querySelector('.template-card__message').textContent.trim();
      button.focus();
      for(let repeat=0;repeat<2;repeat++){
        await env.click(selector(id));assert.equal(env.copied.at(-1),body);
        assert.deepEqual(env.events.at(-1),{type:eventName,detail:{page,template_id:id,tone:card.getAttribute('data-tone'),category:card.getAttribute('data-category')}});
        assert.equal(env.document.activeElement,button);
      }
      timers(env);assert.equal(button.textContent,original,id+' returns its authored label, never Copied');count++;
    }
    assert.equal(env.events.length,expectedCount*2);
    assert.equal(env.document.querySelectorAll('textarea').length,env.document.querySelectorAll('.repayment-customizer textarea').length);
  }
  assert.equal(count,92);
});

test('all 15 refusal messages have usable static text and copy success/failure feedback at their own card',async()=>{
  const options={},env=pageRuntime(html,options);
  const buttons=env.document.querySelectorAll('[data-copy-template]');assert.equal(buttons.length,15);
  const originalLabels=new Map();
  for(const button of buttons){
    const id=button.getAttribute('data-copy-template'),card=env.query(`[data-template-id="${id}"]`),quote=card.querySelector('.template-card__message');
    assert.equal(typography(quote.textContent),typography(quote.getAttribute('data-template')));
    const feedback=card.querySelector('[data-copy-feedback]');assert.ok(feedback);assert.equal(feedback.getAttribute('aria-live'),'polite');
    originalLabels.set(id,button.textContent);
  }
  // No script is needed to read/select those bodies; no-JS hides only inert buttons.
  assert.match(html,/<noscript><style>\.polite-no-editorial-document \.copy-button \{ display: none !important; \}<\/style><p>Select and copy a message manually\.<\/p><\/noscript>/);
  env.run(script);
  for(const button of buttons){
    const id=button.getAttribute('data-copy-template'),card=env.query(`[data-template-id="${id}"]`),feedback=card.querySelector('[data-copy-feedback]');
    button.focus();options.clipboardFails=false;options.fallbackFails=false;
    await env.click(selector(id));assert.match(feedback.textContent,/^Copied /);assert.equal(env.query('[data-copy-status]').textContent,'');
    timers(env);assert.equal(button.textContent,originalLabels.get(id));assert.equal(feedback.textContent,'');
    options.clipboardFails=true;options.fallbackFails=true;const successEvents=env.events.length;
    await env.click(selector(id));assert.equal(feedback.textContent,'Copy did not work. Select the message text and copy it manually.');
    assert.equal(env.events.length,successEvents);assert.equal(env.document.activeElement,button);
    assert.equal(env.document.querySelectorAll('textarea').length,0);
  }
  const gift=env.query('[data-template-id="gift-instead-no"] .template-card__message').textContent;
  assert.match(gift,/\$25/);assert.match(gift,/You don't need to pay it back/);
  assert.match(env.query('[data-template-id="polite-no-template"] .template-card__message').textContent,/\[Optional:/);
  assert.deepEqual(env.scrolls,[]);
});

for(const fallback of [false,true])test(`mixed rapid outcomes retain the authored template label; fallback=${fallback}`,async()=>{
  for(const outcomes of [[true,true],[true,false],[false,true],[false,false]]){
    const options={},env=pageRuntime(html,options);env.run(script);
    const button=env.query(selector('polite-no-template')),original=button.textContent;assert.equal(original,'Copy template');
    for(const success of outcomes){
      options.clipboardFails=fallback||!success;options.fallbackFails=!success;
      await env.click(selector('polite-no-template'));
    }
    timers(env);assert.equal(button.textContent,original);
    assert.equal(env.copied.length,outcomes.filter(Boolean).length);
    assert.equal(env.events.length,outcomes.filter(Boolean).length);
    assert.equal(env.document.querySelectorAll('textarea').length,0);
  }
});

test('two pending clipboard requests resolving out of order cannot replace the original label or expose message data',async()=>{
  const env=pageRuntime(html),pending=[];
  env.window.navigator.clipboard.writeText=text=>new Promise(resolve=>pending.push(()=>{env.copied.push(text);resolve();}));
  env.run(script);const button=env.query(selector('polite-no-template')),original=button.textContent;
  await env.click(selector('polite-no-template'));await env.click(selector('polite-no-template'));assert.equal(pending.length,2);
  pending[1]();await flush();pending[0]();await flush();timers(env);
  assert.equal(button.textContent,original);assert.equal(env.copied.length,2,'native completions are not retried or undone');assert.equal(env.events.length,1,'only the current operation updates analytics/UI');
  for(const event of env.events){assert.deepEqual(Object.keys(event.detail).sort(),['page','template_id','tone','category'].sort());assert.equal(event.detail.page,'repayment_reminder_text_examples');}
});
