import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const [html, copyScript, continuation] = await Promise.all([
  read('blog/how-to-remind-someone-they-owe-you-money-politely/index.html'),
  read('scripts/repayment-reminder-text-examples.js'),
  read('scripts/polite-reminder-post-copy.js'),
]);
const debtIds = ['friendly-reminder','polite-clear-reminder','check-payment-sent','after-promised-date','partial-repayment-reminder','firmer-polite-reminder','polite-reminder-template'];
const giftIds = ['promised-help-check-in','promised-gift-timing'];
function runtime(options={}) {
  const env=pageRuntime(html,options);env.run(copyScript);env.run(continuation);return env;
}
const cardSelector = id => `[data-template-id="${id}"]`;
const buttonSelector = id => `[data-copy-template="${id}"]`;
function follows(card,prompt) {
  assert.equal(prompt.parentNode,card.parentNode,'continuation is a sibling, not content inside a message card');
  assert.equal(card.parentNode.children[card.parentNode.children.indexOf(card)+1],prompt,'one continuation follows the chosen card');
  assert.equal(card.contains(prompt),false);
}

test('all nine cards copy exactly their displayed template text and only seven debt cards receive the same sibling continuation',async()=>{
  const authored=pageRuntime(html);
  const typography=text=>text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').trim();
  for(const id of [...debtIds,...giftIds]) {
    const quote=authored.query(cardSelector(id)).querySelector('.template-card__message');
    assert.equal(typography(quote.textContent),typography(quote.getAttribute('data-template')),id+' authored fallback and runtime source agree');
    const feedback=authored.query(cardSelector(id)).querySelector('[data-copy-feedback]');
    assert.ok(feedback,id+' has feedback beside its own button');assert.equal(feedback.getAttribute('aria-live'),'polite');assert.equal(feedback.hidden,false);
  }
  const env=runtime(), prompt=env.query('[data-post-copy-app-prompt]'), home=env.query('[data-reminder-tracking-home]');
  assert.equal(env.document.querySelectorAll('.template-card[data-template-id]').length,9);
  assert.equal(prompt.parentNode,home);
  for(const id of [...debtIds,...giftIds,...debtIds.slice(0,2),...giftIds]) {
    const card=env.query(cardSelector(id)), button=env.query(buttonSelector(id));
    const quote=card.querySelector('.template-card__message');
    assert.equal(quote.textContent,quote.getAttribute('data-template'),'visible text matches the authored copy source');
    const expected=quote.textContent.trim();button.focus();await env.click(buttonSelector(id));
    assert.equal(env.copied.at(-1),expected,id+' copies only the chosen text');
    assert.equal(env.document.activeElement,button,'moving the app continuation does not move focus');
    assert.equal(env.document.querySelectorAll('[data-post-copy-app-prompt]').length,1);
    assert.equal(env.query('[data-post-copy-app-prompt]'),prompt,'continuation node is moved, never cloned');
    assert.equal(prompt.hidden,false);
    if(debtIds.includes(id)) {
      follows(card,prompt);assert.equal(prompt.querySelector('[data-reminder-tracking-eyebrow]').textContent,'Reminder copied');
    } else {
      assert.equal(prompt.parentNode,home,'gift/help does not become a debt follow-up');
      assert.equal(card.contains(prompt),false);
      assert.equal(prompt.querySelector('[data-reminder-tracking-eyebrow]').textContent,'After the reminder');
    }
    const event=env.events.at(-1);assert.equal(event.type,'youoweme:tool-template-copy');
    assert.deepEqual(event.detail,{
      page:'blog_how_to_remind_someone_they_owe_you_money_politely',template_id:id,
      tone:card.getAttribute('data-tone'),category:card.getAttribute('data-category'),
    });
    assert.doesNotMatch(JSON.stringify(event.detail),/\$|Alex|groceries|remaining amount/);
  }
});

test('copy failure leaves the existing continuation in place and announces a truthful manual-copy fallback',async()=>{
  const options={},env=runtime(options),prompt=env.query('[data-post-copy-app-prompt]');
  await env.click(buttonSelector('friendly-reminder'));follows(env.query(cardSelector('friendly-reminder')),prompt);
  const successCount=env.events.length,copiedCount=env.copied.length;
  options.clipboardFails=true;options.fallbackFails=true;
  await env.click(buttonSelector('partial-repayment-reminder'));
  assert.equal(env.events.length,successCount);assert.equal(env.copied.length,copiedCount);
  follows(env.query(cardSelector('friendly-reminder')),prompt);
  const failureFeedback=env.query(cardSelector('partial-repayment-reminder')).querySelector('[data-copy-feedback]') || env.query('[data-copy-status]');
  assert.match(failureFeedback.textContent,/Copy did not work.*copy it manually/);
  assert.equal(env.query(buttonSelector('partial-repayment-reminder')).textContent,'Copy text');
  assert.equal(env.document.querySelector('textarea'),null,'temporary clipboard textarea is removed');
});

test('successful browser clipboard fallback still moves once and returns the renamed template button label',async()=>{
  const env=runtime({clipboardFails:true}),button=env.query(buttonSelector('polite-reminder-template'));
  button.textContent='Copy template';await env.click(buttonSelector('polite-reminder-template'));
  assert.equal(button.textContent,'Copied');
  assert.equal(env.events.length,1);
  follows(env.query(cardSelector('polite-reminder-template')),env.query('[data-post-copy-app-prompt]'));
  assert.equal(env.copied[0],env.query(cardSelector('polite-reminder-template')).querySelector('.template-card__message').textContent.trim());
  assert.match(env.copied[0],/\[name\].*\[amount\]/,'copying does not invent personalization');
  assert.equal(env.document.querySelector('textarea'),null);
  for(const timer of env.timers)timer();assert.equal(button.textContent,'Copy template');
});

test('wrong-page, unknown-template and unsuccessful copy cannot masquerade as sending or acceptance',async()=>{
  const env=runtime(),prompt=env.query('[data-post-copy-app-prompt]'),home=env.query('[data-reminder-tracking-home]');
  env.window.dispatchEvent({type:'youoweme:tool-template-copy',detail:{page:'another-page',template_id:'friendly-reminder'}});
  env.window.dispatchEvent({type:'youoweme:tool-template-copy',detail:{page:'blog_how_to_remind_someone_they_owe_you_money_politely',template_id:'unknown'}});
  assert.equal(prompt.parentNode,home);assert.equal(env.copied.length,0);
  await env.click(buttonSelector('promised-gift-timing'));
  assert.equal(prompt.parentNode,home);assert.doesNotMatch(env.query('[data-copy-status]').textContent,/sent|accepted|agreed|imported/i);
  const calculator=env.query(cardSelector('partial-repayment-reminder')).querySelector('.template-card__calculator-link');
  assert.equal(calculator.getAttribute('href'),'/tools/partial-repayment-calculator/#partial-repayment-calculator');
  assert.equal(new URL(calculator.getAttribute('href'),'https://you-owe-me.com').search,'','remaining-balance handoff sends no name or amount');
});


test('optional card feedback keeps success and failure beside the selected gift without changing focus or event payloads',async()=>{
  const options={},env=pageRuntime(html,options);
  const card=env.query(cardSelector('promised-gift-timing'));
  let feedback=card.querySelector('[data-copy-feedback]');
  if(!feedback){feedback=env.document.createElement('p');feedback.setAttribute('data-copy-feedback','');feedback.setAttribute('aria-live','polite');card.appendChild(feedback);}
  env.run(copyScript);env.run(continuation);
  const button=env.query(buttonSelector('promised-gift-timing'));button.focus();await env.click(buttonSelector('promised-gift-timing'));
  assert.match(feedback.textContent,/^Copied /);assert.equal(env.query('[data-copy-status]').textContent,'');assert.equal(env.document.activeElement,button);
  assert.equal(env.events.length,1);assert.deepEqual(Object.keys(env.events[0].detail).sort(),['page','template_id','tone','category'].sort());
  for(const timer of env.timers)timer();assert.equal(feedback.textContent,'');
  options.clipboardFails=true;options.fallbackFails=true;await env.click(buttonSelector('promised-gift-timing'));
  assert.match(feedback.textContent,/Copy did not work.*copy it manually/);assert.equal(feedback.hidden,false);assert.equal(feedback.closest('.template-card'),card);
  assert.equal(env.query('[data-copy-status]').textContent,'');assert.equal(env.document.activeElement,button);assert.equal(env.events.length,1);
});

test('the existing template tool keeps customization, filters and its global feedback when no card opts in',async()=>{
  const options={},otherHtml=await read('tools/repayment-reminder-text-examples/index.html'),env=pageRuntime(otherHtml,options);
  assert.equal(env.document.querySelectorAll('[data-copy-feedback]').length,0);
  env.run(copyScript);
  env.edit('#reminder-name','Morgan Synthetic');env.edit('#reminder-amount','$45');env.edit('#reminder-context','lunch');
  const id='friendly-first-reminder',card=env.query(cardSelector(id)),status=env.query('[data-copy-status]');
  await env.click(buttonSelector(id));assert.equal(status.textContent,'Copied '+card.querySelector('h3').textContent+'.');
  assert.equal(env.copied[0],card.querySelector('.template-card__message').textContent.trim());assert.match(env.copied[0],/Morgan Synthetic/);
  assert.doesNotMatch(JSON.stringify(env.events[0].detail),/Morgan|\$45/);
  for(const timer of env.timers)timer();assert.equal(status.textContent,'');
  await env.click('[data-filter="polite"]');assert.equal(env.query('[data-filter="polite"]').getAttribute('aria-pressed'),'true');
  options.clipboardFails=true;options.fallbackFails=true;await env.click(buttonSelector('polite-clear-reminder'));
  assert.match(status.textContent,/Copy did not work.*copy it manually/);assert.equal(env.events.length,1);
});
