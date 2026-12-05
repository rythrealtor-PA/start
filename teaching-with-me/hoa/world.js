// The Pocono valley as a tabletop model: flat-topped forested plateau, an escarpment, a lake, a subdivision that grows from 1960 to 2026.
// Units: metres. y is up. The lake sits in the middle of the valley; the camera usually looks north (−z) from the south.
import * as THREE from 'three';
import { GB } from './geo.js';
import { clamp, lerp, seg, ss, hash, mulberry } from '/core/lib.js';

// ------------------------------------------------------------------ shared uniforms (clouds, snow, autumn)
export const U = {
  cloud: { value: new THREE.Vector2(0, 0) }, cloudAmt: { value: .32 }, snow: { value: 0 },
};
const NOISE = `
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x), mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),u.x), u.y); }
float cloudShadow(vec2 xz){ vec2 p = (xz + uCloud) / 240.; float n = vn(p)*.55 + vn(p*2.13+3.1)*.3 + vn(p*4.7+7.3)*.15; return smoothstep(.5, .66, n); }
`;
// o: { snow: strength 0..1 of whitening, reveal: {value} uniform (discard where attribute rv > value), snowU: own uniform }
export function patch(mat, o = {}) {
  const key = JSON.stringify({ s: o.snow || 0, r: !!o.reveal, u: !!o.snowU, g: !!o.gone });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uCloud = U.cloud; sh.uniforms.uCloudAmt = U.cloudAmt; sh.uniforms.uSnow = o.snowU || U.snow;
    if (o.reveal) sh.uniforms.uRv = o.reveal;
    if (o.gone) sh.uniforms.uT = o.gone;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vUp;' + (o.reveal ? '\nattribute float rv; varying float vRv;' : '') + (o.gone ? '\nattribute float bt; varying float vBt;' : ''))
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wq = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        wq = modelMatrix * wq; vWP = wq.xyz;
        vec3 nq = objectNormal;
        #ifdef USE_INSTANCING
          nq = mat3(instanceMatrix) * nq;
        #endif
        vUp = normalize(mat3(modelMatrix) * nq).y;` + (o.reveal ? '\n vRv = rv;' : '') + (o.gone ? '\n vBt = bt;' : ''));
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vUp; uniform vec2 uCloud; uniform float uCloudAmt; uniform float uSnow;' + NOISE + (o.reveal ? '\nvarying float vRv; uniform float uRv;' : '') + (o.gone ? '\nvarying float vBt; uniform float uT;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.reveal ? 'if (vRv > uRv) discard;\n' : '') + (o.gone ? 'if (uT > vBt) discard;\n' : '') +
        (o.snow ? `float sn = uSnow * ${(+o.snow).toFixed(3)} * smoothstep(.25, .75, vUp); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93,.95,.98), sn);` : ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n float cl = cloudShadow(vWP.xz); reflectedLight.directDiffuse *= 1.0 - uCloudAmt * cl; reflectedLight.directSpecular *= 1.0 - uCloudAmt * cl;');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

// ------------------------------------------------------------------ the land
export const LAKE = { x: 0, z: -40, rx: 160, rz: 90 };
const lakeWob = a => 1 + .07 * Math.sin(3 * a + 1.3) + .05 * Math.sin(5 * a + .4) + .03 * Math.sin(9 * a + 2);
export function lakeR(x, z) { const dx = (x - LAKE.x) / LAKE.rx, dz = (z - LAKE.z) / LAKE.rz; const a = Math.atan2(dz, dx); return Math.hypot(dx, dz) / lakeWob(a); } // <1 inside
export function lakeEdge(a, pad = 0) { const w = lakeWob(a); return [LAKE.x + Math.cos(a) * (LAKE.rx * w + pad), LAKE.z + Math.sin(a) * (LAKE.rz * w + pad)]; }
const fbm = (x, z) => { let s = 0, a = .5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise2(x * f, z * f); a *= .5; f *= 2.03; } return s; };
function vnoise2(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const h = (a, b) => hash(a * 57.3 + b * 131.7); return lerp(lerp(h(ix, iz), h(ix + 1, iz), u), lerp(h(ix, iz + 1), h(ix + 1, iz + 1), u), v); }
// the escarpment: a valley around the lake, then a steep rise to a flat forested plateau (~78 m)
export function plateauK(x, z) { const d = Math.hypot(x * .92, (z + 30) * 1.05), n = fbm(x * .0035 + 7, z * .0035 + 3); const edge = 400 + (n - .5) * 160; return ss(clamp((d - edge) / 110)); }
export function H(x, z) {
  const p = plateauK(x, z), n = fbm(x * .004, z * .004), d = Math.hypot(x * .92, (z + 30) * 1.05);
  // a second, higher bench of flat-topped ridges farther out (the layered skyline of the plateau)
  const p2 = ss(clamp((d - 880 - (fbm(x * .003 + 2, z * .003) - .5) * 300) / 160)), p3 = ss(clamp((d - 1350 - (fbm(x * .002 + 9, z * .002) - .5) * 400) / 200));
  let h = p * (118 + (n - .5) * 14) + p2 * 55 + p3 * 60 + (1 - p) * (Math.hypot(x, z + 30) / 400) * 8 + (fbm(x * .02, z * .02) - .5) * 1.8;
  const r = lakeR(x, z); if (r < 1.25) h = lerp(-3.5, h, ss(clamp((r - .93) / .3)));
  return h;
}
export const WATER_Y = .35;

export function buildLand(scene) {
  const S = 4200, N = 260, g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = [];
  const cA = new THREE.Color('#5f8f3a'), cB = new THREE.Color('#3f6b2c'), cC = new THREE.Color('#2f5426'), cS = new THREE.Color('#c9b48a'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = H(x, z); p.setY(i, y);
    const pk = plateauK(x, z), r = lakeR(x, z), n = fbm(x * .03, z * .03);
    c.copy(cA).lerp(cB, clamp(n * 1.2)).lerp(cC, pk * .85);
    if (r < 1.12) c.lerp(cS, clamp((1.12 - r) / .1));
    const mead = fbm(x * .012 + 4, z * .012 + 8); if (pk < .3 && mead > .66) c.lerp(new THREE.Color('#8fb45a'), clamp((mead - .66) * 6));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, metalness: 0 }), { snow: 1 });
  const land = new THREE.Mesh(g, m); land.receiveShadow = true; scene.add(land);
  // the lake: a radial mesh, darker toward the middle
  const lg = new THREE.BufferGeometry(), P = [], Cc = [], I = [], NR = 10, NA = 120, deep = new THREE.Color('#174f7c'), shal = new THREE.Color('#3c8fa8'), cc = new THREE.Color();
  for (let r = 0; r <= NR; r++) for (let a = 0; a < NA; a++) { const f = r / NR, [x, z] = lakeEdge(a / NA * Math.PI * 2, 6); P.push(lerp(LAKE.x, x, f), WATER_Y, lerp(LAKE.z, z, f)); cc.copy(deep).lerp(shal, Math.pow(f, 2.2)); Cc.push(cc.r, cc.g, cc.b); }
  for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++) { const i0 = r * NA + a, i1 = r * NA + (a + 1) % NA, j0 = i0 + NA, j1 = i1 + NA; I.push(i0, j1, j0, i0, i1, j1); }
  lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); lg.setIndex(I); lg.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, k) => k % 3 === 1 ? 1 : 0), 3));
  const water = new THREE.Mesh(lg, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .2, envMapIntensity: 1.1, side: THREE.DoubleSide }), { snow: 0 }));
  water.receiveShadow = true; scene.add(water);
  // shore rocks
  const rg = new THREE.DodecahedronGeometry(1, 0), rocks = [], rnd = mulberry(5);
  for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, [x, z] = lakeEdge(a, 4 + rnd() * 9); rocks.push([x, z, .8 + rnd() * 1.8]); }
  const rI = new THREE.InstancedMesh(rg, patch(new THREE.MeshStandardMaterial({ color: '#9a978e', roughness: .9, flatShading: true }), { snow: .8 }), rocks.length);
  const m4 = new THREE.Matrix4(); rocks.forEach(([x, z, s], i) => { m4.makeScale(s, s * .6, s).setPosition(x, H(x, z) + .2, z); rI.setMatrixAt(i, m4); }); rI.castShadow = rI.receiveShadow = true; scene.add(rI);
  return { land, water, mat: m, waterMat: water.material };
}

// ------------------------------------------------------------------ roads (polylines) and the plan of the subdivision
function ellipse(rx, rz, n = 72, pad = 0) { const P = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push([LAKE.x + Math.cos(a) * (rx + pad), LAKE.z + Math.sin(a) * (rz + pad)]); } return P; }
export const ROADS = (() => {
  const ringA = ellipse(LAKE.rx * 1.12, LAKE.rz * 1.12, 80, 30), ringB = ellipse(LAKE.rx * 1.12, LAKE.rz * 1.12, 96, 110);
  const spokes = [];
  for (const a of [.55, 1.6, 2.6, 3.7, 4.7, 5.65]) { const A = [LAKE.x + Math.cos(a) * (LAKE.rx * 1.12 + 30), LAKE.z + Math.sin(a) * (LAKE.rz * 1.12 + 30)], B = [LAKE.x + Math.cos(a) * (LAKE.rx * 1.12 + 110), LAKE.z + Math.sin(a) * (LAKE.rz * 1.12 + 110)]; spokes.push([A, B]); }
  const wB = [LAKE.x - (LAKE.rx * 1.12 + 110), LAKE.z];
  const entrance = [wB, [-330, LAKE.z + 4], [-392, LAKE.z + 6]];
  const highway = []; for (let z = -900; z <= 900; z += 20) highway.push([-410 + Math.sin(z / 330) * 18, z]);
  const clubDrive = [[0, LAKE.z - (LAKE.rz * 1.12 + 110)], [8, -300], [20, -360], [24, -384]];
  return { ringA, ringB, spokes, entrance, highway, clubDrive };
})();
export const HWX = z => -410 + Math.sin(z / 330) * 18;
function polyLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
export function polyAt(P, s) { let d = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d + l >= s || i === P.length - 1) { const u = clamp((s - d) / (l || 1)); return { x: lerp(P[i - 1][0], P[i][0], u), z: lerp(P[i - 1][1], P[i][1], u), yaw: Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]) }; } d += l; } return { x: P[0][0], z: P[0][1], yaw: 0 }; }
function distSeg(x, z, P) { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); m = Math.min(m, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)); } return m; }
export function distRoads(x, z) { const R = ROADS; return Math.min(distSeg(x, z, R.ringA), distSeg(x, z, R.ringB), ...R.spokes.map(s => distSeg(x, z, s)), distSeg(x, z, R.entrance)); }
export const distDrive = (x, z) => distSeg(x, z, ROADS.clubDrive);

// a ribbon along a polyline; rv = 0..1 along its length (+ offset), per-vertex colour
function ribbon(gb, P, w, col, y = .25, rv0 = 0, rv1 = 1, rvArr) {
  const L = polyLen(P); let s = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue;
    const nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2;
    const ya = H(a[0], a[1]) + y, yb = H(b[0], b[1]) + y;
    const A0 = [a[0] - nx, ya, a[1] - nz], A1 = [a[0] + nx, ya, a[1] + nz], B0 = [b[0] - nx, yb, b[1] - nz], B1 = [b[0] + nx, yb, b[1] + nz];
    gb.quad(A0, B0, B1, A1, [0, 1, 0], col);
    const ra = lerp(rv0, rv1, s / L), rb = lerp(rv0, rv1, (s + l) / L); for (const r of [ra, rb, rb, ra, rb, ra]) rvArr.push(r);
    s += l;
  }
}
// winding fix: GB.quad expects counter-clockwise seen from above; our quads are (A0,B0,B1,A1)
export function buildRoads(scene) {
  const R = ROADS;
  const mk = (fill, col, snowU, w = 7, y = .3, list) => {
    const gb = new GB(), rv = [];
    for (const it of list) ribbon(gb, it.P, it.w || w, it.col || col, it.y ?? y, it.r0, it.r1, rv);
    const geo = gb.build(); geo.setAttribute('rv', new THREE.Float32BufferAttribute(rv, 1));
    const u = { value: 0 };
    const m = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), { reveal: u, snow: 1, snowU });
    const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; scene.add(mesh); return { mesh, u };
  };
  const all = [{ P: R.entrance, r0: 0, r1: .12 }, { P: R.ringB, r0: .12, r1: .55 }, ...R.spokes.map((s, i) => ({ P: s, r0: .55 + i * .04, r1: .59 + i * .04 })), { P: R.ringA, r0: .79, r1: 1 }];
  const asphalt = mk(null, '#3f4247', U.snow, 7, .26, all);
  const drive = mk(null, '#3f4247', U.snow, 6, .26, [{ P: R.clubDrive, r0: 0, r1: 1 }]);
  const hwSnow = { value: 0 };
  const hw = mk(null, '#45484d', hwSnow, 22, .32, [{ P: R.highway, r0: 0, r1: 1 }]);
  // centre line + edge lines on the highway (white dashes)
  const gb = new GB(), rv = []; const L = polyLen(R.highway);
  for (let s = 0; s < L - 12; s += 18) { const a = polyAt(R.highway, s), b = polyAt(R.highway, s + 8); for (const off of [-5.5, 0, 5.5]) { const P = [[a.x + off, a.z], [b.x + off, b.z]]; ribbon(gb, P, off ? .35 : .5, off ? '#f2f2ea' : '#e8c440', .36, s / L, (s + 8) / L, rv); } }
  const lg = gb.build(); lg.setAttribute('rv', new THREE.Float32BufferAttribute(rv, 1));
  const lines = new THREE.Mesh(lg, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), { reveal: hw.u, snow: 1, snowU: hwSnow })); scene.add(lines);
  return { asphalt: asphalt.u, drive: drive.u, hw: hw.u, hwSnow, meshes: [asphalt.mesh, drive.mesh, hw.mesh, lines] };
}

// ------------------------------------------------------------------ sites (fixed places) and lots
export const SITE = {
  club: { x: 28, z: -398, w: 26, d: 14, h: 7 }, court: { x: -22, z: -315, w: 28, d: 15 }, beach: { x0: -118, x1: -48, z0: 44, z1: 62 }, dock: { x: -110, z0: -106, z1: -76 },
  swim: { x0: -106, x1: -62, z0: 20, z1: 44 },
  pool: { x: 24, z: 74, w: 16, d: 9 }, office: { x: -350, z: -62 }, gate: { x: -318, z: LAKE.z + 4 }, ski: { x: 40, z0: -560, z1: -430 },
  thermo: { x: 9, z: -377 }, upca: { x: -440, z: 20 },
};
export const LOTS = (() => {
  const out = [], R = ROADS, rnd = mulberry(7);
  const along = (P, side, dist, every, tag) => {
    const L = polyLen(P);
    for (let s = every / 2; s < L; s += every) {
      const a = polyAt(P, s), nx = -Math.sin(a.yaw) * side, nz = Math.cos(a.yaw) * side;
      const x = a.x + nx * dist, z = a.z + nz * dist;
      if (lakeR(x, z) < 1.12) continue; if (distRoads(x, z) < dist - 4) continue;
      if (distDrive(x, z) < 18) continue;
      if (Math.hypot(x - (-18), z - 68) < 60 || (x > SITE.beach.x0 - 15 && x < SITE.beach.x1 + 15 && z > 30 && z < 100) || Math.hypot(x - SITE.pool.x, z - SITE.pool.z) < 30) continue;
      if (plateauK(x, z) > .25) continue;
      out.push({ x, z, yaw: a.yaw, side, tag, front: [a.x + nx * 5, a.z + nz * 5] });
    }
  };
  along(R.ringA, 1, 20, 27, 'A'); along(R.ringB, 1, 20, 27, 'Bo'); along(R.ringB, -1, 20, 27, 'Bi');
  // sale order: near the entrance and the water first
  for (const l of out) { const dE = Math.hypot(l.x - (-300), l.z - LAKE.z), dL = lakeR(l.x, l.z); l.k = dE / 600 + dL * .6 + rnd() * .5; }
  out.sort((a, b) => a.k - b.k);
  out.forEach((l, i) => { const ang = ((Math.atan2(l.z - LAKE.z, l.x - LAKE.x) + Math.PI * 1.5) % (Math.PI * 2)) / (Math.PI * 2);   // a wave that runs around the lake
    l.back = l.tag !== 'A'; l.built = !l.back ? 23.72 + ang * .85 : (hash(i * 7.7) < .1 ? Infinity : 39.5 + ang * .9); l.i = i; l.r = (i % 37) / 37 * .6 + hash(i) * .4; l.col = ['#f4f1e8', '#e9dcc0', '#c9d8e2', '#d7d2c8', '#b86b4b', '#efe6cf', '#9fb7a4'][Math.floor(rnd() * 7)]; l.roof = ['#4a4c52', '#5d4a3e', '#3e4a5a', '#6a6460'][Math.floor(rnd() * 4)]; l.type = Math.floor(rnd() * 3); });
  return out;
})();
export const HOME = (() => { let best = null, bd = 1e9; for (const l of LOTS) { const d = Math.hypot(l.x - (-262), l.z - 40); if (d < bd && l.tag === 'Bo') { bd = d; best = l; } } if (!isFinite(best.built)) best.built = 39.8; return best; })();
export const LISTING = (() => { let best = null, bd = 1e9; for (const l of LOTS) { const d = Math.hypot(l.x - 150, l.z - 40); if (d < bd && l.tag === 'A') { bd = d; best = l; } } return best; })();
export const cutAt = l => 6.1 + l.r * 3.5;   // the lot is surveyed and its trees cut as the tape reaches it

// lot survey: orange tape outlines and stakes, revealed lot by lot (rv = lot order 0..1); a lot's tape and stakes go when its house goes up
export const lotCorner = (l, u, v) => { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), nx = -s * l.side, nz = c * l.side; return [l.x + c * u + nx * v, l.z + s * u + nz * v]; };
export function buildSurvey(scene) {
  const gb = new GB(), rv = [], bt = [], stakes = [];
  const n = LOTS.length;
  LOTS.forEach((l, i) => {
    const c = Math.cos(l.yaw), s = Math.sin(l.yaw), nx = -s * l.side, nz = c * l.side;
    const corner = (u, v) => [l.x + c * u + nx * v, l.z + s * u + nz * v];
    const pts = [corner(-12.5, -14), corner(12.5, -14), corner(12.5, 14), corner(-12.5, 14), corner(-12.5, -14)];
    const r = l.r, b = isFinite(l.built) ? l.built : 1e4;
    for (let k = 1; k < pts.length; k++) { const n0 = rv.length; ribbon(gb, [pts[k - 1], pts[k]], 1.3, '#ff7a1a', .55, r, r, rv); for (let j = n0; j < rv.length; j++) bt.push(b); }
    for (let k = 0; k < 4; k++) stakes.push({ x: pts[k][0], z: pts[k][1], r, b });
  });
  const geo = gb.build(); geo.setAttribute('rv', new THREE.Float32BufferAttribute(rv, 1)); geo.setAttribute('bt', new THREE.Float32BufferAttribute(bt, 1));
  const u = { value: 0 }, uT = { value: 0 };
  const tape = new THREE.Mesh(geo, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: '#ff5a00', emissiveIntensity: .25, side: THREE.DoubleSide }), { reveal: u, gone: uT, snow: .7 }));
  scene.add(tape);
  const sg = new THREE.CylinderGeometry(.45, .45, 4.2, 5); sg.translate(0, 2.1, 0);
  const sm = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: '#ff6a10', emissive: '#ff4a00', emissiveIntensity: .35, roughness: .6 }), stakes.length); sm.castShadow = true;
  const m4 = new THREE.Matrix4();
  let last = '';
  function update(v, t) { uT.value = t; const key = v.toFixed(4) + ':' + LOTS.filter(l => l.built <= t).length; if (key === last) return; last = key; stakes.forEach((st, i) => { const k = st.r <= v && st.b > t ? 1 : 0; m4.makeScale(k || .001, k || .001, k || .001).setPosition(st.x, H(st.x, st.z), st.z); sm.setMatrixAt(i, m4); }); sm.instanceMatrix.needsUpdate = true; }
  update(0, 0); scene.add(sm);
  return { u, tape, stakes, sm, update };
}

// the lots that are not on the water, tinted red ("surrounded by woods" / "empty lots"); opacity from a uniform, gone once built
export function buildBackLots(scene) {
  const gb = new GB(), bt = [];
  for (const l of LOTS) { if (!l.back) continue; const p = [lotCorner(l, -11.8, -13.3), lotCorner(l, 11.8, -13.3), lotCorner(l, 11.8, 13.3), lotCorner(l, -11.8, 13.3)].map(([x, z]) => [x, H(x, z) + .7, z]);
    gb.quad(p[0], p[1], p[2], p[3], [0, 1, 0], '#e0262a'); gb.quad(p[3], p[2], p[1], p[0], [0, 1, 0], '#e0262a'); for (let j = 0; j < 12; j++) bt.push(isFinite(l.built) ? l.built : 1e4); }
  const geo = gb.build(); geo.setAttribute('bt', new THREE.Float32BufferAttribute(bt, 1));
  const op = { value: 0 }, uT = { value: 0 };
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false });
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = uT; sh.uniforms.uOp = op;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float bt; varying float vBt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vBt = bt;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBt; uniform float uT; uniform float uOp;').replace('#include <color_fragment>', '#include <color_fragment>\n if (uT > vBt) discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a *= uOp;');
  };
  m.customProgramCacheKey = () => 'backlots';
  const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 4; scene.add(mesh);
  return { op, uT, mesh, count: LOTS.filter(l => l.back).length };
}

// ------------------------------------------------------------------ forest (instanced), with clearing times
export function buildForest(scene) {
  const rnd = mulberry(11), T = [];
  const clearAt = (x, z) => {
    let t = Infinity;
    if (distRoads(x, z) < 7) t = Math.min(t, 7.4);                                                    // the roads are cut with the survey
    if (Math.abs(x - HWX(z)) < 17) t = Math.min(t, 19.5 + (z + 900) / 1800 * 2.0);                     // the interstate, as it draws itself
    for (const l of LOTS) { const dx = x - l.x, dz = z - l.z; if (dx * dx + dz * dz > 400) continue; const c = Math.cos(l.yaw), s = Math.sin(l.yaw), u = dx * c + dz * s, v = (dx * -s + dz * c) * l.side; if (Math.abs(u) < 12 && Math.abs(v) < 13.5) t = Math.min(t, cutAt(l)); }
    if (x > SITE.beach.x0 - 4 && x < SITE.beach.x1 + 4 && z > 36 && z < 70) t = Math.min(t, 26.55);
    if ((Math.abs(x - SITE.club.x) < 30 && Math.abs(z - SITE.club.z) < 22) || distDrive(x, z) < 6 || Math.hypot(x - SITE.thermo.x, z - SITE.thermo.z) < 8) t = Math.min(t, 33.45);
    if (Math.abs(x - SITE.court.x) < 20 && Math.abs(z - SITE.court.z) < 13) t = Math.min(t, 34.2);
    if (Math.abs(x - SITE.pool.x) < 14 && Math.abs(z - SITE.pool.z) < 10) t = Math.min(t, 86.5);
    if (Math.abs(x - SITE.ski.x) < 26 && z > SITE.ski.z0 - 40 && z < SITE.ski.z1 + 30) t = Math.min(t, 35.6);
    if (Math.hypot(x - SITE.office.x, z - SITE.office.z) < 18 || (x > -365 && x < -296 && z > -75 && z < 12)) t = Math.min(t, 14.6);
    if (Math.hypot(x - SITE.gate.x, z - SITE.gate.z) < 12) t = Math.min(t, 87.0);
    if (Math.hypot(x - 70, z - 60) < 13) t = -1;
    if (Math.hypot(x - SITE.upca.x, z - SITE.upca.z) < 14 || (x > -456 && x < -374 && z > -8 && z < 90)) t = Math.min(t, 19.5);
    return t;
  };
  const place = (x0, x1, z0, z1, step, scale) => {
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const px = x + (rnd() - .5) * step * .9, pz = z + (rnd() - .5) * step * .9;
      if (lakeR(px, pz) < 1.14) continue;
      if (plateauK(px, pz) < .3 && fbm(px * .012 + 4, pz * .012 + 8) > .68 && rnd() < .85) continue;
      const pk = plateauK(px, pz), conifer = rnd() < .28 + pk * .2;
      T.push({ x: px, z: pz, y: H(px, pz), conifer, s: scale * (.8 + rnd() * .5), clear: clearAt(px, pz), seed: rnd() });
    }
  };
  place(-430, 430, -560, 380, 7.5, 1);          // the valley and the escarpment around it
  place(-360, 360, 380, 1300, 8.5, 1.05);       // the plateau along the opening flight
  for (const [x0, x1, z0, z1] of [[-1500, -430, -1700, 1400], [430, 1500, -1700, 1400], [-430, 430, -1700, -560], [-1500, -360, 1300, 1600], [360, 1500, 1300, 1600]]) place(x0, x1, z0, z1, 19, 1.9);
  const dGeo = new THREE.IcosahedronGeometry(1, 0); dGeo.scale(1, .85, 1); dGeo.translate(0, 1.15, 0);
  const cGeo = new THREE.ConeGeometry(1, 1, 7); cGeo.translate(0, .5, 0);
  const D = T.filter(t => !t.conifer), C = T.filter(t => t.conifer);
  const dm = patch(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85, flatShading: true }), { snow: .55 });
  const cm = patch(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85, flatShading: true }), { snow: .8 });
  const dI = new THREE.InstancedMesh(dGeo, dm, D.length), cI = new THREE.InstancedMesh(cGeo, cm, C.length);
  for (const I of [dI, cI]) { I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; scene.add(I); }
  const SUM = ['#4f9a33', '#5aa83b', '#3f8a2c', '#6db042', '#47912f'].map(c => new THREE.Color(c));
  const AUT = ['#e0742a', '#d4462a', '#f0b23a', '#c8622a', '#9a8a2a'].map(c => new THREE.Color(c));
  const BARE = new THREE.Color('#8a7a6a'), CON = ['#2f5a2e', '#3a6634', '#28502a'].map(c => new THREE.Color(c));
  D.forEach((t, i) => { t.sc = SUM[Math.floor(t.seed * 5)]; t.ac = AUT[Math.floor(t.seed * 977) % 5]; });
  C.forEach((t, i) => { t.cc = CON[Math.floor(t.seed * 3)]; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sv = new THREE.Vector3(), c = new THREE.Color();
  let lastKey = '';
  function update(t, season = { aut: 0, bare: 0 }) {   // the story keeps one summer: aut/bare stay 0 (snow is a shader dusting)
    const key = Math.round(t * 48) + ':' + season.aut.toFixed(2) + season.bare.toFixed(2); if (key === lastKey) return; lastKey = key;
    D.forEach((tr, i) => {
      const k = tr.clear <= t ? Math.max(0, 1 - (t - tr.clear) / .12) : 1, s = tr.s * k, crown = 1 - season.bare * .45;
      v.set(tr.x, tr.y - .3, tr.z); sv.set(3.4 * s * crown, 4.2 * s * (1 - season.bare * .3), 3.4 * s * crown); q.setFromAxisAngle(UP, tr.seed * 6.28);
      m4.compose(v, q, sv); dI.setMatrixAt(i, m4);
      c.copy(tr.sc).lerp(tr.ac, season.aut * (.6 + .4 * tr.seed)).lerp(BARE, season.bare); dI.setColorAt(i, c);
    });
    C.forEach((tr, i) => {
      const k = tr.clear <= t ? Math.max(0, 1 - (t - tr.clear) / .12) : 1, s = tr.s * k;
      v.set(tr.x, tr.y - .3, tr.z); sv.set(2.8 * s, 12 * s, 2.8 * s); q.identity();
      m4.compose(v, q, sv); cI.setMatrixAt(i, m4); cI.setColorAt(i, tr.cc);
    });
    dI.instanceMatrix.needsUpdate = cI.instanceMatrix.needsUpdate = true; dI.instanceColor.needsUpdate = cI.instanceColor.needsUpdate = true;
  }
  return { update, count: T.length };
}
const UP = new THREE.Vector3(0, 1, 0);

// ------------------------------------------------------------------ houses (instanced walls + roofs), appearing on their build time
export function buildHouses(scene) {
  const wg = new GB(); wg.box(-5, 5, 0, 5.2, -4, 4, '#ffffff', '#ffffff');
  for (const zz of [4.02, -4.02]) for (const xx of [-3, 0, 3]) { const s = zz > 0 ? 1 : -1; wg.quad([xx - .7, 1.6, zz], [xx + .7, 1.6, zz], [xx + .7, 3.2, zz], [xx - .7, 3.2, zz].map((v, k) => v), [0, 0, s], '#3a4a5a'); }
  const rg = new GB(); rg.gable(-5.6, 5.6, -4.6, 4.6, 5.2, 3.2, '#ffffff', '#ffffff', true);
  const wGeo = wg.build(), rGeo = rg.build();
  const wm = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { snow: .0 });
  const rm = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), { snow: 1 });
  const N = LOTS.length, wI = new THREE.InstancedMesh(wGeo, wm, N), rI = new THREE.InstancedMesh(rGeo, rm, N);
  for (const I of [wI, rI]) { I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; scene.add(I); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sv = new THREE.Vector3();
  LOTS.forEach((l, i) => { wI.setColorAt(i, new THREE.Color(l.col)); rI.setColorAt(i, new THREE.Color(l.roof)); });
  function update(t, o = {}) {
    LOTS.forEach((l, i) => {
      const a = t >= l.built ? seg(t, l.built, l.built + .22) : 0, pop = a <= 0 ? 0 : a < 1 ? Math.sin(a * Math.PI * .5) * (1 + .12 * Math.sin(a * Math.PI)) : 1;
      const sc = (l.type === 2 ? 1.15 : 1) * (pop > 0 ? 1 : 0);
      v.set(l.x, H(l.x, l.z) - .2, l.z); q.setFromAxisAngle(UP, -l.yaw); sv.set(sc * (l.type === 1 ? 1.2 : 1), Math.max(.001, pop) * sc, sc);
      m4.compose(v, q, sv); wI.setMatrixAt(i, m4); rI.setMatrixAt(i, m4);
    });
    wI.instanceMatrix.needsUpdate = rI.instanceMatrix.needsUpdate = true;
  }
  return { update };
}

// ------------------------------------------------------------------ sign textures
export function signTex(lines, o = {}) {
  const W = o.w || 1024, Hh = o.h || 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d');
  g.fillStyle = o.bg || '#f7f4ec'; g.fillRect(0, 0, W, Hh);
  if (o.border !== false) { g.strokeStyle = o.fg || '#1d2a36'; g.lineWidth = W * .02; g.strokeRect(W * .03, Hh * .05, W * .94, Hh * .9); }
  g.fillStyle = o.fg || '#1d2a36'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((ln, i) => { let size = (ln.size || o.size || .26) * Hh; g.font = `${ln.w || 800} ${size}px Overpass`; g.letterSpacing = (ln.track ?? 2) + 'px'; const mw = g.measureText(ln.t).width; if (mw > W * .86) { size *= W * .86 / mw; g.font = `${ln.w || 800} ${size}px Overpass`; } g.fillStyle = ln.col || o.fg || '#1d2a36'; g.fillText(ln.t, W / 2, Hh * ((i + .5) / n * (o.span || .8) + (1 - (o.span || .8)) / 2)); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
export function signBoard(scene, x, z, yaw, w, h, tex, o = {}) {   // a board on two posts, facing direction yaw (radians, 0 = facing +z)
  const g = new THREE.Group(), y0 = H(x, z) + (o.lift ?? 1.2);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.glow ?? .18 }));
  face.position.set(0, y0 + h / 2, .06); g.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + .3, h + .3, .1), new THREE.MeshStandardMaterial({ color: o.frame || '#2a2f36', roughness: .7 })); back.position.set(0, y0 + h / 2, 0); back.castShadow = true; g.add(back);
  if (o.posts !== false) for (const px of [-w * .35, w * .35]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.25, y0 - H(x, z) + h / 2, .25), new THREE.MeshStandardMaterial({ color: '#5a4a3a' })); p.position.set(px, H(x, z) + (y0 - H(x, z) + h / 2) / 2, -.1); p.castShadow = true; g.add(p); }
  g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g); return { g, face };
}
