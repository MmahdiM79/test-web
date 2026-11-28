(() => {
  const names = ["burger", "fries", "tray"];
  const size = {
    burger: [20, 20, 624, 412],
    fries: [667, 20, 663, 430],
    tray: [1330, 70, 640, 366],
  };

  const models = {
    burger: {
      title: "Burger carton",
      actions: ["Lift the lid", "Unfold the carton"],
      perspective: [46, -22, -10],
      panels: [
        [null, 0, 0, 0, [[157,149],[317,149],[317,308],[157,308]]],
        [0, 86, .39, .76, [[157,149],[317,149],[317,42],[152,37]]],
        [0, 84, .44, .79, [[157,308],[317,308],[313,418],[151,418]]],
        [0, 90, .49, .81, [[157,149],[157,308],[46,308],[46,149]]],
        [0, 89, .38, .77, [[317,149],[317,308],[421,308],[421,149]]],
        [4, 88, .12, .64, [[421,149],[421,308],[618,308],[618,149]]],
        [5, 68, .24, .68, [[421,149],[618,149],[628,67],[421,57]], -1],
        [5, 68, .28, .72, [[421,308],[618,308],[626,389],[426,397]], -1],
        [5, 58, .35, .76, [[618,149],[618,308],[629,306],[629,148]], -1],
        [1, 34, .50, .83, [[152,37],[157,149],[46,149],[61,116],[98,99],[111,77],[127,47]], -1],
        [1, 37, .53, .85, [[317,42],[317,149],[421,149],[417,119],[387,114],[367,95],[365,76],[348,50]], -1],
        [2, 36, .57, .86, [[151,418],[157,308],[46,308],[48,325],[68,344],[95,358],[117,383],[128,408]], -1],
        [2, 37, .60, .88, [[313,418],[317,308],[421,308],[421,355],[404,344],[381,358],[365,381],[347,405]], -1],
      ],
    },
    fries: {
      title: "Fries sleeve",
      actions: ["Open the seam", "Spread the sides"],
      perspective: [39, -24, 16],
      panels: [
        [null, 0, 0, 0, [[1007,214],[1127,212],[1084,355],[999,336]]],
        [0, 72, .37, .79, [[1007,214],[999,336],[913,341],[888,215]]],
        [1, 80, .17, .63, [[888,215],[913,341],[838,370],[792,338],[726,238],[683,104],[820,44],[873,169]]],
        [0, 76, .25, .72, [[1127,212],[1084,355],[1155,402],[1280,284],[1169,276]]],
        [0, 52, .45, .78, [[1007,214],[1127,212],[1146,189],[1024,155],[996,166]], -1],
        [1, 46, .42, .74, [[888,215],[1007,214],[1024,155],[987,124],[971,101],[961,88],[864,91],[864,131]], -1],
        [3, 59, .29, .67, [[1127,212],[1280,284],[1317,213],[1228,158],[1200,177],[1174,176],[1145,193]], -1],
        [2, 31, .16, .55, [[683,104],[820,44],[815,28],[802,27],[683,79]], -1],
        [0, 89, .47, .83, [[999,336],[1084,355],[1065,411],[1026,422],[998,411],[994,391]], -1],
        [1, 89, .53, .86, [[913,341],[999,336],[994,391],[955,394],[931,405],[914,394]], -1],
        [2, 87, .63, .90, [[913,341],[838,370],[850,444],[872,445],[895,422],[908,423]], -1],
        [3, 88, .56, .89, [[1084,355],[1155,402],[1129,414],[1117,411],[1100,431],[1085,428],[1055,405]], -1],
      ],
    },
    tray: {
      title: "Serving tray",
      actions: ["Lower the walls", "Unfold the tabs"],
      perspective: [48, -18, -8],
      panels: [
        [null, 0, 0, 0, [[1508,165],[1805,165],[1805,331],[1508,331]]],
        [0, 69, .30, .72, [[1508,165],[1805,165],[1805,87],[1508,85]]],
        [0, 77, .17, .60, [[1508,331],[1805,331],[1810,421],[1490,421]]],
        [0, 66, .25, .65, [[1508,165],[1508,331],[1442,346],[1443,150]]],
        [0, 67, .34, .73, [[1805,165],[1805,331],[1869,347],[1869,150]]],
        [3, 47, .38, .79, [[1443,150],[1442,346],[1359,333],[1343,273],[1343,216],[1359,170]], -1],
        [4, 47, .42, .83, [[1869,150],[1869,347],[1944,331],[1959,281],[1959,218],[1945,169]], -1],
        [1, 34, .39, .80, [[1508,85],[1508,165],[1443,150],[1426,146],[1426,118],[1453,106]], -1],
        [1, 34, .47, .86, [[1805,87],[1805,165],[1869,150],[1876,145],[1876,117],[1858,109]], -1],
        [2, 39, .49, .87, [[1508,331],[1490,421],[1444,397],[1423,378],[1424,349],[1442,346]], -1],
        [2, 38, .55, .90, [[1805,331],[1810,421],[1857,397],[1878,382],[1880,350],[1869,347]], -1],
      ],
    },
  };

  const states = new WeakMap();
  const rad = Math.PI / 180;
  const clamp = value => Math.min(1, Math.max(0, value));
  const progress = (value, from, to) => clamp((value - from) / (to - from));
  const ease = value => value * value * (3 - 2 * value);
  const between = (value, from, to) => ease(progress(value, from, to));

  function build(sequence) {
    const canvas = sequence.querySelector("canvas");
    const ctx = canvas?.getContext("2d");
    if (!ctx) return null;

    const images = {};
    for (const name of names) {
      const photo = sequence.querySelector(`[data-package-photo="${name}"]`);
      const net = sequence.querySelector(`[data-package-net="${name}"]`);
      if (!photo || !net) return null;
      images[name] = { photo, net };
    }

    const state = {
      sequence,
      canvas,
      ctx,
      images,
      title: sequence.querySelector("[data-package-title]"),
      phase: sequence.querySelector("[data-package-phase]"),
      complete: sequence.querySelector("[data-package-complete]"),
      viewport: sequence.querySelector(".package-fold-visual"),
      value: 0,
      ready: false,
    };

    const assets = Object.values(images).flatMap(({ photo, net }) => [photo, net]);
    Promise.all(assets.map(image => image.decode())).then(() => {
      if (assets.some(image => !image.naturalWidth)) return;
      state.ready = true;
      sequence.dataset.packageReady = "";
      new ResizeObserver(() => paint(state)).observe(state.viewport);
      paint(state);
    }).catch(() => {});

    return state;
  }

  function rotate(point, hinge) {
    const x = point[0] - hinge.x;
    const y = point[1] - hinge.y;
    const z = point[2];
    const dot = (x * hinge.u + y * hinge.v) * (1 - hinge.cos);
    return [
      hinge.x + x * hinge.cos + hinge.v * z * hinge.sin + hinge.u * dot,
      hinge.y + y * hinge.cos - hinge.u * z * hinge.sin + hinge.v * dot,
      z * hinge.cos + (hinge.u * y - hinge.v * x) * hinge.sin,
    ];
  }

  function transforms(panels, amount) {
    return panels.map(([parent, angle, start, end, edge, side = 1]) => {
      if (parent === null) return { parent, hinge: null };
      const [x, y] = edge[0];
      const dx = edge[1][0] - x;
      const dy = edge[1][1] - y;
      const span = Math.hypot(dx, dy);
      const pivot = edge.slice(2).reduce((sum, [a, b]) => sum + dx * (b - y) - dy * (a - x), 0);
      const theta = angle * rad * Math.sign(pivot) * side * (1 - between(amount, start, end));
      return { parent, hinge: { x, y, u: dx / span, v: dy / span, cos: Math.cos(theta), sin: Math.sin(theta) } };
    });
  }

  function inWorld(point, index, poses) {
    let changed = [point[0], point[1], 0];
    while (index !== null) {
      const { parent, hinge } = poses[index];
      if (hinge) changed = rotate(changed, hinge);
      index = parent;
    }
    return changed;
  }

  function camera(model, crop, amount) {
    const [cx, cy] = [crop[0] + crop[2] / 2, crop[1] + crop[3] / 2];
    const turn = 1 - between(amount, .37, .86);
    const [pitch, yaw, roll] = model.perspective.map(angle => angle * rad * turn);
    const [cp, cyw, cr] = [Math.cos(pitch), Math.cos(yaw), Math.cos(roll)];
    const [sp, sy, sr] = [Math.sin(pitch), Math.sin(yaw), Math.sin(roll)];
    return ([u, v, z]) => {
      const x = u - cx;
      const y = v - cy;
      const rx = x * cyw + z * sy;
      const rz = z * cyw - x * sy;
      const py = y * cp - rz * sp;
      return [rx * cr - py * sr, rx * sr + py * cr, y * sp + rz * cp];
    };
  }

  function flatImage(ctx, image, width, height, opacity, scaleLimit = .82) {
    if (!opacity) return;
    const w = image.naturalWidth;
    const h = image.naturalHeight;
    const magnification = Math.min(width * scaleLimit / w, height * .86 / h, 1.8);
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, (width - w * magnification) / 2, (height - h * magnification) / 2, w * magnification, h * magnification);
  }

  function drawNet(ctx, image, crop, width, height, opacity, offset = 0) {
    if (!opacity) return;
    const zoom = Math.min(width * .84 / crop[2], height * .80 / crop[3], 1.55);
    const w = crop[2] * zoom;
    const h = crop[3] * zoom;
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, (width - w) / 2 + offset, (height - h) / 2, w, h);
  }

  function drawModel(ctx, model, crop, texture, width, height, amount, opacity) {
    if (!opacity) return;
    const poses = transforms(model.panels, amount);
    const project = camera(model, crop, amount);
    const faces = model.panels.map((panel, index) => {
      const raw = panel[4].map(vertex => project(inWorld(vertex, index, poses)));
      return { index, raw, z: raw.reduce((sum, vertex) => sum + vertex[2], 0) / raw.length };
    }).sort((a, b) => a.z - b.z);

    const verts = faces.flatMap(face => face.raw);
    const minX = Math.min(...verts.map(point => point[0]));
    const maxX = Math.max(...verts.map(point => point[0]));
    const minY = Math.min(...verts.map(point => point[1]));
    const maxY = Math.max(...verts.map(point => point[1]));
    const layFlat = between(amount, .68, .87);
    const frameWidth = maxX - minX + (crop[2] - (maxX - minX)) * layFlat;
    const frameHeight = maxY - minY + (crop[3] - (maxY - minY)) * layFlat;
    const zoom = Math.min(width * .84 / frameWidth, height * .80 / frameHeight, 1.55);
    const xOrigin = width / 2 - (maxX + minX) * zoom / 2 * (1 - layFlat);
    const yOrigin = height / 2 - (maxY + minY) * zoom / 2 * (1 - layFlat);
    const place = point => [xOrigin + point[0] * zoom, yOrigin + point[1] * zoom];

    ctx.globalAlpha = opacity * (1 - layFlat) * .21;
    const shadowX = Math.max(24, frameWidth * zoom * .52);
    const shadowY = Math.max(12, frameHeight * zoom * .09);
    ctx.save();
    ctx.translate(width * .5, Math.min(height * .9, yOrigin + maxY * zoom * .96));
    ctx.scale(shadowX, shadowY);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "#553b22");
    shade.addColorStop(1, "#553b2200");
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();

    const [left, top, w, h] = crop;
    for (const face of faces) {
      const onFace = point => place(project(inWorld(point, face.index, poses)));
      const o = onFace([left, top]);
      const u = onFace([left + w, top]);
      const v = onFace([left, top + h]);
      const direction = (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
      const normal = Math.min(1, Math.abs(direction) / (w * h * zoom * zoom));
      const edge = face.raw.map(place);

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.moveTo(...edge[0]);
      for (const point of edge.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.clip();

      if (direction >= 0) {
        ctx.save();
        ctx.transform(
          (u[0] - o[0]) / texture.naturalWidth,
          (u[1] - o[1]) / texture.naturalWidth,
          (v[0] - o[0]) / texture.naturalHeight,
          (v[1] - o[1]) / texture.naturalHeight,
          o[0], o[1],
        );
        ctx.drawImage(texture, 0, 0);
        ctx.restore();
        ctx.fillStyle = `rgba(28, 31, 24, ${.18 * (1 - normal) * (1 - layFlat)})`;
      } else {
        const value = Math.round(208 + 36 * normal);
        ctx.fillStyle = `rgb(${value}, ${value - 10}, ${value - 27})`;
      }
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      ctx.globalAlpha = opacity * .34 * (1 - layFlat);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#49352a";
      ctx.stroke();
    }
  }

  function paint(state) {
    if (!state.ready) return;
    const { canvas, ctx, title, phase, complete, value } = state;
    const { clientWidth: width, clientHeight: height } = state.viewport;
    if (!width || !height) return;
    const dpi = Math.min(devicePixelRatio || 1, 1.75);
    const pixelWidth = Math.ceil(width * dpi);
    const pixelHeight = Math.ceil(height * dpi);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    const episode = value / .91 * names.length;
    const index = Math.min(names.length - 1, Math.floor(episode));
    const amount = clamp(episode - index);
    const name = names[index];
    const model = models[name];
    const { photo, net } = state.images[name];
    const summary = between(value, .912, .976);
    const entering = index > 0 ? between(amount, 0, .1) : 1;
    const visibility = (1 - summary) * entering;
    const photoAmount = 1 - between(amount, .13, .26);
    const netAmount = between(amount, .895, .95);
    const foldAmount = (1 - photoAmount) * (1 - netAmount);

    title.textContent = value >= .925 ? "Packaging dielines" : model.title;
    phase.textContent = value >= .925 ? "Print layout"
      : amount < .16 ? "Folded"
      : amount < .47 ? model.actions[0]
      : amount < .88 ? model.actions[1] : "Flat pattern";

    complete.style.opacity = summary.toFixed(4);
    complete.style.visibility = summary > 0 ? "visible" : "hidden";
    complete.style.transform = `translateY(${(1 - summary) * 14}px)`;
    canvas.style.visibility = summary < 1 ? "visible" : "hidden";

    if (index > 0 && entering < 1) {
      const previous = names[index - 1];
      drawNet(ctx, state.images[previous].net, size[previous], width, height, 1 - entering, -entering * width * .13);
    }
    flatImage(ctx, photo, width, height, photoAmount * visibility, .75);
    drawModel(ctx, model, size[name], net, width, height, amount, foldAmount * visibility);
    drawNet(ctx, net, size[name], width, height, netAmount * visibility);
    ctx.globalAlpha = 1;
  }

  window.PortfolioPackaging = (sequence, value) => {
    if (!states.has(sequence)) states.set(sequence, build(sequence));
    const state = states.get(sequence);
    if (!state) return;
    state.value = value;
    paint(state);
  };
})();
