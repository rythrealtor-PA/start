// Page contract: window.READY, window.render(t) (may be async), window.DUR
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['800 60px Jost', '600 40px Jost', '500 40px Jost'].map(f => document.fonts.load(f)));
const film = await import('./film.js');
await film.setup(g);
window.DUR = film.DUR; window.render = t => film.render(g, t); window.READY = true;
