/* Works menu in the top bar + in-page jumps that land on a good frame of pinned scenes. */
(() => {
  const toggle = document.querySelector('.works-toggle');
  const menu = document.getElementById('works-menu');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function setOpen(open, focus) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (open && focus) menu.querySelector('a')?.focus();
  }

  toggle.addEventListener('click', e => setOpen(menu.hidden, e.detail === 0));
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.works')) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
  });

  /* A pinned scene's top is often its empty first frame; data-at picks a point inside its scroll range. */
  function targetY(el, at) {
    const top = el.getBoundingClientRect().top + scrollY;
    if (reduce.matches || !el.classList.contains('scene')) return top;
    return top + Math.max(0, el.offsetHeight - innerHeight) * at;
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    const y = targetY(el, parseFloat(a.dataset.at || '0'));
    // Long jumps go straight there; scrubbing through every scene on the way would look like fast-forward.
    const far = Math.abs(y - scrollY) > innerHeight * 2.5;
    scrollTo({ top: y, behavior: far || reduce.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
    // Visit stats: record in-page jumps (menu, nav) as events, e.g. "jump: #aroma".
    window.goatcounter?.count?.({ path: 'jump: ' + a.getAttribute('href'), title: a.textContent.trim(), event: true });
  });

  /* Lazy images inside pinned scenes can sit outside the viewport (slid sideways, clipped) until the
     moment they animate in, so the browser would only start fetching them then. Once the cover has
     loaded, warm the rest in page order, a few at a time, so they're ready before the visitor gets there. */
  addEventListener('load', () => {
    document.documentElement.classList.add('is-loaded'); // lets late-only assets (the Persian font) start now
    const queue = [...document.querySelectorAll('img[loading="lazy"]')];
    const next = () => {
      const img = queue.shift();
      if (!img) return;
      if (img.complete && img.naturalWidth) return next();
      img.loading = 'eager';
      img.addEventListener('load', next, { once: true });
      img.addEventListener('error', next, { once: true });
    };
    for (let i = 0; i < 3; i++) next();
  }, { once: true });

  /* The fold scene's source photos live in a hidden container, so native lazy loading would never
     fetch them. Start them when the scene is within two screens, in case the queue above hasn't got there. */
  const fold = document.querySelector('.package-fold-sequence');
  if (fold && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      fold.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
    }, { rootMargin: '200% 0px' });
    io.observe(fold);
  }

  /* Opened straight on a section link (e.g. negarmeshkat.ir/#aroma): land where the menu would. */
  if (location.hash.length > 1) {
    const el = document.getElementById(location.hash.slice(1));
    const link = document.querySelector(`a[href="${CSS.escape(location.hash)}"][data-at]`);
    if (el) addEventListener('load', () => requestAnimationFrame(() => scrollTo(0, targetY(el, parseFloat(link?.dataset.at || '0')))), { once: true });
  }
})();
