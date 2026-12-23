/* Presentation only: retain each original live-region and native request scope. */
(() => {
  const root = document.querySelector('[data-reader-roommate-feedback]');
  if (!root) return;
  let docked = null;
  const undock = () => {
    docked?.classList.remove('reader-feedback-above');
    docked = null;
  };
  root.addEventListener('click', event => {
    const button = event.target.closest('.rms-copy-button[data-copy-target]');
    if (!button || button.hidden || button.disabled || !root.contains(button)) return;
    undock();
    const group = button.closest('[data-copy-scope]');
    const row = button.closest('.rms-reader-copyrow');
    const slot = row && row.querySelector('[data-reader-copy-slot]');
    const status = group && group.querySelector('[data-copy-status]');
    if (!slot || !status || !group.contains(slot)) return;
    if (!slot.contains(status)) slot.appendChild(status);
    if (slot.getBoundingClientRect().bottom > innerHeight - 16) {
      slot.classList.add('reader-feedback-above');
      docked = slot;
    }
  }, true);
  // No timers, asynchronous work, focus changes or scrolling. A user can always
  // leave the feedback or continue the original controller's manual selection.
  for (const type of ['pointerdown','touchstart','wheel','keydown']) {
    document.addEventListener(type, undock, {capture:true, passive:true});
  }
  document.addEventListener('scroll', undock, {capture:true, passive:true});
  addEventListener('resize', undock, {passive:true});
})();
