import {normalizeReviewedPoliteNoAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
import {normalizeReviewedRepeatBorrowEditorialSource,normalizeReviewedPaymentPlanEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='ddbecc88bd23a94ec2690a7c75b14664fccc70a7',file='blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html',route='/blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=read(file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const normalized=s=>s.replace(/&(?:ldquo|rdquo);/g,'"').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[—–]/g,'-').replace(/\s+/g,' ').trim();
const newPrivate="Hey [Name], I'd like to sort out the [amount] from [what it was for]. Could you let me know by [date] when you can send it or what plan works?";
const faqPairs=[
 ["If there was no agreed date, a light reminder after one to two weeks is usually reasonable for small informal amounts. If there was a promised date, follow up soon after that date passes. Waiting too long often makes the message feel heavier.","If you agreed on a date, follow up after it passes. If no date was agreed, ask when repayment is possible and suggest a date that works for you. The timing depends on the amount and your arrangement; there is no single waiting period for every personal IOU."],
 ["Text is usually better for simple repayment follow-ups because it keeps the amount and context clear. In-person conversations may be better when the amount is large, the relationship is already strained, or several reminders have been ignored.","Text gives you both a written amount and context. A conversation can help when there is more to explain; follow it with a short written recap of any next step you both agree on."]
];
test('confront search identity and full head change only approved zoom dates FAQ pairs and scoped integration',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('2026-11-14T00:00:00+07:00','2026-12-01T00:00:00+07:00').replace('"dateModified": "2026-11-14"','"dateModified": "2026-12-01"').replace('/styles/polite-money-reminder-answer.css"','/styles/polite-money-reminder-answer.css?v=editorial20261201-13"');for(const [a,b]of faqPairs)expected=expected.replace(a,b);
 expected=expected.replace('  </head>','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n  </head>');
 assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[hreflang]').length,0);assert.equal(after.querySelector('html').getAttribute('lang'),'en');assert.ok(after.querySelector('html').className.split(/\s+/).includes('confront-editorial-document'));
});
test('all53 original anchors and18IDs retain attributes except one primary Store pair hook and one fallback',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,53);assert.equal(now.length,54);const select='[data-track-location="confront_money_answer_app_store_cta"]',oldBadge=before.querySelector(select),badge=after.querySelector(select),a=attrs(badge);assert.ok(a.id);assert.equal(a['data-iphone-handoff-replaceable'],'');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const remaining=now.filter(n=>n!==badge).map(n=>JSON.stringify(attrs(n)));for(const n of was.filter(n=>n!==oldBadge)){const v=JSON.stringify(attrs(n)),i=remaining.indexOf(v);assert.notEqual(i,-1,v);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.deepEqual(JSON.parse(remaining[0]),attrs(after.querySelector('.iphone-handoff__fallback')));assert.equal(JSON.parse(remaining[0]).href,oldBadge.getAttribute('href'));
 assert.equal(before.querySelectorAll('[id]').length,18);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all8 message jobs preserve IDs tone category and seven exact payloads with one approved no-threat revision',()=>{
 const cards=after.querySelectorAll('[data-template-id]');assert.equal(cards.length,8);assert.equal(before.querySelectorAll('[data-template-id]').length,8);const changed=[];
 for(const card of cards){const id=card.getAttribute('data-template-id'),was=before.querySelector('[data-template-id="'+id+'"]');assert.ok(was,id);for(const key of ['data-template-id','data-tone','data-category','data-filters'])assert.equal(card.getAttribute(key),was.getAttribute(key));const quote=card.querySelector('[data-template]'),oldQuote=was.querySelector('[data-template]'),expected=id==='private-no-shaming'?newPrivate:oldQuote.getAttribute('data-template');assert.equal(quote.getAttribute('data-template'),expected);assert.equal(normalized(quote.textContent),normalized(expected));if(expected!==oldQuote.getAttribute('data-template'))changed.push(id);const button=card.querySelector('[data-copy-template]');for(const key of ['type','data-copy-template','aria-label'])assert.equal(button.getAttribute(key),was.querySelector('[data-copy-template]').getAttribute(key));}
 assert.deepEqual(changed,['private-no-shaming']);assert.doesNotMatch(newPrivate,/keeping this private|post|shame|screenshots/i);
});
test('copy attribution is a static article value with eight local live-status nodes and readable no-JS messages',()=>{
 assert.equal(after.querySelectorAll('[data-copy-page]').length,1);const scope=after.querySelector('[data-copy-page]');assert.equal(scope.tagName,'article');assert.equal(scope.getAttribute('data-copy-page'),'confront_money_answer');for(const card of after.querySelectorAll('[data-template-id]')){assert.equal(card.closest('[data-copy-page]'),scope);const feedback=card.querySelector('[data-copy-feedback]');assert.ok(feedback);assert.equal(feedback.getAttribute('aria-live'),'polite');}
 assert.equal(after.querySelectorAll('[data-copy-template]').length,8);assert.equal(after.querySelectorAll('input,textarea,select,form').length,0);assert.match(current,/<noscript>[\s\S]*?\[data-copy-template\][\s\S]*?display:\s*none/);assert.match(current,/select.*copy.*manual/i);
});
test('all11 FAQ questions and nine answers remain exact with only two approved paired replacements',()=>{
 const faq=h=>h.match(/<section\b[^>]*aria-labelledby="confront-money-faq"[^>]*>[\s\S]*?<\/section>/)?.[0];assert.ok(faq(previous));let expected=faq(previous);for(const[a,b]of faqPairs){assert.equal(current.split(b).length,3);expected=expected.replace(a,b);}assert.equal(faq(current),expected);assert.equal(after.querySelectorAll('[aria-labelledby="confront-money-faq"] details').length,11);
 const objects=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const n=JSON.parse(m[1]);return n['@graph']||[n];});const schema=h=>objects(h).find(n=>n['@type']==='FAQPage');let json=JSON.stringify(schema(previous));for(const[a,b]of faqPairs)json=json.replace(a,b);assert.deepEqual(schema(current),JSON.parse(json));
});
test('all11 original raw scripts retain only sharedCopy and analyticsquery13 plus one stock handoff module',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,11);assert.equal(now.length,12);const remaining=[...now];for(const tag of was){const expected=tag.replace('repayment-reminder-text-examples.js"','repayment-reminder-text-examples.js?v=editorial20261201-13"').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-13');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);assert.match(normalizeReviewedRepeatBorrowEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261201-13/);
 for(const f of ['scripts/loan-import-entry.mjs','scripts/loan-import.mjs','scripts/iphone-handoff.mjs','content/site-locales.mjs','scripts/payment-plan-calculator.js','scripts/personal-loan-payment-tracker.js'])assert.equal(normalizeReviewedPaymentPlanEditorialSource(read(f),f),old(f),f);
});
test('one handoff retains the existing reminderCPP ordinary fallback and mobile badge with price outside hidden device roots',()=>{
 const handoff=after.querySelector('[data-iphone-handoff]');assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(handoff.getAttribute('data-cta-location'),'confront_money_iphone_handoff');const badge=after.querySelector('[data-track-location="confront_money_answer_app_store_cta"]');assert.equal(handoff.getAttribute('data-iphone-handoff-replaces'),badge.id);assert.equal(handoff.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/money-owed.png');assert.equal(handoff.querySelector('.iphone-handoff__fallback').getAttribute('href'),badge.getAttribute('href'));assert.match(badge.getAttribute('href'),/ppid=0ad25f49-9026-4d8b-99ea-9581a98702db/);assert.match(badge.getAttribute('href'),/ct=website_cta/);assert.equal(after.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com')).length,2);
 const copy=after.querySelector('.confront-editorial-continuation-copy'),price=copy.querySelectorAll('p').find(n=>/For iPhone and iPad/.test(n.textContent));assert.ok(price);assert.equal(price.textContent,"For iPhone and iPad.");assert.equal(price.closest('[data-iphone-handoff]'),null);assert.equal(price.closest('.lt-ctaRow'),null);assert.match(copy.textContent,/do not transfer automatically/);
});
test('the three original illustrations and all intrinsic image dimensions stay present without synthetic app proof',()=>{
 const images=before.querySelectorAll('img').filter(n=>n.getAttribute('src').startsWith('/images/blog/'));assert.equal(images.length,3);for(const was of images){const img=after.querySelectorAll('img').find(n=>n.getAttribute('src')===was.getAttribute('src'));assert.ok(img);for(const key of ['src','width','height'])assert.equal(img.getAttribute(key),was.getAttribute(key));assert.ok(img.getAttribute('alt'));}
});
test('private repayment and disputed-balance boundaries remain readable and no importer or calculator is added',()=>{
 assert.match(current,/screenshots/);assert.match(current,/group pressure|group chat/);assert.match(current,/not legal|not.*legal.*advice/i);assert.ok(after.querySelectorAll('a[href]').find(n=>n.getAttribute('href')==='/blog/what-to-do-when-you-disagree-about-how-much-money-is-still-owed/'));assert.match(after.querySelector('[aria-labelledby="in-short"]').textContent,/before treating either total as agreed/);assert.doesNotMatch(current,/data-loan-offer|data-loan-import-root/);
});
test('four fullcontext BNS measured destinations and Dec1 target registry/sitemap agree',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-01');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship\/<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
});

test('all new English confront article CSS is appended under the English document class', () => {
  const css = normalizeReviewedPoliteNoAcquisitionSource(read('styles/polite-money-reminder-answer.css'),'styles/polite-money-reminder-answer.css'), previousCss = old('styles/polite-money-reminder-answer.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.confront-editorial-document[lang="en"]'), selector);
});

