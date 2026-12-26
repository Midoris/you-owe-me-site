import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-remind-someone-they-owe-you-money-politely/index.html"]);
import {normalizeReviewedPoliteTextsReaderSource} from '../tests/helpers/reviewed-polite-texts-reader.mjs';
import {normalizeReviewedPartialRepaymentReaderSource,partialRepaymentReaderReview,partialRepaymentReaderFragments,assertActivePartialRepaymentReader} from '../tests/helpers/reviewed-partial-repayment-reader.mjs';
import {normalizeReviewedPartialRepaymentOpeningSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parseStaticPage } from '../tests/helpers/static-dom.mjs';
import { pageRuntime } from '../tests/helpers/additional-page-runtime.mjs';
import { normalizeReviewedSeoSource, normalizeReviewedReminderEditorialSource } from '../tests/helpers/reviewed-language-copy.mjs';

const base = '6fa28c172e835cf894b7417550caf7f0f5ca3e33';
const read = path => {const source=projectSeoQueue(readFileSync(new URL('../' + path, import.meta.url), 'utf8'),path);return path==='tools/partial-repayment-calculator/index.html'?normalizeReviewedPartialRepaymentReaderSource(source,path):source;};
const old = path => execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8' });
const articlePath = 'blog/how-to-remind-someone-they-owe-you-money-politely/index.html';
const toolPath = 'tools/partial-repayment-calculator/index.html';
const scriptPath = 'scripts/partial-repayment-calculator.js';
const article = normalizeReviewedReminderEditorialSource(normalizeReviewedPoliteTextsReaderSource(read(articlePath),articlePath), articlePath), tool = read(toolPath), script = read(scriptPath);
const cardSelector = '[data-template-id="partial-repayment-reminder"]';
const route = '/tools/partial-repayment-calculator/#partial-repayment-calculator';
const attrs = n => [...n.attributes];
const bns = html => html.match(/<!-- best-next-step:start -->[\s\S]*?<!-- best-next-step:end -->/)[0];
function runtime(options = {}) {
  const r = pageRuntime(tool, options);
  r.run(script);
  const submit = () => r.query('#partial-repayment-form').dispatchEvent({ type: 'submit', preventDefault() {} });
  return { ...r, submit };
}

test('partial-reminder card has one native calculator action beside the unchanged primary Copy text', () => {
  const d = parseStaticPage(article), before = parseStaticPage(old(articlePath));
  const card = d.querySelector(cardSelector), original = before.querySelector(cardSelector);
  assert.deepEqual(attrs(card.querySelector('[data-copy-template]')), attrs(original.querySelector('[data-copy-template]')));
  assert.equal(card.querySelector('blockquote').textContent, original.querySelector('blockquote').textContent);
  assert.deepEqual(attrs(card.querySelector('blockquote')), attrs(original.querySelector('blockquote')));
  const links = card.querySelectorAll('a');
  assert.equal(links.filter(n => n.getAttribute('href').includes('/tools/partial-repayment-calculator/')).length, 1);
  const action = links.find(n => n.getAttribute('href') === route);
  assert.equal(action.textContent, 'Calculate what’s left');
  assert.ok(card.children.indexOf(action) < card.children.indexOf(card.querySelector('[data-copy-template]')));
  assert.equal(action.getAttribute('data-track-event'), null);
  assert.ok(links.some(n => n.getAttribute('href') === '/blog/how-to-follow-up-after-a-partial-repayment/'));
  assert.equal(bns(article), bns(old(articlePath)));
  assert.equal(d.querySelector('[data-post-copy-app-prompt]').textContent, before.querySelector('[data-post-copy-app-prompt]').textContent);
  assert.deepEqual(d.querySelectorAll('[data-iphone-handoff]').map(attrs), before.querySelectorAll('[data-iphone-handoff]').map(attrs));
});

test('the one official badge is moved unchanged into the existing short-message card; metadata and other links persist', () => {
  const d = parseStaticPage(normalizeReviewedPartialRepaymentOpeningSource(tool, toolPath)), before = parseStaticPage(old(toolPath));
  assert.equal(d.querySelectorAll('.lt-appStoreBtn').length, 1);
  const badge = d.querySelector('.lt-appStoreBtn'), previous = before.querySelector('.lt-appStoreBtn');
  assert.deepEqual(attrs(badge), attrs(previous));
  assert.deepEqual(attrs(badge.querySelector('img')), attrs(previous.querySelector('img')));
  assert.equal(badge.textContent.trim(), previous.textContent.trim());
  const context = d.querySelector('[data-result-app]');
  assert.equal(context.hidden, true);
  assert.equal(context.querySelector('p').textContent, 'Track future repayments and what’s still owed in You Owe Me.');
  const messageCard = badge.closest('.prc-output-card');
  assert.ok(messageCard.querySelector('[data-summary="remaining"]'));
  assert.ok(messageCard.querySelector('[data-copy-output="message"]'));
  assert.ok(messageCard.children.indexOf(context) > messageCard.children.indexOf(messageCard.querySelector('[data-copy-output="message"]')));
  assert.equal(d.querySelector('#partial-repayment-calculator').getAttribute('tabindex'), '-1');
  assert.equal(bns(tool), bns(old(toolPath)));
  for (const path of [articlePath, toolPath]) {
    const current = parseStaticPage(read(path)), prior = parseStaticPage(old(path));
    for (const selector of ['link[rel="canonical"]', 'link[rel="alternate"]']) assert.deepEqual(current.querySelectorAll(selector).map(attrs), prior.querySelectorAll(selector).map(attrs));
  }
  // Relocation preserves every preexisting tool link and its attributes.
  assert.deepEqual(d.querySelectorAll('a').map(attrs).sort(), before.querySelectorAll('a').map(attrs).sort());
});

test('real controller shows continuation for $120−$40=$80 and hides it for closed, overpaid, invalid and cleared states', async () => {
  const r = runtime();
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('#prc-original', '120');
  r.edit('[name="repaymentAmount"]', '40');
  r.submit();
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$80.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
  r.query('[data-copy-output="message"]').focus();
  await r.click('[data-copy-output="message"]');
  assert.equal(r.document.activeElement, r.query('[data-copy-output="message"]'));
  assert.equal(r.copied.at(-1), "I've received $40.00 of the $120.00. That leaves $80.00. Does that match your records?");
  r.edit('[name="repaymentAmount"]', '120');
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$0.00');
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('[name="repaymentAmount"]', '140');
  assert.equal(r.query('[data-result-status]').textContent, 'Overpaid');
  assert.equal(r.query('[data-result-app]').hidden, true);
  r.edit('#prc-original', 'invalid');
  assert.equal(r.query('[data-result-app]').hidden, true);
  assert.equal(r.query('[data-copy-output="message"]').disabled, true);
  await r.click('[data-action="clear-fields"]');
  assert.equal(r.query('[data-result-app]').hidden, true);
  await r.click('[data-example="temporary-support"]');
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$270.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
  r.edit('#prc-original', '120');
  await r.click('[data-action="clear-fields"]');
  r.edit('#prc-original', '120');r.edit('[name="repaymentAmount"]', '40');r.submit();
  assert.equal(r.query('[data-summary="remaining"]').textContent, '$80.00');
  assert.equal(r.query('[data-result-app]').hidden, false);
});

test('calculation and generated copy functions remain byte-identical to base for both perspectives', () => {
  const prior = old(scriptPath);
  const start = prior.indexOf('  function cleanText('), end = prior.indexOf('  function setError(');
  assert.ok(start > 0 && end > start);
  const historicalScript = normalizeReviewedPartialRepaymentOpeningSource(script, scriptPath);
  assert.equal(historicalScript.slice(historicalScript.indexOf('  function cleanText('), historicalScript.indexOf('  function setError(')), prior.slice(start, end));
});


test('literal admissions reverse exactly this diff and keep unrelated edits observable', () => {
  const fixture = JSON.parse(read('tests/fixtures/partial-repayment-continuation-reviewed-admissions.json'));
  assert.equal(Object.keys(fixture).length, 5);
  for (const [file, edits] of Object.entries(fixture)) {
    const current = normalizeReviewedPoliteTextsReaderSource(read(file),file); let restored = normalizeReviewedReminderEditorialSource(current, file);
    for (const [now, previous] of edits) {
      assert.equal(restored.split(now).length - 1, 1, file);
      restored = restored.replace(now, previous);
    }
    assert.equal(restored, old(file), file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(old(file), file), file);
    const marker = '\n/* unrelated change */';
    assert.equal(normalizeReviewedSeoSource(current + marker, file), normalizeReviewedSeoSource(current, file) + marker);
  }
  const file = toolPath;
  const altered = tool.replace('class="prc-remaining-amount"', 'class="prc-remaining-amount" data-unreviewed="yes"');
  assert.match(normalizeReviewedSeoSource(altered, file), /data-unreviewed="yes"/);
});


test('clipboard fallback restores the connected invoking control on success, false, exception, and total failure', async () => {
  for (const mode of ['success', 'false', 'exception', 'failure']) {
    const r = runtime({ clipboardFails: true });
    r.edit('#prc-original', '120'); r.edit('[name="repaymentAmount"]', '40'); r.submit();
    const create = r.document.createElement;
    r.document.createElement = tag => {
      const node = create(tag);
      if (tag === 'textarea') node.select = () => { r.document.activeElement = node; };
      return node;
    };
    if (mode === 'false' || mode === 'failure') r.document.execCommand = () => false;
    if (mode === 'exception') r.document.execCommand = () => { throw Error('Clipboard denied'); };
    const button = r.query('[data-copy-output="message"]'); button.focus();
    await r.click('[data-copy-output="message"]');
    assert.equal(r.document.activeElement, button, mode);
    assert.equal(r.document.querySelector('textarea'), null, mode);
    if (mode !== 'success') { assert.match(r.query('[data-copy-status]').textContent, /Copy did not work/); assert.equal(r.copied.length, 0); }
    else assert.equal(r.copied.at(-1), r.query('[data-output="message"]').textContent, mode);
  }
});


// Current reader assertions run against the real source, never its historical inverse.
const readerRaw = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const reviewed = partialRepaymentReaderReview;
const currentReader = () => [readerRaw(reviewed.file), execFileSync('git',['show','9f9ffa29:'+reviewed.file],{encoding:'utf8'}),readerRaw(reviewed.cssFile),readerRaw(reviewed.controllerFile),readerRaw(reviewed.presentationFile)];
test('039 active source independently retains all copy, tables, controls, metadata, analytics and QR contracts',()=>{
 const sources=currentReader();assertActivePartialRepaymentReader(...sources);assertActivePartialRepaymentReader(...sources,{verifyDigests:false});
});
test('039 exact reader inverse is unique, path and digest gated, Buffer safe, idempotent and preserves unrelated edits',()=>{
 const [actual,original]=currentReader();
 assert.equal(normalizeReviewedPartialRepaymentReaderSource(actual,reviewed.file),original);
 assert.deepEqual(normalizeReviewedPartialRepaymentReaderSource(Buffer.from(actual),reviewed.file),Buffer.from(original));
 assert.equal(normalizeReviewedPartialRepaymentReaderSource(original,reviewed.file),original);
 assert.equal(normalizeReviewedPartialRepaymentReaderSource(actual,'other/index.html'),actual);
 for(const [now]of partialRepaymentReaderFragments){assert.equal(actual.split(now).length,2);for(const changed of [actual.replace(now,now+'<!-- changed -->'),actual.replace(now,''),actual.replace(now,now+now)])assert.equal(normalizeReviewedPartialRepaymentReaderSource(changed,reviewed.file),changed)}
 const changed=actual+'<!-- unrelated -->';assert.equal(normalizeReviewedPartialRepaymentReaderSource(changed,reviewed.file),changed);
});
test('039 real DOM, styles and presentation reject negative mutations independently of full-source pins',()=>{
 const sources=currentReader(),reject=(index,from,to)=>{assert.ok(sources[index].includes(from),from);const copy=[...sources];copy[index]=copy[index].split(from).join(to);assert.throws(()=>assertActivePartialRepaymentReader(...copy),from+' digest');assert.throws(()=>assertActivePartialRepaymentReader(...copy,{verifyDigests:false}),from+' independent');};
 for(const [from,to]of [
 ['<title>','<title>Changed '],['rel="canonical"','rel="wrong"'],['property="og:title"','property="wrong"'],['Partial Repayment</span> Calculator','Changed</span> Calculator'],
 ['id="prc-original"','id="changed"'],['name="repaymentAmount"','name="changed"'],['data-example="temporary-support"','data-example="changed"'],['data-copy-output="record"','data-copy-output="changed"'],['data-copy-status','data-wrong-status'],['data-prc-copy-feedback="summary"','data-prc-copy-feedback="wrong"'],
 ['src="/images/shared/iphone-handoff/money-owed.png"','src="/images/shared/iphone-handoff/wrong.png"'],['data-iphone-handoff-mode="visible"','data-iphone-handoff-mode="wrong"'],['ct=website_cta','ct=wrong'],['pt=117888502','pt=0'],['ppid=0ad25f49','ppid=changed'],['analytics.js?v=komoney20261106','analytics.js?v=changed'],['/scripts/reader.js','/scripts/missing.js'],['tabindex="0" role="region"','tabindex="-1" role="region"'],['role="table"','role="presentation"'],['−$200','−$201'],['$270<span>.00','＄270<span>.00'],['<time ','<span ']
 ])reject(0,from,to);
 for(const cell of [...sources[0].matchAll(/<(?:td|th)\b[^>]*>[\s\S]*?<\/(?:td|th)>/g)])reject(0,cell[0],cell[0].replace('>','>Changed '));
 for(const [from,to]of [['200fr 150fr 100fr 270fr','1fr 1fr 1fr 1fr'],['prefers-reduced-motion:reduce','prefers-reduced-motion:wrong'],['animation-play-state:paused','animation-play-state:running'],['scroll-margin-block:16px','scroll-margin-block:0'],['.prc-summary-grid>div>span{','.prc-summary-grid span{'],['td.prc-long-money{min-width:14rem}','td.prc-long-money{min-width:0}'],['clamp(1rem,calc(175cqw / var(--prc-money-chars)),2.625rem)','clamp(8px,calc(175cqw / var(--prc-money-chars)),2.625rem)']])reject(2,from,to);
 for(const [from,to]of [["if (element.querySelector('.prc-money-pack')) return","if (false) return"],['currency.length + match[1].length > 8','currency.length + match[1].length > 14'],["block:'nearest', inline:'nearest', behavior:'instant'","block:'start', inline:'nearest', behavior:'instant'"],['box.top < 16 || box.bottom > innerHeight - 16','box.top < 0'],['let pending = false;','let pending = false; localStorage.setItem("amount", "1");']])reject(4,from,to);
 const changed=[...sources];changed[3]+='\n/* changed controller */';assert.throws(()=>assertActivePartialRepaymentReader(...changed));
});


test('039 both independent scene grids reject a single changed share while the other stays correct',()=>{
 const sources=currentReader();
 for(const selector of ['prc-phone-trail','prc-scene-pieces']){
  const from='.reader-partial-repayment .'+selector+'{display:grid;grid-template-columns:200fr 150fr 100fr 270fr';
  assert.equal(sources[2].split(from).length,2);
  const copy=[...sources];copy[2]=copy[2].replace(from,from.replace('200fr 150fr 100fr 270fr','1fr 1fr 1fr 1fr'));
  assert.equal(copy[2].split('200fr 150fr 100fr 270fr').length,2,'the other source-proportional grid is untouched');
  assert.throws(()=>assertActivePartialRepaymentReader(...copy,{verifyDigests:false}),new RegExp(selector+' exact proportional source amounts'));
 }
});
