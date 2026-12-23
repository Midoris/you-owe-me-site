import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';

// 037 only: exact accepted9f inverse, with complete input/output hashes.
// Table transformations remove added accessibility attributes, never text.
export const paymentPlanReaderReview=Object.freeze({
  "file": "tools/payment-plan-calculator/index.html",
  "before": "0b93483906d6f73eb872a198740664a389f1f08d9da9ddb4f0673925a46b89de",
  "after": "05607f1260880724e9c7bde8d4552e28e222d10f10e0c7a6b68cc3c1ce497ef4",
  "cssFile": "styles/reader-payment-plan.css",
  "css": "a18f86f3922f8e06a1d72fa89540af66063fd0b752f0cfcf1a3b8d582d91c950",
  "controllerFile": "scripts/payment-plan-calculator.js",
  "controller": "222db9190b3a0c19f5d8590b28f647d09ce7e19d8a7afd81a47455216559a038",
  "presentationFile": "scripts/reader-payment-plan.js",
  "presentation": "8705c5b6e63b6f14f417a3a3cf929956ff1aa4baabbc7d16023ecaa30a0961b3"
});
export const paymentPlanReaderFragments=Object.freeze([
  [
    "\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-loan-import.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-payment-plan.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n",
    "\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"../../assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"../../assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"../../styles/site-nav.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/payment-plan-calculator.css?v=opening20261212-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/best-next-step.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n"
  ],
  [
    "\n  <body class=\"reader-page reader-payment-plan is-preload tools-page payment-plan-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n",
    "\n  <body class=\"is-preload tools-page payment-plan-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n"
  ],
  [
    "\n      <nav id=\"nav\"><a href=\"/\" class=\"identity\"><img width=\"36\" height=\"36\" alt=\"\" src=\"/images/shared/brand/icon_3_0.png\">You Owe Me</a><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions</a></li>\n",
    "\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/\">You Owe Me</a></li>\n          <li><a href=\"/solutions/\">Solutions</a></li>\n"
  ],
  [
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul><div class=\"navend\"><a class=\"get\" href=\"https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=d845bed2-b88d-47a2-854a-9aa0c35eb049&amp;pt=117888502&amp;ct=website_cta&amp;mt=8\" data-cta-location=\"navigation\">Get the app <svg class=\"sym\" aria-hidden=\"true\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-6-6 6 6-6 6\"/></svg></a><button class=\"menu\" type=\"button\" aria-controls=\"navigation\" aria-label=\"Open menu\" aria-expanded=\"false\"><svg class=\"sym menu\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M3 8h18M3 16h18\"/></svg><svg class=\"sym close\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M5 5l14 14M19 5 5 19\"/></svg></button></div></nav><div class=\"read-progress\" aria-hidden=\"true\"></div>\n\n      <div id=\"main\" role=\"main\">\n        <article class=\"post featured\">\n",
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n"
  ],
  [
    "            <div class=\"lt-toolsHeroCopy\">\n              <header class=\"major\"><h1>No-Interest <span>Payment Plan</span> Calculator</h1></header>\n              <p class=\"lt-heroBody\">Choose how much to pay each week, every two weeks or each month to see your payoff date. Or choose a date to find the payment amount.</p>\n              <div class=\"pp-start-actions\"><a href=\"#payment-plan-calculator\" class=\"pp-primary-link\">Create a simple repayment plan</a>\n                <button id=\"pp-example-title\" type=\"button\" class=\"pp-secondary-button\" data-action=\"load-example\" aria-describedby=\"pp-example-help\">Load $520 example</button>\n                <a href=\"#payment-plan-examples\" class=\"lt-textCta\">See examples</a>\n              </div>\n              <p class=\"pp-privacy-note\">Planning a repayment with a friend or family member? Copy your plan before leaving. This page doesn’t save it.</p>\n",
    "            <div class=\"lt-toolsHeroCopy\">\n              <header class=\"major\"><h1>No-Interest Payment Plan Calculator</h1></header>\n              <p class=\"lt-heroBody\">Choose how much to pay each week, every two weeks or each month to see your payoff date. Or choose a date to find the payment amount.</p>\n              <p class=\"pp-privacy-note\">Planning a repayment with a friend or family member? Copy your plan before leaving. This page doesn’t save it.</p>\n"
  ],
  [
    "            <aside class=\"pp-hero-example\" aria-label=\"Optional repayment example\">\n              <div class=\"pp-plan-scene\" data-motion aria-hidden=\"true\">\n                <div class=\"pp-scene-before\"><span>Original amount <b>$720</b></span><span>Already repaid <b>−$200</b></span></div>\n                <div class=\"pp-scene-left\"><span>Remaining balance</span><strong>$520<span>.00</span></strong></div>\n                <div class=\"pp-scene-schedule\"><div><i></i><span>Payment 1</span><b>$200</b></div><div><i></i><span>Payment 2</span><b>$200</b></div><div><i></i><span>Final payment</span><b>$120</b></div></div>\n              </div>\n\n              <p id=\"pp-example-help\" class=\"pp-field-hint\">$720 owed − $200 paid = $520 left. Pay $200, $200, then $120.</p>\n              <div class=\"pp-phone-flow\" data-motion aria-hidden=\"true\"><i></i><i></i><i></i></div>\n\n            </aside>\n",
    "            <aside class=\"pp-hero-example\" aria-label=\"Optional repayment example\">\n              <p id=\"pp-example-help\" class=\"pp-field-hint\">$720 owed − $200 paid = $520 left. Pay $200, $200, then $120.</p>\n              <div class=\"pp-start-actions\">\n                <button id=\"pp-example-title\" type=\"button\" class=\"pp-secondary-button\" data-action=\"load-example\" aria-describedby=\"pp-example-help\">Load $520 example</button>\n                <a href=\"#payment-plan-examples\" class=\"lt-textCta\">See examples</a>\n              </div>\n            </aside>\n"
  ],
  [
    "                  <article class=\"pp-summary-card\" data-final-small-card hidden><p>Last payment</p><strong data-summary=\"finalSmall\"></strong></article>\n                </div><details class=\"pp-editorial-details pp-editorial-schedule\" open><summary>Proposed payment schedule</summary>\n<div class=\"pp-table-wrap\" tabindex=\"0\" role=\"region\" aria-label=\"Proposed repayment schedule\"><p class=\"pp-editorial-table-hint\">On a narrow screen, scroll to read all columns.</p>\n",
    "                  <article class=\"pp-summary-card\" data-final-small-card hidden><p>Last payment</p><strong data-summary=\"finalSmall\"></strong></article>\n                </div><details class=\"pp-editorial-details pp-editorial-schedule\"><summary>Proposed payment schedule</summary>\n<div class=\"pp-table-wrap\" tabindex=\"0\" role=\"region\" aria-label=\"Proposed repayment schedule\"><p class=\"pp-editorial-table-hint\">On a narrow screen, scroll to read all columns.</p>\n"
  ],
  [
    "    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n      <script type=\"module\" src=\"/scripts/loan-import-entry.mjs?v=20261018-review1\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n    <script src=\"/scripts/reader-payment-plan.js\"></script>\n  </body>\n",
    "    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"../../assets/js/jquery.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"../../assets/js/browser.min.js\"></script>\n    <script src=\"../../assets/js/breakpoints.min.js\"></script>\n    <script src=\"../../assets/js/util.js\"></script>\n    <script src=\"../../assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n      <script type=\"module\" src=\"/scripts/loan-import-entry.mjs?v=20261018-review1\"></script>\n  </body>\n"
  ]
].map(pair=>Object.freeze(pair)));
const sha=value=>createHash('sha256').update(value).digest('hex');
const asText=value=>Buffer.isBuffer(value)?value.toString('utf8'):String(value);
export function normalizeReviewedPaymentPlanReaderSource(source,file){
 if(file!==paymentPlanReaderReview.file||sha(source)!==paymentPlanReaderReview.after)return source;
 let restored=asText(source);
 for(let n=1;n<=6;n++){
  let count=0;
  restored=restored.replace(new RegExp('<table id="pp-reader-table-'+n+'"[\\s\\S]*?</table>','g'),table=>{
   count++;return table.replace(' id="pp-reader-table-'+n+'" role="table"','').replace(/ role="(?:rowgroup|row|columnheader|cell)"/g,'').replace(new RegExp(' id="pp-reader-t'+n+'-c\\d+"','g'),'').replace(new RegExp(' headers="pp-reader-t'+n+'-c\\d+"','g'),'').replace(/ data-label="[^"]+"/g,'');
  });
  assert.equal(count,1,'037 exact source table '+n);
 }
 for(const[now,before]of paymentPlanReaderFragments){assert.equal(restored.split(now).length,2,'037 unique fragment');restored=restored.replace(now,()=>before)}
 assert.equal(sha(restored),paymentPlanReaderReview.before,'037 exact inverse to accepted9f');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,ignore=[])=>Object.fromEntries([...n.attributes].filter(([k])=>!ignore.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const rec=(n,ignore=[])=>({tag:n.tagName,attrs:attrs(n,ignore)});
const key=v=>JSON.stringify(v);
function retain(actual,original,label){const left=actual.map(key);for(const value of original.map(key)){const i=left.indexOf(value);assert.notEqual(i,-1,label+': '+value);left.splice(i,1)}return left.map(JSON.parse)}
export function assertActivePaymentPlanReader(actual,original,css,controller,presentation){
 const review=paymentPlanReaderReview;
 assert.equal(sha(original),review.before,'037 accepted9f HTML');assert.equal(sha(actual),review.after,'037 exact active reader HTML');assert.equal(sha(css),review.css,'037 exact page CSS');assert.equal(sha(controller),review.controller,'037 unchanged financial/controller bytes');assert.equal(sha(presentation),review.presentation,'037 exact presentation-only script');
 const now=parseStaticPage(asText(actual)),was=parseStaticPage(asText(original)),select=(d,s)=>d.querySelectorAll(s),sorted=a=>a.sort((a,b)=>key(a).localeCompare(key(b)));
 for(const s of ['title','meta','link[rel="canonical"]','link[hreflang]','time'])assert.deepEqual(select(now,s).map(n=>({...rec(n),text:text(n)})),select(was,s).map(n=>({...rec(n),text:text(n)})),s);
 const schemas=s=>[...asText(s).matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.deepEqual(schemas(actual),schemas(original),'all search/FAQ schemas');
 for(const s of ['h1','h2','h3','h4','p','li','td','th','summary','label','legend','option','figcaption'])assert.deepEqual(sorted(select(now.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),sorted(select(was.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),'every original authored '+s);
 const links=d=>select(d,'a[href]').map(n=>rec(n,['class']));
 assert.deepEqual(retain(links(now),links(was),'all original URLs, parameters, tracking, labels and downloads'),[{tag:'a',attrs:{'data-cta-location':'navigation',href:'https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=d845bed2-b88d-47a2-854a-9aa0c35eb049&pt=117888502&ct=website_cta&mt=8'}},{tag:'a',attrs:{href:'#payment-plan-calculator'}}]);
 for(const s of ['input,select,textarea,form','[data-action]','[data-copy-output]','[data-copy-template]','[data-copy-feedback]','[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-iphone-handoff-replaceable]','[data-track-event]','[data-track-location]','[data-step-analytics-id]','summary'])assert.deepEqual(select(now,s).map(n=>rec(n)),select(was,s).map(n=>rec(n)),s+' complete source attributes');
 const disclosures=d=>select(d,'details').map(n=>rec(n,n.className.includes('pp-editorial-schedule')?['open']:[]));assert.deepEqual(disclosures(now),disclosures(was),'native disclosures unchanged except initially expanded proposed schedule');assert.equal(now.querySelector('.pp-editorial-schedule').hasAttribute('open'),true);assert.equal(was.querySelector('.pp-editorial-schedule').hasAttribute('open'),false);
 const handoff=now.querySelector('[data-cta-location="payment_plan_results_iphone_handoff"]');
 assert.equal(select(now,'[data-iphone-handoff]').length,1);
 assert.deepEqual(attrs(handoff),{'aria-labelledby':'payment-plan-iphone-handoff-title',class:'iphone-handoff payment-plan-results-iphone-handoff','data-cta-location':'payment_plan_results_iphone_handoff','data-iphone-handoff':'','data-iphone-handoff-mode':'visible','data-iphone-handoff-replaces':'payment-plan-result-primary-download',hidden:''},'actual037 QR source root');
 const store='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=d845bed2-b88d-47a2-854a-9aa0c35eb049&pt=117888502&ct=website_cta&mt=8';
 const badge=now.querySelector('#payment-plan-result-primary-download');assert.equal(badge.getAttribute('href'),store);assert.equal(badge.hasAttribute('data-iphone-handoff-replaceable'),true);assert.equal(badge.getAttribute('data-track-location'),'payment_plan_results_badge');assert.equal(badge.hasAttribute('hidden'),false);assert.equal(handoff.contains(badge),false);assert.equal(handoff.querySelector('a').getAttribute('href'),store);
 const url=new URL(store);assert.deepEqual([...url.searchParams],[['ppid','d845bed2-b88d-47a2-854a-9aa0c35eb049'],['pt','117888502'],['ct','website_cta'],['mt','8']]);
 assert.deepEqual(attrs(handoff.querySelector('[data-iphone-handoff-qr]')),{alt:'QR code to open You Owe Me on the App Store.',class:'iphone-handoff__qr','data-iphone-handoff-qr':'',height:'472',loading:'eager',src:'/images/shared/iphone-handoff/repayment-plan.png',width:'472'},'actual037 QR image');
 assert.equal(text(handoff.querySelector('#payment-plan-iphone-handoff-title')),'Keep repayments on track on your iPhone');assert.equal(text(handoff.querySelector('[data-iphone-handoff-instruction]')),'Scan with your iPhone camera to open You Owe Me in the App Store.');assert.ok(now.querySelector('.pp-result-cta').contains(handoff));
 const analytics=asText(actual).match(/<script\b[^>]*\bsrc="[^"]*\/analytics\.js[^"]*"[^>]*><\/script>/)?.[0];assert.equal(analytics,'<script type="module" src="../../scripts/analytics.js?v=editorial20261201-14"></script>','actual analytics tag');assert.equal(new URL(analytics.match(/src="([^"]+)"/)[1],'https://you-owe-me.com/tools/payment-plan-calculator/').href,'https://you-owe-me.com/scripts/analytics.js?v=editorial20261201-14','actual analytics URL/query/loading mode');
 const menu=now.querySelector('button.menu');assert.equal(menu.getAttribute('aria-controls'),'navigation');assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(menu.getAttribute('aria-label'),'Open menu');assert.ok(now.querySelector('#navigation'));assert.equal(now.querySelectorAll('button').length,was.querySelectorAll('button').length+1);
 const extraMedia=retain(select(now,'img').map(n=>rec(n)),select(was,'img').map(n=>rec(n)),'all original media, real app screen, badges and QR');assert.deepEqual(extraMedia,[rec(now.querySelector('#nav .identity img'))]);assert.equal(extraMedia[0].attrs.src,'/images/shared/brand/icon_3_0.png');
 for(const n of select(was,'[id]'))assert.ok(now.querySelector('[id="'+n.id+'"]'),'original anchor '+n.id);const ids=select(now,'[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'no duplicate IDs');
 const rows=d=>select(d,'table').map(t=>({rows:select(t,'tr').map(r=>r.children.filter(c=>['th','td'].includes(c.tagName)).map(text))}));assert.deepEqual(rows(now),rows(was),'all six source tables retain every field, value and order');assert.equal(rows(now).length,6);
 select(now,'table').forEach((table,i)=>{assert.equal(table.id,'pp-reader-table-'+(i+1));assert.equal(table.getAttribute('role'),'table');for(const cell of select(table,'thead th')){assert.equal(cell.getAttribute('scope'),'col');assert.equal(cell.getAttribute('role'),'columnheader')}for(const cell of select(table,'tbody td')){assert.ok(cell.getAttribute('data-label'));assert.equal(cell.getAttribute('role'),'cell');assert.ok(now.querySelector('[id="'+cell.getAttribute('headers')+'"]'),'real column header')}});
 const scripts=s=>[...asText(s).matchAll(/<script\b[^>]+src="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);assert.deepEqual(scripts(actual),[...scripts(original).filter(s=>!s.includes('/assets/js/')),'<script src="/scripts/reader.js"></script>','<script src="/scripts/reader-payment-plan.js"></script>'],'all functional script tags/modes are byte-exact; two explicit reader scripts');
 assert.deepEqual(select(now,'link[rel="stylesheet"]').map(n=>n.getAttribute('href')),['/styles/reader.css','/styles/reader-loan-import.css','/styles/reader-payment-plan.css','../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/app-language-support.css','/styles/anniversary-signals.css?v=anniversary-signals-1','/styles/loan-import-entry.css?v=20260925-mobile-layout-1','/styles/app-screens.css?v=20261215-1']);
 assert.equal(now.querySelector('body').className.split(' ')[0],'reader-page');assert.equal(select(now,'h1').length,1);assert.ok(now.querySelector('.read-progress'));assert.equal(now.querySelector('#main').getAttribute('role'),'main');
 for(const marker of ['best-next-step','loan-import-offer']){const block=s=>asText(s).match(new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->'))[0];assert.equal(block(actual),block(original),marker+' exact bytes')}
 const nojs=s=>asText(s).match(/<noscript><style>[\s\S]*?<\/style><\/noscript>/)[0];assert.equal(nojs(actual),nojs(original),'original noJS behavior exact bytes');
 assert.equal(now.querySelector('.pp-plan-scene').getAttribute('aria-hidden'),'true');assert.equal(now.querySelector('.pp-phone-flow').getAttribute('aria-hidden'),'true');assert.equal(select(now,'.pp-scene-schedule b').map(text).join(','),'$200,$200,$120');assert.equal(select(now,'.pp-phone-flow i').length,3);assert.equal(text(now.querySelector('#pp-example-help')),'$720 owed − $200 paid = $520 left. Pay $200, $200, then $120.');
 assert.ok(asText(actual).indexOf('class="pp-privacy-note"')<asText(actual).indexOf('id="pp-total"'),'no-save notice precedes input');
 assert.match(asText(css),/grid-template-columns:200fr 200fr 120fr;gap:4px;height:6px/);assert.match(asText(css),/prefers-reduced-motion:reduce/);assert.match(asText(css),/\.pp-editorial-copy-feedback:empty\{visibility:hidden\}/);assert.match(asText(css),/scroll-margin-block:16px/);assert.match(asText(css),/html\.payment-plan-editorial-document:has\(\.pp-copy-button:focus\)\{scroll-behavior:auto\}/);assert.match(asText(css),/font-size:clamp\(1rem,calc\(175cqw \/ var\(--pp-money-chars\)\),2\.625rem\)/);assert.match(asText(css),/white-space:nowrap;overflow-wrap:normal/);assert.doesNotMatch(asText(css),/(?:#main|\.post\.featured)\s*\{[^}]*overflow\s*:\s*hidden/);
 assert.doesNotMatch(asText(presentation),/dataset|localStorage|sessionStorage|fetch\(|sendBeacon|dispatchEvent|\.value\s*=/,'no private-data caches, transmissions or field mutation');assert.match(asText(presentation),/if \(element\.querySelector\("\.pp-money-pack"\)\) return/);assert.match(asText(presentation),/match\[1\]\.length > 9 \|\| currency\.length \+ match\[1\]\.length > 11/);assert.match(asText(presentation),/box\.top < 16 \|\| box\.bottom > innerHeight - 16/);assert.match(asText(presentation),/block:"nearest", inline:"nearest", behavior:"instant"/);
}
