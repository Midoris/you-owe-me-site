import {isSiteAnalyticsHost} from './site-analytics-config.mjs';
import {createAppStoreCtaViewTracker} from './app-store-cta-view-tracker.mjs';

const ROUTE = '/tools/co-parent-expense-reimbursement-tracker/';
const LOCATION = 'co_parent_tracker_iphone_handoff';
const bindings = new WeakMap();

// Load the site's existing analytics only on the production host and this route.
// Local review never imports Firebase/Google code or dispatches tracking events.
export async function initializeCoParentAnalytics(options = {}) {
  const windowRef = options.windowRef || globalThis.window;
  const documentRef = options.documentRef || globalThis.document;
  if (!windowRef || !documentRef || !isSiteAnalyticsHost(windowRef.location.hostname)
      || windowRef.location.pathname.replace(/index\.html$/, '') !== ROUTE) return null;
  if (bindings.has(documentRef)) return bindings.get(documentRef);

  const initialize = async () => {
    try {
      await (options.loadAnalytics || (() => import('./analytics.js?v=coparent-20261130')))();
    } catch { return null; }

    // Badge impressions/clicks and the page visit are handled by shared analytics.
    if (documentRef.documentElement.dataset.cpHandoff !== 'qr') return {disconnect() {}};
    const sent = new Set();
    const emit = name => {
      if (sent.has(name) || documentRef.documentElement.dataset.cpHandoff !== 'qr') return;
      sent.add(name);
      windowRef.dispatchEvent(new windowRef.CustomEvent(name, {detail: {cta_location: LOCATION}}));
    };
    const jump = documentRef.querySelector('.cp-desktop-app-link');
    const qr = documentRef.querySelector('.cp-desktop-qr img');
    const tracker = (options.createViewTracker || createAppStoreCtaViewTracker)({
      documentRef,
      onView: element => emit(element === qr ? 'youoweme:iphone-qr-viewed' : 'youoweme:iphone-handoff-offer-viewed'),
    });
    const requested = () => emit('youoweme:iphone-handoff-requested');
    jump?.addEventListener('click', requested);
    if (jump) tracker.register(jump);
    const registerQr = () => {
      if (qr.complete && qr.naturalWidth > 0) tracker.register(qr);
    };
    qr?.addEventListener('load', registerQr);
    if (qr) registerQr();
    return {disconnect() {
      tracker.disconnect();
      jump?.removeEventListener('click', requested);
      qr?.removeEventListener('load', registerQr);
    }};
  };
  const pending = initialize();
  bindings.set(documentRef, pending);
  return pending;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  void initializeCoParentAnalytics();
}
