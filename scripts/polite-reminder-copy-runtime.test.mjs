import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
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
      follows(card,prompt);assert.equal(prompt.querySelector('[data-reminder-tracking-eyebrow]'),null);
    } else {
      assert.equal(prompt.parentNode,home,'gift/help does not become a debt follow-up');
      assert.equal(card.contains(prompt),false);
      assert.equal(prompt.querySelector('[data-reminder-tracking-eyebrow]'),null);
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


const defaultMessage='Enter what’s owed in You Owe Me. Record each payment and set a private reminder to check the balance before you text again.';
const heroMessage='Enter the $45 in You Owe Me and set a private reminder for Friday. If Alex pays $20, record it and you’ll see $25 left.';
const partialMessage='Enter the $45 for dinner and the $20 payment in You Owe Me. You’ll see the $25 left the next time you check.';
test('continuation copy follows the chosen scenario without carrying Friday, Alex or example amounts to another message',async()=>{
 const env=runtime(),prompt=env.query('[data-post-copy-app-prompt]'),message=prompt.querySelector('.polite-reminder-post-copy__message');
 assert.equal(message.textContent,defaultMessage);
 const links=prompt.querySelectorAll('a');
 for(const [id,expected] of [['polite-clear-reminder',heroMessage],['partial-repayment-reminder',partialMessage],['friendly-reminder',defaultMessage],['polite-clear-reminder',heroMessage],['promised-help-check-in',defaultMessage],['polite-clear-reminder',heroMessage],['promised-gift-timing',defaultMessage]]){
  await env.click(buttonSelector(id));assert.equal(message.textContent,expected,id);assert.deepEqual(prompt.querySelectorAll('a'),links,'existing attributed links are reused');
 }
 assert.equal(env.scrolls.length,0);assert.equal(prompt.querySelector('h3').textContent,'Before you follow up');
 assert.equal(prompt.querySelector('.polite-reminder-post-copy__boundary').textContent,'Your message isn’t imported.');
});
test('successful feedback stays available once and failure after success removes only the visual success class',async()=>{
 const options={},env=runtime(options),id='polite-clear-reminder',card=env.query(cardSelector(id));
 const button=env.query(buttonSelector(id)),feedback=card.querySelector('[data-copy-feedback]');
 button.focus();await env.click(buttonSelector(id));assert.equal(button.textContent,'Copied');assert.equal(card.className.split(/\s+/).includes('is-copy-success'),true);
 assert.match(feedback.textContent,/^Copied /);assert.equal(feedback.getAttribute('aria-live'),'polite');assert.equal(feedback.hasAttribute('aria-hidden'),false);assert.equal(env.query('[data-copy-status]').textContent,'');
 const prompt=env.query('[data-post-copy-app-prompt]'),message=prompt.querySelector('.polite-reminder-post-copy__message').textContent;
 options.clipboardFails=true;options.fallbackFails=true;await env.click(buttonSelector(id));
 assert.equal(card.className.split(/\s+/).includes('is-copy-success'),false);assert.match(feedback.textContent,/Copy did not work/);assert.equal(feedback.hidden,false);assert.equal(button.textContent,'Copy text');assert.equal(prompt.querySelector('.polite-reminder-post-copy__message').textContent,message);assert.equal(env.document.activeElement,button);assert.equal(env.events.length,1);
});

const {normalizeReviewedRemindTop10Source:reviewedInverse,remindTop10Reviews,remindTop10Base}=await import('../tests/helpers/reviewed-remind-top10.mjs');
const {createHash}=await import('node:crypto');
const sha=value=>createHash('sha256').update(value).digest('hex');
test('top10 reminder inverse accepts only exact approved fragments from 71a0e647 and leaves unknown, mutation and duplicate sources observable',async()=>{
 assert.equal(remindTop10Base,'71a0e647b0ff71b39dab8b91c5146c8e32e89b8d');
 assert.deepEqual(remindTop10Reviews.map(r=>r.file).sort(),['blog/how-to-remind-someone-they-owe-you-money-politely/index.html','styles/reader-polite-texts.css','scripts/polite-reminder-post-copy.js'].sort());
 for(const review of remindTop10Reviews){
  const current=projectSeoQueue(await read(review.file),review.file),original=reviewedInverse(current,review.file);
  assert.equal(sha(current),review.after);assert.equal(sha(original),review.before);assert.notEqual(original,current);
  assert.equal(reviewedInverse(original,review.file),original,'prior source remains stable');assert.equal(reviewedInverse(reviewedInverse(current,review.file),review.file),original,'idempotent');
  assert.deepEqual(reviewedInverse(Buffer.from(current),review.file),Buffer.from(original),'Buffer-safe');assert.equal(reviewedInverse(current,'unknown/'+review.file),current,'path-bound');
  for(const[now,before]of review.pairs){
   assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(current.split(now).length,2,'unique fragment');
   for(const position of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'UNREVIEWED CHANGE'+now.slice(position));assert.equal(reviewedInverse(changed,review.file),changed,'mutated fragment fails closed');}
   const duplicate=current+now;assert.equal(reviewedInverse(duplicate,review.file),duplicate,'duplicate fails closed');const removed=current.replace(now,'');assert.equal(reviewedInverse(removed,review.file),removed,'removed fragment fails closed');
  }
  const outside=current+'/* unrelated */';assert.equal(reviewedInverse(outside,review.file),outside,'outside change fails closed');
 }
});
test('raw current reminder preserves SEO, FAQ, tracked destinations, dates and copy jobs with independent semantic mutation guards',()=>{
 const file='blog/how-to-remind-someone-they-owe-you-money-politely/index.html',original=pageRuntime(reviewedInverse(html,file));
 const attributes=n=>Object.fromEntries(n.attributes);
 function protectedSemantics(source){const jsonBlocks=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>m[1]);assert.deepEqual(jsonBlocks(source),jsonBlocks(reviewedInverse(html,file)),"raw JSON-LD remains exact");
  const env=pageRuntime(source);
  for(const selector of ['title','h1','meta','link[rel="canonical"]','link[rel="alternate"]','script[type="application/ld+json"]','.faq-list details','time','[data-iphone-handoff-qr]']){
   const values=doc=>doc.querySelectorAll(selector).map(n=>({attributes:attributes(n),text:n.textContent}));assert.deepEqual(values(env.document),values(original.document),selector);
  }
  for(const selector of ['a[href]','[data-copy-page]','[data-template-id]','[data-copy-template]','[data-copy-feedback]','[data-copy-status]','[data-iphone-handoff]']){
   const values=doc=>doc.querySelectorAll(selector).map(n=>selector==='a[href]'?n.getAttribute('href'):attributes(n));assert.deepEqual(values(env.document),values(original.document),selector);
  }
  assert.equal(env.document.querySelectorAll('[data-post-copy-app-prompt]').length,1);assert.equal(env.document.querySelectorAll('[data-reminder-tracking-eyebrow]').length,0);
  for(const node of env.document.querySelectorAll('[data-template]'))assert.equal(node.textContent,node.getAttribute('data-template'),'payload matches visible text');
  const action=env.query('#polite-reminder-post-copy-primary-download');assert.equal(action.getAttribute('aria-label'),'Download You Owe Me on the App Store for repayment reminders');
  assert.equal(env.query('[data-template-id="polite-clear-reminder"]').querySelector('[data-template]').textContent,'Hey Alex, could you send the $45 for dinner by Friday? Let me know if another day works better.');
 }
 protectedSemantics(html);
 for(const[from,to]of [['data-copy-page="blog_how_to_remind_someone_they_owe_you_money_politely"','data-copy-page="wrong"'],['ct=website_cta','ct=wrong'],['rel="canonical" href="https://you-owe-me.com/blog/how-to-remind-someone-they-owe-you-money-politely/"','rel="canonical" href="https://you-owe-me.com/wrong/"'],['datetime="2026-12-12"','datetime="2026-12-13"'],['src="/images/shared/iphone-handoff/money-owed.png"','src="/images/shared/iphone-handoff/wrong.png"'],['data-copy-template="friendly-reminder"','data-copy-template="wrong"'],['aria-live="polite" data-copy-feedback','aria-live="off" data-copy-feedback'],['could you send the $45 for dinner by Friday','could you send the $46 for dinner by Friday']]){
  assert.ok(html.includes(from),from);assert.throws(()=>protectedSemantics(html.replace(from,to)),from);
 }
 const duplicate=html.replace('<aside\n','<aside data-post-copy-app-prompt>Duplicate</aside><aside\n');assert.throws(()=>protectedSemantics(duplicate),'duplicate prompt is rejected');
});
