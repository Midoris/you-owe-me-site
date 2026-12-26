import {createContinuationHistoricalProjection} from '../tests/helpers/reviewed-seo-continuation-20261226.mjs';
const projectContinuation=createContinuationHistoricalProjection(["blog/how-do-you-confront-someone-who-owes-you-money-without-ruining-the-relationship/index.html"]);
import {normalizeReviewedConfrontReaderSource,assertConfrontReaderPins,assertConfrontReaderSemantics,confrontReaderReview,confrontReaderFragments} from '../tests/helpers/reviewed-confront-reader.mjs';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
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
const read=f=>projectContinuation(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=read(file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const normalized=s=>s.replace(/&(?:ldquo|rdquo);/g,'"').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[—–]/g,'-').replace(/\s+/g,' ').trim();
const newPrivate="Hey [Name], I'd like to sort out the [amount] from [what it was for]. Could you let me know by [date] when you can send it or what plan works?";
const faqPairs=[
 ["If there was no agreed date, a light reminder after one to two weeks is usually reasonable for small informal amounts. If there was a promised date, follow up soon after that date passes. Waiting too long often makes the message feel heavier.","If you agreed on a date, follow up after it passes. If no date was agreed, ask when repayment is possible and suggest a date that works for you. The timing depends on the amount and your arrangement; there is no single waiting period for every personal IOU."],
 ["Text is usually better for simple repayment follow-ups because it keeps the amount and context clear. In-person conversations may be better when the amount is large, the relationship is already strained, or several reminders have been ignored.","Text gives you both a written amount and context. A conversation can help when there is more to explain; follow it with a short written recap of any next step you both agree on."]
];
test('confront search identity and full head change only approved zoom dates FAQ pairs and scoped integration',()=>{
 const current=normalizeReviewedConfrontReaderSource(read(file),file),after=parseStaticPage(current);
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replace('2026-11-14T00:00:00+07:00','2026-12-01T00:00:00+07:00').replace('"dateModified": "2026-11-14"','"dateModified": "2026-12-01"').replace('/styles/polite-money-reminder-answer.css"','/styles/polite-money-reminder-answer.css?v=editorial20261201-13"');for(const [a,b]of faqPairs)expected=expected.replace(a,b);
 expected=expected.replace('  </head>','    <link rel="stylesheet" href="/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1" />\n  </head>');
 assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[hreflang]').length,0);assert.equal(after.querySelector('html').getAttribute('lang'),'en');assert.ok(after.querySelector('html').className.split(/\s+/).includes('confront-editorial-document'));
});
test('all53 original anchors and18IDs retain attributes except one primary Store pair hook and one fallback',()=>{
 const current=normalizeReviewedConfrontReaderSource(read(file),file),after=parseStaticPage(current);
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
 const current=normalizeReviewedConfrontReaderSource(read(file),file);
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,11);assert.equal(now.length,12);const remaining=[...now];for(const tag of was){const expected=tag.replace('repayment-reminder-text-examples.js"','repayment-reminder-text-examples.js?v=editorial20261201-13"').replace('analytics.js?v=komoney20261106','analytics.js?v=editorial20261201-13');const i=remaining.indexOf(expected);assert.notEqual(i,-1,tag);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.match(remaining[0],/type="module" src="\/scripts\/iphone-handoff\.mjs\?v=iphone-handoff-phase-d-20260914-1"/);assert.match(normalizeReviewedRepeatBorrowEditorialSource(read('scripts/analytics.js'),'scripts/analytics.js'),/\.\/iphone-handoff-analytics-bridge\.mjs\?v=editorial20261201-13/);
 for(const f of ['scripts/loan-import-entry.mjs','scripts/loan-import.mjs','scripts/iphone-handoff.mjs','content/site-locales.mjs','scripts/payment-plan-calculator.js','scripts/personal-loan-payment-tracker.js'])assert.equal(normalizeReviewedPaymentPlanEditorialSource(read(f),f),old(f),f);
});
test('one handoff retains the existing reminderCPP ordinary fallback and mobile badge with price outside hidden device roots',()=>{
 const current=normalizeReviewedConfrontReaderSource(read(file),file),after=parseStaticPage(current);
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


const readerOriginal=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'}),readerCss=read(confrontReaderReview.cssFile),readerControllers=Object.fromEntries(Object.keys(confrontReaderReview.controllers).map(f=>[f,read(f)]));
test('065 real active reader keeps full source semantics, IDs, action parameters, QR, exact script order and controller bindings',()=>{
 assertConfrontReaderPins(current,readerOriginal,readerCss,readerControllers);
 assertConfrontReaderSemantics(current,readerOriginal,readerCss);
 const dom=parseStaticPage(current);assert.equal(dom.querySelector('body').className.split(' ')[0],'reader-page');
 assert.equal(dom.querySelectorAll('[data-copy-page]').length,1);assert.equal(dom.querySelector('[data-copy-page]').getAttribute('data-copy-page'),'confront_money_answer');
 const controller=readerControllers['scripts/repayment-reminder-text-examples.js'];assert.equal(controller,execFileSync('git',['show','9f9ffa29:scripts/repayment-reminder-text-examples.js'],{encoding:'utf8'}));
 for(const binding of ['document.querySelectorAll("[data-copy-template]")','button.addEventListener("click", function () {','card.querySelector("[data-copy-feedback]") || status','card.closest("[data-copy-page]")','window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy"'])assert.ok(controller.includes(binding),binding);
 assert.ok(readerControllers['scripts/reader.js'].includes("menu.addEventListener('click'"));assert.ok(readerControllers['scripts/reader-article-feedback.js'].includes("document.addEventListener('click'"));
 assert.ok(readerControllers['scripts/iphone-handoff.mjs'].includes('root.dataset.iphoneHandoffReplaces'));
});
test('065 exact path/full-SHA unique inverse accepts real string and Buffer only, rejecting fragment duplication and every unreviewed byte',()=>{
 assert.equal(normalizeReviewedConfrontReaderSource(current,file),readerOriginal);assert.equal(normalizeReviewedConfrontReaderSource(readerOriginal,file),readerOriginal);
 const buffer=normalizeReviewedConfrontReaderSource(Buffer.from(current),file);assert.ok(Buffer.isBuffer(buffer));assert.equal(buffer.toString(),readerOriginal);
 assert.equal(normalizeReviewedConfrontReaderSource(current,'unreviewed/'+file),current);
 for(const[now]of confrontReaderFragments){assert.equal(current.split(now).length,2);const middle=Math.floor(now.length/2),mutation=current.replace(now,now.slice(0,middle)+'\nUNREVIEWED065\n'+now.slice(middle));assert.equal(normalizeReviewedConfrontReaderSource(mutation,file),mutation);assert.notEqual(mutation,readerOriginal);assert.throws(()=>assertConfrontReaderPins(mutation,readerOriginal,readerCss,readerControllers));const duplicate=current+now;assert.equal(normalizeReviewedConfrontReaderSource(duplicate,file),duplicate);assert.throws(()=>assertConfrontReaderPins(duplicate,readerOriginal,readerCss,readerControllers));}
});
test('065 on-disk HTML/CSS/controller negative controls reject changed data, IDs, metadata, targets, script binding and copy text',async()=>{
 const{mkdtempSync,writeFileSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path');const dir=mkdtempSync(join(tmpdir(),'yom065-review-'));
 try{const variants=[current.replace('ppid=0ad25f49','ppid=unreviewed'),current.replace('data-copy-template="private-no-shaming"','data-copy-template="unbound-job"'),current.replace('id="confront-primary-download"','id="duplicate-unknown"'),current.replace('<title>Should You','<title>Unreviewed Should You'),current.replace('Could you let me know by [date]','Could you let me know by [wrong]'),current.replace('/scripts/repayment-reminder-text-examples.js?v=editorial20261201-13','/scripts/unbound.js')];
 for(const[i,value]of variants.entries()){assert.notEqual(value,current);const target=join(dir,i+'.html');writeFileSync(target,value);const actual=readFileSync(target,'utf8');assert.throws(()=>assertConfrontReaderPins(actual,readerOriginal,readerCss,readerControllers));assert.throws(()=>assertConfrontReaderSemantics(actual,readerOriginal,readerCss));}
 const cssPath=join(dir,'reader.css');writeFileSync(cssPath,readerCss+'\n/* UNREVIEWED */');assert.throws(()=>assertConfrontReaderPins(current,readerOriginal,readFileSync(cssPath,'utf8'),readerControllers));
 const scriptPath=join(dir,'copy.js');writeFileSync(scriptPath,readerControllers['scripts/repayment-reminder-text-examples.js'].replace('button.addEventListener("click"','button.addEventListener("unbound"'));assert.throws(()=>assertConfrontReaderPins(current,readerOriginal,readerCss,{...readerControllers,'scripts/repayment-reminder-text-examples.js':readFileSync(scriptPath,'utf8')}));
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('065 all32 real active card/controller outcomes retain exact rendered payloads and local feedback with unchanged source timer rules',async()=>{
 const jobs=parseStaticPage(readerOriginal).querySelectorAll('[data-template-id]');assert.equal(jobs.length,8);let checked=0;
 for(const job of jobs)for(const mode of ['api','fallback','denied','throw']){const options={clipboardFails:mode!=='api',fallbackFails:mode==='denied'||mode==='throw'},env=pageRuntime(current,options);if(mode==='throw')env.document.execCommand=()=>{throw Error('local065 failure')};env.run(readerControllers['scripts/repayment-reminder-text-examples.js']);const id=job.getAttribute('data-template-id'),card=env.query('[data-template-id="'+id+'"]'),button=card.querySelector('[data-copy-template]'),feedback=card.querySelector('[data-copy-feedback]'),message=card.querySelector('.template-card__message'),expected=job.querySelector('blockquote').getAttribute('data-template');assert.equal(message.textContent,expected);button.focus();await env.click('[data-copy-template="'+id+'"]');const success=mode==='api'||mode==='fallback';assert.equal(button.textContent,success?'Copied':'Copy text');assert.equal(feedback.textContent,success?'Copied '+card.querySelector('h3').textContent+'.':'Copy did not work. Select the message text and copy it manually.');assert.equal(env.query('[data-copy-status]').textContent,'');for(const other of env.document.querySelectorAll('[data-template-id]'))if(other!==card)assert.equal(other.querySelector('[data-copy-feedback]').textContent,'');assert.equal(env.document.activeElement,button);assert.equal(env.document.querySelectorAll('textarea').length,0);assert.equal(env.events.length,success?1:0);if(success){assert.equal(env.copied.at(-1),expected);assert.deepEqual(env.events[0],{type:'youoweme:tool-template-copy',detail:{page:'confront_money_answer',template_id:id,tone:job.getAttribute('data-tone'),category:job.getAttribute('data-category')}})}for(const reset of env.timers.splice(0))reset();assert.equal(button.textContent,'Copy text');assert.equal(feedback.textContent,success?'':'Copy did not work. Select the message text and copy it manually.');checked++}
 assert.equal(checked,32);
});
test('065 latest source operation owns feedback after deferred answers and return to the same card; no duplicate event or focus move',async()=>{
 const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};for(const back of[false,true]){const env=pageRuntime(current),pending=[];env.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({resolve,reject,text}));env.run(readerControllers['scripts/repayment-reminder-text-examples.js']);const a='private-no-shaming',b='calm-first-confrontation';env.query('[data-copy-template="'+a+'"]').focus();await env.click('[data-copy-template="'+a+'"]');env.query('[data-copy-template="'+b+'"]').focus();await env.click('[data-copy-template="'+b+'"]');if(back){env.query('[data-copy-template="'+a+'"]').focus();await env.click('[data-copy-template="'+a+'"]')}const chosen=back?a:b,button=env.query('[data-copy-template="'+chosen+'"]');pending.at(-1).resolve();await flush();assert.equal(env.events.length,1);assert.equal(env.events[0].detail.template_id,chosen);pending[0].reject(Error('local late refusal'));await flush();assert.equal(env.events.length,1);assert.equal(button.textContent,'Copied');assert.equal(env.document.activeElement,button);assert.equal(env.document.querySelectorAll('textarea').length,0);for(const reset of env.timers.splice(0))reset();assert.equal(button.textContent,'Copy text')}
});
