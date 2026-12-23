import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";

const target = "private-continuation/split/index.html";
const previousArabic = '  <link rel="stylesheet" href="/split/arabic.css?v=ar20261020">\n';
const reviewedArabic = '  <link rel="stylesheet" href="./arabic.css?v=ar20261020">\n';
const reviewedSplit = '  <link rel="stylesheet" href="./split.css">\n';
const reviewedPair = reviewedArabic + reviewedSplit;
const expectedCssHash = "5f4c0d0f36db8f06448183e0c56daa0d787df618b746f41edd8e19f08449e689";
const occurrences = (text, exact) => text.split(exact).length - 1;

// The current on-disk page must retain both reviewed tags, even when a caller
// also normalizes historical source fixtures that legitimately predate them.
function assertCurrentStyles() {
  const html = fs.readFileSync(new URL("../../" + target, import.meta.url), "utf8");
  assert.equal(occurrences(html, reviewedArabic), 1, "split continuation: exact relative Arabic CSS tag required once");
  assert.equal(occurrences(html, reviewedSplit), 1, "split continuation: exact local split CSS tag required once");
  assert.equal(occurrences(html, reviewedPair), 1, "split continuation: reviewed CSS tags must remain adjacent and ordered");
  assert.equal(occurrences(html, previousArabic), 0, "split continuation: legacy absolute Arabic path must not return");
  const css = fs.readFileSync(new URL("../../private-continuation/split/split.css", import.meta.url));
  assert.equal(createHash("sha256").update(css).digest("hex"), expectedCssHash, "split continuation: reviewed split.css bytes changed");
}

// Reverse exactly the two reviewed CSS-tag edits. Every other byte remains
// available to the caller's existing full-file comparison. No section, text,
// metadata, script, selector, arbitrary attribute or URL is removed.
export function normalizeReviewedSplitContinuationSource(source, file) {
  if (file !== target) return source;
  assertCurrentStyles();
  const bytes = Buffer.isBuffer(source);
  let html = bytes ? source.toString("utf8") : source;
  if (html.includes('./split.css') || html.includes('./arabic.css')) {
    assert.equal(occurrences(html, reviewedArabic), 1, "split continuation input: exact Arabic CSS tag required once");
    assert.equal(occurrences(html, reviewedSplit), 1, "split continuation input: exact split CSS tag required once");
    assert.equal(occurrences(html, reviewedPair), 1, "split continuation input: exact reviewed CSS pair required");
    assert.equal(occurrences(html, previousArabic), 0, "split continuation input: mixed legacy/new Arabic tags");
    html = html.replace(reviewedPair, previousArabic);
  }
  return bytes ? Buffer.from(html, "utf8") : html;
}
