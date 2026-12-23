/* Opt-in presentation only: the original localized controller owns text and events. */
(() => {
  const root = document.querySelector('[data-reader-locale-status]');
  const status = root && root.querySelector('[data-copy-status]');
  if (!status) return;
  status.setAttribute('data-copy-feedback', '');
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-template]');
    if (!button || !root.contains(button)) return;
    const slot = button.closest('[data-template-id]')?.querySelector('[data-reader-status-slot]');
    if (!slot || status.parentElement === slot) return;
    slot.append(status);
  }, true);
})();
