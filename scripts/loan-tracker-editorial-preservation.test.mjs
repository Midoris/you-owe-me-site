import {normalizeReviewedSevenLocaleSource} from '../tests/helpers/reviewed-ja-es-localizations-20261226.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["content/content-registry.mjs", "content/site-locales.mjs", "tools/personal-loan-payment-tracker/index.html"]);
import {normalizeReviewedLoanTrackerReaderSource,assertActiveLoanTrackerReader,assertLoanTrackerLabelGuards,loanTrackerReaderReview,loanTrackerReaderFragments} from '../tests/helpers/reviewed-loan-tracker-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createHistoricalReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["content/site-locales.mjs","sitemap.xml","tools/personal-loan-payment-tracker/index.html"]);
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
import {normalizeReviewedLoanTrackerAcquisitionSource,normalizeReviewedConfrontEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='23768b56a2391ab61be92c40777f2a20fb7ec10b',file='tools/personal-loan-payment-tracker/index.html',route='/tools/personal-loan-payment-tracker/';
const read=f=>normalizeReviewedLoanTrackerReaderSource(normalizeReviewedSevenLocaleSource(projectSeoQueue(readHistorical(new URL('../'+f,import.meta.url),'utf8'),f),f),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedLoanTrackerAcquisitionSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const oldFaq='Record it as additional borrowing. The remaining balance increases and the future projection extends, while payments already recorded stay in the history.',newFaq='Record it as additional borrowing. The remaining balance increases. If you have a regular plan, the future projection extends; payments already recorded stay in the history.';
test('loan tracker search identity and full head retain only approved zoom date one FAQ correction and target asset cache',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('"dateModified": "2026-10-27"','"dateModified": "2026-12-01"').replace('personal-loan-payment-tracker.css?v=sample-repayment-20261130-1','personal-loan-payment-tracker.css?v=editorial20261201-12').replace(oldFaq,newFaq);
 expected=expected.replace('    <link rel="stylesheet" href="../../styles/best-next-step.css" />','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n    <link rel="stylesheet" href="../../styles/best-next-step.css" />');
 assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);assert.ok(after.querySelector('html').className.split(/\s+/).includes('loan-tracker-editorial-document'));
});
test('all46 original anchors and129 IDs remain with only primary pairing attributes and one ordinary fallback',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,46);assert.equal(now.length,47);const store=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));const oldBadge=store(before)[0],badge=after.querySelector('#loan-tracker-primary-download');const a=attrs(badge);assert.equal(a.id,'loan-tracker-primary-download');assert.equal(a['data-iphone-handoff-replaceable'],'');delete a.id;delete a['data-iphone-handoff-replaceable'];assert.deepEqual(a,attrs(oldBadge));
 const remaining=now.filter(n=>n!==badge).map(n=>JSON.stringify(attrs(n)));for(const n of was.filter(n=>n!==oldBadge)){const v=JSON.stringify(attrs(n)),i=remaining.indexOf(v);assert.notEqual(i,-1,v);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.deepEqual(JSON.parse(remaining[0]),attrs(after.querySelector('.iphone-handoff__fallback')));assert.equal(JSON.parse(remaining[0]).href,oldBadge.getAttribute('href'));
 assert.equal(before.querySelectorAll('[id]').length,129);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all42 original controls two forms and four dialogs preserve controller-facing attributes and jobs',()=>{
 for(const selector of ['input,select,textarea,button','form','dialog']){const was=before.querySelectorAll(selector),now=after.querySelectorAll(selector).map(n=>JSON.stringify(attrs(n)));assert.equal(was.length,selector==='form'?2:selector==='dialog'?4:42);assert.equal(now.length,was.length);for(const n of was){const v=JSON.stringify(attrs(n)),i=now.indexOf(v);assert.notEqual(i,-1,v);now.splice(i,1);}assert.equal(now.length,0);}
 const options=d=>d.querySelectorAll('option').map(attrs);assert.deepEqual(options(after),options(before));
});
test('all7 FAQ questions and6 answers remain exact; the additional borrowing answer distinguishes plans in visible text and schema',()=>{
 const faq=h=>h.match(/<section class="lt-toolsSection plpt-faq-section"[\s\S]*?<\/section>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous).replace(oldFaq,newFaq));assert.equal(after.querySelectorAll('.plpt-faq-section details').length,7);
 const graph=h=>JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert.deepEqual(graph(current).find(n=>n['@type']==='FAQPage'),JSON.parse(JSON.stringify(graph(previous).find(n=>n['@type']==='FAQPage')).replace(oldFaq,newFaq)));assert.equal(current.split(newFaq).length,3);assert.ok(!current.includes(oldFaq));
});
test('the complete custom import guide and hidden workspace stay byte-exact as a separate explicit network workflow',()=>{
 const block=h=>h.match(/^          <section id="loan-import-guide"[\s\S]*?<div id="import-loan-history" data-loan-import-root hidden><\/div>/m)?.[0];assert.ok(block(previous));assert.equal(block(current),block(previous));assert.equal(after.querySelectorAll('[data-loan-import-root]').length,1);assert.equal(after.querySelector('[data-loan-import-root]').getAttribute('hidden'),'');assert.match(block(current),/Choosing “Convert to a loan” sends the selected text, photo or supported file contents to You Owe Me’s service and OpenAI/);assert.match(block(current),/does not automatically synchronize a spreadsheet/);
 assert.ok(current.indexOf('id="plpt-output-title"')<current.indexOf('id="loan-import-guide"'));assert.ok(current.indexOf('id="loan-import-guide"')<current.indexOf('id="plpt-rules-title"'));
});
test('the fictional worked example preserves850 starting remainder and100 actual repayment leaving750 with draft and saved-copy separation',()=>{
 const example=after.querySelector('#worked-example');assert.ok(example);for(const amount of ['$1,200','$150','$300','$100','$850','$750'])assert.ok(example.textContent.includes(amount),amount);assert.match(text(example),/fictional|worked example/i);assert.match(text(example),/Nothing is saved unless you choose to save/);assert.match(text(example),/saved.*unchanged|saved.*replace|saved.*save over/i);
});
test('all12 original raw script dependencies keep only controller and analyticsquery12 plus one stock handoff module',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,12);assert.equal(now.length,13);const remaining=[...now];for(const tag of was){const expected=tag.replace('personal-loan-payment-tracker.js?v=sample-repayment-20261130-1','personal-loan-payment-tracker.js?v=editorial20261201-12').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-12');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);assert.match(normalizeReviewedConfrontEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261201-12/);
 for(const f of ['scripts/loan-import-entry.mjs','scripts/loan-import.mjs','scripts/iphone-handoff.mjs','scripts/repayment-reminder-text-examples.js','content/site-locales.mjs'])assert.equal(normalizeReviewedConfrontEditorialSource(read(f),f),old(f),f);
});
test('one handoff keeps the noCPP listing and homeQR with ordinary fallback and universal price/no-transfer context',()=>{
 const root=after.querySelector('[data-iphone-handoff]');assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(root.getAttribute('data-cta-location'),'personal_loan_tracker_iphone_handoff');assert.equal(root.getAttribute('data-iphone-handoff-replaces'),'loan-tracker-primary-download');assert.equal(root.querySelector('[data-iphone-handoff-qr]').getAttribute('src'),'/images/shared/iphone-handoff/home.png');const href=after.querySelector('#loan-tracker-primary-download').getAttribute('href');assert.equal(root.querySelector('.iphone-handoff__fallback').getAttribute('href'),href);assert.doesNotMatch(href,/ppid=/);assert.match(href,/ct=website_cta/);
 const price=after.querySelector('.plpt-editorial-product-copy .plpt-local-copy');assert.ok(price);assert.match(text(price),/Free download.*In-app purchases/);assert.equal(price.closest('[data-iphone-handoff]'),null);assert.equal(price.closest('.plpt-product-actions'),null);assert.match(after.querySelector('.plpt-editorial-product-copy').textContent,/does not transfer automatically/);
});
test('manual results stay a local one-person snapshot with explicit precision and no-plan/paid-before distinctions',()=>{
 assert.match(current,/two decimal places|two-decimal/);assert.doesNotMatch(current,/currency’s smallest supported unit/);assert.match(current,/Paid before this tracker/);assert.match(current,/not reduce.*balance again|not subtracted.*again/);assert.match(current,/no automatic transfer to the app/);assert.match(current,/does not lend money, move payments/);assert.match(current,/current tab/);assert.match(current,/Reloading or closing this tab clears unsaved edits\./);assert.match(current,/not synced to You Owe Me/);
});
test('saved-copy notice is discoverable before the tool and has a local accessible status',()=>{
 assert.ok(current.indexOf('id="plpt-saved-found"')<current.indexOf('id="loan-payment-tracker"'));const status=after.querySelector('#plpt-saved-status');assert.ok(status);assert.equal(status.getAttribute('aria-live'),'polite');assert.ok(status.closest('#plpt-saved-found'));
});
test('tables retain captions and provide named keyboard regions',()=>{
 const wraps=after.querySelectorAll('.plpt-table-wrap');assert.equal(wraps.length,5);for(const n of wraps){assert.equal(n.getAttribute('tabindex'),'0');assert.equal(n.getAttribute('role'),'region');assert.ok(n.getAttribute('aria-label'));assert.ok(n.querySelector('table caption'));}
});
test('four fullcontext BNS destinations keep measured attributes and target registry/sitemap agree on genuine modification date',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-12');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/tools\/personal-loan-payment-tracker\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
});

test('all new English loan tracker CSS is appended under the English document class', () => {
  const css = read('styles/personal-loan-payment-tracker.css'), previousCss = old('styles/personal-loan-payment-tracker.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.loan-tracker-editorial-document[lang="en"]'), selector);
});


test('all six comparison rows keep text and mobile cells expose exact Browser tool or You Owe Me labels',()=>{const was=before.querySelectorAll('.plpt-comparison-table tbody tr'),now=after.querySelectorAll('.plpt-comparison-table tbody tr');assert.equal(was.length,6);assert.equal(now.length,6);for(let i=0;i<6;i++){assert.equal(now[i].textContent,was[i].textContent);const a=now[i].querySelectorAll('td'),b=was[i].querySelectorAll('td');assert.equal(a.length,2);for(let j=0;j<2;j++){const expected={...attrs(b[j]),'data-label':j===0?'Browser tool':'You Owe Me'};assert.deepEqual(attrs(a[j]),expected);}}});

test('printed identity keeps the exact original fields before the snapshot and print additions preserve frozen screen CSS',()=>{
 const details=h=>h.match(/<dl id="plpt-print-details"[\s\S]*?<\/dl>/)?.[0];assert.ok(details(previous));assert.equal(details(current),details(previous));assert.ok(current.indexOf('id="plpt-print-details"')<current.indexOf('class="plpt-workspace"'));
 const bytes=Buffer.from(normalizeReviewedLoanTrackerAcquisitionSource(read('styles/personal-loan-payment-tracker.css'),'styles/personal-loan-payment-tracker.css'));assert.equal(createHash('sha256').update(bytes.subarray(0,28892)).digest('hex'),'1999c9c8b397c600826066990db21d8015cdcf8b36262c4392cb9f30c651455c');
 let rest=bytes.subarray(28892).toString('utf8').replace(/\/\*[\s\S]*?\*\//g,'').trim(),blocks=0;
 while(rest){assert.match(rest,/^@media print\s*\{/);let depth=0,quote='',escape=false,closed=-1;
 for(let i=rest.indexOf('{');i<rest.length;i++){const c=rest[i];if(quote){if(escape)escape=false;else if(c.charCodeAt(0)===92)escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==='{')depth++;if(c==='}'&&--depth===0){closed=i;break;}}
 assert.ok(closed>0);rest=rest.slice(closed+1).trim();blocks++;}assert.ok(blocks>0);
});

// Active reader checks do not use historical source normalization.
test('038 exact reader preserves active HTML data, URLs, controls, native tables, importer and three label guards',()=>{
 const r=loanTrackerReaderReview,raw=f=>normalizeReviewedSevenLocaleSource(projectSeoQueue(readHistorical(new URL('../'+f,import.meta.url),'utf8'),f),f),baseline=execFileSync('git',['show','9f9ffa29:'+r.file],{encoding:'utf8'});
 assertActiveLoanTrackerReader(raw(r.file),baseline,raw(r.cssFile),raw(r.controllerFile));
 assert.equal(normalizeReviewedLoanTrackerReaderSource(raw(r.file),r.file),baseline);
 assert.equal(normalizeReviewedLoanTrackerReaderSource(raw(r.controllerFile),r.controllerFile),execFileSync('git',['show','9f9ffa29:'+r.controllerFile],{encoding:'utf8'}));
});
test('038 partial unknown duplicate fragments CSS changes and each guard mutation remain detectable',()=>{
 const r=loanTrackerReaderReview,raw=f=>normalizeReviewedSevenLocaleSource(projectSeoQueue(readHistorical(new URL('../'+f,import.meta.url),'utf8'),f),f),actual=raw(r.file),baseline=execFileSync('git',['show','9f9ffa29:'+r.file],{encoding:'utf8'}),css=raw(r.cssFile),controller=raw(r.controllerFile);
 for(const[now]of loanTrackerReaderFragments)for(const bad of[actual.replace(now,now.replace(/\w/,'Z')),actual.replace(now,now.slice(1)),actual.replace(now,now+now)]){assert.equal(normalizeReviewedLoanTrackerReaderSource(bad,r.file),bad);assert.throws(()=>assertActiveLoanTrackerReader(bad,baseline,css,controller))}
 assert.throws(()=>assertActiveLoanTrackerReader(actual,baseline,css+' ',controller));
 for(const field of['addActivity','cancelEdit']){const bad=controller.replace(new RegExp('if \\(els\\.'+field+'\\.textContent !== [^)]+\\)'), 'if (true)');assert.notEqual(bad,controller);assert.equal(normalizeReviewedLoanTrackerReaderSource(bad,r.controllerFile),bad);assert.throws(()=>assertLoanTrackerLabelGuards(bad));assert.throws(()=>assertActiveLoanTrackerReader(actual,baseline,css,bad))}
 const badStarting=controller.replace('if (trackerState && els.createTracker.textContent !== "Update payment tracker")','if (trackerState)');assert.notEqual(badStarting,controller);assert.equal(normalizeReviewedLoanTrackerReaderSource(badStarting,r.controllerFile),badStarting);assert.throws(()=>assertLoanTrackerLabelGuards(badStarting));assert.throws(()=>assertActiveLoanTrackerReader(actual,baseline,css,badStarting));
});
