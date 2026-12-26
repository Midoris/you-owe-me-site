import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["ja/solutions/personal-loan-repayment-tracker/index.html"]);
import {execFileSync} from 'node:child_process';
import {loanJaReview,loanJaFragments,normalizeReviewedLoanJaReaderSource,assertLoanJaActiveSemantics,assertReviewedLoanJaReader} from '../tests/helpers/reviewed-loan-ja-reader.mjs';
const read=file=>readHistorical(new URL('../'+file,import.meta.url));
const source=read(loanJaReview.file).toString();
const original=execFileSync('git',['show',loanJaReview.base+':'+loanJaReview.file],{encoding:'utf8'});

test('105 only exact reviewed bytes invert to the immutable original, including Buffer and idempotence',()=>{
 assert.equal(normalizeReviewedLoanJaReaderSource(source,loanJaReview.file),original);
 assert.equal(normalizeReviewedLoanJaReaderSource(original,loanJaReview.file),original);
 const converted=normalizeReviewedLoanJaReaderSource(Buffer.from(source),loanJaReview.file);
 assert(Buffer.isBuffer(converted));assert.deepEqual(converted,Buffer.from(original));
 assert.deepEqual(normalizeReviewedLoanJaReaderSource(converted,loanJaReview.file),converted);
 for(const file of ['/ja/solutions/personal-loan-repayment-tracker/','ja/solutions/app-to-track-money-owed/index.html','fr/solutions/suivi-remboursement-pret-personnel/index.html'])assert.equal(normalizeReviewedLoanJaReaderSource(source,file),source);
 for(const [now,was] of loanJaFragments){assert.equal(source.split(now).length,2);assert(was.length>0);assert.equal(normalizeReviewedLoanJaReaderSource(source+now,loanJaReview.file),source+now)}
 for(const value of [source+' ',source.replace('charset="utf-8"','charset="UTF-8"')])assert.equal(normalizeReviewedLoanJaReaderSource(value,loanJaReview.file),value);
});

test('105 active raw DOM independently preserves original text, data, actions and truthful Japanese screens',()=>{
 const d=assertReviewedLoanJaReader(source,original,read);
 assert.equal(d.querySelectorAll('.plrt-option-grid article').length,4);
 assert.equal(d.querySelectorAll('.plrt-boundary-grid article').length,2);
 assert.equal(d.querySelectorAll('.ja-loan-token').length,39);
});

test('105 every reviewed resource is pinned as binary bytes, not merely UTF-8 strings',()=>{
 assertReviewedLoanJaReader(source,original,read);
 for(const file of [loanJaReview.cssFile,...Object.keys(loanJaReview.assets)])assert.throws(()=>assertReviewedLoanJaReader(source,original,p=>p===file?Buffer.concat([read(p),Buffer.from([255])]):read(p)),undefined,file);
});

test('105 independent active semantic checks reject individual mutations without the full HTML checksum',()=>{
 assertLoanJaActiveSemantics(source,original);
 const changes=[
  ['class="reader-page reader-loan-es reader-loan-ja locale-page','class="reader-page reader-loan-es wrong-ja locale-page'],
  ['<span class="ja-loan-title-part">友人や家族との','<span class="ja-loan-title-part">友人との'],
  ['class="lj-progress" aria-hidden="true" data-motion=""','class="lj-progress" aria-hidden="false" data-motion=""'],
  ['<div><dt>貸し借り全体の残額</dt><dd><span class="ja-loan-token">105,000円','<div><dt>貸し借り全体の残額</dt><dd><span class="ja-loan-token">100,000円'],
  ['class="lj-inner-results"','class="wrong-inner-results"'],
  ['は、残額の<span class="ja-loan-token">105,000円','は、残額の<span class="ja-loan-token">106,000円'],
  ['src="/images/shared/screens-734/ja/loans.webp"','src="/images/shared/screens-734/fr/loans.webp"'],
  ['src="/images/shared/screens-734/ja/plan.webp"','src="/images/shared/screens-734/ja/loans.webp"'],
  ['src="/images/ja/solutions/personal-loan-repayment-tracker/timeline-example.svg"','src="/images/shared/product-screenshots/relationship-timeline.webp"'],
  ['src="/assets/home/objects/laptop.webp"','src="/assets/home/objects/coin.webp"'],
  ['data-iphone-handoff-replaces="ja-loan-primary-download"','data-iphone-handoff-replaces="wrong-id"'],
  ['src="/images/ja/iphone-handoff/app-store.png"','src="/images/fr/iphone-handoff/app-store.png"'],
  ['src="/scripts/reader.js"','src="/scripts/reader-wrong.js"'],
  ['aria-labelledby="toggle-label"','aria-labelledby="wrong-label"'],
  ['aria-label="メニューを開く"','aria-label="Open menu"'],
  ['<span class="menu">メニューを開く</span>','<span class="menu">Open menu</span>'],
  ['<span class="close">閉じる</span>','<span class="close">Close</span>'],
  ['aria-labelledby="lj-table-1-caption"','aria-labelledby="wrong-caption"'],
  ['headers="lj-table-1-c1"','headers="lj-table-1-c2"'],
  ['data-label="記録する内容"','data-label="wrong-label"'],
  ['role="region" tabindex="0"','role="region" tabindex="-1"'],
  ['href="#in-progress-heading"','href="#loan-example"'],
  ['href="#realistic-plan-heading"','href="#loan-example"'],
  ['data-track-location="personal_loan_example_app_store"','data-track-location="wrong-event"'],
  ['href="/tools/personal-loan-payment-tracker/#import-loan-history"','href="/tools/personal-loan-payment-tracker/"'],
  ['datetime="2026-12-13"','datetime="2026-12-14"'],
  ['"dateModified": "2026-12-13"','"dateModified": "2026-12-14"'],
  ['src="/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1"','src="/scripts/iphone-handoff.mjs?v=wrong"']
 ];
 for(const [from,to] of changes){assert(source.includes(from),'existing mutation target '+from);const changed=source.replace(from,to);assert.notEqual(changed,source);assert.throws(()=>assertLoanJaActiveSemantics(changed,original),undefined,from);assert.equal(normalizeReviewedLoanJaReaderSource(changed,loanJaReview.file),changed)}
 // Check each occurrence of repeated store attribution independently.
 const from='ct=website_cta&amp;mt=8';let index=-1,count=0;
 while((index=source.indexOf(from,index+1))>=0){const changed=source.slice(0,index)+'ct=wrong_cta&amp;mt=8'+source.slice(index+from.length);assert.throws(()=>assertLoanJaActiveSemantics(changed,original),undefined,'Store occurrence '+count++);assert.equal(normalizeReviewedLoanJaReaderSource(changed,loanJaReview.file),changed)}
 assert(count>=4);
 const duplicate=source.replace('</article>','<span id="page-title"></span></article>');assert.throws(()=>assertLoanJaActiveSemantics(duplicate,original));
});
