// Matthew, drawn for this film: a geometric 1950s homeowner (bean head with the nose in its outline,
// flat-top crew cut, teal sweater over a white collar, navy slacks). Limited animation: the body is a
// held drawing; only arms, hands, brows, eyes and mouth move. Units: feet at (0,0), hair top ≈ -412.
// Also the props of the story: the A-frame house in the Poconos, pines, hills, the FOR SALE sign.
import { PAL, shape, ink, ellipse, spline, xform, move, rect, rrect, TAU, lerp, clamp, reg, text, path, starPts } from './toon.js';
import { drawHand } from './hand.js';

export const SWEATER = '#3FA7A0', SWEATERD = '#257A74', SLACKS = '#3B4766', SLACKSD = '#2A3350';
const UA = 92, FA = 84;

// poses: arm angles a1 (shoulder→elbow) and a2 (elbow→wrist), 0 = right, π/2 = down; hand shapes
export const POSES = {
  rest:  { F: { a1: 1.42, a2: 1.62 }, B: { a1: 1.74, a2: 1.56 }, hF: 'open', hB: 'open' },
  wave:  { F: { a1: -0.55, a2: -1.45 }, B: { a1: 1.74, a2: 1.56 }, hF: 'open', hB: 'open' },
  point: { F: { a1: -0.08, a2: -0.18 }, B: { a1: 1.74, a2: 1.56 }, hF: 'point', hB: 'open' },
  shrug: { F: { a1: 0.55, a2: -0.55 }, B: { a1: 2.6, a2: 3.7 }, hF: 'open', hB: 'open' },
  sad:   { F: { a1: 1.55, a2: 1.62 }, B: { a1: 1.62, a2: 1.58 }, hF: 'open', hB: 'open' },
  hips:  { F: { a1: 0.95, a2: 2.45 }, B: { a1: 2.15, a2: 0.7 }, hF: 'grip', hB: 'grip' },
};
// blend two poses (u 0..1, already eased); hands switch at the midpoint (one in-between)
export function blendPose(a, b, u) {
  const A = POSES[a], B = POSES[b];
  const arm = k => ({ a1: lerp(A[k].a1, B[k].a1, u), a2: lerp(A[k].a2, B[k].a2, u) });
  return { F: arm('F'), B: arm('B'), hF: u < 0.5 ? A.hF : B.hF, hB: u < 0.5 ? A.hB : B.hB };
}

function joints(arm, which) {
  const sh = which === 'F' ? [34, -236] : [-38, -238];
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2 };
}
function sleeve(ctx, J, seed) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 25, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 16, { seed: seed + 1, taper: false, wob: 0.05, color: SWEATER });
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 9, cy = J.ha[1] - Math.sin(a) * 9;
  ink(ctx, [[cx + Math.cos(a + 1.57) * 11, cy + Math.sin(a + 1.57) * 11], [cx - Math.cos(a + 1.57) * 11, cy - Math.sin(a + 1.57) * 11]], 3, { seed: seed + 2, taper: false, color: SWEATERD });
}
function arm(ctx, pose, which, seed) {
  const J = joints(pose[which], which);
  sleeve(ctx, J, seed);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, pose[which === 'F' ? 'hF' : 'hB'], which === 'F' ? -1 : 1, 0.92);
  return J;
}

// the head: one open spline from the back of the skull round to the nose tip (nose inside the outline)
const HEAD = [[-46, -300], [-50, -338], [-38, -378], [-6, -398], [30, -392], [48, -368], [52, -342], [56, -326], [74, -306], [56, -298], [52, -284], [44, -266], [22, -254], [-8, -256], [-34, -268]];
const HAIR = [[-52, -336], [-50, -372], [-40, -404], [-4, -414], [36, -410], [56, -392], [58, -370], [44, -374], [20, -378], [-6, -374], [-24, -362], [-30, -344], [-40, -330]];

// face: 'happy' | 'proud' | 'neutral' | 'worried' | 'sad'
export function drawMatthew(ctx, o) {
  const { x, y, s = 1, pose = blendPose('rest', 'rest', 0), face = 'neutral', blink = 0, droop = 0, seed = 300, shadow = true, bust = false } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (shadow && !bust) { ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(4, 2, 78, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  arm(ctx, pose, 'B', seed + 10);
  if (!bust) {
    // slacks + shoes
    [[[-40, -122], [-3, -122], [-7, -18], [-33, -18]], [[1, -122], [38, -122], [33, -18], [8, -18]]].forEach((L, i) => {
      shape(ctx, L, { fill: SLACKS, line: 3.6, seed: seed + 20 + i, grain: 0.3, breaks: 0.14, shade: i ? [{ pts: [[22, -130], [44, -130], [44, 0], [20, 0]], color: SLACKSD, alpha: 0.7 }] : null });
      const fx = (L[2][0] + L[3][0]) / 2;
      shape(ctx, spline([[fx - 18, -16], [fx + 8, -20], [fx + 30, -8], [fx + 26, 0], [fx - 18, 0]], true, 4), { fill: PAL.ink, line: 0, seed: seed + 24 + i, grain: 0.1 });
    });
  }
  // sweater (held drawing) with a flat shade plane and a white collar
  const torso = spline([[-44, -246], [-14, -254], [14, -254], [40, -246], [44, -200], [40, -150], [38, -118], [-40, -118], [-44, -160], [-48, -206]], true, 4);
  shape(ctx, torso, { fill: SWEATER, line: 4, seed: seed + 30, grain: 0.32, breaks: 0.12, shade: [{ pts: [[12, -260], [60, -260], [60, -110], [18, -110]], color: SWEATERD, alpha: 0.55 }] });
  ink(ctx, [[-36, -132], [36, -132]], 3, { seed: seed + 31, color: SWEATERD, taper: false });
  shape(ctx, rect(-11, -262, 24, 16), { fill: PAL.skin, line: 0, seed: seed + 32, grain: 0 });
  shape(ctx, [[-20, -252], [1, -226], [22, -252], [10, -258], [1, -244], [-8, -258]], { fill: PAL.white, line: 3, seed: seed + 33, grain: 0.1, breaks: 0.1 });
  // head
  ctx.save(); ctx.translate(0, droop); ctx.rotate(droop * 0.004);
  shape(ctx, spline(HEAD, true, 6), { fill: PAL.skin, line: 4, seed: seed + 40, grain: 0.18, breaks: 0.08, shade: [{ pts: [[-60, -420], [-24, -420], [-30, -250], [-60, -250]], color: PAL.skinD, alpha: 0.45 }] });
  shape(ctx, ellipse(-30, -322, 9, 13, 16), { fill: PAL.skinD, line: 3, seed: seed + 41, grain: 0, breaks: 0.2 });
  shape(ctx, spline(HAIR, true, 5), { fill: PAL.hair, line: 3, seed: seed + 42, grain: 0.25, breaks: 0.15 });
  // brows + eyes + mouth
  const B = { happy: [0.12, -0.12], proud: [0.2, -0.2], neutral: [0, 0], worried: [-0.35, 0.35], sad: [-0.45, 0.45] }[face] || [0, 0];
  const brow = (cx, a) => ink(ctx, [[cx - 9 * Math.cos(a), -352 - 9 * Math.sin(a)], [cx + 9 * Math.cos(a), -352 + 9 * Math.sin(a)]], 3.6, { seed: seed + 50 + cx, taper: true });
  brow(10, B[1]); brow(38, B[0]);
  const closed = blink > 0 || face === 'proud';
  for (const ex of [12, 38]) {
    if (closed) ink(ctx, [[ex - 6, -335], [ex, -331], [ex + 6, -335]], 3, { seed: seed + 60 + ex });
    else shape(ctx, ellipse(ex, -336, 3.8, 6, 12), { fill: PAL.ink, line: 0, seed: seed + 60 + ex, grain: 0, off: [0, 0] });
  }
  const M = { happy: [[24, -286], [36, -279], [48, -287]], proud: [[22, -287], [36, -276], [50, -288]], neutral: [[28, -283], [38, -282], [46, -284]],
    worried: [[26, -281], [32, -284], [38, -280], [44, -284]], sad: [[24, -278], [36, -284], [48, -277]] }[face];
  ink(ctx, spline(M, false, 6), 3.4, { seed: seed + 70 });
  if (face === 'happy' || face === 'proud') shape(ctx, ellipse(0, -300, 8, 5, 12), { fill: PAL.coralL, line: 0, seed: seed + 71, grain: 0, alpha: 0.6, off: [0, 0] });
  ctx.restore();
  arm(ctx, pose, 'F', seed + 80);
  ctx.restore();
}

// ---------------------------------------------------------------- props
// A-frame cabin, base centre at (x,y). col = { wall, roof, door }
export function drawHouse(ctx, x, y, s = 1, col = {}, seed = 500) {
  const roof = col.roof || PAL.coral, wall = col.wall || PAL.mustardL, door = col.door || PAL.teal;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(56, -196, 24, 70), { fill: PAL.brown, line: 3.4, seed: seed, grain: 0.3 });                        // chimney
  shape(ctx, [[-136, 0], [0, -236], [136, 0]], { fill: roof, line: 4.4, seed: seed + 1, grain: 0.35, breaks: 0.12, shade: [{ pts: [[0, -240], [140, 0], [0, 0]], color: PAL.coralD, alpha: 0.45 }] });
  shape(ctx, [[-98, 0], [0, -172], [98, 0]], { fill: wall, line: 3.6, seed: seed + 2, grain: 0.3, breaks: 0.1 });
  // glass: three tall panes + a porthole
  for (const [x0, x1] of [[-62, -30], [-14, 14], [30, 62]]) {
    const top = (xx) => -172 * (1 - Math.abs(xx) / 98) + 14;
    shape(ctx, [[x0, -70], [x0, top(Math.abs(x0) > Math.abs(x1) ? x0 : x1) + 10], [x1, top(Math.abs(x1) > Math.abs(x0) ? x1 : x0) + 10], [x1, -70]].map(([a, b]) => [a, Math.max(b, -150)]), { fill: PAL.blueL, line: 3, seed: seed + 3 + x0, grain: 0.1 });
  }
  shape(ctx, ellipse(0, -124, 13, 13, 18), { fill: PAL.mustard, line: 3, seed: seed + 9, grain: 0.1 });
  shape(ctx, rrect(-20, -64, 40, 64, 6), { fill: door, line: 3.4, seed: seed + 10, grain: 0.25 });
  shape(ctx, ellipse(11, -32, 3.5, 3.5, 8), { fill: PAL.mustard, line: 0, seed: seed + 11, grain: 0, off: [0, 0] });
  ink(ctx, [[-150, 2], [150, 2]], 4, { seed: seed + 12, breaks: 0.2 });
  ctx.restore();
}
export function drawPine(ctx, x, y, h, seed = 600, col = PAL.avocadoD) {
  ink(ctx, [[x, y], [x, y - h * 0.25]], Math.max(3, h * 0.05), { seed, color: PAL.brown, taper: false });
  for (let i = 0; i < 3; i++) {
    const w = h * (0.36 - i * 0.07), yb = y - h * (0.18 + i * 0.25), yt = yb - h * 0.42;
    shape(ctx, [[x - w, yb], [x, yt], [x + w, yb]], { fill: col, line: 3, seed: seed + i + 1, grain: 0.3, breaks: 0.15 });
  }
}
// hanging FOR SALE sign on a post, post foot at (x,y)
export function drawSign(ctx, x, y, s = 1, seed = 700, label = 'FOR SALE') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(-6, -170, 12, 170), { fill: PAL.paper, line: 3.4, seed, grain: 0.2 });
  shape(ctx, rect(-6, -168, 112, 11), { fill: PAL.paper, line: 3.2, seed: seed + 1, grain: 0.2 });
  ink(ctx, [[22, -157], [22, -140]], 2.4, { seed: seed + 2, taper: false }); ink(ctx, [[94, -157], [94, -140]], 2.4, { seed: seed + 3, taper: false });
  shape(ctx, rrect(4, -142, 108, 52, 6), { fill: PAL.white, line: 3.6, seed: seed + 4, grain: 0.15 });
  text(ctx, label, 58, -108, { font: '22px Slab', fill: '#D2452C', align: 'center', maxW: 92 });
  ctx.restore();
}
// rolling hills behind the house ("the Poconos"): u 0..1 rise
export function drawHills(ctx, x0, x1, base, u, seed = 800) {
  const rise = (1 - u) * 160;
  const layers = [[PAL.blue, 150, 0.0], [PAL.tealD, 105, 0.33], [PAL.avocado, 70, 0.6]];
  layers.forEach(([c, h, ph], i) => {
    const pts = [[x0, base + 4]];
    for (let k = 0; k <= 24; k++) { const xx = lerp(x0, x1, k / 24); pts.push([xx, base - h * (0.62 + 0.38 * Math.sin(k / 24 * Math.PI * (2.2 + i * 0.7) + ph * 6 + i))]); }
    pts.push([x1, base + 4]);
    shape(ctx, move(pts, 0, rise * (1 + i * 0.25)), { fill: c, line: 0, seed: seed + i, grain: 0.3 });
    ink(ctx, move(pts.slice(1, -1), 0, rise * (1 + i * 0.25)), 3, { seed: seed + 10 + i, breaks: 0.35 });
  });
}
