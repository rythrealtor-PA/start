// Penn Estates flat map (OpenStreetMap data, Google-Maps-like look). Page contract: READY, render(t), DUR, EV, TEXTS.
// ?scene=routes (video 1) | hoa (the community base for video 2). geo.json / routes.json are in metres (tools/prep.py).
const q = new URLSearchParams(location.search), SCENE = q.get('scene') || 'routes';
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920;
const G = await (await fetch('geo.json')).json(), RT = await (await fetch('routes.json')).json();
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
  const { D, f, sn, cs } = CAM.t3, X = x - CAM.cx, Y = y - CAM.cy, vy = Y - D * sn, vz = z - D * cs;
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
function startDot(x, y, k = 1) { const [X, Y] = S(x, y); g.beginPath(); g.arc(X, Y, 15 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6 * k; g.strokeStyle = C.ink; g.stroke(); }
function pin(x, y, k = 1, col = C.route) { const [X, Y] = S(x, y); g.save(); g.translate(X, Y); g.scale(k, k);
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
const DUR = SCENE === 'video1' ? 5 : SCENE === 'routes' ? 9 : 4;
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
function render(t) {
  if (SCENE === 'video1') { g.setTransform(1, 0, 0, 1, 0, 0); sceneVideo1(t); return; }
  if (SCENE === 'hoa3d') { g.setTransform(1, 0, 0, 1, 0, 0); scene3d(t); return; } g.setTransform(1, 0, 0, 1, 0, 0); if (SCENE === 'hoa') sceneHoa(t); else if (SCENE === 'check') sceneCheck(t); else sceneRoutes(t); }
window.DUR = DUR; window.EV = []; window.TEXTS = () => []; window.render = render; window.READY = true;
