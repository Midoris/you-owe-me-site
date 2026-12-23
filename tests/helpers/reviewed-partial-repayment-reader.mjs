import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';

// 039 only: exact full hashes and unique presentation fragments, no row clones.
export const partialRepaymentReaderReview=Object.freeze({
  "file": "tools/partial-repayment-calculator/index.html",
  "before": "4755bc6b34022a2de7c612abdb46dfe16669dd98ae3b272b27a473318193a163",
  "after": "3d07d88ddbad817f88c393153f29a403dbb8443056fb0301c67fd6bdc47df79c",
  "cssFile": "styles/reader-partial-repayment.css",
  "css": "9c267aaaf4c61f1123bf4b748d80cf9324b70e15fb949fca635ebcd9fd8d94bc",
  "controllerFile": "scripts/partial-repayment-calculator.js",
  "controller": "e783e01f31bf019cd9710ccbe9d27e0c8d4d4598e2b482b43766d8cdf5fa8f85",
  "presentationFile": "scripts/reader-partial-repayment.js",
  "presentation": "b2105adb7c07033f363e6bc25941a2aef6183f1a9286b7737891a4fa8bbdbd7e"
});
export const partialRepaymentReaderFragments=Object.freeze([
  [
    "\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-loan-import.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-partial-repayment.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n",
    "\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"../../assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"../../assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"../../styles/site-nav.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/best-next-step.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/partial-repayment-calculator.css?v=partial20261212-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n"
  ],
  [
    "\n  <body class=\"reader-page reader-partial-repayment is-preload tools-page partial-repayment-calculator-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n",
    "\n  <body class=\"is-preload tools-page partial-repayment-calculator-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n"
  ],
  [
    "\n      <nav id=\"nav\"><a href=\"/\" class=\"identity\"><img width=\"36\" height=\"36\" alt=\"\" src=\"/images/shared/brand/icon_3_0.png\">You Owe Me</a><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions</a></li>\n",
    "\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/\">You Owe Me</a></li>\n          <li><a href=\"/solutions/\">Solutions</a></li>\n"
  ],
  [
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul><div class=\"navend\"><a class=\"get\" href=\"https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=0ad25f49-9026-4d8b-99ea-9581a98702db&amp;pt=117888502&amp;ct=website_cta&amp;mt=8\" data-cta-location=\"navigation\">Get the app <svg class=\"sym\" aria-hidden=\"true\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-6-6 6 6-6 6\"/></svg></a><button class=\"menu\" type=\"button\" aria-controls=\"navigation\" aria-label=\"Open menu\" aria-expanded=\"false\"><svg class=\"sym menu\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M3 8h18M3 16h18\"/></svg><svg class=\"sym close\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M5 5l14 14M19 5 5 19\"/></svg></button></div></nav><div class=\"read-progress\" aria-hidden=\"true\"></div>\n\n      <div id=\"main\" role=\"main\">\n        <article class=\"post featured\">\n",
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n"
  ],
  [
    "<section class=\"prc-compact-hero\">\n<div class=\"prc-hero-copy\"><h1><span>Partial Repayment</span> Calculator</h1>\n<p>Start with one amount owed. Subtract each payment to see what’s left.</p>\n<p class=\"prc-scope\">No interest or fees calculated.</p>\n<a class=\"prc-primary-button prc-start\" href=\"#partial-repayment-calculator\">Calculate the remaining balance</a>\n<div class=\"prc-hero-example\">\n",
    "<section class=\"prc-compact-hero\">\n<h1>Partial Repayment Calculator</h1>\n<p>Start with one amount owed. Subtract each payment to see what’s left.</p>\n<div class=\"prc-hero-example\">\n"
  ],
  [
    "</p>\n<div class=\"prc-phone-trail\" data-motion aria-hidden=\"true\"><i></i><i></i><i></i><i></i></div>\n<span class=\"prc-example-control\"><a class=\"prc-secondary-button\" data-calculator-fallback href=\"#partial-repayment-example\">Worked example</a><button type=\"button\" class=\"prc-secondary-button\" data-example=\"temporary-support\" disabled hidden>Try this example</button></span>\n</div>\n</div>\n<div class=\"prc-split-scene\" data-motion aria-hidden=\"true\">\n<div class=\"prc-scene-start\"><span>Original amount</span><b>$720</b></div>\n<div class=\"prc-scene-pieces\"><div><i></i><span>−$200</span></div><div><i></i><span>−$150</span></div><div><i></i><span>−$100</span></div><div><i></i></div></div>\n<div class=\"prc-scene-remainder\"><span>Remaining balance</span><strong>$270<span>.00</span></strong></div>\n</div>\n</section>\n",
    "</p>\n<span class=\"prc-example-control\"><a class=\"prc-secondary-button\" data-calculator-fallback href=\"#partial-repayment-example\">Worked example</a><button type=\"button\" class=\"prc-secondary-button\" data-example=\"temporary-support\" disabled hidden>Try this example</button></span>\n</div>\n<p class=\"prc-scope\">No interest or fees calculated.</p>\n</section>\n"
  ],
  [
    "<h2 id=\"partial-repayment-calculator-title\" class=\"sr-only\">Calculate the remaining balance</h2>\n<p class=\"prc-privacy-note\">This page doesn’t save your entries. Copy your result before leaving. No interest or fees are calculated.</p>\n<div class=\"prc-tool-shell prc-calculator-layout\">\n",
    "<h2 id=\"partial-repayment-calculator-title\" class=\"sr-only\">Calculate the remaining balance</h2>\n<div class=\"prc-tool-shell prc-calculator-layout\">\n"
  ],
  [
    "                </details>\n</fieldset>\n",
    "                </details>\n<p class=\"prc-privacy-note\">This page doesn’t save your entries. Copy your result before leaving. No interest or fees are calculated.</p>\n</fieldset>\n"
  ],
  [
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"message\" aria-label=\"Copy message to compare records\" disabled>Copy message</button>\n<div class=\"prc-copy-feedback\" data-prc-copy-feedback=\"message\"><span class=\"prc-copy-status\" aria-live=\"polite\" data-copy-status>\n</span></div>\n</section>\n",
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"message\" aria-label=\"Copy message to compare records\" disabled>Copy message</button>\n<span class=\"prc-copy-status\" aria-live=\"polite\" data-copy-status>\n</span>\n</section>\n"
  ],
  [
    "<p>Payments stay in the order you entered them. Earlier payments and adjustments are applied once before this list.</p>\n<div class=\"prc-table-wrap\" tabindex=\"0\" role=\"region\" aria-label=\"Remaining balance after each listed payment\">\n<table class=\"prc-history-table\" role=\"table\">\n",
    "<p>Payments stay in the order you entered them. Earlier payments and adjustments are applied once before this list.</p>\n<div class=\"prc-table-wrap\">\n<table class=\"prc-history-table\" role=\"table\">\n"
  ],
  [
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"summary\" aria-label=\"Copy summary of repayments\" disabled>Copy summary</button>\n<div class=\"prc-copy-feedback\" data-prc-copy-feedback=\"summary\"></div>\n</details>\n",
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"summary\" aria-label=\"Copy summary of repayments\" disabled>Copy summary</button>\n</details>\n"
  ],
  [
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"record\" aria-label=\"Copy record note\" disabled>Copy record note</button>\n<div class=\"prc-copy-feedback\" data-prc-copy-feedback=\"record\"></div>\n</details>\n",
    "<button type=\"button\" class=\"prc-copy-button\" data-copy-output=\"record\" aria-label=\"Copy record note\" disabled>Copy record note</button>\n</details>\n"
  ],
  [
    "            <p>Maya covered $720 for rent and groceries. Alex repaid $200 first, then $150, then $100. The total repaid is $450, so $270 is still open.</p>\n            <div class=\"prc-static-table-wrap\" tabindex=\"0\" role=\"region\" aria-label=\"Example partial repayments toward one amount\">\n              <table role=\"table\" class=\"prc-static-table\">\n",
    "            <p>Maya covered $720 for rent and groceries. Alex repaid $200 first, then $150, then $100. The total repaid is $450, so $270 is still open.</p>\n            <div class=\"prc-static-table-wrap\">\n              <table role=\"table\" class=\"prc-static-table\">\n"
  ],
  [
    "\n    <script type=\"module\" src=\"../../scripts/analytics.js?v=komoney20261106\"></script>\n",
    "\n    <script src=\"../../assets/js/jquery.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"../../assets/js/browser.min.js\"></script>\n    <script src=\"../../assets/js/breakpoints.min.js\"></script>\n    <script src=\"../../assets/js/util.js\"></script>\n    <script src=\"../../assets/js/main.js?v=kohome20261106\"></script>\n    <script type=\"module\" src=\"../../scripts/analytics.js?v=komoney20261106\"></script>\n"
  ],
  [
    "  <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n    <script src=\"/scripts/reader-partial-repayment.js\"></script>\n</body>\n",
    "  <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n</body>\n"
  ]
].map(pair=>Object.freeze(pair)));
const sha=value=>createHash('sha256').update(value).digest('hex');
const asText=value=>Buffer.isBuffer(value)?value.toString('utf8'):String(value);
export function normalizeReviewedPartialRepaymentReaderSource(source,file){
 if(file!==partialRepaymentReaderReview.file||sha(source)!==partialRepaymentReaderReview.after)return source;
 let restored=asText(source);
 for(const[now,before]of partialRepaymentReaderFragments){assert.equal(restored.split(now).length,2,'039 unique fragment');restored=restored.replace(now,()=>before)}
 assert.equal(sha(restored),partialRepaymentReaderReview.before,'039 exact accepted9f inverse');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,ignore=[])=>Object.fromEntries([...n.attributes].filter(([k])=>!ignore.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const rec=(n,ignore=[])=>({tag:n.tagName,attrs:attrs(n,ignore)});
const key=v=>JSON.stringify(v);
function retain(actual,original,label){const left=actual.map(key);for(const value of original.map(key)){const i=left.indexOf(value);assert.notEqual(i,-1,label+': '+value);left.splice(i,1)}return left.map(JSON.parse)}
export function assertActivePartialRepaymentReader(actual,original,css,controller,presentation,{verifyDigests=true}={}){
 const review=partialRepaymentReaderReview;
 if(verifyDigests){assert.equal(sha(original),review.before,'039 accepted9f source');assert.equal(sha(actual),review.after,'039 exact active HTML');assert.equal(sha(css),review.css,'039 exact reviewed CSS');assert.equal(sha(controller),review.controller,'039 unchanged full calculator');assert.equal(sha(presentation),review.presentation,'039 exact presentation script');}
 const now=parseStaticPage(asText(actual)),was=parseStaticPage(asText(original)),select=(d,s)=>d.querySelectorAll(s),sorted=a=>a.sort((a,b)=>key(a).localeCompare(key(b)));
 for(const s of ['title','meta','link[rel="canonical"]','link[hreflang]','time'])assert.deepEqual(select(now,s).map(n=>({...rec(n),text:text(n)})),select(was,s).map(n=>({...rec(n),text:text(n)})),s);
 const schemas=s=>[...asText(s).matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.deepEqual(schemas(actual),schemas(original),'all search/FAQ schemas');
 for(const s of ['h1','h2','h3','h4','p','li','td','th','summary','label','legend','option','figcaption'])assert.deepEqual(sorted(select(now.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),sorted(select(was.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),'all original authored '+s);
 const links=d=>select(d,'a[href]').map(n=>rec(n,['class']));
 const store='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=0ad25f49-9026-4d8b-99ea-9581a98702db&pt=117888502&ct=website_cta&mt=8';
 assert.deepEqual(retain(links(now),links(was),'all original URLs/parameters/ARIA/tracking'),[{tag:'a',attrs:{'data-cta-location':'navigation',href:store}},{tag:'a',attrs:{href:'#partial-repayment-calculator'}}]);
 for(const s of ['input,select,textarea,form','[data-action]','[data-example]','[data-calculator-fallback]','[data-copy-output]','[data-copy-status]','[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-iphone-handoff-replaceable]','[data-track-event]','[data-track-location]','[data-step-analytics-id]','details','summary','[data-summary]','[data-output]','[data-progress-bar]','[data-progress-fill]'])assert.deepEqual(select(now,s).map(n=>rec(n)),select(was,s).map(n=>rec(n)),s+' exact source attributes');
 const menu=now.querySelector('button.menu');assert.equal(menu.getAttribute('aria-controls'),'navigation');assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(menu.getAttribute('aria-label'),'Open menu');assert.ok(now.querySelector('#navigation'));assert.equal(now.querySelectorAll('button').length,was.querySelectorAll('button').length+1);
 const media=retain(select(now,'img').map(n=>rec(n)),select(was,'img').map(n=>rec(n)),'original badge and QR');assert.deepEqual(media,[rec(now.querySelector('#nav .identity img'))]);assert.equal(media[0].attrs.src,'/images/shared/brand/icon_3_0.png');
 for(const n of select(was,'[id]'))assert.ok(now.querySelector('[id="'+n.id+'"]'),'original anchor '+n.id);const ids=select(now,'[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'no duplicate IDs');
 const tableBlocks=s=>[...asText(s).matchAll(/<table\b[\s\S]*?<\/table>/g)].map(m=>m[0]);assert.deepEqual(tableBlocks(actual),tableBlocks(original),'both raw source tables unchanged, including every cell, scope, role and label');assert.equal(tableBlocks(actual).length,2);
 for(const s of ['.prc-table-wrap','.prc-static-table-wrap']){assert.equal(now.querySelector(s).getAttribute('role'),'region');assert.equal(now.querySelector(s).getAttribute('tabindex'),'0')}
 const handoff=now.querySelector('[data-iphone-handoff]'),badge=now.querySelector('#prc-app-download');assert.equal(select(now,'[data-iphone-handoff]').length,1);assert.equal(handoff.getAttribute('data-cta-location'),'partial_repayment_calculator_iphone_handoff');assert.equal(handoff.getAttribute('data-iphone-handoff-mode'),'visible');assert.equal(handoff.getAttribute('data-iphone-handoff-replaces'),'prc-app-download');assert.equal(handoff.hasAttribute('hidden'),true);assert.equal(badge.getAttribute('href'),store);assert.equal(badge.getAttribute('data-cta-location'),'main');assert.equal(badge.hasAttribute('data-iphone-handoff-replaceable'),true);assert.equal(badge.hasAttribute('hidden'),false);assert.equal(handoff.contains(badge),false);assert.equal(handoff.querySelector('a').getAttribute('href'),store);
 assert.deepEqual(attrs(handoff.querySelector('[data-iphone-handoff-qr]')),{alt:'QR code to open You Owe Me in the App Store',class:'iphone-handoff__qr','data-iphone-handoff-qr':'',height:'408',loading:'lazy',src:'/images/shared/iphone-handoff/money-owed.png',width:'408'},'actual039 QR image');assert.deepEqual([...new URL(store).searchParams],[['ppid','0ad25f49-9026-4d8b-99ea-9581a98702db'],['pt','117888502'],['ct','website_cta'],['mt','8']]);
 const scripts=s=>[...asText(s).matchAll(/<script\b[^>]+src="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);assert.deepEqual(scripts(actual),[...scripts(original).filter(s=>!s.includes('/assets/js/')),'<script src="/scripts/reader.js"></script>','<script src="/scripts/reader-partial-repayment.js"></script>'],'all functional tags/loading modes; explicit reader scripts prevent a missing-mobile-menu regression');
 const analytics=asText(actual).match(/<script\b[^>]*\bsrc="[^"]*\/analytics\.js[^"]*"[^>]*><\/script>/)?.[0];assert.equal(analytics,'<script type="module" src="../../scripts/analytics.js?v=komoney20261106"></script>');assert.equal(new URL(analytics.match(/src="([^"]+)"/)[1],'https://you-owe-me.com/tools/partial-repayment-calculator/').href,'https://you-owe-me.com/scripts/analytics.js?v=komoney20261106');
 assert.deepEqual(select(now,'link[rel="stylesheet"]').map(n=>n.getAttribute('href')),['/styles/reader.css','/styles/reader-loan-import.css','/styles/reader-partial-repayment.css','/styles/app-language-support.css','/styles/loan-import-entry.css?v=20260925-mobile-layout-1','/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1']);
 assert.equal(now.querySelector('body').className.split(' ')[0],'reader-page');assert.equal(select(now,'h1').length,1);assert.ok(now.querySelector('.read-progress'));assert.equal(now.querySelector('#main').getAttribute('role'),'main');
 for(const marker of ['best-next-step','loan-import-offer']){const block=s=>asText(s).match(new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->'))[0];assert.equal(block(actual),block(original),marker+' exact bytes')}
 const nojs=s=>asText(s).match(/<noscript>\s*<div class="prc-noscript">[\s\S]*?<\/noscript>/)[0];assert.equal(nojs(actual),nojs(original),'manual/noJS fallback exact bytes');assert.equal(now.querySelector('[data-prc-controls]').hasAttribute('disabled'),true);
 for(const s of ['.prc-split-scene','.prc-phone-trail']){assert.equal(now.querySelector(s).getAttribute('aria-hidden'),'true');assert.equal(now.querySelector(s).hasAttribute('data-motion'),true)}assert.equal(select(now,'.prc-phone-trail i').length,4);assert.equal(select(now,'.prc-scene-pieces span').map(text).join(','),'−$200,−$150,−$100');assert.equal(text(now.querySelector('.prc-scene-remainder strong')),'$270.00');
 const position=token=>asText(actual).indexOf(token);assert.ok(position('class="prc-scope"')<position('class="prc-primary-button prc-start"'));assert.ok(position('class="prc-privacy-note"')>position('id="partial-repayment-calculator"'));assert.ok(position('class="prc-privacy-note"')<position('id="prc-original"'));
 const slots=select(now,'[data-prc-copy-feedback]');assert.deepEqual(slots.map(n=>n.getAttribute('data-prc-copy-feedback')),['message','summary','record']);assert.equal(slots[0].querySelector('[data-copy-status]'),now.querySelector('[data-copy-status]'));assert.equal(select(now,'[data-copy-status]').length,1);
 for(const selector of ['prc-phone-trail','prc-scene-pieces']){const rules=[...asText(css).matchAll(new RegExp('\\.reader-partial-repayment \\.'+selector+'\\{([^}]+)\\}','g'))].filter(rule=>/(?:^|;)display:grid(?:;|$)/.test(rule[1]));assert.equal(rules.length,1,selector+' one grid rule');assert.match(rules[0][1],/(?:^|;)grid-template-columns:200fr 150fr 100fr 270fr(?:;|$)/,selector+' exact proportional source amounts')} assert.match(asText(css),/prefers-reduced-motion:reduce/);assert.match(asText(css),/animation-play-state:paused/);assert.match(asText(css),/scroll-margin-block:16px/);assert.match(asText(css),/\.prc-summary-grid>div:has\(\.prc-long-money\)\{grid-column:1\/-1\}/);assert.match(asText(css),/font-size:clamp\(1rem,calc\(175cqw \/ var\(--prc-money-chars\)\),2\.625rem\)/);assert.match(asText(css),/white-space:nowrap;overflow-wrap:normal/);assert.doesNotMatch(asText(css),/(?:#main|\.post\.featured)\s*\{[^}]*overflow\s*:\s*hidden/);
 assert.match(asText(css),/\.prc-summary-grid>div>span\{/);assert.match(asText(css),/td\.prc-long-money\{min-width:14rem\}/);
 assert.doesNotMatch(asText(presentation),/dataset|localStorage|sessionStorage|fetch\(|sendBeacon|dispatchEvent|\.value\s*=|getSelection|ResizeObserver/,'no field writes, data cache, transmissions, selection changes or font resizing observer');assert.match(asText(presentation),/match\[1\]\.length > 9 \|\| currency\.length \+ match\[1\]\.length > 8/);assert.match(asText(presentation),/if \(element\.querySelector\('\.prc-money-pack'\)\) return/);assert.match(asText(presentation),/box\.top < 16 \|\| box\.bottom > innerHeight - 16/);assert.match(asText(presentation),/block:'nearest', inline:'nearest', behavior:'instant'/);
}
