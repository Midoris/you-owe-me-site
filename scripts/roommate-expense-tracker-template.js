(function () {
  "use strict";

  var button = document.querySelector("[data-copy-target]");
  if (!button) return;

  var status = document.querySelector(".roommate-template-copy-status");
  var defaultLabel = "Copy summary message";
  var resetTimer = null;
  var latestAttempt = 0;

  function setFeedback(label, message, attempt) {
    if (attempt !== latestAttempt) return;
    button.textContent = label;
    if (status) status.textContent = message;
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(function () {
      if (attempt !== latestAttempt) return;
      button.textContent = defaultLabel;
      if (status) status.textContent = "";
    }, 2400);
  }

  function fallbackCopy(text) {
    var previousFocus = document.activeElement;
    var textarea = document.createElement("textarea");
    try {
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      try { textarea.focus({ preventScroll: true }); } catch (focusError) {
        try { textarea.focus(); } catch (fallbackFocusError) {}
      }
      textarea.select();
      if (!document.execCommand("copy")) throw new Error("Copy command was not accepted");
    } finally {
      var restoreFocus = document.activeElement === textarea;
      if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
      var focusTarget = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : button;
      if (restoreFocus && focusTarget.isConnected !== false && typeof focusTarget.focus === "function") {
        try { focusTarget.focus({ preventScroll: true }); } catch (focusError) {
          try { focusTarget.focus(); } catch (fallbackFocusError) {}
        }
      }
    }
  }

  function copyText(text, attempt) {
    function fallback() {
      if (attempt !== latestAttempt) return;
      fallbackCopy(text);
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        var action;
        try { action = navigator.clipboard.writeText(text); }
        catch (error) { fallback(); return Promise.resolve(); }
        return Promise.resolve(action).catch(fallback);
      }
      fallback();
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  }

  button.addEventListener("click", function () {
    var target = document.getElementById(button.getAttribute("data-copy-target"));
    if (!target) return;
    var text = target.textContent.trim();
    var attempt = ++latestAttempt;
    window.clearTimeout(resetTimer);
    button.textContent = defaultLabel;
    if (status) status.textContent = "";

    copyText(text, attempt).then(function () {
      setFeedback("Copied", "Summary message copied.", attempt);
    }).catch(function () {
      setFeedback(defaultLabel, "Copy did not work. Select the message and copy it manually.", attempt);
    });
  });
})();
