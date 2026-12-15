import {normalizeReviewedStoreNotesSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedFeaturesSyncCorrectionSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
const base='1d69d9e38c9aa5ae4f3c020dd27b0e6f9ba66c4d',file='features/index.html',cssFile='styles/features.css';
const read=f=>normalizeReviewedStoreNotesSource(readFileSync(new URL('../'+f,import.meta.url),'utf8'),f),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024});
const html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior),text=n=>{assert.ok(n);return n.textContent.replace(/\s+/g,' ').trim();},attrs=n=>Object.fromEntries(n.attributes);
const structured=h=>[...h.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
const updates=new Map([
 ['Do both people need You Owe Me for Balance Sync?','Yes. Balance Sync connects exactly two You Owe Me users. You both need compatible versions of You Owe Me and must sign in with Apple. Update the app on both devices to use newer shared features. If only one person wants the app, use Live Link or another shareable summary instead.'],
 ['What information synchronizes?','Both people see the amount, who owes whom, currency, date, note, entry icon and archive status. Supported interest and loan details can also sync. Both people can see a shared schedule. Only its author can change it.'],
 ['What stays private on each phone?','Balance Sync doesn’t share the name you use for the other person, profile images, entry photos or attachments, or your reminder and notification settings.']
]);

test('features sync correction exact inverses restore only two parent files and every literal mutation, duplicate, Buffer and path guard',()=>assertExactReviewedInverses({files:[file,cssFile],admissions:JSON.parse(read('tests/fixtures/features-sync-correction-reviewed-admissions.json')),readSource:read,readBase:old,normalize:normalizeReviewedFeaturesSyncCorrectionSource,normalizeAll:normalizeReviewedSeoSource}));

test('all complete JSON-LD scripts parse and only the three current FAQ answers change, in exact agreement with visible text',()=>{
 const current=structured(html),previous=structured(prior);assert.equal(current.length,2);assert.equal(previous.length,2);for(const node of current){const oldNode=previous.find(n=>n['@type']===node['@type']);assert.ok(oldNode);if(node['@type']!=='FAQPage'){assert.deepEqual(node,oldNode);continue;}assert.equal(node.mainEntity.length,oldNode.mainEntity.length);let changed=0;for(let i=0;i<node.mainEntity.length;i++){const entry=node.mainEntity[i],expected=updates.get(entry.name);if(expected){changed++;assert.equal(entry.acceptedAnswer.text,expected);const cards=doc.querySelectorAll('article').filter(n=>n.querySelector('h3')&&text(n.querySelector('h3'))===entry.name);assert.equal(cards.length,1,entry.name);assert.equal(text(cards[0].querySelector('p')),expected);}else assert.deepEqual(entry,oldNode.mainEntity[i]);}assert.equal(changed,3);}
 const sync=text(doc.querySelector('#balance-sync'));assert.match(sync,/Both people can see a shared schedule\. Only its author can change it/);assert.match(sync,/Balance Sync doesn’t share the name you use for the other person, personal photos or notification settings/);assert.doesNotMatch(sync,/recurrence rules.*stay local/);for(const expected of updates.values())assert.doesNotMatch(expected,/6\.9\.4|stay(?:s)? (?:local|on (?:your|the) device)/);
});

test('Close as unpaid is conditional, supports only qualifying individual connected entries and retains the existing eligibility exclusions',()=>{
 const close=doc.querySelector('#close-as-unpaid'),scope=text(close.querySelector('.features-writeoff-scope'));assert.match(scope,/If the app offers Close as unpaid, check the amount and resulting balance in the preview before you confirm/);assert.match(scope,/Some entries connected through Balance Sync can qualify/);assert.match(scope,/outstanding balance in the same direction/);for(const phrase of ['Loan Records','repayment plans','interest-bearing or recurring entries','Group Paybacks','archived and future-dated entries'])assert.ok(scope.includes(phrase),phrase);assert.doesNotMatch(scope,/is available|or entries connected through Balance Sync/);
 const original=before.querySelector('#close-as-unpaid');for(const selector of ['h3','.features-writeoff-example','figure'])assert.equal(text(close.querySelector(selector)),text(original.querySelector(selector)));assert.match(text(close),/No payment is recorded/);
});

test('all links, tracking, images, anchors, runtime, dates and prior feature opening remain unchanged beyond the approved correction',()=>{
 const attributes=(d,s)=>d.querySelectorAll(s).map(attrs);for(const selector of ['a','img','[data-iphone-handoff]','[data-cta-location]','[data-track-location]','[id]','time','meta','title'])assert.deepEqual(attributes(doc,selector),attributes(before,selector),selector);
 const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(n=>n[0]);assert.deepEqual(scripts(html),scripts(prior));for(const selector of ['h1','.features-hero','.features-free','.features-balance-example'])assert.equal(text(doc.querySelector(selector)),text(before.querySelector(selector)));const bns=h=>h.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];assert.equal(bns(html),bns(prior));assert.match(html,/features\.css\?v=features20261212-2/);assert.equal(read(cssFile).slice(0,old(cssFile).length),old(cssFile));
 const added=read(cssFile).slice(old(cssFile).length),selectors=[...added.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{/g)].map(n=>n[1].trim());assert.equal(selectors.length,3);assert.ok(selectors.every(s=>s.startsWith('body.features-page #main #balance-sync .lt-ctaRow a')));assert.match(added,/min-height: 44px; height: auto; color: #18212b !important/);assert.match(added,/:is\(:hover, :active, :focus-visible\) \{ color: #18212b !important/);assert.match(added,/outline: 3px solid #355428; outline-offset: 4px/);
});
