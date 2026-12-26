import {normalizeReviewedJaTop10Source} from "./reviewed-ja-top10.mjs";
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';
// 108 only. Character-context fragments contain only exact reviewed changes.
export const borrowJaReview=Object.freeze({
  "file": "ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html",
  "base": "9f9ffa29e9e0e199339aa4150a39f10ab9e9047d",
  "before": "ff837782a941f73a5e413cbe4b28628a77e22c12b612b2ca96efcd376554c793",
  "after": "c0e8c7d44f58f7024b786c87ba309b06848270c6cdd7005db5498912907456da",
  "cssFile": "styles/reader-friend-request-ja.css",
  "css": "82aac00965240cde6fe5b727fe2290c9f5ec6923e4515131b461596b331351b5",
  "assets": {
    "styles/reader.css": "766aacc5391d11824985e944bab086e7956a13abf122316bdfb17c06088aa032",
    "styles/reader-articles.css": "509dbf39058dc8c4b6ae2db40d0cd527822fc66282f5225ee06d42e1dfeeb364",
    "styles/reader-locales.css": "8e4b3f50c6d4636f11920ca40caebdbb07dfc9082d23caefd49b3f32b0fead0a",
    "styles/reader-locale-start.css": "1967a5eac78c8c2413108a71a6ad52937a9f9c122c9d38f01ac3dff4609f7e30",
    "styles/app-language-support.css": "c22718d5e09816643a4ae5dd292d7961d14794875f7e3d62a38f8c16bfaed245",
    "styles/iphone-handoff.css": "c047be7c1fb9ee97b0d5956e93d7d57e461dc23c9e5bff056e3ec475f850b686",
    "scripts/reader.js": "a3b148db7a2d70eef1f89355ac600ece153fb0a2cc8066e50e1d80d964bb168b",
    "scripts/reader-borrow-message-es.js": "f47279afcc711813098df2a020e0ee34493789020d06220c5d5fc2bc6d42dc15",
    "scripts/borrow-ja.js": "337081540e46c7cdad833f82d11cd10dfe852d76271cf32cf92f8ab1173f08fb",
    "scripts/sales.js": "00965c91d934c981e1c5574d5c9b6f29156ae52103a132a52cd079c7a15ebc86",
    "scripts/analytics.js": "6f6afd2dc2865fbc5bcd6e72f89cd6dc05744d01cd38ac8043456dd9d46062c0",
    "scripts/app-language-support.js": "77f9c3beff60126b1456d73b808e5e641bd4f681d17ed798aac6016f4abfdab1",
    "scripts/iphone-handoff.mjs": "538b75c3c0153fe486ddf8f3e9dcb9390642677c4d09058f11404e126a207399",
    "images/ja/iphone-handoff/app-store.png": "a40a9c9a9c96d5f91a5c046cfb1532671ec66afd7fa5a44b1187c8a1b87feba6",
    "images/ja/app-store/download-on-the-app-store-black.svg": "988fe0a48015c5a56dac88172487a1f5cda96340b34d80fd94312d02e9f67865"
  }
});
export const borrowJaFragments=Object.freeze([
  [
    " ]\n    }\n  ]\n}\n</script>\n    <link rel=\"stylesheet\" href=\"/styles/reader.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-articles.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-locales.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-locale-start.css\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <",
    " ]\n    }\n  ]\n}\n</script>\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n    <link rel=\"stylesheet\" href=\"/assets/css/fontawesome-all.min.css\" />\n    <link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css?family=Merriweather:300,700,300italic,700italic%7CSource+Sans+Pro:900&amp;display=swap\" />\n    <link rel=\"stylesheet\" href=\"/assets/css/main.css\" />\n    <noscript><link rel=\"stylesheet\" href=\"/assets/css/noscript.css\" /></noscript>\n    <link rel=\"stylesheet\" href=\"/styles/site-nav.css?v=ar20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/site-locale.css?v=review20261020\" />\n    <link rel=\"stylesheet\" href=\"/styles/app-language-support.css\" />\n    <"
  ],
  [
    "=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/reader-friend-request-ja.css\" />\n  </head>\n\n<body class=\"reader-page article reader-friend-request-ja reader-borrow-message-es locale-page is-preload borrow-ja-page site-nav-page\"><div id=\"wrapper\" class=\"fade-in\"><header id=\"header\"><a href=\"/ja/\" class=\"logo\">You Owe Me</a></header><div class=\"read-progress\" aria-hidden=\"true\"></div><nav id=\"nav\"><div class=\"identity\"><a href=\"/ja/\"><img src=\"/images/shared/brand/icon_3_0.png\" alt=\"\" width=\"29\" height=\"29\">You Owe Me</a></div><ul class=\"links\" id=\"navigation\">\n          <li><a href=\"/solutions/\">使い方・用途<span class=\"site-locale-fallback\">（英語）</span></",
    "=iphone-handoff-phase-d-20260914-1\" />\n    <link rel=\"stylesheet\" href=\"/styles/borrow-ja.css?v=jaborrow20261212-1\" />\n  </head>\n\n<body class=\"is-preload borrow-ja-page site-nav-page\"><div id=\"wrapper\" class=\"fade-in\"><header id=\"header\"><a href=\"/ja/\" class=\"logo\">You Owe Me</a></header><nav id=\"nav\"><ul class=\"links\">\n          <li><a href=\"/ja/\">You Owe Me</a></li><li><a href=\"/solutions/\">使い方・用途<span class=\"site-locale-fallback\">（英語）</span></"
  ],
  [
    "blog/\">ガイド<span class=\"site-locale-fallback\">（英語）</span></a></li>\n        </ul><div class=\"navend\"><button class=\"menu\" type=\"button\" aria-expanded=\"false\" aria-controls=\"navigation\" aria-label=\"メニューを開く\" aria-labelledby=\"toggle-label\"><span class=\"sr-only\" id=\"toggle-label\"><span class=\"menu\">メニューを開く</span><span class=\"close\">閉じる</span></span><svg class=\"sym menu\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 8h16M4 16h16\"/></svg><svg class=\"sym close\" width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m5 5 14 14M5 19 19 5\"/></svg></button></div></nav><main id=\"main\" data-reader-borrow-message><article class=\"post featured\">\n          <!-- japanese-section:start -->\n     ",
    "blog/\">ガイド<span class=\"site-locale-fallback\">（英語）</span></a></li>\n        </ul></nav><main id=\"main\"><article class=\"post featured\">\n          <!-- japanese-section:start -->\n     "
  ],
  [
    "row-ja-first-label\">LINEで使える例文</h2>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-1\" tabindex=\"-1\" data-template-id=\"ja_borrow_short_ask\"><h3>金額と返す日",
    "row-ja-first-label\">LINEで使える例文</h2>\n<article class=\"borrow-ja-card template-card\" id=\"message-1\" tabindex=\"-1\" data-template-id=\"ja_borrow_short_ask\"><h3>金額と返す日"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_short_ask",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_short_ask"
  ],
  [
    "ategory=\"friend_borrow\" aria-label=\"例文をコピー：金額と返す日を伝えて頼む\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n  </div>\n<nav class=\"borrow-ja-quick-links\" aria-label=\"使いたい文面へ\"><a ",
    "ategory=\"friend_borrow\" aria-label=\"例文をコピー：金額と返す日を伝えて頼む\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n  </div>\n<nav class=\"borrow-ja-quick-links\" aria-label=\"使いたい文面へ\"><a "
  ],
  [
    "s=\"app-language-support__text\">You Owe Meは日本語に対応しています。</span></div></noscript>\n<div class=\"frj-app-download\"><a class=\"lt-appStoreBtn borrow-ja-store\" id=\"ja-borrow-app-download\" href=\"https",
    "s=\"app-language-support__text\">You Owe Meは日本語に対応しています。</span></div></noscript>\n<a class=\"lt-appStoreBtn borrow-ja-store\" id=\"ja-borrow-app-download\" href=\"https"
  ],
  [
    "=\"108.85157\" height=\"40\" alt=\"App StoreでYou Owe Meをダウンロード\" loading=\"eager\" /></a></div>\n<section class=\"iphone-handoff\" data-iphone-handoff data-iphone-handoff-mode=\"",
    "=\"108.85157\" height=\"40\" alt=\"App StoreでYou Owe Meをダウンロード\" loading=\"eager\" /></a>\n<section class=\"iphone-handoff\" data-iphone-handoff data-iphone-handoff-mode=\""
  ],
  [
    "金額］をお借りできないでしょうか。［日付］にお返しする予定です。難しければ、遠慮なく断ってください。</blockquote>\n</div></section>\n\n<section class=\"borrow-ja-section\" id=\"messages\" aria-labelledby=\"messages-tit",
    "金額］をお借りできないでしょうか。［日付］にお返しする予定です。難しければ、遠慮なく断ってください。</blockquote>\n</div></section><p class=\"borrow-ja-byline\">著者：Ievgenii Iablonskyi・公開：<time datetime=\"2026-11-05\">2026年<span class=\"borrow-ja-money\">11月5日</span></time>・更新：<time class=\"borrow-ja-token\" datetime=\"2026-12-12\">2026年12月12日</time></p>\n\n<section class=\"borrow-ja-section\" id=\"messages\" aria-labelledby=\"messages-tit"
  ],
  [
    "div class=\"borrow-ja-message-grid\">\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-2\" tabindex=\"-1\" data-template-id=\"ja_borrow_clear_ask_with_repaym",
    "div class=\"borrow-ja-message-grid\">\n<article class=\"borrow-ja-card template-card\" id=\"message-2\" tabindex=\"-1\" data-template-id=\"ja_borrow_clear_ask_with_repaym"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_clear_ask",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_clear_ask"
  ],
  [
    "egory=\"friend_borrow\" aria-label=\"例文をコピー：2回に分けて返したいと伝える\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-3\" tabindex=\"-1\" data-template-id=\"ja_borrow_cannot_promise_e",
    "egory=\"friend_borrow\" aria-label=\"例文をコピー：2回に分けて返したいと伝える\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-3\" tabindex=\"-1\" data-template-id=\"ja_borrow_cannot_promise_e"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_cannot_pr",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_cannot_pr"
  ],
  [
    "ategory=\"friend_borrow\" aria-label=\"例文をコピー：返せる日がまだ分からない\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-4\" tabindex=\"-1\" data-template-id=\"ja_borrow_cover_something_",
    "ategory=\"friend_borrow\" aria-label=\"例文をコピー：返せる日がまだ分からない\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-4\" tabindex=\"-1\" data-template-id=\"ja_borrow_cover_something_"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_cover_som",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_cover_som"
  ],
  [
    "egory=\"friend_borrow\" aria-label=\"例文をコピー：一時的に立て替えてもらいたい\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-5\" tabindex=\"-1\" data-template-id=\"ja_borrow_slightly_more_pe",
    "egory=\"friend_borrow\" aria-label=\"例文をコピー：一時的に立て替えてもらいたい\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-5\" tabindex=\"-1\" data-template-id=\"ja_borrow_slightly_more_pe"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_slightly_",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_slightly_"
  ],
  [
    "tegory=\"friend_borrow\" aria-label=\"例文をコピー：頼みにくい気持ちも伝えたい\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-6\" tabindex=\"-1\" data-template-id=\"ja_borrow_respectful_reply",
    "tegory=\"friend_borrow\" aria-label=\"例文をコピー：頼みにくい気持ちも伝えたい\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-6\" tabindex=\"-1\" data-template-id=\"ja_borrow_respectful_reply"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_respectfu",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_respectfu"
  ],
  [
    "a-category=\"friend_borrow\" aria-label=\"例文をコピー：断られたときの返事\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-7\" tabindex=\"-1\" data-template-id=\"ja_borrow_reply_after_yes\"",
    "a-category=\"friend_borrow\" aria-label=\"例文をコピー：断られたときの返事\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-7\" tabindex=\"-1\" data-template-id=\"ja_borrow_reply_after_yes\""
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_reply_aft",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_reply_aft"
  ],
  [
    "\"friend_borrow\" aria-label=\"例文をコピー：貸してもらえることになったら、約束を確認\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n<article class=\"borrow-ja-card template-card borrow-es-card\" id=\"message-8\" tabindex=\"-1\" data-template-id=\"ja_borrow_need_more_time_u",
    "\"friend_borrow\" aria-label=\"例文をコピー：貸してもらえることになったら、約束を確認\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n<article class=\"borrow-ja-card template-card\" id=\"message-8\" tabindex=\"-1\" data-template-id=\"ja_borrow_need_more_time_u"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_need_more",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_need_more"
  ],
  [
    "tegory=\"friend_borrow\" aria-label=\"例文をコピー：予定どおり返せなくなりそう\" hidden>例文をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article>\n</div></section><section class=\"borrow-ja-section\" id=\"before\" aria-",
    "tegory=\"friend_borrow\" aria-label=\"例文をコピー：予定どおり返せなくなりそう\" hidden>例文をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article>\n</div></section><section class=\"borrow-ja-section\" id=\"before\" aria-"
  ],
  [
    "。返済済みの分には、実際に返した日と金額だけを記入します。</p><article class=\"borrow-ja-card borrow-ja-record borrow-es-card\"><h3>約束と返済を残すテンプレート</h3><pre class=\"template-card__message\">貸してくれる人：［名前］\n借りる人：［",
    "。返済済みの分には、実際に返した日と金額だけを記入します。</p><article class=\"borrow-ja-card borrow-ja-record\"><h3>約束と返済を残すテンプレート</h3><pre class=\"template-card__message\">貸してくれる人：［名前］\n借りる人：［"
  ],
  [
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><div class=\"frj-copy-action\"><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_record\" d",
    "ata-copy-hint class=\"borrow-ja-copy-hint\">JavaScriptが無効です。テキストを選択してコピーできます。</p><button class=\"copy-button\" type=\"button\" data-copy-template=\"ja_borrow_record\" d"
  ],
  [
    " data-copy-record aria-label=\"貸し借りの約束を記録するテンプレートをコピー\" hidden>約束の記録をコピー</button><div class=\"frj-feedback-space\"><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p><span class=\"frj-feedback-measure\" aria-hidden=\"true\"><span data-reserve=\"テキストをコピーしました。\"></span><span data-reserve=\"自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。\"></span><span data-reserve=\"自動でコピーできませんでした。テキストを選択してコピーしてください。\"></span></span></div></div></article><p>金額や日付を変更するときは、相手にも確認しましょう。最初の約束と変更した内容の両方を残しておくと、あとから見返せます。このテキストの",
    " data-copy-record aria-label=\"貸し借りの約束を記録するテンプレートをコピー\" hidden>約束の記録をコピー</button><p class=\"borrow-ja-copy-status\" role=\"status\" aria-live=\"polite\" data-copy-status></p></article><p>金額や日付を変更するときは、相手にも確認しましょう。最初の約束と変更した内容の両方を残しておくと、あとから見返せます。このテキストの"
  ],
  [
    "円</span>を返したあとの残額は<span class=\"borrow-ja-money\">8,000円</span>です。</p><div class=\"frj-installments\" aria-hidden=\"true\"><i class=\"frj-paid\" data-motion data-amount=\"4,000円\"></i><i data-amount=\"4,000円\"></i><i data-amount=\"4,000円\"></i></div><div class=\"borrow-ja-table-container\"><div class=\"borrow-ja-table-wrap\" role=\"region\" aria-",
    "円</span>を返したあとの残額は<span class=\"borrow-ja-money\">8,000円</span>です。</p><div class=\"borrow-ja-table-container\"><div class=\"borrow-ja-table-wrap\" role=\"region\" aria-"
  ],
  [
    "aption><thead role=\"rowgroup\"><tr role=\"row\"><th role=\"columnheader\" scope=\"col\" id=\"frj-column-1\">タイミング</th><th role=\"columnheader\" scope=\"col\" id=\"frj-column-2\">記録すること</th><th role=\"columnheader\" scope=\"col\" id=\"frj-column-3\">残りの金額</th></tr></thead><tbody role=\"rowgroup\"><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\" headers=\"frj-column-1\">貸してもらえることになった</td><td role=\"cell\" data-label=\"記録すること\" headers=\"frj-column-2\"><span class=\"borrow-ja-money\">12,000円</span>を借りる約束。まだ受け取っていません。</td><td role=\"cell\" data-label=\"残りの金額\" headers=\"frj-column-3\">受け取り前</td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\" headers=\"frj-column-1\">お金を受け取った</td><td role=\"cell\" data-label=\"記録すること\" headers=\"frj-column-2\"><span class=\"borrow-ja-money\">12,000円</span>を受け取りました。</td><td role=\"cell\" data-label=\"残りの金額\" headers=\"frj-column-3\"><span class=\"borrow-ja-money\">12,000円</span></td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\" headers=\"frj-column-1\"><span class=\"borrow-ja-money\">4,000円</span>を返した</td><td role=\"cell\" data-label=\"記録すること\" headers=\"frj-column-2\">1回目の返済が済みました。</td><td role=\"cell\" data-label=\"残りの金額\" headers=\"frj-column-3\"><span class=\"borrow-ja-money\">8,000円</span></td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\" headers=\"frj-column-1\">次の返済日を相談した</td><td role=\"cell\" data-label=\"記録すること\" headers=\"frj-column-2\">予定を確認しただけで、新しい支払いはまだありません。</td><td role=\"cell\" data-label=\"残りの金額\" headers=\"frj-column-3\"><span class=\"borrow-ja-money\">8,000円</span>のまま</td></tr></tbody></table></div>",
    "aption><thead role=\"rowgroup\"><tr role=\"row\"><th role=\"columnheader\" scope=\"col\">タイミング</th><th role=\"columnheader\" scope=\"col\">記録すること</th><th role=\"columnheader\" scope=\"col\">残りの金額</th></tr></thead><tbody role=\"rowgroup\"><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\">貸してもらえることになった</td><td role=\"cell\" data-label=\"記録すること\"><span class=\"borrow-ja-money\">12,000円</span>を借りる約束。まだ受け取っていません。</td><td role=\"cell\" data-label=\"残りの金額\">受け取り前</td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\">お金を受け取った</td><td role=\"cell\" data-label=\"記録すること\"><span class=\"borrow-ja-money\">12,000円</span>を受け取りました。</td><td role=\"cell\" data-label=\"残りの金額\"><span class=\"borrow-ja-money\">12,000円</span></td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\"><span class=\"borrow-ja-money\">4,000円</span>を返した</td><td role=\"cell\" data-label=\"記録すること\">1回目の返済が済みました。</td><td role=\"cell\" data-label=\"残りの金額\"><span class=\"borrow-ja-money\">8,000円</span></td></tr><tr role=\"row\"><td role=\"cell\" data-label=\"タイミング\">次の返済日を相談した</td><td role=\"cell\" data-label=\"記録すること\">予定を確認しただけで、新しい支払いはまだありません。</td><td role=\"cell\" data-label=\"残りの金額\"><span class=\"borrow-ja-money\">8,000円</span>のまま</td></tr></tbody></table></div>"
  ],
  [
    "分も、自分のiPhoneやiPadで確認できます。</p></a></div></section><!-- localized-next-step:end -->\n<p class=\"borrow-ja-byline\">著者：Ievgenii Iablonskyi・公開：<time datetime=\"2026-11-05\">2026年<span class=\"borrow-ja-money\">11月5日</span></time>・更新：<time class=\"borrow-ja-token\" datetime=\"2026-12-12\">2026年12月12日</time></p></article></main><div id=\"copyright\">\n        <ul>\n        <!-- locale-switch:s",
    "分も、自分のiPhoneやiPadで確認できます。</p></a></div></section><!-- localized-next-step:end --></article></main><div id=\"copyright\">\n        <ul>\n        <!-- locale-switch:s"
  ],
  [
    "et\">HTML5 UP</a></li>\n        </ul>\n      </div></div>    <script src=\"/scripts/reader.js\"></script><span hidden></span>\n    <script src=\"/scripts/reader-borrow-message-es.js\"></script>\n    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/borrow-ja.js?v=20",
    "et\">HTML5 UP</a></li>\n        </ul>\n      </div></div>    <script src=\"/scripts/sales.js?v=kohome20261106\"></script>\n    <script src=\"/scripts/borrow-ja.js?v=20"
  ],
  [
    "1105-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script src=\"/sc",
    "1105-1\"></script>\n    <script type=\"module\" src=\"/scripts/analytics.js?v=komoney20261106\"></script>\n    <script src=\"/assets/js/jquery.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrollex.min.js\"></script>\n    <script src=\"/assets/js/jquery.scrolly.min.js\"></script>\n    <script src=\"/assets/js/browser.min.js\"></script>\n    <script src=\"/assets/js/breakpoints.min.js\"></script>\n    <script src=\"/assets/js/util.js\"></script>\n    <script src=\"/assets/js/main.js?v=kohome20261106\"></script>\n    <script src=\"/sc"
  ]
]);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export function normalizeReviewedBorrowJaReaderSource(source,file){
 source=normalizeReviewedJaTop10Source(source,file);
 if(file!==borrowJaReview.file)return source;
 const value=Buffer.isBuffer(source)?source.toString('utf8'):source;
 if(typeof value!=='string'||digest(value)!==borrowJaReview.after)return source;
 let result=value;
 for(const [now,was] of borrowJaFragments){assert.equal(result.split(now).length,2,'unique reviewed fragment');result=result.replace(now,was)}
 assert.equal(digest(result),borrowJaReview.before,'exact original bytes');
 return Buffer.isBuffer(source)?Buffer.from(result):result;
}
const attrs=n=>Object.fromEntries([...n.attributes].sort(([a],[b])=>a.localeCompare(b)));
const records=(d,s)=>d.querySelectorAll(s).map(n=>[attrs(n),n.textContent]);
const elements=n=>n.children.filter(c=>c.tagName!=='#text');
const norm=value=>value.replace(/\s+/g,' ').trim();
export function assertBorrowJaActiveSemantics(source,original){
 const d=parseStaticPage(source),o=parseStaticPage(original);
 assert.deepEqual(attrs(d.querySelector('html')),attrs(o.querySelector('html')));
 for(const selector of ['title','meta','h1','h2','h3','time','blockquote','pre','a'])assert.deepEqual(records(d,selector),records(o,selector),'all source '+selector+' attributes/text/order');
 for(const tag of ['p','li']){const a=o.querySelectorAll(tag).map(n=>n.textContent).sort(),b=d.querySelectorAll(tag).map(n=>n.textContent).sort();if(tag==='li')a.splice(a.indexOf('You Owe Me'),1);assert.deepEqual(b,a,'all source '+tag+' counts/text')}
 for(const marker of ['japanese-section','locale-alternates','locale-switch','localized-next-step']){const re=new RegExp('<!-- '+marker+':start -->[\\s\\S]*?<!-- '+marker+':end -->');assert(source.match(re));assert.equal(source.match(re)[0],original.match(re)[0],marker+' exact source block')}
 const inline=value=>[...value.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/(?:^|\s)src=/.test(m[1])).map(m=>[attrs(parseStaticPage('<div '+m[1]+'></div>').querySelector('div')),m[2]]);assert.equal(inline(original).length,1);assert.deepEqual(inline(source),inline(original),'one exact graph and inline code');
 const ids=d.querySelectorAll('[id]').map(n=>n.id);assert.equal(ids.length,new Set(ids).size);for(const n of o.querySelectorAll('[id]'))assert(ids.includes(n.id),'source ID '+n.id);
 for(const n of d.querySelectorAll('[aria-labelledby]'))for(const id of n.getAttribute('aria-labelledby').split(/\s+/))assert(ids.includes(id));
 assert.match(d.querySelector('body').className,/^reader-page article reader-friend-request-ja reader-borrow-message-es locale-page /);
 assert(d.querySelector('body').className.split(/\s+/).includes('borrow-ja-page'));
 assert.equal(d.querySelector('#main').getAttribute('data-reader-borrow-message'),'');
 assert.equal(d.querySelector('#navigation').querySelectorAll('a').length,6);const button=d.querySelector('button.menu');assert.equal(button.getAttribute('aria-labelledby'),'toggle-label');assert.equal(button.getAttribute('aria-controls'),'navigation');assert.equal(button.getAttribute('aria-label'),'メニューを開く');assert.equal(button.querySelector('.menu').textContent,'メニューを開く');assert.equal(button.querySelector('.close').textContent,'閉じる');
 const styles=d.querySelectorAll('link').filter(n=>n.getAttribute('rel')==='stylesheet').map(n=>n.getAttribute('href'));assert.deepEqual(styles,['/styles/reader.css','/styles/reader-articles.css','/styles/reader-locales.css','/styles/reader-locale-start.css','/styles/app-language-support.css','/styles/iphone-handoff.css?v=iphone-handoff-phase-d-20260914-1','/styles/reader-friend-request-ja.css']);
 const scriptAttrs=value=>[...value.matchAll(/<script\b([^>]*)>/g)].filter(m=>/(?:^|\s)src=/.test(m[1])).map(m=>attrs(parseStaticPage('<div '+m[1]+'></div>').querySelector('div')));
 const scripts=scriptAttrs(source),expected=scriptAttrs(original).filter(n=>!n.src.startsWith('/assets/js/'));assert.deepEqual(scripts.filter(n=>!['/scripts/reader.js','/scripts/reader-borrow-message-es.js'].includes(n.src)),expected,'all original active controller identities/order');assert(scripts.some(n=>n.src==='/scripts/reader.js'));assert(scripts.some(n=>n.src==='/scripts/reader-borrow-message-es.js'));assert(source.includes('<script src="/scripts/reader.js"></script><span hidden></span>'));
 assert(!source.includes('</wbr>'));assert.equal(d.querySelector('h1').textContent,'友人にお金を借りたいときの頼み方');
 const oldButtons=o.querySelectorAll('[data-copy-template]'),buttons=d.querySelectorAll('[data-copy-template]');assert.equal(buttons.length,9);assert.deepEqual(buttons.map(attrs),oldButtons.map(attrs));assert.equal(d.querySelectorAll('[data-copy-status]').length,9);
 for(let i=0;i<9;i++){
  const c=buttons[i].closest('.borrow-ja-card'),before=oldButtons[i].closest('.borrow-ja-card');assert(c.className.split(/\s+/).includes('borrow-es-card'));
  assert.equal(c.querySelector('.template-card__message').textContent,before.querySelector('.template-card__message').textContent,'unaltered copy '+i);
  assert.deepEqual(attrs(c.querySelector('[data-copy-status]')),attrs(before.querySelector('[data-copy-status]')));assert.equal(c.querySelector('[data-copy-status]').textContent,'');
  assert.equal(buttons[i].parentNode.className,'frj-copy-action');assert.equal(c.querySelector('[data-copy-status]').parentNode.className,'frj-feedback-space');
  const measure=c.querySelector('.frj-feedback-measure');assert.equal(measure.getAttribute('aria-hidden'),'true');assert.deepEqual(measure.querySelectorAll('[data-reserve]').map(n=>n.getAttribute('data-reserve')),['テキストをコピーしました。','自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。','自動でコピーできませんでした。テキストを選択してコピーしてください。']);assert.equal(measure.textContent,'');
 }
 assert.equal(d.querySelectorAll('.template-card').length,8);assert.equal(d.querySelector('#message-1').closest('.borrow-ja-hero'),d.querySelector('.borrow-ja-hero'));
 assert.equal(d.querySelector('#email').querySelectorAll('button').length,0);assert.equal(d.querySelectorAll('details').length,7);assert.deepEqual(records(d,'details'),records(o,'details'));
 const author=d.querySelector('.borrow-ja-byline'),article=author.parentNode;assert.equal(article.tagName,'article');assert.equal(elements(article).at(-1),author);assert.deepEqual(author.querySelectorAll('time').map(n=>n.getAttribute('datetime')),['2026-11-05','2026-12-12']);
 const table=d.querySelector('table'),oldTable=o.querySelector('table');assert.equal(d.querySelectorAll('table').length,1);assert.equal(table.getAttribute('role'),'table');assert.deepEqual(table.querySelectorAll('caption,th,td').map(n=>n.textContent),oldTable.querySelectorAll('caption,th,td').map(n=>n.textContent));const heads=table.querySelectorAll('thead th');assert.equal(heads.length,3);for(const n of heads){assert.equal(n.getAttribute('scope'),'col');assert.equal(n.getAttribute('role'),'columnheader')}
 const rows=table.querySelectorAll('tbody tr');assert.equal(rows.length,4);for(const row of rows){assert.equal(row.getAttribute('role'),'row');elements(row).forEach((c,i)=>{assert.equal(c.getAttribute('headers'),heads[i].id);assert.equal(c.getAttribute('data-label'),heads[i].textContent);assert.equal(c.getAttribute('role'),'cell')})}
 assert.equal(d.querySelector('.borrow-ja-table-wrap').getAttribute('tabindex'),'0');assert.equal(d.querySelector('.borrow-ja-table-wrap').getAttribute('role'),'region');
 const scene=d.querySelector('.frj-installments');assert(scene);assert.equal(scene.getAttribute('aria-hidden'),'true');assert.equal(scene.textContent,'');assert.deepEqual(elements(scene).map(n=>n.getAttribute('data-amount')),['4,000円','4,000円','4,000円']);assert.equal(scene.querySelectorAll('[data-motion]').length,1);assert.equal(scene.querySelector('[data-motion]').className,'frj-paid');assert.equal(d.querySelectorAll('[data-motion]').length,1);assert.equal(12000-4000,8000);
 for(const selector of ['[data-iphone-handoff]','[data-iphone-handoff-qr]','[data-iphone-handoff-instruction]','#ja-borrow-app-download','img']){
  const actual=records(d,selector).filter(([a])=>a.src!=='/images/shared/brand/icon_3_0.png');assert.deepEqual(actual,records(o,selector),'exact source QR/badge '+selector);
 }
 assert.equal(d.querySelector('#ja-borrow-app-download').parentNode.className,'frj-app-download');
 return d;
}
export function assertReviewedBorrowJaReader(source,original,read){
 const d=assertBorrowJaActiveSemantics(source,original);assert.equal(digest(source),borrowJaReview.after);assert.equal(digest(original),borrowJaReview.before);assert.equal(digest(read(borrowJaReview.cssFile)),borrowJaReview.css);for(const [file,sha] of Object.entries(borrowJaReview.assets))assert.equal(digest(read(file)),sha,file+' exact binary resource');
 const css=read(borrowJaReview.cssFile).toString();for(const value of ['white-space:pre-wrap','scroll-margin-block:18px','content:attr(data-reserve)','@container friend-ja-action (max-width:13em)','text-wrap:balance;padding-inline:16px','min-height:calc(3.8em + 22px)','body.reader-friend-request-ja .lt-appStoreBtn','aspect-ratio:108.85157 / 40','grid-template-columns:repeat(3,minmax(0,1fr))','animation:frj-payment .7s ease-out both','animation-play-state:paused','@media(prefers-reduced-motion:reduce),print','@container friend-ja-section (max-width:12em)','content:attr(data-label) /','body.reader-friend-request-ja .borrow-ja-faq summary','font:500 18px/1.95'])assert(css.includes(value),'active CSS '+value);
 assert(!/overflow-x\s*:\s*(?:hidden|clip)/.test(css));assert(!/font-size:[^;}]+!important/.test(css));return d;
}
