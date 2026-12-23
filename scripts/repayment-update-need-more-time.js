(function () {
  var copyStates = new WeakMap();
  var statusOwners = new WeakMap();
  var selectionOwner = null;
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function copyText(text, canFallback) {
    function fallback() {
      if (canFallback && !canFallback()) return Promise.reject(new Error("Copy operation superseded"));
      return legacyCopyText(text);
    }

    try {
      var clipboard = navigator.clipboard;
      if (clipboard && window.isSecureContext && typeof clipboard.writeText === "function") {
        return clipboard.writeText(text).catch(function () {
          return fallback();
        });
      }
    } catch (error) {
      return fallback();
    }

    return fallback();
  }

  function legacyCopyText(text) {
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);

      try {
        var success = document.execCommand("copy");
        document.body.removeChild(textarea);
        success ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        document.body.removeChild(textarea);
        reject(error);
      }
    });
  }

  function findStatus(button) {
    var scope = button.closest("[data-copy-scope]") || button.closest("section") || document;
    return scope.querySelector("[data-copy-status]") || document.querySelector("[data-copy-status]");
  }

  function announce(button, message, operation) {
    var status = findStatus(button);
    if (!status || statusOwners.get(status) !== operation) return;

    status.textContent = message;
    window.setTimeout(function () {
      if (statusOwners.get(status) !== operation) return;
      status.textContent = "";
    }, 1800);
  }

  function getTemplateText(templateId) {
    var card = document.querySelector('[data-template-id="' + templateId + '"]');
    var message = card ? card.querySelector(".template-card__message") : null;
    return {
      text: message ? message.textContent.trim() : "",
      title: card && card.querySelector("h3") ? card.querySelector("h3").textContent.trim() : "message",
    };
  }

  function selectTextInTextarea(text) {
    if (!text) return false;

    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.opacity = "0";
    textarea.style.zIndex = "-1";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    window.setTimeout(function () {
      if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
    }, 6000);

    return true;
  }

  function selectTemplateText(button, text) {
    var templateId = button.getAttribute("data-copy-template");
    var card = document.querySelector('[data-template-id="' + templateId + '"]');
    var message = card ? card.querySelector(".template-card__message") : null;
    var selection = window.getSelection && window.getSelection();

    if (!message || !selection || !document.createRange) return selectTextInTextarea(text);

    var range = document.createRange();
    range.selectNodeContents(message);
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  }

  function trackCopy(type, id) {
    window.dispatchEvent(new CustomEvent("youoweme:repayment-update-copy", {
      detail: {
        page: "repayment_update_need_more_time",
        copy_type: type,
        id: id || "unknown",
      },
    }));
  }

  function handleCopy(button, text, label, type, id) {
    if (!text || button.disabled) return;

    var previous = copyStates.get(button);
    var originalText = previous ? previous.originalText : button.textContent;
    var operation = { originalText: originalText };
    copyStates.set(button, operation);
    selectionOwner = operation;
    var status = findStatus(button);
    if (status) {
      statusOwners.set(status, operation);
      status.textContent = "";
    }
    button.textContent = originalText;
    function isCurrent() {
      return copyStates.get(button) === operation;
    }
    function canSelect() {
      return isCurrent() && selectionOwner === operation;
    }

    copyText(text, canSelect).then(function () {
      trackCopy(type, id);
      if (!isCurrent()) return;
      button.textContent = "Copied";
      announce(button, "Copied " + label + ".", operation);

      window.setTimeout(function () {
        if (copyStates.get(button) !== operation) return;
        button.textContent = originalText;
      }, 1800);
    }).catch(function () {
      if (!isCurrent()) return;
      var selected = canSelect() ? selectTemplateText(button, text) : false;
      announce(button, selected ? "Text selected. Use your keyboard to copy it." : "Copy did not work. Select the text and copy it manually.", operation);
    });
  }

  function initCopyButtons() {
    document.addEventListener("click", function (event) {
      var templateButton = event.target.closest("[data-copy-template]");
      if (!templateButton) return;

      var templateId = templateButton.getAttribute("data-copy-template");
      var template = getTemplateText(templateId);
      handleCopy(templateButton, template.text, template.title, "template", templateId);
    });
  }

  ready(initCopyButtons);
}());
