import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedScreensSource,normalizeReviewedHomeRepaymentsSource,normalizeReviewedSplitNamesSource,normalizeReviewedHomeLedgerSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {auditAppLanguageSets,APP_ONLY_LOCALES} from './audit-app-language-support.mjs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const read=file=>normalizeReviewedScreensSource(readFileSync(new URL('../'+file,import.meta.url),'utf8'), file);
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

test('one personal balance example works without scripts and preserves the original anchors and backup', () => {
  const story = doc.querySelector('#money-story');
  assert.equal(doc.querySelectorAll('#money-story').length, 1);
  assert.equal(doc.querySelectorAll('#money-story-end').length, 1);
  assert.equal(story.getAttribute('aria-labelledby'), 'homepage-balance-example-title');
  assert.ok(story.querySelector('#homepage-balance-example-title'));
  const card = story.querySelector('.homepage-balance-example__card');
  assert.equal(card.querySelector('h2').textContent, 'Mia owes you');
  assert.equal(card.querySelector('.balance-total').textContent, '$340');
  assert.equal(card.querySelector('[data-loan]').textContent, 'You lent her $300 for a laptop.');
  assert.equal(card.querySelector('[data-ticket]').textContent, 'You paid $40 for her concert ticket.');
  assert.match(card.querySelector('h3').textContent, /partial repayments/);
  assert.equal(card.querySelector('p').textContent, 'After Mia repays $100 on the loan, she owes you $240. When she repays the last $200 on the loan, only the $40 ticket remains.');
  assert.doesNotMatch(card.textContent, /Sam|Start|May 4|Jun 9|Aug 22/);
  assert.equal(card.querySelector('a').textContent, 'See a sample payment history');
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

test('loan and ticket repayments work in every order, with announced totals, keyboard focus and reset', () => {
  const page = parseStaticPage(html);
  const story = page.querySelector('#money-story');
  const summary = story.querySelector('.balance-summary');
  assert.equal(summary.getAttribute('aria-live'), 'polite');
  assert.equal(summary.getAttribute('aria-atomic'), 'true');
  const source = html.split('<!-- money-story:start -->')[1].split('<!-- money-story:end -->')[0];
  const code = source.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(code, /localStorage|sessionStorage|fetch\(|data-track|gtag\(/);
  assert.match(code, /prefers-reduced-motion: reduce/);

  // Supply the two browser methods missing from the static DOM fixture.
  const fallback = story.querySelector('p');
  fallback.replaceWith = node => {
    const parent = fallback.parentNode;
    const index = parent.children.indexOf(fallback);
    parent.children.splice(index, 1, node);
    node.parentNode = parent;
  };
  const create = page.createElement;
  page.createElement = tag => {
    const node = create(tag);
    node.focus = () => { page.activeElement = node; };
    return node;
  };
  runInNewContext(code, {document: page});
  assert.equal(story.querySelector('p'), null);
  const buttons = story.querySelectorAll('button');
  assert.equal(buttons.length, 3);
  assert.ok(buttons.every(b => b.type === 'button'));
  const [payLoan, payTicket, reset] = buttons;
  const visible = node => {
    const labels = node.children.filter(child => !child.hidden);
    assert.equal(labels.length, 1);
    return labels[0].textContent;
  };
  const check = (loan, ticket) => {
    assert.equal(summary.querySelector('.balance-total').textContent, '$' + (loan + ticket));
    assert.equal(visible(summary.querySelector('[data-loan]')), {
      300: 'You lent her $300 for a laptop.',
      200: '$100 repaid. $200 left on the loan.',
      0: 'Mia repaid the full $300 loan.'
    }[loan]);
    assert.equal(visible(summary.querySelector('[data-ticket]')), ticket
      ? 'You paid $40 for her concert ticket.' : 'Mia paid you $40 for her ticket.');
    assert.equal(visible(payLoan), loan === 300 ? '$100 on the loan' : loan ? '$200 on the loan' : '✓ Loan settled');
    assert.equal(visible(payTicket), ticket ? '$40 for the ticket' : '✓ Ticket settled');
    assert.deepEqual(buttons.map(b => b.disabled), [!loan, !ticket, loan + ticket === 340]);
    assert.equal(visible(story.querySelector('h3')) === 'All paid back', loan + ticket === 0);
  };
  check(300, 40);
  for (const sequence of ['LLT', 'TLL', 'LTL', 'L', 'T', 'LL', 'TL']) {
    let loan = 300, ticket = 40;
    for (const key of sequence + 'R') {
      const button = {L: payLoan, T: payTicket, R: reset}[key];
      assert.equal(button.disabled, false);
      button.focus();
      button.dispatchEvent({type: 'click'});
      if (key === 'L') loan -= loan === 300 ? 100 : 200;
      if (key === 'T') ticket = 0;
      if (key === 'R') { loan = 300; ticket = 40; }
      check(loan, ticket);
      assert.equal(page.activeElement, loan ? payLoan : ticket ? payTicket : reset);
    }
  }
});

test('raw homepage app supports twelve languages while website and runtime language surfaces stay exact',()=>{
  assert.equal(doc.querySelector('.lt-hero .homepage-hero-pricing'), null);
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
  assert.match(raw,/landing-cleanup\.css\?v=home20261215-3/);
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
