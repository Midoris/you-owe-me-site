import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {inverse as top10Inverse,routeReviews} from '../tests/helpers/reviewed-payback-top10.mjs';
import {normalizeReviewedFirstRequestReaderSource} from '../tests/helpers/reviewed-first-request-reader.mjs';
import {normalizeReviewedFirstRequestAcquisitionSource,normalizeReviewedConfrontEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
const base='cedbd217ccbbb4df5a54bb054d2b4fdc00483b4a',file='blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html';
const read=f=>top10Inverse(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'});
const previous=old(file),current=normalizeReviewedFirstRequestAcquisitionSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const description='Ask for agreed repayment with three copyable texts. See how to name the amount, suggest a date, and leave room to check the details.';
const normalize=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
const scriptTags=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);

test('first request retains title H1 canonical published identity and only exact approved head edits',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 assert.deepEqual(attrs(after.querySelector('link[rel="canonical"]')),attrs(before.querySelector('link[rel="canonical"]')));
 assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);
 const script=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
 const graph=h=>[...h.matchAll(script)].map(m=>JSON.parse(m[1]));const expected=graph(previous);const article=expected.find(n=>n['@type']==='BlogPosting');article.description=description;article.dateModified='2026-11-30';
 assert.deepEqual(graph(current),expected);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0].replace(script,'JSONLD');
 let expectedHead=head(previous).replace(', user-scalable=no','').replace('article:modified_time" content="2026-10-25','article:modified_time" content="2026-11-30').replace('blog-first-repayment-request.css?v=copy20261025','blog-first-repayment-request.css?v=editorial20261130-7');
 const descriptions=before.querySelectorAll('meta').filter(n=>['description','og:description','twitter:description'].includes(n.getAttribute('name')||n.getAttribute('property'))).map(n=>n.getAttribute('content'));
 for(const value of new Set(descriptions))expectedHead=expectedHead.replaceAll(value,description);
 expectedHead=expectedHead.replace('  </head>','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n  </head>');
 assert.equal(head(current),expectedHead);
});
test('all50 original link attribute sets survive; only the badge pairing and one exact fallback are added',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 const anchors=after.querySelectorAll('a[href]');assert.equal(before.querySelectorAll('a[href]').length,50);assert.equal(anchors.length,51);
 const badge=after.querySelector('.first-request-continuation .lt-appStoreBtn'),oldBadge=before.querySelector('.first-request-continuation .lt-appStoreBtn');
 const a=attrs(badge);assert.equal(a['data-iphone-handoff-replaceable'],'');assert.ok(a.id);delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const values=anchors.filter(n=>n!==badge).map(n=>JSON.stringify(attrs(n)));
 for(const n of before.querySelectorAll('a[href]').filter(n=>n!==oldBadge)){const value=JSON.stringify(attrs(n)),index=values.indexOf(value);assert.notEqual(index,-1,value);values.splice(index,1);}
 assert.equal(values.length,1);const fallback=after.querySelector('.iphone-handoff__fallback');assert.equal(JSON.stringify(attrs(fallback)),values[0]);assert.equal(fallback.getAttribute('href'),oldBadge.getAttribute('href'));
 for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);
 const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all3 agreed-first-request copied messages and semantic control attributes remain exact',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 const was=before.querySelectorAll('[data-template-id]'),now=after.querySelectorAll('[data-template-id]');assert.equal(was.length,3);assert.equal(now.length,3);
 for(const n of was){const id=n.getAttribute('data-template-id'),c=after.querySelector('[data-template-id="'+id+'"]');assert.deepEqual(attrs(c),attrs(n));assert.deepEqual(attrs(c.querySelector('button')),attrs(n.querySelector('button')));const b=n.querySelector('[data-template]'),a=c.querySelector('[data-template]');assert.equal(a.getAttribute('data-template'),b.getAttribute('data-template'));assert.equal(normalize(a.textContent),normalize(b.textContent));assert.equal(normalize(a.textContent),normalize(a.getAttribute('data-template')));assert.equal(c.querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');}
 assert.match(current,/proposed time to talk, not a payment deadline/);assert.match(current,/agreed share, not the whole bill/);assert.match(current,/agreed repayments, not gifts/);
 assert.match(current,/<noscript>[\s\S]*?Select a message and copy it manually\./);
});
test('runtime raw tags are nonempty and retain all11 old dependencies with only approved cache and one handoff addition',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 const was=scriptTags(previous),now=scriptTags(current);assert.equal(was.length,11);assert.equal(now.length,12);
 const remaining=[...now];for(const tag of was){const expected=tag.replace('/scripts/analytics.js?v=komoney20261106','/scripts/analytics.js?v=editorial20261130-7').replace('/scripts/repayment-reminder-text-examples.js"','/scripts/repayment-reminder-text-examples.js?v=editorial20261130-7"');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}
 assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);
 assert.equal(normalizeReviewedConfrontEditorialSource(read('scripts/repayment-reminder-text-examples.js'),'scripts/repayment-reminder-text-examples.js'),old('scripts/repayment-reminder-text-examples.js'));
 assert.doesNotMatch(current,/data-loan-offer|loan-import-offer/);
});
test('one device handoff preserves money-owed CPP, normal fallback and universal price context',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 const handoffs=after.querySelectorAll('[data-iphone-handoff]');assert.equal(handoffs.length,1);assert.equal(handoffs[0].getAttribute('data-cta-location'),'payback_request_iphone_handoff');
 const qr=after.querySelector('[data-iphone-handoff-qr]');assert.equal(qr.getAttribute('src'),'/images/shared/iphone-handoff/money-owed.png');
 const price=after.querySelector('.first-request-continuation__price');assert.match(price.textContent,/Free download/);assert.match(price.textContent,/In-app purchases/);assert.ok(!price.closest('.iphone-handoff'));
 assert.match(current,/Start a new record in the app; your message is not imported\./);
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores(after).length,3);for(const n of stores(after))assert.equal(n.getAttribute('href'),stores(before)[0].getAttribute('href'));
});
test('five FAQ intents and truthful source references remain;120minus30equals90 check stays explicit',()=>{
 const current=normalizeReviewedFirstRequestAcquisitionSource(normalizeReviewedFirstRequestReaderSource(read(file),file),file),after=parseStaticPage(current); // This historical assertion alone sees the reviewed inverse.
 const was=before.querySelector('.lt-qa'),now=after.querySelector('.lt-qa');const questions=was.querySelectorAll('h3').map(n=>n.textContent),details=now.querySelectorAll('details');assert.equal(details.length,5);assert.deepEqual(details.map(n=>n.querySelector('summary').textContent),questions);
 const expectedAnswers=was.querySelectorAll('p').map(n=>n.textContent);expectedAnswers[4]='A note, spreadsheet, or tracker can record the original amount, repayments, and what remains. Choose a record you can keep up to date.';assert.deepEqual(details.map(n=>n.querySelector('p').textContent),expectedAnswers);
 const graph=[...current.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.deepEqual(graph.map(n=>n['@type']),['BlogPosting','BreadcrumbList']);
 assert.match(current,/\$120/);assert.match(current,/\$30/);assert.match(current,/\$90/);assert.match(current,/Close as unpaid/);assert.match(current,/reopen/);assert.match(current,/history/);
 for(const host of ['moneyhelper.org.uk','consumerfinance.gov'])assert.ok(after.querySelectorAll('a[href]').some(n=>n.getAttribute('href').includes(host)));
});
test('BNS remains generated with exact four measured destinations and semantic attributes',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get('/blog/how-to-ask-someone-to-pay-you-back-without-being-rude/');assert.equal(entry.updated,'2026-12-12');const block=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(block,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());
 assert.match(normalizeReviewedFirstRequestAcquisitionSource(read('sitemap.xml'),'sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/how-to-ask-someone-to-pay-you-back-without-being-rude\/<\/loc>\s*<lastmod>2026-11-30<\/lastmod>/);
 assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(block,/data-destination-cluster="unknown"/);
});

test('all new first-request CSS is appended under the English document class', () => {
  const css = read('styles/blog-first-repayment-request.css'), previousCss = old('styles/blog-first-repayment-request.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.first-request-editorial-document[lang="en"]'), selector);
});

