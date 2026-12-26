import {normalizeReviewedStoreNotesSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createHistoricalReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createHistoricalReader(["es/index.html"]);
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {assertExactReviewedInverses} from '../tests/helpers/exact-reviewed-inverses.mjs';
import {normalizeReviewedJapaneseReminderOpeningSource,normalizeReviewedPaymentPlanOpeningSource,normalizeReviewedSpanishHomeOpeningSource,normalizeReviewedSeoSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {completedCounterparts} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
const base='7db765835444ec408477e067d8e6126f04f32043',file='es/index.html',cssFile='styles/home-es.css',read=f=>readHistorical(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024}),html=read(file),prior=old(file),doc=parseStaticPage(html),parent=parseStaticPage(prior),attrs=n=>{assert.ok(n);return Object.fromEntries([...n.attributes]);},text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');},serialize=n=>{assert.ok(n);return {tag:n.tagName,attrs:attrs(n),text:n._text,children:n.children.map(serialize)};};

const containerWidthBase='e5d2db3d99124b1e9ae72a21f9d35af4e5092317';
const containerPrevious=execFileSync('git',['show',containerWidthBase+':'+cssFile],{encoding:'utf8'});
const containerCorrection=read(cssFile).slice(containerPrevious.length);
function prepareContainerWidthCorrection(source,path){
 if(path===file)source=normalizeReviewedStoreNotesSource(source,path);
 if(path==='content/site-locales.mjs')source=normalizeReviewedJapaneseReminderOpeningSource(source,path);
 if(path==='sitemap.xml')source=normalizeReviewedPaymentPlanOpeningSource(source,path);
 if(path!==cssFile)return source;
 assert.ok(source.startsWith(containerPrevious),'Only append to the accepted Spanish stylesheet');
 assert.ok(containerCorrection.length>0&&containerCorrection!==source,'Proper CSS correction fragment');
 assert.equal(createHash('sha256').update(containerCorrection).digest('hex'),'9bc8c5f09efa4cd4f527dcb93e3e62fd57d1a4e84b32b48998f049b969de0695','Exact accepted container-width correction');
 assert.equal(source.split(containerCorrection).length,2,'Unique container-width correction');
 return source.replace(containerCorrection,'');
}

test('Spanish home exact inverses retain full source, mutation and historical guarantees',()=>assertExactReviewedInverses({files:[file,cssFile,'content/site-locales.mjs','scripts/sync-site-locales.mjs','sitemap.xml'],admissions:JSON.parse(read('tests/fixtures/spanish-home-opening-reviewed-admissions.json')),readSource:read,readBase:old,prepareCurrent:prepareContainerWidthCorrection,normalize:normalizeReviewedSpanishHomeOpeningSource,normalizeAll:normalizeReviewedSeoSource}));

test('Spanish search and app facts identify iPhone/iPad, twelve app interfaces and the two verified storefront names',()=>{
 const title='You Owe Me | App para registrar deudas, préstamos y pagos',description='Anota lo que prestas, lo que debes y los gastos que compartes. You Owe Me actualiza el saldo de cada persona con cada pago. Para iPhone y iPad, en español.';assert.equal(text(doc.querySelector('title')),title);for(const s of['meta[property="og:title"]','meta[name="twitter:title"]'])assert.equal(doc.querySelector(s).getAttribute('content'),title);for(const s of['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(s).getAttribute('content'),description);
 const graph=s=>JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'],app=graph(html).find(n=>n['@type']==='SoftwareApplication'),before=graph(prior).find(n=>n['@type']==='SoftwareApplication');assert.equal(app.operatingSystem,'iOS, iPadOS');assert.deepEqual(app.inLanguage,['en','ar','fr','de','it','ja','ko','pl','pt','es','zh-Hans','zh-Hant']);assert.deepEqual(app.alternateName,[...before.alternateName,'You Owe Me: Registro de deudas','You Owe Me: Dinero prestado']);assert.deepEqual(app.offers,before.offers);assert.equal(app.description,text(doc.querySelectorAll('.lt-faqList article')[0].querySelector('p')));assert.match(app.description,/iPhone y iPad/);assert.match(app.featureList.at(-1),/portugués, español, chino simplificado y chino tradicional/);
 assert.equal(text(doc.querySelector('.homepage-definition-trust')),'Disponible en español y otros 11 idiomas.');assert.match(text(doc.querySelector('.lt-definitionPanel')),/En el App Store de México aparece como «You Owe Me: Registro de deudas» y en el de España, como «You Owe Me: Dinero prestado»\./);assert.equal(completedCounterparts('/').length,10);assert.match(text(doc.querySelector('#pricing-and-upgrades p')),/^Los límites gratuitos estándar son 3 personas, 30 movimientos, 2 préstamos activos y 1 plan de pagos activo\./);assert.ok(doc.querySelector('#platform-availability a[href="/es/herramientas/calculadora-de-gastos-compartidos/"]'));
});

test('Spanish native discovery and ordinary Store preserve all approved links, tracking, QR and reviews while removing only three obsolete sources',()=>{
 const top=doc.querySelector('.site-spanish-disclosure');assert.equal(text(top.querySelector('summary')),'Guías y herramientas en español');assert.equal(top.hasAttribute('open'),false);assert.deepEqual(top.querySelectorAll('a').map(attrs),parent.querySelectorAll('.site-spanish-section a').map(attrs));assert.equal(top.querySelectorAll('a').length,8);assert.equal(renderLocaleHtml(html,'/','es'),html);
 const removed=['https://www.bankrate.com/banking/rules-for-lending-family-friends/','https://www.caregivingintheus.org/','https://www.aarp.org/pri/topics/ltss/family-caregiving/caregiving-in-the-us-2025/'],link=n=>{const a=attrs(n);if(n.className.split(/\s+/).includes('lt-appStoreBtn'))delete a.class;return JSON.stringify(a);},remaining=doc.querySelectorAll('a[href]').map(link);for(const n of parent.querySelectorAll('a[href]')){if(removed.includes(n.getAttribute('href')))continue;const i=remaining.indexOf(link(n));assert.notEqual(i,-1,n.getAttribute('href'));remaining.splice(i,1);}assert.deepEqual(remaining.map(s=>JSON.parse(s).href),Array(2).fill('/es/herramientas/calculadora-de-gastos-compartidos/'));for(const href of removed)assert.equal(doc.querySelector(`a[href="${href}"]`),null);
 for(const selector of['.homepage-review-teaser','.lt-proofGrid','.lt-reviewRail','.lt-mobileStickyCta','.homepage-iphone-handoff'])assert.deepEqual(serialize(doc.querySelector(selector)),serialize(parent.querySelector(selector)),selector);assert.equal(doc.querySelector('#homepage-primary-download').hasAttribute('hidden'),false);const badges=doc.querySelectorAll('.lt-appStoreBtn img');assert.equal(badges.length,3);for(const img of badges){assert.equal(img.getAttribute('src'),'/images/es/app-store/download-on-the-app-store-black.svg');assert.equal(img.getAttribute('width'),'120');assert.equal(img.getAttribute('height'),'40');}
 const block=s=>{const m=s.match(/<!-- localized-next-step:start -->[\s\S]*?<!-- localized-next-step:end -->/);assert.ok(m?.[0]);return m[0];};assert.equal(block(html),block(prior));
});

test('Spanish ledger and verification message reconcile the same real example without duplicate repayment or invented screen',()=>{
 const story=doc.querySelector('#money-story');assert.equal(text(story.querySelector('.homepage-balance-example__period')),'Ejemplo · Alex te debe');assert.equal(text(story.querySelector('.homepage-balance-example__amount')),'160 USD');assert.deepEqual(story.querySelectorAll('li').map(n=>n.children.filter(c=>c.tagName!=='#text').map(text)),[['Mayo','Adelantaste su parte del hotel','340 USD'],['Junio','Te devolvió','100 USD'],['Agosto','Te devolvió','80 USD']]);assert.equal(340-100-80,160);assert.equal(story.querySelectorAll('img,button,input').length,0);assert.equal(text(story.querySelector('a')),'Calcular un gasto compartido');
 const research=doc.querySelector('#clear-records-title').closest('section');assert.equal(text(research.querySelector('h2')),'Cómo confirmar el saldo con Alex');assert.match(text(research),/comprueba que los 100 USD de junio y los 80 USD de agosto ya figuran en el historial/);assert.match(text(research),/recibí 180 USD en dos pagos\. Me quedan 160 USD por cobrar\. ¿Te sale lo mismo\?/);assert.deepEqual(serialize(research.querySelector('.site-locale-example')),serialize(parent.querySelector('#clear-records-title').closest('section').querySelector('.site-locale-example')));assert.doesNotMatch(text(research),/Bankrate|AARP|63 millones|70 %|55 %/);assert.ok(research.querySelector('a[href="/solutions/elderly-parent-expense-tracker/"]'));assert.ok(research.querySelector('a[href="/blog/how-to-track-money-you-pay-for-elderly-parents/"]'));
});

test('Spanish style extension remains isolated and free of literal patch markers with explicit keyboard focus',()=>{
 const css=read(cssFile),before=old(cssFile);assert.ok(css.startsWith(before));assert.ok(css.endsWith('\n'));const added=css.slice(before.length).replace(/\/\*[\s\S]*?\*\//g,'');assert.doesNotMatch(added,/^\s*[+-]/m);for(const m of added.matchAll(/([^{}]+)\{/g)){const s=m[1].trim();if(!s.startsWith('@'))assert.ok(s.startsWith('html[lang="es"] body.homepage-page')||s==='html[lang="es"]:has(> body.homepage-page)',s);}assert.match(added,/\.lt-appStoreBtn:focus-visible/);assert.match(html,/home-es\.css\?v=homees20261212-1/);assert.equal(doc.querySelector('meta[name="viewport"]').getAttribute('content'),'width=device-width, initial-scale=1');
});


test('classic-scrollbar width correction preserves exact HTML and changes only container dimensions',()=>{
 assert.equal(normalizeReviewedStoreNotesSource(html,file),execFileSync('git',['show',containerWidthBase+':'+file],{encoding:'utf8'}),'HTML outside reviewed Store notes stays byte-identical');
 assert.equal(prepareContainerWidthCorrection(read(cssFile),cssFile),containerPrevious);
 assert.match(containerCorrection,/@media \(max-width: 736px\)/);
 assert.doesNotMatch(containerCorrection,/overflow|scrollbar-width|scrollbar-gutter|display\s*:\s*none|[0-9]vw/);
 const allowed=new Set(['width','max-width','min-width','margin-left','margin-right']);let count=0;
 for(const rule of containerCorrection.matchAll(/\{([^{}]*)\}/g))for(const declaration of rule[1].matchAll(/(?:^|;)\s*([a-z-]+)\s*:/g)){assert.ok(allowed.has(declaration[1]),declaration[1]);count++;}
 assert.ok(count>0,'Dimension declarations actually checked');
});
