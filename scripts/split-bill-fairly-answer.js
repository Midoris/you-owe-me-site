(function () {
  "use strict";

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    callback();
  }

  ready(function () {
    var status = document.querySelector("[data-copy-status]");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-copy-text]"));
    var active = null;
    var restoringFocus = false;

    function current(operation) { return active === operation; }
    function cancelReveal() { if (active && !restoringFocus) active.userMoved = true; }
    ["wheel", "touchmove", "pointerdown", "keydown", "focusin"].forEach(function (type) {
      document.addEventListener(type, cancelReveal, { capture: true, passive: true });
    });

    function revealFeedback(operation) {
      if (!status || !current(operation) || operation.userMoved || typeof status.getBoundingClientRect !== "function" || !window.requestAnimationFrame) return;
      window.requestAnimationFrame(function () {
        if (!current(operation) || operation.userMoved) return;
        var rect = status.getBoundingClientRect();
        var top = 16;
        var bottom = window.innerHeight - 16;
        var delta = rect.bottom > bottom ? rect.bottom - bottom : rect.top < top ? rect.top - top : 0;
        if (delta) window.scrollBy({ top: delta, behavior: "instant" });
      });
    }

    function copyWithTextarea(text, operation) {
      return new Promise(function (resolve, reject) {
        if (!current(operation)) { resolve(); return; }
        if (operation.userMoved) { reject(new Error("Copy command failed")); return; }
        var textarea = document.createElement("textarea");
        var previousFocus = document.activeElement;
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        try {
          document.body.appendChild(textarea);
          restoringFocus = true;
          try { textarea.select(); } finally { restoringFocus = false; }
          if (!current(operation)) { resolve(); return; }
          document.execCommand("copy") ? resolve() : reject(new Error("Copy command failed"));
        } catch (error) {
          reject(error);
        } finally {
          var restore = document.activeElement === textarea;
          if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
          if (restore && current(operation) && previousFocus && typeof previousFocus.focus === "function") {
            restoringFocus = true;
            try { previousFocus.focus({ preventScroll: true }); } finally { restoringFocus = false; }
          }
        }
      });
    }

    function copyText(text, operation) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          var clipboardAttempt = navigator.clipboard.writeText(text);
          var clipboardTimeout = new Promise(function (_, reject) {
            operation.clipboardTimer = window.setTimeout(function () {
              reject(new Error("Clipboard write timed out"));
            }, 800);
          });
          return Promise.race([clipboardAttempt, clipboardTimeout]).then(function () {
            window.clearTimeout(operation.clipboardTimer);
          }, function () {
            window.clearTimeout(operation.clipboardTimer);
            return copyWithTextarea(text, operation);
          });
        }
      } catch (error) {
        return copyWithTextarea(text, operation);
      }
      return copyWithTextarea(text, operation);
    }

    buttons.forEach(function (button) {
      var originalLabel = button.textContent;
      button.addEventListener("click", function () {
        var card = button.closest(".template-card");
        var message = card ? card.querySelector(".template-card__message") : null;
        if (!message) return;
        if (active) {
          window.clearTimeout(active.resetTimer);
          active.button.textContent = active.label;
          active.button.removeAttribute("aria-busy");
        }
        var operation = { button: button, label: originalLabel, userMoved: false };
        active = operation;
        button.setAttribute("aria-busy", "true");
        if (status) {
          status.textContent = "";
          var slot = card.querySelector(".orders-feedback-slot");
          if (slot) slot.appendChild(status);
        }
        copyText(message.textContent.trim(), operation).then(function () {
          if (!current(operation)) return;
          button.removeAttribute("aria-busy");
          button.textContent = "Copied";
          if (status) status.textContent = "Copied";
          revealFeedback(operation);
          operation.resetTimer = window.setTimeout(function () {
            if (!current(operation)) return;
            button.textContent = originalLabel;
            if (status) status.textContent = "";
          }, 1800);
        }).catch(function () {
          if (!current(operation)) return;
          button.removeAttribute("aria-busy");
          if (status) status.textContent = "Couldn’t copy—select the text instead.";
          revealFeedback(operation);
        });
      });
    });
  });
})();
