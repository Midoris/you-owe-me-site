import {normalizeReviewedScreensSource,normalizeReviewedFrenchBorrowSmsSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedReminderHeroSource,normalizeReviewedMoneyOwedClaritySource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
const read=file=>normalizeReviewedScreensSource(readFileSync(new URL('../'+file,import.meta.url),'utf8'), file);
const base='f1cd0a162780fa00511d71105824dae82890a5fd';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const file='solutions/app-to-track-money-owed/index.html',raw=read(file),doc=parseStaticPage(raw),parent=parseStaticPage(old(file)),attrs=n=>Object.fromEntries([...n.attributes]);
const admissions=JSON.parse(read('tests/fixtures/money-owed-clarity-reviewed-admissions.json'));

test('money-owed clarity inverses remain unique, literal, parent-safe and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'styles/solution-detail.css','content/content-registry.mjs','sitemap.xml'].sort());
 for(const[file,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedReminderHeroSource(read(file),file),parent=old(file);let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedMoneyOwedClaritySource(current,file),parent,file);assert.equal(normalizeReviewedMoneyOwedClaritySource(parent,file),parent,file+': parent');assert.equal(normalizeReviewedMoneyOwedClaritySource(normalizeReviewedMoneyOwedClaritySource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedMoneyOwedClaritySource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedMoneyOwedClaritySource(current,'unknown/'+file),current,file+': path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full chain');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedMoneyOwedClaritySource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),normalizeReviewedSeoSource(parent,file),file);}assert.notEqual(normalizeReviewedMoneyOwedClaritySource(current+now,file),parent,file+': duplicate');}
 }
});

test('raw discovery and workflow copy keeps both people and reciprocal balances distinct',()=>{
 const description='Track who owes you money and what you owe on iPhone or iPad. Log partial repayments offline in You Owe Me. The other person doesn’t need the app.';
 for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);
 const schemas=[...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.equal(schemas.find(n=>n['@type']==='WebPage').description,description);
 assert.equal(doc.querySelector('.lt-detailHeroContent').children.find(n=>n.tagName==='p'&&!n.className.includes('lt-eyebrow')).textContent,'You Owe Me tracks what you owe and what others owe you. Log each repayment to see the balance with each person.');
 const cards=doc.querySelector('.money-owed-core-workflow').querySelectorAll('article');assert.equal(cards[0].querySelector('h3').textContent,'Keep people separate');assert.equal(cards[0].querySelector('p').textContent,'Alex owes you $90. You owe Sam $20. Record each amount under the right person so you can see both balances.');assert.equal(cards[1].querySelector('h3').textContent,'When you both owe each other');assert.equal(cards[1].querySelector('p').textContent,'If Alex covers $20 for you instead, and you agree to pay him back, record that separately under Alex. He now owes you $70 overall.');
 for(const selector of ['title','h1'])assert.equal(doc.querySelector(selector).textContent,parent.querySelector(selector).textContent);
 const example = doc.querySelector('#loan-and-iou-example');
 const link = doc.querySelectorAll('a[href]').find(n => n.getAttribute('href') === '#loan-and-iou-example');
 assert.ok(example && link);
 assert.equal(example.parentNode, doc.querySelector('.money-owed-capabilities'));
 assert.equal(example.closest('details'), null);
 assert.deepEqual(attrs(link), {href: '#loan-and-iou-example'});
 assert.deepEqual(attrs(example), {id: 'loan-and-iou-example', tabindex: '-1'});
 assert.deepEqual(doc.querySelectorAll('a[href]').filter(n => n !== link).map(attrs), parent.querySelectorAll('a[href]').map(attrs));
 assert.deepEqual(doc.querySelectorAll('[id]').filter(n => n !== example).map(attrs), parent.querySelectorAll('[id]').map(attrs));
 assert.deepEqual(doc.querySelectorAll('script[src]').map(attrs), parent.querySelectorAll('script[src]').map(attrs));
 assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs), parent.querySelectorAll('link[rel="alternate"]').map(attrs));
});

test('Mia’s payments reduce only the loan, leaving the separate ticket IOU in her total', () => {
 const example = doc.querySelector('#loan-and-iou-example');
 assert.match(example.querySelector('p').textContent, /\$300 interest-free loan.*owes you \$40 for tickets/);
 assert.doesNotMatch(example.textContent, /Alex|Sam/);
 const table = example.querySelector('table');
 const headings = scope => table.querySelectorAll('th[scope="' + scope + '"]').map(n => n.textContent);
 assert.deepEqual(headings('col'), ['Payment', 'Loan', 'Tickets', 'Total']);
 assert.deepEqual(headings('row'), ['At the start', 'First $100', 'Final $200']);
 const rows = table.querySelectorAll('tbody tr');
 assert.equal(rows.length, 3);
 let loan = 300;
 for (const row of rows) {
  const payment = row.querySelector('th').textContent.match(/\$(\d+)/);
  if (payment) loan -= Number(payment[1]);
  const amounts = row.querySelectorAll('td').map(n => n.textContent);
  assert.deepEqual(amounts, [`$${loan}`, '$40', `$${loan + 40}`]);
 }
 assert.equal(loan, 0);
});

test('one existing native-image link covers only the positioned proof figure and keeps a whole-figure focus indicator',()=>{
 const figure=doc.querySelector('.money-owed-balance-preview'),links=figure.querySelectorAll('a');assert.equal(links.length,1);assert.equal(figure.querySelector('figcaption').querySelector('span').textContent,'App example · Mia owes you $43.21');assert.equal(links[0].textContent,'Enlarge repayment history');assert.equal(links[0].getAttribute('href'),figure.querySelector('img').getAttribute('src'));for(const attr of ['target','download','tabindex'])assert.equal(links[0].hasAttribute(attr),false);
 assert.deepEqual(attrs(figure.querySelector('img')),attrs(parent.querySelector('.money-owed-balance-preview img')));const media='images/shared/app-screenshots/6.8.5_one_running_balance.webp';assert.deepEqual(readFileSync(new URL('../'+media,import.meta.url)),execFileSync('git',['show',base+':'+media],{maxBuffer:10*1024*1024}));
 const css=read('styles/solution-detail.css'),added=css.slice(old('styles/solution-detail.css').length);assert.match(added,/\.money-owed-balance-preview\s*\{\s*position: relative/);assert.match(added,/figcaption > a::after\s*\{\s*content: "";\s*position: absolute;\s*inset: 0/);assert.match(added,/a:focus-visible::after\s*\{\s*outline: 3px solid #355428/);
});

test('desktop QR remains complete while only duplicate desktop benefit and IAP are visually removed',()=>{
 const root=doc.querySelector('.money-owed-hero-iphone-handoff');for(const selector of ['#money-owed-iphone-handoff-title','[data-iphone-handoff-instruction]','[data-iphone-handoff-qr]','.iphone-handoff__fallback'])assert.deepEqual(attrs(root.querySelector(selector)),attrs(parent.querySelector('.money-owed-hero-iphone-handoff').querySelector(selector)));
 assert.match(root.querySelector('[data-iphone-handoff-instruction]').textContent,/Scan with your iPhone camera/);assert.equal(doc.querySelector('.money-owed-download-reassurance').textContent,parent.querySelector('.money-owed-download-reassurance').textContent.replace('                  Free download · In-app purchases available\n',''));
 const added=read('styles/solution-detail.css').slice(old('styles/solution-detail.css').length);assert.match(added,/@media \(min-width: 981px\)/);assert.match(added,/grid-template-columns: minmax\(0, 1fr\) 177px/);assert.match(added,/width: 177px;\s*min-width: 177px;\s*max-width: 177px;\s*padding: 0;\s*border: 0/);assert.match(added,/figcaption\s*\{\s*text-align: center/);assert.match(added,/position: static;\s*justify-content: center;/);assert.match(added,/:is\(\.iphone-handoff__benefit, \.iphone-handoff__reassurance\)\s*\{\s*display: none/);
});

test('two official local badges retain exact links and proportions; owning dates/cache and English-only CSS stay consistent',()=>{
 const badges=doc.querySelectorAll('img').filter(n=>n.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(badges.length,2);for(const image of badges){assert.equal(image.getAttribute('width'),'120');assert.equal(image.getAttribute('height'),'40');assert.ok(image.getAttribute('alt'));}assert.doesNotMatch(raw,/tools\.applemediaservices\.com\/api\/badges/);assert.equal(createHash('sha256').update(readFileSync(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');
 assert.match(raw,/solution-detail\.css\?v=moneyowed20261212-1/);assert.equal(renderLocaleHtml(raw,'/solutions/app-to-track-money-owed/','en'),raw);assert.match(raw,/"dateModified": "2026-12-15"/);assert.match(raw,/<time datetime="2026-12-15">December 15, 2026<\/time>/);assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/solutions\/app-to-track-money-owed\/<\/loc>\s*<lastmod>2026-12-15<\/lastmod>/);
 const css=read('styles/solution-detail.css'),before=old('styles/solution-detail.css');assert.ok(css.startsWith(before));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');for(const rule of added.matchAll(/([^{}]+)\{([^{}]*)\}/g))assert.ok(rule[1].trim().startsWith('html.money-owed-editorial-document[lang="en"]'),rule[1]);
 for(const file of ['content/site-locales.mjs','scripts/iphone-handoff.mjs','scripts/analytics.js','scripts/loan-import-entry.mjs'])assert.equal(file==='content/site-locales.mjs'?normalizeReviewedFrenchBorrowSmsSource(read(file),file):read(file),old(file));
});
