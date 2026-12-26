import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-family-for-temporary-financial-help/index.html", "sitemap.xml", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {inverse as top10Inverse} from '../tests/helpers/reviewed-family-top10.mjs';
import {normalizeReviewedFamilyRequestReaderSource} from '../tests/helpers/reviewed-family-request-reader.mjs';
import {normalizeReviewedFamilyHelpAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedFirstRequestAcquisitionSource,normalizeReviewedKeepTrackEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedConfrontEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {readSeoDateHistoricalRegistry} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const {contentRegistry}=await readSeoDateHistoricalRegistry();
import {renderBestNextStep} from './best-next-step-component.mjs';
import {normalizeReviewedRunningBalanceEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='a8f7f138b10a4b23307bf4d785ecb4c8f79dc0af',file='blog/how-to-ask-family-for-temporary-financial-help/index.html',route='/blog/how-to-ask-family-for-temporary-financial-help/';
const read=f=>top10Inverse(projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),rawCurrent=read(file),current=normalizeReviewedFamilyHelpAcquisitionSource(rawCurrent,file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const normalized=s=>s.replace(/&(?:ldquo|rdquo);/g,'"').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim();
const reviewedMessages=[
  [
    "simple-family-money-ask",
    "Hi [Name], could you help me with [amount] for [purpose]? Could we discuss whether this would be a gift or a loan, and agree on the details before you decide? If it’s a loan, I’d like us to agree on a realistic repayment plan, or a date to check in if I can’t promise repayment yet. I understand if it isn’t possible."
  ],
  [
    "gentle-parent-ask",
    "Hi [Name], I’m short by [amount] for [rent/bill/groceries] because [brief reason]. Could you lend me that amount until [repayment date]? I understand if you can’t."
  ],
  [
    "ask-with-repayment-plan",
    "Hi [Name], could you lend me [amount] for [purpose]? I could repay [first amount] on [first date], then [amount] every [week/month]. Could we discuss the remaining amount and timing? Please only say yes if that works for you."
  ],
  [
    "uncertain-repayment-date",
    "Hi [Name], could you help me with [amount] for [purpose]? I’d like to repay you, but I can’t promise when yet. Could we talk about whether that would work for you and check in again on [date]? I understand if not."
  ],
  [
    "ask-sibling-temporary-help",
    "Hey [Name], would you be able to help me with [amount] for [purpose] this month? I understand if not. If you can help, could we discuss whether it would be a loan and what repayment might look like?"
  ],
  [
    "delayed-income-ask",
    "Hi [Name], my payment is delayed and I need help with [bill/expense] before [needed date]. Would you be able to help with [amount]? If my payment arrives as expected, I could repay [plan]. I’ll update you by [check-in date] either way."
  ],
  [
    "rent-help-ask",
    "Hi [Name], I’m short on rent this month by [amount]. Would you be able to help me cover it temporarily? I can repay [plan], and if anything changes I’ll update you before you need to ask."
  ],
  [
    "bill-groceries-help-ask",
    "Hi [Name], could you lend me [amount] for [groceries/bill] this week? I can repay it on [date]. I understand if you’re not able to help."
  ],
  [
    "no-pressure-family-ask",
    "Hi [Name], I wanted to ask if helping with [amount/purpose] is something you would even be comfortable considering. I understand if not. If yes, I’d like us to be clear about whether it is a gift, a loan, or flexible support before you send anything."
  ],
  [
    "confirm-after-yes",
    "Thank you for helping with [purpose]. Just confirming: you’re lending me [amount], and we agreed [repayment plan]. I’ll update you on [date] if anything changes. Does that match your understanding?"
  ],
  [
    "reply-if-no",
    "I understand. Thank you for letting me know."
  ]
];
test('family request identity and full head change only zoom, Nov30 dates and exact approved CSS integration',()=>{
 const current=normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyRequestReaderSource(rawCurrent,file),file),after=parseStaticPage(current); // Only this historical assertion uses the exact 051 inverse.
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('2026-10-28T00:00:00+07:00','2026-11-30T00:00:00+07:00').replace('"dateModified": "2026-10-28"','"dateModified": "2026-11-30"').replace('temporary-financial-help-answer.css?v=copy20261028','temporary-financial-help-answer.css?v=editorial20261130-9');
 expected=expected.replace("    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\" /></noscript>","    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\" /></noscript>\n    <noscript><style>html.family-help-editorial-document[lang=\"en\"] body.temporary-help-answer-page .copy-button { display: none !important; }</style></noscript>");
 expected=expected.replace('  </head>','  <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n    </head>');assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);
});
test('all54 original anchors and22IDs remain; badge gets only exact pairing attrs and one normal fallback',()=>{
 const current=normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyRequestReaderSource(rawCurrent,file),file),after=parseStaticPage(current); // Only this historical assertion uses the exact 051 inverse.
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,54);assert.equal(now.length,55);
 const oldBadge=before.querySelector('[data-track-location="ask_family_temporary_help_app_store_cta"]'),badge=after.querySelector('[data-track-location="ask_family_temporary_help_app_store_cta"]');const a=attrs(badge);assert.ok(a.id);assert.equal(a['data-iphone-handoff-replaceable'],'');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const remaining=now.filter(n=>n!==badge).map(n=>JSON.stringify(attrs(n)));for(const n of was.filter(n=>n!==oldBadge)){const value=JSON.stringify(attrs(n)),i=remaining.indexOf(value);assert.notEqual(i,-1,value);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.equal(JSON.parse(remaining[0]).href,oldBadge.getAttribute('href'));assert.equal(attrs(after.querySelector('.iphone-handoff__fallback')).href,oldBadge.getAttribute('href'));
 assert.equal(before.querySelectorAll('[id]').length,22);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all11 message jobs retain measured identities and exact reviewed visible/copied text with local feedback',()=>{
 const current=normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyRequestReaderSource(rawCurrent,file),file),after=parseStaticPage(current); // Only this historical assertion uses the exact 051 inverse.
 const cards=after.querySelectorAll('[data-template-id]');assert.equal(cards.length,11);assert.equal(reviewedMessages.length,11);
 for(const [id,message]of reviewedMessages){const sel='[data-template-id="'+id+'"]',a=after.querySelector(sel),b=before.querySelector(sel);for(const key of ['data-template-id','data-tone','data-category'])assert.equal(a.getAttribute(key),b.getAttribute(key));const quote=a.querySelector('[data-template]');assert.equal(quote.getAttribute('data-template'),message);assert.equal(normalized(quote.textContent),normalized(message));const button=a.querySelector('[data-copy-template]');assert.equal(button.getAttribute('data-copy-template'),id);assert.equal(button.getAttribute('type'),'button');assert.equal(button.getAttribute('aria-label'),b.querySelector('button').getAttribute('aria-label'));assert.equal(a.querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');}
 const changed=reviewedMessages.filter(([id,message])=>message!==before.querySelector('[data-template-id="'+id+'"] [data-template]').getAttribute('data-template')).map(([id])=>id).sort();assert.deepEqual(changed,['ask-with-repayment-plan','ask-sibling-temporary-help','delayed-income-ask','reply-if-no'].sort());
 const uncertain=reviewedMessages.find(([id])=>id==='uncertain-repayment-date')[1];assert.match(uncertain,/check in|update/i);assert.match(uncertain,/can't promise|can’t promise|cannot promise|don't know|don’t know/i);
});
test('the separate blank record remains exact and the720 example makes its final120 payment explicit',()=>{
 const current=normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyRequestReaderSource(rawCurrent,file),file),after=parseStaticPage(current); // Only this historical assertion uses the exact 051 inverse.
 const record=after.querySelector('#temporary-support-record-template'),was=before.querySelector('#temporary-support-record-template');assert.equal(record.textContent,was.textContent);const button=after.querySelector('[data-copy-text-target]');assert.deepEqual(attrs(button),attrs(before.querySelector('[data-copy-text-target]')));assert.equal(after.querySelectorAll('[data-copy-template],[data-copy-text-target]').length,12);assert.equal(record.closest('.temporary-help-card').querySelector('[data-copy-feedback]').getAttribute('aria-live'),'polite');
 const example=after.querySelectorAll('pre').find(n=>n!==record);assert.ok(example);assert.match(example.textContent,/720/);assert.match(example.textContent,/200/);assert.match(current,/three payments of \$200 leave a final \$120/);
 assert.match(current,/If you repay them/);assert.match(current,/draft receipt is not their confirmation/);
 assert.match(current,/select.*copy.*manual/i);assert.match(current,/<noscript>[\s\S]*?copy-button/);
});
test('all8 visible FAQ answers and schema remain exact and readable without JavaScript',()=>{
 const faq=h=>h.match(/<div class="faq-list">[\s\S]*?<\/div>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous));const details=after.querySelectorAll('.faq-list details');assert.equal(details.length,8);
 const graph=h=>JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert.deepEqual(graph(current).find(n=>n['@type']==='FAQPage'),graph(previous).find(n=>n['@type']==='FAQPage'));
});
test('all11 raw runtime tags retain only approved cache updates plus one standard handoff module',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,11);assert.equal(now.length,12);const remaining=[...now];for(const tag of was){const expected=tag.replace('temporary-financial-help-answer.js?v=temporary-help-polish-1','temporary-financial-help-answer.js?v=editorial20261130-9').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261130-9');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);
 assert.match(normalizeReviewedRunningBalanceEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261130-9/);
 assert.equal(normalizeReviewedConfrontEditorialSource(read('scripts/repayment-reminder-text-examples.js'),'scripts/repayment-reminder-text-examples.js'),old('scripts/repayment-reminder-text-examples.js'));assert.equal(read('blog/how-to-support-someone-financially-without-confusion/index.html'),old('blog/how-to-support-someone-financially-without-confusion/index.html'));assert.equal(normalizeReviewedKeepTrackEditorialSource(read('content/site-locales.mjs'),'content/site-locales.mjs'),old('content/site-locales.mjs'));assert.doesNotMatch(current,/data-loan-offer|loan-import-offer/);
});
test('single device handoff preserves temporary-support CPP with existingQR and visible platform/IAP context',()=>{
 const current=normalizeReviewedFamilyHelpAcquisitionSource(normalizeReviewedFamilyRequestReaderSource(rawCurrent,file),file),after=parseStaticPage(current); // Only this historical assertion uses the exact 051 inverse.
 const handoffs=after.querySelectorAll('[data-iphone-handoff]');assert.equal(handoffs.length,1);assert.equal(handoffs[0].getAttribute('data-cta-location'),'family_help_iphone_handoff');assert.equal(after.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/repayment-plan.png');
 const stores=after.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com')),oldStore=before.querySelectorAll('a[href]').find(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores.length,2);for(const n of stores)assert.equal(n.getAttribute('href'),oldStore.getAttribute('href'));
 const price=after.querySelector('.temporary-help-app-pricing');assert.match(price.textContent,/iPhone and iPad/);assert.match(price.textContent,/Free download/);assert.match(price.textContent,/In-app purchases/);assert.ok(!price.closest('[data-iphone-handoff]'));
});
test('four BNS destinations, intents and IDs keep full-context renderer semantics and Nov30 registry/sitemap',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-12');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/how-to-ask-family-for-temporary-financial-help\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
});

test('all new English family-help CSS is appended under the English document class', () => {
  const css = read('styles/temporary-financial-help-answer.css'), previousCss = old('styles/temporary-financial-help-answer.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.family-help-editorial-document[lang="en"]'), selector);
});


test('the earlier payback and money-owed registry and sitemap entries stay byte-exact',()=>{
 const routes=['/blog/how-to-ask-someone-to-pay-you-back-without-being-rude/','/solutions/app-to-track-money-owed/'];
 for(const route of routes){
  const entry=source=>{const start=source.indexOf('    url: "'+route+'",'),end=source.indexOf('\n  },',start);assert.ok(start>0&&end>start);return source.slice(start,end);};assert.equal(entry(normalizeReviewedFirstRequestAcquisitionSource(read('content/content-registry.mjs'),'content/content-registry.mjs')),entry(old('content/content-registry.mjs')),route);
  const map=source=>{const start=source.indexOf('<loc>https://you-owe-me.com'+route+'</loc>');assert.ok(start>0);return source.slice(start,source.indexOf('</url>',start));};assert.equal(map(normalizeReviewedFirstRequestAcquisitionSource(read('sitemap.xml'),'sitemap.xml')),map(old('sitemap.xml')),route);
 }
});


test('current family search titles match their authoritative registry owner while H1, Article headline and descriptions retain their roles',()=>{
 const raw=parseStaticPage(rawCurrent),entry=contentRegistry.find(e=>e.url===route),graph=JSON.parse(rawCurrent.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'],parentGraph=JSON.parse(previous.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(raw.querySelector('title').textContent,entry.title);for(const selector of['meta[property="og:title"]','meta[name="twitter:title"]'])assert.equal(raw.querySelector(selector).getAttribute('content'),entry.title);
 assert.equal(raw.querySelector('h1').textContent,before.querySelector('h1').textContent);assert.equal(graph.find(n=>n['@type']==='Article').headline,parentGraph.find(n=>n['@type']==='Article').headline);
 for(const selector of['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.deepEqual(attrs(raw.querySelector(selector)),{...attrs(before.querySelector(selector)),content:entry.description},selector);
 assert.equal(graph.find(n=>n['@type']==='Article').dateModified,entry.updated);assert.match(rawCurrent,new RegExp('Updated <time datetime="'+entry.updated+'">'));assert.equal(graph.find(n=>n['@type']==='Article').datePublished,'2026-06-05');
});
