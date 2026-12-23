// The calculator owns clipboard text, feedback, timing and revision handling.
// Keep its one existing live region in the reserved slot after the active button.
(() => {
  if (!document.body.classList.contains('reader-partial-repayment')) return;
  const result = document.getElementById('partial-repayment-results');
  let pending = false;
  function fitMoney() {
    pending = false;
    const input = document.getElementById('prc-currency');
    const currency = String(input && input.value || '').replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 8) || '$';
    result.querySelectorAll('[data-summary], .prc-history-table td:nth-child(2), .prc-history-table td:last-child').forEach(element => {
      const source = element.textContent, start = source.indexOf(currency);
      const match = start >= 0 && source.slice(start + currency.length).match(/^(\d[\d,]*\.\d{2})([\s\S]*)$/);
      const long = match && (match[1].length > 9 || currency.length + match[1].length > 8);
      if (!long) { element.classList.remove('prc-long-money'); return; }
      if (element.querySelector('.prc-money-pack')) return;
      const pack = document.createElement('span'); pack.className = 'prc-money-pack'; pack.tabIndex = 0;
      pack.style.setProperty('--prc-money-chars', match[1].length);
      for (const [name, value] of [['prefix', source.slice(0, start)], ['symbol', currency], ['number', match[1]], ['tail', match[2]]]) {
        if (!value) continue;
        const span = document.createElement('span'); span.className = 'prc-money-' + name; span.textContent = value; pack.appendChild(span);
      }
      element.replaceChildren(pack); element.classList.add('prc-long-money');
    });
  }
  function queueMoney() { if (!pending) { pending = true; requestAnimationFrame(fitMoney); } }
  if (result) { new MutationObserver(queueMoney).observe(result, {subtree:true, childList:true, characterData:true}); queueMoney(); }
  const status = document.querySelector('[data-copy-status]');
  if (!status) return;
  new MutationObserver(() => {
    const button = status.previousElementSibling;
    if (button && button.matches('[data-copy-output]')) {
      const target = button.getAttribute('data-copy-output');
      const slot = document.querySelector('[data-prc-copy-feedback="' + target + '"]');
      if (slot && status.parentElement !== slot) slot.append(status);
    }
    if (!status.textContent) return;
    const box = status.getBoundingClientRect();
    if (box.width && box.height && (box.top < 16 || box.bottom > innerHeight - 16)) {
      status.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
    }
  }).observe(status, {subtree:true, childList:true, characterData:true});
})();
