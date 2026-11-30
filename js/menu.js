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

  /* Rolling preload: keep the images of the section on screen and the next AHEAD sections loading,
     and move that window forward as the visitor scrolls. Images further down wait until they're near.
     (Native lazy loading alone isn't enough here: images in pinned scenes can sit off to the side or
     in hidden containers until the moment they animate in.) */
  const AHEAD = 3;
  const sections = [...document.querySelectorAll('main > section')];
  const started = new Set();
  function preloadAhead() {
    const mid = scrollY + innerHeight / 2;
    let i = sections.findIndex(s => s.offsetTop + s.offsetHeight > mid);
    if (i < 0) i = sections.length - 1;
    // Only the window around where the visitor is: a jump from the menu doesn't load everything it skipped.
    for (let k = i; k <= Math.min(sections.length - 1, i + AHEAD); k++) {
      if (started.has(k)) continue;
      started.add(k);
      const sec = sections[k];
      sec.classList.add('is-near'); // CSS backgrounds (the pattern sheet) key off this
      sec.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
      sec.querySelectorAll('img[data-src]').forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    }
  }
  addEventListener('load', () => {
    document.documentElement.classList.add('is-loaded'); // lets late-only assets (the Persian font) start now
    preloadAhead();
    let queued = false;
    addEventListener('scroll', () => {
      if (queued || started.size === sections.length) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; preloadAhead(); });
    }, { passive: true });
  }, { once: true });

  /* Opened straight on a section link (e.g. negarmeshkat.ir/#aroma): land where the menu would. */
  if (location.hash.length > 1) {
    const el = document.getElementById(location.hash.slice(1));
    const link = document.querySelector(`a[href="${CSS.escape(location.hash)}"][data-at]`);
    if (el) addEventListener('load', () => requestAnimationFrame(() => scrollTo(0, targetY(el, parseFloat(link?.dataset.at || '0')))), { once: true });
  }
})();
