/* Japanese output presentation only. Preserve the controller's exact Japanese,
   number punctuation, separator, user currency and copied summary. */
(() => {
  const root = document.querySelector('body.reader-split-expense-ja[data-reader-split-ja-money]');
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
    const symbol = String(currency.value || '').trim().slice(0, 6) || '円';
    const prefix = ['¥','￥','$','€','£'].includes(symbol);
    const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = prefix ? escaped + '\\d[\\d.,]*' : '\\d[\\d.,]*' + (symbol === '円' ? '' : ' ') + escaped;
    const money = new RegExp(pattern, 'gu');
    const selection = window.getSelection();
    observer.disconnect();
    try {
      for (const output of results.querySelectorAll('.result-item > strong, .settlement-item')) {
        if (selection && !selection.isCollapsed && selection.rangeCount && selection.getRangeAt(0).intersectsNode(output)) continue;
        for (const node of Array.from(output.childNodes)) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          money.lastIndex = 0;
          const groups = Array.from(node.data.matchAll(money), match => ({start:match.index, length:match[0].length}));
          for (const match of groups.reverse()) {
            const amount = node.splitText(match.start);
            amount.splitText(match.length);
            const tail = amount.splitText(prefix ? symbol.length : match.length - symbol.length);
            const group = document.createElement('span');
            group.className = 'sj-money-group';
            output.insertBefore(group, amount);
            const code = document.createElement('span');
            code.className = 'sj-currency-code';
            if (prefix) {
              group.appendChild(code);
              code.appendChild(amount);
              group.appendChild(document.createElement('wbr'));
              group.appendChild(tail);
            } else {
              group.appendChild(amount);
              group.appendChild(document.createElement('wbr'));
              group.appendChild(code);
              code.appendChild(tail);
            }
          }
        }
      }
    } finally { observer.observe(results, options); }
  }
  refresh();
})();
