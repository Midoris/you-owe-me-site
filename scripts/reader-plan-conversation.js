/* Presentation only: keep the current original copy response visible, without changing selection. */
(function () {
  'use strict';
  const root = document.querySelector('body.reader-plan-conversation');
  if (!root) return;
  let active = null;
  let request = 0;
  function cancel() {
    request += 1;
    active = null;
    root.classList.remove('pc-copy-response');
  }
  for (const event of ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'keydown']) {
    document.addEventListener(event, cancel, { capture: true, passive: true });
  }
  document.addEventListener('scroll', () => {
    if (active && Math.abs(window.scrollY - active.scroll) > 2) cancel();
  }, { capture: true, passive: true });
  document.addEventListener('click', event => {
    cancel();
    const button = event.target.closest('[data-copy-target]');
    if (!button || !root.contains(button) || button.disabled) return;
    const feedback = button.parentElement.querySelector('.rp-copy-status');
    if (!feedback) return;
    active = { id: request, button, feedback, scroll: window.scrollY, responded: false, expires: performance.now() + 550 };
  }, true);
  new MutationObserver(records => {
    const operation = active;
    if (!operation || operation.responded || !operation.feedback.textContent.trim()) return;
    if (!records.some(record => record.target === operation.feedback || operation.feedback.contains(record.target))) return;
    operation.responded = true;
    if (performance.now() > operation.expires) { cancel(); return; }
    root.classList.add('pc-copy-response');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (active !== operation || request !== operation.id) return;
      try {
        if (performance.now() > operation.expires || !operation.button.isConnected || !operation.feedback.textContent.trim()) return;
        if (operation.button.closest('[role="tabpanel"]')?.hidden) return;
        const button = operation.button.getBoundingClientRect();
        const feedback = operation.feedback.getBoundingClientRect();
        if (!button.width || button.bottom <= 0 || button.top >= window.innerHeight) return;
        if (feedback.top < 16 || feedback.bottom > window.innerHeight - 16) {
          operation.feedback.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        }
      } finally {
        if (active === operation) cancel();
      }
    }));
  }).observe(root, { subtree: true, childList: true, characterData: true });
}());
