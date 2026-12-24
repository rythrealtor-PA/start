// Shared 2D kit for the septic skit: maths, easing, smooth shapes with a clean ink outline and flat cel shading.
// Look: modern TV-cartoon (flat colour, one shade tone clipped inside each shape, a soft rim light, round dark outline).
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const ei = t => Math.pow(clamp(t), 3);
export const back = (t, s = 1.6) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
export const elastic = t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1; };
export const hash = (x, y = 0, z = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
export function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, seed), hash(i + 1, seed), u) * 2 - 1; }

export const INK = '#2B2233';
export const OW = 5;                                    // outline width in world px at scale 1
export let OWK = 1;                                     // outline scale (thinner when the camera is close)
export function setOWK(k) { OWK = k; }

// Catmull-Rom through points; closed or open; n samples per segment
export function spline(pts, closed = true, n = 8) {
  const out = [], N = pts.length, get = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
  const segs = closed ? N : N - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  if (!closed) out.push(pts[N - 1]);
  return out;
}
export const ell = (cx, cy, rx, ry, n = 40, a0 = 0, a1 = TAU, rot = 0) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; };
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function rrect(x, y, w, h, r, n = 6) { r = Math.min(r, w / 2, h / 2); const o = []; for (const [cx, cy, a0] of [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]]) for (let i = 0; i <= n; i++) { const a = a0 + Math.PI / 2 * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
export const move = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
export const xf = (P, ox, oy, a = 0, s = 1, sy = s) => { const c = Math.cos(a), si = Math.sin(a); return P.map(([x, y]) => [ox + c * x * s - si * y * sy, oy + si * x * s + c * y * sy]); };
export function path(g, P, closed = true) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (closed) g.closePath(); }
export function bbox(P) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; }
export function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
export function subpath(P, u) { if (u >= 1) return P; if (u <= 0) return [P[0]]; const L = plen(P) * u, out = [P[0]]; let acc = 0;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc + d >= L) { const k = (L - acc) / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; } acc += d; out.push(P[i]); } return out; }

// colour helpers
export function mix(c1, c2, t) { const a = hex(c1), b = hex(c2); return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`; }
export function hex(c) { if (c.startsWith('rgb')) return c.match(/[\d.]+/g).slice(0, 3).map(Number); const h = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
export const shade = (c, k) => { const [r, g, b] = hex(c); return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };
export const tint = (c, k) => { const [r, g, b] = hex(c); return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`; };

// The core shape call. o.fill, o.shade (colour) with o.shadeFrom: a polygon (or fn) clipped inside;
// o.rim: a light rim on the lit side (angle o.light, default upper-left); o.ow outline width (0 = none); o.ink colour.
export function blob(g, P, o = {}) {
  const { fill, ow = OW, ink = INK, alpha = 1 } = o;
  g.save(); g.globalAlpha *= alpha;
  if (fill) {
    path(g, P); g.fillStyle = fill; g.fill();
    if (o.shade || o.rim || o.paint) {
      g.save(); path(g, P); g.clip();
      if (o.shade && o.cres) { g.fillStyle = o.shade; g.fill(); path(g, move(P, o.cres[0], o.cres[1])); g.fillStyle = fill; g.fill(); }
      if (o.shade && o.shadeP) { path(g, o.shadeP); g.fillStyle = o.shade; g.fill(); }
      if (o.paint) o.paint(g);
      if (o.rim) { const [x0, y0, x1, y1] = bbox(P), w = x1 - x0, h = y1 - y0; g.globalAlpha *= o.rimA ?? .35; path(g, move(P, w * .06, h * .05)); g.rect(x0 - 50, y0 - 50, w + 100, h + 100); g.fillStyle = o.rim; g.fill('evenodd'); }
      g.restore();
    }
  }
  if (ow > 0) { path(g, P); g.lineWidth = ow * OWK; g.strokeStyle = ink; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  g.restore();
}
// an outlined tube (limb, pipe): stroke of width w with an outline around it
export function tube(g, P, w, fill, o = {}) {
  const { ow = OW, ink = INK, cap = 'round' } = o;
  g.save(); g.lineJoin = 'round'; g.lineCap = cap;
  path(g, P, false); if (ow > 0) { g.lineWidth = w + ow * 2 * OWK; g.strokeStyle = ink; g.stroke(); }
  g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  if (o.shade) { g.save(); path(g, P, false); g.lineWidth = w; g.strokeStyle = 'rgba(0,0,0,0)'; g.restore(); }
  g.restore();
}
export function line(g, P, w, col = INK, cap = 'round') { if (P.length < 2) return; g.save(); path(g, P, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); g.restore(); }
export function softShadow(g, x, y, rx, ry, a = .22) { g.save(); const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(30,20,40,${a})`); gr.addColorStop(1, 'rgba(30,20,40,0)'); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, TAU); g.fill(); g.restore(); }

// text with a heavy outline (captions, overlays)
export function label(g, s, x, y, o = {}) {
  const { px = 64, weight = 800, fill = '#fff', stroke = INK, sw = 12, align = 'center', base = 'middle', alpha = 1, font = 'Jost', track = 0 } = o;
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${px}px ${font}`; g.textAlign = align; g.textBaseline = base; if (track) g.letterSpacing = track + 'px';
  g.lineJoin = 'round'; g.miterLimit = 2; if (sw) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore();
}
