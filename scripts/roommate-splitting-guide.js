(function () {
  "use strict";

  var targetIds = new Set([
    "roommate-bill-agreement-template",
    "friendly-monthly-summary",
    "one-roommate-paid-first",
    "partial-repayment-included",
    "move-out-settle-up",
  ]);
  var controls = new WeakMap();
  var statuses = new WeakMap();
  var nextRequest = 0;

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    callback();
  }

  function readText(target) {
    return target ? target.textContent.trim() : "";
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      try { return Promise.resolve(navigator.clipboard.writeText(text)); }
      catch (error) { return Promise.reject(error); }
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      var previousFocus = document.activeElement;
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      try {
        document.body.appendChild(textarea);
        textarea.select();
        if (!document.execCommand("copy")) throw new Error("Copy command failed");
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        var restoreFocus = document.activeElement === textarea;
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
        if (restoreFocus && previousFocus && previousFocus.focus && document.body.contains(previousFocus)) {
          previousFocus.focus({ preventScroll: true });
        }
      }
    });
  }

  function findStatus(button) {
    var scope = button.closest("[data-copy-scope]") || button.closest("section") || document;
    return scope.querySelector("[data-copy-status]") || document.querySelector("[data-copy-status]");
  }

  function showManualText(target) {
    target.focus({ preventScroll: true });
    try {
      var range = document.createRange();
      range.selectNodeContents(target);
      var selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } catch (error) {
      // The original text stays visible and selectable without selection APIs.
    }
  }

  function trackCopy(targetId) {
    window.dispatchEvent(new CustomEvent("youoweme:roommate-splitting-copy", {
      detail: { page: "roommate_splitting_guide", target: targetId },
    }));
  }

  function handleCopy(button) {
    var state = controls.get(button);
    if (!state || button.hidden || button.disabled) return;
    var targetId = button.getAttribute("data-copy-target");
    var target = document.getElementById(targetId);
    var text = readText(target);
    if (!targetIds.has(targetId) || !text) return;

    var request = ++nextRequest;
    state.request = request;
    window.clearTimeout(state.timer);
    button.textContent = state.label;
    var status = findStatus(button);
    var feedback = status ? statuses.get(status) : null;
    if (status && !feedback) {
      feedback = { request: 0, timer: null };
      statuses.set(status, feedback);
    }
    if (feedback) {
      feedback.request = request;
      window.clearTimeout(feedback.timer);
      status.textContent = "";
    }
    function isCurrent() {
      return state.request === request && document.body.contains(button)
        && (!feedback || feedback.request === request)
        && document.getElementById(targetId) === target && readText(target) === text;
    }

    copyText(text).then(function () {
      if (!isCurrent()) return;
      button.textContent = "Copied";
      trackCopy(targetId);
      if (feedback && feedback.request === request) {
        status.textContent = "Copied.";
        feedback.timer = window.setTimeout(function () {
          if (feedback.request === request) status.textContent = "";
        }, 1800);
      }
      state.timer = window.setTimeout(function () {
        if (state.request === request && document.body.contains(button)) button.textContent = state.label;
      }, 1400);
    }).catch(function () {
      if (!isCurrent() || (feedback && feedback.request !== request)) return;
      if (status) status.textContent = "Copy did not work. Select the text and copy it manually.";
      showManualText(target);
    });
  }

  function initCopyButtons() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest(".rms-copy-button[data-copy-target]");
      if (button) handleCopy(button);
    });
    document.querySelectorAll(".rms-copy-button[data-copy-target]").forEach(function (button) {
      var targetId = button.getAttribute("data-copy-target");
      var target = document.getElementById(targetId);
      if (!targetIds.has(targetId) || !readText(target)) return;
      target.setAttribute("tabindex", "-1");
      controls.set(button, { label: button.textContent, request: 0, timer: null });
      button.hidden = false;
    });
  }

  ready(initCopyButtons);
})();
