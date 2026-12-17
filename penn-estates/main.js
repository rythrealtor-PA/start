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
const DUR = SCENE === 'video1' ? 5 : SCENE === 'video2' ? 12 : SCENE === 'routes' ? 9 : 4;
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
function baseV2(detail) {                                   // the same flat base; roads keep real widths once the camera is close
  g.fillStyle = C.land; g.fillRect(0, 0, W, H);
  for (const p of G.water) { if (path(p, true)) { g.fillStyle = C.water; g.fill(); } }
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
function render(t) {
  if (SCENE === 'video2') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo2(t); return; }
  if (SCENE === 'video1') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo1(t); return; }
  if (SCENE === 'hoa3d') { g.setTransform(1, 0, 0, 1, 0, 0); scene3d(t); return; } g.setTransform(1, 0, 0, 1, 0, 0); if (SCENE === 'hoa') sceneHoa(t); else if (SCENE === 'check') sceneCheck(t); else sceneRoutes(t); }
window.DUR = DUR; window.EV = []; window.TEXTS = () => []; window.render = render; window.READY = true;
