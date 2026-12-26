import {normalizeReviewedScreensSource,normalizeReviewedStoreNotesSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createHistoricalReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["ja/index.html", "es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html", "es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html", "es/blog/como-pedir-que-te-devuelvan-dinero/index.html", "es/herramientas/calculadora-de-gastos-compartidos/index.html", "es/herramientas/plantilla-gastos-piso-compartido/index.html", "es/index.html", "es/soluciones/app-para-registrar-dinero-adeudado/index.html", "es/soluciones/seguimiento-de-prestamos-personales/index.html", "ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html", "ja/blog/how-to-keep-track-of-who-owes-you-money/index.html", "ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html", "ja/solutions/app-to-track-money-owed/index.html", "ja/solutions/personal-loan-repayment-tracker/index.html", "ja/tools/roommate-expense-tracker-template/index.html", "ja/tools/split-expense-calculator/index.html"]);
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedJapaneseHomeAcquisitionSource,normalizeReviewedSeoSource,normalizeReviewedSpanishMoneyOwedAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {siteLocales,completedCounterparts,localizedRegistryEntries} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {contentRegistry} from '../content/content-registry.mjs';

const base='39fcca562f558ce62369e2e0719f2de7c782686f';
const file='ja/index.html';
const read=f=>normalizeReviewedScreensSource(readHistorical(new URL('../'+f,import.meta.url),'utf8'), f);
const old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024});
const html=read(file),prior=old(file),doc=parseStaticPage(html),before=parseStaticPage(prior);
const text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');};
const attrs=n=>{assert.ok(n);return Object.fromEntries([...n.attributes]);};
const admissions=JSON.parse(read('tests/fixtures/japanese-home-acquisition-reviewed-admissions.json'));

const containerWidthBase='924c514ff8f29d47afdcc8e0f4352fd06eef7b36',cssFile='styles/home-ja.css';
const containerPrevious=execFileSync('git',['show',containerWidthBase+':'+cssFile],{encoding:'utf8'});
const containerCorrection=read(cssFile).slice(containerPrevious.length);
function prepareContainerWidthCorrection(source,path){
 if(path!==cssFile)return source;
 assert.ok(source.startsWith(containerPrevious),'Only append to the accepted Japanese stylesheet');
 assert.ok(containerCorrection.length>0&&containerCorrection!==source,'Proper CSS correction fragment');
 assert.equal(createHash('sha256').update(containerCorrection).digest('hex'),'5fb4db36ea659d6e1a4fd898720f5e91bbb83199b5af50cddeee31aa57c085d3','Exact accepted container-width correction');
 assert.equal(source.split(containerCorrection).length,2,'Unique container-width correction');
 return source.replace(containerCorrection,'');
}


test('Japanese acquisition source inverses remain exact, unique, idempotent, path-bound and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'styles/home-ja.css','scripts/sync-site-locales.mjs','content/site-locales.mjs','sitemap.xml'].sort());
 for(const [f,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedSpanishMoneyOwedAcquisitionSource(prepareContainerWidthCorrection(read(f),f),f),parent=old(f);let restored=current;
  for(const[now,was]of pairs){assert.ok(now);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,f);restored=restored.replace(now,()=>was);}
  assert.equal(restored,parent,f);
  assert.equal(normalizeReviewedJapaneseHomeAcquisitionSource(current,f),parent,f);
  assert.equal(normalizeReviewedJapaneseHomeAcquisitionSource(parent,f),parent,f+':parent');
  assert.equal(normalizeReviewedJapaneseHomeAcquisitionSource(normalizeReviewedJapaneseHomeAcquisitionSource(current,f),f),parent,f+':idempotent');
  assert.equal(normalizeReviewedJapaneseHomeAcquisitionSource(Buffer.from(current),f).toString(),parent,f+':Buffer');
  assert.equal(normalizeReviewedJapaneseHomeAcquisitionSource(current,'unknown/'+f),current,f+':path');
  assert.equal(normalizeReviewedSeoSource(current,f),normalizeReviewedSeoSource(parent,f),f+':historical chain');
  for(const[now]of pairs){
   for(const offset of[0,Math.floor(now.length/2),now.length]){
    const changed=current.replace(now,()=>now.slice(0,offset)+'\nUNREVIEWED CHANGE\n'+now.slice(offset));
    assert.notEqual(normalizeReviewedJapaneseHomeAcquisitionSource(changed,f),parent,f+':mutation');
    assert.notEqual(normalizeReviewedSeoSource(changed,f),normalizeReviewedSeoSource(parent,f),f+':chain mutation');
   }
   assert.notEqual(normalizeReviewedJapaneseHomeAcquisitionSource(current+now,f),parent,f+':duplicate');
  }
 }
});

test('Japanese search identity, acquisition targets, all original links and all original media survive the bounded change',()=>{
 for(const selector of['title','h1'])assert.equal(text(doc.querySelector(selector)),text(before.querySelector(selector)));
 for(const selector of['meta[name="description"]','meta[property="og:title"]','meta[property="og:description"]','meta[name="twitter:title"]','meta[name="twitter:description"]','link[rel="canonical"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(before.querySelector(selector)),selector);
 assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),before.querySelectorAll('link[rel="alternate"]').map(attrs));
 const links=doc.querySelectorAll('a[href]').map(n=>JSON.stringify(attrs(n)));
 for(const n of before.querySelectorAll('a[href]')){const value=JSON.stringify(attrs(n)),i=links.indexOf(value);assert.notEqual(i,-1,value);links.splice(i,1);}
 assert.deepEqual(links.map(s=>JSON.parse(s).href).sort(),['#core-capabilities-title','/images/ja/home/loan-records.webp','/images/ja/home/repayment-plan.webp','/images/ja/home/live-link.webp'].sort());
 assert.deepEqual(doc.querySelectorAll('img').map(n=>{const a=attrs(n);if(a.src==='/images/ja/app-store/download-on-the-app-store-black.svg'){delete a.width;delete a.height;}return a;}),before.querySelectorAll('img').map(attrs));
 const qr=s=>{const m=s.match(/<section class="iphone-handoff homepage-iphone-handoff"[\s\S]*?<\/section>/);assert.ok(m?.[0]);return m[0];};assert.equal(qr(html),qr(prior));
 for(const f of['scripts/analytics.js','scripts/iphone-handoff.mjs','scripts/iphone-handoff-analytics-bridge.mjs','scripts/app-language-support.js'])assert.equal(read(f),old(f),f);
});

test('Japanese disclosure is native, closed by default and preserves all eight destinations and current-page semantics',()=>{
 const details=doc.querySelector('.site-japanese-disclosure');assert.ok(details);assert.equal(details.hasAttribute('open'),false);assert.equal(text(details.querySelector('summary')),'日本語のガイドとツール');
 assert.equal(details.querySelectorAll('a').length,8);
 assert.deepEqual(details.querySelectorAll('a').map(attrs),before.querySelectorAll('.site-locale-section a').map(attrs));
 assert.deepEqual(details.querySelectorAll('a').map(text),before.querySelectorAll('.site-locale-section a').map(text));
 assert.equal(renderLocaleHtml(html,'/','ja'),html);
 for(const locale of siteLocales)for(const p of locale.pages.filter(p=>p.complete)){
  const route=p[locale.code],source=read(route.slice(1)+'index.html');
  assert.equal(renderLocaleHtml(source,p.en,locale.code),source,route+':generator idempotence');
  if(route!=='/ja/')assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(source,route.slice(1)+'index.html'),old(route.slice(1)+'index.html'),route+':unmodified');
 }
});

test('Japanese dated example reconciles exactly with the original yen balance and existing repayment illustration',()=>{
 const story=doc.querySelector('#money-story');assert.equal(text(story.querySelector('.homepage-balance-example__period')),'記録例');
 assert.equal(text(story.querySelector('.homepage-balance-example__amount')),'16,000円');
 assert.equal(text(story.querySelector('.homepage-balance-example__person')),'悠太さんから返してもらう残りの金額');
 const rows=story.querySelectorAll('.homepage-balance-example__ledger li');assert.equal(rows.length,3);
 assert.deepEqual(rows.map(n=>n.children.map(text)),[['5月2日','宿泊費を立て替え','34,000円'],['5月9日','返済を受け取り','10,000円'],['5月22日','返済を受け取り','8,000円']]);
 const amounts=rows.map(n=>Number(text(n.querySelector('strong')).replace(/[^\d]/g,'')));assert.equal(amounts[0]-amounts[1]-amounts[2],16000);
 assert.match(read('images/ja/home/stats-repayments.svg'),/5月9日/);assert.match(read('images/ja/home/stats-repayments.svg'),/5月22日/);
 assert.equal(text(story.querySelector('a')),'アプリの画面を見る');assert.equal(story.querySelector('a').getAttribute('href'),'#core-capabilities-title');assert.ok(doc.querySelector('#core-capabilities-title'));
 assert.equal(story.querySelectorAll('img').length,0);assert.equal(story.querySelectorAll('button').length,0);
});

test('Japanese genuine screenshots open exact existing full-size sources in the same tab with action names',()=>{
 const links=doc.querySelectorAll('.ja-screen-link');assert.equal(links.length,3);
 const labels=['貸し借りの一覧を拡大表示','返済計画を拡大表示','Live Linkの管理画面を拡大表示'];
 links.forEach((a,i)=>{assert.equal(a.getAttribute('href'),a.querySelector('img').getAttribute('src'));assert.equal(a.getAttribute('aria-label'),labels[i]);assert.equal(a.hasAttribute('target'),false);assert.equal(a.hasAttribute('onclick'),false);assert.equal(readHistorical(new URL('..'+a.getAttribute('href'),import.meta.url)).compare(execFileSync('git',['show',base+':'+a.getAttribute('href').slice(1)],{maxBuffer:10*1024*1024})),0);});
 const captions=doc.querySelectorAll('.lt-coreFeatureCard .ja-screen-caption').map(text);assert.equal(captions[0],'画像を選ぶと拡大できます。');assert.deepEqual(captions.slice(1),before.querySelectorAll('.lt-coreFeatureCard .ja-screen-caption').map(text).slice(1));
});

test('Japanese app language truth includes both Chinese variants without expanding the website or changing pricing',()=>{
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
 const app=graph(html).find(n=>n['@type']==='SoftwareApplication'),previous=graph(prior).find(n=>n['@type']==='SoftwareApplication');
 assert.deepEqual(app.inLanguage,['en','ar','fr','de','it','ja','ko','pl','pt','es','zh-Hans','zh-Hant']);assert.deepEqual(app.offers,previous.offers);assert.equal(app.description,previous.description);
 assert.equal(app.featureList.at(-1),'日本語、英語、アラビア語、フランス語、ドイツ語、イタリア語、韓国語、ポーランド語、ポルトガル語、スペイン語、中国語（簡体字・繁体字）の12言語に対応');
 assert.deepEqual(app.featureList.slice(0,-1),previous.featureList.slice(0,-1));
 assert.equal(text(doc.querySelector('.homepage-definition-trust')),'日本語・中国語（簡体字・繁体字）を含む12言語に対応。');
 assert.deepEqual(completedCounterparts('/').map(n=>n.code),['en','es','de','ar','fr','ja','pt','it','pl','ko']);
 assert.equal(siteLocales.find(n=>n.code==='ja').pages.find(p=>p.ja==='/ja/').updated,'2026-12-12');
 assert.equal(contentRegistry.find(p=>p.url==='/ja/').updated,'2026-12-12');assert.match(read('sitemap.xml'),/<loc>https:\/\/you-owe-me\.com\/ja\/<\/loc>\s*<lastmod>2026-12-12<\/lastmod>/);
 const badges=doc.querySelectorAll('.lt-appStoreBtn img');assert.equal(badges.length,3);for(const n of badges){assert.equal(n.getAttribute('width'),'109');assert.equal(n.getAttribute('height'),'40');}
});


test('Japanese classic-scrollbar correction preserves exact HTML, scrollable rail and homepage-only container dimensions',()=>{
 assert.equal(normalizeReviewedStoreNotesSource(html,file),execFileSync('git',['show',containerWidthBase+':'+file],{encoding:'utf8'}),'HTML outside reviewed Store notes stays byte-identical');
 assert.equal(prepareContainerWidthCorrection(read(cssFile),cssFile),containerPrevious);
 assert.ok(read(cssFile).endsWith('\n'));
 assert.doesNotMatch(containerCorrection,/^\s*[+-]/m);
 assert.doesNotMatch(containerCorrection,/overflow|scrollbar-width|scrollbar-gutter|display\s*:\s*none|[0-9]vw/);
 const rules=containerCorrection.replace(/\/\*[\s\S]*?\*\//g,'');
 const media=[...rules.matchAll(/@media\s*([^{}]+)\{/g)];assert.ok(media.length>0);
 for(const m of media)assert.equal(m[1].trim(),'(max-width: 736px)');
 for(const m of rules.matchAll(/([^{}]+)\{/g)){
  const selector=m[1].trim();if(selector.startsWith('@'))continue;
  for(const part of selector.split(/,\s*(?=html)/))assert.ok(part.startsWith('html[lang="ja"] body.homepage-page')||part==='html[lang="ja"]:has(> body.homepage-page)',part);
 }
 const allowed=new Set(['width','max-width','min-width','margin-left','margin-right']);let count=0;
 for(const rule of rules.matchAll(/\{([^{}]*)\}/g))for(const declaration of rule[1].matchAll(/(?:^|;)\s*([a-z-]+)\s*:/g)){assert.ok(allowed.has(declaration[1]),declaration[1]);count++;}
 assert.ok(count>0,'Dimension declarations actually checked');
 assert.match(containerCorrection,/html\[lang="ja"\]:has\(> body\.homepage-page\) \{ min-width: 0; \}/);
 assert.match(containerCorrection,/body\.homepage-page #main \.lt-reviewRail/);
 const current=read(cssFile),normalizedParent=normalizeReviewedSeoSource(containerPrevious,cssFile);
 assert.equal(normalizeReviewedSeoSource(current,cssFile),normalizedParent,'Exact full stylesheet restores its own parent before old admissions');
 assert.equal(normalizeReviewedSeoSource(Buffer.from(current),cssFile).toString(),normalizedParent,'Buffer preserved');
 assert.equal(normalizeReviewedSeoSource(normalizedParent,cssFile),normalizedParent,'Historical parent remains idempotent');
 assert.equal(normalizeReviewedSeoSource(current,'unknown/'+cssFile),current,'Full-hash inverse is path bound');
 for(const offset of [0,Math.floor(containerCorrection.length/2),containerCorrection.length]){
  assert.equal(current.split(containerCorrection).length,2);
  const changed=current.replace(containerCorrection,()=>containerCorrection.slice(0,offset)+'\nUNREVIEWED CSS\n'+containerCorrection.slice(offset));
  assert.notEqual(changed,current,'Mutation actually applied');
  assert.notEqual(normalizeReviewedSeoSource(changed,cssFile),normalizedParent,'Mutated correction remains visible');
 }
 assert.notEqual(normalizeReviewedSeoSource(current+containerCorrection,cssFile),normalizedParent,'Duplicate correction remains visible');

});
