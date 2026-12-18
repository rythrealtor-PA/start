// Penn Estates flat map (OpenStreetMap data, Google-Maps-like look). Page contract: READY, render(t), DUR, EV, TEXTS.
// ?scene=routes (video 1) | hoa (the community base for video 2). geo.json / routes.json are in metres (tools/prep.py).
const q = new URLSearchParams(location.search), SCENE = q.get('scene') || 'routes';
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920;
const G = await (await fetch('geo.json')).json(), RT = await (await fetch('routes.json')).json(), RT2 = await (await fetch('routes2.json')).json();
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const ICON = { welcome: await img('assets/icon_welcome.png'), pool: await img('assets/icon_pool.png'), sports: await img('assets/icon_sports.png') };
const CUT = { welcome: await img('assets/cut_welcome.png'), pool: await img('assets/cut_pool.png'), sports: await img('assets/cut_sports.png') };
await document.fonts.load('600 60px Jost');
const C = { land: '#F1F3F4', water: '#9CC8F0', waterLine: '#7FB2E5', minor: '#FFFFFF', minorCase: '#C9CED4', major: '#FFFFFF', majorCase: '#C3C8CE',
  hwy: '#FCD96B', hwyCase: '#E2B53E', bound: '#5F6368', boundFill: 'rgba(95,99,104,0.035)', route: '#EA4335', routeCase: '#A50E0E', ink: '#202124' };
// camera: world metres -> screen px
function fit(box, padX, top, bottom) { const [x0, y0, x1, y1] = box, s = Math.min((W - 2 * padX) / (x1 - x0), (H - top - bottom) / (y1 - y0));
  return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, sx: W / 2, sy: top + (H - top - bottom) / 2 }; }
const bboxOf = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
let CAM = null;
function tilt(cam, deg, D = 2600, R = 2600) { const th = deg * Math.PI / 180; return { ...cam, t3: { th, D, R, f: cam.s * D, sn: Math.sin(th), cs: Math.cos(th) } }; }
const S = (x, y, z = 0) => {
  if (!CAM.t3) return [CAM.sx + (x - CAM.cx) * CAM.s, CAM.sy + (y - CAM.cy) * CAM.s];
  const { D, f, sn, cs } = CAM.t3, X0 = x - CAM.cx, Y0 = y - CAM.cy, cr = Math.cos(CAM.rot || 0), sr = Math.sin(CAM.rot || 0);
  const X = X0 * cr - Y0 * sr, Y = X0 * sr + Y0 * cr, vy = Y - D * sn, vz = z - D * cs;
  const depth = -vy * sn - vz * cs, up = -vy * cs + vz * sn;
  if (depth < D * .35 || Math.hypot(X, Y) > CAM.t3.R) return null;
  return [CAM.sx + f * X / depth, CAM.sy - f * up / depth, f / depth / CAM.s];   // [x, y, size factor at that depth]
};
function path(pts, close = false) {
  g.beginPath(); let pen = false;
  for (const [x, y] of pts) { const q2 = S(x, y); if (!q2) { if (close) { g.beginPath(); return false; } pen = false; continue; } pen ? g.lineTo(q2[0], q2[1]) : g.moveTo(q2[0], q2[1]); pen = true; }
  if (close) g.closePath(); return true; }
function stroke(pts, w, col, o = {}) { path(pts); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(o.dash || []); g.stroke(); g.setLineDash([]); }
function upto(pts, u) {                                       // the first u (0..1) of a polyline, by length
  if (u >= 1) return pts; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * u, out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (L[i] <= T) out.push(pts[i]); else { const k = (T - L[i - 1]) / (L[i] - L[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); break; } }
  return out; }
function base(o = {}) {
  g.fillStyle = C.land; g.fillRect(0, 0, W, H);
  for (const p of G.water) { if (path(p, true)) { g.fillStyle = C.water; g.fill(); } }
  for (const p of G.rivers) stroke(p, Math.max(1.5, 14 * CAM.s), C.water);
  if (o.boundary && path(G.boundary, true)) { g.fillStyle = C.boundFill; g.fill(); }
  const rw = { minor: 7, tertiary: 10, secondary: 12, primary: 14, trunk: 16, motorway: 18 };   // road widths in metres, with a floor in px
  const px = (c, k) => Math.max(o.minPx?.[c] ?? 1.2, rw[c] * CAM.s * (o.roadScale ?? 1)) * k;
  for (const c of ['minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']) for (const p of G.roads[c]) stroke(p, px(c, 1) + 2.2, c === 'motorway' || c === 'trunk' ? C.hwyCase : c === 'minor' ? C.minorCase : C.majorCase);
  for (const c of ['minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']) for (const p of G.roads[c]) stroke(p, px(c, 1), c === 'motorway' || c === 'trunk' ? C.hwy : C.major);
  if (o.boundary) stroke(G.boundary, 4, C.bound, { dash: [14, 10] });
}
const KEEP = ['Penn Estates Drive', 'Hallet Road'];
function streetNames(px = 30, minGap = 520) {
  g.font = `600 ${px}px Jost`; g.textAlign = 'center'; g.textBaseline = 'middle'; const seen = [];
  for (const nm of KEEP) for (const p of (G.names[nm] || []).slice().sort((a, b) => b.length - a.length)) {
    if (p.length < 6) continue; const i = Math.floor(p.length / 2), A = S(...p[i]), B = S(...p[Math.min(p.length - 1, i + 2)]); if (!A || !B) continue; const [X, Y] = A, [X2, Y2] = B;
    if (X < 120 || X > W - 120 || Y < 260 || Y > H - 300 || seen.some(([n, a, b]) => n === nm && Math.hypot(a - X, b - Y) < minGap)) continue;
    seen.push([nm, X, Y]); let a = Math.atan2(Y2 - Y, X2 - X); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
    g.save(); g.translate(X, Y); g.rotate(a); g.lineWidth = 8; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(nm, 0, 0); g.fillStyle = '#3C4043'; g.fillText(nm, 0, 0); g.restore(); }
}
function route(pts, u, wPx) { if (u <= 0) return; const P = upto(pts, u); stroke(P, wPx + 5, C.routeCase); stroke(P, wPx, C.route); }
function startDot(x, y, k = 1) { const P0 = S(x, y); if (!P0) return; const [X, Y] = P0; g.beginPath(); g.arc(X, Y, 15 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6 * k; g.strokeStyle = C.ink; g.stroke(); }
function pin(x, y, k = 1, col = C.route) { const P0 = S(x, y); if (!P0) return; const [X, Y] = P0; g.save(); g.translate(X, Y); g.scale(k, k);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -18, -26, -34, -26, -52); g.arc(0, -52, 26, Math.PI, 0); g.bezierCurveTo(26, -34, 8, -18, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#8C1D18'; g.stroke(); g.beginPath(); g.arc(0, -52, 9.5, 0, 7); g.fillStyle = '#8C1D18'; g.fill(); g.restore(); }
function xBadge(x, y, k) { if (k <= 0) return; const [X, Y] = S(x, y); g.save(); g.translate(X, Y - 40); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 24; g.shadowOffsetY = 6; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.fillStyle = '#fff'; g.fill(); g.shadowColor = 'transparent';
  g.lineCap = 'round'; g.lineWidth = 30; g.strokeStyle = '#D93025'; g.beginPath(); g.moveTo(-52, -52); g.lineTo(52, 52); g.moveTo(52, -52); g.lineTo(-52, 52); g.stroke(); g.restore(); }
function card(lines, k, y = 300) { if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(W / 2, y + (1 - k) * 30);
  g.font = '600 58px Jost'; const w = Math.max(...lines.map(l => g.measureText(l).width)) + 90, h = 62 + lines.length * 72;
  g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 26; g.shadowOffsetY = 6; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w / 2, 0, w, h, 28); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 0, 66 + i * 72)); g.restore(); }
function credit() { g.font = '22px sans-serif'; g.fillStyle = 'rgba(32,33,36,.55)'; g.textAlign = 'right'; g.fillText('© OpenStreetMap contributors', W - 24, H - 28); }
// ───────── scenes
const DUR = SCENE === 'video1' ? 5 : SCENE === 'video2' ? 12 : SCENE === 'video3' ? 10 : SCENE === 'video4' ? 7 : SCENE === 'video5' ? 7 : SCENE === 'routes' ? 9 : 4;
const ORDER = ['s1', 's2', 's3'];
function sceneRoutes(t) {
  const all = [...Object.values(G.points).filter((_, i) => true), ...ORDER.flatMap(k => RT[k].pts)];
  CAM = fit(bboxOf([...ORDER.map(k => G.points[k]), G.points.dest, ...ORDER.flatMap(k => RT[k].pts)]), 90, 600, 380);
  base({ boundary: true, minPx: { minor: .9, tertiary: 1.6, secondary: 2.2, primary: 3, trunk: 3.6, motorway: 4 } });
  ORDER.forEach((k, i) => route(RT[k].pts, Math.min(1, Math.max(0, (t - 0.5 - i * 1.0) / 1.2)), 9));
  ORDER.forEach(k => startDot(...G.points[k])); pin(...G.points.dest, 1.1);
  const kx = Math.min(1, Math.max(0, (t - 5.0) / .25)); xBadge(...G.points.dest, kx < 1 ? 1.35 - .35 * kx : 1); card(['This is not the entrance,', "it's the back gate"], Math.min(1, Math.max(0, (t - 5.2) / .4)), 270); credit();
}
function sceneHoa(t) {
  CAM = fit(bboxOf(G.boundary), 60, 330, 420);
  base({ boundary: true, roadScale: 2.1, minPx: { minor: 5 } });
  const lab = (k, n) => { const [X, Y] = S(...G.points[k]); g.beginPath(); g.arc(X, Y, 22, 0, 7); g.fillStyle = C.ink; g.fill(); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText(n, X, Y + 9); };
  streetNames(30, 700); credit();
}
function sceneCheck(t) {
  const P = G.points, box = bboxOf([P.welcome, P.pool, P.sports]); box[0] -= 260; box[2] += 260; box[1] -= 300; box[3] += 300;
  CAM = fit(box, 40, 260, 260);
  base({ boundary: true, roadScale: 1, minPx: { minor: 14, tertiary: 16 } });
  // street names along their own lines (check view only)
  g.font = '600 24px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const seen = {};
  for (const [nm, parts] of Object.entries(G.names)) for (const p of parts) {
    if (p.length < 3) continue; const m = p[Math.floor(p.length / 2)], n = p[Math.min(p.length - 1, Math.floor(p.length / 2) + 1)], [X, Y] = S(...m);
    if (X < 40 || X > W - 40 || Y < 200 || Y > H - 200 || seen[nm] && seen[nm].some(([a, b]) => Math.hypot(a - X, b - Y) < 420)) continue;
    (seen[nm] = seen[nm] || []).push([X, Y]); let a = Math.atan2(n[1] - m[1], n[0] - m[0]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
    g.save(); g.translate(X, Y); g.rotate(a); g.lineWidth = 6; g.strokeStyle = '#fff'; g.strokeText(nm, 0, 0); g.fillStyle = '#3C4043'; g.fillText(nm, 0, 0); g.restore(); }
  const mark = (k, n, ic, dx, dy) => { const [X, Y] = S(...P[k]);
    g.save(); g.beginPath(); g.arc(X + dx, Y + dy, 92, 0, 7); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip(); g.drawImage(ICON[ic], X + dx - 92, Y + dy - 92, 184, 184 * ICON[ic].height / ICON[ic].width); g.restore();
    g.beginPath(); g.arc(X + dx, Y + dy, 92, 0, 7); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
    g.beginPath(); g.moveTo(X, Y); g.lineTo(X + dx * .62, Y + dy * .62); g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(X, Y, 20, 0, 7); g.fillStyle = C.route; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.fillText(n, X, Y + 1); };
  mark('welcome', '1', 'welcome', 150, -170); mark('pool', '2', 'pool', 210, 40); mark('sports', '3', 'sports', -200, 160);
}
function billboard(key, img, k, hm = 330) {                         // stands on its ground point; hm = height in metres
  if (k <= 0) return; const [x, y] = G.points[key], PR = S(x, y); if (!PR) return; const [X, Y, f] = PR, h = hm * CAM.s * f * k, w = h * img.width / img.height;
  g.save(); g.globalAlpha = Math.min(1, k * 1.4); g.beginPath(); g.ellipse(X, Y, w * .42, w * .12, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.18)'; g.fill();
  g.drawImage(img, X - w / 2, Y - h, w, h); g.restore();
  g.beginPath(); g.arc(X, Y, 7, 0, 7); g.fillStyle = C.route; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }
function hlLakes() { for (const nm of ['Highland Lake', 'Upper Twin Lake']) { const p = G.lakes[nm]; if (!path(p, true)) continue; g.fillStyle = '#3F8FE0'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); } }
function scene3d(t) {
  const P = G.points;
  if (q.get('view') === 'close') { const c = P.sports; CAM = tilt({ s: 1.6, cx: c[0], cy: c[1] + 120, sx: W / 2, sy: 1050 }, 50, 1400, 1300); base({ boundary: true, roadScale: 1, minPx: { minor: 16, tertiary: 18 } }); streetNames(34, 900); billboard('sports', CUT.sports, 1, 300); credit(); return; }
  CAM = tilt(fit(bboxOf(G.boundary), 40, 360, 300), 50); CAM.sy += 120;
  base({ boundary: true, roadScale: 2.1, minPx: { minor: 4 } }); hlLakes(); streetNames(30, 700);
  billboard('welcome', CUT.welcome, 1, 700); credit();
}
// ───────── VIDEO 1 (5 s): Penn Estates centred and highlighted (0-2 s), then the camera pulls back while the three routes
// draw from the starting points to the back gate (2-4 s), then the X and the message (4-5 s). No amenities, no lake highlight.
const ease = u => { u = Math.min(1, Math.max(0, u)); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const lerp = (a, b, u) => a + (b - a) * u, clamp01 = u => Math.min(1, Math.max(0, u));
function camLerp(A, B, u) { const e = ease(u); return { s: Math.exp(lerp(Math.log(A.s), Math.log(B.s), e)), cx: lerp(A.cx, B.cx, e), cy: lerp(A.cy, B.cy, e), sx: lerp(A.sx, B.sx, e), sy: lerp(A.sy, B.sy, e) }; }
function veil(k) {                                          // dims everything outside Penn Estates
  if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, W, H);
  G.boundary.forEach(([x, y], i) => { const [X, Y] = S(x, y); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
  g.fillStyle = `rgba(241,243,244,${.62 * k})`; g.fill('evenodd'); g.restore(); }
function sceneVideo1(t) {
  const camA = fit(bboxOf(G.boundary), 70, 330, 420);
  const camB = fit(bboxOf([...ORDER.map(k => G.points[k]), G.points.dest, ...ORDER.flatMap(k => RT[k].pts)]), 90, 600, 380);
  CAM = camLerp(camA, camB, (t - 2.0) / .7);
  const zoomK = clamp01((t - 2.0) / .7);                   // 0 = Penn Estates close, 1 = the whole area
  base({ boundary: false, roadScale: lerp(2.1, 1, zoomK), minPx: { minor: lerp(5, .9, zoomK), tertiary: lerp(5, 1.6, zoomK), secondary: lerp(5, 2.2, zoomK), primary: lerp(5, 3, zoomK), trunk: lerp(5, 3.6, zoomK), motorway: lerp(5, 4, zoomK) } });
  // Penn Estates highlighted: the outline draws itself, the inside tints, the surroundings dim, then everything relaxes as the camera pulls back
  const hk = ease((t - .15) / .7) * (1 - .55 * zoomK);
  veil(hk); path(G.boundary, true); g.fillStyle = `rgba(66,133,244,${.07 * hk})`; g.fill();
  stroke(upto(G.boundary, ease(t / .9)), lerp(6, 4, zoomK), C.bound, { dash: [16, 11] });
  g.save(); g.globalAlpha = 1 - clamp01((t - 1.9) / .3); streetNames(32, 700); g.restore();
  // the three routes, one after another, from the starting points to the back gate
  const r0 = 2.15;
  ORDER.forEach((k, i) => route(RT[k].pts, ease((t - r0 - i * .35) / 1.2), 9));
  ORDER.forEach((k, i) => { const kk = clamp01((t - r0 - i * .35) / .2); if (kk > 0) startDot(...G.points[k], .6 + .4 * kk); });
  const kp = clamp01((t - 2.0) / .25); if (kp > 0) pin(...G.points.dest, 1.1 * (.7 + .3 * kp));
  // the X on the back gate and the message
  const kx = clamp01((t - 4.0) / .18); if (kx > 0) xBadge(...G.points.dest, kx < 1 ? .4 + .9 * kx : 1);
  credit();                                                // silent, no text: the creator adds voice and captions in the edit
}
// ───────── VIDEO 2 (12 s): the three routes to the Welcome Center through a stop each (0-5 s start -> stop, 5-9 s stop -> end),
// then the camera tilts into 3D at the Hallet Road / Penn Estates Drive junction and a highlighted car drives in to the Welcome Center
// (9-12 s). The Welcome Center (building, parking lot, gate booth and barrier arms) is modelled in 3D on its OpenStreetMap footprint.
const WCD = RT2.wc;
function camV2(t) {                                         // the camera: an overview, then a tilted, rotated close-up
  const ov = fit(bboxOf([...ORDER.flatMap(k => [...RT2[k].leg1, ...RT2[k].leg2])]), 90, 520, 380);
  const J = WCD.junction, E = WCD.aisle[WCD.aisle.length - 1];
  const LC = WCD.aisle[Math.floor(WCD.aisle.length / 2)];
  const BC = WCD.bldg.reduce((a, p) => [a[0] + p[0] / WCD.bldg.length, a[1] + p[1] / WCD.bldg.length], [0, 0]);
  const close1 = { s: 9, cx: lerp(J[0], BC[0], .3), cy: lerp(J[1], BC[1], .3), sx: W / 2, sy: 1050 };
  const CE = CARPATH[CARPATH.length - 1], GB = [(WCD.gates.out[0] + WCD.gates.in1[0]) / 2, (WCD.gates.out[1] + WCD.gates.in1[1]) / 2], close2 = { s: 17, cx: (BC[0] + CE[0] + GB[0]) / 3, cy: (BC[1] + CE[1] + GB[1]) / 3, sx: W / 2, sy: 1000 };
  let A = ov, B = ov, u = 0, tiltA = 0, tiltB = 0, rotA = 0, rotB = 0;
  if (t >= 9.0 && t < 9.95) { A = ov; B = close1; u = (t - 9.0) / .95; tiltB = 56; rotB = 3 * Math.PI / 4; }
  else if (t >= 9.95) { A = close1; B = close2; u = (t - 9.95) / 1.75; tiltA = 56; tiltB = 52; rotA = rotB = 3 * Math.PI / 4; }
  const e = ease(u), c = camLerp(A, B, u);
  const tiltDeg = lerp(tiltA, tiltB, e), rot = lerp(rotA, rotB, e), Dm = 2400 / c.s;
  return { ...tilt(c, tiltDeg, Dm, Dm * 5), rot };
}
function strokeW(pts, wm, minPx, col, maxPx = 1e9) {                     // a line whose width is wm metres in perspective (never thinner than minPx)
  let prev = null;
  for (const [x, y] of pts) { const q2 = S(x, y); if (q2 && prev) { g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(q2[0], q2[1]); g.lineWidth = Math.min(maxPx, Math.max(minPx, wm * CAM.s * (q2[2] + prev[2]) / 2)); g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); } prev = q2; }
}
function baseV2(detail, afterWater) {                       // the same flat base; roads keep real widths once the camera is close
  g.fillStyle = C.land; g.fillRect(0, 0, W, H);
  for (const p of G.water) { if (path(p, true)) { g.fillStyle = C.water; g.fill(); } }
  if (afterWater) afterWater();
  if (path(G.boundary, true)) { g.fillStyle = C.boundFill; g.fill(); }
  const rw = { minor: 7, tertiary: 9, secondary: 11, primary: 13, trunk: 15, motorway: 17 }, mp = { minor: .9, tertiary: 1.6, secondary: 2.2, primary: 3, trunk: 3.6, motorway: 4 };
  const cls = ['minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
  if (detail < .02) {
    for (const c of cls) for (const p of G.roads[c]) stroke(p, Math.max(mp[c], rw[c] * CAM.s) + 2.2, c === 'motorway' ? C.hwyCase : c === 'minor' ? C.minorCase : C.majorCase);
    for (const c of cls) for (const p of G.roads[c]) stroke(p, Math.max(mp[c], rw[c] * CAM.s), c === 'motorway' ? C.hwy : C.major);
  } else {
    for (const c of cls) for (const p of G.roads[c]) strokeW(p, rw[c] + 1.6, mp[c] + 2, c === 'motorway' ? C.hwyCase : c === 'minor' ? C.minorCase : C.majorCase);
    for (const c of cls) for (const p of G.roads[c]) strokeW(p, rw[c], mp[c], c === 'motorway' ? C.hwy : C.major);
  }
  stroke(G.boundary, 3, C.bound, { dash: [14, 10] });
}
// 3D helpers: a world polygon at height z, faces shaded by their normal against one light
const LIGHT = [-.45, -.6, .66];
function poly3(pts3, fill, edge) { g.beginPath(); for (let i = 0; i < pts3.length; i++) { const q2 = S(...pts3[i]); if (!q2) return false; i ? g.lineTo(q2[0], q2[1]) : g.moveTo(q2[0], q2[1]); } g.closePath(); g.fillStyle = fill; g.fill(); if (edge) { g.lineWidth = 1.2; g.strokeStyle = edge; g.stroke(); } return true; }
const shadeCol = (rgb, k) => `rgb(${rgb.map(v => Math.round(v * k)).join(',')})`;
function faceShade(a, b, c) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const L = Math.hypot(...n) || 1; n = n.map(x => x / L); if (n[2] < 0) n = n.map(x => -x); return .62 + .38 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]); }
function depthOf(x, y) { const X0 = x - CAM.cx, Y0 = y - CAM.cy, cr = Math.cos(CAM.rot || 0), sr = Math.sin(CAM.rot || 0); return X0 * sr + Y0 * cr; }   // larger = nearer the camera
function prism(foot, z0, z1, wallRGB, roofFn) {             // extruded footprint: walls sorted far -> near, then the roof
  const pts = foot.slice(0, foot[0][0] === foot[foot.length - 1][0] && foot[0][1] === foot[foot.length - 1][1] ? -1 : undefined);
  const walls = pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return { a, b, d: depthOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }).sort((p1, p2) => p1.d - p2.d);
  for (const { a, b } of walls) { const q = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]]; poly3(q, shadeCol(wallRGB, faceShade(...q.slice(0, 3)) * .92), 'rgba(0,0,0,.18)'); }
  if (roofFn) roofFn(pts, z1);
}
function hipRoof(pts, z1, rise, rgb) {                      // eaves out 0.6 m, faces up to an inset ridge polygon
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const out = pts.map(([x, y]) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1; return [x + dx / L * .6, y + dy / L * .6]; });
  const inn = pts.map(([x, y]) => [cx + (x - cx) * .28, cy + (y - cy) * .28]);
  const faces = out.map((a, i) => { const b = out[(i + 1) % out.length], c = inn[(i + 1) % inn.length], d = inn[i]; return { q: [[a[0], a[1], z1], [b[0], b[1], z1], [c[0], c[1], z1 + rise], [d[0], d[1], z1 + rise]], d: depthOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }).sort((p1, p2) => p1.d - p2.d);
  for (const f of faces) poly3(f.q, shadeCol(rgb, faceShade(...f.q.slice(0, 3))), 'rgba(40,25,15,.35)');
  poly3(inn.map(([x, y]) => [x, y, z1 + rise]), shadeCol(rgb, .95));
}
function offsetLine(pts, d) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * d, p[1] + dx / L * d]; }); }
function welcomeCenter(k) {                                 // k: 0 -> 1 the site rises out of the map
  if (k <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, k * 1.6);
  const A = WCD.aisle, lotOut = offsetLine(A, -8.5), lotIn = offsetLine(A, 8.5);
  poly3([...lotOut, ...lotIn.slice().reverse()].map(([x, y]) => [x, y, 0]), '#6B7076');     // the asphalt lot
  for (const side of [-1, 1]) { const ln = offsetLine(A, side * 7.2); for (let i = 1; i < ln.length; i++) { const [a, b] = [ln[i - 1], ln[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 2.8);
    for (let j = 0; j <= n; j++) { const u = j / Math.max(1, n), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
      const p0 = S(x - dy * side * -1 * 0, y), q0 = S(x + (-dy) * side * 1.5, y + dx * side * 1.5), q1 = S(x - (-dy) * side * 2.6, y - dx * side * 2.6); if (q0 && q1) { g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); } } } }
  const B = WCD.bldg, bc = [B.reduce((a, p) => a + p[0], 0) / B.length, B.reduce((a, p) => a + p[1], 0) / B.length];
  const island = B.map(([x, y]) => { const dx = x - bc[0], dy = y - bc[1], L = Math.hypot(dx, dy) || 1; return [x + dx / L * 4, y + dy / L * 4, 0]; });
  poly3(island, '#8A6A4C'); poly3(island.map(([x, y]) => [bc[0] + (x - bc[0]) * 1.06, bc[1] + (y - bc[1]) * 1.06, 0]), null);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4, x = bc[0] + Math.cos(a) * 9.5, y = bc[1] + Math.sin(a) * 6.5, q2 = S(x, y, .8); if (q2) { g.beginPath(); g.ellipse(q2[0], q2[1], 9 * q2[2] * CAM.s / 6, 6 * q2[2] * CAM.s / 6, 0, 0, 7); g.fillStyle = '#5E8A47'; g.fill(); } }
  const h = 4.2 * Math.min(1, k * 1.2);
  const objs = [{ d: depthOf(...bc), draw: () => prism(B, 0, h, [196, 178, 150], (pts, z1) => hipRoof(pts, z1, 3.2 * Math.min(1, k * 1.2), [122, 92, 68])) }];
  const g1 = WCD.gates.out, g2 = WCD.gates.in1, bx = (g1[0] + g2[0]) / 2, by = (g1[1] + g2[1]) / 2;
  const booth = [[bx - 1.2, by - 1.2], [bx + 1.2, by - 1.2], [bx + 1.2, by + 1.2], [bx - 1.2, by + 1.2]];
  objs.push({ d: depthOf(bx, by), draw: () => { poly3(offsetLine([[bx - 3, by], [bx + 3, by]], 0).map(([x, y]) => [x, y, 0]), null); prism(booth, 0, 2.8 * Math.min(1, k * 1.2), [236, 236, 232], (pts, z1) => poly3(pts.map(([x, y]) => [x, y, z1 + .2]), '#B8BDC3', 'rgba(0,0,0,.2)')); } });
  for (const [gk, ln] of [['out', WCD.lanes.out], ['in1', WCD.lanes.in1], ['in2', WCD.lanes.in2]]) {
    const gp = WCD.gates[gk], i = ln.findIndex(q => Math.hypot(q[0] - gp[0], q[1] - gp[1]) < .5), a = ln[Math.max(0, i - 1)], b = ln[Math.min(ln.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const p0 = [gp[0] - dy / L * 1.8, gp[1] + dx / L * 1.8], p1 = [gp[0] + dy / L * 1.8, gp[1] - dx / L * 1.8];
    objs.push({ d: depthOf(...gp), draw: () => { const a3 = S(p0[0], p0[1], 1.05), b3 = S(p1[0], p1[1], 1.05); if (!a3 || !b3) return;
      g.lineCap = 'butt'; g.lineWidth = Math.max(2, .18 * CAM.s * a3[2]); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(a3[0], a3[1]); g.lineTo(b3[0], b3[1]); g.stroke();
      g.setLineDash([Math.max(3, .45 * CAM.s * a3[2]), Math.max(3, .45 * CAM.s * a3[2])]); g.strokeStyle = '#D93025'; g.stroke(); g.setLineDash([]);
      const pz = S(p0[0], p0[1], 0); if (pz) { g.lineWidth = Math.max(2, .25 * CAM.s * a3[2]); g.strokeStyle = '#E8A800'; g.beginPath(); g.moveTo(pz[0], pz[1]); g.lineTo(a3[0], a3[1]); g.stroke(); } } });
  }
  g.restore();
  return objs;
}
// the car: a blue box with a cabin, on the route from Hallet Road (north-west) to the Welcome Center lot
const CARPATH = (() => { const L2 = RT2.s2.leg2, J = WCD.junction; let ij = 0, best = 1e9; L2.forEach((p, i) => { const d = Math.hypot(p[0] - J[0], p[1] - J[1]); if (d < best) { best = d; ij = i; } });
  let i0 = ij, acc = 0; while (i0 > 0 && acc < 95) { acc += Math.hypot(L2[i0][0] - L2[i0 - 1][0], L2[i0][1] - L2[i0 - 1][1]); i0--; }
  const BC = WCD.bldg.reduce((a, p) => [a[0] + p[0] / WCD.bldg.length, a[1] + p[1] / WCD.bldg.length], [0, 0]); let iE = L2.length - 1, bE = 1e9;
  for (let i = ij; i < L2.length; i++) { const d = Math.hypot(L2[i][0] - BC[0], L2[i][1] - BC[1]); if (d < bE) { bE = d; iE = i; } } return L2.slice(i0, iE + 1); })();
const CUM = CARPATH.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - CARPATH[i - 1][0], p[1] - CARPATH[i - 1][1]) : 0), a), []);
function along(dist) { const T = CUM[CUM.length - 1], d = Math.min(T, Math.max(0, dist)); let i = 1; while (i < CUM.length - 1 && CUM[i] < d) i++; const u = (d - CUM[i - 1]) / ((CUM[i] - CUM[i - 1]) || 1);
  return [CARPATH[i - 1][0] + (CARPATH[i][0] - CARPATH[i - 1][0]) * u, CARPATH[i - 1][1] + (CARPATH[i][1] - CARPATH[i - 1][1]) * u]; }
function carDraw(t) {
  const T = CUM[CUM.length - 1], u = clamp01((t - 9.55) / 2.0); if (t < 9.4) return null;
  const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;   // smooth start and a gentle stop at the lot
  const d = T * e, [x, y] = along(d), [ax, ay] = along(d + 4), [bx2, by2] = along(d - 4);
  let hx = ax - bx2, hy = ay - by2; const L = Math.hypot(hx, hy) || 1; hx /= L; hy /= L; const nx = -hy, ny = hx;
  const box = (l0, l1, w, z0, z1) => { const c = [[l0, -w], [l1, -w], [l1, w], [l0, w]].map(([a, b]) => [x + hx * a + nx * b, y + hy * a + ny * b]); return c; };
  return { d: depthOf(x, y), draw: () => {
    const pulse = .5 + .5 * Math.sin(t * 7), glow = [], ring = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; glow.push([x + Math.cos(a) * (7.5 + pulse), y + Math.sin(a) * (7.5 + pulse), 0]); ring.push([x + Math.cos(a) * (9 + 2 * pulse), y + Math.sin(a) * (9 + 2 * pulse), 0]); }
    poly3(glow, 'rgba(26,115,232,.30)'); g.save(); g.globalAlpha *= .8 - .5 * pulse; poly3(ring, null); g.lineWidth = 3; g.strokeStyle = '#1A73E8'; g.stroke(); g.restore();
    const K2 = 1.6;                                           // drawn a little larger than life so it reads on the map
    prism(box(-2.3 * K2, 2.3 * K2, .95 * K2), .25, 1.0 * K2, [26, 115, 232], (pts, z1) => poly3(pts.map(([px, py]) => [px, py, z1]), '#2B7DF0', 'rgba(0,0,0,.25)'));
    prism(box(-1.4 * K2, .9 * K2, .8 * K2), 1.0 * K2, 1.5 * K2, [44, 58, 85], (pts, z1) => poly3(pts.map(([px, py]) => [px, py, z1]), '#E8EEF8', 'rgba(0,0,0,.25)'));
  } };
}
const LEG2TRIM = {}; for (const k of ['s1', 's2', 's3']) { const L2 = RT2[k].leg2, CE = CARPATH[CARPATH.length - 1]; let iE = L2.length - 1, b = 1e9; L2.forEach((p, i) => { const d = Math.hypot(p[0] - CE[0], p[1] - CE[1]); if (d < b) { b = d; iE = i; } }); LEG2TRIM[k] = L2.slice(0, iE + 1); }
function sceneVideo2(t) {
  CAM = camV2(t);
  const detail = clamp01((t - 9.0) / .9);
  baseV2(detail);
  // routes: start -> stop (0.3-4.9 s), stop -> Welcome Center (5.0-8.9 s); widths stay readable as the camera closes in
  const rw = (u2) => Math.max(8, 3.2 * CAM.s);
  ORDER.forEach((k, i) => { const u1 = ease((t - .3 - i * .2) / 4.2), u2 = ease((t - 5.0 - i * .15) / 3.6);
    const L2 = detail > .3 ? LEG2TRIM[k] : RT2[k].leg2, pts = u2 > 0 ? [...RT2[k].leg1, ...upto(L2, u2)] : upto(RT2[k].leg1, u1); if (u1 <= 0) return;
    if (detail < .02) { stroke(pts, rw() + 5, C.routeCase); stroke(pts, rw(), C.route); } else { strokeW(pts, 2.8, 9, C.routeCase, 30); strokeW(pts, 2.0, 6, C.route, 22); } });
  const objs = welcomeCenter(clamp01((t - 9.25) / .6)) || [];
  const car = carDraw(t); if (car) objs.push(car);
  objs.sort((a, b) => a.d - b.d).forEach(o => o.draw());
  const fadeMarkers = 1 - detail;
  if (fadeMarkers > 0) { g.save(); g.globalAlpha = fadeMarkers;
    ORDER.forEach((k, i) => { const kk = clamp01((t - .1 - i * .08) / .25); if (kk > 0) startDot(...G.points[k], .6 + .4 * kk); });
    ORDER.forEach((k, i) => { const reach = .3 + i * .2 + 4.2, kk = clamp01((t - reach + .1) / .25); if (kk > 0) stopDot(...RT2[k].stop, .6 + .4 * kk); });
    const kp = clamp01((t - 8.5) / .3); if (kp > 0) pin(...WCD.aisle[WCD.aisle.length - 1], 1.1 * (.6 + .4 * kp));
    g.restore(); }
  if (detail > .5) { g.save(); g.globalAlpha = clamp01((detail - .5) * 2); nameOn('Hallet Road', WCD.junction, -30); nameOn('Penn Estates Drive', WCD.junction, 0, WCD.lanes.pe); g.restore(); }
  credit();
}
function nameOn(nm, J, off, line) {                        // a street name laid along its road, a set distance from the junction
  let pts = line ? line.slice().reverse() : null;
  if (!pts) { let best = null, bd = 1e9; for (const p of G.names[nm] || []) for (let i = 0; i < p.length; i++) { const d = Math.hypot(p[i][0] - J[0], p[i][1] - J[1]); if (d < bd) { bd = d; best = [p, i]; } }
    if (!best) return; const [p, i] = best, dir = off < 0 ? -1 : 1; pts = []; for (let k = i; k >= 0 && k < p.length; k += dir) pts.push(p[k]); }
  const L = Math.abs(off) || 55; let acc = 0, k = 1; while (k < pts.length - 1 && acc + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) < L) { acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); k++; }
  const A = S(...pts[k - 1]), B = S(...pts[Math.min(pts.length - 1, k)]); if (!A || !B) return;
  let a = Math.atan2(B[1] - A[1], B[0] - A[0]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
  g.save(); g.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); g.rotate(a); g.font = '600 36px Jost'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 9; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(nm, 0, 0); g.fillStyle = '#3C4043'; g.fillText(nm, 0, 0); g.restore(); }
function stopDot(x, y, k = 1) { const P0 = S(x, y); if (!P0) return; const [X, Y] = P0; g.beginPath(); g.arc(X, Y, 15 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6 * k; g.strokeStyle = C.ink; g.stroke(); g.beginPath(); g.arc(X, Y, 5.5 * k, 0, 7); g.fillStyle = C.ink; g.fill(); }
// ───────── VIDEO 3 (10 s): the car leaves the Welcome Center (zone 1) and drives Penn Estates Drive to the pool, playground and
// clubhouse (zone 2, a 1 s stop in the lot), then on to the sports courts (zone 3), where it parks for the last 2 s. The camera follows
// the car the whole time; zones 2 and 3 are part of the 3D base and come into view as the car approaches. Footprints of the pools,
// the pool lot aisle, the courts, the field and the ball diamond are OpenStreetMap's; the clubhouse, playground, deck and the small
// lot at the courts are laid out after the creator's reference images.
const RT3 = await (await fetch('routes3.json')).json();
const frameFn = F => (a, b, z) => { const q = [F.o[0] + F.a[0] * a + F.b[0] * b, F.o[1] + F.a[1] * a + F.b[1] * b]; return z === undefined ? q : [q[0], q[1], z]; };
const Z2 = frameFn(RT3.z2.frame), Z3 = frameFn(RT3.z3.frame);
const rectF = (F, a0, a1, b0, b1) => [F(a0, b0), F(a1, b0), F(a1, b1), F(a0, b1)];
function flat(pts, fill, edge, lw = 1.4) { if (!poly3(pts.map(p => [p[0], p[1], 0]), fill)) return; if (edge) { g.lineWidth = lw; g.strokeStyle = edge; g.stroke(); } }
const gl = (pts, col = 'rgba(255,255,255,.95)', wm = .12, minPx = 1.2) => strokeW(pts, wm, minPx, col);
function seg3(p, q, wm, minPx, col) { const A = S(...p), B = S(...q); if (!A || !B) return; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineWidth = Math.max(minPx, wm * CAM.s * (A[2] + B[2]) / 2); g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }
function outline3(pts3, col, wPx) { g.beginPath(); for (let i = 0; i < pts3.length; i++) { const q2 = S(...pts3[i]); if (!q2) return; i ? g.lineTo(q2[0], q2[1]) : g.moveTo(q2[0], q2[1]); } g.lineWidth = wPx; g.strokeStyle = col; g.stroke(); }
const circF = (F, x, y, r, a0 = 0, a1 = Math.PI * 2, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return F(x + Math.cos(a) * r, y + Math.sin(a) * r); });
function courtF(P) {                                         // a court's own frame from its OSM footprint: x along the long side, y across
  const p = P.slice(0, 4), c = [p.reduce((s2, q) => s2 + q[0], 0) / 4, p.reduce((s2, q) => s2 + q[1], 0) / 4];
  const e1 = [p[1][0] - p[0][0], p[1][1] - p[0][1]], e2 = [p[2][0] - p[1][0], p[2][1] - p[1][1]], l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
  const [ax, L, Wd] = l1 >= l2 ? [[e1[0] / l1, e1[1] / l1], l1, l2] : [[e2[0] / l2, e2[1] / l2], l2, l1], ay = [-ax[1], ax[0]];
  return { c, ax, L, Wd, F: (x, y, z) => { const q = [c[0] + ax[0] * x + ay[0] * y, c[1] + ax[1] * x + ay[1] * y]; return z === undefined ? q : [q[0], q[1], z]; } }; }
const facing = (a, b, ctr) => { const mx = (a[0] + b[0]) / 2 - ctr[0], my = (a[1] + b[1]) / 2 - ctr[1]; return mx * Math.sin(CAM.rot || 0) + my * Math.cos(CAM.rot || 0) > 0; };
function wallQuad(a, b, u0, u1, z0, z1, col, edge) { const P = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; const p0 = P(u0), p1 = P(u1);
  poly3([[p0[0], p0[1], z0], [p1[0], p1[1], z0], [p1[0], p1[1], z1], [p0[0], p0[1], z1]], col, edge); }
// a cabin with a gable roof: walls, a stone footing, windows and a door on the walls that face the camera, then the roof
function house(F, a0, a1, b0, b1, H, rise, o) {
  const foot = rectF(F, a0, a1, b0, b1), ctr = F((a0 + a1) / 2, (b0 + b1) / 2);
  return { d: depthOf(...ctr), draw: () => prism(foot, 0, H, o.wall, () => {
    for (let i = 0; i < 4; i++) { const a = foot[i], b = foot[(i + 1) % 4]; if (!facing(a, b, ctr)) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (o.stone) wallQuad(a, b, 0, 1, 0, .8, o.stone, 'rgba(0,0,0,.15)');
      const nW = Math.max(1, Math.floor(L / 4.2)); for (let k = 0; k < nW; k++) { const uc = (k + .5) / nW, hw = .55 / L;
        if (o.door && i % 2 === 0 && k === Math.floor(nW / 2)) wallQuad(a, b, uc - .5 / L, uc + .5 / L, 0, 2.1, '#5A3B26', 'rgba(0,0,0,.3)');
        else wallQuad(a, b, uc - hw, uc + hw, 1.3, 2.4, '#2F3A45', 'rgba(255,255,255,.55)'); } }
    const ov = .6, m = (b0 + b1) / 2, e = [F(a0 - ov, b0 - ov, H), F(a1 + ov, b0 - ov, H), F(a1 + ov, b1 + ov, H), F(a0 - ov, b1 + ov, H)], r0 = F(a0 - ov, m, H + rise), r1 = F(a1 + ov, m, H + rise);
    for (const tri of [[F(a0, b0, H), F(a0, b1, H), F(a0, m, H + rise)], [F(a1, b0, H), F(a1, b1, H), F(a1, m, H + rise)]]) poly3(tri, shadeCol(o.wall, faceShade(...tri) * .92), 'rgba(0,0,0,.18)');
    const faces = [[e[0], e[1], r1, r0], [e[2], e[3], r0, r1]].map(q => ({ q, d: depthOf((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2) })).sort((p1, p2) => p1.d - p2.d);
    for (const f of faces) poly3(f.q, shadeCol(o.roof, faceShade(...f.q.slice(0, 3))), 'rgba(40,25,15,.4)');
    seg3(r0, r1, .15, 1.2, shadeCol(o.roof, .7)); }) }; }
function box3(F, a0, a1, b0, b1, z0, z1, rgb, top) { const foot = rectF(F, a0, a1, b0, b1), ctr = F((a0 + a1) / 2, (b0 + b1) / 2);
  return { d: depthOf(...ctr), draw: () => prism(foot, z0, z1, rgb, (pts, zz) => poly3(pts.map(([x, y]) => [x, y, zz]), top || shadeCol(rgb, 1.08), 'rgba(0,0,0,.2)')) }; }
function tree(p, r, h) { return { d: depthOf(...p), draw: () => {
  const sh = S(p[0] + r * .45, p[1] + r * .25, 0), top = S(p[0], p[1], h * .72); if (!sh || !top) return;
  g.beginPath(); g.ellipse(sh[0], sh[1], r * CAM.s * sh[2], r * CAM.s * sh[2] * .6, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.10)'; g.fill();
  seg3([p[0], p[1], 0], [p[0], p[1], h * .5], .35, 1.5, '#7A5A3C');
  const R = r * CAM.s * top[2], grd = g.createRadialGradient(top[0] - R * .35, top[1] - R * .45, R * .1, top[0], top[1], R);
  grd.addColorStop(0, '#9BCB78'); grd.addColorStop(1, '#4E8A3B'); g.beginPath(); g.arc(top[0], top[1], R, 0, 7); g.fillStyle = grd; g.fill(); } }; }
// ── zone 2: the pool lot (OSM aisle 930560236), clubhouse, playground, pool deck with the two OSM pools, a pool house
const Z2A = RT3.z2.aisle;
function stalls(A, off, skip0, skip1) { for (const side of [-1, 1]) { const ln = offsetLine(A, side * off); let acc = 0;
  for (let i = 1; i < ln.length; i++) { const a = ln[i - 1], b = ln[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
    for (let s2 = 1.4; s2 < L; s2 += 2.8) { const dd = acc + s2; if (dd < skip0 || dd > skip1) continue; const x = a[0] + dx * s2, y = a[1] + dy * s2;
      gl([[x + dy * side * 1.6, y - dx * side * 1.6], [x - dy * side * 2.4, y + dx * side * 2.4]], 'rgba(255,255,255,.85)', .12, 1.2); } acc += L; } } }
function zone2Flat() {
  flat(rectF(Z2, -15, 21, -9, -.5), '#CFE2C0', '#BAC3CA', 2);                                   // the grass island inside the loop
  const lo = offsetLine(Z2A, -7.5), li = offsetLine(Z2A, 7.5); flat([...lo, ...li.slice().reverse()], '#6B7076');
  stalls(Z2A, 6.6, 9, 52);
  for (const r of [[-34, -24, 16, 22], [-62, -24, 21, 24.5], [-36, -33, 8, 21], [-63, -60, 8, 21]]) flat(rectF(Z2, ...r), '#E4DFD4', '#D2CBBE');   // walks
  const oct = [[-59, -6], [-37, -6], [-34, -3], [-34, 5], [-37, 8], [-59, 8], [-62, 5], [-62, -3]].map(([a, b]) => Z2(a, b));
  flat(oct, '#C99F69'); gl([...oct, oct[0]], '#8B6A47', .5, 2);                                  // playground mulch
  const deck = [[-61, 20], [-61, 48], [-108, 48], [-108, 29], [-85, 29], [-85, 20]].map(([a, b]) => Z2(a, b));
  flat(deck, '#E6E1D6', '#CFC8BA', 2);
  for (let a = -106; a < -61; a += 3) gl([Z2(a, 29.5), Z2(a, 47.5)], 'rgba(0,0,0,.05)', .06, .8);
  for (const P of RT3.z2.pools) { if (!poly3(P.map(([x, y]) => [x, y, 0]), '#3FA9E6')) continue; g.save(); g.clip();
    const K = courtF(P); for (let k = -K.Wd; k <= K.Wd; k += 1.6) { const pts = []; for (let x = -K.L / 2 - 1; x <= K.L / 2 + 1; x += .8) pts.push(K.F(x, k + Math.sin(x * 1.3 + k * 2) * .35)); gl(pts, 'rgba(190,232,252,.55)', .12, 1); }
    g.restore(); gl([...P], '#FFFFFF', .45, 2); }
}
function zone2Objs() {
  const o = [];
  o.push(house(Z2, -46, -32, 10, 20, 3.4, 2.6, { wall: [150, 100, 62], roof: [112, 74, 48], stone: '#8E8A84', door: true }));
  o.push(house(Z2, -58, -52, 38, 44, 2.6, 1.6, { wall: [226, 214, 190], roof: [120, 80, 55] }));
  // playground: two towers with a bridge, three slides, a swing set, a climbing net, monkey bars, a bench
  const tower = (a, b, roof) => { const P = [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]].map(([x, y]) => [a + x, b + y]);
    return { d: depthOf(...Z2(a, b)), draw: () => { for (const [x, y] of P) seg3(Z2(x, y, 0), Z2(x, y, 2.7), .16, 1.4, '#D9C27A');
      poly3(P.map(([x, y]) => Z2(x, y, 1.5)), '#A87A4E', 'rgba(0,0,0,.25)');
      const apex = Z2(a, b, 3.9), E = P.map(([x, y]) => Z2(x + Math.sign(x - a) * .25, y + Math.sign(y - b) * .25, 2.7));
      E.map((p, i) => ({ q: [p, E[(i + 1) % 4], apex], d: depthOf((p[0] + E[(i + 1) % 4][0]) / 2, (p[1] + E[(i + 1) % 4][1]) / 2) })).sort((p1, p2) => p1.d - p2.d).forEach(f => poly3(f.q, shadeCol(roof, faceShade(...f.q)), 'rgba(0,0,0,.25)')); } }; };
  o.push(tower(-52, 2.5, [214, 64, 52]), tower(-45, 3, [52, 110, 210]));
  const slide = (p0, p1, w, col) => ({ d: depthOf((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2), draw: () => { const A = Z2(...p0.slice(0, 2)), B = Z2(...p1.slice(0, 2)), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2;
    poly3([[A[0] + nx, A[1] + ny, p0[2]], [B[0] + nx, B[1] + ny, p1[2]], [B[0] - nx, B[1] - ny, p1[2]], [A[0] - nx, A[1] - ny, p0[2]]], col, 'rgba(0,0,0,.3)'); } });
  o.push({ d: depthOf(...Z2(-48.5, 2.7)), draw: () => poly3([Z2(-50.9, 2.0, 1.5), Z2(-46.1, 2.4, 1.5), Z2(-46.1, 3.4, 1.5), Z2(-50.9, 3.0, 1.5)], '#B98A5C', 'rgba(0,0,0,.3)') });
  o.push(slide([-53.1, 1.2, 1.5], [-56, -3, .2], .9, '#F2C230'), slide([-44.5, 1.9, 1.5], [-41.5, -2.5, .2], .9, '#E04A3A'), slide([-43.9, 4, 1.5], [-40.8, 6.8, .2], .9, '#3B82D6'));
  o.push({ d: depthOf(...Z2(-38, 2.5)), draw: () => { const top = [Z2(-38, -.8, 2.4), Z2(-38, 5.8, 2.4)];
    for (const [bb, tz] of [[-.8, 0], [5.8, 1]]) { seg3(Z2(-39.3, bb, 0), top[tz], .14, 1.3, '#3A6FB5'); seg3(Z2(-36.7, bb, 0), top[tz], .14, 1.3, '#3A6FB5'); }
    seg3(top[0], top[1], .16, 1.4, '#3A6FB5');
    for (const bb of [1.2, 3.8]) { seg3(Z2(-38, bb - .3, 2.4), Z2(-38, bb - .3, .6), .05, 1, '#555'); seg3(Z2(-38, bb + .3, 2.4), Z2(-38, bb + .3, .6), .05, 1, '#555'); poly3([Z2(-38.2, bb - .35, .6), Z2(-37.8, bb - .35, .6), Z2(-37.8, bb + .35, .6), Z2(-38.2, bb + .35, .6)], '#222'); } } });
  o.push({ d: depthOf(...Z2(-58, 4.5)), draw: () => { const C0 = [[-59.6, 3], [-56.4, 3], [-56.4, 6.2], [-59.6, 6.2]], apex = Z2(-58, 4.6, 3.3);
    for (const z of [1.1, 2.2]) { const k = 1 - z / 3.3; outline3([...C0, C0[0]].map(([a, b]) => Z2(-58 + (a + 58) * k, 4.6 + (b - 4.6) * k, z)), '#C8442F', 1.4); }
    for (const [a, b] of C0) seg3(Z2(a, b, 0), apex, .1, 1.3, '#C8442F'); } });
  o.push({ d: depthOf(...Z2(-57.5, -2.5)), draw: () => { for (const bb of [-3.1, -1.9]) { seg3(Z2(-60.5, bb, 2.0), Z2(-54.5, bb, 2.0), .1, 1.3, '#E0A21E'); seg3(Z2(-60.5, bb, 0), Z2(-60.5, bb, 2.0), .1, 1.3, '#E0A21E'); seg3(Z2(-54.5, bb, 0), Z2(-54.5, bb, 2.0), .1, 1.3, '#E0A21E'); }
    for (let a = -60; a <= -55; a += .8) seg3(Z2(a, -3.1, 2.0), Z2(a, -1.9, 2.0), .06, 1, '#E0A21E'); } });
  o.push(box3(Z2, -42, -40.2, -5.2, -4.6, 0, .45, [140, 98, 60]));
  for (const [a0, a1, b0, b1] of [[-101, -100.3, 44.3, 46.5], [-97, -96.3, 44.3, 46.5], [-93, -92.3, 44.3, 46.5], [-64, -61.8, 27, 27.7], [-64, -61.8, 31, 31.7], [-64, -61.8, 35, 35.7]]) o.push(box3(Z2, a0, a1, b0, b1, 0, .35, [245, 245, 240]));
  for (const [a, b] of [[-67.5, 24.6], [-87.5, 38]]) o.push({ d: depthOf(...Z2(a, b)), draw: () => { for (const db of [-.4, .4]) { seg3(Z2(a, b + db, 0), Z2(a, b + db, .9), .06, 1.2, '#C9CED4'); seg3(Z2(a, b + db, .9), Z2(a + (a < -80 ? -.5 : .5), b + db, .6), .06, 1.2, '#C9CED4'); } } });
  for (const [a, b, r] of [[-5, -4.5, 3.2], [10, -4.5, 3], [-12, 22, 3.6], [5, 23, 3.4], [20, 21, 3.2], [-66, 12, 3.4], [-112, 38, 3.8], [-104, 53, 3.6], [-80, 53, 3.4], [-48, 30, 3.2], [-30, 28, 3.4], [-70, -6, 3]]) o.push(tree(Z2(a, b), r, r * 2.4));
  return o;
}
// ── zone 3: the courts (OSM pitches), the field and ball diamond on the recreation ground, and a small lot off Penn Estates Drive
const PIT = RT3.z3.pitches, BB = PIT.filter(p => p.sport === 'basketball'), TN = PIT.filter(p => p.sport === 'tennis'), VB = PIT.find(p => p.sport === 'beachvolleyball'), BS = PIT.find(p => p.sport === 'baseball');
function zone3Flat() {
  flat(RT3.z3.ground, '#E7E2CB'); gl([...RT3.z3.ground], 'rgba(255,255,255,.9)', .25, 1.5);
  // the lot by the courts, its driveway and a walk to the courts
  flat(rectF(Z3, 8, 20, 1.5, 9), '#6B7076'); flat(rectF(Z3, -6, 32, 8, 22), '#6B7076');
  for (let a = -4.6; a <= 30.6; a += 2.8) gl([Z3(a, 16.2), Z3(a, 21.6)], 'rgba(255,255,255,.85)', .12, 1.2);
  flat(rectF(Z3, 3, 7, 22, 30), '#E4DFD4', '#D2CBBE');
  // the field with its lines and the ball diamond (home plate at the OSM apex)
  const fl = rectF(Z3, 54, 96, 36, 68); gl([...fl, fl[0]], '#fff', .14, 1.3); gl([Z3(75, 36), Z3(75, 68)], '#fff', .14, 1.3); gl(circF(Z3, 75, 52, 6), '#fff', .14, 1.3);
  for (const [a0, a1] of [[54, 61], [96, 89]]) gl([Z3(a0, 44), Z3(a1, 44), Z3(a1, 60), Z3(a0, 60)], '#fff', .14, 1.3);
  const P = BS.pts, H = P[0], arc = P.slice(1, -1), m = arc.reduce((a, q) => [a[0] + q[0] / arc.length, a[1] + q[1] / arc.length], [0, 0]);
  const dl = Math.hypot(m[0] - H[0], m[1] - H[1]), dir = [(m[0] - H[0]) / dl, (m[1] - H[1]) / dl], R = (v, th) => [v[0] * Math.cos(th) - v[1] * Math.sin(th), v[0] * Math.sin(th) + v[1] * Math.cos(th)];
  const at = (v, d) => [H[0] + v[0] * d, H[1] + v[1] * d];
  flat(P, '#DCDDB9');
  const dirt = [H]; for (let i = 0; i <= 16; i++) dirt.push(at(R(dir, -Math.PI / 4 - .05 + (Math.PI / 2 + .1) * i / 16), 20)); flat(dirt, '#DDA36D');
  const B1 = at(R(dir, -Math.PI / 4), 13.5), B2 = at(dir, 19.1), B3 = at(R(dir, Math.PI / 4), 13.5);
  const inset = q => [H[0] + (q[0] - H[0]) * .82 + dir[0] * 1.6, H[1] + (q[1] - H[1]) * .82 + dir[1] * 1.6];
  flat([inset(H), inset(B1), inset(B2), inset(B3)], '#DCDDB9'); flat(circF((x, y) => [x, y], H[0], H[1], 2.6, 0, Math.PI * 2, 18), '#DDA36D');
  flat(circF((x, y) => [x, y], ...at(dir, 9.5), 1.6, 0, Math.PI * 2, 16), '#D4975F');
  for (const s2 of [-1, 1]) gl([H, at(R(dir, s2 * Math.PI / 4), 30)], '#fff', .12, 1.2);
  for (const b of [B1, B2, B3, H]) flat(circF((x, y) => [x, y], b[0], b[1], .45, Math.PI / 4, Math.PI * 2 + Math.PI / 4, 4), '#fff');
  // courts: surrounds, surfaces, lines
  for (const p of TN) { const K = courtF(p.pts); flat(rectF(K.F, -K.L / 2 - 5.2, K.L / 2 + 5.2, -K.Wd / 2 - 2.4, K.Wd / 2 + 2.4), '#93A6BA'); }
  for (const p of BB) { const K = courtF(p.pts); flat(rectF(K.F, -K.L / 2 - 1.4, K.L / 2 + 1.4, -K.Wd / 2 - 1.4, K.Wd / 2 + 1.4), '#93A6BA'); }
  for (const p of TN) { const K = courtF(p.pts), F = K.F, hl = K.L / 2, hw = K.Wd / 2; flat(rectF(F, -hl, hl, -hw, hw), '#3E6BAA');
    const o = rectF(F, -hl, hl, -hw, hw); gl([...o, o[0]]); for (const s2 of [-1, 1]) gl([F(-hl, s2 * (hw - 1.37)), F(hl, s2 * (hw - 1.37))]);
    for (const s2 of [-1, 1]) gl([F(s2 * 6.4, -(hw - 1.37)), F(s2 * 6.4, hw - 1.37)]); gl([F(-6.4, 0), F(6.4, 0)]); }
  for (const p of BB) { const K = courtF(p.pts), F = K.F, hl = K.L / 2, hw = K.Wd / 2, full = p.hoops >= 2; flat(rectF(F, -hl, hl, -hw, hw), '#4573B0');
    const o = rectF(F, -hl, hl, -hw, hw); gl([...o, o[0]]);
    if (full) { gl([F(0, -hw), F(0, hw)]); gl(circF(F, 0, 0, 1.8)); }
    for (const s2 of full ? [-1, 1] : [1]) { const xb = s2 * hl, kd = Math.min(5.8, K.L * .42), r3 = Math.min(6.75, hw - .5), xh = s2 * (hl - 1.6);
      flat(rectF(F, xb, xb - s2 * kd, -2.45, 2.45), '#2F5D9A'); gl([F(xb, -2.45), F(xb - s2 * kd, -2.45), F(xb - s2 * kd, 2.45), F(xb, 2.45)]); gl(circF(F, xb - s2 * kd, 0, 1.8));
      const arcP = []; for (let i = 0; i <= 24; i++) { const th = -Math.PI / 2 + Math.PI * i / 24; arcP.push(F(xh - s2 * r3 * Math.cos(th), r3 * Math.sin(th))); }
      gl([F(xb, -r3), ...arcP, F(xb, r3)]); } }
  { const K = courtF(VB.pts), F = K.F, hl = K.L / 2, hw = K.Wd / 2; flat(rectF(F, -hl, hl, -hw, hw), '#EAD5A8'); gl([...rectF(F, -hl, hl, -hw, hw), F(-hl, -hw)], '#B88A5A', .4, 2);
    gl([F(-8, -4), F(8, -4), F(8, 4), F(-8, 4), F(-8, -4)], 'rgba(150,110,70,.6)', .1, 1.1); }
}
function zone3Objs() {
  const o = [];
  for (const p of BB) { const K = courtF(p.pts), F = K.F, hl = K.L / 2;
    for (const s2 of p.hoops >= 2 ? [-1, 1] : [1]) { const xbb = s2 * (hl - 1.2);
      o.push({ d: depthOf(...F(s2 * (hl + .6), 0)), draw: () => { seg3(F(s2 * (hl + .6), 0, 0), F(s2 * (hl + .6), 0, 3.6), .14, 1.5, '#5F6368'); seg3(F(s2 * (hl + .6), 0, 3.6), F(xbb, 0, 3.5), .1, 1.2, '#5F6368');
        poly3([F(xbb, -.9, 2.9), F(xbb, .9, 2.9), F(xbb, .9, 4.0), F(xbb, -.9, 4.0)], '#FFFFFF', 'rgba(0,0,0,.4)');
        outline3(circF((x, y) => F(x, y, 3.05), s2 * (hl - 1.6), 0, .25, 0, Math.PI * 2, 12), '#E8710A', 1.6); } }); } }
  for (const p of TN) { const K = courtF(p.pts), F = K.F, hw = K.Wd / 2 + .9;
    o.push({ d: depthOf(...F(0, 0)), draw: () => { poly3([F(0, -hw, .05), F(0, hw, .05), F(0, hw, 1.0), F(0, -hw, .95)], 'rgba(25,30,35,.45)'); seg3(F(0, -hw, .95), F(0, hw, 1.0), .07, 1.4, '#FFFFFF');
      for (const s2 of [-1, 1]) seg3(F(0, s2 * hw, 0), F(0, s2 * hw, 1.07), .1, 1.4, '#3C4043'); } }); }
  { const K = courtF(VB.pts), F = K.F; o.push({ d: depthOf(...F(0, 0)), draw: () => { for (const s2 of [-1, 1]) seg3(F(0, s2 * 5, 0), F(0, s2 * 5, 2.55), .12, 1.4, '#6B4E33');
    poly3([F(0, -5, 1.55), F(0, 5, 1.55), F(0, 5, 2.43), F(0, -5, 2.43)], 'rgba(25,25,25,.35)'); seg3(F(0, -5, 2.43), F(0, 5, 2.43), .07, 1.3, '#FFFFFF'); } }); }
  for (const a of [54.3, 95.7]) o.push({ d: depthOf(...Z3(a, 52)), draw: () => { const back = a < 75 ? -1.2 : 1.2; for (const b of [49.5, 54.5]) { seg3(Z3(a, b, 0), Z3(a, b, 2), .1, 1.3, '#FFFFFF'); seg3(Z3(a, b, 2), Z3(a + back, b, 0), .05, 1, 'rgba(255,255,255,.7)'); }
    seg3(Z3(a, 49.5, 2), Z3(a, 54.5, 2), .1, 1.3, '#FFFFFF'); seg3(Z3(a + back, 49.5, 0), Z3(a + back, 54.5, 0), .05, 1, 'rgba(255,255,255,.7)'); } });
  { const P = BS.pts, H = P[0], arc = P.slice(1, -1), m = arc.reduce((a, q) => [a[0] + q[0] / arc.length, a[1] + q[1] / arc.length], [0, 0]), dl = Math.hypot(m[0] - H[0], m[1] - H[1]), dir = [(m[0] - H[0]) / dl, (m[1] - H[1]) / dl];
    for (const s2 of [-1, 1]) { const th = s2 * 1.15, v = [dir[0] * Math.cos(th) - dir[1] * Math.sin(th), dir[0] * Math.sin(th) + dir[1] * Math.cos(th)], c = [H[0] + v[0] * 11, H[1] + v[1] * 11], K = { o: c, a: dir, b: [-dir[1], dir[0]] };
      o.push(box3(frameFn(K), -2.2, 2.2, -.7, .7, 0, 1.9, [170, 176, 182], '#8B949C')); } }
  o.push(box3(Z3, -9.5, -8, 36, 44, 0, .9, [160, 120, 80]), box3(Z3, -9.5, -8, 46, 54, 0, .9, [160, 120, 80]), box3(Z3, 33.5, 34.3, 30, 33, 0, .45, [140, 98, 60]));
  for (const [a, b, r] of [[-38, 18, 3.6], [-20, 20, 3.2], [40, 22, 3.4], [52, 24, 3.6], [70, 26, 3.4], [88, 25, 3.6], [104, 22, 3.4], [-42, 66, 3.8], [20, 74, 3.6], [60, 78, 3.8], [100, 90, 3.6], [140, 100, 3.8], [36, 14, 3]]) o.push(tree(Z3(a, b), r, r * 2.4));
  return o;
}
// ── the car: Welcome Center lot -> pool lot (stop 3-4 s) -> the lot by the courts (parked 8-10 s)
const P3 = (() => { const p = [...RT3.leg1]; for (const q of RT3.leg2) { const l = p[p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > .05) p.push(q); }
  for (let i = 1; i <= 14; i++) { const u = i / 14; p.push(Z3(2 * (1 - u) * u * 13 + u * u * 14, u * u * 9)); } p.push(Z3(14, 12.5), Z3(14, 16.5)); return p; })();
const CUM3 = P3.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - P3[i - 1][0], p[1] - P3[i - 1][1]) : 0), a), []);
const DA3 = CUM3[RT3.leg1.length - 1], DT3 = CUM3[CUM3.length - 1];
function along3(dist) { const d = Math.min(DT3, Math.max(0, dist)); let i = 1; while (i < CUM3.length - 1 && CUM3[i] < d) i++; const u = (d - CUM3[i - 1]) / ((CUM3[i] - CUM3[i - 1]) || 1);
  return [P3[i - 1][0] + (P3[i][0] - P3[i - 1][0]) * u, P3[i - 1][1] + (P3[i][1] - P3[i - 1][1]) * u]; }
const ease2 = u => { u = clamp01(u); return u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
const carDist3 = t => t < 3 ? DA3 * ease2(t / 3) : t < 4 ? DA3 : t < 8 ? DA3 + (DT3 - DA3) * ease2((t - 4) / 4) : DT3;
function car3(t) { const d = carDist3(t), [x, y] = along3(d), [ax, ay] = along3(d + 4), [bx2, by2] = along3(d - 4); return carAt(x, y, ax - bx2, ay - by2, t); }
function carAt(x, y, hx, hy, t) {
  const K2 = Math.min(2.6, Math.max(1.6, 12 / CAM.s)); const L = Math.hypot(hx, hy) || 1; hx /= L; hy /= L; const nx = -hy, ny = hx;
  const box = (l0, l1, w) => [[l0, -w], [l1, -w], [l1, w], [l0, w]].map(([a, b]) => [x + hx * a + nx * b, y + hy * a + ny * b]);
  return { d: depthOf(x, y) + 3, draw: () => {
    const pulse = .5 + .5 * Math.sin(t * 7), kk = K2 / 1.6, glow = [], ring = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; glow.push([x + Math.cos(a) * (7.5 + pulse) * kk, y + Math.sin(a) * (7.5 + pulse) * kk, 0]); ring.push([x + Math.cos(a) * (9 + 2 * pulse) * kk, y + Math.sin(a) * (9 + 2 * pulse) * kk, 0]); }
    poly3(glow, 'rgba(26,115,232,.30)'); g.save(); g.globalAlpha *= .8 - .5 * pulse; poly3(ring, null); g.lineWidth = 3; g.strokeStyle = '#1A73E8'; g.stroke(); g.restore();
    prism(box(-2.3 * K2, 2.3 * K2, .95 * K2), .25, 1.0 * K2, [26, 115, 232], (pts, z1) => poly3(pts.map(([px, py]) => [px, py, z1]), '#2B7DF0', 'rgba(0,0,0,.25)'));
    prism(box(-1.4 * K2, .9 * K2, .8 * K2), 1.0 * K2, 1.5 * K2, [44, 58, 85], (pts, z1) => poly3(pts.map(([px, py]) => [px, py, z1]), '#E8EEF8', 'rgba(0,0,0,.25)')); } };
}
// ── the camera: follows the car (smoothed), zooms out on the open road, in at each zone, and leans toward the zone while parked
function mono(keys, t) {                                     // monotone cubic through (time, value) keys: no overshoot
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const tt = 3 / Math.sqrt(h); m[i] = tt * a * d[i]; m[i + 1] = tt * b * d[i]; } }
  let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; }
const ZC2 = Z2(-52, 16), ZC3 = Z3(52, 68);
function camV3(t) {
  const s = Math.exp(mono([[0, 11], [.9, 5.4], [2.0, 5.4], [3.0, 9.0], [4.0, 9.4], [4.9, 7.4], [7.0, 7.2], [8.1, 8.2], [10, 7.9]].map(([a, b]) => [a, Math.log(b)]), t));
  let cx = 0, cy = 0; for (let k = -6; k <= 6; k++) { const [x, y] = along3(carDist3(t + k * .05)); cx += x / 13; cy += y / 13; }
  const w2 = mono([[0, 0], [2.2, 0], [3.0, .42], [4.0, .42], [5.0, 0], [10, 0]], t), w3 = mono([[0, 0], [6.6, 0], [8.2, .56], [10, .6]], t);
  cx += (ZC2[0] - cx) * w2 + (ZC3[0] - cx) * w3; cy += (ZC2[1] - cy) * w2 + (ZC3[1] - cy) * w3;
  const Dm = 2400 / s; return { ...tilt({ s, cx, cy, sx: W / 2, sy: 1150 }, lerp(52, 48, clamp01(t / 10)), Dm, Dm * 5), rot: 3 * Math.PI / 4 };
}
function peLabel(p, q, text = 'Penn Estates Drive') { const A = S(...p), B = S(...q); if (!A || !B) return; const vis = clamp01((Math.min(A[2], B[2]) - .72) / .2); if (vis <= 0) return; let a = Math.atan2(B[1] - A[1], B[0] - A[0]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
  const X = (A[0] + B[0]) / 2, Y = (A[1] + B[1]) / 2, ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a)), ex = ca * 170 + sa * 22, ey = sa * 170 + ca * 22;
  const CS = CARNOW ? S(...CARNOW) : null; let near = 1;
  if (CS) { const dx = CS[0] - X, dy = CS[1] - Y, lx = dx * Math.cos(a) + dy * Math.sin(a), ly = -dx * Math.sin(a) + dy * Math.cos(a); near = clamp01((Math.max(Math.abs(lx) - 170, Math.abs(ly) - 22) - 90) / 50); }
  const edge = clamp01(Math.min(Y - ey - 40, H - 70 - ey - Y, X - ex - 16, W - 16 - ex - X) / 50) * near; if (edge <= 0) return;
  g.save(); g.globalAlpha = vis * edge; g.translate(X, Y); g.rotate(a); g.font = '600 36px Jost'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(text, 0, 0); g.fillStyle = '#3C4043'; g.fillText(text, 0, 0); g.restore(); }
let CARNOW = null;
function sceneVideo3(t) {
  CARNOW = along3(carDist3(t)); CAM = camV3(t);
  baseV2(1);
  zone2Flat(); zone3Flat();
  const objs = [...(welcomeCenter(1) || []), ...zone2Objs(), ...zone3Objs(), car3(t)];
  objs.sort((a, b) => a.d - b.d).forEach(o => o.draw());
  const DE = CUM3[RT3.leg1.length + RT3.leg2.length - 2]; peLabel(along3(230), along3(262)); peLabel(along3(DE - 50), along3(DE - 18)); peLabel(Z3(16, -1.4), Z3(48, -2.3));
  credit();
}
// ───────── VIDEO 4 (7 s): from the lot by the sports courts (zone 3, where video 3 ends) to the Highland Lake beach at Crestwood Drive &
// Lakeside Drive. The car backs out of its stall, drives Penn Estates Drive -> Lansdale Drive -> Overlook Drive -> Crestwood Drive (6 s
// door to door) and parks in the beach lot; the last second holds on the arrival. The camera follows the car and turns north-up on the way,
// so the arrival reads like the creator's reference: the lake on the left, Crestwood Drive along the lot, Lakeside Drive below.
// Beach, lake and streets are OpenStreetMap's; the lot, plaza, pavilions and shed are laid out after the reference image.
const RT4 = await (await fetch('routes4.json')).json();
const Z4 = frameFn(RT4.z4.frame);
function mkPath(P) { const C = P.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), a), []);
  return { P, C, T: C[C.length - 1], at(dist) { const d = Math.min(this.T, Math.max(0, dist)); let i = 1; while (i < C.length - 1 && C[i] < d) i++; const u = (d - C[i - 1]) / ((C[i] - C[i - 1]) || 1);
    return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } }; }
const bez = (F, p0, p1, p2, p3, n = 14) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, v = 1 - u; return F(v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]); });
const FWD4 = mkPath([Z3(20, 10.5), ...bez(Z3, [20, 10.5], [10, 10.5], [8, 1], [-4, .9]), ...RT4.route.slice(1),
  ...bez(Z4, [60, 0], [50, 0], [47, 7.5], [43, 8]), ...bez(Z4, [43, 8], [36, 8.2], [35, 11], [35, 13.6], 8), Z4(35, 15.8)]);
const easeSine = u => { u = clamp01(u); return .5 - .5 * Math.cos(Math.PI * u); };
function car4Pose(t) {                                       // 0-0.8 s backing out of the stall (nose turns to face the road), 0.8-6 s driving, then parked
  if (t < .8) { const ph = Math.PI / 2 * ease2(t / .8), R = 6, a = 14 + R - R * Math.cos(ph), b = 16.5 - R * Math.sin(ph), P0 = Z3(a, b), P1 = Z3(a - Math.sin(ph), b + Math.cos(ph)); return [P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]]; }
  const d = FWD4.T * easeSine((t - .8) / 5.2), [x, y] = FWD4.at(d), [ax, ay] = FWD4.at(d + 4), [bx2, by2] = FWD4.at(d - 4); return [x, y, ax - bx2, ay - by2]; }
const ZC4 = Z4(33, 27);
function camV4(t) {
  const s = Math.exp(mono([[0, 7.9], [1.3, 3.2], [4.2, 3.2], [5.5, 7.0], [6.2, 10.4], [7, 10.9]].map(([a, b]) => [a, Math.log(b)]), t));
  let cx = 0, cy = 0; for (let k = -6; k <= 6; k++) { const [x, y] = car4Pose(Math.min(7, Math.max(0, t + k * .05))); cx += x / 13; cy += y / 13; }
  const w3 = mono([[0, .6], [1.1, 0], [7, 0]], t), w4 = mono([[0, 0], [4.8, 0], [6.1, .5], [7, .55]], t), Z3C = Z3(52, 68);
  cx += (Z3C[0] - cx) * w3 + (ZC4[0] - cx) * w4; cy += (Z3C[1] - cy) * w3 + (ZC4[1] - cy) * w4;
  const rot = mono([[0, 3 * Math.PI / 4], [.7, 3 * Math.PI / 4], [2.8, 0], [7, 0]], t), Dm = 2400 / s;
  return { ...tilt({ s, cx, cy, sx: W / 2, sy: mono([[0, 1150], [5, 1150], [6.3, 880], [7, 880]], t) }, 48, Dm, Dm * 5), rot };
}
function zone4Flat() {
  flat(rectF(Z4, 4.6, 7.2, 4.2, 50), '#E4DFD4', '#D2CBBE');                                        // the walk along Lakeside Drive
  flat(rectF(Z4, 8, 66, 4.2, 17.5), '#6B7076');                                                    // the beach lot along Crestwood Drive
  flat(rectF(Z4, 8, 45, 4.2, 5.3), '#D5D9DD'); flat(rectF(Z4, 60.5, 66, 4.2, 5.3), '#D5D9DD');    // curb, with the entrance between
  for (let a = 9.4; a <= 64.6; a += 2.8) gl([Z4(a, 11.8), Z4(a, 17.3)], 'rgba(255,255,255,.88)', .12, 1.2);
  for (let k = 0; k < 6; k++) gl([Z4(10.2 + k * .5, 11.9), Z4(9.4 + k * .5, 17.2)], 'rgba(255,255,255,.7)', .08, 1);   // the hatched stall by the walk
  flat([[31.1, 17.5], [64.6, 17.5], [64.2, 28.5], [34, 31.5]].map(([a, b]) => Z4(a, b)), '#D8DADD', '#C5C8CC');   // the plaza
  flat(rectF(Z4, 71.5, 81.5, 10.5, 19.5), '#D8DADD', '#C5C8CC');
  const BE = RT4.z4.beach;                                                                         // the beach, a darker wet band at the water
  if (poly3(BE.map(([x, y]) => [x, y, 0]), '#EBDAAE')) { g.save(); g.clip(); strokeW(RT4.z4.lake, 7, 2, '#DDC690'); strokeW(RT4.z4.lake, 3, 1, '#D2B985'); g.restore(); }
}
function pavilion(F, a0, a1, b0, b1, H, rise, roofRGB) { const ctr = F((a0 + a1) / 2, (b0 + b1) / 2), ins = .35;
  return { d: depthOf(...ctr), draw: () => {
    const tb = rectF(F, (a0 + a1) / 2 - 1.2, (a0 + a1) / 2 + 1.2, (b0 + b1) / 2 - .5, (b0 + b1) / 2 + .5); prism(tb, 0, .75, [128, 92, 60], (pts, z1) => poly3(pts.map(([x, y]) => [x, y, z1]), '#9C7046', 'rgba(0,0,0,.2)'));
    for (const [a, b] of [[a0 + ins, b0 + ins], [a1 - ins, b0 + ins], [a1 - ins, b1 - ins], [a0 + ins, b1 - ins]]) seg3(F(a, b, 0), F(a, b, H), .22, 1.6, '#5B4632');
    hipRoof(rectF(F, a0, a1, b0, b1), H, rise, roofRGB); } }; }
function zone4Objs() {
  const o = [pavilion(Z4, 49, 57, 20.2, 26.6, 2.7, 1.7, [74, 73, 70]), pavilion(Z4, 73, 80, 12, 18, 2.7, 1.6, [74, 73, 70]),
    house(Z4, 39, 42.6, 20.4, 24, 2.3, 1.3, { wall: [176, 150, 118], roof: [82, 80, 76] }),
    box3(Z4, 36, 38.2, 26.4, 27, 0, .45, [150, 152, 156]), box3(Z4, 44, 46.2, 26.4, 27, 0, .45, [150, 152, 156]), box3(Z4, 7.5, 8.1, 21, 31, 0, .5, [168, 171, 176])];
  for (const [a, b, r] of [[-13, 18, 3.6], [-15, 34, 3.4], [-12, 62, 3.6], [18, -12, 3.4], [38, -13, 3.6], [58, -12, 3.4], [84, 30, 3.6], [98, 42, 3.4], [76, 33, 3.2], [-14, -14, 3.4], [88, 8, 3]]) o.push(tree(Z4(a, b), r, r * 2.4));
  return o;
}
function sceneVideo4(t) {
  const [x, y, hx, hy] = car4Pose(t); CARNOW = [x, y]; CAM = camV4(t);
  baseV2(1, () => { if (path(G.lakes['Highland Lake'], true)) { g.fillStyle = '#3E8FC6'; g.fill(); } });
  zone2Flat(); zone3Flat(); zone4Flat();
  const objs = [...(welcomeCenter(1) || []), ...zone2Objs(), ...zone3Objs(), ...zone4Objs(), carAt(x, y, hx, hy, t)];
  objs.sort((a, b) => a.d - b.d).forEach(o => o.draw());
  peLabel(Z3(16, -1.4), Z3(48, -2.3)); peLabel(FWD4.at(150), FWD4.at(182));
  peLabel(Z4(40, -1.8), Z4(8, -1.8), 'Crestwood Drive'); peLabel(Z4(-2.4, 22), Z4(-6, 50), 'Lakeside Drive');
  credit();
}
// ───────── VIDEO 5 (7 s): from the Highland Lake beach lot (where video 4 ends) to Upper Twin Lake at Lake Drive & Blue Beech Drive.
// The car backs out, turns through the lot onto Crestwood Drive, takes Lakeside Drive and Lake Drive, and drives down a short
// lake-access spur to the water (6 s door to door); the last second holds on the arrival. North-up camera, as at the end of video 4,
// so the arrival reads like the creator's reference (Lake Drive through the junction, Blue Beech Drive to the right, the lake bottom-left).
// No sand around the lake, as asked. The spur is drawn after the reference image; everything else is OpenStreetMap's.
const RT5 = await (await fetch('routes5.json')).json();
const Z5 = frameFn(RT5.z5.frame);
const SPUR5 = [Z5(22, 1.4), ...bez(Z5, [22, 1.4], [19, 14], [15.5, 24], [14.6, 34.5], 12)];
const FWD5 = mkPath([Z4(29, 9.8), Z4(36, 9.6), ...bez(Z4, [36, 9.6], [60, 9.4], [60, -1.2], [40, -1.2], 16), ...RT5.route.slice(1), ...SPUR5.slice(1)]);
function car5Pose(t) {                                       // 0-0.8 s backing out (nose swings to face along the lot), 0.8-6 s driving, then parked at the water
  if (t < .8) { const ph = Math.PI / 2 * ease2(t / .8), R = 6, a = 35 - R + R * Math.cos(ph), b = 15.8 - R * Math.sin(ph), P0 = Z4(a, b), P1 = Z4(a + Math.sin(ph), b + Math.cos(ph)); return [P0[0], P0[1], P1[0] - P0[0], P1[1] - P0[1]]; }
  const d = FWD5.T * easeSine((t - .8) / 5.2), [x, y] = FWD5.at(d), [ax, ay] = FWD5.at(d + 4), [bx2, by2] = FWD5.at(d - 4); return [x, y, ax - bx2, ay - by2]; }
const ZC5 = Z5(-4, 6);
function camV5(t) {
  const s = Math.exp(mono([[0, 10.9], [1.5, 4.6], [4.3, 4.6], [5.6, 6.8], [6.3, 7.6], [7, 7.8]].map(([a, b]) => [a, Math.log(b)]), t));
  let cx = 0, cy = 0; for (let k = -6; k <= 6; k++) { const [x, y] = car5Pose(Math.min(7, Math.max(0, t + k * .05))); cx += x / 13; cy += y / 13; }
  const w4 = mono([[0, .55], [1.1, 0], [7, 0]], t), w5 = mono([[0, 0], [4.8, 0], [6.1, .55], [7, .6]], t);
  cx += (ZC4[0] - cx) * w4 + (ZC5[0] - cx) * w5; cy += (ZC4[1] - cy) * w4 + (ZC5[1] - cy) * w5;
  const Dm = 2400 / s; return { ...tilt({ s, cx, cy, sx: W / 2, sy: mono([[0, 880], [1.4, 760], [4.6, 760], [6.3, 900], [7, 900]], t) }, 48, Dm, Dm * 5), rot: 0 };
}
function spur5() {                                           // the lake-access spur: road casing and surface, a rounded end at the water
  const end = SPUR5[SPUR5.length - 1], ring = r => Array.from({ length: 24 }, (_, i) => [end[0] + Math.cos(i / 24 * Math.PI * 2) * r, end[1] + Math.sin(i / 24 * Math.PI * 2) * r, 0]);
  strokeW(SPUR5, 8.6, 2.9, C.minorCase); poly3(ring(5.3), C.minorCase); strokeW(SPUR5, 7, .9, C.minor); poly3(ring(4.5), C.minor);
  strokeW(RT5.z5.lakedr.slice(0, 4), 7, .9, C.minor);       // re-lay Lake Drive's surface over the spur's casing at the mouth
}
function sceneVideo5(t) {
  const [x, y, hx, hy] = car5Pose(t); CARNOW = [x, y]; CAM = camV5(t);
  baseV2(1, () => { for (const nm of ['Highland Lake', 'Upper Twin Lake']) if (path(G.lakes[nm], true)) { g.fillStyle = '#3E8FC6'; g.fill(); } });
  spur5(); zone2Flat(); zone3Flat(); zone4Flat();
  const objs = [...(welcomeCenter(1) || []), ...zone2Objs(), ...zone3Objs(), ...zone4Objs(), carAt(x, y, hx, hy, t)];
  objs.sort((a, b) => a.d - b.d).forEach(o => o.draw());
  peLabel(Z4(40, -1.8), Z4(8, -1.8), 'Crestwood Drive'); peLabel(Z4(-2.4, 22), Z4(-6, 50), 'Lakeside Drive'); peLabel(FWD5.at(230), FWD5.at(262), 'Lakeside Drive');
  peLabel(Z5(62, .4), Z5(30, 1.7), 'Lake Drive'); peLabel(Z5(-16, 8.8), Z5(-46, 25.3), 'Lake Drive'); peLabel(Z5(-2.6, -7), Z5(-14.6, -39), 'Blue Beech Drive');
  credit();
}
function render(t) {
  if (SCENE === 'video5') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo5(t); return; }
  if (SCENE === 'video4') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo4(t); return; }
  if (SCENE === 'video3') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo3(t); return; }
  if (SCENE === 'video2') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo2(t); return; }
  if (SCENE === 'video1') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo1(t); return; }
  if (SCENE === 'hoa3d') { g.setTransform(1, 0, 0, 1, 0, 0); scene3d(t); return; } g.setTransform(1, 0, 0, 1, 0, 0); if (SCENE === 'hoa') sceneHoa(t); else if (SCENE === 'check') sceneCheck(t); else sceneRoutes(t); }
window.DUR = DUR; window.EV = []; window.TEXTS = () => []; window.render = render; window.READY = true;
