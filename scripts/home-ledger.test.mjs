import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedHomeRepaymentsSource,normalizeReviewedSplitNamesSource,normalizeReviewedHomeLedgerSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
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

test('only the reviewed repayment example, styles and both page dates differ from the deployed baseline', () => {
  const pairs = JSON.parse(read('tests/fixtures/home-repayments-reviewed-admissions.json'));
  assert.deepEqual(Object.keys(pairs).sort(), ['content/content-registry.mjs', 'index.html', 'sitemap.xml', 'solutions/app-to-track-money-owed/index.html', 'styles/landing-cleanup.css']);
  for (const [file, changes] of Object.entries(pairs)) {
    const before = execFileSync('git', ['show', '984871329276a10cd4901e6d911ff6213c99983b:' + file], {encoding: 'utf8'});
    const source = read(file);
    const restore = value => normalizeReviewedHomeRepaymentsSource(value, file);
    assert.equal(restore(source), before, file);
    assert.equal(restore(before), before);
    assert.equal(restore(Buffer.from(source)).toString(), before);
    assert.equal(normalizeReviewedSeoSource(source, file), normalizeReviewedSeoSource(before, file));
    for (const [now] of changes) {
      assert.equal(source.split(now).length, 2);
      const mid = Math.floor(now.length / 2);
      const edited = source.replace(now, () => now.slice(0, mid) + '!' + now.slice(mid));
      assert.notEqual(restore(edited), before);
      assert.notEqual(restore(source + now), before);
    }
  }
});

test('one dated balance example works without scripts and preserves the original anchors and backup', () => {
  const story = doc.querySelector('#money-story');
  assert.equal(doc.querySelectorAll('#money-story').length, 1);
  assert.equal(doc.querySelectorAll('#money-story-end').length, 1);
  assert.equal(story.getAttribute('aria-labelledby'), 'homepage-balance-example-title');
  assert.ok(story.querySelector('#homepage-balance-example-title'));
  const card = story.querySelector('.homepage-balance-example__card');
  const ledger = card.querySelector('ol');
  assert.equal(ledger.getAttribute('aria-label'), 'Mia’s loan repayments');
  assert.equal(ledger.getAttribute('role'), 'list');
  assert.deepEqual(ledger.querySelectorAll('time').map(t => [t.getAttribute('datetime'), t.textContent]), [
    ['05-04', 'May 4'], ['06-09', 'Jun 9'], ['08-22', 'Aug 22']
  ]);
  const rows = ledger.querySelectorAll('li').map(row => row.textContent.replace(/\s+/g, ' ').trim());
  assert.equal(rows.length, 3);
  assert.match(rows[0], /Start.*\$300 interest-free.*\$40 for her tickets/);
  assert.match(rows[1], /\$100 back.*\$200.*\$40.*\$240.*\$315/);
  assert.match(rows[2], /Final \$200.*paid off.*\$40 for tickets.*\$75.*\$115/);
  assert.equal(story.querySelectorAll('button').length, 0);
  assert.equal(story.querySelectorAll('a').length, 1);
  const path = '/solutions/app-to-track-money-owed/';
  const target = card.querySelector('a').getAttribute('href');
  assert.equal(target, path + '#loan-and-iou-example');
  const answer = parseStaticPage(read(path.slice(1) + 'index.html')).querySelector('#loan-and-iou-example');
  assert.ok(answer && !answer.closest('details'));
  assert.match(doc.querySelector('.lt-definitionPanel').textContent,/You Owe Me keeps a running balance and a dated payment history for each person\./);
  assert.equal(doc.querySelectorAll('[data-money-story]').length,0);
  const backup=source=>source.match(/<template id="homepage-interactive-story-backup">[\s\S]*?<\/template>/)[0];assert.equal(backup(raw),backup(old('index.html')));
});

test('loan payments can be revisited and reset without changing tickets or Sam’s balance', () => {
  const page = parseStaticPage(html);
  const story = page.querySelector('#money-story');
  const summary = story.querySelector('.balance-summary');
  assert.equal(summary.getAttribute('aria-live'), 'polite');
  assert.equal(summary.getAttribute('aria-atomic'), 'true');
  const values = () => summary.textContent.match(/\$\d+/g).map(v => Number(v.slice(1)));
  assert.deepEqual(values(), [415, 340, 300, 40, 75]);
  const source = html.split('<!-- money-story:start -->')[1].split('<!-- money-story:end -->')[0];
  const code = source.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(code, /localStorage|sessionStorage|fetch\(|data-track|gtag\(/);
  // The lightweight DOM used here implements append but not sibling insertion.
  const list = story.querySelector('ol');
  list.after = node => list.parentNode.append(node);
  runInNewContext(code, {document: page});
  const buttons = list.querySelectorAll('button');
  assert.equal(buttons.length, 3);
  assert.ok(buttons.every(b => b.type === 'button'));
  const notes = story.querySelectorAll('.balance-notes p');
  assert.equal(notes.length, 3);
  const check = index => {
    const [total, mia, loan, tickets, sam] = values();
    assert.equal(loan, 300 - [0, 100, 300][index]);
    assert.equal(tickets, 40);
    assert.equal(sam, 75);
    assert.equal(mia, loan + tickets);
    assert.equal(total, mia + sam);
    buttons.forEach((b, i) => {
      assert.equal(b.getAttribute('aria-pressed'), String(i === index));
      assert.equal(notes[i].hidden, i !== index);
    });
  };
  check(0);
  for (const index of [1, 2, 2, 0, 2, 1, 0]) {
    buttons[index].dispatchEvent({type: 'click'});
    check(index);
  }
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
  assert.match(raw,/landing-cleanup\.css\?v=home20261215-1/);
  assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/<\/loc>\s*<lastmod>2026-12-15<\/lastmod>/);
  const registry=read('content/content-registry.mjs');assert.match(registry.slice(registry.indexOf('    url: "/",'),registry.indexOf('  {\n    url: "/10-years/",')),/updated: "2026-12-15"/);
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
