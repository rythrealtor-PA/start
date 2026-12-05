// How HOAs were born — Tilt-Shift Miniature, vertical 1080×1920.
// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
import * as THREE from 'three';
import { makePost } from './post.js';
import { clamp, seg, lerp, ss, eio, eo, hash } from '/core/lib.js';
import * as W from './world.js';
import { buildProps } from './props.js';

const SW = 1080, SH = 1920, QS = new URLSearchParams(location.search);
for (const f of ['800 150px Overpass', '600 40px Overpass', '700 40px Overpass', '600 40px "Overpass Mono"']) await document.fonts.load(f);
const TL = await (await fetch('timeline.json')).json(), K = TL.K, CAPS = TL.caps;
const LOGO = new Image(); LOGO.src = 'assets/ashwood_logo_src.jpg'; await LOGO.decode();

let renderer = null;
try { if (!QS.has('nogl')) renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }   // the read-time check runs without WebGL (?nogl=1: signs and camera only, a few ms a step)
const GL = !!renderer;
if (GL) {
  renderer.setPixelRatio(1); renderer.setSize(SW, SH);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
}
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, SW / SH, 1, 9000);
const post = GL ? makePost(renderer, scene, camera, SW, SH, { ssaa: +(QS.get('ssaa') ?? 1.5), ao: false, taps: +(QS.get('taps') ?? 64) }) : null;
if (post) { post.bloom.strength = .18; post.bloom.threshold = 1.1; post.bloom.radius = .5; const u = post.grade.material.uniforms; u.sat.value = 1.45; u.contrast.value = .36; u.amt.value = .3; u.warm.value = .35; }

// ---------------------------------------------------------------- sky + light
const skyMat = new THREE.ShaderMaterial({
  uniforms: { zen: { value: new THREE.Color('#3f86dc') }, hor: { value: new THREE.Color('#cfe0ef') } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 vD; uniform vec3 zen, hor; void main(){ float t = max(normalize(vD).y, 0.); gl_FragColor = vec4(mix(hor, zen, pow(t, .5)), 1.); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const dome = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 16), skyMat); dome.frustumCulled = false; dome.renderOrder = -1; scene.add(dome);
const sun = new THREE.DirectionalLight('#fff2dc', 4.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .5; sun.shadow.radius = 2;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#b9cde6', '#8a7a62', .75); scene.add(hemi);
scene.fog = new THREE.FogExp2('#cfdcea', .00026);
if (GL) { const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat)); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0, .1, 200).texture; scene.environmentIntensity = .5; }

// ---------------------------------------------------------------- the world (one model; things are added when the voice names them)
W.buildLand(scene);
const roads = W.buildRoads(scene), survey = W.buildSurvey(scene), backLots = W.buildBackLots(scene), forest = W.buildForest(scene), houses = W.buildHouses(scene), props = buildProps(scene, K);

// ---------------------------------------------------------------- story clock: the year counter; one summer, snow only from "ski hill" to "the roads are private"
const YEARS = [[0, 1960], [3.4, 1960], [11.2, 1962], [14.5, 1963], [19.1, 1965], [23.6, 1968], [31.0, 1970], [33.3, 1971], [38.4, 1974], [42.8, 1975], [48.2, 1976], [54.2, 1976.4], [58.6, 1977], [60.85, 1995], [62.0, 1997], [65.8, 1997], [72.2, 2015], [79.9, 2024], [86.1, 2025], [88.6, 2026], [200, 2026]];
const REAL = [[0, 3.4], [48.2, 54.2], [80.0, 86.1], [92.4, 200]];
const yearAt = t => { let i = 0; while (i < YEARS.length - 2 && YEARS[i + 1][0] <= t) i++; const [t0, y0] = YEARS[i], [t1, y1] = YEARS[i + 1]; return lerp(y0, y1, seg(t, t0, t1)); };
const isReal = t => REAL.some(([a, b]) => t >= a && t < b);
const snowAt = t => ss(seg(t, 35.85, 37.0)) * (1 - ss(seg(t, 44.3, 45.0)));

// ---------------------------------------------------------------- cameras (every subject sits in the middle of the frame)
const V = (x, y, z) => new THREE.Vector3(x, y, z), UPY = V(0, 1, 0);
const S = (pos, look, fov, o = {}) => ({ pos, look, fov, ...o });
const MB = props.mailbox.position.clone(), HC = V(W.HOME.x, W.H(W.HOME.x, W.HOME.z), W.HOME.z);
const mbDir = MB.clone().sub(HC).setY(0).normalize(), mbSide = V(-mbDir.z, 0, mbDir.x);
const MBCAM = MB.clone().addScaledVector(mbDir, 17).addScaledVector(mbSide, -1.4).add(V(0, 4.0, 0)), MBLOOK = MB.clone().add(V(0, 1.35, 0)).addScaledVector(mbSide, -1.2);
props.forsale.updateMatrixWorld(true); const FSB = props.forsale.localToWorld(V(1.0, 2.0, 0)); const FS = props.forsale.position.clone(), LC = V(W.LISTING.x, W.H(W.LISTING.x, W.LISTING.z), W.LISTING.z), fsDir = FS.clone().sub(LC).setY(0).normalize(), fsSide = V(-fsDir.z, 0, fsDir.x);
const FSCAM = FSB.clone().addScaledVector(fsDir, 13).addScaledVector(fsSide, -3.2).add(V(0, 1.4, 0)), FSLOOK = FSB.clone().add(V(0, -.2, 0));
const MBUP = MBCAM.clone().addScaledVector(mbDir, 10).add(V(0, 34, 0)), FSUP = FSCAM.clone().addScaledVector(fsDir, 8).add(V(0, 26, 0));   // lift straight up out of a close-up before travelling, so the camera never cuts through a house
const PO = V(W.SITE.pool.x, W.H(W.SITE.pool.x, W.SITE.pool.z), W.SITE.pool.z), GT = V(W.SITE.gate.x, W.H(W.SITE.gate.x, W.SITE.gate.z), W.SITE.gate.z);
const SUBD = S(V(0, 900, 620), V(0, 0, -50), 50);                                   // the whole subdivision, held still
const SALES = S(V(-331, 40, 4), V(-348, 2, -50), 40, { follow: 'sales' });         // the sales office, its sign and the road in front
const LAKEV = S(V(0, 600, 560), V(0, 0, -45), 50);                                  // the lake and the lakefront houses
const BEACH = S(V(-84, 126, -32), V(-84, 0, 40), 46, { follow: 'beach' });          // the beach and the swimming area, nothing behind
const BOATS = S(V(-10, 540, 430), V(-10, 0, -50), 48);                              // the whole lake
const EMPTY = S(V(-40, 190, -60), V(-40, 0, -235), 40);                             // empty back lots behind the lakefront houses
const CLUB = S(V(38, 92, -262), V(40, 45, -462), 42, { follow: 'club' });           // the clubhouse at the foot of the ski hill
const COURT = S(V(-22, 72, -250), V(-22, 0, -318), 36, { follow: 'court' });        // the basketball court
const ROADV = S(V(-318, 52, 36), V(-392, 4, -52), 38, { follow: 'roads', bw: .17 });         // the interstate and the entrance road
const MEET = S(V(-322, 36, 0), V(-351, 3, -55), 42, { follow: 'meeting' });       // the owners on the office lawn
const DOCKV = S(V(-100, 58, -30), V(-110, 0, -124), 40, { follow: 'dock', bw: .1 });            // the dock and ring A by the north shore
const CLUBR = S(V(26, 44, -310), V(19, 7, -386), 42, { follow: 'thermo' });         // the clubhouse roof and the thermometer
const SHOTS = [
  [0.00, S(V(-60, 300, 1150), V(-20, 40, 660), 46, { bw: .08, aper: 2200 })],
  [1.05, S(V(0, 340, 440), V(0, 0, -30), 40, { follow: 'canoe' })],
  [3.40, S(V(10, 350, 400), V(0, 0, -36), 40)],
  [5.60, SUBD], [14.45, SUBD],
  [15.0, SALES], [18.85, SALES],
  [19.6, S(V(-250, 170, 130), V(-380, 0, -30), 38)], [23.05, S(V(-240, 180, 140), V(-350, 0, -40), 38)],
  [23.6, LAKEV], [24.6, LAKEV], [25.5, S(V(-10, 300, 240), V(-10, 0, -55), 44)], [25.85, S(V(-10, 300, 240), V(-10, 0, -55), 44)],
  [26.35, BEACH], [28.75, BEACH],
  [29.35, BOATS], [30.75, BOATS],
  [31.2, EMPTY], [32.75, EMPTY],
  [33.35, CLUB], [33.8, CLUB], [34.2, COURT], [34.85, COURT], [35.4, CLUB], [38.3, CLUB],
  [38.9, S(V(-60, 470, 400), V(-60, 0, -50), 44)], [42.3, S(V(-60, 470, 400), V(-60, 0, -50), 44)],
  [42.85, ROADV], [48.0, S(V(-322, 50, 30), V(-392, 4, -52), 37.4, { follow: 'roads', bw: .17 })],
  [48.3, S(MBUP, MBLOOK, 30, { near: true })], [48.62, S(MBCAM, MBLOOK, 24, { bw: .07, aper: 300, near: true })], [54.25, S(MBCAM.clone().addScaledVector(mbSide, -1.0), MBLOOK, 22.6, { bw: .07, aper: 300, near: true })],
  [54.5, S(MBUP, MBLOOK, 30, { near: true })], [55.0, MEET], [60.35, S(V(-324, 35, -3), V(-351, 3, -55), 41.4, { follow: 'meeting' })],
  [60.85, S(V(-395, 22, 66), V(-440, 9, 20), 34)], [65.6, S(V(-397, 23, 69), V(-440, 9, 20), 34)],
  [66.2, S(V(0, 300, 260), V(0, 0, -40), 40)], [72.2, S(V(0, 950, 640), V(0, 0, -80), 42)],
  [72.85, DOCKV], [74.55, DOCKV], [75.25, CLUBR], [79.85, S(V(25, 43, -313), V(19, 7, -386), 41.4, { follow: 'thermo' })],
  [80.35, S(FSCAM, FSLOOK, 24, { bw: .05, aper: 300, near: true })], [86.05, S(FSCAM.clone().addScaledVector(fsSide, .5), FSLOOK, 23, { bw: .05, aper: 300, near: true })], [86.22, S(FSUP, FSLOOK, 30, { near: true })],
  [86.45, S(PO.clone().add(V(30, 36, 62)), PO.clone().add(V(-4, 0, 2)), 34)], [86.85, S(PO.clone().add(V(28, 35, 60)), PO.clone().add(V(-4, 0, 2)), 34)],
  [87.15, S(GT.clone().add(V(40, 34, 52)), GT.clone().add(V(0, 1, -4)), 32)], [88.5, S(GT.clone().add(V(42, 36, 55)), GT.clone().add(V(0, 1, -4)), 32)],
  [92.4, S(V(-120, 820, 720), V(-80, 0, -60), 44, { bw: .55, mix: .15 })],
  [200, S(V(-120, 820, 720), V(-80, 0, -60), 44, { bw: .55, mix: .15 })],
];
function camAt(t) {
  if (QS.has('cam')) { const c = QS.get('cam').split(',').map(Number); return S(V(c[0], c[1], c[2]), V(c[3], c[4], c[5]), c[6] || 40); }
  let i = 0; while (i < SHOTS.length - 2 && SHOTS[i + 1][0] <= t) i++;
  const [t0, a] = SHOTS[i], [t1, b] = SHOTS[i + 1];
  const u = i === 0 ? 1 - Math.pow(1 - seg(t, t0, t1), 1.7) : eio(seg(t, t0, t1));     // the drone is at full speed at frame 0, then brakes into the glide
  const pos = a.pos.clone().lerp(b.pos, u); pos.y = Math.exp(lerp(Math.log(a.pos.y), Math.log(b.pos.y), u));
  const pick = (k, d) => lerp(a[k] ?? d, b[k] ?? d, u);
  return S(pos, a.look.clone().lerp(b.look, u), lerp(a.fov, b.fov, u), { bw: pick('bw', .065), aper: pick('aper', 6000), mix: pick('mix', .6), follow: u < .5 ? a.follow : b.follow, near: a.near || b.near });
}

// ---------------------------------------------------------------- frame
const ov = document.getElementById('ov'), g2 = ov.getContext('2d');
let CAM = null;
function render(t) {
  const y = yearAt(t), se = { aut: 0, bare: 0, snow: snowAt(t) };
  W.U.cloud.value.set(t < 1.2 ? -t * 700 : -840, -t * 9 * 0 - 11); W.U.snow.value = se.snow;   // cloud shadows only drift in the flight, then stay put
  roads.asphalt.value = seg(t, 7.0, 9.3); roads.drive.value = seg(t, K.club - .2, K.club + .4); roads.hw.value = seg(t, 19.5, 21.5); roads.hwSnow.value = se.snow;
  survey.u.value = seg(t, 6.1, 9.6) * 1.02; survey.update(survey.u.value, t); survey.tape.visible = survey.sm.visible = t > 6;
  backLots.uT.value = t; backLots.op.value = .62 * (seg(t, 12.15, 12.5) * (1 - seg(t, 14.4, 14.7)) * (.85 + .15 * Math.sin(t * 7)) + seg(t, 31.2, 31.5) * (1 - seg(t, 32.6, 32.9)));
  if (GL) { forest.update(t, se); houses.update(t); }      // the read-time check (no WebGL) only needs the signs and the camera
  props.update(t, y, se);
  const C = CAM = camAt(t);
  camera.position.copy(C.pos); camera.up.copy(UPY); camera.fov = C.fov; camera.near = C.near ? .1 : Math.max(.5, C.pos.y * .02); camera.far = 9000; camera.updateProjectionMatrix(); camera.lookAt(C.look); camera.updateMatrixWorld();
  for (const f of props.billboards) f.quaternion.copy(camera.quaternion);            // the PUBLIC / PRIVATE / AMENITIES tags face the viewer
  hud(t, y);
  if (!GL) return;
  const dir = C.look.clone().sub(C.pos).setY(0).normalize(), side = V(-dir.z, 0, dir.x);
  const sd = dir.clone().multiplyScalar(-.55).addScaledVector(side, .45).setY(.8).normalize();
  const span = clamp(C.pos.distanceTo(C.look) * .7, 40, 760);
  sun.position.copy(C.look).addScaledVector(sd, 1600); sun.target.position.copy(C.look); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 300, far: 3400 }); sun.shadow.camera.updateProjectionMatrix();
  skyMat.uniforms.hor.value.set('#cfe0ef').lerp(new THREE.Color('#e2e8ef'), se.snow); hemi.intensity = .75 + se.snow * .3; sun.intensity = 4.2 - se.snow * 1.1;
  const d = post.dof; let focus = C.pos.distanceTo(C.look), bandY = .5;
  const ft = C.follow && props.targets[C.follow];
  if (ft) { const p = ft.clone().project(camera); bandY = clamp((p.y + 1) / 2, .22, .78); focus = C.pos.distanceTo(ft); }
  d.focus = focus; d.aper = +(QS.get('aper') ?? C.aper); d.maxCoc = QS.has('nodof') ? 0 : 30;
  Object.assign(d.band, { y: bandY, w: C.bw, amp: 30, mix: C.mix, tilt: 0, pow: 1.2 });
  post.composer.render();
}

// ---------------------------------------------------------------- HUD: year counter, subtitles (road signs), the logo sign
const SIGN_GREEN = '#0f5e3c';
const rr = (x, y, w, h, r) => { g2.beginPath(); g2.roundRect(x, y, w, h, r); };
function hud(t, y) {
  g2.clearRect(0, 0, SW, SH);
  if (QS.has('nohud')) return;
  const A = 1 - seg(t, K.logo - .5, K.logo);
  if (t > .9 && A > 0) {
    const real = isReal(t), a = seg(t, .9, 1.3) * A;
    g2.save(); g2.globalAlpha = a;
    const bx0 = 72, by0 = 262;   // inside the reel / TikTok safe area (clear of the top bar)
    g2.fillStyle = 'rgba(12,16,20,.58)'; rr(bx0, by0, 262, 108, 16); g2.fill();
    g2.strokeStyle = 'rgba(255,255,255,.5)'; g2.lineWidth = 2; rr(bx0 + 6, by0 + 6, 250, 96, 11); g2.stroke();
    g2.fillStyle = '#fff'; g2.font = '600 60px "Overpass Mono"'; g2.textBaseline = 'alphabetic'; g2.textAlign = 'left'; g2.fillText(String(Math.floor(y)), bx0 + 30, by0 + 68);
    g2.font = '700 21px Overpass'; g2.fillStyle = real ? '#3dff8a' : '#ffc233'; g2.fillText(real ? '×1  REAL TIME' : '▶▶  TIME-LAPSE', bx0 + 32, by0 + 93);
    g2.restore();
  }
  const sb = CAPS.find(s => t >= s.t0 && t < s.t1 + .15);
  if (sb && t < K.logo - .2) {
    const a = seg(t, sb.t0, sb.t0 + .12) * (1 - seg(t, sb.t1, sb.t1 + .15));
    g2.save(); g2.globalAlpha = a; let fs = 46; g2.font = `600 ${fs}px Overpass`; g2.textBaseline = 'middle'; g2.textAlign = 'left';
    let tw = g2.measureText(sb.text).width; if (tw > 790) { fs = Math.floor(fs * 790 / tw); g2.font = `600 ${fs}px Overpass`; tw = g2.measureText(sb.text).width; }   // never wider than the safe area
    const w = tw + 70, h = 84, x = (SW - w) / 2, yy = 1262;   // above the reel / TikTok caption and buttons
    g2.shadowColor = 'rgba(0,0,0,.35)'; g2.shadowBlur = 18; g2.shadowOffsetY = 4; g2.fillStyle = SIGN_GREEN; rr(x, yy, w, h, 12); g2.fill(); g2.shadowColor = 'transparent';
    g2.strokeStyle = '#fff'; g2.lineWidth = 3; rr(x + 6, yy + 6, w - 12, h - 12, 8); g2.stroke();
    g2.fillStyle = '#fff'; g2.fillText(sb.text, x + 35, yy + h / 2 + 3); g2.restore();
  }
  if (t > K.logo - .5) {   // the end card: a white road sign holding the logo
    const a = eo(seg(t, K.logo - .5, K.logo + .2)), cw = 640, ch = cw * 1540 / 1116, x0 = SW / 2 - cw / 2, y0 = 860 - ch / 2 + (1 - a) * 140;
    g2.save(); g2.fillStyle = `rgba(10,14,18,${.35 * a})`; g2.fillRect(0, 0, SW, SH); g2.globalAlpha = a;
    g2.shadowColor = 'rgba(0,0,0,.4)'; g2.shadowBlur = 30; g2.shadowOffsetY = 8; g2.fillStyle = '#ffffff'; rr(x0 - 30, y0 - 30, cw + 60, ch + 60, 22); g2.fill(); g2.shadowColor = 'transparent';
    g2.strokeStyle = '#1d2a36'; g2.lineWidth = 5; rr(x0 - 18, y0 - 18, cw + 36, ch + 36, 14); g2.stroke();
    g2.save(); rr(x0, y0, cw, ch, 10); g2.clip(); g2.drawImage(LOGO, 0, 220, 1116, 1540, x0, y0, cw, ch); g2.restore();
    const pw = 26, py = y0 + ch + 30; g2.fillStyle = '#6a6f78'; g2.fillRect(SW / 2 - 200 - pw / 2, py, pw, SH - py); g2.fillRect(SW / 2 + 200 - pw / 2, py, pw, SH - py);
    g2.restore();
  }
}

// ---------------------------------------------------------------- texts for the read-time check (signs projected to the screen)
const _v = new THREE.Vector3(), _b = new THREE.Box3();
function TEXTS(t) {
  const out = [];
  for (const s of props.signs) {
    if (t < s.t0 || t > s.t1 || !s.mesh) continue;
    let vis = true; s.mesh.traverseAncestors(a => { if (a.visible === false) vis = false; }); if (!s.mesh.visible || !vis) continue;
    s.mesh.updateWorldMatrix(true, false); _b.setFromObject(s.mesh);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = false;
    for (let i = 0; i < 8; i++) { _v.set(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z).project(camera); if (_v.z > 1) behind = true; const sx = (_v.x + 1) / 2 * SW, sy = (1 - _v.y) / 2 * SH; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    if (behind) continue;
    out.push({ id: s.id, text: s.text, x0, y0, x1, y1, ...(s.pass ? { pass: true } : {}) });
  }
  if (t > .9 && t < K.logo) out.push({ id: 'year', text: 'YEAR COUNTER', x0: 72, y0: 262, x1: 334, y1: 370, pass: true });
  if (t > K.logo + .3) out.push({ id: 'logo', text: 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', x0: 200, y0: 300, x1: 880, y1: 1500, pass: true });
  return out;
}

// ---------------------------------------------------------------- sound events
function events() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  ev(0, 'flight', { d: 1.1 }); ev(.15, 'wings'); ev(K.lake - .05, 'crest');
  ev(1.3, 'paddle'); ev(2.3, 'paddle'); ev(3.1, 'paddle');
  for (let i = 0; i < 10; i++) ev(6.15 + i * .35, 'stake', { i });
  ev(7.0, 'saw', { d: .25 }); ev(8.1, 'saw', { d: .2 });
  ev(K.subdiv - .1, 'title'); ev(12.15, 'pop', { g: .5 });
  ev(14.55, 'pop', { g: .45 }); for (const t0 of [15.05, 16.25, 17.45]) { ev(t0 - .55, 'engine', { d: .55 }); ev(t0 + .05, 'paper'); ev(t0 + .45, 'keys'); ev(t0 + .8, 'engine', { d: .5 }); }
  ev(19.5, 'highway', { d: 2.6 });
  for (let i = 0; i < 6; i++) ev(23.72 + i * .15, 'pop', { g: .3 });
  ev(K.share, 'splash'); ev(K.share + .1, 'motor', { d: 1.0 });
  ev(K.beach - .05, 'pour'); for (let i = 0; i < 8; i++) ev(27.15 + i * .11, 'buoy', { i }); ev(K.swim - .05, 'splash');
  ev(K.boats - .1, 'motor', { d: 1.4 });
  ev(31.2, 'pop', { g: .45 });
  for (let i = 0; i < 6; i++) ev(K.club - .05 + i * .1, 'hammer', { i }); ev(K.court - .05, 'pop', { g: .5 }); ev(K.ski - .05, 'lift'); ev(35.9, 'winter', { d: 1.2 }); ev(K.amen - .1, 'title');
  for (let i = 0; i < 6; i++) ev(39.5 + i * .15, 'pop', { g: .3 });
  ev(42.3, 'plow', { d: 2.6 }); ev(44.3, 'whoosh', { g: .25 }); ev(45.0, 'pop', { g: .5 }); ev(45.75, 'pop', { g: .5 });
  ev(K.deed - .2, 'creak'); ev(K.fee - .15, 'paper'); ev(K.cov - .3, 'title');
  ev(54.4, 'murmur', { d: 4.2 }); ev(K.board, 'hands'); ev(K.hoa - .05, 'gavel'); ev(K.hoa - .1, 'flip'); ev(K.hoa + .15, 'cheer', { g: .5 });
  ev(K.law - .15, 'billboard'); ev(66.2, 'rise', { d: 6.0 });
  ev(K.crack - .05, 'crack'); ev(K.rot - .05, 'creak'); for (let i = 0; i < 6; i++) ev(K.leaks + i * .3, 'drip');
  for (let i = 0; i < 9; i++) ev(K.saves - .1 + i * .2, 'coin', { i }); ev(K.reserve + .05, 'cheer', { g: .6 });
  ev(82.75, 'flip');
  ev(K.pool - .1, 'splash'); ev(K.gate - .1, 'whoosh', { g: .5 }); ev(K.gate + .5, 'gatearm'); ev(K.guard - .1, 'pop', { g: .6 }); ev(K.congrats, 'cheer', { g: .7 }); ev(88.6, 'rise', { d: 3.8 });
  ev(K.logo - .45, 'card');
  return E.sort((a, b) => a.t - b.t);
}

window.render = t => render(t);
window.DUR = K.dur;
window.EV = events();
window.TEXTS = t => TEXTS(t);
window.DBG = { camera, scene, forest, props, post, camAt, W };
window.READY = true;
