(function () {
  "use strict";

  const group = document.querySelector(".find-filters");
  const buttons = Array.from(document.querySelectorAll("[data-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-find-card]"));
  const count = document.querySelector(".find-filter-count");
  if (!group || !count || !buttons.length || !cards.length) return;

  const availableFilters = new Set(buttons.map((button) => button.getAttribute("data-filter")));

  function setFilter(filter) {
    if (!availableFilters.has(filter)) return;
    let visible = 0;
    cards.forEach((card) => {
      const filters = (card.getAttribute("data-filters") || "").split(/\s+/);
      const shouldShow = filter === "all" || filters.includes(filter);
      card.classList.toggle("is-hidden", !shouldShow);
      if (shouldShow) visible += 1;
    });
    buttons.forEach((button) => {
      const active = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    count.textContent = filter === "all"
      ? `Showing all ${cards.length} resources.`
      : `Showing ${visible} matching ${visible === 1 ? "resource" : "resources"}.`;
  }

  // Keep the static resources usable if setup stops before every handler attaches.
  buttons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.getAttribute("data-filter")));
  });
  setFilter("all");
  group.hidden = false;
  count.hidden = false;
})();
