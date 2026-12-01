(function () {
  var placeholderSelectors = [
    "[partial amount paid]",
    "[remaining amount]",
    "[what it was for]",
    "[amount]",
    "[Name]",
    "[date]",
  ];
  var latestOperation = null;
  var feedbackOwners = new WeakMap();

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function getReplacementValues(inputs) {
    var values = {};

    inputs.forEach(function (input) {
      var placeholder = input.getAttribute("data-placeholder");
      var value = input.value.trim();
      values[placeholder] = value || placeholder;
    });

    return values;
  }

  function renderTemplate(template, values) {
    var output = template;

    placeholderSelectors.forEach(function (placeholder) {
      output = output.split(placeholder).join(values[placeholder] || placeholder);
    });

    return output;
  }

  function updateMessages(inputs, messages) {
    var values = getReplacementValues(inputs);

    messages.forEach(function (message) {
      var template = message.getAttribute("data-template") || "";
      message.textContent = renderTemplate(template, values);
    });
  }

  function copyTextWithTextarea(text, sourceButton, isCurrent) {
    return new Promise(function (resolve, reject) {
      if (!isCurrent()) { reject(new Error("Copy request superseded")); return; }
      var previousFocus = document.activeElement;
      var textarea = document.createElement("textarea");
      try {
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        var success = document.execCommand("copy");
        success ? resolve() : reject(new Error("Copy command failed"));
      } catch (error) {
        reject(error);
      } finally {
        var restoreFocus = document.activeElement === textarea;
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
        var focusTarget = previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : sourceButton;
        if (restoreFocus && focusTarget && focusTarget.isConnected !== false && typeof focusTarget.focus === "function") {
          try { focusTarget.focus({ preventScroll: true }); } catch (focusError) { focusTarget.focus(); }
        }
      }
    });
  }

  function copyText(text, sourceButton, isCurrent) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        if (!isCurrent()) throw new Error("Copy request superseded");
        return copyTextWithTextarea(text, sourceButton, isCurrent);
      });
    }

    return copyTextWithTextarea(text, sourceButton, isCurrent);
  }

  function getCopyPage(card) {
    var source = card.closest("[data-copy-page]");
    return source ? source.getAttribute("data-copy-page") || "repayment_reminder_text_examples" : "repayment_reminder_text_examples";
  }

  function trackTemplateCopy(card) {
    window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy", {
      detail: {
        page: getCopyPage(card),
        template_id: card.getAttribute("data-template-id") || "unknown",
        tone: card.getAttribute("data-tone") || "unknown",
        category: card.getAttribute("data-category") || "unknown",
      },
    }));
  }

  function initCopyButtons(cards, status) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-copy-template]"));

    buttons.forEach(function (button) {
      var originalText = button.textContent;
      var buttonOperation = null;
      var resetTimer = null;
      button.addEventListener("click", function () {
        var templateId = button.getAttribute("data-copy-template");
        var card = cards.find(function (item) {
          return item.getAttribute("data-template-id") === templateId;
        });
        var message = card ? card.querySelector(".template-card__message") : null;

        if (!message) return;

        var feedback = card.querySelector("[data-copy-feedback]") || status;
        var textToCopy = message.textContent.trim();
        var operation = {};
        latestOperation = operation;
        buttonOperation = operation;
        window.clearTimeout(resetTimer);
        button.textContent = originalText;
        if (feedback) {
          feedbackOwners.set(feedback, operation);
          feedback.textContent = "";
        }
        function isCurrent() { return latestOperation === operation && buttonOperation === operation; }

        copyText(textToCopy, button, isCurrent).then(function () {
          if (!isCurrent()) return;
          button.textContent = "Copied";
          if (feedback && feedbackOwners.get(feedback) === operation) feedback.textContent = "Copied " + (card.querySelector("h3") ? card.querySelector("h3").textContent : "message") + ".";
          trackTemplateCopy(card);

          resetTimer = window.setTimeout(function () {
            if (buttonOperation === operation) button.textContent = originalText;
            if (feedback && feedbackOwners.get(feedback) === operation) feedback.textContent = "";
          }, 1800);
        }).catch(function () {
          if (!isCurrent()) return;
          button.textContent = originalText;
          if (feedback && feedbackOwners.get(feedback) === operation) feedback.textContent = "Copy did not work. Select the message text and copy it manually.";
        });
      });
    });
  }

  function setFilter(filter, cards, buttons, count) {
    var visible = 0;

    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-filter") === filter ? "true" : "false");
    });

    cards.forEach(function (card) {
      var filters = (card.getAttribute("data-filters") || "").split(/\s+/);
      var matches = filter === "all" || filters.indexOf(filter) !== -1;
      card.classList.toggle("is-hidden", !matches);
      if (matches) visible += 1;
    });

    if (count) {
      count.textContent = "Showing " + visible + " example" + (visible === 1 ? "" : "s");
    }
  }

  function initFilters(cards) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var count = document.querySelector("[data-filter-count]");

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        setFilter(button.getAttribute("data-filter"), cards, buttons, count);
      });
    });

    setFilter("all", cards, buttons, count);
  }

  ready(function () {
    var inputs = Array.prototype.slice.call(document.querySelectorAll(".repayment-customizer input"));
    var messages = Array.prototype.slice.call(document.querySelectorAll(".template-card__message"));
    var cards = Array.prototype.slice.call(document.querySelectorAll(".template-card"));
    var status = document.querySelector("[data-copy-status]");

    inputs.forEach(function (input) {
      input.addEventListener("input", function () {
        updateMessages(inputs, messages);
      });
    });

    updateMessages(inputs, messages);
    initFilters(cards);
    initCopyButtons(cards, status);
  });
})();
