/* Scroll engine
   - Native scrolling; each [data-scene] gets a smoothed progress 0→1 while its stage is pinned.
   - Every layout read happens in measure(); the frame loop only does math + style writes.
   - [data-flow] elements in normal flow get their own progress from their position. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const M = {
    clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    seg: (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))),
    out: t => 1 - Math.pow(1 - t, 3),
    outQuart: t => 1 - Math.pow(1 - t, 4),
    inOut: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    inn: t => t * t * t,
    smooth: t => t * t * (3 - 2 * t),
    back: t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    mixColor(a, b, t) {
      const pa = a.match(/\w\w/g).map(h => parseInt(h, 16));
      const pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
      return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
    },
  };

  /* Untransformed box of an element relative to a container (both measured as laid out). */
  function box(el, container) {
    const r = el.getBoundingClientRect();
    const c = container ? container.getBoundingClientRect() : { left: 0, top: 0 };
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height, cx: r.left - c.left + r.width / 2, cy: r.top - c.top + r.height / 2 };
  }

  /* Write only what changed. */
  function css(el, prop, value) {
    const cache = el.__css || (el.__css = {});
    if (cache[prop] === value) return;
    cache[prop] = value;
    if (prop.startsWith('--')) el.style.setProperty(prop, value);
    else el.style[prop] = value;
  }
  const r4 = v => Math.round(v * 10000) / 10000;
  const r2 = v => Math.round(v * 100) / 100;
  /* move(el, x, y, scale, rotate, opacity) using individual transform properties */
  function move(el, x = 0, y = 0, s = 1, rot = 0, o) {
    css(el, 'translate', `${r2(x)}px ${r2(y)}px`);
    css(el, 'scale', `${r4(s)}`);
    css(el, 'rotate', `${r2(rot)}deg`);
    if (o !== undefined) css(el, 'opacity', `${r4(o)}`);
  }
  function clearMove(el) {
    for (const p of ['translate', 'scale', 'rotate']) { el.style[p] = ''; if (el.__css) delete el.__css[p]; }
  }

  const registry = {};
  const scenes = [];
  const flows = [];
  let vw = innerWidth, vh = innerHeight;
  let raf = 0, last = 0;
  let dirty = true;

  function define(name, impl) { registry[name] = impl; }

  function measure() {
    vw = innerWidth; vh = innerHeight;
    const y = scrollY;
    root.classList.toggle('is-portrait', vw / vh <= .8);
    root.classList.toggle('is-ultra', vw / vh >= 2);
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + y;
      s.height = s.el.offsetHeight;
      s.len = Math.max(1, s.height - vh);
      s.impl.measure?.(s, { vw, vh });
    }
    for (const f of flows) {
      const r = f.el.getBoundingClientRect();
      f.top = r.top + y - (f.offset || 0);
      f.height = r.height;
    }
    docMax = Math.max(1, root.scrollHeight - vh);
    for (const s of scenes) s.force = true;
    dirty = true;
  }
  let docMax = 1;

  const bar = document.querySelector('.bar');
  const sections = [...document.querySelectorAll('main > section')];
  let toneCache = [];
  function measureTones() {
    toneCache = sections.map(el => ({ el, top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight, tone: el.dataset.tone || 'dark', block: el.classList.contains('block') }));
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now));
    last = now;
    const y = scrollY;
    const k = reduce.matches ? 1 : 1 - Math.exp(-dt / 70); // smoothing amount per frame
    let moving = false;

    for (const s of scenes) {
      const target = reduce.matches ? (s.impl.rest ?? 1) : M.clamp((y - s.top) / s.len);
      const visible = y + vh > s.top - vh * .25 && y < s.top + s.height + vh * .25;
      if (!visible) {
        if (s.p !== target) { s.p = target; s.force = true; }
        s.wasVisible = false;
        continue;
      }
      // Jump straight to place when a scene first comes into view or after big jumps (anchor links).
      if (!s.wasVisible || Math.abs(target - s.p) > .35) s.p = target;
      else s.p += (target - s.p) * k;
      if (Math.abs(target - s.p) < .0004) s.p = target;
      else moving = true;
      s.wasVisible = true;
      if (s.force || s.p !== s.drawn) {
        s.drawn = s.p;
        s.force = false;
        s.impl.update(s, s.p, M);
      }
    }

    for (const f of flows) {
      if (y + vh < f.top - 50 || y > f.top + f.height + 50) continue;
      // 0 when the element's top enters at 88% of the viewport; 1 when its bottom reaches 40%.
      const target = reduce.matches ? 1 : M.clamp((y + vh * .88 - f.top) / (f.height + vh * .48));
      f.p = f.p === undefined ? target : f.p + (target - f.p) * k;
      if (Math.abs(target - f.p) < .0004) f.p = target; else moving = true;
      if (f.p !== f.drawn) { f.drawn = f.p; f.run(f, f.p, y); }
    }

    css(bar, '--progress', r4(M.clamp(y / docMax)));
    const probe = y + 30;
    for (const t of toneCache) {
      if (probe >= t.top && probe < t.top + t.h) {
        if (bar.dataset.tone !== t.tone) bar.dataset.tone = t.tone;
        css(bar, '--bar-glass', t.block ? '1' : '0');
        break;
      }
    }

    if (moving || dirty) { dirty = false; kick(); }
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ── Flow behaviours ── */
  const flowKinds = {
    words(f, p) {
      const n = f.words.length;
      const lit = p * 1.35 * n; // fully lit a bit before the element leaves
      for (let i = 0; i < n; i++) {
        const o = M.clamp(lit - i, 0, 1);
        const v = r2(.16 + .84 * o);
        if (f.words[i].__o !== v) { f.words[i].__o = v; f.words[i].style.setProperty('--o', v); }
      }
    },
    draw(f, p) { css(f.el, '--draw', r4(M.out(M.seg(p, .05, .7)))); },
    drift(f, p) {
      const speed = parseFloat(f.el.dataset.speed || '.06');
      css(f.el, 'translate', `0 ${r2((p - .5) * vh * speed * 2)}px`);
    },
    rise(f, p) {
      const t = M.out(M.seg(p, 0, .55));
      css(f.el, 'translate', `0 ${r2((1 - t) * vh * .18)}px`);
      css(f.el, 'clip-path', `inset(${r2((1 - t) * 30)}% 0 0 0)`);
    },
    photo(f, p) {
      const t = M.out(M.seg(p, 0, .45));
      css(f.el, 'clip-path', `inset(${r2((1 - t) * 18)}% ${r2((1 - t) * 10)}% ${r2((1 - t) * 0)}% ${r2((1 - t) * 10)}% round 1.25rem)`);
      css(f.el, 'scale', `${r4(1.06 - .06 * t)}`);
    },
  };

  function splitWords(el) {
    const words = [];
    const walk = node => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const part of parts) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(part); continue; }
            const span = document.createElement('span');
            span.className = 'w';
            span.textContent = part;
            words.push(span);
            frag.append(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      }
    };
    walk(el);
    return words;
  }

  function init() {
    for (const el of document.querySelectorAll('[data-scene]')) {
      const impl = registry[el.dataset.scene];
      if (!impl) continue;
      const s = { el, stage: el.querySelector('.stage'), impl, p: 0, drawn: -1 };
      impl.setup?.(s, M);
      scenes.push(s);
    }
    for (const el of document.querySelectorAll('[data-flow]')) {
      const kind = el.dataset.flow;
      const f = { el, run: flowKinds[kind] };
      if (!f.run) continue;
      if (kind === 'words') f.words = splitWords(el);
      flows.push(f);
    }

    const remeasure = () => { measure(); measureTones(); kick(); };
    let resizeTimer;
    addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(remeasure, 120); }, { passive: true });
    addEventListener('scroll', kick, { passive: true });
    addEventListener('load', remeasure);
    reduce.addEventListener?.('change', remeasure);
    document.fonts?.ready.then(remeasure);
    new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(remeasure, 120); }).observe(document.body);
    remeasure();

    // Start the page-load sequence once fonts are in (or after a short grace period).
    let started = false;
    const start = () => { if (started) return; started = true; root.classList.add('is-in'); };
    document.fonts?.ready.then(() => requestAnimationFrame(start));
    setTimeout(start, 900);
  }

  window.Scroll = { define, init, M, box, css, move, clearMove, kick, get vw() { return vw; }, get vh() { return vh; } };
})();
