import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["tools/roommate-bill-split-calculator/index.html", "sitemap.xml", "content/content-registry.mjs", "content/site-locales.mjs"]);
import {normalizeReviewedRoommateBillsReaderSource,roommateBillsReaderReview,roommateBillsReaderFragments,assertActiveRoommateBillsReader,assertRoommateBillsReaderSemantics} from '../tests/helpers/reviewed-roommate-bills-reader.mjs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {readSeoDateHistoricalRegistry} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const {contentRegistry}=await readSeoDateHistoricalRegistry();
import {renderBestNextStep} from './best-next-step-component.mjs';
import {normalizeReviewedRoommateCalcAcquisitionSource,normalizeReviewedRunningBalanceEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='745deaf88aec297d9cb5f5e8903d756d88ef48a1',file='tools/roommate-bill-split-calculator/index.html',route='/tools/roommate-bill-split-calculator/';
const read=f=>projectSeoQueue(readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedRoommateCalcAcquisitionSource(normalizeReviewedRoommateBillsReaderSource(read(file),file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
test('roommate tool keeps search identity and exact head apart from approved date zoom and target CSS cache',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];let expected=head(previous).replace(', user-scalable=no','').replaceAll('"dateModified": "2026-11-14"','"dateModified": "2026-12-01"').replace('roommate-bill-split-calculator.css?v=electricity-example-20261114','roommate-bill-split-calculator.css?v=editorial20261201-10');
 expected=expected.replace('    <noscript><link rel="stylesheet" href="../../assets/css/noscript.css" /></noscript>','    <noscript><link rel="stylesheet" href="../../assets/css/noscript.css" /></noscript>\n<noscript><style>html.roommate-calc-editorial-document[lang="en"] body.roommate-bill-page .roommate-calculator, html.roommate-calc-editorial-document[lang="en"] body.roommate-bill-page button[data-action] { display: none !important; }</style></noscript>');
 assert.equal(head(current),expected);assert.equal(after.querySelectorAll('link[rel="alternate"]').length,0);const classes=after.querySelector('html').className.split(/\s+/);assert.ok(classes.includes('roommate-bill-document'));assert.ok(classes.includes('roommate-calc-editorial-document'));
});
test('all57 original anchors and40 IDs retain exact attributes and destinations',()=>{
 assert.equal(before.querySelectorAll('a[href]').length,57);const now=after.querySelectorAll('a[href]').map(n=>JSON.stringify(attrs(n)));assert.equal(now.length,57);for(const n of before.querySelectorAll('a[href]')){const a=JSON.stringify(attrs(n)),i=now.indexOf(a);assert.notEqual(i,-1,a);now.splice(i,1);}assert.equal(now.length,0);
 assert.equal(before.querySelectorAll('[id]').length,40);for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('source control jobs preserve all action and preset values and the model-facing fields',()=>{
 const jobs=d=>d.querySelectorAll('[data-action]').map(n=>[n.getAttribute('data-action'),n.getAttribute('data-preset')]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));assert.deepEqual(jobs(after),jobs(before));
 for(const selector of ['input','select']){const controls=before.querySelectorAll(selector);for(const n of controls){const id=n.id;assert.ok(id);assert.deepEqual(attrs(after.querySelector('[id="'+id+'"]')),attrs(n));}}
 for(const selector of ['[data-settlement-list]','[data-bill-breakdown]','[data-balance-summary]','[data-monthly-summary]','[data-assumptions]','[data-detailed-summary]','[data-generated-message]','[data-generated-copy-status]','[data-detailed-copy-status]']){const now=attrs(after.querySelector(selector));if(selector==='[data-detailed-summary]'){assert.equal(now.tabindex,'0');delete now.tabindex;}assert.deepEqual(now,attrs(before.querySelector(selector)));}
});
test('all4 fixed fictional messages and their copy controls remain exact',()=>{
 const cards=d=>d.querySelectorAll('.roommate-message-card');assert.equal(cards(before).length,4);assert.equal(cards(after).length,4);assert.deepEqual(cards(after).map(n=>n.querySelector('[data-message-text]').textContent),cards(before).map(n=>n.querySelector('[data-message-text]').textContent));assert.deepEqual(cards(after).map(n=>attrs(n.querySelector('button'))),cards(before).map(n=>attrs(n.querySelector('button'))));
});
test('all10 FAQ visible text and schema stay exact',()=>{
 const faq=h=>h.match(/<div class="faq-list">[\s\S]*?<\/div>/)?.[0];assert.ok(faq(previous));assert.equal(faq(current),faq(previous));assert.equal(after.querySelectorAll('.faq-list details').length,10);
 const graph=h=>JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert.deepEqual(graph(current).find(n=>n['@type']==='FAQPage'),graph(previous).find(n=>n['@type']==='FAQPage'));
});
test('all14 raw scripts keep only exact model/controller cache updates and shared runtime bytes are untouched',()=>{
 const was=scripts(previous),now=scripts(current);assert.equal(was.length,14);assert.deepEqual(now,was.map(tag=>tag.replace('roommate-bill-split-model.js"','roommate-bill-split-model.js?v=editorial20261201-10"').replace('roommate-bill-split-calculator.js"','roommate-bill-split-calculator.js?v=editorial20261201-10"')));
 for(const f of ['scripts/analytics.js','scripts/iphone-handoff.mjs','scripts/iphone-handoff-analytics-bridge.mjs','scripts/loan-import-entry.mjs','content/site-locales.mjs'])assert.equal(normalizeReviewedRunningBalanceEditorialSource(read(f),f),old(f),f);assert.doesNotMatch(current,/data-loan-offer|data-loan-import-root/);
});
test('one existing device handoff and both Store actions retain full attrs and no-transfer context',()=>{
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores(after).length,2);assert.deepEqual(stores(after).map(attrs),stores(before).map(attrs));assert.deepEqual(stores(after).flatMap(n=>n.querySelectorAll('img').map(attrs)),stores(before).flatMap(n=>n.querySelectorAll('img').map(attrs)));
 for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(after.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);assert.match(current,/Your calculator result is not transferred/);assert.match(current,/Free download/);assert.match(current,/In-app purchases/);
});
test('both worked examples retain cent-checked amounts and current-tab/no-JS boundaries stay visible',()=>{
 for(const amount of ['$2,010','$670','$200','$410','$550','$960','$120','$30','$90','$48.57','$22.86'])assert.ok(current.includes(amount),amount);assert.match(current,/fixed charge/);assert.match(current,/days at home/);assert.match(current,/30 days/);assert.match(current,/10/);
 const privacy=after.querySelector('.roommate-privacy-note').textContent;assert.match(privacy,/one currency/);assert.match(privacy,/two decimal places/);assert.match(privacy,/Entries are not saved/);assert.match(privacy,/Copy your result before leaving/);assert.match(current,/<noscript>[\s\S]*?worked examples[\s\S]*?copy it manually/);
 const wrap=after.querySelector('.roommate-table-wrap');assert.equal(wrap.getAttribute('tabindex'),'0');assert.equal(wrap.getAttribute('role'),'region');assert.equal(wrap.getAttribute('aria-describedby'),'roommate-table-hint');assert.ok(after.querySelector('#roommate-table-hint'));
 assert.equal(after.querySelector('.roommate-example-table').textContent,before.querySelector('.roommate-example-table').textContent);assert.equal(after.querySelector('.roommate-example-result-card').textContent,before.querySelector('.roommate-example-result-card').textContent);assert.equal(after.querySelector('.roommate-example-note').textContent,before.querySelector('.roommate-example-note').textContent);
 const electricity=after.querySelector('#electricity-example');assert.equal(electricity.tagName,'section');assert.ok(electricity.closest('details').querySelector('summary'));assert.ok(electricity.querySelector('h4#electricity-example-title'));assert.equal(electricity.closest('.roommate-calculator'),null);assert.deepEqual(electricity.querySelectorAll('p').map(n=>n.textContent),before.querySelector('#electricity-example').querySelectorAll('p').map(n=>n.textContent.replace('Maya and Sam repay Alex their shares.','Maya and Sam would each reimburse Alex their share.')));
});
test('BNS full renderer context keeps all4 measured destinations and genuine owning registry/sitemap date',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-12');const bns=current.match(/<!-- best-next-step:start -->([\s\S]*?)<!-- best-next-step:end -->/)[1].trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/tools\/roommate-bill-split-calculator\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
});

test('primary dynamic copy stays outside optional audit details and describes the incomplete-result status',()=>{
 const warning=after.querySelector('#roommate-result-warning');assert.ok(warning);assert.equal(warning.getAttribute('data-result-warning'),'');assert.equal(warning.getAttribute('role'),'status');assert.equal(warning.getAttribute('aria-live'),'polite');
 for(const action of ['copy-detailed-summary','copy-generated-message']){const b=after.querySelector('[data-action="'+action+'"]');assert.equal(b.getAttribute('aria-describedby'),'roommate-result-warning');assert.equal(b.closest('details'),null);}
 assert.match(after.querySelector('[aria-labelledby="settlement-title"]').textContent,/net balances/);
});

test('all new English roommate-calculator CSS is appended under the English document class', () => {
  const css = read('styles/roommate-bill-split-calculator.css'), previousCss = old('styles/roommate-bill-split-calculator.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.roommate-calc-editorial-document[lang="en"]'), selector);
});


// Review035 adds an exact inverse only to this historical document check.
// Every assertion above remains intact. Every ordinary read is still live.
const readerOriginal=execFileSync('git',['show','9f9ffa29e9e0e199339aa4150a39f10ab9e9047d:'+file],{encoding:'utf8'});
const readerScripts=()=>Object.fromEntries(Object.keys(roommateBillsReaderReview.scripts).map(f=>[f,read(f)]));
const readerSha=s=>createHash('sha256').update(s).digest('hex');
test('035 independently checks accepted original, actual reader HTML, all7 business scripts and active CSS',()=>{
 assert.equal(readerSha(readerOriginal),roommateBillsReaderReview.before,'independent git9f original');
 const active=read(file),css=read(roommateBillsReaderReview.cssFile),scripts=readerScripts();
 assertActiveRoommateBillsReader(active,readerOriginal,css,scripts);
 assertRoommateBillsReaderSemantics(active,readerOriginal);
 for(const[f,value]of Object.entries(scripts))assert.equal(value,execFileSync('git',['show','9f9ffa29e9e0e199339aa4150a39f10ab9e9047d:'+f],{encoding:'utf8'}),f+' independent9f bytes');
});
test('035 exact inverse is path-bound, SHA-gated, unique, Buffer-safe and preserves historical fixtures',()=>{
 const active=read(file),normalize=normalizeReviewedRoommateBillsReaderSource;
 assert.equal(normalize(active,file),readerOriginal);assert.equal(normalize(readerOriginal,file),readerOriginal);
 assert.equal(normalize(previous,file),previous,'historical fixture unchanged');assert.equal(normalize(active,'other/'+file),active);
 const buffer=normalize(Buffer.from(active),file);assert.ok(Buffer.isBuffer(buffer));assert.equal(buffer.toString(),readerOriginal);assert.equal(normalize(normalize(active,file),file),readerOriginal);
 let restored=active;for(const[now,was]of roommateBillsReaderFragments){assert.equal(restored.split(now).length,2);restored=restored.replace(now,()=>was)}assert.equal(restored,readerOriginal,'complete byte-for-byte manual inverse');
 for(const[now]of roommateBillsReaderFragments){for(const at of[0,Math.floor(now.length/2),now.length]){const changed=active.replace(now,()=>now.slice(0,at)+'UNREVIEWED035'+now.slice(at));assert.equal(normalize(changed,file),changed);assert.notEqual(normalize(changed,file),readerOriginal);}const duplicate=active+now;assert.equal(normalize(duplicate,file),duplicate);assert.notEqual(normalize(duplicate,file),readerOriginal);}
 const outside=active+'\nUNREVIEWED035\n';assert.equal(normalize(outside,file),outside);
});
test('035 active semantic checks reject copy, metadata, hooks, actions, scene, QR and script mutations independently of hashes',()=>{
 const active=read(file),css=read(roommateBillsReaderReview.cssFile),scripts=readerScripts();
 assert.doesNotThrow(()=>assertRoommateBillsReaderSemantics(active,readerOriginal),'positive semantic control before mutation cases');
 const mutations=[
 ['robots','name="robots" content="index, follow"','name="robots" content="noindex"'],
 ['canonical','rel="canonical" href="https://you-owe-me.com/tools/roommate-bill-split-calculator/"','rel="canonical" href="https://you-owe-me.com/wrong/"'],
 ['source action','href="#calculator" class="lt-primaryCta"','href="#wrong" class="lt-primaryCta"'],
 ['adjustment hook','data-repayment-list','data-repayment-BROKEN'],
 ['incomplete result accessibility','aria-describedby="roommate-result-warning"','aria-describedby="missing-warning"'],
 ['long result focus','data-generated-message tabindex="0"','data-generated-message'],
 ['fictional transfer','<strong>$960</strong>','<strong>$96</strong>'],
 ['original copy','Hey everyone - I added the shared bills','Hey everyone - I changed the shared bills'],
 ['QR','src="/images/shared/iphone-handoff/roommate.png"','src="/images/shared/iphone-handoff/wrong.png"'],
 ['business controller','src="../../scripts/roommate-bill-split-calculator.js?v=roommatecalc20261212-1"','src="../../scripts/roommate-bill-split-calculator.js?v=wrong"']
 ];
 for(const[label,from,to]of mutations){assert.ok(active.includes(from),label+' real mutation target');const changed=active.replace(from,to);assert.notEqual(changed,active);assert.throws(()=>assertRoommateBillsReaderSemantics(changed,readerOriginal),undefined,label+' direct semantic rejection');assert.equal(normalizeReviewedRoommateBillsReaderSource(changed,file),changed,label+' no inverse admission');assert.throws(()=>assertActiveRoommateBillsReader(changed,readerOriginal,css,scripts),undefined,label+' exact hash rejection');}
 assert.throws(()=>assertActiveRoommateBillsReader(active,readerOriginal,css+'\nUNREVIEWED035',scripts),undefined,'CSS mutation remains visible');
 for(const f of Object.keys(scripts))assert.throws(()=>assertActiveRoommateBillsReader(active,readerOriginal,css,{...scripts,[f]:scripts[f]+'\nUNREVIEWED035'}),undefined,'unmodified business script '+f);
});
