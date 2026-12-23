/* Arabic copy presentation only. The original controller owns clipboard,
   selection, focus, status text and events. Explicit opt-in; no dependencies. */
(() => {
  const root = document.querySelector('[data-reader-ar-copy-feedback]');
  if (!root) return;
  let active = null, queued = false;
  const cancel = () => { active = null; root.classList.remove('reader-feedback-visible'); };
  function keepVisible() {
    const operation = active;
    if (!operation || performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (active !== operation) { if (active) keepVisible(); return; }
      if (performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
      if (!operation.button.isConnected || !operation.feedback.isConnected || !operation.feedback.textContent.trim()) return;
      const box = operation.feedback.getBoundingClientRect();
      if (box.width && box.height && (box.top < 16 || box.bottom > innerHeight - 16)) {
        operation.corrections += 1;
        operation.feedback.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
      }
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-template]');
    const card = button && root.contains(button) && button.closest('[data-template-id]');
    const feedback = card && card.querySelector('[data-copy-feedback]');
    const source = card && card.querySelector('.template-card__message');
    cancel();
    if (feedback && source) active = {button, card, feedback, source, focusAtClick:document.activeElement, deadline:performance.now() + 700, corrections:0, fallback:null};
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
    if (target.matches('textarea[readonly]') && target.value === operation.source.textContent.trim()) {
      operation.fallback = target;
      return;
    }
    // WebKit restores its original focusable article; the record has no
    // tabindex and may retain BODY. Accept one proven textarea return only.
    if (operation.fallback && !operation.fallback.isConnected && target === operation.focusAtClick &&
        (target === operation.card || target === document.body && !operation.card.hasAttribute('tabindex'))) {
      operation.fallback = null;
      return;
    }
    cancel();
  });
  document.addEventListener('scroll', () => {
    if (active && root.classList.contains('reader-feedback-visible')) keepVisible();
  }, {capture:true, passive:true});
  new MutationObserver(records => {
    const operation = active;
    if (!operation) return;
    if (performance.now() > operation.deadline) { cancel(); return; }
    if (!records.some(record => record.target === operation.feedback || operation.feedback.contains(record.target))) return;
    if (!operation.feedback.textContent.trim()) { root.classList.remove('reader-feedback-visible'); return; }
    root.classList.add('reader-feedback-visible');
    keepVisible();
  }).observe(root, {subtree:true, childList:true, characterData:true});
})();
