// The drawings: the cabin (always the same one), pines, bills and stacks, the Poconos map, the board, the calendar,
// the cost icons, the scale and bank, people. Local units; every function draws around (0,0) unless noted.
import { TAU, clamp, lerp, eo, back, hash, INK, C, fs, poly, rr, circ, ell, line, at, say, setLW, LW } from './kit.js';

// ───── the cabin. Ground centre at (0,0), ~420 wide, ~500 tall.  o: {lights, happy, reels:{spin,t,stop[]}, lever, smokeT, snow, glow}
export function cabin(c, o = {}) {
  const L = o.lights !== false, t = o.t ?? 0;
  setLW(5);
  // chimney + smoke
  rr(c, 78, -452, 40, 140, 3); fs(c, '#9A9A9F'); rr(c, 70, -462, 56, 18, 3); fs(c, '#7D7D84');
  if (o.smoke !== false) for (let i = 0; i < 5; i++) { const u = ((t * .32 + i / 5) % 1), r = 14 + u * 30; c.globalAlpha = (1 - u) * .85; circ(c, 98 + Math.sin(u * 5 + i) * 18 + u * 40, -480 - u * 240, r); fs(c, '#F2F2F4', 3, '#B9BCC4'); c.globalAlpha = 1; }
  // glow behind windows
  if (L) { const g = c.createRadialGradient(0, -170, 30, 0, -170, 330); g.addColorStop(0, C.lightG + '.30)'); g.addColorStop(1, C.lightG + '0)'); c.fillStyle = g; c.fillRect(-340, -520, 680, 560); }
  // body (two storeys) with planks
  rr(c, -150, -300, 300, 300, 2); fs(c, C.wood);
  c.save(); rr(c, -150, -300, 300, 300, 2); c.clip(); for (let y = -270; y < 0; y += 30) line(c, -150, y, 150, y, 2.2, C.woodD); c.restore();
  rr(c, -150, -300, 300, 300, 2); fs(c, null);
  rr(c, -160, -166, 320, 16, 3); fs(c, C.woodD);                                    // floor beam
  rr(c, -158, -300, 16, 300, 2); fs(c, C.woodD); rr(c, 142, -300, 16, 300, 2); fs(c, C.woodD);   // corner posts
  // gable + roof + snow
  poly(c, [[-150, -300], [0, -448], [150, -300]]); fs(c, C.woodL);
  c.save(); poly(c, [[-150, -300], [0, -448], [150, -300]]); c.clip(); for (let x = -140; x < 150; x += 26) line(c, x, -460, x, -300, 2, C.woodD); c.restore();
  poly(c, [[-150, -300], [0, -448], [150, -300]]); fs(c, null);
  poly(c, [[-205, -282], [0, -488], [205, -282], [180, -282], [0, -456], [-180, -282]]); fs(c, C.roof);
  if (o.snow !== false) { poly(c, [[-214, -284], [-120, -382], [0, -504], [120, -382], [214, -284], [196, -272], [172, -284], [150, -276], [120, -300], [60, -360], [0, -420], [-60, -360], [-120, -300], [-150, -276], [-176, -284], [-198, -270]]);
    fs(c, C.snow); }
  circ(c, 0, -372, 24); fs(c, C.woodD); circ(c, 0, -372, 16); fs(c, L ? C.light : C.glass, 3); line(c, -16, -372, 16, -372, 2.5); line(c, 0, -388, 0, -356, 2.5);
  // upper windows (the 3 "reels")
  const xs = [-90, 0, 90];
  xs.forEach((x, i) => { rr(c, x - 36, -262, 72, 78, 6); fs(c, C.woodD); rr(c, x - 28, -254, 56, 62, 4);
    if (o.reels) { fs(c, '#FFFDF6', 3); reel(c, x, -223, o.reels, i); }
    else { fs(c, L ? C.light : C.glass, 3); line(c, x, -254, x, -192, 3); line(c, x - 28, -223, x + 28, -223, 3); } });
  // lower windows + door
  for (const x of [-98, 98]) { rr(c, x - 38, -134, 76, 64, 6); fs(c, C.woodD); rr(c, x - 30, -127, 60, 50, 4); fs(c, L ? C.light : C.glass, 3); line(c, x, -127, x, -77, 3); line(c, x - 30, -102, x + 30, -102, 3); }
  rr(c, -30, -128, 60, 128, 4); fs(c, C.woodD); rr(c, -22, -120, 44, 56, 3); fs(c, L ? C.light : C.glass, 3); circ(c, 18, -56, 4); fs(c, C.gold, 2);
  // happy face: closed eyes on the outer upper windows + a big smile on the beam
  if (o.happy) { const k = clamp(o.happy);
    for (const x of [-90, 90]) { c.beginPath(); c.arc(x, -212, 18 * k, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 7; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); }
    c.beginPath(); c.arc(0, -206, 44 * k, Math.PI * .18, Math.PI * .82); c.lineWidth = 8; c.stroke();
    c.globalAlpha = .55 * k; for (const x of [-128, 128]) { ell(c, x, -172, 16, 9); fs(c, '#FF8F9A', 0); } c.globalAlpha = 1; }
  o.onDeck?.();
  // deck with railing
  rr(c, -215, -26, 430, 26, 3); fs(c, C.woodL);
  for (let x = -205; x <= 205; x += 41) { rr(c, x - 5, -78, 10, 54, 2); fs(c, C.woodD, 3); }
  rr(c, -215, -84, 430, 12, 3); fs(c, C.woodL);
  if (o.snow !== false) { poly(c, [[-217, -86], [217, -86], [214, -93], [150, -95], [60, -92], [-40, -96], [-140, -92], [-214, -94]]); fs(c, C.snow, 3); }
  // slot-machine lever on the right wall
  if (o.lever != null) { const a = lerp(-.5, .95, o.lever); rr(c, 150, -210, 34, 70, 8); fs(c, '#B9BEC7');
    at(c, 184, -175, 1, a, () => { rr(c, -6, -120, 12, 120, 5); fs(c, '#C9CED6'); circ(c, 0, -128, 24); fs(c, C.red); circ(c, -8, -136, 7); fs(c, '#FF9EA2', 0); }); }
}
// a slot reel inside a window: symbols scroll while spinning, then land on the bill
function reel(c, x, y, R, i) {
  const SY = ['🍒', '⭐', '🔔', '7', '💵'], stop = R.stop?.[i] ?? 1e9, spinning = R.t < stop;
  c.save(); rr(c, x - 28, y - 31, 56, 62, 4); c.clip();
  const off = spinning ? R.t * 14 + i * .37 : 0;
  for (let k = -1; k <= 1; k++) {
    const idx = spinning ? ((Math.floor(off) + k) % 5 + 5) % 5 : 4, dy = spinning ? (off % 1) * 60 : 0, land = spinning ? 0 : Math.sin(clamp((R.t - stop) / .25) * Math.PI) * -6;
    const s = SY[spinning ? idx : (k === 0 ? 4 : (k < 0 ? 2 : 0))];
    if (s === '7') say(c, '7', x, y + k * 60 + dy + land, 46, { color: C.red, outline: 4, shadow: false });
    else { c.font = '40px "Noto Color Emoji"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + k * 60 + dy + land + 2); }
  }
  if (spinning) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 28, y - 31, 56, 62); }
  c.restore();
}
// ground mound of snow under the cabin
export function mound(c, w = 900, h = 90) { ell(c, 0, 20, w / 2, h / 2); fs(c, C.snow, 4); ell(c, -w * .12, 30, w * .3, h * .22); fs(c, C.snowS, 0); }
export function pine(c, h = 260, snow = true) {
  setLW(4); rr(c, -10, -30, 20, 34, 2); fs(c, C.trunk);
  for (let k = 0; k < 3; k++) { const y0 = -30 - k * h * .26, w = h * (.42 - k * .1), top = y0 - h * .42;
    poly(c, [[-w, y0], [0, top], [w, y0]]); fs(c, k % 2 ? C.pineD : C.pine);
    if (snow) { poly(c, [[-w * .45, lerp(y0, top, .55)], [0, top], [w * .45, lerp(y0, top, .55)], [w * .2, lerp(y0, top, .48)], [0, lerp(y0, top, .58)], [-w * .2, lerp(y0, top, .48)]]); fs(c, C.snow, 3); } }
}
// a whole cabin scene: mound, pines, cabin. (0,0) = cabin ground centre
export function cabinScene(c, o = {}) {
  const P = o.pines ?? 'both', L = P === 'both' || P === 'left', R = P === 'both' || P === 'right';
  at(c, 0, 0, 1, 0, () => mound(c, o.moundW ?? 980, 110));
  [[-330, 10, 300, L], [-440, 30, 230, L], [330, 6, 320, R], [450, 34, 220, R]].forEach(([x, y, h, on]) => on && at(c, x, y, 1, 0, () => pine(c, h)));
  cabin(c, o);
  [[-250, 70, 170, L], [270, 76, 160, R]].forEach(([x, y, h, on]) => on && at(c, x, y, 1, 0, () => pine(c, h)));
}

// ───── money
export function bill(c, s = 1) {
  setLW(3.2); rr(c, -52, -27, 104, 54, 6); fs(c, C.greenL); rr(c, -44, -20, 88, 40, 4); fs(c, null, 2.2, C.greenD);
  circ(c, 0, 0, 15); fs(c, '#A9E3B5', 2.2, C.greenD); say(c, '$', 0, 1, 22, { color: C.greenD, outline: 0, weight: 900, shadow: false });
}
// a side-view stack of n bills, bottom centre at (0,0)
export function stack(c, n, o = {}) {
  setLW(3); const w = o.w ?? 150, h = o.h ?? 15, R = o.seed ?? 3;
  for (let i = 0; i < n; i++) { const j = (hash(i * 7 + R) - .5) * 10; rr(c, -w / 2 + j, -(i + 1) * h, w, h, 3); fs(c, i % 2 ? C.greenM : C.greenL); }
  if (n > 0) { rr(c, -14, -n * h - 2, 28, n * h + 4, 2); fs(c, '#F3E7C2', 2.5); }
}
export function bag(c, txt) {
  setLW(5); c.beginPath(); c.moveTo(-30, -112); c.quadraticCurveTo(-96, -60, -92, -10); c.quadraticCurveTo(-88, 18, 0, 18); c.quadraticCurveTo(88, 18, 92, -10); c.quadraticCurveTo(96, -60, 30, -112); c.closePath(); fs(c, C.greenM);
  poly(c, [[-34, -112], [-50, -140], [-14, -128], [0, -146], [14, -128], [50, -140], [34, -112]]); fs(c, C.greenM); rr(c, -38, -118, 76, 14, 5); fs(c, C.gold);
  if (txt) say(c, txt, 0, -42, 38, { color: '#fff', outline: 6 });
}
export function coin(c, r = 18) { setLW(3); circ(c, 0, 0, r); fs(c, C.gold); circ(c, 0, 0, r * .68); fs(c, null, 2, C.goldD); say(c, '$', 0, 1, r, { color: C.goldD, outline: 0, shadow: false }); }

// ───── the Poconos map (centre 0,0; ~760 x 760). icons: [{x,y,s}] tiny cabins
export function pocoMap(c, t, o = {}) {
  setLW(5);
  c.beginPath(); const R = mulPts(); R.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); fs(c, '#93CF80');
  ell(c, 150, 170, 150, 86, -.25); fs(c, '#7EC8EA'); ell(c, 118, 160, 60, 20, -.25); fs(c, 'rgba(255,255,255,.55)', 0);
  [[-230, -150, 1.1], [-110, -210, 1.35], [20, -150, 1], [230, -60, 1.15], [-250, 90, .9]].forEach(([x, y, s]) => at(c, x, y, s, 0, () => { poly(c, [[-90, 0], [0, -120], [90, 0]]); fs(c, '#5E9E5A'); poly(c, [[-34, -74], [0, -120], [34, -74], [14, -80], [0, -70], [-14, -82]]); fs(c, '#fff', 3); }));
  for (let i = 0; i < 26; i++) { const x = (hash(i * 3.1) - .5) * 560, y = (hash(i * 5.7) - .5) * 520; if (Math.hypot(x - 150, (y - 170) * 1.7) < 170) continue; at(c, x, y, .5, 0, () => { poly(c, [[-22, 0], [0, -44], [22, 0]]); fs(c, C.pine, 3); }); }
  say(c, 'POCONOS', -60, 210, 74, { color: '#fff', outline: 12 });
}
function mulPts() { const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 370 + Math.sin(a * 3) * 22 + Math.sin(a * 7 + 1) * 12; P.push([Math.cos(a) * r, Math.sin(a) * r * 1.02]); } return P; }
export function pin(c) { setLW(5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-22, -40, -46, -58, -46, -92); c.arc(0, -92, 46, Math.PI, 0); c.bezierCurveTo(46, -58, 22, -40, 0, 0); c.closePath(); fs(c, C.red); circ(c, 0, -94, 17); fs(c, '#fff', 4); }
export function miniCabin(c) { setLW(3); rr(c, -16, -24, 32, 24, 2); fs(c, C.wood); poly(c, [[-22, -22], [0, -44], [22, -22]]); fs(c, C.roof); poly(c, [[-14, -30], [0, -44], [14, -30]]); fs(c, '#fff', 2); rr(c, -5, -14, 10, 14, 1); fs(c, C.light, 2); }

// ───── marks
export function check(c, s = 1, col = C.green) { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-26, 2); c.lineTo(-8, 22); c.lineTo(28, -24); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = INK; c.stroke(); c.lineWidth = 12; c.strokeStyle = col; c.stroke(); c.restore(); }
export function qmark(c, k = 1) {   // hand-drawn "?" (k = how much of it is drawn)
  c.save(); c.beginPath(); c.moveTo(-70, -120); c.bezierCurveTo(-70, -200, 80, -210, 78, -120); c.bezierCurveTo(76, -60, 4, -60, 2, 10); c.lineTo(0, 40);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([900 * k, 2000]);
  c.lineWidth = 64; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 40; c.strokeStyle = INK; c.stroke(); c.setLineDash([]);
  if (k > .95) { circ(c, 0, 110, 30); fs(c, INK, 12, '#fff'); circ(c, 0, 110, 24); fs(c, INK, 0); }
  c.restore();
}
export function magnifier(c) { setLW(7); c.save(); c.rotate(.75); rr(c, -14, 70, 28, 130, 12); fs(c, C.woodD); c.restore(); circ(c, 0, 0, 86); fs(c, 'rgba(190,226,255,.45)', 16, INK); circ(c, 0, 0, 86); fs(c, null, 8, '#9AA3AE');
  c.beginPath(); c.arc(0, 0, 60, Math.PI * 1.1, Math.PI * 1.45); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); }
export function priceTag(c, txt) { setLW(5); poly(c, [[-30, -46], [236, -46], [236, 46], [-30, 46], [-70, 0]]); fs(c, '#FFE7A3'); circ(c, -40, 0, 10); fs(c, '#fff', 4); say(c, txt, 104, 2, 46, { color: INK, outline: 0, shadow: false }); }

// ───── the board: a white list card. lines: [{amt, label, color, k (0..1 appear), big}]
export function board(c, w, h, title, lines, o = {}) {
  setLW(5); rr(c, 10, 14, w, h, 26); c.fillStyle = 'rgba(0,0,0,.14)'; c.fill(); rr(c, 0, 0, w, h, 26); fs(c, '#fff');
  say(c, title, 28, 52, 34, { align: 'left', color: INK, outline: 0, shadow: false }); line(c, 28, 84, w - 28, 84, 4, '#E6E3DC');
  let y = 124;
  for (const L of lines) { const k = L.k ?? 1; if (k <= 0) { y += L.gap ?? 78; continue; }
    c.save(); c.globalAlpha = clamp(k * 2); c.translate(28 + (1 - clamp(k)) * 40, y);
    if (L.rule) { line(c, 0, -20, w - 56, -20, 5, INK); }
    const sz = L.big ? 52 : 44; c.save(); const s = back(k); c.translate(0, 0); c.scale(s, s);
    say(c, L.amt, 0, 0, sz, { align: 'left', color: L.color ?? INK, outline: 0, shadow: false });
    c.restore();
    if (L.label) say(c, L.label, 0, sz * .62 + 6, 24, { align: 'left', color: C.grey, outline: 0, weight: 700, shadow: false });
    if (L.tick) at(c, w - 86, 4, .9 * back(L.tick), 0, () => check(c));
    c.restore(); y += L.gap ?? 78; }
}
export function calendar(c, days, checks, t) {   // 7 x 5 grid, checks: [{i, t0}]
  setLW(5); rr(c, 10, 12, 400, 352, 22); c.fillStyle = 'rgba(0,0,0,.14)'; c.fill(); rr(c, 0, 0, 400, 352, 22); fs(c, '#fff');
  c.save(); rr(c, 0, 0, 400, 66, 22); c.clip(); c.fillStyle = C.red; c.fillRect(0, 0, 400, 66); c.restore(); rr(c, 0, 0, 400, 352, 22); fs(c, null); line(c, 0, 66, 400, 66, 5);
  say(c, 'THIS MONTH', 200, 35, 30, { color: '#fff', outline: 0, shadow: false });
  for (let i = 0; i < 35; i++) { const cx = 34 + (i % 7) * 55.3, cy = 100 + Math.floor(i / 7) * 54; if (i >= days) continue;
    say(c, String(i + 1), cx, cy, 20, { color: '#9A9DA4', outline: 0, weight: 700, shadow: false }); }
  for (const k of checks) { const u = t - k.t0; if (u < 0) continue; const cx = 34 + (k.i % 7) * 55.3, cy = 100 + Math.floor(k.i / 7) * 54; at(c, cx, cy, .62 * back(u / .2), 0, () => check(c)); }
}
export function dial(c, a, labels) {   // a: pointer angle (rad, 0 = up)
  setLW(6); circ(c, 0, 0, 96); fs(c, '#F3F1EC'); circ(c, 0, 0, 70); fs(c, '#fff', 5);
  for (let i = 0; i <= 8; i++) { const q = -2.1 + i * 4.2 / 8; line(c, Math.sin(q) * 78, -Math.cos(q) * 78, Math.sin(q) * 90, -Math.cos(q) * 90, 4); }
  for (const [txt, q, col] of labels) say(c, txt, Math.sin(q) * 132, -Math.cos(q) * 124, 30, { color: col ?? INK, outline: 0, shadow: false });
  c.save(); c.rotate(a); rr(c, -7, -66, 14, 70, 7); fs(c, C.red, 4); c.restore(); circ(c, 0, 0, 14); fs(c, INK, 0);
}
export function hand(c) {   // a cartoon hand reaching from the lower right, fingertips at (0,0)
  setLW(5); rr(c, 20, 30, 190, 70, 34); fs(c, '#4C7BD1');
  c.beginPath(); c.moveTo(-30, 10); c.quadraticCurveTo(-46, -20, -14, -34); c.quadraticCurveTo(40, -46, 70, -18); c.quadraticCurveTo(110, 10, 90, 54); c.quadraticCurveTo(60, 80, 10, 60); c.quadraticCurveTo(-24, 46, -30, 10); c.closePath(); fs(c, C.skin);
  for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-8 + k * 24, -30 + k * 4); c.quadraticCurveTo(-2 + k * 24, -6, 2 + k * 22, 8); c.lineWidth = 3; c.strokeStyle = C.skinD; c.stroke(); }
}

// ───── icons (about 180 units), red = money out
function badge(c, w, h, col = C.red, fill = C.redL) { setLW(6); rr(c, -w / 2, -h / 2, w, h, h / 2); fs(c, fill, 6, col); }
export function icon(c, kind) {
  setLW(5);
  if (kind === 'tax') { badge(c, 180, 180); poly(c, [[-62, -22], [0, -62], [62, -22]]); fs(c, C.red); rr(c, -60, -24, 120, 12, 2); fs(c, C.red);
    for (const x of [-44, -15, 15, 44]) { rr(c, x - 8, -12, 16, 54, 2); fs(c, '#fff', 4); } rr(c, -66, 42, 132, 14, 2); fs(c, C.red); circ(c, 0, -38, 8); fs(c, '#fff', 3); }
  else if (kind === 'ins') { badge(c, 180, 180); c.beginPath(); c.moveTo(0, -64); c.quadraticCurveTo(34, -44, 56, -46); c.quadraticCurveTo(60, 28, 0, 66); c.quadraticCurveTo(-60, 28, -56, -46); c.quadraticCurveTo(-34, -44, 0, -64); c.closePath(); fs(c, C.red);
    rr(c, -7, -30, 14, 56, 4); fs(c, '#fff', 3); rr(c, -28, -9, 56, 14, 4); fs(c, '#fff', 3); }
  else if (kind === 'util') { badge(c, 300, 170);
    at(c, -88, 0, 1, 0, () => { for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * Math.PI / 3); line(c, 0, -46, 0, 46, 9, C.red); line(c, -14, -36, 0, -24, 6, C.red); line(c, 14, -36, 0, -24, 6, C.red); line(c, -14, 36, 0, 24, 6, C.red); line(c, 14, 36, 0, 24, 6, C.red); c.restore(); } });
    at(c, 0, -6, 1, 0, () => { circ(c, 0, -10, 34); fs(c, C.red); rr(c, -16, 20, 32, 24, 4); fs(c, '#fff', 4); line(c, -12, -10, 0, 4, 4, '#fff'); line(c, 12, -10, 0, 4, 4, '#fff'); });
    at(c, 88, 24, 1, 0, () => { for (let k = 1; k <= 3; k++) { c.beginPath(); c.arc(0, 0, k * 20, -Math.PI * .78, -Math.PI * .22); c.lineWidth = 9; c.strokeStyle = C.red; c.lineCap = 'round'; c.stroke(); } circ(c, 0, 0, 8); fs(c, C.red, 0); }); }
  else if (kind === 'tool') { badge(c, 180, 180); rr(c, -26, -50, 52, 26, 8); fs(c, null, 8, INK); rr(c, -66, -30, 132, 80, 10); fs(c, C.red); line(c, -66, 0, 66, 0, 5); rr(c, -12, -8, 24, 18, 3); fs(c, '#D9DDE3', 4); }
  else if (kind === 'app') { badge(c, 180, 180); rr(c, -42, -70, 84, 140, 14); fs(c, '#2A2D34'); rr(c, -34, -58, 68, 112, 8); fs(c, '#fff', 3);
    rr(c, -24, -30, 48, 48, 12); fs(c, C.red, 4); poly(c, [[-14, 4], [-14, -8], [0, -20], [14, -8], [14, 4]]); fs(c, '#fff', 3); say(c, '%', 0, 36, 22, { color: C.red, outline: 0, shadow: false }); }
  else if (kind === 'broom') { badge(c, 180, 180, C.green, '#E2F6E8'); c.save(); c.rotate(-.5); rr(c, -6, -80, 12, 110, 5); fs(c, C.woodD, 4);
    poly(c, [[-26, 24], [26, 24], [44, 74], [-44, 74]]); fs(c, '#F2C14E'); for (let x = -30; x <= 30; x += 12) line(c, x * .7, 30, x, 70, 3, '#C9932A'); rr(c, -28, 18, 56, 14, 4); fs(c, C.red, 4); c.restore(); }
}
// the bank (mortgage): columns + roof, label under it
export function bank(c, label) {
  setLW(5); poly(c, [[-100, -120], [0, -176], [100, -120]]); fs(c, '#D9DCE3'); rr(c, -104, -124, 208, 16, 3); fs(c, '#C2C6CF');
  for (const x of [-70, -24, 24, 70]) { rr(c, x - 12, -106, 24, 92, 3); fs(c, '#fff'); } rr(c, -112, -16, 224, 18, 3); fs(c, '#C2C6CF');
  say(c, '$', 0, -144, 30, { color: INK, outline: 0, shadow: false });
  if (label) { rr(c, -108, 14, 216, 50, 12); fs(c, C.red); say(c, label, 0, 40, 30, { color: '#fff', outline: 0, shadow: false }); }
}
// balance scale; tilt (rad, + = left side down); draws the pans' contents via callbacks at each pan centre
export function scale(c, tilt, left, right) {
  setLW(6); poly(c, [[-80, 0], [80, 0], [24, -26], [-24, -26]]); fs(c, '#8C919B'); rr(c, -12, -330, 24, 310, 6); fs(c, '#A9AEB7');
  c.save(); c.translate(0, -330); c.rotate(-tilt); rr(c, -300, -12, 600, 24, 10); fs(c, '#C7CBD3'); circ(c, 0, 0, 20); fs(c, C.gold);
  for (const [sx, fn] of [[-280, left], [280, right]]) { c.save(); c.translate(sx, 0); c.rotate(tilt);
    line(c, 0, 0, -90, 150, 4); line(c, 0, 0, 90, 150, 4); c.beginPath(); c.ellipse(0, 150, 110, 26, 0, 0, Math.PI); c.closePath(); fs(c, '#D9DCE3');
    c.save(); c.translate(0, 150); fn?.(); c.restore(); c.restore(); }
  c.restore();
}
// people. a tiny guest with a suitcase walking (phase p)
export function guest(c, p, col = '#E07A5F') {
  setLW(4); const sw = Math.sin(p * TAU) * 14, bob = Math.abs(Math.sin(p * TAU)) * -5;
  c.save(); c.translate(0, bob);
  line(c, -8, -48, -8 - sw, 0, 9); line(c, 8, -48, 8 + sw, 0, 9);
  rr(c, -24, -112, 48, 66, 16); fs(c, col); circ(c, 0, -134, 24); fs(c, C.skin); c.beginPath(); c.arc(0, -140, 25, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); fs(c, '#5A3B2A');
  circ(c, 8, -132, 3.5); fs(c, INK, 0);
  rr(c, 30, -70, 44, 52, 7); fs(c, C.blue); line(c, 52, -70, 52, -84, 4); line(c, 40, -84, 64, -84, 4); line(c, 20, -96, 40, -76, 9); c.restore();
}
// a person standing, facing the camera, optionally holding a mug. o: {coat, hair, long, grey, mug, smile}
export function person(c, o = {}) {
  setLW(4.5); const t = o.t ?? 0;
  rr(c, -30, -70, 24, 72, 8); fs(c, '#3A3F4C'); rr(c, 6, -70, 24, 72, 8); fs(c, '#3A3F4C');
  rr(c, -40, -190, 80, 132, 30); fs(c, o.coat ?? C.red);
  if (o.scarf) { rr(c, -30, -196, 60, 22, 10); fs(c, o.scarf); }
  circ(c, 0, -232, 40); fs(c, C.skin);
  const hc = o.grey ? '#D6D6DA' : (o.hair ?? '#5A3B2A');
  if (o.long) { c.beginPath(); c.arc(0, -236, 44, Math.PI * .95, Math.PI * 2.05); c.lineTo(44, -196); c.quadraticCurveTo(30, -220, 20, -262); c.quadraticCurveTo(-24, -250, -34, -228); c.lineTo(-44, -196); c.closePath(); fs(c, hc); }
  else { c.beginPath(); c.arc(0, -238, 42, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(20, -262, -40, -240); c.closePath(); fs(c, hc); }
  if (o.beanie) { c.beginPath(); c.arc(0, -246, 42, Math.PI, 0); c.closePath(); fs(c, o.beanie); rr(c, -44, -250, 88, 16, 7); fs(c, '#fff'); circ(c, 0, -292, 10); fs(c, '#fff'); }
  circ(c, -14, -232, 4); fs(c, INK, 0); circ(c, 14, -232, 4); fs(c, INK, 0);
  c.beginPath(); c.arc(0, -222, 14, Math.PI * .15, Math.PI * .85); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  if (o.grey) { line(c, -26, -244, -8, -244, 3); line(c, 8, -244, 26, -244, 3); }
  if (o.mug) { line(c, -34, -150, -6, -118, 12); line(c, 34, -150, 6, -118, 12); rr(c, -18, -142, 36, 40, 6); fs(c, o.mug); c.beginPath(); c.arc(20, -122, 10, -Math.PI / 2, Math.PI / 2); c.lineWidth = 5; c.stroke();
    for (let k = 0; k < 2; k++) { const u = (t * .7 + k * .5) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(-6 + k * 12, -150 - u * 50); c.quadraticCurveTo(4 + k * 12, -160 - u * 50, -6 + k * 12, -172 - u * 50); c.lineWidth = 4; c.strokeStyle = '#B9BCC4'; c.stroke(); c.globalAlpha = 1; } }
  else { line(c, -38, -170, -50, -96, 12); line(c, 38, -170, 50, -96, 12); }
}
export function rocker(c, rock) {   // a rocking chair (side-ish), seat at (0,-90)
  setLW(5); c.save(); c.rotate(rock); c.beginPath(); c.arc(0, -300, 310, Math.PI * .4, Math.PI * .6); c.lineWidth = 10; c.strokeStyle = C.woodD; c.stroke();
  rr(c, -70, -110, 140, 20, 6); fs(c, C.wood); rr(c, 46, -250, 20, 160, 6); fs(c, C.wood); line(c, -60, -92, -50, -12, 8, C.woodD); line(c, 56, -92, 48, -12, 8, C.woodD); c.restore();
}
