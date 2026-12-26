import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(['solutions/personal-loan-repayment-tracker/index.html']);
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedScreensSource,normalizeReviewedPersonalLoanOpeningSource,normalizeReviewedSeoSource,normalizeReviewedJapaneseLenderOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
const base='458576dbfd6be272a43282a7208eccfafad67887',file='solutions/personal-loan-repayment-tracker/index.html',cssFile='styles/personal-loan-repayment-tracker.css',read=f=>normalizeReviewedScreensSource(f===file?execFileSync('git',['show','9f9ffa29e9e0e199339aa4150a39f10ab9e9047d:'+file],{encoding:'utf8'}):readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'), f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024});
// Historical opening inverses keep their reviewed 9f9ffa29 bytes; the independent
// current-page gate below checks all actual text, attributes, CSS and mutations.
const html=read(file),prior=old(file),doc=parseStaticPage(html),parent=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries([...n.attributes]);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');};
const admissions=JSON.parse(read('tests/fixtures/personal-loan-opening-reviewed-admissions.json'));
const readerBase='9f9ffa29e9e0e199339aa4150a39f10ab9e9047d';
const readerBaselineHtml=execFileSync('git',['show',readerBase+':'+file],{encoding:'utf8'});
const readerCurrentHtml=readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8');
const readerCssFile='styles/reader-personal-loan.css';
const readerCurrentCss=readStoreAgeParent(new URL('../'+readerCssFile,import.meta.url),'utf8');

test('personal loan opening inverses are exact, unique, parent-safe, idempotent, Buffer/path bound and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,cssFile,'content/content-registry.mjs','sitemap.xml'].sort());
 for(const[f,pairs]of Object.entries(admissions)){const current=normalizeReviewedJapaneseLenderOpeningSource(read(f),f),previous=old(f);let restored=current;for(const[now,was]of pairs){assert.ok(now);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,f);restored=restored.replace(now,()=>was);}assert.equal(restored,previous,f);assert.equal(normalizeReviewedPersonalLoanOpeningSource(current,f),previous,f);assert.equal(normalizeReviewedPersonalLoanOpeningSource(previous,f),previous,f+':parent');assert.equal(normalizeReviewedPersonalLoanOpeningSource(normalizeReviewedPersonalLoanOpeningSource(current,f),f),previous,f+':idempotent');assert.equal(normalizeReviewedPersonalLoanOpeningSource(Buffer.from(current),f).toString(),previous,f+':Buffer');assert.equal(normalizeReviewedPersonalLoanOpeningSource(current,'other/'+f),current,f+':path');assert.equal(normalizeReviewedSeoSource(current,f),normalizeReviewedSeoSource(previous,f),f+':chain');for(const[now]of pairs){for(const i of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,i)+'\nUNREVIEWED\n'+now.slice(i));assert.notEqual(changed,current);assert.notEqual(normalizeReviewedPersonalLoanOpeningSource(changed,f),previous,f);assert.notEqual(normalizeReviewedSeoSource(changed,f),normalizeReviewedSeoSource(previous,f),f+':chain mutation');}assert.notEqual(normalizeReviewedPersonalLoanOpeningSource(current+now,f),previous,f+':duplicate');}}
});

test('personal-loan search titles, anchors, all prior links and screenshots survive the bounded opening change',()=>{
 const description='Track a loan between friends or family in You Owe Me. Record partial payments, see what’s due next and keep a separate balance for each loan on iPhone or iPad.';
 assert.equal(text(doc.querySelector('title')),text(parent.querySelector('title')));for(const selector of['meta[property="og:title"]','meta[name="twitter:title"]','link[rel="canonical"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(parent.querySelector(selector)));
 for(const selector of['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);assert.match(html,/'?"description": "Track a loan between friends or family in You Owe Me/);
 assert.equal(text(doc.querySelector('h1')),'Personal loan tracker for friends and family');assert.deepEqual(doc.querySelectorAll('[id]').map(n=>n.id),parent.querySelectorAll('[id]').map(n=>n.id));
 const remaining=doc.querySelectorAll('a[href]').map(n=>JSON.stringify(attrs(n)));for(const n of parent.querySelectorAll('a[href]')){const value=JSON.stringify(attrs(n)),i=remaining.indexOf(value);assert.notEqual(i,-1,value);remaining.splice(i,1);}assert.deepEqual(remaining.map(s=>JSON.parse(s).href).sort(),['../../images/shared/app-screenshots/EN_AppStore_Separate_Loan_Records.webp','/live-link/'].sort());
 const nonBadges=d=>d.querySelectorAll('img').filter(n=>!n.getAttribute('alt')?.includes('Download You Owe Me on the App Store')).map(attrs).sort((a,b)=>a.src.localeCompare(b.src));assert.deepEqual(nonBadges(doc),nonBadges(parent));const badges=doc.querySelectorAll('.lt-appStoreBtn img');assert.equal(badges.length,3);for(const n of badges){assert.equal(n.getAttribute('src'),'/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(n.getAttribute('width'),'120');assert.equal(n.getAttribute('height'),'40');}
});

test('personal-loan opening distinguishes received payment, remaining loan and installment while preserving the live financial proof and importer',()=>{
 const hero=doc.querySelector('.plrt-hero'),example=hero.querySelector('.plrt-hero-example');assert.equal(text(hero.querySelector('.plrt-eyebrow')),'You Owe Me for iPhone and iPad');assert.equal(text(hero.querySelector('.plrt-hero__answer')),'Whether you lent the money or borrowed it, record each payment once. You Owe Me updates the loan balance and shows how much of the next installment is still due.');assert.equal(text(hero.querySelector('.plrt-button')),'Try the free web example');assert.equal(text(hero.querySelector('.plrt-support-line')),'One active repayment plan is free. Payments happen outside the app.');assert.equal(hero.querySelectorAll('figure').length,0);assert.ok(hero.querySelectorAll('img').every(n=>!n.getAttribute('src').includes('/app-screenshots/')));
 assert.equal(text(example.querySelector('.plrt-hero-example__label')),'Example · No interest');assert.equal(text(example.querySelector('.plrt-hero-example__intro')),'You lend $1,200. Jordan pays back $150.');assert.deepEqual(example.querySelectorAll('dt').map(text),['Loan balance','Still due on this $200 installment']);assert.deepEqual(example.querySelectorAll('dd').map(text),['$1,050','$50']);assert.equal(1200-150,1050);assert.equal(200-150,50);
 const exactBlock=(s,name)=>{const m=s.match(new RegExp('<!-- '+name+':start -->[\\s\\S]*?<!-- '+name+':end -->'));assert.ok(m?.[0]);return m[0];};for(const name of['loan-import-offer','best-next-step'])assert.equal(exactBlock(html,name),exactBlock(prior,name),name);
 const serialize=n=>{assert.ok(n);return {tag:n.tagName,attributes:attrs(n),text:n._text,children:n.children.map(serialize)};};for(const selector of['.plrt-record-once__connected','.plrt-record-once__continuation','.plrt-role-grid','.plrt-mini-record','.plrt-relationship-map'])assert.deepEqual(serialize(doc.querySelector(selector)),serialize(parent.querySelector(selector)),selector);
 assert.equal(text(doc.querySelector('#demo-heading')),'What’s left after a partial payment?');assert.equal(text(doc.querySelector('.plrt-record-once__copy').querySelectorAll('p').find(n=>!n.className.split(/\s+/).includes('plrt-eyebrow'))),'Jordan owes you $1,200 and pays $150 toward a $200 installment. Only the amount received reduces the loan balance.');assert.equal(doc.querySelectorAll('.plrt-editorial-price').length,0);assert.match(text(doc.querySelector('.plrt-record-once__tools')),/browser calculation does not set app reminders/);
});

test('loan sharing clearly limits Loan Record links and the real relocated screen opens its unchanged original in the same tab',()=>{
 assert.equal(text(doc.querySelector('#share-heading')),'How can both people check the loan balance?');const share=doc.querySelector('#share-heading').closest('section');assert.equal(text(share.querySelector('a[href="/live-link/"]').closest('p')),'You can also share a Live Link to the Loan Record. The other person can view it in a browser without the app or an account. A loan link is view-only. It doesn’t accept payment reports.');assert.doesNotMatch(html,/"@type"\s*:\s*"FAQPage"/);
 const screen=doc.querySelector('.plrt-role-screen'),link=screen.querySelector('a'),img=link.querySelector('img');assert.equal(screen.closest('section').getAttribute('aria-labelledby'),'loan-fit-heading');assert.equal(link.getAttribute('href'),img.getAttribute('src'));assert.equal(link.hasAttribute('target'),false);assert.equal(link.hasAttribute('onclick'),false);assert.equal(text(screen.querySelector('figcaption')),'Open the app screen. It shows different sample loans.');
 const qr=doc.querySelector('[data-iphone-handoff]');assert.deepEqual(attrs(qr),attrs(parent.querySelector('[data-iphone-handoff]')));assert.deepEqual(attrs(qr.querySelector('.iphone-handoff__fallback')),attrs(parent.querySelector('.iphone-handoff__fallback')));assert.equal(text(qr.querySelector('[data-iphone-handoff-instruction]')),'Scan with your iPhone camera to open You Owe Me in the App Store.');assert.deepEqual(attrs(doc.querySelector('#personal-loan-solution-primary-download')),attrs(parent.querySelector('#personal-loan-solution-primary-download')));assert.equal(contentRegistry.find(n=>n.url==='/solutions/personal-loan-repayment-tracker/').updated,'2026-12-12');
});

test('new personal-loan CSS is English scoped, has no literal patch markers and retains exact own-parent hash provenance',()=>{
 const css=read(cssFile),before=old(cssFile);assert.ok(css.startsWith(before));assert.ok(css.endsWith('\n'));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*[+-]/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html.loan-solution-editorial-document[lang="en"]'),selector);}
 const versions=JSON.parse(read('tests/fixtures/reviewed-asset-versions.json')),hash=s=>createHash('sha256').update(s).digest('hex'),blob=execFileSync('git',['hash-object',cssFile],{encoding:'utf8'}).trim(),priorBlob=execFileSync('git',['rev-parse',base+':'+cssFile],{encoding:'utf8'}).trim();assert.equal(versions[cssFile].additional[blob],priorBlob);assert.equal(versions[cssFile].additional[hash(css)],hash(before));assert.match(readerBaselineHtml,/personal-loan-repayment-tracker\.css\?v=personalloan20261212-1/);
});


// Historical style/version assertions above remain on their original files and
// the immutable 9f9ffa29 source. This independent gate checks the actual reader
// page, its loaded CSS and every original main-content attribute and value.
const attributeRecord = node => Object.fromEntries([...node.attributes]);
const canonicalRecord = node => JSON.stringify(Object.entries(attributeRecord(node)).sort());
const normalizedText = node => node.textContent.replace(/\s+/g,' ').trim();
const expectedReaderCssHash = '14a8809700644c384c12f5b7efabe170f7df881a1e2e6596e4e1f7d41f4ba7d5';
function assertCurrentReaderLoan(raw, css) {
 const current=parseStaticPage(raw), historicalMetadata=parseStaticPage(projectContinuation(raw,file)), original=parseStaticPage(readerBaselineHtml);
 const article=current.querySelector('.post'), originalArticle=original.querySelector('.post');
 assert.ok(article);assert.ok(originalArticle);assert.ok(article.className.split(/\s+/).includes("featured"));assert.ok(originalArticle.querySelectorAll("a[href]").length>30);
 assert.equal(normalizedText(current.querySelector('title')),normalizedText(original.querySelector('title')));
 for(const selector of ['head meta','head link[rel="canonical"]','head link[rel="alternate"]','time'])assert.deepEqual((selector==='head meta'?historicalMetadata:current).querySelectorAll(selector).map(canonicalRecord),original.querySelectorAll(selector).map(canonicalRecord),selector);
 const schemas=value=>[...value.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.deepEqual(schemas(projectContinuation(raw,file)),schemas(readerBaselineHtml));
 const exact=(value,name)=>{const block=value.match(new RegExp('<!-- '+name+':start -->[\\s\\S]*?<!-- '+name+':end -->'));assert.ok(block);return block[0];};
 for(const name of ['best-next-step','loan-import-offer'])assert.equal(exact(raw,name),exact(readerBaselineHtml,name),name);
 for(const selector of ['a[href]','button','img','[data-module]','[data-track-location]','[data-iphone-handoff]','[data-loan-offer]'])assert.deepEqual(article.querySelectorAll(selector).map(canonicalRecord),originalArticle.querySelectorAll(selector).map(canonicalRecord),selector+' attributes');
 assert.deepEqual(article.querySelectorAll('[id]').map(n=>n.id),originalArticle.querySelectorAll('[id]').map(n=>n.id));
 for(const selector of ['h1','h2','h3','h4','p','li','summary','dt','dd','td','th','caption'])assert.deepEqual(article.querySelectorAll(selector).map(normalizedText).sort(),originalArticle.querySelectorAll(selector).map(normalizedText).sort(),selector+' complete original text');
 const hero=current.querySelector('.plrt-hero'), example=hero.querySelector('.plrt-hero-example');
 assert.equal(normalizedText(hero.querySelector('.plrt-button')),'Try the free web example');assert.equal(hero.querySelector('.plrt-button').getAttribute('href'),'/tools/personal-loan-payment-tracker/#worked-example');
 assert.equal(normalizedText(example.querySelector('a')),'See the breakdown');assert.equal(example.querySelector('a').getAttribute('href'),'#loan-example');
 assert.deepEqual(example.querySelectorAll('dt').map(normalizedText),['Loan balance','Still due on this $200 installment']);assert.deepEqual(example.querySelectorAll('dd').map(normalizedText),['$1,050','$50']);
 assert.equal(example.querySelector('.plrt-example-statement .plrt-installment-progress'),null);
 assert.ok(example.querySelector('.plrt-installment-card[data-motion] .plrt-installment-progress[aria-hidden="true"]'));
 assert.ok(example.querySelector('.plrt-installment-card').className.split(/\s+/).includes('motion-paused'));
 assert.deepEqual(current.querySelectorAll('link[rel="stylesheet"]').map(n=>n.getAttribute('href')),['/styles/reader.css','/styles/app-language-support.css','../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/loan-import-entry.css?v=20260925-mobile-layout-1','/styles/app-screens.css?v=20261215-1','/styles/reader-loan-import.css','/styles/reader-personal-loan.css']);
 const scripts=value=>[...value.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/g)].map(m=>({src:m[1],tag:m[0]}));const previousScripts=scripts(readerBaselineHtml).filter(n=>!n.src.includes('/assets/js/'));assert.equal(previousScripts.length,5);const remaining=scripts(raw).map(n=>n.tag);for(const old of previousScripts){const index=remaining.indexOf(old.tag);assert.notEqual(index,-1);remaining.splice(index,1);}assert.deepEqual(remaining,['<script src="/scripts/reader.js"></script>']);
 assert.equal(createHash('sha256').update(css).digest('hex'),expectedReaderCssHash,'actual reader CSS bytes');
 assert.match(css,/\.reader-personal-loan:not\(\.reader-ready\).*animation:none/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
}
test('actual reader loan preserves the complete 9f9ffa29 semantics, loaded CSS, two example transitions and private hooks',()=>{
 assertCurrentReaderLoan(readerCurrentHtml,readerCurrentCss);
});
test('reader loan gate rejects copy, amount, destination, tracking, schema, native-hook and CSS mutations',()=>{
 const changes=[
  raw=>raw.replace('Try the free web example','Try an altered example'),
  raw=>raw.replace('See the breakdown','Changed breakdown'),
  raw=>raw.replace('$1,050','$1,051'),
  raw=>raw.replace('/tools/personal-loan-payment-tracker/#worked-example','/tools/personal-loan-payment-tracker/#changed'),
  raw=>raw.replace('personal_loan_example_app_store','changed_tracking'),
  raw=>raw.replace('data-iphone-handoff-replaces="personal-loan-solution-primary-download"','data-iphone-handoff-replaces="changed"'),
  raw=>raw.replace('2026-12-12','2026-12-13'),
  raw=>raw.replace('href="/styles/reader-personal-loan.css"','href="/styles/changed.css"'),
 ];
 for(const [index,mutate] of changes.entries()){const changed=mutate(readerCurrentHtml);assert.notEqual(changed,readerCurrentHtml);assert.throws(()=>assertCurrentReaderLoan(changed,readerCurrentCss),"mutation "+index);}
 assert.throws(()=>assertCurrentReaderLoan(readerCurrentHtml,readerCurrentCss+'\n/* unreviewed */'));
});
