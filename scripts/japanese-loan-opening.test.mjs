import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["content/content-registry.mjs", "content/site-locales.mjs"]);
import { normalizeReviewedLoanJaReaderSource as restoreLoanReader } from '../tests/helpers/reviewed-loan-ja-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import {createHistoricalReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["content/site-locales.mjs", "ja/solutions/personal-loan-repayment-tracker/index.html", "sitemap.xml", "es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html", "es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html", "es/blog/como-pedir-que-te-devuelvan-dinero/index.html", "es/herramientas/calculadora-de-gastos-compartidos/index.html", "es/herramientas/plantilla-gastos-piso-compartido/index.html", "es/index.html", "es/soluciones/app-para-registrar-dinero-adeudado/index.html", "es/soluciones/seguimiento-de-prestamos-personales/index.html", "ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html", "ja/blog/how-to-keep-track-of-who-owes-you-money/index.html", "ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html", "ja/index.html", "ja/solutions/app-to-track-money-owed/index.html", "ja/tools/roommate-expense-tracker-template/index.html", "ja/tools/split-expense-calculator/index.html"]);
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedScreensSource,normalizeReviewedJapaneseLoanOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {japanesePages,siteLocales} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {createIphoneHandoff} from './iphone-handoff.mjs';
const base='b9b072c3a084d09657aab2cc288fd3701ec0d3ec',route='/ja/solutions/personal-loan-repayment-tracker/',file=route.slice(1)+'index.html',cssFile='styles/personal-loan-repayment-ja.css';
const read=f=>normalizeReviewedScreensSource(readHistorical(new URL('../'+f,import.meta.url),'utf8'), f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:14*1024*1024});
// Only the historical inverse fixture sees the previous shell. Exercise the current DOM below.
const openingSource=f=>normalizeReviewedScreensSource(restoreLoanReader(readHistorical(new URL('../'+f,import.meta.url),'utf8'),f),f);
const html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),text=n=>{assert.ok(n);return n.textContent.replace(/\s+/g,' ').trim();},attrs=n=>Object.fromEntries(n.attributes);
const block=(source,name)=>{const found=source.match(new RegExp('<!-- '+name+':start -->[\\s\\S]*?<!-- '+name+':end -->'));assert.ok(found);return found[0];};
const store='https://apps.apple.com/app/id1147058670?pt=117888502&ct=website_cta&mt=8';

test('JA loan exact inverses recover four parent sources with every mutation, duplicate, Buffer and path guard',()=>{
 const counts=assertExactReviewedInverses({files:[file,cssFile,'content/site-locales.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/japanese-loan-opening-reviewed-admissions.json')),readSource:openingSource,readBase:old,normalize:normalizeReviewedJapaneseLoanOpeningSource,normalizeAll:normalizeReviewedSeoSource});
 assert.equal(counts.paths,4);assert.ok(counts.fragments>10);assert.equal(counts.mutatedInputs,counts.fragments*3);assert.equal(counts.duplicateInputs,counts.fragments);
});

test('real DOM opens with one hero, two distinct balances and an ordinary badge before the three useful jumps',()=>{
 const previous=parseStaticPage(openingSource(file)),priorMain=previous.querySelector('#main');
 const main=doc.querySelector('#main'),children=priorMain.children.filter(n=>n.tagName!=='#text');assert.equal(children[0].tagName,'div');assert.equal(children[0].className,'ja-loan-opening');assert.equal(children[0].getAttribute('aria-labelledby'),null);assert.equal(children.filter(n=>n.tagName==='article').length,1);
 const oldHero=children[0].querySelector('.ja-loan-hero');
 assert.deepEqual(oldHero.querySelectorAll('.ja-loan-opening-results dt').map(text),['今月分の残り','貸し借り全体の残額']);
 assert.deepEqual(oldHero.querySelectorAll('.ja-loan-opening-results dd').map(text),['5,000円','105,000円']);
 assert.equal(main.children.filter(n=>n.tagName==='article').length,1);
 assert.equal(main.querySelectorAll('.ja-loan-opening').length,1);
 assert.equal(main.querySelectorAll('.ja-loan-hero').length,1);
 const hero=main.querySelector('.ja-loan-opening .ja-loan-hero'),copy=hero.querySelector('.plrt-hero__content');assert.equal(text(hero.querySelector('h1')),'友人や家族との貸し借りと返済計画');assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(hero.getAttribute('aria-labelledby'),'page-title');
 assert.deepEqual(hero.querySelectorAll('.ja-loan-opening-results dt').map(text),['貸し借り全体の残額','今月分の残り']);
 const amounts=hero.querySelectorAll('.ja-loan-opening-results dd');
 assert.equal(amounts.length,2);
 assert.deepEqual(amounts.map(n=>text(n.querySelector('.ja-loan-token'))),['105,000円','5,000円']);
 assert.equal(amounts[0].querySelector('.lj-inner-results dd'),amounts[1]);
 assert.ok(text(hero).includes('パソコン代として友人の悠太さんに貸した120,000円（無利息）'));assert.ok(text(hero).includes('毎月20,000円ずつ返してもらう約束で、今月は15,000円を受け取りました。'));assert.equal(text(hero.querySelector('.ja-loan-opening-included')),'今月分の5,000円は、残額の105,000円に含まれます。');
 const actions=copy.querySelector('.ja-loan-main-actions'),jumps=copy.querySelector('.ja-loan-opening-jumps');assert.ok(copy.children.indexOf(actions)<copy.children.indexOf(jumps));assert.deepEqual(jumps.querySelectorAll('a').map(n=>[text(n),n.getAttribute('href')]),[['追加で返済があったら？','#loan-example'],['途中から記録する','#in-progress-heading'],['返済計画を立てる','#realistic-plan-heading']]);for(const a of jumps.querySelectorAll('a'))assert.equal(doc.querySelector(a.getAttribute('href')).closest('details'),null);assert.equal(hero.querySelectorAll('[data-app-language-support-anchor]').length,1);assert.equal(text(hero.querySelector('.plrt-support-line')),'標準の無料枠で、返済計画を同時に1件まで使えます。');
});

test('current story keeps the installment inside the total, actual repayments, additional lending and opening-balance guard',()=>{
 assert.equal(120000-15000,105000);assert.equal(20000-15000,5000);assert.equal(105000-30000,75000);assert.equal(75000+10000,85000);assert.equal(105000+40000,145000);
 const example=doc.querySelector('#loan-example');assert.equal(text(example.querySelector('h2')),'今月分の不足と、その後の返済');for(const expected of ['11月1日が期日なら、15,000円を受け取ったあとも、残り5,000円の期日は11月1日のままです。','今回の残り5,000円と、次の20,000円に充て、さらに5,000円','貸し借り全体の残額は75,000円','残額は85,000円'])assert.ok(text(example).includes(expected),expected);
 const opening=text(doc.querySelector('#in-progress-heading').parentNode);assert.ok(opening.includes('120,000円のうち15,000円がすでに返済されていたら、記録を始める時点の残額は105,000円'));assert.ok(opening.includes('15,000円をもう一度返済として入力しない'));assert.ok(opening.includes('現在の残額からもう一度差し引きません。'));assert.ok(text(doc.querySelector('#two-loans-heading').parentNode).includes('145,000円'));
});

test('all previous destinations, IDs, measured actions, BNS, import offer and script tags are retained exactly',()=>{
 const ids=doc.querySelectorAll('[id]').map(n=>n.getAttribute('id'));assert.ok(ids.length>25);assert.ok(ids.every(Boolean));assert.equal(new Set(ids).size,ids.length);for(const node of before.querySelectorAll('[id]'))assert.ok(ids.includes(node.getAttribute('id')),node.getAttribute('id'));
 const hrefs=new Set(doc.querySelectorAll('a').map(n=>n.getAttribute('href')));assert.ok(hrefs.size>30);for(const a of before.querySelectorAll('a'))assert.ok(hrefs.has(a.getAttribute('href')),a.getAttribute('href'));
 const measured=d=>d.querySelectorAll('[data-track-location]').map(n=>[n.getAttribute('href'),...Object.entries(attrs(n)).filter(([k])=>k.startsWith('data-'))]);assert.ok(measured(before).length>3);assert.deepEqual(measured(doc),measured(before));for(const name of ['localized-next-step','loan-import-offer'])assert.equal(block(html,name),block(prior,name));
 const scripts=s=>[...s.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].filter(m=>!m[0].includes('application/ld+json')).map(m=>m[0]);assert.ok(scripts(prior).length>5);assert.deepEqual(scripts(openingSource(file)),scripts(prior));
 assert.deepEqual(scripts(html),['<script src="/scripts/reader-locale-guides.js"></script>','<script src="/scripts/reader.js"></script>',...scripts(prior).filter(s=>!s.startsWith('<script src="/assets/js/'))]);
 assert.equal(doc.querySelector('[data-tool-transfer]'),null);
});

test('metadata keeps the strong original title, synchronizes H1/schema description and dates while preserving canonical and alternates',()=>{
 const description='友人や家族とのお金の貸し借りを記録する日本語対応のiPhoneアプリ。月々の返済額に届かなかったとき、今月の残りと貸し借り全体の残額をどう区別するか、12万円の例で紹介します。';
 assert.equal(text(doc.querySelector('title')),'友人・家族との貸し借りと返済計画を管理 | You Owe Me');assert.equal(text(doc.querySelector('title')),text(before.querySelector('title')));for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']){assert.deepEqual(attrs(doc.querySelector(selector)),attrs(before.querySelector(selector)));assert.equal(doc.querySelector(selector).getAttribute('content'),text(doc.querySelector('title')));}
 for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);
 const scripts=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,2);const schemas=scripts.map(m=>JSON.parse(m[1]));assert.deepEqual(schemas.map(n=>n['@type']),['WebPage','BreadcrumbList']);assert.equal(schemas[0].name,text(doc.querySelector('h1')));assert.equal(schemas[0].description,description);assert.equal(schemas[0].dateModified,'2026-12-13');assert.equal(schemas[0].inLanguage,'ja');assert.equal(schemas[0].url,'https://you-owe-me.com'+route);assert.equal(schemas[0].publisher.name,'You Owe Me');assert.deepEqual(schemas[1],JSON.parse([...prior.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)][1][1]));
 assert.equal(japanesePages.find(n=>n.ja===route).updated,'2026-12-13');assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/ja\/solutions\/personal-loan-repayment-tracker\/<\/loc>\s*<lastmod>2026-12-13<\/lastmod>/);assert.equal(doc.querySelector('.lt-pageMeta time').getAttribute('datetime'),'2026-12-13');assert.ok(text(doc.querySelector('.lt-pageMeta')).includes('2026年12月13日'));assert.equal(doc.querySelector('meta[name="viewport"]').getAttribute('content'),'width=device-width, initial-scale=1');assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),before.querySelectorAll('link[rel="alternate"]').map(attrs));assert.deepEqual(attrs(doc.querySelector('link[rel="canonical"]')),attrs(before.querySelector('link[rel="canonical"]')));
});

test('locale nav is byte-identical, follows the author hero and remains idempotent across all real generator routes',()=>{
 assert.equal(block(html,'japanese-section'),block(prior,'japanese-section'));const article=doc.querySelector('article.post.featured');const first=article.children.filter(n=>n.tagName!=='#text').slice(0,4);
 assert.deepEqual(first.map(n=>n.tagName),['nav','h2','nav','div']);
 assert.equal(first[0],article.querySelector('.site-locale-section'));
 assert.equal(first[1].className,'ja-loan-guides-title sr-only');
 assert.equal(first[3],article.querySelector('.ja-loan-opening'));
 const guides=html.indexOf('<script src="/scripts/reader-locale-guides.js"></script>');
 assert.ok(guides>html.indexOf('japanese-section:end')&&guides<html.indexOf('class="lt-breadcrumb"'));
 assert.equal(first[2],article.querySelector('.lt-breadcrumb'));assert.equal(article.querySelectorAll('.site-locale-section a').length,8);const priorOpening=openingSource(file);
 assert.ok(priorOpening.indexOf('class="ja-loan-opening"')<priorOpening.indexOf('japanese-section:start'));
 assert.ok(html.indexOf('japanese-section:end')<html.indexOf('class="ja-loan-opening"'));assert.equal(renderLocaleHtml(html,'/solutions/personal-loan-repayment-tracker/','ja'),html);
 let count=0;for(const locale of siteLocales){if(locale.code==='en')continue;for(const page of locale.pages){const target=page[locale.code];if(!target||page.complete===false)continue;const path=target.slice(1)+'index.html';assert.equal(renderLocaleHtml(read(path),page.en,locale.code),read(path),path);count++;}}assert.ok(count>=60);assert.equal(read('scripts/sync-site-locales.mjs'),old('scripts/sync-site-locales.mjs'));
});

test('visible core tasks, four native supporting details and both accessible tables preserve all explanatory rows and labels',()=>{
 const details=doc.querySelectorAll('.ja-loan-help-detail');assert.equal(details.length,4);assert.deepEqual(details.map(n=>n.querySelector('summary').getAttribute('id')),['timeline-heading','share-heading','method-heading','boundaries-heading']);for(const d of details){assert.equal(d.hasAttribute('open'),false);assert.ok(text(d.querySelector('summary')).length>10);assert.equal(d.querySelector('h2'),null);}
 const tables=doc.querySelectorAll('.plrt-table'),oldTables=before.querySelectorAll('.plrt-table');assert.equal(tables.length,2);tables.forEach((table,index)=>{assert.equal(table.getAttribute('role'),'table');assert.ok(text(table.querySelector('caption')).length>10);assert.deepEqual(table.querySelectorAll('tbody tr').map(r=>r.children.filter(n=>n.tagName!=='#text').map(text)),oldTables[index].querySelectorAll('tbody tr').map(r=>r.children.filter(n=>n.tagName!=='#text').map(text)));const labels=table.querySelectorAll('thead th').map(text);for(const row of table.querySelectorAll('tbody tr')){assert.equal(row.getAttribute('role'),'row');row.children.filter(n=>n.tagName!=='#text').forEach((cell,i)=>{assert.equal(cell.getAttribute('data-label'),labels[i]);assert.equal(cell.getAttribute('role'),i===0?'rowheader':'cell');if(i===0)assert.equal(cell.getAttribute('scope'),'row');});}});
 assert.equal(doc.querySelectorAll('.plrt-role-grid article').length,2);assert.equal(doc.querySelectorAll('.plrt-option-grid article').length,4);assert.equal(doc.querySelectorAll('.plrt-proof-grid article').length,3);assert.equal(doc.querySelectorAll('.plrt-boundary-grid article').length,2);
});

test('both full Japanese screenshots and official SVG retain source bytes and accurate natural proportions',()=>{
 for(const path of ['/images/ja/home/loan-records.webp','/images/ja/home/repayment-plan.webp','/images/ja/app-store/download-on-the-app-store-black.svg','/images/ja/iphone-handoff/app-store.png'])assert.deepEqual(fs.readFileSync(new URL('..'+path,import.meta.url)),execFileSync('git',['show',base+':'+path.slice(1)]));
 const image=doc.querySelector('.ja-loan-record-screen img');assert.equal(image.getAttribute('src'),'/images/ja/home/loan-records.webp');assert.equal(image.getAttribute('loading'),'lazy');assert.equal(image.closest('.ja-loan-hero'),null);for(const src of ['/images/ja/home/loan-records.webp','/images/ja/home/repayment-plan.webp']){const img=doc.querySelectorAll('img').find(n=>n.getAttribute('src')===src),oldImg=before.querySelectorAll('img').find(n=>n.getAttribute('src')===src);assert.equal(img.getAttribute('alt'),oldImg.getAttribute('alt'));assert.equal(img.getAttribute('width'),oldImg.getAttribute('width'));assert.equal(img.getAttribute('height'),oldImg.getAttribute('height'));}
 const badges=doc.querySelectorAll('.lt-appStoreBtn');assert.equal(badges.length,2);for(const a of badges){assert.equal(a.getAttribute('href'),store);const img=a.querySelector('img');assert.equal(img.getAttribute('width'),'109');assert.equal(img.getAttribute('height'),'40');assert.equal(img.getAttribute('src'),'/images/ja/app-store/download-on-the-app-store-black.svg');assert.equal(img.getAttribute('alt'),'');assert.ok(a.querySelector('.sr-only'));}assert.match(read('images/ja/app-store/download-on-the-app-store-black.svg'),/108\.85157/);assert.ok(text(doc.querySelector('.plrt-final')).includes('標準の無料枠には、進行中の返済計画が1件含まれます。送金や引き落としは行いません。'));
});

test('real stock pairing preserves main attribution and handles delayed QR, focused badge, resize and image failure',()=>{
 const e=pageRuntime(readCurrentSource(file));for(const node of[e.document,...e.document.querySelectorAll('*')])node.removeEventListener=(type,callback)=>node.listeners.set(type,(node.listeners.get(type)||[]).filter(item=>item.callback!==callback));const width={matches:true,addEventListener(){},removeEventListener(){}},pointer={matches:true,addEventListener(){},removeEventListener(){}};e.window.matchMedia=q=>q.includes('min-width')?width:pointer;e.window.navigator={userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0};const root=e.query('[data-iphone-handoff]'),badge=e.query('#ja-loan-primary-download'),fallback=root.querySelector('a'),qr=root.querySelector('img');assert.equal(root.getAttribute('data-cta-location'),'personal_loan_example_iphone_handoff');assert.equal(fallback.getAttribute('href'),store);assert.equal(qr.getAttribute('src'),'/images/ja/iphone-handoff/app-store.png');qr.complete=false;qr.naturalWidth=0;const controller=createIphoneHandoff({windowRef:e.window,documentRef:e.document,root});assert.ok(controller);assert.equal(root.hidden,false);assert.equal(badge.hidden,false);
 const actualFunction=read('scripts/analytics.js').match(/function getCtaLocation\(link\) \{[\s\S]*?\n\}/);assert.ok(actualFunction);const locate=vm.runInNewContext('('+actualFunction[0]+')');assert.equal(locate(badge),'main');assert.equal(locate(fallback),'main');badge.focus();qr.complete=true;qr.naturalWidth=408;qr.dispatchEvent({type:'load'});assert.equal(badge.hidden,false);e.document.activeElement=e.document.body;badge.dispatchEvent({type:'focusout'});assert.equal(badge.hidden,true);fallback.focus();width.matches=false;controller.updateEligibility();assert.equal(root.hidden,true);assert.equal(badge.hidden,false);assert.equal(e.document.activeElement,badge);width.matches=true;controller.updateEligibility();e.document.activeElement=e.document.body;badge.dispatchEvent({type:'focusout'});assert.equal(badge.hidden,true);qr.dispatchEvent({type:'error'});assert.equal(badge.hidden,false);assert.equal(locate(fallback),'main');controller.destroy();assert.equal(badge.hidden,false);
});

test('appended CSS is page-scoped and guards real narrow rails, caption positioning, readable values, focus and hidden priority',()=>{
 const css=read(cssFile),prefix=old(cssFile);assert.ok(css.startsWith(prefix.trimEnd()));const added=css.slice(prefix.trimEnd().length);assert.ok(added.length>10000);assert.equal((added.match(/\{/g)||[]).length,(added.match(/\}/g)||[]).length);for(const match of added.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{/g)){const selector=match[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html[lang="ja"] body.personal-loan-repayment-tracker-page')||selector.startsWith('html[lang="ja"]:has(> body.personal-loan-repayment-tracker-page)'),selector);}assert.doesNotMatch(added,/100vw|overflow-x:\s*(?:hidden|clip)/);for(const token of ['min-width: 0','overflow-x: visible','min-height: 44px','width: 174px','height: auto','width: 176px; height: 176px','outline: 3px solid #355428','ja-loan-hero-handoff:not([hidden]):focus-within','[hidden] { display: none !important','caption { position: static; display: block; width: 100%; height: auto','clip: auto; clip-path: none','scroll-margin-top: 4.5rem','min-height: 0','box-sizing: border-box','right: max(16px,env(safe-area-inset-right,0px))'])assert.ok(added.includes(token),token);assert.match(added,/\.ja-loan-example-store a \{ display: inline-flex; align-items: center; min-height: 44px; padding-block: \.5rem; text-decoration: underline;/);assert.equal(doc.querySelectorAll('link').filter(n=>n.getAttribute('rel')==='stylesheet'&&n.getAttribute('href')==='/styles/reader-repayment-plan-ja.css').length,1);
 assert.match(openingSource(file),/personal-loan-repayment-ja\.css\?v=loanopening20261213-1/);
});
