import { build } from './film.js';
const V = new URLSearchParams(location.search).get('v') || 'A';
for (const w of [700, 800, 900]) { const f = new FontFace('Montserrat', `url(fonts/montserrat-latin-${w}-normal.woff2)`, { weight: String(w) }); await f.load(); document.fonts.add(f); }
await document.fonts.load('40px "Noto Color Emoji"', '💰🤔👀✅🏡👇🏔️🌅💵');
const c = document.getElementById('c'), ctx = c.getContext('2d');
ctx.font = '40px "Noto Color Emoji"'; ctx.fillText('💰', -100, -100);
const F = await build(V);
window.DUR = F.dur; window.render = t => F.render(ctx, t); window.READY = true;
