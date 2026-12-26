import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {
  normalizeReviewedRepeatedBorrowingReaderSource, assertRepeatedBorrowingReader,
  repeatedBorrowingReaderReview, repeatedBorrowingReaderFragments,
} from '../tests/helpers/reviewed-repeated-borrowing-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedRunningBalanceOpeningSource,normalizeReviewedRepeatBorrowingOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
const base='dc8ef1a2f8c6168615ba37a92b6a26574d7a8d94',file='blog/how-to-handle-a-friend-who-keeps-borrowing-money/index.html',cssFile='styles/friend-keeps-borrowing-money.css',jsFile='scripts/repayment-reminder-text-examples.js',route='/blog/how-to-handle-a-friend-who-keeps-borrowing-money/';
const read=f=>normalizeReviewedRepeatedBorrowingReaderSource(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024}),html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries(n.attributes);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');},serialize=n=>({tag:n.tagName,attrs:attrs(n),text:n._text,children:n.children.map(serialize)});
// Editorial revision, 2026-12-12. These expectations are independent of the page DOM.
const payloads={
 'friend-stop-pattern':"I care about you, but I'm going to stop lending money. Please don't ask me for another loan.",
 'friend-all-purpose-script':"I can't lend more. Can we compare notes on what I've lent you and what you've paid back so far?",
 'friend-still-owes':"Thanks for paying some of it back. I have [amount] left in my notes. Does that match yours?",
 'friend-small-repeated':"I know you always pay me back. I'm still going to stop lending, even for small amounts.",
 'friend-cannot-afford':"I can't fit a loan into my budget. I hope you understand.",
 'friend-help-without-money':"I can't lend money, but I can sit down with you and look at the bill if you'd like.",
 'friend-repayment-plan':"Could you tell me how much you can pay back next and what date would work for you?",
 'friend-one-last-time':"I can lend you [amount] this once if you can pay it back by [date]. Would that work for you?"
};
const flush=async()=>{for(let i=0;i<14;i++)await Promise.resolve();};
function runtime(options={}){const e=pageRuntime(html,options);e.run(read(jsFile));return e;}

test('repeat-borrowing opening exact inverses retain unique source, original bytes and all historical mutation guards',()=>assertExactReviewedInverses({files:[file,cssFile,'content/content-registry.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/repeat-borrowing-opening-reviewed-admissions.json')),readSource:read,readBase:old,normalize:normalizeReviewedRepeatBorrowingOpeningSource,normalizeAll:normalizeReviewedSeoSource,prepareCurrent:normalizeReviewedRunningBalanceOpeningSource}));

test('growing search identity remains exact while descriptions, dates and visible FAQ agree with the new answer',()=>{
 for(const selector of ['title','h1'])assert.equal(text(doc.querySelector(selector)),text(before.querySelector(selector)));for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]','link[rel="canonical"]','meta[property="og:image"]','meta[name="twitter:image"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(before.querySelector(selector)),selector);
 const description='If a friend keeps asking to borrow money, use a short text to say no, respond to pressure, or ask about an earlier loan. See what still counts toward the balance.';for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'],article=graph.find(n=>n['@type']==='BlogPosting'),faq=graph.find(n=>n['@type']==='FAQPage');assert.equal(article.description,description);assert.equal(article.datePublished,'2026-07-07');assert.equal(article.dateModified,'2026-12-12');assert.equal(doc.querySelector('meta[property="article:modified_time"]').getAttribute('content'),'2026-12-12T00:00:00+07:00');assert.deepEqual(doc.querySelector('.lt-pageMeta').querySelectorAll('time').map(n=>n.getAttribute('datetime')),['2026-07-07','2026-12-12']);assert.equal(contentRegistry.find(n=>n.url===route).updated,'2026-12-12');
 assert.deepEqual(faq.mainEntity.map(n=>[n.name,n.acceptedAnswer.text]),doc.querySelectorAll('.faq-list details').map(n=>[text(n.querySelector('summary')),text(n.querySelector('p'))]));assert.ok(faq.mainEntity.find(n=>n.name.startsWith('How do I say no')).acceptedAnswer.text.includes(payloads['friend-stop-pattern']));assert.match(faq.mainEntity.find(n=>n.name.startsWith('What if my friend still')).acceptedAnswer.text,/\$65.*new \$50 request is not part/);assert.match(faq.mainEntity.find(n=>n.name.startsWith('Should I lend')).acceptedAnswer.text,/You can say no even if they eventually repay you/);assert.doesNotMatch(faq.mainEntity.map(n=>n.acceptedAnswer.text).join('\n'),/Only if you can honestly afford the delay|[;:]/);
});

test('eight revised authored payloads and all measured jobs keep exact visible/source text with accessible headings and local feedback',()=>{
 assert.equal(doc.querySelectorAll('[data-template-id]').length,8);assert.equal(doc.querySelectorAll('[data-copy-template]').length,8);const ids=doc.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);for(const node of before.querySelectorAll('[id]'))assert.ok(doc.querySelector('[id="'+node.id+'"]'),node.id);
 for(const [id,expected] of Object.entries(payloads)){const card=doc.querySelector('[data-template-id="'+id+'"]'),was=before.querySelector('[data-template-id="'+id+'"]'),message=card.querySelector('.template-card__message');assert.equal(message.textContent,expected);assert.equal(message.getAttribute('data-template'),expected);assert.doesNotMatch(expected,/[‘’“”]/);for(const key of ['data-template-id','data-tone','data-category','data-filters'])assert.equal(card.getAttribute(key),was.getAttribute(key));assert.deepEqual(attrs(card.querySelector('[data-copy-template]')),attrs(was.querySelector('[data-copy-template]')));assert.equal(card.closest('[data-copy-page]').getAttribute('data-copy-page'),'friend_keeps_borrowing_money');assert.equal(card.querySelector('h3'),null);if(id==='friend-stop-pattern')assert.ok(card.querySelector('h2'));else {const heading=card.querySelector('[role="heading"]');assert.equal(heading.getAttribute('aria-level'),'3');assert.ok(text(heading));}const status=card.querySelector('[data-copy-feedback]');assert.equal(status.getAttribute('role'),'status');assert.equal(status.getAttribute('aria-live'),'polite');}
 const hero=doc.querySelector('.friend-borrowing-hero');assert.ok(hero.querySelector('[data-template-id="friend-stop-pattern"]'));assert.equal(hero.querySelector('img'),null);assert.ok(html.indexOf('data-template-id="friend-stop-pattern"')<html.indexOf('class="friend-quick-links"'));assert.match(text(hero.querySelector('.lt-heroBody')),/stop lending even if your friend always pays you back/);const choices=hero.querySelector('.friend-quick-links').querySelectorAll('a').map(n=>n.getAttribute('href'));assert.deepEqual(choices,['#old-balance-checklist-title','#friend-borrowing-scripts','#friend-borrowing-pushback']);assert.equal(doc.querySelector('#friend-borrowing-scripts').querySelectorAll('[data-template-id]').length,6);
});

test('old balance distinguishes the two actual loans, two repayments, gift disagreement and an unmade request without blocking Store',()=>{
 const section=doc.querySelector('#old-balance'),lead=section.querySelectorAll('p').filter(n=>n.closest('details')===null).map(text).join(' ');assert.match(lead,/paid \$45 for groceries and lent \$30 for gas.*agreed to pay back both amounts.*returned \$10/);assert.match(lead,/\$45 \+ \$30 − \$10 = \$65 still owed/);assert.match(lead,/ask for another \$50.*Until you lend it.*request changes nothing/);assert.match(lead,/If either of you thought the money was a gift/);assert.equal(45+30-10,65);assert.equal(65-20,45);
 const table=doc.querySelector('.friend-ledger-table');assert.deepEqual(serialize(table),serialize(before.querySelector('.friend-ledger-table')));assert.ok(table.closest('details'));assert.equal(section.querySelector('[data-template-id="friend-still-owes"]').closest('details'),null);assert.equal(section.querySelector('.friend-editorial-product-copy').closest('details'),null);assert.match(text(section.querySelector('.friend-script-hint')),/Example/);const app=section.querySelector('.friend-editorial-product-copy');assert.match(text(app),/enter the two loans and both repayments, then set a reminder for yourself/);assert.match(text(app),/Nothing transfers from this page\. You handle payments separately\. Your friend doesn't need the app/);assert.match(text(app),/iPhone and iPad\./);assert.match(text(doc.querySelector('.friend-no-app')),/every loan is repaid.*do not need a tracking app/);
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.deepEqual(stores(doc).map(attrs),stores(before).map(attrs));for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(doc.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));assert.deepEqual(serialize(doc.querySelector('.best-next-step')),serialize(before.querySelector('.best-next-step')));assert.ok(doc.querySelectorAll('a').find(n=>n.getAttribute('href')==='https://www.moneyhelper.org.uk/en/family-and-care/talk-money/talking-with-friends-about-money'));
});

test('one shared controller and analytics graph remain exact, no-JS stays readable and local CSS preserves keyboard/min-width scope',()=>{
 for(const f of [jsFile,'scripts/analytics.js','scripts/iphone-handoff.mjs','scripts/iphone-handoff-analytics-bridge.mjs'])assert.equal(read(f),old(f),f);assert.match(html,/<noscript><style>[^<]*\[data-copy-template\][^<]*display:none!important/);assert.match(html,/<noscript>\s*<p class="friend-copy-note">Select the text to copy it manually\.<\/p>\s*<\/noscript>/);assert.equal(doc.querySelector('meta[name="viewport"]').getAttribute('content'),'width=device-width, initial-scale=1');assert.match(html,/friend-keeps-borrowing-money\.css\?v=opening20261212-1/);
 const css=read(cssFile);assert.ok(css.startsWith(old(cssFile)));const added=css.slice(old(cssFile).length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*[+-]/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html.repeat-borrowing-editorial-document[lang="en"] body.friend-borrowing-page')||selector==='html.repeat-borrowing-editorial-document[lang="en"]:has(> body.friend-borrowing-page)',selector);}const root=added.match(/html\.repeat-borrowing-editorial-document\[lang="en"\]:has\(> body\.friend-borrowing-page\) \{([^{}]*)\}/);assert.ok(root);assert.equal(root[1].trim(),'min-width: 0;');assert.match(added,/@media \(max-width: 480px\)/);assert.doesNotMatch(added,/overflow(?:-x|-y)?\s*:\s*(?:hidden|clip)/);assert.match(added,/\.friend-quick-links a:focus-visible/);
});

for(const scenario of ['api','fallback','denied','pending'])test('all eight current refusal/old-balance scripts copy exactly and retain fixed metadata through '+scenario,async()=>{
 const e=runtime({clipboardFails:['fallback','denied'].includes(scenario),fallbackFails:scenario==='denied'});
 for(const [id,expected] of Object.entries(payloads)){const selector='[data-copy-template="'+id+'"]',button=e.query(selector),card=button.closest('.template-card'),feedback=card.querySelector('[data-copy-feedback]');button.focus();const events=e.events.length,copies=e.copied.length;let release;if(scenario==='pending')e.context.navigator.clipboard.writeText=value=>new Promise(resolve=>{release=()=>{e.copied.push(value);resolve();};});await e.click(selector);if(scenario==='pending'){assert.equal(e.events.length,events);release();await flush();}assert.equal(e.document.activeElement,button);
  if(scenario==='denied'){assert.equal(e.copied.length,copies);assert.equal(e.events.length,events);assert.equal(button.textContent,'Copy text');assert.match(feedback.textContent,/Copy did not work.*copy it manually/);}else{assert.equal(e.copied.at(-1),expected);assert.equal(e.copied.length,copies+1);assert.equal(button.textContent,'Copied');assert.equal(feedback.textContent,'Copied message.');assert.equal(e.events.length,events+1);assert.deepEqual(e.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'friend_keeps_borrowing_money',template_id:id,tone:card.getAttribute('data-tone'),category:card.getAttribute('data-category')}});e.timers.at(-1)();assert.equal(button.textContent,'Copy text');assert.equal(feedback.textContent,'');}assert.equal(e.document.querySelectorAll('textarea').length,0);
 }
});

test('older pending denial cannot fallback, steal focus or announce a previous script after a newer successful Copy',async()=>{
 const e=runtime();let reject;e.context.navigator.clipboard.writeText=()=>new Promise((_,no)=>{reject=no;});await e.click('[data-copy-template="friend-stop-pattern"]');e.context.navigator.clipboard.writeText=async value=>{e.copied.push(value);};const button=e.query('[data-copy-template="friend-still-owes"]');button.focus();await e.click('[data-copy-template="friend-still-owes"]');let attempts=0;e.document.execCommand=()=>{attempts++;return true;};reject(Error('older denied'));await flush();assert.equal(attempts,0);assert.equal(e.document.activeElement,button);assert.deepEqual(e.copied,[payloads['friend-still-owes']]);assert.equal(e.events.length,1);assert.equal(e.events[0].detail.template_id,'friend-still-owes');assert.equal(button.closest('.template-card').querySelector('[data-copy-feedback]').textContent,'Copied message.');
});

// Reader review 074. Historical tests above still read the exact reviewed 9f
// representation; these tests deliberately execute the actual current page.
const active074 = readStoreAgeParent(new URL('../' + file, import.meta.url), 'utf8');
const activeCss074 = readStoreAgeParent(new URL('../styles/reader-repeated-borrowing.css', import.meta.url), 'utf8');
const source074 = execFileSync('git', ['show', '9f9ffa29:' + file], {encoding: 'utf8'});
const ui074 = readStoreAgeParent(new URL('../scripts/reader-repeated-borrowing.js', import.meta.url), 'utf8');
const controller074 = readStoreAgeParent(new URL('../scripts/repayment-reminder-text-examples.js', import.meta.url), 'utf8');
const digest074 = source => createHash074('sha256').update(source).digest('hex');
import {createHash as createHash074} from 'node:crypto';

function assertActive074(source = active074, css = activeCss074) {
  assertRepeatedBorrowingReader(source, css, source074);
}

test('074 actual reader preserves all source blocks, metadata, copy jobs, table associations, QR and separate request', () => {
  assert.equal(digest074(active074), repeatedBorrowingReaderReview.after);
  assert.equal(digest074(activeCss074), repeatedBorrowingReaderReview.css);
  assert.equal(digest074(ui074), repeatedBorrowingReaderReview.ui);
  assert.equal(digest074(controller074), '6b70a81912b99e0b812efaedff05508deaa3d155722b1057660f64e0ed23deb0');
  assertActive074();
});

test('074 live assertions reject each15cell, each4Store target, each8message and new display/history/UI mutations without a page-hash shortcut', () => {
  assertActive074();
  const replaceAt = (match, replacement) => active074.slice(0, match.index)
    + replacement + active074.slice(match.index + match[0].length);
  const cells = [...active074.matchAll(/<(?:th|td)\b[^>]*>[\s\S]*?<\/(?:th|td)>/g)];
  assert.equal(cells.length, 15);
  for (const match of cells) {
    assert.throws(() => assertActive074(replaceAt(match, match[0].replace('>', '>Changed '))), String(match.index));
  }
  const stores = [...active074.matchAll(/ppid=0ad25f49-9026-4d8b-99ea-9581a98702db/g)];
  assert.equal(stores.length, 4);
  for (const match of stores) assert.throws(() => assertActive074(replaceAt(match, 'ppid=WRONG')), String(match.index));
  const messages = [...active074.matchAll(/<blockquote\b[^>]*class="template-card__message"[^>]*>[\s\S]*?<\/blockquote>/g)];
  assert.equal(messages.length, 8);
  for (const match of messages) {
    assert.throws(() => assertActive074(replaceAt(match, match[0].replace('>', '>Changed '))), String(match.index));
  }
  const probes = [
    ['<title>', '<title>Changed '],
    ['headers="repeat-borrowing-col-1"', 'headers="wrong"'],
    ['data-label="Open on this item"', 'data-label="Wrong"'],
    ['<span>June 3</span>', '<span>July 3</span>'],
    ['<strong>−$10</strong>', '<strong>−$11</strong>'],
    ['<span>Still owed</span><strong>$65</strong>', '<span>Still owed</span><strong>$115</strong>'],
    ['<span>July 2 — new request</span><strong>$50</strong>', '<span>July 2 — new request</span><strong>$65</strong>'],
    ['Borrow<wbr>ing', 'Borrowing<wbr>'],
    ['data-iphone-handoff-replaces="friend-borrowing-primary-download"', 'data-iphone-handoff-replaces="wrong"'],
    ['datetime="2026-12-12"', 'datetime="2026-12-13"'],
    ['data-track-location="friend_borrowing_final_app_store_cta"', 'data-track-location="wrong"'],
    ['<script src="/scripts/reader-repeated-borrowing.js"></script>', ''],
    ['<script src="/scripts/reader-article-feedback.js"></script>', ''],
  ];
  for (const [from, to] of probes) {
    assert.ok(active074.includes(from), from);
    assert.throws(() => assertActive074(active074.replace(from, to)), from);
  }
  for (const [from, to] of [
    ['max-width:35em', 'max-width:5em'],
    ['min-width:1100px', 'min-width:0px'],
    ['hyphens:manual', 'hyphens:auto'],
    ['inline-size:max-content;max-inline-size:100%', 'inline-size:5px;max-inline-size:100%'],
    ['scroll-margin-block:16px', 'scroll-margin-block:0'],
    ['background:#e6f8ef', 'background:#000'],
    ['.reader-repeated-borrowing .template-card{', '.wrong .template-card{'],
  ]) {
    assert.ok(activeCss074.includes(from), from);
    assert.throws(() => assertActive074(active074, activeCss074.replace(from, to)), from);
  }
});

test('074 reviewed inverse is exact and path-scoped; changed bytes and duplicate literal fragments remain visible', () => {
  assert.equal(normalizeReviewedRepeatedBorrowingReaderSource(active074, file), source074);
  assert.equal(normalizeReviewedRepeatedBorrowingReaderSource(Buffer.from(active074), file).toString(), source074);
  assert.equal(normalizeReviewedRepeatedBorrowingReaderSource(active074, 'another/index.html'), active074);
  for (const [fragment] of repeatedBorrowingReaderFragments) {
    assert.equal(active074.split(fragment).length, 2);
    const altered = active074.replace(fragment, fragment + '\nUNREVIEWED\n');
    assert.equal(normalizeReviewedRepeatedBorrowingReaderSource(altered, file), altered);
    assert.notEqual(altered, source074);
    assert.equal(normalizeReviewedRepeatedBorrowingReaderSource(active074 + fragment, file), active074 + fragment);
  }
});

function touchFocusRuntime074(script = ui074) {
  const runtime = pageRuntime(active074);
  runtime.run(script);
  const cardA = runtime.query('#friend-stop-pattern');
  const cardB = runtime.query('#friend-one-last-time');
  const buttonA = cardA.querySelector('[data-copy-template]');
  const buttonB = cardB.querySelector('[data-copy-template]');
  return {runtime, cardA, cardB, buttonA, buttonB};
}

async function checkTouchFocus074(script) {
  const {runtime, cardA, cardB, buttonA, buttonB} = touchFocusRuntime074(script);
  for (const [focused, expected] of [
    [cardA, buttonA], [cardB, cardB], [buttonB, buttonB], [runtime.document.body, runtime.document.body],
  ]) {
    runtime.document.activeElement = focused;
    await runtime.click('[data-copy-template="friend-stop-pattern"]');
    assert.equal(runtime.document.activeElement, expected, 'only current article focus changes');
  }
  assert.equal(runtime.timers.length, 0);
  assert.equal(runtime.scrolls.length, 0);
  assert.equal(runtime.events.length, 0);
  assert.equal(runtime.copied.length, 0);
}

test('074 touch focus guard executes only for the current source card, with no timers, scrolling, data or event side effects', async () => {
  await checkTouchFocus074(ui074);
  await assert.rejects(() => checkTouchFocus074(ui074.replace('document.activeElement === card', 'document.activeElement !== card')));
  await assert.rejects(() => checkTouchFocus074(ui074.replace('button.focus({preventScroll: true});', '{}')));
  const runtime = pageRuntime(active074.replace('reader-page article reader-repeated-borrowing', 'reader-page article another-page'));
  runtime.run(ui074);
  const card = runtime.query('#friend-stop-pattern');
  runtime.document.activeElement = card;
  await runtime.click('[data-copy-template="friend-stop-pattern"]');
  assert.equal(runtime.document.activeElement, card, 'no opt-in, no focus correction');
});

test('074 actual current eight copy jobs keep exact source payloads/events and visible local feedback on success and failure', async () => {
  const expected = parseStaticPage(source074).querySelectorAll('[data-template-id]');
  for (const denied of [false, true]) {
    const runtime = pageRuntime(active074, {clipboardFails: denied, fallbackFails: denied});
    runtime.run(ui074);
    runtime.run(controller074);
    for (const was of expected) {
      const id = was.getAttribute('data-template-id');
      const card = runtime.query('[data-template-id="' + id + '"]');
      const button = card.querySelector('[data-copy-template]');
      runtime.document.activeElement = card;
      await runtime.click('[data-copy-template="' + id + '"]');
      assert.equal(runtime.document.activeElement, button);
      assert.equal(runtime.document.querySelectorAll('textarea').length, 0);
      if (denied) {
        assert.equal(card.querySelector('[data-copy-feedback]').textContent,
          'Copy did not work. Select the message text and copy it manually.');
        assert.equal(runtime.events.length, 0);
      } else {
        assert.equal(runtime.copied.at(-1), was.querySelector('.template-card__message').textContent.trim());
        assert.equal(card.querySelector('[data-copy-feedback]').textContent, 'Copied message.');
        assert.deepEqual(runtime.events.at(-1), {
          type: 'youoweme:tool-template-copy',
          detail: {
            page: 'friend_keeps_borrowing_money', template_id: id,
            tone: was.getAttribute('data-tone'), category: was.getAttribute('data-category'),
          },
        });
      }
    }
  }
});
