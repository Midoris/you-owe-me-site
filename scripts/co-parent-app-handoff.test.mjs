import test from 'node:test';
import assert from 'node:assert/strict';
import {appHandoffMode, applyAppHandoff} from './co-parent-app-handoff.mjs';

test('desktop handoff stays QR at every window size, including a narrow Codex panel', () => {
  for (const userAgent of ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Mozilla/5.0 (X11; Linux x86_64)', 'Mozilla/5.0 (X11; CrOS x86_64)']) {
    for (const width of [320, 553, 1280]) assert.equal(appHandoffMode({userAgent, width}), 'qr');
  }
});

test('iPhone and both iPad user-agent modes always keep the badge without a QR', () => {
  for (const identity of [
    {userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'},
    {userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)'},
    {userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5, finePointerMatches: true},
  ]) assert.equal(appHandoffMode({...identity, width: 1280}), 'badge');
});

test('Android is not mistaken for a Linux desktop; unknown devices retain the normal link', () => {
  assert.equal(appHandoffMode({userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel) Mobile'}), 'badge');
  assert.equal(appHandoffMode({}), 'badge');
  assert.equal(appHandoffMode({finePointerMatches: true}), 'qr');
});

test('applying device presentation only changes the root display mode', () => {
  const documentRef = {documentElement: {dataset: {}}};
  assert.equal(applyAppHandoff(documentRef, {navigator: {userAgent: 'Macintosh'}, matchMedia: () => ({matches: true})}), 'qr');
  assert.deepEqual(documentRef.documentElement.dataset, {cpHandoff: 'qr'});
  applyAppHandoff(documentRef, {navigator: {userAgent: 'iPhone'}});
  assert.deepEqual(documentRef.documentElement.dataset, {cpHandoff: 'badge'});
});
