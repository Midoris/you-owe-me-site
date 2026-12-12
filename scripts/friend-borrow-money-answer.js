(function () {
  var latestOperation = null;
  var buttonOperations = new WeakMap();
  var feedbackOwners = new WeakMap();
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function copyText(text, sourceButton, isCurrent) {
    try {
      var clipboard = window.navigator && window.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        return Promise.resolve(clipboard.writeText(text)).catch(function () {
          if (!isCurrent()) throw new Error("Copy request superseded");
          return copyTextFallback(text, sourceButton, isCurrent);
        });
      }
    } catch (error) {
      // A synchronous clipboard exception has the same fallback as rejection.
    }
    return copyTextFallback(text, sourceButton, isCurrent);
  }

  function copyTextFallback(text, sourceButton, isCurrent) {
    return new Promise(function (resolve, reject) {
      var textarea = null;
      var previousFocus = document.activeElement;
      try {
        if (!isCurrent()) throw new Error("Copy request superseded");
        textarea = document.createElement("textarea");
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
        var success = document.execCommand && document.execCommand("copy");
        success ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        reject(error);
      } finally {
        var restoreFocus = textarea && document.activeElement === textarea;
        if (textarea && textarea.parentNode) textarea.parentNode.removeChild(textarea);
        var target = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : sourceButton;
        if (isCurrent() && restoreFocus && target && target.isConnected !== false && typeof target.focus === "function") {
          try { target.focus({ preventScroll: true }); } catch (focusError) { target.focus(); }
        }
      }
    });
  }

  function findStatus(button) {
    var card = button.closest(".template-card, .friend-borrow-card");
    var feedback = card && card.querySelector("[data-copy-feedback]");
    if (feedback) return feedback;
    var scope = button.closest("[data-copy-scope]") || button.closest("section") || document;
    return scope.querySelector("[data-copy-status]") || document.querySelector("[data-copy-status]");
  }

  function getTemplate(templateId) {
    var card = document.querySelector('[data-template-id="' + templateId + '"]');
    var message = card ? card.querySelector(".template-card__message") : null;

    return {
      message: message,
      title: card && card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : "message",
      text: message ? message.textContent.trim() : "",
    };
  }

  function trackCopy(type, id) {
    window.dispatchEvent(new CustomEvent("youoweme:friend-borrow-money-copy", {
      detail: {
        copy_type: type,
        id: id || "unknown",
      },
    }));
  }

  function selectVisibleText(element, isCurrent) {
    if (!isCurrent() || !element || !window.getSelection || !document.createRange) return false;
    try {
      var selection = window.getSelection();
      var range = document.createRange();
      range.selectNodeContents(element);
      if (!isCurrent()) return false;
      selection.removeAllRanges();
      selection.addRange(range);
      element.scrollIntoView({ block: "nearest" });
      return true;
    } catch (error) { return false; }
  }

  function handleCopy(button, text, label, type, id, sourceElement) {
    if (!text || button.disabled) return;
    if (typeof button.__friendBorrowOriginalCopyText !== "string") button.__friendBorrowOriginalCopyText = button.textContent;
    var originalText = button.__friendBorrowOriginalCopyText;
    var previous = buttonOperations.get(button);
    if (previous) window.clearTimeout(previous.timer);
    var operation = {};
    latestOperation = operation;
    buttonOperations.set(button, operation);
    var status = findStatus(button);
    button.textContent = originalText;
    if (status) { feedbackOwners.set(status, operation); status.textContent = ""; }
    function isCurrent() { return latestOperation === operation && buttonOperations.get(button) === operation; }
    function announce(message) {
      if (status && feedbackOwners.get(status) === operation) status.textContent = message;
      operation.timer = window.setTimeout(function () {
        // An earlier click on this same button cannot reset a newer result.
        if (buttonOperations.get(button) === operation) button.textContent = originalText;
        if (status && feedbackOwners.get(status) === operation) status.textContent = "";
      }, 1800);
    }
    copyText(text, button, isCurrent).then(function () {
      if (!isCurrent()) return;
      button.textContent = "Copied";
      announce("Copied " + label + ".");
      trackCopy(type, id);
    }).catch(function () {
      if (!isCurrent()) return;
      var selected = selectVisibleText(sourceElement, isCurrent);
      if (!isCurrent()) return;
      button.textContent = selected ? "Selected" : originalText;
      announce(selected ? "Text selected. Choose Copy or use your keyboard." : "Copy did not work. Select the text and copy it manually.");
    });
  }

  ready(function () {
    document.addEventListener("click", function (event) {
      // A subsequent proposal copy/share is also a newer intent, owned by its sender.
      if (event.target.closest("[data-proposal-copy], [data-proposal-share]")) {
        latestOperation = {};
        return;
      }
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
