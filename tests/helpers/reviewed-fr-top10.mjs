import {createHash} from 'node:crypto';
// Only these reviewed route and asset bytes may invert to the 71a0e647 baseline.
// An altered, duplicated, partial, or wrong-path input is returned untouched.
export const frTop10Review=Object.freeze({
  "fr/blog/comment-demander-de-l-argent-a-un-ami/index.html": {
    "before": "b04695ed0bf4afc21343cc80c0b82a0451b85b3cc71db846d67b356a571d1a7a",
    "after": "962cfb7ad3598a28371b81bbb2b0e04186ebac1ebd991ddf1d5f09f96dbd0264",
    "pairs": [
      [
        "-hero\" aria-labelledby=\"page-title\"><div class=\"borrow-fr-hero-copy\"><h1 id=\"page-title\">Demander à un ami de te <em>prêter de l’argent</em></h1><p class=\"borrow-fr-lead\">Dis combien il te faut, pourquoi et quand tu pourras rembourser. Laisse ton ami libre de dire non.</p></div><aside class=\"borrow-fr-visual borrow-fr-card borrow-es-car",
        "-hero\" aria-labelledby=\"page-title\"><div class=\"borrow-fr-hero-copy\"><p class=\"borrow-fr-eyebrow\">L’argent entre amis</p><h1 id=\"page-title\">Demander à un ami de te <em>prêter de l’argent</em></h1><p class=\"borrow-fr-lead\">Précise la somme, la raison et ce que tu peux rembourser. Laisse à ton ami la possibilité de refuser.</p></div><aside class=\"borrow-fr-visual borrow-fr-card borrow-es-car"
      ],
      [
        "late-id=\"fr_friend_borrow_sms_example\"><h2 id=\"message-preview-title\">Un SMS à adapter</h2><blockquote class=\"template-card__message\">Salut Hugo, tu pourrais me prêter <span class=\"borrow-fr-money\">120 €</span> pour réparer mon <span class=\"bmfr-keep\">vélo ?</span> Je peux te rendre <span class=\"bmfr-date-mark\" data-motion>40 € par mois</span>, <span class=\"bmfr-keep\">le 15</span>, pendant trois mois. Je comprends si tu ne peux pas.</blockquote><p data-copy-hint class=\"borrow-fr-copy-hint\">JavaScrip",
        "late-id=\"fr_friend_borrow_sms_example\"><h2 id=\"message-preview-title\">Exemple fictif pour SMS ou WhatsApp</h2><blockquote class=\"template-card__message\">Salut Hugo, est-ce que tu pourrais me prêter <span class=\"borrow-fr-money\">120 €</span> pour réparer mon <span class=\"borrow-fr-punctuation\">vélo ?</span> Je te propose de te rembourser <span class=\"borrow-fr-money\">40 €</span> <span class=\"bmfr-date-mark\" data-motion>le 15</span> de chacun des trois prochains mois. Si ce n’est pas possible pour toi, je comprends.</blockquote><p data-copy-hint class=\"borrow-fr-copy-hint\">JavaScrip"
      ],
      [
        " class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Vérifie le prénom, la somme et les dates avant l’envoi.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fon",
        " class=\"bmfr-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"Message copié. Vérifie les informations avant de l’envoyer.\"></span><span data-reserve=\"Le texte est sélectionné. Utilise la fon"
      ],
      [
        "ayment-jump\"><a href=\"/fr/blog/comment-reclamer-son-argent-poliment/\">Tu veux récupérer ton argent ?</a></p><p class=\"borrow-fr-app-jump\"><a href=\"#app\">Suivre tes remboursements après le prêt</a></p></div></section>\n</div><div class=\"bmfr-reading reading\"><div clas",
        "ayment-jump\"><a href=\"/fr/blog/comment-reclamer-son-argent-poliment/\">C’est toi qui as prêté de l’argent ? Demander un remboursement</a></p><p class=\"borrow-fr-app-jump\">Une fois l’argent reçu, tu peux <a href=\"#app\">noter le montant et tes remboursements</a> dans <span class=\"borrow-fr-brand\">You Owe Me</span>.</p></div></section>\n</div><div class=\"bmfr-reading reading\"><div clas"
      ],
      [
        "> reçus, <span class=\"borrow-fr-money\">40 €</span> remboursés</h2>\n<p>Hugo prête <span class=\"borrow-fr-money\">120 €</span> à Emma. Ils prévoient trois versements de <span class=\"borrow-fr-money\">40 €</span>. Après le premier, Emma doit encore <span class=\"borrow-fr-money\">80 €</span>.</p>\n<div class=\"borrow-fr-table-wrap\" role=\"region\" aria-labelledby=",
        "> reçus, <span class=\"borrow-fr-money\">40 €</span> remboursés</h2>\n<p>Dans cet exemple fictif, Emma emprunte <span class=\"borrow-fr-money\">120 €</span> à Hugo. Ils conviennent de trois remboursements de <span class=\"borrow-fr-money\">40 €</span>. Emma commence le suivi une fois l’argent reçu. Après son premier remboursement effectif, il lui reste <span class=\"borrow-fr-money\">80 €</span> à rendre.</p>\n<div class=\"borrow-fr-table-wrap\" role=\"region\" aria-labelledby="
      ],
      [
        "class=\"borrow-fr-money\">80 €</span></td></tr></tbody></table></div><p>Seuls les versements effectués réduisent le solde.</p></section>\n<section class=\"borrow-fr-section\" id=\"app\" aria-labelledby=\"app-title\"><div class=\"borrow-fr-handoff\"><div class=\"borrow-fr-handoff-copy\"><h2 id=\"app-title\">Combien te <span class=\"bmfr-keep\">reste-t-il</span> à <span class=\"bmfr-keep\">rembourser ?</span></h2>\n<p>Dans You Owe Me, note les 120 € reçus, puis les 40 € rendus. Tu verras les 80 € restants et tu pourras programmer un rappel pour le 15.</p>\n<p>Ton ami n’a pas besoin de l’app. Elle ne prête pas d’argent et ne fait pas de virements.</p></div><div class=\"borrow-fr-handoff-action\">\n<div data-app-language-support-anchor hidden></div><noscript><div cl",
        "class=\"borrow-fr-money\">80 €</span></td></tr></tbody></table></div><p>Les dates prévues servent à s’organiser. Seuls les remboursements réellement effectués réduisent le montant restant.</p></section>\n<section class=\"borrow-fr-section\" id=\"app\" aria-labelledby=\"app-title\"><h2 id=\"app-title\">Sache ce qu’il te reste à rembourser</h2>\n<p>Emma a reçu <span class=\"borrow-fr-money\">120 €</span> et en a rendu <span class=\"borrow-fr-money\">40 €</span>. Il lui reste <span class=\"borrow-fr-money\">80 €</span> à rembourser, même si la prochaine date est déjà fixée.</p>\n<p>You Owe Me sert à tenir tes comptes. L’app ne prête pas d’argent et n’effectue pas de virements. L’autre personne n’a pas besoin de l’installer.</p><div class=\"borrow-fr-handoff\"><h3>Tes remboursements au même endroit</h3><p>Dans You Owe Me sur iPhone et iPad, note chaque versement une fois effectué et vérifie le solde avant le suivant.</p>\n<div data-app-language-support-anchor hidden></div><noscript><div cl"
      ],
      [
        " Owe Me</bdi></a> est disponible en français.</span></div></noscript>\n\n<a class=\"lt-appStoreBtn borrow-fr-store\" id=\"fr-borrow-app-download\" ",
        " Owe Me</bdi></a> est disponible en français.</span></div></noscript>\n<a class=\"lt-appStoreBtn borrow-fr-store\" id=\"fr-borrow-app-download\" "
      ],
      [
        "app_store_cta\" data-iphone-handoff-replaceable aria-label=\"Télécharger You Owe Me dans l’App Store\"><img src=\"/images/fr/app-store/download-on-the-app-",
        "app_store_cta\" data-iphone-handoff-replaceable aria-label=\"Télécharger dans l’App Store\"><img src=\"/images/fr/app-store/download-on-the-app-"
      ],
      [
        "ta-iphone-handoff-replaces=\"fr-borrow-app-download\" aria-label=\"Scanne avec ton iPhone ou ton iPad\" hidden><div class=\"iphone-handoff__visible-layout\"><div class=\"",
        "ta-iphone-handoff-replaces=\"fr-borrow-app-download\" aria-label=\"Scannez avec votre iPhone ou iPad\" hidden><div class=\"iphone-handoff__visible-layout\"><div class=\""
      ],
      [
        "s=\"iphone-handoff__instruction\" data-iphone-handoff-instruction>Scanne avec ton iPhone ou ton iPad</p><a class=\"iphone-handoff__fallback\" href=\"https://apps.apple.",
        "s=\"iphone-handoff__instruction\" data-iphone-handoff-instruction>Scannez avec votre iPhone ou iPad</p><a class=\"iphone-handoff__fallback\" href=\"https://apps.apple."
      ],
      [
        "uvrir You Owe Me dans l’App Store\" loading=\"lazy\" /></div></section><p class=\"borrow-fr-guide\"><a href=\"/fr/solutions/suivi-remboursement-pret-personnel/\">Voir comment suivre un prêt</a></p></div></div><div class=\"borrow-fr-feature-grid\"><article class=\"borrow-fr-c",
        "uvrir You Owe Me dans l’App Store\" loading=\"lazy\" /></div></section><p><a href=\"/fr/solutions/suivi-remboursement-pret-personnel/\">En savoir plus sur le suivi des prêts personnels</a></p></div><div class=\"borrow-fr-feature-grid\"><article class=\"borrow-fr-c"
      ],
      [
        "e20261106\"></script>\n    <script src=\"/scripts/borrow-fr.js?v=borrowfr-top10-20261226-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=k",
        "e20261106\"></script>\n    <script src=\"/scripts/borrow-fr.js?v=borrowfr20261212-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=k"
      ]
    ]
  },
  "styles/reader-borrow-message-fr.css": {
    "before": "bace247c91e24f47681a2ea567cf426195c0703bb7694d8912933c9867b3d69f",
    "after": "14042408634ac0e674f10b21b5806cf3dd4791574dd44b7b3b581235d5343f79",
    "pairs": [
      [
        ":700;color:var(--green)}\n.reader-borrow-message-fr .borrow-fr-handoff{display:grid;grid-template-columns:minmax(0,1fr) 360px;align-items:center;gap:32px;padding:30px;background:#eff9f3;border:1px solid var(--line);border-radius:27px;container:bmfr-handoff / inline-size}\n.reader-borrow-message-fr .borrow-fr-handoff h2{font-size:clamp(29px,3vw,40px);line-height:1.2;max-width:none;margin:0 0 22px}\n.reader-borrow-message-fr .borrow-fr-handoff-copy>p:last-child{margin-bottom:0}\n.reader-borrow-message-fr .borrow-fr-handoff-action{min-width:0}\n.reader-borrow-message-fr .borrow-fr-handoff p{font-size:17px;line",
        ":700;color:var(--green)}\n.reader-borrow-message-fr .borrow-fr-handoff{padding:30px;background:#eff9f3;border:1px solid var(--line);border-radius:27px;margin-top:28px;container:bmfr-handoff / inline-size}\n.reader-borrow-message-fr .borrow-fr-handoff h3{margin-top:0}\n.reader-borrow-message-fr .borrow-fr-handoff p{font-size:17px;line"
      ],
      [
        ".reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff{padding:20px;background:#fff;border:1px solid var(--line);border-radius:23px;box-shadow:none;margin:0}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visibl",
        ".reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff{padding:23px;background:#fff;border:1px solid var(--line);border-radius:23px;box-shadow:none;margin-block:24px}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visibl"
      ],
      [
        "rid;grid-template-columns:minmax(0,1fr) 145px;align-items:center;gap:20px}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visible-copy{min-width:0}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__instruction{margin:0 0 12px}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__fallback{font-size:15px;line-height:1.5}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__qr{wid",
        "rid;grid-template-columns:minmax(0,1fr) 145px;align-items:center;gap:25px}\n.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__qr{wid"
      ],
      [
        "5 var(--display);color:var(--sub);margin-bottom:8px}}\n@container bmfr-page (max-width:42em){.reader-borrow-message-fr .borrow-fr-handoff{grid-template-columns:minmax(0,1fr);gap:22px}}\n@container bmfr-section (max-width:20em){.reader-borrow-message-f",
        "5 var(--display);color:var(--sub);margin-bottom:8px}}\n@container bmfr-handoff (max-width:32em){.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visible-layout{grid-template-columns:1fr;gap:20px}}\n@container bmfr-section (max-width:20em){.reader-borrow-message-f"
      ],
      [
        "-borrow-message-fr .borrow-fr-breadcrumb{font-size:12px;margin-bottom:14px}.reader-borrow-message-fr .borrow-fr-hero{display:block}.reader-bo",
        "-borrow-message-fr .borrow-fr-breadcrumb{font-size:12px;margin-bottom:24px}.reader-borrow-message-fr .borrow-fr-hero{display:block}.reader-bo"
      ],
      [
        "message-fr .borrow-fr-lead{font-size:17px;line-height:1.6;margin-top:14px}.reader-borrow-message-fr .borrow-fr-sms-example{margin-top:20px;padding:23px}.reader-borrow-message-fr .borrow-fr-sms-example h2{fo",
        "message-fr .borrow-fr-lead{font-size:17px;line-height:1.6;margin-top:18px}.reader-borrow-message-fr .borrow-fr-sms-example{margin-top:27px;padding:23px}.reader-borrow-message-fr .borrow-fr-sms-example h2{fo"
      ],
      [
        "{.reader-borrow-message-fr .borrow-fr-faq summary{font-size:20px}}\n/* Keep the final action compact beside the repayment context on wide screens. */\n.reader-borrow-message-fr .borrow-fr-handoff-action:has(>.iphone-handoff:not([hidden]))>#fr-borrow-app-download:not([hidden]){display:block;margin:0 0 18px}\n@media(max-width:760px){.reader-borrow-message-fr .site-french-disclosure{margin-block:10px 14px}.reader-borrow-message-fr .borrow-fr-sms-example .bmfr-copy-action{margin-top:18px}.reader-borrow-message-fr .borrow-fr-handoff{grid-template-columns:minmax(0,1fr);gap:22px}}\n/* The existing language-support link remains a quiet line beside the action. */\n.reader-borrow-message-fr .borrow-fr-handoff-action .app-language-support{background:none;border:0;border-radius:0;box-shadow:none;padding:0;margin:0 0 18px;font-size:14px;line-height:1.6}\n.reader-borrow-message-fr .borrow-fr-handoff-action .app-language-support__icon{display:none}\n/* Keep French sentence endings and the immediate copy result together. */\n.reader-borrow-message-fr .bmfr-keep{display:inline-block;white-space:nowrap}\n.reader-borrow-message-fr .borrow-fr-sms-example .bmfr-feedback-measure{display:none}\n.reader-borrow-message-fr .borrow-fr-sms-example .bmfr-copy-action{row-gap:0}\n.reader-borrow-message-fr .borrow-fr-sms-example .bmfr-feedback-space:has([data-copy-status]:not(:empty)){padding-top:12px}\n.reader-borrow-message-fr .borrow-fr-handoff-action .borrow-fr-guide{margin:18px 0 0;font-size:16px;line-height:1.6}\n@media(max-width:1100px){.reader-borrow-message-fr .borrow-fr-handoff{grid-template-columns:minmax(0,1fr);gap:22px}.reader-borrow-message-fr .borrow-fr-handoff-action{max-width:400px}}\n@media(max-width:760px){.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visible-layout{grid-template-columns:minmax(0,1fr)}}\n",
        "{.reader-borrow-message-fr .borrow-fr-faq summary{font-size:20px}}\n/* Paired QR: preserve the exact official badge box, including both margins,\n   when decoding replaces it; no hidden link is kept in the focus or AX tree. */\n.reader-borrow-message-fr .borrow-fr-handoff:has(>.iphone-handoff:not([hidden])){display:flex;flex-direction:column;--bmfr-badge-space:calc(160px * 40 / 126.50751 + 36px)}\n.reader-borrow-message-fr .borrow-fr-handoff:has(>.iphone-handoff:not([hidden]))>#fr-borrow-app-download:not([hidden]){display:block;inline-size:160px;max-inline-size:100%;margin-block:18px;flex:none}\n.reader-borrow-message-fr .borrow-fr-handoff:has(>.iphone-handoff:not([hidden])) .iphone-handoff__visible-layout{min-block-size:max(145px,7em)}\n.reader-borrow-message-fr .borrow-fr-handoff:has(>#fr-borrow-app-download[hidden])>.iphone-handoff:not([hidden]){padding-block:calc(23px + var(--bmfr-badge-space) / 2)}\n@media(min-width:961px){.reader-borrow-message-fr .borrow-fr-handoff .iphone-handoff__visible-layout{grid-template-columns:minmax(0,1fr) 145px}}\n"
      ]
    ]
  },
  "scripts/borrow-fr.js": {
    "before": "03af4f32565b5f2dd24d216438498cd9e202e76e6d54918e50077e0cb2914dc2",
    "after": "231f7e4c76fde2273705a1fe2845bb40602b6b2299a40e5454c369717eef8209",
    "pairs": [
      [
        "nt = \"Copié\";\n        status.textContent = record ? \"Modèle copié.\" : button.dataset.copyTemplate === \"fr_friend_borrow_sms_example\" ? \"Vérifie le prénom, la somme et les dates avant l’envoi.\" : \"Message copié. Vérifie les informations avant de l’envoyer.\";\n       ",
        "nt = \"Copié\";\n        status.textContent = record ? \"Modèle copié.\" : \"Message copié. Vérifie les informations avant de l’envoyer.\";\n       "
      ]
    ]
  }
});
const hash=value=>createHash('sha256').update(value).digest('hex');
export function normalizeReviewedFrTop10Source(source,file){
 const entry=frTop10Review[file];
 if(!entry||hash(source)!==entry.after)return source;
 const buffer=Buffer.isBuffer(source);let restored=source.toString();
 for(const[now,before]of entry.pairs){if(restored.split(now).length!==2)return source;restored=restored.replace(now,()=>before)}
 if(hash(restored)!==entry.before)return source;
 return buffer?Buffer.from(restored):restored;
}
