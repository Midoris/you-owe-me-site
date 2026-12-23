import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';

// Only 029: seven exact reader-shell/hero fragments against the accepted9f baseline.
// All older editorial assertions still receive the original9f document. Unknown
// bytes, partial fragments and duplicate fragments remain visible to every guard.
export const coupleBalanceReaderReview = Object.freeze({
  "file": "tools/couple-shared-expense-balance-calculator/index.html",
  "before": "9986c8de645501bd99bebcb70f085e3b19f8b2914bcfd1d510603ce7a2a37c36",
  "after": "61a7137fc3f6a62fb69eb4278b3fe9f8f38c282210d1aa65723d06563b945eaa",
  "cssFile": "styles/reader-couple-balance.css",
  "css": "8024c956f7849a65fe5c191703b0dfed490a131f9f3ccacb46482a8ae70a651f",
  "controllerFile": "scripts/couple-shared-expense-balance-calculator.js",
  "controller": "90820752a8a0f6787d35fb46e12bc4e5843e4cd2cd3d1595620c2ed70e1f606f"
});
export const coupleBalanceReaderFragments = Object.freeze([
  [
    "\n    <link rel=\"preload\" href=\"/assets/home/manrope.woff2\" as=\"font\" type=\"font/woff2\" crossorigin />\n    <link rel=\"preload\" href=\"/assets/home/dm-sans.woff2\" as=\"font\" type=\"font/woff2\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-couple-balance.css\" />\n    <noscript><style>html.couple-calc-editorial-document[lang=\"en\"] body.couple-balance-page :is(.cb-editorial-workspace, .cb-exampleCta, button[data-action]) { display: none !important; }</style></noscript>\n",
    "\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"../../assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"../../assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"../../styles/site-nav.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/couple-shared-expense-balance-calculator.css?v=opening20261212-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/best-next-step.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <noscript><style>html.couple-calc-editorial-document[lang=\"en\"] body.couple-balance-page :is(.cb-editorial-workspace, .cb-exampleCta, button[data-action]) { display: none !important; }</style></noscript>\n"
  ],
  [
    "\n  <body class=\"reader-page tools-page couple-balance-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n",
    "\n  <body class=\"is-preload tools-page couple-balance-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n"
  ],
  [
    "\n      <nav id=\"nav\"><a href=\"/\" class=\"identity\"><img width=\"36\" height=\"36\" alt=\"\" src=\"/images/shared/brand/icon_3_0.png\">You Owe Me</a><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions</a></li>\n",
    "\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/\">You Owe Me</a></li>\n          <li><a href=\"/solutions/\">Solutions</a></li>\n"
  ],
  [
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul><div class=\"navend\"><a class=\"get\" href=\"https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?pt=117888502&amp;ct=website_cta&amp;mt=8\" data-cta-location=\"navigation\">Get the app <svg class=\"sym next\" aria-hidden=\"true\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-6-6 6 6-6 6\"></path></svg></a><button class=\"menu\" type=\"button\" aria-controls=\"navigation\" aria-label=\"Open menu\" aria-expanded=\"false\"><svg class=\"sym menu\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M3 8h18M3 16h18\"></path></svg><svg class=\"sym close\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M5 5l14 14M19 5 5 19\"></path></svg></button></div></nav>\n\n      <div class=\"read-progress\" aria-hidden=\"true\"></div><main id=\"main\">\n        <article class=\"post featured\">\n",
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n"
  ],
  [
    "          <section class=\"lt-toolsHero cb-hero\">\n            <div class=\"lt-toolsHeroCopy\"><header class=\"major\"><h1>Shared Expense Calculator <em>for Couples</em></h1></header><p class=\"lt-heroBody\">Enter what you each paid. See who owes whom after transfers.</p></div>\n            <div class=\"cb-heroExample motion-paused\" data-motion><div class=\"cb-example-amount\" aria-hidden=\"true\"><div class=\"cb-example-math\"><span>$152 + $60 = $212</span><span>$106 each \u00b7 $30 already sent</span></div><div class=\"cb-example-left\"><span>Alex \u2192 Mia</span><strong>$16</strong></div></div><p>Splitting $212 equally? Mia paid $152 and Alex paid $60. Alex\u2019s share is $106, so after sending Mia $30, Alex has $16 left to pay.</p>\n              <div class=\"cb-startActions\"><button type=\"button\" class=\"cb-secondaryButton\" data-action=\"load-example\" data-scroll-to-calculator>Load $16 example</button><a href=\"#worked-example\" class=\"lt-textCta\">See the math</a></div>\n",
    "          <section class=\"lt-toolsHero cb-hero\">\n            <div class=\"lt-toolsHeroCopy\"><header class=\"major\"><h1>Shared Expense Calculator for Couples</h1></header><p class=\"lt-heroBody\">Enter what you each paid. See who owes whom after transfers.</p></div>\n            <div class=\"cb-heroExample\"><p>Splitting $212 equally? Mia paid $152 and Alex paid $60. Alex\u2019s share is $106, so after sending Mia $30, Alex has $16 left to pay.</p>\n              <div class=\"cb-startActions\"><button type=\"button\" class=\"cb-secondaryButton\" data-action=\"load-example\" data-scroll-to-calculator>Load $16 example</button><a href=\"#worked-example\" class=\"lt-textCta\">See the math</a></div>\n"
  ],
  [
    "        </article>\n      </main>\n\n",
    "        </article>\n      </div>\n\n"
  ],
  [
    "    <script type=\"module\" src=\"../../scripts/analytics.js?v=editorial20261201-19\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n  </body>\n",
    "    <script type=\"module\" src=\"../../scripts/analytics.js?v=editorial20261201-19\"></script>\n    <script src=\"../../assets/js/jquery.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"../../assets/js/browser.min.js\"></script>\n    <script src=\"../../assets/js/breakpoints.min.js\"></script>\n    <script src=\"../../assets/js/util.js\"></script>\n    <script src=\"../../assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n  </body>\n"
  ]
].map(pair=>Object.freeze(pair)));
const asText=value=>Buffer.isBuffer(value)?value.toString('utf8'):String(value);
const sha=value=>createHash('sha256').update(value).digest('hex');
const occurrences=(source,part)=>source.split(part).length-1;
export function normalizeReviewedCoupleBalanceReaderSource(source,file){
  if(file!==coupleBalanceReaderReview.file||sha(source)!==coupleBalanceReaderReview.after)return source;
  const current=asText(source);let restored=current;
  for(const [now,before] of coupleBalanceReaderFragments){
    if(occurrences(current,now)!==1||occurrences(restored,now)!==1)return source;
    restored=restored.replace(now,()=>before);
  }
  assert.equal(sha(restored),coupleBalanceReaderReview.before,'029 exact inverse to9f');
  return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,ignore=[])=>Object.fromEntries([...n.attributes].filter(([key])=>!ignore.includes(key)).sort(([a],[b])=>a.localeCompare(b)));
const rec=(n,ignore=[])=>({tag:n.tagName,attrs:attrs(n,ignore)});
const key=record=>JSON.stringify(record);
function retain(actual,original,label){const remaining=actual.map(key);for(const value of original.map(key)){const i=remaining.indexOf(value);assert.notEqual(i,-1,label+': '+value);remaining.splice(i,1)}return remaining;}

export function assertActiveCoupleBalanceReader(actual,original,css,controller){
  const review=coupleBalanceReaderReview;
  assert.equal(sha(original),review.before,'029 accepted9f HTML');
  assert.equal(sha(actual),review.after,'029 exact reviewed active HTML');
  assert.equal(sha(css),review.css,'029 exact reviewed page stylesheet');
  assert.equal(sha(controller),review.controller,'029 unchanged complete controller');
  const current=parseStaticPage(asText(actual)),before=parseStaticPage(asText(original));
  const select=(doc,selector)=>doc.querySelectorAll(selector);
  const recordText=n=>({tag:n.tagName,text:text(n)});
  for(const selector of ['title','meta','link[rel="canonical"]','link[hreflang]','time']){
    assert.deepEqual(select(current,selector).map(n=>({...rec(n),text:text(n)})),select(before,selector).map(n=>({...rec(n),text:text(n)})),selector);
  }
  const schemas=source=>[...asText(source).matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.deepEqual(schemas(actual),schemas(original),'all search and FAQ schemas');
  for(const selector of ['h1','h2','h3','h4','p','li','td','th','summary','label','legend','option','figcaption']){
    const now=current.querySelector('#main').querySelectorAll(selector).map(recordText),was=before.querySelector('#main').querySelectorAll(selector).map(recordText);
    assert.deepEqual(now.slice().sort((a,b)=>key(a).localeCompare(key(b))),was.slice().sort((a,b)=>key(a).localeCompare(key(b))),'all original authored '+selector);
  }
  const links=doc=>select(doc,'a[href]').map(n=>rec(n,['class']));
  const extraLinks=retain(links(current),links(before),'original URL, parameters, tracking and accessibility');
  assert.equal(extraLinks.length,1,'one approved masthead Store link');
  assert.deepEqual(JSON.parse(extraLinks[0]),{tag:'a',attrs:{'data-cta-location':'navigation',href:'https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?pt=117888502&ct=website_cta&mt=8'}});
  const controls=doc=>select(doc,'input,select,textarea,button,form').map(n=>rec(n));
  const extraControls=retain(controls(current),controls(before),'all original raw control attributes');
  assert.equal(extraControls.length,1,'one reader menu button');
  assert.deepEqual(JSON.parse(extraControls[0]),rec(current.querySelector('button.menu')));
  assert.equal(current.querySelector('button.menu').getAttribute('aria-controls'),'navigation');
  assert.equal(current.querySelector('button.menu').getAttribute('aria-expanded'),'false');
  assert.ok(current.querySelector('#navigation'));
  const ids=select(current,'[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'no duplicate IDs');
  for(const n of select(before,'[id]'))assert.ok(current.querySelector('[id="'+n.id+'"]'),'original anchor '+n.id);
  const media=doc=>select(doc,'img,source').map(n=>rec(n));
  const extraMedia=retain(media(current),media(before),'original illustrations, captions, badge dimensions and QR');
  assert.equal(extraMedia.length,1,'only brand icon added');
  assert.deepEqual(JSON.parse(extraMedia[0]),rec(current.querySelector('#nav .identity img')));
  assert.equal(current.querySelector('#nav .identity img').getAttribute('src'),'/images/shared/brand/icon_3_0.png');
  for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-action]','[data-track-location]','details','summary']){
    assert.deepEqual(select(current,selector).map(n=>rec(n)),select(before,selector).map(n=>rec(n)),selector+' exact source attributes');
  }
  const scripts=source=>[...asText(source).matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
  const preserved=scripts(original).filter(tag=>!tag.includes('/assets/js/'));
  assert.deepEqual(scripts(actual),[...preserved,'<script src="/scripts/reader.js"></script>'],'every functional script tag and its loading attributes');
  const styles=select(current,'link[rel="stylesheet"]').map(n=>n.getAttribute('href'));
  assert.deepEqual(styles,['/styles/app-language-support.css','/styles/reader.css','/styles/reader-couple-balance.css']);
  assert.equal(current.querySelector('body').className.split(' ')[0],'reader-page');
  assert.equal(current.querySelectorAll('h1').length,1);
  assert.ok(current.querySelector('.read-progress'));
  assert.equal(text(current.querySelector('.cb-example-math')),'$152 + $60 = $212$106 each · $30 already sent');
  assert.equal(text(current.querySelector('.cb-example-left')),'Alex → Mia$16');
  assert.equal(current.querySelector('.cb-example-amount').getAttribute('aria-hidden'),'true');
  assert.ok(current.querySelector('.cb-hero [data-action="load-example"][data-scroll-to-calculator]'));
  const bns=source=>asText(source).match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];
  assert.equal(bns(actual),bns(original),'generated BNS exact bytes');
  const nojs=source=>asText(source).match(/<noscript><style>[\s\S]*?<\/style><\/noscript>/)[0];
  assert.equal(nojs(actual),nojs(original),'existing noJS workspace and action fallback');
  assert.match(asText(actual),/Without JavaScript, read the worked \$16 example below/);
  assert.doesNotMatch(asText(actual),/user-scalable=no/);
}
