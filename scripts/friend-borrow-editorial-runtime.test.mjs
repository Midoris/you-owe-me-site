import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html"]);
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import * as model from './repayment-proposal-model.mjs';

const [page, copy, continuation, sender] = await Promise.all([
  '../blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html',
  './friend-borrow-money-answer.js', './friend-borrow-post-copy.js', './repayment-proposal-sender.mjs',
].map(path => readFile(new URL(path, import.meta.url), 'utf8')));
const eventName = 'youoweme:friend-borrow-money-copy';

function copyFixture(options) {
  const env = pageRuntime(page, options);
  env.run(copy); env.run(continuation);
  return env;
}

test('all nine templates copy exactly their visible authored text with local feedback and fixed IDs only', async () => {
  const env = copyFixture();
  const buttons = env.document.querySelectorAll('[data-copy-template]');
  assert.equal(buttons.length, 9);
  const home = env.query('[data-friend-borrow-tracking-home]');
  const prompt = env.query('[data-friend-borrow-post-copy]');
  for (const button of buttons) {
    const id = button.getAttribute('data-copy-template');
    const card = button.closest('.template-card');
    const text = card.querySelector('.template-card__message');
    assert.equal(text.textContent.trim(), text.getAttribute('data-template'));
    const original = button.textContent;
    button.focus();
    await env.click(`[data-copy-template="${id}"]`);
    assert.equal(env.copied.at(-1), text.textContent.trim());
    assert.equal(env.document.activeElement, button);
    assert.deepEqual(env.events.at(-1), { type: eventName, detail: { copy_type: 'template', id } });
    assert.match(card.querySelector('[data-copy-feedback]').textContent, /^Copied .+\.$/);
    assert.equal(env.query('[data-copy-status]').textContent, '');
    assert.equal(prompt.parentNode, button.hasAttribute('data-friend-borrow-post-copy-eligible') ? card.parentNode : home);
    for (const timer of env.timers.splice(0)) timer();
    assert.equal(button.textContent, original);
    assert.equal(card.querySelector('[data-copy-feedback]').textContent, '');
  }
  assert.equal(env.events.length, 9);
  assert.deepEqual(env.scrolls, []);
});

for (const fallbackFails of [false, true]) test(`hidden clipboard fallback restores initiating button; failure=${fallbackFails}`, async () => {
  const env = copyFixture({ clipboardFails: true, fallbackFails });
  const button = env.query('[data-copy-template="reply-after-yes"]');
  button.focus();
  await env.click('[data-copy-template="reply-after-yes"]');
  assert.equal(env.document.activeElement, button);
  assert.equal(env.document.querySelectorAll('textarea').length, 0);
  const feedback = button.closest('.template-card').querySelector('[data-copy-feedback]');
  if (fallbackFails) {
    assert.equal(feedback.textContent, 'Text selected. Choose Copy or use your keyboard.');
    assert.equal(env.events.length, 0);
    assert.equal(env.copied.length, 0);
    assert.equal(env.selections[0], button.closest('.template-card').querySelector('.template-card__message'));
    assert.equal(env.query('[data-friend-borrow-post-copy]').parentNode, env.query('[data-friend-borrow-tracking-home]'));
  } else {
    assert.match(feedback.textContent, /^Copied /);
    assert.equal(env.events.length, 1);
  }
});

test('legacy scoped status remains the fallback when optional local feedback is absent', async () => {
  const env = copyFixture();
  const button = env.query('[data-copy-template="short-ask"]');
  const local = button.closest('.template-card').querySelector('[data-copy-feedback]');
  local.parentNode.removeChild(local);
  await env.click('[data-copy-template="short-ask"]');
  assert.equal(env.query('[data-copy-status]').textContent, 'Copied Short ask.');
  for (const timer of env.timers) timer();
  assert.equal(env.query('[data-copy-status]').textContent, '');
});

function builderFixture(options = {}) {
  const env = pageRuntime(page, options);
  env.stages = []; env.senderIds = []; env.shares = [];
  env.window.location = new URL('https://you-owe-me.com/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/');
  Object.assign(env.context, model, {
    URL,
    Option: function(text, value) { const option = env.document.createElement('option'); option.textContent = text; option.value = value; return option; },
    markProposalSender(id) { env.senderIds.push(id); },
    trackProposal(stage) { env.stages.push(stage); },
  });
  if (options.share) env.window.navigator.share = async data => {
    env.shares.push(JSON.parse(JSON.stringify(data)));
    if (options.shareError) throw Object.assign(new Error('Share rejected'), { name: options.shareError });
  };
  env.run(sender.replace(/^import\s+\{[\s\S]*?\}\s+from\s+"[^"]+";\s*/gm, ''));
  env.fill = (overrides = {}) => {
    const values = { amount: '100.01', currency: 'USD', count: '3', cadence: 'monthly', 'first-date': '2027-01-31', ...overrides };
    for (const [name, value] of Object.entries(values)) env.edit(`#proposal-${name}`, value);
  };
  return env;
}

test('proposal preview and copied fragment preserve exact cents and dates; static templates never populate it', async () => {
  const env = builderFixture();
  assert.equal(env.query('#proposal-amount').value, '');
  assert.equal(env.query('[data-proposal-preview]').hidden, true);
  assert.equal(env.query('[data-proposal-builder]').hidden, false);
  env.fill();
  assert.equal(env.query('[data-proposal-total]').textContent, 'USD\u00a0100.01');
  assert.equal(env.query('[data-proposal-first-amount]').textContent, 'USD\u00a033.33');
  assert.equal(env.query('[data-proposal-last-amount]').textContent, 'USD\u00a033.35');
  assert.equal(env.query('[data-proposal-first]').textContent, 'January 31, 2027');
  assert.equal(env.query('[data-proposal-last]').textContent, 'March 31, 2027');
  await env.click('[data-proposal-copy]');
  const message = env.copied[0];
  const url = new URL(message.split('Here’s the plan: ')[1]);
  assert.equal(url.origin + url.pathname, 'https://you-owe-me.com/repayment-plan/');
  assert.equal(url.search, '');
  const plan = model.decodeProposal(url.hash.slice(3));
  assert.deepEqual(model.scheduleFor(plan).map(row => [row.date, row.amountMinor]), [
    ['2027-01-31', 3333], ['2027-02-28', 3333], ['2027-03-31', 3335],
  ]);
  assert.match(message, /^Could I borrow USD\s100\.01\? I could pay you back in 3 monthly payments starting January 31, 2027\. It’s okay if you can’t\./);
  assert.deepEqual(env.stages, ['link_copied']);
  assert.deepEqual(env.senderIds, [plan.id]);
  assert.equal(env.query('[data-proposal-status]').textContent, 'Message and link copied.');
  assert.deepEqual(env.events, []);
  assert.equal(Object.hasOwn(plan, 'accepted'), false);
  assert.equal(Object.hasOwn(plan, 'paid'), false);
});

test('invalid financial inputs focus their field without copying; one payment and JPY use truthful preview', async () => {
  const env = builderFixture();
  env.fill({ amount: '1.001' });
  assert.equal(env.query('[data-proposal-preview]').hidden, true);
  await env.click('[data-proposal-copy]');
  assert.equal(env.document.activeElement, env.query('#proposal-amount'));
  assert.equal(env.query('#proposal-amount-error').textContent, 'Enter an amount with up to two decimal places.');
  assert.deepEqual(env.copied, []); assert.deepEqual(env.stages, []);
  env.fill({ amount: '120', currency: 'JPY', count: '1' });
  assert.equal(env.query('[data-proposal-cadence]').hidden, true);
  assert.equal(env.query('[data-proposal-first-label]').textContent, 'Payment date');
  assert.equal(env.query('[data-proposal-last-row]').hidden, true);
  assert.equal(env.query('[data-proposal-first-amount]').hidden, true);
  await env.click('[data-proposal-copy]');
  assert.match(env.copied[0], /Could I borrow JPY\s120\? I could pay you back on January 31, 2027\./);
  env.edit('#proposal-amount', '120.5');
  await env.click('[data-proposal-copy]');
  assert.equal(env.query('#proposal-amount-error').textContent, 'Enter a whole amount for JPY.');
  assert.equal(env.query('#proposal-amount').getAttribute('aria-invalid'), 'true');
  assert.equal(env.copied.length, 1);
});

test('failed proposal copy selects a manual message; edits remove stale link and share cancellation reports no success', async () => {
  const env = builderFixture({ clipboardFails: true, share: true, shareError: 'AbortError' });
  env.fill();
  await env.click('[data-proposal-copy]');
  const manual = env.query('#proposal-message');
  assert.equal(env.query('[data-proposal-fallback]').hidden, false);
  assert.equal(env.document.activeElement, manual);
  assert.match(manual.value, /Here’s the plan: https:\/\/you-owe-me\.com\/repayment-plan\/#p=/);
  assert.equal(env.query('[data-proposal-status]').textContent, 'Copy the selected message and link manually.');
  assert.deepEqual(manual.selectionRange, [0, manual.value.length]);
  assert.deepEqual(env.stages, []);
  env.edit('#proposal-amount', '200');
  assert.equal(manual.value, '');
  assert.equal(env.query('[data-proposal-fallback]').hidden, true);
  await env.click('[data-proposal-share]');
  assert.equal(env.shares.length, 1);
  assert.deepEqual(Object.keys(env.shares[0]), ['text']);
  assert.match(env.shares[0].text, /^Could I borrow USD\s200\.00/);
  assert.equal(env.query('[data-proposal-status]').textContent, '');
  assert.deepEqual(env.stages, []);
  assert.deepEqual(env.events, []);
});

test('example record copies the complete visible breakdown and uses its own local feedback', async () => {
  const env = copyFixture();
  const button = env.query('[data-copy-text-target="friend-borrow-example-record"]');
  const card = button.closest('.friend-borrow-card');
  button.focus();
  await env.click('[data-copy-text-target="friend-borrow-example-record"]');
  assert.equal(env.copied[0], env.query('#friend-borrow-example-record').textContent.trim());
  assert.equal(card.querySelector('[data-copy-feedback]').textContent, 'Copied record.');
  assert.deepEqual(env.events, [{ type: eventName, detail: { copy_type: 'record', id: 'friend-borrow-example-record' } }]);
  assert.equal(env.document.activeElement, button);
  const prompt = env.query('[data-friend-borrow-post-copy]');
  assert.equal(card.parentNode.children[card.parentNode.children.indexOf(card) + 1], prompt);
  assert.equal(env.document.querySelectorAll('[data-friend-borrow-post-copy]').length, 1);
});

test('successful simulated native share has the unchanged message-only contract and fixed stage', async () => {
  const env = builderFixture({ share: true });
  env.fill();
  assert.equal(env.query('[data-proposal-share]').hidden, false);
  await env.click('[data-proposal-share]');
  assert.equal(env.shares.length, 1);
  assert.deepEqual(Object.keys(env.shares[0]), ['text']);
  assert.match(env.shares[0].text, /^Could I borrow USD\s100\.01/);
  assert.deepEqual(env.stages, ['link_shared']);
  assert.equal(env.query('[data-proposal-status]').textContent, 'Proposal shared.');
  assert.deepEqual(env.copied, []);
  assert.deepEqual(env.events, []);
});


test('rapid repeated copies restore the original label after successful, failed and mixed outcomes', async () => {
  for (const outcomes of [[true, true], [true, false], [false, true], [false, false]]) {
    const env = copyFixture();
    const button = env.query('[data-copy-template="short-ask"]');
    const original = button.textContent;
    for (const success of outcomes) {
      env.window.navigator.clipboard.writeText = async text => {
        if (!success) throw new Error('Clipboard denied');
        env.copied.push(text);
      };
      env.document.execCommand = () => false;
      await env.click('[data-copy-template="short-ask"]');
      assert.equal(button.textContent, success ? 'Copied' : 'Selected');
    }
    // Both requests finish before either feedback-reset timer runs.
    for (const timer of env.timers) timer();
    assert.equal(button.textContent, original, JSON.stringify(outcomes));
    assert.equal(button.closest('.template-card').querySelector('[data-copy-feedback]').textContent, '');
    assert.equal(env.events.length, outcomes.filter(Boolean).length);
    assert.equal(env.copied.length, outcomes.filter(Boolean).length);
  }
});

const top10=await import('../tests/helpers/reviewed-borrow-top10.mjs');
const {createHash}=await import('node:crypto');
const sha=v=>createHash('sha256').update(v).digest('hex');
test('borrow top10 exact review is path/hash/Buffer bound and rejects mutations and duplicates',async()=>{
 assert.equal(top10.base,'71a0e647b0ff71b39dab8b91c5146c8e32e89b8d');
 for(const review of top10.routeReviews){
  const current=projectSeoQueue(await readFile(new URL('../'+review.file,import.meta.url),'utf8'),review.file),before=top10.inverse(current,review.file);
  assert.equal(sha(current),review.after);assert.equal(sha(before),review.before);assert.notEqual(current,before);assert.equal(top10.inverse(before,review.file),before);assert.equal(top10.inverse(current,'unknown/'+review.file),current);assert.deepEqual(top10.inverse(Buffer.from(current),review.file),Buffer.from(before));
  for(const[now]of review.pairs){assert.ok(now);assert.notEqual(now,current);assert.equal(current.split(now).length,2);for(const pos of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos));assert.equal(top10.inverse(changed,review.file),changed);}const duplicate=current+now;assert.equal(top10.inverse(duplicate,review.file),duplicate);}
 }
});
test('borrow raw current metadata, FAQ, destinations and visible payloads stay protected independently',async()=>{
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
