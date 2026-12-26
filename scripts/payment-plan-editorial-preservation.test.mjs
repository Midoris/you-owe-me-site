import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/payment-plan-calculator/index.html"]);
import {normalizeReviewedPaymentPlanReaderSource} from '../tests/helpers/reviewed-payment-plan-reader.mjs';
import test from 'node:test';
import {normalizeReviewedRepeatBorrowEditorialSource,normalizeReviewedPaymentPlanOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
const base='5adcfccc3fc7925ac171b00ab9c73fc57ace3642',file='tools/payment-plan-calculator/index.html',route='/tools/payment-plan-calculator/';
const read=f=>normalizeReviewedPaymentPlanReaderSource(projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedRepeatBorrowEditorialSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
test('payment plan full search-facing head retains only approved zoom Dec1 date stylesheet cache and no-JS integration',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('"dateModified": "2026-10-27"','"dateModified": "2026-12-01"').replace('../../styles/payment-plan-calculator.css"','../../styles/payment-plan-calculator.css?v=editorial20261201-14"');
 expected=expected.replace('  </head>','  <noscript><style>html.payment-plan-editorial-document[lang="en"] body.payment-plan-page :is(#payment-plan-form,#payment-plan-results,button[data-action],button[data-copy-template]){display:none!important}</style></noscript>\n  </head>');
 assert.equal(head(current),expected);assert.equal(after.querySelector('html').getAttribute('lang'),'en');assert.ok(after.querySelector('html').className.split(/\s+/).includes('payment-plan-editorial-document'));assert.equal(after.querySelectorAll('link[hreflang]').length,0);
});
test('all66 original anchor attributes and51 IDs remain without duplicate IDs or new destinations',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]').map(n=>JSON.stringify(attrs(n)));assert.equal(was.length,66);assert.equal(now.length,66);for(const n of was){const v=JSON.stringify(attrs(n)),i=now.indexOf(v);assert.notEqual(i,-1,v);now.splice(i,1);}assert.equal(now.length,0);
 assert.equal(before.querySelectorAll('[id]').length,51);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all16 input/select controls one form and13 buttons retain jobs with only four approved monetary text types',()=>{
 const was=before.querySelectorAll('input,select'),now=after.querySelectorAll('input,select');assert.equal(was.length,16);assert.equal(now.length,16);const money=new Set(['pp-total','pp-repaid','pp-extra','pp-regular-payment']);
 for(const n of was){const next=now.find(x=>n.id?x.id===n.id:x.tagName===n.tagName&&x.getAttribute('name')===n.getAttribute('name')&&x.getAttribute('value')===n.getAttribute('value'));assert.ok(next);const expected=attrs(n);if(money.has(n.id)){expected.type='text';expected.inputmode='decimal';}assert.deepEqual(attrs(next),expected,n.id||n.getAttribute('value'));}
 for(const selector of ['form','button']){const original=before.querySelectorAll(selector),remaining=after.querySelectorAll(selector).map(n=>JSON.stringify(attrs(n)));assert.equal(original.length,selector==='form'?1:13);assert.equal(remaining.length,original.length);for(const n of original){const v=JSON.stringify(attrs(n)),i=remaining.indexOf(v);assert.notEqual(i,-1,v);remaining.splice(i,1);}assert.equal(remaining.length,0);}
 for(const owner of before.querySelectorAll('select,datalist'))assert.deepEqual(after.querySelector('#'+owner.id).querySelectorAll('option').map(attrs),owner.querySelectorAll('option').map(attrs),owner.id);
});
test('both mode panels preserve defaults while optional people and purpose fields stay in native details',()=>{
 assert.deepEqual(after.querySelectorAll('[data-mode-panel]').map(attrs),before.querySelectorAll('[data-mode-panel]').map(attrs));for(const id of ['pp-purpose','pp-repaying-person','pp-receiving-person','pp-perspective'])assert.ok(after.querySelector('#'+id).closest('details.pp-editorial-personalization'),id);assert.equal(after.querySelector('#pp-total').closest('details'),null);assert.equal(after.querySelector('#pp-regular-payment').closest('details'),null);assert.equal(after.querySelector('#pp-target-date').closest('details'),null);
});
test('all8 FAQ questions answers and FAQ schema remain byte-exact',()=>{
 const faq=h=>h.match(/<section\b[^>]*aria-labelledby="payment-plan-faq-title"[^>]*>[\s\S]*?<\/section>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous));assert.equal(after.querySelectorAll('[aria-labelledby="payment-plan-faq-title"] details').length,8);
 const objects=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const j=JSON.parse(m[1]);return j['@graph']||[j];});assert.deepEqual(objects(current).find(n=>n['@type']==='FAQPage'),objects(previous).find(n=>n['@type']==='FAQPage'));
});
test('full standard importer block retains both marker indents content and hidden workspace exactly',()=>{
 const block=h=>h.match(/^([ \t]*)<!-- loan-import-offer:start -->[\s\S]*?^\1<!-- loan-import-offer:end -->/m)?.[0];assert.ok(block(previous));assert.equal(block(current),block(previous));assert.equal(after.querySelectorAll('[data-loan-offer]').length,1);assert.equal(after.querySelector('[data-loan-offer]').getAttribute('data-loan-offer'),'payment-plan');assert.equal(after.querySelector('[data-loan-offer]').closest('details'),null);
});
test('all14 raw scripts preserve only target calculator and analytics query14 with unchanged shared runtime graph',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,14);assert.equal(now.length,14);assert.deepEqual(now,was.map(tag=>tag.replace('payment-plan-calculator.js"','payment-plan-calculator.js?v=editorial20261201-14"').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-14')));
 for(const f of ['scripts/analytics.js','scripts/iphone-handoff-analytics-bridge.mjs','scripts/iphone-handoff.mjs','scripts/repayment-reminder-text-examples.js','scripts/loan-import-entry.mjs','scripts/loan-import.mjs','content/site-locales.mjs','scripts/personal-loan-payment-tracker.js'])assert.equal(normalizeReviewedRepeatBorrowEditorialSource(read(f),f),old(f),f);
});
test('three existing Store anchors and stock handoff retain exact attrs CPP and device pairing',()=>{
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores(after).length,3);assert.deepEqual(stores(after).map(attrs),stores(before).map(attrs));for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(after.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(after.querySelector('[data-iphone-handoff]').getAttribute('data-cta-location'),'payment_plan_results_iphone_handoff');assert.equal(after.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/repayment-plan.png');for(const n of stores(after)){assert.match(n.getAttribute('href'),/ppid=d845bed2-b88d-47a2-854a-9aa0c35eb049/);assert.match(n.getAttribute('href'),/ct=website_cta/);}
});
test('continuation and universal price stay outside the dynamic no-JS result and hidden handoff',()=>{
 const cta=after.querySelector('.pp-result-cta');assert.equal(cta.closest('#payment-plan-results'),null);assert.equal(cta.closest('form'),null);const copy=cta.querySelector('.pp-editorial-product-copy'),price=copy.querySelectorAll('p').find(n=>/Free download/.test(n.textContent));assert.ok(price);assert.match(price.textContent,/In-app purchases/);assert.equal(price.closest('[data-iphone-handoff]'),null);assert.equal(price.closest('.lt-ctaRow'),null);assert.match(copy.textContent,/not transferred/);assert.match(copy.textContent,/transfer money separately/);
});
test('five static template payloads remain exact and all eight Copy jobs have local live feedback',()=>{
 const texts=d=>d.querySelectorAll('[data-template-text]');assert.equal(texts(before).length,5);assert.equal(texts(after).length,5);assert.deepEqual(texts(after).map(n=>n.textContent),texts(before).map(n=>n.textContent));assert.deepEqual(after.querySelectorAll('[data-copy-output]').map(n=>n.getAttribute('data-copy-output')),['message','summary','record']);assert.equal(after.querySelectorAll('button[data-copy-template]').length,5);
 for(const button of after.querySelectorAll('[data-copy-output],button[data-copy-template]')){const card=button.closest('.pp-output-card,.pp-template-card');assert.ok(card);const feedback=card.querySelector('[data-copy-feedback]');assert.ok(feedback);assert.equal(feedback.getAttribute('role'),'status');assert.equal(feedback.getAttribute('aria-live'),'polite');}
});
test('three dynamic output previews precede the optional schedule and stay outside native details',()=>{
 const outputs=after.querySelectorAll('[data-output]');assert.equal(outputs.length,3);assert.deepEqual(outputs.map(n=>n.getAttribute('data-output')),['message','summary','record']);for(const n of outputs){assert.equal(n.closest('details'),null);assert.ok(n.closest('#payment-plan-results'));}const summary=outputs.find(n=>n.getAttribute('data-output')==='summary');assert.equal(summary.getAttribute('tabindex'),'0');const schedule=after.querySelector('[data-schedule-body]').closest('details');assert.ok(schedule);assert.ok(current.indexOf('data-output="record"')<current.indexOf('class="pp-schedule-table"'));
});
test('golden no-JS520 plan keeps all three dates200/200/120 while only inert controls are hidden',()=>{
 const sample=after.querySelector('.pp-noscript'),oldSample=before.querySelector('.pp-noscript');assert.ok(sample);assert.equal(sample.closest('details'),null);const rows=n=>n.querySelectorAll('tbody tr').map(n=>n.textContent);assert.deepEqual(rows(sample),rows(oldSample));for(const amount of ['$520','$200','$120'])assert.ok(sample.textContent.includes(amount));for(const date of ['July 1, 2026','August 1, 2026','September 1, 2026'])assert.ok(sample.textContent.includes(date));assert.match(current,/<noscript>[\s\S]*?#payment-plan-form[\s\S]*?#payment-plan-results[\s\S]*?button\[data-copy-template\][\s\S]*?display:none/);assert.match(current,/Select a template and copy it manually/);assert.ok(after.querySelector('#payment-plan-examples').closest('details'));
});
test('actual repayment and planned upfront help distinguish precision current balance and proposal boundaries',()=>{
 assert.match(after.querySelector('label[for="pp-extra"]').textContent,/Planned upfront payment/);assert.match(after.querySelector('#pp-extra-help').textContent,/does not record a payment/);assert.match(after.querySelector('#pp-repaid-help').textContent,/already paid/);assert.match(after.querySelector('#pp-total-help').textContent,/current balance.*zero/);assert.match(after.querySelector('#pp-currency-help').textContent,/two decimal places/);assert.match(after.querySelector('#pp-currency-help').textContent,/no currency conversion/);assert.match(current,/does not save your entries/);assert.match(current,/Copy the proposal before leaving or reloading/);const js=read('scripts/payment-plan-calculator.js');assert.doesNotMatch(js,/\b(?:localStorage|sessionStorage|fetch|XMLHttpRequest|sendBeacon)\b/);
});
test('the existing genuine app screenshot and hero preserve source dimensions and visible non-distorted intent',()=>{
 const srcs=['/images/tools/payment-plan-calculator/payment-plan-calculator-hero.webp','/images/shared/app-screenshots/EN_AppStore_Choose_a_Payback_Plan.webp'];for(const src of srcs){const was=before.querySelectorAll('img').find(n=>n.getAttribute('src')===src),now=after.querySelectorAll('img').find(n=>n.getAttribute('src')===src);assert.ok(was);assert.ok(now);for(const k of ['src','width','height'])assert.equal(now.getAttribute(k),was.getAttribute(k));assert.ok(now.getAttribute('alt'));}
});
test('four BNS measured paths use full renderer context with matching Dec1 registry and sitemap',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),liveEntry=byUrl.get(route);assert.equal(liveEntry.updated,'2026-12-12');const restoredRegistry=normalizeReviewedPaymentPlanOpeningSource(read('content/content-registry.mjs'),'content/content-registry.mjs'),entrySource=restoredRegistry.slice(restoredRegistry.indexOf('    url: '+JSON.stringify(route)+',')),restoredDate=entrySource.match(/updated: "([^"]+)"/)[1],entry={...liveEntry,updated:restoredDate};byUrl.set(route,entry);assert.equal(entry.updated,'2026-12-01');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(normalizeReviewedPaymentPlanOpeningSource(read('sitemap.xml'),'sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/tools\/payment-plan-calculator\/<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
});

test('all new English payment plan tool CSS is appended under the English document class', () => {
  const css = read('styles/payment-plan-calculator.css'), previousCss = old('styles/payment-plan-calculator.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.payment-plan-editorial-document[lang="en"]'), selector);
});

