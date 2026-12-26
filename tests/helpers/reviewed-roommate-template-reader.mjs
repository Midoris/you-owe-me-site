import {inverse as restoreRoommatesTop10Source} from "./reviewed-roommates-top10.mjs";
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';

// 034 only. Exact reader document to accepted9f; no table text is cloned.
// Both complete hashes gate a reversible set of shell changes and added table
// accessibility attributes. Unknown bytes and paths pass through unchanged.
export const roommateTemplateReaderReview=Object.freeze({
  "file": "tools/roommate-expense-tracker-template/index.html",
  "before": "6447368cfd695e539f045b13d1be6e92180ac6bd019407359945287ed74b0c03",
  "after": "1ba2a8b8fdd73b3b3589aa34087511ca5483c992c9f71e2086e8e29c648aa419",
  "cssFile": "styles/reader-roommate-template.css",
  "css": "579cecdfeb3e919c9653a38f70d02f4ab9b7a643364e8653dd6365050ccd8666",
  "controllerFile": "scripts/roommate-expense-tracker-template.js",
  "controller": "4fde2e615c1056c19b248e57a9aa9dc8b3854a0903be06d316f1adf67db18498"
});
export const roommateTemplateReaderFragments=Object.freeze([
  [
    "\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-roommate-template.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n  </head>\n\n  <body class=\"reader-page reader-roommate-template is-preload tools-page roommate-template-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n",
    "\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"../../assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"../../assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"../../styles/site-nav.css?v=ar20261020\" />\n    <link rel=\"stylesheet\" href=\"../../styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/roommate-expense-tracker-template.css?v=roommate20261212-1\" />\n    <link rel=\"stylesheet\" href=\"../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"../../styles/best-next-step.css\" />\n  </head>\n\n  <body class=\"is-preload tools-page roommate-template-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n"
  ],
  [
    "\n      <nav id=\"nav\"><a href=\"/\" class=\"identity\"><img width=\"36\" height=\"36\" alt=\"\" src=\"/images/shared/brand/icon_3_0.png\">You Owe Me</a><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions</a></li>\n",
    "\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/\">You Owe Me</a></li>\n          <li><a href=\"/solutions/\">Solutions</a></li>\n"
  ],
  [
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul><div class=\"navend\"><a class=\"get\" href=\"https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=18039f2b-da9e-4d5f-9ba1-b60f117ecf12&amp;pt=117888502&amp;ct=website_cta&amp;mt=8\" data-cta-location=\"navigation\">Get the app <svg class=\"sym\" aria-hidden=\"true\" width=\"17\" height=\"17\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-6-6 6 6-6 6\"/></svg></a><button class=\"menu\" type=\"button\" aria-controls=\"navigation\" aria-label=\"Open menu\" aria-expanded=\"false\"><svg class=\"sym menu\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M3 8h18M3 16h18\"/></svg><svg class=\"sym close\" aria-hidden=\"true\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><path d=\"M5 5l14 14M19 5 5 19\"/></svg></button></div></nav><div class=\"read-progress\" aria-hidden=\"true\"></div>\n\n      <div id=\"main\" role=\"main\">\n        <article class=\"post featured\">\n",
    "          <li><a href=\"/blog/\">Blog</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n"
  ],
  [
    "              <header class=\"major\">\n                <h1>Roommate <span>Expense Tracker</span> Template</h1>\n              </header>\n              <p class=\"lt-heroBody\">Split rent, utilities and groceries in one spreadsheet. Track who paid, record repayments and see who still owes whom.</p>\n              <div class=\"lt-ctaRow roommate-template-hero-actions\">\n",
    "              <header class=\"major\">\n                <h1>Roommate Expense Tracker Template</h1>\n              </header>\n              <p class=\"lt-heroBody\">Split rent, utilities and groceries in one spreadsheet. Track who paid, record repayments and see who still owes whom.</p>\n              <p class=\"lt-heroSupport\">For 2–6 roommates. Split each bill equally or enter agreed amounts.</p>\n              <div class=\"lt-ctaRow roommate-template-hero-actions\">\n"
  ],
  [
    "              </div>\n              <p class=\"lt-heroSupport\">For 2–6 roommates. Split each bill equally or enter agreed amounts.</p>\n              <a href=\"/tools/roommate-bill-split-calculator/\" class=\"roommate-template-tertiary\">Only settling one month? Use the roommate bill calculator</a>\n",
    "              </div>\n              <a href=\"/tools/roommate-bill-split-calculator/\" class=\"roommate-template-tertiary\">Only settling one month? Use the roommate bill calculator</a>\n"
  ],
  [
    "\n          <p class=\"rr-moving-note\">Moving in? Use the <a href=\"/tools/roommate-move-in-checklist/\">roommate move-in checklist</a> before recording shared purchases and bills here.</p>\n\n",
    "\n          <p>Moving in? Use the <a href=\"/tools/roommate-move-in-checklist/\">roommate move-in checklist</a> before recording shared purchases and bills here.</p>\n\n"
  ],
  [
    "            <p>The $200 repayment reduces Alex’s open amount and Maya’s amount to receive. The rent entry stays unchanged.</p>\n            <div class=\"rr-next-period\"><h3>Starting the next month</h3>\n            <p>If both suggested transfers are made and recorded, everyone starts the next period at zero.</p>\n            <p>If those transfers have not happened, carry the checked closing positions forward once: Maya should receive $940, Alex owes $400, and Sam owes $540. Don’t enter the old amounts again as new expenses.</p>\n            <p class=\"rr-opening-note\" data-motion>In a fresh copy for the next period, enter these Opening position values on Setup: Maya <code>940</code>, Alex <code>-400</code>, Sam <code>-540</code>. The opening positions add up to zero.</p>\n            <p>If Alex then pays a new $90 bill shared equally, Maya should receive $910, Alex owes $340, and Sam owes $570.</p></div>\n          </section>\n",
    "            <p>The $200 repayment reduces Alex’s open amount and Maya’s amount to receive. The rent entry stays unchanged.</p>\n            <h3>Starting the next month</h3>\n            <p>If both suggested transfers are made and recorded, everyone starts the next period at zero.</p>\n            <p>If those transfers have not happened, carry the checked closing positions forward once: Maya should receive $940, Alex owes $400, and Sam owes $540. Don’t enter the old amounts again as new expenses.</p>\n            <p>In a fresh copy for the next period, enter these Opening position values on Setup: Maya <code>940</code>, Alex <code>-400</code>, Sam <code>-540</code>. The opening positions add up to zero.</p>\n            <p>If Alex then pays a new $90 bill shared equally, Maya should receive $910, Alex owes $340, and Sam owes $570.</p>\n          </section>\n"
  ],
  [
    "\n          <p class=\"lt-pageMeta rr-meta\"><time datetime=\"2026-12-12\">Updated December 12, 2026</time></p>\n        </article>\n",
    "\n          <p class=\"lt-pageMeta\"><time datetime=\"2026-12-12\">Updated December 12, 2026</time></p>\n        </article>\n"
  ],
  [
    "    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"../../scripts/roommate-expense-tracker-template.js?v=roommate20261207-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n  </body>\n",
    "    <script type=\"module\" src=\"../../scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"../../assets/js/jquery.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"../../assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"../../assets/js/browser.min.js\"></script>\n    <script src=\"../../assets/js/breakpoints.min.js\"></script>\n    <script src=\"../../assets/js/util.js\"></script>\n    <script src=\"../../assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"../../scripts/roommate-expense-tracker-template.js?v=roommate20261207-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n  </body>\n"
  ]
].map(pair=>Object.freeze(pair)));
const sha=value=>createHash('sha256').update(value).digest('hex');
const asText=value=>Buffer.isBuffer(value)?value.toString('utf8'):String(value);
export function normalizeReviewedRoommateTemplateReaderSource(source,file){
 source=restoreRoommatesTop10Source(source,file);
 if(file!==roommateTemplateReaderReview.file||sha(source)!==roommateTemplateReaderReview.after)return source;
 let restored=asText(source);
 for(let n=1;n<=5;n++){
  let count=0;
  restored=restored.replace(new RegExp('<table id="rr-table-'+n+'"[\\s\\S]*?</table>','g'),table=>{
   count++;let t=table.replace(' id="rr-table-'+n+'" role="table"','');
   t=t.replace(/ role="(?:rowgroup|row)"/g,'').replace(new RegExp(' id="rr-t'+n+'-c\\d+"','g'),'').replace(/ role="columnheader"/g,'');
   t=t.replace(new RegExp(' role="(?:rowheader|cell)" headers="[^"]+"(?: id="rr-t'+n+'-r\\d+")?','g'),'');
   if(n<5)t=t.replace(/ data-label="[^"]+"/g,'');
   return t;
  });
  assert.equal(count,1,'034 exact table '+n);
 }
 for(const[now,before]of roommateTemplateReaderFragments){assert.equal(restored.split(now).length,2,'034 unique fragment');restored=restored.replace(now,()=>before)}
 assert.equal(sha(restored),roommateTemplateReaderReview.before,'034 exact inverse to accepted9f');
 return Buffer.isBuffer(source)?Buffer.from(restored):restored;
}
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,ignore=[])=>Object.fromEntries([...n.attributes].filter(([k])=>!ignore.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const rec=(n,ignore=[])=>({tag:n.tagName,attrs:attrs(n,ignore)});
const key=v=>JSON.stringify(v);
function retain(actual,original,label){const left=actual.map(key);for(const value of original.map(key)){const i=left.indexOf(value);assert.notEqual(i,-1,label+': '+value);left.splice(i,1)}return left.map(JSON.parse)}
const backup=s=>asText(s).match(/<template id="roommate-interactive-story-backup">[\s\S]*?<\/template>/)[0];
export function assertActiveRoommateTemplateReader(actual,original,css,controller){
 const review=roommateTemplateReaderReview;
 assert.equal(sha(original),review.before,'034 accepted9f HTML');assert.equal(sha(actual),review.after,'034 exact active reader HTML');assert.equal(sha(css),review.css,'034 exact reviewed CSS');assert.equal(sha(controller),review.controller,'034 unchanged controller');
 const now=parseStaticPage(asText(actual)),was=parseStaticPage(asText(original)),select=(d,s)=>d.querySelectorAll(s),sorted=a=>a.sort((a,b)=>key(a).localeCompare(key(b)));
 for(const s of ['title','meta','link[rel="canonical"]','link[hreflang]','time'])assert.deepEqual(select(now,s).map(n=>({...rec(n),text:text(n)})),select(was,s).map(n=>({...rec(n),text:text(n)})),s);
 const schemas=s=>[...asText(s).matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.deepEqual(schemas(actual),schemas(original),'all search and FAQ schemas');
 for(const s of ['h1','h2','h3','h4','p','li','td','th','summary','label','legend','option','figcaption'])assert.deepEqual(sorted(select(now.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),sorted(select(was.querySelector('#main'),s).map(n=>({tag:n.tagName,text:text(n)}))),'all original '+s);
 const links=d=>select(d,'a[href]').map(n=>rec(n,['class']));
 assert.deepEqual(retain(links(now),links(was),'original links and every destination/parameter/tracking/ARIA'),[{tag:'a',attrs:{'data-cta-location':'navigation',href:'https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=18039f2b-da9e-4d5f-9ba1-b60f117ecf12&pt=117888502&ct=website_cta&mt=8'}}]);
 const extra=retain(select(now,'img').map(n=>rec(n)),select(was,'img').map(n=>rec(n)),'original genuine preview, badges and QR');assert.deepEqual(extra,[rec(now.querySelector('#nav .identity img'))]);assert.equal(extra[0].attrs.src,'/images/shared/brand/icon_3_0.png');
 for(const s of ['input,select,textarea,form','[data-copy-target]','[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-iphone-handoff-replaceable]','[data-track-event]','[data-track-location]','[data-step-analytics-id]','details','summary'])assert.deepEqual(select(now,s).map(n=>rec(n)),select(was,s).map(n=>rec(n)),s+' exact attributes');
 const menu=now.querySelector('button.menu');assert.equal(menu.getAttribute('aria-controls'),'navigation');assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(menu.getAttribute('aria-label'),'Open menu');assert.ok(now.querySelector('#navigation'));assert.equal(now.querySelectorAll('button').length,was.querySelectorAll('button').length+1);
 for(const n of select(was,'[id]'))assert.ok(now.querySelector('[id="'+n.id+'"]'),'original anchor '+n.id);
 const active=parseStaticPage(asText(actual).replace(/<template\b[^>]*>[\s\S]*?<\/template>/g,'')),ids=select(active,'[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'no duplicate active IDs');assert.equal(backup(actual),backup(original),'complete inert backup exact bytes');assert.equal(select(active,'[data-money-story]').length,0);assert.equal(select(active,'[data-iphone-handoff]').length,1);assert.equal(select(active,'[data-iphone-handoff-replaceable]').length,1);
 const rows=d=>select(d,'table').map(t=>({caption:text(t.querySelector('caption')),rows:select(t,'tr').map(r=>r.children.map(c=>text(c)))}));assert.deepEqual(rows(now),rows(was),'all five tables retain every caption, row, value and order');assert.equal(rows(now).length,5);
 select(now,'table').forEach((table,i)=>{assert.equal(table.id,'rr-table-'+(i+1));assert.equal(table.getAttribute('role'),'table');for(const cell of select(table,'thead th')){assert.equal(cell.getAttribute('scope'),'col');assert.equal(cell.getAttribute('role'),'columnheader')}for(const row of select(table,'tbody tr'))for(const cell of row.children){assert.ok(cell.getAttribute('data-label'));assert.equal(cell.getAttribute('role'),cell.tagName==='th'?'rowheader':'cell');for(const id of cell.getAttribute('headers').split(' '))assert.ok(now.querySelector('[id="'+id+'"]'),'real table header '+id)} });
 const scripts=s=>[...asText(s).matchAll(/<script\b[^>]+src="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);assert.deepEqual(scripts(actual),[...scripts(original).filter(s=>!s.includes('/assets/js/')),'<script src="/scripts/reader.js"></script>'],'all functional scripts and loading modes retained');
 assert.deepEqual(select(now,'link[rel="stylesheet"]').map(n=>n.getAttribute('href')),['/styles/reader.css','/styles/reader-roommate-template.css','../../styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/app-language-support.css']);
 assert.equal(now.querySelector('body').className.split(' ')[0],'reader-page');assert.equal(select(now,'h1').length,1);assert.ok(now.querySelector('.read-progress'));assert.equal(now.querySelector('#main').getAttribute('role'),'main');
 const bns=s=>asText(s).match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];assert.equal(bns(actual),bns(original),'generated BNS exact bytes');
 const nojs=s=>asText(s).match(/<noscript><style>[\s\S]*?<\/style><p>[\s\S]*?<\/p><\/noscript>/)[0];assert.equal(nojs(actual),nojs(original),'manual copy and noJS exact bytes');
 assert.equal(now.querySelector('.roommate-template-hero-actions').querySelectorAll('a').length,2);assert.equal(now.querySelector('.lt-heroBody').textContent,was.querySelector('.lt-heroBody').textContent);assert.equal(now.querySelector('.rr-next-period').querySelectorAll('p').length,4);assert.ok(now.querySelector('.rr-opening-note[data-motion]'));assert.deepEqual(select(now,'.rr-opening-note code').map(text),['940','-400','-540']);assert.equal(select(now,'.site-language-switch a').length,8);
 assert.match(asText(css),/scroll-snap-type:x proximity;scroll-padding-left:96px/);assert.match(asText(css),/position:sticky;left:0/);assert.match(asText(css),/width:calc\(400cqw - 288px\)/);assert.match(asText(css),/#rr-table-3\{width:100%;min-width:0\}/);assert.match(asText(css),/prefers-reduced-motion:reduce/);assert.doesNotMatch(asText(css),/(?:#main|\.post\.featured)\s*\{[^}]*overflow\s*:\s*hidden/);
}
