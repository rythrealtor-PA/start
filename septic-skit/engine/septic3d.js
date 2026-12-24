// The septic system in real 3D (three.js): a cutaway diorama of the backyard that matches the 2D cartoon
// (flat toon shading, dark outlines, the same palette). Units are metres; x runs from the house (left) to the drain
// field (right), y is up (0 = ground level), the cut face is the plane z = 0 and the camera looks from +z.
//   tank: x -3.2..0.4, y -2.4..-0.3, z -1.8..0 (open at the cut so we see the layers inside)
//   drain field: three perforated laterals along x at z = -0.7, -1.9, -3.1 in gravel beds, topsoil peeled away
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const INK = 0x2B2233;
export const COL = { soil: '#8A5A3A', soilD: '#6E4429', soilL: '#A26E47', snow: '#F7FAFC', grass: '#6FA85A', concrete: '#A9ACB2', concreteD: '#8C9097', inner: '#BFD9E6',
  sludge: '#704018', water: '#9FD3EA', scum: '#E9C443', pipe: '#F1F1EE', gravel: '#9C9EA3', house: '#C96F4A', houseD: '#A8573A', roof: '#5B4A5E', blue: '#3E8FD8', lid: '#4E9A5A' };

let R, scene, camera, lineMats = [], W = 1080, H = 1920, grad;
const dyn = {};                                            // animated parts

function toon(col, o = {}) { return new THREE.MeshToonMaterial({ color: new THREE.Color(col), gradientMap: grad, transparent: !!o.opacity, opacity: o.opacity ?? 1, map: o.map || null, side: o.side || THREE.FrontSide, depthWrite: o.depthWrite ?? true }); }
function edges(geo, mesh, w = 3.2, th = 30) {
  const e = new THREE.EdgesGeometry(geo, th), pos = e.attributes.position.array, lg = new LineSegmentsGeometry(); lg.setPositions(pos);
  const m = new LineMaterial({ color: INK, linewidth: w, worldUnits: false }); m.resolution.set(W, H); lineMats.push(m);
  const l = new LineSegments2(lg, m); mesh.add(l); return l;
}
function outline(P, w = 3.2) { const pos = []; for (let i = 1; i < P.length; i++) pos.push(...P[i - 1], ...P[i]); const lg = new LineSegmentsGeometry(); lg.setPositions(pos); const m = new LineMaterial({ color: INK, linewidth: w, worldUnits: false }); m.resolution.set(W, H); lineMats.push(m); const l = new LineSegments2(lg, m); scene.add(l); return l; }
function hull(mesh, k = .03) {                              // inverted-hull outline for round things
  const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); o.scale.setScalar(1 + k); mesh.add(o); return o;
}
function box(x0, x1, y0, y1, z0, z1, col, o = {}) {
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m = new THREE.Mesh(geo, o.mat || toon(col, o));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); if (o.edges !== false) edges(geo, m, o.lw ?? 3.2); (o.parent || scene).add(m); return m;
}
function cyl(a, b, r, col, o = {}) {                         // a cylinder from point a to point b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), geo = new THREE.CylinderGeometry(r, r, L, 24, 1, !!o.open);
  const m = new THREE.Mesh(geo, o.mat || toon(col, o)); m.position.copy(A.clone().add(B).multiplyScalar(.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); if (o.hull !== false) hull(m, o.hk ?? .06); (o.parent || scene).add(m); return m;
}
function soilTexture(w, h, seed = 1) {                       // the cut face of the ground: strata, stones, roots
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#6E4429'); gr.addColorStop(.12, '#7E5033'); gr.addColorStop(.13, '#8A5A3A'); gr.addColorStop(1, '#9A6843'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  let s = seed * 9301; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(60,35,20,${.08 + rnd() * .08})`; const y = 80 + i * 90 + rnd() * 30; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 8); g.lineTo(512, y + 26); g.lineTo(0, y + 26); g.fill(); }
  for (let i = 0; i < 70; i++) { const x = rnd() * 512, y = 70 + rnd() * 440, r = 4 + rnd() * 10; g.fillStyle = rnd() < .5 ? '#B49A84' : '#8E7C70'; g.strokeStyle = 'rgba(43,34,51,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 1.3, r, rnd(), 0, 7); g.fill(); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, h / 3.5); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function eyeSprite() {                                       // a friendly bacterium: green blob with two eyes and a smile
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#5CC46A'; g.strokeStyle = '#2B2233'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(46, 42, 16, 10, -.5, 0, 7); g.fill();
  for (const x of [48, 80]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 58, 11, 13, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#2B2233'; g.beginPath(); g.arc(x + 2, 60, 5.5, 0, 7); g.fill(); }
  g.lineWidth = 5; g.beginPath(); g.arc(64, 74, 16, .3, Math.PI - .3); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function init(w = 1080, h = 1920) {
  W = w; H = h;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.setClearColor(0x000000, 0);
  R.outputColorSpace = THREE.SRGBColorSpace;
  grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, W / H, .1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-5, 9, 7); scene.add(sun);

  // ---- the ground around the tank (cut face at z = 0), built around the hollow the tank sits in
  const ST = (w2, h2) => soilTexture(w2, h2, Math.floor(w2 * 7 + h2));
  const soil = (x0, x1, y0, y1, z0, z1) => box(x0, x1, y0, y1, z0, z1, '#ffffff', { map: ST(x1 - x0, y1 - y0), edges: false });
  soil(-6, 1.6, -6, -2.4, -4.2, 0);                         // below the tank
  soil(-6, 1.6, -2.4, 0, -4.2, -1.8);                       // behind the tank
  soil(-6, -3.2, -2.4, 0, -1.8, 0);                         // left of the tank (the inlet runs along its face)
  soil(.4, 1.6, -2.4, 0, -1.8, 0);                          // right of the tank
  soil(-3.2, .4, -.3, 0, -1.8, 0);                          // the thin cover over the tank
  box(-6, 1.6, 0, .16, -4.2, 0, COL.snow);                  // snow on top
  // drain field (x 1.6..9.5): soil up to the gravel beds; the topsoil + snow is peeled away above it
  soil(1.6, 9.5, -6, -1.05, -4.2, 0);
  box(1.6, 9.5, -1.05, -.98, -4.2, 0, COL.soilD, { edges: false });
  box(9.5, 10.2, -6, .16, -4.2, 0, '#ffffff', { map: ST(.7, 6), edges: false });   // the far end wall
  outline([[-6, 0, 0], [1.6, 0, 0], [1.6, -1.05, 0], [9.5, -1.05, 0], [9.5, .16, 0], [10.2, .16, 0], [10.2, -6, 0]]); outline([[-6, .16, 0], [1.6, .16, 0], [1.6, .16, -4.2]]); outline([[1.6, 0, 0], [1.6, -1.05, 0], [1.6, -1.05, -4.2]]); outline([[9.5, .16, 0], [9.5, -1.05, 0]]);
  box(9.5, 10.2, .16, .3, -4.2, 0, COL.snow);
  // wider ground on both sides, the snowy yard behind, pines and the far hills
  soil(-14, -6, -6, 0, -4.2, 0); box(-14, -6, 0, .16, -4.2, 0, COL.snow, { edges: false }); soil(10.2, 18, -6, .16, -4.2, 0); box(10.2, 18, .16, .3, -4.2, 0, COL.snow, { edges: false });
  outline([[-14, .16, 0], [-6, .16, 0]]); outline([[10.2, .3, 0], [18, .3, 0]]);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), toon('#F2F6F9')); yard.rotation.x = -Math.PI / 2; yard.position.set(2, .14, -34.2); scene.add(yard);
  for (let i = 0; i < 22; i++) { const x = -18 + (i * 7.3 % 40) + H1(i, 11) * 2, z = -13 - H1(i, 12) * 18, hh = 2.4 + H1(i, 13) * 2.2; pine3(x, z, hh); }
  // house at the left: basement wall + a slice of the house above ground
  box(-8.6, -6, -6, 0, -4.2, 0, COL.concreteD);
  box(-8.6, -6, 0, 3.4, -4.2, 0, COL.house);
  for (let y = .3; y < 3.4; y += .38) box(-8.62, -5.98, y, y + .05, -4.2, .01, COL.houseD, { edges: false });
  box(-7.9, -6.7, 1.2, 2.5, -.02, .04, '#BFE3F7'); box(-7.98, -6.62, 1.12, 1.22, -.04, .08, '#FBF7F0');
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 4.4, 3, 1), toon(COL.roof)); roof.rotation.x = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.set(-7.3, 4.1, -2.1); roof.scale.set(.75, 1, .55); hull(roof, .02); scene.add(roof);
  // ---- the tank (open at the cut)
  const T = { x0: -3.2, x1: .4, y0: -2.4, y1: -.3, z0: -1.8, z1: 0, t: .14 };
  box(T.x0, T.x1, T.y0, T.y0 + T.t, T.z0, T.z1, COL.concrete);                 // floor
  box(T.x0, T.x1, T.y1 - T.t, T.y1, T.z0, T.z1, COL.concrete);                 // lid slab
  box(T.x0, T.x0 + T.t, T.y0, T.y1, T.z0, T.z1, COL.concrete);                 // end walls
  box(T.x1 - T.t, T.x1, T.y0, T.y1, T.z0, T.z1, COL.concrete);
  box(T.x0, T.x1, T.y0, T.y1, T.z0, T.z0 + T.t, COL.inner);                    // back wall (inside face)
  // risers + green lids at the surface
  for (const x of [-2.5, -.3]) { cyl([x, T.y1, -.9], [x, .2, -.9], .32, COL.concrete); const lid = cyl([x, .2, -.9], [x, .3, -.9], .38, COL.lid); dyn['lid' + x] = lid; }
  // contents: sludge (bottom), clear zone (middle), scum (top); heights animated in update()
  const IN = { x0: T.x0 + T.t, x1: T.x1 - T.t, z0: T.z0 + T.t, z1: -.02 };
  dyn.sludge = box(IN.x0, IN.x1, 0, 1, IN.z0, IN.z1, COL.sludge, { lw: 2.4 });
  dyn.water = box(IN.x0, IN.x1, 0, 1, IN.z0, IN.z1, '#8FD6F5', { opacity: .22, depthWrite: false, lw: 2 });
  dyn.scum = box(IN.x0, IN.x1, 0, 1, IN.z0, IN.z1, COL.scum, { lw: 2.4 });
  // pipes and the two T baffles sit on the cut plane (z = 0) so they are seen cut in half, like everything else
  const IT = T.x0 + .45, OT = T.x1 - .45;
  cyl([-6, -.62, 0], [IT, -.62, 0], .12, COL.pipe); cyl([IT, -.5, 0], [IT, -1.45, 0], .12, COL.pipe);                 // inlet + its T
  cyl([OT, -.62, 0], [OT, -1.5, 0], .12, COL.pipe); cyl([OT, -.75, 0], [2.05, -.8, 0], .11, COL.pipe);               // outlet T + pipe to the field
  box(1.75, 2.35, -1.2, -.55, -.75, .12, COL.concrete);                                                               // distribution box
  dyn.inletFlow = flowDots([[-6, -.62, .15], [IT, -.62, .15], [IT, -1.4, .15]], '#7A5230', 12);
  dyn.outFlow = flowDots([[OT - .9, -1.3, -.6], [OT - .3, -1.45, -.2], [OT, -1.5, .15], [OT, -.75, .15], [2.05, -.8, .14]], COL.blue, 16);
  cyl([2.05, -.85, 0], [2.05, -.85, -3.1], .1, COL.pipe);                      // header along the field
  const LZ = [-.7, -1.9, -3.1]; dyn.laterals = [];
  for (const z of LZ) {
    // gravel bed
    gravel(2.25, 9.4, -1.02, -.8, z - .38, z + .38, Math.floor(z * -100)); box(2.2, 9.45, -1.05, -1.0, z - .42, z + .42, COL.gravel, { edges: false });
    const p = cyl([2.05, -.85, z], [9.3, -.85, z], .1, COL.pipe);
    // holes: dark dots along the underside
    for (let x = 2.6; x < 9.2; x += .45) { const d = new THREE.Mesh(new THREE.CircleGeometry(.035, 10), new THREE.MeshBasicMaterial({ color: 0x2B2233 })); d.position.set(x, -.85, z + .101); scene.add(d); }
    dyn.laterals.push({ z, flow: flowDots([[2.05, -.85, z + .12], [9.3, -.85, z + .12]], COL.blue, 12) });
  }
  dyn.drips = drips(LZ);
  dyn.bits = bits(T, IN);
  dyn.bugs = bugs(IN);
  // the realtor billboard (a 2D drawing on a plane that always faces the camera)
  const bc = document.createElement('canvas'); bc.width = 600; bc.height = 1100;
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false })); sp.center.set(.5, 0); sp.scale.set(1.15, 2.1, 1); sp.position.set(-1.2, .16, -2.6); scene.add(sp);
  dyn.board = { cv: bc, tex: bt, sprite: sp };
}
function pine3(x, z, h) {
  const tr = cyl([x, .1, z], [x, h * .25, z], h * .05, '#6B4A33', { hk: .1 });
  for (let i = 0; i < 3; i++) { const r = h * (.34 - i * .08), y = h * (.2 + i * .24), geo = new THREE.ConeGeometry(r, h * .42, 14), m = new THREE.Mesh(geo, toon(i % 2 ? '#3C7A5C' : '#346E52')); m.position.set(x, y + h * .21, z); hull(m, .05); scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * .5, h * .2, 14), toon('#FFFFFF')); cap.position.set(x, y + h * .34, z); scene.add(cap); }
}
function gravel(x0, x1, y0, y1, z0, z1, seed) {
  const n = Math.floor((x1 - x0) * (z1 - z0) * 150), geo = new THREE.IcosahedronGeometry(.045, 0), mat = toon(COL.gravel), im = new THREE.InstancedMesh(geo, mat, n);
  let s = seed * 31 + 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280, M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const sc = .7 + rnd() * .8; q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); M.compose(new THREE.Vector3(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), z0 + rnd() * (z1 - z0)), q, new THREE.Vector3(sc, sc * .8, sc)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(COL.gravel).multiplyScalar(.8 + rnd() * .35)); }
  scene.add(im); return im;
}
function flowDots(seg, col, n) {                             // dots moving along a pipe (shown while that pipe flows)
  const geo = new THREE.SphereGeometry(.065, 12, 10), im = new THREE.InstancedMesh(geo, toon(col), n), ol = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }), n);
  im.userData = { seg, n, ol }; im.visible = ol.visible = false; scene.add(im); scene.add(ol); return im;
}
function drips(LZ) {
  const n = 90, im = new THREE.InstancedMesh(new THREE.SphereGeometry(.045, 10, 8), toon(COL.blue), n); im.userData = { LZ, n }; im.visible = false; scene.add(im); return im;
}
function bits(T, IN) {                                       // brown bits sink, yellow drops float
  const n = 16, a = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.06, 0), toon(COL.sludge), n), b = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), toon(COL.scum), n);
  scene.add(a); scene.add(b); return { a, b, n, IN };
}
function bugs(IN) {
  const tex = eyeSprite(), list = [];
  for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true })); s.scale.setScalar(.3); s.visible = false; s.renderOrder = 5; scene.add(s); list.push(s); }
  return list;
}
const H1 = (i, k = 0) => { const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return n - Math.floor(n); };

// state: { sludge (m), scum (m), inflow 0..1, outflow 0..1, field 0..1 (laterals flowing + drips), bits 0..1, bugs 0..1, bugK (sludge-eating), lidPop }
function update(t, st) {
  const T = { y0: -2.4 + .14, y1: -.3 - .14 };
  const sl = st.sludge ?? .35, sc = st.scum ?? .2, top = -.72;
  const sY0 = T.y0, sY1 = sY0 + sl, wY1 = top - sc * .3, cY1 = top + sc * .55;
  const setY = (m, a, b) => { m.scale.y = Math.max(.001, b - a); m.position.y = (a + b) / 2; };
  setY(dyn.sludge, sY0, sY1); setY(dyn.water, sY1, wY1); setY(dyn.scum, wY1, cY1);
  const M = new THREE.Matrix4(), V = new THREE.Vector3();
  const along = (im, k, speed, phase = 0) => { const { seg, n, ol } = im.userData; im.visible = ol.visible = k > .01; if (!im.visible) return;
    const L = [0]; for (let j = 1; j < seg.length; j++) L.push(L[j - 1] + Math.hypot(seg[j][0] - seg[j - 1][0], seg[j][1] - seg[j - 1][1], seg[j][2] - seg[j - 1][2]));
    for (let i = 0; i < n; i++) { const u = ((t * speed + i / n + phase) % 1 + 1) % 1, d = u * L[L.length - 1]; let j = 1; while (j < L.length - 1 && L[j] < d) j++; const q = (d - L[j - 1]) / ((L[j] - L[j - 1]) || 1), a = seg[j - 1], b = seg[j];
      V.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q); M.makeScale(k, k, k).setPosition(V); im.setMatrixAt(i, M); M.makeScale(k * 1.35, k * 1.35, k * 1.35).setPosition(V); ol.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = ol.instanceMatrix.needsUpdate = true; };
  along(dyn.inletFlow, st.inflow || 0, .35);
  along(dyn.outFlow, st.outflow || 0, .45);
  dyn.laterals.forEach((L, j) => along(L.flow, st.field || 0, .22, j * .3));
  // drips under the laterals into the gravel and soil
  const D = dyn.drips, fk = st.field || 0; D.visible = fk > .01;
  if (D.visible) { for (let i = 0; i < D.userData.n; i++) { const z = D.userData.LZ[i % 3], x = 2.6 + Math.floor(i / 3) * .45 % 6.6, ph = (t * .9 + H1(i, 1)) % 1; V.set(2.6 + (i * .37 % 6.6), -.92 - ph * .55, z + (H1(i, 2) - .5) * .2); const s = fk * (1 - ph * .4); M.makeScale(s, s * 1.3, s).setPosition(V); D.setMatrixAt(i, M); } D.instanceMatrix.needsUpdate = true; }
  // sinking bits and floating drops
  const B = dyn.bits, ka = st.sink ?? st.bits ?? 0, kb = st.float ?? st.bits ?? 0; B.a.visible = ka > .01; B.b.visible = kb > .01;
  if (ka > .01 || kb > .01) for (let i = 0; i < B.n; i++) {
    const x = B.IN.x0 + .15 + H1(i, 3) * (B.IN.x1 - B.IN.x0 - .3), z = B.IN.z0 + .2 + H1(i, 4) * (B.IN.z1 - B.IN.z0 - .3), ph = (t * .35 + H1(i, 5)) % 1;
    V.set(x + Math.sin(t * 2 + i) * .04, lerp(-.8, sY1 + .05, ph), z); M.makeScale(ka, ka, ka).setPosition(V); B.a.setMatrixAt(i, M);
    V.set(x - .1, lerp(sY1 + .25, wY1 + .02, (t * .3 + H1(i, 6)) % 1), z); M.makeScale(kb, kb, kb).setPosition(V); B.b.setMatrixAt(i, M);
  }
  B.a.instanceMatrix.needsUpdate = B.b.instanceMatrix.needsUpdate = true;
  dyn.bugs.forEach((s, i) => { const k = st.bugs || 0; s.visible = k > .01; if (!s.visible) return; const x = -2.75 + H1(i, 7) * 2.5, y = lerp(sY1 + .12, wY1 - .14, H1(i, 8)), z = -1.2 + H1(i, 9) * .95;
    s.position.set(x + Math.sin(t * 3 + i) * .07, y + Math.sin(t * 4.2 + i * 2) * .05, z); s.material.rotation = Math.sin(t * 5 + i) * .25; s.scale.setScalar(.32 * k * (1 + .08 * Math.sin(t * 9 + i))); });
}
const lerp = (a, b, k) => a + (b - a) * k;

// cam: { tx, ty, tz, dist, yaw, pitch, fov }
export function render3d(g, t, cam, st = {}, drawBoard) {
  update(t, st);
  camera.fov = cam.fov ?? 34; camera.updateProjectionMatrix();
  const cp = Math.cos(cam.pitch), x = cam.tx + Math.sin(cam.yaw) * cp * cam.dist, y = cam.ty + Math.sin(cam.pitch) * cam.dist, z = cam.tz + Math.cos(cam.yaw) * cp * cam.dist;
  camera.position.set(x, y, z); camera.lookAt(cam.tx, cam.ty, cam.tz);
  if (drawBoard) { const b = dyn.board, bg = b.cv.getContext('2d'); bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, b.cv.width, b.cv.height); drawBoard(bg, b.cv.width, b.cv.height); b.tex.needsUpdate = true; b.sprite.visible = true; } else dyn.board.sprite.visible = false;
  if (st.board) dyn.board.sprite.position.set(...st.board);
  R.render(scene, camera);
  g.drawImage(R.domElement, 0, 0);
}

// world -> screen (after a render3d call), for 2D labels
export function project(p) { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
