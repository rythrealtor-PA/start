// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
for (const w of [400, 500, 600, 700]) await document.fonts.load(`${w} 40px Jost`);
const film = await import('./film.js');
const logo = new Image(); logo.src = 'assets/ashwood_logo_src.jpg'; await logo.decode();
film.setup(await (await fetch('timeline.json')).json(), logo);
window.DUR = film.DUR(); window.EV = film.events(); window.TEXTS = t => film.texts(t);
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.render(g, t, Q); };
window.READY = true;
