(function () {
  "use strict";

  var revision = 0;
  var movementRevision = 0;
  function userMoved() { movementRevision++; }
  document.addEventListener("wheel", userMoved, { passive: true });
  document.addEventListener("touchmove", userMoved, { passive: true });
  document.addEventListener("keydown", userMoved);
  window.addEventListener("scroll", userMoved, { passive: true });
  var states = {
    record: { revision: 0, timer: null },
    migration: { revision: 0, timer: null }
  };

  function copyWithFallback(text, isCurrent, canFallback) {
    try {
      var clipboard = navigator.clipboard;
      if (clipboard && window.isSecureContext && typeof clipboard.writeText === "function") {
        return Promise.resolve(clipboard.writeText(text)).catch(function () {
          if (isCurrent()) return legacyCopy(text, canFallback);
        });
      }
    } catch (error) {
      return legacyCopy(text, canFallback);
    }
    return legacyCopy(text, canFallback);
  }

  function legacyCopy(text, canFallback) {
    return new Promise(function (resolve, reject) {
      if (!canFallback()) { reject(new Error("Copy request is no longer active.")); return; }
      var active = document.activeElement;
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "0";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      try {
        if (typeof textarea.focus === "function") textarea.focus({ preventScroll: true });
        textarea.select();
        if (document.execCommand("copy")) resolve();
        else reject(new Error("Copy command failed."));
      } catch (error) {
        reject(error);
      } finally {
        var ownsFocus = document.activeElement === textarea;
        textarea.remove();
        if (ownsFocus && active && typeof active.focus === "function") active.focus({ preventScroll: true });
      }
    });
  }

  function updateStatus(button, kind, message) {
    var scope = button.closest(".plg-hero, .plg-template-card") || document;
    var status = scope.querySelector('[data-copy-status="' + kind + '"]');
    if (status) status.textContent = message;
    return status;
  }

  function clearStatuses(kind) {
    document.querySelectorAll('[data-copy-status="' + kind + '"]').forEach(function (status) {
      status.textContent = "";
    });
  }

  function restoreButtons(kind) {
    document.querySelectorAll('[data-copy-target]').forEach(function (button) {
      var target = button.getAttribute("data-copy-target");
      var targetKind = target === "migration-note" ? "migration" : "record";
      if (targetKind === kind && button.textContent !== button.getAttribute("data-copy-label")) {
        button.textContent = button.getAttribute("data-copy-label");
      }
    });
  }

  function handleCopy(button) {
    var targetId = button.getAttribute("data-copy-target");
    var target = document.getElementById(targetId);
    var kind = targetId === "migration-note" ? "migration" : "record";
    var successLabel = kind === "migration" ? "Note copied" : "Record copied";
    var successMessage = kind === "migration" ? "Existing-loan migration note copied." : "Personal loan record copied.";
    var failureMessage = kind === "migration" ? "Couldn’t copy automatically. Select and copy the note above." : "Couldn’t copy automatically. Select and copy the template below.";
    if (!target) return;

    var request = ++revision;
    var movement = movementRevision;
    var revealUntil = Date.now() + 900;
    var state = states[kind];
    state.revision = request;
    window.clearTimeout(state.timer);
    restoreButtons(kind);
    clearStatuses(kind);
    function isCurrent() { return revision === request && state.revision === request; }

    function canFallback() { return isCurrent() && movementRevision === movement; }
    function showFeedback(message) {
      var status = updateStatus(button, kind, message);
      if (!status || typeof status.getBoundingClientRect !== "function" || typeof window.requestAnimationFrame !== "function") return;
      window.requestAnimationFrame(function () {
        if (!isCurrent() || movementRevision !== movement || Date.now() > revealUntil) return;
        var rect = status.getBoundingClientRect();
        var height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        var distance = rect.bottom > height - 16 ? rect.bottom - height + 16 : rect.top < 16 ? rect.top - 16 : 0;
        if (distance) window.scrollBy({ top: distance, behavior: "instant" });
      });
    }

    copyWithFallback(target.textContent.trim(), isCurrent, canFallback).then(function () {
      if (!isCurrent()) return;
      document.querySelectorAll('[data-copy-target="' + targetId + '"]').forEach(function (copyButton) {
        if (copyButton.textContent !== successLabel) copyButton.textContent = successLabel;
      });
      showFeedback(successMessage);
      state.timer = window.setTimeout(function () {
        if (state.revision !== request) return;
        restoreButtons(kind);
        clearStatuses(kind);
      }, 2200);
    }).catch(function () {
      if (!isCurrent()) return;
      restoreButtons(kind);
      showFeedback(failureMessage);
    });
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy-target]");
    if (button) handleCopy(button);
  });
  document.body.classList.add("plg-copy-ready");
}());
