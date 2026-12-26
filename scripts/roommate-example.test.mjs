import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {inverse as restoreRoommatesTop10Source} from "../tests/helpers/reviewed-roommates-top10.mjs";
import {normalizeReviewedRoommateTemplateReaderSource} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
import {normalizeReviewedFrenchBorrowSmsSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedPoliteNoRepliesSource,normalizeReviewedRoommateExampleSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
const read=file=>normalizeReviewedRoommateTemplateReaderSource(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file);
const base='015b781ecc3b90a82268f2253eeb64ca75a7dfbf';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const file='tools/roommate-expense-tracker-template/index.html',raw=read(file),doc=parseStaticPage(raw),parent=parseStaticPage(old(file)),attrs=n=>Object.fromEntries([...n.attributes]);
const admissions=JSON.parse(read('tests/fixtures/roommate-example-reviewed-admissions.json'));
const faq='Yes. For $1,800 rent split 50%, 30% and 20%, choose Custom agreed shares. Mark all three roommates Yes under Included? and enter 900, 540 and 360 as amounts. Check that the row says Ready.';

test('roommate-example exact inverses remain unique, parent-safe, idempotent, path-bound and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'styles/roommate-expense-tracker-template.css','content/content-registry.mjs','sitemap.xml'].sort());
 for(const[file,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedPoliteNoRepliesSource(read(file),file),parent=old(file);let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedRoommateExampleSource(current,file),parent,file);assert.equal(normalizeReviewedRoommateExampleSource(parent,file),parent,file+': parent');assert.equal(normalizeReviewedRoommateExampleSource(normalizeReviewedRoommateExampleSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedRoommateExampleSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedRoommateExampleSource(current,'unknown/'+file),current,file+': path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': chain');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedRoommateExampleSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),normalizeReviewedSeoSource(parent,file),file);}assert.notEqual(normalizeReviewedRoommateExampleSource(current+now,file),parent,file+': duplicate');}
 }
});

test('raw hero keeps search identity, all existing destinations and native preview geometry while linking to the real example',()=>{
 const hero=doc.querySelector('.roommate-template-hero');assert.equal(hero.querySelector('.lt-heroBody').textContent,'Split rent, utilities and groceries in one spreadsheet. Track who paid, record repayments and see who still owes whom.');assert.equal(hero.querySelector('.lt-heroSupport').textContent,'For 2–6 roommates. Split each bill equally or enter agreed amounts.');
 const links=hero.querySelectorAll('a.roommate-template-preview-link');assert.equal(links.length,1);const link=links[0];assert.equal(link.getAttribute('href'),'#example-title');assert.equal(link.querySelector('span').textContent,'See how a $200 repayment changes the balances');assert.equal(link.querySelectorAll('img').length,1);assert.deepEqual(attrs(link.querySelector('img')),attrs(parent.querySelector('.roommate-template-hero-visual img')));for(const key of ['target','download','tabindex'])assert.equal(link.hasAttribute(key),false);assert.equal([...link.attributes].some(([key])=>key.startsWith('data-')),false);assert.equal(doc.querySelectorAll('#example-title').length,1);const example=doc.querySelector('#example-title').closest('section');assert.equal(example.querySelectorAll('table').length,2);assert.ok(example.textContent.includes('$200'));
 for(const selector of ['title','h1'])assert.equal(doc.querySelector(selector).textContent,parent.querySelector(selector).textContent);assert.deepEqual(doc.querySelectorAll('meta').map(attrs),parent.querySelectorAll('meta').map(attrs));assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parent.querySelectorAll('link[rel="alternate"]').map(attrs));assert.deepEqual(doc.querySelectorAll('a[href]').filter(n=>n!==link).map(attrs),parent.querySelectorAll('a[href]').map(attrs));assert.deepEqual(doc.querySelectorAll('[id]').map(attrs),parent.querySelectorAll('[id]').map(attrs));
});

test('raw settle-up explains Alex math while all tables, opening signs, zero case and action targets stay exact',()=>{
 const result=doc.querySelector('.roommate-template-result');assert.equal(result.querySelector('.roommate-template-result-main').textContent,'Alex pays Maya $400. Sam pays Maya $540.');assert.ok(result.textContent.includes('Alex’s $660 share minus the $60 internet bill he paid and the $200 he sent Maya leaves $400 to pay.'));assert.equal(660-60-200,400);
 const tables=d=>d.querySelectorAll('table').map(n=>{const headers=n.querySelectorAll('thead th').map(c=>c.textContent);return{attrs:attrs(n),rows:n.querySelectorAll('tbody tr').map(r=>Object.fromEntries(r.children.map((c,i)=>[headers[i],c.textContent])))};});assert.deepEqual(tables(doc),tables(parent),'all fields retain their semantic values after moving only the worked table columns');const worked=doc.querySelector('#example-title').closest('section').querySelectorAll('table');assert.deepEqual(worked[0].querySelectorAll('thead th').map(n=>n.textContent),['Entry','Amount','Paid by / From','Included roommates','Agreed share']);assert.deepEqual(worked[1].querySelectorAll('thead th').map(n=>n.textContent),['Roommate','Current position','Paid toward expenses','Assigned share','Repayments']);assert.deepEqual(worked.map(t=>t.querySelector('caption').textContent),['Bills and repayment','After Alex paid Maya $200']);const example=doc.querySelector('#example-title').closest('section');assert.ok(example.textContent.includes('If both suggested transfers are made and recorded, everyone starts the next period at zero.'));assert.ok(example.textContent.includes('Maya should receive $940, Alex owes $400, and Sam owes $540'));assert.deepEqual(example.querySelectorAll('code').map(n=>n.textContent),parent.querySelector('#example-title').closest('section').querySelectorAll('code').map(n=>n.textContent));assert.ok(example.textContent.includes('Maya should receive $910, Alex owes $340, and Sam owes $570'));
 const product=doc.querySelector('.roommate-template-product');assert.equal(product.children.filter(n=>n.tagName==='p')[1].textContent,'If you’re Maya and everyone agrees to the $400 and $540 transfers above, record what Alex and Sam each owe you in You Owe Me on iPhone or iPad. Add repayments as they arrive. Leave out the bills already counted in those balances.');for(const selector of ['.roommate-template-boundary','.roommate-template-app-note'])assert.equal(product.querySelector(selector).textContent,parent.querySelector('.roommate-template-product').querySelector(selector).textContent.replace(' Free download · In-app purchases available.',''));
});

test('raw unequal-shares FAQ matches visible instructions and changes only its accepted schema answer and owning date',()=>{
 const answer=doc.querySelectorAll('.roommate-template-faq-list details').find(n=>n.querySelector('summary').textContent==='Does the template support unequal shares?');assert.equal(answer.querySelector('p').textContent,faq);const schemas=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));const expected=schemas(old(file)),current=schemas(raw);const graph=expected.flatMap(n=>n['@graph']||[n]);graph.find(n=>n['@type']==='WebPage').dateModified='2026-12-12';graph.find(n=>n['@type']==='FAQPage').mainEntity.find(n=>n.name==='Does the template support unequal shares?').acceptedAnswer.text=faq;assert.deepEqual(current,expected);
});

test('workbook, CSV, builder, validations, copy runtime and all measurement hooks retain exact existing bytes',()=>{
 for(const file of ['downloads/roommate-expense-tracker-template.xlsx','downloads/roommate-expense-tracker-template.csv','scripts/build-roommate-expense-tracker-workbook.mjs','scripts/validate-roommate-expense-tracker-integration.mjs','scripts/roommate-expense-tracker-template.js','scripts/analytics.js','content/site-locales.mjs'])assert.deepEqual(normalizeReviewedFrenchBorrowSmsSource(readStoreAgeParent(new URL('../'+file,import.meta.url)),file),execFileSync('git',['show',base+':'+file],{maxBuffer:10*1024*1024}),file);
 assert.deepEqual(doc.querySelectorAll('script[src]').map(attrs),parent.querySelectorAll('script[src]').map(attrs));for(const hook of ['data-track-location','data-track-event','data-cta-location','data-step-analytics-id','data-copy-target','data-iphone-handoff','data-iphone-handoff-qr'])assert.deepEqual(doc.querySelectorAll('['+hook+']').map(attrs).map(n=>{const{src,...rest}=n;return rest;}),parent.querySelectorAll('['+hook+']').map(attrs).map(n=>{const{src,...rest}=n;return rest;}));
});

test('three official local badges, scoped CSS and owning date/cache retain ordinary mobile and no-JS availability',()=>{
 const badges=doc.querySelectorAll('img').filter(n=>n.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(badges.length,3);for(const image of badges){assert.equal(image.getAttribute('width'),'120');assert.equal(image.getAttribute('height'),'40');}assert.equal(createHash('sha256').update(readStoreAgeParent(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');assert.doesNotMatch(raw,/tools\.applemediaservices\.com\/api\/badges/);
 const f='styles/roommate-expense-tracker-template.css',css=read(f),before=old(f);assert.ok(css.startsWith(before));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');for(const rule of added.matchAll(/([^{}]+)\{([^{}]*)\}/g))for(const selector of rule[1].split(/,\s*\n/))assert.ok(selector.trim().startsWith('html.roommate-editorial-document[lang="en"] body.roommate-template-page'),selector);assert.match(added,/min-height: 44px/);assert.match(added,/outline: 3px solid #355428/);assert.match(added,/scroll-margin-top: 5rem/);assert.match(added,/section\[aria-labelledby="example-title"\][^{]+table\s*\{\s*table-layout: fixed;/);assert.match(added,/position: sticky;\s*left: 0/);assert.match(added,/width: 96px/);assert.match(added,/width: calc\(200% - 96px\);\s*min-width: 0/);assert.match(added,/width: calc\(400% - 288px\)/);assert.match(added,/@container \(min-width: 544px\)/);assert.match(added,/scroll-snap-type: x proximity;\s*scroll-padding-left: 96px/);assert.match(added,/thead th:not\(:first-child\)\s*\{\s*scroll-snap-align: start/);assert.doesNotMatch(added,/:nth-child\((?:2|n\+3)\)\s*\{[^}]*width:/);assert.match(added,/text-transform: none;\s*letter-spacing: normal;\s*overflow-wrap: normal/);assert.match(added,/tbody tr:nth-child\(odd\) > \*\s*\{\s*background: #fff/);assert.match(added,/tbody tr:nth-child\(even\) > \*\s*\{\s*background: #f8fafc/);assert.match(added,/\.lt-appStoreBtn\s*\{\s*width: min\(250px, 100%\);\s*height: auto/);assert.match(raw,/roommate-expense-tracker-template\.css\?v=roommate20261212-1/);assert.equal(renderLocaleHtml(raw,'/tools/roommate-expense-tracker-template/','en'),raw);assert.match(raw,/<time datetime="2026-12-12">Updated December 12, 2026<\/time>/);assert.equal(contentRegistry.find(n=>n.url==='/tools/roommate-expense-tracker-template/').updated,'2026-12-12');assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/tools\/roommate-expense-tracker-template\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
});

// Real active034 markup is checked independently of the historical inverse.
import {assertActiveRoommateTemplateReader,roommateTemplateReaderReview,roommateTemplateReaderFragments} from '../tests/helpers/reviewed-roommate-template-reader.mjs';
// Exercise the historical034 layer after the exact signed top10 inverse;
// roommates-top10-editorial.test.mjs checks present raw markup and calculation.
const reader034Raw=restoreRoommatesTop10Source(readStoreAgeParent(new URL('../'+file,import.meta.url),'utf8'),file);
const reader034Base=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'});
const reader034Css=readStoreAgeParent(new URL('../'+roommateTemplateReaderReview.cssFile,import.meta.url),'utf8');
const reader034Controller=readStoreAgeParent(new URL('../'+roommateTemplateReaderReview.controllerFile,import.meta.url),'utf8');
test('034 active reader retains all original text, SEO, five complete tables, URLs, download parameters, QR, noJS and inert backup',()=>{
 assertActiveRoommateTemplateReader(reader034Raw,reader034Base,reader034Css,reader034Controller);
});
test('034 reader inverse is exact9f, narrowly path-bound, unique, idempotent and Buffer-safe without cloning table text',()=>{
 assert.equal(roommateTemplateReaderFragments.length,9);
 assert.equal(normalizeReviewedRoommateTemplateReaderSource(reader034Raw,file),reader034Base);
 assert.deepEqual(normalizeReviewedRoommateTemplateReaderSource(Buffer.from(reader034Raw),file),Buffer.from(reader034Base));
 assert.equal(normalizeReviewedRoommateTemplateReaderSource(reader034Base,file),reader034Base);
 assert.equal(normalizeReviewedRoommateTemplateReaderSource(normalizeReviewedRoommateTemplateReaderSource(reader034Raw,file),file),reader034Base);
 assert.equal(normalizeReviewedRoommateTemplateReaderSource(reader034Raw,'unreviewed/'+file),reader034Raw);
 assert.equal(normalizeReviewedRoommateTemplateReaderSource(reader034Css,roommateTemplateReaderReview.cssFile),reader034Css);
 const binary=Buffer.from([255,0,127]);assert.equal(normalizeReviewedRoommateTemplateReaderSource(binary,'unreviewed.bin'),binary);
 for(const[now,before]of roommateTemplateReaderFragments){assert.equal(reader034Raw.split(now).length,2);assert.equal(reader034Base.split(before).length,2)}
});
test('034 actual reader rejects every table cell mutation, shell duplication, bad header/ARIA/URL/tracking/QR/SEO and CSS/controller drift',()=>{
 let rejected=0;
 const reject=source=>{assert.notEqual(source,reader034Raw);assert.equal(normalizeReviewedRoommateTemplateReaderSource(source,file),source);assert.notEqual(normalizeReviewedRoommateTemplateReaderSource(source,file),reader034Base);assert.throws(()=>assertActiveRoommateTemplateReader(source,reader034Base,reader034Css,reader034Controller));rejected++};
 for(const[now]of roommateTemplateReaderFragments){for(const pos of[0,Math.floor(now.length/2),now.length])reject(reader034Raw.replace(now,()=>now.slice(0,pos)+'UNREVIEWED'+now.slice(pos)));reject(reader034Raw+now)}
 for(const match of reader034Raw.matchAll(/<(?:td|th)\b[^>]*>[^<]*<\/(?:td|th)>/g)){const index=match.index+match[0].indexOf('>')+1;reject(reader034Raw.slice(0,index)+'UNREVIEWED'+reader034Raw.slice(index))}
 for(const token of ['id="rr-table-1"','headers="rr-t1-c2 rr-t1-r1"','data-label="Paid by / From"','scope="col"','role="table"','tabindex="0"','data-copy-target="roommate-summary-message"','aria-live="polite"','id="roommate-interactive-story-backup"','download="roommate-expense-tracker-template.xlsx"','?v=editorial20261130-5','/1KZc83lodHIoj59chDqy2cgADRiScW4FrPBRwatUrekQ/copy','roommate_expense_spreadsheet_hero_excel_download','data-step-analytics-id="','/images/shared/iphone-handoff/roommate.png','data-iphone-handoff-replaces="roommate-template-product-download"','<meta name="description"','"dateModified": "2026-12-12"','hreflang="ar"','roommate-expense-tracker-template.js?v=roommate20261207-1']){assert.ok(reader034Raw.includes(token),token);reject(reader034Raw.replace(token,token+'UNREVIEWED'))}
 for(const token of ['scroll-snap-type:x proximity','scroll-padding-left:96px','position:sticky;left:0','width:calc(400cqw - 288px)','#rr-table-3{width:100%;min-width:0}','prefers-reduced-motion:reduce','[hidden]','focus-within']){assert.ok(reader034Css.includes(token),token);assert.throws(()=>assertActiveRoommateTemplateReader(reader034Raw,reader034Base,reader034Css.replace(token,token+'UNREVIEWED'),reader034Controller));rejected++}
 assert.throws(()=>assertActiveRoommateTemplateReader(reader034Raw,reader034Base,reader034Css,reader034Controller+'\n//UNREVIEWED'));rejected++;
 assert.ok(rejected>150,'all actual table cells plus shell/style/controller mutations');
});
