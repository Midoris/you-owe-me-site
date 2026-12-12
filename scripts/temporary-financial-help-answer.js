(function () {
  var familyAskRoot = document.querySelector("body.family-ask-page");
  if (familyAskRoot) {
    bindFamilyAskCopies(familyAskRoot);
    return;
  }
  var copyStates = new WeakMap();
  var statusOwners = new WeakMap();
  var latestInvocation = null;

  function copyState(button) {
    var state = copyStates.get(button);
    if (!state) {
      state = { originalText: button.textContent, invocation: null };
      copyStates.set(button, state);
    }
    return state;
  }

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function copyText(text, sourceButton, isCurrent) {
    var clipboard = window.navigator && window.navigator.clipboard;

    if (clipboard && typeof clipboard.writeText === "function") {
      return clipboard.writeText(text).catch(function () {
        if (!isCurrent()) throw new Error("Copy request superseded");
        return copyTextFallback(text, sourceButton);
      });
    }

    return copyTextFallback(text, sourceButton);
  }

  function copyTextFallback(text, sourceButton) {
    return new Promise(function (resolve, reject) {
      var previousFocus = document.activeElement;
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
        var success = document.execCommand && document.execCommand("copy");
        success ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        reject(error);
      } finally {
        var restoreFocus = document.activeElement === textarea;
        document.body.removeChild(textarea);
        var focusTarget = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : sourceButton;
        if (restoreFocus && focusTarget && typeof focusTarget.focus === "function") {
          try { focusTarget.focus({ preventScroll: true }); } catch (error) { focusTarget.focus(); }
        }
      }
    });
  }

  function findStatus(button) {
    var card = button.closest(".template-card, .temporary-help-card");
    var feedback = card && card.querySelector("[data-copy-feedback]");
    if (feedback) return feedback;
    var scope = button.closest("[data-copy-scope]") || button.closest("section") || document;
    return scope.querySelector("[data-copy-status]") || document.querySelector("[data-copy-status]");
  }

  function announce(button, message, invocation) {
    var status = findStatus(button);

    if (!status) return;

    status.textContent = message;
    statusOwners.set(status, invocation);
    window.setTimeout(function () {
      if (statusOwners.get(status) === invocation) status.textContent = "";
    }, 1800);
  }

  function getTemplate(templateId) {
    var card = document.querySelector('[data-template-id="' + templateId + '"]');
    var message = card ? card.querySelector(".template-card__message") : null;

    return {
      card: card,
      message: message,
      title: card && card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : "message",
      text: message ? message.textContent.trim() : "",
    };
  }

  function trackCopy(type, id) {
    window.dispatchEvent(new CustomEvent("youoweme:temporary-financial-help-copy", {
      detail: {
        copy_type: type,
        id: id || "unknown",
      },
    }));
  }

  function selectVisibleText(element) {
    if (!element || !window.getSelection || !document.createRange) return false;

    var selection = window.getSelection();
    var range = document.createRange();

    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
    element.scrollIntoView({ block: "nearest" });

    return true;
  }

  function handleCopy(button, text, label, type, id, sourceElement) {
    if (!text || button.disabled) return;

    var state = copyState(button);
    var invocation = {};
    state.invocation = invocation;
    latestInvocation = invocation;

    copyText(text, button, function () { return latestInvocation === invocation; }).then(function () {
      trackCopy(type, id);
      if (state.invocation !== invocation) return;
      button.textContent = "Copied";
      announce(button, "Copied " + label + ".", invocation);

      window.setTimeout(function () {
        if (state.invocation === invocation) button.textContent = state.originalText;
      }, 1800);
    }).catch(function () {
      if (state.invocation !== invocation || latestInvocation !== invocation) return;
      var selected = selectVisibleText(sourceElement);
      button.textContent = selected ? "Selected" : state.originalText;
      announce(button, selected ? "Text selected. Use your keyboard to copy it." : "Copy did not work. Select the text and copy it manually.", invocation);

      if (selected) {
        window.setTimeout(function () {
          if (state.invocation === invocation) button.textContent = state.originalText;
        }, 1800);
      }
    });
  }

  ready(function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy-template], [data-copy-text-target]"), copyState);
    document.addEventListener("click", function (event) {
      var templateButton = event.target.closest("[data-copy-template]");
      if (templateButton) {
        var templateId = templateButton.getAttribute("data-copy-template");
        var template = getTemplate(templateId);
        handleCopy(templateButton, template.text, template.title, "template", templateId, template.message);
        return;
      }

      var targetButton = event.target.closest("[data-copy-text-target]");
      if (targetButton) {
        var targetId = targetButton.getAttribute("data-copy-text-target");
        var target = document.getElementById(targetId);
        handleCopy(targetButton, target ? target.textContent.trim() : "", "record", "record", targetId, target);
      }
    });
  });
  // This opt-in keeps the sibling support guide on its original interaction path.
  function bindFamilyAskCopies(scope) {
    "use strict";
    var states = new WeakMap();
    var owners = new WeakMap();
    var latest = null;
    var lastSuccess = null;

    function stateFor(button) {
      var state = states.get(button);
      if (!state) {
        state = { label: button.textContent, operation: null, timer: null };
        states.set(button, state);
      }
      return state;
    }

    function current(operation) {
      return latest === operation && stateFor(operation.button).operation === operation;
    }

    function feedbackFor(button) {
      var card = button.closest(".template-card, .temporary-help-card");
      var feedback = card && card.querySelector("[data-copy-feedback]");
      if (feedback) return feedback;
      var section = button.closest("[data-copy-scope]") || button.closest("section") || scope;
      return section.querySelector("[data-copy-status]") || scope.querySelector("[data-copy-status]");
    }

    function announceCurrent(operation, message) {
      if (!current(operation) || !operation.status) return;
      owners.set(operation.status, operation);
      operation.status.textContent = message;
      window.setTimeout(function () {
        if (owners.get(operation.status) === operation) operation.status.textContent = "";
      }, 1800);
    }

    function releasePending(operation) {
      if (!operation || !operation.pending || stateFor(operation.button).operation !== operation) return;
      var state = stateFor(operation.button);
      window.clearTimeout(state.timer);
      operation.pending = false;
      state.operation = null;
      operation.button.removeAttribute("aria-busy");
      operation.button.textContent = state.label;
      if (operation.status && owners.get(operation.status) === operation) {
        owners.delete(operation.status);
        operation.status.textContent = "";
      }
    }

    function fallback(text, operation) {
      if (!current(operation)) return false;
      var previousFocus = document.activeElement;
      var textarea = document.createElement("textarea");
      try {
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        if (typeof textarea.setSelectionRange === "function") textarea.setSelectionRange(0, text.length);
        return current(operation) && Boolean(document.execCommand && document.execCommand("copy"));
      } catch (error) {
        return false;
      } finally {
        var restoreFocus = document.activeElement === textarea;
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
        var target = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : operation.button;
        if (current(operation) && restoreFocus && target && target.isConnected !== false && typeof target.focus === "function") {
          try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
        }
      }
    }

    async function copyCurrent(text, operation) {
      try {
        var clipboard = window.navigator && window.navigator.clipboard;
        if (clipboard && typeof clipboard.writeText === "function") {
          await clipboard.writeText(text);
          return current(operation);
        }
      } catch (error) {
        // Use the plain-text fallback only for the still-current request.
      }
      return current(operation) && fallback(text, operation);
    }

    function selectCurrent(source, operation) {
      if (!current(operation) || !source || !window.getSelection || !document.createRange) return false;
      try {
        var selection = window.getSelection();
        if (!selection || typeof selection.toString !== "function") return false;
        var range = document.createRange();
        range.selectNodeContents(source);
        selection.removeAllRanges();
        selection.addRange(range);
        if (!current(operation) || selection.toString().trim() !== source.textContent.trim()) return false;
        source.scrollIntoView({ block: "nearest" });
        return true;
      } catch (error) {
        return false;
      }
    }

    ready(function () {
      Array.prototype.forEach.call(scope.querySelectorAll("[data-copy-template], [data-copy-text-target]"), stateFor);
      scope.addEventListener("click", async function (event) {
        var button = event.target.closest("[data-copy-template], [data-copy-text-target]");
        if (!button || !scope.contains(button) || button.disabled) return;
        var state = stateFor(button);
        if (state.operation && state.operation.pending) return;
        var templateId = button.getAttribute("data-copy-template");
        var targetId = button.getAttribute("data-copy-text-target");
        var card = templateId && scope.querySelector('[data-template-id="' + templateId + '"]');
        var source = templateId ? card && card.querySelector(".template-card__message") : targetId && document.getElementById(targetId);
        var text = source ? source.textContent.trim() : "";
        if (!text) return;
        var title = card && card.querySelector("h2, h3");
        var label = templateId ? title ? title.textContent.trim() : "message" : "record";
        releasePending(latest);
        var operation = { button: button, status: feedbackFor(button), pending: true };
        state.operation = operation;
        latest = operation;
        window.clearTimeout(state.timer);
        button.setAttribute("aria-busy", "true");
        button.textContent = "Copying…";
        if (operation.status) {
          owners.set(operation.status, operation);
          operation.status.textContent = "";
        }
        try {
          var copied = await copyCurrent(text, operation);
          if (!current(operation)) return;
          if (copied) {
            if (lastSuccess && lastSuccess !== operation) {
              if (lastSuccess.status && owners.get(lastSuccess.status) === lastSuccess) lastSuccess.status.textContent = "";
              var previousState = stateFor(lastSuccess.button);
              if (previousState.operation === lastSuccess && !lastSuccess.pending) {
                window.clearTimeout(previousState.timer);
                lastSuccess.button.textContent = previousState.label;
              }
            }
            lastSuccess = operation;
            button.textContent = "Copied";
            announceCurrent(operation, templateId === "ask-dad-groceries-example" ? "Text copied." : "Copied " + label + ".");
            window.dispatchEvent(new CustomEvent("youoweme:temporary-financial-help-copy", {
              detail: { copy_type: templateId ? "template" : "record", id: templateId || targetId || "unknown" },
            }));
          } else {
            var selected = selectCurrent(source, operation);
            if (!current(operation)) return;
            button.textContent = selected ? "Selected" : state.label;
            announceCurrent(operation, selected ? "Text selected. Choose Copy or use your keyboard." : "Copy did not work. Select the text and copy it manually.");
          }
        } finally {
          if (state.operation === operation) {
            operation.pending = false;
            button.removeAttribute("aria-busy");
            state.timer = window.setTimeout(function () {
              if (state.operation === operation) button.textContent = state.label;
            }, 1800);
          }
        }
      });
    });
  }
})();
