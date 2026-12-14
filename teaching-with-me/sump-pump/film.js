// Teaching with me · Why a Sump Pump? (Mid-century Cartoon, vertical 1080x1920, 24 fps).
// One cutaway "dollhouse" that stays put while the system is built in it, on the narrator's words (timeline.json).
// World = screen for the house (camera identity) except the pull-back along the hill in scene 7B.
import { PAL, REG, setClock, shape, ink, plane, text, measure, ellipse, rrect, rect, spline, move, xform, star, sparkle, rays, arrow, dashed,
  clamp, lerp, seg, ss, eo, eio, back, twos, TAU, paperFinish, path, subpath, plen, pointAt, hash } from './engine/toon.js';

export const W = 1080, H = 1920, DUR = 56.6;
REG.dx = 4; REG.dy = 3; REG.jit = 1.2;                 // a lighter off-register: the small parts (holes, float) must stay crisp
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join(''); };
const pop = (t, t0, d = 0.26) => back(seg(t, t0, t0 + d), 1.9);
const C = {
  sky: '#B9D3E3', night: '#26304F', wall: '#C99E72', wallD: '#A97F57', roof: '#55565C', roofD: '#3F4045', attic: '#D6B084', room: '#E2C197',
  conc: '#B5AC9E', concD: '#958C7F', bsDim: '#BDB2A0', bsLit: '#ECE0C4', bsDark: '#5E574E', slab: '#A39A8C',
  dirt: '#96653F', dirtD: '#7E5233', dirtL: '#A8774D', grass: '#8DB255', grassD: '#6E9440', snow: '#FBF8F0',
  water: '#4C9BD6', waterL: '#8EC8EE', waterD: '#2F78B0', couch: '#D2452C', couchD: '#A83321', pillow: '#F0917A', table: '#3E8E5A', tableD: '#2C6B42',
  pipe: '#2E2A28', hole: '#C2BBB0', gravel: '#9E978C', gravelL: '#C9C2B6', liner: '#8E9894', pitIn: '#4A4540', pump: '#7D8587', pumpD: '#5F6668',
  duck: '#F2C230', duckD: '#D9A11A', beak: '#E4613F', bat: '#3F6FB5', batD: '#2D5291', green: '#5FBF55', greenL: '#A6E39B', off: '#4F5057',
  red: '#D2452C', glass: '#CFE3EE', lit: '#F3D37F', dark: '#2E3550', cloud: '#7A7F91', cloudD: '#5E6375', bolt: '#F6D34A',
};
const GY = 820, HX0 = 230, HX1 = 850, IN0 = 252, IN1 = 828, FL = 790, BF = 1070, PITX0 = 738, PITX1 = 818, PITC = 778, PITB = 1172, PIPEY = 1098;
const CAP_Y = 1300;
let TL = null, LOGO = null;
export function setup(tl, logo) { TL = tl; LOGO = logo; }

export const K = {
  q: 0.30, t1: 0.45, snowOff: 4.40, qOut: 4.55,
  base: 5.32, room: 6.02, couch: 6.02, tv: 6.16, table: 6.30, bulb: 6.74,
  snow2: 7.55, snow2e: 8.35, melt: 8.95, push: 9.95, rise0: 10.25, rise1: 12.60, pool: 12.13, xpool: 12.53, drain0: 13.40, drain1: 14.20,
  pipes: 14.78, holes: 15.80, catch: 16.10, where: 18.55, q2: 19.08,
  pit: 20.36, corner: 21.28, conn0: 21.80, conn1: 22.80, fill0: 22.95, fill1: 24.60,
  co0: 25.70, pump: 26.34, rise2a: 27.40, rise2b: 30.85, duck: 29.96, on: 30.96, co1: 31.55,
  pout0: 31.95, pout1: 32.45, out: 32.83, close: 33.99, back0: 35.00, x7: 35.57,
  camA0: 36.60, camA1: 37.70, hill0: 36.75, hill1: 37.60, send: 37.01, pipe2a: 37.25, pipe2b: 38.10, run0: 38.15, camB0: 39.15, camB1: 39.80,
  night0: 39.55, night1: 40.10, bolt1: 40.30, power: 41.08, batT: 42.18, bat: 42.52, green: 42.95,
  iris0: 44.90, irisM: 45.10, iris1: 45.35, meltL0: 45.60, meltL1: 49.20, tagB: 46.65, tagS: 47.59, tagW: 50.47, lakes: 49.19, streams: 49.73,
  irisOut: 53.30, irisIn: 53.55, logo: 53.55,
};

// ---------------- camera (house world) ----------------
const C0 = { x: 540, y: 820, z: 1 }, C1 = { x: 960, y: 880, z: 0.68 };
function cam(t) {
  let a = C0, b = C0, u = 0;
  if (t >= K.camA0 && t < K.camB0) { a = C0; b = C1; u = eio(seg(t, K.camA0, K.camA1)); }
  else if (t >= K.camB0) { a = C1; b = C0; u = eio(seg(t, K.camB0, K.camB1)); }
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)) };
}
const hillK = t => eio(seg(t, K.hill0, K.hill1));
const HILL = x => x <= 880 ? 0 : 270 * ss((x - 880) / 900);
const gy = (x, hk) => GY + hk * HILL(x);

// ---------------- small parts ----------------
function drop(g, x, y, r, col = C.water, a = 1) {
  if (a <= 0) return;
  shape(g, [[x, y - r * 1.9], [x + r * 0.75, y - r * 0.5], ...ellipse(x, y, r, r, 14, -0.15, Math.PI + 0.15).slice(0), [x - r * 0.75, y - r * 0.5]], { fill: col, line: 2.4, seed: 70 + Math.floor(x), grain: 0, alpha: a, breaks: 0.1, off: [0, 0] });
}
function wavy(x0, x1, y, amp, ph, n = 24) { const P = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([x, y + Math.sin(i * 1.3 + ph) * amp]); } return P; }
function waterBox(g, x0, x1, top, bot, t, o = {}) {
  if (bot - top < 1) return;
  const amp = o.amp ?? 3, ph = twos(t) * 5, P = wavy(x0, x1, top, amp, ph, o.n || 20);
  shape(g, [...P, [x1, bot], [x0, bot]], { fill: C.water, line: 0, seed: o.seed || 300, grain: 0.15, alpha: o.alpha ?? 0.82, off: [0, 0] });
  ink(g, P, 3.4, { seed: (o.seed || 300) + 1, color: C.waterD, breaks: 0.15 });
  ink(g, wavy(x0 + 6, x1 - 6, top + 7, amp * 0.6, ph + 1, o.n || 20), 3, { seed: (o.seed || 300) + 2, color: C.waterL, breaks: 0.45, taper: true });
}
function check(g, x, y, r, k = 1) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  shape(g, ellipse(0, 0, r, r, 32), { fill: C.green, line: 4, seed: 40, grain: 0.2 });
  ink(g, [[-r * 0.45, 0], [-r * 0.1, r * 0.36], [r * 0.5, -r * 0.38]], r * 0.22, { color: PAL.white, taper: false, seed: 41 });
  g.restore();
}
function xMark(g, x, y, r, k = 1) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(0.1);
  shape(g, ellipse(0, 0, r, r, 32), { fill: C.red, line: 4, seed: 42, grain: 0.25 });
  ink(g, [[-r * 0.42, -r * 0.42], [r * 0.42, r * 0.42]], r * 0.24, { color: PAL.white, taper: false, seed: 43 });
  ink(g, [[r * 0.42, -r * 0.42], [-r * 0.42, r * 0.42]], r * 0.24, { color: PAL.white, taper: false, seed: 44 });
  g.restore();
}
function duckIcon(g, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  shape(g, spline([[-38, -12], [-22, -2], [2, -4], [24, -6], [36, 6], [26, 22], [-18, 24], [-34, 10]], true, 8), { fill: C.duck, line: 3.6, seed: 50, grain: 0.2, shade: [{ pts: rect(-40, 12, 80, 16), color: C.duckD, alpha: 0.55 }] });
  shape(g, ellipse(16, -20, 15, 15, 20), { fill: C.duck, line: 3.4, seed: 51, grain: 0.15 });
  shape(g, [[29, -22], [46, -17], [29, -12]], { fill: C.beak, line: 2.8, seed: 52, grain: 0.1 });
  shape(g, ellipse(20, -23, 3.2, 3.2, 10), { fill: PAL.ink, line: 0, seed: 53, grain: 0, off: [0, 0] });
  ink(g, [[-16, 4], [-4, 12], [10, 6]], 2.8, { seed: 54, taper: true });
  g.restore();
}
function batteryIcon(g, x, y, s = 1, lightOn = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, rect(-16, -40, 10, 8), { fill: PAL.chromeD, line: 2.6, seed: 60, grain: 0 }); shape(g, rect(8, -40, 10, 8), { fill: PAL.chromeD, line: 2.6, seed: 61, grain: 0 });
  shape(g, rrect(-30, -32, 60, 62, 6), { fill: C.bat, line: 3.6, seed: 62, grain: 0.2, shade: [{ pts: rect(10, -40, 30, 80), color: C.batD, alpha: 0.6 }] });
  text(g, '+', -11, -12, { font: '600 18px Jost', fill: PAL.white, align: 'center' }); text(g, '–', 13, -12, { font: '600 18px Jost', fill: PAL.white, align: 'center' });
  const lc = lightOn > 0 ? mix(C.off, C.green, lightOn) : C.off;
  shape(g, ellipse(0, 12, 7, 7, 14), { fill: lc, line: 2.4, seed: 63, grain: 0 });
  if (lightOn > 0.5) rays(g, 0, 12, 10, 18, C.greenL, { alpha: 0.6 * lightOn, r0: 9 });
  g.restore();
}
function downIcon(g, x, y, r) {
  shape(g, ellipse(x, y, r, r, 32), { fill: PAL.teal, line: 4, seed: 45, grain: 0.2 });
  ink(g, [[x, y - r * 0.5], [x, y + r * 0.25]], r * 0.22, { color: PAL.white, taper: false, seed: 46 });
  shape(g, [[x - r * 0.42, y + r * 0.05], [x + r * 0.42, y + r * 0.05], [x, y + r * 0.55]], { fill: PAL.white, line: 0, seed: 47, grain: 0, off: [0, 0] });
}
function medal(g, x, y, r, n) {
  shape(g, ellipse(x, y, r, r, 32), { fill: PAL.ink, line: 0, seed: 48, grain: 0.1 });
  ink(g, ellipse(x, y, r - 5, r - 5, 32), 2.4, { closed: true, color: PAL.paper, seed: 49, breaks: 0.3 });
  text(g, String(n), x, y + r * 0.42, { font: `${Math.round(r * 1.25)}px Slab`, fill: PAL.paper, align: 'center' });
}

// ---------------- the house world ----------------
function snowCapRoof(g, k) {
  if (k <= 0) return; const th = 16 * k, P = [], L = [[198, 574], [540, 393], [882, 574]];
  for (let i = 0; i <= 30; i++) { const u = i / 30, p = u < .5 ? [lerp(L[0][0], L[1][0], u * 2), lerp(L[0][1], L[1][1], u * 2)] : [lerp(L[1][0], L[2][0], u * 2 - 1), lerp(L[1][1], L[2][1], u * 2 - 1)];
    P.push([p[0], p[1] - th - Math.abs(Math.sin(i * 1.9)) * 6 * k]); }
  shape(g, [...P, ...L.slice().reverse().map(([x, y]) => [x, y + 2])], { fill: C.snow, line: 3, seed: 80, grain: 0.1, breaks: 0.3 });
}
const PATCH = [[24, 60], [110, 50], [190, 34], [880, 40], [955, 56], [1040, 50], [-60, 50], [1120, 50]];
function snowGrass(g, k, hk) {
  if (k <= 0) return;
  PATCH.forEach(([x, rx], i) => { const y = gy(x, hk) - 4; shape(g, ellipse(x, y, rx * k, 13 * k, 20, Math.PI, TAU), { fill: C.snow, line: 2.8, seed: 90 + i, grain: 0.1, breaks: 0.3 }); });
}
function house(g, t, S) {
  const room = mix(C.room, '#5B6078', S.nk * 0.8);
  // above ground: back wall, windows, floor, side walls (cut)
  plane(g, rect(HX0, 566, HX1 - HX0, FL - 566), room);
  for (const wx of [320, 650]) {
    const gc = S.nk <= 0 ? C.glass : S.power ? C.dark : mix(C.glass, C.lit, S.nk);
    shape(g, rect(wx, 618, 110, 104), { fill: gc, line: 4, seed: 110 + wx, grain: 0.15 });
    ink(g, [[wx + 55, 620], [wx + 55, 720]], 3, { seed: 111 + wx, taper: false }); ink(g, [[wx + 2, 670], [wx + 108, 670]], 3, { seed: 112 + wx, taper: false });
    if (S.nk > 0 && !S.power) rays(g, wx + 55, 670, 14, 110, C.lit, { alpha: 0.25 * S.nk, r0: 60 });
  }
  // a door between the windows
  shape(g, rect(498, 668, 84, 122), { fill: C.wallD, line: 3.6, seed: 118, grain: 0.25 });
  shape(g, ellipse(568, 732, 5, 5, 10), { fill: PAL.mustard, line: 0, seed: 119, grain: 0, off: [0, 0] });
  shape(g, rect(HX0, 566, 22, FL - 566), { fill: C.wall, line: 3.6, seed: 113, grain: 0.3 });
  shape(g, rect(HX1 - 22, 566, 22, FL - 566), { fill: C.wall, line: 3.6, seed: 114, grain: 0.3, shade: [{ pts: rect(HX1 - 10, 560, 20, 240), color: C.wallD, alpha: 0.6 }] });
  // roof (cut): the dark shell and the attic inside
  shape(g, [[198, 574], [540, 393], [882, 574], [852, 574], [540, 424], [228, 574]], { fill: C.roof, line: 4.4, seed: 120, grain: 0.3, shade: [{ pts: [[540, 380], [900, 580], [540, 600]], color: C.roofD, alpha: 0.5 }] });
  shape(g, [[228, 574], [540, 424], [852, 574]], { fill: mix(C.attic, '#4E5268', S.nk * 0.8), line: 3.4, seed: 121, grain: 0.25 });
  shape(g, rect(HX0 - 6, 566, HX1 - HX0 + 12, 12), { fill: C.wallD, line: 3.4, seed: 122, grain: 0.2 });
  snowCapRoof(g, S.snowRoof);
  // main floor (wood band) over the basement
  shape(g, rect(HX0, FL, HX1 - HX0, 18), { fill: PAL.brownL, line: 3.6, seed: 123, grain: 0.3 });
}
function basementShell(g, t, S) {
  // the basement room (lit or not) and the slab
  const lit = S.power ? 0 : S.lit;
  let bw = mix(C.bsDim, C.bsLit, lit); if (S.nk > 0) bw = mix(bw, C.bsDark, S.nk * (S.power ? 1 : 0.35));
  plane(g, rect(IN0, FL + 18, IN1 - IN0, BF - FL - 18), bw);
  // concrete block joints on the back wall
  for (let r = 0; r < 4; r++) { const y = FL + 18 + 64 * (r + 1); if (y < BF - 4) ink(g, [[IN0 + 4, y], [IN1 - 4, y]], 1.6, { color: mix(bw, PAL.ink, 0.25), seed: 130 + r, breaks: 0.35, taper: false }); }
  // under-slab gravel band, slab, footings, foundation walls
  for (let i = 0; i < 70; i++) { const x = IN0 + hash(i, 3) * (IN1 - IN0), y = 1094 + hash(i, 4) * 22, r = 4 + hash(i, 5) * 4;
    shape(g, ellipse(x, y, r * 1.3, r, 8), { fill: i % 2 ? C.gravel : C.gravelL, line: 0, seed: 140 + i, grain: 0, off: [0, 0] }); }
  shape(g, rect(IN0, BF, IN1 - IN0, 18), { fill: C.slab, line: 3.4, seed: 150, grain: 0.3 });
  shape(g, rect(HX0 - 16, 1110, 54, 20), { fill: C.concD, line: 3.4, seed: 151, grain: 0.25 }); shape(g, rect(HX1 - 38, 1110, 54, 20), { fill: C.concD, line: 3.4, seed: 152, grain: 0.25 });
  shape(g, rect(HX0, FL, 22, 1110 - FL), { fill: C.conc, line: 3.6, seed: 153, grain: 0.3 });
  shape(g, rect(HX1 - 22, FL, 22, 1110 - FL), { fill: C.conc, line: 3.6, seed: 154, grain: 0.3, shade: [{ pts: rect(HX1 - 10, FL, 14, 330), color: C.concD, alpha: 0.5 }] });
  // cracks where the water pushes in
  if (S.crack > 0) for (const [x, s] of [[HX0 + 11, 1], [HX1 - 11, -1]]) for (const y0 of [960, 1030])
    ink(g, [[x - 9 * s, y0 - 16], [x + 3 * s, y0 - 6], [x - 4 * s, y0 + 4], [x + 8 * s, y0 + 14]], 2.4, { seed: 160 + y0 + s, upto: S.crack });
}
function bulb(g, t, S) {
  ink(g, [[420, FL + 18], [420, 846]], 2.6, { seed: 170, taper: false });
  shape(g, rect(412, 840, 16, 10), { fill: PAL.chromeD, line: 2.4, seed: 171, grain: 0 });
  const on = S.power ? 0 : S.lit;
  if (on > 0) rays(g, 420, 862, 24, 180, mix(C.bsLit, '#FFF3C4', 0.7), { alpha: 0.55 * on, r0: 24, rot: twos(t) * 0.1 });
  shape(g, ellipse(420, 864, 14, 16, 20), { fill: mix('#E9E0CC', C.lit, on), line: 3, seed: 172, grain: 0 });
}
function furniture(g, t, S) {
  const kc = pop(t, K.couch), kt = pop(t, K.tv), kb = pop(t, K.table);
  if (kt > 0) { g.save(); g.translate(540, 912); g.scale(kt, kt);
    shape(g, rect(-60, -34, 120, 68), { fill: PAL.ink, line: 3.6, seed: 180, grain: 0.1 });
    shape(g, [[-48, -24], [-10, -24], [-44, 18]], { fill: '#4A4E5A', line: 0, seed: 181, grain: 0, off: [0, 0] });
    ink(g, [[-8, 34], [-8, 44]], 3, { seed: 182, taper: false }); ink(g, [[8, 34], [8, 44]], 3, { seed: 183, taper: false }); g.restore(); }
  if (kb > 0) { g.save(); g.translate(555, BF); g.scale(kb, kb);
    ink(g, [[-70, -58], [-70, 0]], 5, { seed: 190, taper: false }); ink(g, [[70, -58], [70, 0]], 5, { seed: 191, taper: false });
    shape(g, rect(-88, -66, 176, 12), { fill: C.table, line: 3.6, seed: 192, grain: 0.2, shade: [{ pts: rect(-90, -58, 180, 6), color: C.tableD, alpha: 0.7 }] });
    ink(g, [[-84, -61], [84, -61]], 1.8, { color: PAL.white, seed: 193, taper: false, breaks: 0.2 });
    shape(g, rect(-2, -84, 4, 20), { fill: PAL.white, line: 2, seed: 194, grain: 0 });
    g.restore(); }
  if (kc > 0) { g.save(); g.translate(340, BF); g.scale(kc, kc);
    shape(g, rrect(-70, -84, 140, 46, 12), { fill: C.couch, line: 3.6, seed: 200, grain: 0.3 });
    shape(g, rrect(-70, -46, 140, 34, 8), { fill: C.couch, line: 3.6, seed: 201, grain: 0.3, shade: [{ pts: rect(-80, -26, 170, 20), color: C.couchD, alpha: 0.5 }] });
    shape(g, rrect(-82, -64, 20, 56, 8), { fill: C.couchD, line: 3.4, seed: 202, grain: 0.25 }); shape(g, rrect(62, -64, 20, 56, 8), { fill: C.couchD, line: 3.4, seed: 203, grain: 0.25 });
    ink(g, [[-60, -12], [-60, 0]], 4, { seed: 204, taper: false }); ink(g, [[60, -12], [60, 0]], 4, { seed: 205, taper: false });
    g.restore(); }
}
function floaters(g, t, S) {         // the pillow and the ball: on the couch / table, or riding the flood
  const kc = pop(t, K.couch + 0.1), kb = pop(t, K.table + 0.1); if (kc <= 0 && kb <= 0) return;
  const f = S.floatK, lv = S.lv, bob = Math.sin(t * 3.1) * 4;
  const px = lerp(300, 380, f), py = lerp(BF - 56, lv - 10 + bob, f), pr = lerp(-0.15, 0.25 * Math.sin(t * 2), f);
  if (kc > 0) { g.save(); g.translate(px, py); g.rotate(pr); g.scale(kc, kc); shape(g, rrect(-24, -16, 48, 32, 10), { fill: C.pillow, line: 3.2, seed: 210, grain: 0.2 }); ink(g, [[-10, 0], [10, 0]], 2, { seed: 211, taper: false }); g.restore(); }
  const bx = lerp(600, 640, f), by = lerp(BF - 80, lv - 9 - bob, f);
  if (kb > 0) shape(g, ellipse(bx, by, 10 * kb, 10 * kb, 16), { fill: PAL.white, line: 2.8, seed: 212, grain: 0 });
}
function flood(g, t, S) {
  if (S.lv >= BF - 0.5) return;
  waterBox(g, IN0, IN1, S.lv, BF, t, { seed: 220, alpha: 0.78 });
}
function jets(g, t, S) {               // water pushing in through both walls
  if (S.jet <= 0) return;
  for (const [x, s] of [[IN0, 1], [IN1, -1]]) for (const y0 of [960, 1030]) {
    for (let i = 0; i < 5; i++) { const ph = ((t * 1.4 + i / 5 + y0 * 0.01) % 1), xx = x + s * (8 + ph * 70), yy = y0 + ph * ph * 60;
      if (yy < S.lv - 4 || true) drop(g, xx, yy, 7, C.water, S.jet * (1 - ph * 0.6)); }
  }
}
function soilDrops(g, t, S) {          // melting snow sinking through the dirt toward the walls (scene 3)
  if (S.sink <= 0) return;
  const P = [[40, 960], [120, 990], [200, 1000], [890, 1000], [960, 980], [1040, 960]];
  P.forEach(([tx, ty], i) => { const sx = PATCH[i < 3 ? i : i + 0][0];
    for (let j = 0; j < 2; j++) { const u = ((t - K.melt) * 0.7 + j * 0.5 + i * 0.13) % 1; if (t < K.melt) continue;
      const x = lerp(sx, lerp(tx, i < 3 ? HX0 - 6 : HX1 + 6, u * u), u), y = lerp(GY + 10, ty, u); drop(g, x, y, 8, C.water, S.sink * Math.sin(u * Math.PI)); } });
}
// drain pipes (scene 4): black, perforated, in grey gravel, beside the bottom of each wall
const LPIPE = [96, 228], RPIPE = [852, 984];
function gravelBed(g, x0, x1, k, seed) {
  if (k <= 0) return;
  for (let i = 0; i < 38; i++) { const x = lerp(x0 - 12, x1 + 12, hash(i, seed)), y = PIPEY + (hash(i, seed + 1) - 0.5) * 60, r = (5 + hash(i, seed + 2) * 5) * k;
    shape(g, ellipse(x, y, r * 1.3, r, 8), { fill: i % 3 ? C.gravel : C.gravelL, line: 1.6, seed: seed + i, grain: 0, breaks: 0.4, off: [0, 0] }); }
}
function drainPipe(g, x0, x1, u, holesK, flow, t, dir) {
  if (u <= 0) return; const xa = dir > 0 ? x0 : x1 - (x1 - x0) * u, xb = dir > 0 ? x0 + (x1 - x0) * u : x1;
  shape(g, rrect(xa, PIPEY - 14, xb - xa, 28, 12), { fill: C.pipe, line: 3, seed: 230 + x0, grain: 0.1 });
  if (flow > 0) dashed(g, [[dir > 0 ? xa : xb, PIPEY], [dir > 0 ? xb : xa, PIPEY]], 7, 14, 12, -t * 60, C.water);
  if (holesK > 0) for (let x = xa + 10; x < xb - 6; x += 17) for (const [dy, o] of [[-6, 0], [6, 8.5]]) { const xx = x + o; if (xx > xb - 6) continue;
    const k = pop(holesK, (xx - xa) / (xb - xa) * 0.5, 0.25); if (k > 0) shape(g, ellipse(xx, PIPEY + dy, 3.4 * k, 3.4 * k, 10), { fill: flow > 0 ? C.waterL : C.hole, line: 0, seed: 240, grain: 0, off: [0, 0] }); }
}
function pipeDrops(g, t, S) {          // drops falling through the dirt into the holes
  if (S.catchK <= 0) return;
  for (const [x0, x1] of [LPIPE, RPIPE]) for (let i = 0; i < 6; i++) {
    const x = lerp(x0 + 14, x1 - 14, (i + 0.5) / 6), u = ((t - K.catch) * 0.8 + hash(i, x0) ) % 1; if (t < K.catch) continue;
    const y = lerp(870 + hash(i, x0 + 1) * 80, PIPEY - 8, u * u); drop(g, x, y, 8, C.water, S.catchK * (u < 0.9 ? 1 : (1 - u) * 10));
  }
}
// the pit and the connections (scene 5)
function pit(g, t, S) {
  const k = S.pitK; if (k <= 0) return;
  const bot = lerp(BF + 4, PITB, eo(k));
  shape(g, [[PITX0 - 4, BF], [PITX1 + 4, BF], [PITX1 + 4, bot - 8], [PITX1 - 6, bot + 4], [PITX0 + 6, bot + 4], [PITX0 - 4, bot - 8]], { fill: C.liner, line: 3.4, seed: 250, grain: 0.2 });
  plane(g, [[PITX0 + 4, BF + 4], [PITX1 - 4, BF + 4], [PITX1 - 4, bot - 6], [PITX1 - 10, bot - 2], [PITX0 + 10, bot - 2], [PITX0 + 4, bot - 6]], C.pitIn, { grain: 0.1 });
  // the pump sits on the bottom once added (scene 6+)
  if (S.pumpK > 0) { const pk = S.pumpK;
    g.save(); g.translate(PITC - 4, PITB - 4); g.scale(pk, pk);
    shape(g, rect(-18, -30, 36, 30), { fill: C.pump, line: 2.8, seed: 255, grain: 0.15 });
    const lc = S.pumpLight > 0 ? mix(C.off, C.green, S.pumpLight) : C.off;
    shape(g, ellipse(-8, -33, 4.5, 4.5, 10), { fill: lc, line: 1.8, seed: 256, grain: 0, off: [0, 0] });
    ink(g, [[16, -26], [26, -26]], 2, { seed: 257, taper: false }); duckIcon(g, 24, -42 - S.duckLift, 0.32); g.restore(); }
  if (S.pitWater > 0) { const top = lerp(bot - 4, BF + 12, S.pitWater); waterBox(g, PITX0 + 4, PITX1 - 4, top, bot - 2, t, { seed: 260, amp: 1.6, n: 8, alpha: 0.8 }); }
  shape(g, ellipse(PITC, BF + 2, 44, 7, 24), { fill: null, line: 3, seed: 262, grain: 0 });
}
const RCONN = [[852, PIPEY], [806, PIPEY]];
const LCONN = [[228, PIPEY], [252, 1106], [745, 1106]];
function connections(g, t, S) {
  if (S.connR > 0) { const P = subpath(RCONN, S.connR); ink(g, P, 26, { taper: false, seed: 270, wob: 0.05 }); ink(g, P, 22, { taper: false, seed: 271, color: C.pipe, wob: 0.05 });
    if (S.flowC > 0) dashed(g, P, 7, 14, 12, -t * 60, C.water); }
  if (S.connL > 0) { const P = subpath(LCONN, S.connL); ink(g, P, 22, { taper: false, seed: 272, wob: 0.05 }); ink(g, P, 18, { taper: false, seed: 273, color: C.pipe, wob: 0.05 });
    if (S.flowC > 0) dashed(g, P, 6, 14, 12, -t * 60, C.water); }
  if (S.flowC > 0 && S.pitWater < 0.99) {            // streams pouring into the pit
    const top = lerp(PITB - 4, BF + 12, S.pitWater);
    for (const [x, y] of [[806, PIPEY + 8], [748, 1112]]) { if (y > top) continue; ink(g, [[x, y], [x - 2, top]], 7, { color: C.water, seed: 274 + x, taper: false, wob: 0.6 }); }
  }
}
// the white discharge pipe (scene 7)
const DPIPE = [[790, PITB - 30], [790, 1064], [808, 1050], [812, 1040], [812, 822], [824, 812], [890, 812]];
function hillPath(hk) { const P = []; for (let x = 890; x <= 1540; x += 25) P.push([x, gy(x, hk) - 17]); return P; }
function discharge(g, t, S) {
  if (S.dpK <= 0) return;
  const P = subpath(DPIPE, S.dpK);
  ink(g, P, 18, { taper: false, seed: 280, wob: 0.05 }); ink(g, P, 12, { taper: false, seed: 281, color: PAL.white, wob: 0.05 });
  if (S.dflow > 0) dashed(g, P, 5, 12, 12, -t * 70, C.water);
  if (S.ext > 0) { const Q = subpath(hillPath(S.hk), S.ext); ink(g, Q, 18, { taper: false, seed: 282, wob: 0.05 }); ink(g, Q, 12, { taper: false, seed: 283, color: PAL.white, wob: 0.05 });
    if (S.dflow > 0) dashed(g, Q, 5, 12, 12, -t * 70, C.water); }
}
function outflow(g, t, S) {
  // A: the water falls right next to the wall and soaks back to the basement
  if (S.spout > 0) {
    const a = S.spout; for (let i = 0; i < 6; i++) { const u = ((t * 1.6) + i / 6) % 1; drop(g, 892 + u * 22, 812 + u * u * 10, 6, C.water, a * (1 - u * 0.4)); }
    shape(g, ellipse(912, GY - 1, 34 * a, 7 * a, 20), { fill: C.water, line: 2.4, seed: 290, grain: 0, alpha: 0.85 });
  }
  if (S.backK > 0) {
    for (let i = 0; i < 7; i++) { const u = ((t - K.back0) * 0.75 + i / 7) % 1; if (t < K.back0) continue;
      const x = lerp(910, HX1 + 4, u), y = GY + 14 + Math.sin(u * Math.PI * 0.9) * 120 + u * 40; drop(g, x, y, 8, C.water, S.backK * Math.min(1, (1 - u) * 4)); }
    for (let i = 0; i < 4; i++) { const u = ((t * 1.3) + i / 4) % 1; drop(g, IN1 - 8 - u * 40, 1000 + u * u * 50, 6, C.water, S.backK * (1 - u)); }
    shape(g, ellipse(IN1 - 70, BF - 3, 64 * S.backK, 6 * S.backK, 18), { fill: C.water, line: 2.2, seed: 291, grain: 0, alpha: 0.85 });
  }
  // B: far down the hill, the water runs away
  if (S.run > 0) { const end = pointAt(hillPath(S.hk), 1), P = []; for (let x = end.x; x <= end.x + 420 * S.run; x += 14) P.push([x, gy(x, S.hk) - 4]);
    if (P.length > 1) { ink(g, P, 20, { color: C.water, seed: 292, taper: true, wob: 0.3 }); dashed(g, P, 4, 10, 16, -t * 90, C.waterL); }
    for (let i = 0; i < 4; i++) { const u = ((t * 1.8) + i / 4) % 1; drop(g, end.x + 6 + u * 16, end.y + u * u * 14, 6, C.water, S.run); } }
}
function closeMark(g, t) {           // "too close": a red span between the wall and the splash
  const k = pop(t, K.close) * (1 - seg(t, K.hill0 - 0.2, K.hill0)); if (k <= 0) return;
  g.save(); g.globalAlpha *= clamp(k);
  ink(g, [[HX1 + 4, 784], [912, 784]], 4, { color: C.red, seed: 295, taper: false });
  ink(g, [[HX1 + 4, 770], [HX1 + 4, 798]], 4, { color: C.red, seed: 296, taper: false }); ink(g, [[912, 770], [912, 798]], 4, { color: C.red, seed: 297, taper: false });
  g.restore();
}
function battery(g, t, S) {
  const k = pop(t, K.bat); if (k <= 0) return;
  ink(g, [[712, 1040], [730, 1030], [760, 1060], [770, PITB - 30]], 3, { seed: 298, taper: false, upto: clamp(k) });
  g.save(); g.translate(690, BF - 31); g.scale(k * 0.95, k * 0.95); batteryIcon(g, 0, 0, 1, S.batLight); g.restore();
}
function storm(g, t, S) {               // clouds and lightning (scene 8)
  if (S.nk <= 0) return;
  const kc = eo(seg(t, K.night0, K.night1 + 0.3));
  for (const [x, y, s, sd, dir] of [[150, 500, 0.9, 300, -1], [900, 490, 1.0, 310, 1]]) {
    const xx = x + dir * (1 - kc) * 420; g.save(); g.translate(xx, y); g.scale(s, s);
    shape(g, [...ellipse(0, 0, 120, 44, 24, Math.PI, TAU), ...ellipse(60, -20, 60, 50, 16, Math.PI * 1.2, TAU + 0.3), ...ellipse(-40, -26, 56, 46, 16, Math.PI, TAU)].concat([[120, 10], [-120, 10]]),
      { fill: C.cloud, line: 3.4, seed: sd, grain: 0.25, shade: [{ pts: rect(-130, -4, 260, 30), color: C.cloudD, alpha: 0.7 }] });
    g.restore();
  }
  for (const tb of [K.bolt1, K.power - 0.06]) { const u = seg(t, tb, tb + 0.35); if (u <= 0 || u >= 1) continue;
    const a = u < 0.15 ? 1 : (1 - u) * 1.2;
    shape(g, [[905, 510], [873, 590], [905, 590], [862, 700], [935, 570], [901, 570], [935, 510]], { fill: C.bolt, line: 3.2, seed: 305, grain: 0, alpha: clamp(a) }); }
}
function worldScene(g, t) {
  const S = state(t), c = cam(t);
  // sky (screen-filling, under the camera)
  plane(g, rect(-20, -20, W + 40, H + 40), mix(C.sky, C.night, S.nk), { off: [0, 0] });
  g.save(); g.translate(540, 820); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  storm(g, t, S);
  // dirt and grass
  const top = []; for (let x = -900; x <= 2700; x += 20) top.push([x, gy(x, S.hk)]);
  plane(g, [...top, [2700, 3000], [-900, 3000]], mix(C.dirt, '#4A3A30', S.nk * 0.5), { off: [0, 0] });
  for (let i = 0; i < 46; i++) { const x = -300 + hash(i, 21) * 2300, y = GY + 60 + hash(i, 22) * 600; if (x > HX0 - 20 && x < HX1 + 20 && y < 1140) continue;
    shape(g, ellipse(x, y + (x > 880 ? S.hk * HILL(x) : 0), 14 + hash(i, 23) * 16, 6 + hash(i, 24) * 5, 10), { fill: i % 2 ? C.dirtD : C.dirtL, line: 0, seed: 400 + i, grain: 0.1, off: [0, 0], alpha: 0.8 }); }
  ink(g, top.filter(([x]) => x < HX0 + 2), 3.4, { seed: 410, breaks: 0.15 }); ink(g, top.filter(([x]) => x > HX1 - 2), 3.4, { seed: 411, breaks: 0.15 });
  const grassL = top.filter(([x]) => x <= HX0), grassR = top.filter(([x]) => x >= HX1);
  for (const P of [grassL, grassR]) if (P.length > 1) shape(g, [...P.map(([x, y]) => [x, y - 10]), ...P.slice().reverse().map(([x, y]) => [x, y + 4])], { fill: mix(C.grass, '#3E5236', S.nk * 0.5), line: 0, seed: 412, grain: 0.2 });
  gravelBed(g, ...LPIPE, S.gravelK, 500); gravelBed(g, ...RPIPE, S.gravelK, 540);
  soilDrops(g, t, S); pipeDrops(g, t, S);
  drainPipe(g, ...LPIPE, S.pipeK, S.holesK, S.flowP, t, -1); drainPipe(g, ...RPIPE, S.pipeK, S.holesK, S.flowP, t, 1);
  // the house
  basementShell(g, t, S);
  pit(g, t, S); connections(g, t, S);
  bulb(g, t, S); furniture(g, t, S); battery(g, t, S);
  flood(g, t, S); floaters(g, t, S); jets(g, t, S);
  house(g, t, S);
  discharge(g, t, S); outflow(g, t, S); closeMark(g, t);
  snowGrass(g, S.snowGrass, S.hk);
  // question mark (scene 1) and the "where does it go?" marks (scene 4)
  const kq = pop(t, K.q, 0.3) * (1 - eo(seg(t, K.qOut, K.qOut + 0.25)));
  if (kq > 0) { const b = Math.abs(Math.sin(t * 2.3)) * 30; g.save(); g.translate(540, 985 - b); g.scale(kq, kq); text(g, '?', 0, 0, { font: '230px Slab', fill: PAL.mustard, plate: PAL.ink, off: [7, 6], align: 'center' }); g.restore(); }
  for (const [x, y, d] of [[176, 1046, 0], [904, 1046, 0.12]]) { const k = pop(t, K.q2 + d) * (1 - seg(t, K.pit - 0.4, K.pit - 0.1)); if (k <= 0) continue;
    g.save(); g.translate(x, y - Math.abs(Math.sin((t - K.q2) * 4)) * 6); g.scale(k, k); text(g, '?', 0, 0, { font: '700 70px Oleo', fill: PAL.coral, plate: PAL.ink, off: [3, 3], align: 'center' }); g.restore(); }
  // the arrow at the lowest corner (scene 5)
  const ka = seg(t, K.corner - 0.1, K.corner + 0.35) * (1 - seg(t, K.fill0, K.fill0 + 0.3));
  if (ka > 0) arrow(g, [640, 880], [764, 1052], { u: eo(ka), bob: (t * 1.2) % 1, bend: -0.25, fill: PAL.coral, head: 30 });
  // snowfall (scene 3)
  if (t > K.snow2 && t < K.melt + 0.4) for (let i = 0; i < 70; i++) { const x = hash(i, 61) * 1100 - 10, sp = 380 + hash(i, 62) * 260, y = -40 + ((t - K.snow2) * sp + hash(i, 63) * 900) % 1000 + 300;
    const a = 1 - seg(t, K.snow2e, K.melt + 0.4); shape(g, ellipse(x + Math.sin(t * 2 + i) * 10, y, 5, 5, 8), { fill: C.snow, line: 0, seed: 600 + i, grain: 0, off: [0, 0], alpha: a }); }
  g.restore();
  // lightning flash
  for (const tb of [K.bolt1, K.power - 0.06]) { const u = seg(t, tb, tb + 0.14); if (u > 0 && u < 1) { g.save(); g.globalAlpha = 0.5 * (1 - u); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.restore(); } }
}
// every animated quantity of the house world as a function of t
function state(t) {
  const S = {};
  S.hk = hillK(t);
  S.snowRoof = t < K.snowOff ? 1 : 1 - eo(seg(t, K.snowOff, K.snowOff + 0.45));
  S.snowGrass = t < K.snow2 ? S.snowRoof : t < K.melt ? eo(seg(t, K.snow2 + 0.2, K.snow2e)) : 1 - eio(seg(t, K.melt, K.melt + 1.3));
  S.sink = seg(t, K.melt, K.melt + 0.3) * (1 - seg(t, K.push + 0.6, K.push + 1.0));
  S.crack = seg(t, K.push - 0.1, K.push + 0.25) * (1 - seg(t, K.drain1, K.drain1 + 0.3));
  S.jet = seg(t, K.push, K.push + 0.2) * (1 - seg(t, K.rise1, K.rise1 + 0.3));
  S.lv = t < K.drain0 ? lerp(BF, 942, eio(seg(t, K.rise0, K.rise1))) : lerp(942, BF, eio(seg(t, K.drain0, K.drain1)));
  S.floatK = t < K.drain0 ? eio(seg(t, K.rise0 + 0.8, K.rise0 + 1.8)) : 1 - eio(seg(t, K.drain0 + 0.2, K.drain1));
  S.lit = eo(seg(t, K.bulb, K.bulb + 0.15));
  S.nk = t < K.night0 ? 0 : eio(seg(t, K.night0, K.night1));
  S.power = t >= K.power;
  S.pipeK = eio(seg(t, K.pipes, K.pipes + 0.6)); S.gravelK = eo(seg(t, K.pipes - 0.1, K.pipes + 0.4));
  S.holesK = t < K.holes ? 0 : seg(t, K.holes, K.holes + 0.9) * 1.4;
  S.catchK = seg(t, K.catch, K.catch + 0.3) * (1 - seg(t, K.pit - 0.2, K.pit + 0.2));
  S.flowP = seg(t, K.where, K.where + 0.2) * (1 - seg(t, K.fill1, K.fill1 + 0.3));
  S.pitK = seg(t, K.corner, K.corner + 0.4);
  S.connR = eio(seg(t, K.conn0, K.conn0 + 0.5)); S.connL = eio(seg(t, K.conn0 + 0.25, K.conn1));
  S.flowC = seg(t, K.fill0, K.fill0 + 0.15) * (1 - seg(t, K.fill1, K.fill1 + 0.3));
  S.pitWater = t < K.pout1 ? eio(seg(t, K.fill0 + 0.3, K.fill1)) : lerp(1, 0.22, eio(seg(t, K.pout1, K.out + 0.4)));
  S.pumpK = pop(t, K.pump); S.duckLift = 0;
  S.pumpLight = (t >= K.on && !(t >= K.power && t < K.green)) ? 1 : 0;
  S.dpK = eio(seg(t, K.pout0, K.pout1)); S.dflow = seg(t, K.pout1 - 0.1, K.pout1 + 0.1) * (1 - seg(t, K.camB0, K.camB0 + 0.3));
  S.spout = seg(t, K.out - 0.05, K.out + 0.1) * (1 - seg(t, K.hill0, K.hill0 + 0.3));
  S.backK = seg(t, K.back0 - 0.1, K.back0 + 0.2) * (1 - seg(t, K.hill0, K.hill0 + 0.35));
  S.ext = eio(seg(t, K.pipe2a, K.pipe2b)); S.run = eo(seg(t, K.run0, K.run0 + 1.0)) * (1 - seg(t, K.camB0, K.camB0 + 0.3));
  S.batLight = eo(seg(t, K.green, K.green + 0.12));
  return S;
}

// ---------------- the pump call-out (scene 6) ----------------
const CO = { x: 540, y: 735, r: 315 };
function callout(g, t) {
  const kin = back(seg(t, K.co0, K.co0 + 0.35), 1.6), kout = 1 - eio(seg(t, K.co1, K.co1 + 0.35)), k = kin * kout; if (k <= 0.001) return;
  // the leader from the pit
  const ang = Math.atan2(BF - CO.y, PITC - CO.x), ex = CO.x + Math.cos(ang) * CO.r * k, ey = CO.y + Math.sin(ang) * CO.r * k;
  ink(g, [[PITC, BF + 4], [ex, ey]], 4.4, { seed: 700, taper: false });
  shape(g, ellipse(PITC, BF + 30, 54, 54, 32), { fill: null, line: 4, seed: 701 });
  g.save(); g.translate(CO.x, CO.y); g.scale(k, k);
  shape(g, move(ellipse(0, 0, CO.r + 10, CO.r + 10, 64), 12, 14), { fill: PAL.ink, line: 0, seed: 702, grain: 0, alpha: 0.25, off: [0, 0] });
  shape(g, ellipse(0, 0, CO.r + 10, CO.r + 10, 64), { fill: PAL.paper, line: 0, seed: 703, grain: 0.1 });
  g.save(); g.beginPath(); g.arc(0, 0, CO.r, 0, TAU); g.clip();
  // the room above the floor, the slab, the dirt and gravel beside the pit
  plane(g, rect(-CO.r, -CO.r, 2 * CO.r, CO.r - 170), C.bsLit);
  plane(g, rect(-CO.r, -150, 2 * CO.r, CO.r + 160), C.dirt);
  for (let i = 0; i < 60; i++) { const x = -CO.r + hash(i, 71) * 2 * CO.r, y = -140 + hash(i, 72) * 450; if (Math.abs(x) < 165) continue;
    shape(g, ellipse(x, y, 12, 9, 10), { fill: i % 2 ? C.gravel : C.gravelL, line: 1.6, seed: 710 + i, grain: 0, off: [0, 0], breaks: 0.4 }); }
  shape(g, rect(-CO.r, -170, CO.r - 150, 26), { fill: C.slab, line: 3.6, seed: 720, grain: 0.3 }); shape(g, rect(150, -170, CO.r - 150, 26), { fill: C.slab, line: 3.6, seed: 721, grain: 0.3 });
  // the pit liner and its inside
  shape(g, [[-168, -170], [-150, -170], [-150, 236], [150, 236], [150, -170], [168, -170], [168, 250], [158, 262], [-158, 262], [-168, 250]], { fill: C.liner, line: 4, seed: 722, grain: 0.2 });
  plane(g, rect(-150, -170, 300, 406), C.pitIn, { grain: 0.1 });
  // the drain pipe coming in through the side, pouring
  shape(g, rect(-CO.r, -128, CO.r - 96, 34), { fill: C.pipe, line: 3.4, seed: 723, grain: 0.1 });
  const wy = lerp(110, 18, eio(seg(t, K.rise2a, K.rise2b))), wyT = Math.min(wy, 110);
  waterBox(g, -150, 150, wy, 236, t, { seed: 733, alpha: 0.9, amp: 4 });
  ink(g, [[-100, -100], [-97, wyT]], 12, { color: C.water, seed: 724, taper: false, wob: 0.7 });
  // the pump: a grey box on the bottom with a light on top
  const pk = pop(t, K.pump, 0.3), drop0 = (1 - eo(seg(t, K.pump, K.pump + 0.3))) * -260;
  g.save(); g.translate(0, drop0); g.globalAlpha *= clamp(pk * 2);
  shape(g, rrect(-100, 120, 140, 116, 10), { fill: C.pump, line: 4.4, seed: 725, grain: 0.25, shade: [{ pts: rect(10, 110, 40, 140), color: C.pumpD, alpha: 0.6 }] });
  shape(g, rrect(-108, 108, 156, 22, 8), { fill: C.pumpD, line: 3.6, seed: 726, grain: 0.2 });
  shape(g, rect(-22, 70, 30, 40), { fill: PAL.white, line: 3.4, seed: 727, grain: 0.1 });
  const on = eo(seg(t, K.on, K.on + 0.12)), lc = mix(C.off, C.green, on);
  if (on > 0) rays(g, -66, 96, 16, 70, C.greenL, { alpha: 0.7 * on, r0: 16, rot: twos(t) * 0.3 });
  shape(g, ellipse(-66, 96, 14, 14, 18), { fill: lc, line: 3.4, seed: 728, grain: 0 });
  // the float: a stick through a collar on the pump, the duck on top
  ink(g, [[40, 150], [96, 150]], 6, { seed: 729, taper: false }); ink(g, ellipse(96, 150, 12, 6, 16), 4, { closed: true, seed: 730 });
  const dy = wy - 14, rodB = dy + 136;
  ink(g, [[96, dy + 10], [96, rodB]], 5, { seed: 731, taper: false, color: PAL.inkSoft });
  shape(g, rect(84, rodB, 24, 8), { fill: PAL.inkSoft, line: 0, seed: 732, grain: 0, off: [0, 0] });
  g.restore();
  // a light water tint over the pump, then the duck riding the surface
  plane(g, rect(-150, wy + 6, 300, 236 - wy - 6), C.water, { alpha: 0.22, grain: 0 });
  ink(g, wavy(-150, 150, wy, 4, twos(t) * 5, 20), 3.4, { seed: 734, color: C.waterD, breaks: 0.15 });
  if (pk > 0) duckIcon(g, 96, wy - 16 + Math.sin(t * 3) * 2, 1.25 * clamp(pk * 2), Math.sin(t * 2.4) * 0.06);
  g.restore();
  ink(g, ellipse(0, 0, CO.r, CO.r, 72), 6, { closed: true, seed: 740 });
  g.restore();
}

// ---------------- scene 9: the Poconos ----------------
const HOUSES = [[250, 800, 0.62], [790, 770, 0.6], [470, 905, 0.7], [860, 960, 0.62], [200, 1035, 0.66]];
const STREAM = spline([[600, 690], [560, 760], [640, 830], [600, 905], [680, 990], [640, 1080], [700, 1150]], false, 10);
const SNOW9 = [[160, 700, 70], [420, 690, 60], [900, 680, 60], [330, 860, 56], [760, 880, 60], [980, 860, 46], [120, 960, 50], [560, 990, 54]];
function smallHouse(g, x, y, s, seed) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, rect(-70, -96, 140, 96), { fill: C.wall, line: 4, seed, grain: 0.3, shade: [{ pts: rect(30, -100, 50, 100), color: C.wallD, alpha: 0.5 }] });
  shape(g, [[-90, -92], [0, -160], [90, -92]], { fill: C.roof, line: 4, seed: seed + 1, grain: 0.3 });
  shape(g, rect(-16, -54, 32, 54), { fill: C.wallD, line: 3, seed: seed + 2, grain: 0.2 });
  shape(g, rect(-56, -76, 30, 26), { fill: C.glass, line: 3, seed: seed + 3, grain: 0 }); shape(g, rect(28, -76, 30, 26), { fill: C.glass, line: 3, seed: seed + 4, grain: 0 });
  g.restore();
}
function hills(g, t) {
  plane(g, rect(-20, -20, W + 40, H + 40), C.sky, { off: [0, 0] });
  const melt = 1 - eio(seg(t, K.meltL0, K.meltL1));
  const H1 = spline([[-80, 760], [120, 650], [330, 700], [560, 630], [800, 650], [1000, 610], [1160, 680]], false, 12);
  shape(g, [...H1, [1160, 2000], [-80, 2000]], { fill: '#A7C46A', line: 4, seed: 800, grain: 0.25 });
  const H2 = spline([[-80, 900], [140, 820], [380, 860], [560, 800], [760, 850], [960, 800], [1160, 870]], false, 12);
  shape(g, [...H2, [1160, 2000], [-80, 2000]], { fill: '#8DB255', line: 4, seed: 801, grain: 0.25 });
  const H3 = spline([[-80, 1060], [150, 990], [400, 1030], [600, 1000], [820, 1020], [1000, 980], [1160, 1040]], false, 12);
  shape(g, [...H3, [1160, 2000], [-80, 2000]], { fill: '#7AA14A', line: 4, seed: 802, grain: 0.25 });
  // the lake at the bottom
  const pulse = pop(t, K.lakes, 0.3) > 0 ? 1 + 0.03 * Math.sin(seg(t, K.lakes, K.lakes + 0.6) * Math.PI) : 1;
  shape(g, ellipse(540, 1180, 470 * pulse, 90 * pulse, 48), { fill: C.water, line: 4.4, seed: 803, grain: 0.15 });
  for (let i = 0; i < 4; i++) ink(g, wavy(300 + i * 130, 380 + i * 130, 1170 + (i % 2) * 26, 3, twos(t) * 4 + i, 6), 3, { color: C.waterL, seed: 804 + i });
  // the stream, flowing down between the houses into the lake
  const sk = 1 + 0.25 * Math.sin(seg(t, K.streams, K.streams + 0.6) * Math.PI);
  ink(g, STREAM, 20 * sk, { color: C.waterD, seed: 810, taper: false, wob: 0.1 }); ink(g, STREAM, 14 * sk, { color: C.water, seed: 811, taper: false, wob: 0.1 });
  dashed(g, STREAM, 4, 12, 18, -t * 80, C.waterL);
  // snow patches melting
  SNOW9.forEach(([x, y, r], i) => { const k = melt; if (k <= 0.02) return; shape(g, ellipse(x, y, r * k, r * 0.32 * k, 20), { fill: C.snow, line: 2.6, seed: 820 + i, grain: 0.1, breaks: 0.3 });
    if (k < 0.98) for (let j = 0; j < 2; j++) { const u = ((t * 0.9) + j * 0.5 + i * 0.17) % 1; drop(g, x + (j - 0.5) * r * 0.6, y + u * 40, 6, C.water, (1 - k) * Math.sin(u * Math.PI) * 0.9); } });
  HOUSES.forEach(([x, y, s], i) => smallHouse(g, x, y, s, 830 + i * 7));
}
const TAGS9 = [['BASEMENTS +', K.tagB], ['SNOW MELT +', K.tagS], ['WET GROUND', K.tagW]];
function tags9(g, t) {
  TAGS9.forEach(([s, t0], i) => { const k = pop(t, t0, 0.28); if (k <= 0) return;
    g.save(); g.translate(540, 330 + i * 96); g.scale(k, k); text(g, s, 0, 26, { font: '74px Slab', fill: PAL.ink, plate: PAL.mustard, off: [5, 4], align: 'center' }); g.restore(); });
}

// ---------------- titles (screen space, top of the safe area) ----------------
const TITLES = [
  { t0: K.t1, t1: 4.55, s: 'WHY A SUMP PUMP?' },
  { t0: K.room, t1: 8.75, s: 'GAME ROOM', icon: 'check', it: K.bulb },
  { t0: K.pool, t1: 14.76, s: "NOW IT'S A POOL", icon: 'x', it: K.xpool },
  { t0: K.pipes, t1: 20.15, s: 'DRAIN PIPES', n: 1 },
  { t0: K.pit, t1: 25.62, s: 'SUMP PIT', n: 2 },
  { t0: K.pump, t1: 31.75, s: 'THE PUMP', n: 3, icon: 'duck', it: K.duck },
  { t0: K.x7, t1: 36.62, s: '', icon: 'x', it: K.x7 },
  { t0: K.send, t1: 39.70, s: 'SEND IT FAR', n: 4, icon: 'down', it: K.send + 0.3 },
  { t0: K.batT, t1: K.iris0, s: 'BATTERY BACKUP', n: 5, icon: 'battery', it: K.green },
];
const TY = 330, TPX = 80, TMAX = 900;
function titleGeom(g, T) {
  const font = `${TPX}px Slab`, tw = T.s ? measure(g, T.s, font) : 0, side = 104, w = tw + (T.n ? side : 0) + (T.icon ? side : 0) - (T.s ? 0 : 20);
  const sc = Math.min(1, TMAX / Math.max(1, w)); return { font, tw, side, w, sc };
}
function titles(g, t) {
  for (const T of TITLES) {
    if (t < T.t0 || t >= T.t1 + 0.22) continue;
    const kin = pop(t, T.t0, 0.28), kout = 1 - eio(seg(t, T.t1, T.t1 + 0.22)), { font, tw, side, w, sc } = titleGeom(g, T);
    g.save(); g.translate(540, TY - (1 - kout) * 40); g.globalAlpha *= kout; g.scale(sc * kin, sc * kin);
    if (T.s) shape(g, rrect(-w / 2 - 30, -64, w + 60, 128, 22), { fill: PAL.paper, line: 4.4, seed: 2400, grain: 0.15, breaks: 0.1 });
    let x = -w / 2;
    if (T.n) { medal(g, x + 42, 0, 42, T.n); x += side; }
    if (T.s) { text(g, T.s, x, TPX * 0.36, { font, fill: PAL.ink, plate: PAL.mustard, off: [5, 4] }); x += tw + 22; }
    if (T.icon) { const ik = pop(t, T.it, 0.26), cx = x + 42;
      if (T.icon === 'check') check(g, cx, 0, 42, ik); else if (T.icon === 'x') xMark(g, T.s ? cx : 0, 0, T.s ? 42 : 66, ik);
      else if (T.icon === 'duck') { if (ik > 0) duckIcon(g, cx, 14, 1.2 * ik); }
      else if (T.icon === 'down') { if (ik > 0) { g.save(); g.translate(cx, 0); g.scale(ik, ik); downIcon(g, 0, 0, 42); g.restore(); } }
      else if (T.icon === 'battery') { if (ik > 0) { g.save(); g.translate(cx, 4); g.scale(ik * 1.1, ik * 1.1); batteryIcon(g, 0, 0, 1, eo(seg(t, K.green, K.green + 0.12))); g.restore(); } } }
    g.restore();
  }
}

// ---------------- the logo ----------------
function sLogo(g, t) {
  plane(g, rect(-20, -20, W + 40, H + 40), mix(C.sky, '#FFFFFF', 0.2), { off: [0, 0] });
  rays(g, 540, 860, 32, 1500, mix(C.sky, '#FFFFFF', 0.55), { alpha: 0.9 });
  if (!LOGO) return;
  const cw = 760, ch = Math.round(cw * 1540 / 1116), x0 = 540 - cw / 2, y0 = 860 - ch / 2;
  shape(g, move(rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), 16, 18), { fill: '#6A8597', line: 0, seed: 2100, grain: 0, alpha: 0.35, off: [0, 0] });
  shape(g, rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), { fill: PAL.paper, line: 4.6, seed: 2101, grain: 0.15 });
  g.save(); g.beginPath(); path(g, rrect(x0, y0, cw, ch, 18)); g.clip(); g.drawImage(LOGO, 0, 220, 1116, 1540, x0, y0, cw, ch); g.restore();
  ink(g, rrect(x0, y0, cw, ch, 18), 3.4, { closed: true, seed: 2102, breaks: 0.1 });
}

// ---------------- the film ----------------
function irisSwap(g, t, a, m, b, cx, cy, drawA, drawB) {
  plane(g, rect(0, 0, W, H), PAL.ink, { off: [0, 0], grain: 0 });
  if (t < m) { const R = lerp(1300, 0, eio(seg(t, a, m))); if (R > 1) { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); drawA(); g.restore(); ink(g, ellipse(cx, cy, R, R, 90), 8, { closed: true, seed: 2200 }); } }
  else { const R = lerp(0, 1300, eio(seg(t, m, b))); if (R > 1) { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); drawB(); g.restore(); ink(g, ellipse(cx, cy, R, R, 90), 8, { closed: true, seed: 2201 }); } }
}
function drawFilm(g, t) {
  const house = () => { worldScene(g, Math.min(t, K.irisM)); };
  const land = () => { hills(g, Math.max(t, K.irisM)); };
  if (t < K.iris0) { worldScene(g, t); callout(g, t); }
  else if (t < K.iris1) irisSwap(g, t, K.iris0, K.irisM, K.iris1, 540, 820, house, land);
  else if (t < K.irisOut) hills(g, t);
  else if (t < K.irisIn + 0.35) irisSwap(g, t, K.irisOut, K.irisIn, K.irisIn + 0.35, 540, 860, () => hills(g, Math.min(t, K.irisIn)), () => sLogo(g, t));
  else sLogo(g, t);
}
function captions(g, t) {
  if (!TL || t > K.irisOut) return;
  const i = TL.caps.findIndex(c => t >= c.t0 && t < c.t1); if (i < 0) return; const c = TL.caps[i];
  const joinIn = i > 0 && c.t0 - TL.caps[i - 1].t1 < 0.15, joinOut = i + 1 < TL.caps.length && TL.caps[i + 1].t0 - c.t1 < 0.15;
  const a = Math.min(joinIn ? 1 : ss(seg(t, c.t0, c.t0 + 0.08)), joinOut ? 1 : 1 - ss(seg(t, c.t1 - 0.08, c.t1)));
  const px = 54, font = `600 ${px}px Jost`, sp = measure(g, ' ', font);
  const ws = c.words.map(w => ({ ...w, str: w.w + (w.p === '?' ? '?' : ''), wd: measure(g, w.w + (w.p === '?' ? '?' : ''), font) }));
  const tw = ws.reduce((s2, w) => s2 + w.wd, 0) + sp * (ws.length - 1), w = tw + 118, h = 88, x = 540 - w / 2, y = CAP_Y - h / 2;
  g.save(); g.globalAlpha *= a;
  shape(g, rrect(x, y, w, h, 16), { fill: PAL.paper, line: 3.6, seed: 2301, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(g, x + 31, y + h / 2, 14, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: t * 0.8 });
  star(g, x + w - 31, y + h / 2, 14, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: -t * 0.8 });
  let cx = x + 59;
  for (const wd of ws) {
    if (t >= wd.s - 0.03 && t < Math.max(wd.e, wd.s + 0.12)) shape(g, rrect(cx - 8, y + 13, wd.wd + 16, h - 26, 10), { fill: PAL.mustard, line: 0, seed: 2302, grain: 0.1 });
    text(g, wd.str, cx, y + h / 2 + px * 0.35, { font, fill: PAL.ink }); cx += wd.wd + sp;
  }
  g.restore();
}
export function render(g, t) {
  setClock(t); g.setTransform(1, 0, 0, 1, 0, 0);
  drawFilm(g, t);
  if (t < K.iris1) titles(g, t);
  if (t >= K.iris0 && t < K.irisIn) tags9(g, Math.max(t, K.irisM));
  paperFinish(g, W, H, 0.8); captions(g, t);
}

export function texts(t) {
  const T = [], add = (id, s, b, pass) => T.push({ id, text: s, x0: b[0], y0: b[1], x1: b[2], y1: b[3], ...(pass ? { pass: true } : {}) });
  const g = document.createElement('canvas').getContext('2d');
  for (const Ti of TITLES) { if (!Ti.s || t < Ti.t0 + 0.3 || t >= Ti.t1) continue; const { w, sc } = titleGeom(g, Ti); add('title' + Ti.t0, Ti.s, [540 - w * sc / 2, TY - 50, 540 + w * sc / 2, TY + 50]); }
  if (t >= K.iris1 && t < K.irisOut) TAGS9.forEach(([s, t0], i) => { if (t >= t0 + 0.3) add('tag' + i, s, [140, 330 + i * 96 - 46, 940, 330 + i * 96 + 46]); });
  if (t > K.irisIn + 0.45) add('logo', 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', [140, 300, 940, 1420], true);
  return T;
}
export function events() {
  const E = [], ev = (tt, type, o = {}) => E.push({ t: +tt.toFixed(3), type, ...o });
  ev(K.q, 'pop', { g: 0.7 }); ev(K.t1, 'pop', { g: 0.5 }); ev(K.snowOff, 'swish', { g: 0.3 });
  ev(K.couch, 'pop', { g: 0.5 }); ev(K.tv, 'pop', { g: 0.45 }); ev(K.table, 'pop', { g: 0.45 }); ev(K.bulb, 'click'); ev(K.bulb + 0.02, 'ding', { g: 0.5 });
  ev(K.snow2, 'wind', { d: K.snow2e - K.snow2 + 0.4 }); ev(K.melt, 'drips', { d: 1.4 }); ev(K.push, 'crack'); ev(K.push + 0.1, 'gush', { d: K.rise1 - K.push });
  ev(K.pool, 'pop', { g: 0.6 }); ev(K.xpool, 'xstamp'); ev(K.drain0, 'drain', { d: K.drain1 - K.drain0 });
  ev(K.pipes, 'pipe', { d: 0.6 }); ev(K.holes, 'holes', { d: 0.9 }); ev(K.catch, 'drips', { d: K.pit - K.catch - 0.3 }); ev(K.q2, 'pop', { g: 0.5 }); ev(K.q2 + 0.12, 'pop', { g: 0.4 });
  ev(K.pit, 'pop', { g: 0.6 }); ev(K.corner, 'dig'); ev(K.conn0, 'pipe', { d: 1.0 }); ev(K.fill0, 'pour', { d: K.fill1 - K.fill0 });
  ev(K.co0, 'iris'); ev(K.pump, 'clunk'); ev(K.rise2a, 'pour', { d: K.rise2b - K.rise2a, g: 0.6 }); ev(K.duck, 'squeak'); ev(K.on, 'pip'); ev(K.on + 0.1, 'hum', { d: K.out + 1.0 - K.on });
  ev(K.co1, 'iris', { out: true }); ev(K.pout0, 'pipe', { d: 0.5 }); ev(K.out, 'splash', { d: K.hill0 - K.out });
  ev(K.close, 'pop', { g: 0.4 }); ev(K.back0, 'drips', { d: 1.5 }); ev(K.x7, 'xstamp');
  ev(K.camA0, 'swish', { g: 0.5 }); ev(K.send, 'pop', { g: 0.6 }); ev(K.pipe2a, 'pipe', { d: 0.85 }); ev(K.run0, 'stream', { d: K.camB0 - K.run0 + 0.3 }); ev(K.camB0, 'swish', { g: 0.35 });
  ev(K.night0, 'wind', { d: K.power - K.night0 + 0.6 }); ev(K.bolt1, 'thunder'); ev(K.power - 0.06, 'thunder', { big: true }); ev(K.power, 'powerdown');
  ev(K.batT, 'pop', { g: 0.5 }); ev(K.bat, 'clunk', { g: 0.7 }); ev(K.green, 'pip'); ev(K.green + 0.1, 'hum', { d: 1.4 });
  ev(K.iris0, 'iris', { out: true }); ev(K.irisM, 'iris'); ev(K.meltL0, 'stream', { d: 7.5, g: 0.5 });
  ev(K.tagB, 'stamp', { g: 0.6 }); ev(K.tagS, 'stamp', { g: 0.6 }); ev(K.tagW, 'stamp', { g: 0.7 });
  ev(K.irisOut, 'iris', { out: true }); ev(K.irisIn, 'iris'); ev(K.logo + 0.4, 'ding', { g: 0.8 });
  return E.sort((a, b) => a.t - b.t);
}
