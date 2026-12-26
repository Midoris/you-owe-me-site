import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-politely-say-no-when-people-ask-for-money/index.html"]);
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
  [route,17,'polite_no_answer'],
  ['tools/repayment-reminder-text-examples/index.html',23,'repayment_reminder_text_examples'],
  ['blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html',4,'blog_how_to_ask_someone_to_pay_you_back_without_being_rude'],
  ['blog/how-to-remind-a-group-to-pay-you-back-without-spamming-everyone/index.html',8,'group_payback_reminder_workflow'],
  ['blog/how-to-remind-someone-they-owe-you-money-politely/index.html',9,'blog_how_to_remind_someone_they_owe_you_money_politely'],
  ['blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html',8,'confront_money_answer'],
  ['blog/how-to-track-who-paid-you-back-for-a-group-expense/index.html',4,'group_payback_guide'],
  ['blog/how-to-keep-track-of-who-owes-you-money/index.html',3,'money_owed_record'],
  ['blog/can-one-person-track-shared-money-without-everyone-installing-an-app/index.html',3,'one_person_app_answer'],
  ['blog/how-to-split-costs-when-people-pay-at-different-times/index.html',3,'split_timing_answer'],
  ['blog/am-i-wrong-for-asking-for-my-money-back/index.html',6,'am_i_wrong_money_back_article'],
  ['blog/how-to-handle-a-friend-who-keeps-borrowing-money/index.html',8,'friend_keeps_borrowing_money'],
];
const selector = id => `[data-copy-template="${id}"]`;
const timers = env => {for(const timer of env.timers.splice(0))timer();};
const flush = async () => {for(let i=0;i<12;i++)await Promise.resolve();};
const typography = text => text.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').trim();

test('all 96 authored jobs on the 12 shared consumers copy exact displayed text and reset after rapid repeat',async()=>{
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
  assert.equal(count,96);
});

test('all 17 refusal messages have usable static text and copy success/failure feedback at their own card',async()=>{
  const options={},env=pageRuntime(html,options);
  const buttons=env.document.querySelectorAll('[data-copy-template]');assert.equal(buttons.length,17);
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
  for(const event of env.events){assert.deepEqual(Object.keys(event.detail).sort(),['page','template_id','tone','category'].sort());assert.equal(event.detail.page,'polite_no_answer');}
});

const top10=await import('../tests/helpers/reviewed-decline-top10.mjs');
const {createHash}=await import('node:crypto');
const sha=v=>createHash('sha256').update(v).digest('hex');
test('decline top10 exact review is path/hash/Buffer bound and rejects mutations and duplicates',async()=>{
 assert.equal(top10.base,'71a0e647b0ff71b39dab8b91c5146c8e32e89b8d');
 for(const review of top10.routeReviews){
  const current=projectSeoQueue(await readFile(new URL('../'+review.file,import.meta.url),'utf8'),review.file),before=top10.inverse(current,review.file);
  assert.equal(sha(current),review.after);assert.equal(sha(before),review.before);assert.notEqual(current,before);assert.equal(top10.inverse(before,review.file),before);assert.equal(top10.inverse(current,'unknown/'+review.file),current);assert.deepEqual(top10.inverse(Buffer.from(current),review.file),Buffer.from(before));
  for(const[now]of review.pairs){assert.ok(now);assert.notEqual(now,current);assert.equal(current.split(now).length,2);for(const pos of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(top10.inverse(changed,review.file),changed);}const duplicate=current+now;assert.equal(top10.inverse(duplicate,review.file),duplicate);}
 }
});
test('decline raw current metadata, FAQ, destinations and visible payloads stay protected independently',async()=>{
 const review=top10.routeReviews.find(r=>r.file.endsWith('index.html')),current=await readFile(new URL('../'+review.file,import.meta.url),'utf8'),before=top10.inverse(current,review.file),original=pageRuntime(before);
 const attrs=n=>Object.fromEntries(n.attributes);
 function verify(source){const jsonBlocks=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>m[1]);assert.deepEqual(jsonBlocks(source),jsonBlocks(before),"raw JSON-LD remains exact");const env=pageRuntime(source);
  for(const selector of ['title','h1','meta','link[rel="canonical"]','link[rel="alternate"]','script[type="application/ld+json"]','time','[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-copy-page]','[data-copy-feedback]','[data-copy-status]','[data-copy-template]','[data-copy-text-target]']){const facts=doc=>doc.querySelectorAll(selector).map(n=>({attrs:attrs(n),text:selector.startsWith('[data-')?'':n.textContent}));assert.deepEqual(facts(env.document),facts(original.document),selector);}
  const links=doc=>doc.querySelectorAll('a[href]').map(n=>n.getAttribute('href')).sort();assert.deepEqual(links(env.document),links(original.document));
  for(const node of env.document.querySelectorAll('[data-template]'))assert.equal(node.textContent.replace(/[‘’]/g,"'"),node.getAttribute('data-template').replace(/[‘’]/g,"'"));
 }
 verify(current);
 for(const[from,to]of [['ct=website_cta','ct=wrong'],['aria-live="polite"','aria-live="off"'],['data-copy-template="','data-copy-template="wrong-'],['datetime="2026-12-12"','datetime="2026-12-13"']]){assert.ok(current.includes(from));assert.throws(()=>verify(current.replace(from,to)));}
});

test('decline raw success keeps one live announcement, errors remain visible and never moves the app offer',async()=>{
 const styling=await read('scripts/reader-decline-copy.js'),options={},env=pageRuntime(html,options),offer=env.query('.polite-no-balance-offer'),parent=offer.parentNode;
 env.run(script);env.run(styling);const id='polite-no-quick-text',card=env.query('[data-template-id="'+id+'"]'),button=env.query(selector(id));button.focus();
 await env.click(selector(id));assert.equal(env.copied[0],'I’m sorry things are tough. I can’t help with money, but I wanted to let you know right away.');assert.equal(button.textContent,'Copied');assert.ok(card.className.split(/\s+/).includes('is-copy-success'));assert.equal(offer.parentNode,parent);assert.equal(env.document.querySelectorAll('.polite-no-balance-offer').length,1);assert.equal(env.query('[data-copy-status]').textContent,'');
 assert.equal(env.query('.sr-loan-statement').querySelectorAll('li').map(n=>n.textContent.trim()).join('|'),'Original loan$150|Payments received$50 + $25|Still owed$75');
 const screenshot=env.document.querySelectorAll('a').find(n=>n.getAttribute('aria-label')==='View a different example (screenshot, opens in a new tab)');assert.ok(screenshot);assert.equal(screenshot.getAttribute('target'),'_blank');assert.equal(screenshot.getAttribute('href'),'/images/shared/screens-734/en/laptop-payment-screen-full.webp');assert.equal(env.document.activeElement,button);
 options.clipboardFails=true;options.fallbackFails=true;await env.click(selector(id));assert.equal(card.className.split(/\s+/).includes('is-copy-success'),false);assert.match(card.querySelector('[data-copy-feedback]').textContent,/Copy did not work/);assert.equal(offer.parentNode,parent);
});
