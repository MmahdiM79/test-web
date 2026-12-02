/* Scene timelines. Each scene: setup (once), measure (on resize; layout reads only), update (per frame; writes only). */
(() => {
  const { define, init, box, css, move, clearMove } = window.Scroll;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const size = s => ({ W: s.stage.clientWidth, H: s.stage.clientHeight });

  /* Shared: swatches spill out of an emitter point and land in their layout slots. */
  function measureSpill(items, stage, from) {
    return items.map(el => { clearMove(el); const b = box(el, stage); return { el, dx: from.cx - b.cx, dy: from.cy - b.cy }; });
  }
  function drawSpill(list, p, start, step, span, M) {
    list.forEach((it, i) => {
      const t = M.seg(p, start + i * step, start + i * step + span);
      const e = M.out(t);
      move(it.el, it.dx * (1 - e), it.dy * (1 - e), M.lerp(.06, 1, e), (i % 2 ? 24 : -24) * (1 - e), M.seg(t, 0, .2));
    });
  }

  /* ───────── Cover ───────── */
  define('cover', {
    rest: 0,
    setup(s) {
      const st = s.stage;
      s.lines = $$('.cover-name .line', st);
      s.small = [$('.cover-meta', st), $('.cover-role', st), $('.cover-caption', st)];
      s.hint = $('.cover-hint', st);
      s.sky = $('.cover-sky', st);
      s.figure = $('.cover-figure', st);
      s.win = $('.cover-window', st);
      s.fill = $('.cover-fill', st);
      s.rain = $('.cover-rain', st);
    },
    measure(s) {
      clearMove(s.win);
      const { W, H } = size(s);
      const b = box(s.win, s.stage);
      s.W = W; s.H = H;
      s.cover = Math.max(W / b.w, H / b.h) * 1.3;
      s.dx = W / 2 - b.cx;
      s.dy = H / 2 - b.cy;
    },
    update(s, p, M) {
      const { W, H } = s;
      const z = M.inOut(M.seg(p, .16, .94));
      move(s.win, s.dx * z, s.dy * z, Math.pow(s.cover, z));
      css(s.fill, 'opacity', M.seg(p, .6, .9).toFixed(3));
      css(s.rain, 'opacity', (.9 * (1 - M.seg(p, .7, .9))).toFixed(3));

      const a = M.inn(M.seg(p, 0, .5));
      const fade = 1 - M.seg(p, .1, .42);
      move(s.lines[0], -W * .1 * a, -H * .04 * a, 1, 0, fade);
      move(s.lines[1], W * .08 * a, -H * .02 * a, 1, 0, fade);
      const smallFade = 1 - M.seg(p, 0, .22);
      s.small.forEach((el, i) => move(el, 0, -H * .05 * M.seg(p, 0, .3) * (i + 1) * .6, 1, 0, smallFade));
      css(s.hint, 'opacity', (1 - M.seg(p, 0, .06)).toFixed(3));

      const c = M.seg(p, 0, .6);
      move(s.sky, -W * .04 * c, -H * .3 * M.inn(c), 1 + .2 * c, 0, 1 - M.seg(p, .12, .45));
      const f = M.seg(p, .05, .8);
      move(s.figure, -W * .03 * M.inn(f), H * .22 * M.inn(f), 1 + .35 * M.inn(f), 0, 1 - M.seg(p, .5, .78));
    },
  });

  /* ───────── Chapter openers (shared) ───────── */
  define('chapter', {
    setup(s) {
      const st = s.stage;
      s.wipe = $('.wipe', st);
      s.wipe2 = $('.wipe-2', st);
      s.title = $('.chapter-title', st);
      s.dock = $('.chapter-dock', st);
      s.hero = $('.chapter-hero', st);
      s.heroIn = $('.chapter-hero-in', st);
      s.heroImg = $('.chapter-hero-in img', st);
      s.copy = [...$('.chapter-copy', st).children];
      s.wordmark = $('.chapter-wordmark', st);
      s.isAroma = s.el.classList.contains('aroma-open');
    },
    measure(s) {
      clearMove(s.title);
      const { W, H } = size(s);
      const t = box(s.title, s.stage);
      const d = box(s.dock, s.stage);
      s.R = Math.hypot(W, H) / 2 + 4;
      s.ds = Math.min(d.h / t.h, d.w / t.w, 1);
      s.dx = d.x - t.x;
      s.dy = d.y - t.y;
      s.H = H;
    },
    update(s, p, M) {
      const w = M.inOut(M.seg(p, 0, .24));
      css(s.wipe, 'clip-path', `circle(${(s.R * (.04 + .96 * w)).toFixed(1)}px at 50% 50%)`);

      const appear = M.out(M.seg(p, .02, .24));
      const dockT = M.inOut(M.seg(p, .34, .6));
      const scale = M.lerp(1, s.ds, dockT) * (1.14 - .14 * appear);
      move(s.title, s.dx * dockT, s.dy * dockT + (1 - appear) * 30, scale, 0, appear);

      // Bar text follows what is actually behind the bar: the wipe colour once it
      // reaches the top corners, and the beige second wipe once it reaches the top.
      let barOnWipe = w > .85;
      if (s.wipe2) {
        const b = M.inOut(M.seg(p, .3, .52));
        if (b > .97) barOnWipe = false;
        css(s.wipe2, 'clip-path', `inset(${((1 - b) * 100).toFixed(2)}% 0 0 0)`);
        css(s.title, 'color', M.mixColor('fff8ea', '004161', M.seg(p, .36, .5)));
      }
      const tone = barOnWipe ? 'light' : 'dark';
      if (s.el.dataset.tone !== tone) s.el.dataset.tone = tone;

      const h = M.out(M.seg(p, .44, .8));
      css(s.heroIn, 'clip-path', `inset(${((1 - h) * 50).toFixed(2)}% ${((1 - h) * 22).toFixed(2)}% round ${(28 - 10 * h).toFixed(1)}px)`);
      css(s.heroImg, 'scale', (1.35 - .35 * h).toFixed(4));
      move(s.hero, 0, (1 - h) * s.H * .08, 1, s.isAroma ? -5 * (1 - h) : 0, M.seg(p, .44, .5));

      s.copy.forEach((el, i) => {
        const t = M.out(M.seg(p, .6 + i * .07, .82 + i * .07));
        move(el, 0, 36 * (1 - t), 1, 0, t);
      });
      if (s.wordmark) {
        const t = M.inOut(M.seg(p, .66, .86));
        css(s.wordmark, 'clip-path', `inset(0 ${((1 - t) * 100).toFixed(2)}% 0 0)`);
      }
    },
  });

  /* ───────── Dr. Tehrani: mark assembles, then palette spills out of it ───────── */
  define('tehraniMark', {
    setup(s) {
      const st = s.stage;
      s.mark = $('.mark', st);
      s.mint = $('.mark-mint', st);
      s.blue = $('.mark-blue', st);
      s.dock = $('.mark-dock', st);
      s.tA = $('.t-a', st);
      s.tB = $('.t-b', st);
      s.items = $$('.swatch', st);
    },
    measure(s) {
      clearMove(s.mark);
      const { W, H } = size(s);
      s.W = W; s.H = H;
      const m = box(s.mark, s.stage);
      const d = box(s.dock, s.stage);
      s.ms = d.w / m.w;
      s.mdx = d.x - m.x;
      s.mdy = d.y - m.y;
      s.spill = measureSpill(s.items, s.stage, d);
    },
    update(s, p, M) {
      const { W, H } = s;
      const a = M.seg(p, 0, .42);
      const e = M.outQuart(a);
      const lock = M.seg(p, .38, .46); // tiny overshoot when the halves click together
      const bump = Math.sin(lock * Math.PI) * .03;
      move(s.mint, -W * .55 * (1 - e), H * .18 * (1 - e), 1 + .3 * (1 - e), -38 * (1 - e), M.seg(p, 0, .06));
      move(s.blue, W * .55 * (1 - e), -H * .18 * (1 - e), 1 + .3 * (1 - e), 30 * (1 - e), M.seg(p, 0, .06));

      const d = M.inOut(M.seg(p, .5, .68));
      move(s.mark, s.mdx * d, s.mdy * d, M.lerp(1, s.ms, d) * (1 + bump));

      const x = M.seg(p, .5, .58);
      move(s.tA, 0, -24 * x, 1, 0, 1 - x);
      const y = M.out(M.seg(p, .55, .66));
      move(s.tB, 0, 24 * (1 - y), 1, 0, y);

      drawSpill(s.spill, p, .6, .07, .2, M);
    },
  });

  /* ───────── Pattern: 36 tiles burst out from the centre into the grid ───────── */
  define('pattern', {
    setup(s) {
      const grid = $('.pattern-grid', s.stage);
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      s.tiles = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 9; c++) {
          const el = document.createElement('span');
          el.className = 'tile';
          el.style.backgroundPosition = `${c * 12.5}% ${r * 33.3333}%`;
          grid.append(el);
          s.tiles.push({ el, r, c, rot: (rand() - .5) * 260, j: rand() });
        }
      }
      s.grid = grid;
      s.note = $('.pattern-note', s.stage);
    },
    measure(s) {
      const gw = s.grid.clientWidth, gh = s.grid.clientHeight;
      for (const t of s.tiles) {
        t.x = ((t.c + .5) / 9 - .5) * gw;
        t.y = ((t.r + .5) / 4 - .5) * gh;
        t.d = Math.hypot((t.c + .5) / 9 - .5, ((t.r + .5) / 4 - .5) * .6);
      }
    },
    update(s, p, M) {
      for (const t of s.tiles) {
        const start = -.08 + t.d * .85 + t.j * .06;
        const k = M.seg(p, start, start + .3);
        const e = M.out(k);
        move(t.el, -t.x * (1 - e), -t.y * (1 - e), M.lerp(.25, 1, e), t.rot * (1 - e), M.seg(k, 0, .15));
      }
      const n = M.out(M.seg(p, .66, .86));
      move(s.note, 0, 24 * (1 - n), 1, 0, n);
    },
  });

  /* ───────── Applications: pinned horizontal track ───────── */
  define('apps', {
    setup(s) {
      s.track = $('.apps-track', s.stage);
      s.apps = $$('.app', s.stage).map(el => ({ el, img: $('img', el) }));
      s.note = $('.apps-note', s.stage);
    },
    measure(s) {
      clearMove(s.track);
      s.apps.forEach(a => clearMove(a.el));
      const { W, H } = size(s);
      s.W = W; s.H = H;
      s.g = s.track.offsetLeft;
      s.tw = s.track.scrollWidth;
      s.fit = s.tw <= W - 2 * s.g;
      s.apps.forEach(a => { a.cx = a.el.offsetLeft + a.el.offsetWidth / 2; a.w = a.el.offsetWidth; });
    },
    update(s, p, M) {
      const { W, H } = s;
      if (s.fit) {
        const x = (W - s.tw) / 2 - s.g;
        move(s.track, x, 0);
        s.apps.forEach((a, i) => {
          const t = M.out(M.seg(p, .04 + i * .1, .36 + i * .1));
          move(a.el, 0, H * .22 * (1 - t), 1, 0, t);
          css(a.img, 'scale', (1.18 - .18 * t).toFixed(4));
        });
      } else {
        const x0 = W * .42 - s.g;
        const x1 = W - 2 * s.g - s.tw;
        const x = M.lerp(x0, x1, M.smooth(M.seg(p, .02, .96)));
        move(s.track, x, 0);
        s.apps.forEach(a => {
          const u = (a.cx + x + s.g - W / 2) / W;
          css(a.img, 'scale', '1.14');
          css(a.img, 'translate', `${(-u * a.w * .1).toFixed(1)}px 0`);
          css(a.el, 'opacity', M.clamp(1.6 - Math.abs(u) * 1.4).toFixed(3));
        });
      }
      const n = M.out(M.seg(p, .5, .75));
      move(s.note, 0, 20 * (1 - n), 1, 0, n);
    },
  });

  /* ───────── Typeface: lit letters, then Persian reveal right→left ───────── */
  define('type', {
    setup(s) {
      const latin = $('.type-latin', s.stage);
      const text = latin.textContent;
      latin.setAttribute('aria-label', text);
      latin.textContent = '';
      s.chars = [];
      for (const word of text.split(' ')) {
        const w = document.createElement('span');
        w.style.display = 'inline-block';
        w.setAttribute('aria-hidden', 'true');
        for (const ch of word) {
          const c = document.createElement('span');
          c.textContent = ch;
          c.style.display = 'inline-block';
          w.append(c);
          s.chars.push(c);
        }
        latin.append(w, ' ');
      }
      s.fa = $('.type-farsi', s.stage);
      s.brief = $('.brief', s.stage);
    },
    update(s, p, M) {
      const n = s.chars.length;
      const lit = M.seg(p, .02, .5) * (n + 6);
      s.chars.forEach((c, i) => {
        const t = M.clamp((lit - i) / 6);
        const e = M.out(t);
        css(c, 'opacity', (.1 + .9 * e).toFixed(3));
        css(c, 'translate', `0 ${((1 - e) * .18).toFixed(3)}em`);
      });
      const f = M.inOut(M.seg(p, .42, .72));
      css(s.fa, 'clip-path', `inset(-10% 0 -10% ${((1 - f) * 100).toFixed(2)}%)`);
      const b = M.out(M.seg(p, .68, .9));
      move(s.brief, 0, 24 * (1 - b), 1, 0, b);
    },
  });

  /* ───────── Aroma logo ───────── */
  define('aromaLogo', {
    setup(s) {
      s.lock = $('.alogo-lockups', s.stage);
      s.mock = $('.alogo-mockup', s.stage);
      s.mockImg = $('.alogo-mockup img', s.stage);
    },
    measure(s) { s.H = size(s).H; },
    update(s, p, M) {
      const l = .2 + .8 * M.inOut(M.seg(p, 0, .32));
      css(s.lock, 'clip-path', `inset(0 ${((1 - l) * 100).toFixed(2)}% 0 0)`);
      const m = M.out(M.seg(p, .2, .75));
      move(s.mock, 0, s.H * .18 * (1 - m), .88 + .12 * m, 0, M.seg(p, .2, .4));
      css(s.mockImg, 'scale', (1.2 - .2 * m).toFixed(4));
    },
  });

  /* ───────── Billboard: zoom out from the character, traffic moves with scroll ───────── */
  define('billboard', {
    setup(s) {
      s.zoom = $('.board-zoom', s.stage);
      s.traffic = $('.traffic', s.stage);
      s.cap = $('.board figcaption', s.stage);
    },
    update(s, p, M) {
      // First the camera pulls all the way back; only then does the traffic drive through, left to right.
      const z = M.inOut(M.seg(p, 0, .5));
      css(s.zoom, 'scale', (2.5 - 1.5 * z).toFixed(4));
      css(s.traffic, '--t', M.seg(p, .52, 1).toFixed(4));
      css(s.cap, 'opacity', M.seg(p, .45, .6).toFixed(3));
    },
  });

  /* ───────── Aroma palette: colors spill from the wordmark ───────── */
  define('aromaPalette', {
    setup(s) {
      s.emitter = $('.apal-emitter', s.stage);
      s.items = $$('.swatch', s.stage);
      s.note = $('.apal-note', s.stage);
    },
    measure(s) {
      clearMove(s.emitter);
      s.spill = measureSpill(s.items, s.stage, box(s.emitter, s.stage));
    },
    update(s, p, M) {
      const e = M.out(M.seg(p, 0, .2));
      move(s.emitter, 0, 0, 1.15 - .15 * e, 0, .2 + .8 * e);
      drawSpill(s.spill, p, .14, .08, .3, M);
      const n = M.out(M.seg(p, .72, .92));
      move(s.note, 0, 20 * (1 - n), 1, 0, n);
    },
  });

  /* ───────── Poses: each pose is drawn in pencil, coloured in, then the next one begins; ends on the contact sheet ───────── */
  define('poses', {
    setup(s) {
      const st = s.stage;
      s.focus = $('.pose-focus', st);
      s.stack = $('.pose-stack', st);
      s.ink = $('.pose-ink', st);
      s.spark = $('.pose-spark', st);
      s.inkCtx = s.ink.getContext('2d');
      s.sparkCtx = s.spark.getContext('2d');
      s.tiles = $$('.pose', st);
      s.names = s.tiles.map(t => $('figcaption', t).textContent);
      s.frames = s.tiles.map(t => {
        const img = $('img', t).cloneNode();
        img.alt = '';
        img.removeAttribute('loading');
        s.stack.insertBefore(img, s.ink);
        return img;
      });
      s.count = $('.pose-count', st);
      s.name = $('.pose-name', st);
    },
    measure(s) {
      s.tiles.forEach(clearMove);
      clearMove(s.focus);
      clearMove(s.stack);
      const f = box(s.stack, s.stage);
      s.sw = f.w;
      const k = Math.max(1, f.w * Math.min(devicePixelRatio || 1, 2.5) / 220);
      for (const c of [s.ink, s.spark]) {
        c.width = Math.round(220 * k);
        c.height = Math.round(240 * k);
        c.getContext('2d').__k = k;
      }
      s.lastKey = '';
      s.list = s.tiles.map(el => {
        const b = box($('img', el), s.stage);
        return { el, dx: f.cx - b.cx, dy: f.cy - b.cy, s0: b.h ? f.h / b.h : 1 };
      });
    },
    update(s, p, M) {
      const n = s.frames.length;
      const raw = M.seg(p, .02, .78) * n;
      const idx = Math.min(n - 1, Math.floor(raw));
      const lead = Math.min(1, raw - idx);

      const color = M.smooth(M.seg(lead, .55, .775));
      const sweep = M.smooth(M.seg(lead, .545, .765));
      s.frames.forEach((img, i) => {
        if (i !== idx) { css(img, 'opacity', '0'); return; }
        css(img, 'opacity', color.toFixed(3));
        css(img, 'clip-path', `inset(0 ${((1 - sweep) * 100).toFixed(2)}% 0 0)`);
      });
      css(s.ink, 'opacity', (1 - M.smooth(M.seg(lead, .58, .82))).toFixed(3));

      const enter = idx === 0 ? 1 : M.out(M.seg(lead, 0, .06));
      const leave = idx === n - 1 ? 0 : M.smooth(M.seg(lead, .92, 1));
      move(s.stack, (1 - enter) * s.sw * .12 - leave * s.sw * .2, 0, 1 - .05 * leave, 0, Math.min(enter, 1 - leave));

      const key = idx + ':' + lead.toFixed(4);
      if (key !== s.lastKey && window.PoseInk) {
        s.lastKey = key;
        window.PoseInk.outline(s.inkCtx, idx, lead);
        window.PoseInk.accents(s.sparkCtx, idx, lead);
      }
      if (s.idx !== idx) {
        s.idx = idx;
        s.count.textContent = `${idx + 1} / ${n}`;
        s.name.textContent = s.names[idx];
      }

      const q = M.out(M.seg(p, .79, .83));
      move(s.focus, 0, 0, 1 - .1 * q, 0, 1 - q);
      s.list.forEach((t, i) => {
        const k = M.out(M.seg(p, .8 + i * .02, .94 + i * .01));
        move(t.el, t.dx * (1 - k), t.dy * (1 - k), M.lerp(Math.min(t.s0, 2.5) * .9, 1, k), 0, M.seg(k, 0, .3));
      });
    },
  });

  /* ───────── Packaging hero ───────── */
  define('packHero', {
    setup(s) {
      s.img = $('.pack-hero img', s.stage);
      s.copy = [...$('.pack-copy', s.stage).children];
    },
    update(s, p, M) {
      const z = M.inOut(M.seg(p, 0, .72));
      css(s.img, 'scale', (1.75 - .75 * z).toFixed(4));
      s.copy.forEach((el, i) => {
        const t = M.out(M.seg(p, .3 + i * .08, .55 + i * .08));
        move(el, 0, 30 * (1 - t), 1, 0, t);
      });
    },
  });

  /* ───────── Packaging fold (canvas, see fold.js) ───────── */
  define('fold', {
    update(s, p, M) { window.PortfolioPackaging?.(s.stage, M.seg(p, .02, .98)); },
  });

  init();
})();
