/* Page-only success presentation. The original copier owns text, events,
   announcements, timing, fallback and manual selection. */
(function () {
  function ready(callback) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  }
  ready(function () {
    var root = document.querySelector("body.family-ask-page");
    if (!root) return;
    var cards = Array.prototype.slice.call(root.querySelectorAll(".template-card[data-template-id], .temporary-help-card"));
    root.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy-template], [data-copy-text-target]");
      var card = button && root.contains(button) && button.closest(".template-card, .temporary-help-card");
      if (card) card.classList.remove("is-copy-success");
    }, true);
    window.addEventListener("youoweme:temporary-financial-help-copy", function (event) {
      var detail = event && event.detail;
      if (!detail || (detail.copy_type !== "template" && detail.copy_type !== "record")) return;
      var card = cards.find(function (item) {
        if (detail.copy_type === "template") return item.getAttribute("data-template-id") === detail.id;
        var button = item.querySelector("[data-copy-text-target]");
        return button && button.getAttribute("data-copy-text-target") === detail.id;
      });
      if (card) card.classList.add("is-copy-success");
    });
  });
})();
