/* Animated illustration. All geometry is local and decorative.
   The three chip layers are drawn once, then projected at different heights. */
(() => {
  'use strict';

  const field = document.querySelector('.exposure');
  const hero = field.closest('#home');
  const canvas = field.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const handles = [...field.querySelectorAll('input')];
  const small = matchMedia('(max-width: 740px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, min, max, round } = Math;
  const clamp = v => min(1, max(0, v));
  const ice = '#c7e2ff';
  const blue = '#70afff';
  const brain = new Image();
  brain.src = 'cortex.webp';

  function line(c, points, color, width = 1) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }

  function box(c, x, y, size, color) {
    c.fillStyle = color;
    c.fillRect(x - size / 2, y - size / 2, size, size);
  }

  function plate(layer) {
    const tile = document.createElement('canvas');
    tile.width = 960;
    tile.height = 560;
    const c = tile.getContext('2d');
    c.scale(2, 2);
    const size = [294, 242, 184][layer];
    const half = size / 2;
    const depth = [15, 9, 17][layer];
    const x = size * .7;
    const y = size * .35;
    c.translate(240, 140);
    // Side walls, edge plating and the contact pads on the front of each layer.
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(x, 0);
      c.lineTo(x, depth);
      c.lineTo(0, y + depth);
      c.fillStyle = sign > 0 ? '#0b2241' : '#112f58';
      c.fill();
      for (let i = 0; i < depth; i += 3) {
        line(c, [0, y + i, x, i], i === 3 ? '#8bcbff' : '#3364a0', .75);
      }
      for (let i = 2; i < x; i += 4) {
        line(c, [i, y - i / 2 + 2, i, y - i / 2 + depth - 2], i % 8 === 2 ? '#90caff' : '#5783b8', 1.3);
      }
      line(c, [0, y + depth, x, depth, x, 0], blue);
      c.restore();
    }

    c.transform(.7, .35, -.7, .35, 0, 0);
    c.translate(-half, -half);
    const face = c.createLinearGradient(0, 0, size * .65, size);
    face.addColorStop(0, '#223f65');
    face.addColorStop(.55, '#081a32');
    face.addColorStop(1, '#204579');
    c.fillStyle = face;
    c.fillRect(0, 0, size, size);
    c.strokeStyle = ice;
    c.lineWidth = 2;
    c.strokeRect(0, 0, size, size);
    c.strokeStyle = blue;
    c.lineWidth = .85;
    c.strokeRect(4, 4, size - 8, size - 8);

    for (let side = 0; side < 4; side++) {
      for (let i = 12; i < size - 10; i += 5) {
        const end = i * .62 + size * .19;
        box(c, i, 8, 2.5, ice);
        if (layer < 2) {
          const start = 14 + i % 7;
          line(c, [i, 9, i, start, end, start + Math.abs(end - i), end, half],
            i % 3 ? '#508ed3' : '#93c8ff', .8);
        }
      }
      c.translate(size, 0);
      c.rotate(Math.PI / 2);
    }
    if (layer === 2) {
      // An array of logic blocks, cache banks, and fine interconnects.
      const pitch = (size - 28) / 6;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
        const u = 14 + i * pitch, v = 14 + j * pitch;
        const tone = [blue, '#38649c', '#e3f1ff', '#91bbeb'][(i * 3 + j + (j % 2) * i) % 4];
        c.fillStyle = tone;
        c.fillRect(u, v, pitch - 3, pitch - 3);
        c.fillStyle = '#0d2955';
        for (let row = 0; row < 5; row++) {
          c.fillRect(u + 1.5, v + 1.5 + row * 4.35, pitch - 6, 2.2);
        }
        c.fillRect(u + pitch / 2, v + 2, 2, pitch - 6);
      }
      c.fillStyle = '#0b2140';
      c.fillRect(half - 28, half - 28, 56, 56);
      c.strokeStyle = ice;
      c.lineWidth = 1.6;
      c.strokeRect(half - 26, half - 26, 52, 52);
      for (let i = -18; i < 21; i += 6) for (let j = -18; j < 21; j += 6) {
        box(c, half + i, half + j, (i + j) % 4 ? 4 : 2, ice);
      }
    }
    return tile;
  }

  const plates = [0, 1, 2].map(plate);
  const halo = document.createElement('canvas');
  halo.width = halo.height = 96;
  const glow = halo.getContext('2d');
  const light = glow.createRadialGradient(48, 48, 0, 48, 48, 48);
  light.addColorStop(0, '#c6eaff');
  light.addColorStop(.13, '#7fbbff99');
  light.addColorStop(.45, '#2674ff35');
  light.addColorStop(1, '#186cff00');
  glow.fillStyle = light;
  glow.fillRect(0, 0, 96, 96);

  function pulse(x, y, radius) {
    ctx.drawImage(halo, x - radius, y - radius, radius * 2, radius * 2);
    box(ctx, x, y, max(2, radius / 4), '#ecf7ff');
  }

  // Positions in the drawing of the cortex, connected by travelling signals.
  const nodes = [
    [52,156], [90,106], [147,68], [208,58], [273,59], [341,85], [405,113],
    [79,193], [149,151], [211,137], [284,102], [341,155], [423,196],
    [186,223], [238,183], [300,212], [378,227], [242,261], [351,291]
  ];
  const edges = [
    [0,1], [0,7], [0,8], [1,8], [1,2], [2,8], [2,3], [2,9], [3,9], [3,4],
    [4,10], [4,5], [5,6], [5,10], [5,11], [6,11], [6,12], [7,8], [8,9],
    [8,13], [8,14], [9,10], [9,14], [10,14], [10,11], [11,12], [11,15],
    [11,16], [13,14], [13,17], [14,15], [14,17], [15,17], [15,16], [16,12], [16,18]
  ];

  function neural(t, drift) {
    ctx.save();
    ctx.translate(0, 5 * sin(t * .72));
    if (brain.complete && brain.naturalWidth) ctx.drawImage(brain, 0, 0, 480, 380);
    const vertices = nodes.map(([x, y], i) => [
      x + 6 * sin(t * .7 + i) + 10 * drift,
      y + 8 * cos(t * .6 - i * 3)
    ]);
    edges.forEach(([a, b], i) => {
      const [x, y] = vertices[a], [u, v] = vertices[b];
      line(ctx, [x, y, u, v], '#8fc8ff65', 1.1);
      const p = (t * .58 + i * .462) % 3;
      if (p < 1) pulse(x + p * (u - x), y + p * (v - y), 11);
    });
    vertices.forEach(([x, y], i) => {
      pulse(x, y, 16 + 9 * sin(t * 2 + i * 7));
      ctx.strokeStyle = '#cce8ffb0';
      ctx.lineWidth = .92;
      ctx.strokeRect(x - 5, y - 5, 10, 10);
    });
    ctx.restore();
  }

  function chip(t, drift) {
    const open = .5 - .5 * cos(t * .93 + 2.1);
    const top = 155 - 57 * open;
    const middle = 184 - 11 * open;
    const bottom = 216 + 20 * open;
    ctx.drawImage(plates[0], 0, bottom - 140, 480, 280);
    for (const y of [middle, top]) {
      const width = y === middle ? 162 : 119;
      const lower = y === middle ? bottom : middle;
      const d = drift * (y === middle ? 6 : 10);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 15; i++) {
          const x = 240 + side * i * width / 15;
          const h = width / 2 * (1 - i / 15);
          const p = (t * .83 + i * .13) % 1;
          line(ctx, [x + d, y + h, x, lower + h], i % 4 ? '#62b3ff40' : '#b8d9ff99', .8);
          if (i % 3 === 1) pulse(x + d * p, lower + h - p * (lower - y), 8);
        }
      }
      ctx.drawImage(plates[y === middle ? 1 : 2], d, y - 140, 480, 280);
    }

    // Sweep a pulse across the logic blocks on the die.
    ctx.save();
    ctx.translate(240 + 10 * drift, top);
    ctx.transform(.7, .35, -.7, .35, 0, 0);
    for (let i = 0; i < 6; i++) {
      const x = ((t * .48 + i * .13) % 1) * 154 - 77;
      const y = (i - 2.5) * 26;
      if (Math.abs(x) < 28 && Math.abs(y) < 28) continue;
      pulse(x, y, 17);
    }
    ctx.restore();
  }

  let width, height, scale, board, center, size, left, right;
  let t = 0, frame = 0, previous = 0;
  let visible = true;
  let scrolling = 0;
  const target = {x: 0, y: 0};
  const pointer = {x: 0, y: 0};

  // Cache the etched grid. The central band is kept quiet for the typography.
  function grid() {
    board = document.createElement('canvas');
    board.width = canvas.width;
    board.height = canvas.height;
    const c = board.getContext('2d');
    c.scale(scale, scale);
    const step = small.matches ? 14 : min(38, max(20, width / 57));
    const base = small.matches ? height * .86 : height * .78;
    const edge = small.matches ? width * .04 : width * .058;
    for (const flip of [false, true]) {
      c.save();
      if (flip) { c.translate(width, 0); c.scale(-1, 1); }
      const end = small.matches ? width * .5 : width * .38;
      for (let x = edge; x < end; x += step) {
        line(c, [x, 0, x, height], '#719fde30', .85);
      }
      for (let y = base % step; y < height; y += step) {
        line(c, [edge, y, end, y], '#719fde30', .85);
      }
      if (!small.matches) {
        c.fillStyle = '#3d80db16';
        c.fillRect(edge - step, 0, step, height);
        for (let x = edge - step; x <= edge; x += step / 7) {
          line(c, [x, 0, x, height], '#6495df4a', .85);
        }
        for (let y = base % (step * 2); y < height; y += step * 2) {
          line(c, [0, y, edge - step, y], '#689ddb52', 1);
        }
      }
      for (const x of [edge, end - step * 2.5]) {
        line(c, [x, 0, x, height], '#77abef72', 1);
        for (const y of [base - step * 4, base + step * 2]) {
          box(c, x, y, small.matches ? 3.5 : 6, '#7cb2ee');
        }
      }
      line(c, [0, base, end, base], '#7db1f79c');
      box(c, edge, base, 7, ice);
      const tint = c.createRadialGradient(left, center, 0, left, center, size * .74);
      tint.addColorStop(0, '#256ac33d');
      tint.addColorStop(.58, '#154ba329');
      tint.addColorStop(1, '#1459ba00');
      c.fillStyle = tint;
      c.fillRect(0, 0, end, height);
      c.restore();
    }
  }

  function margin(t) {
    if (small.matches) return;
    const w = width * .058 - min(38, max(20, width / 57));
    // The two edge strips show the discrete and continuous sides of a signal.
    ctx.strokeStyle = '#7bb7ffc2';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 75; i++) {
      const x = ((i * .3914 + .08) % 1) * (w - 8) + 4;
      const y = (i * height * .378 + t * (7 + i % 4 * 4)) % height;
      const r = 2 + i % 5;
      ctx.strokeRect(x - r / 2, y - r / 2, r, r);
    }
    ctx.beginPath();
    for (let y = 0; y <= height; y += 2) {
      const x = width - .5 * w + w * .39 * sin(y * .052 - t * 1.8);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function streams(t, drift) {
    // Draw only the visible parts of the dotted field. Sampling each row
    // avoids flattening and stroking thousands of tiny Bézier dashes.
    const span = small.matches ? .5 : .38;
    const spacing = small.matches ? 6 : 9;
    const radius = small.matches ? 1.25 : 1.75;
    const dots = [new Path2D(), new Path2D()];
    for (const sign of [-1, 1]) {
      for (let i = -11; i <= 11; i++) {
        const offset = i * height * .032;
        const wave = height * .13 * sin(t * .66 + i * .15);
        const start = ((i + 12) * 1.5 + t * 13) % spacing;
        const path = dots[i % 4 ? 0 : 1];
        for (let d = start; d < width * span; d += spacing) {
          const u = d / (width * span);
          const bend = (u - .63) * 2.7;
          const spread = .21 + 1.2 * bend * bend / (bend * bend + .29);
          const x = sign < 0 ? d : width - d;
          const y = center + offset * spread + wave * cos(5 * u + t * .4) + drift * height * .07;
          path.rect(x, y, radius, radius);
        }
      }
    }
    ctx.fillStyle = '#72afff96';
    ctx.fill(dots[0]);
    ctx.fillStyle = '#badfffce';
    ctx.fill(dots[1]);
  }

  function routes(t, x, y, span) {
    ctx.save();
    ctx.translate(x, y);
    const half = span * .37;
    const foot = span * (.075 + .02 * (.5 - .5 * cos(t * .93 + 2.1)));
    for (const side of [-1,1]) {
      for (let i = -8; i < 9; i++) {
        const start = half - Math.abs(i) * span * .027;
        const bend = half + (10 - Math.abs(i)) * span * .019;
        const end = half + span * .43;
        const fromY = foot + i * span * .014;
        const toY = foot + i * span * .04;
        const lane = [side * start, fromY, side * bend, fromY,
          side * (bend + Math.abs(fromY - toY)), toY, side * end, toY];
        line(ctx, lane, i % 4 ? '#5395df69' : '#a1cfffaa', i % 4 ? .85 : 1.25);
        if (i % 3 === 0) {
          const at = (t * .35 + i * .35 + 5) % 1;
          const d = start + (end - start) * (side === 1 ? at : 1 - at);
          const dy = toY - fromY;
          const offset = Math.sign(dy) * min(Math.abs(dy), max(0, d - bend));
          box(ctx, side * d, fromY + offset, 2.9, ice);
        }
      }
    }
    ctx.restore();
  }

  function draw() {
    if (!width || !height) return;
    const dx = pointer.x, dy = pointer.y;
    const spans = handles.map(input => size * input.valueAsNumber / 100);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(board, 0, 0, width, height);
    margin(t);
    streams(t, dy);
    routes(t, right, center, spans[1]);

    [neural, chip].forEach((paint, i) => {
      ctx.save();
      const factor = spans[i] / 480;
      ctx.translate((i ? right : left) + dx * size * .02, center + dy * size * .026);
      ctx.scale(factor, factor);
      ctx.translate(-240, -190);
      paint(t, dx);
      ctx.restore();
    });
  }

  function resize() {
    width = field.clientWidth;
    height = field.clientHeight;
    scale = min(2, devicePixelRatio, Math.sqrt(1400000 / (width * height)));
    canvas.width = round(width * scale);
    canvas.height = round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingQuality = 'medium';
    const stacked = small.matches;
    size = stacked ? min(width * .42, height * .97) : min(width * .242, height * .73);
    center = height * (stacked ? .431 : .477);
    left = width * (stacked ? .255 : .174);
    right = width - left;
    grid();
    draw();
  }

  function tick(now) {
    const elapsed = now - previous;
    if (elapsed >= 1000 / 30 - 1) {
      t += min(elapsed, 65) / 1000;
      previous = now;
      pointer.x += (target.x - pointer.x) * .12;
      pointer.y += (target.y - pointer.y) * .12;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function motion() {
    const play = visible && !scrolling && !document.hidden && !reduce.matches &&
      !hero.classList.contains('motion-still') && !document.querySelector('dialog[open]');
    if (play && !frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!play && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  handles.forEach(input => {
    input.hidden = false;
    const update = () => {
      input.setAttribute('aria-valuetext', input.value + '%');
      draw();
    };
    input.addEventListener('input', update);
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      handles.find(other => other !== input).focus({preventScroll: true});
    });
    update();
  });

  hero.addEventListener('pointermove', event => {
    if (!frame || event.pointerType !== 'mouse') return;
    target.x = 2 * clamp(event.clientX / width) - 1;
    target.y = 2 * clamp((event.clientY - field.offsetTop) / height) - 1;
  });
  hero.addEventListener('pointerleave', () => { target.x = target.y = 0; });
  // While scrolling, the compositor moves the last frame into the first story.
  // Avoid redrawing and uploading the entire illustration at the same time.
  window.addEventListener('scroll', () => {
    if (!visible && !scrolling) return;
    clearTimeout(scrolling);
    scrolling = setTimeout(() => { scrolling = 0; motion(); }, 130);
    if (frame) motion();
  }, {passive: true});
  const dialogs = new MutationObserver(motion);
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog, {attributes: true, attributeFilter: ['open']});
  }
  document.addEventListener('visibilitychange', motion);
  reduce.addEventListener('change', motion);
  new MutationObserver(motion).observe(hero, {attributes: true, attributeFilter: ['class']});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    motion();
  }).observe(hero);
  new ResizeObserver(resize).observe(field);
  brain.addEventListener('load', draw);
  resize();
  motion();
})();
