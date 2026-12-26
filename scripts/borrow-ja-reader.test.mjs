import {normalizeReviewedJaTop10Source} from '../tests/helpers/reviewed-ja-top10.mjs';
// Historical assertions use only the exact top10 inverse; ja-top10.test.mjs checks the actual raw page and controller.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import {createPreStoreAgeReader} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html"]);
import {execFileSync} from 'node:child_process';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {borrowJaReview,borrowJaFragments,normalizeReviewedBorrowJaReaderSource,assertBorrowJaActiveSemantics,assertReviewedBorrowJaReader} from '../tests/helpers/reviewed-borrow-ja-reader.mjs';
const read=file=>normalizeReviewedJaTop10Source(readHistorical(new URL('../'+file,import.meta.url)),file);
const source=read(borrowJaReview.file).toString();
const original=execFileSync('git',['show',borrowJaReview.base+':'+borrowJaReview.file],{encoding:'utf8'});
const fixture=JSON.parse(read('tests/fixtures/japanese-borrow-copy.json'));
const records=[...fixture.messages.map(n=>({id:'ja_borrow_'+n.key,text:n.text,tone:'respectful',category:'friend_borrow'})),{id:'ja_borrow_record',text:fixture.record.text,tone:'clear',category:'record'}];
const select=n=>'[data-copy-template="'+n.id+'"]';
function runtime(options={}){
 const env=pageRuntime(source,options);
 const remove=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node};
 env.document.querySelectorAll('*').forEach(remove);
 const create=env.document.createElement;env.document.createElement=tag=>remove(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(read('scripts/borrow-ja.js').toString());return env;
}

test('108 exact reviewed inversion is route/SHA guarded, reversible and Buffer-safe, with unique short fragments',()=>{
 assert.equal(normalizeReviewedBorrowJaReaderSource(source,borrowJaReview.file),original);
 assert.equal(normalizeReviewedBorrowJaReaderSource(original,borrowJaReview.file),original);
 const buffer=normalizeReviewedBorrowJaReaderSource(Buffer.from(source),borrowJaReview.file);assert(Buffer.isBuffer(buffer));assert.deepEqual(buffer,Buffer.from(original));assert.deepEqual(normalizeReviewedBorrowJaReaderSource(buffer,borrowJaReview.file),buffer);
 for(const file of ['/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/','ja/blog/how-to-remind-someone-they-owe-you-money-politely/index.html','fr/blog/comment-demander-de-l-argent-a-un-ami/index.html'])assert.equal(normalizeReviewedBorrowJaReaderSource(source,file),source);
 for(const [now,was] of borrowJaFragments){assert.equal(source.split(now).length,2);assert(was.length>0);assert(now.length<4000);assert.equal(normalizeReviewedBorrowJaReaderSource(source+now,borrowJaReview.file),source+now)}
 for(const changed of [source+' ',source.replace('charset="utf-8"','charset="UTF-8"')])assert.equal(normalizeReviewedBorrowJaReaderSource(changed,borrowJaReview.file),changed);
});

test('108 admitted inverse DOM, all nine sources, Japanese metadata, table associations and actual/planned visual separation are checked independently',()=>{
 const d=assertReviewedBorrowJaReader(source,original,read);
 assert.equal(d.querySelector('pre').textContent,fixture.record.text);assert.equal(fixture.record.text.split('\n').length,9);
 assert.equal(d.querySelector('#email').querySelectorAll('[data-copy-template]').length,0);
 for(const record of records)assert.equal(d.querySelector(select(record)).closest('.borrow-ja-card').querySelector('.template-card__message').textContent,record.text);
});

test('108 all active assets, original controller and shared opt-in UI are immutable binary bytes',()=>{
 assertReviewedBorrowJaReader(source,original,read);
 for(const file of [borrowJaReview.cssFile,...Object.keys(borrowJaReview.assets)])assert.throws(()=>assertReviewedBorrowJaReader(source,original,p=>p===file?Buffer.concat([read(p),Buffer.from([255])]):read(p)),undefined,file);
});

test('108 live controller executes all nine admitted inverse API/fallback/manual operations with exact source events and multiline record',async()=>{
 for(const options of [{},{clipboardFails:true},{clipboardFails:true,fallbackFails:true}]){
  const env=runtime(options);
  for(const record of records){const button=env.query(select(record));assert.equal(button.hidden,false);button.focus();await env.click(select(record));
   if(options.fallbackFails){assert.equal(env.selections.at(-1).textContent,record.text);assert.equal(env.events.length,0);assert.equal(button.closest('.borrow-ja-card').querySelector('[data-copy-status]').textContent,'自動でコピーできないため、テキストを選択しました。端末のコピー操作を使ってください。')}
   else{assert.equal(env.copied.at(-1),record.text);assert.deepEqual(env.events.at(-1),{type:'youoweme:tool-template-copy',detail:{page:'ja_borrow_messages',template_id:record.id,tone:record.tone,category:record.category}});assert.equal(button.closest('.borrow-ja-card').querySelector('[data-copy-status]').textContent,'テキストをコピーしました。')}
   assert.equal(env.document.activeElement,button);assert.equal(button.getAttribute('aria-busy'),null);assert.equal(env.document.querySelectorAll('textarea').length,0);
  }
 }
});

test('108 source busy ownership, per-card pending responses and 2200ms labels retain original semantics on the exact admitted inverse',async()=>{
 const env=runtime(),pending=[];env.window.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>pending.push({text,resolve,reject}));
 for(const n of [records[0],records[1],records[0]]){env.query(select(n)).focus();await env.click(select(n))}
 assert.equal(pending.length,2,'busy A does not create a second request');assert.equal(env.events.length,0);
 pending[1].resolve();for(let i=0;i<25;i++)await Promise.resolve();assert.equal(env.events.at(-1).detail.template_id,records[1].id);assert.equal(env.query(select(records[0])).getAttribute('aria-busy'),'true');
 pending[0].resolve();for(let i=0;i<25;i++)await Promise.resolve();assert.equal(env.events.at(-1).detail.template_id,records[0].id);
 for(const n of records.slice(0,2)){assert.equal(env.query(select(n)).getAttribute('aria-busy'),null);assert.equal(env.query(select(n)).closest('.borrow-ja-card').querySelector('[data-copy-status]').textContent,'テキストをコピーしました。')}
 assert.match(read('scripts/borrow-ja.js').toString(),/2200/);
});

test('108 individual active mutations fail without the full HTML checksum, including every repeated Store parameter and visual amount',()=>{
 assertBorrowJaActiveSemantics(source,original);
 const changes=[
  ['reader-friend-request-ja reader-borrow-message-es','reader-friend-request-ja wrong-adapter'],
  ['data-reader-borrow-message','data-wrong-borrow-message'],
  ['borrow-ja-card template-card borrow-es-card','borrow-ja-card template-card wrong-card'],
  ['class="frj-copy-action"','class="wrong-copy-action"'],
  ['class="frj-feedback-space"','class="wrong-feedback-space"'],
  ['data-reserve="テキストをコピーしました。"','data-reserve="Wrong success"'],
  ['src="/scripts/reader-borrow-message-es.js"','src="/scripts/wrong-copy.js"'],
  ['src="/scripts/borrow-ja.js?v=20261105-1"','src="/scripts/borrow-ja.js?v=wrong"'],
  ['src="/scripts/reader.js"','src="/scripts/wrong-reader.js"'],
  ['aria-labelledby="toggle-label"','aria-labelledby="wrong-label"'],
  ['<span class="menu">メニューを開く</span>','<span class="menu">Open menu</span>'],
  ['<span class="close">閉じる</span>','<span class="close">Close</span>'],
  ['data-iphone-handoff-replaces="ja-borrow-app-download"','data-iphone-handoff-replaces="wrong-store"'],
  ['src="/images/ja/iphone-handoff/app-store.png"','src="/images/fr/iphone-handoff/app-store.png"'],
  ['width="108.85157"','width="999"'],
  ['class="frj-app-download"','class="wrong-app-download"'],
  ['headers="frj-column-1"','headers="frj-column-2"'],
  ['data-label="残りの金額"','data-label="wrong-label"'],
  ['class="frj-paid" data-motion','class="frj-paid" data-wrong-motion'],
  ['class="frj-installments" aria-hidden="true"','class="frj-installments" aria-hidden="false"'],
  ['datetime="2026-12-12"','datetime="2026-12-13"'],
  ['"dateModified": "2026-12-12"','"dateModified": "2026-12-13"']
 ];
 for(const [from,to] of changes){assert(source.includes(from),from);const changed=source.replace(from,to);assert.throws(()=>assertBorrowJaActiveSemantics(changed,original),undefined,from);assert.equal(normalizeReviewedBorrowJaReaderSource(changed,borrowJaReview.file),changed)}
 for(const token of ['ct=website_cta&amp;mt=8','data-amount="4,000円"']){let from=-1,count=0;while((from=source.indexOf(token,from+1))>=0){const changed=source.slice(0,from)+token.replace(token.includes('ct=')?'website_cta':'4,000','wrong')+source.slice(from+token.length);assert.throws(()=>assertBorrowJaActiveSemantics(changed,original),undefined,token+' occurrence '+count++);assert.equal(normalizeReviewedBorrowJaReaderSource(changed,borrowJaReview.file),changed)}assert.equal(count,token.startsWith('data-amount')?3:2)}
 const duplicate=source.replace('</article>','<span id="message-1"></span></article>');assert.throws(()=>assertBorrowJaActiveSemantics(duplicate,original));
});
