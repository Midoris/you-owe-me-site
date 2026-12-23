/* Opt-in localized calculator presentation only. Original controllers retain every
   calculation, state, copy message, event, timer and continuation contract. */
(() => {
  const root = document.querySelector('.reader-split-localized[data-reader-split-localized]');
  if (!root) return;
  const feedback = root.querySelector('[data-copy-status]');
  const strings = window.UomiSplitExpenseLocales?.[document.documentElement.lang];
  const responseKeys = {
    'copy-summary':['Copied summary and calculator link.','Couldn’t copy the result.'],
    'share-summary':['Shared result.','Sharing wasn’t available, so the result was copied.','Couldn’t share or copy the result.']
  };
  let example = null, copy = null;
  const cancel = () => { example = null; copy = null; root.classList.remove('se-copy-response'); };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    cancel();
    if (!button || !root.contains(button) || button.disabled) return;
    const action = button.getAttribute('data-action');
    if (action === 'use-example') {
      const prior = root.querySelector('.expense-card');
      const operation = {};
      example = operation;
      // The existing delegated controller completes the synchronous load first.
      queueMicrotask(() => requestAnimationFrame(() => {
        if (example !== operation) return;
        example = null;
        const current = root.querySelector('.expense-card');
        const title = root.querySelector('#results-title');
        if (!current || current === prior || !title || !root.querySelector('.settlement-item')) return;
        title.focus({preventScroll:true});
        title.scrollIntoView({block:'start', inline:'nearest', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      }));
    } else if (action === 'copy-summary' || action === 'share-summary') {
      if (feedback) copy = {button, feedback, action, deadline:performance.now() + 700, settled:false, started:false};
    }
  }, true);
  document.addEventListener('pointerdown', cancel, {passive:true});
  document.addEventListener('wheel', cancel, {passive:true});
  document.addEventListener('touchmove', cancel, {passive:true});
  document.addEventListener('keydown', event => {
    if (['Tab','Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp','ArrowLeft','ArrowRight',' ','Spacebar'].includes(event.key)) cancel();
  });
  document.addEventListener('focusin', event => {
    if (copy && event.target !== copy.button && event.target !== document.body && !event.target.matches('textarea[readonly]')) cancel();
  });
  document.addEventListener('input', cancel, true);
  document.addEventListener('change', cancel, true);
  const observer = new MutationObserver(records => {
    const operation = copy;
    if (!operation || operation.settled) return;
    const flags = records.filter(record => record.type === 'attributes' && record.target === operation.button && record.attributeName === 'disabled');
    if (operation.button.disabled || flags.some(record => record.oldValue === null)) operation.started = true;
    if (!operation.started || operation.button.disabled) return;
    if (performance.now() > operation.deadline) { cancel(); return; }
    const fresh = records.some(record => record.target === operation.feedback || operation.feedback.contains(record.target));
    const message = operation.feedback.textContent.trim();
    // An AbortError can re-enable Share without a response. End that action;
    // a later Copy reply must never be attributed to the aborted Share.
    const belongs = responseKeys[operation.action].some(key => (strings?.[key] || key) === message);
    if (!fresh || !message || !belongs) { copy = null; return; }
    operation.settled = true;
    requestAnimationFrame(() => {
      if (copy !== operation) return;
      copy = null;
      if (performance.now() > operation.deadline || operation.button.disabled || operation.feedback.textContent.trim() !== message) return;
      const box = operation.feedback.getBoundingClientRect();
      if (box.width && box.height && (box.top < 18 || box.bottom > innerHeight - 18)) {
        root.classList.add('se-copy-response');
        try { operation.feedback.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'}); }
        finally { root.classList.remove('se-copy-response'); }
      }
    });
  });
  if (feedback) observer.observe(feedback, {subtree:true, childList:true, characterData:true});
  for (const action of ['copy-summary','share-summary']) {
    const button = root.querySelector('[data-action="'+action+'"]');
    if (button) observer.observe(button, {attributes:true, attributeFilter:['disabled'], attributeOldValue:true});
  }
})();
