import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(['tools/split-expense-calculator/index.html']);
import {restoreReviewedSplitTop10Source} from '../tests/helpers/reviewed-split-top10.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedMoneyOwedClaritySource,normalizeReviewedSplitNamesSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
// The immutable source defines the exact reviewed reader transformation.
// Every active read remains bound to the actual working file.
const readerFile='tools/split-expense-calculator/index.html',readerBase='9f9ffa29e9e0e199339aa4150a39f10ab9e9047d';
const readerOriginal=execFileSync('git',['show',readerBase+':'+readerFile],{encoding:'utf8'});
const read=file=>projectSeoQueue(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file);
const base='f357375b3e175131a8cf9b145e9fa28476da4356';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/split-names-reviewed-admissions.json'));
const page=read('tools/split-expense-calculator/index.html'),doc=parseStaticPage(page);

const reviewedReaderPairs=[
 [
  "}\n    </script>\n\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-calculator.css\" />\n  </head>\n\n  <body class=\"reader-page reader-split-calculator tools-page calculator-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n        <a href=\"/\" class=\"logo\">You Owe Me</a>\n      </header>\n\n      <nav id=\"nav\"><a href=\"/\" class=\"identity\"><img width=\"36\" height=\"36\" alt=\"\" src=\"/images/shared/brand/icon_3_0.png\">You Owe Me</a><ul class=\"links\" id=\"navigation\">\n\n          <li><a href=\"/solutions/\">Solutions</a></li>\n          <li><a href=\"/features/\">Features</a></li>\n          <li><a href=\"/reviews/\">Reviews</a></li>\n          <li class=\"active\"><a href=\"/tools/\">Tools</a></li>\n          <li><a href=\"/compare/\">Compare</a></li>\n          <li><a href=\"/blog/\">Blog</a></li>\n        </ul><div class=\"navend\"><a class=\"get\" href=\"https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=7f9074ac-4090-4e07-aebe-c5722e76eedc&amp;pt=117888502&amp;ct=website_cta&amp;mt=8\" data-cta-location=\"navigation\">Get the app <svg class=\"sym\" aria-hidden=\"true\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-6-6 6 6-6 6\"/></svg></a><button class=\"menu\" type=\"button\" aria-controls=\"navigation\" aria-label=\"Open menu\" aria-expanded=\"false\"><svg class=\"sym menu\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M3 8h18M3 16h18\"/></svg><svg class=\"sym close\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M5 5l14 14M19 5 5 19\"/></svg></button></div></nav><div class=\"read-progress\" aria-hidden=\"true\"></div>\n\n      <div id=\"main\" role=\"main\">\n        <article class=\"post featured\">\n          <nav class=\"lt-breadcrumb\" aria-label=\"Breadcrumb\">\n            <a href=\"../../\">Home</a>\n",
  "}\n    </script>\n\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"../../assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"../../assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"../../styles/site-nav.css?v=ar20261020\" />\n    <link rel=\"stylesheet\" href=\"../../styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/split-expense-calculator.css?v=split20261212-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/best-next-step.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\" />\n  </head>\n\n  <body class=\"is-preload tools-page calculator-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n        <a href=\"/\" class=\"logo\">You Owe Me</a>\n      </header>\n\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/\">You Owe Me</a></li>\n          <li><a href=\"/solutions/\">Solutions</a></li>\n          <li><a href=\"/features/\">Features</a></li>\n          <li><a href=\"/reviews/\">Reviews</a></li>\n          <li class=\"active\"><a href=\"/tools/\">Tools</a></li>\n          <li><a href=\"/compare/\">Compare</a></li>\n          <li><a href=\"/blog/\">Blog</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n          <nav class=\"lt-breadcrumb\" aria-label=\"Breadcrumb\">\n            <a href=\"../../\">Home</a>\n"
 ],
 [
  "            <div class=\"lt-toolsHeroCopy\">\n              <p class=\"lt-eyebrow\">Free tool</p>\n              <header class=\"major\">\n                <h1><span class=\"rsc-heading-accent\">Split Expense</span> Calculator</h1>\n              </header>\n              <p class=\"lt-heroBody\">\n                Add what everyone paid. See each person’s share and who needs to pay whom.\n",
  "            <div class=\"lt-toolsHeroCopy\">\n              <p class=\"lt-eyebrow\">Free tool</p>\n              <header class=\"major\">\n                <h1>Split Expense Calculator</h1>\n              </header>\n              <p class=\"lt-heroBody\">\n                Add what everyone paid. See each person’s share and who needs to pay whom.\n"
 ],
 [
  "                <a href=\"/tools/\" class=\"split-tools-backlink\">Back to all tools</a>\n              </div>\n            </div>\n            <div class=\"calculator-hero-visual rsc-example-scene\" aria-hidden=\"true\">\n              <img class=\"rsc-receipt-object\" src=\"/assets/home/objects/receipt.webp\" width=\"400\" height=\"400\" alt=\"\" decoding=\"async\" />\n              <div class=\"rsc-scene-paper\">\n                <div class=\"rsc-example-payment\"><span>Sam <i>→</i> Alex</span><strong>$25</strong></div>\n                <div class=\"rsc-example-payment\"><span>Sam <i>→</i> Mia</span><strong>$10</strong></div>\n              </div>\n            </div>\n          </section>\n\n",
  "                <a href=\"/tools/\" class=\"split-tools-backlink\">Back to all tools</a>\n              </div>\n            </div>\n            <div class=\"calculator-hero-visual\" aria-hidden=\"true\">\n              <span></span>\n              <span></span>\n              <span></span>\n            </div>\n          </section>\n\n"
 ],
 [
  "    <script src=\"/scripts/anniversary-announcement.js?v=kohome20261106\"></script>\n    <script type=\"module\" src=\"../../scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n  </body>\n</html>\n",
  "    <script src=\"/scripts/anniversary-announcement.js?v=kohome20261106\"></script>\n    <script type=\"module\" src=\"../../scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"../../assets/js/jquery.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"../../assets/js/browser.min.js\"></script>\n    <script src=\"../../assets/js/breakpoints.min.js\"></script>\n    <script src=\"../../assets/js/util.js\"></script>\n    <script src=\"../../assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n  </body>\n</html>\n"
 ]
];
const actualReaderPage=projectSeoQueue(readStoreAgeParent(new URL('../'+readerFile,import.meta.url),'utf8'),readerFile);
const readerCssFile='styles/reader-split-calculator.css';
const actualReaderCss=readStoreAgeParent(new URL('../'+readerCssFile,import.meta.url),'utf8');
const reviewedReaderCssSha='1e2611035c3fab56e113f153d61948cac92fbefc1e256351ad6a3a9e710e11fd';
function reverseReaderSplit(raw) {
 raw=restoreReviewedSplitTop10Source(raw,readerFile);
 let restored=raw;
 for(const[now,was]of reviewedReaderPairs){assert.equal(restored.split(now).length,2,'exact unique reviewed fragment');restored=restored.replace(now,()=>was);}
 assert.equal(restored,readerOriginal,'whole source after exact inverse');return restored;
}
const scriptTags=raw=>[...raw.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/g)].map(m=>({src:m[1],tag:m[0]}));
const originalBusinessScripts=scriptTags(readerOriginal).filter(x=>!x.src.includes('/assets/js/'));
assert.equal(originalBusinessScripts.length,7);
const scriptFile=src=>new URL(src,'https://you-owe-me.com/tools/split-expense-calculator/').pathname.slice(1);
const originalBusinessBytes=Object.fromEntries(originalBusinessScripts.map(x=>{const f=scriptFile(x.src);return[f,execFileSync('git',['show',readerBase+':'+f])]}));
const actualBusinessBytes=Object.fromEntries(Object.keys(originalBusinessBytes).map(f=>[f,readStoreAgeParent(new URL('../'+f,import.meta.url))]));
function assertReaderSplit(raw,css,scripts=actualBusinessBytes) {
 raw=restoreReviewedSplitTop10Source(raw,readerFile);
 scripts=Object.fromEntries(Object.entries(scripts).map(([file,value])=>[file,restoreReviewedSplitTop10Source(value,file)]));
 reverseReaderSplit(raw);
 const actual=parseStaticPage(raw),original=parseStaticPage(readerOriginal),attributes=n=>Object.fromEntries([...n.attributes]);
 assert.ok(actual.querySelector('body').className.split(/\s+/).includes('reader-split-calculator'));
 assert.equal(actual.querySelector('h1').textContent,original.querySelector('h1').textContent);
 for(const selector of ['head meta','link[rel="canonical"]','link[rel="alternate"]','time'])assert.deepEqual(actual.querySelectorAll(selector).map(attributes),original.querySelectorAll(selector).map(attributes),selector);
 const calculator=value=>value.slice(value.indexOf('<section class="lt-toolsSection split-calculator"'),value.indexOf('<p class="calculator-use-cases"'));
 assert.ok(calculator(readerOriginal).length>7000);assert.equal(calculator(raw),calculator(readerOriginal),'original complete calculator controls, actions, privacy and QR block');
 const block=value=>value.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];assert.equal(block(raw),block(readerOriginal));
 assert.deepEqual(actual.querySelectorAll('link[rel="stylesheet"]').map(x=>x.getAttribute('href')),['/styles/reader.css','../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/app-language-support.css','/styles/anniversary-signals.css?v=anniversary-signals-1','/styles/reader-split-calculator.css']);
 const actualScripts=scriptTags(raw).map(x=>x.tag);for(const script of originalBusinessScripts){const index=actualScripts.indexOf(script.tag);assert.notEqual(index,-1);actualScripts.splice(index,1);}assert.deepEqual(actualScripts,['<script src="/scripts/reader.js"></script>']);
 assert.deepEqual(Object.keys(scripts).sort(),Object.keys(originalBusinessBytes).sort());for(const f of Object.keys(scripts))assert.deepEqual(scripts[f],originalBusinessBytes[f],f+' unchanged business controller');
 assert.equal(createHash('sha256').update(css).digest('hex'),reviewedReaderCssSha,'actual loaded page-specific CSS bytes');
 assert.doesNotMatch(css,/@import|url\(\s*['"]?(?:https?:)?\/\//i);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);assert.match(css,/body\.reader-split-calculator \.settlement-item\{animation:none/);
 assert.match(css,/@keyframes rsc-result-confirm/);
}

test('split-names reviewed inverses remain unique, path-bound, byte-exact and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),['scripts/split-expense-calculator.js','tools/split-expense-calculator/index.html','styles/split-expense-calculator.css','content/content-registry.mjs','sitemap.xml','content/site-locales.mjs','assets/css/noscript.css'].sort());
 for(const[file,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedMoneyOwedClaritySource(read(file),file),parent=old(file);let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedSplitNamesSource(current,file),parent,file);assert.equal(normalizeReviewedSplitNamesSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedSplitNamesSource(normalizeReviewedSplitNamesSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedSplitNamesSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedSplitNamesSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full chain');
  for(const[now]of pairs){for(const position of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedSplitNamesSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),normalizeReviewedSeoSource(parent,file),file);}assert.notEqual(normalizeReviewedSplitNamesSource(current+now,file),parent,file+': duplicate');}
 }
});

test('raw English copy, original search identity and two local Store badges match the approved scope',()=>{
 // Restore only this reviewed shell, from the real current document, before
 // replaying every historical raw-copy/style-version assertion unchanged.
 const page=reverseReaderSplit(read(readerFile)),doc=parseStaticPage(page);
 const parent=parseStaticPage(old('tools/split-expense-calculator/index.html'));
 for(const selector of ['title','h1'])assert.equal(doc.querySelector(selector).textContent,parent.querySelector(selector).textContent);
 assert.equal(doc.querySelector('.calculator-hero .privacy-note').textContent,'No account needed. Copy or share the result.');
 assert.equal(doc.querySelector('[data-people-summary]').textContent,'People (3): edit or remove');
 assert.equal(doc.querySelector('[data-result-app-title]').textContent,'Getting paid back in parts?');
 assert.equal(doc.querySelector('[data-result-app-message]').textContent,'Enter what’s owed in You Owe Me. Record each payment to see what’s left. Only you need the app.');
 assert.match(page,/<strong>Net balance = amount paid − share of expenses\.<\/strong> A positive balance means you get money back\. A negative balance means you owe the difference\. The calculator suggests who pays whom\. It doesn’t send money or track later repayments\./);
 const badges=doc.querySelectorAll('img').filter(node=>node.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(badges.length,2);for(const img of badges){assert.equal(img.getAttribute('width'),'120');assert.equal(img.getAttribute('height'),'40');assert.ok(img.getAttribute('alt'));}
 assert.doesNotMatch(page,/tools\.applemediaservices\.com\/api\/badges/);assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');
 assert.match(page,/split-expense-calculator\.js\?v=split20261212-1/);assert.match(page,/split-expense-calculator\.css\?v=split20261212-1/);assert.match(page,/"dateModified": "2026-12-12"/);assert.match(page,/<time datetime="2026-12-12">December 12, 2026<\/time>/);
 const attrs=node=>Object.fromEntries([...node.attributes]);assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parent.querySelectorAll('link[rel="alternate"]').map(attrs));assert.deepEqual(doc.querySelectorAll('a[href]').map(attrs),parent.querySelectorAll('a[href]').map(attrs),'no new or changed destinations or tracking');
});

test('only English phone CSS is appended; original models and transfer contract stay byte-exact',()=>{
 const file='styles/split-expense-calculator.css',css=read(file),before=old(file);assert.ok(css.startsWith(before));const appended=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');
 for(const rule of appended.matchAll(/([^{}]+)\{([^{}]*)\}/g))assert.ok(rule[1].trim().startsWith('html[lang="en"] body.calculator-page'),rule[1]);
 assert.match(appended,/grid-template-columns: max-content minmax\(0, 6\.5rem\)/);assert.match(appended,/\.people-disclosure\[open\]/);assert.match(appended,/\.split-maintenance-separator\s*\{\s*display: none/);
 for(const file of ['scripts/tool-transfer.js','scripts/split-expense-locale.js','tests/tool-transfer.test.cjs','tests/fixtures/tool-transfer-fixtures.json'])assert.equal(read(file),old(file),file);
});


test('shared no-JS fallback drops only the dead import and all 149 consumers already load the correct Font Awesome file',()=>{
 const file='assets/css/noscript.css',before=execFileSync('git',['show',base+':'+file]),removed=Buffer.from('@import url(font-awesome.min.css);\n'),current=readStoreAgeParent(new URL('../'+file,import.meta.url));assert.deepEqual(before.subarray(0,removed.length),removed);assert.deepEqual(current,before.subarray(removed.length),'every remaining byte and mixed newline is preserved');
 const files=[];const walk=dir=>{for(const entry of readdirSync(new URL('../'+dir,import.meta.url),{withFileTypes:true})){if(entry.name==='.git')continue;const file=dir+entry.name;if(entry.isDirectory())walk(file+'/');else if(file.endsWith('.html'))files.push(file);}};walk('');const consumers=files.filter(file=>read(file).includes('noscript.css'));assert.equal(consumers.length,149);for(const file of consumers)assert.ok(read(file).includes('fontawesome-all.min.css'),file);
});


test('actual reader split is the exact reviewed shell transformation with original controls, SEO, data and seven byte-exact controllers',()=>{
 assertReaderSplit(actualReaderPage,actualReaderCss);
});
test('actual reader split rejects unreviewed fragments, duplicates, original-copy/action/metadata/controller and active CSS mutations',()=>{
 // Historical reader fragments are tested on their exact pre-pilot source;
 // current pilot fragments have separate raw mutation coverage in split-top10-runtime.
 const historicalPage=restoreReviewedSplitTop10Source(actualReaderPage,readerFile);
 for(const[now]of reviewedReaderPairs){const i=Math.floor(now.length/2),changed=historicalPage.replace(now,()=>now.slice(0,i)+'UNREVIEWED'+now.slice(i));assert.notEqual(changed,historicalPage);assert.throws(()=>assertReaderSplit(changed,actualReaderCss));assert.throws(()=>assertReaderSplit(historicalPage+now,actualReaderCss));}
 for(const[from,to]of [['Start calculating','Changed action'],['data-action="copy-summary"','data-action="changed-summary"'],['December 12, 2026','December 13, 2026'],['Sam pays Alex $25','Sam pays Alex $26'],['data-iphone-handoff-mode="visible"','data-iphone-handoff-mode="changed"'],['href="/styles/reader-split-calculator.css"','href="/styles/changed.css"']]){const changed=actualReaderPage.replace(from,to);assert.notEqual(changed,actualReaderPage);assert.throws(()=>assertReaderSplit(changed,actualReaderCss));}
 assert.throws(()=>assertReaderSplit(actualReaderPage,actualReaderCss+'\n/* unreviewed */'));
 const f='scripts/split-expense-calculator.js';assert.throws(()=>assertReaderSplit(actualReaderPage,actualReaderCss,{...actualBusinessBytes,[f]:Buffer.concat([actualBusinessBytes[f],Buffer.from('\n/* unreviewed */')])}));
});
