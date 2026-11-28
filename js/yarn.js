/* The tangle of thread inside the thought cloud: a looping line whose loops keep twisting into each other. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canvases = [...document.querySelectorAll('canvas[data-yarn]')];
  if (!canvases.length) return;

  const items = canvases.map(canvas => ({ canvas, ctx: canvas.getContext('2d'), visible: false, w: 0, h: 0, seed: Math.random() * 10 }));

  function size(it) {
    const r = it.canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    it.w = r.width; it.h = r.height;
    it.canvas.width = Math.max(1, Math.round(r.width * dpr));
    it.canvas.height = Math.max(1, Math.round(r.height * dpr));
    it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(it, time) {
    const { ctx, w, h } = it;
    if (!w) return;
    const T = time / 1000 + it.seed;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, rx = w * .4, ry = h * .4;
    const spin = T * .25;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const pts = [];
    const N = 2600, span = 96;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * span;
      // A wandering centre carries loops, and each loop carries smaller loops: a ball of thread wound inside itself.
      const ox = Math.sin(t * .29 + T * .5) * .42 + Math.sin(t * .11 - T * .27) * .14;
      const oy = Math.cos(t * .37 - T * .42) * .38 + Math.cos(t * .07 + T * .22) * .12;
      const r1 = .30 + Math.sin(t * .19 + T * .7) * .09;
      const r2 = .11 + Math.sin(t * .41 - T * .9) * .05;
      const x = ox + Math.cos(t + T * 1.1) * r1 + Math.cos(t * 3.2 - T * 1.6) * r2;
      const y = oy + Math.sin(t * 1.06 + T * .85) * r1 + Math.sin(t * 3.45 + T * 1.3) * r2;
      const xr = x * cs - y * sn, yr = x * sn + y * cs;
      pts.push([cx + xr * rx * .95, cy + yr * ry * .95]);
    }
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = Math.max(1, w * .0105);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.stroke();
  }

  let raf = 0;
  function loop(now) {
    raf = 0;
    let any = false;
    for (const it of items) if (it.visible) { draw(it, now); any = true; }
    if (any && !reduce.matches) raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const it = items.find(i => i.canvas === e.target);
      it.visible = e.isIntersecting;
      if (it.visible) { size(it); draw(it, performance.now()); }
    }
    start();
  });
  items.forEach(it => io.observe(it.canvas));
  addEventListener('resize', () => { items.forEach(size); start(); }, { passive: true });
})();
