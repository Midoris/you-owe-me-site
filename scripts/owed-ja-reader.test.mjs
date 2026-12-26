import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["ja/solutions/app-to-track-money-owed/index.html"]);
import {execFileSync} from 'node:child_process';
import {normalizeReviewedOwedJaReaderSource,assertReviewedOwedJaReader,assertOwedJaActiveSemantics,owedJaReview,owedJaFragments} from '../tests/helpers/reviewed-owed-ja-reader.mjs';
const bytes=f=>readHistorical(new URL('../'+f,import.meta.url));
const source=bytes(owedJaReview.file).toString('utf8');
const original=execFileSync('git',['show',owedJaReview.base+':'+owedJaReview.file],{encoding:'utf8'});
test('103 exact route and final bytes alone restore the original; Buffer and idempotence remain strict',()=>{
 assert.equal(normalizeReviewedOwedJaReaderSource(source,owedJaReview.file),original);
 assert.equal(normalizeReviewedOwedJaReaderSource(original,owedJaReview.file),original);
 for(const path of ['ja/solutions/personal-loan-repayment-tracker/index.html','/ja/solutions/app-to-track-money-owed/','fr/solutions/application-suivi-argent-du/index.html'])assert.equal(normalizeReviewedOwedJaReaderSource(source,path),source);
 const buffer=normalizeReviewedOwedJaReaderSource(Buffer.from(source),owedJaReview.file);assert(Buffer.isBuffer(buffer));assert.deepEqual(buffer,Buffer.from(original));assert.deepEqual(normalizeReviewedOwedJaReaderSource(buffer,owedJaReview.file),buffer);
 for(const[now,was]of owedJaFragments){assert.equal(source.split(now).length,2,'unique103 current fragment');assert(was.length>0);const duplicate=source+now;assert.equal(normalizeReviewedOwedJaReaderSource(duplicate,owedJaReview.file),duplicate)}
 for(const change of [source+' ',source.replace('charset="utf-8"','charset="UTF-8"')]){assert.notEqual(change,source);assert.equal(normalizeReviewedOwedJaReaderSource(change,owedJaReview.file),change)}
});
test('103 independent active DOM preserves text, SEO, all original actions, 21 disclosures, images, scripts and Japanese names',()=>{
 const d=assertReviewedOwedJaReader(source,original,bytes);assert.equal(d.querySelectorAll('.solution-faq-item').length,18);assert.equal(d.querySelector('.oj-open').textContent,'9,000円');
});
test('103 semantic mutations are rejected independently of the active HTML checksum',()=>{
 const changes=[
 ['class="money-owed-ja-amount oj-open motion-paused"','class="money-owed-ja-amount oj-open"'],
 ['data-motion>9,000円','data-motion>9,001円'],
 ['data-iphone-handoff-replaces="money-owed-hero-primary-download"','data-iphone-handoff-replaces="wrong-store"'],
 ['data-track-location="solution_money_owed_hero_secondary_cta"','data-track-location="wrong_event"'],
 ['href="#money-owed-first-minute-title"','href="#missing-example"'],
 ['src="/images/ja/iphone-handoff/app-store.png"','src="/images/fr/iphone-handoff/app-store.png"'],
 ['href="/images/shared/screens-734/ja/overview-full.webp"','href="/images/shared/screens-734/ja/overview.webp"'],
 ['aria-label="日本語のアプリ画面を拡大表示"','aria-label="Wrong screen"'],
 ['fetchpriority="high"','fetchpriority="low"'],
 ['data-app-language-support-anchor','data-wrong-language-support-anchor'],
 ['ct=website_cta&amp;mt=8','ct=wrong_cta&amp;mt=8'],
 ['管理するアプリ</span></h1>','管理する別アプリ</span></h1>'],
 ['id="money-owed-first-minute-title"','id="wrong-first-minute-title"'],
 ['src="/scripts/reader.js"','src="/scripts/wrong-reader.js"'],
 ['src="/scripts/iphone-handoff.mjs?v=iphone-handoff-phase-d-20260914-1"','src="/scripts/iphone-handoff.mjs?v=wrong"'],
 ['class="oj-intro-note"','class="wrong-intro-note"']
 ];
 for(const[from,to]of changes){assert(source.includes(from),from);const changed=source.replace(from,to);assert.throws(()=>assertOwedJaActiveSemantics(changed,original),undefined,from);assert.equal(normalizeReviewedOwedJaReaderSource(changed,owedJaReview.file),changed)}
 const duplicate=source.replace('</article>','<span id="money-owed-first-minute-title"></span></article>');assert.throws(()=>assertOwedJaActiveSemantics(duplicate,original));
});
test('103 every active stylesheet, original controller, QR, official badge and real screenshot is pinned as binary bytes',()=>{
 for(const f of [owedJaReview.cssFile,...Object.keys(owedJaReview.assets)])assert.throws(()=>assertReviewedOwedJaReader(source,original,p=>p===f?Buffer.concat([bytes(p),Buffer.from('mutation')]):bytes(p)),undefined,f);
});
