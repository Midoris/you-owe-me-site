import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import {normalizeReviewedMoneyOwedAcquisitionSource,normalizeReviewedKeepTrackEditorialSource,normalizeReviewedSpanishMoneyOwedAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedFamilyHelpEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {siteLocales,completedCounterparts} from '../content/site-locales.mjs';
import {renderBestNextStep} from './best-next-step-component.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
const base='1388b4f974aeab282889138f29b2b26de9c8fd6a',file='solutions/app-to-track-money-owed/index.html',route='/solutions/app-to-track-money-owed/';
const read=f=>readStoreAgeParent(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedMoneyOwedAcquisitionSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const block=(html,name)=>html.match(new RegExp('<!-- '+name+':start -->[\\s\\S]*?<!-- '+name+':end -->'))?.[0];
const approvedReaderSource=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8'}),approvedReader=parseStaticPage(approvedReaderSource);
const navStoreUrl='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=0ad25f49-9026-4d8b-99ea-9581a98702db&pt=117888502&ct=website_cta&mt=8';
function assertReaderAnchors(source){
 const page=parseStaticPage(source),nav=page.querySelector('#nav'),brand=nav.querySelector('.identity'),get=nav.querySelector('.get'),legacyHome=approvedReader.querySelector('#nav').querySelectorAll('a[href]').find(n=>n.getAttribute('href')==='/');
 assert.equal(nav.querySelectorAll('.identity').length,1);assert.equal(nav.querySelectorAll('.get').length,1);
 assert.deepEqual(attrs(brand),{class:'identity',href:'/'});assert.deepEqual(attrs(get),{class:'get',href:navStoreUrl,'data-cta-location':'navigation'});
 assert.equal(brand.parentNode,nav);assert.equal(get.parentNode.parentNode,nav);assert.equal(page.querySelector('#navigation').parentNode,nav);
 assert.equal(nav.querySelectorAll('a[href="/"]').length,1);assert.equal(page.querySelector('#navigation').querySelectorAll('a[href="/"]').length,0);
 assert.equal(page.querySelectorAll('a[href]').length,approvedReader.querySelectorAll('a[href]').length-1+2);
 assert.deepEqual(page.querySelectorAll('a[href]').filter(n=>n!==brand&&n!==get).map(attrs),approvedReader.querySelectorAll('a[href]').filter(n=>n!==legacyHome).map(attrs));
 const ids=page.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);assert.deepEqual(ids.filter(id=>id!=='navigation'),approvedReader.querySelectorAll('[id]').map(n=>n.id));
 for(const n of approvedReader.querySelectorAll('[id]'))assert.ok(page.querySelector('[id="'+n.id+'"]'),n.id);
 assert.deepEqual(attrs(page.querySelector('#navigation')),{class:'links',id:'navigation'});assert.equal(page.querySelector('#navigation').tagName,'ul');
 assert.deepEqual(attrs(page.querySelector('button.menu')),{class:'menu',type:'button','aria-controls':'navigation','aria-label':'Open menu','aria-expanded':'false'});
}
function assertReaderStore(source){
 const page=parseStaticPage(source),stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com')),get=page.querySelector('#nav .get');
 assert.equal(stores(approvedReader).length,4);assert.equal(stores(page).length,5);assert.deepEqual(attrs(get),{class:'get',href:navStoreUrl,'data-cta-location':'navigation'});
 assert.deepEqual(stores(page).filter(n=>n!==get).map(attrs),stores(approvedReader).map(attrs));
 assert.deepEqual(stores(page).filter(n=>n!==get).flatMap(n=>n.querySelectorAll('img').map(attrs)),stores(approvedReader).flatMap(n=>n.querySelectorAll('img').map(attrs)));
 assert.deepEqual(attrs(page.querySelector('.lt-detailHeroVisual img')),attrs(approvedReader.querySelector('.lt-detailHeroVisual img')));
 for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(page.querySelectorAll(selector).map(attrs),approvedReader.querySelectorAll(selector).map(attrs));
 assert.equal(page.querySelectorAll('[data-iphone-handoff]').length,1);assert.equal(page.querySelectorAll('[data-iphone-handoff-qr]').length,1);
}
test('money-owed exact search head and eleven alternates change only zoom, date and authored CSS query',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];const expected=head(previous).replace(', user-scalable=no','').replace('"dateModified": "2026-10-30"','"dateModified": "2026-11-30"').replace('solution-detail.css?v=money-owed-copy20261025','solution-detail.css?v=editorial20261130-8');assert.equal(head(current),expected);
 assert.equal(after.querySelectorAll('link[rel="alternate"]').length,11);assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs),before.querySelectorAll('link[rel="alternate"]').map(attrs));assert.equal(renderLocaleHtml(current,route,'en'),current);
 assert.ok(after.querySelector('html').className.split(/\s+/).includes('money-owed-editorial-document'));
});
test('all approved anchors and IDs remain, with exactly two reader nav anchors replacing the Home list link',()=>{
 assert.equal(before.querySelectorAll('a[href]').length,100);const source=read(file);assertReaderAnchors(source);
 const get=source.match(/<a class="get"[\s\S]*?<\/a>/)[0];
 for(const changed of[source.replace(get,get+get),source.replace('class="identity" href="/"','class="identity" href="/wrong/"'),source.replace('data-cta-location="navigation"','data-cta-location="wrong"'),source.replace('id="money-owed-first-minute-title"','id="lost-first-minute"'),source.replace('id="navigation"','id="wrong-navigation"'),source.replace('aria-controls="navigation"','aria-controls="wrong-navigation"'),source.replace('href="/tools/running-balance-calculator/"','href="/wrong-tool/"'),source.replace('<ul class="links" id="navigation">','<a href="/">Duplicate Home</a><ul class="links" id="navigation">')]){assert.notEqual(changed,source);assert.throws(()=>assertReaderAnchors(changed));}
});
test('all18 FAQ questions and answers and existing schema remain exact, including recipient/platform boundaries',()=>{
 const faq=d=>d.querySelectorAll('.solution-faq-accordion details').map(n=>({question:n.querySelector('summary').textContent,answer:n.querySelector('p').textContent}));assert.equal(faq(after).length,18);assert.deepEqual(faq(after),faq(before));
 const rawFaq=h=>h.match(/<div class="solution-faq-accordion">[\s\S]*?<\/div>/)?.[0];assert.ok(rawFaq(previous));assert.equal(rawFaq(current),rawFaq(previous));
 const json=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));const expected=json(previous);expected.find(n=>n['@type']==='WebPage').dateModified='2026-11-30';assert.deepEqual(json(current),expected);
 assert.ok(after.querySelector('#platform-availability'));assert.match(after.querySelector('#platform-availability').textContent,/no Android app/);assert.match(current,/exactly two/);assert.match(current,/Sending a report does not automatically change the balance/);
});
test('four original Store links and badges remain exact beside the single approved navigation CTA and original QR',()=>{
 const source=read(file);assertReaderStore(source);
 for(const changed of[source.replace('data-cta-location="navigation"','data-cta-location="wrong"'),source.replace('data-track-location="solution_money_owed_hero_primary_cta"','data-track-location="wrong"'),source.replace('width="472"','width="471"'),source.replace('src="/images/shared/screens-734/en/guide/tickets-alex.webp"','src="/wrong-screen.webp"'),source.replace('data-iphone-handoff-replaces="money-owed-hero-primary-download"','data-iphone-handoff-replaces="wrong"')]){assert.notEqual(changed,source);assert.throws(()=>assertReaderStore(changed));}
});
test('all13 raw script tags and importer workspace/gating plus Stats source block stay byte-exact',()=>{
 assert.equal(scripts(previous).length,13);assert.deepEqual(scripts(current),scripts(previous));
 for(const name of ['loan-import-offer','stats-review']){assert.ok(block(previous,name));assert.equal(block(current,name),block(previous,name));}
 const screen=after.querySelector('.money-owed-stats-screen img');assert.equal(screen.getAttribute('src'),'/images/pages/features/stats-overview.webp');assert.deepEqual(readStoreAgeParent(new URL('../images/pages/features/stats-overview.webp',import.meta.url)),execFileSync('git',['show',base+':images/pages/features/stats-overview.webp']));assert.ok(!block(current,'stats-review').includes('stats-overview.webp'));
 for(const f of ['scripts/analytics.js','scripts/iphone-handoff.mjs','scripts/loan-import-entry.mjs','scripts/iphone-handoff-analytics-bridge.mjs'])assert.equal(normalizeReviewedFamilyHelpEditorialSource(read(f),f),old(f));
});
test('the first-balance120minus30equals90 workflow remains ahead of secondary discovery',()=>{
 const section=d=>d.querySelector('.money-owed-first-minute');assert.ok(section(after));assert.equal(section(after).textContent,section(before).textContent.replace('Get started','Get started · example'));assert.match(section(after).textContent,/\$120/);assert.match(section(after).textContent,/\$30/);assert.match(section(after).textContent,/\$90/);
 assert.ok(current.indexOf('id="money-owed-first-minute-title"')<current.indexOf('<!-- loan-import-offer:start -->'));
 assert.match(current,/not lend money/);assert.match(current,/Close as unpaid/);assert.match(current,/reopen/);
});
test('four BNS measured paths and the genuine owning registry/sitemap date are consistent',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-15');const bns=block(current,'best-next-step').replace('<!-- best-next-step:start -->','').replace('<!-- best-next-step:end -->','').trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);
 assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/solutions\/app-to-track-money-owed\/<\/loc>\s*<lastmod>2026-12-15<\/lastmod>/);
});
test('authored English CSS cache needs no locale metadata edits and all nine translated counterparts stay byte-exact',()=>{
 assert.equal(normalizeReviewedKeepTrackEditorialSource(read('content/site-locales.mjs'),'content/site-locales.mjs'),old('content/site-locales.mjs'));
 const counterparts=completedCounterparts(route).filter(c=>c.code!=='en');assert.equal(counterparts.length,9);
 for(const c of counterparts){const f=c.route.slice(1)+'index.html';assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(read(f),f),old(f),f);}
 assert.equal(renderLocaleHtml(current,route,'en'),current);
 assert.match(current,/solution-detail\.css\?v=editorial20261130-8/);
});

test('all new English money-owed CSS is appended under the English document class', () => {
  const css = read('styles/solution-detail.css'), previousCss = old('styles/solution-detail.css');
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
  for (const rule of rules) for (const selector of selectors(rule[1])) assert.ok(selector.trim().startsWith('html.money-owed-editorial-document[lang="en"]'), selector);
});

