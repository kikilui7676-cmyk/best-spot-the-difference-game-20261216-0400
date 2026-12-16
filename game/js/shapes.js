// Vector prop painters. Every object in every scene is drawn by one of these
// functions — no images, no emoji in the pictures. A prop instance carries
// {x, y, s (half-size), c (main colour), c2 (accent), flip, variant}; painters
// draw centred on (x, y) inside roughly a 2s × 2s box, with a soft contact
// shadow so scenes read as places, not stickers.

const INK = 'rgba(29,36,64,0.85)';

function shadow(ctx, p) {
  ctx.save();
  ctx.fillStyle = 'rgba(29,36,64,0.16)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + p.s * 0.92, p.s * 0.85, p.s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
}
function box(ctx, x, y, w, h, fill, r = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}
function disc(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, colour, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

/** Wrap a painter with flip + shadow so individual painters stay simple. */
function prop(fn) {
  return (ctx, p) => {
    shadow(ctx, p);
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.flip) ctx.scale(-1, 1);
    fn(ctx, p.s, p.c, p.c2, p.variant);
    ctx.restore();
  };
}

export const PAINTERS = {
  boat: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s, s * .35], [s, s * .35], [s * .68, s * .85], [-s * .68, s * .85]], c);
    line(ctx, 0, s * .35, 0, -s * .95, INK, 3.5);
    poly(ctx, [[0, -s * .95], [0, s * .2], [s * .72, s * .2]], c2);
    poly(ctx, [[0, -s * .8], [0, s * .2], [-s * .55, s * .2]], '#fffaf0');
    disc(ctx, -s * .4, s * .58, s * .12, '#fffaf0'); disc(ctx, s * .05, s * .58, s * .12, '#fffaf0'); disc(ctx, s * .5, s * .58, s * .12, '#fffaf0');
  }),
  lighthouse: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .42, s], [s * .42, s], [s * .3, -s * .55], [-s * .3, -s * .55]], '#fffaf0');
    poly(ctx, [[-s * .37, s * .45], [s * .37, s * .45], [s * .34, s * .05], [-s * .34, s * .05]], c);
    poly(ctx, [[-s * .32, -s * .15], [s * .32, -s * .15], [s * .3, -s * .5], [-s * .3, -s * .5]], c);
    box(ctx, -s * .34, -s * .92, s * .68, s * .4, c2);
    poly(ctx, [[-s * .45, -s * .92], [s * .45, -s * .92], [0, -s * 1.25]], c);
    disc(ctx, 0, -s * .72, s * .14, '#ffe66d');
    box(ctx, -s * .13, s * .62, s * .26, s * .38, INK);
  }),
  crate: prop((ctx, s, c, c2) => {
    box(ctx, -s * .8, -s * .55, s * 1.6, s * 1.45, c, 4);
    line(ctx, -s * .8, -s * .55, s * .8, s * .9, c2, 4); line(ctx, s * .8, -s * .55, -s * .8, s * .9, c2, 4);
    box(ctx, -s * .8, -s * .55, s * 1.6, s * .3, c2, 4);
  }),
  barrel: prop((ctx, s, c, c2) => {
    ctx.beginPath();
    ctx.moveTo(-s * .55, -s * .8); ctx.quadraticCurveTo(-s * .85, 0, -s * .55, s * .9);
    ctx.lineTo(s * .55, s * .9); ctx.quadraticCurveTo(s * .85, 0, s * .55, -s * .8);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, -s * .68, -s * .35, s * .68, -s * .35, c2, 5); line(ctx, -s * .68, s * .45, s * .68, s * .45, c2, 5);
    ctx.beginPath(); ctx.ellipse(0, -s * .8, s * .55, s * .16, 0, 0, Math.PI * 2);
    ctx.fillStyle = c2; ctx.fill(); ctx.stroke();
  }),
  buoy: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .55, s * .8], [s * .55, s * .8], [s * .3, -s * .2], [-s * .3, -s * .2]], c);
    poly(ctx, [[-s * .44, s * .3], [s * .44, s * .3], [s * .38, s * .02], [-s * .38, s * .02]], '#fffaf0');
    line(ctx, 0, -s * .2, 0, -s * .75, INK, 4); disc(ctx, 0, -s * .85, s * .18, c2);
  }),
  gull: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .25, s * .72, s * .42, -.25, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-s * .2, s * .05], [-s * 1.05, -s * .55], [-s * .05, -s * .35]], c);
    disc(ctx, s * .58, -s * .12, s * .3, '#fffaf0');
    poly(ctx, [[s * .82, -s * .1], [s * 1.2, 0], [s * .8, s * .08]], c2);
    disc(ctx, s * .64, -s * .18, s * .06, INK);
    line(ctx, -s * .1, s * .62, -s * .1, s * .95, c2, 3); line(ctx, s * .25, s * .62, s * .25, s * .95, c2, 3);
  }),
  lamp: prop((ctx, s, c, c2) => {
    line(ctx, 0, s, 0, -s * .45, INK, 5);
    box(ctx, -s * .42, s * .82, s * .84, s * .18, INK);
    poly(ctx, [[-s * .4, -s * .4], [s * .4, -s * .4], [s * .28, -s * 1.05], [-s * .28, -s * 1.05]], c2);
    disc(ctx, 0, -s * .72, s * .17, '#ffe66d');
    poly(ctx, [[-s * .5, -s * 1.05], [s * .5, -s * 1.05], [0, -s * 1.35]], c);
  }),
  flag: prop((ctx, s, c, c2, v) => {
    line(ctx, -s * .55, s, -s * .55, -s * 1.1, INK, 4);
    if (v % 2 === 0) {
      poly(ctx, [[-s * .55, -s * 1.1], [s * .95, -s * .82], [-s * .55, -s * .5]], c);
      disc(ctx, -s * .18, -s * .8, s * .13, c2);
    } else {
      box(ctx, -s * .55, -s * 1.1, s * 1.45, s * .62, c, 2);
      box(ctx, -s * .55, -s * .9, s * 1.45, s * .2, c2, 0);
    }
  }),
  anchor: prop((ctx, s, c) => {
    line(ctx, 0, -s * .7, 0, s * .75, c, 7);
    line(ctx, -s * .5, -s * .35, s * .5, -s * .35, c, 6);
    disc(ctx, 0, -s * .9, s * .2, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(0, s * .1, s * .72, Math.PI * .15, Math.PI * .85);
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
    poly(ctx, [[-s * .85, s * .28], [-s * .45, s * .3], [-s * .68, s * .62]], c);
    poly(ctx, [[s * .85, s * .28], [s * .45, s * .3], [s * .68, s * .62]], c);
  }),
  fish: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(-s * .1, 0, s * .75, s * .42, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[s * .55, 0], [s * 1.05, -s * .45], [s * 1.05, s * .45]], c2);
    poly(ctx, [[-s * .25, -s * .35], [s * .1, -s * .7], [s * .25, -s * .3]], c2);
    disc(ctx, -s * .55, -s * .08, s * .09, INK);
    ctx.beginPath(); ctx.arc(-s * .3, 0, s * .3, -1.1, 1.1); ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.stroke();
  }),
  rope: prop((ctx, s, c, c2) => {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(0, s * .55 - i * s * .3, s * (.8 - i * .13), s * .26, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 ? c2 : c; ctx.lineWidth = 6; ctx.stroke();
    }
    line(ctx, s * .55, -s * .1, s * .95, -s * .6, c, 5);
  }),
  sign: prop((ctx, s, c, c2, v) => {
    line(ctx, 0, s, 0, -s * .1, INK, 5);
    box(ctx, -s * .95, -s * 1.05, s * 1.9, s * .95, c, 6);
    const glyphs = ['★', '☀', '♥', '☾', '✿', '⚑'];
    ctx.fillStyle = c2; ctx.font = `900 ${s * .85}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyphs[v % glyphs.length], 0, -s * .55);
  }),
  stall: prop((ctx, s, c, c2) => {
    box(ctx, -s * .95, s * .1, s * 1.9, s * .85, c2, 4);
    line(ctx, -s * .85, s * .1, -s * .85, -s * .7, INK, 4); line(ctx, s * .85, s * .1, s * .85, -s * .7, INK, 4);
    for (let i = 0; i < 5; i++) {
      poly(ctx, [[-s + i * s * .4, -s * .68], [-s + (i + 1) * s * .4, -s * .68],
        [-s * .88 + (i + 1) * s * .4, -s * 1.12], [-s * .88 + i * s * .4, -s * 1.12]], i % 2 ? '#fffaf0' : c);
    }
    disc(ctx, -s * .55, -s * .12, s * .2, c); disc(ctx, -s * .12, -s * .18, s * .22, c2);
    disc(ctx, s * .32, -s * .12, s * .2, c); disc(ctx, s * .68, -s * .18, s * .18, '#ffd166');
  }),
  lantern: prop((ctx, s, c, c2) => {
    line(ctx, 0, -s * 1.3, 0, -s * .85, INK, 3);
    ctx.beginPath(); ctx.ellipse(0, 0, s * .62, s * .85, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const k of [-.45, 0, .45]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(s * k) + 2, s * .85, 0, 0, Math.PI * 2);
      ctx.strokeStyle = c2; ctx.lineWidth = 2.5; ctx.stroke();
    }
    box(ctx, -s * .3, -s * .98, s * .6, s * .16, c2); box(ctx, -s * .3, s * .82, s * .6, s * .16, c2);
    line(ctx, 0, s * .98, 0, s * 1.3, c2, 4);
  }),
  jar: prop((ctx, s, c, c2) => {
    box(ctx, -s * .5, -s * .55, s, s * 1.45, c, 9);
    box(ctx, -s * .38, -s * .88, s * .76, s * .34, c2, 5);
    box(ctx, -s * .34, -s * .1, s * .68, s * .55, '#fffaf0', 4);
    disc(ctx, 0, s * .17, s * .15, c);
  }),
  banner: prop((ctx, s, c, c2) => {
    line(ctx, -s * 1.05, -s * .9, s * 1.05, -s * .9, INK, 3);
    for (let i = 0; i < 5; i++) {
      const x = -s * .92 + i * s * .46;
      poly(ctx, [[x, -s * .9], [x + s * .4, -s * .9], [x + s * .2, -s * .28]], i % 2 ? c2 : c);
    }
    line(ctx, -s * 1.05, -s * .9, -s * 1.05, s, INK, 4); line(ctx, s * 1.05, -s * .9, s * 1.05, s, INK, 4);
  }),
  stool: prop((ctx, s, c, c2) => {
    box(ctx, -s * .75, -s * .45, s * 1.5, s * .34, c, 6);
    line(ctx, -s * .55, -s * .1, -s * .68, s * .95, c2, 6); line(ctx, s * .55, -s * .1, s * .68, s * .95, c2, 6);
    line(ctx, -s * .62, s * .5, s * .62, s * .5, c2, 4);
  }),
  umbrella: prop((ctx, s, c, c2) => {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -s * .95);
      ctx.arc(0, -s * .1, s * 1.05, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
      ctx.closePath(); ctx.fillStyle = i % 2 ? c2 : c; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    line(ctx, 0, -s * .95, 0, s * .8, INK, 4);
    ctx.beginPath(); ctx.arc(s * .18, s * .8, s * .18, Math.PI, 0, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  }),
  cat: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .45, s * .62, s * .5, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, s * .42, -s * .28, s * .42, c);
    poly(ctx, [[s * .12, -s * .55], [s * .2, -s * .95], [s * .45, -s * .62]], c);
    poly(ctx, [[s * .5, -s * .62], [s * .78, -s * .92], [s * .82, -s * .45]], c);
    disc(ctx, s * .3, -s * .3, s * .06, INK); disc(ctx, s * .58, -s * .3, s * .06, INK);
    poly(ctx, [[s * .4, -s * .16], [s * .5, -s * .16], [s * .45, -s * .08]], c2);
    ctx.beginPath(); ctx.moveTo(-s * .55, s * .6);
    ctx.quadraticCurveTo(-s * 1.15, s * .3, -s * 1.0, -s * .35);
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    line(ctx, -s * .2, s * .9, s * .45, s * .9, c2, 5);
  }),
  basket: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .85, -s * .25], [s * .85, -s * .25], [s * .6, s * .9], [-s * .6, s * .9]], c);
    line(ctx, -s * .76, s * .18, s * .76, s * .18, c2, 4); line(ctx, -s * .68, s * .55, s * .68, s * .55, c2, 4);
    ctx.beginPath(); ctx.arc(0, -s * .25, s * .62, Math.PI, 0);
    ctx.strokeStyle = c2; ctx.lineWidth = 5; ctx.stroke();
    disc(ctx, -s * .35, -s * .42, s * .22, c2); disc(ctx, s * .05, -s * .52, s * .24, '#ef476f'); disc(ctx, s * .42, -s * .42, s * .22, '#ffd166');
  }),
  pot: prop((ctx, s, c, c2) => {
    box(ctx, -s * .8, -s * .35, s * 1.6, s * 1.2, c, 8);
    box(ctx, -s * .88, -s * .55, s * 1.76, s * .24, c2, 6);
    disc(ctx, 0, -s * .72, s * .14, INK);
    ctx.beginPath(); ctx.arc(-s * .92, s * .1, s * .2, Math.PI * .5, Math.PI * 1.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(s * .92, s * .1, s * .2, -Math.PI * .5, Math.PI * .5);
    ctx.stroke();
    line(ctx, -s * .4, s * .95, s * .4, s * .95, c2, 5);
  }),
  kettle: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .3, s * .72, s * .6, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-s * .62, s * .1], [-s * 1.1, -s * .45], [-s * .4, -s * .25]], c2);
    ctx.beginPath(); ctx.arc(0, -s * .25, s * .55, Math.PI, 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    disc(ctx, 0, -s * .38, s * .13, c2);
    line(ctx, -s * .5, s * .92, s * .5, s * .92, INK, 5);
  }),
  mug: prop((ctx, s, c, c2) => {
    box(ctx, -s * .55, -s * .6, s * 1.1, s * 1.45, c, 7);
    ctx.beginPath(); ctx.arc(s * .72, s * .1, s * .34, -Math.PI * .45, Math.PI * .45);
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
    box(ctx, -s * .55, -s * .6, s * 1.1, s * .3, c2, 7);
    disc(ctx, 0, s * .35, s * .2, c2);
  }),
  plate: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .25, s * .95, s * .5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * .25, s * .62, s * .3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke();
    disc(ctx, -s * .25, s * .18, s * .17, c); disc(ctx, s * .22, s * .3, s * .15, c2); disc(ctx, s * .02, s * .05, s * .12, '#8ac926');
  }),
  clock: prop((ctx, s, c, c2, v) => {
    disc(ctx, 0, 0, s * .92, '#fffaf0');
    disc(ctx, 0, 0, s * .92, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(0, 0, s * .92, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      line(ctx, Math.cos(a) * s * .72, Math.sin(a) * s * .72, Math.cos(a) * s * .82, Math.sin(a) * s * .82, INK, 3);
    }
    const ha = (v % 12) * Math.PI / 6 - Math.PI / 2, ma = ((v * 7) % 60) * Math.PI / 30 - Math.PI / 2;
    line(ctx, 0, 0, Math.cos(ha) * s * .45, Math.sin(ha) * s * .45, INK, 6);
    line(ctx, 0, 0, Math.cos(ma) * s * .68, Math.sin(ma) * s * .68, c2, 4);
    disc(ctx, 0, 0, s * .09, c);
  }),
  plant: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .5, s * .25], [s * .5, s * .25], [s * .38, s * .95], [-s * .38, s * .95]], c2);
    box(ctx, -s * .58, s * .05, s * 1.16, s * .24, c2, 4);
    for (const [dx, dy, r] of [[-.45, -.35, .34], [0, -.62, .4], [.45, -.35, .34], [-.2, -.15, .3], [.22, -.12, .3]]) {
      disc(ctx, dx * s, dy * s, r * s, c);
    }
    disc(ctx, -s * .18, -s * .5, s * .1, '#ef476f'); disc(ctx, s * .3, -s * .32, s * .1, '#ffd166');
  }),
  tree: prop((ctx, s, c, c2) => {
    box(ctx, -s * .13, s * .25, s * .26, s * .75, '#7f5539', 4);
    disc(ctx, 0, -s * .45, s * .62, c); disc(ctx, -s * .5, -s * .05, s * .45, c); disc(ctx, s * .5, -s * .05, s * .45, c);
    disc(ctx, -s * .3, -s * .5, s * .11, c2); disc(ctx, s * .28, -s * .28, s * .11, c2);
    disc(ctx, s * .05, -s * .75, s * .11, c2); disc(ctx, -s * .55, s * .02, s * .1, c2);
  }),
  pine: prop((ctx, s, c, c2) => {
    box(ctx, -s * .11, s * .55, s * .22, s * .45, '#7f5539', 3);
    poly(ctx, [[-s * .75, s * .65], [s * .75, s * .65], [0, -s * .05]], c);
    poly(ctx, [[-s * .58, s * .1], [s * .58, s * .1], [0, -s * .6]], c);
    poly(ctx, [[-s * .4, -s * .45], [s * .4, -s * .45], [0, -s * 1.15]], c);
    disc(ctx, -s * .3, s * .35, s * .09, c2); disc(ctx, s * .25, -s * .15, s * .09, c2); disc(ctx, 0, -s * .7, s * .09, '#ffd166');
  }),
  flower: prop((ctx, s, c, c2) => {
    line(ctx, 0, s * .95, 0, -s * .1, '#386641', 5);
    ctx.beginPath(); ctx.ellipse(-s * .28, s * .45, s * .3, s * .14, -.6, 0, Math.PI * 2);
    ctx.fillStyle = '#5a9367'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * .38, -s * .45 + Math.sin(a) * s * .38, s * .3, s * .2, a, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    }
    disc(ctx, 0, -s * .45, s * .24, c2);
  }),
  mushroom: prop((ctx, s, c, c2) => {
    box(ctx, -s * .26, s * .05, s * .52, s * .85, '#fff3e0', 8);
    ctx.beginPath(); ctx.arc(0, s * .12, s * .85, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, -s * .4, -s * .35, s * .14, c2); disc(ctx, s * .18, -s * .58, s * .17, c2); disc(ctx, s * .52, -s * .22, s * .11, c2);
  }),
  butterfly: prop((ctx, s, c, c2) => {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * s * .48, -s * .32, s * .5, s * .34, side * -.5, 0, Math.PI * 2);
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(side * s * .42, s * .35, s * .4, s * .28, side * .5, 0, Math.PI * 2);
      ctx.fillStyle = c2; ctx.fill(); ctx.stroke();
      disc(ctx, side * s * .55, -s * .38, s * .12, '#fffaf0');
    }
    ctx.beginPath(); ctx.ellipse(0, 0, s * .14, s * .62, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK; ctx.fill();
    line(ctx, 0, -s * .55, -s * .35, -s * .95, INK, 3); line(ctx, 0, -s * .55, s * .35, -s * .95, INK, 3);
  }),
  bee: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .15, s * .68, s * .5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const dx of [-.28, .05, .38]) line(ctx, dx * s, -s * .28, dx * s, s * .58, INK, 8);
    ctx.beginPath(); ctx.ellipse(-s * .15, -s * .5, s * .42, s * .22, -.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,235,255,0.85)'; ctx.fill(); ctx.stroke();
    disc(ctx, -s * .5, s * .02, s * .07, INK);
    poly(ctx, [[s * .62, s * .15], [s * .95, s * .25], [s * .6, s * .35]], c);
  }),
  fence: prop((ctx, s, c, c2) => {
    for (let i = 0; i < 4; i++) {
      const x = -s * .9 + i * s * .6;
      poly(ctx, [[x, s * .9], [x, -s * .55], [x + s * .19, -s * .85], [x + s * .38, -s * .55], [x + s * .38, s * .9]], c);
    }
    box(ctx, -s * .98, -s * .3, s * 1.96, s * .2, c2, 3);
    box(ctx, -s * .98, s * .35, s * 1.96, s * .2, c2, 3);
  }),
  bench: prop((ctx, s, c, c2) => {
    box(ctx, -s * .95, -s * .75, s * 1.9, s * .22, c, 4);
    box(ctx, -s * .95, -s * .38, s * 1.9, s * .22, c, 4);
    box(ctx, -s * 1.0, s * .12, s * 2.0, s * .24, c2, 4);
    line(ctx, -s * .75, s * .36, -s * .75, s * .95, INK, 6); line(ctx, s * .75, s * .36, s * .75, s * .95, INK, 6);
    line(ctx, -s * .85, -s * .75, -s * .85, s * .12, INK, 5); line(ctx, s * .85, -s * .75, s * .85, s * .12, INK, 5);
  }),
  fountain: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .72, s * .95, s * .3, 0, 0, Math.PI * 2);
    ctx.fillStyle = c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * .66, s * .78, s * .2, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8ecae6'; ctx.fill();
    box(ctx, -s * .12, -s * .3, s * .24, s * .95, c, 4);
    ctx.beginPath(); ctx.ellipse(0, -s * .35, s * .48, s * .16, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    for (const dx of [-.55, -.28, 0, .28, .55]) {
      ctx.beginPath(); ctx.moveTo(0, -s * .85);
      ctx.quadraticCurveTo(dx * s * 1.3, -s * .6, dx * s * 1.5, s * .55);
      ctx.strokeStyle = '#4db8e8'; ctx.lineWidth = 3.5; ctx.stroke();
    }
    disc(ctx, 0, -s * .9, s * .13, c);
  }),
  bird: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .2, s * .62, s * .45, -.3, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .08, s * .38, s * .38, s * .26, -.3, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    poly(ctx, [[-s * .45, s * .3], [-s * 1.05, s * .75], [-s * .3, s * .62]], c2);
    disc(ctx, s * .48, -s * .22, s * .32, c);
    poly(ctx, [[s * .74, -s * .22], [s * 1.08, -s * .1], [s * .72, -s * .04]], '#f2b705');
    disc(ctx, s * .55, -s * .28, s * .06, INK);
    line(ctx, -s * .05, s * .62, -s * .05, s * .95, INK, 3); line(ctx, s * .22, s * .6, s * .22, s * .95, INK, 3);
  }),
  rock: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .9, s * .85], [-s * .75, s * .05], [-s * .25, -s * .55], [s * .4, -s * .7], [s * .88, s * .1], [s * .8, s * .85]], c);
    poly(ctx, [[-s * .25, -s * .55], [s * .4, -s * .7], [s * .35, s * .05], [-s * .3, s * .2]], c2);
    line(ctx, -s * .6, s * .45, s * .1, s * .3, INK, 2.5);
  }),
  train: prop((ctx, s, c, c2) => {
    box(ctx, -s * 1.05, -s * .15, s * 1.55, s * .75, c, 6);
    box(ctx, s * .5, -s * .85, s * .58, s * 1.45, c, 6);
    box(ctx, -s * 1.05, -s * .75, s * .3, s * .62, c2, 4);
    box(ctx, s * .6, -s * .72, s * .38, s * .42, '#cdeffd', 4);
    box(ctx, -s * .6, -s * .02, s * .34, s * .3, '#cdeffd', 3);
    box(ctx, -s * .12, -s * .02, s * .34, s * .3, '#cdeffd', 3);
    poly(ctx, [[-s * 1.18, s * .6], [-s * .85, s * .6], [-s * 1.05, s * .25]], c2);
    disc(ctx, -s * .65, s * .78, s * .24, INK); disc(ctx, s * .05, s * .78, s * .24, INK); disc(ctx, s * .78, s * .78, s * .28, INK);
    disc(ctx, -s * .65, s * .78, s * .09, c2); disc(ctx, s * .78, s * .78, s * .1, c2);
    disc(ctx, -s * .9, -s * 1.0, s * .2, 'rgba(255,255,255,0.9)');
    disc(ctx, -s * .68, -s * 1.22, s * .27, 'rgba(255,255,255,0.85)');
  }),
  suitcase: prop((ctx, s, c, c2) => {
    box(ctx, -s * .85, -s * .45, s * 1.7, s * 1.35, c, 9);
    line(ctx, -s * .85, s * .22, s * .85, s * .22, c2, 5);
    box(ctx, -s * .3, -s * .85, s * .6, s * .42, 'rgba(0,0,0,0)', 8);
    ctx.beginPath(); ctx.roundRect(-s * .3, -s * .85, s * .6, s * .42, 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    box(ctx, -s * .55, -s * .28, s * .4, s * .3, c2, 3);
    disc(ctx, s * .45, s * .55, s * .16, '#fffaf0');
  }),
  poster: prop((ctx, s, c, c2, v) => {
    box(ctx, -s * .68, -s * 1.0, s * 1.36, s * 1.95, '#fffaf0', 4);
    box(ctx, -s * .68, -s * 1.0, s * 1.36, s * .5, c, 4);
    disc(ctx, 0, s * .05, s * .34, c2);
    for (let i = 0; i < 3; i++) line(ctx, -s * .45, s * .55 + i * s * .18, s * .45 - (i === v % 3 ? s * .3 : 0), s * .55 + i * s * .18, INK, 3.5);
  }),
  owl: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .1, s * .58, s * .78, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-s * .5, -s * .55], [-s * .55, -s * 1.0], [-s * .15, -s * .68]], c);
    poly(ctx, [[s * .5, -s * .55], [s * .55, -s * 1.0], [s * .15, -s * .68]], c);
    disc(ctx, -s * .26, -s * .32, s * .24, '#fffaf0'); disc(ctx, s * .26, -s * .32, s * .24, '#fffaf0');
    disc(ctx, -s * .26, -s * .32, s * .1, INK); disc(ctx, s * .26, -s * .32, s * .1, INK);
    poly(ctx, [[-s * .1, -s * .1], [s * .1, -s * .1], [0, s * .08]], '#f2b705');
    ctx.beginPath(); ctx.ellipse(0, s * .48, s * .36, s * .34, 0, 0, Math.PI * 2);
    ctx.fillStyle = c2; ctx.fill();
    line(ctx, -s * .55, s * .92, s * .55, s * .92, '#7f5539', 6);
  }),
  fox: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(-s * .1, s * .42, s * .68, s * .44, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[s * .3, -s * .05], [s * .95, s * .18], [s * .45, s * .42]], c);
    poly(ctx, [[s * .28, -s * .12], [s * .36, -s * .62], [s * .58, -s * .2]], c);
    poly(ctx, [[s * .55, -s * .18], [s * .78, -s * .6], [s * .82, -s * .05]], c);
    disc(ctx, s * .55, s * .08, s * .06, INK); disc(ctx, s * .92, s * .2, s * .07, INK);
    ctx.beginPath(); ctx.moveTo(-s * .65, s * .35);
    ctx.quadraticCurveTo(-s * 1.25, s * .05, -s * 1.05, -s * .5);
    ctx.quadraticCurveTo(-s * .8, -s * .15, -s * .5, s * .1);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    disc(ctx, -s * 1.02, -s * .42, s * .16, c2);
    line(ctx, -s * .35, s * .8, -s * .35, s * 1.0, INK, 5); line(ctx, s * .3, s * .8, s * .3, s * 1.0, INK, 5);
  }),
  tent: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * 1.0, s * .9], [s * 1.0, s * .9], [0, -s * .85]], c);
    poly(ctx, [[-s * .38, s * .9], [s * .38, s * .9], [0, -s * .05]], c2);
    line(ctx, 0, -s * .85, 0, -s * 1.15, INK, 3.5);
    poly(ctx, [[0, -s * 1.15], [s * .42, -s * 1.02], [0, -s * .88]], c2);
    line(ctx, -s * 1.0, s * .9, -s * 1.25, s * .55, INK, 2.5); line(ctx, s * 1.0, s * .9, s * 1.25, s * .55, INK, 2.5);
  }),
  campfire: prop((ctx, s, c, c2) => {
    line(ctx, -s * .7, s * .85, s * .55, s * .5, '#7f5539', 9);
    line(ctx, s * .7, s * .85, -s * .55, s * .5, '#5d3d26', 9);
    poly(ctx, [[-s * .45, s * .55], [0, -s * .95], [s * .45, s * .55], [s * .2, s * .72], [-s * .2, s * .72]], c);
    poly(ctx, [[-s * .26, s * .58], [0, -s * .4], [s * .26, s * .58]], '#ffd166');
    poly(ctx, [[-s * .12, s * .6], [0, -s * .05], [s * .12, s * .6]], c2);
    disc(ctx, -s * .75, s * .9, s * .16, '#8d99ae'); disc(ctx, s * .78, s * .9, s * .16, '#8d99ae');
  }),
  shell: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.arc(0, s * .55, s * .85, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + i * Math.PI / 4;
      line(ctx, 0, s * .55, Math.cos(a) * s * .85, s * .55 + Math.sin(a) * s * .85, c2, 3.5);
    }
    ctx.beginPath(); ctx.arc(0, s * .55, s * .5, Math.PI, 0);
    ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.stroke();
  }),
  crab: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .3, s * .62, s * .42, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const side of [-1, 1]) {
      disc(ctx, side * s * .85, -s * .25, s * .3, c);
      poly(ctx, [[side * s * .85, -s * .55], [side * s * 1.15, -s * .85], [side * s * .98, -s * .3]], c2);
      for (let i = 0; i < 3; i++) {
        line(ctx, side * s * .55, s * (.45 + i * .16), side * s * 1.05, s * (.6 + i * .18), c, 5);
      }
      line(ctx, side * s * .2, -s * .05, side * s * .26, -s * .45, INK, 3.5);
      disc(ctx, side * s * .27, -s * .5, s * .1, '#fffaf0'); disc(ctx, side * s * .27, -s * .5, s * .05, INK);
    }
  }),
  palm: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.moveTo(0, s);
    ctx.quadraticCurveTo(s * .18, s * .1, s * .42, -s * .55);
    ctx.strokeStyle = '#9c6644'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.05 + i * 0.18);
      ctx.beginPath(); ctx.moveTo(s * .42, -s * .55);
      ctx.quadraticCurveTo(s * .42 + Math.cos(a) * s * .75, -s * .55 - Math.sin(a) * s * .55,
        s * .42 + Math.cos(a) * s * 1.15, -s * .55 - Math.sin(a) * s * .3 + s * .35);
      ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
    }
    disc(ctx, s * .3, -s * .42, s * .13, c2); disc(ctx, s * .55, -s * .4, s * .13, c2);
  }),
  bucket: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .62, -s * .45], [s * .62, -s * .45], [s * .48, s * .9], [-s * .48, s * .9]], c);
    box(ctx, -s * .68, -s * .62, s * 1.36, s * .2, c2, 5);
    ctx.beginPath(); ctx.arc(0, -s * .5, s * .6, Math.PI, 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    disc(ctx, 0, s * .25, s * .22, c2);
  }),
  ball: prop((ctx, s, c, c2) => {
    disc(ctx, 0, 0, s * .85, '#fffaf0');
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, s * .85, 0, Math.PI * 2); ctx.clip();
    box(ctx, -s * .85, -s * .85, s * .55, s * 1.7, c, 0);
    box(ctx, s * .3, -s * .85, s * .55, s * 1.7, c2, 0);
    box(ctx, -s * .85, -s * .18, s * 1.7, s * .36, c, 0);
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, s * .85, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }),
  starfish: prop((ctx, s, c, c2) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .45 : s * .95;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, c);
    disc(ctx, 0, 0, s * .13, c2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      disc(ctx, Math.cos(a) * s * .55, Math.sin(a) * s * .55, s * .08, c2);
    }
  }),
  towel: prop((ctx, s, c, c2) => {
    box(ctx, -s * .95, -s * .55, s * 1.9, s * 1.35, c, 6);
    for (let i = 0; i < 4; i++) box(ctx, -s * .95, -s * .55 + i * s * .36, s * 1.9, s * .17, i % 2 ? '#fffaf0' : c2, 0);
    disc(ctx, s * .55, -s * .2, s * .2, '#ffd166');
  }),
  gear: prop((ctx, s, c, c2, v) => {
    ctx.save(); ctx.rotate(v * 0.4);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 4);
      box(ctx, -s * .16, -s * 1.0, s * .32, s * .42, c, 3);
      ctx.restore();
    }
    disc(ctx, 0, 0, s * .72, c);
    disc(ctx, 0, 0, s * .34, c2);
    disc(ctx, 0, 0, s * .16, '#fffaf0');
    ctx.restore();
  }),
  wrench: prop((ctx, s, c, c2) => {
    ctx.save(); ctx.rotate(-0.7);
    box(ctx, -s * .15, -s * .35, s * .3, s * 1.35, c, 7);
    ctx.beginPath(); ctx.arc(0, -s * .58, s * .42, Math.PI * .35, Math.PI * 1.95);
    ctx.lineTo(0, -s * .58); ctx.closePath();
    ctx.fillStyle = c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    disc(ctx, 0, s * .8, s * .11, '#fffaf0');
    ctx.restore();
  }),
  robot: prop((ctx, s, c, c2) => {
    box(ctx, -s * .55, -s * .15, s * 1.1, s * .95, c, 10);
    box(ctx, -s * .62, -s * 1.0, s * 1.24, s * .8, c2, 12);
    disc(ctx, -s * .28, -s * .62, s * .13, '#7bf1d3'); disc(ctx, s * .28, -s * .62, s * .13, '#7bf1d3');
    box(ctx, -s * .3, -s * .38, s * .6, s * .12, INK, 5);
    line(ctx, 0, -s * 1.0, 0, -s * 1.3, INK, 4); disc(ctx, 0, -s * 1.38, s * .12, '#ef476f');
    disc(ctx, 0, s * .3, s * .2, '#ffd166');
    line(ctx, -s * .55, s * .1, -s * .95, s * .55, c, 9); line(ctx, s * .55, s * .1, s * .95, -s * .3, c, 9);
    disc(ctx, -s * .98, s * .6, s * .14, c2); disc(ctx, s * .98, -s * .35, s * .14, c2);
  }),
  house: prop((ctx, s, c, c2) => {
    box(ctx, -s * .78, -s * .15, s * 1.56, s * 1.1, '#fff3e0', 4);
    poly(ctx, [[-s * .98, -s * .12], [s * .98, -s * .12], [0, -s * 1.0]], c);
    box(ctx, s * .42, -s * .88, s * .26, s * .5, '#9c6644', 3);
    box(ctx, -s * .18, s * .3, s * .4, s * .65, c2, 4);
    disc(ctx, s * .1, s * .62, s * .05, '#ffd166');
    box(ctx, -s * .62, s * .12, s * .34, s * .34, '#cdeffd', 3);
    box(ctx, s * .34, s * .12, s * .34, s * .34, '#cdeffd', 3);
    line(ctx, -s * .45, s * .12, -s * .45, s * .46, INK, 2.5);
  }),
  well: prop((ctx, s, c, c2) => {
    poly(ctx, [[-s * .7, s * .95], [-s * .6, s * .25], [s * .6, s * .25], [s * .7, s * .95]], c);
    line(ctx, -s * .64, s * .6, s * .64, s * .6, c2, 4);
    line(ctx, -s * .62, s * .25, -s * .62, -s * .7, '#7f5539', 6);
    line(ctx, s * .62, s * .25, s * .62, -s * .7, '#7f5539', 6);
    poly(ctx, [[-s * .9, -s * .62], [s * .9, -s * .62], [0, -s * 1.2]], c2);
    line(ctx, 0, -s * .7, 0, -s * .05, INK, 3);
    box(ctx, -s * .2, -s * .05, s * .4, s * .34, c2, 3);
  }),
  cart: prop((ctx, s, c, c2) => {
    box(ctx, -s * .95, -s * .45, s * 1.9, s * .62, c, 5);
    line(ctx, -s * .95, -s * .14, s * .95, -s * .14, c2, 4);
    disc(ctx, -s * .55, s * .55, s * .38, '#7f5539'); disc(ctx, s * .55, s * .55, s * .38, '#7f5539');
    disc(ctx, -s * .55, s * .55, s * .13, c2); disc(ctx, s * .55, s * .55, s * .13, c2);
    disc(ctx, -s * .5, -s * .62, s * .26, c2); disc(ctx, 0, -s * .72, s * .28, '#ffd166'); disc(ctx, s * .5, -s * .62, s * .26, '#ef476f');
    line(ctx, s * .95, -s * .2, s * 1.3, s * .25, INK, 5);
  }),
  cactus: prop((ctx, s, c, c2) => {
    box(ctx, -s * .26, -s * 1.0, s * .52, s * 1.95, c, 16);
    box(ctx, -s * .85, -s * .45, s * .34, s * .75, c, 14);
    box(ctx, -s * .85, -s * .12, s * .62, s * .32, c, 12);
    box(ctx, s * .52, -s * .7, s * .34, s * .8, c, 14);
    box(ctx, s * .24, -s * .22, s * .62, s * .32, c, 12);
    disc(ctx, 0, -s * 1.08, s * .17, c2);
    for (const [dx, dy] of [[-.1, -.6], [.12, -.2], [-.08, .3], [.1, .65]]) {
      line(ctx, dx * s - 4, dy * s, dx * s + 4, dy * s, '#e9f5db', 2.5);
    }
  }),
  camel: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(-s * .1, s * .05, s * .78, s * .42, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * .35, -s * .32, s * .3, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * .18, -s * .36, s * .32, Math.PI, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    box(ctx, -s * .32, -s * .62, s * .62, s * .3, c2, 5);
    ctx.beginPath(); ctx.moveTo(s * .55, -s * .15);
    ctx.quadraticCurveTo(s * .95, -s * .55, s * .9, -s * .95);
    ctx.strokeStyle = c; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .98, -s * .98, s * .26, s * .17, .3, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    disc(ctx, s * .92, -s * 1.04, s * .05, INK);
    for (const dx of [-.55, -.25, .3, .58]) line(ctx, dx * s, s * .38, dx * s, s * 1.0, c, 7);
    line(ctx, -s * .82, -s * .1, -s * .95, s * .45, c, 5);
  }),
  sun: prop((ctx, s, c, c2) => {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(ctx, Math.cos(a) * s * .62, Math.sin(a) * s * .62, Math.cos(a) * s * .98, Math.sin(a) * s * .98, c2, 6);
    }
    disc(ctx, 0, 0, s * .58, c);
    disc(ctx, -s * .18, -s * .1, s * .07, INK); disc(ctx, s * .18, -s * .1, s * .07, INK);
    ctx.beginPath(); ctx.arc(0, s * .05, s * .26, Math.PI * .15, Math.PI * .85);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  }),
  bones: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, -s * .15, s * .55, s * .42, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fefae0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    box(ctx, -s * .3, s * .18, s * .6, s * .3, '#fefae0', 5);
    disc(ctx, -s * .22, -s * .18, s * .14, INK); disc(ctx, s * .22, -s * .18, s * .14, INK);
    poly(ctx, [[-s * .07, s * .05], [s * .07, s * .05], [0, s * .2]], INK);
    for (let i = 0; i < 4; i++) line(ctx, -s * .22 + i * s * .15, s * .24, -s * .22 + i * s * .15, s * .44, INK, 3);
    line(ctx, -s * .85, s * .8, s * .7, s * .55, '#fefae0', 8);
    disc(ctx, -s * .88, s * .74, s * .13, '#fefae0'); disc(ctx, s * .74, s * .5, s * .13, '#fefae0');
    disc(ctx, 0, -s * .62, s * .1, c2);
  }),
  penguin: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.ellipse(0, s * .05, s * .55, s * .85, 0, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * .3, s * .36, s * .55, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    disc(ctx, -s * .2, -s * .48, s * .08, '#fffaf0'); disc(ctx, s * .2, -s * .48, s * .08, '#fffaf0');
    disc(ctx, -s * .2, -s * .48, s * .04, INK); disc(ctx, s * .2, -s * .48, s * .04, INK);
    poly(ctx, [[-s * .12, -s * .34], [s * .12, -s * .34], [0, -s * .18]], '#f2b705');
    ctx.beginPath(); ctx.ellipse(-s * .58, s * .1, s * .16, s * .45, .35, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .58, s * .1, s * .16, s * .45, -.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-s * .28, s * .95, s * .24, s * .1, 0, 0, Math.PI * 2);
    ctx.fillStyle = c2; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * .28, s * .95, s * .24, s * .1, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    box(ctx, -s * .4, -s * .78, s * .8, s * .18, c2, 7);
  }),
  igloo: prop((ctx, s, c, c2) => {
    ctx.beginPath(); ctx.arc(0, s * .75, s * .95, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * .75, s * .62, Math.PI, 0); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * .75, s * .3, Math.PI, 0); ctx.stroke();
    line(ctx, -s * .95, s * .75, s * .95, s * .75, c, 3);
    ctx.beginPath(); ctx.arc(s * .42, s * .78, s * .3, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c2; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
  }),
  sled: prop((ctx, s, c, c2) => {
    for (let i = 0; i < 3; i++) box(ctx, -s * .85, -s * .35 + i * s * .28, s * 1.7, s * .18, i % 2 ? c2 : c, 4);
    line(ctx, -s * .6, s * .45, -s * .6, s * .78, INK, 5); line(ctx, s * .55, s * .45, s * .55, s * .78, INK, 5);
    ctx.beginPath(); ctx.moveTo(-s * 1.0, s * .82); ctx.lineTo(s * .8, s * .82);
    ctx.quadraticCurveTo(s * 1.15, s * .8, s * 1.12, s * .42);
    ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    box(ctx, -s * .5, -s * .85, s * .7, s * .5, c2, 5);
    line(ctx, -s * .15, -s * .85, -s * .15, -s * .35, INK, 3.5);
  }),
  star: prop((ctx, s, c, c2) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .42 : s * .95;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, c);
    disc(ctx, -s * .14, -s * .08, s * .06, INK); disc(ctx, s * .16, -s * .08, s * .06, INK);
    ctx.beginPath(); ctx.arc(0, s * .05, s * .2, Math.PI * .15, Math.PI * .85);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    disc(ctx, 0, -s * .55, s * .08, c2);
  }),
  rocket: prop((ctx, s, c, c2) => {
    ctx.save(); ctx.rotate(0.5);
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.15);
    ctx.quadraticCurveTo(s * .5, -s * .5, s * .45, s * .45);
    ctx.lineTo(-s * .45, s * .45);
    ctx.quadraticCurveTo(-s * .5, -s * .5, 0, -s * 1.15);
    ctx.closePath(); ctx.fillStyle = '#fffaf0'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-s * .45, s * .1], [-s * .85, s * .75], [-s * .42, s * .6]], c);
    poly(ctx, [[s * .45, s * .1], [s * .85, s * .75], [s * .42, s * .6]], c);
    disc(ctx, 0, -s * .35, s * .22, c2);
    box(ctx, -s * .45, s * .28, s * .9, s * .18, c, 3);
    poly(ctx, [[-s * .22, s * .55], [s * .22, s * .55], [0, s * 1.15]], '#ffd166');
    poly(ctx, [[-s * .12, s * .55], [s * .12, s * .55], [0, s * .9]], c);
    ctx.restore();
  }),
  planet: prop((ctx, s, c, c2) => {
    disc(ctx, 0, 0, s * .68, c);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, s * .68, 0, Math.PI * 2); ctx.clip();
    box(ctx, -s * .7, -s * .35, s * 1.4, s * .22, c2, 0);
    box(ctx, -s * .7, s * .12, s * 1.4, s * .18, c2, 0);
    disc(ctx, -s * .3, s * .42, s * .16, c2);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, s * .12, s * 1.05, s * .26, -.28, 0, Math.PI * 2);
    ctx.strokeStyle = c2; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * .68, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }),
  satellite: prop((ctx, s, c, c2) => {
    box(ctx, -s * .32, -s * .42, s * .64, s * .84, c2, 6);
    disc(ctx, 0, -s * .1, s * .16, '#7bf1d3');
    for (const side of [-1, 1]) {
      box(ctx, side < 0 ? -s * 1.15 : s * .42, -s * .34, s * .73, s * .68, c, 4);
      line(ctx, side * s * .78, -s * .34, side * s * .78, s * .34, INK, 2.5);
      line(ctx, side * s * .42, 0, side * s * 1.15, 0, INK, 2.5);
    }
    line(ctx, 0, s * .42, 0, s * .8, INK, 4);
    ctx.beginPath(); ctx.arc(0, s * .95, s * .3, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke();
  }),
};

/** Draw one prop instance. Unknown kinds draw a labelled crate, never crash. */
export function drawProp(ctx, p) {
  const fn = PAINTERS[p.kind] || PAINTERS.crate;
  fn(ctx, p);
}

/** How many distinct prop painters ship in the game. */
export const PROP_KINDS = Object.keys(PAINTERS);
