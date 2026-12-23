/* Opt-in presentation only. Copying, announcements and analytics belong to the
   original controller. A late response never interrupts a visitor who moved on. */
(function () {
  'use strict';
  var root = document.querySelector('[data-reader-record-feedback]');
  if (!root) return;
  var current = null;

  function stop() { current = null; }
  root.addEventListener('click', function (event) {
    var button = event.target.closest('[data-copy-text-target]');
    if (!button || !root.contains(button)) return;
    var card = button.closest('.temporary-help-card, .template-card');
    var status = card && card.querySelector('[data-copy-feedback]');
    if (status) current = {button: button, status: status, feedbackAt: 0};
  }, true);

  function reveal(operation) {
    if (current !== operation || !operation.button.isConnected ||
        !operation.status.textContent.trim() ||
        performance.now() - operation.feedbackAt > 600) return;
    var box = operation.status.getBoundingClientRect();
    var delta = box.top < 16 ? box.top - 16 :
      box.bottom > innerHeight - 16 ? box.bottom - innerHeight + 16 : 0;
    if (delta) window.scrollBy({top: delta, behavior: 'instant'});
  }

  new MutationObserver(function (records) {
    var operation = current;
    if (!operation || !operation.status.textContent.trim() ||
        !records.some(function (record) {
          return record.target === operation.status || operation.status.contains(record.target);
        })) return;
    operation.feedbackAt = performance.now();
    requestAnimationFrame(function () {
      reveal(operation);
      requestAnimationFrame(function () { reveal(operation); });
    });
  }).observe(root, {childList: true, characterData: true, subtree: true});

  window.addEventListener('wheel', stop, {passive: true, capture: true});
  window.addEventListener('touchmove', stop, {passive: true, capture: true});
  window.addEventListener('pointerdown', stop, true);
  window.addEventListener('keydown', stop, true);
  document.addEventListener('focusin', function (event) {
    if (current && event.target !== current.button &&
        !(event.target.tagName === 'TEXTAREA' && event.target.readOnly)) stop();
  }, true);
})();
