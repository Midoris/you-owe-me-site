import {normalizeReviewedCoupleCalcEditorialSource} from '../tests/helpers/reviewed-language-copy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const base='3498cbd25f10b9f81bf71b841e357f5ec8e5ab17';
const read=f=>readFileSync(new URL('../'+f,import.meta.url));
const old=f=>execFileSync('git',['show',base+':'+f]);
const manifestPath='images/shared/iphone-handoff/manifest.json';
const url='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=d333ba53-318b-44d7-ad07-f29841091043&pt=117888502&ct=website_qr_exp006&mt=8';
const pngSha='0a29a7c99b6c24c3c59ad872c9f01eb9c74bfcce90f0ea1c1105e7acbceb169a';
const sha=data=>createHash('sha256').update(data).digest('hex');
test('group-payback QR appends exactly one existing-CPP code while six original PNGs and manifest objects remain exact',()=>{
 const previous=JSON.parse(old(manifestPath)),current=JSON.parse(normalizeReviewedCoupleCalcEditorialSource(read(manifestPath),manifestPath));
 assert.equal(previous.codes.length,6);assert.equal(current.codes.length,7);
 assert.deepEqual(current.codes.slice(0,6),previous.codes);
 const outer=m=>Object.fromEntries(Object.entries(m).filter(([key])=>key!=='codes'));
 assert.deepEqual(outer(current),outer(previous));
 for(const code of previous.codes){const file='images/shared/iphone-handoff/'+code.filename;assert.deepEqual(read(file),old(file),file);assert.equal(sha(read(file)),code.sha256,file);}
 assert.deepEqual(current.codes[6],{filename:'group-payback.png',url,sha256:pngSha});
 assert.equal(sha(read('images/shared/iphone-handoff/group-payback.png')),pngSha);
 assert.equal(new Set(current.codes.map(c=>c.filename)).size,7);
});
test('stock QR generator changes only its one English code line and retains decode-after-write and Spanish behavior',()=>{
 const path='scripts/generate-iphone-handoff-qr.swift',previous=old(path).toString(),current=normalizeReviewedCoupleCalcEditorialSource(read(path),path).toString();
 const line='  HandoffCode(filename: "group-payback.png", url: "'+url+'"),\n';
 const anchor='  HandoffCode(filename: "client-payments.png", url: "https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=15af0298-82ca-4a0e-8230-d12774916992&pt=117888502&ct=website_qr_exp006&mt=8"),\n';
 assert.equal(current,previous.replace(anchor,anchor+line));
 assert.ok(current.includes('decodedPayload(fromPNGAt: fileURL) == code.url'));
 assert.ok(current.includes('let isSpanish = CommandLine.arguments.contains("--spanish")'));
});
