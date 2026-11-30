// Script 5 · You accepted an offer (Mid-century Cartoon, vertical 1080x1920, 24 fps, full screen).
// Every time below comes from the narration's word timings (timeline.json).
import { PAL, setClock, shape, ink, plane, text, measure, fit, ellipse, rrect, rect, spline, move, xform, star, sparkle, rays, arrow, dashed,
  starPts, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, reg, paperFinish, path, subpath, plen, pointAt, hash } from './engine/toon.js';
import { drawHand } from './engine/hand.js';

export const W = 1080, H = 1920, DUR = 42.0;
const RED = '#D2452C', GOLD = '#E8B43A', GOLDD = '#B8861E', GOLDL = '#F6D98A', GREEN = '#5E9E5A', GREY = '#C9C2B6', GREYD = '#9E978C';
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);
const pop = (t, t0, d = 0.26) => back(seg(t, t0, t0 + d), 1.9);
const FLOOR = 1400, CAP_Y = 1500;
let TL = null, LOGO = null;
export function setup(tl, logo) { TL = tl; LOGO = logo; }

export const K = {
  party: 0.0, txt: 0.08, fw1: 0.12, fw2: 0.55, fw3: 1.0, fw4: 1.42, freeze: 1.95, fall: 2.25, notyet: 2.57, xb: 2.89,
  pull0: 5.00, pull1: 6.15, colour: 5.00,
  go1: 6.45, at1: 7.70, lit1: 7.78, rep: 10.10,
  go2: 13.45, at2: 14.60, lit2: 14.68, tag: 16.50,
  go3: 18.30, at3: 19.10, lit3: 19.16,
  go4: 21.68, at4: 22.22, lit4: 22.26, out0: 23.40, out1: 24.40, bar0: 25.00, n30: 26.12, bar1: 27.60,
  toClean: 29.20, clean: 31.06, ready: 31.06, toSell: 33.62, sell: 35.12, irisOut: 37.68, irisIn: 37.98, logo: 37.98,
};

// ---------------- shared props ----------------
function ground(g, wall, floor = null, fy = FLOOR) {
  plane(g, rect(-60, -60, W + 120, H + 120), wall);
  if (floor) { plane(g, rect(-60, fy, W + 120, H), floor); ink(g, [[-10, fy], [W * 0.44, fy]], 4, { seed: 41, breaks: 0.3 }); ink(g, [[W * 0.5, fy], [W + 10, fy]], 4, { seed: 42, breaks: 0.3 }); }
}
function stamp(g, t, t0, x, y, str, o = {}) {
  const u = seg(t, t0, t0 + 0.14); if (u <= 0) return;
  const k = lerp(o.from ?? 1.8, 1, eo(u)), a = clamp(u * 3);
  const sh = t < t0 + 0.26 ? Math.sin((t - t0) * 90) * 4 * (1 - seg(t, t0, t0 + 0.26)) : 0;
  g.save(); g.translate(x + sh, y); g.rotate(o.rot ?? -0.16); g.scale(k, k); g.globalAlpha *= a;
  const px = o.px || 72, fnt = `${px}px Slab`, tw = measure(g, str, fnt, 4), w = tw + 56, h = px * 1.3, col = o.color || RED;
  if (o.fill) shape(g, rrect(-w / 2, -h / 2, w, h, 14), { fill: o.fill, line: 0, seed: (o.seed || 940) + 3, grain: 0.3, alpha: 0.9 });
  ink(g, rrect(-w / 2, -h / 2, w, h, 14), 7, { closed: true, color: col, seed: o.seed || 940, breaks: 0.22, wob: 0.5 });
  ink(g, rrect(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 9), 2.8, { closed: true, color: col, seed: (o.seed || 940) + 1, breaks: 0.3 });
  text(g, str, 0, px * 0.36, { font: fnt, fill: col, align: 'center', track: 4 });
  g.restore();
}
function bubble(g, t, t0, x, y, w, h, tail, lines, o = {}) {
  const k = pop(t, t0, 0.26); if (k <= 0) return;
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-(x + w / 2), -(y + h / 2));
  const bx = clamp(tail[0], x + 40, x + w - 40), by = tail[1] > y + h ? y + h : y;
  shape(g, [[bx - 22, by], [tail[0], tail[1]], [bx + 22, by]], { fill: o.fill || PAL.white, line: 4, seed: (o.seed || 1300) + 1, grain: 0.1 });
  shape(g, rrect(x, y, w, h, Math.min(36, h / 2)), { fill: o.fill || PAL.white, line: 4.4, seed: o.seed || 1300, grain: 0.12 });
  const px = o.px || 44;
  lines.forEach((l, i) => text(g, l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * px * 1.12 + px * 0.36, { font: o.font || `600 ${px}px Jost`, fill: o.color || PAL.ink, align: 'center', plate: o.plate || null, off: [4, 3] }));
  g.restore();
}
// a house (base centre x,y; s = scale; 1 = 300 wide)
function house(g, x, y, s = 1, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, rect(80, -330, 40, 90), { fill: PAL.brown, line: 4, seed: 501, grain: 0.3 });
  shape(g, [[-170, -200], [0, -350], [170, -200]], { fill: o.roof || PAL.coral, line: 4.6, seed: 502, grain: 0.3, shade: [{ pts: [[0, -360], [180, -200], [0, -200]], color: PAL.coralD, alpha: 0.45 }] });
  shape(g, rect(-140, -205, 280, 205), { fill: o.wall || PAL.mustardL, line: 4.6, seed: 503, grain: 0.3, shade: [{ pts: rect(40, -210, 120, 220), color: PAL.mustard, alpha: 0.5 }] });
  shape(g, rect(-30, -120, 60, 120), { fill: o.door || PAL.teal, line: 4, seed: 504, grain: 0.25 });
  shape(g, ellipse(16, -60, 5, 5, 10), { fill: PAL.mustard, line: 0, seed: 505, grain: 0, off: [0, 0] });
  for (const wx of [-110, 50]) { shape(g, rect(wx, -170, 60, 56), { fill: o.glass || PAL.blueL, line: 3.6, seed: 506 + wx, grain: 0.1 });
    ink(g, [[wx + 30, -168], [wx + 30, -116]], 2.4, { seed: 507 + wx, taper: false }); ink(g, [[wx + 2, -142], [wx + 58, -142]], 2.4, { seed: 508 + wx, taper: false }); }
  ink(g, [[-190, 2], [190, 2]], 4.4, { seed: 509, breaks: 0.2 });
  g.restore();
}
function keyIcon(g, x, y, s = 1, rot = 0, col = GOLD) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  shape(g, [[-10, -9], [78, -9], [78, 9], [-10, 9]], { fill: col, line: 3.6, seed: 601, grain: 0.2 });
  shape(g, [[52, 9], [52, 26], [62, 26], [62, 9]], { fill: col, line: 3, seed: 602, grain: 0.1 });
  shape(g, [[68, 9], [68, 20], [78, 20], [78, 9]], { fill: col, line: 3, seed: 603, grain: 0.1 });
  shape(g, ellipse(-34, 0, 30, 30, 30), { fill: col, line: 4, seed: 604, grain: 0.25, shade: [{ pts: rect(-34, -40, 40, 80), color: GOLDD, alpha: 0.4 }] });
  shape(g, ellipse(-38, 0, 11, 11, 16), { fill: PAL.paper, line: 3, seed: 605, grain: 0 });
  g.restore();
}
function docIcon(g, x, y, w, h) {
  const x0 = x - w / 2, y0 = y - h / 2, dog = w * 0.16;
  shape(g, [[x0, y0], [x0 + w - dog, y0], [x0 + w, y0 + dog], [x0 + w, y0 + h], [x0, y0 + h]], { fill: PAL.white, line: 4, seed: 701, grain: 0.1 });
  for (let i = 0; i < 4; i++) plane(g, rrect(x0 + w * 0.14, y0 + h * (0.22 + i * 0.14), w * (i === 3 ? 0.4 : 0.66), h * 0.05, 3), PAL.paperDD, { off: [0, 0], grain: 0 });
}

// ================= S1 · the party, frozen (screen space, drawn at native scale) =================
function party(g, t) {
  const tf = Math.min(t, K.freeze);                     // everything stops at the freeze
  ground(g, tint(PAL.blue, 0.45), PAL.avocado, 1260);
  // fireworks (bursts with rays and sparks)
  for (const [t0, x, y, col] of [[K.fw1, 230, 520, PAL.coral], [K.fw2, 820, 420, PAL.teal], [K.fw3, 560, 300, PAL.mustard], [K.fw4, 900, 640, PAL.pink]]) {
    const u = seg(tf, t0, t0 + 0.9); if (u <= 0) continue;
    const r = 40 + 170 * eo(u), a = 1 - Math.pow(u, 2.5);
    g.save(); g.globalAlpha *= a;
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + t0; ink(g, [[x + Math.cos(an) * r * 0.55, y + Math.sin(an) * r * 0.55], [x + Math.cos(an) * r, y + Math.sin(an) * r]], 6, { color: col, seed: 800 + i, taper: true }); }
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; sparkle(g, x + Math.cos(an) * r * 1.12, y + Math.sin(an) * r * 1.12, 14, { fill: PAL.white }); }
    g.restore();
  }
  // the house and the SOLD sign
  house(g, 470, 1270, 1.75);
  const sx = 860, sy = 1270;
  shape(g, rect(sx - 9, sy - 420, 18, 420), { fill: PAL.white, line: 4, seed: 900, grain: 0.2 });
  shape(g, rect(sx - 9, sy - 420, 150, 16), { fill: PAL.white, line: 3.6, seed: 901, grain: 0.2 });
  // the board hangs from two chains; at the fall it unhooks on the left, swings, then drops
  let rot = 0, dy = 0, alpha = 1;
  if (t > K.fall) { const u = seg(t, K.fall, K.fall + 0.18); rot = 1.1 * eo(u); const v = seg(t, K.fall + 0.25, K.fall + 0.55); dy = 520 * v * v; rot += v * 0.6; }
  g.save(); g.translate(sx + 128, sy - 404 + dy); g.rotate(rot);
  ink(g, [[0, 0], [0, 26]], 3, { seed: 902, taper: false }); if (t < K.fall) ink(g, [[-118, -2], [-118, 26]], 3, { seed: 903, taper: false });
  shape(g, rrect(-190, 26, 210, 104, 10), { fill: PAL.white, line: 4.4, seed: 904, grain: 0.15 });
  text(g, 'SOLD', -85, 98, { font: '62px Slab', fill: RED, align: 'center' });
  g.restore();
  // confetti (frozen in the air after the freeze)
  for (let i = 0; i < 90; i++) {
    const s0 = hash(i, 1), s1 = hash(i, 2), s2 = hash(i, 3), sp = 260 + 260 * s1, y = ((s0 * 2400 + tf * sp) % 2100) - 140, x = (s2 * 1180 - 50) + Math.sin(tf * 3 + i) * 30;
    const col = [PAL.coral, PAL.mustard, PAL.teal, PAL.pink, PAL.blue][i % 5], a = tf * (2 + s0 * 4) + i;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.fillRect(-9, -5, 18, 10); g.restore();
  }
  // OFFER ACCEPTED + a party popper
  const kt = pop(t, K.txt, 0.26);
  if (kt > 0) { const b = t < K.freeze ? Math.abs(Math.sin(twos(tf) * 6)) * 8 : 0;
    g.save(); g.translate(540, 250 - b); g.scale(kt, kt);
    text(g, 'OFFER', 0, -16, { font: '108px Slab', fill: PAL.ink, plate: PAL.mustard, off: [6, 5], align: 'center' });
    text(g, 'ACCEPTED', 0, 92, { font: '96px Slab', fill: PAL.ink, plate: PAL.mustard, off: [6, 5], align: 'center' });
    g.restore();
    g.save(); g.translate(888, 228); g.scale(kt, kt); g.rotate(0.5);
    shape(g, [[-34, 46], [34, 46], [0, -54]], { fill: PAL.coral, line: 4, seed: 910, grain: 0.3 });
    for (let i = 0; i < 4; i++) ink(g, [[0, -54], [-30 + i * 20, -100 - (i % 2) * 18]], 4, { seed: 911 + i, color: [PAL.teal, PAL.mustard, PAL.pink, PAL.blue][i] });
    g.restore(); }
}
function partyFX(g, t) {                                // the freeze: grey, then NOT SOLD YET in red
  if (t < K.freeze) return;
  const gk = eo(seg(t, K.freeze, K.freeze + 0.12)) * (1 - eo(seg(t, K.colour, K.colour + 0.35)));
  if (gk > 0) { g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = gk; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.restore();
    g.save(); g.globalAlpha = gk * 0.18; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.restore(); }
  const kn = seg(t, K.notyet, K.notyet + 0.14);
  if (kn > 0) {
    const out = 1 - ss(seg(t, K.pull0, K.pull0 + 0.25)), j = Math.max(0, 1 - seg(t, K.notyet, K.notyet + 1.2)) * 0.6 + 0.4, f = twos(t, 12);
    g.save(); g.globalAlpha *= out; g.translate(540 + Math.sin(f * 53) * 6 * j, 700 + Math.cos(f * 41) * 5 * j); g.rotate(-0.06 + Math.sin(f * 29) * 0.02 * j); g.scale(lerp(1.8, 1, eo(kn)), lerp(1.8, 1, eo(kn)));
    shape(g, rrect(-430, -120, 860, 240, 26), { fill: PAL.white, line: 7, lineColor: RED, seed: 920, grain: 0.15 });
    text(g, 'NOT SOLD YET', -40, 42, { font: '104px Slab', fill: RED, plate: PAL.ink, off: [4, 4], align: 'center' });
    g.restore();
    const kx = pop(t, K.xb, 0.22) * out;
    if (kx > 0) { g.save(); g.translate(975, 590); g.scale(kx, kx); g.rotate(0.12);
      shape(g, ellipse(0, 0, 56, 56, 40), { fill: RED, line: 4.4, seed: 921, grain: 0.3 });
      ink(g, [[-24, -24], [24, 24]], 13, { seed: 922, color: PAL.white, taper: false }); ink(g, [[24, -24], [-24, 24]], 13, { seed: 923, color: PAL.white, taper: false }); g.restore(); }
  }
}

// ================= S2 · the road map: 4 stops, each a big circle with its picture (grey until it lights up) =================
const START = [540, 250], RS = 150;
const STOPS = [
  { p: [880, 540], name: 'INSPECTION', col: PAL.teal, lit: K.lit1, draw: picInspect },
  { p: [200, 820], name: 'APPRAISAL', col: PAL.mustard, lit: K.lit2, draw: picAppraise },
  { p: [880, 1100], name: 'LOAN APPROVAL', col: GREEN, lit: K.lit3, draw: picLoan },
  { p: [200, 1380], name: 'CLOSING', col: PAL.coral, lit: K.lit4, draw: picKeys },
];
const ROAD = spline([START, [760, 330], STOPS[0].p, [540, 700], STOPS[1].p, [540, 980], STOPS[2].p, [540, 1260], STOPS[3].p], false, 24);
const ROADLEN = plen(ROAD);
const centreU = [START, ...STOPS.map(s => s.p)].map(q => { let best = 0, bd = 1e9, L = 0;
  for (let i = 0; i < ROAD.length; i++) { if (i) L += Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]); const d = Math.hypot(ROAD[i][0] - q[0], ROAD[i][1] - q[1]); if (d < bd) { bd = d; best = L; } }
  return best / ROADLEN; });
const nodeU = centreU.map((u, i) => i === 0 ? u + 130 / ROADLEN : u - (RS + 20) / ROADLEN);   // the key waits at the edge of each circle
function keyU(t) {
  const legs = [[K.go1, K.at1, 0, 1], [K.go2, K.at2, 1, 2], [K.go3, K.at3, 2, 3], [K.go4, K.at4, 3, 4]];
  let u = nodeU[0];
  for (const [a, b, i, j] of legs) { if (t >= b) u = nodeU[j]; else if (t > a) { u = lerp(nodeU[i], nodeU[j], eio(seg(t, a, b))); break; } else break; }
  return u;
}
const WHOLE = { x: 540, y: 830, z: 0.7 };
const frameOf = i => ({ x: lerp(STOPS[i].p[0], 540, 0.45), y: STOPS[i].p[1] + 50, z: 1.3 });
const CAM = [
  { t: 0, ...WHOLE }, { t: K.go1, ...WHOLE },
  { t: K.at1, ...frameOf(0) }, { t: K.go2 - 0.2, ...frameOf(0) },
  { t: K.at2, ...frameOf(1) }, { t: K.go3, ...frameOf(1) },
  { t: K.at3, ...frameOf(2) }, { t: K.go4, ...frameOf(2) },
  { t: K.at4, ...frameOf(3) }, { t: K.out0, ...frameOf(3) },
  { t: K.out1, ...WHOLE }, { t: 99, ...WHOLE }];
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = eio(seg(t, a.t, b.t));
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)) };
}
const w2s = (c, x, y) => [540 + (x - c.x) * c.z, 900 + (y - c.y) * c.z];
function pine(g, x, y, h, seed, col = PAL.avocadoD) {
  ink(g, [[x, y], [x, y - h * 0.25]], Math.max(3, h * 0.05), { seed, color: PAL.brown, taper: false });
  for (let i = 0; i < 3; i++) { const w = h * (0.36 - i * 0.07), yb = y - h * (0.18 + i * 0.25), yt = yb - h * 0.42;
    shape(g, [[x - w, yb], [x, yt], [x + w, yb]], { fill: col, line: 3, seed: seed + i + 1, grain: 0.3, breaks: 0.15 }); }
}
// pictures inside the stop circles (drawn around 0,0 at radius RS)
function picInspect(g, t) {
  plane(g, rect(-RS, -RS, 2 * RS, 2 * RS), tint(PAL.blue, 0.5), { off: [0, 0] }); plane(g, rect(-RS, 70, 2 * RS, RS), PAL.avocado, { off: [0, 0] });
  house(g, 0, 72, 0.6);
  const u = seg(t, K.lit1 + 0.2, K.lit1 + 1.6), mx = Math.sin(u * Math.PI * 2) * 50, my = -40 - Math.sin(u * Math.PI) * 20, R = 44;
  ink(g, [[mx + R * 0.7, my + R * 0.7], [mx + R * 1.8, my + R * 1.8]], 18, { taper: false, seed: 1201 }); ink(g, [[mx + R * 0.72, my + R * 0.72], [mx + R * 1.78, my + R * 1.78]], 10, { taper: false, seed: 1202, color: PAL.brown });
  shape(g, ellipse(mx, my, R, R, 36), { fill: PAL.white, line: 5, seed: 1203, grain: 0, alpha: 0.45 });
}
function picAppraise(g, t) {
  plane(g, rect(-RS, -RS, 2 * RS, 2 * RS), tint(PAL.pink, 0.4), { off: [0, 0] }); plane(g, rect(-RS, 70, 2 * RS, RS), PAL.avocado, { off: [0, 0] });
  house(g, -20, 72, 0.6);
  const kt = seg(t, K.tag, K.tag + 0.5), on = t < K.lit2 ? 1 : kt; if (on <= 0) return;
  const sw = t > K.tag ? Math.sin((t - K.tag) * 9) * 0.35 * Math.exp(-(t - K.tag) * 2.5) : 0;
  g.save(); g.translate(60, -100); g.rotate(0.25 + sw); const k = t < K.lit2 ? 1 : eo(Math.min(1, kt * 2)); g.scale(k, k);
  ink(g, [[0, 0], [0, 30]], 3, { seed: 1220, taper: false });
  shape(g, [[-30, 30], [30, 30], [46, 54], [46, 130], [-46, 130], [-46, 54]], { fill: PAL.white, line: 4, seed: 1221, grain: 0.12 });
  text(g, '$', 0, 114, { font: '64px Slab', fill: PAL.ink, plate: PAL.mustard, off: [4, 3], align: 'center' });
  g.restore();
}
function picLoan(g, t) {
  plane(g, rect(-RS, -RS, 2 * RS, 2 * RS), tint(PAL.avocado, 0.6), { off: [0, 0] });
  docIcon(g, -6, 4, 170, 214);
  if (t >= K.lit3) stamp(g, t, K.lit3 + 0.05, 0, 40, 'APPROVED', { px: 34, rot: -0.2, color: GREEN, seed: 1230 });
}
function picKeys(g, t) {
  plane(g, rect(-RS, -RS, 2 * RS, 2 * RS), tint(PAL.mustard, 0.6), { off: [0, 0] });
  if (t >= K.lit4) rays(g, 0, 0, 28, 220, GOLDL, { alpha: 0.9, rot: twos(t) * 0.2 });
  ink(g, ellipse(-20, -56, 30, 30, 30), 7, { closed: true, seed: 1240, color: PAL.chromeD });
  keyIcon(g, -16, -14, 1.15, 1.1); keyIcon(g, 6, -2, 1.15, 0.55, PAL.mustardL);
  if (t >= K.lit4) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + twos(t) * 0.8; sparkle(g, Math.cos(a) * 105, Math.sin(a) * 95, 16 + 6 * Math.sin(twos(t) * 6 + i), { fill: PAL.white }); }
}
function grey(g, k) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = k; g.fillStyle = '#808080'; g.fillRect(-RS - 10, -RS - 10, 2 * RS + 20, 2 * RS + 20); g.restore();
  g.save(); g.globalAlpha = 0.35 * k; g.fillStyle = PAL.paper; g.fillRect(-RS - 10, -RS - 10, 2 * RS + 20, 2 * RS + 20); g.restore(); }
function mapWorld(g, t) {
  ground(g, tint(PAL.avocado, 0.55));
  const c = cam(t);
  g.save(); g.translate(540, 900); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  for (let i = 0; i < 40; i++) { const x = -260 + hash(i, 11) * 1600, y = -80 + hash(i, 12) * 1900;
    shape(g, ellipse(x, y, 30, 20, 12), { fill: PAL.avocadoL, line: 0, seed: 1000 + i, grain: 0.2, off: [0, 0], alpha: 0.7 }); }
  [[-120, 380, 150], [1180, 330, 170], [-150, 1050, 160], [1200, 830, 150], [1210, 1420, 170], [-140, 1650, 150], [540, 1580, 120], [60, 120, 120], [1010, 120, 130]].forEach(([x, y, h], i) => pine(g, x, y, h, 1050 + i * 7));
  const ru = eo(seg(t, K.pull0 + 0.35, K.pull1 + 0.2));
  if (ru > 0) { const R = subpath(ROAD, ru);
    ink(g, R, 96, { taper: false, wob: 0.03, seed: 1100 }); ink(g, R, 80, { taper: false, wob: 0.02, seed: 1101, color: PAL.paper }); dashed(g, R, 6, 26, 22, 0, PAL.kraftD); }
  // the start: the house in a medallion
  shape(g, ellipse(START[0], START[1], 120, 120, 50), { fill: tint(PAL.blue, 0.4), line: 5, seed: 1102, grain: 0.15 });
  g.save(); g.beginPath(); g.arc(START[0], START[1], 116, 0, TAU); g.clip(); house(g, START[0], START[1] + 80, 0.55); g.restore();
  ink(g, ellipse(START[0], START[1], 120, 120, 50), 5, { closed: true, seed: 1103 });
  if (t > K.pull1 - 0.2) text(g, 'OFFER ACCEPTED', START[0], START[1] - 140, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 4, alpha: clamp((t - K.pull1 + 0.2) / 0.3) });
  // the stops
  STOPS.forEach((st, i) => {
    const kp = pop(t, K.pull1 - 0.35 + i * 0.1, 0.26); if (kp <= 0) return;
    const lit = t >= st.lit, kl = lit ? pop(t, st.lit, 0.3) : 0, [x, y] = st.p, sc = kp * (lit ? lerp(1.15, 1, Math.min(1, kl)) : 1);
    g.save(); g.translate(x, y); g.scale(sc, sc);
    if (lit) rays(g, 0, 0, 28, RS + 70, tint(st.col, 0.45), { alpha: 0.7, rot: twos(t) * 0.12 });
    shape(g, ellipse(0, 0, RS + 14, RS + 14, 60), { fill: lit ? st.col : GREY, line: 5, seed: 1110 + i, grain: 0.25 });
    g.save(); g.beginPath(); g.arc(0, 0, RS, 0, TAU); g.clip(); st.draw(g, t); grey(g, 1 - eo(seg(t, st.lit, st.lit + 0.25))); g.restore();
    ink(g, ellipse(0, 0, RS, RS, 60), 4, { closed: true, seed: 1120 + i });
    g.translate(-RS * 0.78, -RS * 0.78);
    shape(g, ellipse(0, 0, 44, 44, 30), { fill: lit ? PAL.white : GREY, line: 4, seed: 1130 + i, grain: 0.1 });
    text(g, String(i + 1), 0, 20, { font: '56px Slab', fill: lit ? PAL.ink : GREYD, align: 'center' });
    g.restore();
    if (lit) { g.save(); g.translate(x, y + RS + 66); g.scale(kl, kl); text(g, st.name, 0, 0, { font: '54px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 3], align: 'center', maxW: 480 }); g.restore(); }
  });
  // "repairs?" next to the inspection stop
  const kr = pop(t, K.rep, 0.28);
  if (kr > 0) { g.save(); g.translate(STOPS[0].p[0] - 330, STOPS[0].p[1] + 40); g.scale(kr, kr);
    ink(g, [[-60, 30], [10, -40]], 16, { taper: false, seed: 1210, color: PAL.chromeD }); shape(g, ellipse(16, -46, 20, 20, 20), { fill: PAL.chrome, line: 3.4, seed: 1211, grain: 0 });
    shape(g, ellipse(22, -54, 9, 9, 12), { fill: tint(PAL.avocado, 0.55), line: 0, seed: 1212, grain: 0, off: [0, 0] });
    text(g, 'repairs?', -80, 100, { font: '700 56px Oleo', fill: PAL.coral, plate: PAL.ink, off: [3, 3] }); g.restore(); }
  // the key token
  if (t > K.pull1 - 0.1) { const moving = [[K.go1, K.at1], [K.go2, K.at2], [K.go3, K.at3], [K.go4, K.at4]].some(([a, b]) => t > a && t < b);
    const P = pointAt(ROAD, keyU(t)), hop = moving ? Math.abs(Math.sin(t * 9)) * 18 : 0;
    shape(g, ellipse(P.x, P.y + 26, 54, 14, 20), { fill: PAL.ink, line: 0, seed: 1150, grain: 0, alpha: 0.18, off: [0, 0] });
    keyIcon(g, P.x - 10, P.y - 30 - hop, 1.2, -0.5); }
  g.restore();
}
function mapScreen(g, t) {                              // screen-space panel on the whole map: 30–45 days, the bar fills
  if (t < K.out1 - 0.3) return;
  const kb = eo(seg(t, K.out1 - 0.3, K.out1 + 0.1)), x0 = 110, x1 = 970;
  g.save(); g.globalAlpha *= kb; g.translate(0, (1 - kb) * -40);
  shape(g, rrect(x0 - 30, 110, x1 - x0 + 60, 236, 26), { fill: PAL.white, line: 4.6, seed: 1300, grain: 0.12 });
  text(g, 'OFFER', x0, 312, { font: '600 26px Jost', fill: PAL.inkSoft, track: 4 });
  text(g, 'CLOSING', x1, 312, { font: '600 26px Jost', fill: PAL.inkSoft, track: 4, align: 'right' });
  shape(g, rrect(x0, 236, x1 - x0, 44, 22), { fill: PAL.paperD, line: 3.6, seed: 1301, grain: 0 });
  const f = eio(seg(t, K.bar0, K.bar1));
  if (f > 0) shape(g, rrect(x0, 236, (x1 - x0) * f, 44, 22), { fill: PAL.teal, line: 0, seed: 1302, grain: 0.2 });
  g.restore();
  const kn = pop(t, K.n30, 0.3);
  if (kn > 0) { g.save(); g.translate(540, 176); g.scale(kn, kn); text(g, '30–45 DAYS', 0, 26, { font: '78px Slab', fill: PAL.ink, plate: PAL.mustard, off: [5, 4], align: 'center' }); g.restore(); }
}

// ================= S3 · keep the house clean and ready =================
function sClean(g, t) {
  ground(g, tint(PAL.blue, 0.5));
  rays(g, 540, 900, 30, 1300, tint(PAL.blue, 0.7), { alpha: 0.8 });
  plane(g, rect(-60, 1260, W + 120, H), PAL.avocado); ink(g, [[-10, 1260], [W * 0.44, 1260]], 4, { seed: 41, breaks: 0.3 }); ink(g, [[W * 0.5, 1260], [W + 10, 1260]], 4, { seed: 42, breaks: 0.3 });
  house(g, 540, 1270, 1.75);
  const ks = seg(t, K.clean - 0.1, K.clean + 0.6);                 // a shine sweeps across the windows
  if (ks > 0 && ks < 1) { g.save(); g.globalAlpha = 0.65 * Math.sin(ks * Math.PI); g.translate(lerp(150, 950, ks), 950); g.rotate(0.5);
    g.fillStyle = PAL.white; g.fillRect(-26, -380, 52, 760); g.fillRect(40, -380, 18, 760); g.restore(); }
  if (t > K.clean) for (let i = 0; i < 9; i++) { const k = pop(t, K.clean + i * 0.09, 0.3); if (k <= 0) continue; const a = hash(i, 31) * TAU, r = 260 + hash(i, 32) * 260;
    sparkle(g, 540 + Math.cos(a) * r, 930 + Math.sin(a) * r * 0.8, (20 + hash(i, 33) * 22) * k * (0.85 + 0.15 * Math.sin(twos(t) * 7 + i)), { fill: i % 3 ? PAL.white : GOLDL }); }
  const kk = seg(t, K.toClean + 0.35, K.toClean + 1.0);
  if (kk > 0) { g.save(); g.beginPath(); g.rect(0, 160, 120 + 900 * eo(kk), 240); g.clip(); text(g, 'My advice:', 540, 300, { font: '700 96px Oleo', fill: PAL.coral, plate: PAL.ink, off: [4, 4], align: 'center' }); g.restore(); }
  const kr = pop(t, K.ready, 0.3);
  if (kr > 0) { g.save(); g.translate(540, 450); g.scale(kr, kr); g.rotate(-0.04); text(g, 'CLEAN & READY', 0, 30, { font: '84px Slab', fill: PAL.ink, plate: PAL.mustard, off: [5, 4], align: 'center' }); g.restore(); }
}
// ================= S4 · Comment SELL =================
function sSell(g, t) {
  ground(g, tint(PAL.mustard, 0.62), shade(PAL.mustard, 0.12));
  rays(g, 540, 760, 30, 1400, PAL.mustardL, { alpha: 0.75 });
  const kq = seg(t, K.toSell + 0.3, K.toSell + 0.9);
  if (kq > 0) { g.save(); g.beginPath(); g.rect(0, 160, 120 + 900 * eo(kq), 240); g.clip(); text(g, 'Thinking about selling?', 540, 300, { font: '700 76px Oleo', fill: PAL.coral, plate: PAL.ink, off: [4, 4], align: 'center' }); g.restore(); }
  bubble(g, t, K.sell, 110, 470, 860, 430, [430, 990], [], { seed: 1500 });
  const kb = pop(t, K.sell, 0.26);
  if (kb > 0) { g.save(); g.translate(540, 685); g.scale(kb, kb);
    text(g, 'Comment', 0, -40, { font: '700 112px Oleo', fill: PAL.coral, plate: PAL.ink, off: [5, 5], align: 'center' });
    text(g, 'SELL', 0, 118, { font: '150px Slab', fill: PAL.ink, plate: PAL.mustard, off: [7, 6], align: 'center' });
    g.restore(); }
  const kh = eo(seg(t, K.sell + 0.15, K.sell + 0.5));
  if (kh > 0) { const bob = Math.abs(Math.sin((t - K.sell) * Math.PI * 2.6)) * 34, y = lerp(1500, 1180, kh) + bob;
    ink(g, [[540, y - 230], [540, y - 60]], 90, { taper: false, seed: 1510 }); ink(g, [[544, y - 230], [544, y - 60]], 68, { taper: false, color: PAL.teal, seed: 1511 });
    ink(g, [[500, y - 58], [580, y - 58]], 8, { taper: false, seed: 1512 }); drawHand(g, 540, y - 50, Math.PI / 2, 'point', 1, 3.2); }
}
// ================= S5 · the Ashwood logo =================
function sLogo(g, t) {
  ground(g, tint(PAL.blue, 0.45));
  rays(g, 540, 930, 32, 1500, tint(PAL.blue, 0.7), { alpha: 0.9 });
  if (!LOGO) return;
  const cw = 820, ch = Math.round(cw * 1540 / 1116), x0 = 540 - cw / 2, y0 = 930 - ch / 2;
  shape(g, move(rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), 16, 18), { fill: shade(PAL.blue, 0.4), line: 0, seed: 2100, grain: 0, alpha: 0.35, off: [0, 0] });
  shape(g, rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), { fill: PAL.paper, line: 4.6, seed: 2101, grain: 0.15 });
  g.save(); g.beginPath(); path(g, rrect(x0, y0, cw, ch, 18)); g.clip(); g.drawImage(LOGO, 0, 220, 1116, 1540, x0, y0, cw, ch); g.restore();
  ink(g, rrect(x0, y0, cw, ch, 18), 3.4, { closed: true, seed: 2102, breaks: 0.1 });
}

// ---------------- the film ----------------
function sHookMap(g, t) {
  if (t < K.pull0) { party(g, t); partyFX(g, t); return; }
  // iris through the house: the party frame shrinks into the START medallion of the map
  mapWorld(g, t);
  const u = eio(seg(t, K.pull0, K.pull1 - 0.35));
  if (u < 1) {
    const c = cam(t), [mx, my] = w2s(c, START[0], START[1]), Rend = 116 * c.z;
    const R = lerp(1250, Rend, u), s = lerp(1, Rend / 640, u), cx = lerp(470, mx, u), cy = lerp(1050, my, u);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
    g.translate(cx, cy); g.scale(s, s); g.translate(-470, -1050); party(g, t); partyFX(g, t);
    g.restore();
    ink(g, ellipse(cx, cy, R, R, 90), 7, { closed: true, seed: 1600 });
  }
  mapScreen(g, t);
}
const SCENES = [
  { id: 'map', t0: 0, draw: sHookMap },
  { id: 'clean', t0: K.toClean, draw: sClean, tr: 'wipeL' },
  { id: 'sell', t0: K.toSell, draw: sSell, tr: 'wipeUp' },
  { id: 'logo', t0: K.irisIn, draw: sLogo, tr: 'iris' },
];
const TRD = { wipeL: 0.3, wipeUp: 0.3, iris: 0.42 };
function sceneIdx(t) { let i = 0; SCENES.forEach((s, k) => { if (t >= s.t0) i = k; }); return i; }
function drawScene(g, s, t) { g.save(); s.draw(g, Math.max(t, s.t0 + 1e-3)); g.restore(); }
function drawFilm(g, t) {
  const i = sceneIdx(t), s = SCENES[i], prev = SCENES[i - 1];
  if (s.id === 'sell' && t >= K.irisOut) {
    const k = eio(seg(t, K.irisOut, K.irisIn)), R = lerp(1300, 0, k);
    plane(g, rect(0, 0, W, H), PAL.ink, { off: [0, 0], grain: 0 });
    g.save(); g.beginPath(); g.arc(540, 760, R, 0, TAU); g.clip(); drawScene(g, s, t); g.restore();
    if (R > 2) ink(g, ellipse(540, 760, R, R, 90), 8, { closed: true, seed: 2201 });
    return;
  }
  const d = TRD[s.tr], u = d ? seg(t, s.t0, s.t0 + d) : 1;
  if (u < 1 && prev) {
    const k = eio(u);
    if (s.tr === 'iris') {
      plane(g, rect(0, 0, W, H), PAL.ink, { off: [0, 0], grain: 0 });
      const R = lerp(0, 1300, k); g.save(); g.beginPath(); g.arc(540, 930, R, 0, TAU); g.clip(); drawScene(g, s, t); g.restore();
      ink(g, ellipse(540, 930, R, R, 90), 8, { closed: true, seed: 2202 }); return;
    }
    drawScene(g, prev, Math.min(t, s.t0 - 1e-3));
    g.save(); g.beginPath();
    if (s.tr === 'wipeL') g.rect(W * (1 - k), -20, W + 40, H + 40); else g.rect(-20, H * (1 - k), W + 40, H + 40);
    g.clip(); drawScene(g, s, t); g.restore();
    if (s.tr === 'wipeL') ink(g, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 7, { seed: 2203 }); else ink(g, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 7, { seed: 2204 });
  } else drawScene(g, s, t);
}
function captions(g, t) {
  if (!TL || t > K.irisOut) return;
  const i = TL.caps.findIndex(c => t >= c.t0 && t < c.t1); if (i < 0) return; const c = TL.caps[i];
  const joinIn = i > 0 && c.t0 - TL.caps[i - 1].t1 < 0.15, joinOut = i + 1 < TL.caps.length && TL.caps[i + 1].t0 - c.t1 < 0.15;
  const a = Math.min(joinIn ? 1 : ss(seg(t, c.t0, c.t0 + 0.08)), joinOut ? 1 : 1 - ss(seg(t, c.t1 - 0.08, c.t1)));
  const px = 58, font = `600 ${px}px Jost`, sp = measure(g, ' ', font);
  const ws = c.words.map(w => ({ ...w, str: w.w + (w.p === '?' ? '?' : ''), wd: measure(g, w.w + (w.p === '?' ? '?' : ''), font) }));
  const tw = ws.reduce((s2, w) => s2 + w.wd, 0) + sp * (ws.length - 1), w = tw + 124, h = 92, x = 540 - w / 2, y = CAP_Y - h / 2;
  g.save(); g.globalAlpha *= a;
  shape(g, rrect(x, y, w, h, 16), { fill: PAL.paper, line: 3.6, seed: 2301, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(g, x + 33, y + h / 2, 15, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: t * 0.8 });
  star(g, x + w - 33, y + h / 2, 15, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: -t * 0.8 });
  let cx = x + 62;
  for (const wd of ws) {
    if (t >= wd.s - 0.03 && t < Math.max(wd.e, wd.s + 0.12)) shape(g, rrect(cx - 8, y + 14, wd.wd + 16, h - 28, 10), { fill: PAL.mustard, line: 0, seed: 2302, grain: 0.1 });
    text(g, wd.str, cx, y + h / 2 + px * 0.35, { font, fill: PAL.ink }); cx += wd.wd + sp;
  }
  g.restore();
}
export function render(g, t) {
  setClock(t); g.setTransform(1, 0, 0, 1, 0, 0);
  drawFilm(g, t); paperFinish(g, W, H, 0.9); captions(g, t);
}

export function texts(t) {
  const T = [], add = (id, s, b, pass) => T.push({ id, text: s, x0: b[0], y0: b[1], x1: b[2], y1: b[3], ...(pass ? { pass: true } : {}) });
  const inS = (a, b) => t >= a && t < b;
  if (inS(K.txt + 0.3, K.pull0)) add('acc', 'OFFER ACCEPTED', [140, 120, 940, 380]);
  if (inS(K.notyet + 0.2, K.pull0)) add('nsy', 'NOT SOLD YET', [110, 580, 970, 820]);
  if (t >= K.pull1 && t < K.toClean) {                  // map labels: only when the camera shows them
    const c = cam(t);
    const lab = (id, s, x, y, hw, hh, pass) => { const [X, Y] = w2s(c, x, y), sx = hw * c.z, sy = hh * c.z; add(id, s, [X - sx, Y - sy, X + sx, Y + sy], pass); };
    STOPS.forEach((st, i) => { if (t > st.lit + 0.3) lab('stop' + i, st.name, st.p[0], st.p[1] + RS + 50, 240, 34); });
    if (t > K.rep + 0.3) lab('rep', 'repairs?', STOPS[0].p[0] - 240, STOPS[0].p[1] + 120, 160, 40);
    if (t > K.lit3 + 0.3) lab('appr', 'APPROVED', STOPS[2].p[0], STOPS[2].p[1] + 40, 140, 36, true);   // a stamp; the label says it
  }
  if (inS(K.out1 + 0.2, K.toClean)) add('bar', 'OFFER CLOSING', [80, 280, 1000, 320], true);
  if (inS(K.n30 + 0.3, K.toClean)) add('days', '30–45 DAYS', [270, 120, 810, 230]);
  if (inS(K.toClean + 1.0, K.toSell)) add('adv', 'My advice:', [200, 200, 880, 330]);
  if (inS(K.ready + 0.3, K.toSell)) add('rdy', 'CLEAN & READY', [170, 400, 910, 500]);
  if (inS(K.toSell + 0.9, K.irisOut)) add('think', 'Thinking about selling?', [90, 220, 990, 330]);
  if (inS(K.sell + 0.3, K.irisOut)) add('sell', 'Comment SELL', [110, 470, 970, 900]);
  if (t > K.irisIn + 0.45) add('logo', 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', [130, 370, 950, 1490], true);
  return T;
}
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  ev(0.02, 'horn'); ev(K.txt, 'pop', { g: 0.6 }); [K.fw1, K.fw2, K.fw3, K.fw4].forEach(f => ev(f, 'firework'));
  ev(K.freeze, 'scratch'); ev(K.fall, 'creak'); ev(K.fall + 0.55, 'clatter'); ev(K.notyet, 'stamp', { g: 1.1, big: true }); ev(K.xb, 'xstamp');
  ev(K.pull0, 'iris', { out: true }); ev(K.pull0 + 0.35, 'swish', { g: 0.5 }); [0, 1, 2, 3].forEach(i => ev(K.pull1 - 0.3 + i * 0.1, 'pop', { g: 0.35 }));
  [[K.go1, K.at1], [K.go2, K.at2], [K.go3, K.at3], [K.go4, K.at4]].forEach(([a, b]) => ev(a, 'hops', { d: b - a }));
  [K.lit1, K.lit2, K.lit3, K.lit4].forEach((l, i) => ev(l, 'light', { i }));
  ev(K.lit1 + 0.2, 'swish', { g: 0.35 }); ev(K.rep, 'pop', { g: 0.6 }); ev(K.tag, 'pop', { g: 0.6 }); ev(K.lit3 + 0.05, 'stamp', { g: 0.9 }); ev(K.lit4 + 0.05, 'jingle');
  ev(K.out0, 'swish', { g: 0.4 }); ev(K.bar0, 'fill', { d: K.bar1 - K.bar0 }); ev(K.n30, 'stamp', { g: 0.8 });
  ev(K.toClean, 'wipe'); ev(K.clean - 0.1, 'shine'); ev(K.ready, 'pop', { g: 0.7 });
  ev(K.toSell, 'wipe'); ev(K.sell, 'pop', { g: 0.9 }); [0, 1, 2, 3].forEach(i => ev(K.sell + 0.5 + i * 0.385, 'tick'));
  ev(K.irisOut, 'iris', { out: true }); ev(K.irisIn, 'iris'); ev(K.logo + 0.42, 'ding', { g: 0.8 });
  return E.sort((a, b) => a.t - b.t);
}
