import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {normalizeReviewedRunningBalanceEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';

const root=new URL('../',import.meta.url);
const [html,copy,analytics]=await Promise.all([
  'blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html',
  'scripts/repayment-reminder-text-examples.js','scripts/analytics.js',
].map(path=>readFile(new URL(path,root),'utf8')));
const messages={
  'first-request-dinner-example':'Hey Alex, your share of Saturday’s dinner was $45. Could you send it by Friday, or let me know another date that works?',
  'first-request-shared-expense':'Hey [Name], your share of [what it was for] is [amount]. Could you send it by [date]? If that timing is difficult, please let me know what would work.',
  'first-request-loan-no-date':'Hi [Name], could we agree on a date for paying back the [amount] I lent you? Would [date] work for you?',
  'first-request-difficult-timing':'Hi [Name], I understand paying back the [amount] now is difficult. Could we talk by [date] and agree on what you can pay first and when?',
};
const store='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=0ad25f49-9026-4d8b-99ea-9581a98702db&pt=117888502&ct=website_cta&mt=8';

test('three original first requests and one dinner example remain exact usable static messages with local feedback and no-JS manual copy',()=>{
  const env=pageRuntime(html);
  assert.equal(env.document.querySelectorAll('[data-copy-template]').length,4);
  assert.equal(env.document.querySelectorAll('input, select, textarea, form').length,0);
  for(const [id,expected]of Object.entries(messages)){
    const card=env.query(`[data-template-id="${id}"]`),quote=card.querySelector('.template-card__message');
    assert.equal(quote.textContent.trim(),expected);
    assert.equal(quote.getAttribute('data-template'),expected);
    assert.equal(card.querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');
  }
  const noJS=[...html.matchAll(/<noscript>([\s\S]*?)<\/noscript>/g)].map(match=>match[1]).find(block=>block.includes('copy-button'));
  assert.ok(noJS,'manual messages stay usable when copy controls cannot run');
  assert.match(noJS,/display:\s*none/);assert.match(noJS,/select.*copy.*manual/i);
});

test('four requests copy only their exact message, preserve focus/labels and emit static success-only metadata',async()=>{
  for(const options of [{},{clipboardFails:true},{clipboardFails:true,fallbackFails:true}]){
    const env=pageRuntime(html,options);env.run(copy);
    for(const [id,expected]of Object.entries(messages)){
      const button=env.query(`[data-copy-template="${id}"]`),card=button.closest('.template-card');
      const label=button.textContent;button.focus();const before=env.events.length;
      await env.click(`[data-copy-template="${id}"]`);
      if(options.fallbackFails){
        assert.equal(env.events.length,before);
        assert.equal(card.querySelector('[data-copy-feedback]').textContent,'Copy did not work. Select the message text and copy it manually.');
      }else{
        assert.equal(env.copied.at(-1),expected);
        assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'blog_how_to_ask_someone_to_pay_you_back_without_being_rude',template_id:id,tone:'polite',category:'first-request'}});
        assert.match(card.querySelector('[data-copy-feedback]').textContent,/^Copied /);
      }
      assert.equal(env.document.activeElement,button);
      assert.equal(env.document.querySelectorAll('textarea').length,0);
      for(const timer of env.timers.splice(0))timer();assert.equal(button.textContent,label);
      assert.equal(env.query('[data-copy-status]').textContent,'');
    }
    assert.deepEqual(env.scrolls,[]);
  }
});

test('one standard handoff pairs the ordinary Store badge and QR without carrying message data',()=>{
  const env=pageRuntime(html),badge=env.query('#payback-first-request-download');
  const handoff=env.query('[data-cta-location="payback_request_iphone_handoff"]');
  assert.equal(env.document.querySelectorAll('[data-iphone-handoff]').length,1);
  assert.equal(badge.getAttribute('href'),store);assert.equal(badge.hidden,false);
  assert.equal(badge.hasAttribute('data-iphone-handoff-replaceable'),true);
  assert.equal(handoff.getAttribute('data-iphone-handoff-mode'),'visible');
  assert.equal(handoff.getAttribute('data-iphone-handoff-replaces'),badge.id);
  assert.equal(handoff.hidden,true,'no-JS keeps the ordinary badge instead of a broken QR control');
  assert.equal(handoff.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/money-owed.png');
  assert.equal(handoff.querySelector('.iphone-handoff__fallback').getAttribute('href'),store);
  assert.ok(env.document.querySelectorAll('p').some(node=>node.textContent==='Your message isn’t imported.'),'exact approved manual-entry boundary remains readable');
  assert.match(html,/\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1/);
  assert.match(html,/\/scripts\/analytics\.js\?v=editorial20261130-7/);
  assert.match(normalizeReviewedRunningBalanceEditorialSource(analytics,'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261130-9/);
});
