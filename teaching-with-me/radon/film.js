// Teaching with me · Radon — Isometric Infographic, vertical 1080×1920, 24 fps.
// One floating lot (house + strata) for the whole film, a second board for 1984, an Isotype plate, and a street of lots at the end.
// Every time comes from timeline.json (K = key times anchored on spoken words; caps = subtitle cards).
import { Iso, TAU, C30, clamp, lerp, seg, ss, eo, eio, back, hash, tri, mix, hex, PAL, pin, inset, cutLine, ring, haloText } from './engine.js';
import * as W from './world.js';
const { COL, T3, H, SP, FAN, ACUT } = W;
let TL = null, K = null, LOGO = null, CAPS = [];
export function setup(tl, logo) { TL = tl; K = tl.K; CAPS = tl.caps; LOGO = logo; }
export const DUR = () => K.dur;
const SW = 1080, SH = 1920, SUB_Y = 1530;
const MC = (() => { try { return new OffscreenCanvas(8, 8).getContext('2d'); } catch (e) { return null; } })();
const tw = (s, font) => { if (!MC) return s.length * 20; MC.font = font; return MC.measureText(s).width; };

// ---------------------------------------------------------------- camera
const C = (x, y, z, k, sy = 860) => ({ x, y, z, k, sy });
const CAM = {
  build: C(4, 3, -2.95, 36), wide: C(4, 3, -2.95, 42), strata: C(4.8, 9, -5.9, 64), strata2: C(5.4, 9, -5.3, 68),
  out: C(1.0, 9.2, -0.9, 60), house: C(5, 4, -0.85, 57), house2: C(5.4, 4.6, -0.75, 61), lung: C(6.8, 6.4, 0.0, 66, 980),
  plant: C(38.5, -28, -0.6, 42), gate: C(42.8, -25.2, 0.6, 64), whouse: C(36.5, -23.6, 0.2, 52),
  isop: C(22.9, -16.6, -0.2, 68, 900), base: C(8.2, 7.1, -1.4, 78, 900), seal: C(7.6, 8.4, -2.4, 92, 900), suct: C(6.6, 8.2, -2.2, 90, 900),
  suct2: C(6.4, 7.6, -0.9, 66, 900), tall0: C(6.0, 6.6, 0.6, 52, 900), tall1: C(5.8, 5.4, 4.0, 54, 900), attic: C(6.2, 5.8, 4.4, 74, 880),
  liv: C(6.4, 6.9, 2.4, 80, 860), street: C(4, 3, -2, 11, 900), final: C(5.2, 4.2, -1.0, 50, 900),
};
function keys() {
  return [
    [0, CAM.build], [5.3, CAM.wide], [5.5, CAM.wide], [7.6, CAM.strata], [12.6, CAM.strata], [15.4, CAM.strata2], [16.9, CAM.strata2], [17.6, CAM.out], [19.2, CAM.out],
    [20.4, CAM.house], [21.0, CAM.house], [31.0, CAM.house2], [32.2, CAM.house2], [33.4, CAM.lung], [41.8, CAM.lung],
    [43.7, CAM.plant], [44.4, CAM.plant], [47.6, CAM.gate], [49.7, CAM.gate], [51.3, CAM.whouse], [52.9, CAM.whouse], [53.7, CAM.isop], [58.4, CAM.isop],
    [59.6, CAM.base], [65.9, CAM.base], [66.7, CAM.seal], [73.3, CAM.seal], [74.2, CAM.suct], [80.8, CAM.suct], [81.6, CAM.suct2], [83.2, CAM.suct2],
    [84.2, CAM.tall0], [84.7, CAM.tall0], [88.1, CAM.tall1], [89.6, CAM.tall1], [90.6, CAM.attic], [92.6, CAM.attic], [93.5, CAM.liv], [103.4, CAM.liv],
    [104.3, CAM.house], [108.2, CAM.house], [111.4, CAM.street], [115.4, CAM.street], [117.4, CAM.final], [200, CAM.final],
  ];
}
let KEYS = null;
export function camAt(t) {
  KEYS ??= keys();
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1];
  if (a === b || t <= t0) return { ...a };
  const e = eio(clamp((t - t0) / (t1 - t0)));
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), e)), sy: lerp(a.sy, b.sy, e) };
}
function setCam(iso, c) { iso.cam = { x: c.x, y: c.y, z: c.z - (960 - c.sy) / c.k, k: c.k }; }

// ---------------------------------------------------------------- background
function background(g, iso) {
  g.fillStyle = COL.bg; g.fillRect(0, 0, SW, SH);
  const k = iso.cam.k, step = k < 14 ? 4 : 2, z = -9; g.fillStyle = 'rgba(150,125,95,.15)';
  const cs = [iso.unP(0, 0, z), iso.unP(SW, SH, z), iso.unP(SW, 0, z), iso.unP(0, SH, z)];
  const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
  const mnx = Math.floor(Math.min(...xs) / step) * step, mxx = Math.max(...xs), mny = Math.floor(Math.min(...ys) / step) * step, mxy = Math.max(...ys);
  if ((mxx - mnx) / step * (mxy - mny) / step > 90000) return;
  const r = Math.min(1.6, .9 + k / 60);
  for (let x = mnx; x <= mxx; x += step) for (let y = mny; y <= mxy; y += step) { const [sx, sy] = iso.P(x, y, z); if (sx < -4 || sx > SW + 4 || sy < -4 || sy > SH + 4) continue; g.fillRect(sx - r, sy - r, 2 * r, 2 * r); }
}

// ---------------------------------------------------------------- story state helpers
const S = (t, a, b) => seg(t, a, b);
const after = (t, a) => t >= a;
function buildState(t) {
  const fall = clamp(t / .3), land = S(t, .3, .45);
  return {
    slabZ: t < .3 ? lerp(9, H.slabB, fall * fall) : H.slabB, squash: t >= .3 ? Math.sin(land * Math.PI) * .18 * (1 - land) : 0,
    walls: eo(S(t, 1.1, 3.4)), deck: t > 1.9 ? 1 : 0, deck2: t > 3.35 ? 1 : 0,
    roofZ: t < 3.95 ? null : t < K.roof ? lerp(6, 0, Math.pow(S(t, 3.95, K.roof), 2)) : 0, rsq: t >= K.roof ? Math.sin(S(t, K.roof, K.roof + .16) * Math.PI) * .14 : 0,
  };
}
const openAt = t => eo(S(t, 20.05, 21.0));
// uranium specks on the two section faces (fixed set); a few in the clay
const SPECKS = (() => { const out = []; for (let i = 0; i < 64; i++) { const onY = i % 3 !== 2, u = hash(i * 2.37 + .4), z = hash(i * 5.11 + 1.7) < .82 ? lerp(-4.3, -7.6, hash(i * 9.3)) : lerp(-1.6, -3.4, hash(i * 3.9)); const p = onY ? [lerp(-2.5, 10.6, u), W.B.y1 + .02, z] : [W.B.x1 + .02, lerp(-2.5, 8.6, u), z]; if (z > H.slabB && (onY ? p[0] > H.x0 : p[1] > H.y0)) continue; out.push({ p, i, d: .25 + hash(i * 1.7) * .9 }); } return out; })();
// the bubbles under the slab, on the y = 9 section: rise from the rock toward an entry point (or, after the fan, to the pit)
const ENTRIES = [{ x: 7.6, at: K => K.crack }, { x: 9.95, at: K => K.pipegap }, { x: 5.95, at: K => K.crack + .5 }];
function faceBubbles(t) {
  const out = []; if (t < 19.6 || t > 103.6) return out;
  const fanOn = t > K.sucks;
  for (let i = 0; i < 14; i++) {
    const per = 4.2, ph = ((t * .55 + hash(i * 4.1) * per) % per) / per;        // 0..1 along its trip
    const x0 = lerp(3.4, 10.6, hash(i * 7.3)), tgt = fanOn ? SP.x : [7.6, 9.95, 5.95, 7.6][i % 4];
    const z = lerp(-7.6, -3.1, Math.min(1, ph * 1.25)), x = lerp(x0, tgt, ss(clamp((ph - .45) / .55)));
    const r = .2 + hash(i * 3.3) * .07, a = clamp(Math.min(ph / .08, (1 - ph) / .08));
    if (!fanOn && t < K.ground - .3) { if (ph > .5) continue; }
    out.push({ x, y: W.B.y1 + .03, z: fanOn ? lerp(z, -3.05, ss(clamp((ph - .6) / .3))) : z, r: r * a });
  }
  return out;
}
// bubbles inside the house: each enters at a time and a place, then drifts in its room; all pop at the end (99 %)
const INSIDE = (() => {
  const L = []; const ent = (t, kind, i) => L.push({ t, kind, i });
  return L;
})();
function insideBubbles(t) {
  const out = [];
  const list = [
    [K.crack, 'c0'], [K.crack + .35, 'c0'], [K.pipegap, 'w'], [K.pipegap + .4, 'w'], [K.sump, 's'], [K.sump + .45, 's'],
    [K.stack - .2, 'L'], [K.stack + .5, 'L'], [K.stack + 1.2, 'c0'], [K.breathe, 'L'], [K.breathe + 1.0, 'L'], [K.lungs, 'w'], [K.number, 'L'], [K.number + 1.5, 's'],
  ];
  list.forEach(([t0, kind], i) => {
    if (t < t0) return;
    const popAt = 104.0 + i * .17; if (t > popAt + .25) return;
    const age = t - t0, grow = back(clamp(age / .35), 2);
    let p0, room;
    if (kind === 'c0') { p0 = [7.6, 8.4, H.slab + .2]; room = 'b'; } else if (kind === 'w') { p0 = [9.95, 8.35, H.slab + .2]; room = 'b'; } else if (kind === 's') { p0 = [W.SUMP.x, W.SUMP.y, H.slab]; room = 'b'; } else { p0 = [9.9, 4.2, H.deckT + .5]; room = 'l'; }
    const hz = room === 'b' ? [H.slab + .5, -.6] : [H.deckT + .8, H.attic - .5];
    const f = Math.min(1, age / 3), sx = lerp(p0[0], lerp(5.2, 10.3, hash(i * 3.7)), ss(f)), sy = lerp(p0[1], lerp(room === 'b' ? 6.4 : 5.8, 8.6, hash(i * 5.9)), ss(f));
    const zz = lerp(p0[2], lerp(hz[0], hz[1], hash(i * 2.9)), ss(f));
    const wob = Math.sin(t * .9 + i * 1.7) * .25, wob2 = Math.cos(t * .7 + i) * .2;
    const pop = t > popAt ? 1 - S(t, popAt, popAt + .25) : 1;
    out.push({ x: sx + wob, y: sy + wob2, z: zz + Math.sin(t * 1.3 + i) * .15, r: .24 * grow * pop, room, popAt, i });
  });
  // the whack-a-mole leaks
  if (t >= K.gasB && t < 104.4) { const a = S(t, K.gasB, K.gasB + .5); out.push({ x: 9.0 - .2 * a, y: 8.2, z: H.slab + .15 + a * 1.1, r: .3 * back(S(t, K.gasB, K.gasB + .3), 2.2), room: 'b', lead: 1 }); }
  if (t >= K.next && t < 104.4) { const a = S(t, K.next, K.next + .5); out.push({ x: 5.95 + .2 * a, y: 8.3, z: H.slab + .15 + a * 1.0, r: .3 * back(S(t, K.next, K.next + .3), 2.2), room: 'b', lead: 1 }); }
  return out;
}
// the tracked bubbles: T1 (the first radon), T2 (outside, blows away), T3 (through the system)
function T1(t) { if (t < K.gas || t > 19.4) return null; const a = S(t, K.gas, K.gas + 2.6); return { x: 6.2, y: W.B.y1 + .04, z: lerp(-6.7, -5.0, eo(a)) + Math.sin(t * 2) * .05, r: .3 * back(S(t, K.gas, K.gas + .35), 2.2) }; }
function T2(t) {
  if (t < K.outside - .2 || t > K.blows + 1.3) return null;
  const a = S(t, K.outside - .2, K.blows - .1);
  if (t < K.blows - .1) return { x: .2, y: W.B.y1 + .04, z: lerp(-3.6, .3, eio(a)), r: .3 };
  const b = S(t, K.blows - .1, K.blows + 1.2);
  return { x: lerp(.2, 4.6, eo(b)), y: lerp(9.04, 11.6, eo(b)), z: lerp(.3, 3.0, b) + Math.sin(b * 9) * .15, r: .3 * (1 - S(b, .75, 1)) };
}
const ROUTE3 = [[SP.x, SP.y, -3.4], [SP.x, SP.y, SP.zr], [SP.x, SP.yb, SP.zr], [SP.x, SP.yb, FAN.z + FAN.h + .2], [SP.x, SP.yb, 7.35], [SP.x + 1.2, SP.yb - .6, 8.4], [SP.x + 3.2, SP.yb - 1.8, 9.2]];
function along(pts, u) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); const d = L[L.length - 1] * clamp(u); let i = 1; while (i < pts.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return pts[i - 1].map((v, q) => lerp(v, pts[i][q], f)); }
function T3b(t) { if (t < K.sucks || t > K.wind + 1.0) return null; const u = S(t, K.sucks, K.wind + .9); const p = along(ROUTE3, eio(u)); return { x: p[0], y: p[1], z: p[2], r: .3 * (1 - S(t, K.wind + .6, K.wind + .9)) }; }
// pipe growth: how much of the route is built
const pipeBuilt = t => t < K.pipeIn - .4 ? -1 : t < K.fan - .75 ? 0 : t < K.fan ? S(t, K.fan - .75, K.fan) * .55 : t < K.aboveRoof - 1.4 ? .55 : .55 + .45 * S(t, K.aboveRoof - 1.4, K.aboveRoof);
const fanSpin = t => t < K.fan + .25 ? 0 : (t - K.fan - .25) * 18 * S(t, K.fan + .25, K.fan + 1.2);

// ---------------------------------------------------------------- the couple
function coupleAt(t) {
  const sitHim = { room: 'l', x: W.SOFA.x + .05, y: W.SOFA.y - .55, z: H.deckT + .3, o: { body: COL.him, sit: 1, face: -1, hair: '#3B2A22', nod: Math.sin(t * 1.3) * .6 } };
  const sitHer = { room: 'l', x: W.SOFA.x + .05, y: W.SOFA.y + .5, z: H.deckT + .3, o: { body: COL.her, sit: 1, face: -1, hair: '#6A3F2A', long: 1, nod: Math.sin(t * 1.1 + 1) * .6 } };
  if (t < 20.0) return [];
  if (t < K.fix) return [sitHim, sitHer];
  if (t < 66.0) {   // the jump: up from the sofa, arms up, then she points down at the meter
    const j = S(t, K.fix, K.fix + .45), lift = Math.sin(j * Math.PI) * .7, up = ss(S(t, K.fix, K.fix + .15));
    const pt = S(t, K.fix + .45, K.fix + .7);
    return [{ room: 'l', x: W.SOFA.x + 1.4, y: W.SOFA.y - .6, z: H.deckT, o: { body: COL.him, face: -1, hair: '#3B2A22', lift, arm: lerp(.2, 2.6, up), arm2: lerp(.2, 2.6, up) } },
            { room: 'l', x: W.SOFA.x + 1.4, y: W.SOFA.y + .6, z: H.deckT, o: { body: COL.her, face: 1, hair: '#6A3F2A', long: 1, lift, arm: lerp(lerp(.2, 2.6, up), .75, pt), arm2: lerp(.2, 2.6, up) * (1 - pt) + .2 * pt } }];
  }
  if (t < 73.4) {   // sealing: he moves from crack to crack, she points at each new leak
    const m1 = eio(S(t, K.seal + .6, K.gasB + .3)), m2 = eio(S(t, K.block + .6, K.next + .2));
    const hx = t < K.block + .6 ? lerp(7.15, 8.55, m1) : lerp(8.55, 6.4, m2), hy = 8.55;
    const working = (t > K.seal - .4 && t < K.seal + .7) || (t > K.block - .2 && t < K.block + .6);
    const sq = Math.sin(t * 22) * .06 * working;
    const pointA = t > K.gasB + .1 && t < K.block ? 1 : 0, pointB = t > K.next + .1 ? 1 : 0;
    return [{ room: 'b', x: hx, y: hy, z: H.slab, o: { body: COL.him, face: t < K.block + .6 ? 1 : -1, hair: '#3B2A22', arm: 1.0 + sq, lean: .12, tool: W.caulkGun } },
            { room: 'b', x: 9.7, y: 7.2, z: H.slab, o: { body: COL.her, face: pointB ? -1 : -1, hair: '#6A3F2A', long: 1, arm: pointA ? 1.15 : pointB ? 1.45 : .2, arm2: .25 } }];
  }
  if (t < 80.9) return [{ room: 'b', x: 9.6, y: 8.2, z: H.slab, o: { body: COL.him, face: -1, hair: '#3B2A22', arm: .2 } }, { room: 'b', x: 10.1, y: 7.1, z: H.slab, o: { body: COL.her, face: -1, hair: '#6A3F2A', long: 1, arm: .2 } }];
  if (t < 103.4) {   // living room: he looks up at the attic, scratching his head
    const sc = t > K.attic - .3 && t < K.utube ? 1 : 0, osc = Math.sin(t * 14) * .12;
    return [{ room: 'l', x: 7.3, y: 8.3, z: H.deckT, o: { body: COL.him, face: -1, hair: '#3B2A22', arm: sc ? 2.75 + osc : .25, nod: sc ? -2.2 : 0 } },
            { room: 'l', x: 9.4, y: 7.6, z: H.deckT, o: { body: COL.her, face: -1, hair: '#6A3F2A', long: 1, arm: t > K.uneven && t < K.mano + .6 ? 1.3 : .25 } }];
  }
  if (t < K.congrats) return [sitHim, sitHer];
  const c = S(t, K.congrats, K.congrats + .4), bob = Math.abs(Math.sin((t - K.congrats) * 5)) * .15;
  return [{ room: 'l', x: W.SOFA.x + 1.4, y: W.SOFA.y - .6, z: H.deckT, o: { body: COL.him, face: 1, hair: '#3B2A22', arm: lerp(.2, 2.8, eo(c)), arm2: lerp(.2, 2.8, eo(c)), lift: bob } },
          { room: 'l', x: W.SOFA.x + 1.4, y: W.SOFA.y + .6, z: H.deckT, o: { body: COL.her, face: -1, hair: '#6A3F2A', long: 1, arm: lerp(.2, 2.8, eo(c)), arm2: lerp(.2, 2.8, eo(c)), lift: Math.abs(Math.sin((t - K.congrats) * 5 + 1)) * .15 } }];
}
function drawPeople(I, list, room) { for (const p of list) if (p.room === room) I.bill(p.x, p.y, p.z, (g) => W.person(g, p.o), { bias: .15, r: 3 }); }

// ---------------------------------------------------------------- the main lot
function drawMain(iso, t, o = {}) {
  const g = iso.g;
  W.lotBoard(iso, { dep: 0 });
  W.tree(iso, -1.6, -1.8, 1.1); W.tree(iso, 8.6, -1.9, .9); W.tree(iso, -2.0, 2.4, .85); W.tree(iso, 1.2, -2.2, .7);
  // specks (uranium) on the sections; pulse while they are the subject
  const sp = S(t, K.uranium - .3, K.uranium + 1.2);
  iso.add(-9.5e5, () => {
    const pk = iso.keep; iso.keep = true; const k = iso.cam.k;
    for (const s of SPECKS) {
      const pop = back(clamp((sp - s.d * .5) / .35), 2.4); if (pop <= 0) continue;
      const [sx, sy] = iso.P(...s.p), glow = t > K.uranium && t < 19 ? .5 + .5 * Math.sin(t * 5 + s.i) : 0, R = k * .1 * pop;
      if (glow > 0) { g.beginPath(); g.arc(sx, sy, R * (1.8 + glow), 0, TAU); g.fillStyle = iso.col(COL.uranium, .25 * glow); g.fill(); }
      g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fillStyle = iso.col(COL.uranium); g.fill();
    }
    iso.keep = pk;
  }, 0);
  // bubbles on the section faces (and the pit's flow after the fan)
  for (const b of faceBubbles(t)) if (b.r > .02) W.bubble(iso, b.x, b.y, b.z, b.r, { layer: 0, bias: 9e5 });
  const t1 = T1(t); if (t1 && t1.r > 0) W.bubble(iso, t1.x, t1.y, t1.z, t1.r, { layer: 0, bias: 9e5 });
  const t2 = T2(t); if (t2 && t2.r > .01) W.bubble(iso, t2.x, t2.y, t2.z, t2.r, { layer: t2.z > 0 ? 1 : 0, bias: t2.z > 0 ? 2e3 : 9e5 });
  // stack-effect pull-in arrows on the sections (ground → slab)
  const pullA = t > K.ground - .2 && t < 34 ? S(t, K.ground - .2, K.ground + .4) * (1 - S(t, 33, 34)) : 0;
  if (pullA > 0) for (const [x, y, face] of [[7.6, 9.04, 'y'], [9.95, 9.04, 'y'], [11.04, W.SUMP.y, 'x']]) {
    const off = (t * 1.2) % 1, z0 = -6.2, z1 = -3.15;
    W.arrow3(iso, [[x, y, z0], [x, y, lerp(z0, z1, pullA)]], COL.warm, 4, { layer: 0, depth: -8e5, dash: [10, 8], off: -off * 18, head: 14 });
  }
  // the house (build, then the cutaway)
  if (t < 4.8) { W.build(iso, buildState(t)); }
  else {
    const open = o.closed ? 0 : openAt(t), ppl = coupleAt(t), ins = insideBubbles(t), pb = pipeBuilt(t);
    const tv = t > 20 && t < K.fix ? 1 : 0;
    W.house(iso, {
      open,
      basement: (I) => {
        W.basementFurniture(I);
        // cracks (sealed ones get a grey bead)
        W.CRACKS.forEach((c, ci) => {
          I.line3(c.map(p => [p[0], p[1], H.slab + .012]), '#4A4038', Math.max(2, iso.cam.k * .045), { depth: -40 });
          const sealT = ci === 0 ? K.seal : ci === 1 ? K.block : 999, sa = S(t, sealT - .25, sealT + .5);
          if (sa > 0) { const n = Math.max(2, Math.ceil(c.length * sa)); I.line3(c.slice(0, n).map(p => [p[0], p[1], H.slab + .02]), '#E9E5DA', Math.max(3, iso.cam.k * .09), { depth: -39 }); }
        });
        // water line through the slab (the pipe gap), sump pit (with lid at the end)
        I.cyl(W.WPIPE.x, W.WPIPE.y, H.slab, .14, -H.slab + H.deck, tri(COL.metal), { n: 10 });
        I.flat(circ(W.WPIPE.x, W.WPIPE.y, .27), H.slab + .011, '#3A332E', { depth: -45, layer: 1 });
        I.flat(circ(W.SUMP.x, W.SUMP.y, W.SUMP.r), H.slab + .011, '#2E2826', { depth: -45, layer: 1 });
        const lid = S(t, K.lid - .35, K.lid);
        if (lid > 0) { const z = H.slab + .02 + (1 - lid * lid) * 2.2; I.cyl(W.SUMP.x, W.SUMP.y, z, W.SUMP.r + .08, .1, tri('#5C6A78'), { n: 16 }); }
        // the radon test kit + meter
        if (t > K.kit - .4) { const d = S(t, K.kit - .4, K.kit); I.bill(W.KIT.x, W.KIT.y, H.slab + (1 - d * d) * 2.5, (gg) => kitDraw(gg, t)); }
        // the suction point: cut line, drill, pit, pipe
        if (t > K.way - .3 && t < K.floor + .3) I.add(5e3, () => { const pts = circ(SP.x, SP.y, .55).map(p => I.L(p[0], p[1], H.slab + .02)); cutLine(I.g, [...pts, pts[0]], S(t, K.way - .3, K.way + .4)); }, 1);
        const drill = S(t, K.pipeIn - .5, K.hole); if (drill > 0 && t < K.floor - .2) { const z = lerp(H.slab + 1.8, H.slab - .2, eio(drill)); I.cyl(SP.x, SP.y, z, .1, 1.4, tri('#8A8F99'), { n: 8, spin: t * 30 }); I.box(SP.x - .35, SP.y - .35, z + 1.4, .7, .7, .6, tri('#E0AE3A', .15, .25)); }
        if (t > K.hole) I.flat(circ(SP.x, SP.y, SP.r + .1), H.slab + .011, '#2E2826', { depth: -44, layer: 1 });
        if (pb >= 0) { const pin = S(t, K.floor - .5, K.floor); const z0 = lerp(H.slab + 1.5, -3.4, eo(pin)); W.pipeSeg(I, z0, Math.min(0, z0 + 3.4 + (pb > 0 ? 10 : 0))); }
        for (const b of ins) if (b.room === 'b' && b.r > .02) W.bubble(I, b.x, b.y, b.z, b.r);
        drawPeople(I, ppl, 'b');
      },
      living: (I) => {
        W.livingFurniture(I, { tvGlow: tv });
        if (pb > 0) { const top = lerp(H.deckT, H.attic, clamp(pb / .2)); W.pipeSeg(I, H.deckT, top); if (t > K.utube - .6) manoDraw(I, t); }
        drawPeople(I, ppl, 'l');
        W.sofaBack(I);
        for (const b of ins) if (b.room === 'l' && b.r > .02) W.bubble(I, b.x, b.y, b.z, b.r);
        // warm air rising (stack effect)
        const wa = t > K.warm - .3 && t < 33.5 ? S(t, K.warm - .3, K.warm + .5) * (1 - S(t, 32.6, 33.5)) : 0;
        if (wa > 0) { const off = (t * 1.1) % 1; for (const [x, y] of [[10.0, 8.1], [9.0, 6.4]]) W.arrow3(I, [[x, y, .7], [x, y, lerp(.7, 3.0, wa)]], COL.warm, 5, { dash: [12, 9], off: -off * 21, head: 16, bias: 3 }); }
      },
      attic: (I) => {
        if (pb > .2) { const u = clamp((pb - .2) / .35); W.pipeSeg(I, H.atticT - .25, lerp(H.atticT - .25, SP.zr + .2, clamp(u * 3))); if (u > .33) { const yb = lerp(SP.y, SP.yb, clamp((u - .33) * 3)); I.cyl(SP.x, SP.yb - 0 + (SP.y - SP.yb) - (SP.y - yb), SP.zr, SP.r, .01, T3.pvc); runPipe(I, SP.y, yb); } }
        if (t > K.fan - .5) fanDraw(I, t);
        if (pb > .55) W.pipeSeg(I, FAN.z + FAN.h, 6.3, SP.x, SP.yb);
        const wa = t > K.top - .3 && t < 33.5 ? S(t, K.top - .3, K.top + .6) * (1 - S(t, 32.6, 33.5)) : 0;
        if (wa > 0) { const off = (t * 1.1) % 1; W.arrow3(I, [[10.0, 8.1, 3.7], [10.2, 7.6, lerp(3.7, 7.6, wa)]], COL.warm, 5, { dash: [12, 9], off: -off * 21, head: 16, bias: 3 }); }
      },
      above: (I) => {
        if (pb > .55) { const top = lerp(6.3, 7.35, clamp((pb - .55) / .45 * 1.2)); W.pipeSeg(I, 6.3, top, SP.x, SP.yb); if (pb >= 1) I.cyl(SP.x, SP.yb, 7.35, SP.r + .1, .12, T3.pvc, { n: 14 }); }
        // exhaust puffs after the fan
        if (t > K.aboveRoof && t < 104.5) for (let i = 0; i < 4; i++) { const ph = ((t - K.aboveRoof) * .55 + i / 4) % 1, a = Math.sin(ph * Math.PI); if (t - K.aboveRoof < ph * 1.8) continue; W.bubble(I, SP.x + ph * 2.8, SP.yb - ph * 1.4, 7.6 + ph * 1.6, .16 * a); }
      },
    });
    const t3 = T3b(t); if (t3 && t3.r > .01) { iso.add(3e3, () => {}, 1); W.bubble(iso, t3.x, t3.y, t3.z, t3.r, { layer: 2, bias: 0 }); }
    // the flow up the pipe after the fan (little violet dashes drawn over the pipe, like an x-ray)
    if (t > K.sucks + .2 && t < 104.5) { const ff = S(t, K.sucks + .2, K.sucks + 1); iso.add(4e3, () => { const g2 = iso.g; g2.save(); g2.globalAlpha = ff; const pts = ROUTE3.slice(0, 5).map(p => iso.P(...p)); g2.strokeStyle = COL.radon; g2.lineWidth = Math.max(2, iso.cam.k * .09); g2.setLineDash([iso.cam.k * .18, iso.cam.k * .3]); g2.lineDashOffset = -t * iso.cam.k * 2.2; g2.lineCap = 'round'; g2.beginPath(); pts.forEach((p, i) => i ? g2.lineTo(p[0], p[1]) : g2.moveTo(p[0], p[1])); g2.stroke(); g2.restore(); }, 2); }
  }
}
function circ(x, y, r, n = 18) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return p; }
function runPipe(I, ya, yb) { if (Math.abs(ya - yb) < .05) return; I.cyl(SP.x, Math.min(ya, yb), SP.zr - SP.r * .2, SP.r, Math.abs(ya - yb), T3.pvc, { axis: 'y', n: 14 }); }
function fanDraw(I, t) {
  const d = S(t, K.fan - .5, K.fan), z = FAN.z + (1 - d * d) * 3, sq = t > K.fan ? Math.sin(S(t, K.fan, K.fan + .2) * Math.PI) * .15 : 0;
  I.cyl(SP.x, SP.yb, FAN.z - .3, SP.r, .3, T3.pvc, { n: 14 });
  I.cyl(SP.x, SP.yb, z, FAN.r + sq * .4, FAN.h * (1 - sq), tri('#3E4450'), { n: 16, stripe: (i) => (i + Math.floor(fanSpin(t))) % 4 === 0 ? '#6B7385' : null });
}
function manoDraw(I, t) { // small U-tube box on the pipe
  I.box(SP.x + .2, SP.y - .05, MANO_Z - .35, .12, .5, .7, tri('#FBF7EE'), { bias: 2 });
}
const MANO_Z = W.MANO.z;
function kitDraw(g, t) { // a small canister with a display
  const t3 = tri('#F7F3EA'); g.fillStyle = t3[1]; g.fillRect(-.24, -.62, .48, .62); g.fillStyle = t3[2]; g.fillRect(.08, -.62, .16, .62);
  g.fillStyle = COL.ink; g.fillRect(-.24, -.66, .48, .07);
  const v = meterVal(t); g.fillStyle = v >= 4 ? COL.danger : v > 0 ? COL.safe : '#8A8F99'; g.fillRect(-.16, -.5, .26, .16);
}
function meterVal(t) { if (t < K.days - .8) return 0; if (t < K.high + .2) return 4.8 * ss(S(t, K.days - .8, K.high + .2)); return 4.8; }

// ---------------------------------------------------------------- plant board (1984)
const PB = { x0: 30, x1: 47, y0: -35, y1: -21, zb: -4 };
function plantBoard(iso, t) {
  const g = iso.g, rise = 1 - eo(S(t, 41.0, 43.2)), dz = -rise * 30; if (rise >= 1) return;
  iso.add(-1e6 + 1, () => {
    const Z0 = PB.zb + dz, Z1 = dz;
    const c = [[PB.x0, PB.y0, Z0], [PB.x1, PB.y0, Z0], [PB.x1, PB.y1, Z0], [PB.x0, PB.y1, Z0]].map(p => iso.P(p[0] + 1, p[1] + 1, p[2] - 1.2));
    g.save(); g.filter = `blur(${Math.max(2, iso.cam.k * .8)}px)`; iso.poly(c, 'rgba(110,90,70,0.2)'); g.restore();
    const bands = [[0, -.8, COL.top], [-.8, -2.6, COL.clay], [-2.6, PB.zb, COL.rock]];
    for (const [a, b, col] of bands) { W.bandY(iso, PB.y1, PB.x0, PB.x1, b + dz, a + dz, col); W.bandX(iso, PB.x1, PB.y0, PB.y1, b + dz, a + dz, col); }
    iso.poly([[PB.x0, PB.y0], [PB.x1, PB.y0], [PB.x1, PB.y1], [PB.x0, PB.y1]].map(p => iso.P(p[0], p[1], Z1)), T3.grass[0]);
    iso.poly([[31.5, -34], [44.5, -34], [44.5, -26.4], [31.5, -26.4]].map(p => iso.P(p[0], p[1], Z1 + .01)), '#D9D3C6');            // plant yard
    iso.poly([[42.6, -26.4], [44.0, -26.4], [44.0, -21], [42.6, -21]].map(p => iso.P(p[0], p[1], Z1 + .01)), '#CFC7B6');              // access road
    iso.poly([[31.2, -23.2], [44.0, -23.2], [44.0, -22.0], [31.2, -22.0]].map(p => iso.P(p[0], p[1], Z1 + .012)), '#CFC7B6');          // road to the house
  }, 0);
  iso.push(0, 0, dz, 0, 1);
  const st = tri('#D7D2C8');
  [[2.6, 0], [2.25, 1.3], [1.95, 2.6], [1.8, 3.9], [1.85, 5.1], [2.05, 6.2]].forEach(([r, z], i) => iso.cyl(34.2, -31.2, z, r, 1.31, st, { n: 22, bias: i * .01 }));
  for (let i = 0; i < 4; i++) { const ph = (t * .12 + i / 4) % 1; iso.sphere(34.2 + ph * 2.5, -31.2 - ph * 1.2, 7.6 + ph * 4, (1.1 + ph * 1.2) * Math.sin(ph * Math.PI), ['#FFFFFF', '#F2EEE6', '#DCD6CB'], { bias: 20 }); }
  iso.cyl(39.2, -31.0, 0, 2.0, 2.6, tri('#C9C3B7'), { n: 22 }); iso.sphere(39.2, -31.0, 2.6, 2.0, tri('#C9C3B7'), { bias: 1 });
  iso.box(36.6, -28.6, 0, 5.2, 2.0, 2.4, tri('#BDB6A8'), { decal: (I) => { for (let i = 0; i < 4; i++) I.face3([[37.1 + i * 1.2, -26.59, 1.0], [37.7 + i * 1.2, -26.59, 1.0], [37.7 + i * 1.2, -26.59, 1.7], [37.1 + i * 1.2, -26.59, 1.7]], tri(COL.glass), { out: [0, 1, 0], both: true }); } });
  // fence + gate (portal monitor)
  for (let x = 31.6; x < 42.4; x += .9) iso.box(x, -26.45, 0, .08, .08, 1.1, tri('#8A8F99'), { bias: -.5 });
  iso.line3([[31.6, -26.4, 1.0], [42.4, -26.4, 1.0]], '#8A8F99', 2);
  iso.box(42.5, -26.6, 0, .35, .35, 2.4, tri('#9AA0AA')); iso.box(44.0, -26.6, 0, .35, .35, 2.4, tri('#9AA0AA')); iso.box(42.5, -26.6, 2.4, 1.85, .35, .35, tri('#9AA0AA'));
  const al = t > K.alarm && t < K.alarm + 3.6, fl = al ? (Math.sin((t - K.alarm) * 14) > 0 ? 1 : 0) : 0;
  iso.keep = al; iso.cyl(43.42, -26.42, 2.75, .2, .3, tri(fl ? COL.danger : '#B9B3A6'), { n: 10 }); iso.keep = false;
  // the worker walks to the gate
  const wk = S(t, 44.6, K.alarm - .05), wx = lerp(43.4, 43.3, wk), wy = lerp(-21.6, -26.0, eio(wk)), step = Math.floor(t * 12) % 2;
  iso.bill(wx, wy, 0, (gg) => W.person(gg, { body: '#7D8794', face: -1, hair: '#3B2A22', arm: al ? 1.2 : .15 + step * .2, lift: step * .03 }), { bias: .2 });
  // his house, a field away
  const hv = S(t, K.houseWas - .2, K.houseWas + .4);
  iso.keep = hv > 0;
  const wall = hv > 0 ? tri(hex(mix(COL.wall, COL.radon, .55 * hv)), .25, .16) : T3.wall, roof = T3.roof;
  iso.box(32.0, -24.4, 0, 2.6, 2.2, 1.8, wall); iso.roof(32.0, -24.4, 1.8, 2.6, 2.2, 1.2, roof, { over: .2 });
  iso.keep = false;
  iso.pop();
}
// ---------------------------------------------------------------- Isotype plate (4 in 10)
const IP = { x: 16.8, y: -20.2, w: 12.2, d: 7.2 };
const VIOLET = [1, 3, 6, 8];
function isoPlate(iso, t) {
  const rise = 1 - eo(S(t, 52.4, 53.3)), out = eo(S(t, 58.3, 59.2)); if (rise >= 1 || out >= 1) return;
  const dz = -rise * 25 - out * 25;
  iso.push(0, 0, dz, 0, 1);
  iso.box(IP.x, IP.y, -.5, IP.w, IP.d, .5, tri('#F6F0E3'), { bias: -5 });
  iso.add(-50 + IP.x + IP.y, () => { const pts = [[IP.x + .3, IP.y + .3], [IP.x + IP.w - .3, IP.y + .3], [IP.x + IP.w - .3, IP.y + IP.d - .3], [IP.x + .3, IP.y + IP.d - .3]].map(q => iso.L(q[0], q[1], .01)); const g = iso.g; g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.strokeStyle = iso.col(COL.ink, .5); g.lineWidth = 1.6; g.setLineDash([7, 6]); g.stroke(); g.restore(); }, 1);
  for (let i = 0; i < 10; i++) {
    const p = back(S(t, 53.75 + i * .12, 54.05 + i * .12), 2.4); if (p <= 0) continue;
    const vi = VIOLET.indexOf(i), v = vi >= 0 ? S(t, K.homes + .3 + vi * .28, K.homes + .5 + vi * .28) : 0;
    const x = IP.x + 1.0 + (i % 5) * 2.2, y = IP.y + 1.0 + Math.floor(i / 5) * 3.0;
    iso.keep = v > 0;
    const wc = v > 0 ? tri(hex(mix(COL.wall, COL.radon, v)), .25, .16) : T3.wall, rc = v > 0 ? tri(hex(mix(COL.roof, '#5B3A8E', v))) : T3.roof;
    iso.push(x + .8, y + .8, 0, 0, p);
    iso.box(-.8, -.8, 0, 1.6, 1.6, 1.2, wc); iso.roof(-.8, -.8, 1.2, 1.6, 1.6, .9, rc, { over: .12 });
    iso.pop(); iso.keep = false;
  }
  iso.pop();
}
// ---------------------------------------------------------------- the street (lots around ours)
const LOTS = (() => { const L = []; let n = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (!i && !j) continue; const h = hash(n * 7.1 + 3); L.push({ ox: i * 17, oy: j * 15, n, pipe: [1, 4, 6, 9, 11, 14, 17, 19, 22].includes(n), w: 6 + hash(n * 2.3) * 2.5, d: 5 + hash(n * 4.1) * 1.8, hgt: 2.6 + hash(n * 5.5) * 1.6, wallC: [COL.wall, '#E9DCC6', '#D9CDB4', '#EFE3C8'][n % 4], roofC: ['#4E6378', '#5A6E82', '#46596C', '#566A7C'][n % 4], ring: Math.max(Math.abs(i), Math.abs(j)) }); n++; } return L; })();
const PIPE_ORDER = LOTS.filter(l => l.pipe).sort((a, b) => (a.ox - a.oy) - (b.ox - b.oy));
function streetLot(iso, l, t) {
  const up = eo(S(t, 108.4 + l.ring * .35 + hash(l.n) * .4, 109.6 + l.ring * .45 + hash(l.n) * .4)), down = eo(S(t, 115.2 + hash(l.n) * .4, 116.6 + hash(l.n) * .4));
  const dz = -(1 - up) * 45 - down * 45; if (up <= 0 || down >= 1) return;
  W.lotBoard(iso, { ox: l.ox, oy: l.oy, oz: dz, house: false, dep: l.ox + l.oy, plain: true });
  const x = l.ox + 4 - l.w / 2 + 1, y = l.oy + 3 - l.d / 2 + 1;
  iso.box(x, y, dz, l.w, l.d, l.hgt, tri(l.wallC, .25, .16), { decal: (I) => { I.face3([[x + l.w / 2 - .5, y + l.d + .01, dz + .1], [x + l.w / 2 + .5, y + l.d + .01, dz + .1], [x + l.w / 2 + .5, y + l.d + .01, dz + 2.1], [x + l.w / 2 - .5, y + l.d + .01, dz + 2.1]], tri('#4E6378', .1, .2), { out: [0, 1, 0], both: true }); } });
  iso.roof(x, y, dz + l.hgt, l.w, l.d, 2.4, tri(l.roofC), { over: .35 });
  W.tree(iso, l.ox - 1.5, l.oy - 1.5, .9, dz);
  if (l.pipe) { // exterior radon pipe on the +x wall, past the eave
    const lit = S(t, pipeLitT(l), pipeLitT(l) + .25);
    iso.keep = true; iso.cyl(x + l.w + .42, y + l.d * .7, dz, .4, l.hgt + 3.2, T3.pvc, { n: 12, bias: 1 }); iso.box(x + l.w + .02, y + l.d * .7 - .45, dz + 1.0, .6, .9, .9, tri('#8A8F99'), { bias: 1.1 }); iso.keep = false;
    if (lit > 0) iso.add(6e3, () => { const [sx, sy] = iso.P(x + l.w + .3, y + l.d * .7, dz + l.hgt + 1.6); ring(iso.g, sx, sy, iso.cam.k * 2.0 + 10, lit * (1 - S(t, 116, 116.6)), t, null, { color: COL.ink }); }, 3);
  }
}
const pipeLitT = l => 109.15 + .32 * (PIPE_ORDER.indexOf(l) + 1);

// ---------------------------------------------------------------- overlays: titles, pins, insets, subtitles
const FONT = 'Jost';
function title(g, s, y, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, a * 1.5);
  const size = o.size || 66, font = `${o.w || 600} ${size}px ${FONT}`;
  g.font = font; g.letterSpacing = (o.track ?? size * .12) + 'px'; const w = g.measureText(s).width;
  g.beginPath(); g.rect(SW / 2 - w / 2 - 20, y - size * 1.2, (w + 40) * ss(a), size * 1.8); g.clip();
  haloText(g, s, SW / 2, y, { font, align: 'center', track: o.track ?? size * .12, color: o.color || COL.ink, hw: o.hw || 10, haloColor: 'rgba(242,237,226,.95)' });
  g.restore();
}
function subtitle(g, text, a, fade) {
  if (a <= 0 || fade <= 0) return;
  g.save(); g.font = `500 44px ${FONT}`; const w0 = g.measureText(text).width, pad = 28, icon = 48, w = w0 + pad * 2 + icon, h = 82, x = SW / 2 - w / 2, y = SUB_Y - h / 2;
  g.globalAlpha = ss(fade); g.translate(0, (1 - ss(fade)) * 8);
  const bw = eo(seg(a, 0, .35));
  g.beginPath(); g.roundRect(x, y, w, h, 10); g.fillStyle = 'rgba(251,247,238,.97)'; g.fill();
  g.save(); g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * bw, h + 8); g.clip(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.strokeStyle = COL.ink; g.lineWidth = 2.2; g.stroke(); g.restore();
  const ix = x + pad + 14, iy = y + h / 2 + 2, s = 14, P = (u, v, z) => [ix + (u - v) * C30 * s, iy + ((u + v) * .5 - z) * s];
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
  f([[-.5, .5, -.5], [.5, .5, -.5], [.5, .5, .5], [-.5, .5, .5]], T3.radon[1]); f([[.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5], [.5, -.5, .5]], T3.radon[2]); f([[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]], T3.radon[0]);
  g.save(); g.beginPath(); g.rect(x + pad + icon - 6, y, (w0 + 12) * ss(seg(a, .15, .6)), h); g.clip();
  g.fillStyle = COL.ink; g.textBaseline = 'middle'; g.fillText(text, x + pad + icon, y + h / 2 + 2); g.restore();
  g.restore();
}
function crossedIcon(g, x, y, s, kind, a) {
  if (a <= 0) return; g.save(); g.translate(x, y); g.scale(back(a, 2), back(a, 2));
  g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fillStyle = COL.paper; g.fill(); g.strokeStyle = COL.ink; g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = COL.ink; g.lineWidth = 3;
  if (kind === 'eye') { g.beginPath(); g.moveTo(-s * .6, 0); g.quadraticCurveTo(0, -s * .55, s * .6, 0); g.quadraticCurveTo(0, s * .55, -s * .6, 0); g.stroke(); g.beginPath(); g.arc(0, 0, s * .18, 0, TAU); g.fillStyle = COL.ink; g.fill(); }
  else { g.beginPath(); g.moveTo(-s * .05, -s * .55); g.quadraticCurveTo(s * .2, 0, s * .3, s * .25); g.quadraticCurveTo(0, s * .45, -s * .3, s * .25); g.stroke(); }
  g.strokeStyle = COL.danger; g.lineWidth = 5; g.beginPath(); g.moveTo(-s * .72, s * .72); g.lineTo(s * .72, -s * .72); g.stroke();
  g.restore();
}
function lungsIn(g, cx, cy, R, t) {
  g.fillStyle = '#F6EFE3'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const L = tri('#D99A9A');
  const lobe = (sx) => { g.save(); g.translate(cx + sx * R * .3, cy + R * .1); g.beginPath(); g.ellipse(0, 0, R * .26, R * .48, sx * .12, 0, TAU); g.fillStyle = L[1]; g.fill(); g.save(); g.clip(); g.beginPath(); g.ellipse(sx * R * .12, R * .1, R * .2, R * .5, 0, 0, TAU); g.fillStyle = L[2]; g.fill(); g.beginPath(); g.ellipse(-sx * R * .06, -R * .18, R * .16, R * .2, 0, 0, TAU); g.fillStyle = L[0]; g.fill(); g.restore(); g.restore(); };
  g.strokeStyle = '#C98484'; g.lineWidth = R * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy - R * .62); g.lineTo(cx, cy - R * .2); g.lineTo(cx - R * .2, cy); g.moveTo(cx, cy - R * .2); g.lineTo(cx + R * .2, cy); g.stroke();
  lobe(-1); lobe(1);
  // breathing: violet specks drift in and stick
  for (let i = 0; i < 16; i++) {
    const t0 = K.breathe + .4 + i * .2, a = S(t, t0, t0 + .7); if (a <= 0) continue;
    const sx = (i % 2 ? 1 : -1), tx = cx + sx * R * (.18 + hash(i * 3.1) * .22), ty = cy + R * (-.2 + hash(i * 5.7) * .6);
    const x = lerp(cx, tx, eo(a)), y = lerp(cy - R * .9, ty, eo(a));
    g.beginPath(); g.arc(x, y, R * .045, 0, TAU); g.fillStyle = COL.radon; g.fill();
  }
}
function manoIn(g, cx, cy, R, t) {
  g.fillStyle = '#F6EFE3'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const u = ss(S(t, K.uneven - .2, K.uneven + .5)), dh = u * R * .32;
  // the pipe behind, the U-tube on a white board, scale ticks
  g.fillStyle = T3.pvc[1]; g.fillRect(cx - R * .95, cy - R, R * .5, 2 * R); g.fillStyle = T3.pvc[2]; g.fillRect(cx - R * .55, cy - R, R * .1, 2 * R);
  g.fillStyle = '#FFFFFF'; g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.roundRect(cx - R * .3, cy - R * .78, R * .9, R * 1.5, 8); g.fill(); g.stroke();
  for (let i = 0; i < 9; i++) { const y = cy - R * .55 + i * R * .12; g.beginPath(); g.moveTo(cx + R * .12, y); g.lineTo(cx + R * .2 + (i % 2 ? 0 : R * .05), y); g.stroke(); }
  const lx = cx - R * .05, rx = cx + R * .42, top = cy - R * .65, bot = cy + R * .48, tw2 = R * .1;
  g.lineWidth = 3; g.beginPath(); g.moveTo(lx - tw2 / 2, top); g.lineTo(lx - tw2 / 2, bot); g.arc((lx + rx) / 2, bot, (rx - lx) / 2 + tw2 / 2, Math.PI, 0, true); g.lineTo(rx + tw2 / 2, top); g.stroke();
  g.beginPath(); g.moveTo(lx + tw2 / 2, top); g.lineTo(lx + tw2 / 2, bot); g.arc((lx + rx) / 2, bot, (rx - lx) / 2 - tw2 / 2, Math.PI, 0, true); g.lineTo(rx - tw2 / 2, top); g.stroke();
  const lvl = cy - R * .05, ll = lvl + dh, rl = lvl - dh;
  g.fillStyle = COL.danger; g.fillRect(lx - tw2 / 2 + 2, ll, tw2 - 4, bot - ll); g.fillRect(rx - tw2 / 2 + 2, rl, tw2 - 4, bot - rl);
  g.beginPath(); g.arc((lx + rx) / 2, bot, (rx - lx) / 2, Math.PI, 0, true); g.strokeStyle = COL.danger; g.lineWidth = tw2 - 4; g.stroke();
}
function legendPin(iso, t, p, o, t0) { const a = S(t, t0, t0 + .9); if (a > 0) pin(iso, p[0], p[1], p[2], { ts: 30, ns: 52, ...o, a }); }
const PINS = (t) => {
  const L = [];
  // [id, text, anchor(t), opts, t0, t1, keepWhenCam?]
  L.push(['uran', 'URANIUM', [7.4, W.B.y1 + .02, -6.5], { dir: 1, up: 170, len: 60, dot: COL.uranium }, K.uranium - .4, K.gas + .2]);
  L.push(['radon', 'RADON GAS', null, { dir: 1, up: 170, len: 60, dot: COL.radon }, K.gas, 16.9]);
  L.push(['alarm', 'RADIATION ALARM', [43.4, -26.4, 3.0], { dir: -1, up: 140, len: 60, dot: COL.danger }, K.alarm, 52.3]);
  L.push(['hishouse', 'HIS HOUSE', [33.3, -23.3, 2.6], { dir: 1, up: 150, len: 60, dot: COL.radon }, K.houseWas - .3, 53.2]);
  L.push(['test', 'RADON TEST', [W.KIT.x, W.KIT.y, H.slab + .3], { dir: 1, up: -190, len: 60, unit: 'pCi/L' }, K.kit + .5, 66.1]);
  L.push(['suction', 'SUCTION POINT', [SP.x, SP.y, H.slab - .4], { dir: -1, up: 300, len: 70 }, K.floor + .1, 83.0]);
  L.push(['fan', 'RADON FAN', [SP.x, SP.yb, FAN.z + .4], { dir: 1, up: 200, len: 70 }, 89.7, 94.5]);
  // final legend
  L.push(['f_sp', 'SUCTION POINT', [SP.x, SP.y, H.slab - .4], { dir: -1, up: -170, len: 50 }, K.congrats + .2, 999]);
  L.push(['f_fan', 'RADON FAN', [SP.x, SP.yb, FAN.z + .4], { dir: -1, up: 120, len: 50 }, K.congrats + .7, 999]);
  L.push(['f_mano', 'MANOMETER', [SP.x, SP.y, MANO_Z], { dir: -1, up: 90, len: 50 }, K.congrats + 1.2, 999]);
  L.push(['f_lid', 'SEALED SUMP', [W.SUMP.x, W.SUMP.y, H.slab + .2], { dir: 1, up: -110, len: 40 }, K.lid + .1, 999]);
  L.push(['f_test', 'TEST EVERY 2 YEARS', [W.KIT.x, W.KIT.y, H.slab + .3], { dir: 1, up: -250, len: 40 }, K.years - .2, 999]);
  L.push(['f_exh', 'ABOVE THE ROOF', [SP.x, SP.yb, 7.45], { dir: 1, up: 70, len: 50 }, K.congrats + 1.7, 999]);
  return L;
};
function pinAnchor(id, t) { if (id === 'radon') { const b = T1(t); return b ? [b.x, b.y, b.z] : null; } return null; }

// ---------------------------------------------------------------- render
export function render(g, t, Q = new URLSearchParams()) {
  const iso = new Iso(g, SW, SH);
  const c = camAt(t); setCam(iso, c);
  background(g, iso);
  const k = iso.cam.k;
  // focus + context: radon is the subject (dive), the white pipes (street)
  const desat = t > K.gas - .2 && t < 17.0 ? ss(S(t, K.gas - .2, K.gas + .4)) * (1 - S(t, 16.6, 17.0)) * .85
    : t > 109.0 && t < 116.4 ? ss(S(t, 109.0, 109.6)) * (1 - S(t, 115.6, 116.4)) * .6
    : t > K.plant && t < 52.8 ? ss(S(t, K.plant, K.plant + .6)) * .75 : 0;
  // the street (lots sorted back to front; ours drawn in its turn)
  const street = t > 108.2 && t < 117.0;
  if (street) {
    const all = [...LOTS.map(l => ({ l, d: l.ox + l.oy })), { l: null, d: 0 }].sort((a, b) => a.d - b.d);
    for (const it of all) { iso.desat = desat; if (it.l) streetLot(iso, it.l, t); else drawMain(iso, t); iso.flush(); }
  } else {
    iso.desat = desat;
    if (t > 40.5 && t < 53.6) plantBoard(iso, t);
    if (t > 52.0 && t < 59.5) isoPlate(iso, t);
    if (!(t > 43.8 && t < 58.4)) drawMain(iso, t);
    iso.flush();
  }
  iso.desat = 0;
  overlays(g, iso, t);
  // logo card
  if (t >= K.logo - .5) logoCard(g, t);
  const cap = CAPS.find(s => t >= s.t0 && t < s.t1 + .25);
  if (cap && !Q.has('nosub') && t < K.logo - .2) subtitle(g, cap.text, seg(t, cap.t0, cap.t0 + .45), 1 - seg(t, cap.t1, cap.t1 + .25));
}
function overlays(g, iso, t) {
  // tracking rings
  const t1 = T1(t); if (t1 && t < 16.9) { const [x, y] = iso.P(t1.x, t1.y, t1.z); ring(g, x, y, iso.cam.k * .75 + 12, S(t, K.gas, K.gas + .5), t); }
  const t2 = T2(t); if (t2 && t2.r > .05) { const [x, y] = iso.P(t2.x, t2.y, t2.z); ring(g, x, y, iso.cam.k * .75 + 12, S(t, K.outside - .2, K.outside + .3) * (t2.r / .3), t); }
  const t3 = T3b(t); if (t3 && t3.r > .05) { const [x, y] = iso.P(t3.x, t3.y, t3.z); ring(g, x, y, iso.cam.k * .75 + 12, S(t, K.sucks, K.sucks + .4) * (t3.r / .3), t); }
  // wind lines when the bubbles blow away
  const wind = (t0, x0, y0, z0) => { const a = S(t, t0, t0 + 1.2); if (a <= 0 || a >= 1) return; g.save(); g.strokeStyle = COL.ink; g.lineWidth = 2.2; g.lineCap = 'round'; g.globalAlpha = Math.sin(a * Math.PI) * .7; for (let i = 0; i < 3; i++) { const [sx, sy] = iso.P(x0 + i * .3, y0 - i * .2, z0 + i * .55); const L = iso.cam.k * 1.6, o = a * iso.cam.k * 2.2; g.beginPath(); g.moveTo(sx + o - L, sy - o * .25); g.quadraticCurveTo(sx + o - L * .4, sy - o * .25 - 8, sx + o, sy - o * .25); g.stroke(); } g.restore(); };
  wind(K.blows - .1, .8, 9.6, 1.0); wind(K.wind - .3, SP.x + .5, SP.yb - .3, 7.8);
  // section labels
  for (const [id, text, anc, o, t0, t1] of PINS(t)) {
    if (t < t0 || t > t1) continue;
    const p = anc || pinAnchor(id, t); if (!p) continue;
    const fade = 1 - S(t, t1 - .3, t1);
    const extra = {};
    if (id === 'test') { const v = meterVal(t); extra.num = v.toFixed(1); extra.dot = v >= 4 ? COL.danger : COL.ink; }
    if (id === 'radon') extra.icons = (gg, x, y, dir) => { crossedIcon(gg, x + 34, y + 36, 30, 'eye', S(t, K.see - .1, K.see + .3)); crossedIcon(gg, x + 112, y + 36, 30, 'nose', S(t, K.smell - .1, K.smell + .3)); };
    pin(iso, p[0], p[1], p[2], { title: text, ts: 32, ns: 56, ...o, ...extra, a: S(t, t0, t0 + .9), fade });
  }
  // see/smell icons need the pin text first: radon pin starts at K.radon, but icons at see/smell: show them on their own before
  // titles
  const T = (s, y, t0, t1, o = {}) => { if (t >= t0 && t < t1) title(g, s, y, { ...o, a: S(t, t0, t0 + .5) * (1 - S(t, t1 - .3, t1)) }); };
  T('STACK EFFECT', 250, K.stack - .1, 34.5);
  if (t > K.number - .1 && t < 42.1) { T('#1', 250, K.number - .1, 42.1, { size: 130, w: 400, track: 6 }); T('CAUSE OF LUNG CANCER', 335, K.number + .15, 42.1, { size: 46 }); T('IN NON-SMOKERS', 395, K.number + .35, 42.1, { size: 46 }); }
  T('1984', 250, K.y1984 - .1, 49.7, { size: 130, w: 400, track: 8 }); T('PENNSYLVANIA', 330, K.y1984 + .3, 49.7, { size: 42 });
  T('4 IN 10', 250, K.four - .1, 58.6, { size: 130, w: 400, track: 6 }); T('PA HOMES TESTED', 330, K.homes - .2, 58.6, { size: 42 }); T('OVER THE 4 pCi/L LIMIT', 388, K.homes, 58.6, { size: 42, track: 4 });
  T('UP TO 99%', 250, 104.9, 109.0, { size: 110, w: 400, track: 6, color: COL.safe }); T('LESS RADON', 330, 105.1, 109.0, { size: 42 });
  T('A CHIMNEY', 250, K.chimney - .1, 118.4, { size: 74 }); T('FOR THE GROUND', 330, K.chimney + .1, 118.4, { size: 54 });
  T('RADON MITIGATION', 230, K.system - 1.0, K.logo + .3, { size: 58 }); T('SYSTEM', 300, K.system - .7, K.logo + .3, { size: 58 });
  // insets
  if (t > K.breathe - .3 && t < 42.1) {
    const him = coupleAt(t)[0]; const [ax, ay] = iso.P(him.x, him.y, him.z + 1.25);
    inset(iso, ax, ay, 700, 640, 165, S(t, K.breathe - .3, K.breathe + .6) * (1 - S(t, 41.7, 42.1)), (gg, cx, cy, R) => lungsIn(gg, cx, cy, R, t));
  }
  if (t > K.utube - .5 && t < 103.9) {
    const [ax, ay] = iso.P(SP.x + .2, SP.y + .2, MANO_Z);
    inset(iso, ax, ay, 790, 520, 185, S(t, K.utube - .5, K.utube + .4) * (1 - S(t, 103.5, 103.9)), (gg, cx, cy, R) => manoIn(gg, cx, cy, R, t));
    const ma = S(t, K.uneven, K.uneven + .4) * (1 - S(t, 103.5, 103.9)); if (ma > 0) { g.save(); g.globalAlpha = ma; haloText(g, 'MANOMETER', 790, 765, { font: `600 40px ${FONT}`, align: 'center', track: 4.8, hw: 10, haloColor: 'rgba(242,237,226,.95)' }); g.restore(); }
  }
  // calendar chip at "every two years"
}
function logoCard(g, t) {
  const a = eo(S(t, K.logo - .5, K.logo + .25));
  g.save(); g.fillStyle = `rgba(242,237,226,${.92 * a})`; g.fillRect(0, 0, SW, SH);
  const cw = 640, ch = cw * 1540 / 1116, x0 = SW / 2 - cw / 2, y0 = 820 - ch / 2 + (1 - a) * 120;
  g.globalAlpha = a;
  g.fillStyle = 'rgba(46,37,34,.16)'; g.beginPath(); g.roundRect(x0 + 10, y0 + 14, cw + 40, ch + 40, 16); g.fill();
  g.fillStyle = COL.paper; g.beginPath(); g.roundRect(x0 - 20, y0 - 20, cw + 40, ch + 40, 16); g.fill(); g.strokeStyle = COL.ink; g.lineWidth = 2.5; g.stroke();
  g.save(); g.beginPath(); g.roundRect(x0, y0, cw, ch, 10); g.clip(); g.drawImage(LOGO, 0, 220, 1116, 1540, x0, y0, cw, ch); g.restore();
  g.restore();
}
// ---------------------------------------------------------------- readcheck + sound
export function texts(t) {
  const T = [], add = (id, s, b, pass) => T.push({ id, text: s, x0: b[0], y0: b[1], x1: b[2], y1: b[3], ...(pass ? { pass: true } : {}) });
  const ttl = (id, s, y, t0, t1, size = 66, w = 600) => { if (t >= t0 + .5 && t < t1 - .3) { const wd = tw(s, `${w} ${size}px Jost`) + s.length * size * .12; add(id, s, [SW / 2 - wd / 2, y - size, SW / 2 + wd / 2, y + size * .3]); } };
  ttl('stack', 'STACK EFFECT', 250, K.stack - .1, 34.5);
  ttl('n1', '#1 CAUSE OF LUNG CANCER', 335, K.number + .15, 42.1, 46); ttl('n1b', 'IN NON-SMOKERS', 395, K.number + .35, 42.1, 46);
  ttl('y84', '1984 PENNSYLVANIA', 330, K.y1984 + .3, 49.7, 42);
  ttl('4in10', '4 IN 10 PA HOMES TESTED', 330, K.homes - .2, 58.6, 42);
  ttl('limit', 'OVER THE 4 pCi/L LIMIT', 388, K.homes, 58.6, 42);
  ttl('p99', 'UP TO 99% LESS RADON', 330, 105.1, 109.0, 42);
  ttl('chim', 'A CHIMNEY FOR THE GROUND', 330, K.chimney + .1, 118.4, 54);
  ttl('rms', 'RADON MITIGATION SYSTEM', 300, K.system - .7, K.logo + .3, 58);
  if (t > K.uneven + .4 && t < 103.5) add('mano', 'MANOMETER', [640, 728, 940, 778]);
  // pins: approximate boxes from the projected anchor
  const iso = new Iso(null, SW, SH); setCam(iso, camAt(t));
  for (const [id, text, anc, o, t0, t1] of PINS(t)) {
    if (t < t0 + .9 || t > t1 - .3) continue;
    const p = anc || pinAnchor(id, t); if (!p) continue;
    const [ax, ay] = iso.P(...p), up = o.up ?? 130, dir = o.dir ?? 1, len = o.len ?? 60, tx = ax + dir * (len + 12), ty = ay - up;
    const w = tw(text, '600 32px Jost') + text.length * 3.5, x0 = dir > 0 ? tx : tx - w;
    const pass = (id.startsWith('f_') && t > K.logo) || id === 'hishouse';
    if (x0 > -50 && x0 + w < SW + 50 && ty > 0 && ty < SH) add(id, text, [Math.max(0, x0), ty - 34, Math.min(SW, x0 + w), ty + (o.unit ? 60 : 6)], pass);
  }
  if (t > K.logo + .3) add('logo', 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', [200, 340, 880, 1300], true);
  return T;
}
export function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  ev(.30, 'slab'); [1.5, 2.0, 2.5, 3.0].forEach((x, i) => ev(x, 'knock', { i })); ev(K.roof, 'roof');
  ev(5.6, 'whoosh', { g: .5 }); ev(K.uranium - .1, 'geiger', { d: 3.0 }); ev(K.gas, 'blip', { g: 1 }); ev(K.radon - .1, 'pin');
  ev(K.outside - .2, 'blip', { g: .8 }); ev(K.blows - .1, 'wind', { d: 1.3 });
  ev(20.0, 'cut'); ev(20.35, 'slide'); ev(K.warm - .3, 'air', { d: 1.4 }); ev(K.top - .2, 'puff'); ev(K.ground - .2, 'suck', { d: 1.0 });
  [K.crack, K.crack + .35, K.pipegap, K.pipegap + .4, K.sump, K.sump + .45].forEach(x => ev(x, 'blip', { g: .55 }));
  ev(K.breathe - .1, 'inhale'); for (let i = 0; i < 6; i++) ev(K.breathe + .9 + i * .45, 'tick', { g: .5 });
  ev(K.alarm, 'alarm', { d: 3.0 }); ev(50.0, 'swish', { g: .5 }); ev(K.houseWas, 'blip', { g: .8 });
  ev(K.kit - .05, 'tap'); ev(K.days - .8, 'count', { d: K.high + .2 - (K.days - .8) }); ev(K.high + .15, 'buzz'); ev(K.fix - .05, 'hop');
  ev(K.seal - .3, 'caulk', { d: .8 }); ev(K.gasB, 'blip', { g: .8 }); ev(K.block - .25, 'caulk', { d: .7 }); ev(K.next, 'blip', { g: .8 });
  ev(K.way - .3, 'cut'); ev(K.pipeIn - .5, 'drill', { d: K.hole - K.pipeIn + .5 }); ev(K.floor - .05, 'thunk');
  ev(K.alone, 'blip', { g: .35 }); ev(K.fan - .75, 'pipe', { d: .7 }); ev(K.fan, 'fanland'); ev(K.fan + .25, 'fanon', { d: 104.5 - K.fan }); ev(K.sucks, 'rush', { d: 1.6 });
  ev(K.aboveRoof - 1.4, 'pipe', { d: 1.3 }); ev(K.aboveRoof, 'puff'); ev(K.wind - .3, 'wind', { d: 1.3 });
  ev(K.uneven - .2, 'slosh');
  for (let i = 0; i < 14; i++) ev(104.0 + i * .17, 'popb', { g: .45 });
  ev(108.2, 'whoosh', { g: .8, d: 3.0 }); ev(115.4, 'whoosh', { g: .5 });
  ev(K.lid - .02, 'clunk'); ev(K.years - .2, 'flip');
  [K.congrats + .2, K.congrats + .7, K.congrats + 1.2, K.congrats + 1.7].forEach(x => ev(x, 'pin', { g: .5 }));
  ev(K.logo - .45, 'swish', { g: .6 });
  // the pins and titles that land on a beat
  ev(K.suction - .1, 'pin'); ev(K.fanPin - .1, 'pin'); ev(K.stack - .1, 'pin'); ev(K.testPin - .6, 'pin');
  return E.sort((a, b) => a.t - b.t);
}
