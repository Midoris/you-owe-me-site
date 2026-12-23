/* French output presentation only. Keep the controller's exact text, including
   its narrow thousands separators and nonbreaking currency separator. */
(() => {
  const root = document.querySelector('body.reader-split-fr[data-reader-split-fr-money]');
  const results = root?.querySelector('.results-panel');
  const currency = root?.querySelector('#currency-symbol');
  if (!results || !currency) return;
  let queued = false;
  const options = {subtree:true, childList:true, characterData:true};
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; refresh(); });
  });
  function refresh() {
    const symbol = String(currency.value || '').trim().slice(0, 6) || '$';
    const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const boundary = new RegExp('\\d[\\d\\u202f.,]*\\u00a0(?=' + escaped + '(?:$|[\\s\\u2066-\\u2069]))', 'gu');
    const selection = window.getSelection();
    observer.disconnect();
    try {
      for (const output of results.querySelectorAll('.result-item > strong, .settlement-item')) {
        // Never disturb a visitor's current manual selection.
        if (selection && !selection.isCollapsed && selection.rangeCount && selection.getRangeAt(0).intersectsNode(output)) continue;
        for (const node of Array.from(output.childNodes)) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          boundary.lastIndex = 0;
          const groups = Array.from(node.data.matchAll(boundary), match => ({start:match.index, numberLength:match[0].length}));
          for (const match of groups.reverse()) {
            const amount = node.splitText(match.start);
            amount.splitText(match.numberLength + symbol.length);
            const tail = amount.splitText(match.numberLength);
            const group = document.createElement('span');
            group.className = 'sf-money-group';
            output.insertBefore(group, amount);
            group.appendChild(amount);
            group.appendChild(document.createElement('wbr'));
            const code = document.createElement('span');
            code.className = 'sf-currency-code';
            group.appendChild(code);
            code.appendChild(tail);
          }
        }
      }
    } finally { observer.observe(results, options); }
  }
  refresh();
})();
