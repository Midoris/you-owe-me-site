import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {routeReviews,inverse} from '../tests/helpers/reviewed-roommates-top10.mjs';

const file='tools/roommate-expense-tracker-template/index.html';
const read=f=>readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8');
const raw=read(file),css=read('styles/reader-roommate-top10.css');
const before=inverse(raw,file),doc=parseStaticPage(raw),old=parseStaticPage(before);
const sha=s=>createHash('sha256').update(s).digest('hex');
const text=n=>n.textContent.replace(/\s+/g,' ').trim();
const attrs=(n,omit=[])=>Object.fromEntries([...n.attributes].filter(([k])=>!omit.includes(k)).sort(([a],[b])=>a.localeCompare(b)));
const records=(d,selector)=>d.querySelectorAll(selector).map(n=>JSON.stringify(attrs(n,['class']))).sort();

function semantic(source){
 const d=parseStaticPage(source),hero=d.querySelector('.roommate-template-hero'),card=d.querySelector('.roommate-template-product');
 assert.equal(text(hero.querySelector('.lt-heroBody')),'A free spreadsheet for 2–6 roommates. Split rent, bills and groceries, then see who owes whom.');
 assert.equal(hero.querySelector('.lt-eyebrow'),null);
 assert.equal(text(hero.querySelector('.lt-heroSupport')),'Split each bill equally or enter agreed amounts.');
 assert.equal(text(hero.querySelector('.roommate-template-trust')),'No You Owe Me account needed. You’ll need a Google account to save a Sheets copy.');
 assert.deepEqual(hero.querySelectorAll('.roommate-top10-links a').map(n=>[n.getAttribute('href'),text(n)]),[
  ['/tools/roommate-bill-split-calculator/','Just one month? Try the bill calculator'],['#product-title','Track repayments on your phone']]);
 assert.equal(text(d.querySelector('#download-title')),'Excel, Google Sheets or CSV?');
 assert.equal(text(card.querySelector('h2')),'Who still owes you after the split?');
 assert.deepEqual(card.querySelector('.roommate-top10-copy').children.filter(n=>n.tagName==='p').map(text),[
  'Say Alex owes you $340 and Sam owes you $570. Once you all agree, enter just those balances in You Owe Me. Don’t add the bills again.',
  'Record each payment to see what’s left. Share a Live Link so your roommate can check the balance without the app. You can also set reminders and add recurring entries.',
  'Enter balances by hand. The spreadsheet isn’t imported.']);
 assert.equal(text(card.querySelector('.roommate-template-boundary')),'You Owe Me does not process payments, collect money, decide disputed shares, or turn an informal record into a legal debt.');
 assert.equal(text(card.querySelector('[data-iphone-handoff-instruction]')),'Scan with your iPhone');
 assert.equal(text(card.querySelector('.iphone-handoff__fallback')),'View on the App Store');
 assert.equal(card.querySelector('#roommate-iphone-handoff-title').className,'sr-only');
 assert.equal(d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href')==='#product-title').length,1);
}

test('raw roommate Round1 exact copy, boundaries and natural link placements',()=>semantic(raw));
test('raw roommate preserves all financial tables, backup story, SEO/FAQ, links, images and exact badge identity',()=>{
 assert.equal(raw.match(/<head>[\s\S]*?<\/head>/)[0].replace('    <link rel="stylesheet" href="/styles/reader-roommate-top10.css?v=top10-20261226-1" />\n',''),before.match(/<head>[\s\S]*?<\/head>/)[0]);
 assert.equal(text(doc.querySelector('h1')),text(old.querySelector('h1')));
 assert.deepEqual([...raw.matchAll(/<table\b[\s\S]*?<\/table>/g)].map(m=>m[0]),[...before.matchAll(/<table\b[\s\S]*?<\/table>/g)].map(m=>m[0]));
 assert.equal(raw.match(/<template id="roommate-interactive-story-backup">[\s\S]*?<\/template>/)[0],before.match(/<template id="roommate-interactive-story-backup">[\s\S]*?<\/template>/)[0]);
 assert.equal(text(doc.querySelector('.roommate-template-faq-list')),text(old.querySelector('.roommate-template-faq-list')));
 assert.deepEqual(records(doc,'a[href]'),records(old,'a[href]'));
 assert.deepEqual(records(doc,'img,source'),records(old,'img,source'));
 assert.deepEqual(attrs(doc.querySelector('#roommate-template-product-download')),attrs(old.querySelector('#roommate-template-product-download')));
 for(const id of old.querySelectorAll('[id]').map(n=>n.id))assert.ok(doc.querySelector('#'+id),id);
 assert.equal(doc.querySelectorAll('script[src]').length,old.querySelectorAll('script[src]').length);
 assert.match(css,/\.roommate-template-iphone-handoff \.iphone-handoff__qr\{width:148px;height:148px/);
 assert.match(css,/@media\(max-width:960px\)/);
 assert.doesNotMatch(css,/money-story|\.template-card|#main\s*\{/);
});

test('roommate inverse is exact, unique, Buffer/path bound, idempotent and fails closed for every changed fragment',()=>{
 for(const review of routeReviews){
  const current=read(review.file),previous=inverse(current,review.file);
  assert.equal(sha(current),review.after);assert.equal(sha(previous),review.before);
  assert.equal(inverse(previous,review.file),previous);
  assert.equal(inverse(inverse(current,review.file),review.file),previous);
  assert.equal(inverse(Buffer.from(current),review.file).toString(),previous);
  assert.equal(inverse(current,'unknown/'+review.file),current);
  for(const [now] of review.pairs){
   assert.equal(current.split(now).length,2);
   for(const position of [0,Math.floor(now.length/2),now.length]){
    const changed=current.replace(now,()=>now.slice(0,position)+'UNREVIEWED'+now.slice(position));
    assert.equal(inverse(changed,review.file),changed);
   }
   assert.equal(inverse(current+now,review.file),current+now);
  }
 }
});

test('roommate raw semantic guards reject wrong agreed balances, lost limits, imported-data promises and stale copy',()=>{
 for(const [from,to] of [['Alex owes you $340','Alex owes you $570'],['The spreadsheet isn’t imported.','The spreadsheet is imported.'],['does not process payments','processes payments'],['A free spreadsheet for 2–6 roommates.','A free spreadsheet for 10 roommates.']]){
  assert.ok(raw.includes(from));assert.throws(()=>semantic(raw.replace(from,to)));
 }
});

test('roommate Round2 matches the carry-forward arithmetic without rewriting the original settle-up',()=>{
 const rows=doc.querySelector('#rr-table-2').querySelectorAll('tbody tr');
 const amount=n=>Number(text(n).replace(/[^0-9.-]/g,''));
 const maya=amount(rows[0].querySelectorAll('td')[0]),alex=amount(rows[1].querySelectorAll('td')[0]),sam=amount(rows[2].querySelectorAll('td')[0]);
 assert.deepEqual([maya,alex,sam],[940,400,540]);
 const newBill=90,share=newBill/3;
 assert.deepEqual([maya-share,alex-newBill+share,sam+share],[910,340,570]);
 assert.match(text(doc.querySelector('.rr-next-period')),/Maya should receive \$910, Alex owes \$340, and Sam owes \$570/);
 assert.match(text(doc.querySelector('.roommate-top10-copy')),new RegExp('Say Alex owes you \\$'+(alex-newBill+share)+' and Sam owes you \\$'+(sam+share)));
 assert.equal(text(doc.querySelector('.roommate-template-result-main')),'Alex pays Maya $400. Sam pays Maya $540.');
});
