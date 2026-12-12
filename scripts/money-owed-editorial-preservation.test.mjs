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
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8'}),previous=old(file),current=normalizeReviewedMoneyOwedAcquisitionSource(read(file),file),before=parseStaticPage(previous),after=parseStaticPage(current),attrs=n=>Object.fromEntries([...n.attributes]);
const scripts=h=>[...h.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g)].map(m=>m[0]);
const block=(html,name)=>html.match(new RegExp('<!-- '+name+':start -->[\\s\\S]*?<!-- '+name+':end -->'))?.[0];
test('money-owed exact search head and eleven alternates change only zoom, date and authored CSS query',()=>{
 for(const selector of ['title','h1'])assert.equal(after.querySelector(selector).textContent,before.querySelector(selector).textContent);
 const head=h=>h.match(/<head>[\s\S]*?<\/head>/)[0];const expected=head(previous).replace(', user-scalable=no','').replace('"dateModified": "2026-10-30"','"dateModified": "2026-11-30"').replace('solution-detail.css?v=money-owed-copy20261025','solution-detail.css?v=editorial20261130-8');assert.equal(head(current),expected);
 assert.equal(after.querySelectorAll('link[rel="alternate"]').length,11);assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs),before.querySelectorAll('link[rel="alternate"]').map(attrs));assert.equal(renderLocaleHtml(current,route,'en'),current);
 assert.ok(after.querySelector('html').className.split(/\s+/).includes('money-owed-editorial-document'));
});
test('all100 original anchors and IDs remain, with exactly one reviewed internal reviews link added',()=>{
 const was=before.querySelectorAll('a[href]'),now=after.querySelectorAll('a[href]');assert.equal(was.length,100);assert.equal(now.length,101);const remaining=now.map(n=>JSON.stringify(attrs(n)));for(const n of was){const a=JSON.stringify(attrs(n)),i=remaining.indexOf(a);assert.notEqual(i,-1,a);remaining.splice(i,1);}assert.equal(remaining.length,1);assert.equal(JSON.parse(remaining[0]).href,'/reviews/');
 for(const n of before.querySelectorAll('[id]'))assert.ok(after.querySelector('[id="'+n.id+'"]'),n.id);const ids=after.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);
});
test('all18 FAQ questions and answers and existing schema remain exact, including recipient/platform boundaries',()=>{
 const faq=d=>d.querySelectorAll('.solution-faq-accordion details').map(n=>({question:n.querySelector('summary').textContent,answer:n.querySelector('p').textContent}));assert.equal(faq(after).length,18);assert.deepEqual(faq(after),faq(before));
 const rawFaq=h=>h.match(/<div class="solution-faq-accordion">[\s\S]*?<\/div>/)?.[0];assert.ok(rawFaq(previous));assert.equal(rawFaq(current),rawFaq(previous));
 const json=h=>[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));const expected=json(previous);expected.find(n=>n['@type']==='WebPage').dateModified='2026-11-30';assert.deepEqual(json(current),expected);
 assert.ok(after.querySelector('#platform-availability'));assert.match(after.querySelector('#platform-availability').textContent,/no Android app/);assert.match(current,/exactly two/);assert.match(current,/Sending a report does not automatically change the balance/);
});
test('four Store links, all badge attrs and existing hero QR handoff stay exact',()=>{
 const stores=d=>d.querySelectorAll('a[href]').filter(n=>n.getAttribute('href').startsWith('https://apps.apple.com'));assert.equal(stores(after).length,4);assert.deepEqual(stores(after).map(attrs),stores(before).map(attrs));assert.deepEqual(stores(after).flatMap(n=>n.querySelectorAll('img').map(attrs)),stores(before).flatMap(n=>n.querySelectorAll('img').map(attrs)));
 const hero=attrs(after.querySelector('.lt-detailHeroVisual img')),oldHero=attrs(before.querySelector('.lt-detailHeroVisual img'));assert.match(hero.alt,/^Illustration of/);delete hero.alt;delete oldHero.alt;assert.deepEqual(hero,oldHero);
 for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]'])assert.deepEqual(after.querySelectorAll(selector).map(attrs),before.querySelectorAll(selector).map(attrs));assert.equal(after.querySelectorAll('[data-iphone-handoff]').length,1);
});
test('all13 raw script tags and importer workspace/gating plus Stats source block stay byte-exact',()=>{
 assert.equal(scripts(previous).length,13);assert.deepEqual(scripts(current),scripts(previous));
 for(const name of ['loan-import-offer','stats-review']){assert.ok(block(previous,name));assert.equal(block(current,name),block(previous,name));}
 const screen=after.querySelector('.money-owed-stats-screen img');assert.equal(screen.getAttribute('src'),'/images/pages/features/stats-overview.webp');assert.deepEqual(readFileSync(new URL('../images/pages/features/stats-overview.webp',import.meta.url)),execFileSync('git',['show',base+':images/pages/features/stats-overview.webp']));assert.ok(!block(current,'stats-review').includes('stats-overview.webp'));
 for(const f of ['scripts/analytics.js','scripts/iphone-handoff.mjs','scripts/loan-import-entry.mjs','scripts/iphone-handoff-analytics-bridge.mjs'])assert.equal(normalizeReviewedFamilyHelpEditorialSource(read(f),f),old(f));
});
test('the first-balance120minus30equals90 workflow remains ahead of secondary discovery',()=>{
 const section=d=>d.querySelector('.money-owed-first-minute');assert.ok(section(after));assert.equal(section(after).textContent,section(before).textContent.replace('Get started','Get started · example'));assert.match(section(after).textContent,/\$120/);assert.match(section(after).textContent,/\$30/);assert.match(section(after).textContent,/\$90/);
 assert.ok(current.indexOf('id="money-owed-first-minute-title"')<current.indexOf('<!-- loan-import-offer:start -->'));
 assert.match(current,/not lend money/);assert.match(current,/Close as unpaid/);assert.match(current,/reopen/);
});
test('four BNS measured paths and the genuine owning registry/sitemap date are consistent',()=>{
 const byUrl=new Map(contentRegistry.map(e=>[e.url,e])),entry=byUrl.get(route);assert.equal(entry.updated,'2026-12-12');const bns=block(current,'best-next-step').replace('<!-- best-next-step:start -->','').replace('<!-- best-next-step:end -->','').trim();assert.equal(bns,'<!-- Generated by scripts/build-best-next-steps.mjs. Edit content/content-registry.mjs instead. -->\n'+renderBestNextStep(entry,byUrl).trim());assert.deepEqual(after.querySelectorAll('.best-next-step__card').map(attrs),before.querySelectorAll('.best-next-step__card').map(attrs));assert.doesNotMatch(bns,/data-destination-cluster="unknown"/);
 assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me.com\/solutions\/app-to-track-money-owed\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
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

