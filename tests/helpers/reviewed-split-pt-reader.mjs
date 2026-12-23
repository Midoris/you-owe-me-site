import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';
//113 only: exact reviewed bytes and renderer variant; no other route is admitted.
export const splitPtReview=Object.freeze({
  "file": "pt/ferramentas/calculadora-dividir-despesas/index.html",
  "base": "9f9ffa29e9e0e199339aa4150a39f10ab9e9047d",
  "before": "6eb02ac66bd571c556e0dc4ab4c8a0372c2f2d60006e94bdf61ce4a7856f5404",
  "after": "01570b20b8bcc3a07e71c4ef663edb39d9abd021d845a65508bf593e7b59cd1b",
  "cssFile": "styles/reader-split-pt.css",
  "css": "b52a1efbbd3a2bdfb6106662b509e2508166af3f11aed417315dec89b5751d4c",
  "uiFile": "scripts/reader-split-pt.js",
  "ui": "3b029ddb19f076a3d9aba82c7fc2a03abf09e39179e3695404d80371e3b95d58",
  "legacy": {
    "after": "a5415c03b6d10667560be795798c77967203c5f8309dc0eb3691b2b2480105f4",
    "before": "898701bb56ecd32ab0ee459e3eb41c6484b805b37d10d3ffbc15ca1e8b540f9e",
    "currentQuery": "/scripts/split-expense-calculator.js?v=ptsplitopening20261212-1",
    "previousQuery": "/scripts/split-expense-calculator.js?v=ptsplitexample20261114"
  },
  "assets": {
    "images/shared/brand/icon_3_0.png": "84946e5783baac61852ad54bb39b342e205801082ef0803cffad242e01345561",
    "styles/iphone-handoff.css": "c047be7c1fb9ee97b0d5956e93d7d57e461dc23c9e5bff056e3ec475f850b686",
    "styles/app-language-support.css": "c22718d5e09816643a4ae5dd292d7961d14794875f7e3d62a38f8c16bfaed245",
    "styles/anniversary-signals.css": "0afbaface14de3a8cca11db39c9978f131ca3bc56b4ab8c6bd6eb4f70d7a364a",
    "styles/reader.css": "766aacc5391d11824985e944bab086e7956a13abf122316bdfb17c06088aa032",
    "styles/reader-locales.css": "8e4b3f50c6d4636f11920ca40caebdbb07dfc9082d23caefd49b3f32b0fead0a",
    "styles/reader-locale-start.css": "1967a5eac78c8c2413108a71a6ad52937a9f9c122c9d38f01ac3dff4609f7e30",
    "styles/reader-split-calculator.css": "1e2611035c3fab56e113f153d61948cac92fbefc1e256351ad6a3a9e710e11fd",
    "scripts/reader-locale-guides.js": "9a0e9e2389ff8c284a6dbd064b0fcfd9e6a9923307c390f7fa37636a34d34c0b",
    "images/pt/app-store/download-on-the-app-store-black.svg": "0e9291a9c654e479762b75b51dd94a150af6fab76390a79cb2218cdc8f6cc893",
    "images/pt/iphone-handoff/app-store.png": "a40a9c9a9c96d5f91a5c046cfb1532671ec66afd7fa5a44b1187c8a1b87feba6",
    "scripts/sales.js": "00965c91d934c981e1c5574d5c9b6f29156ae52103a132a52cd079c7a15ebc86",
    "scripts/split-expense-locale.js": "c94de9e7ae1bb95a3930ff71040c89dee3eb09b64ec01885b784bef59b13c8df",
    "scripts/tool-transfer.js": "beb800bc5d4b8d52f261c3a1a77bbc0ebc41c039bb0db326ac310f19d86ca927",
    "scripts/portuguese-number-input.js": "7df1a36ab2d58321478d9569ace61f238bb75fa19cb26d40b890e8d9431a9d2d",
    "scripts/split-expense-calculator.js": "1eeee75e851acb68ecd10afa866645878b779648249e75b5befbc015686162ca",
    "scripts/anniversary-announcement.js": "88189613553312a2ef0b668864763793d62f3ee5f012b0e07dd7e707503a476b",
    "scripts/analytics.js": "6f6afd2dc2865fbc5bcd6e72f89cd6dc05744d01cd38ac8043456dd9d46062c0",
    "scripts/iphone-handoff.mjs": "538b75c3c0153fe486ddf8f3e9dcb9390642677c4d09058f11404e126a207399",
    "scripts/app-language-support.js": "77f9c3beff60126b1456d73b808e5e641bd4f681d17ed798aac6016f4abfdab1",
    "scripts/reader.js": "a3b148db7a2d70eef1f89355ac600ece153fb0a2cc8066e50e1d80d964bb168b",
    "assets/home/dm-sans.woff2": "9fea608a947e67020c33cad9a6fe3d60c54119dfb8cff87768a8117a15ed7543",
    "assets/home/manrope.woff2": "8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e"
  }
});
export const splitPtFragments=Object.freeze([
  [
    "\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\">\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\">\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\">\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-locales.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-locale-start.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-calculator.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-pt.css\">\n    <link rel=\"preload\" href=\"/scripts/reader-locale-guides.js\" as=\"script\">\n  </head>\n\n  <body class=\"reader-page reader-split-calculator locale-page reader-split-pt tools-page calculator-page site-nav-page pt-split-opening-page\">\n    <div class=\"read-progress\" aria-hidden=\"true\"></div>\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n",
    "\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\">\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\">\n    <link rel=\"stylesheet\" href=\"/assets/css/main.css\">\n    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\"></noscript>\n    <link rel=\"stylesheet\" href=\"/styles/site-nav.css?v=ar20261020\">\n    <link rel=\"stylesheet\" href=\"/styles/tools.css\">\n    <link rel=\"stylesheet\" href=\"/styles/split-expense-calculator.css?v=organic-entry-20261011\">\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\">\n    <link rel=\"stylesheet\" href=\"/styles/best-next-step.css\">\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\">\n    <link rel=\"stylesheet\" href=\"/styles/site-locale.css?v=review20261020\">\n    <link rel=\"stylesheet\" href=\"/styles/split-expense-pt.css?v=ptsplitopening20261212-1\">\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\">\n  </head>\n\n  <body class=\"is-preload tools-page calculator-page site-nav-page pt-split-opening-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n"
  ],
  [
    "\n      <nav id=\"nav\" aria-label=\"Menu principal\">\n        <div class=\"identity\"><img src=\"/images/shared/brand/icon_3_0.png\" width=\"36\" height=\"36\" alt=\"\"><span>You Owe Me</span></div>\n        <ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/pt/\">Início</a></li><li><a href=\"/solutions/\">Como usar (em inglês)</a></li><li><a href=\"/features/\">Recursos (em inglês)</a></li><li><a href=\"/reviews/\">Avaliações (em inglês)</a></li><li class=\"active\"><a href=\"/tools/\">Ferramentas (em inglês)</a></li><li><a href=\"/compare/\">Comparações (em inglês)</a></li><li><a href=\"/blog/\">Guias (em inglês)</a></li>\n        </ul>\n        <div class=\"navend\"><button class=\"menu\" type=\"button\" aria-expanded=\"false\" aria-controls=\"navigation\" aria-labelledby=\"toggle-label\" aria-label=\"Abrir menu\"><span class=\"sr-only\" id=\"toggle-label\"><span class=\"menu\">Abrir menu</span><span class=\"close\">Fechar</span></span><svg class=\"sym menu\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M5 8h14M5 16h14\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg><svg class=\"sym close\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg></button></div>\n      </nav>\n\n",
    "\n      <nav id=\"nav\" aria-label=\"Menu principal\">\n        <ul class=\"links\">\n          <li><a href=\"/pt/\">Início</a></li><li><a href=\"/solutions/\">Como usar (em inglês)</a></li><li><a href=\"/features/\">Recursos (em inglês)</a></li><li><a href=\"/reviews/\">Avaliações (em inglês)</a></li><li class=\"active\"><a href=\"/tools/\">Ferramentas (em inglês)</a></li><li><a href=\"/compare/\">Comparações (em inglês)</a></li><li><a href=\"/blog/\">Guias (em inglês)</a></li>\n        </ul>\n      </nav>\n\n"
  ],
  [
    "\n              <header class=\"major\">\n                <h1>Calculadora para <em>dividir despesas</em> entre amigos</h1>\n              </header>\n              <p class=\"pt-split-intro\">Inclua um gasto por vez e marque quem participou. O resultado aparece na hora.</p>\n\n",
    "\n              <header class=\"major\">\n                <h1>Calculadora para dividir despesas entre amigos</h1>\n              </header>\n              <p class=\"lt-heroBody\">Um amigo pagou <span class=\"pt-money-token\">R$ 120</span> e você pagou <span class=\"pt-money-token\">R$ 40</span>. Se dividirem tudo pela metade, você só precisa devolver <span class=\"pt-money-token\">R$ 40</span>.</p>\n              <p class=\"pt-split-intro\">Inclua um gasto por vez e marque quem participou. O resultado aparece na hora.</p>\n\n"
  ],
  [
    "              </div>\n\n              <div class=\"calculator-actions\">\n                <button type=\"button\" class=\"secondary-action\" data-action=\"use-example\">Usar exemplo</button>\n                <button type=\"button\" class=\"secondary-action\" data-action=\"clear-all\">Limpar tudo</button>\n              </div>\n              <div class=\"calculator-controls\">\n                <div class=\"currency-control\">\n",
    "              </div>\n\n              <div class=\"calculator-controls\">\n                <div class=\"currency-control\">\n"
  ],
  [
    "              <div class=\"validation-message people-limit-message\" id=\"people-message\" aria-live=\"polite\"></div>\n\n\n              <div class=\"calculator-grid\">\n",
    "              <div class=\"validation-message people-limit-message\" id=\"people-message\" aria-live=\"polite\"></div>\n\n              <div class=\"calculator-actions\">\n                <button type=\"button\" class=\"secondary-action\" data-action=\"use-example\">Usar exemplo</button>\n                <button type=\"button\" class=\"secondary-action\" data-action=\"clear-all\">Limpar tudo</button>\n              </div>\n\n              <div class=\"calculator-grid\">\n"
  ],
  [
    "                  </div>\n\n                  <section class=\"result-block settlement-block\" data-motion>\n                    <h4>Quem precisa pagar a quem</h4>\n                    <div class=\"settlement-list\" data-settlement></div>\n",
    "                  </div>\n\n                  <section class=\"result-block settlement-block\">\n                    <h4>Quem precisa pagar a quem</h4>\n                    <div class=\"settlement-list\" data-settlement></div>\n"
  ],
  [
    "                  </details>\n\n                  <section class=\"split-result-actions\" aria-label=\"Ações do resultado\" data-result-actions data-reader-split-pt hidden>\n\n                    <div class=\"split-result-actions__buttons\">\n",
    "                  </details>\n\n                  <section class=\"split-result-actions\" aria-label=\"Ações do resultado\" data-result-actions hidden>\n\n                    <div class=\"split-result-actions__buttons\">\n"
  ],
  [
    "                      <button type=\"button\" class=\"split-result-action\" data-action=\"share-summary\" data-share-summary hidden>Compartilhar resultado</button>\n                    </div>\n                    <div class=\"sp-feedback-space\"><p class=\"copy-status\" aria-live=\"polite\" data-copy-status></p></div>\n                    <section class=\"split-result-app-card\" aria-labelledby=\"split-result-actions-title\">\n                      <h4 id=\"split-result-actions-title\" data-result-app-title>Confira o que falta a cada pagamento</h4>\n",
    "                      <button type=\"button\" class=\"split-result-action\" data-action=\"share-summary\" data-share-summary hidden>Compartilhar resultado</button>\n                    </div>\n                    <p class=\"copy-status\" aria-live=\"polite\" data-copy-status></p>\n                    <section class=\"split-result-app-card\" aria-labelledby=\"split-result-actions-title\">\n                      <h4 id=\"split-result-actions-title\" data-result-app-title>Confira o que falta a cada pagamento</h4>\n"
  ],
  [
    "              <a href=\"/pt/ferramentas/planilha-despesas-casa-compartilhada/\">Planilha de despesas da casa</a></nav>\n          <!-- portuguese-section:end -->\n          <script src=\"/scripts/reader-locale-guides.js\"></script>\n          <p><a href=\"/tools/\" class=\"split-tools-backlink\">Ver todas as ferramentas <span class=\"site-locale-fallback\">(em inglês)</span></a></p>\n          <p class=\"calculator-use-cases\">Use para dividir jantar, viagem, mercado e outras despesas em grupo. Quem pagou e quem participa podem mudar em cada gasto. Se alguém consumiu menos, combinem uma <a href=\"/blog/how-to-split-a-bill-fairly-when-one-person-ordered-less/\">forma justa de dividir a conta <span class=\"site-locale-fallback\">(em inglês)</span></a> antes de inserir os valores.</p>\n",
    "              <a href=\"/pt/ferramentas/planilha-despesas-casa-compartilhada/\">Planilha de despesas da casa</a></nav>\n          <!-- portuguese-section:end -->\n          <p><a href=\"/tools/\" class=\"split-tools-backlink\">Ver todas as ferramentas <span class=\"site-locale-fallback\">(em inglês)</span></a></p>\n          <p class=\"calculator-use-cases\">Use para dividir jantar, viagem, mercado e outras despesas em grupo. Quem pagou e quem participa podem mudar em cada gasto. Se alguém consumiu menos, combinem uma <a href=\"/blog/how-to-split-a-bill-fairly-when-one-person-ordered-less/\">forma justa de dividir a conta <span class=\"site-locale-fallback\">(em inglês)</span></a> antes de inserir os valores.</p>\n"
  ],
  [
    "          <section class=\"lt-toolsSection content-section\" id=\"two-payer-example\">\n            <h2>Quando duas pessoas pagaram valores diferentes</h2>\n              <p class=\"lt-heroBody\">Um amigo pagou <span class=\"pt-money-token\">R$ 120</span> e você pagou <span class=\"pt-money-token\">R$ 40</span>. Se dividirem tudo pela metade, você só precisa devolver <span class=\"pt-money-token\">R$ 40</span>.</p>\n            <div class=\"sp-two-people motion-paused\" aria-hidden=\"true\" data-motion>\n              <div class=\"sp-comparison-tracks\">\n              <span class=\"sp-equal-mark\" data-value=\"R$ 80\"></span>\n              <div class=\"sp-person-line\" data-person=\"Seu amigo\" data-value=\"R$ 120\"><i></i></div>\n              <div class=\"sp-person-line\" data-person=\"Você\" data-value=\"R$ 40\"><i></i></div>\n              </div>\n              <span class=\"sp-transfer\" data-value=\"R$ 40\"></span>\n            </div>\n            <p>Imagine que vocês vão dividir igualmente duas despesas. Seu amigo pagou <span class=\"pt-money-token\">R$ 120</span> pela comida e você pagou <span class=\"pt-money-token\">R$ 40</span> pelas bebidas. O total é <span class=\"pt-money-token\">R$ 160</span>, ou <span class=\"pt-money-token\">R$ 80</span> para cada um. Como você já pagou <span class=\"pt-money-token\">R$ 40</span>, precisa devolver mais <span class=\"pt-money-token\">R$ 40</span> ao seu amigo.</p>\n            <p>Adicione a comida e as bebidas em linhas separadas, com a pessoa que pagou cada uma. Nas duas despesas, selecione as duas pessoas para a divisão.</p>\n",
    "          <section class=\"lt-toolsSection content-section\" id=\"two-payer-example\">\n            <h2>Quando duas pessoas pagaram valores diferentes</h2>\n            <p>Imagine que vocês vão dividir igualmente duas despesas. Seu amigo pagou <span class=\"pt-money-token\">R$ 120</span> pela comida e você pagou <span class=\"pt-money-token\">R$ 40</span> pelas bebidas. O total é <span class=\"pt-money-token\">R$ 160</span>, ou <span class=\"pt-money-token\">R$ 80</span> para cada um. Como você já pagou <span class=\"pt-money-token\">R$ 40</span>, precisa devolver mais <span class=\"pt-money-token\">R$ 40</span> ao seu amigo.</p>\n            <p>Adicione a comida e as bebidas em linhas separadas, com a pessoa que pagou cada uma. Nas duas despesas, selecione as duas pessoas para a divisão.</p>\n"
  ],
  [
    "              <details>\n                <summary>Como são divididos os centavos que sobram?</summary>\n                <p>A cada despesa, os primeiros participantes na ordem da lista recebem um centavo a mais na sua parte até completar o total. Por exemplo, <span class=\"pt-money-token\">R$ 10</span> entre três pessoas ficam em <span class=\"pt-money-token\">R$ 3,34</span>, <span class=\"pt-money-token\">R$ 3,33</span> e <span class=\"pt-money-token\">R$ 3,33</span>.</p>\n              </details>\n              <details>\n",
    "              <details>\n                <summary>Como são divididos os centavos que sobram?</summary>\n                <p>A cada despesa, os primeiros participantes na ordem da lista recebem um centavo a mais na sua parte até completar o total. Por exemplo, R$ 10 entre três pessoas ficam em R$ 3,34, R$ 3,33 e R$ 3,33.</p>\n              </details>\n              <details>\n"
  ],
  [
    "    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/reader-split-pt.js\"></script>\n    <script src=\"/scripts/reader.js\"></script>\n    <span hidden></span>\n  </body>\n",
    "    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/assets/js/jquery.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"/assets/js/browser.min.js\"></script>\n    <script src=\"/assets/js/breakpoints.min.js\"></script>\n    <script src=\"/assets/js/util.js\"></script>\n    <script src=\"/assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n  </body>\n"
  ]
]);
const hash=value=>createHash('sha256').update(value).digest('hex');
const raw=value=>Buffer.isBuffer(value)?value.toString('utf8'):value;
const attrs=node=>{assert(node);return Object.fromEntries([...node.attributes].sort(([a],[b])=>a.localeCompare(b)))};
const text=node=>{assert(node);return node.textContent.replace(/\s+/g,' ').trim()};
const sorted=rows=>rows.slice().sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const records=(doc,selector)=>doc.querySelectorAll(selector).map(node=>({attrs:attrs(node),text:text(node)}));
const scripts=source=>[...source.matchAll(/<script\b([^>]*)>/g)].filter(m=>/\bsrc=/.test(m[1])).map(m=>attrs(parseStaticPage('<div '+m[1]+'></div>').querySelector('div')));
const schemas=source=>[...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function replaceOne(source,now,was,label){assert.equal(source.split(now).length,2,label);return source.replace(now,()=>was)}
export function normalizeReviewedSplitPtReaderSource(source,file){
  if(file!==splitPtReview.file)return source;
  const value=raw(source);if(typeof value!=='string')return source;
  const pin=hash(value),legacy=pin===splitPtReview.legacy.after;
  if(pin!==splitPtReview.after&&!legacy)return source;
  let result=legacy?replaceOne(value,splitPtReview.legacy.previousQuery,splitPtReview.legacy.currentQuery,'113 exact legacy query'):value;
  assert.equal(hash(result),splitPtReview.after,'113 reviewed current signature');
  for(const[now,was]of splitPtFragments)result=replaceOne(result,now,was,'113 unique sequential literal');
  assert.equal(hash(result),splitPtReview.before,'113 exact original9f bytes');
  if(legacy){result=replaceOne(result,splitPtReview.legacy.currentQuery,splitPtReview.legacy.previousQuery,'113 original legacy query');assert.equal(hash(result),splitPtReview.legacy.before,'113 exact original legacy renderer bytes')}
  return Buffer.isBuffer(source)?Buffer.from(result,'utf8'):result;
}
export function assertSplitPtActiveSemantics(source,original){
  source=raw(source);original=raw(original);const d=parseStaticPage(source),o=parseStaticPage(original);
  assert.deepEqual(attrs(d.querySelector('html')),attrs(o.querySelector('html')),'exact source locale');
  const body=d.querySelector('body');assert.equal(body.className.split(/\s+/)[0],'reader-page');
  for(const name of ['reader-split-calculator','locale-page','reader-split-pt','pt-split-opening-page'])assert(body.className.split(/\s+/).includes(name),name);
  for(const selector of ['title','meta','link[rel="canonical"]','link[hreflang]','time'])assert.deepEqual(records(d,selector),records(o,selector),'exact SEO '+selector);
  assert.deepEqual(schemas(source),schemas(original),'raw schemas remain byte-identical');
  const links=doc=>doc.querySelectorAll('link').filter(n=>!['stylesheet','preconnect','preload'].includes(n.getAttribute('rel'))).map(attrs);
  assert.deepEqual(links(d),links(o),'every original non-style metadata link and all attributes');
  assert.deepEqual(d.querySelectorAll('link').filter(n=>n.getAttribute('rel')==='preload').map(attrs),[{rel:'preload',href:'/scripts/reader-locale-guides.js',as:'script'}]);
  assert.equal(d.querySelectorAll('link').filter(n=>n.getAttribute('rel')==='preconnect').length,0,'retired remote fonts');
  assert.deepEqual(o.querySelectorAll('link').filter(n=>n.getAttribute('rel')==='preconnect').map(attrs),[{rel:'preconnect',href:'https://fonts.googleapis.com'},{rel:'preconnect',href:'https://fonts.gstatic.com',crossorigin:''}]);
  for(const n of d.querySelectorAll('link[rel="stylesheet"]'))assert.deepEqual(attrs(n),{rel:'stylesheet',href:n.getAttribute('href')},'exact stylesheet attributes');

  for(const selector of ['h1','h2','h3','h4','h5','li','p','dt','dd','summary','td','th','blockquote','pre','caption'])assert.deepEqual(sorted(d.querySelector('#main').querySelectorAll(selector).map(text)),sorted(o.querySelector('#main').querySelectorAll(selector).map(text)),'every source text/repetition '+selector);
  assert.deepEqual(d.querySelectorAll('h1,h2,h3,h4,h5').map(text),o.querySelectorAll('h1,h2,h3,h4,h5').map(text),'heading order');
  assert.equal(text(d.querySelector('h1')),'Calculadora para dividir despesas entre amigos');assert.equal(text(d.querySelector('h1 em')),'dividir despesas');assert(!d.querySelector('h1 wbr'));assert(!d.querySelector('.faq-list wbr'));
  assert.deepEqual(records(d,'a[href]'),records(o,'a[href]'),'all original links/attributes/labels/order');
  assert.deepEqual(sorted(records(d,'button').filter(r=>r.attrs.class!=='menu')),sorted(records(o,'button')),'all single original action nodes and attributes');
  assert.deepEqual(records(d,'input,select,textarea'),records(o,'input,select,textarea'),'static inputs and initial values');
  for(const hook of ['data-expenses-list','data-people-list','data-copy-status','data-settlement','data-summary','data-paid','data-share','data-net','data-transfer-status'])assert.deepEqual(records(d,'['+hook+']'),records(o,'['+hook+']'),'exact controller hook '+hook);
  const sections=doc=>doc.querySelectorAll('#main > article > section').map(n=>attrs(n));assert.deepEqual(sections(d),sections(o),'direct section attributes/order');
  const currentSections=d.querySelectorAll('section'),oldSections=o.querySelectorAll('section');assert.equal(currentSections.length,oldSections.length);
  for(let i=0;i<oldSections.length;i++){
    const current={...attrs(currentSections[i])};delete current['data-motion'];delete current['data-reader-split-pt'];assert.deepEqual(current,attrs(oldSections[i]),'every original nested section attribute '+i);
  }
  const ids=d.querySelectorAll('[id]').map(n=>n.id);assert.equal(new Set(ids).size,ids.length);
  const sourceIds=o.querySelectorAll('[id]').map(n=>n.id);assert.deepEqual(ids.filter(id=>!sourceIds.includes(id)).sort(),['navigation','toggle-label']);assert(sourceIds.every(id=>ids.includes(id)));
  for(const node of d.querySelectorAll('[aria-labelledby]'))for(const id of node.getAttribute('aria-labelledby').split(/\s+/))assert(ids.includes(id),'present accessible label '+id);
  const nav=d.querySelector('#navigation');assert.deepEqual(records(nav,'a'),records(o.querySelector('#nav'),'a'),'all seven original nav destinations');assert.equal(nav.querySelectorAll('a').length,7);assert.equal(text(nav.querySelector('a')),'Início');
  const menu=d.querySelector('button.menu');assert.deepEqual(attrs(menu),{class:'menu',type:'button','aria-expanded':'false','aria-controls':'navigation','aria-labelledby':'toggle-label','aria-label':'Abrir menu'});
  assert.equal(text(d.querySelector('#toggle-label .menu')),'Abrir menu');assert.equal(text(d.querySelector('#toggle-label .close')),'Fechar');assert.deepEqual(menu.querySelectorAll('svg').map(n=>n.className),['sym menu','sym close']);assert(menu.querySelectorAll('svg').every(n=>n.getAttribute('aria-hidden')==='true'));
  assert.equal(d.querySelector('.read-progress').getAttribute('aria-hidden'),'true');
  for(const marker of ['portuguese-section','locale-alternates','locale-switch','localized-next-step']){
    const pattern=new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->');assert.equal(source.match(pattern)?.[0],original.match(pattern)?.[0],marker+' raw block');assert(source.match(pattern));
  }
  assert(source.includes('<!-- portuguese-section:end -->\n          <script src="/scripts/reader-locale-guides.js"></script>'));
  assert(source.includes('<script src="/scripts/reader.js"></script>\n    <span hidden></span>'));
  assert.deepEqual(records(d,'details'),records(o,'details'),'all15 source disclosures/FAQ/schema text/attributes');assert.equal(d.querySelectorAll('details').length,15);
  const images=d.querySelectorAll('img').filter(n=>n.getAttribute('src')!=='/images/shared/brand/icon_3_0.png');assert.deepEqual(images.map(n=>({attrs:attrs(n),text:text(n)})),records(o,'img'),'original official badges and QR');assert.equal(d.querySelector('.identity img').getAttribute('alt'),'');
  const opening=d.querySelector('.pt-split-opening'),main=d.querySelector('#main');assert.equal(opening.parentNode,main);assert.equal(d.querySelector('#calculator').closest('article'),null);assert(d.querySelector('#calculator').hasAttribute('data-pt-split-opening'));assert.equal(d.querySelectorAll('[data-expenses-list]')[0].children.filter(n=>n.tagName!=='#text').length,0,'honest pre-init list');
  assert(d.querySelector('[data-action="use-example"]').parentNode===d.querySelector('.calculator-actions'));assert(d.querySelector('.calculator-card').children.indexOf(d.querySelector('.calculator-actions'))<d.querySelector('.calculator-card').children.indexOf(d.querySelector('.calculator-controls')),'example/reset precede currency and preserve Tab order');
  assert.equal(d.querySelector('.lt-heroBody').closest('section').id,'two-payer-example');
  const actions=d.querySelector('[data-result-actions]');assert(actions.hasAttribute('hidden'));assert(actions.hasAttribute('data-reader-split-pt'));assert.equal(d.querySelectorAll('[data-reader-split-pt]').length,1);assert.equal(d.querySelector('[data-copy-status]').parentNode.className,'sp-feedback-space');assert.equal(d.querySelector('[data-copy-status]').getAttribute('aria-live'),'polite');
  const actionChildren=actions.children.filter(n=>n.tagName!=='#text');for(const node of ['.split-result-actions__buttons','.split-result-app-card','[data-tool-transfer]'])assert.equal(actions.querySelector(node).parentNode,actions);assert(actionChildren.indexOf(actions.querySelector('.split-result-actions__buttons'))<actionChildren.indexOf(actions.querySelector('.split-result-app-card')));assert(actionChildren.indexOf(actions.querySelector('.split-result-app-card'))<actionChildren.indexOf(actions.querySelector('[data-tool-transfer]')));
  const table=d.querySelector('.example-table');assert.deepEqual(records(table,'caption,thead,tbody,tr,th,td'),records(o.querySelector('.example-table'),'caption,thead,tbody,tr,th,td'),'entire native labeled table');assert.equal(table.getAttribute('role'),'table');assert.equal(table.querySelectorAll('th').length,3);assert(table.querySelectorAll('th').every(n=>n.getAttribute('scope')==='col'));for(const row of table.querySelectorAll('tbody tr'))for(const[i,cell]of row.querySelectorAll('td').entries())assert.equal(cell.getAttribute('data-label'),text(table.querySelectorAll('th')[i]));
  const scene=d.querySelector('.sp-two-people');assert.equal(scene.getAttribute('aria-hidden'),'true');assert(scene.hasAttribute('data-motion'));assert(scene.className.split(/\s+/).includes('motion-paused'));assert.equal(text(scene),'');assert.equal(scene.querySelector('.sp-equal-mark').getAttribute('data-value'),'R$ 80');assert.deepEqual(scene.querySelectorAll('.sp-person-line').map(n=>[n.getAttribute('data-person'),n.getAttribute('data-value')]),[['Seu amigo','R$ 120'],['Você','R$ 40']]);assert.equal(scene.querySelector('.sp-transfer').getAttribute('data-value'),'R$ 40');assert.equal(scene.querySelectorAll('.sp-comparison-tracks').length,1);assert.equal(d.querySelectorAll('[data-motion]').length,2);
  const oldActive=scripts(original).filter(n=>!n.src.startsWith('/assets/js/'));assert.deepEqual(scripts(source),[{src:'/scripts/reader-locale-guides.js'},...oldActive,{src:'/scripts/reader-split-pt.js'},{src:'/scripts/reader.js'}],'unchanged controller and cache versions plus approved presentation scripts');
  assert.deepEqual(d.querySelectorAll('link[rel="stylesheet"]').map(n=>n.getAttribute('href')),['/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/app-language-support.css','/styles/anniversary-signals.css?v=anniversary-signals-1','/styles/reader.css','/styles/reader-locales.css','/styles/reader-locale-start.css','/styles/reader-split-calculator.css','/styles/reader-split-pt.css']);
  return d;
}
export function assertSplitPtPresentation(css,ui){
  css=raw(css);ui=raw(ui);
  for(const required of ['body.reader-split-pt','font-size:clamp(27px,8.35vw,40px)','min-height:49px','height:calc(1.4em + 24px)','border-color:#97483b','outline:3px solid #287258','order:0','white-space:normal!important','content:attr(data-label) / ""','thead tr{width:max-content','font:inherit','aspect-ratio:119.66407/40','sp-feedback-space:before','sp-feedback-space:after','scroll-margin-block:18px','animation-play-state:paused','prefers-reduced-motion:reduce','@media(scripting:none)','linear-gradient(to right,#458d6b 75%','linear-gradient(to right,#8cbda1 25%','top:calc(1.5em + 7px);bottom:0','split-result-app-card__learn-more{display:block}','site-locale-fallback{display:inline}','padding-block:51.734375px','line-height:.85','margin-bottom:8.5px','margin-top:8.5px','font-size:inherit!important;line-height:inherit!important','width:112px;height:112px','font-weight:680;margin-top:0','#split-result-primary-download[hidden]','iphone-handoff__qr[hidden]','iphone-handoff__instruction[hidden]'])assert(css.includes(required),'active CSS '+required);
  assert.doesNotMatch(css,/@import|https?:|overflow-x\s*:\s*(?:hidden|clip)/);
  for(const required of ['body.reader-split-pt [data-reader-split-pt]',"document.documentElement.lang !== 'pt-BR'",'performance.now() + 700','previousFocus: document.activeElement','fallbackReturn: false',"event.target.matches('textarea[readonly]')",'event.target === operation.previousFocus',"operation.fallbackReturn = false",'selectionchange',"anchor?.closest('#main')",'visibilitychange',"document.visibilityState === 'hidden'",'operation.button.disabled','attributeOldValue: true','characterData: true','replies[operation.action]','feedback.textContent.trim() !== message',"rect.top >= 18 && rect.bottom <= innerHeight - 18","behavior: 'instant'","finally { root.classList.remove('sp-copy-response'); }"])assert(ui.includes(required),'active UI '+required);
  assert.doesNotMatch(ui,/navigator\.(?:clipboard|share)|\bfetch\s*\(|localStorage|sessionStorage|history\.|location\.|\.value\s*=/);
}
export function assertReviewedSplitPtReader(source,original,read){
  assert.equal(hash(source),splitPtReview.after,'113 exact active HTML');assert.equal(hash(original),splitPtReview.before,'113 exact9f');
  const d=assertSplitPtActiveSemantics(source,original),css=raw(read(splitPtReview.cssFile)),ui=raw(read(splitPtReview.uiFile));assertSplitPtPresentation(css,ui);
  assert.equal(hash(css),splitPtReview.css,'113 CSS pin');assert.equal(hash(ui),splitPtReview.ui,'113 UI pin');for(const[file,pin]of Object.entries(splitPtReview.assets))assert.equal(hash(read(file)),pin,'113 active asset '+file);
  assert.equal(normalizeReviewedSplitPtReaderSource(source,splitPtReview.file),original);return d;
}
