// The other sets: the front of the house (exterior), the backyard with the pump truck, the "in my backyard?!"
// imagination cloud, the realtor's whiteboard insert, the Ashwood end card. World units like room.js.
import { TAU, clamp, lerp, seg, ss, eo, back, ell, rect, rrect, move, path, blob, tube, line, spline, shade, tint, INK, OW, hash, noise1, softShadow, label, subpath, plen } from './kit.js';
import { snowfall } from './room.js';

const SIDING = '#7FA3BF', SIDING_D = '#6A8DA9', TRIM = '#FBF7F0', SNOW = '#F7FAFC';
function pine(g, x, y, h, col = '#2F6B4F') {
  line(g, [[x, y], [x, y - h * .2]], h * .07, '#6B4A33');
  for (let i = 0; i < 3; i++) { const w = h * (.34 - i * .075), yb = y - h * (.16 + i * .24), yt = yb - h * .42;
    blob(g, [[x - w, yb], [x, yt], [x + w, yb]], { fill: shade(col, 1 - i * .06), ow: 3.5 });
    blob(g, [[x - w * .55, yt + h * .26], [x, yt + 2], [x + w * .55, yt + h * .26], [x + w * .2, yt + h * .2], [x, yt + h * .26], [x - w * .2, yt + h * .2]], { fill: '#FFFFFF', ow: 0 }); }
}
function sky(g, x0, y0, x1, y1) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#A9C6DD'); gr.addColorStop(1, '#E3ECF3'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
function siding(g, x0, y0, x1, y1) {
  blob(g, rect(x0, y0, x1 - x0, y1 - y0), { fill: SIDING, ow: OW, paint: gg => { for (let y = y0 + 34; y < y1; y += 34) { line(gg, [[x0, y], [x1, y]], 4, SIDING_D); } } });
}

// ---------------- the front of the house: door (open k), porch, path, snow ----------------
export const FRONT = { doorX: 900, doorW: 290, doorT: 560, doorB: 1240, ground: 1270 };
export function frontExterior(g, t, o = {}) {
  const F = FRONT, k = o.door ?? 0;
  sky(g, -600, -800, 2800, F.ground);
  blob(g, spline([[-600, 700], [200, 560], [900, 640], [1700, 520], [2800, 660], [2800, F.ground], [-600, F.ground]], true, 8), { fill: '#B4C7D8', ow: 0 });
  for (let i = 0; i < 9; i++) pine(g, -500 + i * 380 + hash(i, 2) * 80, 820 + hash(i, 3) * 30, 300 + hash(i, 4) * 120, '#3C7A5C');
  // the house front
  siding(g, 200, 300, 1900, F.ground);
  blob(g, [[120, 330], [1050, -150], [1980, 330]], { fill: '#5B4A5E', shade: '#4A3B4D', shadeP: [[1050, -160], [2000, 330], [1050, 330]], ow: OW });
  blob(g, [[120, 330], [1050, -150], [1980, 330], [1940, 350], [1050, -110], [160, 350]], { fill: SNOW, ow: 4 });
  for (const wx of [380, 1420]) { blob(g, rect(wx - 16, 620, 292, 352), { fill: TRIM, ow: OW }); blob(g, rect(wx, 636, 260, 320), { fill: '#BFE0F2', ow: 4, paint: gg => { gg.fillStyle = '#FFE7A8'; gg.globalAlpha = .45; gg.fillRect(wx, 636, 260, 320); } }); line(g, [[wx + 130, 636], [wx + 130, 956]], 10, TRIM, 'butt'); line(g, [[wx, 796], [wx + 260, 796]], 10, TRIM, 'butt'); }
  // door frame, dark inside, door leaf swinging open (k)
  blob(g, rect(F.doorX - 30, F.doorT - 30, F.doorW + 60, F.doorB - F.doorT + 30), { fill: TRIM, ow: OW });
  blob(g, rect(F.doorX, F.doorT, F.doorW, F.doorB - F.doorT), { fill: '#3A2E36', ow: 0, paint: gg => { gg.fillStyle = 'rgba(255,214,150,.35)'; gg.fillRect(F.doorX, F.doorT, F.doorW, F.doorB - F.doorT); } });
  const dw = F.doorW * Math.cos(k * 1.35);
  if (dw > 4) blob(g, rect(F.doorX, F.doorT, dw, F.doorB - F.doorT), { fill: '#B0473A', shade: '#923A30', shadeP: rect(F.doorX + dw * .6, F.doorT, dw, F.doorB - F.doorT), ow: OW, paint: gg => {
    for (const [py, ph] of [[.07, .36], [.52, .4]]) { path(gg, rrect(F.doorX + dw * .14, F.doorT + (F.doorB - F.doorT) * py, dw * .72, (F.doorB - F.doorT) * ph, 8)); gg.lineWidth = 4; gg.strokeStyle = 'rgba(60,20,15,.45)'; gg.stroke(); } } });
  if (dw > 40) blob(g, ell(F.doorX + dw * .86, F.doorT + 360, 12, 12, 14), { fill: '#E8B53A', ow: 4 });
  // porch light + wreath
  blob(g, rrect(F.doorX + F.doorW + 60, 640, 40, 66, 10), { fill: '#F6E7C1', ow: 4 });
  blob(g, ell(F.doorX + F.doorW / 2, F.doorT - 70, 46, 46, 30), { fill: '#3E7A50', ow: 4 }); blob(g, ell(F.doorX + F.doorW / 2, F.doorT - 70, 22, 22, 20), { fill: SIDING, ow: 4 }); blob(g, ell(F.doorX + F.doorW / 2, F.doorT - 30, 10, 8, 12), { fill: '#D8453A', ow: 3 });
  // steps + snow + path
  blob(g, rect(F.doorX - 80, F.ground - 30, F.doorW + 160, 40), { fill: '#A9ACB2', ow: OW });
  const sg = g.createLinearGradient(0, F.ground, 0, F.ground + 1000); sg.addColorStop(0, '#E9F0F5'); sg.addColorStop(1, '#FBFDFE'); g.fillStyle = sg; g.fillRect(-600, F.ground + 8, 3400, 1600);
  blob(g, [[F.doorX - 40, F.ground + 10], [F.doorX + F.doorW + 40, F.ground + 10], [F.doorX + F.doorW + 380, F.ground + 1200], [F.doorX - 380, F.ground + 1200]], { fill: '#C9CED6', ow: 4 });
  for (const bx of [520, 1580]) blob(g, spline([[bx - 120, F.ground + 10], [bx - 110, F.ground - 80], [bx - 40, F.ground - 130], [bx + 50, F.ground - 120], [bx + 120, F.ground - 60], [bx + 120, F.ground + 10]], true, 6), { fill: '#3F7A55', ow: OW, paint: gg => { gg.fillStyle = '#fff'; gg.fillRect(bx - 130, F.ground - 140, 260, 30); } });
  snowfall(g, -600, -800, 2800, 2600, t, 90, 21, 1.4);
}

// ---------------- the backyard: house back wall, snowy yard, the green lid, the pump truck ----------------
export const YARD = { ground: 1180, lidX: 1300, lidY: 1440 };
export function pumpTruck(g, x, y, t, o = {}) {
  softShadow(g, x + 360, y + 10, 520, 40, .3);
  blob(g, rrect(x, y - 300, 300, 230, 34), { fill: '#F4F4F0', shade: '#DADAD4', shadeP: rect(x, y - 150, 300, 90), ow: OW });                // cab
  blob(g, rrect(x + 30, y - 280, 170, 100, 16), { fill: '#BFE0F2', ow: 4 });
  blob(g, rrect(x + 270, y - 120, 520, 52, 10), { fill: '#3A3D45', ow: OW });                                                                 // chassis
  blob(g, rrect(x + 300, y - 360, 500, 250, 120), { fill: '#3E8F6E', shade: '#2F7357', shadeP: rect(x + 300, y - 220, 500, 120), ow: OW, paint: gg => { gg.fillStyle = 'rgba(255,255,255,.25)'; gg.fillRect(x + 330, y - 330, 440, 18); } });   // the tank
  for (const sx of [x + 360, x + 520, x + 680]) line(g, [[sx, y - 352], [sx, y - 118]], 5, '#2F7357');
  blob(g, ell(x + 720, y - 380, 40, 18, 20), { fill: '#A9ACB2', ow: 4 }); blob(g, ell(x + 260, y - 160, 30, 30, 20), { fill: '#A9ACB2', ow: 4 });   // hose reel
  for (const wx of [x + 90, x + 430, x + 680]) { blob(g, ell(wx, y - 30, 56, 56, 30), { fill: '#2A2730', ow: OW }); blob(g, ell(wx, y - 30, 22, 22, 20), { fill: '#C9CED6', ow: 4 }); }
  blob(g, rrect(x - 14, y - 120, 30, 40, 8), { fill: '#F2C14E', ow: 4 });
}
export function backyard(g, t, o = {}) {
  const Y = YARD;
  sky(g, -800, -900, 3200, Y.ground);
  blob(g, spline([[-800, 640], [0, 540], [800, 620], [1600, 500], [3200, 640], [3200, Y.ground], [-800, Y.ground]], true, 8), { fill: '#B4C7D8', ow: 0 });
  for (let i = 0; i < 10; i++) pine(g, -700 + i * 400 + hash(i, 7) * 90, 860 + hash(i, 8) * 30, 320 + hash(i, 9) * 140, '#3C7A5C');
  for (let i = 0; i < 16; i++) { const fx = -700 + i * 260; line(g, [[fx, 960], [fx, 1060]], 12, '#9C7A5B'); } line(g, [[-800, 990], [3200, 990]], 10, '#9C7A5B'); line(g, [[-800, 1030], [3200, 1030]], 10, '#9C7A5B');
  // back wall of the house on the left
  siding(g, -900, 120, 420, Y.ground + 10);
  blob(g, rect(-340, 520, 300, 330), { fill: TRIM, ow: OW }); blob(g, rect(-324, 536, 268, 298), { fill: '#BFE0F2', ow: 4, paint: gg => { gg.fillStyle = 'rgba(255,214,150,.4)'; gg.fillRect(-324, 536, 268, 298); } });
  line(g, [[-190, 536], [-190, 834]], 10, TRIM, 'butt');
  blob(g, [[-960, 160], [500, 160], [440, 100], [-960, 100]], { fill: '#5B4A5E', ow: OW });
  // snowy yard
  const sg = g.createLinearGradient(0, Y.ground, 0, Y.ground + 1000); sg.addColorStop(0, '#E8EFF5'); sg.addColorStop(1, '#FBFDFE'); g.fillStyle = sg; g.fillRect(-900, Y.ground + 6, 4100, 1700);
  for (let i = 0; i < 14; i++) blob(g, ell(-700 + i * 300 + hash(i, 4) * 120, Y.ground + 90 + hash(i, 5) * 500, 70 + hash(i, 6) * 60, 12, 20), { fill: '#DCE6EE', ow: 0 });
  // the green lid (and its riser rim)
  blob(g, ell(Y.lidX, Y.lidY + 8, 120, 34, 36), { fill: '#9AA0A8', ow: OW }); blob(g, ell(Y.lidX, Y.lidY, 112, 30, 36), { fill: '#4E9A5A', shade: '#3E7E49', shadeP: rect(Y.lidX - 120, Y.lidY, 240, 40), ow: OW });
  for (const a of [0, 1, 2, 3]) line(g, [[Y.lidX - 60 + a * 40, Y.lidY - 14], [Y.lidX - 64 + a * 40, Y.lidY + 14]], 3.5, '#3E7E49');
  if (o.truck) { pumpTruck(g, 1560, 1330, t);
    const hk = o.hose ?? 1; if (hk > 0) { const P = spline([[1820, 1170], [1720, 1330], [1560, 1450], [1430, 1430], [Y.lidX + 60, Y.lidY - 6]], false, 12); tube(g, subpath(P, hk), 22, '#2A2730', { ow: 4 }); } }
  snowfall(g, -900, -900, 3200, 2700, t, 80, 31, 1.3);
}

// ---------------- the imagination cloud: the backyard of his nightmares ----------------
export function cloudShape(cx, cy, w, h) { const P = []; const n = 11; for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push([cx + Math.cos(a) * w * .5 * (1 + .08 * Math.sin(i * 2.3)), cy + Math.sin(a) * h * .5 * (1 + .08 * Math.cos(i * 1.7))]); }
  const out = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (m[0] - cx), ny = (m[1] - cy), L = Math.hypot(nx, ny) || 1;
    for (let k = 0; k <= 8; k++) { const u = k / 8, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, bump = Math.sin(u * Math.PI) * d * .32; out.push([x + nx / L * bump, y + ny / L * bump]); } } return out; }
export function thoughtCloud(g, cx, cy, w, h, k, t, from) {
  if (k <= 0) return; const s = back(k, 1.4);
  // the trail of little puffs from his head
  if (from) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, kk = clamp(k * 3 - i * .6); if (kk <= 0) continue; const x = lerp(from[0], cx - w * .25, u), y = lerp(from[1], cy + h * .45, u), r = (14 + i * 12) * kk; blob(g, ell(x, y, r, r * .85, 20), { fill: '#FFFFFF', ow: OW }); }
  g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  const C = cloudShape(cx, cy, w, h);
  softShadow(g, cx, cy + h * .52, w * .5, 30, .18);
  blob(g, C, { fill: '#FFFFFF', ow: OW + 1 });
  // the scene inside, clipped to an oval
  const iw = w * .78, ih = h * .7; g.save(); path(g, ell(cx, cy, iw / 2, ih / 2, 60)); g.clip();
  const gy = cy + ih * .1;
  g.fillStyle = '#B9B57A'; g.fillRect(cx - iw, cy - ih, iw * 2, ih * 2);                                   // murky sky
  blob(g, spline([[cx - iw, gy], [cx - iw * .2, gy - 20], [cx + iw * .3, gy + 10], [cx + iw, gy - 14], [cx + iw, cy + ih], [cx - iw, cy + ih]], true, 8), { fill: '#6E5230', ow: 4 });   // brown mud
  for (const [px, py, pr] of [[-.22, .26, .16], [.18, .3, .12], [.02, .18, .08]]) blob(g, ell(cx + iw * px, gy + ih * py * .6, iw * pr, iw * pr * .3, 24), { fill: '#7FA33A', ow: 3.5 });   // green slime puddles
  // the sad tree
  const tx = cx - iw * .28, ty = gy + 6; line(g, [[tx, ty], [tx, ty - 120]], 16, '#5A3B24'); line(g, [[tx, ty - 90], [tx - 50, ty - 110], [tx - 64, ty - 80]], 8, '#5A3B24'); line(g, [[tx, ty - 104], [tx + 46, ty - 128], [tx + 62, ty - 96]], 8, '#5A3B24');
  blob(g, ell(tx - 66, ty - 72, 8, 12, 12), { fill: '#8A9A3A', ow: 2.5 }); line(g, spline([[tx - 12, ty - 52], [tx, ty - 58], [tx + 12, ty - 52]], false, 6), 3.5); for (const ex of [-8, 8]) blob(g, ell(tx + ex, ty - 70, 3, 4, 8), { fill: INK, ow: 0 });
  // the trash bag
  const bx = cx + iw * .26, by = gy + 30; blob(g, spline([[bx - 44, by], [bx - 52, by - 50], [bx - 20, by - 86], [bx + 20, by - 86], [bx + 52, by - 50], [bx + 44, by]], true, 8), { fill: '#2A2730', ow: 4, paint: gg => { gg.fillStyle = 'rgba(255,255,255,.18)'; gg.beginPath(); gg.ellipse(bx - 18, by - 50, 10, 22, -.3, 0, TAU); gg.fill(); } });
  blob(g, [[bx - 10, by - 86], [bx - 26, by - 112], [bx, by - 96], [bx + 26, by - 112], [bx + 10, by - 86]], { fill: '#2A2730', ow: 3.5 });
  // wavy green smell lines
  for (let i = 0; i < 4; i++) { const sx = cx - iw * .05 + i * 46 - 70, P = []; for (let k2 = 0; k2 <= 16; k2++) { const yy = gy - 10 - k2 * 9; P.push([sx + Math.sin(k2 * .7 + t * 6 + i) * 12, yy]); } line(g, P, 7, '#6FAE3A'); }
  // flies
  for (let i = 0; i < 6; i++) { const a = t * (3 + i * .4) + i * 2, fx = cx + Math.cos(a) * (60 + i * 16) + Math.sin(a * 2.1) * 14, fy = gy - 120 + Math.sin(a * 1.3) * 50 - i * 6;
    blob(g, ell(fx - 6, fy - 7, 7, 4, 10, 0, TAU, .5 + Math.sin(t * 40 + i) * .4), { fill: 'rgba(255,255,255,.8)', ow: 2 }); blob(g, ell(fx + 6, fy - 7, 7, 4, 10, 0, TAU, -.5 - Math.sin(t * 40 + i) * .4), { fill: 'rgba(255,255,255,.8)', ow: 2 }); blob(g, ell(fx, fy, 6, 5, 10), { fill: INK, ow: 0 }); }
  g.restore();
  path(g, ell(cx, cy, iw / 2, ih / 2, 60)); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.restore();
}

// ---------------- the realtor's whiteboard insert (screen space, the board fills the frame) ----------------
// p: { house, pipe, tank, field, water } 0..1 progress of each drawing, from the words of her line
export function boardInsert(g, t, p, o = {}) {
  const W = 1080, H = 1920;
  g.fillStyle = '#2F4F44'; g.fillRect(0, 0, W, H);                                                                // her blazer behind
  const bx = 40, by = 360, bw = 1000, bh = 940;
  softShadow(g, W / 2, by + bh + 20, 540, 40, .35);
  blob(g, rrect(bx - 18, by - 18, bw + 36, bh + 36, 26), { fill: '#C9CED6', ow: OW });
  blob(g, rrect(bx, by, bw, bh, 14), { fill: '#FCFCFA', ow: 3, paint: gg => { gg.fillStyle = 'rgba(180,200,220,.18)'; gg.beginPath(); gg.moveTo(bx + 60, by); gg.lineTo(bx + 220, by); gg.lineTo(bx + 60, by + bh); gg.lineTo(bx - 100, by + bh); gg.fill(); } });
  const M = '#22324A', B = '#2D7FD0', BR = '#7A5230', gy = by + 330;
  const draw = (P, u, col = M, w = 9) => { if (u <= 0) return null; const S = subpath(P, clamp(u)); line(g, S, w, col); return S[S.length - 1]; };
  let tip = null;
  if (p.field > .4) { g.save(); g.globalAlpha = clamp((p.field - .4) * 2) * .5; for (let i = 0; i < 80; i++) blob(g, ell(bx + 40 + hash(i, 1) * (bw - 80), gy + 30 + hash(i, 2) * 540, 4, 3, 8), { fill: '#B08A62', ow: 0 }); g.restore(); }
  tip = draw([[bx + 40, gy], [bx + bw - 40, gy]], p.house * 2, M, 7) || tip;                                       // the ground line
  const hx = bx + 70, hy = gy;                                                                                       // the house
  tip = draw([[hx, hy], [hx, hy - 160], [hx + 90, hy - 240], [hx + 180, hy - 160], [hx + 180, hy], [hx, hy]], p.house * 1.4 - .3, M, 9) || tip;
  draw([[hx + 66, hy], [hx + 66, hy - 76], [hx + 114, hy - 76], [hx + 114, hy]], p.house * 1.4 - .9, M, 7);
  if (p.house > .8) for (let i = 0; i < 3; i++) { const k = clamp((p.house - .8) * 5 - i * .3); if (k <= 0) continue; const dx = hx + 45 + i * 45, dy = hy - 112; blob(g, spline([[dx, dy - 22 * k], [dx + 11 * k, dy], [dx, dy + 10 * k], [dx - 11 * k, dy]], true, 6), { fill: B, ow: 3 }); }
  tip = draw([[hx + 180, hy + 60], [hx + 250, hy + 60], [hx + 282, hy + 110]], p.pipe, M, 9) || tip;              // pipe down to the tank
  const tk = rrect(hx + 270, hy + 100, 230, 170, 30); tk.push(tk[0]);                                               // the tank
  tip = draw(tk, p.tank, M, 10) || tip;
  if (p.tank > .9) { g.save(); g.globalAlpha = clamp((p.tank - .9) * 10); blob(g, rrect(hx + 284, hy + 214, 202, 44, 18), { fill: BR, ow: 0 }); blob(g, rrect(hx + 284, hy + 116, 202, 24, 10), { fill: '#E9C443', ow: 0 }); g.restore(); }
  const fx0 = hx + 500, fx1 = bx + bw - 50, fyc = hy + 185;                                                         // the drain field
  tip = draw([[fx0, fyc], [fx0 + 40, fyc]], p.field * 3, M, 9) || tip;
  draw([[fx0 + 40, hy + 110], [fx0 + 40, hy + 290]], p.field * 3 - .3, M, 8);
  for (let i = 0; i < 3; i++) { const ly = hy + 110 + i * 90; tip = draw([[fx0 + 40, ly], [fx1, ly]], p.field * 3 - .6 - i * .5, M, 8) || tip;
    if (p.field > .55 + i * .15) for (let x = fx0 + 70; x < fx1 - 10; x += 34) blob(g, ell(x, ly + 7, 4, 4, 8), { fill: M, ow: 0 }); }
  if (p.water > 0) for (let i = 0; i < 39; i++) { const lx = fx0 + 70 + (i % 13) * 28, ly = hy + 124 + Math.floor(i / 13) * 90, ph = (t * .8 + hash(i, 3)) % 1, k = clamp(p.water * 2 - hash(i, 4)); if (k <= 0) continue;
    g.save(); g.globalAlpha = k * (1 - ph * .7); blob(g, ell(lx + Math.sin(i) * 6, ly + ph * 60, 6, 8, 10), { fill: B, ow: 0 }); g.restore(); }
  // the marker in her hand following the stroke
  const hp = tip || o.rest || [bx + bw - 120, by + bh - 80];
  const T = o.tap ? Math.abs(Math.sin(t * 9)) * 10 : 0;
  g.save(); g.translate(hp[0] + 10, hp[1] + 10 - T); g.rotate(-.55);
  blob(g, rrect(-12, 0, 24, 150, 10), { fill: '#2D6BC9', ow: OW }); blob(g, [[-12, 0], [12, 0], [4, -22], [-4, -22]], { fill: '#E9ECEF', ow: 4 }); blob(g, rrect(-12, 40, 24, 14, 4), { fill: '#1E4D9A', ow: 3 });
  g.restore();
  g.save(); g.translate(hp[0] + 60, hp[1] + 120 - T); blob(g, ell(0, 0, 60, 52, 30, 0, TAU, -.4), { fill: '#D9A07A', ow: OW }); for (let i = 0; i < 3; i++) blob(g, rrect(-56 + i * 18, -58, 18, 44, 9), { fill: '#D9A07A', ow: 4 }); blob(g, rrect(30, 30, 120, 90, 30), { fill: '#2F6E5B', ow: OW }); g.restore();
}

// ---------------- the end card ----------------
export function endCard(g, t, logo, k) {
  const W = 1080, H = 1920;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1F2A36'); gr.addColorStop(1, '#0E141B'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (logo) { const s = lerp(.92, 1, eo(k)), lw = 760 * s, lh = lw * logo.height / logo.width, sy0 = 210; g.save(); g.globalAlpha = clamp(k * 2); g.beginPath(); g.arc(W / 2, 880, 400 * s, 0, TAU); g.clip(); g.drawImage(logo, 0, sy0, logo.width, logo.width * 1.12, W / 2 - lw / 2, 880 - lw * .56, lw, lw * 1.12); g.restore(); }
  g.save(); g.globalAlpha = clamp((k - .2) * 2.5);
  label(g, 'Ashwood Real Estate', W / 2, 1420, { px: 64, weight: 700, sw: 0, fill: '#F4EBDD' });
  label(g, 'Licensed in PA', W / 2, 1500, { px: 44, weight: 500, sw: 0, fill: '#C9D3DC' });
  g.restore();
}
