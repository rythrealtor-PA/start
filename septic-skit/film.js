// STYLE TEST (silent, ~8.6 s): wide living room -> buyer close-up -> the 3D septic cutaway.
import { drawPerson, POSE, pose, mixArm } from './engine/people.js';
import { livingRoom } from './engine/room.js';
import { setOWK, seg, ss, eio, eo, lerp, clamp } from './engine/kit.js';
import * as S3 from './engine/septic3d.js';
export const DUR = 8.6;
const W = 1080, H = 1920;
let BG, bg;
export async function setup(g) { await S3.init(W, H); BG = new OffscreenCanvas(W, H); bg = BG.getContext('2d'); }
const camT = (c, x, y, z) => { c.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); setOWK(1 / Math.sqrt(Math.max(1, z))); };
function talk(t, t0, t1, amp = 1) { if (t < t0 || t > t1) return { open: 0 }; const k = Math.abs(Math.sin((t - t0) * 13)) * (.55 + .45 * Math.sin((t - t0) * 5.3)); return { open: .15 + .6 * k * amp, wide: .2 }; }
function room(g, t, cam, blur = 0) {
  if (blur <= .2) { camT(g, ...cam); livingRoom(g, t); return; }
  bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, W, H); camT(bg, ...cam); livingRoom(bg, t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${blur}px)`; g.drawImage(BG, 0, 0); g.filter = 'none'; camT(g, ...cam);
}
export function render(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (t < 2.6) {                                                         // WIDE: the buyer walks in, the realtor waves
    const k = ss(t / 2.6), cam = [lerp(1080, 1180, k), 1040, lerp(.92, 1.0, k)];
    room(g, t, cam);
    const wk = clamp(t / 1.5), x = lerp(430, 880, eo(wk)), walking = wk < 1;
    drawPerson(g, 'realtor', { x: 1580, y: 1470, face: -1, breathe: t * .3, armF: mixArm(POSE.rest, POSE.wave, ss(seg(t, .6, 1.0)) * (1 - ss(seg(t, 2.0, 2.4)))), hF: 'open', mouth: { smile: .7 }, brow: .3, eyes: t > 1.9 && t < 2.0 ? 0 : 1, look: [.4, 0] });
    drawPerson(g, 'buyer', { x, y: 1500, face: 1, walk: walking ? t * 9 : 0, bob: walking ? -Math.abs(Math.sin(t * 9)) * 8 : 0, breathe: t * .3, turn: lerp(-.3, .25, ss(seg(t, .3, 1.6))), look: [lerp(-.6, .6, ss(seg(t, .3, 1.6))), -.1],
      mouth: t > 1.6 ? { ...talk(t, 1.65, 2.5), smile: .6 } : { smile: .7 }, brow: .4, armF: mixArm(POSE.rest, POSE.shrug, ss(seg(t, 1.6, 2.0)) * .6) });
    return;
  }
  if (t < 4.6) {                                                         // CLOSE-UP: the confused buyer
    const u = t - 2.6, cam = [885, 1010 + u * 6, 2.55 + u * .05];
    room(g, t, cam, 9);
    const tl = ss(seg(u, .25, .9)) * .2;
    drawPerson(g, 'buyer', { x: 900, y: 1500, face: 1, breathe: t * .3, turn: .25, tilt: tl, brow: lerp(.3, 1, ss(seg(u, .2, .6))), browTilt: -.7 * ss(seg(u, .2, .6)), wide: .25 * ss(seg(u, .2, .6)),
      eyes: u > 1.35 && u < 1.48 ? 0 : 1, look: [lerp(.6, .9, ss(seg(u, .3, .8))), lerp(-.1, -.6, ss(seg(u, .3, .8)))], mouth: u < .9 ? { ...talk(t, 2.6, 3.4, .7) } : { open: .12, round: .6 } });
    return;
  }
  // 3D: the realtor in the suit points down; the tank, then the drain field
  const u = t - 4.6, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#AFC9DE'); sky.addColorStop(1, '#E9F0F5'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const k = eio(seg(u, 1.6, 3.6));
  const cam = { tx: lerp(-1.4, 3.6, k), ty: lerp(-1.0, -1.3, k), tz: lerp(-.9, -1.6, k), dist: lerp(7.2, 12.5, k), yaw: lerp(.28, -.38, k), pitch: lerp(.18, .62, k), fov: 40 };
  S3.render3d(g, t, cam, { sludge: lerp(.5, .38, ss(seg(u, .8, 2))), scum: .22, inflow: 1, outflow: ss(seg(u, 1.4, 1.8)), field: ss(seg(u, 2.2, 2.8)), bits: ss(seg(u, .1, .5)), bugs: ss(seg(u, .7, 1.1)) },
    (b, w, h) => { b.setTransform(.95, 0, 0, .95, w / 2, h - 30); drawPerson(b, 'suit', { x: 0, y: 0, face: 1, armF: POSE.pointDown, hF: 'point', mouth: talk(t, 4.7, 6.2, .8), shadow: false, tilt: .08, breathe: t * .3 }); });
}
