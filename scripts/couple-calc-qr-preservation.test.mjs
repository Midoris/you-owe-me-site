import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const base='1f37d90b36835e1202aa8baa8ccb2725eb823a00';
const read=f=>readFileSync(new URL('../'+f,import.meta.url));
const old=f=>execFileSync('git',['show',base+':'+f]);
const manifestPath='images/shared/iphone-handoff/manifest.json';
const url='https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=8e720a01-7489-4044-9f6a-0080793442a0&pt=117888502&ct=website_qr_exp006&mt=8';
const pngSha='3d6ca0d030ac4978382f668e4bb14f3243a7f1230cb15ebc55ef3627393c6722';
const sha=data=>createHash('sha256').update(data).digest('hex');
test('couple QR appends exactly one existing-CPP code while seven original PNGs and manifest objects remain exact',()=>{
 const previous=JSON.parse(old(manifestPath)),current=JSON.parse(read(manifestPath));
 assert.equal(previous.codes.length,7);assert.equal(current.codes.length,8);
 assert.deepEqual(current.codes.slice(0,7),previous.codes);
 const outer=m=>Object.fromEntries(Object.entries(m).filter(([key])=>key!=='codes'));
 assert.deepEqual(outer(current),outer(previous));
 for(const code of previous.codes){const file='images/shared/iphone-handoff/'+code.filename;assert.deepEqual(read(file),old(file),file);assert.equal(sha(read(file)),code.sha256,file);}
 assert.deepEqual(current.codes[7],{filename:'couple-balance.png',url,sha256:pngSha});
 assert.equal(sha(read('images/shared/iphone-handoff/couple-balance.png')),pngSha);
 assert.equal(new Set(current.codes.map(c=>c.filename)).size,8);
});
test('stock QR generator changes only its one English code line and retains decode-after-write and Spanish behavior',()=>{
 const path='scripts/generate-iphone-handoff-qr.swift',previous=old(path).toString(),current=read(path).toString();
 const line='  HandoffCode(filename: "couple-balance.png", url: "'+url+'"),\n';
 const anchor='  HandoffCode(filename: "group-payback.png", url: "https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=d333ba53-318b-44d7-ad07-f29841091043&pt=117888502&ct=website_qr_exp006&mt=8"),\n';
 assert.equal(current,previous.replace(anchor,anchor+line));
 assert.ok(current.includes('decodedPayload(fromPNGAt: fileURL) == code.url'));
 assert.ok(current.includes('let isSpanish = CommandLine.arguments.contains("--spanish")'));
});
