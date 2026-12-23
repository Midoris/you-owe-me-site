// Presentation only: preserve every generated character and all calculator inputs.
(() => {
  if (!document.body.classList.contains("reader-payment-plan")) return;
  const root = document.getElementById("payment-plan-results");
  if (!root) return;
  let pending = false;
  function fitMoney() {
    pending = false;
    const input = document.getElementById("pp-currency");
    const currency = String(input && input.value || "").replace(/[<>]/g, "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 6) || "$";
    root.querySelectorAll("[data-summary], .pp-schedule-table tbody td:nth-child(n+3)").forEach(element => {
      const source = element.textContent;
      const match = source.startsWith(currency) && source.slice(currency.length).match(/^(\d[\d,]*\.\d{2})([\s\S]*)$/);
      const long = match && (match[1].length > 9 || currency.length + match[1].length > 11);
      if (!long) { element.classList.remove("pp-long-money"); return; }
      if (element.querySelector(".pp-money-pack")) return;
      const pack = document.createElement("span");
      pack.className = "pp-money-pack";
      pack.tabIndex = 0;
      pack.style.setProperty("--pp-money-chars", match[1].length);
      for (const [name, value] of [["symbol", currency], ["number", match[1]], ["tail", match[2]]]) {
        if (!value) continue;
        const span = document.createElement("span"); span.className = "pp-money-" + name; span.textContent = value; pack.appendChild(span);
      }
      element.replaceChildren(pack);
      element.classList.add("pp-long-money");
    });
  }
  function queue() { if (!pending) { pending = true; requestAnimationFrame(fitMoney); } }
  new MutationObserver(queue).observe(root, {subtree:true, childList:true, characterData:true});
  queue();

  // The original controller owns feedback text and timers. Only reveal an
  // existing live region if it falls outside the viewport after a copy action.
  const feedback = new MutationObserver(records => {
    const changed = new Set(records.map(record => record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target));
    for (const node of changed) {
      const status = node.closest("[data-copy-feedback]");
      if (!status || !status.textContent) continue;
      const box = status.getBoundingClientRect();
      if (box.width && box.height && (box.top < 16 || box.bottom > innerHeight - 16)) {
        status.scrollIntoView({block:"nearest", inline:"nearest", behavior:"instant"});
      }
    }
  });
  document.querySelectorAll("[data-copy-feedback]").forEach(status => {
    feedback.observe(status, {subtree:true, childList:true, characterData:true});
  });
})();
