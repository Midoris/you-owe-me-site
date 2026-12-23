import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
const baseCommit="d5d9af04ebde39d2a9e0d721d58d6f09d2bcdf45",priorSha="a95aa63dfd6bc3a855050f226839ac8916a657a784a4e63cf54397170855f5f7",currentSha="8e4b3f50c6d4636f11920ca40caebdbb07dfc9082d23caefd49b3f32b0fead0a";
const delta="\n/* Preserve full text enlargement in the localized shell. The brand may wrap\n   between words; menu columns follow the text measure, with at most two. */\n@media(max-width:960px){\n body.locale-page:dir(rtl) #nav .identity{flex:0 1 auto;min-inline-size:0}\n body.locale-page:dir(rtl) #nav .identity>a{min-inline-size:0;max-inline-size:100%}\n body.locale-page:dir(rtl) #nav .identity bdi{min-inline-size:0;white-space:normal;text-wrap:balance}\n body.locale-page:not(:dir(rtl)) #nav .identity{flex:0 1 auto;min-inline-size:0}\n body.locale-page:not(:dir(rtl)) #nav .identity>:is(a,span){min-inline-size:0;max-inline-size:100%;white-space:normal;text-wrap:balance}\n body.locale-page #nav.open #navigation{--locale-menu-gap:22px;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(7em,calc((100% - var(--locale-menu-gap))/2))),1fr))}\n}\n@media(max-width:700px){\n body.locale-page #nav.open #navigation{--locale-menu-gap:18px}\n}\n";
const file='styles/reader-locales.css',source=readFileSync(new URL('../'+file,import.meta.url),'utf8');
const prior=execFileSync('git',['show',baseCommit+':'+file],{encoding:'utf8'});
function reviewed(css){assert.equal(hash(prior),priorSha,'immutable approved localized CSS');assert.equal(css,prior+delta,'every prior byte plus only reviewed localized extension');assert.equal(hash(css),currentSha,'reviewed current localized CSS')}
test('localized menu zoom preserves every approved CSS byte and adds only the narrow localized extension',()=>{
 reviewed(source);assert.equal(source.slice(0,prior.length),prior);assert.equal(source.slice(prior.length),delta);
 assert.match(delta,/@media\(max-width:960px\)/);assert.match(delta,/body\.locale-page:dir\(rtl\) #nav \.identity bdi\{min-inline-size:0;white-space:normal;text-wrap:balance\}/);
 assert.match(delta,/repeat\(auto-fit,minmax\(min\(100%,max\(7em,calc\(\(100% - var\(--locale-menu-gap\)\)\/2\)\)\),1fr\)\)/);
 assert.doesNotMatch(delta,/font-size|font:|zoom:|scale\(|overflow\s*:|display\s*:\s*none|important/);
});
test('localized menu zoom refuses unreviewed prefix, selector, text scale, grid, and suffix mutations',()=>{
 for(const mutated of[source+' ',source.replace('/* Shared localized shell.','/* Unreviewed shell.'),source.replace('body.locale-page:not(:dir(rtl)) #nav .identity{flex:0 1 auto','body.locale-page #nav .identity{flex:0 1 auto'),source.replace('white-space:normal;text-wrap:balance','white-space:nowrap;text-wrap:balance'),source.replace('max(7em,calc','max(3em,calc'),source.replace('--locale-menu-gap:18px','--locale-menu-gap:19px')]){
  assert.notEqual(mutated,source);assert.throws(()=>reviewed(mutated));
 }
});
test('the exact approved helper set pins the one shared CSS revision once each',()=>{
 const helpers=[
  "tests/helpers/reviewed-split-ja-reader.mjs",
  "tests/helpers/reviewed-repayment-de-reader.mjs",
  "tests/helpers/reviewed-borrow-de-reader.mjs",
  "tests/helpers/reviewed-split-fr-reader.mjs",
  "tests/helpers/reviewed-owed-es-reader.mjs",
  "tests/helpers/reviewed-owed-record-ar-reader.mjs",
  "tests/helpers/reviewed-roommate-de-reader.mjs",
  "tests/helpers/reviewed-repayment-fr-reader.mjs",
  "tests/helpers/reviewed-borrow-fr-reader.mjs",
  "tests/helpers/reviewed-owed-record-es-reader.mjs",
  "tests/helpers/reviewed-borrow-ja-reader.mjs",
  "tests/helpers/reviewed-split-de-reader.mjs",
  "tests/helpers/reviewed-money-notes-ja-reader.mjs",
  "tests/helpers/reviewed-repayment-es-reader.mjs",
  "tests/helpers/reviewed-borrow-es-reader.mjs",
  "tests/helpers/reviewed-loan-ja-reader.mjs",
  "tests/helpers/reviewed-owed-ja-reader.mjs",
  "tests/helpers/reviewed-repayment-ar-reader.mjs",
  "tests/helpers/reviewed-borrow-ar-reader.mjs",
  "tests/helpers/reviewed-owed-record-fr-reader.mjs",
  "tests/helpers/reviewed-roommate-es-reader.mjs",
  "tests/helpers/reviewed-split-ar-reader.mjs",
  "tests/helpers/reviewed-household-ja-reader.mjs",
  "tests/helpers/reviewed-roommate-ar-reader.mjs",
  "tests/helpers/reviewed-split-es-reader.mjs",
  "tests/helpers/reviewed-split-pt-reader.mjs",
  "tests/helpers/reviewed-owed-record-de-reader.mjs",
  "tests/helpers/reviewed-reminder-ja-reader.mjs"
];
 for(const file of helpers){const text=readFileSync(new URL('../'+file,import.meta.url),'utf8');assert.equal(text.split(currentSha).length,2,file+' current pin');assert.equal(text.includes(priorSha),false,file+' retired pin')}
});
