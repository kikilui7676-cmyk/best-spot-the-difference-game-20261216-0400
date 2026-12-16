// Scene generation and backdrop painting. A scene is built once from its seed
// into a list of prop instances; the Twin is the same list with N planted
// mutations. Both panels therefore share every cloud, window and pebble —
// only the recorded differences diverge, which is what makes the game fair.

import { Rng, clamp } from './rng.js';
import { drawProp } from './shapes.js';

export const PANEL_W = 600;
export const PANEL_H = 450;
const HORIZON = 262; // props stand between here and the bottom edge

export const DIFFERENCE_KINDS = [
  { id: 'vanish', label: 'Something vanished' },
  { id: 'appear', label: 'Something appeared' },
  { id: 'recolour', label: 'A colour changed' },
  { id: 'shift', label: 'Something moved' },
  { id: 'resize', label: 'Something grew or shrank' },
  { id: 'flip', label: 'Something flipped' },
  { id: 'glyph', label: 'A symbol changed' },
];

/**
 * Build one playable scene.
 * Returns { propsA, propsB, differences, backdropSeed, propCount } where each
 * difference is { x, y, r, kind, label, found } in panel coordinates.
 */
export function generateScene(sceneDesc, seedOverride = null) {
  const rng = new Rng(seedOverride ?? sceneDesc.seed);
  const { region } = sceneDesc;
  const props = layoutProps(rng, region);
  const differences = plantDifferences(rng, region, props, sceneDesc.differences);
  return {
    propsA: props.original,
    propsB: props.twin,
    differences,
    backdropSeed: rng.int(1, 1 << 30),
    propCount: props.original.length,
  };
}

/** Scatter 46–64 props in three depth rows with jittered grid slots. */
function layoutProps(rng, region) {
  const rows = [
    { y: 288, size: [19, 26], cols: 11 },
    { y: 352, size: [27, 37], cols: 9 },
    { y: 422, size: [36, 50], cols: 7 },
  ];
  const original = [];
  let id = 0;
  for (const row of rows) {
    const slotW = PANEL_W / row.cols;
    for (let i = 0; i < row.cols; i++) {
      // A few empty slots keep scenes breathable and give 'appear' room.
      if (rng.chance(0.14)) continue;
      const kind = rng.pick(region.props);
      const c = rng.pick(region.palette);
      let c2 = rng.pick(region.palette);
      if (c2 === c) c2 = region.palette[(region.palette.indexOf(c) + 2) % region.palette.length];
      original.push({
        id: id++,
        kind,
        x: slotW * (i + 0.5) + rng.range(-slotW * 0.26, slotW * 0.26),
        y: row.y + rng.range(-9, 9),
        s: rng.range(row.size[0], row.size[1]),
        c, c2,
        flip: rng.chance(0.3),
        variant: rng.int(0, 5),
      });
      // Small companion props (a jar by the crate, a flower by the bench)
      // thicken the scene so differences have somewhere to hide.
      if (rng.chance(0.55)) {
        original.push({
          id: id++,
          kind: rng.pick(region.props),
          x: clamp(slotW * (i + 0.5) + rng.range(-slotW * 0.45, slotW * 0.45), 26, PANEL_W - 26),
          y: row.y + rng.range(6, 22),
          s: rng.range(row.size[0] * 0.55, row.size[0] * 0.85),
          c: rng.pick(region.palette),
          c2: rng.pick(region.palette),
          flip: rng.chance(0.4),
          variant: rng.int(0, 5),
        });
      }
    }
  }
  original.sort((a, b) => a.y - b.y); // painter's order: back rows first
  return { original, twin: original.map((p) => ({ ...p })) };
}

/** Choose well-spread props and mutate their twins; record hit circles. */
function plantDifferences(rng, region, props, count) {
  const { original, twin } = props;
  const candidates = rng.shuffled(original.filter((p) => p.s >= 20));
  const chosen = [];
  for (const p of candidates) {
    if (chosen.length >= count) break;
    if (chosen.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 105)) continue;
    chosen.push(p);
  }
  // If the spread rule starved us (dense scene), top up ignoring spread.
  for (const p of candidates) {
    if (chosen.length >= count) break;
    if (!chosen.includes(p)) chosen.push(p);
  }

  const kinds = rng.shuffled(DIFFERENCE_KINDS.map((k) => k.id));
  const differences = [];
  chosen.forEach((p, i) => {
    const kind = kinds[i % kinds.length];
    const t = twin.find((q) => q.id === p.id);
    const diff = { x: p.x, y: p.y, r: Math.max(30, p.s * 1.25), kind, found: false,
      label: DIFFERENCE_KINDS.find((k) => k.id === kind).label };
    switch (kind) {
      case 'vanish':
        twin.splice(twin.indexOf(t), 1);
        break;
      case 'appear': {
        // The original prop stays; a NEW prop materialises beside it in the
        // twin only. The hit circle sits on the newcomer.
        const nx = clamp(p.x + (p.x < PANEL_W / 2 ? 1 : -1) * (p.s + 30), 34, PANEL_W - 34);
        const newcomer = { ...p, id: 10000 + i, kind: rng.pick(region.props),
          x: nx, y: p.y + rng.range(-6, 10), s: Math.max(19, p.s * 0.8),
          c: rng.pick(region.palette), variant: rng.int(0, 5) };
        twin.push(newcomer);
        twin.sort((a, b) => a.y - b.y);
        diff.x = newcomer.x; diff.y = newcomer.y; diff.r = Math.max(30, newcomer.s * 1.3);
        break;
      }
      case 'recolour': {
        const others = region.palette.filter((c) => c !== p.c && c !== p.c2);
        t.c = rng.pick(others.length ? others : region.palette);
        break;
      }
      case 'shift': {
        const dx = (p.x < PANEL_W / 2 ? 1 : -1) * rng.range(30, 46);
        t.x = clamp(p.x + dx, 30, PANEL_W - 30);
        diff.x = (p.x + t.x) / 2; diff.r = Math.max(38, Math.abs(dx) * 0.75 + p.s * 0.6);
        break;
      }
      case 'resize':
        t.s = p.s * (rng.chance(0.5) ? 1.45 : 0.62);
        diff.r = Math.max(32, t.s * 1.2);
        break;
      case 'flip':
        t.flip = !p.flip;
        // Symmetric props would make a flip invisible; force an asymmetric
        // colour swap too so the lie is always readable.
        [t.c, t.c2] = [p.c2, p.c];
        break;
      case 'glyph':
        t.variant = (p.variant + rng.int(1, 4)) % 6;
        [t.c, t.c2] = [p.c2, p.c];
        break;
    }
    differences.push(diff);
  });
  return differences;
}

/* ------------------------------------------------------------------ */
/* Backdrops: layered scenery, identical in both panels by seed.       */
/* ------------------------------------------------------------------ */

export function drawBackdrop(ctx, sceneDesc, backdropSeed) {
  const rng = new Rng(backdropSeed);
  const { region, hour } = sceneDesc;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, hour.sky[0]);
  sky.addColorStop(1, hour.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  const night = hour.sun === -1, rain = hour.sun === -2;
  if (night || region.backdrop === 'space') drawStars(ctx, rng, region.backdrop === 'space' ? 130 : 70);
  if (hour.sun >= 0) drawSun(ctx, hour.sun);
  if (night) drawMoon(ctx, rng);
  if (!night && region.backdrop !== 'space' && region.backdrop !== 'interior') drawClouds(ctx, rng, rain);

  const painter = BACKDROPS[region.backdrop] || BACKDROPS.hills;
  painter(ctx, rng, region, hour);

  // Foreground band the props stand on, with a soft top edge.
  ctx.fillStyle = region.ground;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON + 26);
  for (let x = 0; x <= PANEL_W; x += 40) {
    ctx.quadraticCurveTo(x + 20, HORIZON + 18 + ((x / 40) % 2) * 7, x + 40, HORIZON + 26);
  }
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, HORIZON + 26, PANEL_W, 5);
  scatterGroundDetail(ctx, rng, region);

  if (rain) drawRain(ctx, rng);
  if (hour.id === 'festival') drawFestivalLights(ctx, rng, region);
  ctx.fillStyle = hour.tint;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function drawSun(ctx, t) {
  const x = 70 + t * (PANEL_W - 140), y = 120 - Math.sin(t * Math.PI) * 62;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 90);
  glow.addColorStop(0, 'rgba(255,224,130,0.95)');
  glow.addColorStop(1, 'rgba(255,224,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(29,36,64,0.5)'; ctx.lineWidth = 2; ctx.stroke();
}
function drawMoon(ctx, rng) {
  const x = rng.range(430, 530), y = rng.range(52, 92);
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,200,160,0.7)';
  for (const [dx, dy, r] of [[-9, -6, 6], [8, 8, 5], [11, -11, 4]]) {
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawStars(ctx, rng, n) {
  for (let i = 0; i < n; i++) {
    const x = rng.range(4, PANEL_W - 4), y = rng.range(4, 270), r = rng.range(0.8, 2.4);
    ctx.fillStyle = `rgba(255,250,220,${rng.range(0.45, 1)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawClouds(ctx, rng, grey) {
  for (let i = 0; i < 6; i++) {
    const x = rng.range(30, PANEL_W - 30), y = rng.range(30, 150), s = rng.range(24, 52);
    ctx.fillStyle = grey ? 'rgba(120,138,155,0.85)' : 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[0, 0, 1], [-0.8, 0.18, 0.72], [0.8, 0.18, 0.76], [0.25, -0.32, 0.66]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function drawRain(ctx, rng) {
  ctx.strokeStyle = 'rgba(210,232,245,0.55)';
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = rng.range(0, PANEL_W), y = rng.range(0, PANEL_H - 30);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
  }
}
function drawFestivalLights(ctx, rng, region) {
  for (let row = 0; row < 2; row++) {
    const y0 = 26 + row * 44;
    ctx.strokeStyle = 'rgba(29,36,64,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + 52, PANEL_W, y0); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = i / 12, x = t * PANEL_W;
      const y = y0 + Math.sin(t * Math.PI) * 26 + 8;
      ctx.fillStyle = region.palette[i % region.palette.length];
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(29,36,64,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
}
function scatterGroundDetail(ctx, rng, region) {
  for (let i = 0; i < 46; i++) {
    const x = rng.range(6, PANEL_W - 6), y = rng.range(HORIZON + 40, PANEL_H - 6);
    ctx.fillStyle = rng.chance(0.3) ? region.palette[rng.int(0, region.palette.length - 1)] : 'rgba(29,36,64,0.18)';
    ctx.beginPath(); ctx.ellipse(x, y, rng.range(2, 5), rng.range(1.2, 2.4), 0, 0, Math.PI * 2); ctx.fill();
  }
}

const BACKDROPS = {
  sea(ctx, rng, region) {
    ctx.fillStyle = '#3d8fb5';
    ctx.fillRect(0, 196, PANEL_W, HORIZON - 160);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = rng.range(8, PANEL_W - 40), y = rng.range(206, 316), w = rng.range(16, 42);
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke();
    }
    // Distant headland + tiny sails on the horizon.
    ctx.fillStyle = 'rgba(38,70,83,0.55)';
    ctx.beginPath(); ctx.moveTo(0, 200);
    ctx.quadraticCurveTo(90, 150, 190, 200); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = rng.range(220, 560), y = rng.range(186, 200), s = rng.range(9, 16);
      ctx.fillStyle = 'rgba(255,250,240,0.95)';
      ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x, y); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = region.palette[i % region.palette.length];
      ctx.fillRect(x - s * 0.7, y, s * 1.7, 3.5);
    }
  },
  hills(ctx, rng, region) {
    const layers = [['rgba(90,147,103,0.45)', 205, 46], ['rgba(70,125,86,0.65)', 248, 38], ['rgba(56,102,65,0.85)', 292, 30]];
    for (const [colour, base, amp] of layers) {
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.moveTo(0, PANEL_H);
      ctx.lineTo(0, base);
      for (let x = 0; x <= PANEL_W; x += 60) {
        ctx.quadraticCurveTo(x + 30, base - amp - rng.range(0, 22), x + 60, base - rng.range(0, 14));
      }
      ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath(); ctx.fill();
    }
    // Far tree line silhouettes.
    ctx.fillStyle = 'rgba(38,80,52,0.8)';
    for (let i = 0; i < 15; i++) {
      const x = rng.range(6, PANEL_W - 6), y = rng.range(262, 300), s = rng.range(11, 20);
      ctx.beginPath(); ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x, y - s * 1.7);
      ctx.closePath(); ctx.fill();
    }
  },
  street(ctx, rng, region) {
    // Rooftops / station facade: a row of buildings with lit windows.
    let x = -8;
    while (x < PANEL_W) {
      const w = rng.range(64, 112), h = rng.range(120, 205);
      const body = region.palette[rng.int(0, region.palette.length - 1)];
      ctx.fillStyle = body;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(x, HORIZON + 30 - h, w, h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(29,36,64,0.75)';
      ctx.beginPath();
      ctx.moveTo(x - 4, HORIZON + 30 - h); ctx.lineTo(x + w + 4, HORIZON + 30 - h);
      ctx.lineTo(x + w / 2, HORIZON + 2 - h); ctx.closePath(); ctx.fill();
      for (let wy = HORIZON + 46 - h; wy < HORIZON + 8; wy += 30) {
        for (let wx = x + 10; wx < x + w - 16; wx += 26) {
          ctx.fillStyle = rng.chance(0.55) ? '#ffe9a8' : 'rgba(29,36,64,0.45)';
          ctx.fillRect(wx, wy, 14, 18);
        }
      }
      x += w + rng.range(2, 10);
    }
  },
  interior(ctx, rng, region) {
    // Wallpaper stripes, wainscot, a window and picture frames.
    for (let x = 0; x < PANEL_W; x += 44) {
      ctx.fillStyle = (x / 44) % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(29,36,64,0.05)';
      ctx.fillRect(x, 0, 44, HORIZON + 30);
    }
    ctx.fillStyle = 'rgba(127,85,57,0.9)';
    ctx.fillRect(0, HORIZON - 6, PANEL_W, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(0, HORIZON - 6, PANEL_W, 4);
    // Window with the hour's sky already behind it.
    const wx = rng.range(60, 130), wy = 46;
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(wx - 8, wy - 8, 136, 168);
    ctx.fillStyle = '#bfe6f7'; ctx.fillRect(wx, wy, 120, 152);
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(wx + 60, wy); ctx.lineTo(wx + 60, wy + 152);
    ctx.moveTo(wx, wy + 76); ctx.lineTo(wx + 120, wy + 76); ctx.stroke();
    ctx.fillStyle = region.palette[0];
    ctx.beginPath(); ctx.moveTo(wx - 8, wy - 8); ctx.lineTo(wx + 26, wy - 8); ctx.lineTo(wx + 8, wy + 120); ctx.lineTo(wx - 8, wy + 120); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + 128, wy - 8); ctx.lineTo(wx + 94, wy - 8); ctx.lineTo(wx + 112, wy + 120); ctx.lineTo(wx + 128, wy + 120); ctx.closePath(); ctx.fill();
    // Framed pictures.
    for (let i = 0; i < 3; i++) {
      const fx = 300 + i * 96 + rng.range(-8, 8), fy = rng.range(52, 96);
      ctx.fillStyle = '#7f5539'; ctx.fillRect(fx, fy, 72, 56);
      ctx.fillStyle = region.palette[(i + 2) % region.palette.length];
      ctx.fillRect(fx + 6, fy + 6, 60, 44);
      ctx.fillStyle = 'rgba(255,250,240,0.9)';
      ctx.beginPath(); ctx.arc(fx + 24, fy + 24, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx + 6, fy + 50); ctx.lineTo(fx + 34, fy + 26); ctx.lineTo(fx + 66, fy + 50); ctx.closePath(); ctx.fill();
    }
    // Bunting across the top.
    ctx.strokeStyle = 'rgba(29,36,64,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(PANEL_W / 2, 58, PANEL_W, 14); ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11, x = t * PANEL_W, y = 14 + Math.sin(t * Math.PI) * 22;
      ctx.fillStyle = region.palette[i % region.palette.length];
      ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 24); ctx.closePath(); ctx.fill();
    }
  },
  dunes(ctx, rng, region) {
    const layers = [['rgba(221,161,94,0.55)', 215], ['rgba(212,145,74,0.75)', 262], ['rgba(198,128,58,0.92)', 306]];
    for (const [colour, base] of layers) {
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.moveTo(0, PANEL_H); ctx.lineTo(0, base + 30);
      ctx.bezierCurveTo(150, base - 55, 300, base + 38, 450, base - 28);
      ctx.bezierCurveTo(520, base - 55, 570, base - 10, PANEL_W, base + 6);
      ctx.lineTo(PANEL_W, PANEL_H); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,250,230,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const x = rng.range(20, 520), y = rng.range(250, 330);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 7, x + 62, y); ctx.stroke();
    }
  },
  snow(ctx, rng) {
    // Aurora ribbons + distant peaks.
    for (let band = 0; band < 3; band++) {
      const grad = ctx.createLinearGradient(0, 20 + band * 34, 0, 130 + band * 34);
      grad.addColorStop(0, 'rgba(90,255,190,0)');
      grad.addColorStop(0.5, `rgba(${band === 1 ? '170,120,255' : '90,255,190'},0.34)`);
      grad.addColorStop(1, 'rgba(90,255,190,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(0, 60 + band * 36);
      ctx.bezierCurveTo(170, 8 + band * 36, 380, 118 + band * 30, PANEL_W, 44 + band * 36);
      ctx.lineTo(PANEL_W, 118 + band * 36);
      ctx.bezierCurveTo(380, 178 + band * 28, 170, 74 + band * 36, 0, 128 + band * 36);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(190,222,240,0.9)';
    for (const [x, w, h] of [[-30, 240, 150], [170, 260, 185], [400, 250, 140]]) {
      ctx.beginPath(); ctx.moveTo(x, HORIZON + 30); ctx.lineTo(x + w / 2, HORIZON + 30 - h);
      ctx.lineTo(x + w, HORIZON + 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 26, HORIZON + 30 - h + 42); ctx.lineTo(x + w / 2, HORIZON + 30 - h);
      ctx.lineTo(x + w / 2 + 26, HORIZON + 30 - h + 42); ctx.lineTo(x + w / 2 + 8, HORIZON + 30 - h + 30);
      ctx.lineTo(x + w / 2 - 10, HORIZON + 30 - h + 38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(190,222,240,0.9)';
    }
  },
  space(ctx, rng, region) {
    // A ringed planet, a moon, and the greenhouse dome frame.
    ctx.fillStyle = region.palette[1];
    ctx.beginPath(); ctx.arc(492, 96, 52, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(492, 96, 52, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = region.palette[0]; ctx.fillRect(440, 74, 104, 15); ctx.fillRect(440, 108, 104, 11);
    ctx.restore();
    ctx.strokeStyle = region.palette[3]; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(492, 104, 86, 19, -0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e8ecf7';
    ctx.beginPath(); ctx.arc(96, 78, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160,170,200,0.8)';
    for (const [dx, dy, r] of [[-7, -4, 5], [8, 7, 4], [10, -10, 3]]) {
      ctx.beginPath(); ctx.arc(96 + dx, 78 + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    // Dome ribs.
    ctx.strokeStyle = 'rgba(184,193,236,0.4)'; ctx.lineWidth = 4;
    for (const t of [0.18, 0.5, 0.82]) {
      ctx.beginPath();
      ctx.ellipse(PANEL_W / 2, HORIZON + 40, PANEL_W * t, 330 * t + 40, 0, Math.PI, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(184,193,236,0.55)';
    ctx.beginPath(); ctx.moveTo(0, HORIZON + 30); ctx.lineTo(PANEL_W, HORIZON + 30); ctx.stroke();
  },
};

/** Paint a whole panel: backdrop, props, then markers / lens overlays. */
export function drawPanel(ctx, sceneDesc, built, side, overlay = {}) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawBackdrop(ctx, sceneDesc, built.backdropSeed);
  const props = side === 'a' ? built.propsA : built.propsB;
  for (const p of props) drawProp(ctx, p);
  if (overlay.markers) drawMarkers(ctx, built.differences, overlay.now || 0);
  if (overlay.hint) drawHintRing(ctx, overlay.hint, overlay.now || 0);
  if (overlay.lens) drawLens(ctx, overlay.lens);
  if (overlay.miss) drawMiss(ctx, overlay.miss, overlay.now || 0);
}

/** Found differences: gold ring + tick, mirrored on both panels. */
function drawMarkers(ctx, differences, now) {
  for (const d of differences) {
    if (!d.found) continue;
    const age = clamp((now - (d.foundAt || 0)) / 320, 0, 1);
    const pop = 1 + (1 - age) * 0.55;
    ctx.save();
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(29,36,64,0.55)'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pop, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1d2440'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pop + 3.5, 0, Math.PI * 2); ctx.stroke();
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5); ctx.stroke();
    ctx.restore();
  }
}

function drawHintRing(ctx, hint, now) {
  const pulse = 1 + Math.sin(now / 160) * 0.14;
  ctx.save();
  ctx.strokeStyle = '#6c4ab6'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.arc(hint.x, hint.y, hint.r * 1.5 * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawLens(ctx, lens) {
  ctx.save();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(lens.x, lens.y, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lens.x - 36, lens.y); ctx.lineTo(lens.x - 14, lens.y);
  ctx.moveTo(lens.x + 14, lens.y); ctx.lineTo(lens.x + 36, lens.y);
  ctx.moveTo(lens.x, lens.y - 36); ctx.lineTo(lens.x, lens.y - 14);
  ctx.moveTo(lens.x, lens.y + 14); ctx.lineTo(lens.x, lens.y + 36);
  ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(lens.x, lens.y, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawMiss(ctx, miss, now) {
  const age = clamp((now - miss.at) / 550, 0, 1);
  if (age >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - age;
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const r = 15 + age * 7;
  ctx.beginPath();
  ctx.moveTo(miss.x - r, miss.y - r); ctx.lineTo(miss.x + r, miss.y + r);
  ctx.moveTo(miss.x + r, miss.y - r); ctx.lineTo(miss.x - r, miss.y + r);
  ctx.stroke();
  ctx.restore();
}
