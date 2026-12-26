import { readStoreAgeParent } from '../tests/helpers/store-age-history.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["es/blog/como-llevar-el-control-de-quien-te-debe-dinero/index.html","es/blog/como-pedir-dinero-prestado-a-un-amigo/index.html","es/blog/como-pedir-que-te-devuelvan-dinero/index.html","es/herramientas/calculadora-de-gastos-compartidos/index.html","es/herramientas/plantilla-gastos-piso-compartido/index.html","es/index.html","es/soluciones/app-para-registrar-dinero-adeudado/index.html","es/soluciones/seguimiento-de-prestamos-personales/index.html","ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html","ja/blog/how-to-keep-track-of-who-owes-you-money/index.html","ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html","ja/index.html","ja/solutions/app-to-track-money-owed/index.html","ja/solutions/personal-loan-repayment-tracker/index.html","ja/tools/roommate-expense-tracker-template/index.html","ja/tools/split-expense-calculator/index.html","scripts/sync-site-locales.mjs"]);
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {normalizeReviewedSpanishMoneyOwedAcquisitionSource,normalizeReviewedSeoSource,normalizeReviewedFeaturesAcquisitionSource} from '../tests/helpers/reviewed-language-copy.mjs';
import {renderLocaleHtml} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {siteLocales} from '../tests/helpers/locale-frame-before-ja-es-localizations-20261226.mjs';
import {contentRegistry} from '../content/content-registry.mjs';
import {normalizeReviewedOwedEsReaderSource,assertOwedEsReaderPins,assertOwedEsReaderSemantics,owedEsReaderReview,owedEsReaderFragments} from '../tests/helpers/reviewed-owed-es-reader.mjs';

const base='1f21bcdfa88f5345bcfc5b0c058c65419bfb60d2',route='/es/soluciones/app-para-registrar-dinero-adeudado/',file=route.slice(1)+'index.html';
const read=f=>readHistorical(new URL('../'+f,import.meta.url),'utf8'),old=f=>execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:10*1024*1024});
const raw=read(file),prior=old(file),doc=parseStaticPage(raw),parent=parseStaticPage(prior),text=n=>{assert.ok(n);return n.textContent.trim().replace(/\s+/g,' ');},attrs=n=>{assert.ok(n);return Object.fromEntries([...n.attributes]);};
const admissions=JSON.parse(read('tests/fixtures/spanish-money-owed-acquisition-reviewed-admissions.json'));
const description='Registra en You Owe Me quién te debe dinero, cuánto te ha devuelto y qué saldo queda. Funciona en iPhone y iPad sin que la otra persona instale la app.';
const answer='Con You Owe Me para iPhone y iPad puedes registrar lo que te debe cada persona, añadir pagos parciales y consultar el historial. Si prestas 120 USD y te devuelven 30 USD, quedan 90 USD pendientes. La otra persona no necesita instalar la app.';
const schemas=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));

test('Spanish solution admissions remain exact, unique, parent-safe, idempotent, Buffer/path bound and mutation-sensitive',()=>{
 assert.deepEqual(Object.keys(admissions).sort(),[file,'scripts/sync-site-locales.mjs','content/site-locales.mjs','sitemap.xml'].sort());
 for(const[f,pairs]of Object.entries(admissions)){
  const current=normalizeReviewedFeaturesAcquisitionSource(normalizeReviewedOwedEsReaderSource(read(f),f),f),before=old(f);let restored=current;
  for(const[now,was]of pairs){assert.ok(now);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,f);restored=restored.replace(now,()=>was);}
  assert.equal(restored,before,f);assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(current,f),before,f);assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(before,f),before,f+':parent');assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(normalizeReviewedSpanishMoneyOwedAcquisitionSource(current,f),f),before,f+':idempotent');assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(Buffer.from(current),f).toString(),before,f+':Buffer');assert.equal(normalizeReviewedSpanishMoneyOwedAcquisitionSource(current,'other/'+f),current,f+':path');assert.equal(normalizeReviewedSeoSource(current,f),normalizeReviewedSeoSource(before,f),f+':chain');
  for(const[now]of pairs){for(const i of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,i)+'\nUNREVIEWED\n'+now.slice(i));assert.notEqual(normalizeReviewedSpanishMoneyOwedAcquisitionSource(changed,f),before,f);assert.notEqual(normalizeReviewedSeoSource(changed,f),normalizeReviewedSeoSource(before,f),f+':chain mutation');}assert.notEqual(normalizeReviewedSpanishMoneyOwedAcquisitionSource(current+now,f),before,f+':duplicate');}
 }
});

test('Spanish search descriptions answer the same precise task while titles, canonical, breadcrumb and every existing link survive',()=>{
 for(const selector of['title','meta[property="og:title"]','meta[name="twitter:title"]','link[rel="canonical"]'])assert.deepEqual(attrs(doc.querySelector(selector)),attrs(parent.querySelector(selector)),selector);
 assert.equal(text(doc.querySelector('title')),text(parent.querySelector('title')));
 assert.equal(text(doc.querySelector('h1')),'App para saber quién te debe dinero');
 for(const selector of['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(doc.querySelector(selector).getAttribute('content'),description);
 const page=schemas(raw).find(n=>n['@type']==='WebPage'),before=schemas(prior).find(n=>n['@type']==='WebPage');assert.equal(page.name,before.name);assert.equal(page.description,description);assert.equal(page.dateModified,'2026-12-12');
 assert.deepEqual(schemas(raw).find(n=>n['@type']==='BreadcrumbList'),schemas(prior).find(n=>n['@type']==='BreadcrumbList'));
 const serialize=n=>({tag:n.tagName,attributes:attrs(n),children:n.children.map(c=>c.tagName==='#text'?{text:c.textContent}:serialize(c))});
 assert.deepEqual(serialize(doc.querySelector('.lt-breadcrumb')),serialize(parent.querySelector('.lt-breadcrumb')));
 const linkAttrs=d=>d.querySelectorAll('a[href]').map(n=>{const a=attrs(n);if(a.id==='money-owed-hero-primary-download')delete a.class;return a;});
 const android=doc.querySelector('.money-owed-es-android a');assert.ok(android);assert.deepEqual(attrs(android),{href:'/es/blog/como-llevar-el-control-de-quien-te-debe-dinero/#simple-record'});assert.equal(text(android),'Copia la plantilla sin instalar nada');
 assert.deepEqual(linkAttrs(doc).filter(n=>n.href!==android.getAttribute('href')),linkAttrs(parent));
 assert.deepEqual(doc.querySelectorAll('link[rel="alternate"]').map(attrs),parent.querySelectorAll('link[rel="alternate"]').map(attrs));
 assert.equal(contentRegistry.find(n=>n.url===route).updated,'2026-12-12');assert.match(raw,/<time datetime="2026-12-12">12 de diciembre de 2026<\/time>/);
});

test('Spanish example and steps retain original loan and actual payment as separate amounts with an exact visible/schema answer',()=>{
 const example=doc.querySelector('.money-owed-es-example');assert.equal(text(example.querySelector('.site-locale-example__label')),'Ejemplo de préstamo');assert.equal(text(example.querySelector('strong')),'Alex te debe 90 USD');assert.deepEqual(example.querySelectorAll('dt').map(text),['Le prestaste','Te devolvió']);assert.deepEqual(example.querySelectorAll('dd').map(text),['120 USD','30 USD']);assert.equal(120-30,90);assert.equal(example.querySelectorAll('li,img,button').length,0);
 const steps=doc.querySelectorAll('.money-owed-first-minute__steps li');assert.equal(steps.length,3);assert.deepEqual(steps.map(n=>text(n.querySelector('strong'))),['Añade a Alex','Anota el préstamo','Registra la devolución']);assert.equal(text(doc.querySelector('#money-owed-first-minute-title')),'Cómo registrar un pago parcial');assert.match(text(steps[2]),/sin cambiar los 120 USD originales\. El saldo baja a 90 USD\./);
 const question='¿Qué app sencilla puedo usar para registrar quién me debe dinero?',faq=schemas(raw).find(n=>n['@type']==='FAQPage'),oldFaq=schemas(prior).find(n=>n['@type']==='FAQPage');assert.equal(faq.mainEntity.find(n=>n.name===question).acceptedAnswer.text,answer);
 const visible=doc.querySelectorAll('.solution-faq-item').find(n=>text(n.querySelector('summary'))===question);assert.equal(text(visible.querySelector('p')),answer);
 assert.deepEqual(faq.mainEntity.filter(n=>n.name!==question),oldFaq.mainEntity.filter(n=>n.name!==question));
 assert.equal(text(doc.querySelector('.lt-detailHero .lt-eyebrow')),'You Owe Me para iPhone y iPad');assert.equal(doc.querySelector('.lt-detailHero .lt-textCta').getAttribute('href'),'#money-owed-first-minute-title');assert.equal(text(doc.querySelector('.lt-detailHero .lt-textCta')),'Ver los 3 pasos');
});

test('Spanish native disclosures preserve destination order and open reminder access without a JavaScript dependency',()=>{
 const top=doc.querySelector('.site-spanish-disclosure'),related=doc.querySelector('.money-owed-es-related');assert.ok(top);assert.ok(related);for(const d of[top,related])assert.equal(d.hasAttribute('open'),false);
 assert.equal(text(top.querySelector('summary')),'Más guías en español');assert.equal(top.querySelectorAll('a').length,8);assert.deepEqual(top.querySelectorAll('a').map(attrs),parent.querySelectorAll('.site-spanish-section a').map(attrs));
 assert.equal(text(related.querySelector('summary')),'Ver más herramientas y guías');
 assert.deepEqual(related.querySelectorAll('.lt-relatedGrid a').map(attrs),parent.querySelectorAll('.lt-relatedGrid a').map(attrs));assert.deepEqual(related.querySelectorAll('.lt-relatedCard h3').map(text),parent.querySelectorAll('.lt-relatedCard h3').map(text));
 const reminder=doc.querySelector('.lt-detailSection a[href="/es/blog/como-pedir-que-te-devuelvan-dinero/"]');assert.ok(reminder);assert.equal(reminder.closest('details'),null);assert.ok(raw.indexOf('href="/es/blog/como-pedir-que-te-devuelvan-dinero/">mensajes para pedir una devolución')<raw.indexOf('<details class="money-owed-es-related"'));
 assert.equal(renderLocaleHtml(raw,'/solutions/app-to-track-money-owed/','es'),raw);
 for(const locale of siteLocales)for(const p of locale.pages.filter(p=>p.complete)){const current=read(p[locale.code].slice(1)+'index.html');assert.equal(renderLocaleHtml(current,p.en,locale.code),current,p[locale.code]+':current generator idempotence');}
});

test('Spanish ordinary Store and neutral QR retain pairing, routes and hooks through no-JS and failed-image markup states',()=>{
 const badge=doc.querySelector('#money-owed-hero-primary-download'),previous=parent.querySelector('#money-owed-hero-primary-download'),now=attrs(badge),was=attrs(previous);delete now.class;delete was.class;assert.deepEqual(now,was);assert.equal(badge.hasAttribute('hidden'),false);
 const img=badge.querySelector('img');assert.equal(img.getAttribute('src'),'/images/es/app-store/download-on-the-app-store-black.svg');assert.equal(img.getAttribute('width'),'120');assert.equal(img.getAttribute('height'),'40');
 const qr=doc.querySelector('[data-iphone-handoff]'),oldQr=parent.querySelector('[data-iphone-handoff]');assert.deepEqual(attrs(qr),attrs(oldQr));assert.equal(qr.hasAttribute('hidden'),true);assert.deepEqual(attrs(qr.querySelector('[data-iphone-handoff-qr]')),attrs(oldQr.querySelector('[data-iphone-handoff-qr]')));assert.deepEqual(attrs(qr.querySelector('.iphone-handoff__fallback')),attrs(oldQr.querySelector('.iphone-handoff__fallback')));assert.equal(qr.querySelector('.iphone-handoff__fallback').getAttribute('href'),badge.getAttribute('href'));
 assert.equal(text(qr.querySelector('[data-iphone-handoff-instruction]')),'Escanea el código con la cámara del iPhone para abrir el App Store.');assert.equal(qr.querySelectorAll('.iphone-handoff__reassurance').length,0);assert.equal(doc.querySelectorAll('.money-owed-download-reassurance').length,1);assert.deepEqual(qr.closest('.money-owed-es-side').children.filter(n=>n.tagName!=='#text'),[qr.closest('.money-owed-es-side').querySelector('.money-owed-es-example'),qr]);
 const comparison=doc.querySelectorAll('.lt-detailSection').find(n=>text(n.querySelector('h2'))==='¿Cuándo basta una nota y cuándo conviene una app?');assert.ok(comparison);assert.equal(comparison.querySelectorAll('.lt-compareGrid,.site-locale-example').length,0);assert.deepEqual(attrs(comparison.querySelector('.lt-sectionClose a')),attrs(parent.querySelector('.lt-sectionClose a')));
});

// Active075 checks consume raw; only the first historical admission loop above restores9f.
const readerOriginal=execFileSync('git',['show','9f9ffa29:'+file],{encoding:'utf8',maxBuffer:10*1024*1024});
const readerStyles=Object.fromEntries(Object.keys(owedEsReaderReview.styles).map(f=>[f,read(f)])),readerControllers=Object.fromEntries(Object.keys(owedEsReaderReview.controllers).map(f=>[f,read(f)])),readerTimeline=readStoreAgeParent(new URL('../images/home/es/timeline.webp',import.meta.url));
test('075 reader pins exact current bytes, source9f, both scoped styles and unchanged functional controllers',()=>{assertOwedEsReaderPins(raw,readerOriginal,readerStyles,readerControllers,readerTimeline);assert.equal(normalizeReviewedOwedEsReaderSource(readerOriginal,file),readerOriginal);assert.equal(normalizeReviewedOwedEsReaderSource(normalizeReviewedOwedEsReaderSource(raw,file),file),readerOriginal);assert.equal(normalizeReviewedOwedEsReaderSource(Buffer.from(raw),file).toString(),readerOriginal);assert.equal(normalizeReviewedOwedEsReaderSource(raw,'other/'+file),raw)});
test('075 current DOM independently preserves every source link, authored text, SEO, controls and local-language blocks',()=>{assertOwedEsReaderSemantics(raw,readerOriginal,readerStyles['styles/reader-owed-es.css'],readerStyles['styles/reader-locales.css'])});
test('075 reader rejects changed fragments, duplicates, route, metadata, money and original destinations',()=>{
 for(const[now]of owedEsReaderFragments){for(const i of[0,Math.floor(now.length/2),now.length]){const changed=raw.replace(now,()=>now.slice(0,i)+'UNREVIEWED'+now.slice(i));assert.equal(normalizeReviewedOwedEsReaderSource(changed,file),changed);assert.throws(()=>assertOwedEsReaderPins(changed,readerOriginal,readerStyles,readerControllers,readerTimeline))}assert.equal(normalizeReviewedOwedEsReaderSource(raw+now,file),raw+now)}
 for(const[was,now]of[['App para saber','App para cambiar'],['90 USD','91 USD'],['href="/es/"','href="/invalid/"'],['ct=website_cta','ct=other'],['width="376"','width="375"'],['300,00 €','301,00 €'],['2026-12-12','2026-12-11'],['data-track-location="solution_money_owed_hero_secondary_cta"','data-track-location="other"'],['>Cerrar<','>Close<'],['spanish-section:start','spanish-section:changed'],['/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1','/scripts/iphone-handoff.mjs?v=changed']]){assert.ok(raw.includes(was),was);assert.throws(()=>assertOwedEsReaderSemantics(raw.replace(was,now),readerOriginal,readerStyles['styles/reader-owed-es.css'],readerStyles['styles/reader-locales.css']),was)}
 for(const m of raw.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)){const i=m.index+m[0].indexOf('href="')+6,changed=raw.slice(0,i)+m[1]+'-UNREVIEWED'+raw.slice(i+m[1].length);assert.throws(()=>assertOwedEsReaderSemantics(changed,readerOriginal,readerStyles['styles/reader-owed-es.css'],readerStyles['styles/reader-locales.css']),'all actual link positions including every Store destination: '+m[1])}
 for(const f of Object.keys(readerStyles))assert.throws(()=>assertOwedEsReaderPins(raw,readerOriginal,{...readerStyles,[f]:readerStyles[f]+'/*changed*/'},readerControllers,readerTimeline),f);for(const f of Object.keys(readerControllers))assert.throws(()=>assertOwedEsReaderPins(raw,readerOriginal,readerStyles,{...readerControllers,[f]:readerControllers[f]+'/*changed*/'},readerTimeline),f);
});
test('075 cold reader enhancement has exactly two approved additions to the previously accepted release and preserves all authored bytes',()=>{
 const approved=execFileSync('git',['show','654f0815:'+file],{encoding:'utf8',maxBuffer:10*1024*1024}),link='    <link rel="stylesheet" href="/styles/reader-locale-start.css" />\n',sentinel='<span hidden></span>';
 assert.equal(raw.split(link).length,2);assert.equal(raw.split(sentinel).length,2);assert.equal(raw.replace(link,'').replace('</script>'+sentinel,'</script>'),approved);
 assert.match(raw,/<link rel="stylesheet" href="\/styles\/reader-locales\.css" \/>\s*<link rel="stylesheet" href="\/styles\/reader-locale-start\.css" \/>/);
 for(const changed of[raw.replace(link,''),raw.replace(sentinel,''),raw.replace(sentinel,'<span></span>'),raw.replace('/styles/reader-locale-start.css','/styles/other.css')]){assert.equal(normalizeReviewedOwedEsReaderSource(changed,file),changed);assert.throws(()=>assertOwedEsReaderSemantics(changed,readerOriginal,readerStyles['styles/reader-owed-es.css'],readerStyles['styles/reader-locales.css']));assert.throws(()=>assertOwedEsReaderPins(changed,readerOriginal,readerStyles,readerControllers,readerTimeline))}
});
