import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs'; import {createPreStoreAgeReader,readCurrentSource} from '../tests/helpers/read-before-ja-es-localizations-20261226.mjs'; const readHistorical=createPreStoreAgeReader(["ja/tools/roommate-expense-tracker-template/index.html"]);
import {execFileSync} from 'node:child_process';
import {pageRuntime} from '../tests/helpers/additional-page-runtime.mjs';
import {normalizeReviewedHouseholdJaReaderSource,assertReviewedHouseholdJaReader,assertHouseholdJaActiveSemantics,householdJaReview,householdJaFragments} from '../tests/helpers/reviewed-household-ja-reader.mjs';
const bytes=f=>readHistorical(new URL('../'+f,import.meta.url));
const read=f=>bytes(f).toString('utf8');
const file=householdJaReview.file,active=read(file),original=execFileSync('git',['show',householdJaReview.base+':'+file],{encoding:'utf8'});
const controller=read('scripts/roommate-expense-tracker-template-ja.js');
const expected=JSON.parse(read('tests/fixtures/japanese-roommate-template-copy.json'));
function runtime(options={},parent=false){
 const env=pageRuntime(parent?original:readCurrentSource(file),options);
 const decorate=node=>{node.remove=()=>node.parentNode?.removeChild(node);return node;};
 env.document.querySelectorAll('*').forEach(decorate);const create=env.document.createElement;env.document.createElement=tag=>decorate(create(tag));
 env.window.getSelection=()=>({removeAllRanges(){},addRange(){},toString:()=>env.selections.at(-1)?.textContent.trim()||''});
 env.run(parent?execFileSync('git',['show',householdJaReview.base+':scripts/roommate-expense-tracker-template-ja.js'],{encoding:'utf8'}):controller);return env;
}
test('109 only final route/bytes restore exact9f; tag-boundary literals, Buffer, idempotence and unknown sources remain strict',()=>{
 assert.equal(normalizeReviewedHouseholdJaReaderSource(active,file),original);assert.equal(normalizeReviewedHouseholdJaReaderSource(original,file),original);
 for(const path of ['/ja/tools/roommate-expense-tracker-template/','ja/tools/split-expense-calculator/index.html','fr/outils/tableau-depenses-colocation/index.html'])assert.equal(normalizeReviewedHouseholdJaReaderSource(active,path),active);
 const result=normalizeReviewedHouseholdJaReaderSource(Buffer.from(active),file);assert(Buffer.isBuffer(result));assert.deepEqual(result,Buffer.from(original));assert.deepEqual(normalizeReviewedHouseholdJaReaderSource(result,file),result);
 for(const[now,was]of householdJaFragments){assert.equal(active.split(now).length,2);assert(was);const duplicate=active+now;assert.equal(normalizeReviewedHouseholdJaReaderSource(duplicate,file),duplicate)}
 for(const value of [active+' ',active.replace('charset="utf-8"','charset="UTF-8"')]){assert.notEqual(value,active);assert.equal(normalizeReviewedHouseholdJaReaderSource(value,file),value)}
});
test('109 independent raw DOM preserves original copy, SEO/schemas, five tables, ten disclosures, downloads, actions, dates and scripts',()=>{
 const d=assertReviewedHouseholdJaReader(active,original,bytes);assert.equal(d.querySelector('#roommate-summary-message').textContent,expected.message);assert.equal(d.querySelectorAll('.roommate-template-faq-list details').length,9);
});
test('109 active semantic checks reject copy, financial, resource, table and metadata mutations without the HTML hash',()=>{
 const changes=[
 ['data-reader-workbook-feedback','data-wrong-workbook-feedback'],
 ['data-copy-target="roommate-summary-message"','data-copy-target="wrong-summary-message"'],
 ['aria-label="集計に添えるメッセージをコピー"','aria-label="Wrong copy"'],
 ['id="roommate-summary-message"','id="wrong-summary-message"'],
 ['<strong>94,000円</strong>','<strong>95,000円</strong>'],
 ['headers="rhj-table-1-c1"','headers="wrong-column"'],
 ['aria-labelledby="rhj-table-1-caption"','aria-labelledby="wrong-caption"'],
 ['src="/images/ja/iphone-handoff/app-store.png"','src="/images/fr/iphone-handoff/app-store.png"'],
 ['width="1536" height="1024"','width="1535" height="1024"'],
 ['download="roommate-expense-tracker.xlsx"','download="wrong-workbook.xlsx"'],
 ['ct=website_cta&amp;mt=8','ct=wrong_cta&amp;mt=8'],
 ['href="https://docs.google.com/spreadsheets/d/1FrJtMHAwVo7Md7dmn1_Q1T0SKMKvMp6tGQ-lJoN0a2g/copy"','href="https://docs.google.com/spreadsheets/d/wrong/copy"'],
 ['<em>家計・精算表</em>','<em>別の家計・精算表</em>'],
 ['"inLanguage": "ja"','"inLanguage": "fr"'],
 ['src="/scripts/roommate-expense-tracker-template-ja.js?v=ja20261105"','src="/scripts/roommate-expense-tracker-template-ja.js?v=wrong"'],
 ['src="/scripts/reader-roommate-template-feedback.js"','src="/scripts/wrong-workbook-feedback.js"']
 ];
 for(const[from,to]of changes){assert(active.includes(from),from);const value=active.replace(from,to);assert.throws(()=>assertHouseholdJaActiveSemantics(value,original),undefined,from);assert.equal(normalizeReviewedHouseholdJaReaderSource(value,file),value)}
 assert.throws(()=>assertHouseholdJaActiveSemantics(active.replace('</article>','<span id="roommate-summary-message"></span></article>'),original));
});
test('109 binary pins reject every altered source controller/style/artwork/QR/file/config; downloadable files stay byte-identical9f',()=>{
 for(const f of [householdJaReview.cssFile,...Object.keys(householdJaReview.assets)])assert.throws(()=>assertReviewedHouseholdJaReader(active,original,p=>p===f?Buffer.concat([bytes(p),Buffer.from('mutation')]):bytes(p)),undefined,f);
 for(const f of ['downloads/ja/roommate-expense-tracker.xlsx','downloads/ja/roommate-expense-tracker.csv'])assert.deepEqual(bytes(f),execFileSync('git',['show',householdJaReview.base+':'+f]),f);
});
for(const scenario of ['api','fallback','manual','terminal','pending'])test('109 actual copy controller preserves original payload/focus/cleanup/status/privacy through '+scenario,async()=>{
 const pair=[];
 for(const parent of [false,true]){
  const env=runtime({clipboardFails:!['api','pending'].includes(scenario),fallbackFails:['manual','terminal'].includes(scenario)},parent);
  if(scenario==='terminal')env.document.createRange=()=>{throw Error('No selection');};
  const button=env.query('[data-copy-target]'),status=env.query('.roommate-template-copy-status');button.focus();let release;
  if(scenario==='pending')env.context.navigator.clipboard.writeText=text=>new Promise(resolve=>{release=()=>{env.copied.push(text);resolve()}});
  await env.click('[data-copy-target]');
  if(scenario==='pending'){assert.equal(button.getAttribute('aria-busy'),'true');assert.equal(button.textContent,expected.ui.busy);await env.click('[data-copy-target]');assert.equal(env.copied.length,0);release();for(let i=0;i<10;i++)await Promise.resolve()}
  assert.equal(button.hasAttribute('aria-busy'),false);assert.equal(env.document.activeElement,button);
  if(['api','fallback','pending'].includes(scenario)){assert.deepEqual(env.copied,[expected.message]);assert.equal(button.textContent,expected.ui.success);assert.equal(status.textContent,expected.ui.successStatus)}else{assert.equal(env.copied.length,0);assert.equal(status.textContent,expected.ui[scenario==='manual'?'manual':'failure']);if(scenario==='manual')assert.equal(env.window.getSelection().toString(),expected.message)}
  assert.equal(env.events.length,0);assert.equal(env.document.querySelectorAll('textarea').length,0);
  pair.push({copied:[...env.copied],label:button.textContent,status:status.textContent,selected:env.window.getSelection().toString()});env.timers.at(-1)();assert.equal(button.textContent,expected.ui.initial);
 }
 assert.deepEqual(pair[0],pair[1]);
});
