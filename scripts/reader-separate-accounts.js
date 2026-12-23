/* Presentation only: reveal the target/status already chosen by the original planner. */
(function () {
  'use strict';
  const form = document.getElementById('shared-expense-setup-form');
  const reset = document.getElementById('ses-reset');
  const result = document.getElementById('ses-result');
  const copy = document.getElementById('ses-copy-button');
  const status = document.getElementById('ses-copy-status');
  if (!form || !reset || !result || !copy || !status || !document.body.classList.contains('reader-separate-accounts')) return;
  const other = document.getElementById('ses-other-expense');
  const expenseError = document.getElementById('ses-expenses-error');
  const errorHome = expenseError && expenseError.parentElement;
  const errorNext = expenseError && expenseError.nextSibling;
  const otherDescription = other && other.getAttribute('aria-describedby');
  let request = 0;
  let copyAction = null;
  function cancel() {
    request += 1;
    copyAction = null;
  }
  for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
    document.addEventListener(event, cancel, { capture: true, passive: true });
  }
  document.addEventListener('scroll', () => {
    if (copyAction && Math.abs(window.scrollY - copyAction.scroll) > 2) cancel();
  }, { capture: true, passive: true });
  for (const event of ['input', 'change']) form.addEventListener(event, cancel, true);
  function revealChosenTarget() {
    copyAction = null;
    const current = ++request;
    const target = document.activeElement;
    if (expenseError && other) {
      if (target === other && expenseError.textContent.trim()) {
        other.parentElement.append(expenseError);
        other.setAttribute('aria-describedby', [otherDescription, expenseError.id].filter(Boolean).join(' '));
      } else {
        errorHome.insertBefore(expenseError, errorNext);
        if (otherDescription === null) other.removeAttribute('aria-describedby');
        else other.setAttribute('aria-describedby', otherDescription);
      }
    }
    if (!target || !(form.contains(target) || result.contains(target))) return;
    const anchor = target === other && expenseError && expenseError.textContent.trim()
      ? other.parentElement
      : target.matches('fieldset') ? target.querySelector('legend') : target;
    if (!anchor) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (current !== request || document.activeElement !== target || !anchor.isConnected) return;
      const box = anchor.getBoundingClientRect();
      if (!box.width || !box.height || box.top >= 16 && box.bottom <= window.innerHeight - 16) return;
      anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
    }));
  }
  // The original controller is registered first and keeps focus, validation and data ownership.
  form.addEventListener('submit', revealChosenTarget);
  reset.addEventListener('click', revealChosenTarget);
  copy.addEventListener('click', () => {
    copyAction = { id: ++request, scroll: window.scrollY, responded: false };
  }, true);
  new MutationObserver(() => {
    const action = copyAction;
    if (!action || action.id !== request || action.responded || !status.textContent.trim()) return;
    action.responded = true;
    const expires = performance.now() + 550;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (copyAction !== action || action.id !== request || performance.now() > expires || result.hidden || !status.textContent.trim()) return;
      const button = copy.getBoundingClientRect();
      const feedback = status.getBoundingClientRect();
      // A late response must never pull a reader back to a button they have left behind.
      if (!button.width || button.bottom <= 0 || button.top >= window.innerHeight) return;
      if (feedback.top < 16 || feedback.bottom > window.innerHeight - 16) {
        status.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }));
  }).observe(status, { childList: true, subtree: true, characterData: true });
}());
