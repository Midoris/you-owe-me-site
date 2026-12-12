(function () {
  "use strict";

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }
    callback();
  }

  ready(function () {
    var prompt = document.querySelector("[data-friend-borrow-post-copy]");
    if (!prompt || prompt.__friendBorrowTrackingInitialized) return;

    var home = document.querySelector("[data-friend-borrow-tracking-home]");
    var eyebrow = prompt.querySelector("[data-friend-borrow-post-copy-eyebrow]");
    var heading = prompt.querySelector("#friend-borrow-post-copy-title");
    var message = prompt.querySelector(".friend-borrow-post-copy__message");
    var boundary = prompt.querySelector(".friend-borrow-post-copy__boundary");
    if (!home || !eyebrow || !heading || !message || !boundary) return;

    var buttons = Array.prototype.slice.call(
      document.querySelectorAll("[data-copy-template], [data-copy-text-target]")
    );
    var defaultCopy = {
      eyebrow: "After they agree",
      heading: "Keep your repayments clear",
      message: "Once you receive the money or your friend covers the expense, record what you borrowed. Add each repayment and a reminder for your next check-in in You Owe Me."
    };
    var copyVariants = {
      "template:reply-after-yes": {
        eyebrow: "Reply copied",
        heading: "Keep your repayments clear",
        message: "Once you receive the money or your friend covers the expense, add the amount and any repayment date you agreed on. Record each payment as you make it."
      },
      "record:friend-borrow-example-record": {
        eyebrow: "Record copied",
        heading: "See what you have left to repay",
        message: "If you borrow $120 and pay back $30, record both in You Owe Me to see the $90 left and when you made the payment."
      },
      "template:need-more-time-update": {
        eyebrow: "Update copied",
        heading: "Prepare your next repayment update",
        message: "Keep the borrowed amount and actual repayments in You Owe Me. Money Conversations can draft an update from the balance and history; review it and decide what to send."
      }
    };

    function matchingButton(detail) {
      if (!detail || typeof detail.id !== "string") return null;
      if (detail.copy_type !== "template" && detail.copy_type !== "record") return null;
      var attribute = detail.copy_type === "template" ? "data-copy-template" : "data-copy-text-target";
      return buttons.find(function (button) {
        return button.getAttribute(attribute) === detail.id
          && document.contains(button)
          && button.closest(".template-card, .friend-borrow-card");
      }) || null;
    }

    function applyCopy(copy) {
      eyebrow.textContent = copy.eyebrow;
      heading.textContent = copy.heading;
      message.textContent = copy.message;
    }

    function handleSuccessfulCopy(event) {
      var detail = event && event.detail;
      var button = matchingButton(detail);
      if (!button) return;

      var variant = button.hasAttribute("data-friend-borrow-post-copy-eligible")
        ? copyVariants[detail.copy_type + ":" + detail.id] : null;
      if (variant) {
        button.closest(".template-card, .friend-borrow-card").insertAdjacentElement("afterend", prompt);
        applyCopy(variant);
      } else {
        home.appendChild(prompt);
        applyCopy(defaultCopy);
      }
    }

    prompt.__friendBorrowTrackingInitialized = true;
    window.addEventListener("youoweme:friend-borrow-money-copy", handleSuccessfulCopy);
  });
})();
