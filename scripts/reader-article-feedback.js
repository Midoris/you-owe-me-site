/* Opt-in presentation only. The original controller owns copy text and timing. */
(() => {
  const root = document.querySelector('[data-reader-article-feedback]');
  if (!root) return;
  let active = null, queued = false;
  const cancel = () => { active = null; root.classList.remove('reader-feedback-visible'); };
  function keepVisible() {
    if (!active) return;
    if (!active.deadline) return;
    if (performance.now() > active.deadline || active.corrections >= 2) { cancel(); return; }
    if (queued) return;
    const operation = active;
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
    cancel();
    active = feedback ? {button, feedback} : null;
  }, true);
  // User navigation cancels follow-up checks; fallback focus is programmatic.
  document.addEventListener('pointerdown', cancel, {passive:true});
  document.addEventListener('wheel', cancel, {passive:true});
  document.addEventListener('keydown', event => {
    if (['Tab','Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' ','Spacebar'].includes(event.key)) cancel();
  });
  document.addEventListener('focusin', event => {
    if (active && event.target !== active.button && !event.target.matches('textarea[readonly]')) cancel();
  });
  // A browser may finish native focus scrolling after the copy response.
  // Only the still-active response may correct it; no timers or card listeners.
  document.addEventListener('scroll', () => {
    if (active && root.classList.contains('reader-feedback-visible')) keepVisible();
  }, {capture:true, passive:true});
  new MutationObserver(records => {
    const operation = active;
    if (!operation) return;
    if (!operation.feedback.textContent.trim()) { root.classList.remove('reader-feedback-visible'); return; }
    if (!records.some(record => record.target === operation.feedback || operation.feedback.contains(record.target))) return;
    if (!operation.deadline) { operation.deadline = performance.now() + 600; operation.corrections = 0; }
    root.classList.add('reader-feedback-visible');
    keepVisible();
  }).observe(root, {subtree:true, childList:true, characterData:true});
})();
