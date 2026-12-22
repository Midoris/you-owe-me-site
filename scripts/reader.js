// Loaded at the end of the inner page, after its native controls.
(() => {
  const one = selector => document.querySelector(selector);
  const nav = one('#nav');
  const menu = one('button.menu');
  const outline = one('.outline');
  const progress = one('.read-progress');
  const small = matchMedia('(max-width:960px)');

  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', () => {
    toggle(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) one('#navigation a').focus({preventScroll: true});
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  function layout() {
    if (outline) outline.open = !small.matches;
    toggle(false);
  }
  layout();
  small.addEventListener('change', layout);
  document.body.classList.add('reader-ready');

  const targets = [...document.querySelectorAll('.outline a[href^="#"]')]
    .map(link => [link, document.getElementById(link.hash.slice(1))])
    .filter(([, heading]) => heading);
  let busy = false;
  let current;
  function paint() {
    busy = false;
    const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (progress) progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / range)) + ')';
    let active;
    for (const [link, heading] of targets) {
      if (heading.getBoundingClientRect().top < innerHeight * .39) active = link;
    }
    if (current === active) return;
    current?.classList.remove('here');
    current?.removeAttribute('aria-current');
    current = active;
    current?.classList.add('here');
    current?.setAttribute('aria-current', 'location');
  }
  function update() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(paint);
  }
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.body);
  paint();

  for (const button of document.querySelectorAll('.copy-msg')) {
    const label = button.getAttribute('aria-label');
    let timer;
    button.addEventListener('click', async () => {
      const message = button.parentElement.innerText.trim().replace(/^“|”$/g, '');
      try {
        await navigator.clipboard.writeText(message);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(button.parentElement);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try {
          if (!document.execCommand('copy')) return;
        } catch { return; }
        selection.removeAllRanges();
      }
      button.classList.add('copied');
      button.setAttribute('aria-label', 'Copied');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove('copied');
        button.setAttribute('aria-label', label);
      }, 1700);
    });
  }

  const currency = one('#gpc-currency');
  if (currency) {
    const unit = one('.unit');
    function syncCurrency() {
      unit.textContent = currency.value.trim() || '$';
      unit.classList.toggle('long', unit.textContent.length > 2);
    }
    currency.addEventListener('input', syncCurrency);
    document.addEventListener('click', event => {
      if (event.target.closest('[data-action]')) requestAnimationFrame(syncCurrency);
    });
    syncCurrency();
  }

  if ('IntersectionObserver' in window) {
    const motion = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle('motion-paused', !isIntersecting);
      }
    });
    document.querySelectorAll('[data-motion],.talk,.ring').forEach(node => motion.observe(node));
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) {
          target.classList.add('appear');
          reveal.unobserve(target);
        }
      }
    }, {rootMargin: '0px 0px 36px 0px'});
    document.querySelectorAll('.conversation-path,.lt-cta,.best-next-step,.example-art,.lt-finalCta,.gpc-faq-section,.copy>h2')
      .forEach(node => reveal.observe(node));
  }
})();
