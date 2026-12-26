import {readFileSync} from "node:fs";
import {createSeoQueueHistoricalProjection} from './reviewed-seo-queue-20261226.mjs';
const projectSeoDates=createSeoQueueHistoricalProjection(['content/site-locales.mjs']);
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {normalizeReviewedSevenLocaleSource} from './reviewed-ja-es-localizations-20261226.mjs';
// Only three approved page-specific cache declarations; all other bytes are protected.
export const review=Object.freeze({
  "file": "content/site-locales.mjs",
  "before": "e1691632680430ceb8adfd0fcd2ab0b158346bf17002529d1029e136baa625cb",
  "after": "3ba8be4911be271e7c4b4f62c96fd427dcefea752ad8f3ede71d69d0bc3a45c9",
  "pairs": [
    [
      "  { en: \"/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\", es: \"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\", title: \"Cómo pedir dinero prestado a un amigo: mensajes y ejemplos\", updated: \"2026-10-27\", assetVersions: { \"/scripts/borrow-es.js\": \"borrowes-top10-20261226-1\" }, complete: true },",
      "  { en: \"/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\", es: \"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\", title: \"Cómo pedir dinero prestado a un amigo: mensajes y ejemplos\", updated: \"2026-10-27\", complete: true },"
    ],
    [
      "\"fr\": \"/fr/blog/comment-demander-de-l-argent-a-un-ami/\",\n  \"assetVersions\": { \"/scripts/borrow-fr.js\": \"borrowfr-top10-20261226-1\" },",
      "\"fr\": \"/fr/blog/comment-demander-de-l-argent-a-un-ami/\","
    ],
    [
      "\"ja\": \"/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\",\n  \"assetVersions\": { \"/scripts/borrow-ja.js\": \"borrowja-top10-20261226-1\" },",
      "\"ja\": \"/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\","
    ],
    [
      "  { code: \"es\", label: \"Español\", home: \"/es/\", pages: spanishPages, shared: spanishShared, assetVersion: spanishAssetVersion, versionedAssets: [...spanishVersionedAssets, \"/scripts/borrow-es.js\"], sectionMarker: \"spanish\", sectionClass: \"site-spanish-section\", nextStepComment: \"Spanish next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Spanish next steps are translated in the public HTML; the English module generator must not overwrite them.\" },",
      "  { code: \"es\", label: \"Español\", home: \"/es/\", pages: spanishPages, shared: spanishShared, assetVersion: spanishAssetVersion, versionedAssets: spanishVersionedAssets, sectionMarker: \"spanish\", sectionClass: \"site-spanish-section\", nextStepComment: \"Spanish next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Spanish next steps are translated in the public HTML; the English module generator must not overwrite them.\" },"
    ],
    [
      "  { code: \"fr\", label: \"Français\", home: \"/fr/\", pages: frenchPages, shared: frenchShared, assetVersion: \"fr20261020\", versionedAssets: [...spanishVersionedAssets, \"/scripts/french-number-input.js\", \"/scripts/borrow-fr.js\"], sectionMarker: \"french\", sectionClass: \"site-locale-section\", nextStepComment: \"Localized next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Localized next steps are translated in the public HTML; the English module generator must not overwrite them.\" },",
      "  { code: \"fr\", label: \"Français\", home: \"/fr/\", pages: frenchPages, shared: frenchShared, assetVersion: \"fr20261020\", versionedAssets: [...spanishVersionedAssets, \"/scripts/french-number-input.js\"], sectionMarker: \"french\", sectionClass: \"site-locale-section\", nextStepComment: \"Localized next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Localized next steps are translated in the public HTML; the English module generator must not overwrite them.\" },"
    ],
    [
      "  { code: \"ja\", label: \"日本語\", home: \"/ja/\", pages: japanesePages, shared: japaneseShared, assetVersion: \"ja20261031\", versionedAssets: [...spanishVersionedAssets, \"/scripts/borrow-ja.js\"], sectionMarker: \"japanese\", sectionClass: \"site-locale-section\", nextStepComment: \"Localized next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Localized next steps are translated in the public HTML; the English module generator must not overwrite them.\" },",
      "  { code: \"ja\", label: \"日本語\", home: \"/ja/\", pages: japanesePages, shared: japaneseShared, assetVersion: \"ja20261031\", versionedAssets: spanishVersionedAssets, sectionMarker: \"japanese\", sectionClass: \"site-locale-section\", nextStepComment: \"Localized next steps are authored in this page; the English module builder does not own this block.\", registrySkipReason: \"Localized next steps are translated in the public HTML; the English module generator must not overwrite them.\" },"
    ]
  ]
});
const sha=s=>createHash('sha256').update(s).digest('hex');
export function restoreReviewedTop10LocaleCache(source,file){
 if(file!==review.file||sha(source)!==review.after)return source;
 let text=Buffer.isBuffer(source)?source.toString('utf8'):source;
 for(const[now,before]of review.pairs){if(text.split(now).length!==2)return source;text=text.replace(now,()=>before);}
 return sha(text)===review.before?(Buffer.isBuffer(source)?Buffer.from(text):text):source;
}

const currentConfig=normalizeReviewedSevenLocaleSource(projectSeoDates(readFileSync(new URL("../../content/site-locales.mjs",import.meta.url),"utf8"),'content/site-locales.mjs'),'content/site-locales.mjs');
const priorConfig=restoreReviewedTop10LocaleCache(currentConfig,review.file);
assert.equal(sha(priorConfig),review.before,"exact pre-top10 locale configuration");
export const {siteLocales:siteLocalesBeforeTop10Cache}=await import("data:text/javascript;base64,"+Buffer.from(priorConfig).toString("base64"));
