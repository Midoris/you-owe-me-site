/* Optional presentation for reviewed localized workbook pages.
   Add data-reader-workbook-feedback to the page root. Keep the original
   data-copy-target, target ID and roommate-template-copy-status unchanged.
   This file never copies, announces, focuses, selects, tracks or resets text. */
(() => {
  const root = document.querySelector('[data-reader-workbook-feedback]');
  if (!root) return;
  let active = null;
  const cancel = () => {
    active = null;
    root.classList.remove('rt-es-feedback-visible');
  };
  const isBusyRepeat = target => active && target instanceof Element &&
    target.closest('[data-copy-target]') === active.button &&
    active.button.getAttribute('aria-busy') === 'true';

  function reveal(operation) {
    if (active !== operation) return;
    if (performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
    if (operation.queued) return;
    operation.queued = true;
    requestAnimationFrame(() => {
      operation.queued = false;
      if (active !== operation) return;
      if (performance.now() > operation.deadline || operation.corrections >= 2) { cancel(); return; }
      if (!operation.button.isConnected || !operation.status.isConnected ||
          !operation.status.textContent.trim()) return;
      const box = operation.status.getBoundingClientRect();
      if (!box.width || !box.height || (box.top >= 16 && box.bottom <= innerHeight - 16)) return;
      operation.corrections++;
      root.classList.add('rt-es-feedback-visible');
      try {
        // Immediate correction also honors reduced motion and cancels an old
        // native smooth selection-scroll without introducing another animation.
        operation.status.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
      } finally {
        root.classList.remove('rt-es-feedback-visible');
      }
    });
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-target]');
    if (!button || !root.contains(button)) { cancel(); return; }
    // The unchanged controller ignores another activation while it is busy.
    if (button.getAttribute('aria-busy') === 'true') return;
    cancel();
    const row = button.closest('.roommate-template-copy-row');
    const status = row && row.querySelector('.roommate-template-copy-status');
    const source = document.getElementById(button.getAttribute('data-copy-target'));
    if (!status || !source || button.hidden || button.disabled) return;
    active = {button, status, source, deadline: performance.now() + 700,
      corrections: 0, queued: false, responded: false};
  }, true);

  document.addEventListener('pointerdown', event => {
    if (!isBusyRepeat(event.target)) cancel();
  }, {passive: true});
  document.addEventListener('wheel', cancel, {passive: true});
  document.addEventListener('touchmove', cancel, {passive: true});
  document.addEventListener('keydown', event => {
    if (['Enter', ' ', 'Spacebar'].includes(event.key) && isBusyRepeat(event.target)) return;
    cancel();
  });
  document.addEventListener('focusin', event => {
    if (active && event.target !== active.button &&
        !event.target.matches('textarea[readonly]')) cancel();
  });
  document.addEventListener('selectionchange', () => {
    const operation = active;
    if (!operation || document.activeElement?.matches('textarea[readonly]')) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed &&
        (!operation.source.contains(selection.anchorNode) ||
         !operation.source.contains(selection.focusNode))) cancel();
  });
  addEventListener('hashchange', cancel);
  addEventListener('resize', cancel);
  document.addEventListener('scroll', () => {
    if (active?.responded) reveal(active);
  }, {capture: true, passive: true});

  new MutationObserver(records => {
    const operation = active;
    if (!operation || !operation.status.textContent.trim() ||
        !records.some(record => record.target === operation.status ||
          operation.status.contains(record.target))) return;
    operation.responded = true;
    reveal(operation);
  }).observe(root, {childList: true, characterData: true, subtree: true});
})();
