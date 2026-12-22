/* The scroll position determines where each bit of the cortex is, from its
   original contour to its place on the processor. Time only drives the currents. */
(() => {
  'use strict';

  const field = document.querySelector('.exposure');
  const hero = field.closest('#home');
  const canvas = field.querySelector('canvas');
  const poster = field.querySelector('.first-frame');
  const thumbnail = poster.querySelector('img');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const handles = [...field.querySelectorAll('input')];
  const small = matchMedia('(max-width: 740px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, min, max, round } = Math;
  const clamp = v => min(1, max(0, v));
  const ice = '#c7e2ff';
  const blue = '#70afff';
  const mix = (a, b, u) => a + (b - a) * u;
  const ease = u => u * u * (3 - 2 * u);
  const phase = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const brain = new Image();
  const mint = '#54ffd5';
  const peach = '#ffae75';
  const lilac = '#bd96ff';
  const colors = [mint, '#b6fb66', '#60e5ff', '#7b96ff', lilac, '#ff85b8', peach];

  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function gradient(c, x, y, w, h, tones) {
    const fill = c.createLinearGradient(x, y, w, h);
    tones.forEach((tone, index) => fill.addColorStop(index / (tones.length - 1), tone));
    return fill;
  }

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
    const tile = surface(960, 560);
    const c = tile.getContext('2d');
    c.scale(2, 2);
    const size = [294, 242, 184][layer];
    const half = size / 2;
    const tones = [
      ['#4a90ff', '#56ffef', '#4991ff'],
      ['#778aff', '#c6a4ff', '#9560ff'],
      ['#73faff', '#dba3ff', '#ff8cbb', '#ffbe70']
    ][layer];
    const metal = gradient(c, -half, -size / 4, half, size / 4, tones);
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
      c.fillStyle = ['#0a2245', '#261954', '#381b4a'][layer];
      c.fill();
      for (let i = 0; i < depth; i += 3) {
        line(c, [0, y + i, x, i], i === 3 ? metal : tones[1] + '65', .75);
      }
      for (let i = 2; i < x; i += 4) {
        line(c, [i, y - i / 2 + 2, i, y - i / 2 + depth - 2], i % 8 === 2 ? ice : metal, 1.3);
      }
      line(c, [0, y + depth, x, depth, x, 0], metal);
      c.restore();
    }

    c.transform(.7, .35, -.7, .35, 0, 0);
    c.translate(-half, -half);
    const trace = gradient(c, 0, 0, size, size * .58, tones);
    c.fillStyle = gradient(c, 0, 0, size, size * .8, [
      ['#227195', '#071734', '#1d4e83'],
      ['#3769c4', '#221843', '#452563'],
      ['#1c515e', '#30244a', '#77344d']
    ][layer]);
    c.fillRect(0, 0, size, size);
    c.strokeStyle = trace;
    c.lineWidth = 3;
    c.strokeRect(0, 0, size, size);
    c.strokeStyle = ice;
    c.lineWidth = .85;
    c.strokeRect(4, 4, size - 8, size - 8);

    for (let side = 0; side < 4; side++) {
      for (let i = 12; i < size - 10; i += 5) {
        const end = i * .62 + size * .19;
        box(c, i, 8, 2.5, ice);
        if (layer < 2) {
          const start = 14 + i % 7;
          line(c, [i, 9, i, start, end, start + Math.abs(end - i), end, half],
            i % 3 ? tones[0] + 'a8' : trace, .9);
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
        c.fillStyle = (i + j * 3) % 7 ? trace : '#fff3ca';
        c.fillRect(u, v, pitch - 3, pitch - 3);
        c.fillStyle = '#101637';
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
        box(c, half + i, half + j, (i + j) % 4 ? 4 : 2, trace);
      }
    }
    return tile;
  }

  const plates = [0, 1, 2].map(plate);
  const halos = colors.map(color => {
    const sprite = surface(96, 96);
    const c = sprite.getContext('2d');
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [stop, alpha] of [[0, 'ff'], [.1, 'b6'], [.42, '49'], [1, '00']]) {
      g.addColorStop(stop, color + alpha);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
    return sprite;
  });

  function pulse(x, y, radius, tone, strength = 1) {
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha = opacity * strength;
    ctx.drawImage(halos[tone], x - radius, y - radius, radius * 2, radius * 2);
    box(ctx, x, y, max(2, radius / 4), '#fcffff');
    ctx.globalAlpha = opacity;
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

  // Each stream connects a neuron to a group of contour samples on the die.
  const channels = [2, 3, 4, 5, 8, 9, 11, 14, 15, 13, 17, 18].map((node, id) => ({
    node, id, tone: [1, 0, 2, 0, 3, 2, 4, 0, 5, 4, 3, 6][id],
    points: [], path: new Float32Array(130)
  }));
  let cortex = thumbnail.naturalWidth ? thumbnail : null;
  // Map the cool shadows and bright contour lines to an iridescent relief.
  // Read the source once, outside the animation loop.
  function prepareCortex() {
    const w = small.matches ? 480 : 864, h = w * 380 / 480;
    const image = surface(w, h);
    const c = image.getContext('2d', {willReadFrequently: true});
    c.drawImage(brain, 0, 0, w, h);
    let pixels;
    try { pixels = c.getImageData(0, 0, w, h); } catch {
      // A local file preview may not permit sampling the image.
      cortex = brain;
      return;
    }
    const data = pixels.data;
    const ramp = [[206,255,99], [72,255,173], [34,232,241], [70,147,255], [140,94,255], [255,143,189]];
    const ripple = Float32Array.from({length:w}, (_, x) => .34 * sin(x * .012) + .15 * cos(x * .027));
    for (let y = 0; y < h; y++) {
      const band = .21 + 4.4 * y / h + .26 * sin(y * .028);
      for (let x = 0, k = y * w * 4; x < w; x++, k += 4) {
        if (!data[k + 3]) continue;
        const coord = max(0, min(4.999, band + ripple[x] + .94 * (x / w - .5)));
        const i = coord | 0;
        const strength = min(1, (data[k + 1] + .24 * data[k + 2]) / 193);
        const white = max(0, (data[k] - 105) * .83);
        for (let n = 0; n < 3; n++) {
          const color = mix(ramp[i][n], ramp[i + 1][n], coord - i);
          data[k + n] = color * strength * strength + white + data[k + n] * .13;
        }
      }
    }
    c.putImageData(pixels, 0, 0);
    cortex = image;
  }

  function seedPoints() {
    // Use one small contour map for the entire page visit. Switching to the
    // sharper texture must not move particles that are already in flight.
    const w = thumbnail.naturalWidth, h = thumbnail.naturalHeight;
    let data;
    if (w && h) {
      const c = surface(w, h).getContext('2d', {willReadFrequently: true});
      c.drawImage(thumbnail, 0, 0);
      try { data = c.getImageData(0, 0, w, h).data; } catch { /* Use the silhouette below. */ }
    }
    // Deterministic ordering keeps particles attached to their original ridges
    // when the direction changes, the viewport rotates or a slider moves.
    let seed = 93;
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    for (const channel of channels) channel.points.length = 0;
    let count = 0;
    for (let i = 0; i < 24000 && count < 2400; i++) {
      const u = random(), v = random();
      if (data) {
        const k = (Math.floor(v * h) * w + Math.floor(u * w)) * 4;
        if (data[k + 3] < 140 || max(data[k], data[k + 1], data[k + 2]) < 95 + 70 * random()) continue;
      } else if (((u - .5) / .44) ** 2 + ((v - .425) / .35) ** 2 > 1) continue;
      const edge = clamp(1 - u + .055 * sin(13 * v) + .04 * sin(23 * v));
      const lane = clamp(.84 * v + .16 * random());
      const channel = channels[Math.floor(lane * channels.length)];
      channel.points.push({
        x: u * 480 - 240, y: v * 380 - 190,
        start: .09 + .39 * edge + .046 * random(),
        end: .43 + .305 * edge + .032 * random(),
        scatter: random() - .5,
        radius: .65 + 1.65 * random()
      });
      count++;
    }
  }

  function vertex(i, drift) {
    const [x, y] = nodes[i];
    return [x - 240 + 7 * sin(t * .91 + i) + 10 * drift,
            y - 190 + 9 * cos(t * .8 - i * 3)];
  }

  function neural(source, drift) {
    if (p >= .55) return;
    ctx.save();
    ctx.translate(source.x, source.y);
    ctx.scale(source.scale, source.scale);
    const cut = 278 - 560 * clamp((p - .095) / .43);
    const boundary = y => cut + 26 * sin(.034 * (y + 190)) + 19 * sin(.061 * (y + 190));
    // A receding edge exposes the exact points that travel to the chip.
    if (p > .085) {
      ctx.beginPath();
      ctx.moveTo(-280, -200);
      for (let y = -200; y <= 200; y += 4) ctx.lineTo(boundary(y), y);
      ctx.lineTo(-280, 200);
      ctx.clip();
    }
    if (cortex) {
      ctx.globalAlpha = 1 - .64 * phase(p, .12, .5);
      ctx.drawImage(cortex, -240, -190, 480, 380);
      ctx.globalAlpha = 1;
    }
    const vertices = nodes.map((_, i) => vertex(i, drift));
    edges.forEach(([a, b], i) => {
      const [x, y] = vertices[a], [u, v] = vertices[b];
      const tone = [0, 2, 1, 4][i % 4];
      line(ctx, [x, y, u, v], colors[tone] + '95', 1.1);
      const q = (t * .82 + i * .462) % 2.7;
      if (q < 1) pulse(mix(x, u, q), mix(y, v, q), 12, tone);
    });
    vertices.forEach(([x, y], i) => {
      const tone = [0, 1, 3, 2, 6, 4][i % 6];
      pulse(x, y, 20 + 10 * sin(t * 2.6 + i * 7), tone);
      ctx.strokeStyle = colors[tone];
      ctx.lineWidth = 1.3;
      ctx.strokeRect(x - 5, y - 5, 10, 10);
    });
    ctx.restore();
  }

  function chip(die) {
    const {top, middle, bottom, drift, seal} = die;
    ctx.save();
    ctx.translate(die.x, die.y);
    ctx.scale(die.scale, die.scale);
    ctx.translate(-240, -190);
    ctx.drawImage(plates[0], 0, bottom - 140, 480, 280);
    for (const y of [middle, top]) {
      const first = y === middle;
      const width = first ? 162 : 119;
      const lower = first ? bottom : middle;
      const d = drift * (first ? 6 : 10);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 15; i++) {
          const x = 240 + side * i * width / 15;
          const h = width / 2 * (1 - i / 15);
          const q = (t * 1.06 + i * .13 + p * 2) % 1;
          const tone = (first ? [2, 3, 0] : [4, 5, 6])[i % 3];
          line(ctx, [x + d, y + h, x, lower + h], colors[tone] + (i % 4 ? '6b' : 'd6'), .95);
          if (i % 3 === 1) pulse(x + d * q, lower + h - q * (lower - y), 10, tone);
        }
      }
      ctx.drawImage(plates[first ? 1 : 2], d, y - 140, 480, 280);
    }

    // On arrival the central tile expands, lit from below by the new connections.
    ctx.translate(240 + 10 * drift, top);
    ctx.save();
    ctx.transform(.7, .35, -.7, .35, 0, 0);
    const glow = phase(p, .34, .69);
    const core = 27 + glow * 52;
    for (let i = 0; i < 6; i++) {
      const x = ((t * .68 + i * .13 + p * 2) % 1) * 154 - 77;
      const y = (i - 2.5) * 26;
      if (Math.abs(x) < core && Math.abs(y) < core) continue;
      pulse(x, y, 24, [0, 2, 4, 6][i % 4]);
    }
    if (glow > 0) {
      ctx.fillStyle = '#080f22';
      ctx.fillRect(-core, -core, core * 2, core * 2);
      ctx.strokeStyle = gradient(ctx, -core, -core, core, core, [mint, lilac, peach]);
      ctx.lineWidth = 2;
      ctx.strokeRect(-core, -core, core * 2, core * 2);
      ctx.drawImage(halos[0], -core, -core, core * 2, core * 2);
    }
    ctx.restore();
    if (seal > 0 && cortex) {
      ctx.globalAlpha = seal;
      ctx.drawImage(cortex, -240 * stampX, -190 * stampY, 480 * stampX, 380 * stampY);
      for (const i of [0, 3, 6, 8, 10, 14, 16]) {
        const [x, y] = nodes[i];
        const strength = .55 + .4 * sin(t * 3.6 - i);
        pulse((x - 240) * stampX, (y - 190) * stampY, 9, i % colors.length, strength);
      }
    }
    ctx.restore();
  }

  const stampX = .365, stampY = .193;
  let width, height, scale, board, center, size, left, right;
  let t = 0, frame = 0, previous = 0, p = 0;
  let visible = true;
  const target = {x: 0, y: 0};
  const pointer = {x: 0, y: 0};

  // Batch the fine patterns on a small transparent sheet. The detailed
  // processor and cortex are always drawn separately at the main resolution.
  const sheet = surface(1, 1);
  const ink = sheet.getContext('2d', {willReadFrequently: true});

  function pattern(paint, ...args) {
    ink.clearRect(0, 0, width, height);
    paint(ink, ...args);
    ctx.drawImage(sheet, 0, 0, width, height);
  }

  // Build twelve flowing paths in screen space. Samples leave their own
  // contour, braid into a path, then spread back out onto the silicon.
  function transfer(ctx, source, die, drift) {
    const arrivalX = die.x + 10 * die.drift * die.scale;
    const arrivalY = die.y + (die.top - 190) * die.scale;
    const fan = min(die.room * .28, size * .59) * (1 - .65 * die.seal);
    const fadeIn = phase(p, .105, .36);
    const fadeOut = phase(p, .49, .75);
    const first = Math.floor(64 * phase(p, .385, .745));
    const last = Math.floor(64 * phase(p, .095, .465));
    const mobile = small.matches;
    const dot = mobile ? .74 : min(1.65, max(.85, width / 1240));

    for (const {id, tone, points, node, path} of channels) {
      const [nx, ny] = vertex(node, drift);
      const fromX = source.x + nx * source.scale;
      const fromY = source.y + ny * source.scale;
      const z = id / (channels.length - 1) - .5;
      const sway = t * .73 + p * 5.4 + z * 2.2;
      const ty = arrivalY + z * die.scale * 48;
      const color = colors[tone];
      // A shared curve table keeps fine filaments and particles aligned.
      for (let i = 0; i <= 64; i++) {
        const u = i / 64;
        const s = ease(u);
        const roll = sin(6.28 * u + sway) + z * cos(4.5 * u + sway);
        const offset = fan * sin(Math.PI * u) * (.58 * roll + .31 * z + .09 * sin(13 * u + id * 2));
        path[i * 2] = mix(fromX, arrivalX, u);
        path[i * 2 + 1] = mix(fromY, ty, s) + offset;
      }
      if (last > first) {
        ctx.beginPath();
        for (let i = first; i <= last; i++) ctx.lineTo(path[2 * i], path[2 * i + 1]);
        ctx.strokeStyle = color;
        ctx.lineWidth = dot * 7;
        ctx.globalAlpha = .078 * fadeIn * (1 - fadeOut);
        ctx.stroke();
        ctx.lineWidth = dot * 1.1;
        ctx.globalAlpha = .68 * fadeIn * (1 - fadeOut);
        ctx.stroke();
        ctx.globalAlpha = 1;
        const tip = Math.floor(mix(first, last, (t * .45 + id * .16 + p * 2.1) % 1));
        pulse(path[tip * 2], path[tip * 2 + 1], dot * 9, tone, fadeIn * (1 - fadeOut));
      }

      ctx.fillStyle = color;
      const sparks = new Path2D();
      for (let i = 0; i < points.length; i += mobile ? 2 : 1) {
        const sample = points[i];
        const {x, y, start, end, scatter} = sample;
        if (p < start - .039 || p > end + .086) continue;
        const u = clamp((p - start) / (end - start));
        const k = min(63, Math.floor(u * 64));
        const tx = mix(path[k * 2], path[k * 2 + 2], u * 64 - k);
        const ty = mix(path[k * 2 + 1], path[k * 2 + 3], u * 64 - k);
        const strength = phase(u, 0, .36) * (1 - phase(u, .7, 1));
        const q = ease(u);
        const startX = source.x + x * source.scale;
        const startY = source.y + y * source.scale;
        const endX = arrivalX + x * die.scale * stampX;
        const endY = arrivalY + y * die.scale * stampY;
        const dx = mix(mix(startX, endX, q), tx + scatter * dot * 19, strength);
        const dy = mix(mix(startY, endY, q), ty + scatter * dot * 12, strength);
        const r = dot * sample.radius * phase(p, start - .039, start + .01) *
          (1 - phase(p, end - .01, end + .086));
        const spark = sample.radius > 2;
        if (spark) sparks.rect(dx, dy, r * (1 + strength), r);
        else ctx.fillRect(dx, dy, r * (1 + strength), r);
      }
      ctx.fillStyle = '#efffff';
      ctx.fill(sparks);
    }
  }

  // Cache the etched grid. The central band is kept quiet for the typography.
  function grid() {
    board = surface(canvas.width, canvas.height);
    const c = board.getContext('2d');
    c.scale(scale, scale);
    const step = small.matches ? 14 : min(38, max(20, width / 57));
    const base = small.matches ? height * .86 : height * .78;
    const edge = small.matches ? width * .04 : width * .058;
    for (const flip of [false, true]) {
      c.save();
      if (flip) { c.translate(width, 0); c.scale(-1, 1); }
      const end = width * .5;
      const gridTone = flip ? '#9d88ff32' : '#48cbc82d';
      const accent = flip ? '#ba94fc' : '#6ae5cf';
      for (let x = edge; x < end; x += step) {
        line(c, [x, 0, x, height], gridTone, .85);
      }
      for (let y = base % step; y < height; y += step) {
        line(c, [edge, y, end, y], gridTone, .85);
      }
      if (!small.matches) {
        c.fillStyle = accent + '14';
        c.fillRect(edge - step, 0, step, height);
        for (let x = edge - step; x <= edge; x += step / 7) {
          line(c, [x, 0, x, height], accent + '43', .85);
        }
        for (let y = base % (step * 2); y < height; y += step * 2) {
          line(c, [0, y, edge - step, y], accent + '4a', 1);
        }
      }
      for (const x of [edge, width * .335]) {
        line(c, [x, 0, x, height], accent + '70', 1);
        for (const y of [base - step * 4, base + step * 2]) {
          box(c, x, y, small.matches ? 3.5 : 6, accent);
        }
      }
      line(c, [0, base, end, base], accent + '9c');
      box(c, edge, base, 7, ice);
      const tint = c.createRadialGradient(left, center, 0, left, center, size * .74);
      tint.addColorStop(0, flip ? '#8745bc59' : '#07a89c42');
      tint.addColorStop(.58, flip ? '#6439b630' : '#175c9c31');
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
    ctx.strokeStyle = gradient(ctx, 0, 0, 0, height, [mint, '#a4fd72', '#41cced', blue]);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 75; i++) {
      const x = ((i * .3914 + .08) % 1) * (w - 8) + 4;
      const y = (i * height * .378 + t * (14 + i % 4 * 7) + p * 175) % height;
      const r = 2 + i % 5;
      ctx.strokeRect(x - r / 2, y - r / 2, r, r);
    }
    ctx.strokeStyle = gradient(ctx, 0, 0, 0, height, [lilac, '#f4a9ff', peach, blue]);
    ctx.beginPath();
    for (let y = 0; y <= height; y += 2) {
      const x = width - .5 * w + w * .39 * sin(y * .052 - t * 2.75 + p * 8);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // The outer dotted waves turn into a denser, faster current as the
  // two halves come together. Sample rows once for both lines and squares.
  function streams(ctx, drift) {
    const compact = small.matches;
    const spacing = compact ? 6 : max(9, width / 168);
    const radius = compact ? 1.35 : max(2, width / 785);
    const span = width * (compact ? .5 : .39 + .11 * phase(p, 0, .4));
    const speed = t * 1.08 + p * 7.8;
    for (const sign of [-1, 1]) {
      const dots = [new Path2D(), new Path2D()];
      const threads = new Path2D();
      for (let i = -11; i <= 11; i++) {
        const offset = i * height * .031;
        const wave = height * .137 * sin(speed + i * .16 + sign * .7);
        const start = ((i + 12) * 1.5 + t * 23 + p * 182) % spacing;
        const path = dots[i % 4 ? 0 : 1];
        for (let d = start; d < span; d += spacing) {
          const u = d / span;
          const bend = (u - .59 - .105 * sin(speed * .8)) * 2.7;
          const spread = .20 + 1.2 * bend * bend / (bend * bend + .29);
          const x = sign < 0 ? d : width - d;
          const y = center + offset * spread + wave * cos(5 * u + speed * .69) + drift * height * .065;
          path.rect(x, y, radius, radius);
          if (i % 5 === 0) {
            if (d === start) threads.moveTo(x, y);
            else threads.lineTo(x, y);
          }
        }
      }
      const shade = gradient(ctx, 0, height * .14, 0, height * .86, sign < 0
        ? ['#c9ff57c0', '#52ffd2cc', '#28c7ffba', '#9894ffac']
        : ['#ffb072b0', '#ff92ceba', '#a294ffcf', '#48ccffb5']);
      ctx.strokeStyle = shade;
      ctx.lineWidth = .36;
      ctx.stroke(threads);
      ctx.fillStyle = shade;
      ctx.fill(dots[0]);
      ctx.fillStyle = '#edffffcf';
      ctx.fill(dots[1]);
    }
  }

  function routes(die) {
    const span = die.scale * 480;
    ctx.save();
    ctx.translate(die.x, die.y);
    const half = span * .37;
    const foot = die.scale * (die.bottom - 190);
    for (const side of [-1,1]) {
      // Clear a path for the incoming streams, then light up both buses.
      const incoming = phase(p, .12, .34) * (1 - phase(p, .53, .71));
      const base = small.matches ? .6 + .4 * phase(p, .46, .73) : 1;
      ctx.globalAlpha = side === -1 ? base * (1 - incoming * .87) : .94;
      for (let i = -8; i < 9; i++) {
        const start = half - Math.abs(i) * span * .027;
        const bend = half + (10 - Math.abs(i)) * span * .019;
        const end = half + span * (.43 + phase(p, .16, .68) * .6);
        const fromY = foot + i * span * .014;
        const toY = foot + i * min(span * .04, die.room * .036);
        const lane = [side * start, fromY, side * bend, fromY,
          side * (bend + Math.abs(fromY - toY)), toY, side * end, toY];
        line(ctx, lane, colors[(i + 10) % colors.length] + (i % 4 ? '98' : 'df'), i % 4 ? .85 : 1.25);
        if (i % 3 === 0) {
          const at = (t * .67 + i * .35 + p * 3 + 5) % 1;
          const d = start + (end - start) * (side === 1 ? at : 1 - at);
          const dy = toY - fromY;
          const offset = Math.sign(dy) * min(Math.abs(dy), max(0, d - bend));
          pulse(side * d, fromY + offset, 8, (i + 12) % colors.length);
        }
      }
    }
    ctx.restore();
  }

  let settling = 0, distance = 0;
  function draw() {
    if (!cortex || !width || !height) return;
    const stacked = small.matches;
    const dx = pointer.x * (1 - phase(p, 0, .4));
    const dy = pointer.y * (1 - phase(p, 0, .4));
    const pull = phase(p, .12, .755);
    const seal = phase(p, .51, .754);
    const expand = phase(p, .07, .34);
    const breathing = .5 - .5 * cos(t * 1.26 + 2.1);
    const open = mix(breathing, 1.13, expand) * (1 - seal);
    const room = stacked ? min(height, distance * (1 - p)) : height - distance * p;
    const mid = mix(center, height * .5, pull) + dy * size * .026 - seal * min(room, size) * .045;
    const source = {
      x: left + width * (stacked ? .038 : .094) * phase(p, .06, .6) + dx * size * .02,
      y: mid + size * .014 * sin(t * 1.1),
      scale: size * handles[0].valueAsNumber / 48000 * (1 - .31 * phase(p, .17, .57))
    };
    const enlarged = mix(size * handles[1].valueAsNumber / 100,
      size * (stacked ? 1.6 : 1.24), phase(p, .4, .755));
    const die = {
      x: mix(right, width / 2, pull) + dx * size * .02,
      y: mid,
      room, scale: min(enlarged, room * (1.065 + .42 * seal)) / 480,
      top: 155 - 57 * open + 10 * seal,
      middle: 184 - 11 * open,
      bottom: 216 + 20 * open - 20 * seal,
      seal, drift: dx
    };
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = 1 - .72 * phase(p, .15, .72);
    ctx.drawImage(board, 0, 0, width, height);
    margin(t);
    if (p < .31) {
      ctx.globalAlpha = 1 - phase(p, .04, .31);
      pattern(streams, dy);
    }
    ctx.globalAlpha = 1;
    routes(die);
    neural(source, dx);
    chip(die);
    if (p > .065 && p < .84) pattern(transfer, source, die, dx);
    // Keep both symbols in view until the canvas has painted a complete frame.
    if (!poster.hidden) poster.hidden = true;
  }

  function resize() {
    distance = hero.offsetHeight - document.querySelector('.site-header').offsetHeight;
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const ratio = min(2, devicePixelRatio, Math.sqrt(1340000 / (w * h)));
    if (w === width && h === height && scale === ratio) return;
    width = w;
    height = h;
    scale = ratio;
    canvas.width = round(width * scale);
    canvas.height = round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingQuality = 'medium';
    const fine = min(scale, Math.sqrt(425000 / (width * height)));
    sheet.width = round(width * fine);
    sheet.height = round(height * fine);
    ink.setTransform(fine, 0, 0, fine, 0, 0);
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
    const play = visible && !settling && !document.hidden && !reduce.matches &&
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
  field.addEventListener('merge', event => {
    if (p === event.detail) return;
    p = event.detail;
    // Scroll samples drive their own frames. Suspend the ambient loop until
    // native scrolling settles so each position is rendered only once.
    clearTimeout(settling);
    settling = setTimeout(() => {
      settling = 0;
      if (detailReady) showDetail();
      motion();
    }, 140);
    if (frame) motion();
    draw();
  });
  const dialogs = new MutationObserver(motion);
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog, {attributes: true, attributeFilter: ['open']});
  }
  document.addEventListener('visibilitychange', motion);
  reduce.addEventListener('change', motion);
  new MutationObserver(motion).observe(hero, {attributes: true, attributeFilter: ['class']});
  new IntersectionObserver(changes => {
    visible = changes[changes.length - 1].isIntersecting;
    motion();
  }).observe(hero);
  const sizes = new ResizeObserver(resize);
  sizes.observe(field);
  sizes.observe(hero);
  seedPoints();
  // The lightweight cortex can merge, resize and respond to the pointer while
  // the higher resolution contours are still on the network.
  if (!cortex) thumbnail.addEventListener('load', () => {
    if (!cortex) { cortex = thumbnail; draw(); }
  }, {once: true});
  let detailReady = false;
  function showDetail() {
    // Leave the scroll handler free to draw the next position.
    detailReady = !!(settling && cortex);
    if (detailReady) return;
    prepareCortex();
    if (visible) draw();
  }
  brain.addEventListener('load', () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(showDetail, {timeout: 400});
    else showDetail();
  }, {once: true});
  brain.decoding = 'async';
  brain.src = 'cortex.webp';
  resize();
  motion();
})();
