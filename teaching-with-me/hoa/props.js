// Props and tiny actors of the valley. The model stays put: things appear when the voice names them, in the shot that shows them.
// t = story time (s), K = key times on spoken words (timeline.json), se.snow = 0..1 (only between "ski hill" and "the roads are private").
import * as THREE from 'three';
import * as W from './world.js';
import { GB } from './geo.js';
import { clamp, seg, lerp, ss, eo, eio, back, hash, mulberry } from '/core/lib.js';
const { H, SITE, LAKE, ROADS, HOME, LISTING, HWX, signTex, signBoard, patch, polyAt, WATER_Y } = W;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (c, o = {}) => patch(new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .7, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 0, side: o.side ?? THREE.FrontSide }), { snow: o.snow ?? 0 });
const faceTo = (x, z, cx, cz) => Math.atan2(cx - x, cz - z);   // yaw so a board at (x,z) faces the point (cx,cz)
const bx = (w, h, d, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.castShadow = me.receiveShadow = true; return me; };
const pop = (t, a, d = .3) => Math.max(.001, back(seg(t, a, a + d), 2));   // 0 → overshoot → 1

// a little model-railway figure; o: {body, hair, scale}
function person(o = {}) {
  const g = new THREE.Group(), s = o.scale || 1.3;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .75, 3, 8), std(o.body || '#3f6ea6', { r: .5 })); body.position.y = .72; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), std('#e2b08a', { r: .5 })); head.position.y = 1.55; head.castShadow = true; g.add(head);
  if (o.hair) { const hr = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55), std(o.hair)); hr.position.y = 1.58; g.add(hr); }
  const arms = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(sd * .36, 1.22, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(.13, .62, .13), std(o.body || '#3f6ea6', { r: .5 })); a.position.y = -.3; a.castShadow = true; piv.add(a); g.add(piv); return piv; });
  g.scale.setScalar(s); g.userData = { arms, body, head };
  return g;
}
function carGeo() { const gb = new GB(); gb.box(-2.2, 2.2, .35, 1.15, -.9, .9, '#ffffff', '#ffffff'); gb.box(-1.1, 1.1, 1.15, 1.75, -.82, .82, '#2a3440', '#ffffff'); return gb.build(); }
function keyMesh(scale) { const key = new THREE.Group(); const m = std('#f2c230', { m: .8, r: .25, e: '#6a4a00', ei: .35 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 16), m); key.add(ring); const sh = bx(1.6, .2, .2, m); sh.position.x = 1.2; key.add(sh); const tooth = bx(.2, .45, .2, m); tooth.position.set(1.8, -.25, 0); key.add(tooth); key.scale.setScalar(scale); return key; }

export function buildProps(scene, K) {
  const P = { targets: {}, signs: [], billboards: [] }, rnd = mulberry(21);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), UPV = V(0, 1, 0), HIDE = new THREE.Matrix4().makeScale(.001, .001, .001);
  const at = (x, z, dy = 0) => V(x, H(x, z) + dy, z);
  const shoreZ = (x, dir) => { let z = LAKE.z; while (W.lakeR(x, z) < 1) z += dir * .5; return z; };   // walk from the middle of the lake to its shore

  // ---- the original cabin on the south shore (the "getaway")
  { const g = new THREE.Group(), x = 70, z = 60; const gb = new GB(); gb.box(-3.5, 3.5, 0, 3.2, -2.5, 2.5, '#8a5a3a', '#8a5a3a'); gb.gable(-3.9, 3.9, -2.9, 2.9, 3.2, 2.2, '#3f5a3a', '#8a5a3a', true); gb.box(2.2, 2.9, 3, 5.6, -.6, .1, '#7a6a5a'); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 1 })); me.castShadow = me.receiveShadow = true; g.add(me); g.position.copy(at(x, z, -.1)); g.rotation.y = .3; scene.add(g); }

  // ---- canoe (opening, real time)
  const canoe = new THREE.Group(); canoe.scale.setScalar(1.8); { const hull = bx(5.2, .6, 1.2, std('#c8402a')); hull.position.y = .3; canoe.add(hull); for (const dx of [-1.2, 1.2]) { const p = person({ body: dx < 0 ? '#3f6ea6' : '#e0ae3a', hair: dx > 0 ? '#6a3f2a' : null, scale: 1.1 }); p.position.set(dx, .2, 0); p.scale.y *= .7; canoe.add(p); } scene.add(canoe); }
  const wakeM = new THREE.MeshBasicMaterial({ color: '#e8f2f6', transparent: true, opacity: .55, depthWrite: false });
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wakeM); wake.rotation.x = -Math.PI / 2; scene.add(wake);

  // ---- birds (the flight)
  const birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1.4, .25, .5, 0, 0, -.5, 0, 0, 0, 1.4, .25, .5, 0, 0, -.5], 3)); birdGeo.computeVertexNormals();
  const birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshStandardMaterial({ color: '#2a2a2e', side: THREE.DoubleSide, roughness: .8 }), 22); birds.frustumCulled = false; scene.add(birds);
  const BIRD = [...Array(22)].map(() => ({ x: -70 + rnd() * 70, z: 930 + rnd() * 120, y: 150 + rnd() * 10, vx: (rnd() - .5) * 30, vy: 45 + rnd() * 35, vz: 60 + rnd() * 50, ph: rnd() * 6, t0: rnd() * .12 }));

  // ---- the sales office: it sells the lots, and later the owners take it over as the HOA office
  const OFF = SITE.office, offYaw = .5;
  const office = new THREE.Group(); { const gb = new GB(); gb.box(-7, 7, 0, 4.6, -4.5, 4.5, '#f2efe6', '#f2efe6', { facade: false }); gb.gable(-7.6, 7.6, -5.1, 5.1, 4.6, 2.6, '#5a3a30', '#f2efe6', true); gb.quad([-1.2, 0, 4.52], [1.2, 0, 4.52], [1.2, 3.2, 4.52], [-1.2, 3.2, 4.52], [0, 0, 1], '#6a3a2a'); for (const xx of [-4.6, 4.6]) gb.quad([xx - 1.2, 1.4, 4.52], [xx + 1.2, 1.4, 4.52], [xx + 1.2, 3.4, 4.52], [xx - 1.2, 3.4, 4.52], [0, 0, 1], '#3a4a5a'); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 1 })); me.castShadow = me.receiveShadow = true; office.add(me); office.position.copy(at(OFF.x, OFF.z, -.1)); office.rotation.y = offYaw; scene.add(office); }
  const DOOR = at(OFF.x + Math.sin(offYaw) * 5.2, OFF.z + Math.cos(offYaw) * 5.2, 1.6);   // just outside the front door
  const officeSign = signBoard(scene, OFF.x + 9, OFF.z + 9, offYaw, 7, 2.4, signTex([{ t: 'SALES OFFICE', size: .42 }], { bg: '#fbf6e8', fg: '#7a2a1a' }), { lift: .6 }); officeSign.tex0 = officeSign.face.material.map;
  const hoaTex = signTex([{ t: 'HOA', size: .5 }, { t: 'OFFICE', size: .24 }], { bg: '#0f5e3c', fg: '#ffffff' });
  const dev = person({ body: '#5a5f68', hair: '#2a2a2a', scale: 1.5 }); scene.add(dev);

  // ---- the three buyers' cars, the money and the keys (on the entrance road, in front of the office)
  const carMat = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .3 }), { snow: 0 });
  const BUY = ['#6fb7a8', '#d8262a', '#e8d8a8'].map((c, i) => { const m = new THREE.Mesh(carGeo(), carMat.clone()); m.material.color.set(c); m.castShadow = true; scene.add(m); return { m, t: 15.05 + i * 1.2 }; });
  const ENT = [...ROADS.entrance].sort((a, b) => a[0] - b[0]);   // the entrance road, west to east
  const roadZ = x => { for (let i = 1; i < ENT.length; i++) if (x <= ENT[i][0] || i === ENT.length - 1) return lerp(ENT[i - 1][1], ENT[i][1], clamp((x - ENT[i - 1][0]) / (ENT[i][0] - ENT[i - 1][0]))); };
  const stopX = -349, laneZ = x => roadZ(x) + 1.7;   // the eastbound lane
  const billTex = signTex([{ t: '$', size: .8 }], { bg: '#7cc16a', fg: '#1f4f1a', w: 256, h: 128 });
  const bills = [...Array(15)].map(() => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: .7, emissive: '#2a5a1a', emissiveIntensity: .25 })); b.castShadow = true; scene.add(b); return b; });
  const keys = BUY.map(() => { const k = keyMesh(1.1); scene.add(k); return k; });

  // ---- clubhouse at the foot of the ski hill; a basketball court a little away; the chairlift
  const C = SITE.club;
  const club = new THREE.Group(); { const gb = new GB(); gb.box(-C.w / 2, C.w / 2, 0, C.h, -C.d / 2, C.d / 2, '#e9e1cf', '#e9e1cf'); for (const xx of [-9, -4.5, 0, 4.5, 9]) gb.quad([xx - 1.4, 2, C.d / 2 + .02], [xx + 1.4, 2, C.d / 2 + .02], [xx + 1.4, 5.2, C.d / 2 + .02], [xx - 1.4, 5.2, C.d / 2 + .02], [0, 0, 1], '#2f4a5e'); gb.box(-C.w / 2, C.w / 2, 0, .6, C.d / 2, C.d / 2 + 6, '#a07a52', '#a07a52'); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 0 })); me.castShadow = me.receiveShadow = true; club.add(me); club.position.copy(at(C.x, C.z, -.1)); scene.add(club); }
  const clubRoof = new THREE.Mesh((() => { const gb = new GB(); gb.gable(-14, 14, -8, 8, 0, 4.4, '#ffffff', '#e9e1cf', true); return gb.build(); })(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, color: '#3a5a44' }), { snow: 1 })); clubRoof.castShadow = true; club.add(clubRoof); clubRoof.position.y = C.h;
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshStandardMaterial({ color: '#1e2a22', transparent: true, opacity: .75, roughness: 1 })); leak.position.set(4, C.h + 2.3, 4.25); leak.rotation.x = -Math.atan2(4.4, 8); club.add(leak);
  const CT = SITE.court, court = new THREE.Group(); {
    const slab = bx(CT.w, .3, CT.d, std('#2f6ea8', { r: .8, snow: 1 })); slab.position.y = .15; court.add(slab);
    const lm = new THREE.MeshStandardMaterial({ color: '#f4f4ee', roughness: .6 }), line = (w, d, x, z) => { const l = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), lm); l.position.set(x, .33, z); court.add(l); };
    line(CT.w - 2, .3, 0, -CT.d / 2 + 1); line(CT.w - 2, .3, 0, CT.d / 2 - 1); line(.3, CT.d - 2, -CT.w / 2 + 1, 0); line(.3, CT.d - 2, CT.w / 2 - 1, 0); line(.3, CT.d - 2, 0, 0);
    for (const sd of [-1, 1]) { line(.3, 5, sd * (CT.w / 2 - 6), 0); line(5, .3, sd * (CT.w / 2 - 3.5), -2.5); line(5, .3, sd * (CT.w / 2 - 3.5), 2.5);
      const post = bx(.3, 4.2, .3, std('#6a6f78')); post.position.set(sd * (CT.w / 2 - .3), 2.1, 0); court.add(post);
      const board = bx(.15, 1.6, 2.6, std('#ffffff')); board.position.set(sd * (CT.w / 2 - .9), 3.9, 0); court.add(board);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.45, .07, 6, 14), std('#e8562a')); rim.rotation.x = Math.PI / 2; rim.position.set(sd * (CT.w / 2 - 1.5), 3.3, 0); court.add(rim); }
    court.position.copy(at(CT.x, CT.z, 0)); court.rotation.y = .15; scene.add(court); }
  const ski = new THREE.Group(), TOW = 7; {
    for (let i = 0; i < TOW; i++) { const z = lerp(SITE.ski.z1 - 4, SITE.ski.z0 + 10, i / (TOW - 1)), x = SITE.ski.x + 14, y = H(x, z); const g = new THREE.Group(); const tw = bx(.7, 9, .7, std('#6a6f78')); tw.position.y = 4.5; g.add(tw); const cb = bx(4.4, .35, .35, std('#6a6f78')); cb.position.y = 9; g.add(cb); for (const sd of [-1.8, 1.8]) { const ch = bx(1.4, .9, .9, std(i % 2 ? '#e8463c' : '#f2c230')); ch.position.set(sd, 7.4, 0); g.add(ch); } g.position.set(x, y, z); g.userData.i = i; ski.add(g); }
    scene.add(ski); }
  const skiTowers = ski.children;

  // ---- titles: SUBDIVISION painted on the lake; AMENITIES standing over the clubhouse; PUBLIC / PRIVATE tags over the roads
  const lakeTitle = (txt, x, z, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .2), new THREE.MeshBasicMaterial({ map: signTex([{ t: txt, size: .78, w: 900, track: 8 }], { bg: 'rgba(0,0,0,0)', fg: '#fffdf4', border: false, w: 2048, h: 410 }), transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, WATER_Y + .3, z); m.renderOrder = 5; scene.add(m); return m; };
  const tSub = lakeTitle('SUBDIVISION', -10, -40, 165);
  const tag = (txt, bg, w, h, x, y, z, stem = true) => {   // a label that always faces the camera (main.js turns it), on a thin pole
    const g = new THREE.Group(); const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex([{ t: txt, size: .56, w: 900, track: 6 }], { bg, fg: '#ffffff', w: 1024, h: Math.round(1024 * h / w) }), fog: false, toneMapped: false, transparent: true }));
    face.position.y = y; g.add(face); P.billboards.push(face);
    if (stem) { const p = bx(.5, y - h / 2, .5, std('#2a2f36')); p.position.y = (y - h / 2) / 2; g.add(p); }
    g.position.set(x, H(x, z), z); scene.add(g); return { g, face };
  };
  const tAmen = tag('AMENITIES', '#0f5e3c', 46, 9, 40, 40, -418, false);
  const tPub = tag('PUBLIC', '#1f5fa8', 16, 5, HWX(-60), 13, -60), tPrv = tag('PRIVATE', '#b2221a', 16, 5, -376, 9, -31);

  // ---- beach + a small swimming area in front of it; the boats get the rest of the lake; a dock on the north shore
  const B = SITE.beach, SW = SITE.swim;
  const sand = new THREE.Mesh(new THREE.BoxGeometry(B.x1 - B.x0, .3, B.z1 - B.z0), std('#e8d6a8', { r: .95, snow: 1 })); sand.position.copy(at((B.x0 + B.x1) / 2, (B.z0 + B.z1) / 2, .25)); sand.receiveShadow = true; scene.add(sand);
  const umbG = new THREE.ConeGeometry(1.6, .9, 8); umbG.translate(0, 2.2, 0);
  const umb = new THREE.InstancedMesh(umbG, new THREE.MeshStandardMaterial({ roughness: .6 }), 12); umb.castShadow = true; scene.add(umb);
  const UMB = [...Array(12)].map((_, i) => ({ x: lerp(B.x0 + 5, B.x1 - 5, (i + rnd() * .5) / 12), z: lerp(B.z0 + 6, B.z1 - 4, rnd()), c: ['#e8463c', '#2f8fd3', '#f2c230', '#ffffff', '#3fb07a'][i % 5] }));
  UMB.forEach((u, i) => umb.setColorAt(i, new THREE.Color(u.c)));
  const BUOY = (() => {   // a U of buoys from the shore out into the lake: the swimming area
    const L = [], sideZ = x => shoreZ(x, 1) - 2, pts = [];
    for (let z = sideZ(SW.x0); z > SW.z0; z -= 3.2) pts.push([SW.x0, z]);
    for (let x = SW.x0; x < SW.x1; x += 3.2) pts.push([x, SW.z0]);
    for (let z = SW.z0; z < sideZ(SW.x1); z += 3.2) pts.push([SW.x1, z]);
    pts.forEach(([x, z], i) => L.push({ x, z, k: i / (pts.length - 1) })); return L; })();
  const buoys = new THREE.InstancedMesh(new THREE.SphereGeometry(.75, 10, 8), new THREE.MeshStandardMaterial({ roughness: .4 }), BUOY.length); buoys.castShadow = true; scene.add(buoys);
  BUOY.forEach((b, i) => buoys.setColorAt(i, new THREE.Color(i % 2 ? '#ffffff' : '#ff6a10')));
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.42, 8, 6), new THREE.MeshStandardMaterial({ roughness: .6 }), 64); heads.frustumCulled = false; scene.add(heads);
  const inLake = (x, z) => W.lakeR(x, z) < .9;
  const SWIM = [...Array(30)].map((_, i) => { let x, z; do { x = lerp(SW.x0 + 3, SW.x1 - 3, rnd()); z = lerp(SW.z0 + 3, shoreZ(x, 1) - 5, rnd()); } while (!inLake(x, z)); return { x, z, ph: rnd() * 6, c: ['#e2b08a', '#c98b62', '#8a5a3a', '#f0c8a0'][i % 4] }; });
  const MESS = [...Array(34)].map((_, i) => { let x, z; do { x = lerp(-110, 120, rnd()); z = lerp(-110, 30, rnd()); } while (!inLake(x, z)); return { x, z, ph: rnd() * 6, c: ['#e2b08a', '#c98b62', '#8a5a3a', '#f0c8a0'][i % 4] }; });
  [...SWIM, ...MESS].forEach((s, i) => heads.setColorAt(i, new THREE.Color(s.c)));
  const boatG = (() => { const gb = new GB(); gb.box(-3, 3, 0, 1, -1.2, 1.2, '#ffffff', '#ffffff'); gb.box(-1, 1.6, 1, 2.2, -.9, .9, '#ffffff', '#ffffff'); return gb.build(); })();
  const boats = new THREE.InstancedMesh(boatG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), 10); boats.castShadow = true; boats.frustumCulled = false; scene.add(boats);
  const BOAT = [[-20, -50, 26, 1], [40, -70, 22, 1], [10, -10, 18, 1], [95, -40, 24, 1], [-60, -90, 18, 0], [70, -100, 16, 0], [120, -60, 14, 0], [-30, -20, 14, 0], [60, 0, 15, 0], [-95, -50, 15, 0]].map(([cx, cz, r, mess], i) => ({ cx, cz, r, mess, v: .05 + rnd() * .04, ph: rnd() * 6, c: ['#ffffff', '#c8402a', '#2f6aa8', '#f2c230'][i % 4] }));
  BOAT.forEach((b, i) => boats.setColorAt(i, new THREE.Color(b.c)));
  const wakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), wakeM, 10); wakes.frustumCulled = false; scene.add(wakes);
  const dock = new THREE.Group(); { const d = bx(4, .5, 30, std('#8a6a48', { snow: 1 })); d.position.z = 15; dock.add(d); for (const dz of [8, 16, 24]) for (const sd of [-1.7, 1.7]) { const p = bx(.4, 2.4, .4, std('#5a4a3a')); p.position.set(sd, -.9, dz); dock.add(p); } dock.position.set(SITE.dock.x, WATER_Y + .5, shoreZ(SITE.dock.x, -1) - 1); scene.add(dock); }
  const pool = new THREE.Group(); { const c = bx(SITE.pool.w + 2, .4, SITE.pool.d + 2, std('#f4f1e8')); pool.add(c); const w = bx(SITE.pool.w, .45, SITE.pool.d, new THREE.MeshStandardMaterial({ color: '#3fb6d9', roughness: .1, metalness: .1 })); w.position.y = .03; pool.add(w); pool.position.copy(at(SITE.pool.x, SITE.pool.z, .15)); scene.add(pool); }
  const booth = new THREE.Group(); { const gb = new GB(); gb.box(-1.8, 1.8, 0, 3, -1.6, 1.6, '#f4f1e8', '#f4f1e8'); gb.box(-2.2, 2.2, 3, 3.4, -2, 2, '#3a4a5a', '#3a4a5a'); gb.quad([-1.82, 1.4, -1], [-1.82, 1.4, 1], [-1.82, 2.6, 1], [-1.82, 2.6, -1], [-1, 0, 0], '#5a8aa8'); const me = new THREE.Mesh(gb.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); me.castShadow = true; booth.add(me); booth.position.copy(at(SITE.gate.x, SITE.gate.z - 9, -.05)); scene.add(booth); }
  const arm = new THREE.Group(); { const a = bx(9, .35, .35, new THREE.MeshStandardMaterial({ color: '#e8e2d6' })); a.position.x = 4.5; arm.add(a); for (let i = 0; i < 3; i++) { const r = bx(1.2, .37, .37, new THREE.MeshStandardMaterial({ color: '#d9372a' })); r.position.x = 1.6 + i * 2.6; arm.add(r); } arm.position.copy(at(SITE.gate.x, SITE.gate.z - 5, 1.2)); arm.rotation.y = -Math.PI / 2; scene.add(arm); }
  const guard = person({ body: '#2a3a5a', scale: 1.2 }); guard.position.copy(at(SITE.gate.x + 2.6, SITE.gate.z - 9)); scene.add(guard);

  // ---- cars: the interstate (only while it is on screen) and one parked car at most houses (they come with the house)
  const NCAR = 200, cars = new THREE.InstancedMesh(carGeo(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .3 }), { snow: .6 }), NCAR); cars.castShadow = true; cars.frustumCulled = false; scene.add(cars);
  const OLD = ['#c8402a', '#6fb7a8', '#e8d8a8', '#2f6aa8', '#e8e2d6', '#3a7a4a', '#d98a2a'], NEW = ['#f2f2f2', '#b9bdc4', '#2a2d33', '#8a1f1f', '#3a5a8a', '#f2f2f2', '#6a6f78'];
  const HWY = [...Array(40)].map((_, i) => ({ dir: i % 2 ? 1 : -1, lane: (i >> 1) % 2, s0: rnd() * 1800, v: 30 + rnd() * 8, c: Math.floor(rnd() * 7) }));
  const hwLen = (() => { let L = 0, Pl = ROADS.highway; for (let i = 1; i < Pl.length; i++) L += Math.hypot(Pl[i][0] - Pl[i - 1][0], Pl[i][1] - Pl[i - 1][1]); return L; })();

  // ---- people: the crowd (meeting on the office lawn, beach-goers), the couple
  const crowdG = new THREE.CapsuleGeometry(.36, .8, 3, 6); crowdG.translate(0, .76, 0);
  const crowd = new THREE.InstancedMesh(crowdG, new THREE.MeshStandardMaterial({ roughness: .55 }), 120); crowd.castShadow = true; crowd.frustumCulled = false; scene.add(crowd);
  const PC = ['#e8463c', '#2f5fb3', '#f2c230', '#f4f4f0', '#2a2d33', '#3f8f5a', '#e07bb0', '#f08a2c', '#6fb7e0', '#7a4a8c'];
  for (let i = 0; i < 120; i++) crowd.setColorAt(i, new THREE.Color(PC[i % PC.length]));
  const armsI = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .9, .16), new THREE.MeshStandardMaterial({ color: '#e2b08a' }), 50); armsI.frustumCulled = false; scene.add(armsI);
  const him = person({ body: '#3f6ea6', hair: '#3b2a22', scale: 1.5 }), her = person({ body: '#e0ae3a', hair: '#6a3f2a', scale: 1.45 }); scene.add(him, her);

  // ---- mailbox, envelope, covenants sign (home)
  const F = HOME.front, mbx = F[0] + Math.cos(HOME.yaw) * 4, mbz = F[1] + Math.sin(HOME.yaw) * 4;
  const mailbox = new THREE.Group(); { const post = bx(.18, 1.1, .18, std('#5a4a3a')); post.position.y = .55; mailbox.add(post); const boxm = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .7, 12, 1, false, 0, Math.PI), std('#2f5a3a', { r: .4 })); boxm.rotation.z = Math.PI / 2; boxm.position.y = 1.2; mailbox.add(boxm); const base = bx(.7, .28, .52, std('#2f5a3a', { r: .4 })); base.position.y = 1.08; mailbox.add(base); const flag = bx(.05, .4, .12, std('#d9372a')); flag.position.set(.2, 1.4, .3); mailbox.add(flag); mailbox.position.copy(at(mbx, mbz)); mailbox.rotation.y = -HOME.yaw + Math.PI / 2; scene.add(mailbox); }
  const envelope = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .62), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'ANNUAL DUES', size: .3 }, { t: 'HOA', size: .2, w: 700 }], { bg: '#fbf8f0', fg: '#1d2a36', w: 512, h: 290 }), roughness: .6, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .12 })); scene.add(envelope);
  const hc = [HOME.x, HOME.z], md = [mbx - hc[0], mbz - hc[1]], ml = Math.hypot(md[0], md[1]); md[0] /= ml; md[1] /= ml; const msd = [-md[1], md[0]];
  const csx = mbx - msd[0] * 1.9 - md[0] * .6, csz = mbz - msd[1] * 1.9 - md[1] * .6;
  const covSign = signBoard(scene, csx, csz, Math.atan2(md[0], md[1]) + .35, 1.6, .68, signTex([{ t: 'COVENANTS', size: .34 }, { t: 'RULES + YEARLY FEE', size: .2, w: 700 }], { bg: '#fbf6e8', fg: '#1d2a36', w: 768, h: 320 }), { lift: .35, glow: .25 });
  P.mailDir = md; P.mailSide = msd;

  // ---- UPCA billboard, the reserve (potholes on ring A by the dock, the thermometer by the clubhouse), the listing sign
  const upca = signBoard(scene, SITE.upca.x, SITE.upca.z, faceTo(SITE.upca.x, SITE.upca.z, -380, 80), 18, 7.5, signTex([{ t: 'PENNSYLVANIA', size: .13, w: 700, track: 6 }, { t: 'UNIFORM PLANNED', size: .19 }, { t: 'COMMUNITY ACT', size: .19 }, { t: '1997', size: .14, w: 700 }], { bg: '#1d3a5f', fg: '#ffffff', span: .86 }), { lift: 4, frame: '#14202c' });
  const TH = SITE.thermo, thermo = {}; { const tx = signTex([{ t: 'RESERVE', size: .085 }, { t: 'FUND', size: .085 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }], { bg: '#fbf6e8', fg: '#1d2a36', w: 512, h: 1024, span: .9 }); thermo.board = signBoard(scene, TH.x, TH.z, faceTo(TH.x, TH.z, 40, -250), 5, 10, tx, { lift: 1.2 }); }
  const merc = bx(.9, 1, .2, new THREE.MeshStandardMaterial({ color: '#d9372a', emissive: '#7a1a10', emissiveIntensity: .4 })); thermo.board.g.add(merc);
  const tube = bx(1.3, 5.6, .1, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3 })); tube.position.set(0, H(TH.x, TH.z) + 1.2 + 3.5, .1); thermo.board.g.add(tube);
  const potholes = new THREE.InstancedMesh(new THREE.CircleGeometry(1.9, 12), new THREE.MeshStandardMaterial({ color: '#0e0e10', roughness: 1 }), 8); scene.add(potholes);
  const rims = new THREE.InstancedMesh(new THREE.RingGeometry(1.9, 3.0, 12), new THREE.MeshStandardMaterial({ color: '#a8a296', roughness: 1 }), 8); scene.add(rims);   // broken asphalt around each hole, so it reads on a dark road
  const PH = (() => { let best = 0, bd = 1e9; for (let s = 0; s < 1500; s += 4) { const p = polyAt(ROADS.ringA, s), d = Math.hypot(p.x - SITE.dock.x, p.z - (-152)); if (d < bd) { bd = d; best = s; } } return [...Array(8)].map((_, i) => { const p = polyAt(ROADS.ringA, best - 32 + i * 9); return { x: p.x + (rnd() - .5) * 3, z: p.z + (rnd() - .5) * 3 }; }); })();
  const LF = LISTING.front, lsx = LF[0] + Math.cos(LISTING.yaw) * 6, lsz = LF[1] + Math.sin(LISTING.yaw) * 6;
  const forsale = new THREE.Group(); {
    const post = bx(.18, 3, .18, std('#ffffff')); post.position.y = 1.5; forsale.add(post); const armb = bx(1.8, .14, .14, std('#ffffff')); armb.position.set(.9, 2.9, 0); forsale.add(armb);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'FOR SALE', size: .34 }], { bg: '#ffffff', fg: '#c8202a', w: 640, h: 400 }), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .1 })); board.position.set(1.0, 2.25, 0); forsale.add(board);
    const rider = new THREE.Group(); rider.position.set(1.0, 1.5, 0); forsale.add(rider);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'LAKE RIGHTS ✓', size: .5 }], { bg: '#1f6fa8', fg: '#ffffff', w: 640, h: 200 }), emissive: '#ffffff', emissiveIntensity: .1 })); fr.position.z = .02; rider.add(fr);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'MEMBERSHIP', size: .38 }, { t: '+ YEARLY BILL', size: .3 }], { bg: '#0f5e3c', fg: '#ffffff', w: 640, h: 200 }), emissive: '#ffffff', emissiveIntensity: .1 })); bk.rotation.y = Math.PI; bk.position.z = -.02; rider.add(bk);
    forsale.rider = rider; forsale.position.copy(at(lsx, lsz)); forsale.rotation.y = faceTo(lsx, lsz, lsx + 30, lsz + 40); scene.add(forsale);
  }
  // ---- the township plow (on the interstate, keeps going past the entrance)
  const plow = new THREE.Group(); { const b = bx(3, 2.6, 7, std('#e8862a')); b.position.y = 1.6; plow.add(b); const blade = bx(5.2, 1.4, .4, std('#f2c230', { m: .3 })); blade.position.set(0, .9, -4); plow.add(blade); scene.add(plow); }

  // ---- the read-time check: readable signs (face mesh, text, window)
  const reg = (id, text, mesh, t0, t1, pass) => P.signs.push({ id, text, mesh, t0, t1, pass });
  reg('sales', 'SALES OFFICE', officeSign.face, 14.7, 19.0); reg('pub', 'PUBLIC', tPub.face, 45.0, 48.3); reg('prv', 'PRIVATE', tPrv.face, 45.75, 48.3);
  reg('dues', 'ANNUAL DUES', envelope, K.fee - .1, 54.4); reg('cov', 'COVENANTS RULES + YEARLY FEE', covSign.face, K.cov - .3, 54.4);
  reg('hoa', 'HOA OFFICE', officeSign.face, K.hoa + .2, 60.4); reg('upca', 'PENNSYLVANIA UNIFORM PLANNED COMMUNITY ACT 1997', upca.face, K.law - .1, 65.8);
  reg('rf', 'RESERVE FUND', thermo.board.face, 74.6, 80.0); reg('lr', 'LAKE RIGHTS', forsale.rider.children[0], 80.0, 82.75); reg('mb', 'MEMBERSHIP + YEARLY BILL', forsale.rider.children[1], 83.15, 86.3);
  reg('sub', 'SUBDIVISION', tSub, K.subdiv - .1, 11.0, true); reg('amen', 'AMENITIES', tAmen.face, K.amen - .15, 38.4, true);

  // ------------------------------------------------------------ per-frame update
  P.update = (t, year, se) => {
    const snowy = se.snow > .02;
    // the opening: birds and the canoe
    BIRD.forEach((b, i) => { const a = Math.max(0, t - b.t0), on = t > b.t0 && t < 1.6; v3.set(b.x + b.vx * a, b.y + b.vy * a, b.z + b.vz * a); const flap = Math.sin(t * 28 + b.ph); q.setFromEuler(new THREE.Euler(.3, 0, flap * .5)); s3.setScalar(on ? 3.2 : .001); m4.compose(v3, q, s3); birds.setMatrixAt(i, m4); }); birds.instanceMatrix.needsUpdate = true;
    { const u = clamp(t / 4.2), x = lerp(-40, 30, u), z = lerp(26, 4, u); canoe.position.set(x, WATER_Y, z); canoe.rotation.y = Math.atan2(22, 70) - 1.57 + Math.PI / 2; canoe.visible = t < 4.4; wake.visible = canoe.visible; wake.position.set(x - 4, WATER_Y + .05, z + 1.3); wake.scale.set(8, 1.4, 1); wake.rotation.z = -.3; P.targets.canoe = canoe.position.clone(); }

    // the sales office goes up as the camera arrives; three buyers drive in, pay, get a key and drive on
    office.visible = t > 14.55; office.scale.set(1, pop(t, 14.55, .35), 1); officeSign.g.visible = t > 14.7; officeSign.g.scale.setScalar(pop(t, 14.7, .3));
    { const f = seg(t, K.hoa - .2, K.hoa + .2), sx = Math.abs(Math.cos(f * Math.PI)); if (t > K.hoa - .2) officeSign.g.scale.x = Math.max(.02, sx); const hoa = f > .5, want = hoa ? hoaTex : officeSign.tex0; if (officeSign.face.material.map !== want) { officeSign.face.material.map = want; officeSign.face.material.emissiveMap = want; officeSign.face.material.needsUpdate = true; } }
    dev.visible = t > 14.7 && t < 19.3; if (dev.visible) { dev.position.copy(at(DOOR.x - 1.5, DOOR.z + .6)); dev.rotation.y = offYaw; const wave = BUY.some(b => t > b.t + .35 && t < b.t + .85); dev.userData.arms[1].rotation.z = wave ? 1.3 + Math.sin(t * 12) * .25 : .15; dev.userData.arms[0].rotation.z = -.15; }
    BUY.forEach((b, i) => {
      const t0 = b.t, inU = seg(t, t0 - .55, t0), outU = seg(t, t0 + .8, t0 + 1.3);
      const x = t < t0 ? lerp(-412, stopX, 1 - Math.pow(1 - inU, 2)) : lerp(stopX, -282, outU * outU);
      b.m.visible = t > t0 - .55 && t < t0 + 1.3; b.m.position.set(x, H(x, laneZ(x)) + .32, laneZ(x)); b.m.rotation.y = 0;
      // money: five bills hop from the car to the door
      for (let k = 0; k < 5; k++) { const bl = bills[i * 5 + k], u = seg(t, t0 + .05 + k * .06, t0 + .42 + k * .06); bl.visible = u > 0 && u < 1; if (!bl.visible) continue;
        const A = V(x + (k - 2) * .3, H(x, laneZ(x)) + 2.0, laneZ(x)), Bp = DOOR.clone().add(V((k - 2) * .25, 0, 0)); bl.position.lerpVectors(A, Bp, u); bl.position.y += Math.sin(u * Math.PI) * 5.5; bl.rotation.set(u * 9 + k, u * 5, u * 4); }
      // the key comes back from the door to the car
      const ku = seg(t, t0 + .42, t0 + .78), key = keys[i]; key.visible = ku > 0 && ku < 1; if (key.visible) { const A = DOOR.clone(), Bp = V(x, H(x, laneZ(x)) + 2.2, laneZ(x)); key.position.lerpVectors(A, Bp, eio(ku)); key.position.y += Math.sin(ku * Math.PI) * 4.5; key.rotation.set(0, ku * 8, .3); }
    });
    P.targets.sales = V(OFF.x + 4, H(OFF.x, OFF.z) + 2, OFF.z + 14);

    // the clubhouse, the court, the ski hill (the snow starts right after "ski hill")
    club.visible = t > K.club - .1; club.scale.set(1, Math.max(.001, eo(seg(t, K.club - .1, K.club + .45))), 1);
    court.visible = t > K.court - .05; court.scale.setScalar(pop(t, K.court - .05, .35));
    skiTowers.forEach((g, i) => { const a = K.ski - .05 + i * .07; g.visible = t > a; g.scale.setScalar(pop(t, a, .3)); });
    { const a = seg(t, K.amen - .15, K.amen + .25) * (1 - seg(t, 38.1, 38.4)); tAmen.g.visible = a > 0; tAmen.face.scale.set(Math.max(.001, eo(seg(t, K.amen - .15, K.amen + .3))), 1, 1); tAmen.face.material.opacity = a; }
    P.targets.club = V(C.x + 14, H(C.x, C.z) + 6, C.z - 8); P.targets.court = V(CT.x, H(CT.x, CT.z) + 2, CT.z);

    // SUBDIVISION on the lake
    { const v = seg(t, K.subdiv - .1, K.subdiv + .25) * (1 - seg(t, 10.75, 11.0)); tSub.visible = v > 0; tSub.material.opacity = v; tSub.scale.x = Math.max(.001, eo(seg(t, K.subdiv - .1, K.subdiv + .3))); }

    // PUBLIC (the interstate) / PRIVATE (the entrance road), after the thaw
    { const a = pop(t, 45.0, .3), b = pop(t, 45.75, .3), out = 1 - seg(t, 48.1, 48.3); tPub.g.visible = t > 45.0 && t < 48.3; tPub.g.scale.setScalar(Math.max(.001, a * out)); tPrv.g.visible = t > 45.75 && t < 48.3; tPrv.g.scale.setScalar(Math.max(.001, b * out)); }
    P.targets.roads = V(-392, 8, -46);

    // beach, swimming area, boats, dock
    sand.visible = t > K.beach - .1; sand.scale.x = Math.max(.001, eo(seg(t, K.beach - .1, K.beach + .35)));
    UMB.forEach((u, i) => { const a = K.beach + .1 + i * .05, k = t > a && !snowy ? pop(t, a, .25) : .001; m4.makeScale(k, k, k).setPosition(u.x, H(u.x, u.z) + .3, u.z); umb.setMatrixAt(i, m4); }); umb.instanceMatrix.needsUpdate = true;
    const bA = 27.15, bB = 28.0;   // "…and a small area to swim": the buoys run out from the shore and back
    BUOY.forEach((b, i) => { const a = lerp(bA, bB, b.k), k = t > a && !snowy ? pop(t, a, .25) : .001; m4.makeScale(k, k, k).setPosition(b.x, WATER_Y + .2 + Math.sin(t * 2 + i) * .06, b.z); buoys.setMatrixAt(i, m4); }); buoys.instanceMatrix.needsUpdate = true;
    let h = 0; const hput = (x, z, k, ph) => { m4.makeScale(k, k, k).setPosition(x + Math.sin(t * .5 + ph) * .5, WATER_Y + .15 + Math.sin(t * 3 + ph) * .05, z + Math.cos(t * .4 + ph) * .5); heads.setMatrixAt(h++, m4); };
    SWIM.forEach((s, i) => { const a = K.swim - .05 + i * .02; hput(s.x, s.z, t > a && !snowy ? pop(t, a, .2) : .001, s.ph); });
    MESS.forEach((s, i) => { const a = K.share - .1 + i * .015, gone = seg(t, 25.95, 26.2); hput(s.x, s.z, t > a && gone < 1 ? Math.max(.001, 2.2 * pop(t, a, .2) * (1 - gone)) : .001, s.ph); });   // seen from high up: a little bigger
    heads.instanceMatrix.needsUpdate = true;
    BOAT.forEach((b, i) => {   // a few boats weave through the swimmers on "share one lake"; on "boats" the rest of the lake fills up
      const a0 = b.mess ? K.share + .05 + i * .08 : K.boats - .1 + i * .08, on = t > a0 && !snowy, k = on ? pop(t, a0, .3) : .001, ang = b.ph + t * b.v * 2.2, x = b.cx + Math.cos(ang) * b.r, z = b.cz + Math.sin(ang) * b.r, yaw = ang + Math.PI / 2;
      v3.set(x, WATER_Y, z); q.setFromAxisAngle(UPV, -yaw); s3.setScalar(k); m4.compose(v3, q, s3); boats.setMatrixAt(i, m4);
      v3.set(x - Math.cos(yaw) * 7, WATER_Y + .04, z - Math.sin(yaw) * 7); q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -yaw)); s3.set(10 * k, 2.4 * k, 1); m4.compose(v3, q, s3); wakes.setMatrixAt(i, m4); });
    boats.instanceMatrix.needsUpdate = wakes.instanceMatrix.needsUpdate = true;
    dock.visible = t > K.boats + .2; const sag = seg(t, K.rot - .1, K.rot + .3) * (1 - seg(t, K.reserve - .1, K.reserve + .2));
    dock.rotation.x = sag * .075; dock.position.y = WATER_Y + .5 - sag * .3; dock.scale.y = dock.visible ? pop(t, K.boats + .2, .3) : 1;
    P.targets.beach = V((B.x0 + B.x1) / 2, 1, (SW.z0 + B.z1) / 2); P.targets.lake = V(0, 0, -40);

    // the interstate's traffic (on screen in the 1960s shot and in the plow / PUBLIC shot), parked cars at the houses
    let n = 0; const vint = year < 1988;
    const put = (x, z, yaw, col) => { if (n >= NCAR) return; v3.set(x, H(x, z) + .32, z); q.setFromAxisAngle(UPV, -yaw); s3.setScalar(1.05); m4.compose(v3, q, s3); cars.setMatrixAt(n, m4); cars.setColorAt(n, new THREE.Color(col)); n++; };
    if ((t > 20.6 && t < 23.6) || (t > 42.2 && t < 48.4)) HWY.forEach(c => { const s = ((c.s0 + c.dir * c.v * 7 * t) % hwLen + hwLen) % hwLen, p = polyAt(ROADS.highway, s); const off = (c.dir > 0 ? 1 : -1) * (2.8 + c.lane * 3.4); put(p.x + Math.cos(p.yaw + Math.PI / 2) * off, p.z + Math.sin(p.yaw + Math.PI / 2) * off, p.yaw + (c.dir < 0 ? Math.PI : 0), (vint ? OLD : NEW)[c.c]); });
    for (const l of W.LOTS) { if (!(t > l.built + .3) || hash(l.i * 3.3) > .7) continue; const c = Math.cos(l.yaw), s = Math.sin(l.yaw); put(l.x - c * 7 + (l.front[0] - l.x) * .55, l.z - s * 7 + (l.front[1] - l.z) * .55, l.yaw + Math.PI / 2, (year - (hash(l.i) * 30 + 1960) > 25 ? NEW : OLD)[l.i % 7]); }
    for (let i = n; i < NCAR; i++) cars.setMatrixAt(i, HIDE);
    cars.instanceMatrix.needsUpdate = true; if (cars.instanceColor) cars.instanceColor.needsUpdate = true;

    // people: beach-goers (summer, once there is a beach); the owners meet on the office lawn, off the road
    let c = 0, a2 = 0; const cput = (x, z, k = 1, ry = 0) => { if (c >= 120) return; m4.makeRotationY(ry).scale(s3.set(k, k, k)).setPosition(x, H(x, z), z); crowd.setMatrixAt(c++, m4); };
    if (t > K.beach + .4 && !snowy) for (let i = 0; i < 34; i++) { const a = K.beach + .4 + i * .02; cput(lerp(B.x0 + 3, B.x1 - 3, hash(i * 1.7)), lerp(B.z0 + 3, B.z1 - 2, hash(i * 2.9)), pop(t, a, .2)); }
    if (t > 54.2 && t < 60.6) {
      const walk = eio(seg(t, 54.3, 55.7));
      for (let i = 0; i < 40; i++) {
        const row = Math.floor(i / 8), col = i % 8, tx = -366 + col * 2.2 + (row % 2) * .9, tz = -53.5 + row * 2.3, sx = -306 - hash(i * 5.1) * 12, sz = -50 + (hash(i * 2.3) - .5) * 8;
        const x = lerp(sx, tx, walk), z = lerp(sz, tz, walk); cput(x, z, 1, Math.PI);
        const up = seg(t, K.board + i * .015, K.board + .3 + i * .015) * (1 - seg(t, K.board + 1.3, K.board + 1.6)) + seg(t, K.hoa + .1, K.hoa + .4);
        if (up > 0 && a2 < 50) { m4.makeTranslation(x + .4, H(x, z) + 1.4 + Math.min(1, up) * .55, z); m4.scale(s3.set(1, Math.max(.001, Math.min(1, up)), 1)); armsI.setMatrixAt(a2++, m4); }
      }
      for (let i = 0; i < 5; i++) { const x = DOOR.x - 5 + i * 2.4, z = DOOR.z + .8; cput(x, z, 1.15, 0); }   // the board, at the door, facing the owners
    }
    for (let i = a2; i < 50; i++) armsI.setMatrixAt(i, HIDE); armsI.instanceMatrix.needsUpdate = true;
    for (let i = c; i < 120; i++) crowd.setMatrixAt(i, HIDE); crowd.instanceMatrix.needsUpdate = true;
    P.targets.meeting = V(-352, H(-352, -50) + 3, -52);

    // the couple: worried by the thermometer, cheering by the pool
    him.visible = her.visible = false;
    const place = (p, x, z, yaw = 0, aL = 0, aR = 0) => { p.visible = true; p.position.copy(at(x, z)); p.rotation.set(0, yaw, 0); p.userData.arms[0].rotation.set(0, 0, -aL); p.userData.arms[1].rotation.set(0, 0, aR); };
    if (t > 72.3 && t < 80.2) { const hx = TH.x + 4.5, hz = TH.z + 6, worried = t < K.reserve - .1, shake = worried ? Math.sin(t * 9) * .25 : 0, cheer = seg(t, K.reserve - .1, K.reserve + .3), fy = faceTo(hx, hz, TH.x, TH.z); place(him, hx, hz, fy + shake, .1 + cheer * 2.5, .1 + cheer * 2.5); place(her, hx + 2.4, hz + 1.2, fy - shake, cheer * 2.5, worried ? 1.6 : cheer * 2.5); }
    if (t > 86.2) { const hx = SITE.pool.x - 10, hz = SITE.pool.z + 8, w = Math.sin(t * 9) * .35; place(him, hx, hz, 0, .2, 2.5 + w); place(her, hx + 2.4, hz, 0, 2.5 - w, .2); }

    // mailbox: the envelope on "fee", the covenants sign on "covenants"
    { const e = back(seg(t, K.fee - .15, K.fee + .3), 2); envelope.visible = e > 0 && t < 54.7; envelope.position.copy(mailbox.position).add(V(0, 1.6 + e * .45, 0)); envelope.rotation.y = Math.atan2(md[0], md[1]) + .35; envelope.scale.setScalar(Math.max(.001, e * .8)); P.targets.mailbox = mailbox.position.clone().add(V(0, 1.3, 0)); }
    covSign.g.visible = t > K.cov - .35 && t < 54.7; covSign.g.scale.setScalar(Math.max(.001, back(seg(t, K.cov - .35, K.cov), 2)));
    // UPCA billboard rises on "law"
    { const r = eo(seg(t, K.law - .1, K.law + .5)); upca.g.visible = t > K.law - .1; upca.g.position.y = (r - 1) * 14; P.targets.upca = V(SITE.upca.x, H(SITE.upca.x, SITE.upca.z) + 8, SITE.upca.z); }
    // the reserve: potholes, the dock sags, the roof leaks; the thermometer fills; everything is fixed on "reserve fund"
    const fixed = t > K.reserve;
    PH.forEach((p, i) => { const on = t > K.crack - .1 + i * .04 && !fixed, k = on ? 1 : .001; q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); v3.set(p.x, H(p.x, p.z) + .36, p.z); s3.set(k, k, k); m4.compose(v3, q, s3); potholes.setMatrixAt(i, m4); v3.y -= .02; m4.compose(v3, q, s3); rims.setMatrixAt(i, m4); }); potholes.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
    leak.visible = t > K.leaks - .1 && !fixed; clubRoof.material.color.set(fixed ? '#2f6a4a' : '#3a5a44');
    { const f = ss(seg(t, K.saves - .1, K.reserve)), hh = .3 + f * 4.9, base = H(TH.x, TH.z) + 1.2 + .95; merc.scale.y = hh; merc.position.set(0, base + hh / 2, .2); thermo.board.g.visible = t > 74.5; thermo.board.g.scale.setScalar(pop(t, 74.5, .35)); P.targets.thermo = V(TH.x, H(TH.x, TH.z) + 6, TH.z); }
    P.targets.dock = V(SITE.dock.x, 1, -128);
    // the listing: the rider flips in the pause after "lake rights?"
    { const f = eio(seg(t, 82.75, 83.15)); forsale.rider.rotation.y = f * Math.PI; forsale.visible = t > 79.5; P.targets.listing = forsale.position.clone().add(V(0, 1.8, 0)); }
    // the township plow on the interstate passes the entrance on "township" and keeps going
    { const z = -380 + (t - 42.3) * 262; plow.visible = t > 42.3 && t < 45.0; plow.position.set(HWX(z) + 3, H(HWX(z), z) + .3, z); plow.rotation.y = Math.PI; P.targets.plow = plow.position.clone(); }
    // the finale: pool, gate, guard
    pool.visible = t > K.pool - .1; pool.scale.setScalar(pop(t, K.pool - .1, .4));
    booth.visible = t > K.guard - .1; booth.scale.setScalar(pop(t, K.guard - .1, .4)); guard.visible = t > K.guard + .2;
    arm.visible = t > K.gate - .15; arm.rotation.z = t > K.gate ? Math.sin(seg(t, K.gate + .5, K.gate + 1.5) * Math.PI) * 1.2 : 0;
    P.targets.pool = V(SITE.pool.x, H(SITE.pool.x, SITE.pool.z), SITE.pool.z); P.targets.gate = V(SITE.gate.x, H(SITE.gate.x, SITE.gate.z), SITE.gate.z);
  };
  P.mailbox = mailbox; P.forsale = forsale;
  return P;
}
