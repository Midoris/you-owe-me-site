/* Portuguese split presentation only. The original controller owns every
   value, message, copy/share request, event, timeout and native continuation. */
(() => {
  const root = document.querySelector('body.reader-split-pt [data-reader-split-pt]');
  const strings = window.UomiSplitExpenseLocales?.['pt-BR'];
  if (!root || document.documentElement.lang !== 'pt-BR' || !strings) return;
  const feedback = root.querySelector('[data-copy-status]');
  if (!feedback) return;
  const replies = {
    'copy-summary': ['Copied summary and calculator link.', 'Couldn’t copy the result.'],
    'share-summary': ['Shared result.', 'Sharing wasn’t available, so the result was copied.', 'Couldn’t share or copy the result.']
  };
  let active = null;
  const cancel = () => {
    active = null;
    root.classList.remove('sp-copy-response');
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    cancel();
    if (!button || !root.contains(button) || button.disabled) return;
    const action = button.getAttribute('data-action');
    if (!replies[action]) return;
    active = {
      button, action, deadline: performance.now() + 700,
      previousFocus: document.activeElement, fallbackReturn: false,
      started: false, settled: false
    };
  }, true);
  for (const type of ['pointerdown', 'wheel', 'touchmove']) {
    document.addEventListener(type, cancel, {passive: true});
  }
  document.addEventListener('keydown', event => {
    if (['Tab', 'Escape', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(event.key)) cancel();
  });
  document.addEventListener('input', cancel, true);
  document.addEventListener('change', cancel, true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') cancel();
  });
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    const anchor = selection?.anchorNode?.parentElement;
    if (selection?.toString() && anchor?.closest('#main')) cancel();
  });
  document.addEventListener('focusin', event => {
    const operation = active;
    if (!operation) return;
    if (event.target.matches('textarea[readonly]')) {
      operation.fallbackReturn = true;
      return;
    }
    if (event.target === operation.button || event.target === document.body) return;
    // WebKit tap can focus the original result panel. The controller restores
    // precisely that node after its temporary readonly textarea is removed.
    // User pointer/key/selection actions already cancel, as does any other focus.
    if (operation.fallbackReturn && event.target === operation.previousFocus) {
      operation.fallbackReturn = false;
      return;
    }
    cancel();
  });
  const observer = new MutationObserver(records => {
    const operation = active;
    if (!operation || operation.settled) return;
    if (performance.now() > operation.deadline) { cancel(); return; }
    const flags = records.filter(record => record.type === 'attributes' && record.target === operation.button && record.attributeName === 'disabled');
    if (operation.button.disabled || flags.some(record => record.oldValue === null)) operation.started = true;
    if (!operation.started || operation.button.disabled) return;
    const fresh = records.some(record => record.target === feedback || feedback.contains(record.target));
    const message = feedback.textContent.trim();
    const belongs = replies[operation.action].some(key => strings[key] === message);
    // AbortError may re-enable Share without any reply. Never attach an earlier
    // Copy response to that action, even when both mutations share one batch.
    if (!fresh || !message || !belongs) { active = null; return; }
    operation.settled = true;
    requestAnimationFrame(() => {
      if (active !== operation) return;
      active = null;
      if (performance.now() > operation.deadline || operation.button.disabled || feedback.textContent.trim() !== message) return;
      const rect = feedback.getBoundingClientRect();
      if (!rect.width || !rect.height || (rect.top >= 18 && rect.bottom <= innerHeight - 18)) return;
      root.classList.add('sp-copy-response');
      try { feedback.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'}); }
      finally { root.classList.remove('sp-copy-response'); }
    });
  });
  observer.observe(feedback, {subtree: true, childList: true, characterData: true});
  for (const action of Object.keys(replies)) {
    const button = root.querySelector('[data-action="' + action + '"]');
    if (button) observer.observe(button, {attributes: true, attributeFilter: ['disabled'], attributeOldValue: true});
  }
})();
