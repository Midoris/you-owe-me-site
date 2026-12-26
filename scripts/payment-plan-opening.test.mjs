import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/payment-plan-calculator/index.html"]);
import {normalizeReviewedPaymentPlanReaderSource} from '../tests/helpers/reviewed-payment-plan-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedCoupleCalculatorOpeningSource,normalizeReviewedPaymentPlanOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='23e265f7dc699b6f5c1eb132d9776bc452535db8',file='tools/payment-plan-calculator/index.html',cssFile='styles/payment-plan-calculator.css',jsFile='scripts/payment-plan-calculator.js';
const read=f=>normalizeReviewedPaymentPlanReaderSource(projectSeoQueue(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024}),html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries(n.attributes);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');};
const serialize=n=>({tag:n.tagName,attrs:attrs(n),text:n._text,children:n.children.map(serialize)});

test('payment-plan opening exact inverses preserve all original bytes and historical mutation guarantees',()=>assertExactReviewedInverses({files:[file,cssFile,jsFile,'content/content-registry.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/payment-plan-opening-reviewed-admissions.json')),readSource:read,readBase:old,prepareCurrent:normalizeReviewedCoupleCalculatorOpeningSource,normalize:normalizeReviewedPaymentPlanOpeningSource,normalizeAll:normalizeReviewedSeoSource}));

test('payment-plan search identity, FAQ, no-JS example, importer, best-next-step and five static templates remain exact',()=>{
 for(const selector of ['title','h1'])assert.equal(text(doc.querySelector(selector)),text(before.querySelector(selector)));
 for(const selector of ['meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]','meta[name="twitter:title"]','meta[name="twitter:description"]','link[rel="canonical"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(before.querySelector(selector)),selector);
 for(const selector of ['.pp-faq-section','.pp-noscript','.best-next-step','.loan-import-entry'])assert.deepEqual(serialize(doc.querySelector(selector)),serialize(before.querySelector(selector)),selector);
 assert.deepEqual(doc.querySelectorAll('[data-template-text]').map(n=>n.textContent),before.querySelectorAll('[data-template-text]').map(n=>n.textContent));assert.equal(doc.querySelectorAll('[data-template-text]').length,5);
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert.deepEqual(graph(html).find(n=>n['@type']==='FAQPage'),graph(prior).find(n=>n['@type']==='FAQPage'));
 const engine=s=>s.slice(s.indexOf('  function parseMoney('),s.indexOf('  function setText('));assert.ok(engine(read(jsFile)).length>10000);assert.equal(engine(read(jsFile)),engine(old(jsFile)),'Financial parsing, validation, calculation and output wording unchanged');
});

test('payment-plan empty source controls preserve every original ID and job while removing unsolicited sample values',()=>{
 for(const n of before.querySelectorAll('[id]'))assert.ok(doc.querySelector('[id="'+n.id+'"]'),n.id);const ids=doc.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
 assert.equal(doc.querySelectorAll('input,select').length,before.querySelectorAll('input,select').length);for(const n of before.querySelectorAll('input,select')){const next=n.id?doc.querySelector('#'+n.id):doc.querySelectorAll('input').find(x=>x.getAttribute('name')===n.getAttribute('name')&&x.getAttribute('value')===n.getAttribute('value'));assert.ok(next);const a=attrs(n),b=attrs(next);if(['pp-total','pp-repaid','pp-regular-payment','pp-first-payment-amount','pp-first-payment-date','pp-target-date','pp-purpose','pp-repaying-person'].includes(n.id))delete a.value,delete b.value;assert.deepEqual(b,a,n.id);}
 for(const id of ['pp-total','pp-regular-payment','pp-first-payment-amount','pp-first-payment-date','pp-target-date','pp-purpose','pp-repaying-person'])assert.equal(doc.querySelector('#'+id).getAttribute('value'),'');for(const id of ['pp-repaid','pp-extra'])assert.equal(doc.querySelector('#'+id).getAttribute('value'),'0');assert.equal(doc.querySelector('#pp-currency').getAttribute('value'),'$');
 assert.equal(doc.querySelector('#payment-plan-results').hasAttribute('hidden'),true);assert.equal(doc.querySelector('#payment-plan-results').getAttribute('tabindex'),'-1');for(const n of doc.querySelectorAll('[data-output]'))assert.equal(text(n),'');for(const n of doc.querySelectorAll('[data-copy-output]'))assert.equal(n.hasAttribute('disabled'),true);
 const amount=doc.querySelector('.pp-field-grid--amounts');assert.equal(amount.children.filter(n=>n.tagName==='div')[0].querySelector('input').id,'pp-total');
});

test('proposal disclosure order, local copy feedback and an explicit example survive without hiding the free calculator',()=>{
 const outputs=doc.querySelectorAll('[data-output]');assert.deepEqual(outputs.map(n=>n.getAttribute('data-output')),['message','summary','record']);assert.equal(outputs[0].closest('details'),null);for(const n of outputs.slice(1))assert.ok(n.closest('details'));assert.equal(doc.querySelector('#pp-total').closest('details'),null);assert.ok(doc.querySelector('#payment-plan-examples').closest('details'));assert.notEqual(doc.querySelector('#payment-plan-examples').tagName,'details');
 const schedule=doc.querySelector('[data-schedule-body]').closest('details');assert.ok(schedule);assert.equal(schedule.hasAttribute('open'),false);assert.ok(html.indexOf('data-schedule-body')<html.indexOf('data-output="message"'));assert.equal(doc.querySelectorAll('[data-action="load-example"]').length,1);assert.equal(text(doc.querySelector('[data-action="load-example"]')),'Load $520 example');
 for(const button of doc.querySelectorAll('[data-copy-output],[data-copy-template]')){const card=button.closest('.pp-output-card,.pp-template-card');assert.ok(card);const feedback=card.querySelector('[data-copy-feedback]');assert.equal(feedback.getAttribute('role'),'status');assert.equal(feedback.getAttribute('aria-live'),'polite');}
 assert.equal(doc.querySelectorAll('.pp-copy-panel h4').length,0);assert.match(text(doc.querySelector('#pp-example-help')),/\$720 owed − \$200 paid = \$520 left/);
 const tables=doc.querySelector('#payment-plan-examples').querySelectorAll('table');assert.equal(tables.length,3);for(const t of tables){assert.deepEqual(t.querySelectorAll('th').map(text),['Step','Amount','Left']);assert.equal(t.querySelectorAll('td').filter(n=>/\$/.test(n.textContent)).every(n=>n.querySelector('.pp-example-money')),true);}assert.equal(doc.querySelector('#payment-plan-examples').querySelectorAll('.pp-editorial-table-hint').length,0);
});

test('separate app continuation keeps Store/QR destinations, free web tracker and honest manual setup',()=>{
 const store=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.deepEqual(store(doc).map(attrs),store(before).map(attrs));const cta=doc.querySelector('.pp-result-cta');assert.equal(cta.closest('#payment-plan-results'),null);assert.equal(cta.closest('form'),null);assert.match(text(cta),/Expecting \$200 but received \$150/);assert.match(text(cta),/One active repayment plan.*standard free version/);assert.match(text(cta),/Enter the plan in the app yourself\. Payments happen separately\./);assert.ok(cta.querySelector('a[href="/tools/personal-loan-payment-tracker/"]'));assert.ok(cta.querySelector('a[href="/solutions/personal-loan-repayment-tracker/"]'));for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(doc.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));
 const css=read(cssFile);assert.ok(css.startsWith(old(cssFile)));const added=css.slice(old(cssFile).length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*[+-]/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(!selector.startsWith('@'))assert.ok(selector.startsWith('html.payment-plan-editorial-document[lang="en"] body.payment-plan-page'),selector);}assert.match(css,/\[data-output="record"\] \{ white-space: pre-line; \}/);assert.match(html,/payment-plan-calculator\.css\?v=opening20261212-1/);assert.match(html,/payment-plan-calculator\.js\?v=opening20261212-1/);assert.equal(doc.querySelector('meta[name="viewport"]').getAttribute('content'),'width=device-width, initial-scale=1');
});

// Verify real037 source independently, before its narrow historical inverse.
import {assertActivePaymentPlanReader,paymentPlanReaderReview,paymentPlanReaderFragments} from '../tests/helpers/reviewed-payment-plan-reader.mjs';
const reader037Raw=projectSeoQueue(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file);
const reader037Base=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'});
const reader037Css=readStoreAgeParent(new URL('../'+paymentPlanReaderReview.cssFile,import.meta.url),'utf8');
const reader037Controller=readStoreAgeParent(new URL('../'+jsFile,import.meta.url),'utf8');
const reader037Presentation=readStoreAgeParent(new URL('../'+paymentPlanReaderReview.presentationFile,import.meta.url),'utf8');
test('037 active reader retains all original words, fields, six source tables, SEO, links, local copy feedback, noJS, importer and true plan example',()=>{
 assertActivePaymentPlanReader(reader037Raw,reader037Base,reader037Css,reader037Controller,reader037Presentation);
});
test('037 reader inverse accepts only eight unique fragments and added table attributes for the exact path/hash with String/Buffer guarantees',()=>{
 assert.equal(paymentPlanReaderFragments.length,8);
 assert.equal(normalizeReviewedPaymentPlanReaderSource(reader037Raw,file),reader037Base);
 assert.deepEqual(normalizeReviewedPaymentPlanReaderSource(Buffer.from(reader037Raw),file),Buffer.from(reader037Base));
 assert.equal(normalizeReviewedPaymentPlanReaderSource(reader037Base,file),reader037Base);
 assert.equal(normalizeReviewedPaymentPlanReaderSource(normalizeReviewedPaymentPlanReaderSource(reader037Raw,file),file),reader037Base);
 assert.equal(normalizeReviewedPaymentPlanReaderSource(reader037Raw,'unreviewed/'+file),reader037Raw);
 assert.equal(normalizeReviewedPaymentPlanReaderSource(reader037Css,paymentPlanReaderReview.cssFile),reader037Css);
 const binary=Buffer.from([255,254,0]);assert.equal(normalizeReviewedPaymentPlanReaderSource(binary,'unreviewed.xlsx'),binary);
 for(const[now,before]of paymentPlanReaderFragments){assert.equal(reader037Raw.split(now).length,2);assert.equal(reader037Base.split(before).length,2);assert.doesNotMatch(now,/<td/);assert.doesNotMatch(before,/<td/)}
});
test('037 actual reader rejects mutated cells, URLs, input/copy/ARIA, SEO, QR, shell duplication, numeric presentation, motion and source bytes',()=>{
 let rejected=0;
 const active=(raw=reader037Raw,css=reader037Css,controller=reader037Controller,presentation=reader037Presentation)=>assertActivePaymentPlanReader(raw,reader037Base,css,controller,presentation);
 const reject=raw=>{assert.notEqual(raw,reader037Raw);assert.equal(normalizeReviewedPaymentPlanReaderSource(raw,file),raw);assert.notEqual(normalizeReviewedPaymentPlanReaderSource(raw,file),reader037Base);assert.throws(()=>active(raw));rejected++};
 for(const[now]of paymentPlanReaderFragments){for(const pos of[0,Math.floor(now.length/2),now.length])reject(reader037Raw.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos)));reject(reader037Raw+now)}
 for(const m of reader037Raw.matchAll(/<(?:td|th)\b[^>]*>[^<]*<\/(?:td|th)>/g)){const i=m.index+m[0].indexOf('>')+1;reject(reader037Raw.slice(0,i)+'UNREVIEWED'+reader037Raw.slice(i))}
 for(const token of ['id="pp-total"','id="pp-reader-table-1"','headers="pp-reader-t1-c2"','data-label="Date"','scope="col"','role="table"','aria-describedby="pp-total-help pp-total-error"','data-copy-output="summary"','data-copy-feedback role="status"','aria-live="polite"','data-action="load-example"','data-action="clear-fields"','<b>$120</b>','class="pp-phone-flow" data-motion aria-hidden="true"','data-iphone-handoff-replaces="payment-plan-result-primary-download"','/images/shared/iphone-handoff/repayment-plan.png','payment_plan_results_badge','data-step-analytics-id="','<meta name="robots" content="index, follow"','"dateModified": "2026-12-12"','payment-plan-calculator.js?v=opening20261212-1','src="/scripts/reader-payment-plan.js"','data-cta-location="payment_plan_results_iphone_handoff"','data-iphone-handoff-mode="visible"','?ppid=d845bed2-b88d-47a2-854a-9aa0c35eb049','scripts/analytics.js?v=editorial20261201-14']){assert.ok(reader037Raw.includes(token),token);reject(reader037Raw.replace(token,token+'UNREVIEWED'))}
 for(const token of ['grid-template-columns:200fr 200fr 120fr','height:6px','prefers-reduced-motion:reduce','animation-play-state:paused','.pp-editorial-copy-feedback:empty{visibility:hidden}','min-height:4.8em','scroll-margin-block:16px','scroll-behavior:auto','font-size:clamp(1rem','white-space:nowrap;overflow-wrap:normal']){assert.ok(reader037Css.includes(token),token);assert.throws(()=>active(reader037Raw,reader037Css.replace(token,token+'UNREVIEWED')));rejected++}
 for(const token of ['if (element.querySelector(".pp-money-pack")) return','match[1].length > 9','element.replaceChildren(pack)','box.top < 16 || box.bottom > innerHeight - 16','behavior:"instant"']){assert.ok(reader037Presentation.includes(token),token);assert.throws(()=>active(reader037Raw,reader037Css,reader037Controller,reader037Presentation.replace(token,token+'UNREVIEWED')));rejected++}
 for(const addition of ['\nelement.dataset.oldAmount = source;','\ninput.value = "0";','\nnew ResizeObserver(() => {}).observe(document.body);','\nfetch("https://unreviewed.invalid/");']){assert.throws(()=>active(reader037Raw,reader037Css,reader037Controller,reader037Presentation+addition));rejected++}
 assert.throws(()=>active(reader037Raw,reader037Css,reader037Controller+'\n// UNREVIEWED'));rejected++;
 assert.ok(rejected>110,'real source cells plus shell, CSS, controller and presentation mutations');
});
