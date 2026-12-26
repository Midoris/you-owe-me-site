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
    var heading = prompt.querySelector("#friend-borrow-post-copy-title");
    var message = prompt.querySelector(".friend-borrow-post-copy__message");
    var boundary = prompt.querySelector(".friend-borrow-post-copy__boundary");
    if (!home || !heading || !message || !boundary) return;

    var buttons = Array.prototype.slice.call(
      document.querySelectorAll("[data-copy-template], [data-copy-text-target]")
    );
    var defaultCopy = {
      heading: "How much did you actually borrow?",
      message: "If you ask for $60 and Maya lends you $40, enter $40 in You Owe Me once you receive it. Set a reminder for the day you agreed on."
    };
    var copyVariants = {
      "template:reply-after-yes": {
          heading: "Remember the date you agreed on",
        message: "Once you receive the money or your friend pays the bill, enter the amount in You Owe Me. Set a reminder to repay or check in."
      },
      "record:friend-borrow-example-record": {
          heading: "How much is left?",
        message: "Borrowed $120 and paid back $30? Record both in You Owe Me to see the $90 left and when you made the payment."
      },
      "template:need-more-time-update": {
          heading: "Check the balance before you send an update",
        message: "Record what you’ve repaid in You Owe Me. Money Conversations can draft an update from that history. You decide what to send."
      }
    };

    buttons.forEach(function(button){button.addEventListener("click",function(){var card=button.closest(".template-card, .friend-borrow-card");if(card)card.classList.remove("is-copy-success");});});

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
      heading.textContent = copy.heading;
      message.textContent = copy.message;
    }

    function handleSuccessfulCopy(event) {
      var detail = event && event.detail;
      var button = matchingButton(detail);
      if (!button) return;
      button.closest(".template-card, .friend-borrow-card").classList.add("is-copy-success");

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
