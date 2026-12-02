// The radon world: one floating lot (house + soil strata), the plant board (1984), the Isotype plate and the street of lots.
// World: x → screen down-right, y → screen down-left, z → up. The lot's near faces (x = 11, y = 9) are the section.
import { TAU, clamp, lerp, seg, ss, eo, back, hash, tri, mix, hex, rgb, css, PAL, hatch } from './engine.js';

export const COL = {
  bg: '#F2EDE2', ink: '#2A2433', paper: '#FBF7EE',
  radon: '#8A5BD0', uranium: '#C7CF55', top: '#8E6444', clay: '#B98A5E', rock: '#7A8593', grass: '#8DB36A',
  concrete: '#B8B1A5', wall: '#E6D7B4', roof: '#4E6378', wood: '#C79A63', warm: '#E7874B', pvc: '#F3F2EC',
  safe: '#2E9C86', danger: '#D9483B', him: '#3F6EA6', her: '#E0AE3A', glass: '#BFD3DC', sofa: '#8C7B6B', metal: '#5E6670',
  insul: '#E8D89E', trunk: '#7A5A3E', tree: '#6E9A52',
};
export const T3 = {};
for (const [k, v] of Object.entries(COL)) T3[k] = tri(v);
T3.wall = tri(COL.wall, .25, .16); T3.pvc = [COL.pvc, '#E2E0D6', '#C9C6BA'];

// ---------- the lot ----------
export const B = { x0: -3, x1: 11, y0: -3, y1: 9, zb: -8 };
export const H = { x0: 3, x1: 11, y0: 3, y1: 9, slab: -2.6, slabB: -2.95, deck: 0, deckT: .3, attic: 3.3, atticT: 3.55, ridge: 6.35, wt: .3, ft: .35, ov: .45 };
export const STRATA = [[0, -1.0, COL.top], [-1.0, -3.8, COL.clay], [-3.8, B.zb, COL.rock]];
// entry points (near the y = 9 section so they read) and the system
export const CRACKS = [ // slab cracks: polylines on the slab top (x, y)
  [[7.6, 9.0], [7.45, 8.4], [7.7, 7.8], [7.5, 7.1], [7.65, 6.5]],
  [[9.0, 9.0], [8.8, 8.5], [9.05, 8.0], [8.85, 7.5]],
  [[5.9, 9.0], [6.1, 8.55], [5.85, 8.1], [6.05, 7.6]],
];
export const WPIPE = { x: 9.95, y: 8.35 };          // water line through the slab (the "pipe gap")
export const SUMP = { x: 10.1, y: 4.7, r: .55, d: 1.1 };
export const SP = { x: 6.0, y: 8.35, r: .22, yb: 5.0, zr: 4.0 };   // suction point / radon pipe axis; elbow at zr, run to yb, up through the back slope
export const FAN = { z: 4.15, r: .42, h: .7 };
export const ACUT = 5.4;
export const CHIM = { x: 9.1, y: 3.8 };                              // the attic floor is cut back to y = ACUT (stepped section)
export const MANO = { z: 1.55 };                    // manometer on the pipe, in the living room
export const KIT = { x: 8.4, y: 7.3 };
export const SOFA = { x: 8.0, y: 7.2 };
export const STAIR = { x: 9.3, y: 3.3 };

const face = (iso, pts, c) => iso.poly(pts.map(p => iso.P(p[0], p[1], p[2])), c);
// strata band on the y = Y plane between x0..x1 and on the x = X plane between y0..y1
export function bandY(iso, Y, x0, x1, z0, z1, c) { face(iso, [[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]], tri(c)[1]); }
export function bandX(iso, X, y0, y1, z0, z1, c) { face(iso, [[X, y0, z1], [X, y1, z1], [X, y1, z0], [X, y0, z0]], tri(c)[2]); }

export function lotBoard(iso, o = {}) {
  const g = iso.g, ox = o.ox || 0, oy = o.oy || 0, oz = o.oz || 0, house = o.house !== false;
  const X0 = B.x0 + ox, X1 = B.x1 + ox, Y0 = B.y0 + oy, Y1 = B.y1 + oy, ZB = B.zb + oz;
  iso.add(-1e6 + (o.dep || 0), () => {
    // soft shadow
    const c = [[X0, Y0, ZB], [X1, Y0, ZB], [X1, Y1, ZB], [X0, Y1, ZB]].map(p => iso.P(p[0] + 1.2, p[1] + 1.2, p[2] - 1.5));
    g.save(); g.filter = `blur(${Math.max(2, iso.cam.k * .9)}px)`; iso.poly(c, 'rgba(110,90,70,0.22)'); g.restore();
    const hx0 = H.x0 + ox, hy0 = H.y0 + oy;
    for (const [z1, z0, col] of STRATA) {
      const a = z1 + oz, b = z0 + oz;
      if (house && z0 >= H.slabB) { // above the basement floor: only the yard parts of the faces
        bandY(iso, Y1, X0, hx0, b, a, col); bandX(iso, X1, Y0, hy0, b, a, col);
      } else if (house && z1 > H.slabB) {
        bandY(iso, Y1, X0, hx0, b, a, col); bandX(iso, X1, Y0, hy0, b, a, col);
        bandY(iso, Y1, hx0, X1, b, H.slabB + oz, col); bandX(iso, X1, hy0, Y1, b, H.slabB + oz, col);
      } else { bandY(iso, Y1, X0, X1, b, a, col); bandX(iso, X1, Y0, Y1, b, a, col); }
    }
    // pebbles in the clay and rock
    if (iso.cam.k > 14 && !o.plain) {
      g.save();
      for (let i = 0; i < 70; i++) {
        const onY = i % 2 === 0, u = hash(i * 3.1 + 1), z = -1.3 - hash(i * 7.7) * 6.4 + oz;
        const p = onY ? [lerp(X0 + .3, X1 - .3, u), Y1, z] : [X1, lerp(Y0 + .3, Y1 - .3, u), z];
        if (house && z > H.slabB + oz && (onY ? p[0] > hx0 : p[1] > hy0)) continue;
        const [sx, sy] = iso.P(...p), r = iso.cam.k * (.07 + hash(i * 5.3) * .06);
        g.beginPath(); g.ellipse(sx, sy, r, r * .6, 0, 0, TAU); g.fillStyle = iso.col(z > -3.8 + oz ? '#8E6444' : '#5F6875', .55); g.fill();
      }
      g.restore();
    }
    // grass top (an L around the house)
    const top = house ? [[X0, Y0], [X1, Y0], [X1, hy0], [hx0, hy0], [hx0, Y1], [X0, Y1]] : [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]];
    iso.poly(top.map(p => iso.P(p[0], p[1], oz)), T3.grass[0]);
    // grass lip (thin green band at the top of the faces)
    bandY(iso, Y1, X0, house ? hx0 : X1, oz - .18, oz, COL.grass); bandX(iso, X1, Y0, house ? hy0 : Y1, oz - .18, oz, COL.grass);
  }, 0);
}
export function tree(iso, x, y, s = 1, z = 0) {
  iso.cyl(x, y, z, .16 * s, .9 * s, tri(COL.trunk), { n: 8 });
  iso.cone(x, y, z + .7 * s, .95 * s, 2.3 * s, T3.tree, { n: 10 });
}

// ---------- people (billboards, unit = 1 world unit) ----------
// o: {body, hair, face (1|-1), arm (0 down … π up), arm2, sit, h, lean, tool}
export function person(g, o = {}) {
  const h = o.h || 1.9, Bc = tri(o.body), sk = o.skin || '#C98B62', f = o.face || 1;
  g.save(); g.scale(f, 1); g.translate(0, -(o.lift || 0)); g.rotate(o.lean || 0);
  if (!o.sit) { g.fillStyle = '#3E3442'; g.fillRect(-.15 * h, -.27 * h, .12 * h, .27 * h); g.fillRect(.03 * h, -.27 * h, .12 * h, .27 * h); }
  else { g.fillStyle = '#3E3442'; g.fillRect(-.15 * h, -.36 * h, .3 * h, .12 * h); }
  const by = o.sit ? -.1 * h : 0;
  g.beginPath(); g.moveTo(-.25 * h, -.24 * h + by); g.lineTo(-.16 * h, -.66 * h + by); g.lineTo(.16 * h, -.66 * h + by); g.lineTo(.25 * h, -.24 * h + by); g.closePath(); g.fillStyle = Bc[1]; g.fill();
  g.beginPath(); g.moveTo(.02 * h, -.24 * h + by); g.lineTo(.02 * h, -.66 * h + by); g.lineTo(.16 * h, -.66 * h + by); g.lineTo(.25 * h, -.24 * h + by); g.closePath(); g.fillStyle = Bc[2]; g.fill();
  const armDraw = (side, ang) => {
    const ax = side * .14 * h, ay = -.6 * h + by, al = .36 * h, ex = ax + Math.sin(ang) * al * side, ey = ay + Math.cos(ang) * al;
    g.strokeStyle = Bc[2]; g.lineCap = 'round'; g.lineWidth = .09 * h; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
    g.beginPath(); g.arc(ex, ey, .05 * h, 0, TAU); g.fillStyle = sk; g.fill(); return [ex, ey];
  };
  if (o.arm2 != null) armDraw(-1, o.arm2);
  const hand = armDraw(1, o.arm ?? .15);
  if (o.tool) o.tool(g, hand[0], hand[1], h);
  const hy = -.79 * h + by + (o.nod || 0) * .03 * h;
  g.beginPath(); g.arc(0, hy, .12 * h, 0, TAU); g.fillStyle = sk; g.fill();
  g.beginPath(); g.arc(.05 * h, hy + .02 * h, .1 * h, -1.2, 1.9); g.fillStyle = hex(mix(sk, '#231A2C', .2)); g.fill();
  if (o.hair) { g.beginPath(); g.arc(0, hy - .02 * h, .13 * h, Math.PI * 1.0, TAU); g.fillStyle = o.hair; g.fill(); if (o.long) { g.fillRect(-.13 * h, hy - .02 * h, .07 * h, .2 * h); } }
  g.restore();
}
export function caulkGun(g, ex, ey, h) { g.save(); g.translate(ex, ey); g.rotate(.9); g.fillStyle = '#E4E0D4'; g.fillRect(-.02 * h, -.05 * h, .34 * h, .1 * h); g.fillStyle = COL.danger; g.fillRect(.3 * h, -.03 * h, .08 * h, .06 * h); g.fillStyle = '#3E3442'; g.fillRect(-.06 * h, -.02 * h, .06 * h, .14 * h); g.restore(); }

// ---------- radon bubble ----------
export function bubble(iso, x, y, z, r = .22, o = {}) {
  const pk = iso.keep; iso.keep = true;
  iso.sphere(x, y, z, r, T3.radon, { bias: o.bias ?? .3, layer: o.layer ?? 1, cull: false });
  iso.keep = pk;
}
// small flat triangle arrowhead at the end of a 3D polyline (screen space)
export function arrow3(iso, pts, color, lw = 3, o = {}) {
  iso.line3(pts, color, lw, o);
  const f = () => {
    const g = iso.g, a = iso.L(...pts[pts.length - 2]), b = iso.L(...pts[pts.length - 1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), s = o.head || 12;
    g.save(); g.beginPath(); g.moveTo(b[0] + Math.cos(ang) * s * .6, b[1] + Math.sin(ang) * s * .6); g.lineTo(b[0] + Math.cos(ang + 2.5) * s, b[1] + Math.sin(ang + 2.5) * s); g.lineTo(b[0] + Math.cos(ang - 2.5) * s, b[1] + Math.sin(ang - 2.5) * s); g.closePath();
    g.fillStyle = iso.col(color, o.a ?? 1); g.fill(); g.restore();
  };
  const m = iso.w(...pts[pts.length - 1]); iso.add(o.depth ?? (m[0] + m[1] + m[2] + (o.bias || 0) + .01), f, o.layer ?? 1);
}

// ---------- the house (one composite, drawn floor by floor so the painter never mixes floors) ----------
// st: {open 0..1, basement(iso), living(iso), attic(iso), above(iso), front(iso), grow (build 0..1 per part)}
export function house(iso, st) {
  const o = st.open || 0;
  const { x0, x1, y0, y1, slab, slabB, deckT, attic, atticT, ridge, wt, ft, ov } = H;
  const ym = (y0 + y1) / 2;
  iso.add(1e3, () => {
    const g = iso.g;
    // 1. basement
    iso.sub(() => {
      iso.box(x0, y0, slabB, x1 - x0, y1 - y0, slab - slabB, T3.concrete, { bias: -60, cull: false });
      iso.box(x0, y0, slab, ft, y1 - y0, deckT - slab, T3.concrete, { bias: -50, cull: false });
      iso.box(x0, y0, slab, x1 - x0, ft, deckT - slab, T3.concrete, { bias: -50, cull: false });
      if (st.basement) st.basement(iso);
    });
    // 2. ground floor deck
    iso.boxNow(x0, y0, H.deck, x1 - x0, y1 - y0, deckT, T3.wood);
    // 3. living room
    iso.sub(() => {
      iso.box(x0, y0, deckT, wt, y1 - y0, attic - deckT, T3.wall, { bias: -50, cull: false, decal: (I) => winOn(I, 'x', x0 + wt + .01, 7.6, 1.2, 1.4, 1.0) });
      iso.box(x0, y0, deckT, x1 - x0, wt, attic - deckT, T3.wall, { bias: -50, cull: false, decal: (I) => { winOn(I, 'y', y0 + wt + .01, 6.4, 1.2, 1.4, 1.0); winOn(I, 'y', y0 + wt + .01, 8.6, 1.0, 1.4, 1.0); } });
      if (st.living) st.living(iso);
    });
    // 4. attic floor (insulation) and attic
    iso.boxNow(x0, y0, attic, x1 - x0, ACUT - y0, atticT - attic, T3.insul);
    iso.face3([[x0, y0, atticT], [x0, ym, ridge], [x0, y1, atticT]], T3.wall, { out: [1, 0, 0] });                     // back gable, inside
    iso.face3([[x0, y0, atticT], [x1, y0, atticT], [x1, ym, ridge], [x0, ym, ridge]], tri('#6B5A4A'), { out: [0, 1, 0], both: true }); // underside of the back slope
    iso.sub(() => { if (st.attic) st.attic(iso); });
    // 5. roof back slope + chimney
    iso.face3([[x0 - ov, y0 - ov, atticT - .25], [x1 + ov * (1 - o), y0 - ov, atticT - .25], [x1 + ov * (1 - o), ym, ridge + .08], [x0 - ov, ym, ridge + .08]], T3.roof, { out: [0, -1, 1] });
    iso.boxNow(CHIM.x, CHIM.y, 4.3, .75, .75, 3.0, T3.concrete);
    // 6. hatched section rims (fade in over the end of the cut)
    const hr = ss(seg(o, .6, 1)) * clamp((iso.cam.k - 16) / 10);
    if (hr > 0) {
      g.save(); g.globalAlpha = hr;
      const HY = (xa, xb, za, zb) => hatch(g, [[xa, y1, zb], [xb, y1, zb], [xb, y1, za], [xa, y1, za]].map(p => iso.P(...p)), { sp: 6 });
      const HX = (ya, yb, za, zb) => hatch(g, [[x1, ya, zb], [x1, yb, zb], [x1, yb, za], [x1, ya, za]].map(p => iso.P(...p)), { sp: 6 });
      HY(x0, x1, slabB, slab); HX(y0, y1, slabB, slab);
      HY(x0, x0 + ft, slab, deckT); HX(y0, y0 + ft, slab, deckT);
      HY(x0, x1, H.deck, deckT); HX(y0, y1, H.deck, deckT);
      HY(x0, x0 + wt, deckT, attic); HX(y0, y0 + wt, deckT, attic);
      hatch(g, [[x0, ACUT, atticT], [x1, ACUT, atticT], [x1, ACUT, attic], [x0, ACUT, attic]].map(p => iso.P(...p)), { sp: 6 }); HX(y0, ACUT, attic, atticT);
      hatch(g, [[x1, y0 - ov, atticT - .25], [x1, ym, ridge + .08], [x1, ym, ridge - .22], [x1, y0 - ov + .3, atticT - .55]].map(p => iso.P(...p)), { sp: 6 });
      g.restore();
    }
    if (st.above) st.above(iso);
    // 7. skins: near walls, foundation, gable, near slope; slide out along their normals and fade
    const a = 1 - ss(seg(o, .1, .75)), off = eo(o) * 6;
    if (a > 0) {
      const pa = iso.alpha; iso.alpha = a;
      iso.boxNow(x0, ACUT + off, attic, x1 - x0, y1 - ACUT, atticT - attic, T3.insul);
      iso.boxNow(x1 - ft + off, y0, slabB, ft, y1 - y0, -slabB + deckT, T3.concrete);
      iso.boxNow(x0, y1 - ft + off, slabB, x1 - x0, ft, -slabB + deckT, T3.concrete);
      iso.boxNow(x1 - wt + off, y0, deckT, wt, y1 - y0, atticT - deckT, T3.wall, { decal: (I) => { winOn(I, 'X', x1 + off + .01, 4.6, 1.0, 1.3, 1.0); winOn(I, 'X', x1 + off + .01, 7.4, 1.0, 1.3, 1.0); } });
      iso.boxNow(x0, y1 - wt + off, deckT, x1 - x0, wt, atticT - deckT, T3.wall, { decal: (I) => { winOn(I, 'Y', y1 + off + .01, 4.9, 1.0, 1.3, 1.0); doorOn(I, y1 + off + .01, 7.1); winOn(I, 'Y', y1 + off + .01, 9.4, 1.0, 1.3, 1.0); } });
      iso.face3([[x1 + off, y0, atticT], [x1 + off, ym, ridge], [x1 + off, y1, atticT]], T3.wall, { out: [1, 0, 0] });
      iso.face3([[x0 - ov, ym, ridge + .08], [x1 + ov, ym, ridge + .08], [x1 + ov, y1 + ov, atticT - .25], [x0 - ov, y1 + ov, atticT - .25]].map(p => [p[0] + off * .2, p[1] + off, p[2] + off * .5]), T3.roof, { out: [0, 1, 1] });
      iso.alpha = pa;
    }
    if (st.front) st.front(iso);
  }, 1);
}
// the build (0 → 4.8 s): pit, slab drop, walls rise, floors, roof drop. g: {slabZ, squash, walls 0..1, deck 0..1, roofZ}
export function build(iso, b) {
  const { x0, x1, y0, y1, slab, slabB, deckT, attic, atticT, ridge, wt, ft, ov } = H, ym = (y0 + y1) / 2;
  iso.add(1e3, () => {
    // the pit's back soil faces (seen through the open front)
    for (const [z1, z0, col] of STRATA) { if (z0 >= slabB) {} const a = Math.min(z1, 0), bb = Math.max(z0, slabB); if (a <= bb) continue;
      iso.face3([[x0, y0, a], [x0, y1, a], [x0, y1, bb], [x0, y0, bb]], tri(col), { out: [1, 0, 0], both: true });
      iso.face3([[x0, y0, a], [x1, y0, a], [x1, y0, bb], [x0, y0, bb]], tri(col), { out: [0, 1, 0], both: true }); }
    iso.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => iso.P(p[0], p[1], slabB)), tri(COL.clay)[0]);
    if (b.slabZ != null) { const sq = b.squash || 0; iso.boxNow(x0 - sq * .3, y0 - sq * .3, b.slabZ, x1 - x0 + sq * .6, y1 - y0 + sq * .6, (slab - slabB) * (1 - sq), T3.concrete); }
    const w = b.walls || 0;
    if (w > 0) {
      const top = lerp(slab, atticT, w), fz = Math.min(top, deckT);
      if (fz > slab) { iso.boxNow(x0, y0, slab, ft, y1 - y0, fz - slab, T3.concrete); iso.boxNow(x0, y0, slab, x1 - x0, ft, fz - slab, T3.concrete); }
      if (b.deck > 0) iso.boxNow(x0, y0, H.deck, x1 - x0, y1 - y0, deckT, T3.wood);
      if (top > deckT) { iso.boxNow(x0, y0, deckT, wt, y1 - y0, top - deckT, T3.wall); iso.boxNow(x0, y0, deckT, x1 - x0, wt, top - deckT, T3.wall); }
      if (b.deck2 > 0) iso.boxNow(x0, y0, attic, x1 - x0, y1 - y0, atticT - attic, T3.insul);
      if (fz > slab) { iso.boxNow(x1 - ft, y0, slab, ft, y1 - y0, fz - slab, T3.concrete); iso.boxNow(x0, y1 - ft, slab, x1 - x0, ft, fz - slab, T3.concrete); }
      if (top > deckT) {
        iso.boxNow(x1 - wt, y0, deckT, wt, y1 - y0, top - deckT, T3.wall, { decal: top >= 2.6 ? (I) => { winOn(I, 'X', x1 + .01, 4.6, 1.0, 1.3, 1.0); winOn(I, 'X', x1 + .01, 7.4, 1.0, 1.3, 1.0); } : null });
        iso.boxNow(x0, y1 - wt, deckT, x1 - x0, wt, top - deckT, T3.wall, { decal: top >= 2.6 ? (I) => { winOn(I, 'Y', y1 + .01, 4.9, 1.0, 1.3, 1.0); doorOn(I, y1 + .01, 7.1); winOn(I, 'Y', y1 + .01, 9.4, 1.0, 1.3, 1.0); } : null });
      }
    }
    if (b.roofZ != null) {
      const dz = b.roofZ, sq = b.rsq || 0, rz = (z) => atticT + (z - atticT) * (1 - sq) + dz;
      iso.boxNow(CHIM.x, CHIM.y, 4.3 + dz, .75, .75, 3.0, T3.concrete);
      iso.face3([[x0 - ov, y0 - ov, rz(atticT - .25)], [x1 + ov, y0 - ov, rz(atticT - .25)], [x1 + ov, ym, rz(ridge + .08)], [x0 - ov, ym, rz(ridge + .08)]], T3.roof, { out: [0, -1, 1] });
      iso.face3([[x1, y0, rz(atticT)], [x1, ym, rz(ridge)], [x1, y1, rz(atticT)]], T3.wall, { out: [1, 0, 0] });
      iso.face3([[x0 - ov, ym, rz(ridge + .08)], [x1 + ov, ym, rz(ridge + .08)], [x1 + ov, y1 + ov, rz(atticT - .25)], [x0 - ov, y1 + ov, rz(atticT - .25)]], T3.roof, { out: [0, 1, 1] });
    }
  }, 1);
}
function winOn(I, ax, at, u, w, h, z0) { // window decal on a wall plane: ax 'x' (inside of x-wall), 'y', 'X' (outside face x), 'Y'
  const z1 = z0 + h, P = ax === 'x' || ax === 'X' ? (v, z) => [at, v, z] : (v, z) => [v, at, z];
  const fr = [[u - w / 2, z0], [u + w / 2, z0], [u + w / 2, z1], [u - w / 2, z1]].map(([v, z]) => P(v, z + .3));
  const gl = [[u - w / 2 + .08, z0 + .08], [u + w / 2 - .08, z0 + .08], [u + w / 2 - .08, z1 - .08], [u - w / 2 + .08, z1 - .08]].map(([v, z]) => P(v, z + .3));
  const out = ax === 'x' ? [1, 0, 0] : ax === 'X' ? [1, 0, 0] : [0, 1, 0];
  I.face3(fr, ['#FBF7EE', '#F1EBDD', '#DCD3C2'], { out, both: true }); I.face3(gl, tri(COL.glass), { out, both: true });
  const mid = [P(u, z0 + .3 + .08), P(u, z1 + .3 - .08)].map(p => I.L(...p)); const g = I.g; g.save(); g.strokeStyle = I.col('#FBF7EE'); g.lineWidth = Math.max(1, I.cam.k * .06); g.beginPath(); g.moveTo(...mid[0]); g.lineTo(...mid[1]); g.stroke(); g.restore();
}
function doorOn(I, at, u) { const P = (v, z) => [v, at, z]; I.face3([[u - .5, 0.3], [u + .5, .3], [u + .5, 2.5], [u - .5, 2.5]].map(([v, z]) => P(v, z)), tri('#4E6378', .1, .2), { out: [0, 1, 0], both: true }); }

// ---------- interior furniture ----------
export function livingFurniture(iso, st = {}) {
  const { deckT } = H;
  iso.flat([[5.0, 5.8], [9.6, 5.8], [9.6, 8.8], [5.0, 8.8]], deckT + .01, '#D8C3A0', { depth: -100, layer: 1 });
  iso.box(3.3, 6.4, deckT, .55, 1.7, .75, tri('#A0805E'), { bias: -2 });                                          // TV stand
  iso.box(3.42, 6.55, deckT + .75, .16, 1.4, .9, tri('#2E2A33'), { bias: -1.5 });                                 // TV
  if (st.tvGlow) iso.face3([[3.59, 6.63, deckT + .82], [3.59, 7.87, deckT + .82], [3.59, 7.87, deckT + 1.58], [3.59, 6.63, deckT + 1.58]], ['#9FC4D8', '#9FC4D8', '#9FC4D8'], { out: [1, 0, 0], both: true });
  iso.box(10.3, 5.8, deckT, .4, .4, 1.9, tri('#A0805E'), { bias: -1 }); iso.cone(10.5, 6.0, deckT + 1.75, .45, .55, tri('#F0D9A0'), { n: 10 });
}
export function basementFurniture(iso) {
  const { slab } = H;
  for (let i = 0; i < 6; i++) iso.box(STAIR.x, STAIR.y + .02 + 0, slab + i * .48, 1.4, .95 - 0, .48, tri('#B08860'), { bias: -3 - i * .01 });
  iso.cyl(3.9, 4.0, slab, .45, 1.8, tri('#D7D2C8'), { n: 14 });
  iso.box(3.4, 5.6, slab, .6, 1.8, 1.5, tri('#9C8A72'), { bias: -1 });
}
export function sofaBack(iso) { iso.box(SOFA.x + .5, SOFA.y - 1.15, H.deckT, .45, 2.3, 1.05, tri(COL.sofa), { bias: .2 }); iso.box(SOFA.x - .35, SOFA.y - 1.15, H.deckT, .9, 2.3, .55, tri(COL.sofa)); iso.box(SOFA.x - .35, SOFA.y - 1.35, H.deckT, 1.3, .25, .8, tri(COL.sofa)); iso.box(SOFA.x - .35, SOFA.y + 1.15, H.deckT, 1.3, .25, .8, tri(COL.sofa), { bias: .3 }); }
// the radon pipe, per floor (u = how far it has been built, 0..1 along the whole route)
export function pipeSeg(iso, z0, z1, x = SP.x, y = SP.y) { if (z1 > z0) iso.cyl(x, y, z0, SP.r, z1 - z0, T3.pvc, { n: 14 }); }

// ---------- isotype mini house (screen space, size s) ----------
export function miniHouse(g, x, y, s, wallC, roofC) {
  const C30 = Math.cos(Math.PI / 6), P = (u, v, z) => [x + (u - v) * C30 * s, y + ((u + v) * .5 - z) * s];
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
  const W = tri(wallC, .25, .18), R = tri(roofC);
  f([[-.5, .5, 0], [.5, .5, 0], [.5, .5, .8], [-.5, .5, .8]], W[1]); f([[.5, -.5, 0], [.5, .5, 0], [.5, .5, .8], [.5, -.5, .8]], W[2]);
  f([[.5, -.5, .8], [.5, 0, 1.35], [.5, .5, .8]], W[2]);
  f([[-.6, 0, 1.35], [.6, 0, 1.35], [.6, .6, .74], [-.6, .6, .74]], R[1]);
  f([[-.6, -.6, .74], [.6, -.6, .74], [.6, 0, 1.35], [-.6, 0, 1.35]], R[0]);
}
