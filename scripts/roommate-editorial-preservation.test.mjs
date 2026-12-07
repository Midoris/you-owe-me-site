import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseStaticPage} from '../tests/helpers/static-dom.mjs';
import {renderLocaleHtml} from './sync-site-locales.mjs';

const base = 'cb3fa6404b90d1445d5d32fc406457a2c75a52ac';
const file = 'tools/roommate-expense-tracker-template/index.html';
const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
const current = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const stripTemplates = html => html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g, '');
const before = parseStaticPage(previous), after = parseStaticPage(current);
const activeBefore = parseStaticPage(stripTemplates(previous)), activeAfter = parseStaticPage(stripTemplates(current));
const origin = 'https://you-owe-me.com';
const excel = '/downloads/roommate-expense-tracker-template.xlsx';
const versionedExcel = excel + '?v=editorial20261130-5';
const attrs = node => Object.fromEntries([...node.attributes]);
const anchorAttrs = node => {
  const attributes = attrs(node);
  if (attributes.href === versionedExcel) attributes.href = excel;
  return JSON.stringify(Object.fromEntries(Object.entries(attributes).sort(([a],[b]) => a.localeCompare(b))));
};
const approvedFaqAnswers = [
  "A reusable record of shared costs, who paid, agreed shares, repayments and open balances.",
  "Yes. Enter the agreed custom shares for an expense; they should add up to its full amount.",
  "Yes. Include only the roommates who shared that cost.",
  "Record it separately from the expense, with the date, amount, sender and recipient. The workbook reduces the open position without changing the original expense.",
  "Yes. Enter the verified closing positions once as the next period’s opening positions. Don’t count the same expense or repayment again.",
  "You Owe Me does not receive the expenses you enter. Excel data stays in your file unless you upload or share it. Google Sheets data is stored in your Google account and is accessible to people you choose to share your copy with.",
  "Choose Use in Google Sheets, sign in if prompted, and make your own copy. Add names in Setup, enter Expenses and Repayments, and review Summary.",
  "Formatting, dropdowns or formulas may behave differently in Apple Numbers. Check the summary after importing. For Google Sheets, use the dedicated template linked here.",
  "Each version has 200 expense rows and 200 repayment rows. For a new period, start a fresh copy and carry the verified closing positions forward once."
];
const normalize = text => text.replace(/&(?:ldquo|rdquo);/g, '"').replace(/&(?:lsquo|rsquo);/g, "'").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
function containsAll(currentValues, originalValues, label) {
  const remaining = [...currentValues];
  for (const value of originalValues) {const index = remaining.indexOf(value); assert.notEqual(index, -1, label + ': ' + value); remaining.splice(index, 1);}
}

test('roommate search identity, nine alternates and the full head allow only the approved date, FAQ copy and stylesheet cache', () => {
  for (const selector of ['title', 'h1']) assert.equal(after.querySelector(selector).textContent, before.querySelector(selector).textContent);
  assert.deepEqual(after.querySelectorAll('meta').map(attrs), before.querySelectorAll('meta').map(attrs));
  assert.deepEqual(attrs(after.querySelector('link[rel="canonical"]')), attrs(before.querySelector('link[rel="canonical"]')));
  assert.equal(after.querySelectorAll('link[rel="alternate"]').length, 9);
  assert.deepEqual(after.querySelectorAll('link[rel="alternate"]').map(attrs), before.querySelectorAll('link[rel="alternate"]').map(attrs));
  const head = html => html.match(/<head>[\s\S]*?<\/head>/)[0];
  let expectedHead = head(previous).replace('"dateModified": "2026-10-27"', '"dateModified": "2026-12-07"').replace('roommate-expense-tracker-template.css?v=copy20261025', 'roommate-expense-tracker-template.css?v=editorial20261130-5');
  const oldGraph = JSON.parse(previous.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  oldGraph.find(node => node['@type'] === 'FAQPage').mainEntity.forEach((question,index) => {
    expectedHead = expectedHead.replace(JSON.stringify(question.acceptedAnswer.text), JSON.stringify(approvedFaqAnswers[index]));
  });
  assert.equal(head(current), expectedHead);
  assert.equal(renderLocaleHtml(current, '/tools/roommate-expense-tracker-template/', 'en'), current);
  assert.ok(after.querySelector('html').className.split(/\s+/).includes('roommate-editorial-document'));
});

test('all original active/source link attributes and IDs remain; exactly four Excel actions get only the approved cache query', () => {
  for (const [now, original, count] of [[activeAfter, activeBefore, 51], [after, before, 56]]) {
    assert.equal(original.querySelectorAll('a[href]').length, count);
    containsAll(now.querySelectorAll('a[href]').map(anchorAttrs), original.querySelectorAll('a[href]').map(anchorAttrs), 'anchor');
    containsAll(now.querySelectorAll('[id]').map(n => n.id), original.querySelectorAll('[id]').map(n => n.id), 'id');
    const xlsx = now.querySelectorAll('a[href]').filter(n => new URL(n.getAttribute('href'), origin).pathname === excel);
    assert.equal(xlsx.length, 4); for (const link of xlsx) assert.equal(link.getAttribute('href'), versionedExcel);
  }
  const ids = activeAfter.querySelectorAll('[id]').map(n => n.id); assert.equal(new Set(ids).size, ids.length);
  for (const attribute of ['data-track-location', 'data-cta-location', 'data-step-analytics-id', 'data-step-intent', 'download']) containsAll(after.querySelectorAll('[' + attribute + ']').map(n => n.getAttribute(attribute)), before.querySelectorAll('[' + attribute + ']').map(n => n.getAttribute(attribute)), attribute);
});

test('the three Google copy links, CSV, all five original Store actions and QR assets remain exact', () => {
  const byHost = (doc, host) => doc.querySelectorAll('a[href]').filter(n => new URL(n.getAttribute('href'), origin).hostname === host);
  assert.equal(byHost(after, 'docs.google.com').length, 3);
  assert.deepEqual(byHost(after, 'docs.google.com').map(attrs), byHost(before, 'docs.google.com').map(attrs));
  assert.equal(byHost(after, 'apps.apple.com').length, 5);
  assert.deepEqual(byHost(after, 'apps.apple.com').map(attrs), byHost(before, 'apps.apple.com').map(attrs));
  assert.deepEqual(byHost(after, 'apps.apple.com').flatMap(n => n.querySelectorAll('img').map(attrs)), byHost(before, 'apps.apple.com').flatMap(n => n.querySelectorAll('img').map(attrs)));
  const csv = doc => doc.querySelectorAll('a[href]').find(n => n.getAttribute('href') === '/downloads/roommate-expense-tracker-template.csv');
  assert.deepEqual(attrs(csv(after)), attrs(csv(before)));
  for (const selector of ['[data-iphone-handoff]', '[data-iphone-handoff-qr]']) assert.deepEqual(after.querySelectorAll(selector).map(attrs), before.querySelectorAll(selector).map(attrs));
});

test('the story backup stays byte-exact and inert; only existing runtime dependencies remain', () => {
  const backup = html => html.match(/<template id="roommate-interactive-story-backup">[\s\S]*?<\/template>/)?.[0];
  assert.ok(backup(previous)); assert.equal(backup(current), backup(previous));
  assert.equal(activeAfter.querySelectorAll('[data-money-story]').length, 0);
  assert.equal(activeAfter.querySelectorAll('[data-story-track]').length, 0);
  const dependencyAttrs=node=>{const value=attrs(node);if(value.src==='../../scripts/roommate-expense-tracker-template.js?v=roommate20261207-1')value.src='../../scripts/roommate-expense-tracker-template.js';return value;};
  assert.deepEqual(after.querySelectorAll('script[src]').map(dependencyAttrs), before.querySelectorAll('script[src]').map(attrs));
  assert.doesNotMatch(current, /data-loan-offer|<script[^>]+src="[^"]*money-story\.mjs/);
});

test('worked expense and repayment tables preserve the exact amounts and both carry-forward outcomes', () => {
  const tables = doc => doc.querySelectorAll('.roommate-template-table-scroll table').slice(0,2).map(table => table.querySelectorAll('tr').map(row => row.children.map(cell => cell.textContent)));
  assert.deepEqual(tables(activeAfter), tables(activeBefore));
  assert.equal(activeAfter.querySelector('.roommate-template-result-main').textContent, activeBefore.querySelector('.roommate-template-result-main').textContent);
  const text = activeAfter.querySelector('#main').textContent;
  for (const amount of ['$1,980','$660','$200','$940','$400','$540','$90','$910','$340','$570']) assert.ok(text.includes(amount), amount);
  assert.match(text, /carry[\s\S]*once/i); assert.match(text, /not[\s\S]*new expenses/i);
  assert.match(text, /refund/i); assert.match(text, /disputed/i);
});

test('nine original FAQ intents retain their exact questions and approved concise answers match structured data', () => {
  const faq = doc => doc.querySelectorAll('.roommate-template-faq-list details').map(n => ({question: n.querySelector('summary').textContent, answer: n.querySelector('p').textContent}));
  assert.equal(faq(after).length, 9);
  assert.deepEqual(faq(after).map(n => n.question), faq(before).map(n => n.question));
  assert.deepEqual(faq(after).map(n => n.answer), approvedFaqAnswers);
  assert.equal(faq(after)[5].answer, faq(before)[5].answer, 'privacy disclosure remains literal');
  const graph = JSON.parse(current.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const schema = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.deepEqual(faq(after).map(n => [normalize(n.question), normalize(n.answer)]), schema.map(n => [normalize(n.name), normalize(n.acceptedAnswer.text)]));
  assert.equal(graph.find(n => n['@type'] === 'WebPage').dateModified, '2026-12-07');
  assert.match(current, /<time datetime="2026-12-07">Updated December 7, 2026<\/time>/);
});

test('the compact BNS is rendered with registry context and keeps every original analytics attribute', async () => {
  const {contentRegistry} = await import('../content/content-registry.mjs');
  const {renderBestNextStep} = await import('./best-next-step-component.mjs');
  const byUrl = new Map(contentRegistry.map(entry => [entry.url,entry]));
  const snippet = renderBestNextStep(byUrl.get('/tools/roommate-expense-tracker-template/'),byUrl);
  assert.ok(current.includes(snippet));
  const cards = doc => doc.querySelectorAll('.best-next-step__card').map(attrs);
  assert.equal(cards(after).length,4); assert.deepEqual(cards(after),cards(before));
  assert.deepEqual(cards(after).map(n => n['data-destination-cluster']), ['roommates','roommates','compare','roommates']);
});

test('the optional workbook guide stays native and new CSS is only an English-scoped append', () => {
  const guide = activeAfter.querySelector('details.roommate-template-help-details');
  assert.ok(guide.querySelector('summary')); assert.equal(guide.hasAttribute('open'),false);
  const file = 'styles/roommate-expense-tracker-template.css';
  const oldCss = execFileSync('git',['show',base+':'+file],{encoding:'utf8'}),css = readFileSync(new URL('../'+file,import.meta.url),'utf8');
  assert.ok(css.startsWith(oldCss));
  const added = css.slice(oldCss.length).replace(/\/\*[\s\S]*?\*\//g,'');
  const rules = [...added.matchAll(/([^{}]+)\{([^{}]*)\}/g)];assert.ok(rules.length>0);
  const split = text => {const parts=[];let depth=0,start=0;for(let i=0;i<text.length;i++){if('(['.includes(text[i]))depth++;if(')]'.includes(text[i]))depth--;if(text[i]===','&&depth===0){parts.push(text.slice(start,i));start=i+1;}}parts.push(text.slice(start));return parts;};
  for(const rule of rules)for(const selector of split(rule[1]))assert.ok(selector.trim().startsWith('html.roommate-editorial-document[lang="en"]'),selector);
});
