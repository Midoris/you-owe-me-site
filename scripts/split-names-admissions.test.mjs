import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedMoneyOwedClaritySource,normalizeReviewedSplitNamesSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const base='f357375b3e175131a8cf9b145e9fa28476da4356';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const admissions=JSON.parse(read('tests/fixtures/split-names-reviewed-admissions.json'));
const page=read('tools/split-expense-calculator/index.html'),doc=parseStaticPage(page);

test('split-names reviewed inverses remain unique, path-bound, byte-exact and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),['scripts/split-expense-calculator.js','tools/split-expense-calculator/index.html','styles/split-expense-calculator.css','content/content-registry.mjs','sitemap.xml','content/site-locales.mjs','assets/css/noscript.css'].sort());
 for(const[file,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedMoneyOwedClaritySource(read(file),file),parent=old(file);let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedSplitNamesSource(current,file),parent,file);assert.equal(normalizeReviewedSplitNamesSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedSplitNamesSource(normalizeReviewedSplitNamesSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedSplitNamesSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedSplitNamesSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full chain');
  for(const[now]of pairs){for(const position of [0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedSplitNamesSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),normalizeReviewedSeoSource(parent,file),file);}assert.notEqual(normalizeReviewedSplitNamesSource(current+now,file),parent,file+': duplicate');}
 }
});

test('raw English copy, original search identity and two local Store badges match the approved scope',()=>{
 const parent=parseStaticPage(old('tools/split-expense-calculator/index.html'));
 for(const selector of ['title','h1'])assert.equal(doc.querySelector(selector).textContent,parent.querySelector(selector).textContent);
 assert.equal(doc.querySelector('.calculator-hero .privacy-note').textContent,'No account needed. Copy or share the result.');
 assert.equal(doc.querySelector('[data-people-summary]').textContent,'People (3): edit or remove');
 assert.equal(doc.querySelector('[data-result-app-title]').textContent,'Getting paid back in parts?');
 assert.equal(doc.querySelector('[data-result-app-message]').textContent,'Enter what’s owed in You Owe Me. Record each payment to see what’s left. Only you need the app.');
 assert.match(page,/<strong>Net balance = amount paid − share of expenses\.<\/strong> A positive balance means you get money back\. A negative balance means you owe the difference\. The calculator suggests who pays whom\. It doesn’t send money or track later repayments\./);
 const badges=doc.querySelectorAll('img').filter(node=>node.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');assert.equal(badges.length,2);for(const img of badges){assert.equal(img.getAttribute('width'),'120');assert.equal(img.getAttribute('height'),'40');assert.ok(img.getAttribute('alt'));}
 assert.doesNotMatch(page,/tools\.applemediaservices\.com\/api\/badges/);assert.equal(createHash('sha256').update(readFileSync(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url))).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');
 assert.match(page,/split-expense-calculator\.js\?v=split20261212-1/);assert.match(page,/split-expense-calculator\.css\?v=split20261212-1/);assert.match(page,/"dateModified": "2026-12-12"/);assert.match(page,/<time datetime="2026-12-12">December 12, 2026<\/time>/);
 const attrs=node=>Object.fromEntries([...node.attributes]);assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parent.querySelectorAll('link[rel="alternate"]').map(attrs));assert.deepEqual(doc.querySelectorAll('a[href]').map(attrs),parent.querySelectorAll('a[href]').map(attrs),'no new or changed destinations or tracking');
});

test('only English phone CSS is appended; original models and transfer contract stay byte-exact',()=>{
 const file='styles/split-expense-calculator.css',css=read(file),before=old(file);assert.ok(css.startsWith(before));const appended=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');
 for(const rule of appended.matchAll(/([^{}]+)\{([^{}]*)\}/g))assert.ok(rule[1].trim().startsWith('html[lang="en"] body.calculator-page'),rule[1]);
 assert.match(appended,/grid-template-columns: max-content minmax\(0, 6\.5rem\)/);assert.match(appended,/\.people-disclosure\[open\]/);assert.match(appended,/\.split-maintenance-separator\s*\{\s*display: none/);
 for(const file of ['scripts/tool-transfer.js','scripts/split-expense-locale.js','tests/tool-transfer.test.cjs','tests/fixtures/tool-transfer-fixtures.json'])assert.equal(read(file),old(file),file);
});


test('shared no-JS fallback drops only the dead import and all 149 consumers already load the correct Font Awesome file',()=>{
 const file='assets/css/noscript.css',before=execFileSync('git',['show',base+':'+file]),removed=Buffer.from('@import url(font-awesome.min.css);\n'),current=readFileSync(new URL('../'+file,import.meta.url));assert.deepEqual(before.subarray(0,removed.length),removed);assert.deepEqual(current,before.subarray(removed.length),'every remaining byte and mixed newline is preserved');
 const files=[];const walk=dir=>{for(const entry of readdirSync(new URL('../'+dir,import.meta.url),{withFileTypes:true})){if(entry.name==='.git')continue;const file=dir+entry.name;if(entry.isDirectory())walk(file+'/');else if(file.endsWith('.html'))files.push(file);}};walk('');const consumers=files.filter(file=>read(file).includes('noscript.css'));assert.equal(consumers.length,149);for(const file of consumers)assert.ok(read(file).includes('fontawesome-all.min.css'),file);
});
