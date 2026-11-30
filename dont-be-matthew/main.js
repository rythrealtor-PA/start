// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
// ?layer=front (default) | back   ·   ?bg=<image> draws a plate still underneath (review stills only)
import { textures } from './engine/toon.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['700 80px Oleo', '80px Slab', '500 40px Jost', '600 40px Jost'].map(f => document.fonts.load(f)));
textures();
const film = await import('./film.js');
film.setup(await (await fetch('timeline.json')).json());
let bg = null;
if (Q.get('bg')) { bg = new Image(); bg.src = Q.get('bg'); await bg.decode(); }
const layer = Q.get('layer') || 'front';
window.DUR = film.DUR; window.EV = film.events(); window.TEXTS = t => film.texts(t);
window.render = t => {
  film.render(g, t, layer);
  if (bg) { g.save(); g.globalCompositeOperation = 'destination-over'; g.drawImage(bg, 0, 0, 1080, 1920); g.restore(); }
};
window.READY = true;
