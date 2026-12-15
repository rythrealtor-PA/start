// "Can You Airbnb Any House?" — Whiteboard Explainer, vertical 1080x1920. One board, ten regions, the camera travels.
// Black marker for everything; green = allowed / good; red = not allowed / warning. No hands: markers float.
// Every visual beat hangs off a spoken word (timeline.json: ElevenLabs character timings).
import * as W from './engine/wb.js';
import { clamp, lerp, TAU, mulberry } from '/core/lib.js';

const INK = { black: '#23262c', green: '#2e8b57', red: '#c8363a', grey: '#23262c' };
export const END = 75.2;
const SW = 1080, SH = 1920;
// region centres (world). The camera for a region sits 220 below its centre, so the content box (±480) lands between
// screen y≈260 (top of the safe area) and y≈1220 (above the captions).
const RG = { r1: [600, 1100], r2a: [1800, 1100], r2b: [3000, 1100], r3: [3000, 3300], r4: [1800, 3300], r5: [600, 3300],
  r6: [600, 5500], r7: [1800, 5500], r8: [3000, 5500], r9: [1800, 7700] };
const CAMY = 220;

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const TLJ = await (await fetch('timeline.json')).json(), VO = TLJ.starts, WORDS = TLJ.words;
  const logo = new Image(); logo.src = 'assets/ashwood_logo_src.jpg'; await logo.decode();
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const at = (id, w, k = 0, which = 1) => {
    let n = 0; for (const x of WORDS[id]) if (norm(x[0]).startsWith(norm(w)) && n++ === k) return VO[id] + x[which];
    throw new Error(`word ${w} not in ${id}`);
  };
  const aS = (id, w, k = 0) => at(id, w, k, 1), aE = (id, w, k = 0) => at(id, w, k, 2);

  const tl = new W.Timeline();
  const K = new W.Pen('black', INK.black, { park: [1250, 1560] });
  const K2 = new W.Pen('black2', INK.black, { park: [1250, 1200] });
  const G = new W.Pen('green', INK.green, { park: [1300, 1380] });
  const R = new W.Pen('red', INK.red, { park: [1220, 1760] });
  const PENS = [K, K2, G, R];
  const NOPEN = new W.Pen('none', INK.black);
  const TXT = [];                                      // board text blocks for the reading check

  // ───────── helpers
  const flat = a => (Array.isArray(a) ? a.flatMap(flat) : [a]);
  const place = (shapes, dx, dy) => { for (const s of flat(shapes)) { for (let i = 0; i < s.pts.length; i += 2) { s.pts[i] += dx; s.pts[i + 1] += dy; } s.box = [s.box[0] + dx, s.box[1] + dy, s.box[2] + dx, s.box[3] + dy]; } return shapes; };
  const inR = (r, shapes) => place(shapes, RG[r][0], RG[r][1]);
  const bbox = shapes => { const L = flat(shapes); return [Math.min(...L.map(s => s.box[0])), Math.min(...L.map(s => s.box[1])), Math.max(...L.map(s => s.box[2])), Math.max(...L.map(s => s.box[3]))]; };
  const dot = (x, y, w = 13) => new W.Stroke([x, y, x + 1.2, y + .6], { w, jitter: 0 });
  const draw = (pen, shapes, t0, by, o = {}) => tl.draw(pen, flat(shapes), t0, { by, ...o });
  const appear = (shapes, t, color = INK.black, dur = .08) => {          // a quick pop (no pen): confetti, a speech bubble
    for (const s of flat(shapes)) { s.color = s.color || color; s.t0 = t; s.t1 = t + dur; s.pen = NOPEN; s.epoch = tl.erasers.length; tl.strokes.push(s); }
  };
  // handwritten line fitted to a width, written by pen between t0 and by; registered for the reading check
  const write = (pen, r, str, lx, ly, t0, by, o = {}) => {
    let h = o.h ?? 84; const tw = W.text(str, 0, 0, { h }).width, maxW = o.maxW ?? 900; if (tw > maxW) h *= maxW / tw;
    const sh = W.text(str, RG[r][0] + lx, RG[r][1] + ly, { h, align: o.align ?? 'center', color: o.color, w: o.w });
    if (o.over) o.over.push(...sh);
    draw(pen, sh, t0, by); if (!o.noCheck) TXT.push({ id: r + ':' + str, text: str, box: bbox(sh), t: by }); return sh;
  };
  // split a polyline into the parts outside a rectangle [x0,y0,x1,y1] (a held letter or book hides the body behind it)
  const outside = (pts, rc) => {
    const out = []; let cur = [];
    const fine = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6)); for (let k = 0; k < n; k++) fine.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); }
    fine.push(pts[pts.length - 1]);
    for (const p of fine) { const hid = rc && p[0] > rc[0] && p[0] < rc[2] && p[1] > rc[1] && p[1] < rc[3]; if (hid) { if (cur.length > 2) out.push(cur); cur = []; } else cur.push(p); }
    if (cur.length > 2) out.push(cur); return out;
  };
  const rrPts = (x, y, w, h, r) => { const p = []; const sg = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    sg(x + w - r, y + r, -Math.PI / 2); sg(x + w - r, y + h - r, 0); sg(x + r, y + h - r, Math.PI / 2); sg(x + r, y + r, Math.PI); p.push(p[0]); return p; };
  // a simple cartoon person: round head, dot eyes. Feet centre (x,y), scale s. Returns {head, face, body, arms, legs, props}
  function person(x, y, s, o = {}) {
    const P = { head: [], face: [], body: [], arms: [], legs: [], props: [], extra: [] }, hy = y - 300 * s, HR = 52 * s, w = Math.max(6, 8 * s);
    P.head.push(W.circle(x, hy, HR, { w }));
    if (o.cap) { P.head.push(W.arc(x, hy - 8 * s, HR + 4 * s, Math.PI * 1.05, Math.PI * 1.95, { w })); P.head.push(W.line(x - 10 * s, hy - 22 * s, x + 82 * s, hy - 22 * s, { w })); }
    P.face.push(dot(x - 18 * s, hy - 8 * s, 12 * s + 3), dot(x + 18 * s, hy - 8 * s, 12 * s + 3));
    const m = o.mood ?? 'smile';
    if (m === 'smile') P.face.push(W.arc(x, hy + 6 * s, 22 * s, Math.PI * .18, Math.PI * .82, { w }));
    else if (m === 'big') { P.face.push(W.arc(x, hy + 6 * s, 27 * s, Math.PI * .02, Math.PI * .98, { w }), W.line(x - 27 * s, hy + 7 * s, x + 27 * s, hy + 7 * s, { w, bow: 0 })); }
    else if (m === 'neutral') P.face.push(W.line(x - 14 * s, hy + 22 * s, x + 14 * s, hy + 22 * s, { w }));
    const T = [x - 48 * s, y - 240 * s, 96 * s, 135 * s], occ = o.occ || null;
    if (o.suit) {
      for (const part of outside(rrPts(T[0], T[1], T[2], T[3], 24 * s), occ)) P.body.push(W.poly(part, { w }));
      P.body.push(W.poly([[x - 22 * s, y - 238 * s], [x, y - 190 * s], [x + 22 * s, y - 238 * s]], { w }));
      P.body.push(W.poly([[x, y - 205 * s], [x - 9 * s, y - 180 * s], [x, y - 140 * s], [x + 9 * s, y - 180 * s], [x, y - 205 * s]], { w: w * .9 }));
    } else for (const part of outside(rrPts(T[0], T[1], T[2], T[3], 26 * s), occ)) P.body.push(W.poly(part, { w }));
    const hip = y - 106 * s;
    if (o.legs === 'jump') {
      P.legs.push(W.poly([[x - 22 * s, hip], [x - 55 * s, y - 55 * s], [x - 28 * s, y - 15 * s]], { w }), W.poly([[x + 22 * s, hip], [x + 55 * s, y - 55 * s], [x + 28 * s, y - 15 * s]], { w }));
    } else if (o.legs === 'walkA' || o.legs === 'walkB') {
      const k = o.legs === 'walkA' ? 1 : .25;
      P.legs.push(W.poly([[x - 14 * s, hip], [x - 48 * s * k, y], [x - 48 * s * k - 22 * s, y]], { w }), W.poly([[x + 14 * s, hip], [x + 48 * s * k, y], [x + 48 * s * k - 22 * s, y]], { w }));
    } else {
      P.legs.push(W.poly([[x - 22 * s, hip], [x - 28 * s, y - 4 * s], [x - 50 * s, y]], { w }), W.poly([[x + 22 * s, hip], [x + 28 * s, y - 4 * s], [x + 50 * s, y]], { w }));
    }
    const shL = [x - 46 * s, y - 225 * s], shR = [x + 46 * s, y - 225 * s], arm = (a, b) => P.arms.push(W.poly([a, b], { w }));
    const hand = (hx, hy2) => P.arms.push(W.circle(hx, hy2, 11 * s, { w: w * .85, lap: .1 }));
    if (o.arms === 'up') { arm(shL, [x - 100 * s, y - 410 * s]); arm(shR, [x + 100 * s, y - 410 * s]); hand(x - 104 * s, y - 422 * s); hand(x + 104 * s, y - 422 * s); }
    else if (o.arms === 'phone') { arm(shL, [x - 72 * s, y - 118 * s]); arm(shR, [x + 98 * s, y - 380 * s]); hand(x + 100 * s, y - 386 * s);
      P.props.push(W.roundRect(x + 78 * s, y - 478 * s, 52 * s, 92 * s, 9 * s, { w })); P.props.push(W.roundRect(x + 86 * s, y - 466 * s, 36 * s, 62 * s, 4 * s, { w: w * .7 })); }
    else if (o.arms === 'side') { arm([x - 30 * s, y - 175 * s], [x - 82 * s, y - 175 * s]); arm([x + 30 * s, y - 175 * s], [x + 82 * s, y - 175 * s]); hand(x - 86 * s, y - 175 * s); hand(x + 86 * s, y - 175 * s); }
    else if (o.arms === 'key') { arm(shL, [x - 72 * s, y - 118 * s]); arm(shR, [x + 96 * s, y - 352 * s]); hand(x + 98 * s, y - 356 * s);
      P.props.push(W.circle(x + 98 * s, y - 356 * s, 40 * s, { w: w * 1.1 }), W.line(x + 138 * s, y - 356 * s, x + 300 * s, y - 356 * s, { w: w * 1.2 }),
        W.poly([[x + 300 * s, y - 356 * s], [x + 300 * s, y - 318 * s]], { w }), W.poly([[x + 262 * s, y - 356 * s], [x + 262 * s, y - 326 * s]], { w })); }
    else if (o.arms === 'clip') { arm(shL, [x - 72 * s, y - 118 * s]); arm([x + 30 * s, y - 200 * s], [x + 66 * s, y - 160 * s]); hand(x + 70 * s, y - 160 * s); }
    else if (o.arms !== 'none') { arm(shL, [x - 70 * s, y - 120 * s]); arm(shR, [x + 70 * s, y - 120 * s]); }
    return P;
  }
  const tinyHouse = (cx, by, s = 1, o = {}) => [W.rect(cx - 36 * s, by - 52 * s, 72 * s, 52 * s, { w: o.w ?? 6, over: 3 }), W.poly([[cx - 46 * s, by - 50 * s], [cx, by - 92 * s], [cx + 46 * s, by - 50 * s]], { w: o.w ?? 6 }), W.poly([[cx - 10 * s, by], [cx - 10 * s, by - 26 * s], [cx + 10 * s, by - 26 * s], [cx + 10 * s, by]], { w: (o.w ?? 6) * .8 })];
  const checkMark = (cx, cy, r, o = {}) => W.poly([[cx - r * .8, cy], [cx - r * .25, cy + r * .6], [cx + r * .9, cy - r * .7]], { w: o.w ?? 13, ...o });
  const xMark = (cx, cy, r, o = {}) => [W.line(cx - r, cy - r, cx + r, cy + r, { w: o.w ?? 14, ...o }), W.line(cx + r, cy - r, cx - r, cy + r, { w: o.w ?? 14, ...o })];
  const burst = (cx, cy, r, n = 8) => { const out = []; for (let i = 0; i < n; i++) { const a = i * TAU / n - .3; out.push(W.line(cx + Math.cos(a) * r * .45, cy + Math.sin(a) * r * .45, cx + Math.cos(a) * r, cy + Math.sin(a) * r, { w: 8, bow: 0 })); } return out; };
  const confettiAround = (cx, cy, r0, r1, n, seed, box) => { const Rr = mulberry(seed), out = [];
    for (let i = 0; i < n; i++) { const a = Rr() * TAU, d = lerp(r0, r1, Rr()); let x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (box) { x = clamp(x, box[0], box[2]); y = clamp(y, box[1], box[3]); }
      if (i % 3 === 0) out.push(W.circle(x, y, 8, { w: 6, lap: .1 })); else { const b = Rr() * TAU; out.push(W.line(x - Math.cos(b) * 13, y - Math.sin(b) * 13, x + Math.cos(b) * 13, y + Math.sin(b) * 13, { w: 8, bow: 0 })); } }
    return out; };

  // ───────── ghosts: faint residue of old lessons
  const ghosts = [], gR = mulberry(77);
  for (let i = 0; i < 40; i++) { const x = gR() * 3400 + 100, y = gR() * 8600 + 100, k = gR(), o = { w: 11, alpha: .05 + gR() * .04, color: '#9aa0a8' };
    if (k < .3) ghosts.push(...W.text(['lot 7', 'TUE', '3 bd', 'tax?', '$$', 'ok!', 'm²', 'SOLD'][i % 8], x, y, { h: 50 + gR() * 30, ...o }));
    else if (k < .6) ghosts.push(W.circle(x, y, 40 + gR() * 90, o)); else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 400, y + (gR() - .5) * 240, o));
    else ghosts.push(W.line(x, y, x + 160 + gR() * 380, y + (gR() - .5) * 60, o)); }

  // ═════════ R1 · Can you Airbnb any house? (a1)
  write(K, 'r1', 'AIRBNB?', 0, -370, VO.a1 + .05, aE('a1', 'Airbnb') + .05, { h: 96 });
  write(K, 'r1', 'ANY HOUSE?', 0, -250, aS('a1', 'any') - .05, aE('a1', 'house') + .15, { h: 96 });
  const cabin = inR('r1', [
    W.line(-400, 300, 250, 300, { w: 8 }), W.rect(-330, 60, 280, 240, { w: 9 }),
    W.line(-362, 66, -190, -112, { w: 9 }), W.line(-190, -112, -18, 66, { w: 9 }),
    W.poly([[-112, -31], [-112, -96], [-70, -96], [-70, 12]], { w: 8 }),
    W.poly([[-270, 300], [-270, 182], [-208, 182], [-208, 300]], { w: 8 }), dot(-222, 246, 14),
    W.rect(-160, 120, 74, 70, { w: 7, over: 4 }), W.line(-123, 122, -123, 188, { w: 6 }), W.line(-158, 155, -88, 155, { w: 6 }),
    W.line(90, 300, 90, 152, { w: 9 }), W.roundRect(8, 62, 164, 92, 10, { w: 8 }),
  ]);
  draw(K, cabin, aE('a1', 'house') + .2, aE('a1', 'Poconos') - .05);
  const bigX = inR('r1', xMark(338, 176, 112, { w: 18 }));
  draw(R, bigX, aS('a1', 'No') - .02, aS('a1', 'No') + .36);

  // ═════════ R2A · first booking (a2a)
  const p2 = person(-250, 330, 1, { mood: 'big', arms: 'phone' });
  draw(K2, inR('r2a', [p2.head, p2.face, p2.body, p2.legs, p2.arms, p2.props]), VO.a2a + .05, aE('a2a', 'cabin') + .1);
  const cabin2 = inR('r2a', [W.line(-420, 330, 430, 330, { w: 8 }), W.rect(80, 120, 260, 210, { w: 9 }),
    W.line(50, 126, 210, -32, { w: 9 }), W.line(210, -32, 370, 126, { w: 9 }), W.poly([[270, 27], [270, -40], [306, -40], [306, 63]], { w: 8 }),
    W.poly([[120, 330], [120, 220], [178, 220], [178, 330]], { w: 8 }), dot(166, 280, 14),
    W.rect(230, 170, 70, 64, { w: 7, over: 4 }), W.line(265, 172, 265, 232, { w: 6 }), W.line(232, 202, 298, 202, { w: 6 })]);
  draw(K, cabin2, aS('a2a', 'cute') - .25, aE('a2a', 'cabin') + .3);
  const tb = W.text('1ST BOOKING', 0, 0, { h: 84 }).width, gx = -(25 + 110) / 2, px0 = gx + tb / 2 + 25;
  write(K, 'r2a', '1ST BOOKING', gx, -380, aS('a2a', 'get'), aS('a2a', 'booking') + .02, { h: 84 });
  const pop1 = inR('r2a', [W.poly([[px0, -362], [px0 + 60, -470], [px0 + 100, -400], [px0, -362]], { w: 7 })]);
  draw(K2, pop1, aS('a2a', 'first') - .1, aS('a2a', 'booking') - .05);
  const spark1 = inR('r2a', [W.line(px0 + 82, -470, px0 + 102, -505, { w: 8 }), W.line(px0 + 110, -455, px0 + 148, -470, { w: 8 }), dot(px0 + 125, -500, 14), dot(px0 + 70, -500, 12)]);
  appear(spark1, aS('a2a', 'booking') + .02, INK.green);
  const conf2 = inR('r2a', confettiAround(-125, -110, 70, 210, 16, 21, [-460, -250, 30, 120]));
  conf2.forEach((s, i) => appear(s, aS('a2a', 'booking') + .02 + i * .045, INK.green));

  // ═════════ R2B · a letter from the township (a2b)
  const LET = [-130, 92, 50, 232];                   // the open letter held in front of the body (local)
  const p3 = person(-40, 330, 1, { mood: 'smile', arms: 'side', occ: LET });
  draw(K, inR('r2b', [p3.head, p3.face, p3.body, p3.legs]), VO.a2b - .35, aS('a2b', 'letter') - .05);
  // the envelope: drawn at its landing spot, flies in from the right (moves as a group)
  const envT0 = aS('a2b', 'letter') - .1, envT1 = envT0 + .55;
  const env = inR('r2b', [W.rect(140, 240, 170, 92, { w: 8, over: 4 }), W.poly([[140, 240], [225, 175], [310, 240]], { w: 8 }), W.poly([[140, 240], [225, 290], [310, 240]], { w: 6 })]);
  appear(env, envT0, INK.black, .02);
  for (const s of flat(env)) s.move = t => { const u = clamp((t - envT0) / (envT1 - envT0)), e = 1 - (1 - u) ** 3; return [(1 - e) * 760, -(1 - e) * 520 + Math.sin(Math.PI * u) * -90]; };
  const letter = inR('r2b', [W.rect(LET[0], LET[1], LET[2] - LET[0], LET[3] - LET[1], { w: 8, over: 4 }), ...[0, 1, 2, 3].map(i => W.line(LET[0] + 22, LET[1] + 32 + i * 30, LET[2] - 22 - (i === 3 ? 60 : 0), LET[1] + 32 + i * 30, { w: 5, alpha: .55 })), p3.arms]);
  draw(K2, letter, envT1 - .05, envT1 + .5);
  const tw2 = W.text('TOWNSHIP', 0, 0, { h: 90 }).width, gx2 = -(25 + 84) / 2, ic = gx2 + tw2 / 2 + 25 + 42;
  write(K, 'r2b', 'TOWNSHIP', gx2, -380, aS('a2b', 'letter') - .05, aS('a2b', 'township') + .05, { h: 90 });
  const grim = inR('r2b', [W.circle(ic, -410, 40, { w: 7 }), dot(ic - 14, -420, 11), dot(ic + 14, -420, 11), W.rect(ic - 20, -400, 40, 18, { w: 5, over: 2 }), W.line(ic - 10, -400, ic - 10, -382, { w: 4 }), W.line(ic, -400, ic, -382, { w: 4 }), W.line(ic + 10, -400, ic + 10, -382, { w: 4 })]);
  draw(K2, grim, aE('a2b', 'township') - .15, aE('a2b', 'township') + .3);
  // the face changes: the eraser wipes the smile, the pen draws a worried mouth, brows and a sweat drop
  const fx = RG.r2b[0] - 40, fy = RG.r2b[1] + 330 - 300;
  const er0 = aE('a2b', 'township') + .35;
  tl.erase([[fx - 34, fy + 18], [fx + 34, fy + 18], [fx - 34, fy + 26], [fx + 34, fy + 26]], er0, .38, { width: 34, strength: .96 });
  const worried = [W.curve([[fx - 22, fy + 26], [fx - 9, fy + 18], [fx + 4, fy + 27], [fx + 20, fy + 19]], { w: 7 }),
    W.line(fx - 30, fy - 26, fx - 10, fy - 34, { w: 6 }), W.line(fx + 30, fy - 26, fx + 10, fy - 34, { w: 6 }),
    W.poly([[fx + 74, fy - 58], [fx + 63, fy - 32], [fx + 70, fy - 22], [fx + 82, fy - 24], [fx + 85, fy - 36], [fx + 74, fy - 58]], { w: 6, smooth: 2 })];
  draw(K, worried, er0 + .42, er0 + 1.0);
  write(R, 'r2b', 'NO PERMIT = FINE', 0, -250, aS('a2c', 'That') - .1, aE('a2c', 'fined') + .05, { h: 66, color: INK.red });
  write(R, 'r2b', 'EVERY DAY', 0, -158, aS('a2c', 'every') - .05, aE('a2c', 'day') + .2, { h: 56, color: INK.red });

  // ═════════ R3 · township and zoning (a3)
  write(K, 'r3', '1. TOWNSHIP', 0, -380, VO.a3 + .05, aE('a3', 'township') + .05, { h: 84 });
  write(K, 'r3', '& ZONING', 0, -270, aS('a3', 'and') - .05, aE('a3', 'zoning') + .1, { h: 84 });
  const map = inR('r3', [W.rect(-300, -170, 600, 600, { w: 10 }), W.line(0, -170, 0, 430, { w: 8 }), W.line(-300, 130, 300, 130, { w: 8 })]);
  const Q = [[-150, -20], [150, -20], [-150, 280], [150, 280]];
  const houses = inR('r3', Q.map(([qx, qy]) => tinyHouse(qx - 30, qy + 40, 1.05)));
  draw(K, [map, houses], aS('a3', 'Each') - .1, aE('a3', 'rules') - .1);
  const mk = [[0, 'chk', aS('a3', 'own')], [3, 'chk', aS('a3', 'rules') + .25], [1, 'x', aS('a3', 'don')], [2, 'x', aS('a3', 'rentals')]];
  for (const [qi, kind, t0] of mk) { const [qx, qy] = Q[qi], cx = qx + 78, cy = qy + 70;
    if (kind === 'chk') draw(G, inR('r3', [checkMark(cx, cy, 46)]), t0, t0 + .32); else draw(R, inR('r3', xMark(cx, cy, 34, { w: 13 })), t0, t0 + .32); }

  // ═════════ R4 · the township says yes… then the HOA rules (a4)
  const p4 = person(-220, 300, .9, { mood: 'big', arms: 'up', legs: 'jump' });
  const jumper = inR('r4', [p4.head, p4.face, p4.body, p4.legs, p4.arms, W.arc(-245, 312, 22, Math.PI * 1.1, Math.PI * 1.6, { w: 5 }), W.arc(-195, 312, 22, Math.PI * 1.4, Math.PI * 1.9, { w: 5 })]);
  draw(K, jumper, VO.a4 + .05, aE('a4', 'yes') + .1);
  const jump0 = aS('a4', 'celebrate') - .1, jump1 = aS('a4', 'Then') + .2;
  for (const s of flat(jumper)) s.move = t => [0, t > jump0 && t < jump1 ? -Math.abs(Math.sin((t - jump0) * Math.PI * 2.4)) * 40 : 0];
  const conf4 = inR('r4', confettiAround(-220, -80, 90, 230, 14, 44, [-470, -250, 20, 200]));
  conf4.forEach((s, i) => appear(s, aS('a4', 'celebrate') + i * .04, INK.green));
  // title: (green burst) → HOA RULES (red book)
  const t4 = W.text('HOA RULES', 0, 0, { h: 72 }).width, x0 = -(70 + 26 + 90 + 26 + t4 + 26 + 70) / 2;
  draw(G, inR('r4', burst(x0 + 35, -395, 38)), aS('a4', 'celebrate'), aE('a4', 'celebrate') - .1);
  draw(K2, inR('r4', W.arrow(x0 + 96, -395, x0 + 186, -395, { w: 8, head: 24 })), aE('a4', 'celebrate') - .1, aE('a4', 'celebrate') + .25);
  const hoaTxt = W.text('HOA RULES', RG.r4[0] + x0 + 212, RG.r4[1] - 370, { h: 72 });
  draw(K, hoaTxt, aS('a4', 'HOA') - .1, aE('a4', 'rules') - .1); TXT.push({ id: 'r4:HOA RULES', text: 'HOA RULES', box: bbox(hoaTxt), t: aE('a4', 'rules') - .1 });
  const bx = x0 + 212 + t4 + 26;
  draw(R, inR('r4', [W.rect(bx, -428, 54, 66, { w: 8, over: 3 }), W.line(bx + 10, -428, bx + 10, -362, { w: 6 })]), aE('a4', 'rules') - .1, aE('a4', 'rules') + .25);
  // the neighbour walks in from the right holding a very thick book (red cover)
  const NB = [130, 135, 330, 195];                     // the book block (local), hides the body behind it
  const p5 = person(230, 330, .95, { mood: 'smile', arms: 'none', occ: NB, legs: 'walkA' }), p5b = person(230, 330, .95, { mood: 'smile', arms: 'none', legs: 'walkB' });
  const book = [W.rect(NB[0], NB[1], NB[2] - NB[0], NB[3] - NB[1], { w: 9, over: 3 }), W.poly([[NB[0], NB[1]], [NB[0] + 22, NB[1] - 18], [NB[2] + 22, NB[1] - 18], [NB[2], NB[1]]], { w: 7 }), W.poly([[NB[2], NB[3]], [NB[2] + 22, NB[3] - 18], [NB[2] + 22, NB[1] - 18]], { w: 7 })];
  const pages = [0, 1, 2, 3].map(i => W.line(NB[0] + 8, NB[1] + 14 + i * 12, NB[2] - 8, NB[1] + 14 + i * 12, { w: 3.5, alpha: .5 }));
  const hands5 = [W.circle(NB[0] - 4, NB[1] + 30, 11, { w: 6, lap: .1 }), W.circle(NB[2] + 4, NB[1] + 34, 11, { w: 6, lap: .1 }), W.line(230 - 44, 330 - 222 * .95, NB[0] - 4, NB[1] + 20, { w: 7 }), W.line(230 + 44, 330 - 222 * .95, NB[2] + 6, NB[1] + 22, { w: 7 })];
  const walkT0 = aS('a4', 'neighbor') - .35, walkT1 = walkT0 + 1.15;
  const nbA = inR('r4', [p5.head, p5.face, p5.body, p5.legs, hands5, pages]), nbBook = inR('r4', book), legsB = inR('r4', p5b.legs);
  appear(nbA, walkT0, INK.black, .02); appear(nbBook, walkT0, INK.red, .02); appear(legsB, walkT0, INK.black, .02);
  const walkMove = t => { const u = clamp((t - walkT0) / (walkT1 - walkT0)); return [(1 - u) * 640, u < 1 ? -Math.abs(Math.sin(u * Math.PI * 5)) * 10 : 0]; };
  const stepB = t => t < walkT1 && Math.floor((t - walkT0) * 5) % 2 === 1;
  for (const s of flat([nbA, nbBook, legsB])) s.move = walkMove;
  const legA = new Set(flat(p5.legs)), legBset = new Set(flat(legsB));
  for (const s of legA) s.hide = t => stepB(t); for (const s of legBset) s.hide = t => !stepB(t);

  // ═════════ R5 · the HOA (a5)
  write(K, 'r5', '2. HOA', 0, -370, aS('a5', 'Number') + .1, aE('a5', 'HOA') + .05, { h: 100 });
  const pageL = W.poly([[0, -150], [-160, -175], [-380, -150], [-380, 270], [-160, 250], [0, 290]], { w: 9, smooth: 2 }), pageR = W.poly([[0, -150], [160, -175], [380, -150], [380, 270], [160, 250], [0, 290]], { w: 9, smooth: 2 });
  const cover = W.poly([[-395, 275], [-395, 292], [-160, 272], [0, 314], [160, 272], [395, 292], [395, 275]], { w: 7, smooth: 1 });
  const lineR = mulberry(55), txtLines = [];
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const y = -105 + i * 40; if (side === 1 && i === 4) continue;
    const xa = side < 0 ? -350 : 40, len = 210 + lineR() * 90; txtLines.push(W.line(xa, y, xa + len, y, { w: 5, alpha: .45 })); }
  const rule = W.line(40, 55, 330, 55, { w: 6, alpha: .8 });
  draw(K, inR('r5', [pageL, pageR, W.line(0, -150, 0, 290, { w: 8 }), cover]), aS('a5', 'Your') - .1, aE('a5', 'community') - .1);
  draw(K2, inR('r5', [...txtLines, rule]), aE('a5', 'community') - .25, aS('a5', 'ban') - .05);
  draw(R, inR('r5', [W.line(34, 76, 336, 76, { w: 10, bow: .004 })]), aS('a5', 'ban'), aE('a5', 'rentals') - .1);
  write(K, 'r5', '“No short-term rentals”', 0, 405, aS('a5', 'limit') - .1, aS('a5', 'even') + .45, { h: 58, maxW: 900 });

  // ═════════ R6 · the permit (a6)
  write(K, 'r6', '3. PERMIT', 0, -370, aS('a6', 'Number') + .1, aE('a6', 'permit') + .05, { h: 100 });
  const form = place([W.rect(-470, -70, 230, 310, { w: 8, over: 4 }), W.line(-445, -35, -265, -35, { w: 9 }),
    ...[0, 1, 2].map(i => W.rect(-448, 20 + i * 56, 24, 24, { w: 5, over: 2 })), ...[0, 1, 2].map(i => W.line(-410, 34 + i * 56, -268, 34 + i * 56, { w: 5, alpha: .6 })),
    W.line(-445, 205, -330, 205, { w: 5, alpha: .6 }),
    W.poly([[-292, 238], [-204, 140], [-190, 152], [-278, 250], [-292, 238]], { w: 6 }), W.line(-292, 238, -300, 262, { w: 6 })], 20, -120);
  draw(K, inR('r6', form), aS('a6', 'Some') - .1, aS('a6', 'application') + .3);
  const insp = person(0, 170, .82, { mood: 'smile', arms: 'clip', cap: true, occ: [30, -50, 120, 65] });
  const clip = place([W.rect(40, 70, 90, 115, { w: 7, over: 3 }), W.rect(66, 60, 38, 18, { w: 6, over: 2 }), W.line(54, 108, 116, 108, { w: 4, alpha: .55 }), W.line(54, 132, 116, 132, { w: 4, alpha: .55 }), W.line(54, 156, 100, 156, { w: 4, alpha: .55 })], -10, -120);
  draw(K2, inR('r6', [insp.head, insp.face, insp.body, insp.legs, insp.arms, clip]), aS('a6', 'an', 1) - .35, aS('a6', 'inspection') + .35);
  const det = [W.line(220, -180, 480, -180, { w: 9 }), W.arc(350, -180, 72, 0, Math.PI, { w: 9, ry: 46 }), W.line(330, -148, 370, -148, { w: 5 }),
    W.arc(350, -160, 110, Math.PI * .25, Math.PI * .4, { w: 6 }), W.arc(350, -160, 110, Math.PI * .6, Math.PI * .75, { w: 6 }),
    W.arc(350, -160, 140, Math.PI * .3, Math.PI * .42, { w: 6 }), W.arc(350, -160, 140, Math.PI * .58, Math.PI * .7, { w: 6 })];
  // the names under the drawings, one size for all three
  const LH = Math.min(...['APPLICATION', 'INSPECTION', 'DETECTORS'].map(w => 50 * Math.min(1, 300 / W.text(w, 0, 0, { h: 50 }).width)));
  write(K, 'r6', 'APPLICATION', -330, 262, aS('a6', 'application') + .32, aE('a6', 'application') + .3, { h: LH });
  draw(K, inR('r6', det), aE('a6', 'application') + .35, aS('a6', 'smoke') + .25);
  write(K2, 'r6', 'INSPECTION', 10, 262, aS('a6', 'inspection') + .38, aE('a6', 'inspection') + .1, { h: LH });
  draw(R, inR('r6', [dot(392, -160, 16)]), aS('a6', 'smoke') + .27, aS('a6', 'smoke') + .35);
  write(K2, 'r6', 'SMOKE', 345, 262, aS('a6', 'smoke') - .05, aS('a6', 'detectors') + .05, { h: LH });
  write(K2, 'r6', 'DETECTORS', 345, 330, aS('a6', 'detectors') + .08, aE('a6', 'detectors') + .1, { h: LH });

  // ═════════ R7 · real income records (a7)
  write(K, 'r7', '4. REAL INCOME', 0, -415, aS('a7', 'Number') + .05, aE('a7', 'income') - .05, { h: 70 });
  const cloud = []; { const cx = -235, cy = 30, n = 9; const pts = [];
    for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, bump = Math.abs(Math.sin(a * n / 2)); pts.push([cx + Math.cos(a) * (175 + bump * 26), cy + Math.sin(a) * (115 + bump * 20)]); }
    cloud.push(W.poly(pts, { w: 8, smooth: 1 }), W.circle(cx - 95, cy + 175, 18, { w: 6 }), W.circle(cx - 140, cy + 220, 11, { w: 6 })); }
  draw(K2, inR('r7', cloud), aS('a7', 'if') - .05, aE('a7', 'rental') - .1);
  write(K2, 'r7', 'RECORDS', 0, -318, aS('a7', 'records') - .15, aE('a7', 'records') + .05, { h: 70 });
  const dollars = [-310, -235, -160].map(x => W.text('$', RG.r7[0] + x, RG.r7[1] + 62, { h: 84, align: 'center' }));
  draw(G, dollars, aE('a7', 'rental') - .1, aS('a7', 'real') - .1);
  draw(R, inR('r7', xMark(-235, 35, 165, { w: 18 })), aS('a7', 'Not') - .05, aS('a7', 'Not') + .4);
  write(K2, 'r7', 'Not the dream numbers', 0, -214, aS('a7', 'Not') - .05, aE('a7', 'numbers') + .05, { h: 54, maxW: 860 });
  const papers = []; for (let i = 3; i >= 1; i--) papers.push(W.poly([[80 + i * 14, -40 - i * 14], [380 + i * 14, -40 - i * 14], [380 + i * 14, 250 - i * 14]], { w: 6 }));
  papers.push(W.rect(80, -40, 300, 290, { w: 8, over: 3 }), W.line(120, 200, 340, 200, { w: 6 }), W.line(120, 200, 120, 20, { w: 6 }),
    W.rect(150, 130, 44, 70, { w: 6, over: 1 }), W.rect(215, 90, 44, 110, { w: 6, over: 1 }), W.rect(280, 40, 44, 160, { w: 6, over: 1 }));
  draw(K, inR('r7', papers), aS('a7', 'The', 2) - .2, aE('a7', 'ones') - .05);

  // ═════════ R8 · let your realtor do it (a8)
  write(K, 'r8', 'LET YOUR REALTOR DO IT', 0, -410, aS('a8', 'Let') - .05, aE('a8', 'work') + .05, { h: 60, maxW: 920 });
  const rl = person(0, 130, .62, { mood: 'big', suit: true });
  draw(K2, inR('r8', [rl.head, rl.face, rl.body, rl.legs, rl.arms]), aS('a8', 'Let') - .1, aE('a8', 'realtor') + .2);
  const bld = [W.line(-410, -170, -190, -170, { w: 8 }), W.line(-400, -190, -200, -190, { w: 6 }), ...[-380, -335, -290, -245, -210].map(x => W.line(x, -290, x, -192, { w: 7 })),
    W.line(-405, -292, -195, -292, { w: 7 }), W.poly([[-415, -298], [-300, -352], [-185, -298], [-415, -298]], { w: 8 })];
  const lab = (pen, s, lx, ly, t0, by) => write(pen, 'r8', s, lx, ly, t0, by, { h: 44 });
  draw(K, [inR('r8', W.arrow(-50, -70, -180, -222, { w: 8, head: 26 })), inR('r8', bld)], aS('a8', 'township') - .25, aE('a8', 'township') - .05);
  lab(K, 'TOWNSHIP', -300, -110, aE('a8', 'township') - .1, aE('a8', 'township') + .3);
  const hs = [...tinyHouse(240, -175, 1.0), ...tinyHouse(320, -190, 1.1), ...tinyHouse(405, -175, 1.0)];
  draw(K2, [inR('r8', W.arrow(50, -70, 180, -222, { w: 8, head: 26 })), inR('r8', hs)], aS('a8', 'HOA') - .25, aE('a8', 'HOA') + .05);
  lab(K2, 'HOA', 320, -110, aE('a8', 'HOA') + .02, aE('a8', 'HOA') + .4);
  const ow = person(-20, 470, .58, { mood: 'smile', arms: 'key' });
  draw(K, [inR('r8', W.arrow(0, 150, -10, 236, { w: 8, head: 24 })), inR('r8', [ow.head, ow.face, ow.body, ow.legs, ow.arms, ow.props])], aS('a8', 'and') - .1, aE('a8', 'owner') - .1);
  lab(K2, 'OWNER', 250, 420, aS('a8', 'owner') - .05, aE('a8', 'owner') + .1);

  // ═════════ R9 · comment RENT + the logo card (a9)
  write(K, 'r9', 'COMMENT “RENT”', 0, -400, VO.a9 - .1, aE('a9', 'RENT') - .05, { h: 84 });
  const bub = inR('r9', [W.roundRect(220, -250, 240, 150, 40, { w: 9 }), W.poly([[250, -104], [205, -50], [300, -102]], { w: 8 })]);
  appear(bub, aS('a9', 'RENT') + .05, INK.black, .14);
  const CARD = { x: RG.r9[0] - 90, y: RG.r9[1] + 135, w: 500, h: 690 }, cardT = VO.a9 + .1;

  tl.end();

  // ───────── camera: one key pair per region (arrive, hold), the full board on "Sounds like a lot?"
  const C = r => [RG[r][0], RG[r][1] + CAMY];
  const move = (t0, t1, r) => [[t0, ...C(r), 1, 0, 'io'], [t1, ...C(r), 1, 0, 'l']];
  const camKeys = [[0, ...C('r1'), 1, 0, 'l'],
    [VO.a2a - .35, ...C('r1'), 1, 0, 'l'], [VO.a2a + .2, ...C('r2a'), 1, 0, 'io'],
    [VO.a2b - .45, ...C('r2a'), 1, 0, 'l'], [VO.a2b + .05, ...C('r2b'), 1, 0, 'io'],
    [VO.a3 - .1, ...C('r2b'), 1, 0, 'l'], [VO.a3 + .5, ...C('r3'), 1, 0, 'io'],
    [VO.a4 - .4, ...C('r3'), 1, 0, 'l'], [VO.a4 + .15, ...C('r4'), 1, 0, 'io'],
    [VO.a5 - .25, ...C('r4'), 1, 0, 'l'], [VO.a5 + .3, ...C('r5'), 1, 0, 'io'],
    [VO.a6 - .2, ...C('r5'), 1, 0, 'l'], [VO.a6 + .45, ...C('r6'), 1, 0, 'io'],
    [VO.a7 - .2, ...C('r6'), 1, 0, 'l'], [VO.a7 + .35, ...C('r7'), 1, 0, 'io'],
    [VO.a8 - .2, ...C('r7'), 1, 0, 'l'], [VO.a8 + .5, 1800, 4500, .2, 0, 'io'],
    [aS('a8', 'Let') - .7, 1800, 4500, .2, 0, 'l'], [aS('a8', 'Let') - .05, ...C('r8'), 1, 0, 'io'],
    [VO.a9 - .28, ...C('r8'), 1, 0, 'l'], [VO.a9 + .3, ...C('r9'), 1, 0, 'io'],
    [END, ...C('r9'), 1, 0, 'l']];
  const cam = new W.Camera(camKeys);

  const board = new W.Board(tl, { ghosts, W: 3600, H: 9000 });
  // the Ashwood logo printed on a card, dropped onto the board and held by two magnets
  board.objs.push({ draw: (ctx, t, c) => {
    if (t < cardT) return;
    const u = clamp((t - cardT) / .4), lift = (1 - u) ** 2, sc = 1 + lift * .08;
    W.applyCam(ctx, c); ctx.translate(CARD.x, CARD.y); ctx.scale(sc, sc);
    ctx.save(); ctx.filter = `blur(${10 + lift * 18}px)`; ctx.fillStyle = `rgba(40,40,50,${.28 - lift * .1})`; ctx.fillRect(-CARD.w / 2 + 10 + lift * 30, -CARD.h / 2 + 16 + lift * 40, CARD.w, CARD.h); ctx.restore();
    ctx.fillStyle = '#fbfaf6'; ctx.fillRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h);
    const m = 18; ctx.drawImage(logo, 0, 220, 1116, 1540, -CARD.w / 2 + m, -CARD.h / 2 + m, CARD.w - 2 * m, CARD.h - 2 * m);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (u > .6) for (const mx of [-CARD.w / 2 + 70, CARD.w / 2 - 70]) W.drawPinMagnet(ctx, CARD.x + mx, CARD.y - CARD.h / 2 + 46, c, { size: 96, lift: clamp((.85 - u) / .25), color: INK.red });
  } });
  board.objs.push({ draw: (ctx, t, c) => { for (const e of tl.erasers) W.drawEraser(ctx, e, t, c); } });
  board.objs.push({ draw: (ctx, t, c) => { for (const p of PENS) W.drawMarker(ctx, p, W.penPose(p, t, cam), c, t); } });

  // ───────── captions: clauses from the script's own words, ≤ 34 characters, in the Reels safe area
  const subs = [], FUNC = new Set(['the', 'a', 'an', 'in', 'of', 'to', 'and', 'your', 'with', 'for', 'if', 'some', 'its', 'has', 'before', 'you']);
  for (const id of Object.keys(VO)) {
    const ws = WORDS[id]; let cur = [];
    const emit = ws2 => subs.push({ t0: VO[id] + ws2[0][1] - .05, t1: VO[id] + ws2[ws2.length - 1][2] + .3, text: ws2.map(w => w[0]).join(' ').replace(/\.\.\.$/, '…') });
    const flush = () => { if (cur.length) emit(cur); cur = []; };
    for (const w of ws) {
      const txt = cur.map(x => x[0]).concat(w[0]).join(' ');
      if (cur.length && txt.length > 34) {                // too long: break before the trailing small words ("the", "a", "in"…)
        let k = cur.length; while (k > 1 && FUNC.has(cur[k - 1][0].toLowerCase())) k--;
        emit(cur.slice(0, k)); cur = cur.slice(k);
      }
      cur.push(w); if (/[.,?:]$/.test(w[0]) || /\.\.\.$/.test(w[0])) flush();
    }
    flush();
  }
  for (let i = 0; i < subs.length - 1; i++) subs[i].t1 = Math.min(Math.max(subs[i].t1, subs[i].t0 + 1.2), subs[i + 1].t0 - .04);
  board.overlays.push({ draw: (ctx, t) => {
    const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
    const a = Math.min(1, (t - s.t0) / .1, (s.t1 - t) / .1);
    ctx.font = '54px AD';
    const w = Math.min(1000, ctx.measureText(s.text).width + 72), h = 88, y0 = 1330 - h / 2;
    ctx.globalAlpha = a * .92; ctx.fillStyle = '#fdfcf8'; ctx.shadowColor = 'rgba(30,30,40,.2)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.roundRect(540 - w / 2, y0, w, h, 16); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.globalAlpha = a;
    ctx.fillStyle = INK.green; ctx.fillRect(540 - w / 2 + 24, y0 + h - 13, 38, 4);
    ctx.fillStyle = '#23262c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.text, 540, y0 + h / 2 + 3, 950);
  } });

  // ───────── render with camera motion blur on the fast moves
  const off = new OffscreenCanvas(SW, SH), oc = off.getContext('2d');
  function render(ctx, t) {
    const dt = 1 / 24, a = cam.at(t), b = cam.at(Math.max(0, t - dt));
    const sp = Math.hypot((a.x - b.x) * a.z, (a.y - b.y) * a.z) + Math.abs(Math.log(a.z / b.z)) * 900;
    const N = sp > 14 ? Math.min(12, Math.ceil(sp * .5 / 4)) : 1;
    if (N === 1) { board.render(ctx, t, cam); return; }
    const ov = board.overlays; board.overlays = [];
    for (let i = 0; i < N; i++) { board.render(oc, t - dt * .5 * i / (N - 1), cam); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); }
    ctx.globalAlpha = 1; board.overlays = ov;
    for (const o of ov) { ctx.save(); o.draw(ctx, t); ctx.restore(); }
  }
  // the board text that is fully written and fully in frame at t (for core/render/readcheck.mjs)
  const texts = t => { const c = cam.at(t), out = [];
    for (const b of TXT) { if (t < b.t) continue; const [x0, y0] = W.toScreen(c, b.box[0], b.box[1]), [x1, y1] = W.toScreen(c, b.box[2], b.box[3]);
      if (x1 < 0 || x0 > SW || y1 < 0 || y0 > SH) continue; out.push({ id: b.id, text: b.text, x0, y0, x1, y1, ...(c.z < .5 ? { pass: true } : {}) }); }
    if (t > cardT + .5) { const [x0, y0] = W.toScreen(c, CARD.x - CARD.w / 2, CARD.y - CARD.h / 2), [x1, y1] = W.toScreen(c, CARD.x + CARD.w / 2, CARD.y + CARD.h / 2); out.push({ id: 'logo', text: 'ASHWOOD Real Estate Firm Del - Schierloh 570-534-4404', x0, y0, x1, y1, pass: true }); }
    return out; };
  const ev = [...Object.entries(VO).map(([id, t]) => ({ t, type: 'vo', id })), { t: cardT, type: 'card' }].sort((a, b) => a.t - b.t);
  return { dur: END, render, ev, subs, texts, cam, VO };
}
