import { createContinuationHistoricalProjection } from "../tests/helpers/reviewed-seo-continuation-20261226.mjs";
const projectContinuation = createContinuationHistoricalProjection(["tools/index.html"]);
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { normalizeReviewedSeoSource, normalizeReviewedToolsHubEditorialSource } from '../tests/helpers/reviewed-language-copy.mjs';
import { contentRegistry, appStoreCppUrls } from '../content/content-registry.mjs';

const route = '/tools/co-parent-expense-reimbursement-tracker/';
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const admissions = JSON.parse(read('tests/fixtures/co-parent-discovery-reviewed-admissions.json'));

test('only the two approved incoming links are admitted by immutable HTML guards', () => {
  assert.deepEqual(Object.keys(admissions).sort(), ['tools/family-reimbursement-tracker-template/index.html', 'tools/index.html']);
  for (const [file, edits] of Object.entries(admissions)) {
    const rawSource = read(file);
    const source = normalizeReviewedToolsHubEditorialSource(projectContinuation(rawSource, file), file);
    const previous = execFileSync('git', ['show', '1e627667384bb90c1b3b1c05863c7e0ce007470e:' + file], { encoding: 'utf8' });
    assert.equal(edits.length, 1);
    const [[current, old]] = edits;
    assert.equal(old, '');
    assert.equal(source.split(current).length, 2);
    assert.equal(source.replace(current, old), previous, file);
    assert.equal(normalizeReviewedSeoSource(source, file), normalizeReviewedSeoSource(previous, file), file);
    const incomingLink = 'href="' + route + '"';
    const changed = rawSource.replace(incomingLink, 'data-unreviewed="changed" ' + incomingLink);
    assert.notEqual(normalizeReviewedSeoSource(changed, file), normalizeReviewedSeoSource(previous, file));
    assert.notEqual(normalizeReviewedSeoSource(rawSource + current, file), normalizeReviewedSeoSource(previous, file));
    assert.equal((rawSource.match(/href="\/tools\/co-parent-expense-reimbursement-tracker\/"/g) || []).length, 1);
  }
});

test('the new tracker has one stable canonical route and reuses the family App Store destination', () => {
  const entries = contentRegistry.filter(entry => entry.url === route);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].parent, '/tools/');
  assert.equal(entries[0].cluster, 'family');
  assert.equal(entries[0].appStoreCpp, 'family-reimbursements');
  const html = read(route.slice(1) + 'index.html');
  const smartBanner = html.match(/<meta name="apple-itunes-app"[^>]+>/g) || [];
  assert.equal(smartBanner.length, 1);
  assert.equal(smartBanner[0], read('solutions/family-reimbursement-tracker/index.html').match(/<meta name="apple-itunes-app"[^>]+>/)[0]);
  assert.ok(html.includes('rel="canonical" href="https://you-owe-me.com' + route + '"'));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  const store = html.match(/href="(https:\/\/apps\.apple\.com\/[^\"]+)"/g) || [];
  assert.equal(store.length, 2);
  for (const link of store) assert.equal(link.slice(6, -1).replaceAll('&amp;', '&'), appStoreCppUrls['family-reimbursements']);
  const qrPath = 'images/tools/co-parent-expense-reimbursement-tracker/app-store-qr.png';
  assert.equal((html.match(new RegExp('src="/' + qrPath + '"', 'g')) || []).length, 1);
  const png = readFileSync(new URL('../' + qrPath, import.meta.url));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 472);
  assert.equal(png.readUInt32BE(20), 472);
  const generator = read('scripts/generate-co-parent-app-qr.swift');
  assert.ok(generator.includes('let target = "' + appStoreCppUrls['family-reimbursements'] + '"'));
  const screenPath = 'images/shared/screens-734/en/guide/school-fee.webp';
  assert.ok(html.includes('src="/' + screenPath + '"'));
  const screen = readFileSync(new URL('../' + screenPath, import.meta.url));
  assert.equal(screen.subarray(0, 4).toString(), 'RIFF');
  assert.equal(screen.subarray(8, 12).toString(), 'WEBP');
  assert.ok(read('sitemap.xml').includes('<loc>https://you-owe-me.com' + route + '</loc>'));
});
