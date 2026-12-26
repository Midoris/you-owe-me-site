import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["content/content-registry.mjs", "content/site-locales.mjs"]);
import { normalizeReviewedReminderJaReaderSource as restoreReminderReader } from '../tests/helpers/reviewed-reminder-ja-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["content/site-locales.mjs","ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedRepeatBorrowingOpeningSource,normalizeReviewedJapaneseReminderOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
const base='1308576faa3713537e4576a2cdae882cff500424',file='ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html',cssFile='styles/repayment-ja.css',jsFile='scripts/repayment-ja.js',route='/ja/blog/how-to-remind-someone-they-owe-you-money-politely/';
const read=f=>readHistorical(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024}),html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries(n.attributes);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');},serialize=n=>({tag:n.tagName,attrs:attrs(n),text:n._text,children:n.children.map(serialize)}),revision=JSON.parse(read('tests/fixtures/japanese-reminder-opening-copy.json')),records=[...revision.messages,{template:'ja_repayment_record',tone:'neutral',payload:revision.record}];
function runtime(options={}){
 const e=pageRuntime(readCurrentSource(file),options),remove=n=>{n.remove=()=>n.parentNode?.removeChild(n);return n;};e.document.querySelectorAll('*').forEach(remove);const create=e.document.createElement;e.document.createElement=tag=>remove(create(tag));e.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>e.selections.at(-1)?.textContent.trim()||''});e.run(read(jsFile));return e;
}

test('Japanese LINE revision exact inverses retain unique fragments and all historical source/mutation guarantees',()=>assertExactReviewedInverses({files:[file,cssFile,'content/site-locales.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/japanese-reminder-opening-reviewed-admissions.json')),readSource:f=>restoreReminderReader(read(f),f),readBase:old,prepareCurrent:normalizeReviewedRepeatBorrowingOpeningSource,normalize:normalizeReviewedJapaneseReminderOpeningSource,normalizeAll:normalizeReviewedSeoSource}));

test('Japanese search identity, published/modified dates, live FAQ and localized metadata agree with the revised answer',()=>{
 const title='友達に貸したお金を返してもらう言い方｜LINEの例文10選 | You Owe Me',h1='友達に貸したお金を返してもらう言い方',description='友達にお金を返してほしいとき、LINEでどう伝える？初めてのお願い、立て替え、約束の日を過ぎたとき、一部だけ返してもらったときなど、状況別にコピーできる例文10選。返済後の残額の計算例も紹介します。';assert.equal(text(doc.querySelector('title')),title);assert.equal(text(doc.querySelector('h1')),h1);for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),title);for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'],article=graph.find(n=>n['@type']==='Article'),faq=graph.find(n=>n['@type']==='FAQPage');assert.equal(article.headline,h1);assert.equal(article.description,description);assert.equal(article.datePublished,'2026-11-05');assert.equal(article.dateModified,'2026-12-12');assert.equal(doc.querySelector('meta[property="article:published_time"]').getAttribute('content'),'2026-11-05');assert.equal(doc.querySelector('meta[property="article:modified_time"]').getAttribute('content'),'2026-12-12');assert.deepEqual(doc.querySelector('.repayment-ja-byline').querySelectorAll('time').map(n=>n.getAttribute('datetime')),['2026-11-05','2026-12-12']);assert.deepEqual(faq.mainEntity.map(n=>[n.name,n.acceptedAnswer.text]),doc.querySelectorAll('.repayment-ja-faq details').map(n=>[text(n.querySelector('summary')),text(n.querySelector('p'))]));assert.ok(faq.mainEntity[0].acceptedAnswer.text.includes(revision.messages[0].payload));assert.match(faq.mainEntity[1].acceptedAnswer.text,/12,000円.*4,000円.*3,000円.*5,000円/);assert.match(faq.mainEntity.at(-1).acceptedAnswer.text,/自分でコピー.*LINE.*アプリの外/);assert.equal(contentRegistry.find(n=>n.url===route).updated,'2026-12-12');assert.equal(renderLocaleHtml(html,'/blog/how-to-remind-someone-they-owe-you-money-politely/','ja'),html);assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),before.querySelectorAll('link[rel="alternate"]').map(attrs));
});

test('real first Copy precedes mobile quick choices and all ten situations stay available before the app without hidden later cards',()=>{
 assert.equal(doc.querySelectorAll('.template-card').length,10);assert.equal(doc.querySelectorAll('[data-copy-template]').length,11);const ids=doc.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);for(const n of before.querySelectorAll('[id]'))assert.ok(doc.querySelector('[id="'+n.id+'"]'),n.id);
 const first=doc.querySelector('#message-1');assert.ok(first.closest('.repayment-ja-hero'));assert.equal(first.closest('.repayment-ja-visual'),null);const hero=first.parentNode.children.filter(n=>n.tagName!=='#text');assert.deepEqual(hero.map(n=>n.id||n.className),['repayment-ja-hero-copy','message-1','repayment-ja-quick-links']);assert.equal(doc.querySelectorAll('.repayment-ja-visual').length,0);assert.equal(doc.querySelectorAll('.repayment-ja-number').length,0);
 const choices=doc.querySelector('#messages');for(let i=1;i<=10;i++){const card=doc.querySelector('#message-'+i);assert.ok(card);assert.equal(card.closest('details'),null);assert.ok(choices.querySelectorAll('a').find(a=>a.getAttribute('href')==='#message-'+i));assert.equal(card.getAttribute('tabindex'),'-1');}assert.ok(html.indexOf('id="messages"')<html.indexOf('id="message-4"'));assert.ok(html.indexOf('id="message-4"')<html.indexOf('id="app"'));assert.ok(choices.querySelector('.repayment-ja-date-jump').querySelectorAll('a').find(a=>a.getAttribute('href')==='#message-2'));assert.ok(choices.querySelector('.repayment-ja-date-jump').querySelectorAll('a').find(a=>a.getAttribute('href')==='#message-5'));assert.equal(text(choices.querySelector('.repayment-ja-placeholder')),'［ ］の中は、実際の金額や日付、用途に合わせて書き換えてください。');assert.equal(doc.querySelectorAll('.repayment-ja-placeholder').length,2);assert.equal(text(first.querySelector('.repayment-ja-placeholder')),'［金額］は「3,000円」のように書き換えてください。');
 for(const expected of revision.messages){const card=doc.querySelector('[data-template-id="'+expected.template+'"]');assert.equal(card.querySelector('.template-card__message').textContent,expected.payload);const original=before.querySelector('[data-copy-template="'+expected.template+'"]');assert.deepEqual(attrs(card.querySelector('[data-copy-template]')),attrs(original));for(const n of card.querySelectorAll('.repayment-ja-token'))assert.match(n.textContent,/^［[^］]+］$/);}
});

test('partial-repayment example, nine-line manual record, sole Store/QR and native no-JS controls retain exact purpose and boundaries',()=>{
 const partial=doc.querySelector('#message-4');assert.equal(partial.querySelector('.template-card__message').textContent,revision.messages[3].payload);assert.equal(text(partial.querySelector('.repayment-ja-equation')),'12,000円 − 4,000円 − 3,000円 = 5,000円');assert.equal(12000-4000-3000,5000);assert.equal(partial.querySelector('.repayment-ja-mini-balance a').getAttribute('href'),'#balance');const historical=parseStaticPage(restoreReminderReader(html,file));
 assert.deepEqual(serialize(historical.querySelector('#balance')),serialize(before.querySelector('#balance')));
 const balance=doc.querySelector('#balance'),story=balance.querySelector('.reminder-ja-balance-story');
 assert.equal(story.getAttribute('aria-hidden'),'true');
 assert.deepEqual(story.querySelectorAll('li').map(n=>[text(n.querySelector('span')),text(n.querySelector('b')),text(n.querySelector('small'))]),[
  ['10月4日','12,000円','悠太さんに貸した'],['10月12日','8,000円','4,000円を受け取る'],['10月20日','5,000円','3,000円を受け取る']
 ]);
 const liveTable=balance.querySelector('table'),priorTable=before.querySelector('#balance table');
 for(const selector of ['caption','th','td'])assert.deepEqual(liveTable.querySelectorAll(selector).map(text),priorTable.querySelectorAll(selector).map(text));
 assert.equal(liveTable.getAttribute('role'),'table');
 const headers=liveTable.querySelectorAll('th');
 assert.equal(headers.length,4);
 headers.forEach((h,i)=>{assert.equal(h.getAttribute('scope'),'col');assert.equal(h.getAttribute('role'),'columnheader');assert.equal(h.id,'reminder-ja-col-'+(i+1));});
 const rows=liveTable.querySelectorAll('tbody tr');
 assert.equal(rows.length,3);
 rows.forEach((row,i)=>{
  const cells=row.querySelectorAll('td');
  assert.equal(row.getAttribute('role'),'row');
  assert.equal(cells.length,4);
  assert.equal(cells[0].id,'reminder-ja-row-'+(i+1));
  cells.forEach((c,j)=>{
   assert.equal(c.getAttribute('role'),j?'cell':'rowheader');
   assert.equal(c.getAttribute('data-label'),text(headers[j]));
   assert.equal(c.getAttribute('headers'),headers[j].id+(j?' '+cells[0].id:''));
  });
 });
 const record=doc.querySelector('#record pre');assert.equal(record.textContent,revision.record);assert.equal(record.textContent.split('\n').length,9);assert.equal(record.textContent,before.querySelector('#record pre').textContent);
 const app=doc.querySelector('#app');assert.match(text(app),/自分用のリマインダー/);assert.match(text(app),/iPhoneやiPad/);assert.match(text(app),/相手にアプリは必要ありません/);assert.ok(app.querySelectorAll('a').find(a=>a.getAttribute('href')==='#record'));assert.equal(app.querySelector('.repayment-ja-app-price'),null);const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.deepEqual(stores(doc).map(attrs),stores(before).map(attrs));for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(doc.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));assert.equal(read(jsFile),old(jsFile));assert.equal(read('tests/fixtures/japanese-repayment-copy.json'),old('tests/fixtures/japanese-repayment-copy.json'));
 const plain=pageRuntime(readCurrentSource(file));assert.equal(plain.document.querySelectorAll('[data-copy-template]').every(n=>n.hidden),true);assert.equal(plain.document.querySelectorAll('[data-copy-hint]').every(n=>!n.hidden),true);assert.equal(doc.querySelectorAll('[data-template-id="ja_repayment_first_reminder"]').length,1);
});

test('Japanese style additions are local, do not hide real templates or erase related-card borders, and preserve native copy focus',()=>{
 const css=read(cssFile);assert.ok(css.startsWith(old(cssFile)));const added=css.slice(old(cssFile).length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*[+-]/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html[lang="ja"] body.repayment-ja-page')||selector==='html[lang="ja"]:has(> body.repayment-ja-page)',selector);}assert.doesNotMatch(added,/#main a:not/);const rootRules=[...added.matchAll(/html\[lang="ja"\]:has\(> body\.repayment-ja-page\) \{([^{}]*)\}/g)];assert.equal(rootRules.length,1);assert.equal(rootRules[0][1].trim(),'min-width: 0;');assert.match(added,/@media \(max-width: 480px\) \{\s*html\[lang="ja"\]:has\(> body\.repayment-ja-page\)/);assert.doesNotMatch(added,/overflow(?:-x|-y)?\s*:\s*(?:hidden|clip)|scrollbar-width\s*:\s*none/);assert.doesNotMatch(added,/(?:#message-1|\.template-card)[^{]*\{[^}]*display:\s*none/);assert.match(css,/\.app-language-support__text \{ text-wrap: balance; \}/);assert.match(css,/\.repayment-ja-token \{ white-space: nowrap; \}/);const current=read('styles/reader-remind-ja.css');
 assert.equal(doc.querySelectorAll('link').filter(n=>n.getAttribute('href')==='/styles/reader-remind-ja.css'&&n.getAttribute('rel')==='stylesheet').length,1);
 assert.doesNotMatch(current,/100vw|overflow-x:\s*(?:hidden|clip)/);
 assert.match(current,/prefers-reduced-motion/);
 assert.match(restoreReminderReader(html,file),/repayment-ja\.css\?v=opening20261212-1/);assert.equal(doc.querySelector('meta[name="viewport"]').getAttribute('content'),'width=device-width, initial-scale=1');assert.equal(doc.querySelector('.repayment-ja-related').getAttribute('class'),before.querySelector('.repayment-ja-related').getAttribute('class'));
});

for(const scenario of ['api','fallback','manual','terminal','pending'])test('current eleven Japanese payloads preserve visible Copy, focus and private event boundaries through '+scenario,async()=>{
 const e=runtime({clipboardFails:!['api','pending'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)});if(scenario==='terminal')e.document.createRange=()=>{throw Error('Selection unavailable');};
 for(const expected of records){
  const selector='[data-copy-template="'+expected.template+'"]',button=e.query(selector),card=button.closest('.repayment-ja-card'),source=card.querySelector('.template-card__message'),status=card.querySelector('[data-copy-status]');assert.equal(source.textContent.trim(),expected.payload);assert.equal(button.hidden,false);button.focus();const copies=e.copied.length,events=e.events.length;let release;
  if(scenario==='pending')e.context.navigator.clipboard.writeText=value=>new Promise(resolve=>{release=()=>{e.copied.push(value);resolve();};});await e.click(selector);
  if(scenario==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');await e.click(selector);assert.equal(e.copied.length,copies);assert.equal(e.events.length,events);release();for(let i=0;i<12;i++)await Promise.resolve();}
  assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(e.document.activeElement,button);
  if(['api','fallback','pending'].includes(scenario)){assert.equal(e.copied.at(-1),expected.payload);assert.equal(e.copied.length,copies+1);assert.equal(button.textContent,'コピーしました');assert.equal(status.textContent,'テキストをコピーしました。');assert.equal(e.events.length,events+1);assert.deepEqual(e.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ja_repayment_messages',template_id:expected.template,tone:expected.tone,category:'repayment'}});}else{assert.equal(e.copied.length,copies);assert.equal(e.events.length,events);assert.match(status.textContent,scenario==='manual'?/テキストを選択しました/:/テキストを選択してコピーしてください/);if(scenario==='manual')assert.equal(e.window.getSelection().toString(),expected.payload);}
  e.timers.at(-1)();assert.equal(button.textContent,expected.template==='ja_repayment_record'?'記録テンプレートをコピー':'例文をコピー');assert.equal(e.document.querySelectorAll('textarea').length,0);
 }
});
