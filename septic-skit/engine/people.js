// The three characters, rigged in code (modern TV-cartoon look): big readable faces, cel-shaded clothes, round outline.
// Units: feet centre at (0,0), up is -y; an adult is ~600 tall at s = 1 (head ~200). Facing +1 = toward screen-right.
// State (all optional, smooth numbers so shots can tween them):
//   x, y, s, face (+1/-1), turn (head yaw -1..1), tilt (head roll, rad), lean (body roll, rad), bob (px), breathe (0..1 phase)
//   walk (phase, rad; 0 = standing), run (0..1 blend to a sprint pose)
//   armF / armB: { a1, a2 } shoulder→elbow and elbow→wrist angles (0 = forward/out, π/2 = down), hF / hB: 'open' | 'fist' | 'point' | 'thumb' | 'flat'
//   brow (-1 worried .. 0 .. +1 raised), browTilt (+ = angry/inner down, - = sad/inner up), eyes (1 open .. 0 shut), wide (0..1 scared), look [dx, dy] pupils
//   mouth: { open 0..1, wide 0..1, round 0..1, smile -1..1 }, blush 0..1, sweat 0..1
//   shades (suit: 0 = on, 1 = lowered to the nose tip), prop (Realtor 1's whiteboard: { show, a, tap })
import { TAU, clamp, lerp, ell, rrect, xf, move, path, blob, tube, line, spline, shade, tint, INK, OW, OWK, softShadow } from './kit.js';

export const CAST = {
  buyer: { skin: '#F1C6A3', skinD: '#DDA27E', hair: '#6B4226', hairD: '#4E2F1A', top: '#3E7BD8', topD: '#2C5FB0', pants: '#3A5378', pantsD: '#2B3F5C', shoe: '#F4F1EA', shoeD: '#C9C3B6', iris: '#6B4A2E', h: 1 },
  realtor: { skin: '#D9A07A', skinD: '#BF825D', hair: '#2E2228', hairD: '#1D151A', top: '#2F6E5B', topD: '#215444', blouse: '#F6EFE3', pants: '#34363F', pantsD: '#26282F', shoe: '#1E1B22', shoeD: '#0F0E12', iris: '#4A3020', h: .95 },
  suit: { skin: '#C78E66', skinD: '#A9724D', hair: '#262027', hairD: '#17121A', top: '#25282E', topD: '#16181C', pants: '#25282E', pantsD: '#16181C', shoe: '#1A1A1E', shoeD: '#0E0E10', iris: '#3B2A1E', h: 1.04 },
};
const UA = 96, FA = 88;                                         // upper arm, forearm
export const POSE = {
  rest: { a1: 1.42, a2: 1.6 }, restB: { a1: 1.7, a2: 1.56 }, hip: { a1: .9, a2: 2.5 }, up: { a1: -1.25, a2: -1.5 },
  point: { a1: -.05, a2: -.1 }, stop: { a1: -.12, a2: -.05 }, shoulder: { a1: -.2, a2: .25 }, upB: { a1: -1.6, a2: -1.75 }, glasses: { a1: -1.15, a2: -2.74 }, pointDown: { a1: .9, a2: 1.25 }, wave: { a1: -.5, a2: -1.4 }, cross: { a1: 1.0, a2: 3.3 }, thumb: { a1: .45, a2: -.35 },
  hold: { a1: 1.15, a2: -.35 }, reach: { a1: .2, a2: .1 }, shrug: { a1: .6, a2: -.6 }, chin: { a1: 1.1, a2: -1.9 },
};
export const pose = (name, k = 1, base = 'rest') => { const a = POSE[base], b = POSE[name]; return { a1: lerp(a.a1, b.a1, k), a2: lerp(a.a2, b.a2, k) }; };
export const mixArm = (p, q, k) => ({ a1: lerp(p.a1, q.a1, k), a2: lerp(p.a2, q.a2, k) });

function hand(g, x, y, a, kind, skin, skinD, s = 1, mirror = 1) {
  g.save(); g.translate(x, y); if (kind === 'stop' || kind === 'thumb') { g.scale(s * mirror, s); } else { g.rotate(a); g.scale(s, s * mirror); }
  const H = [], add = P => H.push(P);
  if (kind === 'fist') { add(ell(10, 0, 17, 15, 24)); add(ell(4, -12, 9, 6, 16, 0, TAU, -.6)); }
  else if (kind === 'point') { add(ell(8, 0, 15, 13, 24)); add(rrect(14, -6, 32, 11, 5.5)); add(ell(6, -13, 9, 6, 16, 0, TAU, -.8)); }
  else if (kind === 'thumb') { add(rrect(-4, -34, 14, 34, 7)); add(rrect(-20, -6, 44, 40, 13)); }
  else if (kind === 'stop') { for (const [dx, h] of [[-15, 30], [-5, 36], [5, 36], [15, 30]]) add(rrect(dx - 5.5, -22 - h, 11, h + 10, 5.5)); add(rrect(-21, -26, 42, 42, 14)); add(rrect(-34, -12, 22, 12, 6).map(([px, py]) => [px * .9 - py * .45, px * .45 + py * .9])); }
  else if (kind === 'flat') { add(rrect(-2, -12, 40, 24, 11)); add(ell(4, -14, 9, 6, 16, 0, TAU, -.9)); }
  else { add(ell(10, 0, 15, 14, 24)); for (const r of [-.55, -.18, .18, .55]) add(rrect(16, -5, 22, 10, 5).map(([px, py]) => [Math.cos(r) * px - Math.sin(r) * py, Math.sin(r) * px + Math.cos(r) * py])); add(ell(2, -15, 10, 6, 16, 0, TAU, -1.1)); }
  for (const P of H) { path(g, P); g.lineWidth = OW * 2 * OWK / s; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  for (const P of H) { path(g, P); g.fillStyle = skin; g.fill(); }
  if (kind === 'thumb') { for (const y of [4, 14, 24]) line(g, [[-14, y], [18, y]], 3.2 / s, INK); }
  if (kind === 'stop') for (const dx of [-10, 0, 10]) line(g, [[dx, -24], [dx, -34]], 2.5 / s, INK);
  g.restore();
}
function armChain(sh, arm, f) { const a1 = f > 0 ? arm.a1 : Math.PI - arm.a1, a2 = f > 0 ? arm.a2 : Math.PI - arm.a2; const el = [sh[0] + Math.cos(a1) * UA, sh[1] + Math.sin(a1) * UA], ha = [el[0] + Math.cos(a2) * FA, el[1] + Math.sin(a2) * FA]; return { el, ha, a2 }; }

// mouth shape at the face's mouth centre (mx,my)
function mouth(g, mx, my, m, C, scale = 1) {
  const { open = 0, wide = 0, round = 0, smile = 0 } = m; const w = (24 + wide * 16 - round * 10) * scale, h = (2 + open * 34 + round * 6) * scale, cv = smile * 12 * scale;
  if (open < .06 && round < .1) {                                               // closed: a curve
    const P = spline([[mx - w, my - cv * .6], [mx, my + cv * .5], [mx + w, my - cv * .6]], false, 10);
    line(g, P, 5 * scale, INK); if (smile > .3) { line(g, [[mx - w - 4, my - cv * .6 - 3], [mx - w + 2, my - cv * .6 + 4]], 4 * scale); line(g, [[mx + w + 4, my - cv * .6 - 3], [mx + w - 2, my - cv * .6 + 4]], 4 * scale); }
    return;
  }
  const top = my - h * .32 - cv * .25, bot = my + h * .68 + Math.max(0, cv) * .4, cw = w * (1 - round * .35);
  const P = spline([[mx - cw, my - cv * .5], [mx - cw * .55, top], [mx + cw * .55, top], [mx + cw, my - cv * .5], [mx + cw * .5, bot], [mx - cw * .5, bot]], true, 8);
  path(g, P); g.fillStyle = '#5B1F2E'; g.fill();
  g.save(); path(g, P); g.clip();
  if (open > .35) { g.fillStyle = '#FFFFFF'; g.fillRect(mx - cw, top - 4, cw * 2, Math.max(4, h * .2)); }            // top teeth
  g.fillStyle = '#E2707A'; g.beginPath(); g.ellipse(mx, bot + 2, cw * .62, h * .3, 0, 0, TAU); g.fill();            // tongue
  g.restore();
  path(g, P); g.lineWidth = 4.5 * scale; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
}
function eye(g, cx, cy, st, C, side, f) {
  const wide = st.wide || 0, rx = 21 + wide * 4, ry = 27 + wide * 7, open = clamp(st.eyes ?? 1);
  const look = st.look || [0, 0], pr = 12 - wide * 3.5;
  if (open < .12 && st.happyShut) { line(g, spline([[cx - rx, cy + 6], [cx, cy - 12], [cx + rx, cy + 6]], false, 10), 5.5); return; }
  const E = ell(cx, cy, rx, ry, 30);
  path(g, E); g.fillStyle = '#FFFFFF'; g.fill();
  g.save(); path(g, E); g.clip();
  const px = cx + look[0] * 9 * f, py = cy + look[1] * 9 + 3;
  g.fillStyle = C.iris; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
  g.fillStyle = '#17121A'; g.beginPath(); g.arc(px, py, pr * .55, 0, TAU); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px - pr * .35, py - pr * .4, pr * .28, 0, TAU); g.fill();
  // lids: top lid comes down with blink / mood; angle from browTilt
  const lid = 1 - open, ang = (st.browTilt || 0) * .35 * (side === 'in' ? 1 : -1) * f;
  const ly = cy - ry - 2 + lid * (ry * 2 + 4);
  g.fillStyle = C.skin; g.beginPath(); g.moveTo(cx - rx - 4, ly + ang * rx); g.lineTo(cx + rx + 4, ly - ang * rx); g.lineTo(cx + rx + 4, cy - ry - 10); g.lineTo(cx - rx - 4, cy - ry - 10); g.closePath(); g.fill();
  if (lid > .02) line(g, [[cx - rx, ly + ang * rx], [cx + rx, ly - ang * rx]], 4.5);
  g.restore();
  path(g, E); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke();
}

// the head: drawn around the head centre (0,0); ~170 wide, ~200 tall
function head(g, who, C, st, f) {
  const turn = (st.turn || 0) * f, fx = turn * 18;                 // features slide with the yaw
  const brow = st.brow || 0, bt = st.browTilt || 0;
  // back hair (behind head)
  if (who === 'realtor') {
    const pony = spline([[-60 * f, -40], [-104 * f, -10], [-118 * f, 50], [-96 * f, 96], [-76 * f, 60], [-74 * f, 10]], true, 6);
    blob(g, pony, { fill: C.hair, shade: C.hairD, shadeP: move(pony, 8 * f, 10), ow: OW });
  }
  // ears
  for (const sx of [-1, 1]) { const ex = sx * 84 + fx * .3 * -sx; if (sx * f < 0 && turn > .5) continue; blob(g, ell(ex, 8, 14, 20, 20), { fill: C.skin, ow: OW }); }
  const HD = spline([[0, -104], [62, -92], [86, -40], [84, 26], [64, 80], [26, 102], [-26, 102], [-64, 80], [-84, 26], [-86, -40], [-62, -92]], true, 8);
  blob(g, HD, { fill: C.skin, shade: C.skinD, cres: [-20 * f, -16], ow: OW });
  g.save(); path(g, HD); g.clip(); g.globalAlpha = .18; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(-30 * f + fx, -50, 34, 22, -.4, 0, TAU); g.fill(); g.restore();
  // hair (front)
  if (who === 'buyer') {
    const P = spline([[-88, -20], [-92, -70], [-60, -112], [-10, -126], [40, -122], [80, -98], [94, -52], [88, -16], [70, -52], [44, -74], [20, -62], [-6, -78], [-30, -64], [-56, -70], [-74, -44]], true, 6);
    blob(g, move(P, fx * .4, 0), { fill: C.hair, shade: C.hairD, shadeP: move(P, 0, 16), ow: OW });
  } else if (who === 'realtor') {
    const P = spline([[-90, 10], [-94, -60], [-62, -110], [-4, -124], [56, -112], [90, -70], [92, -10], [74, -56], [40, -84], [0, -78], [-34, -86], [-66, -60], [-78, -20]], true, 6);
    blob(g, move(P, fx * .4, 0), { fill: C.hair, shade: C.hairD, shadeP: move(P, 0, 14), ow: OW });
    blob(g, ell(-72 * f + fx * .3, -58, 12, 9, 16), { fill: '#D9A93A', ow: 3.5 });             // hair clip
    for (const sx of [-1, 1]) { if (sx * f < 0 && turn > .5) continue; blob(g, ell(sx * 84 + fx * .3 * -sx, 34, 5, 5, 10), { fill: '#E8BE4A', ow: 2 }); }   // earrings
  } else {
    const P = spline([[-88, -30], [-84, -84], [-44, -116], [10, -122], [60, -110], [88, -76], [90, -30], [70, -60], [30, -82], [-20, -82], [-62, -66]], true, 6);
    blob(g, move(P, fx * .4, 0), { fill: C.hair, shade: C.hairD, shadeP: move(P, 0, 12), ow: OW });
  }
  // brows
  const by = -38 - brow * 14;
  for (const [sx, side] of [[-1, 'out'], [1, 'in']]) {
    const bx = sx * 38 * (1 - Math.abs(turn) * .18) + fx, inner = sx * f > 0 ? 1 : -1;
    const a = bt * .35 * -sx;                                       // + browTilt: inner ends down (angry); - : inner up (worried)
    line(g, [[bx - 20, by - a * 20], [bx + 20, by + a * 20]], 11, C.hairD);
  }
  // eyes (or sunglasses)
  const ey = 2;
  if (who === 'suit' && (st.shades ?? 0) < 1) {
    const dy = (st.shades || 0) * 34;
    if ((st.shades || 0) > .05) for (const sx of [-1, 1]) eye(g, sx * 38 + fx, ey, st, C, sx * f > 0 ? 'in' : 'out', f);
    g.save(); g.translate(fx, dy);
    for (const sx of [-1, 1]) { const L = rrect(sx * 38 - 33, -18, 66, 42, 14); blob(g, L, { fill: '#5E3A21', ow: OW, paint: gg => { const gr = gg.createLinearGradient(0, -18, 0, 24); gr.addColorStop(0, '#3A2214'); gr.addColorStop(1, '#8A5A34'); gg.fillStyle = gr; gg.fillRect(sx * 38 - 40, -24, 80, 54); gg.fillStyle = 'rgba(255,240,220,.28)'; gg.beginPath(); gg.moveTo(sx * 38 - 26, -12); gg.lineTo(sx * 38 - 6, -12); gg.lineTo(sx * 38 - 24, 18); gg.lineTo(sx * 38 - 33, 18); gg.closePath(); gg.fill(); } }); }
    line(g, [[-6, -6], [6, -6]], 6, '#3A2214'); g.restore();
  } else for (const sx of [-1, 1]) eye(g, sx * 38 * (1 - Math.abs(turn) * .18) + fx, ey, st, C, sx * f > 0 ? 'in' : 'out', f);
  // nose
  const nx = fx * 1.25 + 4 * f; line(g, spline([[nx - 4 * f, 26], [nx + 8 * f, 42], [nx - 4 * f, 50]], false, 6), 4.5, shade(C.skinD, .85));
  // blush, sweat
  if (st.blush) for (const sx of [-1, 1]) { g.save(); g.globalAlpha = st.blush * .45; g.fillStyle = '#F07A7A'; g.beginPath(); g.ellipse(sx * 56 + fx, 42, 18, 10, 0, 0, TAU); g.fill(); g.restore(); }
  mouth(g, fx * 1.1, 72, st.mouth || {}, C);
  if (st.sweat) { const sx = -66 * f + fx; g.save(); g.globalAlpha = clamp(st.sweat); const P = spline([[sx, -70], [sx + 10, -44], [sx, -34], [sx - 10, -44]], true, 6); blob(g, P, { fill: '#BFE6FF', ow: 3.5 }); g.restore(); }
}

// clothes on the torso (drawn around the torso box) per character
function torso(g, who, C, st, f) {
  const T = spline([[-74, -326], [0, -342], [74, -326], [84, -260], [76, -180], [70, -120], [-70, -120], [-76, -180], [-84, -260]], true, 6);
  blob(g, T, { fill: C.top, shade: C.topD, cres: [-26 * f, -10], ow: OW });
  if (who === 'buyer') {
    blob(g, spline([[-46, -336], [0, -318], [46, -336], [30, -350], [-30, -350]], true, 6), { fill: C.topD, ow: OW });          // hood rim
    blob(g, rrect(-44, -196, 88, 50, 14), { fill: C.topD, ow: 4 });                                                              // pocket
    line(g, [[-14, -320], [-16, -270]], 4, '#F4F1EA'); line(g, [[14, -320], [16, -266]], 4, '#F4F1EA');                          // strings
  } else if (who === 'realtor') {
    blob(g, [[-34, -338], [0, -236], [34, -338]], { fill: C.blouse, ow: 4 });
    line(g, spline([[-22, -334], [0, -296], [22, -334]], false, 8), 3, '#D9A93A'); blob(g, ell(0, -294, 5, 6, 12), { fill: '#E8BE4A', ow: 2.5 });
    blob(g, [[-34, -338], [-66, -324], [-46, -244], [0, -232]], { fill: C.top, shade: C.topD, shadeP: [[-80, -360], [-44, -360], [-44, -200], [-80, -200]], ow: 4 });
    blob(g, [[34, -338], [66, -324], [46, -244], [0, -232]], { fill: C.top, ow: 4 });
    blob(g, ell(0, -206, 5.5, 5.5, 10), { fill: '#E8BE4A', ow: 2.5 }); line(g, [[-52, -170], [-22, -170]], 4, C.topD); line(g, [[22, -170], [52, -170]], 4, C.topD);
  } else {
    blob(g, [[-30, -338], [0, -250], [30, -338]], { fill: '#F5F5F2', ow: 4 });                                                    // shirt V
    blob(g, [[-6, -330], [6, -330], [9, -262], [0, -246], [-9, -262]], { fill: '#121216', ow: 3 });                                 // tie
    blob(g, [[-30, -338], [-62, -326], [-50, -250], [0, -236]], { fill: C.top, shade: C.topD, shadeP: [[-80, -360], [-40, -360], [-40, -200], [-80, -200]], ow: 4 });
    blob(g, [[30, -338], [62, -326], [50, -250], [0, -236]], { fill: C.top, ow: 4 });
    for (const y of [-214, -170]) blob(g, ell(0, y, 5, 5, 10), { fill: '#3A3D45', ow: 2.5 });
  }
}
function legs(g, C, st, f) {
  const w = st.walk || 0, run = st.run || 0, amp = lerp(.32, .9, run) * (w ? 1 : 0);
  const hips = [[-26, -164], [26, -164]], out = [];
  for (let i = 0; i < 2; i++) {
    const ph = w + i * Math.PI, sw = Math.sin(ph) * amp, kn = Math.max(0, -Math.cos(ph)) * amp * 1.4;
    const [hx, hy] = hips[i], th = Math.PI / 2 - sw * f, kx = hx + Math.cos(th) * 80, ky = hy + Math.sin(th) * 80;
    const sh = th + kn * f * .9, fx2 = kx + Math.cos(sh) * 72, fy = ky + Math.sin(sh) * 72;
    out.push({ P: [[hx, hy], [kx, ky], [fx2, fy]], foot: [fx2, fy], i });
  }
  out.sort((a, b) => (a.i === (f > 0 ? 0 : 1) ? -1 : 1));
  for (const L of out) {
    tube(g, L.P, 44, L.i === (f > 0 ? 0 : 1) ? C.pantsD : C.pants, { ow: OW, cap: 'butt' });
    const [x, y] = L.foot; blob(g, spline([[x - 20 * f, y - 8], [x + 8 * f, y - 12], [x + 30 * f, y - 2], [x + 42 * f, y + 6], [x + 40 * f, y + 12], [x - 22 * f, y + 12]], true, 5), { fill: C.shoe, shade: C.shoeD, shadeP: [[x - 40, y + 6], [x + 60, y + 6], [x + 60, y + 16], [x - 40, y + 16]], ow: OW });
  }
}

// Realtor 1's small whiteboard (front hand) with the septic sketch; draw-on u, marker tap
function whiteboard(g, x, y, a, st) {
  const b = st.prop || {}; g.save(); g.translate(x, y); g.rotate(a);
  blob(g, rrect(-10, -150, 190, 130, 10), { fill: '#FBFBF8', ow: OW, paint: gg => { gg.fillStyle = '#E9ECEF'; gg.fillRect(-10, -40, 190, 20); } });
  const u = b.draw ?? 1, L = (P, k) => line(g, P.slice(0, Math.max(2, Math.ceil(P.length * clamp(k)))), 3.5, '#2B4C8C');
  L([[18, -96], [18, -62], [62, -62], [62, -96], [40, -116], [18, -96]], u * 3);                     // the house
  L([[0, -58], [176, -58]], u * 3 - .7);                                                             // the grass line
  L([[52, -62], [52, -48], [96, -48]], u * 3 - 1.1);                                                 // pipe down
  L([[96, -54], [160, -54], [160, -30], [96, -30], [96, -54]], u * 3 - 1.5);                         // the tank
  g.restore();
}

export function drawPerson(g, who, st = {}) {
  const C = CAST[who], f = st.face ?? 1, s = (st.s ?? 1) * C.h;
  const br = Math.sin((st.breathe || 0) * TAU) * .012, bob = st.bob || 0;
  g.save(); g.translate(st.x || 0, st.y || 0);
  if (st.shadow !== false) softShadow(g, 0, 4, 120 * s, 26 * s, .25);
  g.scale(s, s); g.rotate((st.lean || 0) * f);
  const armB = st.armB || POSE.restB, armF = st.armF || POSE.rest;
  const shB = [-60 * f, -346 + bob], shF = [60 * f, -346 + bob];
  // back arm (behind body)
  const JB = armChain(shB, armB, f), JF = armChain(shF, armF, f);
  const armDraw = (sh, J, col, hk) => { tube(g, [sh, J.el, J.ha], who === 'suit' ? 36 : 34, col, { ow: OW }); if (who === 'suit') { const cuff = [J.ha[0] - Math.cos(J.a2) * 14 * f, J.ha[1] - Math.sin(J.a2) * 14]; line(g, [cuff, [cuff[0] - Math.cos(J.a2) * 6 * f, cuff[1] - Math.sin(J.a2) * 6]], 30, '#F5F5F2', 'butt'); } hand(g, J.ha[0], J.ha[1], f > 0 ? J.a2 : J.a2, hk, C.skin, C.skinD, 1.05, f > 0 ? 1 : -1); };
  if (!st.crossed) armDraw(shB, JB, C.topD, st.hB || 'open');
  legs(g, C, st, f);
  g.save(); g.translate(0, bob - 36); g.scale(1, 1 + br); torso(g, who, C, st, f); g.restore();
  // neck + head
  blob(g, rrect(-20, -402 + bob, 40, 34, 10), { fill: C.skinD, ow: OW });
  g.save(); g.translate(4 * f, -484 + bob); g.rotate((st.tilt || 0) * f); head(g, who, C, st, f); g.restore();
  // front arm (+ prop)
  if (who === 'realtor' && st.prop && st.prop.show) { const J = JF; whiteboard(g, J.ha[0] - 20 * f, J.ha[1] + 26, 0, st); }
  if (st.crossed) {                                                   // arms folded across the chest
    const w2 = who === 'suit' ? 36 : 34, e1 = [-74, -262 + bob], e2 = [74, -262 + bob];
    tube(g, [[-60, -346 + bob], [-80, -300 + bob], e1], w2, C.topD, { ow: OW }); tube(g, [[60, -346 + bob], [80, -300 + bob], e2], w2, C.top, { ow: OW });
    tube(g, [e1, [44, -286 + bob]], w2, C.topD, { ow: OW }); hand(g, 50, -288 + bob, -.2, 'fist', C.skin, C.skinD, 1, 1);
    tube(g, [e2, [-44, -270 + bob]], w2, C.top, { ow: OW }); hand(g, -50, -272 + bob, Math.PI + .15, 'fist', C.skin, C.skinD, 1, -1);
  } else armDraw(shF, JF, C.top, st.hF || 'open');
  g.restore();
}

// lip-sync: mouth state from an ElevenLabs character alignment at time t (seconds from the line start)
export function lipsync(al, t, base = {}) {
  if (!al) return base; const { chars, starts, ends } = al; let i = 0; while (i < chars.length - 1 && ends[i] < t) i++;
  if (t < starts[0] - .02 || t > ends[ends.length - 1] + .05) return { ...base, open: 0 };
  const c = (chars[i] || ' ').toLowerCase(), k = clamp((t - starts[i]) / Math.max(.03, ends[i] - starts[i]));
  const env = Math.sin(Math.PI * clamp(k * 1.1)) * .5 + .5;
  let open = 0, round = 0, wide = 0;
  if ('aäá'.includes(c)) { open = .85; wide = .3; } else if ('eé'.includes(c)) { open = .55; wide = .6; } else if ('ií'.includes(c)) { open = .4; wide = .7; }
  else if ('oóu'.includes(c)) { open = .5; round = .8; } else if ('mbp'.includes(c)) { open = 0; } else if ('fv'.includes(c)) { open = .12; wide = .4; } else if (' .,!?…'.includes(c)) { open = .05; } else { open = .3; wide = .3; }
  return { ...base, open: open * env, round: round * env, wide: Math.max(base.wide || 0, wide * env) };
}
