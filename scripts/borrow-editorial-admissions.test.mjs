import {createSeoQueueHistoricalProjection} from '../tests/helpers/reviewed-seo-queue-20261226.mjs';
const projectSeoQueue=createSeoQueueHistoricalProjection(["blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html"]);
import {inverse} from '../tests/helpers/reviewed-borrow-top10.mjs';
import {normalizeReviewedFriendRequestReaderSource} from '../tests/helpers/reviewed-friend-request-reader.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {normalizeReviewedLoanTrackerAcquisitionSource, normalizeReviewedBorrowAcquisitionSource, normalizeReviewedPaybackEditorialSource, normalizeReviewedSeoSource, normalizeReviewedBorrowEditorialSource, normalizeReviewedAssetHash} from '../tests/helpers/reviewed-language-copy.mjs';

const read = file => inverse(projectSeoQueue(readFileSync(new URL('../'+file,import.meta.url),'utf8'),file),file);
const base = '5e1c53985065f49bc7b8a9070a5415cbf493ad46';
const admissions = JSON.parse(read('tests/fixtures/borrow-editorial-reviewed-admissions.json'));
const allowed = new Set(['blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html', 'scripts/friend-borrow-money-answer.js', 'scripts/friend-borrow-post-copy.js', 'styles/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward.css', 'scripts/iphone-handoff-analytics-bridge.mjs', 'scripts/analytics.js', 'content/site-locales.mjs']);

test('editorial admissions reverse only unique literal fragments on the reviewed page and controller', () => {
  assert.deepEqual(Object.keys(admissions).sort(), [...allowed].sort());
  for (const [file, pairs] of Object.entries(admissions)) {
    assert.ok(allowed.has(file), file);
    const current = normalizeReviewedPaybackEditorialSource(normalizeReviewedFriendRequestReaderSource(read(file),file),file);
    const previous = execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'});
    let restored = current;
    for (const [now, before] of pairs) {
      assert.notEqual(now, current, 'a whole-file replacement is not an admission');
      assert.equal(restored.split(now).length, 2, file);
      restored = restored.replace(now, before);
    }
    assert.equal(restored, previous, file);
    assert.equal(normalizeReviewedBorrowEditorialSource(current, file), previous, file);
    assert.equal(normalizeReviewedSeoSource(current, file), normalizeReviewedSeoSource(previous, file), file);
  }
});

test('the CSS asset admission accepts only its reviewed blob and keeps other hashes visible', () => {
  const file = 'styles/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward.css';
  const current = execFileSync('git', ['hash-object', file], {encoding: 'utf8'}).trim();
  const previous = execFileSync('git', ['rev-parse', base + ':' + file], {encoding: 'utf8'}).trim();
  assert.equal(normalizeReviewedAssetHash(file, current), previous);
  assert.equal(normalizeReviewedAssetHash(file, 'unreviewed-' + current), 'unreviewed-' + current);
  assert.equal(normalizeReviewedAssetHash('styles/unreviewed.css', current), current);
});

test('unreviewed changes inside admitted fragments and duplicate fragments remain observable', () => {
  for (const [file, pairs] of Object.entries(admissions)) {
    const current = normalizeReviewedPaybackEditorialSource(normalizeReviewedFriendRequestReaderSource(read(file),file),file);
    const baseline = normalizeReviewedSeoSource(execFileSync('git', ['show', base + ':' + file], {encoding: 'utf8'}), file);
    for (const [now] of pairs) {
      const middle = Math.floor(now.length / 2);
      const changed = current.replace(now, now.slice(0, middle) + '\nUNREVIEWED CHANGE\n' + now.slice(middle));
      assert.notEqual(normalizeReviewedSeoSource(changed, file), baseline, file);
      assert.notEqual(normalizeReviewedSeoSource(current + now, file), baseline, file);
    }
  }
});

const acquisitionBase='7eb441819472895dd6bcd87c2a61f10d4cb8b060';
const acquisitionAdmissions=JSON.parse(read('tests/fixtures/borrow-acquisition-reviewed-admissions.json'));
const acquisitionPaths=['blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/index.html', 'content/content-registry.mjs', 'scripts/friend-borrow-post-copy.js', 'sitemap.xml'];
test('borrowing acquisition fragments have direct/full-chain parent positive controls and stable unique inverses',()=>{
 assert.deepEqual(Object.keys(acquisitionAdmissions).sort(),acquisitionPaths.sort());
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedLoanTrackerAcquisitionSource(normalizeReviewedFriendRequestReaderSource(read(file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'});let restored=current;
  for(const[now,before]of pairs){assert.ok(now.length>0);assert.notEqual(now,current);assert.equal(restored.split(now).length,2,file);restored=restored.replace(now,()=>before);}
  assert.equal(restored,parent,file);assert.equal(normalizeReviewedBorrowAcquisitionSource(current,file),parent,file+': direct positive');assert.equal(normalizeReviewedBorrowAcquisitionSource(parent,file),parent,file+': parent stability');assert.equal(normalizeReviewedBorrowAcquisitionSource(normalizeReviewedBorrowAcquisitionSource(current,file),file),parent,file+': idempotence');assert.equal(normalizeReviewedBorrowAcquisitionSource(Buffer.from(current),file).toString(),parent,file+': Buffer');assert.equal(normalizeReviewedBorrowAcquisitionSource(current,'unknown/'+file),current,file+': wrong path');assert.equal(normalizeReviewedSeoSource(current,file),normalizeReviewedSeoSource(parent,file),file+': full-chain positive');
 }
});
test('borrowing acquisition mutations and duplicates stay visible against their calibrated parent',()=>{
 for(const[file,pairs]of Object.entries(acquisitionAdmissions)){
  const current=normalizeReviewedLoanTrackerAcquisitionSource(normalizeReviewedFriendRequestReaderSource(read(file),file),file),parent=execFileSync('git',['show',acquisitionBase+':'+file],{encoding:'utf8'}),historicalParent=normalizeReviewedSeoSource(parent,file);assert.equal(normalizeReviewedBorrowAcquisitionSource(current,file),parent,file+': unmutated positive');assert.equal(normalizeReviewedSeoSource(current,file),historicalParent,file+': full-chain positive');
  for(const[now]of pairs){for(const position of[0,Math.floor(now.length/2),now.length]){const changed=current.replace(now,()=>now.slice(0,position)+'\nUNREVIEWED CHANGE\n'+now.slice(position));assert.notEqual(normalizeReviewedBorrowAcquisitionSource(changed,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(changed,file),historicalParent,file);}assert.notEqual(normalizeReviewedBorrowAcquisitionSource(current+now,file),parent,file);assert.notEqual(normalizeReviewedSeoSource(current+now,file),historicalParent,file);}
 }
});
