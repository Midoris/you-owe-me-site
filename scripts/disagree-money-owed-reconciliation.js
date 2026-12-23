(function () {
  "use strict";

  var copyRequest = 0;
  var copyDock = null;
  function undock() {
    if (copyDock) copyDock.classList.remove("reconcile-feedback-above");
    copyDock = null;
  }
  ["pointerdown", "touchstart", "wheel", "keydown", "scroll"].forEach(function (type) {
    document.addEventListener(type, undock, { capture: true, passive: true });
  });
  window.addEventListener("resize", undock, { passive: true });

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function fallbackCopy(text, request) {
    return new Promise(function (resolve, reject) {
      if (request !== copyRequest) { resolve(); return; }
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);

      try {
        var copied = document.execCommand && document.execCommand("copy");
        document.body.removeChild(textarea);
        copied ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        document.body.removeChild(textarea);
        reject(error);
      }
    });
  }

  function copy(text, request) {
    var clipboard = window.navigator && window.navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === "function") {
      try {
        return Promise.resolve(clipboard.writeText(text)).catch(function () {
          if (request !== copyRequest) return;
          return fallbackCopy(text, request);
        });
      } catch (error) {
        return fallbackCopy(text, request);
      }
    }

    return fallbackCopy(text, request);
  }

  function selectText(element) {
    if (!element || !window.getSelection || !document.createRange) return;
    var selection = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function announce(message, request) {
    if (request !== copyRequest) return;
    var status = document.querySelector("[data-copy-status]");
    if (!status) return;
    status.textContent = message;
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(function () {
      if (request !== copyRequest) return;
      status.textContent = "";
      undock();
    }, 2600);
  }

  ready(function () {
    document.querySelectorAll("[data-copy-source]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (button.disabled) return;
      var source = document.getElementById(button.getAttribute("data-copy-source"));
      var text = source && source.textContent.trim();
      if (!text) return;

      var originalLabel = button.textContent;
      var request = ++copyRequest;
      undock();
      var status = document.querySelector("[data-copy-status]");
      window.clearTimeout(announce.timer);
      if (status) {
        status.textContent = "";
        var row = button.closest(".reconcile-copyrow");
        var slot = row && row.querySelector("[data-reconcile-copy-slot]");
        if (slot) {
          slot.appendChild(status);
          if (typeof slot.getBoundingClientRect === "function" && slot.getBoundingClientRect().bottom > window.innerHeight - 16) {
            slot.classList.add("reconcile-feedback-above");
            copyDock = slot;
          }
        }
      }
      button.disabled = true;

      copy(text, request).then(function () {
        if (request !== copyRequest || !document.body.contains(button)) return;
        button.textContent = "Copied";
        announce(button.getAttribute("data-copy-success") || "Copied", request);
      }).catch(function () {
        if (request !== copyRequest || !document.body.contains(button)) return;
        selectText(source);
        announce(button.getAttribute("data-copy-failure") || "Copying did not work. Select the text and copy it manually.", request);
      }).finally(function () {
        window.setTimeout(function () {
          button.textContent = originalLabel;
          button.disabled = false;
        }, 2200);
      });
    });
    });
  });
})();
