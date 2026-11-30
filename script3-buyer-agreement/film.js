// Script 3 · The buyer agreement (Mid-century Cartoon, vertical 1080x1920, 24 fps, full screen).
// Every time below comes from the narration's word timings (timeline.json).
import { PAL, setClock, shape, ink, plane, text, measure, fit, ellipse, rrect, rect, spline, move, xform, star, sparkle, rays, arrow,
  starPts, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, reg, paperFinish, path } from './engine/toon.js';
import { drawHand } from './engine/hand.js';

export const W = 1080, H = 1920, DUR = 41.6;
const RED = '#D2452C', GOLD = '#E8B43A', GOLDD = '#B8861E', GOLDL = '#F6D98A';
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);
const pop = (t, t0, d = 0.26) => back(seg(t, t0, t0 + d), 1.9);
const FLOOR = 1400, CAP_Y = 1500;
let TL = null, LOGO = null;
export function setup(tl, logo) { TL = tl; LOGO = logo; }

// key times (seconds), from the words
export const K = {
  slam0: 0.08, slam: 0.30, lock: 0.44, txt: 0.30, xbadge: 0.62, fall0: 1.50, land: 1.95, unless: 2.80, THIS: 3.50, point: 3.80,
  toCal: 4.95, flip1: 5.02, flip2: 5.16, flip3: 5.30, seal: 5.95, doc: 8.22, arr: 8.72, house: 9.30,
  toThree: 11.72, three: 12.20, open0: 12.62, row1: 13.92, chk1: 15.28, row2: 15.74, chk2: 16.92, row3: 17.72, chk3: 20.28,
  toNeg: 21.30, know: 22.64, hands: 24.00, neg: 24.84, talk1: 26.30, talk2: 26.58, sign: 27.42,
  toRead: 29.36, mag0: 29.58, rf: 30.05, mag1: 31.20, ask: 30.54, never: 32.20, x: 32.30, und: 33.64,
  toAsk: 34.95, askme: 35.10, drop: 36.20, irisOut: 37.82, irisIn: 38.12, logo: 38.12,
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
function document_(g, x, y, w, h, o = {}) {          // a paper agreement, centre (x,y)
  const x0 = x - w / 2, y0 = y - h / 2, dog = w * 0.13;
  const pts = [[x0, y0], [x0 + w - dog, y0], [x0 + w, y0 + dog], [x0 + w, y0 + h], [x0, y0 + h]];
  shape(g, move(pts, 14, 16), { fill: shade(o.bg || PAL.paperD, 0.25), line: 0, seed: 1001, grain: 0, alpha: 0.35, off: [0, 0] });
  shape(g, pts, { fill: PAL.white, line: 4.2, seed: 1002, grain: 0.12, breaks: 0.06 });
  shape(g, [[x0 + w - dog, y0], [x0 + w - dog, y0 + dog], [x0 + w, y0 + dog]], { fill: PAL.paperD, line: 3, seed: 1003, grain: 0 });
  if (o.title !== false) {
    const f = fit(g, 'BUYER AGREEMENT', '{px}px Slab', o.tpx || 36, w * 0.8, 1, 16);
    text(g, f.lines[0], x, y0 + h * 0.13, { font: f.font, fill: PAL.ink, align: 'center', plate: PAL.mustardL, off: [3, 3] });
  }
  if (o.lines !== false) for (let i = 0; i < (o.nl ?? 5); i++) { const yy = y0 + h * (0.27 + i * 0.1), ww = w * (i % 3 === 2 ? 0.5 : 0.72);
    plane(g, rrect(x0 + w * 0.12, yy, ww, h * 0.028, 4), PAL.paperDD, { off: [0, 0], grain: 0 }); }
  if (o.sign !== false) { text(g, 'X', x0 + w * 0.12, y0 + h * 0.9, { font: `${Math.round(h * 0.07)}px Slab`, fill: PAL.ink });
    ink(g, [[x0 + w * 0.2, y0 + h * 0.9], [x0 + w * 0.7, y0 + h * 0.895]], 3.4, { seed: 1004, taper: false }); }
  return { x0, y0, w, h };
}
function check(g, t, t0, x, y, r = 46) {               // a teal check stamp
  const k = pop(t, t0, 0.24); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate((1 - k) * 0.5);
  shape(g, ellipse(0, 0, r, r, 40), { fill: PAL.teal, line: 4, seed: 1100, grain: 0.25 });
  ink(g, [[-r * 0.45, 0], [-r * 0.1, r * 0.36], [r * 0.5, -r * 0.4]], r * 0.2, { seed: 1101, color: PAL.white, taper: false, wob: 0.1 });
  g.restore();
}
function iconHandshake(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  ink(g, [[-80, 14], [-30, 6]], 22, { seed: 1200, taper: false }); ink(g, [[-80, 14], [-30, 6]], 13, { seed: 1201, taper: false, color: PAL.coral });
  ink(g, [[80, 14], [30, 6]], 22, { seed: 1202, taper: false }); ink(g, [[80, 14], [30, 6]], 13, { seed: 1203, taper: false, color: PAL.teal });
  drawHand(g, -30, 4, -0.15, 'flat', -1, 0.75); drawHand(g, 30, 8, Math.PI + 0.15, 'grip', 1, 0.75);
  g.restore();
}
function iconHourglass(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, rrect(-34, -46, 68, 10, 4), { fill: PAL.brown, line: 3, seed: 1210, grain: 0.2 }); shape(g, rrect(-34, 36, 68, 10, 4), { fill: PAL.brown, line: 3, seed: 1211, grain: 0.2 });
  shape(g, [[-26, -36], [26, -36], [4, 0], [26, 36], [-26, 36], [-4, 0]], { fill: PAL.blueL, line: 3.4, seed: 1212, grain: 0.1 });
  shape(g, [[-14, -22], [14, -22], [2, -6], [-2, -6]], { fill: PAL.mustard, line: 0, seed: 1213, grain: 0, off: [0, 0] });
  shape(g, [[-2, 18], [2, 18], [18, 32], [-18, 32]], { fill: PAL.mustard, line: 0, seed: 1214, grain: 0, off: [0, 0] });
  g.restore();
}
function iconBill(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, rrect(-62, -36, 124, 72, 8), { fill: PAL.avocadoL, line: 3.6, seed: 1220, grain: 0.2 });
  ink(g, ellipse(0, 0, 22, 22, 24), 2.6, { closed: true, seed: 1221, color: PAL.avocadoD });
  text(g, '$', 0, 13, { font: '36px Slab', fill: PAL.avocadoD, align: 'center' });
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
function dust(g, t, t0, x, y, spread = 160) {          // landing puffs
  const u = seg(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 6; i++) { const sgn = i % 2 ? 1 : -1, d = (40 + i * 22) * eo(u), r = (18 + (i % 3) * 8) * (1 - u * 0.6);
    shape(g, ellipse(x + sgn * (spread * 0.25 + d), y - 8 - i * 3 * u, r, r * 0.7, 16), { fill: PAL.paperD, line: 2.4, seed: 1400 + i, grain: 0, alpha: 1 - u }); }
}

// ================= S1 · the hook: the door slams, a padlock, "AGENTS CAN'T SHOW YOU A HOUSE", the contract drops =================
function doorAngle(t) {                                // radians open (towards the viewer) -> slammed shut, with a tiny rebound
  if (t < K.slam0) return 1.25;
  if (t < K.slam) { const u = seg(t, K.slam0, K.slam); return 1.25 * (1 - u * u); }
  const v = seg(t, K.slam, K.slam + 0.22); return -0.05 * Math.sin(v * Math.PI) * (1 - v);
}
function sHook(g, t) {
  // camera shake on the slam and the landing
  const shk = (t0, a) => t > t0 && t < t0 + 0.32 ? (1 - seg(t, t0, t0 + 0.32)) * a : 0;
  const tt = twos(t), A = shk(K.slam, 14) + shk(K.land, 8);
  g.save(); g.translate(Math.sin(tt * 97) * A, Math.cos(tt * 83) * A);
  plane(g, rect(-60, -60, W + 120, 700), tint(PAL.blue, 0.5));
  // the facade
  plane(g, rect(-60, 600, W + 120, H), PAL.mustardL);
  shape(g, [[-60, 560], [W + 60, 560], [W + 60, 640], [-60, 640]], { fill: PAL.coral, line: 4.5, seed: 1501, grain: 0.3, shade: [{ pts: rect(-60, 610, W + 120, 40), color: PAL.coralD, alpha: 0.5 }] });
  for (const wx of [70, 790]) {                       // two windows with curtains
    shape(g, rect(wx, 760, 220, 260), { fill: PAL.blueL, line: 4, seed: 1510 + wx, grain: 0.1 });
    shape(g, [[wx, 760], [wx + 70, 760], [wx + 40, 1020], [wx, 1020]], { fill: PAL.pink, line: 3, seed: 1520 + wx, grain: 0.2 });
    shape(g, [[wx + 150, 760], [wx + 220, 760], [wx + 220, 1020], [wx + 180, 1020]], { fill: PAL.pink, line: 3, seed: 1530 + wx, grain: 0.2 });
    shape(g, rect(wx - 14, 1020, 248, 22), { fill: PAL.white, line: 3.4, seed: 1540 + wx, grain: 0.1 });
  }
  // door frame + the dark inside + the door panel (hinged on the left, swings shut)
  shape(g, rect(362, 740, 356, 668), { fill: PAL.white, line: 4.4, seed: 1550, grain: 0.1 });
  shape(g, rect(384, 760, 312, 640), { fill: '#3B3550', line: 3.6, seed: 1551, grain: 0.2 });
  const a = doorAngle(t), c = Math.cos(a), sn = Math.sin(a), hx0 = 384, wd = 312, top = 760, bot = 1400;
  const ox = hx0 + wd * c, grow = 1 + 0.32 * sn, mid = (top + bot) / 2, oT = mid - (mid - top) * grow, oB = mid + (bot - mid) * grow;
  const panel = [[hx0, top], [ox, oT], [ox, oB], [hx0, bot]];
  const lerpP = (u, v) => [lerp(hx0, ox, u), lerp(lerp(top, oT, u), lerp(bot, oB, u), v)];
  shape(g, panel, { fill: PAL.teal, line: 4.6, seed: 1552, grain: 0.3, shade: [{ pts: [lerpP(0.82, 0), lerpP(1, 0), lerpP(1, 1), lerpP(0.82, 1)], color: PAL.tealD, alpha: 0.6 }] });
  if (c > 0.35) for (const [v0, v1] of [[0.08, 0.44], [0.54, 0.9]]) {
    const q = [lerpP(0.16, v0), lerpP(0.84, v0), lerpP(0.84, v1), lerpP(0.16, v1)];
    ink(g, q, 3, { closed: true, seed: 1553 + v0 * 10, color: PAL.tealDD });
  }
  if (c > 0.5) shape(g, ellipse(...lerpP(0.88, 0.55), 11 * c, 11, 14), { fill: PAL.mustard, line: 3, seed: 1556, grain: 0 });
  // floor
  plane(g, rect(-60, FLOOR, W + 120, H), PAL.kraft);
  ink(g, [[-10, FLOOR], [W + 10, FLOOR]], 4.4, { seed: 1560, breaks: 0.2 });
  shape(g, rect(330, FLOOR, 420, 34), { fill: PAL.kraftD, line: 3.4, seed: 1561, grain: 0.3 });
  dust(g, t, K.slam, 540, FLOOR, 360);
  // the padlock
  const kl = pop(t, K.lock, 0.26);
  if (kl > 0) {
    const sw = Math.sin((t - K.lock) * 18) * 0.18 * Math.exp(-(t - K.lock) * 3.2);
    g.save(); g.translate(540, 840); g.rotate(sw); g.scale(kl, kl);
    ink(g, ellipse(0, 10, 48, 58, 30, Math.PI, TAU), 16, { seed: 1570, taper: false });
    ink(g, ellipse(0, 10, 48, 58, 30, Math.PI, TAU), 8, { seed: 1571, taper: false, color: PAL.chrome });
    shape(g, rrect(-74, 14, 148, 124, 18), { fill: RED, line: 4.6, seed: 1572, grain: 0.3, shade: [{ pts: rect(30, 10, 50, 140), color: '#A8321E', alpha: 0.55 }] });
    shape(g, ellipse(0, 62, 13, 13, 16), { fill: PAL.ink, line: 0, seed: 1573, grain: 0, off: [0, 0] });
    shape(g, [[-6, 66], [6, 66], [9, 104], [-9, 104]], { fill: PAL.ink, line: 0, seed: 1574, grain: 0, off: [0, 0] });
    g.restore();
  }
  // the contract drops from the sky and lands in the middle
  if (t >= K.fall0) {
    const u = seg(t, K.fall0, K.land), y = lerp(-420, 1180, u * u), rot = Math.sin(u * 7) * 0.22 * (1 - u) - 0.05;
    const sq = t > K.land ? 1 - 0.08 * Math.sin(seg(t, K.land, K.land + 0.2) * Math.PI) : 1;
    g.save(); g.translate(540, y + 230 * (1 - sq)); g.rotate(rot); g.scale(1 + (1 - sq) * 0.5, sq);
    document_(g, 0, 0, 380, 470, { tpx: 34 });
    g.restore();
    dust(g, t, K.land, 540, FLOOR, 300);
  }
  g.restore();
  // the hook text (screen space, so it shakes on its own)
  const kt = pop(t, K.txt, 0.24);
  if (kt > 0) {
    const j = t < K.txt + 0.9 ? (1 - seg(t, K.txt, K.txt + 0.9)) : 0, f = twos(t, 12);
    g.save(); g.translate(540 + Math.sin(f * 53) * 7 * j, 300 + Math.cos(f * 41) * 6 * j); g.rotate(Math.sin(f * 29) * 0.03 * j); g.scale(kt, kt);
    text(g, "AGENTS CAN'T", 0, -42, { font: '92px Slab', fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center' });
    text(g, 'SHOW YOU A HOUSE', 0, 66, { font: '80px Slab', fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center', maxW: 900 });
    g.restore();
  }
  const kx = pop(t, K.xbadge, 0.22);
  if (kx > 0) { g.save(); g.translate(990, 200); g.scale(kx, kx); g.rotate(0.12);
    shape(g, ellipse(0, 0, 50, 50, 40), { fill: RED, line: 4.4, seed: 1580, grain: 0.3 });
    ink(g, [[-24, -24], [24, 24]], 13, { seed: 1581, color: PAL.white, taper: false }); ink(g, [[24, -24], [-24, 24]], 13, { seed: 1582, color: PAL.white, taper: false }); g.restore(); }
  // "...unless you sign THIS" writes itself
  const wu = seg(t, K.unless, K.unless + 0.62);
  const wU = measure(g, '...unless you sign', '700 80px Oleo'), wT = measure(g, 'THIS', '88px Slab'), lx = 540 - (wU + 26 + wT) / 2;
  if (wu > 0) { g.save(); g.beginPath(); g.rect(0, 420, lx + (wU + 30) * eo(wu), 200); g.clip();
    text(g, '...unless you sign', lx, 534, { font: '700 80px Oleo', fill: PAL.coral, plate: PAL.ink, off: [4, 4] }); g.restore(); }
  const kT = seg(t, K.THIS, K.THIS + 0.14);
  if (kT > 0) { const s = lerp(1.8, 1, eo(kT)); g.save(); g.translate(lx + wU + 26 + wT / 2, 508); g.scale(s, s); g.rotate(-0.06); g.globalAlpha *= clamp(kT * 3);
    text(g, 'THIS', 0, 28, { font: '88px Slab', fill: PAL.ink, plate: PAL.mustard, off: [5, 5], align: 'center' }); g.restore(); }
  if (t > K.point) arrow(g, [lx + wU + 26 + wT / 2 + 40, 560], [730, 960], { u: eo(seg(t, K.point, K.point + 0.3)), fill: RED, bend: -0.3, w: 7, head: 40, seed: 1590 });
}

// ================= S2 · since 2024: the calendar flips to 2024, the gold seal: NEW RULE 2024 =================
function sCal(g, t) {
  ground(g, tint(PAL.blue, 0.55), shade(PAL.blue, 0.12));
  ink(g, [[540, 380], [540, 420]], 4, { seed: 1601 });                                      // the nail and the string
  shape(g, ellipse(540, 376, 10, 10, 14), { fill: PAL.chrome, line: 3, seed: 1602, grain: 0 });
  ink(g, [[540, 380], [380, 450]], 3, { seed: 1603 }); ink(g, [[540, 380], [700, 450]], 3, { seed: 1604 });
  const X0 = 260, Y0 = 450, CW = 560, CH = 620;
  shape(g, rect(X0, Y0, CW, CH), { fill: PAL.white, line: 4.6, seed: 1605, grain: 0.12 });
  shape(g, rect(X0, Y0, CW, 120), { fill: PAL.coral, line: 4.4, seed: 1606, grain: 0.3 });
  text(g, 'THE YEAR', 540, Y0 + 78, { font: '600 38px Jost', fill: PAL.white, align: 'center', track: 10 });
  for (const rx of [360, 720]) { ink(g, ellipse(rx, Y0 - 4, 16, 24, 20, Math.PI, TAU * 1.0), 8, { seed: 1607 + rx, taper: false, color: PAL.chromeD }); }
  const years = [2021, 2022, 2023, 2024], flips = [K.flip1, K.flip2, K.flip3];
  let idx = 0; flips.forEach(f => { if (t >= f + 0.12) idx++; });
  const yr = (n, sc = 1) => text(g, String(n), 540, Y0 + 400, { font: '190px Slab', fill: PAL.ink, plate: PAL.coralL, off: [7, 6], align: 'center' });
  yr(years[Math.min(idx + (flips.some(f => t >= f && t < f + 0.12) ? 1 : 0), 3)]);
  // the page that is flipping up and over
  const fl = flips.find(f => t >= f && t < f + 0.12);
  if (fl !== undefined) {
    const u = (t - fl) / 0.12, k = Math.cos(u * Math.PI);
    g.save(); g.translate(540, Y0 + 120); g.scale(1, Math.max(0.02, Math.abs(k))); if (k < 0) g.scale(1, -1);
    shape(g, rect(-CW / 2, 0, CW, CH - 120), { fill: k > 0 ? PAL.white : PAL.paperD, line: 4, seed: 1610, grain: 0.1, off: [0, 0] });
    if (k > 0) text(g, String(years[flips.indexOf(fl)]), 0, 280, { font: '190px Slab', fill: PAL.ink, align: 'center' });
    g.restore();
  }
  text(g, 'JAN', 540, Y0 + 520, { font: '600 44px Jost', fill: PAL.inkSoft, align: 'center', track: 14 });
  // the gold seal
  const ks = seg(t, K.seal, K.seal + 0.16);
  if (ks > 0) {
    const s = lerp(1.9, 1, eo(ks)), sh = t < K.seal + 0.3 ? Math.sin((t - K.seal) * 80) * 5 * (1 - seg(t, K.seal, K.seal + 0.3)) : 0;
    g.save(); g.translate(720 + sh, 990); g.scale(s, s); g.rotate(-0.16 + (1 - eo(ks)) * 0.3); g.globalAlpha *= clamp(ks * 3);
    shape(g, [[-60, 60], [-110, 230], [-62, 200], [-30, 250], [0, 90]], { fill: PAL.coral, line: 4, seed: 1620, grain: 0.3 });
    shape(g, [[60, 60], [110, 230], [62, 200], [30, 250], [0, 90]], { fill: PAL.coralD, line: 4, seed: 1621, grain: 0.3 });
    shape(g, starPts(0, 0, 170, 24, 0.86, 0), { fill: GOLD, line: 4.6, seed: 1622, grain: 0.3, shade: [{ pts: rect(20, -200, 220, 400), color: GOLDD, alpha: 0.4 }] });
    ink(g, ellipse(0, 0, 128, 128, 60), 3.4, { closed: true, seed: 1623, color: GOLDD, breaks: 0.15 });
    text(g, 'NEW RULE', 0, -10, { font: '50px Slab', fill: PAL.ink, plate: GOLDL, off: [3, 3], align: 'center' });
    text(g, '2024', 0, 62, { font: '64px Slab', fill: PAL.ink, plate: GOLDL, off: [3, 3], align: 'center' });
    g.restore();
    const sp = seg(t, K.seal + 0.1, K.seal + 0.7);
    if (sp > 0 && sp < 1) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; sparkle(g, 720 + Math.cos(a) * (190 + 70 * sp), 990 + Math.sin(a) * (190 + 70 * sp), 24 * Math.sin(sp * Math.PI), { fill: i % 2 ? PAL.white : GOLDL }); }
  }
  // "...a written agreement with you before they show you a home": sign first, then the tour
  const kd = pop(t, K.doc, 0.26);
  if (kd > 0) { g.save(); g.translate(200, 1270); g.scale(kd * 0.85, kd * 0.85); document_(g, 0, 0, 150, 190, { tpx: 14, nl: 3 }); g.restore(); }
  if (t > K.arr) arrow(g, [290, 1290], [770, 1290], { u: eo(seg(t, K.arr, K.arr + 0.35)), fill: RED, bend: 0.0, w: 7, head: 38, seed: 1630 });
  const kh = pop(t, K.house, 0.26);
  if (kh > 0) { g.save(); g.translate(900, 1352); g.scale(kh * 0.9, kh * 0.9);
    shape(g, [[-110, -110], [0, -200], [110, -110]], { fill: PAL.coral, line: 4.2, seed: 1640, grain: 0.3 });
    shape(g, rect(-86, -112, 172, 112), { fill: PAL.mustardL, line: 4.2, seed: 1641, grain: 0.3 });
    shape(g, rect(-22, -70, 44, 70), { fill: PAL.teal, line: 3.4, seed: 1642, grain: 0.2 });
    g.restore(); }
  if (t > K.doc + 0.3) text(g, '1. SIGN', 200, 1392, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 4, alpha: clamp((t - K.doc - 0.3) / 0.2) });
  if (t > K.house + 0.3) text(g, '2. TOUR', 900, 1392, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 4, alpha: clamp((t - K.house - 0.3) / 0.2) });
}

// ================= S3 · it says 3 things: the folder opens, three rows, each checked =================
function sThree(g, t) {
  ground(g, tint(PAL.mustard, 0.6), shade(PAL.mustard, 0.12));
  const kk = seg(t, K.three - 0.5, K.three - 0.1);
  if (kk > 0) { g.save(); g.beginPath(); g.rect(0, 160, 120 + 600 * eo(kk), 200); g.clip(); text(g, 'It says', 120, 300, { font: '700 92px Oleo', fill: PAL.coral, plate: PAL.ink, off: [4, 4] }); g.restore(); }
  const km = pop(t, K.three, 0.26);
  if (km > 0) { g.save(); g.translate(560, 270); g.scale(km, km); g.rotate((1 - km) * 0.4);
    star(g, 0, 0, 96, { n: 16, inner: 0.84, fill: PAL.white }); shape(g, ellipse(0, 0, 78, 78, 50), { fill: PAL.teal, line: 4.6, seed: 1701, grain: 0.3 });
    text(g, '3', 0, 34, { font: '100px Slab', fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center' }); g.restore();
    text(g, 'THINGS', 660, 306, { font: '84px Slab', fill: PAL.ink, plate: PAL.white, off: [5, 5], alpha: clamp((t - K.three) / 0.15) }); }
  // the agreement, opened like a folder
  const SX = 120, SY = 420, SW = 840, SH = 940;
  shape(g, move(rect(SX, SY, SW, SH), 16, 18), { fill: shade(PAL.mustard, 0.3), line: 0, seed: 1702, grain: 0, alpha: 0.3, off: [0, 0] });
  shape(g, rect(SX, SY, SW, SH), { fill: PAL.white, line: 4.4, seed: 1703, grain: 0.1 });
  text(g, 'BUYER AGREEMENT', 540, SY + 92, { font: '50px Slab', fill: PAL.ink, plate: PAL.mustardL, off: [4, 3], align: 'center' });
  ink(g, [[SX + 50, SY + 130], [SX + SW - 50, SY + 130]], 3, { seed: 1704, breaks: 0.2 });
  const rows = [[K.row1, K.chk1, iconHandshake, ['What your agent', 'will do for you']], [K.row2, K.chk2, iconHourglass, ["How long you'll", 'work together']],
    [K.row3, K.chk3, iconBill, ['How much they get', 'paid & who pays']]];
  rows.forEach(([t0, tc, ic, L], i) => {
    const y = SY + 260 + i * 240, k = eo(seg(t, t0, t0 + 0.28)); if (k <= 0) return;
    g.save(); g.globalAlpha *= k; g.translate((1 - k) * 60, 0);
    shape(g, ellipse(SX + 110, y, 66, 66, 40), { fill: [PAL.pinkD, PAL.blueL, PAL.avocadoL][i], line: 3.6, seed: 1710 + i, grain: 0.2 });
    ic(g, SX + 110, y, 0.82);
    L.forEach((l, j) => text(g, l, SX + 210, y - 12 + j * 54, { font: '600 46px Jost', fill: PAL.ink }));
    ink(g, ellipse(SX + SW - 100, y, 44, 44, 30), 3, { closed: true, seed: 1720 + i, color: PAL.paperDD, breaks: 0.2 });
    g.restore();
    check(g, t, tc, SX + SW - 100, y, 50);
  });
  // the folder cover swings open (hinged on the left)
  const ou = eio(seg(twos(t), K.open0, K.open0 + 0.55));
  if (ou < 1) { const c = Math.cos(ou * Math.PI * 0.55), wv = SW * c;
    shape(g, [[SX, SY - 6], [SX + wv, SY - 6 - 40 * (1 - c)], [SX + wv, SY + SH + 6 + 40 * (1 - c)], [SX, SY + SH + 6]], { fill: PAL.kraft, line: 4.6, seed: 1730, grain: 0.35, shade: [{ pts: rect(SX + wv * 0.8, SY - 60, wv * 0.3, SH + 120), color: PAL.kraftD, alpha: 0.5 }] });
    if (c > 0.4) text(g, 'AGREEMENT', SX + wv / 2, SY + SH / 2, { font: '56px Slab', fill: PAL.brown, align: 'center', maxW: wv * 0.8 }); }
}

// ================= S4 · that pay is negotiable: two hands shake, the NEGOTIABLE stamp =================
function arm(g, from, to, col, hand, side, seed, ang) {
  const P = spline([from, [lerp(from[0], to[0], 0.55), lerp(from[1], to[1], 0.55) + 40], to], false, 8);
  ink(g, P, 92, { taper: false, wob: 0.05, seed }); const o = reg(seed + 1, 1); ink(g, move(P, o[0] * 0.6, o[1] * 0.6), 70, { taper: false, wob: 0.04, color: col, seed: seed + 1 });
  const a = ang ?? Math.atan2(to[1] - P[P.length - 3][1], to[0] - P[P.length - 3][0]);
  ink(g, [[to[0] - Math.cos(a) * 18 + Math.sin(a) * 40, to[1] - Math.sin(a) * 18 - Math.cos(a) * 40], [to[0] - Math.cos(a) * 18 - Math.sin(a) * 40, to[1] - Math.sin(a) * 18 + Math.cos(a) * 40]], 8, { seed: seed + 2, taper: false, color: PAL.ink });
  drawHand(g, to[0], to[1], a, hand, side, 3.0);
}
function sNeg(g, t) {
  ground(g, tint(PAL.teal, 0.6), shade(PAL.teal, 0.1));
  const kw = seg(t, K.toNeg + 0.2, K.toNeg + 0.9);
  if (kw > 0) { g.save(); g.beginPath(); g.rect(0, 160, 100 + 900 * eo(kw), 240); g.clip(); text(g, "Here's the part", 540, 290, { font: '700 84px Oleo', fill: PAL.coral, plate: PAL.ink, off: [4, 4], align: 'center' }); g.restore(); }
  const kn = seg(t, K.know - 0.3, K.know + 0.5);
  if (kn > 0) { g.save(); g.beginPath(); g.rect(0, 300, 100 + 900 * eo(kn), 180); g.clip(); text(g, "most people don't know", 540, 400, { font: '600 54px Jost', fill: PAL.ink, align: 'center' }); g.restore(); }
  // the pay (the bill) with a question, until the hands come in
  const bOut = eio(seg(t, K.hands - 0.1, K.hands + 0.3));
  g.save(); g.translate(540, lerp(820, 640, bOut)); g.scale(lerp(2.1, 1.3, bOut), lerp(2.1, 1.3, bOut)); iconBill(g, 0, 0, 1); g.restore();
  const kq = pop(t, K.know + 0.3, 0.26);
  if (kq > 0 && t < K.hands + 0.2) { g.save(); g.translate(740, 700); g.scale(kq, kq); text(g, '?', 0, 30, { font: '150px Slab', fill: PAL.coral, plate: PAL.ink, off: [6, 5], align: 'center' }); g.restore(); }
  // two hands come in and shake
  const hu = eio(seg(t, K.hands, K.hands + 0.55)), shake = t > K.neg - 0.15 ? Math.sin((t - K.neg + 0.15) * 22) * 26 * Math.exp(-Math.max(0, t - K.neg) * 1.6) : 0;
  if (hu > 0) {
    const yy = 1110 + shake;
    arm(g, [-220, 1560], [lerp(-160, 440, hu), yy + 10], PAL.coral, hu > 0.95 ? 'flat' : 'open', -1, 1800, -0.08);
    arm(g, [W + 220, 1580], [lerp(W + 160, 652, hu), yy - 4], PAL.mustard, hu > 0.95 ? 'grip' : 'open', 1, 1810, Math.PI + 0.08);
    if (t > K.neg - 0.1 && t < K.neg + 0.9) for (const sg of [-1, 1]) ink(g, [[540 + sg * 150, yy - 120], [540 + sg * 175, yy - 150], [540 + sg * 165, yy - 185]], 4.5, { seed: 1815 + sg, taper: true });
  }
  stamp(g, t, K.neg, 540, 880, 'NEGOTIABLE', { px: 92, rot: -0.12, from: 2.0, seed: 1820, fill: tint(PAL.teal, 0.85) });
  if (t > K.neg + 0.1) { const sp = seg(t, K.neg + 0.1, K.neg + 0.7); if (sp < 1) for (let i = 0; i < 6; i++) { const a = i * TAU / 6; sparkle(g, 540 + Math.cos(a) * (420 + 80 * sp), 880 + Math.sin(a) * (150 + 50 * sp), 22 * Math.sin(sp * Math.PI), { fill: PAL.white }); } }
  // you can talk about it before you sign
  bubble(g, t, K.talk1, 70, 1170, 330, 120, [300, 1110], ["Can we talk", 'about pay?'], { px: 38, seed: 1830 });
  bubble(g, t, K.talk2, 690, 1170, 320, 120, [780, 1110], ["Let's talk!"], { px: 48, seed: 1840, fill: PAL.mustardL });
}

// ================= S5 · always read it, ask questions, never sign what you don't understand =================
function sRead(g, t) {
  ground(g, tint(PAL.pink, 0.4), shade(PAL.pink, 0.15));
  const d = document_(g, 540, 900, 760, 900, { tpx: 46, nl: 6 });
  // the magnifier sweeps the lines (a frame-in-frame call-out: the lines drawn bigger inside the lens)
  const mu = seg(t, K.mag0, K.mag1 + 2.6), mx = lerp(300, 780, (Math.sin(mu * Math.PI * 2.5 - Math.PI / 2) + 1) / 2), my = lerp(700, 1080, eio(mu));
  if (t > K.mag0 - 0.3) {
    const k = eo(seg(t, K.mag0 - 0.3, K.mag0)), R = 120 * k;
    ink(g, [[mx + R * 0.7, my + R * 0.7], [mx + R * 1.6, my + R * 1.6]], 34, { taper: false, seed: 1901 });
    ink(g, [[mx + R * 0.72, my + R * 0.72], [mx + R * 1.58, my + R * 1.58]], 22, { taper: false, seed: 1902, color: PAL.brown });
    g.save(); g.beginPath(); g.arc(mx, my, R, 0, TAU); g.clip();
    g.fillStyle = PAL.white; g.fillRect(mx - R, my - R, 2 * R, 2 * R);
    g.translate(mx, my); g.scale(1.8, 1.8); g.translate(-mx, -my); document_(g, 540, 900, 760, 900, { tpx: 46, nl: 6, sign: true });
    g.restore();
    shape(g, ellipse(mx, my, R, R, 60), { fill: null, line: 7, seed: 1903 });
    shape(g, ellipse(mx - R * 0.35, my - R * 0.4, R * 0.18, R * 0.09, 16, 0, TAU, -0.7), { fill: PAL.white, line: 0, seed: 1904, grain: 0, alpha: 0.7, off: [0, 0] });
  }
  bubble(g, t, K.ask, 60, 470, 150, 130, [150, 640], ['?'], { px: 96, font: '96px Slab', color: PAL.coral, seed: 1910 });
  bubble(g, t, K.ask + 0.22, 870, 560, 150, 130, [900, 700], ['?'], { px: 96, font: '96px Slab', color: PAL.coral, seed: 1920 });
  // never sign something you don't understand: a red X lands on the signature line
  const sx = d.x0 + d.w * 0.45, sy = d.y0 + d.h * 0.89;
  const ux = seg(t, K.x, K.x + 0.1), ux2 = seg(t, K.x + 0.08, K.x + 0.18);
  if (ux > 0) { ink(g, [[sx - 90, sy - 70], [sx + 90, sy + 50]], 18, { color: RED, upto: eo(ux), seed: 1930, wob: 0.3 }); if (ux2 > 0) ink(g, [[sx + 90, sy - 70], [sx - 90, sy + 50]], 18, { color: RED, upto: eo(ux2), seed: 1931, wob: 0.3 }); }
  if (t > K.rf) stamp(g, t, K.rf, 540, 300, 'READ FIRST', { px: 70, rot: -0.08, seed: 1940 });
}

// ================= S5b · got questions? ask me anything, a glove points down =================
function sAsk(g, t) {
  ground(g, tint(PAL.mustard, 0.62), shade(PAL.mustard, 0.12));
  rays(g, 540, 760, 30, 1400, PAL.mustardL, { alpha: 0.75 });
  bubble(g, t, K.askme, 110, 480, 860, 430, [430, 1000], [], { seed: 2000 });
  const kb = pop(t, K.askme, 0.26);
  if (kb > 0) { g.save(); g.translate(540, 695); g.scale(kb, kb);
    text(g, 'Ask me', 0, -40, { font: '700 120px Oleo', fill: PAL.coral, plate: PAL.ink, off: [5, 5], align: 'center' });
    text(g, 'ANYTHING', 0, 110, { font: '104px Slab', fill: PAL.ink, plate: PAL.mustard, off: [6, 5], align: 'center' });
    g.restore(); }
  const kh = eo(seg(t, K.drop - 0.25, K.drop + 0.1));
  if (kh > 0) {
    const bob = t > K.drop ? Math.abs(Math.sin((t - K.drop) * Math.PI * 2.6)) * 34 : 0, y = lerp(1500, 1180, kh) + bob;
    ink(g, [[540, y - 230], [540, y - 60]], 90, { taper: false, seed: 2010 }); ink(g, [[544, y - 230], [544, y - 60]], 68, { taper: false, color: PAL.teal, seed: 2011 });
    ink(g, [[500, y - 58], [580, y - 58]], 8, { taper: false, seed: 2012 });
    drawHand(g, 540, y - 50, Math.PI / 2, 'point', 1, 3.2);
  }
}

// ================= S6 · the Ashwood logo (iris in) =================
function sLogo(g, t) {
  ground(g, tint(PAL.blue, 0.45));
  rays(g, 540, 930, 32, 1500, tint(PAL.blue, 0.7), { alpha: 0.9 });
  if (!LOGO) return;
  const cw = 820, ch = Math.round(cw * 1540 / 1116), x0 = 540 - cw / 2, y0 = 930 - ch / 2;
  shape(g, move(rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), 16, 18), { fill: shade(PAL.blue, 0.4), line: 0, seed: 2100, grain: 0, alpha: 0.35, off: [0, 0] });
  shape(g, rrect(x0 - 22, y0 - 22, cw + 44, ch + 44, 30), { fill: PAL.paper, line: 4.6, seed: 2101, grain: 0.15 });
  g.save(); g.beginPath(); path(g, rrect(x0, y0, cw, ch, 18)); g.clip();
  g.drawImage(LOGO, 0, 220, 1116, 1540, x0, y0, cw, ch); g.restore();
  ink(g, rrect(x0, y0, cw, ch, 18), 3.4, { closed: true, seed: 2102, breaks: 0.1 });
}

const SCENES = [
  { id: 'hook', t0: 0, draw: sHook },
  { id: 'cal', t0: K.toCal, draw: sCal, tr: 'wipeL' },
  { id: 'three', t0: K.toThree, draw: sThree, tr: 'wipeUp' },
  { id: 'neg', t0: K.toNeg, draw: sNeg, tr: 'wipeL' },
  { id: 'read', t0: K.toRead, draw: sRead, tr: 'wipeUp' },
  { id: 'ask', t0: K.toAsk, draw: sAsk, tr: 'wipeL' },
  { id: 'logo', t0: K.irisIn, draw: sLogo, tr: 'iris' },
];
const TRD = { wipeL: 0.3, wipeUp: 0.3, iris: 0.42 };
function sceneIdx(t) { let i = 0; SCENES.forEach((s, k) => { if (t >= s.t0) i = k; }); return i; }
function drawScene(g, s, t) { g.save(); s.draw(g, Math.max(t, s.t0 + 1e-3)); g.restore(); }
function drawFilm(g, t) {
  const i = sceneIdx(t), s = SCENES[i], prev = SCENES[i - 1];
  // iris-out on the bubble before the logo
  if (s.id === 'ask' && t >= K.irisOut) {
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
      ink(g, ellipse(540, 930, R, R, 90), 8, { closed: true, seed: 2202 });
      return;
    }
    drawScene(g, prev, Math.min(t, s.t0 - 1e-3));
    g.save(); g.beginPath();
    if (s.tr === 'wipeL') g.rect(W * (1 - k), -20, W + 40, H + 40); else g.rect(-20, H * (1 - k), W + 40, H + 40);
    g.clip(); drawScene(g, s, t); g.restore();
    if (s.tr === 'wipeL') ink(g, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 7, { seed: 2203 }); else ink(g, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 7, { seed: 2204 });
  } else drawScene(g, s, t);
}

// ---------------- captions: everything he says, the spoken word on a mustard plate ----------------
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
  setClock(t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawFilm(g, t);
  paperFinish(g, W, H, 0.9);
  captions(g, t);
}

// readcheck: every on-screen text the viewer must read (captions are checked through the .srt)
export function texts(t) {
  const T = [], add = (id, s, b, pass) => T.push({ id, text: s, x0: b[0], y0: b[1], x1: b[2], y1: b[3], ...(pass ? { pass: true } : {}) });
  const s = SCENES[sceneIdx(t)].id, inS = (a, b) => t >= a && t < b;
  if (inS(K.txt + 0.3, K.toCal)) add('hook', "AGENTS CAN'T SHOW YOU A HOUSE", [80, 180, 1000, 400]);
  if (inS(K.THIS + 0.2, K.toCal)) add('unless', '...unless you sign THIS', [100, 440, 960, 580], true);   // the hook: spoken and captioned at once
  if (inS(K.flip3 + 0.15, K.toThree)) add('year', 'THE YEAR 2024 JAN', [260, 450, 820, 1070]);
  if (inS(K.seal + 0.2, K.toThree)) add('seal', 'NEW RULE 2024', [550, 820, 890, 1160]);
  if (inS(K.doc + 0.35, K.toThree)) add('s1', '1. SIGN', [120, 1360, 300, 1400]);
  if (inS(K.house + 0.35, K.toThree)) add('s2', '2. TOUR', [800, 1360, 1000, 1400]);
  if (inS(K.three + 0.3, K.toNeg)) add('three', 'It says 3 THINGS', [100, 180, 1000, 360]);
  [[K.row1, 'What your agent will do for you'], [K.row2, "How long you'll work together"], [K.row3, 'How much they get paid & who pays']].forEach(([t0, s2], i) => { if (inS(t0 + 0.3, K.toNeg)) add('row' + i, s2, [320, 640 + i * 240, 940, 740 + i * 240]); });
  if (inS(K.toNeg + 0.9, K.toRead)) add('part', "Here's the part", [120, 200, 960, 320]);
  if (inS(K.know + 0.5, K.toRead)) add('know', "most people don't know", [200, 350, 880, 420]);
  if (inS(K.neg + 0.2, K.toRead)) add('neg', 'NEGOTIABLE', [140, 790, 940, 970]);
  if (inS(K.talk1 + 0.3, K.toRead)) add('b1', 'Can we talk about pay?', [70, 1170, 400, 1290]);
  if (inS(K.talk2 + 0.3, K.toRead)) add('b2', "Let's talk!", [690, 1170, 1010, 1290]);
  if (inS(K.rf + 0.2, K.toAsk)) add('rf', 'READ FIRST', [260, 240, 820, 360]);
  if (inS(K.askme + 0.3, K.irisOut)) add('ask', 'Ask me ANYTHING', [110, 480, 970, 910]);
  if (t > K.irisIn + 0.45) add('logo', 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', [130, 370, 950, 1490], true);
  return T;
}

export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  ev(K.slam, 'slam'); ev(K.lock, 'lock'); ev(K.txt + 0.02, 'pop', { g: 0.5 }); ev(K.xbadge, 'xstamp');
  ev(K.fall0, 'fall', { d: K.land - K.fall0 }); ev(K.land, 'land'); ev(K.unless, 'write', { d: 0.62 }); ev(K.THIS, 'stamp', { g: 0.8 }); ev(K.point, 'swish', { g: 0.5 });
  ev(K.toCal, 'wipe'); [K.flip1, K.flip2, K.flip3].forEach(f => ev(f, 'flip')); ev(K.seal, 'stamp', { g: 1.1, big: true }); ev(K.seal + 0.05, 'ding', { g: 0.7 });
  ev(K.doc, 'pop', { g: 0.5 }); ev(K.arr, 'swish', { g: 0.5 }); ev(K.house, 'pop', { g: 0.5 });
  ev(K.toThree, 'wipe'); ev(K.three, 'stamp', { g: 0.8 }); ev(K.open0, 'swish', { g: 0.6 });
  [K.row1, K.row2, K.row3].forEach(r => ev(r, 'slide')); [K.chk1, K.chk2, K.chk3].forEach((c, i) => ev(c, 'check', { i }));
  ev(K.toNeg, 'wipe'); ev(K.know + 0.3, 'pop', { g: 0.6 }); ev(K.hands, 'whoosh', { g: 0.5 }); ev(K.neg, 'stamp', { g: 1.25, big: true }); ev(K.neg + 0.02, 'clasp');
  ev(K.talk1, 'pop', { g: 0.6 }); ev(K.talk2, 'pop', { g: 0.6 });
  ev(K.toRead, 'wipe'); ev(K.mag0 - 0.3, 'whoosh', { g: 0.35 }); ev(K.ask, 'pop', { g: 0.6 }); ev(K.ask + 0.22, 'pop', { g: 0.6 }); ev(K.x, 'xstamp'); ev(K.rf, 'stamp', { g: 0.8 });
  ev(K.toAsk, 'wipe'); ev(K.askme, 'pop', { g: 0.9 }); [0, 1, 2, 3].forEach(i => ev(K.drop + 0.1 + i * 0.385, 'tick'));
  ev(K.irisOut, 'iris', { out: true }); ev(K.irisIn, 'iris'); ev(K.logo + 0.42, 'ding', { g: 0.8 });
  return E.sort((a, b) => a.t - b.t);
}
