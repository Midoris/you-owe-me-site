/* WebKit may focus the source article when a touch activates its Copy button. */
(() => {
  const root = document.querySelector('.reader-repeated-borrowing [data-copy-page]');
  if (!root) return;

  document.addEventListener('click', event => {
    const button = event.target?.closest?.('[data-copy-template]');
    const card = button?.closest('.template-card[data-template-id]');
    if (!button || !card || !root.contains(button)) return;
    if (document.activeElement === card) button.focus({preventScroll: true});
  }, true);
})();
