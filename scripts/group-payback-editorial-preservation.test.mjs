import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {normalizeReviewedGroupPaybackOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedPaymentPlanOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedLoanTrackerAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedPoliteNoAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {normalizeReviewedKeepTrackEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
const base='3498cbd25f10b9f81bf71b841e357f5ec8e5ab17',file='tools/group-payback-calculator/index.html',route='/tools/group-payback-calculator/';

// This suite reconstructs the December 1 layout. Reverse only the exact reviewed
// reader revision before applying the existing December 12 inverse. Any edit
// (including a duplicate) must remain observable. Live DOM checks are in
// reader-pages.test.mjs, group-payback-opening and group-payback-runtime.
function beforeReader(source, path) {
  if (path !== file || createHash('sha256').update(source).digest('hex') !== 'db9b5c5d6284d37943f5c5e163a46593776c65fa0f6e014fcb8feb7067e137d3') return source;
  return execFileSync('git', ['show', 'a98816c9f7f48d0701dcd08362b9276715e89dae:' + file], {encoding:'utf8'});
}
const read=f=>{const source=beforeReader(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f);const previous=normalizeReviewedGroupPaybackOpeningSource(source,f);return ['scripts/payment-plan-calculator.js','styles/payment-plan-calculator.css'].includes(f)?normalizeReviewedPaymentPlanOpeningSource(previous,f):previous;},old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=read(file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
test('group payback preserves full search head except precise zoom modified-date and two dependency additions',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];
 let expected=head(previous).replace(', user-scalable=no','').replace('"dateModified": "2026-10-11"','"dateModified": "2026-12-01"').replace('../../styles/group-payback-calculator.css"','../../styles/group-payback-calculator.css?v=editorial20261201-16"');
 expected=expected.replace('  </head>','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n    <noscript><style>html.group-payback-editorial-document[lang="en"] body.group-payback-calculator-page :is(.gpc-form, #gpc-results, button[data-action]) { display: none !important; }</style></noscript>\n  </head>');
 assert.equal(head(current),expected);assert.equal(after.querySelector('html').getAttribute('lang'),'en');assert.ok(after.querySelector('html').className.split(/\s+/).includes('group-payback-editorial-document'));assert.equal(after.querySelectorAll('link[hreflang]').length,0);
});
test('all66 original anchor attrs and36IDs stay exact except official badge pairing and one same-URL fallback',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,66);assert.equal(now.length,67);
 const selector='[data-track-location="group_payback_calculator_result_app_cta"]',oldBadge=before.querySelector(selector),badge=after.querySelector(selector),a=attrs(badge);assert.equal(a.id,'group-payback-primary-download');assert.equal(a['data-iphone-handoff-replaceable'],'true');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const key=n=>JSON.stringify(Object.fromEntries(Object.entries(attrs(n)).sort())),remaining=now.filter(n=>n!==badge).map(key);
 for(const n of was.filter(n=>n!==oldBadge)){const value=key(n),index=remaining.indexOf(value);assert.notEqual(index,-1,value);remaining.splice(index,1);}assert.equal(remaining.length,1);assert.equal(remaining[0],key(after.querySelector('.iphone-handoff__fallback')));assert.equal(after.querySelector('.iphone-handoff__fallback').getAttribute('href'),oldBadge.getAttribute('href'));
 assert.equal(before.querySelectorAll('[id]').length,36);for(const node of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+node.id+'"]'),node.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all21 authored controls retain their jobs with only the approved raw-money text input change',()=>{
 const nodes=d=>d.querySelectorAll('input,select,textarea,button,form'),was=nodes(before),now=nodes(after);assert.equal(was.length,21);assert.equal(now.length,21);
 const key=n=>JSON.stringify({tag:n.tagName,attrs:Object.fromEntries(Object.entries(attrs(n)).sort())}),remaining=now.map(key);
 for(const node of was){const map=attrs(node);if(node.id==='gpc-total'){map.type='text';delete map.min;delete map.step;}const value=JSON.stringify({tag:node.tagName,attrs:Object.fromEntries(Object.entries(map).sort())}),index=remaining.indexOf(value);assert.notEqual(index,-1,value);remaining.splice(index,1);}assert.deepEqual(remaining,[]);
 for(const name of ['payerIncluded','splitMode'])assert.deepEqual(after.querySelectorAll('input[name="'+name+'"]').map(attrs),before.querySelectorAll('input[name="'+name+'"]').map(attrs));
});
test('five output previews and Copy jobs remain with local feedback and two primary previews outside optional folds',()=>{
 const jobs=['groupUpdate','individualReminder','partialAcknowledgment','closingMessage','recordNote'];assert.equal(after.querySelectorAll('[data-output]').length,5);assert.equal(after.querySelectorAll('[data-copy-output]').length,5);
 for(const job of jobs){const node=after.querySelector('[data-output="'+job+'"]'),button=after.querySelector('[data-copy-output="'+job+'"]');assert.ok(node);assert.deepEqual(attrs(button),attrs(before.querySelector('[data-copy-output="'+job+'"]')));const card=button.closest('.gpc-output-card'),status=card.querySelector('[data-copy-feedback]');assert.equal(status.getAttribute('role'),'status');assert.equal(status.getAttribute('aria-live'),'polite');assert.equal(node.closest('details')!==null,!['groupUpdate','individualReminder'].includes(job));}
 assert.equal(after.querySelector('[data-output="recordNote"]').getAttribute('tabindex'),'0');assert.ok(after.querySelector('[data-output="recordNote"]').getAttribute('aria-label'));assert.ok(after.querySelector('[data-copy-status]'));assert.equal(after.querySelector('#gpc-results').getAttribute('aria-live'),null);const status=after.querySelector('[data-result-status]');assert.equal(status.getAttribute('role'),'status');assert.equal(status.getAttribute('aria-live'),'polite');assert.equal(status.getAttribute('aria-atomic'),'true');
 const count=after.querySelector('[data-summary-open-count]');assert.equal(text(count.parentNode.querySelector('p')),'No payment yet');
});
test('all8 FAQ source/schema answers and complete static six-person arithmetic remain exact',()=>{
 const faq=h=>h.match(/<section\b[^>]*aria-labelledby="gpc-faq-title"[^>]*>[\s\S]*?<\/section>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous));assert.equal(after.querySelectorAll('[aria-labelledby="gpc-faq-title"] details').length,8);
 const table=d=>d.querySelector('.gpc-static-table');assert.ok(table(before));assert.deepEqual(table(after).querySelectorAll('tr').map(text),table(before).querySelectorAll('tr').map(text));assert.equal(table(after).querySelectorAll('tbody tr').length,6);
 assert.match(current,/Total paid back: \$150\. Total still open: \$150\./);assert.ok(after.querySelector('[aria-labelledby="gpc-static-example-title"]').closest('details'));assert.ok(after.querySelector('#gpc-example-card-title').closest('details'));
});
test('one common app continuation stays outside the no-JS/results gate and pairs only the matching group CPP QR',()=>{
 const primary=after.querySelector('#group-payback-primary-download'),product=after.querySelector('.gpc-editorial-product-copy'),handoff=after.querySelector('[data-iphone-handoff]');assert.equal(primary.closest('#gpc-results'),null);assert.equal(product.closest('#gpc-results'),null);assert.equal(product.closest('details'),null);assert.match(product.textContent,/Free with in-app purchases/);assert.match(product.textContent,/separate record/);assert.match(product.textContent,/does not transfer/);assert.match(product.textContent,/Payments happen separately/);assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(handoff.getAttribute('data-cta-location'),'group_payback_iphone_handoff');assert.equal(handoff.getAttribute('data-iphone-handoff-replaces'),primary.id);assert.equal(handoff.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/group-payback.png');
 const stores=after.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores.length,5);for(const n of stores){assert.match(n.getAttribute('href'),/ppid=d333ba53-318b-44d7-ad07-f29841091043/);assert.match(n.getAttribute('href'),/ct=website_cta/);}
 assert.equal(after.querySelectorAll('img').filter(n=>n.getAttribute('src').startsWith('https://tools.applemediaservices.com/')).length,2);assert.ok(after.querySelector('.gpc-desktop-store-label'));assert.match(current,/Without JavaScript, read the worked cabin example below/);
});
test('all11 raw script tags retain only controller/analyticsquery16 plus the real stock handoff module; local dependencies resolve',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,11);assert.equal(now.length,12);const remaining=[...now];for(const tag of was){const expected=tag.replace('group-payback-calculator.js"','group-payback-calculator.js?v=editorial20261201-16"').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-16');const index=remaining.indexOf(expected);assert.notEqual(index,-1,tag);remaining.splice(index,1);}assert.deepEqual(remaining,['<script type="module" src="/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1"></script>']);
 for(const node of after.querySelectorAll('link[rel="stylesheet"]')){const url=new URL(node.getAttribute('href'),'https://you-owe-me.com'+route);if(url.host==='you-owe-me.com')assert.ok(existsSync(new URL('../'+url.pathname.slice(1),import.meta.url)),url.pathname);}for(const tag of now){const src=tag.match(/src="([^"]+)"/)[1],url=new URL(src,'https://you-owe-me.com'+route);assert.ok(existsSync(new URL('../'+url.pathname.slice(1),import.meta.url)),url.pathname);}
 for(const f of ['scripts/repayment-reminder-text-examples.js','scripts/payment-plan-calculator.js','styles/payment-plan-calculator.css','styles/polite-money-reminder-answer.css','scripts/personal-loan-payment-tracker.js','scripts/loan-import-entry.mjs','scripts/loan-import.mjs','scripts/iphone-handoff.mjs','content/site-locales.mjs'])assert.equal(f==='scripts/personal-loan-payment-tracker.js'?normalizeReviewedLoanTrackerAcquisitionSource(read(f),f):f==='styles/polite-money-reminder-answer.css'?normalizeReviewedPoliteNoAcquisitionSource(read(f),f):['content/site-locales.mjs','scripts/iphone-handoff.mjs'].includes(f)?normalizeReviewedKeepTrackEditorialSource(read(f),f):read(f),old(f),f);assert.doesNotMatch(current,/data-loan-offer|data-loan-import-root/);
});
test('all three table regions and both original illustrations stay available and keyboard accessible',()=>{
 for(const selector of ['.gpc-table-wrap','.gpc-static-table-wrap','.gpc-decision-table-wrap']){const node=after.querySelector(selector);assert.equal(node.getAttribute('role'),'region');assert.equal(node.getAttribute('tabindex'),'0');assert.ok(node.getAttribute('aria-label'));assert.ok(node.querySelector('table'));}
 const images=before.querySelectorAll('img').filter(n=>n.getAttribute('src').startsWith('/images/tools/'));assert.equal(images.length,2);for(const was of images){const img=after.querySelectorAll('img').find(n=>n.getAttribute('src')===was.getAttribute('src'));assert.ok(img);for(const key of ['src','width','height'])assert.equal(img.getAttribute(key),was.getAttribute(key));}
});
test('four BNS measured paths use full renderer context and only target registry/sitemap dates change toDec1',()=>{
 const context=new Map(contentRegistry.map(e=>[e.url,e])),liveEntry=context.get(route);assert.equal(liveEntry.updated,'2026-12-12');const restored=read('content/content-registry.mjs'),start=restored.indexOf('    url: '+JSON.stringify(route)+','),date=restored.slice(start).match(/updated: "([^"]+)"/)[1],entry={...liveEntry,updated:date};assert.ok(start>=0);assert.equal(entry.updated,'2026-12-01');context.set(route,entry);const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,context).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(bns,/Choose a group update or a private follow-up/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/tools\/group-payback-calculator\/<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
});
test('all new group-payback CSS is an exact-prefix English document append',()=>{
 const css=read('styles/group-payback-calculator.css'),previousCss=old('styles/group-payback-calculator.css');assert.ok(css.startsWith(previousCss));const added=css.slice(previousCss.length).replace(/\/\*[\s\S]*?\*\//g,'');const rules=[...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)];assert.ok(rules.length>0);const selectors=value=>{const result=[];let depth=0,start=0;for(let i=0;i<value.length;i++){if(value[i]==='('||value[i]==='[')depth++;if(value[i]===')'||value[i]===']')depth--;if(value[i]===','&&depth===0){result.push(value.slice(start,i));start=i+1;}}result.push(value.slice(start));return result;};for(const rule of rules)for(const selector of selectors(rule[1]))assert.ok(selector.trim().startsWith('html.group-payback-editorial-document[lang="en"]'),selector);
});
