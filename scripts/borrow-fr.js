(function () {
  "use strict";
  // Keep this localized interaction scoped to the French borrowing guide.
  var root = document.querySelector("body.borrow-fr-page");
  if (!root) return;
  var timers = new WeakMap();
  var copying = new WeakSet();
  var labels = new WeakMap();
  var operations = new WeakMap();
  var latestOperation = null;
  var lastSuccess = null;

  function isCurrent(operation) {
    return latestOperation === operation && operations.get(operation.button) === operation;
  }

  function legacyCopy(text, operation) {
    if (!isCurrent(operation)) return false;
    var textarea = document.createElement("textarea");
    var focused = document.activeElement;
    try {
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      if (typeof textarea.setSelectionRange === "function") textarea.setSelectionRange(0, text.length);
      return isCurrent(operation) && Boolean(document.execCommand && document.execCommand("copy"));
    } catch (error) {
      return false;
    } finally {
      var restoreFocus = document.activeElement === textarea;
      if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
      var target = focused && focused !== document.body && focused !== document.documentElement && focused.isConnected !== false && typeof focused.focus === "function" ? focused : operation.button;
      if (isCurrent(operation) && restoreFocus && target && target.isConnected !== false && typeof target.focus === "function") {
        try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
      }
    }
  }

  async function copyText(text, operation) {
    try {
      var clipboard = navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        await clipboard.writeText(text);
        return isCurrent(operation);
      }
    } catch (error) {
      // Browsers may deny Clipboard API access; retain the current-only fallback.
    }
    return isCurrent(operation) && legacyCopy(text, operation);
  }

  function selectText(source, operation) {
    if (!isCurrent(operation) || !source || !window.getSelection || !document.createRange) return false;
    try {
      var selection = window.getSelection();
      if (!selection) return false;
      var range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      if (!isCurrent(operation)) return false;
      source.scrollIntoView({ block: "nearest" });
      return selection.toString() === source.textContent.trim();
    } catch (error) {
      return false;
    }
  }

  function releasePending(operation) {
    if (!operation || !operation.pending || operations.get(operation.button) !== operation) return;
    window.clearTimeout(timers.get(operation.button));
    copying.delete(operation.button);
    operations.delete(operation.button);
    operation.button.removeAttribute("aria-busy");
    operation.button.textContent = labels.get(operation.button);
    operation.status.textContent = "";
    operation.pending = false;
  }

  root.addEventListener("click", async function (event) {
    var button = event.target.closest("[data-copy-template]");
    if (!button || !root.contains(button) || copying.has(button)) return;
    var card = button.closest(".borrow-fr-card");
    var source = card && card.querySelector(".template-card__message");
    var status = card && card.querySelector("[data-copy-status]");
    if (!source || !status) return;
    var text = source.textContent.trim();
    var record = button.hasAttribute("data-copy-record");
    var originalText = labels.get(button) || button.textContent;
    labels.set(button, originalText);
    releasePending(latestOperation);
    var operation = { button: button, status: status, pending: true };
    latestOperation = operation;
    operations.set(button, operation);
    window.clearTimeout(timers.get(button));
    copying.add(button);
    button.setAttribute("aria-busy", "true");
    button.textContent = "Copie en cours…";
    status.textContent = "";
    try {
      var copied = await copyText(text, operation);
      if (!isCurrent(operation)) return;
      if (copied) {
        if (lastSuccess && lastSuccess !== operation) {
          lastSuccess.status.textContent = "";
          if (operations.get(lastSuccess.button) === lastSuccess && !lastSuccess.pending) {
            window.clearTimeout(timers.get(lastSuccess.button));
            lastSuccess.button.textContent = labels.get(lastSuccess.button);
          }
        }
        lastSuccess = operation;
        button.textContent = "Copié";
        status.textContent = record ? "Modèle copié." : button.dataset.copyTemplate === "fr_friend_borrow_sms_example" ? "Vérifie le prénom, la somme et les dates avant l’envoi." : "Message copié. Vérifie les informations avant de l’envoyer.";
        window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy", {
          detail: {
            page: "fr_blog_demander_argent_ami",
            template_id: button.dataset.copyTemplate,
            tone: button.dataset.tone,
            category: button.dataset.category,
          },
        }));
      } else if (selectText(source, operation)) {
        if (!isCurrent(operation)) return;
        button.textContent = "Texte sélectionné";
        status.textContent = "Le texte est sélectionné. Utilise la fonction de copie de ton appareil.";
      } else {
        if (!isCurrent(operation)) return;
        button.textContent = originalText;
        status.textContent = "La copie automatique a échoué. Sélectionne le texte et copie-le manuellement.";
      }
    } finally {
      if (operations.get(button) === operation) {
        operation.pending = false;
        copying.delete(button);
        button.removeAttribute("aria-busy");
        timers.set(button, window.setTimeout(function () {
          if (operations.get(button) === operation) button.textContent = originalText;
        }, 2200));
      }
    }
  });
  // Show only controls with a source and a live status region after the handler exists.
  root.querySelectorAll("[data-copy-template]").forEach(function (button) {
    var card = button.closest(".borrow-fr-card");
    if (!card || !card.querySelector(".template-card__message") || !card.querySelector("[data-copy-status]")) return;
    labels.set(button, button.textContent);
    button.hidden = false;
    var hint = card.querySelector("[data-copy-hint]");
    if (hint) hint.hidden = true;
  });
})();
