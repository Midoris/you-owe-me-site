/* Position the original global feedback beside its last copy control.
   The template controller owns copying, status text, timing and analytics. */
(function () {
  "use strict";
  var page = document.querySelector("body.reader-reminder-examples");
  if (!page) return;
  var grid = page.querySelector("[data-template-grid]");
  if (!grid || !page.querySelector("[data-copy-status]")) return;
  grid.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-copy-template]");
    if (!button || !grid.contains(button)) return;
    var previous = grid.querySelector("[data-reader-copy-source]");
    if (previous && previous !== button) previous.removeAttribute("data-reader-copy-source");
    button.setAttribute("data-reader-copy-source", "");
  }, true);
}());
