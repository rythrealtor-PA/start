// Don't Be Matthew: the cartoon overlay. Two transparent layers drawn over the presenter's own video:
//   layer=front : the printed card (the explainer), captions, pop-ups on the wall
//   layer=back  : the closing title, composited BEHIND the presenter with a person matte
// Every time below comes from the presenter's own words (timeline.json, faster-whisper word timings).
import { PAL, setClock, shape, ink, plane, text, measure, fit, ellipse, rrect, rect, spline, move, xform, star, sparkle, rays, arrow, dashed,
  starPts, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, reg, paperFinish, path } from './engine/toon.js';
import { drawHand } from './engine/hand.js';
import { drawMatthew, blendPose, drawHouse, drawPine, drawSign, drawHills } from './engine/matthew.js';

export const W = 1080, H = 1920, FPS = 30;
export const PLATE_END = 1075 / 30;                 // the presenter video ends here; its last frame is held after
export const DUR = 37.4;
const RED = '#D2452C', REDD = '#A8321E';
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);
const pop = (t, t0, d = 0.26) => back(seg(t, t0, t0 + d), 1.9);
const money = v => '$' + Math.round(v).toLocaleString('en-US');

// ---------------------------------------------------------------- layout (measured on the plate)
// face: forehead y 570–722, chin y 1063–1164, x 204–744; the app UI covers y < 150, y > ~1640 and x > ~960
export const CARD = { x: 80, y: 1290, w: 880, h: 330, r: 24 };
const CAP_Y = 1222;

let TL = null;
export function setup(tl) { TL = tl; }

// ---------------------------------------------------------------- key times (seconds, from the words)
export const K = {
  open: 0.05, sign: 1.70, hills: 2.55,
  toLaptop: 3.12, photo: 4.86, count0: 6.30, count1: 7.14, point: 7.14, press: 8.80, medal: 9.28, toList: 9.48,
  x1: 10.50, x2: 11.40, guess: 13.28,
  toAd: 14.02, cal30: 14.18, cal60: 14.54, cal90: 14.90, offer1: 15.56, offer2: 15.86, low: 16.20, show0: 17.02, show1: 17.80,
  bub1: 18.80, bub2: 19.30, bub3: 19.70,
  toCut: 21.22, cut1: 21.55, cut2: 23.70, tumble0: 22.50, tumble1: 23.45,
  toSold: 24.98, sold: 25.30, could: 25.62, minus: 27.00,
  toSad: 28.90, irisOut0: 29.56, irisOut1: 30.0, title: 30.0, titleM: 30.64,
  reopen0: 31.86, reopen1: 32.20, up: 32.56, coins: 33.22, toCta: 33.98,
};

// ---------------------------------------------------------------- the printed card
const GROUND = { house: tint(PAL.blue, 0.5), laptop: tint(PAL.mustard, 0.55), list: tint(PAL.pink, 0.25), ad: tint(PAL.blue, 0.55),
  cut: tint(PAL.mustard, 0.6), sold: tint(PAL.pink, 0.35), sad: tint(PAL.teal, 0.6), up: tint(PAL.teal, 0.55), cta: tint(PAL.mustard, 0.62) };
function ground(g, col, floor = null, fy = 282) {
  plane(g, rect(-20, -20, CARD.w + 40, CARD.h + 40), col);
  if (floor) { plane(g, rect(-20, fy, CARD.w + 40, CARD.h), floor); ink(g, [[-10, fy], [CARD.w * 0.42, fy]], 3.5, { seed: 41, breaks: 0.3 }); ink(g, [[CARD.w * 0.48, fy], [CARD.w + 10, fy]], 3.5, { seed: 42, breaks: 0.3 }); }
}
function priceTag(g, x, y, w, h, str, o = {}) {
  const pts = [[x + 34, y], [x + w, y], [x + w, y + h], [x + 34, y + h], [x, y + h / 2]];
  shape(g, pts, { fill: o.fill || PAL.white, line: 4, seed: o.seed || 900, grain: 0.15, breaks: 0.08 });
  shape(g, ellipse(x + 26, y + h / 2, 7, 7, 12), { fill: o.bg || PAL.mustardL, line: 3, seed: (o.seed || 900) + 1, grain: 0, off: [0, 0] });
  if (o.label) text(g, o.label, x + 50, y + 30, { font: '600 17px Jost', fill: PAL.inkSoft, track: 3 });
  const f = fit(g, str, `{px}px Slab`, o.px || 44, w - 70, 1, 22);
  text(g, f.lines[0], x + 50 + (w - 70) / 2, y + h / 2 + (o.label ? 26 : f.px * 0.36), { font: f.font, fill: PAL.ink, plate: o.plate || PAL.mustard, off: [4, 3], align: 'center' });
  return { x0: x + 50, x1: x + w - 16, cy: y + h / 2 + (o.label ? 14 : 0) };
}
function stamp(g, t, t0, x, y, str, o = {}) {
  const u = seg(t, t0, t0 + 0.16); if (u <= 0) return;
  const k = lerp(1.7, 1, eo(u)), a = clamp(u * 3);
  const sh = t < t0 + 0.24 ? Math.sin((t - t0) * 90) * 3 * (1 - seg(t, t0, t0 + 0.24)) : 0;
  g.save(); g.translate(x + sh, y); g.rotate(o.rot ?? -0.18); g.scale(k, k); g.globalAlpha *= a;
  const px = o.px || 54; g.font = `${px}px Slab`; const w = measure(g, str, `${px}px Slab`, 4) + 44, h = px * 1.25;
  ink(g, rrect(-w / 2, -h / 2, w, h, 12), 6, { closed: true, color: o.color || RED, seed: o.seed || 940, breaks: 0.22, wob: 0.5 });
  ink(g, rrect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 8), 2.5, { closed: true, color: o.color || RED, seed: (o.seed || 940) + 1, breaks: 0.3 });
  text(g, str, 0, px * 0.36, { font: `${px}px Slab`, fill: o.color || RED, align: 'center', track: 4 });
  g.restore();
}
function bigX(g, t, t0, x, y, r) {
  const u1 = seg(t, t0, t0 + 0.09), u2 = seg(t, t0 + 0.07, t0 + 0.16); if (u1 <= 0) return;
  ink(g, [[x - r, y - r], [x + r, y + r]], 11, { color: RED, upto: eo(u1), seed: 950, wob: 0.3 });
  if (u2 > 0) ink(g, [[x + r, y - r], [x - r, y + r]], 11, { color: RED, upto: eo(u2), seed: 951, wob: 0.3 });
}
function laptop(g, t, cx) {
  const sx0 = cx - 205, sx1 = cx + 205, sy0 = 20, sy1 = 262;
  shape(g, rrect(sx0, sy0, sx1 - sx0, sy1 - sy0, 16), { fill: '#4A4E5A', line: 4.2, seed: 960, grain: 0.2 });
  shape(g, [[sx0 - 40, sy1], [sx1 + 40, sy1], [sx1 + 74, 296], [sx0 - 74, 296]], { fill: PAL.chrome, line: 4, seed: 961, grain: 0.25, shade: [{ pts: [[sx0 - 80, 284], [sx1 + 80, 284], [sx1 + 80, 300], [sx0 - 80, 300]], color: PAL.chromeD, alpha: 0.6 }] });
  // the page (a generic home-value site, no real brand)
  const px0 = sx0 + 16, py0 = sy0 + 16, pw = sx1 - sx0 - 32, ph = sy1 - sy0 - 32;
  plane(g, rect(px0, py0, pw, ph), PAL.white, { off: [0, 0], grain: 0.05 });
  plane(g, rect(px0, py0, pw, 34), PAL.teal, { off: [0, 0], grain: 0.1 });
  text(g, 'HOME VALUE ESTIMATE', px0 + 16, py0 + 23, { font: '600 15px Jost', fill: PAL.white, track: 3 });
  [0, 1, 2].forEach(i => shape(g, ellipse(px0 + pw - 18 - i * 16, py0 + 17, 4.5, 4.5, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0], alpha: 0.8 }));
  return { px0, py0, pw, ph };
}
function miniHouse(g, x, y, w, h, k = 1) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  plane(g, rect(x, y, w, h), PAL.blueL, { off: [0, 0] });
  plane(g, rect(x, y + h * 0.78, w, h), PAL.avocado, { off: [0, 0] });
  drawPine(g, x + w * 0.14, y + h * 0.8, h * 0.55, 611); drawPine(g, x + w * 0.88, y + h * 0.8, h * 0.5, 615);
  drawHouse(g, x + w / 2, y + h * 0.8, h * 0.0036 * k, {}, 520);
  g.restore(); ink(g, rect(x, y, w, h), 3, { closed: true, seed: 970, breaks: 0.1 });
}

// ---- scene 1: Matthew and his house in the Poconos (0.05 – 3.12)
function sHouse(g, t) {
  ground(g, GROUND.house, shade(PAL.avocado, 0.1), 270);
  const z = lerp(1, 1.03, ss(seg(t, 0, 3.4)));
  g.save(); g.translate(CARD.w / 2, CARD.h / 2); g.scale(z, z); g.translate(-CARD.w / 2, -CARD.h / 2);
  const hu = eo(seg(t, K.hills, K.hills + 0.45));
  if (hu > 0) { g.save(); g.beginPath(); g.rect(-20, -20, CARD.w + 40, 290); g.clip(); drawHills(g, -20, CARD.w + 20, 270, hu); g.restore(); }
  [[452, 272, 96, 2.72], [856, 272, 112, 2.80], [722, 272, 84, 2.88], [60, 272, 100, 2.95]].forEach(([x, y, h, t0], i) => {
    const k = pop(t, t0, 0.24); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); drawPine(g, 0, 0, h, 640 + i * 7); g.restore(); });
  drawHouse(g, 590, 272, 0.92);
  const ks = pop(t, K.sign, 0.3); if (ks > 0) { g.save(); g.translate(724, 284); g.scale(1, ks); drawSign(g, 0, 0, 0.9); g.restore(); }
  // Matthew: waves on "This is Matthew", points at his house on "sell his house"
  let pose;
  if (t < 1.0) pose = blendPose('rest', 'wave', eio(seg(twos(t, 15), 0.22, 0.42)));
  else if (t < 1.6) pose = blendPose('wave', 'rest', eio(seg(twos(t, 15), 1.0, 1.22)));
  else pose = blendPose('rest', 'point', eio(seg(twos(t, 15), 1.62, 1.86)) * (1 - eio(seg(twos(t, 15), 2.75, 3.0))));
  if (t > 0.42 && t < 1.0) { const w = Math.sin(twos(t, 15) * 18) * 0.22; pose.F.a2 += w; }
  drawMatthew(g, { x: 300, y: 292, s: 0.6, pose, face: 'happy', blink: [1.45, 2.9].some(b => t > b && t < b + 0.12) ? 1 : 0 });
  g.restore();
  return { focus: [300, 120] };
}

// ---- scene 2: the online estimate (3.12 – 9.48)
function sLaptop(g, t) {
  ground(g, GROUND.laptop, PAL.kraft, 292);
  const L = laptop(g, t, 470);
  const pk = pop(t, K.photo, 0.26);
  if (pk > 0) { g.save(); const cx = L.px0 + 82, cy = L.py0 + 106; g.translate(cx, cy); g.scale(pk, pk); g.translate(-cx, -cy); miniHouse(g, L.px0 + 16, L.py0 + 52, 132, 106); g.restore(); }
  text(g, 'Estimated value', L.px0 + 170, L.py0 + 82, { font: '500 21px Jost', fill: PAL.inkSoft });
  const cu = eo(seg(twos(t, 15), K.count0, K.count1));
  const v = cu <= 0 ? 0 : Math.round(425000 * cu / 1000) * 1000;
  if (t >= K.count1) { const kb = pop(t, K.count1, 0.3); g.save(); g.translate(L.px0 + 262, L.py0 + 126); g.scale(kb * 1.25, kb * 0.62); star(g, 0, 0, 96, { n: 16, inner: 0.78, fill: PAL.mustardL, rot: 0.1 }); g.restore(); }
  text(g, cu <= 0 ? '$ - - -' : money(v), L.px0 + 170, L.py0 + 142, { font: '46px Slab', fill: PAL.ink, plate: PAL.coralL, off: [4, 3] });
  if (t >= K.count1) for (let i = 0; i < 4; i++) { const a = seg(t, K.count1 + i * 0.06, K.count1 + 0.5 + i * 0.06); if (a > 0 && a < 1) sparkle(g, L.px0 + 170 + [10, 220, 250, 60][i], L.py0 + [96, 92, 156, 162][i], 18 * Math.sin(a * Math.PI), { fill: [PAL.coral, PAL.teal, PAL.mustardD, PAL.coral][i] }); }
  // the "list my home" button
  const bx = L.px0 + 170, by = L.py0 + 168, bw = 200, bh = 40, pressed = t > K.press - 0.04 && t < K.press + 0.14;
  shape(g, rrect(bx, by + (pressed ? 3 : 0), bw, bh, 20), { fill: PAL.coral, line: 3.4, seed: 975, grain: 0.15 });
  text(g, 'LIST MY HOME', bx + bw / 2, by + 27 + (pressed ? 3 : 0), { font: '600 17px Jost', fill: PAL.white, align: 'center', track: 2 });
  // Matthew's hand comes in from the left: points at the price, then presses LIST MY HOME (anticipation, action, settle)
  const tt = twos(t, 15);
  const tgtA = [L.px0 + 182, L.py0 + 170], tgtB = [bx + 40, by + 30], home = [L.px0 + 230, 420];
  let p = home, kind = 'open';
  if (tt > K.point - 0.5) {
    const a1 = eio(seg(tt, K.point - 0.5, K.point - 0.18)), a2 = eo(seg(tt, K.point - 0.18, K.point + 0.02));
    p = [lerp(home[0], tgtA[0] + 14, a1) - 14 * a2, lerp(home[1], tgtA[1] + 40, a1) - 40 * a2]; kind = 'point';
  }
  if (tt > K.press - 0.55) {
    const b1 = eio(seg(tt, K.press - 0.55, K.press - 0.16)), b2 = eo(seg(tt, K.press - 0.16, K.press)), b3 = eo(seg(tt, K.press + 0.06, K.press + 0.3));
    p = [lerp(tgtA[0], tgtB[0], b1), lerp(tgtA[1], tgtB[1] - 26, b1) + 26 * b2 - 14 * b3]; kind = 'point';
  }
  if (tt > K.medal - 0.4) { const r = eio(seg(tt, K.medal - 0.4, K.medal)); p = [lerp(p[0], home[0] + 60, r), lerp(p[1], 430, r)]; }
  if (t > K.point - 0.6) {
    const sh = [p[0] + 150, 520], el = [lerp(sh[0], p[0], 0.5) + 34, lerp(sh[1], p[1], 0.5)];
    const P = spline([sh, el, [p[0] - 8, p[1]]], false, 8);
    ink(g, P, 30, { taper: false, wob: 0.08, seed: 980 }); const o = reg(981, 1); ink(g, move(P, o[0] * 0.6, o[1] * 0.6), 20, { taper: false, wob: 0.05, color: PAL.teal, seed: 981 });
    drawHand(g, p[0] - 8, p[1], Math.atan2(p[1] - el[1], p[0] - el[0]), kind, 1, 1.1);
  }
  stamp(g, t, K.press + 0.06, L.px0 + 86, L.py0 + 104, 'LISTED', { px: 34, rot: -0.16 });
  // the mistake: a medallion lands on the price, and the card goes through it
  const km = pop(t, K.medal, 0.22); const mx = L.px0 + 296, my = L.py0 + 124;
  if (km > 0) { g.save(); g.translate(mx, my); g.scale(km, km); g.rotate((1 - km) * 0.4); star(g, 0, 0, 62, { n: 16, inner: 0.84, fill: PAL.white });
    shape(g, ellipse(0, 0, 50, 50, 48), { fill: RED, line: 4.5, seed: 985, grain: 0.3 }); text(g, '!', 0, 24, { font: '68px Slab', fill: PAL.white, plate: PAL.ink, off: [4, 4], align: 'center' }); g.restore(); }
  return { focus: [mx, my] };
}

// ---- scene 3: no comparable market analysis, no research (9.48 – 14.02)
function sList(g, t) {
  ground(g, GROUND.list);
  shape(g, rrect(120, 14, 500, 312, 18), { fill: PAL.kraft, line: 4, seed: 1001, grain: 0.35 });
  shape(g, rrect(142, 40, 456, 276, 6), { fill: PAL.white, line: 3.4, seed: 1002, grain: 0.1 });
  shape(g, rrect(310, 2, 120, 40, 10), { fill: PAL.chrome, line: 3.6, seed: 1003, grain: 0.2 });
  text(g, 'PRICING CHECKLIST', 370, 92, { font: '30px Slab', fill: PAL.ink, plate: PAL.mustardL, off: [4, 3], align: 'center' });
  ink(g, [[172, 112], [568, 112]], 2.4, { seed: 1004, breaks: 0.25 });
  const rows = [['Comparable market analysis', 160, K.x1], ['Research', 238, K.x2]];
  for (const [label, y, tx] of rows) {
    shape(g, rect(172, y - 22, 38, 38), { fill: PAL.white, line: 3.4, seed: 1010 + y, grain: 0 });
    const f = fit(g, label, '500 {px}px Jost', 29, 330, 1, 20);
    text(g, f.lines[0], 228, y + 8, { font: f.font, fill: t > tx ? PAL.inkSoft : PAL.ink });
    if (t > tx + 0.1) ink(g, [[226, y - 1], [226 + measure(g, f.lines[0], f.font) * eo(seg(t, tx + 0.1, tx + 0.3)), y - 1]], 3.2, { color: RED, seed: 1020 + y, taper: false, wob: 0.3 });
    bigX(g, t, tx, 191, y - 3, 24);
  }
  // Matthew, hands on hips and pleased with himself, until "guess what happened?"
  const tt = twos(t, 15), u = eio(seg(tt, K.guess, K.guess + 0.2));
  const pose = u <= 0 ? blendPose('rest', 'hips', eio(seg(tt, 9.9, 10.15))) : blendPose('hips', 'shrug', u);
  drawMatthew(g, { x: 752, y: 312, s: 0.62, pose, face: t < K.guess ? 'proud' : 'worried', blink: t > 12.1 && t < 12.22 ? 1 : 0 });
  return {};
}

// ---- scene 4: three months on the market (14.02 – 21.22)
function slip(g, t, t0, x, y, rot, amt, seed) {
  const k = eo(seg(t, t0, t0 + 0.24)); if (k <= 0) return;
  g.save(); g.translate(x + (1 - k) * 420, y); g.rotate(rot * k);
  shape(g, rrect(-90, -52, 180, 104, 8), { fill: PAL.white, line: 3.6, seed, grain: 0.12 });
  text(g, 'OFFER', 0, -20, { font: '600 16px Jost', fill: PAL.inkSoft, align: 'center', track: 4 });
  text(g, amt, 0, 30, { font: '38px Slab', fill: PAL.ink, align: 'center' });
  g.restore();
}
function sAd(g, t) {
  ground(g, GROUND.ad, shade(PAL.blue, 0.12), 300);
  // the listing ad
  shape(g, rrect(26, 22, 300, 290, 12), { fill: PAL.white, line: 4, seed: 1101, grain: 0.12 });
  miniHouse(g, 44, 40, 264, 150, 1.25);
  shape(g, [[44, 52], [154, 52], [140, 74], [154, 96], [44, 96]], { fill: RED, line: 3, seed: 1102, grain: 0.2 });
  text(g, 'FOR SALE', 56, 82, { font: '19px Slab', fill: PAL.white, track: 1 });
  text(g, '$425,000', 176, 262, { font: '44px Slab', fill: PAL.ink, plate: PAL.mustardL, off: [4, 3], align: 'center' });
  // very low offers
  slip(g, t, K.offer1, 452, 118, -0.12, '$310K', 1110);
  slip(g, t, K.offer2, 472, 228, 0.09, '$295K', 1111);
  stamp(g, t, K.low, 462, 172, 'LOW', { px: 46, rot: -0.22, seed: 1112 });
  // showings: 0
  const ks = pop(t, K.show0, 0.28);
  if (ks > 0) {
    g.save(); g.translate(735, 160); g.scale(ks, ks);
    const shk = t > K.show1 && t < K.show1 + 0.35 ? Math.sin((t - K.show1) * 70) * 5 : 0; g.translate(shk, 0);
    shape(g, rrect(-110, -120, 220, 240, 16), { fill: PAL.white, line: 4, seed: 1120, grain: 0.12 });
    text(g, 'SHOWINGS', 0, -80, { font: '600 20px Jost', fill: PAL.inkSoft, align: 'center', track: 4 });
    shape(g, rrect(-62, -62, 124, 150, 10), { fill: PAL.ink, line: 0, seed: 1121, grain: 0.2 });
    const flip = t > K.show1 && t < K.show1 + 0.2 ? Math.abs(Math.cos((t - K.show1) / 0.2 * Math.PI)) : 1;
    g.save(); g.translate(0, 12); g.scale(1, flip); text(g, '0', 0, 46, { font: '128px Slab', fill: PAL.white, plate: RED, off: [5, 4], align: 'center' }); g.restore();
    g.restore();
  }
  return {};
}

// ---- scene 5: two price cuts (21.22 – 24.40)
function tumbleweed(g, t) {
  const u = seg(t, K.tumble0, K.tumble1); if (u <= 0 || u >= 1) return;
  const x = lerp(-60, CARD.w + 60, u), r = 30, y = 288 - Math.abs(Math.sin(u * Math.PI * 3)) * 26;
  g.save(); g.translate(x, y); g.rotate((x + 60) / r);
  for (let i = 0; i < 5; i++) ink(g, ellipse(0, 0, r, r * (0.45 + i * 0.12), 24, 0, TAU, i * 0.7), 2.6, { closed: true, color: PAL.brown, seed: 1200 + i, breaks: 0.35 });
  g.restore();
}
function sCut(g, t) {
  ground(g, GROUND.cut, PAL.kraftL, 312);
  const T = [[34, 30, '$425,000'], [318, 108, '$399,000'], [604, 186, '$375,000']];
  const appear = [0, K.cut1 + 0.42, K.cut2 + 0.28];
  T.forEach(([x, y, s], i) => {
    const k = i === 0 ? 1 : pop(t, appear[i], 0.28); if (k <= 0) return;
    g.save(); g.translate(x + 120, y + 52); g.scale(k, k); g.translate(-(x + 120), -(y + 52));
    const r = priceTag(g, x, y, 244, 104, s, { px: 40, seed: 1300 + i * 5, plate: i ? PAL.coralL : PAL.mustard });
    const ts = [K.cut1, K.cut2][i];
    if (ts !== undefined && t > ts) ink(g, [[r.x0 - 6, r.cy - 2], [lerp(r.x0 - 6, r.x1 + 4, eo(seg(t, ts, ts + 0.18))), r.cy - 8]], 7, { color: RED, seed: 1310 + i, taper: false, wob: 0.35 });
    g.restore();
  });
  if (t > K.cut1 + 0.16) arrow(g, [214, 140], [318, 176], { u: eo(seg(t, K.cut1 + 0.16, K.cut1 + 0.42)), fill: RED, bend: -0.35, w: 6, head: 28, seed: 1320 });
  if (t > K.cut2 + 0.08) arrow(g, [500, 218], [604, 254], { u: eo(seg(t, K.cut2 + 0.08, K.cut2 + 0.28)), fill: RED, bend: -0.35, w: 6, head: 28, seed: 1322 });
  tumbleweed(g, t);
  return {};
}

// ---- scene 6: sold for less (24.40 – 28.62)
function sSold(g, t) {
  ground(g, GROUND.sold);
  priceTag(g, 30, 96, 370, 170, '$360,000', { px: 56, seed: 1400, label: 'SOLD PRICE', plate: PAL.coralL });
  stamp(g, t, K.sold, 318, 78, 'SOLD', { px: 52, rot: -0.2, seed: 1401 });
  const kc = pop(t, K.could, 0.3);
  if (kc > 0) { g.save(); g.translate(640, 140); g.scale(kc, kc); g.translate(-640, -140);
    shape(g, rrect(436, 52, 410, 178, 16), { fill: PAL.white, line: 4, seed: 1410, grain: 0.12 });
    star(g, 470, 92, 18, { n: 8, inner: 0.42, fill: PAL.teal, rot: t * 0.6 });
    text(g, 'Could have sold for', 496, 102, { font: '500 28px Jost', fill: PAL.ink });
    text(g, '$410,000', 641, 186, { font: '58px Slab', fill: PAL.ink, plate: PAL.tealL, off: [4, 3], align: 'center' });
    g.restore(); }
  if (t > K.minus) arrow(g, [640, 238], [404, 262], { u: eo(seg(t, K.minus, K.minus + 0.3)), fill: RED, bend: -0.22, w: 6, head: 28, seed: 1420 });
  return {};
}

// ---- scene 7: Matthew, sad (28.62 – 30.0, iris-out on his face)
function sSad(g, t) {
  ground(g, GROUND.sad);
  rays(g, 440, 190, 30, 700, tint(PAL.teal, 0.45), { alpha: 0.55 });
  const tt = twos(t, 15);
  drawMatthew(g, { x: 430, y: 676, s: 1.56, bust: true, pose: blendPose('rest', 'sad', 1), face: 'sad', droop: 6 * eo(seg(tt, K.toSad + 0.2, K.toSad + 0.6)), blink: tt > 29.05 && tt < 29.17 ? 1 : 0 });
  return { focus: [452, 160] };
}
// ---- scene 8: the most money possible (31.86 – 34.16)
function sUp(g, t) {
  ground(g, GROUND.up, shade(PAL.teal, 0.1), 290);
  drawPine(g, 70, 292, 110, 660); drawPine(g, 400, 292, 92, 666);
  drawHouse(g, 240, 292, 0.86, { roof: PAL.coral }, 540);
  if (t > K.up) arrow(g, [420, 250], [800, 60], { u: eo(seg(t, K.up, K.up + 0.42)), fill: PAL.teal, bend: 0.18, w: 9, head: 46, seed: 1500 });
  [[520, 170], [640, 120], [748, 168]].forEach(([x, y], i) => { const k = pop(t, K.coins + i * 0.12, 0.26); if (k <= 0) return;
    g.save(); g.translate(x, y); g.scale(k, k); shape(g, ellipse(0, 0, 32, 32, 30), { fill: PAL.mustard, line: 4, seed: 1510 + i, grain: 0.25 });
    text(g, '$', 0, 15, { font: '42px Slab', fill: PAL.ink, align: 'center' }); g.restore(); });
  if (t > K.coins + 0.3) for (let i = 0; i < 3; i++) sparkle(g, [600, 700, 810][i], [70, 210, 110][i], 16 + 6 * Math.sin(twos(t, 15) * 6 + i), { fill: PAL.white });
  return {};
}
// ---- scene 9: the call to action, held still to the end (34.16 – end)
function sCta(g, t) {
  ground(g, GROUND.cta);
  rays(g, CARD.w / 2, CARD.h / 2, 30, 640, PAL.mustardL, { alpha: 0.7 });
  text(g, 'TALK WITH A', CARD.w / 2, 120, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 8 });
  const f = fit(g, 'REAL ESTATE PRO', '{px}px Slab', 72, 660, 1, 40);
  text(g, f.lines[0], CARD.w / 2, 214, { font: f.font, fill: PAL.ink, plate: PAL.coral, off: [6, 5], align: 'center' });
  star(g, 56, 190, 26, { n: 8, inner: 0.42, fill: PAL.coral, rot: 0.2 }); star(g, CARD.w - 56, 190, 26, { n: 8, inner: 0.42, fill: PAL.coral, rot: -0.2 });
  sparkle(g, 150, 70, 20, { fill: PAL.white }); sparkle(g, CARD.w - 150, 268, 22, { fill: PAL.white });
  return {};
}

const SCENES = [
  { id: 'house', t0: K.open, draw: sHouse, tr: 'irisIn' },
  { id: 'laptop', t0: K.toLaptop, draw: sLaptop, tr: 'wipeL' },
  { id: 'list', t0: K.toList, draw: sList, tr: 'medal' },
  { id: 'ad', t0: K.toAd, draw: sAd, tr: 'wipeUp' },
  { id: 'cut', t0: K.toCut, draw: sCut, tr: 'wipeL' },
  { id: 'sold', t0: K.toSold, draw: sSold, tr: 'wipeUp' },
  { id: 'sad', t0: K.toSad, draw: sSad, tr: 'wipeL' },
  { id: 'up', t0: K.reopen0, draw: sUp, tr: 'irisIn' },
  { id: 'cta', t0: K.toCta, draw: sCta, tr: 'wipeUp' },
];
const TRD = { irisIn: 0.34, wipeL: 0.3, wipeUp: 0.3, medal: 0.36 };
function sceneIdx(t) { let i = -1; SCENES.forEach((s, k) => { if (t >= s.t0) i = k; }); return i; }

function cardFrame(g, alpha = 1) {
  g.save(); g.globalAlpha *= 0.32 * alpha; g.fillStyle = PAL.ink; path(g, rrect(CARD.x + 12, CARD.y + 14, CARD.w, CARD.h, CARD.r)); g.fill(); g.restore();
  shape(g, rrect(CARD.x - 10, CARD.y - 10, CARD.w + 20, CARD.h + 20, CARD.r + 8), { fill: PAL.paper, line: 0, seed: 1601, grain: 0.15, off: [0, 0], alpha });
}
function drawScene(g, s, t) {           // in card coordinates, clipped to the card
  g.save(); g.translate(CARD.x, CARD.y); g.beginPath(); path(g, rrect(0, 0, CARD.w, CARD.h, CARD.r)); g.clip();
  const r = s.draw(g, Math.max(t, s.t0 + 1e-3)) || {};
  g.restore(); return r;
}
function cardInk(g) { ink(g, rrect(CARD.x, CARD.y, CARD.w, CARD.h, CARD.r), 5, { closed: true, seed: 1602, breaks: 0.1 }); }

function drawCard(g, t) {
  const i = sceneIdx(t); if (i < 0) return;
  // closed between the iris-out on Matthew and the re-opening
  if (t >= K.irisOut1 && t < K.reopen0) return;
  const s = SCENES[i], d = TRD[s.tr], u = seg(t, s.t0, s.t0 + d), prev = SCENES[i - 1];
  const C = [CARD.x + CARD.w / 2, CARD.y + CARD.h / 2];
  if (s.id === 'sad' && t >= K.irisOut0) {                       // iris-out onto Matthew's face
    const k = eio(seg(t, K.irisOut0, K.irisOut1)), f = [CARD.x + 452, CARD.y + 160], R = lerp(560, 0, k);
    g.save(); g.beginPath(); g.arc(f[0], f[1], R, 0, TAU); g.clip(); cardFrame(g); drawScene(g, s, t); cardInk(g); g.restore();
    if (R > 2) { g.save(); g.beginPath(); path(g, rrect(CARD.x - 8, CARD.y - 8, CARD.w + 16, CARD.h + 16, CARD.r + 6)); g.clip(); ink(g, ellipse(f[0], f[1], R, R, 90), 6, { closed: true, seed: 1603 }); g.restore(); }
    return;
  }
  if (s.tr === 'irisIn' && u < 1) {                              // the card opens as a circle from its centre
    const R = lerp(0, 560, eio(u));
    g.save(); g.beginPath(); g.arc(C[0], C[1], R, 0, TAU); g.clip(); cardFrame(g); drawScene(g, s, t); cardInk(g); g.restore();
    g.save(); g.beginPath(); path(g, rrect(CARD.x - 8, CARD.y - 8, CARD.w + 16, CARD.h + 16, CARD.r + 6)); g.clip(); ink(g, ellipse(C[0], C[1], R, R, 90), 6, { closed: true, seed: 1604 }); g.restore();
    return;
  }
  cardFrame(g);
  if (u < 1 && prev) {
    const k = eio(u);
    if (s.tr === 'medal') {
      const f = drawScene(g, prev, Math.min(t, s.t0 - 1e-3)).focus || [CARD.w / 2, CARD.h / 2];
      const cx = CARD.x + lerp(f[0], CARD.w / 2, k), cy = CARD.y + lerp(f[1], CARD.h / 2, k), R = lerp(50, 520, k * k);
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); drawScene(g, s, t); g.restore();
      g.save(); g.beginPath(); path(g, rrect(CARD.x, CARD.y, CARD.w, CARD.h, CARD.r)); g.clip(); ink(g, ellipse(cx, cy, R, R, 80), 6, { closed: true, seed: 1605 }); g.restore();
    } else {
      drawScene(g, prev, Math.min(t, s.t0 - 1e-3));
      g.save(); g.beginPath();
      if (s.tr === 'wipeL') g.rect(CARD.x + CARD.w * (1 - k), CARD.y - 20, CARD.w + 40, CARD.h + 40); else g.rect(CARD.x - 20, CARD.y + CARD.h * (1 - k), CARD.w + 40, CARD.h + 40);
      g.clip(); drawScene(g, s, t); g.restore();
      g.save(); g.beginPath(); path(g, rrect(CARD.x, CARD.y, CARD.w, CARD.h, CARD.r)); g.clip();
      if (s.tr === 'wipeL') ink(g, [[CARD.x + CARD.w * (1 - k), CARD.y - 10], [CARD.x + CARD.w * (1 - k), CARD.y + CARD.h + 10]], 6, { seed: 1606 });
      else ink(g, [[CARD.x - 10, CARD.y + CARD.h * (1 - k)], [CARD.x + CARD.w + 10, CARD.y + CARD.h * (1 - k)]], 6, { seed: 1607 });
      g.restore();
    }
  } else drawScene(g, s, t);
  cardInk(g);
}

// ---------------------------------------------------------------- on the wall, around the presenter (front layer)
function bubble(g, t, t0, x, y, w, h, tail, lines, o = {}) {
  const k = pop(t, t0, 0.26), out = o.t1 ? 1 - ss(seg(t, o.t1, o.t1 + 0.2)) : 1; if (k <= 0 || out <= 0) return;
  g.save(); g.globalAlpha *= out; g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-(x + w / 2), -(y + h / 2));
  const pts = rrect(x, y, w, h, Math.min(28, h / 2)); const tx = tail[0], ty = tail[1];
  const bx = clamp(tx, x + 30, x + w - 30), by = ty > y + h ? y + h : y;
  shape(g, [[bx - 18, by], [tx, ty], [bx + 18, by]], { fill: PAL.white, line: 3.6, seed: (o.seed || 1700) + 1, grain: 0.1 });
  shape(g, pts, { fill: PAL.white, line: 4, seed: o.seed || 1700, grain: 0.12 });
  lines.forEach((l, i) => text(g, l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * (o.px || 32) * 1.15 + (o.px || 32) * 0.36, { font: o.font || `600 ${o.px || 32}px Jost`, fill: o.fill || PAL.ink, align: 'center', plate: o.plate || null, off: [3, 3] }));
  g.restore();
}
function calendar(g, t) {
  const k = pop(t, K.cal30 - 0.06, 0.28), out = 1 - ss(seg(t, K.toCut - 0.05, K.toCut + 0.2)); if (k <= 0 || out <= 0) return;
  const x = 748, y = 176, w = 212, h = 240;
  g.save(); g.globalAlpha *= out; g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.rotate(0.06); g.translate(-(x + w / 2), -(y + h / 2));
  shape(g, rrect(x, y, w, h, 14), { fill: PAL.white, line: 4.2, seed: 1720, grain: 0.12 });
  shape(g, rrect(x, y, w, 58, 14).map(([a, b]) => [a, Math.min(b, y + 58)]), { fill: RED, line: 0, seed: 1721, grain: 0.2, off: [0, 0] });
  text(g, 'ON THE MARKET', x + w / 2, y + 38, { font: '600 17px Jost', fill: PAL.white, align: 'center', track: 3 });
  [x + 52, x + w - 52].forEach((rx, i) => shape(g, rrect(rx - 7, y - 16, 14, 34, 7), { fill: PAL.chrome, line: 3, seed: 1722 + i, grain: 0 }));
  const n = t < K.cal60 ? 30 : t < K.cal90 ? 60 : 90, tf = [K.cal60, K.cal90].find(v => t >= v && t < v + 0.14);
  const flip = tf ? Math.abs(Math.cos((t - tf) / 0.14 * Math.PI)) : 1;
  g.save(); g.translate(x + w / 2, y + 150); g.scale(1, flip); text(g, String(n), 0, 34, { font: '100px Slab', fill: PAL.ink, plate: PAL.coralL, off: [5, 4], align: 'center' }); g.restore();
  text(g, 'DAYS', x + w / 2, y + 218, { font: '600 26px Jost', fill: PAL.ink, align: 'center', track: 6 });
  g.restore();
}
function wall(g, t) {
  // the kicker: "This is Matthew." writes on left to right
  if (t < 3.5) {
    const a = 1 - ss(seg(t, 3.22, 3.45)), wu = seg(t, 0.08, 0.72);
    if (wu > 0 && a > 0) {
      g.save(); g.globalAlpha *= a; g.beginPath(); g.rect(0, 0, 160 + 820 * eo(wu), 520); g.clip();
      text(g, 'This is Matthew.', 540, 352, { font: '700 116px Oleo', fill: PAL.coral, plate: PAL.ink, off: [5, 5], align: 'center' });
      g.restore();
      if (wu >= 1) sparkle(g, 948, 252, 26 * Math.min(1, (t - 0.72) * 5), { fill: PAL.white, alpha: a });
    }
  }
  // "guess what happened?"
  { const k = pop(t, K.guess, 0.28), out = 1 - ss(seg(t, K.toAd, K.toAd + 0.2)); if (k > 0 && out > 0) { g.save(); g.globalAlpha *= out; g.translate(872, 780); g.scale(k, k); g.rotate(0.12);
    star(g, 0, -60, 120, { n: 14, inner: 0.74, fill: PAL.mustardL, rot: 0.2 }); text(g, '?', 0, 10, { font: '210px Slab', fill: PAL.coral, plate: PAL.ink, off: [6, 5], align: 'center' }); g.restore(); } }
  calendar(g, t);
  // people start asking what's wrong with the house
  bubble(g, t, K.bub1, 40, 176, 270, 118, [64, 340], ["What's wrong", 'with it?'], { px: 32, seed: 1730, t1: K.toCut + 0.6 });
  bubble(g, t, K.bub2, 790, 520, 132, 112, [800, 660], ['?'], { px: 76, font: '76px Slab', fill: PAL.coral, seed: 1740, t1: K.toCut + 0.6 });
  bubble(g, t, K.bub3, 852, 690, 112, 96, [870, 810], ['?!'], { px: 58, font: '58px Slab', fill: PAL.coral, seed: 1750, t1: K.toCut + 0.6 });

}

// −$50K, on the wall behind the presenter (back layer: his head passes in front of it)
function minus(g, t) {
  { const k = pop(t, K.minus, 0.3), out = 1 - ss(seg(t, K.irisOut0 - 0.1, K.irisOut0 + 0.15)); if (k > 0 && out > 0) { g.save(); g.globalAlpha *= out; g.translate(540, 192); g.scale(k, k); g.rotate(-0.03);
    shape(g, starPts(0, 0, 236, 20, 0.84, 0.1, 0.34), { fill: PAL.white, line: 0, seed: 1760, grain: 0.15 });
    text(g, '−$50K', 0, 38, { font: '108px Slab', fill: RED, plate: PAL.ink, off: [5, 4], align: 'center' }); g.restore(); } }
}

// ---------------------------------------------------------------- captions (everything he says, the spoken word on a mustard plate)
function captions(g, t) {
  if (!TL) return;
  const i = TL.caps.findIndex(c => t >= c.t0 && t < c.t1); if (i < 0) return; const c = TL.caps[i];
  const joinIn = i > 0 && c.t0 - TL.caps[i - 1].t1 < 0.15, joinOut = i + 1 < TL.caps.length && TL.caps[i + 1].t0 - c.t1 < 0.15;
  const a = Math.min(joinIn ? 1 : ss(seg(t, c.t0, c.t0 + 0.08)), joinOut ? 1 : 1 - ss(seg(t, c.t1 - 0.08, c.t1)));
  const px = 56, font = `600 ${px}px Jost`, sp = measure(g, ' ', font);
  const ws = c.words.map(w => ({ ...w, str: w.w + (w.p === '?' ? '?' : ''), wd: measure(g, w.w + (w.p === '?' ? '?' : ''), font) }));
  const tw = ws.reduce((s, w) => s + w.wd, 0) + sp * (ws.length - 1), w = tw + 120, h = 88, x = 540 - w / 2, y = CAP_Y - h / 2;
  g.save(); g.globalAlpha *= a; g.translate(0, (1 - a) * 8);
  shape(g, rrect(x, y, w, h, 16), { fill: PAL.paper, line: 3.4, seed: 1801, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(g, x + 32, y + h / 2, 15, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: t * 0.8 });
  star(g, x + w - 32, y + h / 2, 15, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: -t * 0.8 });
  let cx = x + 60;
  for (const wd of ws) {
    const on = t >= wd.s - 0.03 && t < Math.max(wd.e, wd.s + 0.12);
    if (on) shape(g, rrect(cx - 8, y + 14, wd.wd + 16, h - 28, 10), { fill: PAL.mustard, line: 0, seed: 1802, grain: 0.1 });
    text(g, wd.str, cx, y + h / 2 + px * 0.35, { font, fill: PAL.ink });
    cx += wd.wd + sp;
  }
  g.restore();
}

// ---------------------------------------------------------------- the closing title (back layer, behind the presenter)
function title(g, t) {
  if (t < K.title) return;
  const k1 = eo(seg(twos(t, 15), K.title, K.title + 0.27));
  g.save(); g.translate(-(1 - k1) * 700, 0);
  text(g, "DON'T BE", 540, 262, { font: '124px Slab', fill: PAL.ink, plate: PAL.mustard, off: [6, 5], align: 'center', track: 4 });
  g.restore();
  const k2 = seg(t, K.titleM, K.titleM + 0.16); if (k2 <= 0) return;
  const s = lerp(1.35, 1, eo(k2)), sh = t < K.titleM + 0.3 ? Math.sin((t - K.titleM) * 80) * 4 * (1 - seg(t, K.titleM, K.titleM + 0.3)) : 0;
  g.save(); g.translate(540 + sh, 368); g.scale(s, s); g.globalAlpha *= clamp(k2 * 3);
  const f = fit(g, 'MATTHEW', '{px}px Slab', 184, 1000, 1, 120);
  text(g, f.lines[0], 0, 62, { font: f.font, fill: RED, plate: PAL.ink, off: [7, 6], align: 'center', track: 2 });
  g.restore();
}

// ---------------------------------------------------------------- render
export function render(g, t, layer) {
  setClock(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (layer === 'back') { minus(g, t); title(g, t); return; }
  wall(g, t);
  drawCard(g, t);
  captions(g, t);
}

// readcheck: every text the viewer must read, with its box (captions are checked through the .srt)
export function texts(t) {
  const T = [], i = sceneIdx(t), s = SCENES[i], C = (x0, y0, x1, y1) => [CARD.x + x0, CARD.y + y0, CARD.x + x1, CARD.y + y1];
  const add = (id, text, b, pass) => T.push({ id, text, x0: b[0], y0: b[1], x1: b[2], y1: b[3], ...(pass ? { pass: true } : {}) });
  if (t > 0.72 && t < 3.22) add('kicker', 'This is Matthew.', [140, 250, 940, 380]);
  if (t >= K.title + 0.3) add('title', "DON'T BE MATTHEW", [40, 160, 1040, 440]);
  if (t > K.minus + 0.3 && t < K.irisOut0 - 0.1) add('minus', '−$50K', [340, 130, 740, 250]);
  if (t > K.cal30 + 0.25 && t < K.toCut - 0.05) add('cal', 'ON THE MARKET ' + (t < K.cal60 ? 30 : t < K.cal90 ? 60 : 90) + ' DAYS', [740, 160, 970, 430], t < K.cal90 + 0.15);
  if (t > K.bub1 + 0.26 && t < K.toCut + 0.6) add('bub', "What's wrong with it?", [40, 176, 310, 294]);
  const inCard = (id, str, b, pass) => { if (t > s.t0 + 0.4 && (!SCENES[i + 1] || t < SCENES[i + 1].t0)) add(id, str, C(...b), pass); };
  if (!s || (t >= K.irisOut1 && t < K.reopen0)) return T;
  if (s.id === 'laptop') {
    inCard('hv', 'HOME VALUE ESTIMATE', [270, 36, 670, 70], true);
    inCard('lbl', 'Estimated value', [440, 80, 680, 110]);
    if (t > K.count1 + 0.1 && t < K.medal) inCard('price', '$425,000', [440, 110, 680, 190]);
    inCard('btn', 'LIST MY HOME', [440, 200, 650, 248], true);
    if (t > K.press + 0.3) inCard('listed', 'LISTED', [270, 70, 470, 190], true);
  }
  if (s.id === 'list') { inCard('chkT', 'PRICING CHECKLIST', [140, 50, 600, 110]); inCard('row1', 'Comparable market analysis', [160, 130, 600, 180]); inCard('row2', 'Research', [160, 210, 600, 260]); }
  if (s.id === 'ad') { inCard('ad', 'FOR SALE $425,000', [26, 22, 326, 312]); if (t > K.offer2 + 0.3) inCard('offers', 'OFFER $310K OFFER $295K LOW', [350, 60, 580, 290]); if (t > K.show0 + 0.3) inCard('show', 'SHOWINGS 0', [620, 40, 850, 280]); }
  if (s.id === 'cut') { inCard('t1', '$425,000', [34, 30, 280, 134], true); if (t > K.cut1 + 0.7) inCard('t2', '$399,000', [318, 108, 562, 212]); if (t > K.cut2 + 0.5) inCard('t3', '$375,000', [604, 186, 848, 290], true); }
  if (s.id === 'sold') { inCard('sold', 'SOLD PRICE $360,000 SOLD', [30, 64, 390, 224]); if (t > K.could + 0.3) { inCard('couldL', 'Could have sold for', [436, 52, 846, 120]); inCard('couldP', '$410,000', [436, 120, 846, 230]); } }
  if (s.id === 'cta') inCard('cta', 'TALK WITH A REAL ESTATE PRO', [60, 80, 820, 240]);
  return T;
}

// sound events: the mixer reads the same times the pictures use
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  ev(K.open, 'iris'); ev(0.10, 'snap'); ev(0.3, 'swish', { g: 0.4 });
  ev(K.sign, 'knock'); [2.72, 2.80, 2.88, 2.95].forEach(x => ev(x, 'pop', { g: 0.12 })); ev(K.hills, 'whoosh', { g: 0.25 });
  ev(K.toLaptop, 'wipe'); ev(K.photo, 'click'); ev(K.count0, 'count', { d: K.count1 - K.count0 }); ev(K.count1, 'ding'); ev(K.point, 'pop', { g: 0.5 });
  ev(K.press, 'click', { g: 1.0 }); ev(K.press + 0.06, 'stamp'); ev(K.medal, 'stamp', { g: 0.8 }); ev(K.toList, 'iris');
  ev(K.x1, 'xstamp'); ev(K.x2, 'xstamp'); ev(K.guess, 'pop', { g: 0.9 });
  ev(K.toAd, 'wipe'); ev(K.cal30, 'flip'); ev(K.cal60, 'flip'); ev(K.cal90, 'flip'); ev(K.offer1, 'slide'); ev(K.offer2, 'slide'); ev(K.low, 'stamp', { g: 0.8 });
  ev(K.show0, 'pop', { g: 0.6 }); ev(K.show1, 'tick'); ev(K.bub1, 'pop', { g: 0.6 }); ev(K.bub2, 'pop', { g: 0.5 }); ev(K.bub3, 'pop', { g: 0.5 });
  ev(K.toCut, 'wipe'); ev(K.cut1, 'scratch'); ev(K.cut1 + 0.16, 'slidewhistle', { from: 1, to: 0.6 }); ev(K.cut1 + 0.42, 'pop', { g: 0.5 });
  ev(K.tumble0, 'crickets', { d: K.tumble1 - K.tumble0 + 0.2 });
  ev(K.cut2, 'scratch'); ev(K.cut2 + 0.08, 'slidewhistle', { from: 0.8, to: 0.45 }); ev(K.cut2 + 0.28, 'pop', { g: 0.5 });
  ev(K.toSold, 'wipe'); ev(K.sold, 'stamp', { g: 1.2, big: true }); ev(K.could, 'pop', { g: 0.6 }); ev(K.minus, 'wahwah');
  ev(K.toSad, 'wipe'); ev(K.irisOut0, 'iris', { out: true });
  ev(K.titleM, 'stamp', { g: 1.2, big: true });
  ev(K.reopen0, 'iris'); ev(K.up, 'riser', { d: 0.45 }); [0, 1, 2].forEach(i => ev(K.coins + i * 0.12, 'coin', { i }));
  ev(K.toCta, 'wipe'); ev(K.toCta + 0.05, 'ding', { g: 0.7 });
  return E.sort((a, b) => a.t - b.t);
}
