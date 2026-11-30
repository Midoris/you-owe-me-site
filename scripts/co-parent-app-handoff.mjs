// Presentation only: no ledger access, transport, or analytics.
export function appHandoffMode(identity = {}) {
  const ua = String(identity.userAgent || '');
  const ios = /iPhone|iPad|iPod/i.test(ua)
    || (identity.platform === 'MacIntel' && Number(identity.maxTouchPoints) > 1);
  if (ios || /Android|Mobile/i.test(ua)) return 'badge';
  return /Windows NT|Macintosh|X11|CrOS|Linux x86_64/i.test(ua)
    || identity.finePointerMatches === true ? 'qr' : 'badge';
}

export function applyAppHandoff(documentRef, windowRef) {
  const mode = appHandoffMode({
    userAgent: windowRef.navigator?.userAgent,
    platform: windowRef.navigator?.platform,
    maxTouchPoints: windowRef.navigator?.maxTouchPoints,
    finePointerMatches: windowRef.matchMedia?.('(hover: hover) and (pointer: fine)').matches,
  });
  documentRef.documentElement.dataset.cpHandoff = mode;
  return mode;
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  applyAppHandoff(document, window);
}
