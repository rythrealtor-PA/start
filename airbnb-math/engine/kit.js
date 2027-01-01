// Flat-drawing kit: maths, easing, outlined shapes, bold outlined text with colour emoji.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const eo = u => 1 - (1 - clamp(u)) ** 3;                                   // ease out cubic
export const ei = u => clamp(u) ** 3;
export const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; };
export const back = (u, s = 1.9) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };   // ease out back
export const bounce = u => { u = clamp(u); const n = 7.5625, d = 2.75;
  if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const pop = (t, t0, d = .28, s = 1.9) => t < t0 ? 0 : back((t - t0) / d, s);   // 0 → 1 with overshoot

export const INK = '#1c1c22';
export const C = {
  wood: '#B0713F', woodD: '#8A5330', woodL: '#C98A55', roof: '#5A3A2B', snow: '#FFFFFF', snowS: '#DCE7F0',
  glass: '#BCD8EC', light: '#FFD35C', lightG: 'rgba(255,205,80,', pine: '#2F8058', pineD: '#246747', trunk: '#6B4428',
  green: '#22A55A', greenL: '#7ED08F', greenM: '#4DBB6C', greenD: '#167A40', red: '#E5484D', redL: '#FDE3E3', redD: '#B5262C',
  sky: '#EAF3FB', paper: '#F8F6F1', skin: '#F4C7A1', skinD: '#E3A983', gold: '#F5B82E', goldD: '#C98E12', grey: '#6D717A', blue: '#3F7FD6',
};
export let LW = 4;                                  // outline width in local units (set per drawing)
export const setLW = w => { LW = w; };
// fill the current path, then outline it
export function fs(c, fill, lw = LW, stroke = INK) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw > 0) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
export function poly(c, pts, close = true) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); }
export function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
export function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
export function line(c, x0, y0, x1, y1, w = LW, col = INK) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
export function at(c, x, y, s, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1) c.scale(s, s); fn(); c.restore(); }

// ───── text: Montserrat ExtraBold/Black, white (or colour) with a black outline; emoji drawn without outline
const EMO = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/u;
export const FONT = w => `${w} SZpx Montserrat, "Noto Color Emoji", sans-serif`;
function parts(str) { return str.split(EMO).filter(s => s !== '').map(s => ({ s, emo: EMO.test(s) && /\p{Extended_Pictographic}/u.test(s) })); }
export function textW(c, str, size, weight = 900, track = 0) { c.font = FONT(weight).replace('SZ', size); let w = 0; for (const p of parts(str)) w += c.measureText(p.s).width + (p.emo ? 0 : track * p.s.length); return w; }
// o: {color, outline (0 = none), align, weight, track, shadow}
export function say(c, str, x, y, size, o = {}) {
  const weight = o.weight ?? 900, col = o.color ?? '#fff', ow = o.outline ?? size * .16, track = o.track ?? 0;
  c.font = FONT(weight).replace('SZ', size); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.miterLimit = 2;
  const P = parts(str), W = textW(c, str, size, weight, track); let xx = o.align === 'left' ? x : o.align === 'right' ? x - W : x - W / 2;
  c.font = FONT(weight).replace('SZ', size);
  if (o.shadow !== false && ow > 0) { c.save(); c.fillStyle = 'rgba(0,0,0,.28)'; let sx = xx; for (const p of P) { if (!p.emo) { c.fillText(p.s, sx + size * .05, y + size * .09); } sx += c.measureText(p.s).width; } c.restore(); }
  for (const p of P) {
    const pw = c.measureText(p.s).width;
    if (p.emo) { c.fillStyle = '#000'; c.font = `${size * .92}px "Noto Color Emoji"`; c.fillText(p.s, xx + size * .06, y + size * .04); c.font = FONT(weight).replace('SZ', size); xx += pw; continue; }
    if (track) { for (const ch of p.s) { if (ow > 0) { c.lineWidth = ow; c.strokeStyle = o.outlineColor ?? INK; c.strokeText(ch, xx, y); } c.fillStyle = col; c.fillText(ch, xx, y); xx += c.measureText(ch).width + track; } continue; }
    if (ow > 0) { c.lineWidth = ow; c.strokeStyle = o.outlineColor ?? INK; c.strokeText(p.s, xx, y); }
    c.fillStyle = col; c.fillText(p.s, xx, y); xx += pw;
  }
  return W;
}
// the same, scaled around its own centre (for pops/bounces)
export function sayS(c, str, x, y, size, s, o = {}) { if (s <= .001) return; c.save(); c.translate(x, y); c.scale(s, s); say(c, str, 0, 0, size, o); c.restore(); }
