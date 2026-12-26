import {normalizeReviewedFrTop10Source} from "./reviewed-fr-top10.mjs";
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';
// 101 only: exact reviewed fragment inverse, plus independent current DOM assertions.
export const borrowFrReview=Object.freeze({
  "file": "fr/blog/comment-demander-de-l-argent-a-un-ami/index.html",
  "before": "e95503af2ccb9f88f926b68ff16ac1eb8506af031a1e516323ebb41f2c83778c",
  "after": "b04695ed0bf4afc21343cc80c0b82a0451b85b3cc71db846d67b356a571d1a7a",
  "cssFile": "styles/reader-borrow-message-fr.css",
  "css": "bace247c91e24f47681a2ea567cf426195c0703bb7694d8912933c9867b3d69f",
  "assets": {
    "scripts/borrow-fr.js": "03af4f32565b5f2dd24d216438498cd9e202e76e6d54918e50077e0cb2914dc2",
    "scripts/reader-borrow-message-es.js": "f47279afcc711813098df2a020e0ee34493789020d06220c5d5fc2bc6d42dc15",
    "scripts/reader.js": "a3b148db7a2d70eef1f89355ac600ece153fb0a2cc8066e50e1d80d964bb168b",
    "scripts/sales.js": "00965c91d934c981e1c5574d5c9b6f29156ae52103a132a52cd079c7a15ebc86",
    "scripts/analytics.js": "6f6afd2dc2865fbc5bcd6e72f89cd6dc05744d01cd38ac8043456dd9d46062c0",
    "scripts/app-language-support.js": "77f9c3beff60126b1456d73b808e5e641bd4f681d17ed798aac6016f4abfdab1",
    "scripts/iphone-handoff.mjs": "538b75c3c0153fe486ddf8f3e9dcb9390642677c4d09058f11404e126a207399",
    "styles/reader-locales.css": "8e4b3f50c6d4636f11920ca40caebdbb07dfc9082d23caefd49b3f32b0fead0a",
    "styles/reader-locale-start.css": "1967a5eac78c8c2413108a71a6ad52937a9f9c122c9d38f01ac3dff4609f7e30",
    "images/fr/app-store/download-on-the-app-store-black.svg": "86b6a05f6c8ac9e9a0637edf4f15420d06c8c7bc69662792a46793c1f948b023",
    "images/fr/iphone-handoff/app-store.png": "c242f9fa09e3c1f8ae14adb264ab0f925c0c54061db095052db04577a6b30516"
  }
});
export const borrowFrFragments=Object.freeze([
  [
    "    }\n        }\n      ]\n    }\n  ]\n}\n    </script>\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-articles.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-locales.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-locale-start.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-borrow-message-fr.css\" />\n  </head>\n\n<body class=\"reader-page article locale-page reader-borrow-message-fr reader-borrow-message-es is-preload borrow-fr-page site-nav-page\"><div id=\"wrapper\" class=\"fade-in\"><header id=\"header\"><a href=\"/fr/\" class=\"logo\">You Owe Me</a></header><div class=\"read-progress\" aria-hidden=\"true\"></div><nav id=\"nav\"><div class=\"identity\"><a href=\"/fr/\"><img src=\"/images/shared/brand/icon_3_0.png\" width=\"36\" height=\"36\" alt=\"\" />You Owe Me</a></div><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">Solutions (en anglais)</a></li><li><a h",
    "    }\n        }\n      ]\n    }\n  ]\n}\n    </script>\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"/assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"/styles/site-nav.css?v=ar20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/site-locale.css?v=review20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/borrow-fr.css?v=borrowfr20261212-1\" />\n  </head>\n\n<body class=\"is-preload borrow-fr-page site-nav-page\"><div id=\"wrapper\" class=\"fade-in\"><header id=\"header\"><a href=\"/fr/\" class=\"logo\">You Owe Me</a></header><nav id=\"nav\"><ul class=\"links\">\n          <li><a href=\"/fr/\">You Owe Me</a></li><li><a href=\"/solutions/\">Solutions (en anglais)</a></li><li><a h"
  ],
  [
    "ctive\"><a href=\"/blog/\">Blog (en anglais)</a></li>\n        </ul><div class=\"navend\"><button class=\"menu\" type=\"button\" aria-label=\"Ouvrir le menu\" aria-labelledby=\"toggle-label\" aria-controls=\"navigation\" aria-expanded=\"false\"><span class=\"sr-only\" id=\"toggle-label\"><span class=\"menu\">Ouvrir le menu</span><span class=\"close\">Fermer</span></span><svg class=\"sym menu\" viewBox=\"0 0 24 24\" width=\"23\" height=\"23\" aria-hidden=\"true\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg><svg class=\"sym close\" viewBox=\"0 0 24 24\" width=\"23\" height=\"23\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button></div></nav><main id=\"main\"><article class=\"post featured\" data-reader-borrow-message>\n          <!-- french-section:start -->\n          <details clas",
    "ctive\"><a href=\"/blog/\">Blog (en anglais)</a></li>\n        </ul></nav><main id=\"main\"><article class=\"post featured\">\n          <!-- french-section:start -->\n          <details clas"
  ],
  [
    "ation</a></nav></details>\n          <!-- french-section:end -->\n<div class=\"bmfr-banner banner\"><nav class=\"borrow-fr-breadcrumb\" aria-label=\"Demander de l’argent",
    "ation</a></nav></details>\n          <!-- french-section:end -->\n<nav class=\"borrow-fr-breadcrumb\" aria-label=\"Demander de l’argent"
  ],
  [
    "argent entre amis</p><h1 id=\"page-title\">Demander à un ami de te <em>prêter de l’argent</em></h1><p class=\"borrow-fr-lead\">Précise la somme, la raison et ce que tu peux rembourser. Laisse à ton ami la possibilité de refuser.</p></div><aside class=\"borrow-fr-visual borrow-fr-card borrow-es-card borrow-fr-sms-example\" aria-labelledby=\"message-preview-tit",
    "argent entre amis</p><h1 id=\"page-title\">Demander à un ami de te prêter de l’argent</h1><p class=\"borrow-fr-lead\">Précise la somme, la raison et ce que tu peux rembourser. Laisse à ton ami la possibilité de refuser.</p></div><aside class=\"borrow-fr-visual borrow-fr-card borrow-fr-sms-example\" aria-labelledby=\"message-preview-tit"
  ],
  [
    "opose de te rembourser <span class=\"borrow-fr-money\">40 €</span> <span class=\"bmfr-date-mark\" data-motion>le 15</span> de chacun des trois prochains mois. Si ce n’est pas possible pou",
    "opose de te rembourser <span class=\"borrow-fr-money\">40 €</span> le 15 de chacun des trois prochains mois. Si ce n’est pas possible pou"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_sms_exa",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_sms_exa"
  ],
  [
    "r l’exemple de SMS ou WhatsApp\" hidden>Copier l’exemple</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></aside><div class=\"borrow-fr-hero-followups\"><div class=\"borrow",
    "r l’exemple de SMS ou WhatsApp\" hidden>Copier l’exemple</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></aside><div class=\"borrow-fr-hero-followups\"><div class=\"borrow"
  ],
  [
    "an class=\"borrow-fr-brand\">You Owe Me</span>.</p></div></section>\n</div><div class=\"bmfr-reading reading\"><div class=\"copy\"><section class=\"borrow-fr-section\" id=\"messages\" aria-labelledby=",
    "an class=\"borrow-fr-brand\">You Owe Me</span>.</p></div></section><p class=\"borrow-fr-byline\">Par Ievgenii Iablonskyi · Publié le <time datetime=\"2026-10-31\">31 octobre 2026</time></p>\n<section class=\"borrow-fr-section\" id=\"messages\" aria-labelledby="
  ],
  [
    "v class=\"borrow-fr-message-grid\">\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-1\" tabindex=\"-1\" data-template-id=\"fr_",
    "v class=\"borrow-fr-message-grid\">\n<article class=\"borrow-fr-card template-card\" id=\"message-1\" tabindex=\"-1\" data-template-id=\"fr_"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_short_a",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_short_a"
  ],
  [
    "ge : Faire une demande courte\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-2\" tabindex=\"-1\" data-template-i",
    "ge : Faire une demande courte\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-2\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_clear_a",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_clear_a"
  ],
  [
    "un remboursement en deux fois\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-3\" tabindex=\"-1\" data-template-i",
    "un remboursement en deux fois\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-3\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_cannot_",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_cannot_"
  ],
  [
    "ître la date de remboursement\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-4\" tabindex=\"-1\" data-template-i",
    "ître la date de remboursement\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-4\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_cover_s",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_cover_s"
  ],
  [
    "r une avance pour une dépense\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-5\" tabindex=\"-1\" data-template-i",
    "r une avance pour une dépense\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-5\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_slightl",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_slightl"
  ],
  [
    ": Dire que la demande te gêne\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-6\" tabindex=\"-1\" data-template-i",
    ": Dire que la demande te gêne\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-6\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_respect",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_respect"
  ],
  [
    "e message : Accepter un refus\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-7\" tabindex=\"-1\" data-template-i",
    "e message : Accepter un refus\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-7\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_reply_a",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_reply_a"
  ],
  [
    "nfirmer l’accord après un oui\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n<article class=\"borrow-fr-card borrow-es-card template-card\" id=\"message-8\" tabindex=\"-1\" data-template-i",
    "nfirmer l’accord après un oui\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-fr-card template-card\" id=\"message-8\" tabindex=\"-1\" data-template-i"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_need_mo",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_need_mo"
  ],
  [
    "tu as besoin de plus de temps\" hidden>Copier le message</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article>\n</div></section>\n<section class=\"borrow-fr-section\" i",
    "tu as besoin de plus de temps\" hidden>Copier le message</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n</div></section>\n<section class=\"borrow-fr-section\" i"
  ],
  [
    "=\"accord-title\">Un accord n’est pas encore un versement reçu</h2><div class=\"bmfr-agreement-trail\" aria-hidden=\"true\" data-motion><div><span>120 €</span><i></i></div><ol><li><strong>40 €</strong><span>le 15</span></li><li><strong>40 €</strong><span>le 15</span></li><li><strong>40 €</strong><span>le 15</span></li></ol></div>\n<p>Notez ce que vous avez prévu. Enregistre le prêt comme reçu q",
    "=\"accord-title\">Un accord n’est pas encore un versement reçu</h2>\n<p>Notez ce que vous avez prévu. Enregistre le prêt comme reçu q"
  ],
  [
    "vue n’est pas un paiement effectué.</p>\n<article class=\"borrow-fr-card borrow-es-card borrow-fr-record\"><h3>Un modèle pour garder une trace de vo",
    "vue n’est pas un paiement effectué.</p>\n<article class=\"borrow-fr-card borrow-fr-record\"><h3>Un modèle pour garder une trace de vo"
  ],
  [
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><div class=\"bmfr-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_record\"",
    "vaScript est désactivé. Tu peux sélectionner le texte et le copier manuellement.</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"fr_friend_borrow_record\""
  ],
  [
    "ier le modèle d’accord de prêt\" hidden>Copier le modèle</button><div class=\"bmfr-feedback-space\"><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fonction de copie de ton appareil.\"></span><span data-reserve=\"La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.\"></span></span></div></div></article><p>Si vous changez un montant ou une date, confirmez-l",
    "ier le modèle d’accord de prêt\" hidden>Copier le modèle</button><p class=\"borrow-fr-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article><p>Si vous changez un montant ou une date, confirmez-l"
  ],
  [
    "\"exemple\" aria-labelledby=\"exemple-title\"><h2 id=\"exemple-title\"><span class=\"bmfr-ending\">Exemple :</span> <span class=\"borrow-fr-money\">120 €</span> reçus, <span class=\"b",
    "\"exemple\" aria-labelledby=\"exemple-title\"><h2 id=\"exemple-title\">Exemple : <span class=\"borrow-fr-money\">120 €</span> reçus, <span class=\"b"
  ],
  [
    "role=\"region\" aria-labelledby=\"exemple-title\" tabindex=\"0\"><table id=\"bmfr-example-table\" role=\"table\" aria-labelledby=\"exemple-title\"><thead role=\"rowgroup\"><tr role=\"row\"><th scope=\"col\" id=\"bmfr-col-1\" role=\"columnheader\">Étape</th><th scope=\"col\" id=\"bmfr-col-2\" role=\"columnheader\">Ce qui est noté</th><th scope=\"col\" id=\"bmfr-col-3\" role=\"columnheader\">Reste à rembourser</th></tr></thead><tbody role=\"rowgroup\"><tr role=\"row\"><td role=\"cell\" headers=\"bmfr-col-1\" data-label=\"Étape\">Hugo accepte</td><td role=\"cell\" headers=\"bmfr-col-2\" data-label=\"Ce qui est noté\">Accord pour un prêt de <span class=\"borrow-fr-money\">120 €</span>. L’argent n’est pas encore arrivé.</td><td role=\"cell\" headers=\"bmfr-col-3\" data-label=\"Reste à rembourser\">Aucun montant reçu pour le moment.</td></tr><tr role=\"row\"><td role=\"cell\" headers=\"bmfr-col-1\" data-label=\"Étape\">Emma reçoit l’argent</td><td role=\"cell\" headers=\"bmfr-col-2\" data-label=\"Ce qui est noté\"><span class=\"borrow-fr-money\">120 €</span> reçus.</td><td role=\"cell\" headers=\"bmfr-col-3\" data-label=\"Reste à rembourser\"><span class=\"borrow-fr-money\">120 €</span></td></tr><tr role=\"row\"><td role=\"cell\" headers=\"bmfr-col-1\" data-label=\"Étape\">Emma rembourse <span class=\"borrow-fr-money\">40 €</span></td><td role=\"cell\" headers=\"bmfr-col-2\" data-label=\"Ce qui est noté\">Premier paiement de <span class=\"borrow-fr-money\">40 €</span> effectué.</td><td role=\"cell\" headers=\"bmfr-col-3\" data-label=\"Reste à rembourser\"><span class=\"borrow-fr-money\">80 €</span></td></tr><tr role=\"row\"><td role=\"cell\" headers=\"bmfr-col-1\" data-label=\"Étape\">La prochaine date approche</td><td role=\"cell\" headers=\"bmfr-col-2\" data-label=\"Ce qui est noté\">Le calendrier est revu. Aucun nouveau paiement n’a encore été effectué.</td><td role=\"cell\" headers=\"bmfr-col-3\" data-label=\"Reste à rembourser\">Toujours <span class=\"borrow-fr-money\">80 €</span></td></tr></tb",
    "role=\"region\" aria-labelledby=\"exemple-title\" tabindex=\"0\"><table><thead><tr><th scope=\"col\">Étape</th><th scope=\"col\">Ce qui est noté</th><th scope=\"col\">Reste à rembourser</th></tr></thead><tbody><tr><td>Hugo accepte</td><td>Accord pour un prêt de <span class=\"borrow-fr-money\">120 €</span>. L’argent n’est pas encore arrivé.</td><td>Aucun montant reçu pour le moment.</td></tr><tr><td>Emma reçoit l’argent</td><td><span class=\"borrow-fr-money\">120 €</span> reçus.</td><td><span class=\"borrow-fr-money\">120 €</span></td></tr><tr><td>Emma rembourse <span class=\"borrow-fr-money\">40 €</span></td><td>Premier paiement de <span class=\"borrow-fr-money\">40 €</span> effectué.</td><td><span class=\"borrow-fr-money\">80 €</span></td></tr><tr><td>La prochaine date approche</td><td>Le calendrier est revu. Aucun nouveau paiement n’a encore été effectué.</td><td>Toujours <span class=\"borrow-fr-money\">80 €</span></td></tr></tb"
  ],
  [
    "faq\"><details><summary>Comment demander de l’argent à un ami par <span class=\"bmfr-ending\">message ?</span></summary><p>Indique un montant précis, explique brièvement pourq",
    "faq\"><details><summary>Comment demander de l’argent à un ami par message ?</summary><p>Indique un montant précis, explique brièvement pourq"
  ],
  [
    "ls><details><summary>Que dire si je ne sais pas quand je pourrai <span class=\"bmfr-ending\">rembourser ?</span></summary><p>Explique-le avant que ton ami te prête l’argent. Tu ",
    "ls><details><summary>Que dire si je ne sais pas quand je pourrai rembourser ?</summary><p>Explique-le avant que ton ami te prête l’argent. Tu "
  ],
  [
    ".</p></details><details><summary>Comment demander sans mettre la <span class=\"bmfr-ending\">pression ?</span></summary><p>Fais une demande claire et n’utilise pas votre amiti",
    ".</p></details><details><summary>Comment demander sans mettre la pression ?</summary><p>Fais une demande claire et n’utilise pas votre amiti"
  ],
  [
    "tails><details><summary>Est-ce la même chose que demander à être <span class=\"bmfr-ending\">remboursé ?</span></summary><p>Non. Ici, tu demandes de l’argent que tu comptes ren",
    "tails><details><summary>Est-ce la même chose que demander à être remboursé ?</summary><p>Non. Ici, tu demandes de l’argent que tu comptes ren"
  ],
  [
    "ls><details><summary>Devons-nous tous les deux installer You Owe <span class=\"bmfr-ending\">Me ?</span></summary><p>Non. Tu peux copier les messages sans l’app. Si tu u",
    "ls><details><summary>Devons-nous tous les deux installer You Owe Me ?</summary><p>Non. Tu peux copier les messages sans l’app. Si tu u"
  ],
  [
    "embourser.</p></a></div></section><!-- localized-next-step:end --></div></div><p class=\"borrow-fr-byline\">Par Ievgenii Iablonskyi · Publié le <time datetime=\"2026-10-31\">31 octobre 2026</time></p></article></main>\n<div id=\"copyright\">\n        <ul>\n        <!--",
    "embourser.</p></a></div></section><!-- localized-next-step:end --></article></main>\n<div id=\"copyright\">\n        <ul>\n        <!--"
  ],
  [
    "        </ul>\n      </div>\n    </div>\n\n    <script src=\"/scripts/reader.js\"></script><span hidden></span>\n    <script src=\"/scripts/reader-borrow-message-es.js\"></script>\n    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/borrow-fr.js?v=borrowfr20261212-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script src=\"/scripts/app-language-suppor",
    "        </ul>\n      </div>\n    </div>\n\n    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/borrow-fr.js?v=borrowfr20261212-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script src=\"/assets/js/jquery.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"/assets/js/browser.min.js\"></script>\n    <script src=\"/assets/js/breakpoints.min.js\"></script>\n    <script src=\"/assets/js/util.js\"></script>\n    <script src=\"/assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/app-language-suppor"
  ]
]);
const hash=value=>createHash('sha256').update(value).digest('hex');
const attrs=node=>Object.fromEntries([...node.attributes]);
const text=node=>node.textContent;
const values=(doc,selector)=>doc.querySelectorAll(selector).map(node=>({attrs:attrs(node),text:text(node)}));
export function normalizeReviewedBorrowFrReaderSource(source,file){
 source=normalizeReviewedFrTop10Source(source,file);
  if(file!==borrowFrReview.file||hash(source)!==borrowFrReview.after)return source;
  const buffer=Buffer.isBuffer(source);let result=buffer?source.toString('utf8'):source;
  for(const[current,prior]of borrowFrFragments){
    assert.equal(result.split(current).length,2,'unique exact101 fragment');
    result=result.replace(current,()=>prior);
  }
  assert.equal(hash(result),borrowFrReview.before,'exact9f source');
  return buffer?Buffer.from(result):result;
}
export function assertBorrowFrReaderSemantics(source,baseline,read){
  source=source.toString();baseline=baseline.toString();
  const d=parseStaticPage(source),p=parseStaticPage(baseline);
  assert.equal(d.querySelector('html').getAttribute('lang'),'fr');
  for(const selector of ['meta','title','h1','h2','h3','time'])assert.deepEqual(values(d,selector),values(p,selector),'all source '+selector);
  const schemas=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.deepEqual(schemas(source),schemas(baseline),'complete authored schemas');
  for(const marker of ['french-section','locale-alternates','locale-switch','localized-next-step']){
    const pattern=new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->');
    assert.equal(source.match(pattern)[0],baseline.match(pattern)[0],'raw '+marker);
  }
  assert.deepEqual(values(d,'a'),values(p,'a'),'all links in original order, with exact attributes and text');
  const headLinks=doc=>doc.querySelectorAll('link').filter(e=>!['stylesheet','preconnect'].includes(e.getAttribute('rel'))).map(e=>attrs(e));assert.deepEqual(headLinks(d),headLinks(p),'all original non-style head links');
  for(const selector of ['blockquote','pre'])assert.deepEqual(d.querySelectorAll(selector).map(text),p.querySelectorAll(selector).map(text),'raw source '+selector);
  const paragraphs=doc=>doc.querySelectorAll('p').map(text).sort();assert.deepEqual(paragraphs(d),paragraphs(p),'all authored paragraphs, counts and no hidden additions');
  const ids=d.querySelectorAll('[id]').map(e=>e.id);assert.equal(ids.length,new Set(ids).size,'unique IDs');
  assert.deepEqual(ids.slice().sort(),p.querySelectorAll('[id]').map(e=>e.id).concat(['navigation','toggle-label','bmfr-example-table','bmfr-col-1','bmfr-col-2','bmfr-col-3']).sort(),'all original IDs plus exact table/shell additions');
  const root=d.querySelector('article[data-reader-borrow-message]');assert.equal(root,d.querySelector('article.post'));
  assert.equal(d.querySelector('body').className,'reader-page article locale-page reader-borrow-message-fr reader-borrow-message-es is-preload borrow-fr-page site-nav-page');
  assert.equal(d.querySelector('.bmfr-reading').className,'bmfr-reading reading');assert.equal(d.querySelector('.bmfr-reading').querySelector('.copy').querySelectorAll('section.borrow-fr-section').length,7);
  assert.ok(d.querySelector('body').className.split(/\s+/).includes('reader-borrow-message-es'),'explicit shared presentation opt-in');
  assert.equal(d.querySelector('.read-progress').getAttribute('aria-hidden'),'true');
  const menu=d.querySelector('button.menu');assert.equal(menu.getAttribute('aria-label'),'Ouvrir le menu');assert.equal(menu.getAttribute('aria-labelledby'),'toggle-label');assert.equal(menu.getAttribute('aria-controls'),'navigation');assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(d.querySelector('#toggle-label .menu').textContent,'Ouvrir le menu');assert.equal(d.querySelector('#toggle-label .close').textContent,'Fermer');
  const attributeValues=(doc,name)=>doc.querySelectorAll('['+name+']').map(e=>e.getAttribute(name)).sort();
  for(const name of ['lang','dir'])assert.deepEqual(attributeValues(d,name),attributeValues(p,name),'all source '+name);
  assert.deepEqual(attributeValues(d,'aria-label'),attributeValues(p,'aria-label').concat(['Ouvrir le menu']).sort(),'every original label plus menu');
  assert.deepEqual(attributeValues(d,'aria-labelledby'),attributeValues(p,'aria-labelledby').concat(['toggle-label','exemple-title']).sort(),'every original association plus table/menu');
  assert.deepEqual(values(d,'[role="region"]'),values(p,'[role="region"]'),'original table region');
  assert.equal(d.querySelectorAll('details').length,8);assert.deepEqual(d.querySelectorAll('details').map(text),p.querySelectorAll('details').map(text),'all eight native disclosures');
  assert.equal(d.querySelectorAll('[data-copy-template]').length,10);assert.equal(d.querySelectorAll('[data-copy-status]').length,10);assert.equal(d.querySelectorAll('.template-card').length,8);
  assert.equal(d.querySelectorAll('input,textarea,select,form').length,0,'no new data collection');
  const oldCards=p.querySelectorAll('.borrow-fr-card').filter(e=>e.querySelector('button'));
  const cards=d.querySelectorAll('.borrow-fr-card').filter(e=>e.querySelector('button'));assert.equal(cards.length,10);
  cards.forEach((card,i)=>{
    const prior=oldCards[i],expected=attrs(prior);expected.class=expected.class.replace('borrow-fr-card','borrow-fr-card borrow-es-card');assert.deepEqual(attrs(card),expected,'copy-card attributes '+i);
    const button=card.querySelector('button'),status=card.querySelector('[data-copy-status]');
    assert.deepEqual(attrs(button),attrs(prior.querySelector('button')),'exact copy attributes '+i);assert.equal(button.textContent,prior.querySelector('button').textContent,'exact button label '+i);
    assert.deepEqual(attrs(status),attrs(prior.querySelector('[data-copy-status]')),'unchanged live region '+i);assert.equal(status.textContent,'');
    assert.equal(card.querySelector('.template-card__message').textContent,prior.querySelector('.template-card__message').textContent,'verbatim source '+i);
    assert.equal(card.querySelector('[data-copy-hint]').textContent,prior.querySelector('[data-copy-hint]').textContent,'noJS hint '+i);
    assert.ok(button.hasAttribute('hidden'));assert.ok(button.closest('.bmfr-copy-action'),'action wrapper '+i);assert.equal(button.closest('.bmfr-copy-action'),status.closest('.bmfr-copy-action'),'original status stays with original button');
    assert.equal(status.parentNode.className,'bmfr-feedback-space');
    assert.equal(card.querySelector('.bmfr-feedback-measure').getAttribute('aria-hidden'),'true');
    assert.deepEqual(card.querySelectorAll('[data-reserve]').map(e=>e.getAttribute('data-reserve')),['Message copié. Vérifie les informations avant de l’envoyer.','Le texte est sélectionné. Utilise la fonction de copie de ton appareil.','La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.'],'exact reserve101 '+i);
  });
  const hero=d.querySelector('.borrow-fr-hero'),parts=hero.children.filter(e=>e.tagName!=='#text');assert.deepEqual(parts.map(e=>e.className),['borrow-fr-hero-copy','borrow-fr-visual borrow-fr-card borrow-es-card borrow-fr-sms-example','borrow-fr-hero-followups']);assert.equal(hero.querySelector('.bmfr-date-mark').textContent,'le 15');assert.ok(hero.querySelector('.bmfr-date-mark').hasAttribute('data-motion'));
  const scene=d.querySelector('.bmfr-agreement-trail');assert.equal(scene.getAttribute('aria-hidden'),'true');assert.ok(scene.hasAttribute('data-motion'));assert.equal(scene.closest('section').id,'accord');assert.equal(scene.querySelector('div>span').textContent,'120 €');assert.deepEqual(scene.querySelectorAll('li strong').map(text),['40 €','40 €','40 €']);assert.deepEqual(scene.querySelectorAll('li span').map(text),['le 15','le 15','le 15']);
  assert.equal(d.querySelectorAll('[data-motion]').length,2,'exactly two original-data accents');
  const table=d.querySelector('table'),oldTable=p.querySelector('table');assert.equal(d.querySelectorAll('table').length,1);assert.equal(table.id,'bmfr-example-table');assert.equal(table.getAttribute('role'),'table');assert.equal(table.getAttribute('aria-labelledby'),'exemple-title');
  assert.deepEqual(table.querySelectorAll('th,td').map(text),oldTable.querySelectorAll('th,td').map(text),'all original table values and order');
  const heads=table.querySelectorAll('th');assert.equal(heads.length,3);heads.forEach((h,i)=>{assert.equal(h.getAttribute('scope'),'col');assert.equal(h.getAttribute('role'),'columnheader');assert.equal(h.id,'bmfr-col-'+(i+1))});
  for(const section of table.querySelectorAll('thead,tbody'))assert.equal(section.getAttribute('role'),'rowgroup');
  table.querySelectorAll('tr').forEach(tr=>assert.equal(tr.getAttribute('role'),'row'));table.querySelectorAll('tbody tr').forEach(tr=>tr.querySelectorAll('td').forEach((cell,i)=>{assert.equal(cell.getAttribute('role'),'cell');assert.equal(cell.getAttribute('headers'),heads[i].id);assert.equal(cell.getAttribute('data-label'),heads[i].textContent)}));
  for(const sel of ['[data-iphone-handoff]','[data-iphone-handoff-qr]','#fr-borrow-app-download'])assert.deepEqual(values(d,sel),values(p,sel),'all source handoff data '+sel);
  assert.deepEqual(values(d,'img').filter(e=>e.attrs.alt!==''),values(p,'img'),'every original image and dimension');
  const brand=d.querySelector('.identity img');assert.deepEqual(attrs(brand),{src:'/images/shared/brand/icon_3_0.png',width:'36',height:'36',alt:''});
  const byline=d.querySelector('.borrow-fr-byline');assert.equal(root.children.filter(e=>e.tagName!=='#text').at(-1),byline,'date follows entire article');assert.equal(byline.querySelector('time').getAttribute('datetime'),'2026-10-31');
  assert.deepEqual(d.querySelectorAll('link[rel="stylesheet"]').map(e=>e.getAttribute('href')),['/styles/app-language-support.css','/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/reader.css','/styles/reader-articles.css','/styles/reader-locales.css','/styles/reader-locale-start.css','/styles/reader-borrow-message-fr.css']);
  const scripts=s=>[...s.matchAll(/<script\b([^>]*)>/g)].filter(m=>/src=/.test(m[1])).map(m=>attrs(parseStaticPage('<div '+m[1]+'></div>').querySelector('div')));
  assert.deepEqual(scripts(source),[{src:'/scripts/reader.js'},{src:'/scripts/reader-borrow-message-es.js'},...scripts(baseline).filter(a=>!a.src.startsWith('/assets/js/'))],'all controllers and attributes retained');assert.match(source,/<script src="\/scripts\/reader\.js"><\/script><span hidden><\/span>/);
  if(read){
    for(const[file,pin]of Object.entries(borrowFrReview.assets))assert.equal(hash(read(file)),pin,'unchanged active asset '+file);
    const css=read(borrowFrReview.cssFile).toString();
    for(const rule of ['grid-template-columns:minmax(0,1fr) minmax(0,1fr)','white-space:pre-wrap','scroll-margin-block:18px','align-self:start','content:attr(data-reserve)','content:attr(data-label) / ""','@container bmfr-table (max-width:38em)','@container bmfr-opening (min-width:30em) and (max-width:55em)','hyphens:auto','animation-play-state:paused','@media(prefers-reduced-motion:reduce),print','@media(scripting:none)','visibility:hidden','display:block;position:relative;padding-inline-end:32px;text-wrap:balance','160px * 40 / 126.50751 + 36px','min-block-size:max(145px,7em)','padding-block:calc(23px + var(--bmfr-badge-space) / 2)','grid-template-columns:repeat(3,minmax(0,1fr))','.borrow-fr-sms-example:before{inset:-14px}'])assert.ok(css.includes(rule),'active CSS '+rule);
    assert.doesNotMatch(css,/overflow-x\s*:\s*hidden|@import|https?:\/\//);
  }
  return d;
}
export function assertReviewedBorrowFrReader(source,baseline,read){
  assert.equal(hash(source),borrowFrReview.after,'active101 exact SHA');assert.equal(hash(baseline),borrowFrReview.before,'original9f exact SHA');assert.equal(hash(read(borrowFrReview.cssFile)),borrowFrReview.css,'active101 CSS SHA');
  return assertBorrowFrReaderSemantics(source,baseline,read);
}
