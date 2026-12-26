(function () {
  "use strict";

  var targetPage = "blog_how_to_remind_someone_they_owe_you_money_politely";

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function cardShowsPostCopyPrompt(card) {
    return Boolean(card && card.hasAttribute("data-post-copy-app-eligible"));
  }

  ready(function () {
    var postCopyPrompt = document.querySelector("[data-post-copy-app-prompt]");
    if (!postCopyPrompt) return;

    var promptHome = document.querySelector("[data-reminder-tracking-home]");
    var message = postCopyPrompt.querySelector(".polite-reminder-post-copy__message");
    if (!promptHome) return;

    var cards = Array.prototype.slice.call(document.querySelectorAll(".template-card[data-template-id]"));
    var defaultMessage = "Enter what’s owed in You Owe Me. Record each payment and set a private reminder to check the balance before you text again.";
    var heroMessage = "Enter the $45 in You Owe Me and set a private reminder for Friday. If Alex pays $20, record it and you’ll see $25 left.";
    var partialMessage = "Enter the $45 for dinner and the $20 payment in You Owe Me. You’ll see the $25 left the next time you check.";

    cards.forEach(function (card) {
      var button = card.querySelector("[data-copy-template]");
      if (button) button.addEventListener("click", function () {
        // The shared copier writes its own error when both clipboard paths fail.
        // Clear success styling before it runs so that error remains visible.
        card.classList.remove("is-copy-success");
      }, true);
    });

    function handleSuccessfulCopy(event) {
      var detail = event && event.detail ? event.detail : {};
      if (detail.page !== targetPage) return;

      var card = cards.find(function (item) {
        return item.getAttribute("data-template-id") === detail.template_id;
      });

      if (!card) return;
      var button = card.querySelector("[data-copy-template]");
      if (!button || button.getAttribute("data-copy-template") !== detail.template_id) return;
      card.classList.add("is-copy-success");

      if (!cardShowsPostCopyPrompt(card)) {
        // Gift/help examples are not debts. Restore the independent tracking
        // explanation instead of attaching it to a non-repayment message.
        promptHome.appendChild(postCopyPrompt);
        if (message) message.textContent = defaultMessage;
        return;
      }

      card.insertAdjacentElement("afterend", postCopyPrompt);
      if (message) message.textContent = detail.template_id === "polite-clear-reminder" ? heroMessage :
        detail.template_id === "partial-repayment-reminder" ? partialMessage : defaultMessage;
    }

    window.addEventListener("youoweme:tool-template-copy", handleSuccessfulCopy);
  });
})();
