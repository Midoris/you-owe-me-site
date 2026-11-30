(function () {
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
})();
