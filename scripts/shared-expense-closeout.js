(function () {
  "use strict";

  var active = null;
  var revision = 0;
  var movement = 0;
  var internalFocus = false;

  function moved() { if (!internalFocus) movement++; }
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (type) {
    document.addEventListener(type, moved, { passive: type !== "keydown" });
  });
  window.addEventListener("scroll", moved, { passive: true });
  document.addEventListener("focusin", function (event) {
    if (!internalFocus && active && event.target !== active.button) moved();
  });

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    callback();
  }

  function selectionState() {
    if (!window.getSelection) return null;
    var selection = window.getSelection();
    return selection ? [selection.anchorNode, selection.anchorOffset, selection.focusNode, selection.focusOffset] : null;
  }

  function current(operation) { return active === operation && revision === operation.revision; }
  function mayInteract(operation) {
    if (!current(operation) || operation.abandoned || movement !== operation.movement) return false;
    var now = selectionState();
    return operation.selection === null ? now === null : now && operation.selection.every(function (value, index) { return value === now[index]; });
  }

  function fallbackCopy(text, operation) {
    return new Promise(function (resolve, reject) {
      if (!mayInteract(operation)) { reject(new Error("Copy request is no longer active")); return; }
      var previous = document.activeElement;
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      internalFocus = true;
      try {
        textarea.focus({ preventScroll: true });
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        var copied = document.execCommand && document.execCommand("copy");
        copied ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        reject(error);
      } finally {
        var ownsFocus = document.activeElement === textarea;
        document.body.removeChild(textarea);
        if (ownsFocus && previous && typeof previous.focus === "function") previous.focus({ preventScroll: true });
        if (ownsFocus) operation.selection = selectionState();
        else operation.abandoned = true;
        internalFocus = false;
      }
    });
  }

  function copy(text, operation) {
    try {
      var clipboard = window.navigator && window.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        return Promise.resolve(clipboard.writeText(text)).catch(function () {
          if (!current(operation)) return;
          return fallbackCopy(text, operation);
        });
      }
    } catch (error) {
      return fallbackCopy(text, operation);
    }
    return fallbackCopy(text, operation);
  }

  function selectText(element, operation) {
    if (!mayInteract(operation) || !element || !window.getSelection || !document.createRange) return;
    var selection = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
    operation.selection = selectionState();
  }

  function announce(message, operation) {
    if (!current(operation)) return;
    var status = document.querySelector("[data-copy-status]");
    if (!status) return;
    status.textContent = message;
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(function () {
      if (current(operation)) status.textContent = "";
    }, 2600);
    if (typeof status.getBoundingClientRect === "function" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(function () {
        if (!mayInteract(operation) || Date.now() - operation.started > 900) return;
        var rect = status.getBoundingClientRect();
        var height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        var distance = rect.bottom > height - 16 ? rect.bottom - height + 16 : rect.top < 16 ? rect.top - 16 : 0;
        if (distance) window.scrollBy({ top: distance, behavior: "instant" });
      });
    }
  }

  ready(function () {
    document.querySelectorAll("[data-copy-source]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (button.disabled) return;
        var source = document.getElementById(button.getAttribute("data-copy-source"));
        var text = source && source.textContent.trim();
        if (!text) return;
        var operation = { revision: ++revision, button: button, movement: movement, selection: selectionState(), abandoned: false, started: Date.now() };
        active = operation;
        window.clearTimeout(announce.timer);
        var status = document.querySelector("[data-copy-status]");
        var slot = document.querySelector('[data-copy-feedback-slot="' + button.getAttribute("data-copy-source") + '"]');
        if (status) {
          status.textContent = "";
          if (slot) slot.appendChild(status);
        }
        button.disabled = true;
        copy(text, operation).then(function () {
          if (current(operation)) announce(button.getAttribute("data-copy-success") || "Copied", operation);
        }).catch(function () {
          if (!current(operation)) return;
          selectText(source, operation);
          announce(button.getAttribute("data-copy-failure") || "Couldn’t copy automatically. Select the text and copy it manually.", operation);
        }).finally(function () {
          window.setTimeout(function () { button.disabled = false; }, 650);
        });
      });
    });
    document.body.classList.add("closeout-copy-ready");
  });
})();
