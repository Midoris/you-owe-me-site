import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {siteLocales,sharedAssetVersions,localeAssetVersion} from '../content/site-locales.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';
import {review,restoreReviewedTop10LocaleCache,siteLocalesBeforeTop10Cache} from '../tests/helpers/reviewed-top10-locale-cache.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const targets=[['fr','/fr/blog/comment-demander-de-l-argent-a-un-ami/'],['es','/es/blog/como-pedir-dinero-prestado-a-un-amigo/'],['ja','/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/']];
test('three top10 locale controller cache declarations change only their exact route and owned asset list',()=>{
 for(const locale of siteLocales){const prior=siteLocalesBeforeTop10Cache.find(l=>l.code===locale.code),target=targets.find(([code])=>code===locale.code);const current=structuredClone(locale);if(target){const asset='/scripts/borrow-'+locale.code+'.js',version='borrow'+locale.code+'-top10-20261226-1';assert.deepEqual(current.versionedAssets,prior.versionedAssets.concat(asset));current.versionedAssets=prior.versionedAssets;const page=current.pages.find(p=>p[locale.code]===target[1]);assert.deepEqual(page.assetVersions,{[asset]:version});delete page.assetVersions;assert.equal(localeAssetVersion(locale,asset,locale.pages.find(p=>p[locale.code]===target[1]),target[1]),version);}assert.deepEqual(current,prior,locale.code);}
 assert.equal(sharedAssetVersions['/scripts/borrow-fr.js'],undefined);assert.equal(sharedAssetVersions['/scripts/borrow-es.js'],undefined);assert.equal(sharedAssetVersions['/scripts/borrow-ja.js'],undefined);
});
test('every current localized page is idempotent under the real config and all three new queries match owned controllers',()=>{
 let pages=0;for(const locale of siteLocales)for(const page of locale.pages.filter(p=>p.complete)){const file=page[locale.code].slice(1)+'index.html',html=read(file);assert.equal(renderLocaleHtml(html,page.en,locale.code),html,file);pages++;}assert.ok(pages>=62);
 for(const[code,route]of targets){const src='/scripts/borrow-'+code+'.js?v=borrow'+code+'-top10-20261226-1';assert.equal(read(route.slice(1)+'index.html').split(src).length,2);let refs=0;for(const locale of siteLocales)for(const page of locale.pages.filter(p=>p.complete))if(read(page[locale.code].slice(1)+'index.html').includes('/scripts/borrow-'+code+'.js?'))refs++;assert.equal(refs,1,code);}
});
test('locale cache inverse keeps exact positive, Buffer, path, mutation, duplicate and unknown-source controls',()=>{
 const current=read(review.file),prior=restoreReviewedTop10LocaleCache(current,review.file);assert.notEqual(current,prior);assert.equal(restoreReviewedTop10LocaleCache(prior,review.file),prior);assert.deepEqual(restoreReviewedTop10LocaleCache(Buffer.from(current),review.file),Buffer.from(prior));assert.equal(restoreReviewedTop10LocaleCache(current,'unreviewed/'+review.file),current);
 for(const[now]of review.pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'UNREVIEWED'+now.slice(position));assert.equal(restoreReviewedTop10LocaleCache(changed,review.file),changed);}assert.equal(restoreReviewedTop10LocaleCache(current+now,review.file),current+now);}assert.equal(restoreReviewedTop10LocaleCache(current+'UNREVIEWED',review.file),current+'UNREVIEWED');
});
