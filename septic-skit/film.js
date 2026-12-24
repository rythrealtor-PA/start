// "What's a septic system?" — the buyer who runs away. 2D cartoon (characters, the living room, the front of the
// house, the backyard) + the septic system in real 3D. Vertical 1080x1920, 30 fps, ~69 s; voices only (ElevenLabs:
// Liam = buyer, Sarah = the realtor, Dan = the agent in the suit). Timing from timeline.json (character timestamps).
import { drawPerson, POSE, mixArm, lipsync } from './engine/people.js';
import { livingRoom } from './engine/room.js';
import { frontExterior, FRONT, backyard, YARD, thoughtCloud, boardInsert, endCard } from './engine/sets.js';
import { setOWK, seg, ss, eio, eo, back, lerp, clamp, label, rrect, blob, path, INK, TAU, noise1 } from './engine/kit.js';
import * as S3 from './engine/septic3d.js';

export let DUR = 69;
const W = 1080, H = 1920;
let TL, LOGO, BG, bg, LINES = [];
export async function setup(g) {
  TL = await (await fetch('timeline.json')).json(); DUR = TL.DUR; LINES = TL.lines;
  LOGO = new Image(); LOGO.src = 'assets/ashwood_logo_src.jpg'; await LOGO.decode();
  await S3.init(W, H); BG = new OffscreenCanvas(W, H); bg = BG.getContext('2d');
}
const L = id => LINES.find(l => l.id === id);
// mouth of a character at t: lip-sync while one of their lines plays, else their resting expression
function mouthOf(who, t, base = {}) { for (const l of LINES) if (l.who === who && t >= l.t0 - .05 && t <= l.t1 + .08) return lipsync(l.al, t, base); return base; }
const talking = (who, t) => LINES.some(l => l.who === who && t >= l.t0 && t <= l.t1);
function blink(t, seed) { const p = (t + seed * 1.37) % 3.3; return p < .11 ? 0 : 1; }
function mono(keys, t) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1];
}
const camT = (c, x, y, z) => { c.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); setOWK(1 / Math.sqrt(Math.max(1, z))); };
const toScreen = (cam, x, y) => [W / 2 + (x - cam[0]) * cam[2], H / 2 + (y - cam[1]) * cam[2]];
function set2d(g, t, cam, drawSet, blur = 0) {                  // the background set, optionally blurred (shallow focus in close-ups)
  if (blur <= .2) { camT(g, ...cam); drawSet(g); return; }
  bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, W, H); camT(bg, ...cam); drawSet(bg);
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${blur}px)`; g.drawImage(BG, 0, 0); g.filter = 'none'; camT(g, ...cam);
}
function vignette(g, k = .22) { g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(W / 2, H * .45, H * .35, W / 2, H * .5, H * .78); gr.addColorStop(0, 'rgba(20,10,30,0)'); gr.addColorStop(1, `rgba(20,10,30,${k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// ---------------------------------------------------------------- the people, per shot
const BUYER_BASE = { smile: .55 };
function buyer(g, t, st = {}) {
  const m = mouthOf('buyer', t, st.mouth || BUYER_BASE);
  drawPerson(g, 'buyer', { breathe: t * .3, eyes: st.eyes ?? blink(t, 1), ...st, mouth: m });
}
function realtor(g, t, st = {}) {
  const m = mouthOf('realtor', t, st.mouth || { smile: .55 }), nod = talking('realtor', t) ? Math.sin(t * 5.5) * .03 : 0;
  drawPerson(g, 'realtor', { breathe: t * .3 + .4, eyes: st.eyes ?? blink(t, 2), brow: .25, tilt: nod, ...st, mouth: m });
}
function suit(g, t, st = {}) {                                     // always cheerful and sure of himself
  const m = mouthOf('suit', t, st.mouth || { smile: .85 }), nod = talking('suit', t) ? Math.sin(t * 4.8) * .035 : 0;
  drawPerson(g, 'suit', { breathe: t * .3 + .8, eyes: st.eyes ?? blink(t, 3), brow: .3, browTilt: .15, tilt: nod, ...st, mouth: { smile: .85, ...m } });
}

// ---------------------------------------------------------------- shots
const ROOM = (t, o) => gg => livingRoom(gg, t, o);
function shotWide(g, t) {                                       // 0 - 2.95: he walks in, "Nice house! What's the sewage system?"
  const k = ss(seg(t, 0, 2.9)), cam = [lerp(860, 1130, k), 1040, lerp(.9, .98, k)];
  set2d(g, t, cam, ROOM(t, { door: 1 - ss(seg(t, .7, 1.4)) }));
  realtor(g, t, { x: 1570, y: 1470, face: -1, look: [.5, 0], armF: POSE.rest });
  const wk = seg(t, 0, 1.9), x = lerp(380, 890, eo(wk)), walking = wk < 1;
  buyer(g, t, { x, y: 1500, face: 1, walk: walking ? t * 9.5 : 0, bob: walking ? -Math.abs(Math.sin(t * 9.5)) * 9 : 0,
    turn: lerp(-.4, .3, ss(seg(t, .4, 2.0))), look: [lerp(-.7, .7, ss(seg(t, .3, 2.0))), lerp(-.5, 0, ss(seg(t, .3, 1.2)))], brow: .45,
    armF: mixArm(POSE.rest, { a1: -.3, a2: -1.0 }, ss(seg(t, .5, .9)) * (1 - ss(seg(t, 1.6, 2.1)))), hF: 'open', armB: mixArm(POSE.restB, POSE.hip, ss(seg(t, 2.0, 2.4))) });
}
function shotRealtorMed(g, t) {                                 // 2.95 - 5.0: "It's a septic system."
  const u = t - 2.95, cam = [1450 + u * 8, 1050, 1.55 + u * .02];
  set2d(g, t, cam, ROOM(t, {}), 3);
  buyer(g, t, { x: 890, y: 1500, face: 1, eyes: blink(t, 1), look: [.6, 0] });
  realtor(g, t, { x: 1570, y: 1470, face: -1, look: [.6, .1], armF: mixArm(POSE.rest, { a1: .3, a2: -.5 }, ss(seg(t, 3.2, 3.6)) * (1 - ss(seg(t, 4.7, 5.0)))), hF: 'open' });
}
function shotBuyerCU(g, t, t0, o = {}) {                         // the buyer close-up (confused / shocked)
  const u = t - t0, cam = o.cam || [895, 1000 + u * 5, 2.45 + u * .04];
  set2d(g, t, cam, ROOM(t, {}), 9);
  buyer(g, t, { x: 900, y: 1500, face: 1, ...o.st(u) });
  return cam;
}
function shotBoardMed(g, t) {                                   // 7.75 - 8.6: she lifts the board
  const u = t - 7.75, cam = [1480, 1040, 1.5 + u * .06];
  set2d(g, t, cam, ROOM(t, {}), 3);
  realtor(g, t, { x: 1570, y: 1470, face: -1, armF: mixArm(POSE.rest, POSE.hold, ss(seg(t, 7.75, 8.1))), prop: { show: 1, draw: .45 }, look: [.4, .3] });
}
function shotBoard(g, t) {                                      // 8.6 - 16.75: the board insert, drawn on her words
  g.setTransform(1, 0, 0, 1, 0, 0); setOWK(.9);
  const p = { house: ss(seg(t, 8.6, 9.5)) + ss(seg(t, 9.0, 9.7)) * .3, pipe: ss(seg(t, 9.75, 10.4)), tank: ss(seg(t, 10.3, 11.6)), field: ss(seg(t, 12.1, 14.1)), water: ss(seg(t, 14.3, 16.4)) };
  const z = 1 + ss(seg(t, 8.6, 16.7)) * .06; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  boardInsert(g, t, p, { tap: t > 14.3 && t < 15.2 });
}
function shotRun(g, t) {                                        // 19.45 - 21.35: "Nope! Nope! Nope!" — he bolts for the front door
  const u = seg(t, 19.45, 21.35), cam = [lerp(980, 560, eio(u)), 1060, lerp(1.0, 1.05, u)];
  set2d(g, t, cam, ROOM(t, { door: ss(seg(t, 20.85, 21.1)) }));
  realtor(g, t, { x: 1570, y: 1470, face: -1, wide: .6, brow: .8, browTilt: -.4, mouth: { open: .35, round: .6 }, armF: mixArm(POSE.rest, POSE.shrug, ss(seg(t, 19.7, 20.1))), look: [.9, 0] });
  const x = lerp(890, 380, eio(seg(t, 19.6, 21.2)));
  buyer(g, t, { x, y: 1500, face: -1, run: 1, walk: t * 13, bob: -Math.abs(Math.sin(t * 13)) * 14, lean: .14, armF: { a1: -1.3 + Math.sin(t * 26) * .12, a2: -1.6 }, armB: { a1: -1.7 - Math.sin(t * 26) * .12, a2: -1.8 },
    wide: 1, brow: 1, browTilt: -1, sweat: 1, look: [.2, -.2], mouth: { open: .75, round: .7 } });
}
function shotOutside(g, t) {                                    // 21.35 - 25.3: he runs out; the agent outside: STOP. "Relax, buddy."
  const u = t - 21.35, cam = [lerp(980, 900, ss(seg(t, 21.35, 23))), lerp(1080, 1120, ss(seg(t, 21.35, 23))), lerp(1.0, 1.18, ss(seg(t, 22, 24.5)))];
  set2d(g, t, cam, gg => frontExterior(gg, t, { door: 1 }));
  const run = seg(t, 21.35, 21.95), x = lerp(1045, 1015, eo(run)), y = lerp(1290, 1490, eo(run)), s = lerp(.82, 1, eo(run));
  const stopped = t > 21.95, calm = ss(seg(t, 22.9, 23.6));
  const shoulder = ss(seg(t, 22.45, 22.85));
  suit(g, t, { x: lerp(620, 735, ss(seg(t, 22.3, 22.8))), y: 1545, face: 1, look: [.7, -.1], armF: shoulder > 0 ? mixArm(POSE.stop, { a1: -.42, a2: -.18 }, shoulder) : mixArm(POSE.rest, POSE.stop, ss(seg(t, 21.45, 21.7))), hF: shoulder > .5 ? 'flat' : 'stop', brow: .35 });
  buyer(g, t, { x, y, s, face: -1, run: stopped ? 0 : 1, walk: stopped ? 0 : t * 13, bob: stopped ? 0 : -Math.abs(Math.sin(t * 13)) * 14, lean: stopped ? lerp(-.12, 0, ss(seg(t, 21.95, 22.5))) : .1,
    armF: stopped ? mixArm({ a1: -1.3, a2: -1.6 }, POSE.rest, ss(seg(t, 22.3, 23.2))) : { a1: -1.3 + Math.sin(t * 26) * .12, a2: -1.6 }, armB: stopped ? mixArm({ a1: -1.7, a2: -1.8 }, POSE.restB, ss(seg(t, 22.3, 23.2))) : { a1: -1.7, a2: -1.8 },
    wide: lerp(1, .15, calm), brow: lerp(1, .55, calm), browTilt: lerp(-1, -.35, calm), sweat: 1 - calm, look: [.6, lerp(-.2, .1, calm)], mouth: talking('buyer', t) ? undefined : stopped ? { open: lerp(.5, .08, calm), round: lerp(.7, .3, calm) } : { open: .75, round: .7 } });
}
// the 3D section: 25.3 - 46.1
const C3 = [[25.3, [-4.6, .4, -1.6, 14, .15, 1.0]], [26.4, [-5.0, -.5, -.8, 7.6, .22, .2]], [28.1, [-1.4, -1.05, -1.0, 10.5, .2, .18]], [31.9, [-1.3, -1.05, -1.0, 9.6, .16, .16]], [33.2, [-1.4, -1.3, -.8, 5.0, .1, .1]], [35.1, [-1.2, -1.3, -.8, 4.8, .05, .1]],
  [36.6, [-.1, -1.15, -.6, 4.6, -.05, .12]], [38.1, [.3, -1.0, -.6, 4.8, -.1, .14]], [39.8, [1.9, -.95, -.7, 5.6, -.15, .2]], [41.8, [5.2, -1.1, -1.8, 10.5, -.35, .62]], [45.2, [5.6, -1.25, -1.9, 9.6, -.28, .58]], [46.1, [5.6, 1.2, -2.0, 12, -.2, 1.15]]];
function cam3(t) { const v = [0, 1, 2, 3, 4, 5].map(j => mono(C3.map(([tt, c]) => [tt, c[j]]), t)); return { tx: v[0], ty: v[1], tz: v[2], dist: v[3], yaw: v[4], pitch: v[5], fov: 40 }; }
function tag(g, txt, p, k, col = '#FFFFFF') {
  if (k <= 0 || !p || p[2] > 1) return; const [x, y] = p; g.save(); g.globalAlpha = clamp(k); g.font = '800 40px Jost'; const w = g.measureText(txt).width + 44;
  blob(g, rrect(x - w / 2, y - 32, w, 64, 32), { fill: 'rgba(43,34,51,.88)', ow: 0 }); label(g, txt, x, y + 2, { px: 40, weight: 800, sw: 0, fill: col }); g.restore();
}
function shot3D(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#A9C6DD'); sk.addColorStop(1, '#EAF1F6'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
  const st = { sludge: lerp(lerp(.28, .48, ss(seg(t, 29.1, 30.2))), .32, ss(seg(t, 33.6, 35.6))), scum: lerp(.1, .24, ss(seg(t, 30.5, 31.7))),
    inflow: ss(seg(t, 26.0, 26.6)) * (1 - .5 * ss(seg(t, 32, 33))), sink: ss(seg(t, 28.7, 29.2)) * (1 - ss(seg(t, 36, 37))), float: ss(seg(t, 30.3, 30.8)) * (1 - ss(seg(t, 36, 37))),
    bugs: ss(seg(t, 32.45, 33.0)), outflow: ss(seg(t, 35.4, 35.9)), field: ss(seg(t, 39.0, 40.0)) };
  S3.render3d(g, t, cam3(t), st, (b, w, h) => { b.setTransform(.95, 0, 0, .95, w / 2, h - 30); setOWK(1);
    drawPerson(b, 'suit', { x: 0, y: 0, face: 1, armF: POSE.pointDown, hF: 'point', shadow: false, tilt: .06 + (talking('suit', t) ? Math.sin(t * 4.8) * .03 : 0), breathe: t * .3, brow: .3, eyes: blink(t, 3), mouth: { smile: .85, ...mouthOf('suit', t, { smile: .85 }) } }); });
  tag(g, 'GREASE', S3.project([-1.4, -.62, .1]), ss(seg(t, 30.5, 30.8)) * (1 - ss(seg(t, 32.1, 32.4))), '#FFE07A');
  tag(g, 'SLUDGE', S3.project([-1.4, -2.0, .1]), ss(seg(t, 29.2, 29.5)) * (1 - ss(seg(t, 32.1, 32.4))), '#E8B98C');
  tag(g, 'LIQUID', S3.project([-1.2, -1.25, .1]), ss(seg(t, 35.5, 35.8)) * (1 - ss(seg(t, 37.9, 38.2))), '#9EDCF7');
  tag(g, 'DRAIN FIELD', S3.project([5.6, -.6, -1.9]), ss(seg(t, 42.5, 42.8)) * (1 - ss(seg(t, 45.6, 45.9))), '#B6F0C0');
}
function shotYard(g, t) {                                       // 46.1 - 51.3: "You just pump the tank every few years..."
  const cam = [lerp(1320, 1290, ss(seg(t, 46.1, 51.3))), 1150, lerp(.78, .84, ss(seg(t, 46.1, 51.3)))];
  set2d(g, t, cam, gg => backyard(gg, t, { truck: 1, hose: ss(seg(t, 46.6, 47.7)) }));
  suit(g, t, { x: 760, y: 1560, face: 1, look: [.6, 0], armF: mixArm(POSE.rest, { a1: -.25, a2: -.35 }, ss(seg(t, 46.4, 46.8)) * (1 - ss(seg(t, 48.4, 48.8)))), hF: 'point' });
  const sniff = ss(seg(t, 48.6, 49.0)) * (1 - ss(seg(t, 49.8, 50.1))), happy = ss(seg(t, 49.9, 50.3));
  buyer(g, t, { x: 1030, y: 1540, face: -1, tilt: -.2 * sniff, look: [-.3, -.6 * sniff], eyes: sniff > .5 ? 0 : happy > .5 ? 0 : blink(t, 1), happyShut: happy > .5, brow: .3 + .3 * sniff,
    mouth: { smile: lerp(.2, 1, happy) }, armF: mixArm(POSE.rest, { a1: -.35, a2: -1.5 }, ss(seg(t, 50.2, 50.6))), hF: happy > .5 ? 'thumb' : 'open' });
}
function shotTwo(g, t, close) {                                 // 51.3 - 60.45: his long question; cut to his close-up in the middle
  const cam = close ? [1025, 1010, 2.2] : [895, 1120, 1.42];
  set2d(g, t, cam, gg => backyard(gg, t, { truck: 1, hose: 1 }), close ? 8 : 2);
  const think = ss(seg(t, 55.3, 55.7)) * (1 - ss(seg(t, 57.8, 58.2)));
  suit(g, t, { x: 760, y: 1560, face: 1, look: [.7, 0], crossed: !close });
  buyer(g, t, { x: 1030, y: 1540, face: -1, look: [-.7, -.1 - .4 * think], brow: .45 + .3 * think, browTilt: -.25, tilt: .08 * think,
    armF: mixArm(POSE.rest, POSE.chin, think), hF: think > .5 ? 'fist' : 'open' });
}
function shotOfCourse(g, t) {                                   // 60.45 - 61.95: "Of course." — he lowers the glasses a little
  const cam = [780, 1050, 2.3];
  set2d(g, t, cam, gg => backyard(gg, t, { truck: 1, hose: 1 }), 8);
  const sh = ss(seg(t, 60.5, 61.0)), hand = ss(seg(t, 60.45, 60.75)) * (1 - ss(seg(t, 61.2, 61.6)));
  suit(g, t, { x: 760, y: 1560, face: 1, shades: sh * .55, look: [.3, -.05], tilt: Math.sin(seg(t, 60.6, 61.6) * Math.PI * 2) * .06, armF: mixArm(POSE.rest, POSE.glasses, hand), hF: 'point' });
}
function shotCTA(g, t) {                                        // 61.95 - 66.6: arms crossed, the house behind him
  const cam = [1010, 1150, lerp(1.55, 1.68, ss(seg(t, 61.95, 66.6)))];
  set2d(g, t, cam, gg => frontExterior(gg, t, { door: 0 }), 3);
  suit(g, t, { x: 1010, y: 1560, face: 1, turn: 0, crossed: true, look: [0, 0] });
  const k = ss(seg(t, 64.0, 64.3)); if (k > 0) { g.setTransform(1, 0, 0, 1, 0, 0); const s = back(k, 1.8); g.save(); g.translate(W / 2, 470); g.scale(s, s);
    blob(g, rrect(-360, -70, 720, 140, 70), { fill: '#FFD84A', ow: 7 }); label(g, 'COMMENT "SEPTIC"', 0, 4, { px: 64, weight: 900, sw: 0, fill: INK }); g.restore(); }
}

// ---------------------------------------------------------------- captions (dialogue, word by word)
let CHUNKS = null;
function chunks() {
  if (CHUNKS) return CHUNKS; CHUNKS = [];
  for (const l of LINES) { let cur = []; const flush = () => { if (cur.length) CHUNKS.push({ who: l.who, words: cur }); cur = []; };
    for (const w of l.words) { cur.push(w); const n = cur.map(x => x.w).join(' ').length; if (/[.?!]$/.test(w.w) || n > 26) flush(); } flush(); }
  CHUNKS.forEach((c, i) => { c.s = c.words[0].s - .05; c.e = Math.min(c.words[c.words.length - 1].e + .35, CHUNKS[i + 1] ? CHUNKS[i + 1].words[0].s - .05 : 1e9); });
  return CHUNKS;
}
const WHO_COL = { buyer: '#8EC5FF', realtor: '#9BE3BF', suit: '#FFD07A' };
function captions(g, t) {
  if (t > 66.6) return; const c = chunks().find(c => t >= c.s && t <= c.e); if (!c) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 58px Jost';
  const words = c.words.map(w => ({ ...w, txt: w.w.replace(/\.\.\.$/, '…') })), sp = g.measureText(' ').width;
  const lines = [[]]; let lw = 0; for (const w of words) { const ww = g.measureText(w.txt).width; if (lw + ww > 860 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + sp; }
  const y0 = 1440 - (lines.length - 1) * 36, k = ss(seg(t, c.s, c.s + .12));
  lines.forEach((ln, i) => { const tw = ln.reduce((a, w) => a + w.ww, 0) + sp * (ln.length - 1); let x = W / 2 - tw / 2;
    for (const w of ln) { const on = t >= w.s - .02, now = t >= w.s - .02 && t <= w.e + .05; label(g, w.txt, x + w.ww / 2, y0 + i * 72, { px: 58, weight: 800, sw: 14, fill: now ? WHO_COL[c.who] : '#FFFFFF', alpha: k }); x += w.ww + sp; } });
}

// ---------------------------------------------------------------- the film
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); setOWK(1);
  if (t < 2.95) shotWide(g, t);
  else if (t < 5.0) shotRealtorMed(g, t);
  else if (t < 7.75) shotBuyerCU(g, t, 5.0, { st: u => ({ turn: .25, tilt: ss(seg(u, .2, .8)) * .2, brow: lerp(.35, 1, ss(seg(u, .15, .5))), browTilt: -.7 * ss(seg(u, .15, .5)), look: [lerp(.5, .9, ss(seg(u, .3, .8))), lerp(0, -.5, ss(seg(u, .3, .8)))], mouth: { open: .1, round: .5 } }) });
  else if (t < 8.6) shotBoardMed(g, t);
  else if (t < 16.75) shotBoard(g, t);
  else if (t < 19.45) {                                            // "In my backyard?!" + the imagination cloud
    const cam = shotBuyerCU(g, t, 16.75, { cam: [960, 880, 1.95], st: u => ({ turn: .15, wide: ss(seg(u, .2, .45)), brow: lerp(.4, 1, ss(seg(u, .15, .4))), browTilt: -.9 * ss(seg(u, .15, .4)), sweat: ss(seg(u, 1.4, 1.9)),
      look: [lerp(.3, -.4, ss(seg(u, .8, 1.2))), -.6], mouth: talking('buyer', t) ? undefined : { open: .45, round: .8 }, x: 900 + Math.sin(t * 60) * 2.5 * ss(seg(u, 1.5, 2)) }) });
    g.setTransform(1, 0, 0, 1, 0, 0); setOWK(1);
    const hp = toScreen(cam, 860, 960);
    thoughtCloud(g, 470, 560, 820, 640, ss(seg(t, 17.25, 17.7)), t, [hp[0] - 60, hp[1] - 200]);
  }
  else if (t < 21.35) shotRun(g, t);
  else if (t < 25.3) shotOutside(g, t);
  else if (t < 46.1) shot3D(g, t);
  else if (t < 51.3) shotYard(g, t);
  else if (t < 60.45) shotTwo(g, t, t >= 55.3 && t < 57.9);
  else if (t < 61.95) shotOfCourse(g, t);
  else if (t < 66.6) shotCTA(g, t);
  else { g.setTransform(1, 0, 0, 1, 0, 0); endCard(g, t, LOGO, seg(t, 66.6, 67.4)); }
  if (t < 25.3 || (t >= 46.1 && t < 66.6)) vignette(g, .2);
  captions(g, t);
  const fl = Math.max(0, 1 - Math.abs(t - 25.3) / .25, 1 - Math.abs(t - 46.1) / .25);           // white flashes into and out of 3D
  if (fl > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, W, H); }
  if (t < .2) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(0,0,0,${1 - t / .2})`; g.fillRect(0, 0, W, H); }
}
