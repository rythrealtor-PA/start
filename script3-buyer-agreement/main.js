// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
import { textures } from './engine/toon.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['700 80px Oleo', '80px Slab', '500 40px Jost', '600 40px Jost'].map(f => document.fonts.load(f)));
textures();
const film = await import('./film.js');
const logo = new Image(); logo.src = 'assets/ashwood_logo_src.jpg'; await logo.decode();
film.setup(await (await fetch('timeline.json')).json(), logo);
window.DUR = film.DUR; window.EV = film.events(); window.TEXTS = t => film.texts(t);
window.render = t => film.render(g, t);
window.READY = true;
