import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/what-is-a-running-balance-between-two-people/index.html", "sitemap.xml", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {normalizeReviewedRunningMeaningReaderSource} from '../tests/helpers/reviewed-running-meaning-reader.mjs';
import {normalizeReviewedRunningBalanceOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {normalizeReviewedConfrontEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {readSeoDateHistoricalRegistry} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const {contentRegistry}=await readSeoDateHistoricalRegistry();
import {renderBestNextStep} from './best-next-step-component.mjs';
import {normalizeReviewedLoanTrackerEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='e24f5527eea2e786febf4886f3391c5b469cbb8a',file='blog/what-is-a-running-balance-between-two-people/index.html',route='/blog/what-is-a-running-balance-between-two-people/';
const read=f=>normalizeReviewedRunningMeaningReaderSource(projectSeoQueue(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedRunningBalanceOpeningSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const text=n=>n.textContent.replace(/\s+/g,' ').trim(),normal=s=>s.replace(/&minus;|−|–/g,'-').replace(/[’‘]/g,"'");
const oldFaqPrefix='A spreadsheet can work for simple or short-term tracking. A dedicated app is usually easier when the balance keeps changing, repayments happen later, recurring costs repeat, or you need reminders and a clear history on mobile.',newFaqPrefix='A spreadsheet can keep a running balance over time. An app may be useful if you want reminders, recurring entries, or a mobile history.';
const rawSection=(html,id)=>html.match(new RegExp('<section\\b[^>]*aria-labelledby="'+id+'"[^>]*>[\\s\\S]*?<\\/section>'))?.[0];
test('running-balance identity and full head change only approved zoom date and CSS integration',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('article:modified_time" content="2026-10-30','article:modified_time" content="2026-12-01').replace('"dateModified": "2026-10-30"','"dateModified": "2026-12-01"').replace('running-balance-answer.css?v=2026-08-27','running-balance-answer.css?v=editorial20261201-11');
 expected=expected.replace(oldFaqPrefix,newFaqPrefix).replace('  </head>','  <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n</head>');
 assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);
});
test('all78 original anchors and32IDs remain; only pairing attrs and one ordinary fallback are added',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,78);assert.equal(now.length,79);const selector='[data-track-location="running_balance_answer_product_app_store"]',oldBadge=before.querySelector(selector),badge=after.querySelector(selector);const a=attrs(badge);assert.ok(a.id);assert.equal(a['data-iphone-handoff-replaceable'],'');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const remaining=now.filter(n=>n!==badge).map(n=>JSON.stringify(attrs(n)));for(const n of was.filter(n=>n!==oldBadge)){const a=JSON.stringify(attrs(n)),i=remaining.indexOf(a);assert.notEqual(i,-1,a);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.equal(JSON.parse(remaining[0]).href,oldBadge.getAttribute('href'));assert.equal(JSON.stringify(attrs(after.querySelector('.iphone-handoff__fallback'))),remaining[0]);
 assert.equal(before.querySelectorAll('[id]').length,32);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('the complete cash ledger and qualified bank distinction remain byte-exact and precede the two-person case',()=>{
 assert.ok(rawSection(previous,'short-answer-title'));assert.equal(rawSection(current,'short-answer-title').replace(' tabindex="0" role="region" aria-label="Example cash ledger"','').replace('<p class="rb-table-hint">On a small screen, scroll the table to see each column.</p>',''),rawSection(previous,'short-answer-title'));
 assert.ok(current.indexOf('id="short-answer-title"')<current.indexOf('id="running-balance-meaning-title"'));for(const value of ['$200','$100','$40','$260'])assert.ok(rawSection(current,'short-answer-title').includes(value));assert.match(rawSection(current,'short-answer-title'),/not assume a running balance is the amount available to spend/);
});
test('five two-person rows preserve all transactions and creditor direction with explicit signed deltas',()=>{
 const section=after.querySelector('[aria-labelledby="example-ledger-title"]'),rows=section.querySelectorAll('tbody tr');assert.equal(rows.length,5);const was=before.querySelector('[aria-labelledby="example-ledger-title"]').querySelectorAll('tbody tr');
 assert.deepEqual(rows.map(n=>text(n.querySelectorAll('td')[0])),was.map(n=>text(n.querySelectorAll('td')[0])));
 assert.deepEqual(rows.map(n=>text(n.querySelectorAll('td')[2])),['Noah owes Maya $30','Noah owes Maya $20','Noah owes Maya $34','Noah owes Maya $9','Maya owes Noah $16']);
 const deltas=rows.map(n=>normal(text(n.querySelectorAll('td')[1])));assert.deepEqual(deltas,['+$30','-$10','+$14','-$25','-$25']);assert.match(text(section),/Maya/);assert.match(current,/If Noah pays for a shared purchase and Maya’s agreed share is more than \$5, the direction flips/);
});
test('Stats distinction keeps a real400 repayment apart from1200 closing balance and no cross-person netting',()=>{
 const section=after.querySelector('[aria-labelledby="repayment-and-balance-change-title"]');assert.ok(section);for(const amount of ['$1,000','$600','$400','$1,200'])assert.ok(section.textContent.includes(amount),amount);
 assert.equal(rawSection(current,'repayment-and-balance-change-title'),rawSection(previous,'repayment-and-balance-change-title'));assert.match(text(section),/what you owe one person does not cancel out what someone else owes you/);
});
test('all10 FAQ questions and9answers remain exact with one factual comparison prefix in visible text and schema',()=>{
 const faq=h=>h.match(/<div class="faq-list">[\s\S]*?<\/div>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous).replace(oldFaqPrefix,newFaqPrefix));assert.equal(after.querySelectorAll('.faq-list details').length,10);
 const graph=h=>JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];const was=graph(previous).find(n=>n['@type']==='FAQPage'),now=graph(current).find(n=>n['@type']==='FAQPage');assert.deepEqual(now,JSON.parse(JSON.stringify(was).replace(oldFaqPrefix,newFaqPrefix)));assert.equal(current.split(newFaqPrefix).length,3);assert.equal(current.includes(oldFaqPrefix),false);
});
test('all12 original raw scripts retain only analytics query11 and one standard handoff module',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,12);assert.equal(now.length,13);const remaining=[...now];for(const tag of was){const expected=tag.replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-11');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);
 assert.match(normalizeReviewedLoanTrackerEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261201-11/);
 for(const f of ['scripts/loan-import-entry.mjs','scripts/iphone-handoff.mjs','scripts/repayment-reminder-text-examples.js','content/site-locales.mjs'])assert.equal(normalizeReviewedConfrontEditorialSource(read(f),f),old(f),f);
});
test('one-loan import offer and private workspace stay exact with no new article calculator or copy engine',()=>{
 const block=h=>h.match(/^([ \t]*)<!-- loan-import-offer:start -->[\s\S]*?^\1<!-- loan-import-offer:end -->/m)?.[0];assert.ok(block(previous));assert.equal(block(current),block(previous));assert.equal(after.querySelectorAll('[data-loan-offer]').length,1);assert.equal(after.querySelectorAll('[data-copy-template]').length,0);assert.equal(after.querySelectorAll('input,select,textarea,form').length,0);
});
test('one handoff preserves split CPP plus secondary Store attributes and universal price context',()=>{
 const root=after.querySelector('[data-iphone-handoff]');assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(root.getAttribute('data-cta-location'),'running_balance_article_iphone_handoff');assert.equal(root.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/split.png');
 const primary=after.querySelector('[data-track-location="running_balance_answer_product_app_store"]');assert.equal(root.getAttribute('data-iphone-handoff-replaces'),primary.id);assert.deepEqual(attrs(after.querySelector('[data-track-location="running_balance_answer_final_app_store"]')),attrs(before.querySelector('[data-track-location="running_balance_answer_final_app_store"]')));
 const stores=after.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores.length,3);for(const n of stores)assert.equal(n.getAttribute('href'),primary.getAttribute('href'));
 const price=after.querySelector('.rb-editorial-pricing');assert.ok(price);assert.match(text(price),/Free download.*In-app purchases/);assert.equal(price.closest('[data-iphone-handoff]'),null);assert.equal(price.closest('.lt-ctaRow'),null);assert.equal(after.querySelectorAll('.rb-editorial-pricing').length,1);assert.match(after.querySelector('.rb-editorial-transfer-note').textContent,/do not transfer automatically/);
});
test('four BNS measured paths and Dec1 target registry/sitemap agree with full renderer context',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),liveEntry=byUrl.get(route);assert.equal(liveEntry.updated,'2026-12-12');const restoredRegistry=normalizeReviewedRunningBalanceOpeningSource(read('content/content-registry.mjs'),'content/content-registry.mjs'),entrySource=restoredRegistry.slice(restoredRegistry.indexOf('    url: '+JSON.stringify(route)+',')),entry={...liveEntry,updated:entrySource.match(/updated: "([^"]+)"/)[1]};byUrl.set(route,entry);assert.equal(entry.updated,'2026-12-01');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(normalizeReviewedRunningBalanceOpeningSource(read('sitemap.xml'),'sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/blog\/what-is-a-running-balance-between-two-people\/<\/loc>\s*<lastmod>2026-12-01<\/lastmod>/);
});

test('all three source tables have named keyboard scroll regions and static hints',()=>{const regions=after.querySelectorAll('.rb-tableWrap');assert.equal(regions.length,3);for(const n of regions){assert.equal(n.getAttribute('tabindex'),'0');assert.equal(n.getAttribute('role'),'region');assert.ok(n.getAttribute('aria-label'));assert.match(n.querySelector('.rb-table-hint').textContent,/scroll the table/);assert.ok(n.querySelector('table'));}});

test('all new English running-balance article CSS is appended under the English document class', () => {
  const css = normalizeReviewedRunningBalanceOpeningSource(read('styles/running-balance-answer.css'),'styles/running-balance-answer.css'), previousCss = old('styles/running-balance-answer.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.running-balance-editorial-document[lang="en"]'), selector);
});

