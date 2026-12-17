// Penn Estates flat map (OpenStreetMap data, Google-Maps-like look). Page contract: READY, render(t), DUR, EV, TEXTS.
// ?scene=routes (video 1) | hoa (the community base for video 2). geo.json / routes.json are in metres (tools/prep.py).
const q = new URLSearchParams(location.search), SCENE = q.get('scene') || 'routes';
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920;
const G = await (await fetch('geo.json')).json(), RT = await (await fetch('routes.json')).json();
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const ICON = { welcome: await img('assets/icon_welcome.png'), pool: await img('assets/icon_pool.png'), sports: await img('assets/icon_sports.png') };
const C = { land: '#F1F3F4', water: '#9CC8F0', waterLine: '#7FB2E5', minor: '#FFFFFF', minorCase: '#C9CED4', major: '#FFFFFF', majorCase: '#C3C8CE',
  hwy: '#FCD96B', hwyCase: '#E2B53E', bound: '#5F6368', boundFill: 'rgba(95,99,104,0.035)', route: '#EA4335', routeCase: '#A50E0E', ink: '#202124' };
// camera: world metres -> screen px
function fit(box, padX, top, bottom) { const [x0, y0, x1, y1] = box, s = Math.min((W - 2 * padX) / (x1 - x0), (H - top - bottom) / (y1 - y0));
  return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, sx: W / 2, sy: top + (H - top - bottom) / 2 }; }
const bboxOf = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
let CAM = null;
const S = (x, y) => [CAM.sx + (x - CAM.cx) * CAM.s, CAM.sy + (y - CAM.cy) * CAM.s];
function path(pts, close = false) { g.beginPath(); pts.forEach(([x, y], i) => { const [X, Y] = S(x, y); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); if (close) g.closePath(); }
function stroke(pts, w, col, o = {}) { path(pts); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(o.dash || []); g.stroke(); g.setLineDash([]); }
function upto(pts, u) {                                       // the first u (0..1) of a polyline, by length
  if (u >= 1) return pts; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * u, out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (L[i] <= T) out.push(pts[i]); else { const k = (T - L[i - 1]) / (L[i] - L[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); break; } }
  return out; }
function base(o = {}) {
  g.fillStyle = C.land; g.fillRect(0, 0, W, H);
  for (const p of G.water) { path(p, true); g.fillStyle = C.water; g.fill(); }
  for (const p of G.rivers) stroke(p, Math.max(1.5, 14 * CAM.s), C.water);
  if (o.boundary) { path(G.boundary, true); g.fillStyle = C.boundFill; g.fill(); }
  const rw = { minor: 7, tertiary: 10, secondary: 12, primary: 14, trunk: 16, motorway: 18 };   // road widths in metres, with a floor in px
  const px = (c, k) => Math.max(o.minPx?.[c] ?? 1.2, rw[c] * CAM.s * (o.roadScale ?? 1)) * k;
  for (const c of ['minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']) for (const p of G.roads[c]) stroke(p, px(c, 1) + 2.2, c === 'motorway' || c === 'trunk' ? C.hwyCase : c === 'minor' ? C.minorCase : C.majorCase);
  for (const c of ['minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']) for (const p of G.roads[c]) stroke(p, px(c, 1), c === 'motorway' || c === 'trunk' ? C.hwy : C.major);
  if (o.boundary) stroke(G.boundary, 4, C.bound, { dash: [14, 10] });
}
function route(pts, u, wPx) { if (u <= 0) return; const P = upto(pts, u); stroke(P, wPx + 5, C.routeCase); stroke(P, wPx, C.route); }
function startDot(x, y, k = 1) { const [X, Y] = S(x, y); g.beginPath(); g.arc(X, Y, 15 * k, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6 * k; g.strokeStyle = C.ink; g.stroke(); }
function pin(x, y, k = 1, col = C.route) { const [X, Y] = S(x, y); g.save(); g.translate(X, Y); g.scale(k, k);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -18, -26, -34, -26, -52); g.arc(0, -52, 26, Math.PI, 0); g.bezierCurveTo(26, -34, 8, -18, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#8C1D18'; g.stroke(); g.beginPath(); g.arc(0, -52, 9.5, 0, 7); g.fillStyle = '#8C1D18'; g.fill(); g.restore(); }
function bigX(k) { if (k <= 0) return; g.save(); g.translate(W / 2, 900); g.scale(k, k); g.lineCap = 'round';
  for (const [w, col] of [[86, '#ffffff'], [62, '#D93025']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(-260, -260); g.lineTo(260, 260); g.moveTo(260, -260); g.lineTo(-260, 260); g.stroke(); }
  g.restore(); }
function credit() { g.font = '22px sans-serif'; g.fillStyle = 'rgba(32,33,36,.55)'; g.textAlign = 'right'; g.fillText('© OpenStreetMap contributors', W - 24, H - 28); }
// ───────── scenes
const DUR = SCENE === 'routes' ? 9 : 4;
const ORDER = ['s1', 's2', 's3'];
function sceneRoutes(t) {
  const all = [...Object.values(G.points).filter((_, i) => true), ...ORDER.flatMap(k => RT[k].pts)];
  CAM = fit(bboxOf([...ORDER.map(k => G.points[k]), G.points.dest, ...ORDER.flatMap(k => RT[k].pts)]), 90, 380, 520);
  base({ boundary: true, minPx: { minor: .9, tertiary: 1.6, secondary: 2.2, primary: 3, trunk: 3.6, motorway: 4 } });
  ORDER.forEach((k, i) => route(RT[k].pts, Math.min(1, Math.max(0, (t - 0.5 - i * 1.0) / 1.2)), 9));
  ORDER.forEach(k => startDot(...G.points[k])); pin(...G.points.dest, 1.1);
  bigX(Math.min(1, Math.max(0, (t - 5.5) / .25))); credit();
}
function sceneHoa(t) {
  CAM = fit(bboxOf(G.boundary), 60, 330, 420);
  base({ boundary: true, roadScale: 2.1, minPx: { minor: 5 } });
  const lab = (k, n) => { const [X, Y] = S(...G.points[k]); g.beginPath(); g.arc(X, Y, 22, 0, 7); g.fillStyle = C.ink; g.fill(); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText(n, X, Y + 9); };
  lab('welcome', '1'); lab('pool', '2'); lab('sports', '3');
  const [dX, dY] = S(...G.points.dest);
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
function render(t) { g.setTransform(1, 0, 0, 1, 0, 0); if (SCENE === 'hoa') sceneHoa(t); else if (SCENE === 'check') sceneCheck(t); else sceneRoutes(t); }
window.DUR = DUR; window.EV = []; window.TEXTS = () => []; window.render = render; window.READY = true;
