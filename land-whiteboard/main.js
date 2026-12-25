// Page contract: window.READY, window.render(t), window.DUR
import * as W from './engine/wb.js';
W.setView(1080, 1920);
const mod = await import('./film.js');
await document.fonts.load('46px AD');
const F = await mod.build();
const ctx = document.getElementById('c').getContext('2d');
window.DUR = F.dur; window.STARTS = F.starts; window.render = t => F.render(ctx, t); window.READY = true;
