import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedSplitNamesSource,normalizeReviewedHomeLedgerSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {auditAppLanguageSets,APP_ONLY_LOCALES} from './audit-app-language-support.mjs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const base='e2b19a2aafcf0b260de9121fb522352d903b52ae';
const old=file=>execFileSync('git',['show',base+':'+file],{encoding:'utf8'});
const raw=read('index.html'),html=raw.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g,''),doc=parseStaticPage(html);
const admissions=JSON.parse(read('tests/fixtures/home-ledger-reviewed-admissions.json'));
const runtime=createRequire(import.meta.url)('./app-language-support.js');

test('homepage ledger admissions reverse only unique exact fragments and expose mutations',()=>{
  assert.deepEqual(Object.keys(admissions).sort(),['index.html','styles/landing-cleanup.css','content/content-registry.mjs','sitemap.xml','llms.txt','scripts/audit-app-language-support.mjs'].sort());
  for(const [file,pairs] of Object.entries(admissions)){
    const current=normalizeReviewedSplitNamesSource(read(file),file),previous=old(file);let restored=current;
    for(const [now,before] of pairs){
      assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);
    }
    assert.equal(restored,previous,file);
    assert.equal(normalizeReviewedHomeLedgerSource(current,file),previous,file);
    assert.equal(normalizeReviewedHomeLedgerSource(previous,file),previous,file+': parent stability');
    assert.equal(normalizeReviewedHomeLedgerSource(normalizeReviewedHomeLedgerSource(current,file),file),previous,file+': idempotence');
    assert.equal(normalizeReviewedHomeLedgerSource(Buffer.from(current),file).toString(),previous,file+': Buffer');
    assert.equal(normalizeReviewedHomeLedgerSource(current,'unknown/'+file),current,file+': wrong path');
    assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(previous,file),file+': full chain');
    for(const [now] of pairs){
      for(const position of [0,Math.floor(now.length/2),now.length]){
        const mutated=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));
        assert.notEqual(normalizeReviewedHomeLedgerSource(mutated,file),previous,file);
        assert.notEqual(normalizeReviewedSeoSource(mutated,file),normalizeReviewedSeoSource(previous,file),file);
      }
      assert.notEqual(normalizeReviewedHomeLedgerSource(current+now,file),previous,file+': duplicate');
    }
  }
});

test('raw homepage supplies a semantic, exact dated ledger and clear preserved balance',()=>{
  const card=doc.querySelector('.homepage-balance-example__card'),ledger=card.querySelector('ol.homepage-balance-example__ledger');
  assert.equal(ledger.getAttribute('aria-label'),'Example transaction history');assert.equal(ledger.getAttribute('role'),'list');
  const rows=ledger.querySelectorAll('li');assert.equal(rows.length,4);
  assert.deepEqual(rows.map(row=>row.children.map(node=>node.textContent)),[
    ['May 4','You covered a bill','$300'],['Jun 9','Alex paid back','$100'],['Jul 10','You covered groceries','$40'],['Aug 22','Alex paid back','$80']
  ]);
  assert.deepEqual(rows.filter(row=>row.className.includes('__repayment')).map(row=>row.children[1].textContent),['Alex paid back','Alex paid back']);
  for(const text of ['Example balance','May → August','$160','Alex owes you','$340 covered · $180 repaid'])assert.ok(card.textContent.includes(text));
  assert.match(doc.querySelector('.lt-definitionPanel').textContent,/You Owe Me keeps a running balance and a dated payment history for each person\./);
  assert.equal(doc.querySelectorAll('[data-money-story]').length,0);
  const backup=source=>source.match(/<template id="homepage-interactive-story-backup">[\s\S]*?<\/template>/)[0];assert.equal(backup(raw),backup(old('index.html')));
});

test('raw homepage app supports twelve languages while website and runtime language surfaces stay exact',()=>{
  assert.equal(doc.querySelector('.homepage-definition-trust').textContent,'Available in 12 languages.');
  const faq=doc.querySelectorAll('.lt-faqList article').find(node=>node.textContent.includes('What languages'));
  const website='The full website is available in English, with selected pages also available in Spanish, German, Arabic, French, Japanese, Portuguese, Italian, Polish and Korean.';
  assert.equal(faq.querySelector('p').textContent,'You Owe Me supports Arabic, English, French, German, Italian, Japanese, Korean, Polish, Portuguese, Simplified Chinese, Spanish and Traditional Chinese. '+website);
  const graph=JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const app=graph.find(node=>node['@type']==='SoftwareApplication');
  assert.deepEqual(app.inLanguage,['en','ar','fr','de','it','ja','ko','pl','pt','es','zh-Hans','zh-Hant']);
  assert.equal(graph.find(node=>node['@type']==='WebSite').inLanguage,'en');
  assert.ok(read('llms.txt').includes('The '+faq.querySelector('p').textContent.replace(/^You Owe Me supports/,'You Owe Me app supports')));
  const registry=read('content/content-registry.mjs');const home=registry.slice(registry.indexOf('    url: "/",'),registry.indexOf('  {\n    url: "/10-years/",'));assert.match(home,/"twelve-languages"/);assert.doesNotMatch(home,/"ten-languages"/);
  const attrs=node=>Object.fromEntries([...node.attributes]);
  assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parseStaticPage(old('index.html')).querySelectorAll('link[rel="alternate"]').map(attrs));
  for(const file of ['scripts/app-language-support.js','content/site-locales.mjs'])assert.equal(normalizeReviewedSplitNamesSource(read(file),file),old(file));
  assert.deepEqual(auditAppLanguageSets(runtime.SUPPORTED_APP_LOCALES,app.inLanguage),[]);
});

test('language audit requires exactly the two additional app-only locales without weakening drift guards',()=>{
  const browser=[...runtime.SUPPORTED_APP_LOCALES],app=[...browser,...APP_ONLY_LOCALES];
  assert.deepEqual(APP_ONLY_LOCALES,['zh-Hans','zh-Hant']);
  assert.deepEqual(auditAppLanguageSets(browser,app),[]);
  for(const bad of [app.slice(0,-1),[...app,'ru'],[...app,'zh-Hans'],app.filter(locale=>locale!=='fr')])assert.ok(auditAppLanguageSets(browser,bad).length);
  assert.ok(auditAppLanguageSets([...browser,'en'],app).some(error=>error.includes('runtime locale list contains duplicates')));
  assert.ok(auditAppLanguageSets([...browser,'zh-Hans'],app).some(error=>error.includes('app-only Chinese locales')));
});

test('only homepage lastmod and stylesheet cache token advance; image bytes remain untouched',()=>{
  assert.match(raw,/landing-cleanup\.css\?v=home20261212-1/);
  assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
  const registry=read('content/content-registry.mjs');assert.match(registry.slice(registry.indexOf('    url: "/",'),registry.indexOf('  {\n    url: "/10-years/",')),/updated: "2026-12-12"/);
  const previousCss=old('styles/landing-cleanup.css');assert.ok(read('styles/landing-cleanup.css').startsWith(previousCss));
  for(const img of doc.querySelectorAll('.homepage-preview-link img')){
    const file=img.getAttribute('src').replace(/^\.\//,'');
    assert.deepEqual(readFileSync(new URL('../'+file,import.meta.url)),execFileSync('git',['show',base+':'+file],{maxBuffer:10*1024*1024}));
  }
});


test('three active Store badges use the existing identical local asset with explicit dimensions',()=>{
  const badges=doc.querySelectorAll('img').filter(node=>node.getAttribute('src')==='/images/shared/app-store/download-on-the-app-store-black.svg');
  assert.equal(badges.length,3);
  for(const badge of badges){assert.equal(badge.getAttribute('width'),'120');assert.equal(badge.getAttribute('height'),'40');assert.ok(badge.getAttribute('alt'));assert.match(badge.closest('a').getAttribute('href'),/^https:\/\/apps\.apple\.com\//);}
  assert.doesNotMatch(html,/tools\.applemediaservices\.com\/api\/badges/);
  const asset=readFileSync(new URL('../images/shared/app-store/download-on-the-app-store-black.svg',import.meta.url));
  assert.equal(createHash('sha256').update(asset).digest('hex'),'a26fc5b38380272c92e9019a2eb8b45542a66814b3e2b203772db8904b9fb99f');
});
