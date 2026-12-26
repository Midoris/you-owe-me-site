import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/couple-shared-expense-balance-calculator/index.html"]);
import {normalizeReviewedCoupleBalanceReaderSource,assertActiveCoupleBalanceReader,coupleBalanceReaderReview,coupleBalanceReaderFragments} from '../tests/helpers/reviewed-couple-balance-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedJapaneseReminderOpeningSource,normalizeReviewedCoupleCalculatorOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='7bcdece7e2a5ba3068fc8ff9c89d59fc4483b488',file='tools/couple-shared-expense-balance-calculator/index.html',cssFile='styles/couple-shared-expense-balance-calculator.css',jsFile='scripts/couple-shared-expense-balance-calculator.js',route='/tools/couple-shared-expense-balance-calculator/';
const read=f=>normalizeReviewedCoupleBalanceReaderSource(projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024}),html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries(n.attributes);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');},serialize=n=>({tag:n.tagName,attrs:attrs(n),text:n._text,children:n.children.map(serialize)});

test('couple calculator exact inverses retain original bytes, unique mutations and all historical guarantees',()=>assertExactReviewedInverses({files:[file,cssFile,jsFile,'content/content-registry.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/couple-calculator-opening-reviewed-admissions.json')),readSource:read,readBase:old,prepareCurrent:normalizeReviewedJapaneseReminderOpeningSource,normalize:normalizeReviewedCoupleCalculatorOpeningSource,normalizeAll:normalizeReviewedSeoSource}));

test('couples search identity and browser-only free application agree with the visible answer while FAQ and BNS stay exact',()=>{
 const title='Shared Expense Calculator for Couples | Who Pays Whom?',h1='Shared Expense Calculator for Couples',description='Enter what each partner paid. Split costs 50/50, by income, by category or by custom percentages. Include money already sent to see who would pay whom.';assert.equal(text(doc.querySelector('title')),title);assert.equal(text(doc.querySelector('h1')),h1);for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),title);for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);assert.deepEqual(attrs(doc.querySelector('link[rel="canonical"]')),attrs(before.querySelector('link[rel="canonical"]')));
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'],app=graph(html).find(n=>n['@type']==='WebApplication'),page=graph(html).find(n=>n['@type']==='WebPage');assert.equal(page.description,description);assert.equal(page.name,h1);assert.equal(app.name,h1);assert.equal(app.url,'https://you-owe-me.com'+route);assert.equal(app.operatingSystem,'Web browser');assert.equal(app.applicationCategory,'FinanceApplication');assert.deepEqual(app.offers,{'@type':'Offer',price:'0',priceCurrency:'USD'});assert.equal(app.description,'Free browser calculator for splitting a couple’s shared expenses and accounting for transfers already made.');assert.equal(graph(html).find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).name,'Couples calculator');
 assert.deepEqual(graph(html).find(n=>n['@type']==='FAQPage'),graph(prior).find(n=>n['@type']==='FAQPage'));for(const selector of ['.faq-section','.best-next-step'])assert.deepEqual(serialize(doc.querySelector(selector)),serialize(before.querySelector(selector)),selector);assert.match(text(doc.querySelector('.cb-privacyNote')),/This free calculator doesn’t save your entries/);
});

test('one controller and all original field IDs, five methods, starting directions and three tones are preserved',()=>{
 for(const n of before.querySelectorAll('[id]'))assert.ok(doc.querySelector('[id="'+n.id+'"]'),n.id);const ids=doc.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);for(const name of ['cb-method','cb-summary-tone','cb-starting-direction'])assert.deepEqual(doc.querySelectorAll('input[name="'+name+'"]').map(attrs),before.querySelectorAll('input[name="'+name+'"]').map(attrs));
 assert.equal(doc.querySelector('#cb-partner-1').getAttribute('value'),'');assert.equal(doc.querySelector('#cb-partner-2').getAttribute('value'),'');assert.equal(doc.querySelector('#cb-partner-1').getAttribute('placeholder'),'Partner 1');assert.equal(doc.querySelector('#cb-partner-2').getAttribute('placeholder'),'Partner 2');assert.equal(doc.querySelectorAll('[data-summary-preview]').length,1);assert.equal(doc.querySelector('[data-summary-preview]').closest('details'),null);assert.ok(doc.querySelector('[data-breakdown]').closest('details'));assert.ok(doc.querySelector('#cb-partner-1').closest('details.cb-setupDetails'));assert.ok(doc.querySelector('#cb-income-p1').closest('details.cb-splitDetails'));assert.equal(doc.querySelector('[data-split-summary]').closest('summary').parentNode.hasAttribute('open'),false);assert.ok(doc.querySelector('[data-action="load-income-example"]').closest('details.cb-splitDetails'));assert.equal(doc.querySelector('[data-action="load-income-example"]').closest('[data-method-panel]'),null);
 const engine=s=>s.slice(s.indexOf('  function parseAmountToCents('),s.indexOf('  function getActiveSplitLabel('));assert.ok(engine(read(jsFile)).length>10000);assert.equal(engine(read(jsFile)),engine(old(jsFile)),'Same parser, limits, validation, priority and arithmetic');
 const fullOutput=s=>s.slice(s.indexOf('    let opening;',s.indexOf('  function buildSummaryText(')),s.indexOf('  function renderCopyPreview('));assert.equal(fullOutput(read(jsFile)),fullOutput(old(jsFile)),'Neutral/Warm and special-state copy retain full factual code');
});

test('worked example keeps actual expenses separate from its transfer and remains usable without JavaScript',()=>{
 const worked=doc.querySelector('#worked-example'),table=worked.querySelector('table');assert.deepEqual(table.querySelectorAll('th').map(text),['Expense','Paid by','Amount']);assert.deepEqual(table.querySelectorAll('tbody tr').map(n=>n.children.filter(c=>c.tagName==='td').map(text)),[['Groceries','Mia','$86'],['Internet','Alex','$60'],['Dinner','Mia','$48'],['Streaming subscription','Mia','$18']]);assert.equal(text(worked.querySelector('#cb-example-title')),'Alex would send Mia $16 more');assert.match(text(worked),/Mia paid \$152 of \$212.*\$106 each.*\$46 extra/);assert.match(text(worked),/Alex has already sent Mia \$30.*\$16.*share of the expenses stays at \$106/);assert.equal(86+60+48+18,212);assert.equal(152-106-30,16);assert.equal(worked.closest('.cb-editorial-workspace'),null);assert.match(html,/<noscript><style>[^<]*\.cb-editorial-workspace[^<]*display: none !important/);assert.match(html,/Without JavaScript, read the worked \$16 example below/);assert.ok(doc.querySelector('[data-breakdown]').closest('details').textContent.includes('Shares are rounded per expense. On a 50/50 split of $10.01, the first partner’s share is $5.01 and the second’s is $5.00.'));
});

test('app continuation preserves all Store hooks and actual QR, with local styles and no permanent empty-row reservation',()=>{
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.deepEqual(stores(doc).map(attrs),stores(before).map(attrs));for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(doc.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));const product=doc.querySelector('.cb-editorial-product-copy');assert.equal(product.closest('.cb-editorial-workspace'),null);assert.equal(product.closest('details'),null);assert.match(text(product),/If Alex sends \$10 of the remaining \$16, \$6 still carries over/);assert.match(text(product),/Add the entries in the app yourself\. Payments happen separately\./);assert.match(text(product),/iPhone and iPad\./);assert.ok(product.querySelector('a[href="/solutions/expense-tracker-for-couples/"]'));assert.ok(product.querySelector('a[href="/tools/running-balance-calculator/"]'));assert.equal(product.querySelector('.cb-continuationLinks a').getAttribute('class'),null);
 const css=read(cssFile);assert.ok(css.startsWith(old(cssFile)));const added=css.slice(old(cssFile).length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*(?:\+|-(?!(?:webkit|moz|ms|o)-[a-z-]+\s*:))/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html.couple-calc-editorial-document[lang="en"] body.couple-balance-page'),selector);}assert.match(css,/@media \(scripting: enabled\)/);assert.match(css,/\[data-expense-list\]:empty \{ min-height:/);assert.equal(doc.querySelector('[data-expense-list]').children.length,0);assert.match(html,/<div class="cb-expenseList" data-expense-list><\/div>/);assert.match(css,/\.cb-calculator select\.cb-select \{\s*-webkit-appearance: auto;/);assert.match(html,/couple-shared-expense-balance-calculator\.css\?v=opening20261212-1/);assert.match(html,/couple-shared-expense-balance-calculator\.js\?v=opening20261212-1/);
});


//029 reader admission is evaluated on the active document as well as its exact
//inverse. Historical assertions above remain unchanged behind that inverse.
const reader029Raw=projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file);
const reader029Base=execFileSync('git',['show','9f9ffa29e9e0e199339aa4150a39f10ab9e9047d:'+file],{encoding:'utf8'});
const reader029Css=readFileSync(new URL('../'+coupleBalanceReaderReview.cssFile,import.meta.url),'utf8');
const reader029Controller=readFileSync(new URL('../'+jsFile,import.meta.url),'utf8');
test('029 active reader retains every original field, authored word, URL, metadata, workflow, QR and functional script',()=>{
 assertActiveCoupleBalanceReader(reader029Raw,reader029Base,reader029Css,reader029Controller);
});
test('029 reader inverse accepts only seven exact unique shell fragments and retains String and Buffer guarantees',()=>{
 assert.equal(coupleBalanceReaderFragments.length,7);
 assert.equal(normalizeReviewedCoupleBalanceReaderSource(reader029Raw,file),reader029Base);
 assert.deepEqual(normalizeReviewedCoupleBalanceReaderSource(Buffer.from(reader029Raw),file),Buffer.from(reader029Base));
 assert.equal(normalizeReviewedCoupleBalanceReaderSource(reader029Base,file),reader029Base);
 assert.equal(normalizeReviewedCoupleBalanceReaderSource(reader029Raw,'unreviewed/'+file),reader029Raw);
 assert.equal(normalizeReviewedCoupleBalanceReaderSource(reader029Css,coupleBalanceReaderReview.cssFile),reader029Css);
 for(const [now,before] of coupleBalanceReaderFragments){assert.equal(reader029Raw.split(now).length,2);assert.equal(reader029Base.split(before).length,2)}
});
test('029 reader rejects mutations and duplicate fragments including controls, SEO, tracking, QR, styles and controller bytes',()=>{
 let rejected=0;
 const reject=source=>{assert.notEqual(source,reader029Raw);assert.equal(normalizeReviewedCoupleBalanceReaderSource(source,file),source);assert.notEqual(normalizeReviewedCoupleBalanceReaderSource(source,file),reader029Base);assert.throws(()=>assertActiveCoupleBalanceReader(source,reader029Base,reader029Css,reader029Controller));rejected++};
 for(const [now] of coupleBalanceReaderFragments){const middle=Math.floor(now.length/2);reject(reader029Raw.replace(now,()=>now.slice(0,middle)+'UNREVIEWED'+now.slice(middle)));reject(reader029Raw+now)}
 const replacements=[
  ['Use names or initials before sharing','UNREVIEWED names'],
  ['id="cb-currency"','id="unreviewed-currency"'],
  ['data-action="copy-summary"','data-action="unreviewed-copy"'],
  ['content="index, follow"','content="noindex, nofollow"'],
  ['data-track-location="couple_balance_calculator_mid_cta"','data-track-location="unreviewed_cta"'],
  ['src="/images/shared/iphone-handoff/couple-balance.png"','src="/images/shared/iphone-handoff/unreviewed.png"'],
  ['couple-shared-expense-balance-calculator.js?v=opening20261212-1','couple-shared-expense-balance-calculator.js?v=unreviewed'],
  ['data-step-analytics-id="','data-unreviewed-analytics-id="'],
 ];
 for(const [token,replacement] of replacements){assert.ok(reader029Raw.includes(token),token);reject(reader029Raw.replace(token,replacement))}
 assert.throws(()=>assertActiveCoupleBalanceReader(reader029Raw,reader029Base,reader029Css+'\n/* unreviewed */',reader029Controller));rejected++;
 assert.throws(()=>assertActiveCoupleBalanceReader(reader029Raw,reader029Base,reader029Css,reader029Controller+'\n// unreviewed'));rejected++;
 assert.equal(rejected,24);
});
