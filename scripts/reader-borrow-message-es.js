/* Opt-in presentation for Spanish borrowing (077) and repayment messages (078).
   Both original controllers retain all copy text, results, events and timing. */
(() => {
  const root = document.querySelector('.reader-borrow-message-es [data-reader-borrow-message], .repayment-es-page [data-reader-repayment-message]');
  if (!root) return;
  let active = null, queued = false;
  const cancel = () => { active = null; root.classList.remove('bmes-feedback-visible'); };
  function showFeedback() {
    const operation = active;
    if (!operation || performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (active !== operation) return;
      if (performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
      if (!operation.feedback.isConnected || !operation.feedback.textContent.trim()) return;
      const box = operation.feedback.getBoundingClientRect();
      if (box.width && box.height && (box.top < 16 || box.bottom > innerHeight - 16)) {
        operation.corrections++;
        root.classList.add('bmes-feedback-visible');
        try { operation.feedback.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'}); }
        finally { root.classList.remove('bmes-feedback-visible'); }
      }
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-template],[data-copy-text-target]');
    const card = button && root.contains(button) && button.closest('.borrow-es-card,.repayment-es-card');
    const feedback = card && card.querySelector('[data-copy-status]');
    cancel();
    if (!feedback) return;
    // WebKit touch returns fallback focus to a tabindex article unless the
    // tapped button owns it first. Do not move an unrelated existing focus.
    if (document.activeElement === card || document.activeElement === document.body) button.focus({preventScroll:true});
    active = {button, feedback, deadline:performance.now() + 700, corrections:0};
  }, true);
  document.addEventListener('pointerdown', cancel, {passive:true});
  document.addEventListener('wheel', cancel, {passive:true});
  document.addEventListener('touchmove', cancel, {passive:true});
  document.addEventListener('keydown', event => {
    if (['Tab','Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' ','Spacebar'].includes(event.key)) cancel();
  });
  document.addEventListener('focusin', event => {
    if (active && event.target !== active.button && !event.target.matches('textarea[readonly]')) cancel();
  });
  document.addEventListener('scroll', () => { if (active && active.responded) showFeedback(); }, {capture:true, passive:true});
  new MutationObserver(records => {
    const operation = active;
    if (!operation || !operation.feedback.textContent.trim()) return;
    if (!records.some(record => record.target === operation.feedback || operation.feedback.contains(record.target))) return;
    operation.responded = true;
    showFeedback();
  }).observe(root, {subtree:true, childList:true, characterData:true});
})();
