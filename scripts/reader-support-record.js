/* Position the original single live status at its last Copy control.
   The original controller owns clipboard operations, wording and events. */
(function () {
  "use strict";
  var page = document.querySelector("body.reader-support-record");
  if (!page) return;
  var stack = page.querySelector(".tsr-output-stack");
  if (!stack || !page.querySelector("[data-copy-status]")) return;
  window.addEventListener("youoweme:temporary-support-record-tool-event", function (event) {
    if (!event.detail || event.detail.eventName !== "temporary_support_record_complete") return;
    if (!window.matchMedia("(min-width: 1121px)").matches) return;
    var results = page.querySelector(".tsr-results");
    var heading = page.querySelector("#support-results-title");
    var firstRecord = page.querySelector("[data-output-record]");
    if (!results || !heading || !firstRecord) return;
    var top = results.getBoundingClientRect().top;
    var headingBottom = heading.getBoundingClientRect().bottom;
    var firstRect = firstRecord.getBoundingClientRect();
    var firstStyle = window.getComputedStyle(firstRecord);
    var firstLine = parseFloat(firstStyle.lineHeight) || 28;
    var padding = (parseFloat(firstStyle.paddingTop) || 0) + (parseFloat(firstStyle.paddingBottom) || 0);
    var requiredHeight = Math.min(firstRect.height, firstLine * 3 + padding);
    if (top >= 0 && headingBottom <= window.innerHeight && firstRect.top >= 0 && firstRect.top + requiredHeight <= window.innerHeight) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
  });
  stack.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-copy-target]");
    if (!button || !stack.contains(button)) return;
    var previous = stack.querySelector("[data-reader-copy-source]");
    if (previous && previous !== button) previous.removeAttribute("data-reader-copy-source");
    button.setAttribute("data-reader-copy-source", "");
  }, true);
}());
