// Props and tiny actors of the valley, all driven by the story clock (t = real time, tq = stepped time-lapse time, K = key times).
import * as THREE from 'three';
import * as W from './world.js';
import { GB } from './geo.js';
import { clamp, seg, lerp, ss, eo, eio, back, hash, mulberry } from '/core/lib.js';
const { H, SITE, LAKE, ROADS, HOME, LISTING, HWX, signTex, signBoard, patch, polyAt, WATER_Y } = W;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (c, o = {}) => patch(new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .7, metalness: o.m ?? 0, emissive: o.e || '#000', emissiveIntensity: o.ei ?? 0, side: o.side ?? THREE.FrontSide }), { snow: o.snow ?? 0 });
const faceTo = (x, z, cx, cz) => Math.atan2(cx - x, cz - z);   // yaw so a board at (x,z) faces the point (cx,cz)
const bx = (w, h, d, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.castShadow = me.receiveShadow = true; return me; };

// a little model-railway figure; o: {body, hair, scale}
function person(o = {}) {
  const g = new THREE.Group(), s = o.scale || 1.3;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .75, 3, 8), std(o.body || '#3f6ea6', { r: .5 })); body.position.y = .72; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), std('#e2b08a', { r: .5 })); head.position.y = 1.55; head.castShadow = true; g.add(head);
  if (o.hair) { const hr = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55), std(o.hair)); hr.position.y = 1.58; g.add(hr); }
  const arms = [-1, 1].map(sd => { const piv = new THREE.Group(); piv.position.set(sd * .36, 1.22, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(.13, .62, .13), std(o.body || '#3f6ea6', { r: .5 })); a.position.y = -.3; a.castShadow = true; piv.add(a); g.add(piv); return piv; });
  g.scale.setScalar(s); g.userData = { arms, body, head };
  g.pose = (armL, armR, bob = 0) => { arms[0].rotation.z = -armL; arms[1].rotation.z = armR; g.position.y += bob; };
  return g;
}
function carGeo() { const gb = new GB(); gb.box(-2.2, 2.2, .35, 1.15, -.9, .9, '#ffffff', '#ffffff'); gb.box(-1.1, 1.1, 1.15, 1.75, -.82, .82, '#2a3440', '#ffffff'); return gb.build(); }

export function buildProps(scene, K) {
  const P = { targets: {}, signs: [] }, rnd = mulberry(21);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), UPV = V(0, 1, 0);
  const at = (x, z, dy = 0) => V(x, H(x, z) + dy, z);

  // ---- the original cabin on the south shore (the "getaway")
  { const g = new THREE.Group(), x = 70, z = 60; const gb = new GB(); gb.box(-3.5, 3.5, 0, 3.2, -2.5, 2.5, '#8a5a3a', '#8a5a3a'); gb.gable(-3.9, 3.9, -2.9, 2.9, 3.2, 2.2, '#3f5a3a', '#8a5a3a', true); gb.box(2.2, 2.9, 3, 5.6, -.6, .1, '#7a6a5a'); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 1 })); me.castShadow = me.receiveShadow = true; g.add(me); g.position.copy(at(x, z, -.1)); g.rotation.y = .3; scene.add(g); }

  // ---- canoe (opening, real time)
  const canoe = new THREE.Group(); canoe.scale.setScalar(1.8); { const hull = bx(5.2, .6, 1.2, std('#c8402a')); hull.position.y = .3; canoe.add(hull); for (const dx of [-1.2, 1.2]) { const p = person({ body: dx < 0 ? '#3f6ea6' : '#e0ae3a', hair: dx > 0 ? '#6a3f2a' : null, scale: 1.1 }); p.position.set(dx, .2, 0); p.scale.y *= .7; canoe.add(p); } scene.add(canoe); }
  const wakeM = new THREE.MeshBasicMaterial({ color: '#e8f2f6', transparent: true, opacity: .55, depthWrite: false });
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wakeM); wake.rotation.x = -Math.PI / 2; scene.add(wake);

  // ---- birds (the flight)
  const birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1.4, .25, .5, 0, 0, -.5, 0, 0, 0, 1.4, .25, .5, 0, 0, -.5], 3)); birdGeo.computeVertexNormals();
  const birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshStandardMaterial({ color: '#2a2a2e', side: THREE.DoubleSide, roughness: .8 }), 22); birds.frustumCulled = false; scene.add(birds);
  const BIRD = [...Array(22)].map((_, i) => ({ x: -70 + rnd() * 70, z: 930 + rnd() * 120, y: 150 + rnd() * 10, vx: (rnd() - .5) * 30, vy: 45 + rnd() * 35, vz: 60 + rnd() * 50, ph: rnd() * 6, t0: rnd() * .12 }));

  // ---- buildings: sales office, clubhouse, guard booth
  const office = new THREE.Group(); { const gb = new GB(); gb.box(-7, 7, 0, 4.6, -4.5, 4.5, '#f2efe6', '#f2efe6', { facade: false }); gb.gable(-7.6, 7.6, -5.1, 5.1, 4.6, 2.6, '#5a3a30', '#f2efe6', true); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 1 })); me.castShadow = me.receiveShadow = true; office.add(me); office.position.copy(at(SITE.office.x, SITE.office.z, -.1)); office.rotation.y = .5; scene.add(office); }
  const officeSign = signBoard(scene, SITE.office.x + 9, SITE.office.z + 9, .5, 7, 2.4, signTex([{ t: 'SALES OFFICE', size: .42 }], { bg: '#fbf6e8', fg: '#7a2a1a' }), { lift: .6 }); officeSign.tex0 = officeSign.face.material.map;
  const ownersTex = signTex([{ t: 'OWNERS', size: .36 }, { t: 'ASSOCIATION', size: .3 }], { bg: '#0f5e3c', fg: '#ffffff' });
  const salesSign = signBoard(scene, -372, 8, faceTo(-372, 8, -170, 250), 14, 6, signTex([{ t: 'LOTS', size: .34 }, { t: 'FOR SALE', size: .3 }, { t: 'LAKEFRONT · WOODED', size: .14, w: 700 }], { bg: '#f6d24a', fg: '#2a1a10' }), { lift: 2 });
  const club = new THREE.Group(); { const c = SITE.club, gb = new GB(); gb.box(-c.w / 2, c.w / 2, 0, c.h, -c.d / 2, c.d / 2, '#e9e1cf', '#e9e1cf'); for (const xx of [-9, -4.5, 0, 4.5, 9]) gb.quad([xx - 1.4, 2, -c.d / 2 - .02], [xx + 1.4, 2, -c.d / 2 - .02], [xx + 1.4, 5.2, -c.d / 2 - .02].map(v => v), [xx - 1.4, 5.2, -c.d / 2 - .02], [0, 0, -1], '#2f4a5e'); gb.box(-c.w / 2, c.w / 2, 0, .6, -c.d / 2 - 6, -c.d / 2, '#a07a52', '#a07a52'); const me = new THREE.Mesh(gb.build(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: 0 })); me.castShadow = me.receiveShadow = true; club.add(me); club.position.copy(at(c.x, c.z, -.1)); scene.add(club); }
  const roofM = std('#3a5a44', { snow: 1 }), clubRoof = new THREE.Mesh((() => { const gb = new GB(); gb.gable(-14, 14, -8, 8, 0, 4.4, '#ffffff', '#e9e1cf', true); return gb.build(); })(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, color: '#3a5a44' }), { snow: 1 })); clubRoof.castShadow = true; club.add(clubRoof); clubRoof.position.y = SITE.club.h;
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshStandardMaterial({ color: '#1e2a22', transparent: true, opacity: .7, roughness: 1 })); leak.position.set(4, SITE.club.h + 2.3, 4.2); leak.rotation.x = -Math.atan2(4.4, 8); club.add(leak);
  const amenTitle = new THREE.Mesh(new THREE.PlaneGeometry(26, 7), new THREE.MeshBasicMaterial({ map: signTex([{ t: 'AMENITIES', size: .62, w: 900 }], { bg: 'rgba(0,0,0,0)', fg: '#fff7e0', border: false, w: 1024, h: 280 }), transparent: true, depthWrite: false }));
  amenTitle.rotation.x = -Math.atan2(4.4, 8); amenTitle.position.set(0, SITE.club.h + 2.45, 4.25); club.add(amenTitle);
  const hoaSign = signBoard(scene, SITE.club.x, SITE.club.z + SITE.club.d / 2 + 4, 0, 9, 3.4, signTex([{ t: 'HOA', size: .56 }, { t: 'CLUBHOUSE', size: .22, w: 700 }], { bg: '#0f5e3c', fg: '#ffffff' }), { lift: 1.2 });
  const booth = new THREE.Group(); { const gb = new GB(); gb.box(-1.8, 1.8, 0, 3, -1.6, 1.6, '#f4f1e8', '#f4f1e8'); gb.box(-2.2, 2.2, 3, 3.4, -2, 2, '#3a4a5a', '#3a4a5a'); gb.quad([-1.82, 1.4, -1], [-1.82, 1.4, 1], [-1.82, 2.6, 1], [-1.82, 2.6, -1], [-1, 0, 0], '#5a8aa8'); const me = new THREE.Mesh(gb.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); me.castShadow = true; booth.add(me); booth.position.copy(at(SITE.gate.x, SITE.gate.z - 9, -.05)); scene.add(booth); }
  const arm = new THREE.Group(); { const a = bx(9, .35, .35, new THREE.MeshStandardMaterial({ color: '#e8e2d6' })); a.position.x = 4.5; arm.add(a); for (let i = 0; i < 3; i++) { const r = bx(1.2, .37, .37, new THREE.MeshStandardMaterial({ color: '#d9372a' })); r.position.x = 1.6 + i * 2.6; arm.add(r); } arm.position.copy(at(SITE.gate.x, SITE.gate.z - 5, 1.2)); arm.rotation.y = -Math.PI / 2; scene.add(arm); }
  const guard = person({ body: '#2a3a5a', scale: 1.2 }); guard.position.copy(at(SITE.gate.x + 2.6, SITE.gate.z - 9)); scene.add(guard);
  const priv = signBoard(scene, SITE.privateSign.x, SITE.privateSign.z, faceTo(SITE.privateSign.x, SITE.privateSign.z, -150, 250), 8, 3.2, signTex([{ t: 'PRIVATE ROAD', size: .4 }, { t: 'MAINTAINED BY OWNERS', size: .18, w: 700 }], { bg: '#ffffff', fg: '#b2221a' }), { lift: 1.4 });

  // ---- beach, umbrellas, dock, pool
  const B = SITE.beach;
  const sand = new THREE.Mesh(new THREE.BoxGeometry(B.x1 - B.x0, .3, B.z1 - B.z0), std('#e8d6a8', { r: .95, snow: 1 })); sand.position.copy(at((B.x0 + B.x1) / 2, (B.z0 + B.z1) / 2, .25)); sand.receiveShadow = true; scene.add(sand);
  const umbG = new THREE.ConeGeometry(1.6, .9, 8); umbG.translate(0, 2.2, 0);
  const umb = new THREE.InstancedMesh(umbG, new THREE.MeshStandardMaterial({ roughness: .6 }), 14); umb.castShadow = true; scene.add(umb);
  const UMB = [...Array(14)].map((_, i) => ({ x: lerp(B.x0 + 5, B.x1 - 5, (i + rnd() * .5) / 14), z: lerp(B.z0 + 4, B.z1 - 4, rnd()), c: ['#e8463c', '#2f8fd3', '#f2c230', '#ffffff', '#3fb07a'][i % 5] }));
  UMB.forEach((u, i) => umb.setColorAt(i, new THREE.Color(u.c)));
  const dock = new THREE.Group(); { const d = bx(4, .5, 30, std('#8a6a48', { snow: 1 })); d.position.z = -15; dock.add(d); dock.position.copy(V(SITE.dock.x, WATER_Y + .5, SITE.dock.z0)); scene.add(dock); }
  const pool = new THREE.Group(); { const c = bx(SITE.pool.w + 2, .4, SITE.pool.d + 2, std('#f4f1e8')); pool.add(c); const w = bx(SITE.pool.w, .45, SITE.pool.d, new THREE.MeshStandardMaterial({ color: '#3fb6d9', roughness: .1, metalness: .1 })); w.position.y = .03; pool.add(w); pool.position.copy(at(SITE.pool.x, SITE.pool.z, .15)); scene.add(pool); }

  // ---- ski hill (chairlift on the escarpment)
  const ski = new THREE.Group(); { const n = 7; for (let i = 0; i < n; i++) { const z = lerp(SITE.ski.z1 - 4, SITE.ski.z0 + 10, i / (n - 1)), x = SITE.ski.x + 14, y = H(x, z); const tw = bx(.6, 9, .6, std('#6a6f78')); tw.position.set(x, y + 4.5, z); ski.add(tw); const cb = bx(4, .3, .3, std('#6a6f78')); cb.position.set(x, y + 9, z); ski.add(cb); } const lodge = bx(14, 5, 9, std('#8a5a3a', { snow: 1 })); lodge.position.copy(at(SITE.ski.x - 14, SITE.ski.z1 + 16, 2.5)); ski.add(lodge); scene.add(ski); }

  // ---- cars: highway traffic, community traffic, parked cars (one instanced mesh)
  const NCAR = 320, cars = new THREE.InstancedMesh(carGeo(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .3 }), { snow: 0 }), NCAR); cars.castShadow = true; cars.frustumCulled = false; scene.add(cars);
  const OLD = ['#c8402a', '#6fb7a8', '#e8d8a8', '#2f6aa8', '#e8e2d6', '#3a7a4a', '#d98a2a'], NEW = ['#f2f2f2', '#b9bdc4', '#2a2d33', '#8a1f1f', '#3a5a8a', '#f2f2f2', '#6a6f78'];
  const HWY = [...Array(46)].map((_, i) => ({ dir: i % 2 ? 1 : -1, lane: (i >> 1) % 2, s0: rnd() * 1800, v: 26 + rnd() * 8, c: Math.floor(rnd() * 7) }));
  const LOOP = [...Array(26)].map((_, i) => ({ ring: i % 3 ? 'ringB' : 'ringA', s0: rnd() * 2000, v: 9 + rnd() * 5, dir: rnd() < .5 ? 1 : -1, c: Math.floor(rnd() * 7) }));
  const ringLen = { ringA: plen(ROADS.ringA), ringB: plen(ROADS.ringB) };
  function plen(Pl) { let L = 0; for (let i = 1; i < Pl.length; i++) L += Math.hypot(Pl[i][0] - Pl[i - 1][0], Pl[i][1] - Pl[i - 1][1]); return L; }
  const hwLen = plen(ROADS.highway);
  const coupleCar = new THREE.Mesh(carGeo(), patch(new THREE.MeshStandardMaterial({ vertexColors: true, color: '#d8262a', roughness: .3, metalness: .3 }), {})); coupleCar.castShadow = true; scene.add(coupleCar);

  // ---- buoys, swimmers, beach people, boats
  const buoyG = new THREE.SphereGeometry(.75, 10, 8), buoys = new THREE.InstancedMesh(buoyG, new THREE.MeshStandardMaterial({ roughness: .4 }), 22); buoys.castShadow = true; scene.add(buoys);
  const BUOY = (() => { const L = []; let z0 = -999, z1 = 999; for (let z = -200; z < 120; z += 1) if (W.lakeR(14, z) < .97) { z0 = Math.max(z0, -999) === -999 ? z : z0; if (z0 === -999) z0 = z; z1 = z; } let first = null; for (let z = -200; z < 120; z += 1) if (W.lakeR(14, z) < .97) { first ??= z; z1 = z; } for (let i = 0; i < 22; i++) L.push({ x: 14 + Math.sin(i * .7) * .6, z: lerp(first + 3, z1 - 3, i / 21) }); return L; })();
  BUOY.forEach((b, i) => buoys.setColorAt(i, new THREE.Color(i % 2 ? '#ffffff' : '#ff6a10')));
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(.42, 8, 6), new THREE.MeshStandardMaterial({ roughness: .6 }), 60); scene.add(heads);
  const SWIM = [...Array(60)].map((_, i) => ({ x: lerp(-118, -24, rnd()), z: lerp(8, 42, rnd()), ph: rnd() * 6, c: ['#e2b08a', '#c98b62', '#8a5a3a', '#f0c8a0'][i % 4] }));
  SWIM.forEach((s, i) => heads.setColorAt(i, new THREE.Color(s.c)));
  const crowdG = new THREE.CapsuleGeometry(.36, .8, 3, 6); crowdG.translate(0, .76, 0);
  const crowd = new THREE.InstancedMesh(crowdG, new THREE.MeshStandardMaterial({ roughness: .55 }), 140); crowd.castShadow = true; crowd.frustumCulled = false; scene.add(crowd);
  const PC = ['#e8463c', '#2f5fb3', '#f2c230', '#f4f4f0', '#2a2d33', '#3f8f5a', '#e07bb0', '#f08a2c', '#6fb7e0', '#7a4a8c'];
  for (let i = 0; i < 140; i++) crowd.setColorAt(i, new THREE.Color(PC[i % PC.length]));
  const armsI = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .9, .16), new THREE.MeshStandardMaterial({ color: '#e2b08a' }), 60); armsI.frustumCulled = false; scene.add(armsI);
  const boatG = (() => { const gb = new GB(); gb.box(-3, 3, 0, 1, -1.2, 1.2, '#ffffff', '#ffffff'); gb.box(-1, 1.6, 1, 2.2, -.9, .9, '#ffffff', '#ffffff'); return gb.build(); })();
  const boats = new THREE.InstancedMesh(boatG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), 9); boats.castShadow = true; boats.frustumCulled = false; scene.add(boats);
  const BOAT = [...Array(9)].map((_, i) => ({ cx: lerp(50, 130, rnd()), cz: lerp(-100, 10, rnd()), r: 12 + rnd() * 18, v: .18 + rnd() * .15, ph: rnd() * 6, c: ['#ffffff', '#c8402a', '#2f6aa8', '#f2c230'][i % 4] }));
  BOAT.forEach((b, i) => boats.setColorAt(i, new THREE.Color(b.c)));
  const wakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), wakeM, 9); wakes.frustumCulled = false; scene.add(wakes);

  // ---- the couple (bigger than the crowd so they read), the developer, a gold key
  const him = person({ body: '#3f6ea6', hair: '#3b2a22', scale: 1.5 }), her = person({ body: '#e0ae3a', hair: '#6a3f2a', scale: 1.45 }); scene.add(him, her);
  const dev = person({ body: '#5a5f68', hair: '#2a2a2a', scale: 1.5 }); scene.add(dev);
  const key = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 16), std('#f2c230', { m: .8, r: .25, e: '#6a4a00', ei: .3 })); key.add(ring); const sh = bx(1.6, .2, .2, std('#f2c230', { m: .8, r: .25 })); sh.position.x = 1.2; key.add(sh); const tooth = bx(.2, .45, .2, std('#f2c230', { m: .8 })); tooth.position.set(1.8, -.25, 0); key.add(tooth); key.scale.setScalar(2.4); scene.add(key); }
  const shovels = [him, her].map(p => { const s = bx(.08, 1.6, .08, std('#6a4a2a')); s.position.set(.45, .9, .2); s.rotation.z = .5; p.add(s); return s; });

  // ---- mailbox, envelope, covenants sign (home)
  const F = HOME.front, mbx = F[0] + Math.cos(HOME.yaw) * 4, mbz = F[1] + Math.sin(HOME.yaw) * 4;
  const mailbox = new THREE.Group(); { const post = bx(.18, 1.1, .18, std('#5a4a3a')); post.position.y = .55; mailbox.add(post); const boxm = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .7, 12, 1, false, 0, Math.PI), std('#2f5a3a', { r: .4 })); boxm.rotation.z = Math.PI / 2; boxm.position.y = 1.2; mailbox.add(boxm); const base = bx(.7, .28, .52, std('#2f5a3a', { r: .4 })); base.position.y = 1.08; mailbox.add(base); const flag = bx(.05, .4, .12, std('#d9372a')); flag.position.set(.2, 1.4, .3); mailbox.add(flag); mailbox.position.copy(at(mbx, mbz)); mailbox.rotation.y = -HOME.yaw + Math.PI / 2; scene.add(mailbox); }
  const envelope = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .62), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'ANNUAL DUES', size: .3 }, { t: 'HOA', size: .2, w: 700 }], { bg: '#fbf8f0', fg: '#1d2a36', w: 512, h: 290 }), roughness: .6, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .12 })); scene.add(envelope);
  const hc = [HOME.x, HOME.z], md = [mbx - hc[0], mbz - hc[1]], ml = Math.hypot(md[0], md[1]); md[0] /= ml; md[1] /= ml; const msd = [-md[1], md[0]];
  const csx = mbx - msd[0] * 1.9 - md[0] * .6, csz = mbz - msd[1] * 1.9 - md[1] * .6;
  const covSign = signBoard(scene, csx, csz, Math.atan2(md[0], md[1]) + .35, 1.6, .68, signTex([{ t: 'COVENANTS', size: .34 }, { t: 'RULES + YEARLY FEE', size: .2, w: 700 }], { bg: '#fbf6e8', fg: '#1d2a36', w: 768, h: 320 }), { lift: .35, glow: .25 });
  P.mailDir = md; P.mailSide = msd;
  // ---- UPCA billboard, reserve thermometer, listing sign
  const upca = signBoard(scene, SITE.upca.x, SITE.upca.z, faceTo(SITE.upca.x, SITE.upca.z, -380, 80), 18, 7.5, signTex([{ t: 'PENNSYLVANIA', size: .13, w: 700, track: 6 }, { t: 'UNIFORM PLANNED', size: .19 }, { t: 'COMMUNITY ACT', size: .19 }, { t: '1997', size: .14, w: 700 }], { bg: '#1d3a5f', fg: '#ffffff', span: .86 }), { lift: 4, frame: '#14202c' });
  const thermo = new THREE.Group(); { const tx = signTex([{ t: 'RESERVE', size: .085 }, { t: 'FUND', size: .085 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }, { t: ' ', size: .05 }], { bg: '#fbf6e8', fg: '#1d2a36', w: 512, h: 1024, span: .9 }); const sb = signBoard(scene, SITE.thermo.x, SITE.thermo.z, faceTo(SITE.thermo.x, SITE.thermo.z, 60, 220), 5, 10, tx, { lift: 1.2 }); thermo.board = sb; }
  const merc = bx(.9, 1, .2, new THREE.MeshStandardMaterial({ color: '#d9372a', emissive: '#7a1a10', emissiveIntensity: .4 })); thermo.board.g.add(merc);
  const tube = bx(1.3, 5.6, .1, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3 })); tube.position.set(0, H(SITE.thermo.x, SITE.thermo.z) + 1.2 + 3.5, .1); thermo.board.g.add(tube);
  const potholes = new THREE.InstancedMesh(new THREE.CircleGeometry(1.4, 10), new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 1 }), 8); potholes.rotation.x = 0; scene.add(potholes);
  const PH = (() => { let best = 0, bd = 1e9; for (let s = 0; s < 1500; s += 4) { const p = polyAt(ROADS.ringA, s), d = Math.hypot(p.x + 30, p.z - 92); if (d < bd) { bd = d; best = s; } } return [...Array(8)].map((_, i) => { const p = polyAt(ROADS.ringA, best - 40 + i * 11); return { x: p.x + (rnd() - .5) * 3, z: p.z + (rnd() - .5) * 3 }; }); })();
  const LF = LISTING.front, lsx = LF[0] + Math.cos(LISTING.yaw) * 6, lsz = LF[1] + Math.sin(LISTING.yaw) * 6;
  const forsale = new THREE.Group(); {
    const post = bx(.18, 3, .18, std('#ffffff')); post.position.y = 1.5; forsale.add(post); const armb = bx(1.8, .14, .14, std('#ffffff')); armb.position.set(.9, 2.9, 0); forsale.add(armb);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'FOR SALE', size: .34 }], { bg: '#ffffff', fg: '#c8202a', w: 640, h: 400 }), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .1 })); board.position.set(1.0, 2.25, 0); forsale.add(board);
    const rider = new THREE.Group(); rider.position.set(1.0, 1.5, 0); forsale.add(rider);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'LAKE RIGHTS ✓', size: .5 }], { bg: '#1f6fa8', fg: '#ffffff', w: 640, h: 200 }), emissive: '#ffffff', emissiveIntensity: .1 })); fr.position.z = .02; rider.add(fr);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshStandardMaterial({ map: signTex([{ t: 'MEMBERSHIP', size: .38 }, { t: '+ YEARLY BILL', size: .3 }], { bg: '#0f5e3c', fg: '#ffffff', w: 640, h: 200 }), emissive: '#ffffff', emissiveIntensity: .1 })); bk.rotation.y = Math.PI; bk.position.z = -.02; rider.add(bk);
    forsale.rider = rider; forsale.position.copy(at(lsx, lsz)); forsale.rotation.y = faceTo(lsx, lsz, lsx + 30, lsz + 40); scene.add(forsale);
  }
  // ---- the township plow
  const plow = new THREE.Group(); { const b = bx(3, 2.6, 7, std('#e8862a')); b.position.y = 1.6; plow.add(b); const blade = bx(5.2, 1.4, .4, std('#f2c230', { m: .3 })); blade.position.set(0, .9, -4); plow.add(blade); scene.add(plow); }

  // titles painted as giant floating letters on the lake
  const lakeTitle = (txt, x, z, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .2), new THREE.MeshBasicMaterial({ map: signTex([{ t: txt, size: .78, w: 900, track: 8 }], { bg: 'rgba(0,0,0,0)', fg: '#fffdf4', border: false, w: 2048, h: 410 }), transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, WATER_Y + .3, z); m.renderOrder = 5; scene.add(m); return m; };
  const tSub = lakeTitle('SUBDIVISION', -10, -40, 165), tAmen = lakeTitle('AMENITIES', 0, -20, 170);
  // register the readable signs for the read-time check (face mesh, text, window)
  const reg = (id, text, mesh, t0, t1, pass) => P.signs.push({ id, text, mesh, t0, t1, pass });
  reg('lots', 'LOTS FOR SALE', salesSign.face, 12.4, 22.4); reg('priv', 'PRIVATE ROAD', priv.face, 40.2, 43.0); reg('dues', 'ANNUAL DUES', envelope, K.fee - .1, 52.5);
  reg('cov', 'COVENANTS RULES + YEARLY FEE', covSign.face, K.cov - .3, 52.5); reg('hoa', 'HOA CLUBHOUSE', hoaSign.face, K.hoa - .1, 58.5); reg('owners', 'OWNERS ASSOCIATION', officeSign.face, K.owners + .2, 65.2);
  reg('upca', 'PENNSYLVANIA UNIFORM PLANNED COMMUNITY ACT 1997', upca.face, 65.1, 70.0); reg('rf', 'RESERVE FUND', thermo.board.face, 76.8, 84.4); reg('lr', 'LAKE RIGHTS', forsale.rider.children[0], 84.6, 87.0); reg('mb', 'MEMBERSHIP + YEARLY BILL', forsale.rider.children[1], 87.45, 90.9);
  reg('amen', 'AMENITIES', tAmen, K.amen - .1, 36.6, true); reg('sub', 'SUBDIVISION', tSub, K.subdiv - .1, 11.0, true);

  // ------------------------------------------------------------ per-frame update
  P.update = (t, tq, year, se) => {
    // birds
    BIRD.forEach((b, i) => { const a = Math.max(0, t - b.t0), on = t > b.t0 && t < 1.6; v3.set(b.x + b.vx * a, b.y + b.vy * a, b.z + b.vz * a); const flap = Math.sin(t * 28 + b.ph); q.setFromEuler(new THREE.Euler(.3, 0, flap * .5)); s3.setScalar(on ? 3.2 : .001); m4.compose(v3, q, s3); birds.setMatrixAt(i, m4); }); birds.instanceMatrix.needsUpdate = true;
    // canoe (real time at the start)
    { const u = clamp(t / 4.2), x = lerp(-40, 30, u), z = lerp(26, 4, u); canoe.position.set(x, WATER_Y, z); canoe.rotation.y = Math.atan2(-(4 - 26), 30 + 40) + Math.PI / 2 - 1.57; canoe.visible = t < 4.4; wake.visible = canoe.visible; wake.position.set(x - 4, WATER_Y + .05, z + 1.3); wake.scale.set(8, 1.4, 1); wake.rotation.z = -.3; P.targets.canoe = canoe.position.clone(); }
    // buildings appear
    office.visible = tq > 14.0; officeSign.g.visible = tq > 14.2; salesSign.g.visible = tq > 12.4 && tq < 37.8;   // comes down on "once the lots are sold"
    { const f = seg(t, K.owners - .2, K.owners + .2), sx = Math.abs(Math.cos(f * Math.PI)); officeSign.g.scale.x = Math.max(.02, sx); const owners = f > .5; if (officeSign.face.material.map !== (owners ? ownersTex : officeSign.tex0)) { officeSign.face.material.map = owners ? ownersTex : officeSign.tex0; officeSign.face.material.emissiveMap = officeSign.face.material.map; officeSign.face.material.needsUpdate = true; } }
    const cA = seg(tq, K.club - .05, K.club + .55); club.visible = cA > 0; club.scale.set(1, Math.max(.001, eo(cA)), 1);
    amenTitle.visible = false;
    const wipe = (m, a, b) => { const v = seg(t, a, a + .35) * (1 - seg(t, b - .25, b)); m.visible = v > 0; m.material.opacity = v; m.scale.x = Math.max(.001, eo(seg(t, a, a + .4))); };
    wipe(tSub, K.subdiv - .1, 11.0); wipe(tAmen, K.amen - .15, 36.6);
    hoaSign.g.visible = t > K.hoa - .1;
    sand.visible = tq > K.beach - .1; sand.scale.x = Math.max(.001, eo(seg(tq, K.beach - .1, K.beach + .4)));
    const sumr = tq > 33 && !(t > 36.7 && t < 46.2);
    UMB.forEach((u, i) => { const k = sumr && tq > K.beach + .2 + i * .03 ? 1 : .001; m4.makeScale(k, k, k).setPosition(u.x, H(u.x, u.z) + .3, u.z); umb.setMatrixAt(i, m4); }); umb.instanceMatrix.needsUpdate = true;
    dock.visible = tq > 33.0;
    const sag = seg(tq, K.rot - .1, K.rot + .3) * (1 - seg(tq, 82.2, 82.5)); dock.rotation.x = -sag * .12; dock.position.y = WATER_Y + .5 - sag * .5;
    pool.visible = tq > K.pool - .1; pool.scale.setScalar(Math.max(.001, back(seg(t, K.pool - .1, K.pool + .3), 2)));
    booth.visible = t > K.guard - .1; booth.scale.setScalar(Math.max(.001, back(seg(t, K.guard - .1, K.guard + .3), 2))); guard.visible = t > K.guard + .2;
    arm.visible = t > K.gate - .15; arm.rotation.z = t > K.gate ? Math.sin(seg(t, K.gate + .6, K.gate + 1.6) * Math.PI) * 1.2 : 0;
    priv.g.visible = tq > 33.0;
    ski.visible = tq > K.ski - .1;
    // roof leak / repair
    leak.visible = tq > K.leaks - .1 && tq < 82.6; clubRoof.material.color.set(tq > 82.6 ? '#2f6a4a' : '#3a5a44');
    // cars
    let n = 0; const vint = year < 1988;
    const put = (x, z, yaw, col) => { if (n >= NCAR) return; v3.set(x, H(x, z) + .32, z); q.setFromAxisAngle(UPV, -yaw); s3.setScalar(1.05); m4.compose(v3, q, s3); cars.setMatrixAt(n, m4); cars.setColorAt(n, new THREE.Color(col)); n++; };
    if (tq > 19.6) HWY.forEach(c => { const s = ((c.s0 + c.dir * c.v * 7 * tq) % hwLen + hwLen) % hwLen, p = polyAt(ROADS.highway, s); const off = (c.dir > 0 ? 1 : -1) * (2.8 + c.lane * 3.4); put(p.x + Math.cos(p.yaw + Math.PI / 2) * off, p.z + Math.sin(p.yaw + Math.PI / 2) * off, p.yaw + (c.dir < 0 ? Math.PI : 0), (vint ? OLD : NEW)[c.c]); });
    if (tq > 21.5 && !(t > 36.7 && t < 46.2)) LOOP.forEach((c, i) => { const L = ringLen[c.ring], s = ((c.s0 + c.dir * c.v * 9 * tq) % L + L) % L, p = polyAt(ROADS[c.ring], s); const off = c.dir * 1.8; put(p.x + Math.cos(p.yaw + Math.PI / 2) * off, p.z + Math.sin(p.yaw + Math.PI / 2) * off, p.yaw + (c.dir < 0 ? Math.PI : 0), (vint ? OLD : NEW)[c.c]); });
    for (const l of W.LOTS) { if (!(tq > l.built + 1.2) || hash(l.i * 3.3) > .7) continue; const c = Math.cos(l.yaw), s = Math.sin(l.yaw); put(l.x - c * 7 + (l.front[0] - l.x) * .55, l.z - s * 7 + (l.front[1] - l.z) * .55, l.yaw + Math.PI / 2, (year - (hash(l.i) * 30 + 1960) > 25 ? NEW : OLD)[l.i % 7]); }
    for (let i = n; i < NCAR; i++) { m4.makeScale(.001, .001, .001); cars.setMatrixAt(i, m4); }
    cars.instanceMatrix.needsUpdate = true; if (cars.instanceColor) cars.instanceColor.needsUpdate = true;
    // the couple's car: highway → entrance → office (14.3 – 16.0), then parked
    { const u = clamp((t - 14.3) / 1.7), P1 = [[HWX(-320), -320], [HWX(-150), -150], [HWX(-60), -60], [-392, LAKE.z + 6], [-358, LAKE.z + 4], [-338, -42]]; const s = eio(u) * plen(P1), p = polyAt(P1, s); coupleCar.visible = t > 14.3 && t < 23; coupleCar.position.set(p.x, H(p.x, p.z) + .32, p.z); coupleCar.rotation.y = -p.yaw; P.targets.car = coupleCar.position.clone(); }
    // buoys
    BUOY.forEach((b, i) => { const a = back(seg(tq, K.divide - .1 + i * .045, K.divide + .2 + i * .045), 2.4), k = a > 0 && !(t > 36.7 && t < 46.2) ? a : .001; m4.makeScale(k, k, k).setPosition(b.x, WATER_Y + .2 + Math.sin(t * 2 + i) * .08, b.z); buoys.setMatrixAt(i, m4); }); buoys.instanceMatrix.needsUpdate = true;
    // swimmers: summer only, after "swimming"
    const swimOn = tq > K.swim - .1 && sumr;
    SWIM.forEach((s, i) => { const k = swimOn && (i < 40 || tq > 69) ? 1 : .001; m4.makeScale(k, k, k).setPosition(s.x + Math.sin(t * .4 + s.ph) * 1.5, WATER_Y + .15 + Math.sin(t * 3 + s.ph) * .06, s.z + Math.cos(t * .3 + s.ph)); heads.setMatrixAt(i, m4); }); heads.instanceMatrix.needsUpdate = true;
    // boats: summer, after "boats"
    const boatOn = tq > K.boats - .1 && sumr;
    BOAT.forEach((b, i) => { const a = b.ph + tq * b.v * 2.2, x = b.cx + Math.cos(a) * b.r, z = b.cz + Math.sin(a) * b.r, yaw = a + Math.PI / 2, k = boatOn ? 1 : .001; v3.set(x, WATER_Y, z); q.setFromAxisAngle(UPV, -yaw); s3.setScalar(k); m4.compose(v3, q, s3); boats.setMatrixAt(i, m4); v3.set(x - Math.cos(yaw) * 7, WATER_Y + .04, z - Math.sin(yaw) * 7); q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -yaw)); s3.set(10 * k, 2.4 * k, 1); m4.compose(v3, q, s3); wakes.setMatrixAt(i, m4); }); boats.instanceMatrix.needsUpdate = wakes.instanceMatrix.needsUpdate = true;
    // crowd: beach people (summer), the meeting (52.45–58.45), finale beach
    let c = 0; const cput = (x, z, k = 1, ry = 0) => { if (c >= 140) return; m4.makeRotationY(ry).scale(s3.set(k, k, k)).setPosition(x, H(x, z), z); crowd.setMatrixAt(c++, m4); };
    if (sumr && tq > K.beach + .3 && !(t > 52.2 && t < 59.1)) for (let i = 0; i < 46; i++) { const x = lerp(B.x0 + 3, B.x1 - 3, hash(i * 1.7)), z = lerp(B.z0 + 2, B.z1 - 2, hash(i * 2.9)); cput(x + Math.sin(tq * 3 + i) * .6, z); }
    let a2 = 0;
    if (t > 52.4 && t < 59.1) {
      const C0 = SITE.club, walk = eio(seg(tq, 52.6, 54.6));
      for (let i = 0; i < 48; i++) {
        const row = Math.floor(i / 8), col = i % 8, tx = C0.x - 12 + col * 3.4, tz = C0.z + C0.d / 2 + 9 + row * 3, sx = tx + (hash(i) - .5) * 160, sz = tz + 60 + hash(i * 3) * 80;
        const x = lerp(sx, tx, walk), z = lerp(sz, tz, walk); cput(x, z, 1, Math.PI);
        const up = seg(t, K.board + i * .02, K.board + .3 + i * .02) * (1 - seg(t, K.board + 1.6, K.board + 2.0));
        if (up > 0 && a2 < 60) { m4.makeRotationZ(0).setPosition(x + .4, H(x, z) + 1.4 + up * .55, z); m4.scale(s3.set(1, Math.max(.001, up), 1)); armsI.setMatrixAt(a2++, m4); }
      }
      for (let i = 0; i < 5; i++) cput(C0.x - 8 + i * 4, C0.z + C0.d / 2 + 4.5, 1.15, 0);
    }
    for (let i = a2; i < 60; i++) { m4.makeScale(.001, .001, .001); armsI.setMatrixAt(i, m4); } armsI.instanceMatrix.needsUpdate = true;
    for (let i = c; i < 140; i++) { m4.makeScale(.001, .001, .001); crowd.setMatrixAt(i, m4); } crowd.instanceMatrix.needsUpdate = true;
    // the couple
    him.visible = her.visible = dev.visible = key.visible = false; shovels.forEach(s => s.visible = false);
    const place = (p, x, z, yaw = 0, aL = 0, aR = 0, bob = 0) => { p.visible = true; p.position.copy(at(x, z)); p.rotation.set(0, yaw, 0); p.userData.arms[0].rotation.set(0, 0, -aL); p.userData.arms[1].rotation.set(0, 0, aR); p.position.y += bob; };
    if (t > 16.1 && t < 22.4) { const w = Math.sin(t * 10) * .4, up = seg(t, 16.4, 16.8); place(him, -333, -46, .9, .2, up * (2.6 + w)); place(her, -330, -43, .9, up * (2.6 - w), .2); P.targets.couple = him.position.clone(); }
    if (t > 42.4 && t < 46.3) { const hx = HOME.front[0], hz = HOME.front[1], dig = Math.sin(tq * 16) * .5; place(him, hx + 2, hz, .3, .3, 1.0 + dig); place(her, hx - 2, hz + 1.5, .3, 1.0 - dig, .3); shovels.forEach(s => s.visible = true); P.targets.couple = him.position.clone(); }
    if (t > 57.4 && t < 65.65) { const hx = SITE.office.x + 8, hz = SITE.office.z + 14; place(dev, hx, hz, .5 + Math.PI * .5, .2, 0); place(him, hx + 4.2, hz + 2.2, .5 - Math.PI * .5, .2, 0); place(her, hx + 5.2, hz + 4.2, .5 - Math.PI * .5, 0, 0);
      const u = seg(t, K.keys - .2, K.keys + .5); dev.userData.arms[1].rotation.z = lerp(1.4, .2, u); him.userData.arms[1].rotation.z = lerp(.2, 1.4, u);
      key.visible = true; const kp = dev.position.clone().lerp(him.position, ss(u)); key.position.set(kp.x, kp.y + 3.0 + Math.sin(u * Math.PI) * .8, kp.z); key.rotation.set(0, t * 2, .3);
      const st = ss(seg(t, K.keys + .5, K.keys + .8)); key.position.y -= st * 1.6; key.position.x += st * .55; key.position.z += st * .84;   // once handed over it comes down to his chest, under the sign
      const cheer = seg(t, K.owners, K.owners + .3); if (cheer > 0) { him.userData.arms[0].rotation.z = -cheer * 2.6; her.userData.arms[0].rotation.z = -cheer * 2.6; her.userData.arms[1].rotation.z = cheer * 2.6; }
      P.targets.keys = V(kp.x, kp.y + 3.0, kp.z); }   // focus stays at sign height
    if (t > 76.6 && t < 84.5) { const hx = SITE.thermo.x + 6, hz = SITE.thermo.z + 5, worried = t < 82.8, shake = worried ? Math.sin(t * 9) * .25 : 0, cheer = seg(t, 83.0, 83.4); place(him, hx, hz, faceTo(hx, hz, SITE.thermo.x, SITE.thermo.z) + shake, .1 + cheer * 2.5, .1 + cheer * 2.5); place(her, hx + 2.2, hz + 1.2, faceTo(hx, hz, SITE.thermo.x, SITE.thermo.z) - shake, cheer * 2.5, worried ? 1.6 : cheer * 2.5); }
    if (t > 90.5) { const hx = SITE.pool.x - 10, hz = SITE.pool.z + 8, w = Math.sin(t * 9) * .35; place(him, hx, hz, 0, .2, 2.5 + w); place(her, hx + 2.4, hz, 0, 2.5 - w, .2); }
    // mailbox: envelope pops up on "fee"; the covenants sign on "covenants"
    { const e = back(seg(t, K.fee - .15, K.fee + .3), 2); envelope.visible = e > 0 && t < 52.75; envelope.position.copy(mailbox.position).add(V(0, 1.6 + e * .45, 0)); envelope.rotation.y = Math.atan2(md[0], md[1]) + .35; envelope.scale.setScalar(Math.max(.001, e * .8)); P.targets.mailbox = mailbox.position.clone().add(V(0, 1.3, 0)); }
    covSign.g.visible = t > K.cov - .35 && t < 52.75; covSign.g.scale.setScalar(Math.max(.001, back(seg(t, K.cov - .35, K.cov), 2)));
    // UPCA billboard rises on "law"
    { const r = eo(seg(t, 65.1, 65.7)); upca.g.visible = t > 65.1;   // rises as the camera lands, just before "Uniform Planned Community Act"
      upca.g.position.y = (r - 1) * 14; P.targets.upca = V(SITE.upca.x, H(SITE.upca.x, SITE.upca.z) + 8, SITE.upca.z); }
    // reserve: potholes, the thermometer fills
    PH.forEach((p, i) => { const on = tq > K.crack - .1 + i * .04 && tq < 82.0, k = on ? 1 : .001; q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); v3.set(p.x, H(p.x, p.z) + .36, p.z); s3.set(k, k, k); m4.compose(v3, q, s3); potholes.setMatrixAt(i, m4); }); potholes.instanceMatrix.needsUpdate = true;
    { const f = ss(seg(t, K.saves - .1, 83.6)), h = .3 + f * 4.9, base = H(SITE.thermo.x, SITE.thermo.z) + 1.2 + .95; merc.scale.y = h; merc.position.set(0, base + h / 2, .2); thermo.board.g.visible = t > 76.0; P.targets.thermo = V(SITE.thermo.x, H(SITE.thermo.x, SITE.thermo.z) + 6, SITE.thermo.z); }
    // listing: the rider flips as "It's not a bonus" starts
    { const f = eio(seg(t, 87.0, 87.45));   // in the pause after "lake rights?", as "It's not a bonus" starts
      forsale.rider.rotation.y = f * Math.PI; forsale.visible = t > 84.0; P.targets.listing = forsale.position.clone().add(V(0, 1.8, 0)); }
    // township plow passes the PRIVATE ROAD entrance on "township" (same speed as before, starts further back so the shot can open earlier)
    { const z = lerp(-380, 260, seg(tq, 40.31, K.township + 1.1)); plow.visible = t > 40.0 && t < 43.8; plow.position.set(HWX(z) + 3, H(HWX(z), z) + .3, z); plow.rotation.y = Math.PI; P.targets.plow = plow.position.clone(); }
    priv.face.updateWorldMatrix(true, false); P.targets.privsign = priv.face.getWorldPosition(new THREE.Vector3());   // focus holds on the sign while the plow drives past it
    P.targets.club = V(SITE.club.x, H(SITE.club.x, SITE.club.z) + 4, SITE.club.z); P.targets.pool = V(SITE.pool.x, H(SITE.pool.x, SITE.pool.z), SITE.pool.z); P.targets.gate = V(SITE.gate.x, H(SITE.gate.x, SITE.gate.z), SITE.gate.z);
  };
  P.mailbox = mailbox; P.forsale = forsale;
  return P;
}
