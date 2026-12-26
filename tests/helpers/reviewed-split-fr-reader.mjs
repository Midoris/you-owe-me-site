import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';
//099-only full-SHA admission. Every other route or byte variant is untouched.
export const splitFrReview=Object.freeze({
  "file": "fr/outils/calculateur-partage-depenses/index.html",
  "before": "20bf9aaca070f2195edc8569f3aca2abe4915700480cb6d408ef1217dc66f3db",
  "after": "493a57261d7f5a59a7b94ee2383d55a2a1ccc154c6673c591d738c4e2599d3b2",
  "cssFile": "styles/reader-split-fr.css",
  "css": "e4029081b9321ff469ec39911d6b5c3c960e9b8149ad4d5794c105e9839f3521",
  "assets": {
    "scripts/split-expense-calculator.js": "b138f4864d8f01403060aad7407bea18348bf2efd2d42ac994974ff692472480",
    "scripts/split-expense-locale.js": "c94de9e7ae1bb95a3930ff71040c89dee3eb09b64ec01885b784bef59b13c8df",
    "scripts/french-number-input.js": "8996e8157baebba70a15209f27bf048266e83a519e5f989670d24836c243f771",
    "scripts/tool-transfer.js": "beb800bc5d4b8d52f261c3a1a77bbc0ebc41c039bb0db326ac310f19d86ca927",
    "scripts/reader-split-localized.js": "963740a00adb100713dbc8c2837c2d5e67dd9e938af69cb99b227bda8fe73a6f",
    "scripts/reader-split-fr.js": "8d626a3559efb979cbde8c39f6ab975f00934fe389b880a6cbf313c3dcb37fbc",
    "scripts/reader.js": "a3b148db7a2d70eef1f89355ac600ece153fb0a2cc8066e50e1d80d964bb168b",
    "scripts/reader-locale-guides.js": "9a0e9e2389ff8c284a6dbd064b0fcfd9e6a9923307c390f7fa37636a34d34c0b",
    "scripts/iphone-handoff.mjs": "538b75c3c0153fe486ddf8f3e9dcb9390642677c4d09058f11404e126a207399",
    "scripts/app-language-support.js": "77f9c3beff60126b1456d73b808e5e641bd4f681d17ed798aac6016f4abfdab1",
    "scripts/anniversary-announcement.js": "88189613553312a2ef0b668864763793d62f3ee5f012b0e07dd7e707503a476b",
    "scripts/sales.js": "00965c91d934c981e1c5574d5c9b6f29156ae52103a132a52cd079c7a15ebc86",
    "styles/reader.css": "766aacc5391d11824985e944bab086e7956a13abf122316bdfb17c06088aa032",
    "styles/reader-locales.css": "8e4b3f50c6d4636f11920ca40caebdbb07dfc9082d23caefd49b3f32b0fead0a",
    "styles/reader-locale-start.css": "1967a5eac78c8c2413108a71a6ad52937a9f9c122c9d38f01ac3dff4609f7e30",
    "styles/reader-split-calculator.css": "1e2611035c3fab56e113f153d61948cac92fbefc1e256351ad6a3a9e710e11fd",
    "styles/reader-split-es.css": "b1f31b127d267e649d7f423e4ce6dcd02b0b4ed4db85773e6f7b4037f6fbfdaa",
    "images/fr/iphone-handoff/app-store.png": "c242f9fa09e3c1f8ae14adb264ab0f925c0c54061db095052db04577a6b30516"
  }
});
export const splitFrFragments=Object.freeze([
  [
    "    <title>Calculateur gratuit de partage des dépenses : qui doit combien à qui</title>\n    <meta charset=\"utf-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n    <meta name=\"apple-itunes-app\" content=\"app-id=1147058670, affiliate-data=pt=117888502&amp;ct=website_smart_banner\" />\n    <meta name=\"robots\" content=\"index, follow\" />\n",
    "    <title>Calculateur gratuit de partage des dépenses : qui doit combien à qui</title>\n    <meta charset=\"utf-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1, user-scalable=no\" />\n    <meta name=\"apple-itunes-app\" content=\"app-id=1147058670, affiliate-data=pt=117888502&amp;ct=website_smart_banner\" />\n    <meta name=\"robots\" content=\"index, follow\" />\n"
  ],
  [
    "    </script>\n\n    <link rel=\"preload\" href=\"/assets/home/manrope.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n    <link rel=\"preload\" href=\"/assets/home/dm-sans.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n    <link rel=\"preload\" href=\"/scripts/reader-locale-guides.js\" as=\"script\">\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-locales.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-locale-start.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-calculator.css\">\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\">\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\">\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-es.css\">\n    <link rel=\"stylesheet\" href=\"/styles/reader-split-fr.css\">\n\n  </head>\n\n  <body class=\"reader-page reader-split-calculator locale-page reader-split-es reader-split-fr reader-split-localized tools-page calculator-page site-nav-page\" data-reader-split-localized data-reader-split-fr-money>\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n",
    "    </script>\n\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"/assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"/styles/site-locale.css?v=review20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/site-nav.css?v=ar20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/tools.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/split-expense-calculator.css?v=organic-entry-20261011\" />\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/best-next-step.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/anniversary-signals.css?v=anniversary-signals-1\" />\n  </head>\n\n  <body class=\"is-preload tools-page calculator-page site-nav-page\">\n    <div id=\"wrapper\" class=\"fade-in\">\n      <header id=\"header\">\n"
  ],
  [
    "      </header>\n\n      <nav id=\"nav\"><div class=\"identity\"><a href=\"/fr/\"><img src=\"/images/shared/brand/icon_3_0.png\" alt=\"\" width=\"36\" height=\"36\">You Owe Me</a></div>\n        <ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions (en anglais)</a></li><li><a href=\"/features/\">Fonctionnalités (en anglais)</a></li><li><a href=\"/reviews/\">Avis (en anglais)</a></li><li class=\"active\"><a href=\"/tools/\">Outils (en anglais)</a></li><li><a href=\"/compare/\">Comparatifs (en anglais)</a></li><li><a href=\"/blog/\">Blog (en anglais)</a></li>\n        </ul>\n      <div class=\"navend\"><button class=\"menu\" type=\"button\" aria-expanded=\"false\" aria-controls=\"navigation\" aria-label=\"Ouvrir le menu\" aria-labelledby=\"toggle-label\"><span class=\"sr-only\" id=\"toggle-label\"><span class=\"menu\">Ouvrir le menu</span><span class=\"close\">Fermer</span></span><svg class=\"sym menu\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 8h16M4 16h16\"/></svg><svg class=\"sym close\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m5 5 14 14M5 19 19 5\"/></svg></button></div></nav><div class=\"read-progress\" aria-hidden=\"true\"></div>\n\n      <div id=\"main\" role=\"main\">\n        <article class=\"post featured\">\n          <!-- french-section:start -->\n",
    "      </header>\n\n      <nav id=\"nav\">\n        <ul class=\"links\">\n          <li><a href=\"/fr/\">You Owe Me</a></li><li><a href=\"/solutions/\">Solutions (en anglais)</a></li><li><a href=\"/features/\">Fonctionnalités (en anglais)</a></li><li><a href=\"/reviews/\">Avis (en anglais)</a></li><li class=\"active\"><a href=\"/tools/\">Outils (en anglais)</a></li><li><a href=\"/compare/\">Comparatifs (en anglais)</a></li><li><a href=\"/blog/\">Blog (en anglais)</a></li>\n        </ul>\n      </nav>\n\n      <div id=\"main\">\n        <article class=\"post featured\">\n          <!-- french-section:start -->\n"
  ],
  [
    "              <a href=\"/fr/outils/tableau-depenses-colocation/\">Dépenses de colocation</a></nav>\n          <!-- french-section:end -->\n          <script src=\"/scripts/reader-locale-guides.js\"></script>\n          <nav class=\"lt-breadcrumb\" aria-label=\"Fil d’Ariane\">\n            <a href=\"/fr/\">Accueil</a>\n            <span class=\"sf-crumb\"><span aria-hidden=\"true\">/</span> <a href=\"/tools/\">Outils <span class=\"site-locale-fallback\">(en anglais)</span></a></span>\n            <span class=\"sf-crumb\"><span aria-hidden=\"true\">/</span> <span>Calculateur de partage des dépenses</span></span>\n          </nav>\n\n          <section class=\"lt-toolsHero calculator-hero\" data-motion>\n            <div class=\"lt-toolsHeroCopy\">\n              <div class=\"sf-title\">\n              <p class=\"lt-eyebrow\">Outil gratuit</p>\n              <header class=\"major\">\n                <h1><span>Calculateur</span> <em><span>de partage</span> <span>des dépenses</span></em></h1>\n              </header>\n              </div>\n              <div class=\"sf-intro\">\n              <p class=\"lt-heroBody\">\n                Partagez une facture à parts égales ou ajoutez plusieurs dépenses pour savoir qui doit à qui.\n              </p>\n\n              <div class=\"lt-ctaRow\">\n                <div class=\"sf-primary-actions\"><a href=\"#calculator\" class=\"lt-primaryCta\">Commencer le calcul</a>\n                <button type=\"button\" class=\"secondary-action\" data-action=\"use-example\">Utiliser l’exemple</button></div>\n                <a href=\"/tools/\" class=\"lt-textCta\">Voir tous les outils <span class=\"site-locale-fallback\">(en anglais)</span></a>\n              </div>\n              <p class=\"privacy-note\">Vos calculs restent dans ce navigateur, sauf si vous choisissez de poursuivre dans You Owe Me.</p>\n              </div>\n            </div>\n            <div class=\"calculator-hero-visual se-example-flow sf-example-flow\" aria-hidden=\"true\">\n              <small class=\"sf-example-label\">Exemple</small>\n              <span><span class=\"se-payment-route\">Sam <i>→</i> Alex</span> <b>25 $</b></span>\n              <span><span class=\"se-payment-route\">Sam <i>→</i> Mia</span> <b>10 $</b></span>\n            </div>\n          </section>\n",
    "              <a href=\"/fr/outils/tableau-depenses-colocation/\">Dépenses de colocation</a></nav>\n          <!-- french-section:end -->\n          <nav class=\"lt-breadcrumb\" aria-label=\"Fil d’Ariane\">\n            <a href=\"/fr/\">Accueil</a>\n            <span aria-hidden=\"true\">/</span>\n            <a href=\"/tools/\">Outils <span class=\"site-locale-fallback\">(en anglais)</span></a>\n            <span aria-hidden=\"true\">/</span>\n            <span>Calculateur de partage des dépenses</span>\n          </nav>\n\n          <section class=\"lt-toolsHero calculator-hero\">\n            <div class=\"lt-toolsHeroCopy\">\n              <p class=\"lt-eyebrow\">Outil gratuit</p>\n              <header class=\"major\">\n                <h1>Calculateur de partage des dépenses</h1>\n              </header>\n              <p class=\"lt-heroBody\">\n                Partagez une facture à parts égales ou ajoutez plusieurs dépenses pour savoir qui doit à qui.\n              </p>\n              <p class=\"privacy-note\">Vos calculs restent dans ce navigateur, sauf si vous choisissez de poursuivre dans You Owe Me.</p>\n              <div class=\"lt-ctaRow\">\n                <a href=\"#calculator\" class=\"lt-primaryCta\">Commencer le calcul</a>\n                <a href=\"/tools/\" class=\"lt-textCta\">Voir tous les outils <span class=\"site-locale-fallback\">(en anglais)</span></a>\n              </div>\n            </div>\n            <div class=\"calculator-hero-visual\" aria-hidden=\"true\">\n              <span></span>\n              <span></span>\n              <span></span>\n            </div>\n          </section>\n"
  ],
  [
    "                <h2 id=\"calculator-title\">Partager une dépense commune</h2>\n                <p>Saisissez chaque facture comme une dépense. Vérifiez qui a payé et qui la partage.</p>\n                <div class=\"se-header-tools\"><p class=\"calculator-example\" data-example-marker>Exemple — modifiez les détails ou choisissez « Tout effacer ».</p><button type=\"button\" class=\"secondary-action\" data-action=\"clear-all\">Tout effacer</button></div>\n              </div>\n\n",
    "                <h2 id=\"calculator-title\">Partager une dépense commune</h2>\n                <p>Saisissez chaque facture comme une dépense. Vérifiez qui a payé et qui la partage.</p>\n              </div>\n\n"
  ],
  [
    "              <div class=\"validation-message people-limit-message\" id=\"people-message\" aria-live=\"polite\"></div>\n\n\n              <div class=\"calculator-grid\">\n                <div class=\"calculator-editor\">\n\n\n                  <section class=\"calculator-panel\" aria-labelledby=\"expenses-title\">\n",
    "              <div class=\"validation-message people-limit-message\" id=\"people-message\" aria-live=\"polite\"></div>\n\n              <div class=\"calculator-actions\">\n                <button type=\"button\" class=\"secondary-action\" data-action=\"use-example\">Utiliser l’exemple</button>\n                <button type=\"button\" class=\"secondary-action\" data-action=\"clear-all\">Tout effacer</button>\n              </div>\n\n              <div class=\"calculator-grid\">\n                <div class=\"calculator-editor\">\n                  <p class=\"calculator-example\" data-example-marker>Exemple — modifiez les détails ou choisissez « Tout effacer ».</p>\n\n                  <section class=\"calculator-panel\" aria-labelledby=\"expenses-title\">\n"
  ],
  [
    "                <aside class=\"results-panel\" aria-labelledby=\"results-title\">\n                  <div class=\"results-heading\">\n                    <h3 id=\"results-title\" tabindex=\"-1\">Résultats</h3>\n                  </div>\n\n                  <section class=\"result-block settlement-block\" data-motion>\n                    <h4>Qui doit à qui</h4>\n                    <div class=\"settlement-list\" data-settlement></div>\n",
    "                <aside class=\"results-panel\" aria-labelledby=\"results-title\">\n                  <div class=\"results-heading\">\n                    <h3 id=\"results-title\">Résultats</h3>\n                  </div>\n\n                  <section class=\"result-block settlement-block\">\n                    <h4>Qui doit à qui</h4>\n                    <div class=\"settlement-list\" data-settlement></div>\n"
  ],
  [
    "                      <button type=\"button\" class=\"split-result-action\" data-action=\"share-summary\" data-share-summary hidden>Partager le résultat</button>\n                    </div>\n                    <div class=\"se-feedback-space\"><p class=\"copy-status\" aria-live=\"polite\" data-copy-status></p></div>\n                    <section class=\"split-result-app-card\" aria-labelledby=\"split-result-actions-title\">\n                      <h4 id=\"split-result-actions-title\" data-result-app-title>Gardez le suivi jusqu’au dernier remboursement</h4>\n",
    "                      <button type=\"button\" class=\"split-result-action\" data-action=\"share-summary\" data-share-summary hidden>Partager le résultat</button>\n                    </div>\n                    <p class=\"copy-status\" aria-live=\"polite\" data-copy-status></p>\n                    <section class=\"split-result-app-card\" aria-labelledby=\"split-result-actions-title\">\n                      <h4 id=\"split-result-actions-title\" data-result-app-title>Gardez le suivi jusqu’au dernier remboursement</h4>\n"
  ],
  [
    "            <p>Alex, Mia et Sam partagent plusieurs dépenses.</p>\n            <div class=\"example-table-wrap\">\n              <table class=\"example-table\" role=\"table\">\n                <thead role=\"rowgroup\">\n                  <tr role=\"row\">\n                    <th scope=\"col\" role=\"columnheader\" id=\"sf-col-1\">Dépense</th>\n                    <th scope=\"col\" role=\"columnheader\" id=\"sf-col-2\">Payé par</th>\n                    <th scope=\"col\" role=\"columnheader\" id=\"sf-col-3\">À répartir entre</th>\n                  </tr>\n                </thead>\n                <tbody role=\"rowgroup\">\n                  <tr role=\"row\">\n                    <td role=\"cell\" headers=\"sf-col-1\" data-label=\"Dépense\">Courses — 90 USD</td>\n                    <td role=\"cell\" headers=\"sf-col-2\" data-label=\"Payé par\">Alex</td>\n                    <td role=\"cell\" headers=\"sf-col-3\" data-label=\"À répartir entre\">Alex, Mia, Sam</td>\n                  </tr>\n                  <tr role=\"row\">\n                    <td role=\"cell\" headers=\"sf-col-1\" data-label=\"Dépense\">Repas — 60 USD</td>\n                    <td role=\"cell\" headers=\"sf-col-2\" data-label=\"Payé par\">Mia</td>\n                    <td role=\"cell\" headers=\"sf-col-3\" data-label=\"À répartir entre\">Alex, Mia, Sam</td>\n                  </tr>\n                  <tr role=\"row\">\n                    <td role=\"cell\" headers=\"sf-col-1\" data-label=\"Dépense\">Taxi — 30 USD</td>\n                    <td role=\"cell\" headers=\"sf-col-2\" data-label=\"Payé par\">Sam</td>\n                    <td role=\"cell\" headers=\"sf-col-3\" data-label=\"À répartir entre\">Alex, Sam</td>\n                  </tr>\n                </tbody>\n",
    "            <p>Alex, Mia et Sam partagent plusieurs dépenses.</p>\n            <div class=\"example-table-wrap\">\n              <table class=\"example-table\">\n                <thead>\n                  <tr>\n                    <th scope=\"col\">Dépense</th>\n                    <th scope=\"col\">Payé par</th>\n                    <th scope=\"col\">À répartir entre</th>\n                  </tr>\n                </thead>\n                <tbody>\n                  <tr>\n                    <td>Courses — 90 USD</td>\n                    <td>Alex</td>\n                    <td>Alex, Mia, Sam</td>\n                  </tr>\n                  <tr>\n                    <td>Repas — 60 USD</td>\n                    <td>Mia</td>\n                    <td>Alex, Mia, Sam</td>\n                  </tr>\n                  <tr>\n                    <td>Taxi — 30 USD</td>\n                    <td>Sam</td>\n                    <td>Alex, Sam</td>\n                  </tr>\n                </tbody>\n"
  ],
  [
    "    </div>\n\n    <script src=\"/scripts/reader.js\"></script>\n    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/split-expense-locale.js?v=plsplit20261106\"></script>\n",
    "    </div>\n\n    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/split-expense-locale.js?v=plsplit20261106\"></script>\n"
  ],
  [
    "    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/reader-split-localized.js\"></script>\n    <script async src=\"/scripts/reader-split-fr.js\"></script>\n  </body>\n</html>\n",
    "    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script type=\"module\" src=\"/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1\"></script>\n    <script src=\"/assets/js/jquery.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"/assets/js/browser.min.js\"></script>\n    <script src=\"/assets/js/breakpoints.min.js\"></script>\n    <script src=\"/assets/js/util.js\"></script>\n    <script src=\"/assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-support.js?v=kohome20261106\"></script>\n  </body>\n</html>\n"
  ]
]);

const hash=s=>createHash('sha256').update(s).digest('hex');
const attrs=e=>Object.fromEntries([...e.attributes].sort(([a],[b])=>a.localeCompare(b)));
const text=e=>e.textContent.replace(/\s+/g,' ').trim();
const sorted=xs=>xs.slice().sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const collect=(d,selector)=>d.querySelectorAll(selector).map(e=>({attrs:attrs(e),text:text(e)}));
const scripts=s=>[...s.matchAll(/<script\b([^>]*)>/g)].filter(m=>/src=/.test(m[1])).map(m=>attrs(parseStaticPage('<div '+m[1]+'></div>').querySelector('div')));
export function normalizeReviewedSplitFrReaderSource(source,file){
 const buffer=Buffer.isBuffer(source),raw=buffer?source.toString('utf8'):source;
 if(file!==splitFrReview.file||typeof raw!=='string'||hash(raw)!==splitFrReview.after)return source;
 let restored=raw;
 for(const[current,prior]of splitFrFragments){assert.equal(restored.split(current).length,2,'unique099 fragment');restored=restored.replace(current,prior)}
 assert.equal(hash(restored),splitFrReview.before,'exact099 baseline');
 return buffer?Buffer.from(restored):restored;
}
export function assertSplitFrActiveSemantics(source,baseline){
 const d=parseStaticPage(source),b=parseStaticPage(baseline);
 assert.deepEqual(attrs(d.querySelector('html')),{lang:'fr',dir:'ltr'});
 const body=d.querySelector('body');assert.equal(body.className.split(/\s+/)[0],'reader-page');
 for(const flag of ['data-reader-split-localized','data-reader-split-fr-money'])assert(body.hasAttribute(flag),flag);
 assert(body.className.includes('reader-split-fr'));
 assert.deepEqual(collect(d,'title'),collect(b,'title'));
 assert.deepEqual(collect(d,'meta').filter(e=>e.attrs.name!=='viewport'),collect(b,'meta').filter(e=>e.attrs.name!=='viewport'));
 assert.deepEqual(attrs(d.querySelector('meta[name="viewport"]')),{name:'viewport',content:'width=device-width, initial-scale=1'});
 const heads=q=>q.querySelectorAll('link').filter(e=>['canonical','alternate','icon','apple-touch-icon'].includes(e.getAttribute('rel'))).map(attrs);
 assert.deepEqual(heads(d),heads(b));
 assert.deepEqual(collect(d,'script[type="application/ld+json"]'),collect(b,'script[type="application/ld+json"]'));
 assert.deepEqual(sorted(collect(d,'a[href]')),sorted(collect(b,'a[href]')));
 const menu=d.querySelector('#nav .navend button.menu');assert.ok(menu);assert.deepEqual(attrs(menu),{'aria-controls':'navigation','aria-expanded':'false','aria-label':'Ouvrir le menu','aria-labelledby':'toggle-label',class:'menu',type:'button'});assert.equal(text(menu),'Ouvrir le menuFermer');
 const controls=d.querySelectorAll('button,input,select,textarea,form').filter(e=>e!==menu).map(e=>({attrs:attrs(e),text:text(e)}));assert.deepEqual(sorted(controls),sorted(collect(b,'button,input,select,textarea,form')));
 assert.deepEqual(d.querySelectorAll('p').map(text).sort(),b.querySelectorAll('p').map(text).sort());
 assert.deepEqual(d.querySelectorAll('h1,h2,h3,h4,h5').map(text),b.querySelectorAll('h1,h2,h3,h4,h5').map(text));
 const ids=d.querySelectorAll('[id]').map(e=>e.id),oldIds=b.querySelectorAll('[id]').map(e=>e.id);
 assert.equal(ids.length,new Set(ids).size);assert.deepEqual(ids.slice().sort(),[...oldIds,'navigation','toggle-label','sf-col-1','sf-col-2','sf-col-3'].sort());
 const faq=q=>q.querySelectorAll('.faq-list details').map(e=>({summary:text(e.querySelector('summary')),paragraphs:e.querySelectorAll('p').map(text),attrs:attrs(e)}));
 assert.equal(faq(d).length,13);assert.deepEqual(faq(d),faq(b));assert.equal(d.querySelectorAll('details').length,15);assert.deepEqual(d.querySelectorAll('details>summary').map(text),b.querySelectorAll('details>summary').map(text));
 assert.deepEqual(collect(d,'time'),collect(b,'time'));assert.equal(d.querySelector('time').getAttribute('datetime'),'2026-11-14');
 assert(source.indexOf('class="lt-pageMeta"')>source.indexOf('class="lt-finalCta"'));
 for(const marker of ['locale-alternates','french-section','localized-next-step','locale-switch']){
  const block=s=>s.match(new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->'))?.[0];
  assert.ok(block(source),marker);assert.equal(block(source),block(baseline),marker);
 }
 assert.deepEqual(collect(d,'img').filter(e=>!(e.attrs.alt===''&&e.attrs.src==='/images/shared/brand/icon_3_0.png')),collect(b,'img'));
 const nav=d.querySelector('#nav');assert.equal(nav.querySelectorAll('a').length,7);assert.equal(nav.querySelectorAll('.identity').length,1);
 assert.equal(d.querySelector('#navigation').getAttribute('class'),'links');assert.equal(d.querySelector('#toggle-label').textContent,'Ouvrir le menuFermer');
 assert(d.querySelector('[data-action="use-example"]').closest('.calculator-hero'));
 assert(d.querySelector('[data-action="clear-all"]').closest('.calculator-card-header'));
 assert.equal(d.querySelector('#results-title').getAttribute('tabindex'),'-1');
 assert(d.querySelector('[data-copy-status]').closest('.se-feedback-space'));assert.equal(d.querySelectorAll('[data-copy-status]').length,1);
 for(const hook of ['data-settlement','data-summary','data-paid','data-share','data-net','data-result-actions','data-tool-transfer','data-transfer-status','data-example-marker','data-people-list','data-people-summary','data-expenses-list','data-copy-status','data-share-summary','data-result-app-title','data-result-app-message','data-anniversary-announcement']){const selector='['+hook+']';assert.equal(d.querySelectorAll(selector).length,1,hook);assert.deepEqual(collect(d,selector),collect(b,selector),hook);}
 const table=d.querySelector('.example-table'),prior=b.querySelector('.example-table');assert.equal(table.getAttribute('role'),'table');
 assert.deepEqual(table.querySelectorAll('th,td').map(text),prior.querySelectorAll('th,td').map(text));
 const th=table.querySelectorAll('th');assert.equal(th.length,3);assert.equal(table.querySelectorAll('tbody tr').length,3);
 table.querySelectorAll('tbody tr').forEach(row=>row.querySelectorAll('td').forEach((cell,i)=>{assert.equal(cell.getAttribute('role'),'cell');assert.equal(cell.getAttribute('headers'),th[i].id);assert.equal(cell.getAttribute('data-label'),text(th[i]));assert.equal(th[i].getAttribute('scope'),'col')}));
 const expectedScripts=[{src:'/scripts/reader-locale-guides.js'},{src:'/scripts/reader.js'},...scripts(baseline).filter(e=>!e.src.startsWith('/assets/js/')),{src:'/scripts/reader-split-localized.js'},{async:'',src:'/scripts/reader-split-fr.js'}];
 assert.deepEqual(scripts(source),expectedScripts);
 assert.deepEqual(d.querySelectorAll('link[rel="stylesheet"]').map(e=>e.getAttribute('href')),['/styles/reader.css','/styles/reader-locales.css','/styles/reader-locale-start.css','/styles/reader-split-calculator.css','/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/app-language-support.css','/styles/anniversary-signals.css?v=anniversary-signals-1','/styles/reader-split-es.css','/styles/reader-split-fr.css']);
 assert.equal(text(d.querySelector('.sf-example-flow')),'Exemple Sam → Alex 25 $ Sam → Mia 10 $');
 assert.equal(d.querySelector('.sf-example-flow').getAttribute('aria-hidden'),'true');
 assert.equal(d.querySelector('[data-iphone-handoff]').getAttribute('data-iphone-handoff-replaces'),'split-result-primary-download');
 assert.equal(d.querySelector('[data-iphone-handoff]').getAttribute('data-iphone-handoff-mode'),'visible');
 return d;
}
export function assertReviewedSplitFrReader(source,baseline,read){
 const d=assertSplitFrActiveSemantics(source,baseline);
 assert.equal(hash(source),splitFrReview.after,'exact099 active HTML');assert.equal(hash(baseline),splitFrReview.before,'exact099 original');
 const css=read(splitFrReview.cssFile).toString();assert.equal(hash(css),splitFrReview.css,'exact099 CSS');
 for(const pin of ['body.reader-split-fr','@container sf-page (min-width:70em)','prefers-reduced-motion:reduce','motion-paused','white-space:normal','thead tr{display:flex'])assert(css.includes(pin),pin);
 assert.doesNotMatch(css,/overflow-x\s*:\s*hidden|@import\b|https?:/);
 for(const[file,pin]of Object.entries(splitFrReview.assets))assert.equal(hash(read(file)),pin,file);
 return d;
}
