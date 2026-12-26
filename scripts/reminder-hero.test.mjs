import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
import {normalizeReviewedRemindTop10Source} from '../tests/helpers/reviewed-remind-top10.mjs';
import {normalizeReviewedPoliteTextsReaderSource} from '../tests/helpers/reviewed-polite-texts-reader.mjs';
import {normalizeReviewedFrenchBorrowSmsSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {normalizeReviewedPoliteNoRepliesSource,normalizeReviewedBorrowHeroSource,normalizeReviewedReminderHeroSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
const read=file=>normalizeReviewedRemindTop10Source(projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base='87d4fdd45637b3b8004460abf7f0948ed53cca6e';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const file='blog/how-to-remind-someone-they-owe-you-money-politely/index.html',raw=read(file),doc=parseStaticPage(raw),parent=parseStaticPage(old(file)),attrs=n=>Object.fromEntries([...n.attributes]);
const admissions=JSON.parse(read('tests/fixtures/reminder-hero-reviewed-admissions.json'));
const heroText='Hey Alex, quick reminder about the $45 from dinner. Could you send it by Friday, or let me know what timing works?';
const checkText='Hey Alex, I may have missed it. Did you already send the $45 for dinner? If so, what day should I check?';
function runtime(options={}){const env=pageRuntime(raw,options);env.run(read('scripts/repayment-reminder-text-examples.js'));env.run(read('scripts/polite-reminder-post-copy.js'));return env;}

test('reminder hero exact inverses stay unique, parent-safe, path-bound and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'styles/polite-money-reminder-answer.css','content/content-registry.mjs','sitemap.xml'].sort());
 for(const[file,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedBorrowHeroSource(normalizeReviewedPoliteTextsReaderSource(read(file),file),file),parent=old(file);let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedReminderHeroSource(current,file),parent,file);assert.equal(normalizeReviewedReminderHeroSource(parent,file),parent,file+': parent');assert.equal(normalizeReviewedReminderHeroSource(normalizeReviewedReminderHeroSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedReminderHeroSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedReminderHeroSource(current,'unknown/'+file),current,file+': path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full chain');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedReminderHeroSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),normalizeReviewedSeoSource(parent,file),file);}assert.notEqual(normalizeReviewedReminderHeroSource(current+now,file),parent,file+': duplicate');}
 }
});

test('raw hero is the one clear-reminder card, with exact quote-free copy, helper and existing jumps',()=>{
 const doc=parseStaticPage(normalizeReviewedPoliteTextsReaderSource(raw,file));
 const hero=doc.querySelector('.polite-answer-hero'),card=hero.querySelector('[data-template-id="polite-clear-reminder"]');assert.ok(card);assert.equal(doc.querySelectorAll('[data-template-id="polite-clear-reminder"]').length,1);assert.equal(card.querySelector('h2').textContent,'A reminder you can send');assert.equal(card.getAttribute('data-tone'),'polite');assert.equal(card.getAttribute('data-category'),'clear');assert.equal(card.hasAttribute('data-post-copy-app-eligible'),true);
 const message=card.querySelector('.template-card__message');assert.equal(message.textContent,heroText);assert.equal(message.getAttribute('data-template'),heroText);assert.equal(card.querySelector('.template-card__best').textContent,'Change the name, amount and date before sending.');assert.equal(card.querySelector('button').textContent,'Copy text');assert.equal(card.querySelector('button').getAttribute('aria-label'),'Copy polite repayment reminder text');assert.equal(card.querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');assert.equal(card.querySelector('[data-copy-feedback]').hasAttribute('hidden'),false);
 assert.equal(hero.querySelector('.lt-heroBody').textContent,'To remind someone to pay you, mention the amount and what it was for. Use the agreed date or suggest one.');assert.ok(hero.querySelectorAll('a').some(a=>a.getAttribute('href')==='#polite-reminder-examples'));assert.ok(hero.querySelectorAll('a').some(a=>a.getAttribute('href')==='#promised-money'));assert.ok(hero.querySelector('a[href="/tools/polite-payback-reminder-generator/"]'));assert.doesNotMatch(hero.textContent,/Choose a message for your situation below/);
 for(const selector of ['title','h1'])assert.equal(doc.querySelector(selector).textContent,parent.querySelector(selector).textContent);for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(parent.querySelector(selector)));
 assert.deepEqual(doc.querySelectorAll('a[href]').map(attrs),parent.querySelectorAll('a[href]').map(attrs));assert.deepEqual(doc.querySelectorAll('script[src]').map(attrs),parent.querySelectorAll('script[src]').map(attrs));assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parent.querySelectorAll('link[rel="alternate"]').map(attrs));
});

test('raw distinct payment-check and partial messages preserve nine unique jobs and seven eligibility tags',()=>{
 const cards=doc.querySelectorAll('.template-card[data-template-id]');assert.equal(cards.length,9);assert.equal(new Set(cards.map(n=>n.getAttribute('data-template-id'))).size,9);assert.equal(cards.filter(n=>n.hasAttribute('data-post-copy-app-eligible')).length,7);
 const check=doc.querySelector('[data-template-id="check-payment-sent"]');assert.equal(check.querySelector('h3').textContent,'Not sure if they already paid?');assert.equal(check.getAttribute('data-tone'),'polite');assert.equal(check.getAttribute('data-category'),'payment-check');assert.equal(check.querySelector('blockquote').textContent,checkText);assert.equal(check.querySelector('blockquote').getAttribute('data-template'),checkText);assert.equal(check.querySelector('.template-card__best').textContent,'Check your records first. Ask before sending another payment request.');assert.equal(check.querySelector('button').getAttribute('data-copy-template'),'check-payment-sent');
 const partial=doc.querySelector('[data-template-id="partial-repayment-reminder"]');assert.equal(partial.querySelector('blockquote').textContent,'Thanks for sending $20. That leaves $25 of the $45 for dinner. When could you send the rest?');assert.equal(partial.querySelector('blockquote').getAttribute('data-template'),partial.querySelector('blockquote').textContent);for(const id of ['promised-help-check-in','promised-gift-timing'])assert.equal(doc.querySelector('[data-template-id="'+id+'"]').hasAttribute('data-post-copy-app-eligible'),false);
});

test('hero native/fallback success and failure use unchanged scripts, truthful feedback and one movable continuation',async()=>{
 for(const options of [{},{clipboardFails:true}]){
  const env=runtime(options),button=env.query('[data-copy-template="polite-clear-reminder"]'),card=env.query('[data-template-id="polite-clear-reminder"]'),prompt=env.query('[data-post-copy-app-prompt]');button.focus();await env.click('[data-copy-template="polite-clear-reminder"]');assert.equal(env.copied[0],heroText);assert.equal(env.document.activeElement,button);assert.equal(button.textContent,'Copied');assert.match(card.querySelector('[data-copy-feedback]').textContent,/Copied/);assert.equal(card.parentNode.children[card.parentNode.children.indexOf(card)+1],prompt);assert.equal(env.document.querySelectorAll('[data-post-copy-app-prompt]').length,1);assert.deepEqual(env.events.at(-1).detail,{page:'blog_how_to_remind_someone_they_owe_you_money_politely',template_id:'polite-clear-reminder',tone:'polite',category:'clear'});assert.ok(env.document.querySelectorAll('a').some(a=>a.getAttribute('href')==='#polite-reminder-examples'));assert.ok(env.document.querySelectorAll('a').some(a=>a.getAttribute('href')==='#promised-money'));
  await env.click('[data-copy-template="check-payment-sent"]');assert.equal(env.copied.at(-1),checkText);assert.equal(env.events.at(-1).detail.category,'payment-check');assert.equal(env.query('[data-post-copy-app-prompt]'),prompt);
  await env.click('[data-copy-template="promised-gift-timing"]');assert.equal(prompt.parentNode,env.query('[data-reminder-tracking-home]'));
 }
 const failure=runtime({clipboardFails:true,fallbackFails:true}),home=failure.query('[data-reminder-tracking-home]');await failure.click('[data-copy-template="polite-clear-reminder"]');assert.equal(failure.events.length,0);assert.equal(failure.query('[data-post-copy-app-prompt]').parentNode,home);assert.match(failure.query('[data-template-id="polite-clear-reminder"]').querySelector('[data-copy-feedback]').textContent,/Copy did not work.*copy it manually/);
});

test('raw partial-payment app explanation, hooks, local badges and owning dates match the accepted scope',()=>{
 const raw=normalizeReviewedPoliteTextsReaderSource(read(file),file),doc=parseStaticPage(raw);
 const prompt=doc.querySelector('[data-post-copy-app-prompt]');assert.equal(prompt.querySelector('h3').textContent,'What if they pay in parts?');assert.equal(prompt.querySelector('.polite-reminder-post-copy__message').textContent,'Log $45 for dinner and $20 received in You Owe Me on iPhone or iPad. See the $25 left, set a private reminder or review a draft based on that balance before sending it.');assert.equal(prompt.querySelector('.polite-reminder-post-copy__boundary').textContent,'Start a new record. The app doesn’t import your text.');assert.equal(prompt.querySelector('.polite-reminder-post-copy__price'),null);assert.equal(doc.querySelectorAll('[data-post-copy-app-prompt]').length,1);for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(doc.querySelectorAll(selector).map(attrs),parent.querySelectorAll(selector).map(attrs));
 const badges=doc.querySelectorAll('img').filter(n=>n.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(badges.length,2);for(const image of badges){assert.equal(image.getAttribute('width'),'120');assert.equal(image.getAttribute('height'),'40');}assert.equal(createHash('sha256').update(readFileSync(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');assert.doesNotMatch(raw,/tools\.applemediaservices\.com\/api\/badges/);
 assert.match(raw,/"dateModified": "2026-12-12"/);assert.match(raw,/article:modified_time" content="2026-12-12T00:00:00\+07:00"/);assert.match(raw,/Updated <time datetime="2026-12-12">December 12, 2026/);assert.match(raw,/polite-money-reminder-answer\.css\?v=reminder20261212-1/);assert.equal(renderLocaleHtml(raw,'/blog/how-to-remind-someone-they-owe-you-money-politely/','en'),raw);
});

test('English-only appended styling keeps manual selection, visible live feedback and high-contrast touch/keyboard states',()=>{
 const css=normalizeReviewedPoliteNoRepliesSource(read('styles/polite-money-reminder-answer.css'),'styles/polite-money-reminder-answer.css'),before=old('styles/polite-money-reminder-answer.css');assert.ok(css.startsWith(before));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');for(const rule of added.matchAll(/([^{}]+)\{([^{}]*)\}/g))for(const selector of rule[1].split(/,\s*\n/))assert.ok(selector.trim().startsWith('html.polite-reminder-document[lang="en"]'),selector);
 assert.match(added,/user-select: text/);assert.match(added,/min-height: 44px/);assert.match(added,/\.copy-button:is\(:hover, :active, :focus-visible\)\s*\{\s*color: #18212b !important/);assert.match(added,/outline: 3px solid #355428/);assert.match(added,/background: #afe780/);assert.match(added,/font-size: max\(14px, \.95rem\)/);assert.doesNotMatch(added,/\[data-copy-feedback\][^{]*\{[^}]*display:\s*none/);assert.match(raw,/<noscript><style>body\.polite-reminder-answer-page \[data-copy-template\]\{display:none\}<\/style>/);assert.match(raw,/Select a message and copy it manually/);
 for(const file of ['scripts/repayment-reminder-text-examples.js','scripts/polite-reminder-post-copy.js','scripts/analytics.js','content/site-locales.mjs'])assert.equal(file==='content/site-locales.mjs'?normalizeReviewedFrenchBorrowSmsSource(read(file),file):read(file),old(file));
});

// 043 checks the actual reader independently from every historical inverse above.
const readerReview=await import('../tests/helpers/reviewed-polite-texts-reader.mjs');
const readerOriginal=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'});
const readerScripts=Object.fromEntries([...readerOriginal.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1].split('?')[0].slice(1)).filter(f=>!f.startsWith('assets/js/')).map(f=>[f,read(f)]));
const readerOriginalScripts=Object.fromEntries(Object.keys(readerScripts).map(f=>[f,execFileSync('git',['show','9f9ffa29:'+f],{encoding:'utf8'})]));
const verifyActive=(html=raw,scripts=readerScripts)=>readerReview.assertPoliteTextsReaderSemantics(html,readerOriginal,scripts,readerOriginalScripts);
test('043 active reader retains every original word, nine messages, seven eligible copies, metadata, QR, scripts and actions',()=>{
 const r=readerReview.politeTextsReaderReview,sha=s=>createHash('sha256').update(s).digest('hex');
 assert.equal(sha(raw),r.after);assert.equal(sha(readerOriginal),r.before);assert.equal(sha(read(r.cssFile)),r.css);verifyActive();
 assert.equal(renderLocaleHtml(raw,'/blog/how-to-remind-someone-they-owe-you-money-politely/','en'),raw,'raw active English renderer is idempotent');
 const css=read(r.cssFile);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/\.pr-message-scene\{display:contents\}/);assert.match(css,/grid-column:1\/-1;grid-row:2/);assert.match(css,/order:3/);assert.match(css,/user-select:text/);assert.doesNotMatch(css,/@import|https?:|overflow-x:hidden/);
});
test('043 inverse is exact, eight-fragment unique, path/hash-bound, Buffer-safe and leaves all mutations observable',()=>{
 const {politeTextsReaderReview:r,politeTextsReaderFragments:pairs,normalizeReviewedPoliteTextsReaderSource:n}=readerReview;
 assert.equal(n(raw,file),readerOriginal);assert.deepEqual(n(Buffer.from(raw),file),Buffer.from(readerOriginal));assert.equal(n(readerOriginal,file),readerOriginal);assert.equal(n(n(raw,file),file),readerOriginal);assert.equal(n(raw,'other/'+file),raw);assert.equal(pairs.length,8);
 for(const[now]of pairs){assert.equal(raw.split(now).length,2);for(const position of[0,Math.floor(now.length/2),now.length]){const changed=raw.replace(now,()=>now.slice(0,position)+'<!-- UNREVIEWED -->'+now.slice(position));assert.equal(n(changed,file),changed)}for(const changed of[raw.replace(now,''),raw.replace(now,now+now)])assert.equal(n(changed,file),changed)}
 const changed=raw+'<!-- unrelated -->';assert.equal(n(changed,file),changed);
});
test('043 active semantic guards reject independent copy, hook, destination, metadata, QR, date and script mutations',()=>{
 verifyActive();
 const mutations=[['about the $45 from dinner. Could you send it by Friday','about the $46 from dinner. Could you send it by Friday'],['data-tone="polite" data-category="clear"','data-tone="firm" data-category="clear"'],['data-copy-page="blog_how_to_remind_someone_they_owe_you_money_politely"','data-copy-page="wrong"'],['data-copy-template="friendly-reminder"','data-copy-template="wrong"'],['ct=website_cta','ct=wrong'],['hreflang="fr"','hreflang="xx"'],['"datePublished": "2026-05-17"','"datePublished": "2026-05-18"'],['/images/shared/iphone-handoff/money-owed.png','/images/shared/iphone-handoff/wrong.png'],['datetime="2026-12-12"','datetime="2026-12-13"'],['aria-live="polite" data-copy-feedback','aria-live="off" data-copy-feedback'],['src="/scripts/polite-reminder-post-copy.js?v=editorial20261130-2"','src="/scripts/wrong.js"'],['src="/assets/home/objects/pizza.webp"','src="/assets/home/objects/wrong.webp"']];
 for(const[from,to]of mutations){assert.ok(raw.includes(from),from);assert.throws(()=>verifyActive(raw.replace(from,to)),from)}
 const f=Object.keys(readerScripts)[0];assert.throws(()=>verifyActive(raw,{...readerScripts,[f]:readerScripts[f]+'/* altered */'}));
});
