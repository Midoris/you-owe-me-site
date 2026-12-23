/* Progressive presentation: generated local links remain immediately usable without JS. */
(() => {
  for (const nav of document.querySelectorAll('article > nav.site-locale-section, article > nav.site-spanish-section')) {
    const label = nav.getAttribute('aria-label');
    if (!label || nav.querySelectorAll('a').length < 4) continue;
    const disclosure = document.createElement('details');
    disclosure.className = 'site-locale-disclosure';
    const summary = document.createElement('summary');
    summary.textContent = label;
    nav.before(disclosure);
    disclosure.append(summary, nav);
  }
})();
