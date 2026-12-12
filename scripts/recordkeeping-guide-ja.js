// Japanese recordkeeping guide only. Clipboard text never enters event metadata.
(function () {
  "use strict";
  if (document.documentElement.lang !== "ja") return;
  var root = document.querySelector("body.money-owed-record-page");
  if (!root) return;
  var status = root.querySelector("[data-copy-status]");
  if (!status) return;
  var pending = new WeakSet();
  var timers = new WeakMap();
  var jobs = new WeakMap();
  var successfulButton = null;
  var successfulLabel = null;
  var sequence = 0;

  function legacyCopy(text, button) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      return Boolean(document.execCommand && document.execCommand("copy"));
    } catch (error) {
      return false;
    } finally {
      textarea.parentNode.removeChild(textarea);
      button.focus({ preventScroll: true });
    }
  }

  async function copy(text, button, current) {
    try {
      var clipboard = navigator.clipboard;
      if (window.isSecureContext && clipboard && typeof clipboard.writeText === "function") {
        await clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // A denied or synchronously throwing Clipboard API retains the textarea path.
    }
    if (!current()) return null;
    return legacyCopy(text, button);
  }

  function selectText(source) {
    try {
      var selection = window.getSelection();
      var range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      return selection.toString() === source.textContent.trim();
    } catch (error) {
      return false;
    }
  }

  function showStatus(button) {
    button.insertAdjacentElement("afterend", status);
    status.textContent = "";
  }

  root.querySelectorAll("[data-copy-template]").forEach(function (button) {
    var card = button.closest(".template-card");
    var source = card && card.querySelector(".template-card__message");
    if (!card || !source) return;
    var label = button.textContent;
    button.hidden = false;
    button.addEventListener("click", async function () {
      if (pending.has(button)) return;
      var job = ++sequence;
      jobs.set(button, job);
      if (successfulButton && successfulButton !== button) successfulButton.textContent = successfulLabel;
      successfulButton = null;
      successfulLabel = null;
      var current = function () { return job === sequence; };
      window.clearTimeout(timers.get(button));
      pending.add(button);
      button.setAttribute("aria-busy", "true");
      button.textContent = "コピーしています…";
      try {
        showStatus(button);
        var copied = await copy((source.getAttribute("data-template") || source.textContent).trim(), button, current);
        if (!current()) { button.textContent = label; return; }
        if (copied) {
          button.textContent = "コピーしました";
          successfulButton = button;
          successfulLabel = label;
          var heading = card.querySelector("h3");
          status.textContent = "「" + (heading ? heading.textContent : "文面") + "」をコピーしました。";
          var page = card.closest("[data-copy-page]");
          window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy", { detail: {
            page: page ? page.getAttribute("data-copy-page") : "money_owed_record",
            template_id: card.getAttribute("data-template-id"),
            tone: card.getAttribute("data-tone"),
            category: card.getAttribute("data-category"),
          } }));
          timers.set(button, window.setTimeout(function () {
            if (jobs.get(button) !== job) return;
            button.textContent = label;
            if (current()) status.textContent = "";
            if (successfulButton === button) { successfulButton = null; successfulLabel = null; }
          }, 1800));
        } else {
          button.textContent = label;
          status.textContent = selectText(source)
            ? "自動でコピーできないため、本文を選択しました。端末のコピー操作を使ってください。"
            : "コピーできませんでした。本文を選択して、手動でコピーしてください。";
        }
      } finally {
        pending.delete(button);
        button.removeAttribute("aria-busy");
      }
    });
  });
})();
