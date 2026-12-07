import {normalizeReviewedLoanTrackerAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedPoliteNoAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import {normalizeReviewedKeepTrackEditorialSource,normalizeReviewedGroupPaybackEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
const base='99a26f00af2eb4f8d50c2180c10565b5a36311a7',file='blog/how-to-handle-a-friend-who-keeps-borrowing-money/index.html',route='/blog/how-to-handle-a-friend-who-keeps-borrowing-money/';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=read(file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const text=n=>n.textContent.replace(/\s+/g,' ').trim(),normalized=s=>s.replace(/&(?:ldquo|rdquo);/g,'"').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[—–]/g,'-').replace(/\s+/g,' ').trim();
const oldFaq='Do not treat the new request as separate. First write down what is still open, what has been repaid, and what expectation was set before. Then decide whether you need a repayment plan, a boundary, or a pause on any new lending.',newFaq='Treat the new request and the earlier balance as separate decisions. Check what was agreed and repaid, then decide whether to follow up on the old amount or lend again.';
const oldDecision='The new request is not separate from the old balance; it adds to money that is already open.',newDecision='The earlier balance is still open. The new request does not add to it unless you lend more.';
test('repeat borrowing full head preserves search identity and published date with exact approved modified FAQ and integration changes',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('2026-07-07T00:00:00+07:00','2026-12-01T00:00:00+07:00').replace('"dateModified": "2026-07-07"','"dateModified": "2026-12-01"').replace('/styles/friend-keeps-borrowing-money.css"','/styles/friend-keeps-borrowing-money.css?v=editorial20261201-15"').replace(oldFaq,newFaq);
 expected=expected.replace('    <link rel="stylesheet" href="/styles/app-language-support.css" />','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n    <link rel="stylesheet" href="/styles/app-language-support.css" />').replace('  </head>','  <noscript><style>html.repeat-borrowing-editorial-document[lang="en"] body.friend-borrowing-page [data-copy-template]{display:none!important}</style></noscript>\n  </head>');
 assert.equal(head(current),expected);assert.equal(after.querySelector('html').getAttribute('lang'),'en');assert.ok(after.querySelector('html').className.split(/\s+/).includes('repeat-borrowing-editorial-document'));assert.equal(after.querySelectorAll('link[hreflang]').length,0);
});
test('all42 original anchor attrs and16 IDs remain; only official Store pairing and one sameURL fallback are added',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,42);assert.equal(now.length,43);const sel='[data-track-location="friend_borrowing_final_app_store_cta"]',oldBadge=before.querySelector(sel),badge=after.querySelector(sel),a=attrs(badge);assert.equal(a.id,'friend-borrowing-primary-download');assert.equal(a['data-iphone-handoff-replaceable'],'');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const key=n=>JSON.stringify(Object.fromEntries(Object.entries(attrs(n)).sort())),remaining=now.filter(n=>n!==badge).map(key);for(const n of was.filter(n=>n!==oldBadge)){const v=key(n),i=remaining.indexOf(v);assert.notEqual(i,-1,v);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.equal(remaining[0],key(after.querySelector('.iphone-handoff__fallback')));assert.equal(after.querySelector('.iphone-handoff__fallback').getAttribute('href'),oldBadge.getAttribute('href'));
 assert.equal(before.querySelectorAll('[id]').length,16);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all8 copy payloads and measured jobs stay exact; only the approved old-balance button aria label changes',()=>{
 const cards=after.querySelectorAll('[data-template-id]');assert.equal(cards.length,8);assert.deepEqual(cards.slice(0,2).map(n=>n.getAttribute('data-template-id')),['friend-stop-pattern','friend-all-purpose-script']);for(const card of cards){const id=card.getAttribute('data-template-id'),was=before.querySelector('[data-template-id="'+id+'"]');assert.ok(was);for(const k of ['data-template-id','data-tone','data-category','data-filters'])assert.equal(card.getAttribute(k),was.getAttribute(k));const message=card.querySelector('[data-template]'),oldMessage=was.querySelector('[data-template]');assert.equal(message.getAttribute('data-template'),oldMessage.getAttribute('data-template'));assert.equal(normalized(message.textContent),normalized(message.getAttribute('data-template')));const expected=attrs(was.querySelector('button[data-copy-template]'));if(id==='friend-all-purpose-script')expected['aria-label']='Copy script for an earlier amount still owed';assert.deepEqual(attrs(card.querySelector('button[data-copy-template]')),expected,id);}
 assert.match(after.querySelector('[data-template-id="friend-all-purpose-script"] h3').textContent,/earlier amount is still owed/);assert.equal(after.querySelectorAll('button').length,8);
});
test('copy-page attribution and eight local live statuses remain static with no forms or inert no-JS copy actions',()=>{
 assert.equal(after.querySelectorAll('[data-copy-page]').length,1);const scope=after.querySelector('[data-copy-page]');assert.equal(scope.tagName,'article');assert.equal(scope.getAttribute('data-copy-page'),'friend_keeps_borrowing_money');for(const card of after.querySelectorAll('[data-template-id]')){assert.equal(card.closest('[data-copy-page]'),scope);const feedback=card.querySelector('[data-copy-feedback]');assert.ok(feedback);assert.equal(feedback.getAttribute('role'),'status');assert.equal(feedback.getAttribute('aria-live'),'polite');}assert.equal(after.querySelectorAll('input,textarea,select,form').length,0);assert.match(current,/<noscript>[\s\S]*?\[data-copy-template\][\s\S]*?display:none/);assert.match(current,/Select a message and copy it manually/);
});
test('all6 FAQ questions and5answers remain exact with one matching source/schema balance clarification',()=>{
 const faq=h=>h.match(/<section\b[^>]*aria-labelledby="friend-borrowing-faq-title"[^>]*>[\s\S]*?<\/section>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous).replace(oldFaq,newFaq));assert.equal(after.querySelectorAll('[aria-labelledby="friend-borrowing-faq-title"] details').length,6);assert.equal(current.split(newFaq).length,3);assert.ok(!current.includes(oldFaq));const objects=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const j=JSON.parse(m[1]);return j['@graph']||[j];});assert.deepEqual(objects(current).find(n=>n['@type']==='FAQPage'),JSON.parse(JSON.stringify(objects(previous).find(n=>n['@type']==='FAQPage')).replace(oldFaq,newFaq)));
});
test('actual ledger rows total65 and do not include the new50request; per-item headers and agreed repayable terms stay clear',()=>{
 const ledger=after.querySelector('.friend-ledger-table'),rows=ledger.querySelectorAll('tbody tr'),was=before.querySelector('.friend-ledger-table').querySelectorAll('tbody tr');assert.equal(rows.length,2);assert.deepEqual(rows.map(n=>text(n)),was.slice(0,2).map(n=>text(n)));const cents=s=>BigInt(s.replace('$',''))*100n;let total=0n;for(const row of rows){const cells=row.querySelectorAll('td');total+=cents(text(cells[2]))-cents(text(cells[3]));assert.equal(cents(text(cells[4])),cents(text(cells[2]))-cents(text(cells[3])));assert.equal(cells[4].getAttribute('data-label'),'Open on this item');}assert.equal(total,6500n);assert.equal(text(ledger.querySelectorAll('th').at(-1)),'Open on this item');assert.ok(!text(ledger).includes('$50'));
 const request=after.querySelector('.friend-editorial-request-note');assert.match(text(request),/July 2.*new request: \$50/i);assert.match(text(request),/No money has been lent/);assert.match(text(request),/existing balance is still \$65/);assert.equal(request.closest('table'),null);assert.match(current,/Only money actually lent on agreed repayable terms belongs in the balance/);assert.match(current,/A request or a gift is not added as a loan/);assert.ok(after.querySelectorAll('a[href]').some(n=>n.getAttribute('href')==='/blog/how-to-clarify-if-money-was-a-gift-or-a-loan/'));
});
test('decision table keeps six situations and all old cell text except the approved false-balance sentence',()=>{
 const now=after.querySelector('.friend-decision-table'),was=before.querySelector('.friend-decision-table');assert.equal(now.querySelectorAll('tbody tr').length,6);const cells=n=>n.querySelectorAll('tbody td').map(n=>text(n));assert.deepEqual(cells(now),cells(was).map(s=>s.replace(oldDecision,newDecision)));assert.ok(!current.includes(oldDecision));assert.ok(!current.includes('Use this when the new request is not separate from the old balance.'));assert.ok(after.querySelector('#friend-borrowing-decision-table').closest('details'));assert.equal(after.querySelector('#friend-borrowing-scripts').closest('details'),null);
});
test('all11 original raw scripts change only sharedCopy13 and analytics15 plus one stock handoff module',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,11);assert.equal(now.length,12);const remaining=[...now];for(const tag of was){const expected=tag.replace('repayment-reminder-text-examples.js"','repayment-reminder-text-examples.js?v=editorial20261201-13"').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-15');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);assert.match(normalizeReviewedGroupPaybackEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261201-15/);
 for(const f of ['scripts/repayment-reminder-text-examples.js','styles/payment-plan-calculator.css','styles/polite-money-reminder-answer.css','scripts/personal-loan-payment-tracker.js','scripts/loan-import-entry.mjs','scripts/loan-import.mjs','scripts/iphone-handoff.mjs','content/site-locales.mjs'])assert.equal(f==='scripts/personal-loan-payment-tracker.js'?normalizeReviewedLoanTrackerAcquisitionSource(read(f),f):f==='styles/polite-money-reminder-answer.css'?normalizeReviewedPoliteNoAcquisitionSource(read(f),f):['content/site-locales.mjs','scripts/iphone-handoff.mjs'].includes(f)?normalizeReviewedKeepTrackEditorialSource(read(f),f):read(f),old(f),f);assert.doesNotMatch(current,/data-loan-offer|data-loan-import-root/);
});
test('one stock QR pairs the only official badge while the original generated directStore card remains ordinary and unchanged',()=>{
 const handoff=after.querySelector('[data-iphone-handoff]');assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(handoff.getAttribute('data-cta-location'),'friend_borrowing_iphone_handoff');assert.equal(handoff.getAttribute('data-iphone-handoff-replaces'),'friend-borrowing-primary-download');assert.equal(handoff.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/money-owed.png');const stores=after.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores.length,3);for(const n of stores){assert.match(n.getAttribute('href'),/ppid=0ad25f49-9026-4d8b-99ea-9581a98702db/);assert.match(n.getAttribute('href'),/ct=website_cta/);}assert.equal(after.querySelectorAll('img').filter(n=>n.getAttribute('src').startsWith('https://tools.applemediaservices.com/')).length,1);
 const card=after.querySelector('[data-step-intent="download_app"]');assert.deepEqual(attrs(card),attrs(before.querySelector('[data-step-intent="download_app"]')));assert.equal(card.querySelector('[data-iphone-handoff]'),null);const product=after.querySelector('.friend-editorial-product-copy'),price=product.querySelectorAll('p').find(n=>/Free download/.test(n.textContent));assert.ok(price);assert.match(price.textContent,/In-app purchases/);assert.equal(price.closest('[data-iphone-handoff]'),null);assert.equal(price.closest('.lt-ctaRow'),null);assert.match(product.textContent,/messages are not transferred/);assert.match(product.textContent,/transfer money separately/);
});
test('the three original illustrations preserve source dimensions with truthful descriptive alternatives',()=>{
 const images=before.querySelectorAll('img').filter(n=>n.getAttribute('src').startsWith('/images/blog/'));assert.equal(images.length,3);for(const was of images){const img=after.querySelectorAll('img').find(n=>n.getAttribute('src')===was.getAttribute('src'));assert.ok(img);for(const k of ['src','width','height'])assert.equal(img.getAttribute(k),was.getAttribute(k));assert.ok(img.getAttribute('alt'));}
});
test('four BNS measured paths including directStore use full context with Dec1 registry and sitemap',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-01');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/how-to-handle-a-friend-who-keeps-borrowing-money\/<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
});

test('all new English repeat-borrowing article CSS is appended under the English document class', () => {
  const css = read('styles/friend-keeps-borrowing-money.css'), previousCss = old('styles/friend-keeps-borrowing-money.css');
  assert.ok(css.startsWith(previousCss));
  const added = css.slice(previousCss.length).replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  assert.ok(rules.length > 0);
  const selectors = text => {
    const result = []; let depth = 0, start = 0;
    for (let index = 0; index < text.length; index++) {
      const char = text[index];
      if (char === '(' || char === '[') depth++;
      if (char === ')' || char === ']') depth--;
      if (char === ',' && depth === 0) {result.push(text.slice(start, index)); start = index + 1;}
    }
    result.push(text.slice(start)); return result;
  };
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.repeat-borrowing-editorial-document[lang="en"]'), selector);
});


test('prior payment-plan correction is limited to its reviewed calendar comparisons and one cache pin',()=>{
 const tool='tools/payment-plan-calculator/index.html',runtime='scripts/payment-plan-calculator.js';
 assert.equal(read(tool),old(tool).replace('payment-plan-calculator.js?v=editorial20261201-14','payment-plan-calculator.js?v=editorial20261201-15-calendar'));
 const prior=old(runtime),source=read(runtime);
 const expected=prior.replace('values.targetDate < values.firstPaymentDate','calendarDayKey(values.targetDate) < calendarDayKey(values.firstPaymentDate)').replace('  function buildDatesThroughTarget(firstDate, targetDate, frequency) {','  function calendarDayKey(date) {\n    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());\n  }\n\n  function buildDatesThroughTarget(firstDate, targetDate, frequency) {').replace('    while (current <= targetDate && count < maxPlanPayments) {','    var targetDay = calendarDayKey(targetDate);\n    while (calendarDayKey(current) <= targetDay && count < maxPlanPayments) {').replace('beyondLimit: current <= targetDate','beyondLimit: calendarDayKey(current) <= targetDay');
 assert.equal(source,expected);
});
