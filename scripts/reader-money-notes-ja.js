/* Japanese record guide presentation only. The original controller owns the
   single live region, clipboard, selection, focus, labels, timers and events. */
(() => {
  const root = document.querySelector('[data-reader-money-notes-ja]');
  const status = root && root.querySelector('[data-copy-status]');
  if (!status) return;
  let active = null, queued = false;
  const cancel = () => { active = null; root.classList.remove('notes-feedback-visible'); };
  function keepVisible() {
    const operation = active;
    if (!operation || !operation.responded || performance.now() > operation.deadline || operation.corrections >= 2) return;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (active !== operation) { if (active) keepVisible(); return; }
      if (performance.now() > operation.deadline || operation.corrections >= 2) return;
      // Use the controller's actual placement; a pending repeated click must
      // never move or claim another button's response.
      if (!operation.button.isConnected || !status.isConnected ||
          status.closest('[data-template-id]') !== operation.card ||
          status.previousElementSibling !== operation.button || !status.textContent.trim()) return;
      const box = status.getBoundingClientRect();
      if (box.width && box.height && (box.top < 16 || box.bottom > innerHeight - 16)) {
        operation.corrections += 1;
        root.classList.add('notes-feedback-visible');
        try { status.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'}); }
        finally { root.classList.remove('notes-feedback-visible'); }
      }
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-template]');
    if (!button || !root.contains(button)) { cancel(); return; }
    // Mirrors only the observable busy state; never changes the native guard.
    if (button.getAttribute('aria-busy') === 'true') return;
    const card = button.closest('[data-template-id]');
    const source = card && card.querySelector('.template-card__message');
    cancel();
    if (source) active = {button, card, source, deadline:performance.now() + 700, corrections:0, responded:false, fallback:false};
  }, true);
  document.addEventListener('pointerdown', cancel, {passive:true});
  document.addEventListener('touchmove', cancel, {passive:true});
  document.addEventListener('wheel', cancel, {passive:true});
  document.addEventListener('keydown', cancel);
  addEventListener('hashchange', cancel);
  addEventListener('popstate', cancel);
  document.addEventListener('focusin', event => {
    const operation = active;
    if (!operation || event.target === operation.button) return;
    const target = event.target;
    if (target.matches('textarea[readonly]') && target.value ===
        (operation.source.getAttribute('data-template') || operation.source.textContent).trim()) {
      operation.fallback = true;
      return;
    }
    cancel();
  });
  document.addEventListener('selectionchange', () => {
    const operation = active;
    if (!operation) return;
    const selection = getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const node = selection.getRangeAt(0).commonAncestorContainer;
    if (operation.fallback && operation.source.contains(node)) return;
    if (operation.fallback && node.parentElement?.matches('textarea[readonly]')) return;
    cancel();
  });
  document.addEventListener('scroll', () => { if (active?.responded) keepVisible(); }, {capture:true, passive:true});
  new MutationObserver(records => {
    const operation = active;
    if (!operation || performance.now() > operation.deadline) return;
    if (!records.some(record => record.target === status || status.contains(record.target))) return;
    if (!status.textContent.trim() || status.closest('[data-template-id]') !== operation.card ||
        status.previousElementSibling !== operation.button) return;
    operation.responded = true;
    keepVisible();
  }).observe(root, {subtree:true, childList:true, characterData:true});
})();
