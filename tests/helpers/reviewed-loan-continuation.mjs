import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStaticPage} from './static-dom.mjs';

// Personally reviewed 013-v2. These are exact files, not a normalization rule.
// The five historical refs share these original bytes. Every other source is
// still checked byte-for-byte by assertReviewedLoanContinuationBytes.
const reviewed = Object.freeze({
  'private-continuation/loan/index.html': Object.freeze({
    before: 'c93594fd93f2f370274c87ce309f1b37c829e3de2bc9a255aabf12787deba37c',
    after: 'efddeb5a9090a960126b025e9e43e1e00285642479958fa04963e6e1f4f2e908',
  }),
  'private-continuation/loan/loan.css': Object.freeze({
    before: '2ac02490cb0763d0cc5f01a74b3fe47861d1982fd33faac672b4fa21ecfa970f',
    after: 'ffd74972f2e7f85690cf8eb75001ba2c56ced27fb0dfde2c7c1436d8512f681c',
  }),
});
const bytes = source => Buffer.isBuffer(source) ? source : Buffer.from(source);
const sha = source => createHash('sha256').update(bytes(source)).digest('hex');
const text = node => node.textContent.replace(/\s+/g, ' ').trim();
const layout = new Set(['class', 'width', 'height']);
const attrs = node => Object.fromEntries([...node.attributes].filter(([key]) => !layout.has(key)).sort(([a], [b]) => a.localeCompare(b)));

function semantics(source) {
  const document = parseStaticPage(bytes(source).toString('utf8'));
  const select = selector => document.querySelectorAll(selector);
  const record = node => ({tag: node.tagName, attributes: attrs(node), text: text(node)});
  const arrow = node => node.tagName === 'span' && node.className === 'loan-banner-cue'
    && node.getAttribute('aria-hidden') === 'true' && [...node.attributes].length === 2;
  return {
    // Static DOM fixtures do not retain boolean loading attributes such as
    // defer. Pin the entire original head as well, including those bytes.
    head: bytes(source).toString('utf8').match(/<head\b[\s\S]*?<\/head>/)?.[0],
    text: text(document.querySelector('body')),
    title: select('title').map(record),
    headings: select('h1,h2,h3,h4,h5,h6').map(record),
    meta: select('meta').map(record),
    links: select('a,link').map(record),
    scripts: select('script').map(record),
    controls: select('button,input,select,option,textarea,label,legend').map(record),
    disclosures: select('details,summary').map(record),
    // Preserve IDs, roles, live regions, URLs, script loading, event/data
    // attributes and every other non-layout attribute. Only the exact new
    // decorative arrow is omitted; an extra attribute makes it fail again.
    semanticNodes: select('*').filter(node => !arrow(node) && Object.keys(attrs(node)).length)
      .map(node => ({tag: node.tagName, attributes: attrs(node)})),
  };
}

export function assertLoanContinuationSemantics(actual, original) {
  assert.deepEqual(semantics(actual), semantics(original), 'Loan continuation original text, metadata, links, scripts, controls, disclosures and logical attributes');
}

export function assertReviewedLoanContinuationBytes(actual, original, file) {
  const admission = reviewed[file];
  if (!admission) {
    assert.deepEqual(bytes(actual), bytes(original), file);
    return;
  }
  assert.equal(sha(original), admission.before, `${file}: exact historical baseline`);
  assert.equal(sha(actual), admission.after, `${file}: exact reviewed 013-v2 bytes`);
  if (file.endsWith('/index.html')) assertLoanContinuationSemantics(actual, original);
}
