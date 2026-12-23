// Presentation only: move the original live region beside the activated copy button.
// The generator owns its messages, clipboard handling, timing and revision checks.
(() => {
  const status = document.querySelector('[data-copy-status]');
  if (!status) return;
  new MutationObserver(() => {
    if (!status.textContent || !status.parentElement.matches('[data-receipt-copy-feedback]')) return;
    // Finish any pending native focus scroll at the feedback, without moving layout.
    status.scrollIntoView({block: 'nearest', behavior: 'instant'});
  }).observe(status, {childList: true, subtree: true, characterData: true});
  document.addEventListener('click', event => {
    const button = event.target.closest('.receipt-copy-button[data-copy-target]');
    if (!button) return;
    const slot = button.parentElement.querySelector('[data-receipt-copy-feedback]');
    if (slot && status.parentElement !== slot) slot.append(status);
  }, true);
})();
