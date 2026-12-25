// "What to do before you buy land" — Whiteboard Explainer, vertical 1080x1920, 30 fps, 50 s. Narrator: Dan (ElevenLabs).
// Black marker for everything; a few small parts in green (good), red (bad), blue (water), brown/grey (soil). No music, no SFX.
// Every visual beat hangs off a spoken word (timeline.json: ElevenLabs character timings).
import * as W from './engine/wb.js';
import { clamp, lerp, TAU, mulberry } from './engine/lib.js';

const INK = { black: '#23262c', green: '#2e8b57', red: '#c8363a', blue: '#2a6fc4', brown: '#8a5a36', grey: '#8d939c' };
const SW = 1080, SH = 1920;
// region centres (world). The camera for a region sits 220 below its centre (content box ±480 → screen y 260..1220)
const RG = { r1: [600, 1100], r2: [1800, 1100], r3: [3000, 1100], r4: [3000, 3300], r5: [1800, 3300], r6: [600, 3300], r7: [600, 5500], r8: [1800, 5500], r9: [3000, 5500] };
const CAMY = 220;

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const TLJ = await (await fetch('timeline.json')).json(), VO = { ...TLJ.starts }, WORDS = TLJ.words; let END = TLJ.end;
  const logo = new Image(); logo.src = 'assets/ashwood_logo_src.jpg'; await logo.decode();
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const at = (id, w, k = 0, which = 1) => { let n = 0; for (const x of WORDS[id]) if (norm(x[0]).startsWith(norm(w)) && n++ === k) return VO[id] + x[which]; throw new Error(`word ${w} not in ${id}`); };
  const aS = (id, w, k = 0) => at(id, w, k, 1), aE = (id, w, k = 0) => at(id, w, k, 2);

  const tl = new W.Timeline();
  // ONE marker draws everything (the felt tip takes the colour of the ink); between drawings it rests at the side of the frame
  const M = new W.Pen('marker', INK.black, { park: [1250, 1600] }); M.hold = 10; M.rest = [930, 1215];
  const K = M, tint = c => ({ pen: M, color: c });
  const G = tint(INK.green), R = tint(INK.red), B = tint(INK.blue), N = tint(INK.brown);
  const PENS = [M], NOPEN = new W.Pen('none', INK.black);
  // narration re-timing: a line starts when the previous one has ended AND the marker has finished the previous drawing
  const NOM = { ...VO }, LD = TLJ.dur, IDS = Object.keys(NOM).sort(), LATE = [];
  const penFree = () => M.segs.length ? M.segs[M.segs.length - 1].t1 : 0;
  const cue = (id, gap = .4, penGap = .45) => { const i = IDS.indexOf(id), q = IDS[i - 1]; VO[id] = Math.max(NOM[id], VO[q] + LD[q] + gap, penFree() + penGap); };
  // ───────── helpers
  const flat = a => (Array.isArray(a) ? a.flatMap(flat) : [a]);
  const place = (shapes, dx, dy) => { for (const s of flat(shapes)) { for (let i = 0; i < s.pts.length; i += 2) { s.pts[i] += dx; s.pts[i + 1] += dy; } s.box = [s.box[0] + dx, s.box[1] + dy, s.box[2] + dx, s.box[3] + dy]; } return shapes; };
  const inR = (r, shapes) => place(shapes, RG[r][0], RG[r][1]);
  const dot = (x, y, w = 13) => new W.Stroke([x, y, x + 1.2, y + .6], { w, jitter: 0 });
  const draw = (p, shapes, t0, by, o = {}) => {                        // strictly one drawing at a time
    const pen = p.pen || p, list = flat(shapes);
    if (p.color) for (const x of list) if (!x.color) x.color = p.color;
    const free = pen.segs.length ? pen.segs[pen.segs.length - 1].t1 + .08 : -1;
    if (t0 < free) { const d = free - t0; if (d > .3) LATE.push(`${o.tag || list[0].kind}@${t0.toFixed(2)}+${d.toFixed(2)}`); t0 += d; by += d; }
    const len = list.reduce((a, x) => a + x.len, 0), minDur = len / (o.fast ? 9000 : 3400) + list.length * (o.fast ? .012 : .025);
    if (by - t0 < minDur) by = t0 + minDur;
    return tl.draw(pen, list, t0, { by, ...o });
  };
  const appear = (shapes, t, color = INK.black, dur = .08) => { for (const s of flat(shapes)) { s.color = s.color || color; s.t0 = t; s.t1 = t + dur; s.pen = NOPEN; s.epoch = tl.erasers.length; tl.strokes.push(s); } };
  const write = (pen, r, str, lx, ly, t0, by, o = {}) => { let h = o.h ?? 84; const tw = W.text(str, 0, 0, { h }).width, maxW = o.maxW ?? 900; if (tw > maxW) h *= maxW / tw;
    const sh = W.text(str, RG[r][0] + lx, RG[r][1] + ly, { h, align: o.align ?? 'center', color: o.color, w: o.w }); draw(pen, sh, t0, by); return sh; };
  const xMark = (cx, cy, r, o = {}) => [W.line(cx - r, cy - r, cx + r, cy + r, { w: o.w ?? 14, ...o }), W.line(cx + r, cy - r, cx - r, cy + r, { w: o.w ?? 14, ...o })];
  const checkMark = (cx, cy, r, o = {}) => W.poly([[cx - r * .8, cy], [cx - r * .25, cy + r * .6], [cx + r * .9, cy - r * .7]], { w: o.w ?? 13, ...o });
  const hide = (shapes, fn) => { for (const s of flat(shapes)) s.hide = fn; return shapes; };
  const moveAll = (shapes, fn) => { for (const s of flat(shapes)) s.move = fn; return shapes; };
  // a simple cartoon person: round head, dot eyes. Feet centre (x,y), scale s
  function person(x, y, s, o = {}) {
    const P = { head: [], face: [], mouth: [], body: [], arms: [], legs: [], props: [] }, hy = y - 300 * s, HR = 52 * s, w = Math.max(6, 8 * s);
    P.head.push(W.circle(x, hy, HR, { w }));
    if (o.hair === 'pony') P.head.push(W.curve([[x - 40 * s, hy - 34 * s], [x - 70 * s, hy - 10 * s], [x - 80 * s, hy + 30 * s], [x - 66 * s, hy + 44 * s]], { w }));
    if (o.hair === 'tuft') P.head.push(W.curve([[x - 18 * s, hy - 50 * s], [x - 4 * s, hy - 66 * s], [x + 8 * s, hy - 52 * s], [x + 22 * s, hy - 64 * s]], { w: w * .8 }));
    if (o.cap) { P.head.push(W.arc(x, hy - 8 * s, HR + 4 * s, Math.PI * 1.05, Math.PI * 1.95, { w })); P.head.push(W.line(x - 10 * s, hy - 22 * s, x + 82 * s, hy - 22 * s, { w })); }
    P.face.push(dot(x - 18 * s, hy - 8 * s, 12 * s + 3), dot(x + 18 * s, hy - 8 * s, 12 * s + 3));
    const m = o.mood ?? 'smile';
    if (m === 'smile') P.mouth.push(W.arc(x, hy + 6 * s, 22 * s, Math.PI * .18, Math.PI * .82, { w }));
    else if (m === 'big') P.mouth.push(W.arc(x, hy + 6 * s, 27 * s, Math.PI * .02, Math.PI * .98, { w }), W.line(x - 27 * s, hy + 7 * s, x + 27 * s, hy + 7 * s, { w, bow: 0 }));
    else if (m === 'sad') P.mouth.push(W.arc(x, hy + 40 * s, 20 * s, Math.PI * 1.2, Math.PI * 1.8, { w }));
    if (o.dress) P.body.push(W.poly([[x - 40 * s, y - 240 * s], [x + 40 * s, y - 240 * s], [x + 64 * s, y - 104 * s], [x - 64 * s, y - 104 * s], [x - 40 * s, y - 240 * s]], { w }));
    else P.body.push(W.roundRect(x - 48 * s, y - 240 * s, 96 * s, 135 * s, 26 * s, { w }));
    const hip = y - 106 * s;
    P.legs.push(W.poly([[x - 22 * s, hip], [x - 28 * s, y - 4 * s], [x - 50 * s, y]], { w }), W.poly([[x + 22 * s, hip], [x + 28 * s, y - 4 * s], [x + 50 * s, y]], { w }));
    const shL = [x - 46 * s, y - 225 * s], shR = [x + 46 * s, y - 225 * s], arm = (a, b) => P.arms.push(W.poly([a, b], { w })), hand = (hx, hy2) => P.arms.push(W.circle(hx, hy2, 11 * s, { w: w * .85, lap: .1 }));
    if (o.arms === 'up') { arm(shL, [x - 100 * s, y - 410 * s]); arm(shR, [x + 100 * s, y - 410 * s]); hand(x - 104 * s, y - 422 * s); hand(x + 104 * s, y - 422 * s); }
    else if (o.arms === 'scratch') { arm(shL, [x - 76 * s, y - 330 * s]); arm(shR, [x + 60 * s, y - 300 * s]); hand(x - 60 * s, y - 352 * s); hand(x + 60 * s, y - 300 * s); }
    else if (o.arms === 'holdL') { arm(shL, [x - 82 * s, y - 128 * s]); hand(x - 82 * s, y - 120 * s); arm(shR, [x + 70 * s, y - 120 * s]); }
    else if (o.arms === 'holdR') { arm(shR, [x + 82 * s, y - 128 * s]); hand(x + 82 * s, y - 120 * s); arm(shL, [x - 70 * s, y - 120 * s]); }
    else if (o.arms === 'cup') { arm(shL, [x - 40 * s, y - 150 * s]); arm(shR, [x + 40 * s, y - 150 * s]); hand(x - 34 * s, y - 148 * s); hand(x + 34 * s, y - 148 * s); }
    else if (o.arms === 'shovel') { arm(shL, [x + 70 * s, y - 175 * s]); arm(shR, [x + 86 * s, y - 130 * s]); hand(x + 72 * s, y - 175 * s); hand(x + 88 * s, y - 128 * s); }
    else if (o.arms !== 'none') { arm(shL, [x - 70 * s, y - 120 * s]); arm(shR, [x + 70 * s, y - 120 * s]); }
    return P;
  }
  const all = P => [P.head, P.face, P.mouth, P.body, P.legs, P.arms, P.props];
  // the chalet: two storeys, a tall triangle roof full of glass, a balcony, ground at y = gy (local, centred on cx)
  function chalet(cx, gy, s = 1) {
    const X = v => cx + v * s, Y = v => gy + v * s, w = 9 * s, out = [];
    out.push(W.rect(X(-210), Y(-220), 420 * s, 220 * s, { w, over: 4 }));                                           // ground floor
    out.push(W.poly([[X(-270), Y(-200)], [X(0), Y(-560)], [X(270), Y(-200)]], { w: w * 1.1 }));                   // the roof
    out.push(W.poly([[X(-150), Y(-238)], [X(0), Y(-460)], [X(150), Y(-238)], [X(-150), Y(-238)]], { w: w * .85 }));  // glass gable
    out.push(W.line(X(-50), Y(-238), X(-50), Y(-385), { w: w * .7 }), W.line(X(50), Y(-238), X(50), Y(-385), { w: w * .7 }), W.line(X(-108), Y(-300), X(108), Y(-300), { w: w * .7 }));
    out.push(W.line(X(-240), Y(-222), X(240), Y(-222), { w: w * .9 }), W.line(X(-240), Y(-262), X(240), Y(-262), { w: w * .8 }));          // balcony rails
    for (let i = -5; i <= 5; i++) out.push(W.line(X(i * 44), Y(-262), X(i * 44), Y(-222), { w: w * .6 }));
    out.push(W.rect(X(-38), Y(-130), 76 * s, 130 * s, { w: w * .85, over: 3 }), dot(X(24), Y(-62), 12 * s + 2));    // door
    for (const wx of [-165, 95]) { out.push(W.rect(X(wx), Y(-175), 70 * s, 70 * s, { w: w * .7, over: 3 }), W.line(X(wx + 35), Y(-175), X(wx + 35), Y(-105), { w: w * .55 })); }
    out.push(W.poly([[X(120), Y(-430)], [X(120), Y(-500)], [X(165), Y(-500)], [X(165), Y(-370)]], { w: w * .85 }));                 // chimney
    return out;
  }
  // a flat lot: a parallelogram of grass with tufts
  function lot(cx, cy, s = 1, o = {}) {
    const X = v => cx + v * s, Y = v => cy + v * s, out = [];
    out.push(W.poly([[X(-380), Y(-70)], [X(380), Y(-70)], [X(450), Y(80)], [X(-450), Y(80)], [X(-380), Y(-70)]], { w: 9 * s }));
    const tufts = []; const Rr = mulberry(o.seed ?? 5);
    for (let i = 0; i < (o.n ?? 12); i++) { const tx = X(-380 + Rr() * 760), ty = Y(-40 + Rr() * 100); tufts.push(W.poly([[tx - 12 * s, ty], [tx - 4 * s, ty - 22 * s], [tx, ty], [tx + 6 * s, ty - 26 * s], [tx + 12 * s, ty]], { w: 6 * s })); }
    return { edge: out, tufts };
  }

  // ═════════ R1 · the dream chalet draws itself… and falls (b01, b02); then "before you buy land" (b03)
  const L1 = lot(0, 330, 1, { seed: 3 });
  appear(inR('r1', L1.edge), 0, INK.black, .01); for (const x of inR('r1', L1.tufts)) { x.color = INK.green; appear(x, 0, INK.green, .01); }
  const man = person(-330, 470, .58, { mood: 'smile', arms: 'holdR', hair: 'tuft' }), wom = person(-205, 470, .58, { mood: 'smile', arms: 'holdL', hair: 'pony', dress: true });
  const couple = inR('r1', [all(man), all(wom)]);
  appear(couple, 0, INK.black, .01);
  const house1 = inR('r1', chalet(60, 330, .9));
  const tH0 = aS('b01', 'build');
  draw(K, house1, aS('b01', 'land'), tH0 + 1.2, { tag: 'chalet', fast: true });                    // VERY FAST: the chalet in ~1.4 s
  cue('b02', .05, .05);
  // the crack, a shake, then the fall from the base up into a pile of lines
  const tCr = Math.max(aS('b02', 'then') - .05, penFree() + .1), tFall = Math.max(aS('b02', 'finding') - .05, tCr + .45);
  const crack = inR('r1', [W.poly([[-80, 330], [-60, 290], [-84, 250], [-56, 205]], { w: 8, jitter: 0 }), W.poly([[150, 330], [168, 296], [140, 262], [170, 222]], { w: 8, jitter: 0 })]);
  draw(R, crack, tCr, tCr + .3, { tag: 'crack' });
  const Rf = mulberry(91), pile = [];
  flat(house1).concat(flat(crack)).forEach(st => {
    const cy = (st.box[1] + st.box[3]) / 2 - RG.r1[1], lowY = st.box[3] - RG.r1[1], delay = clamp((330 - cy) / 520) * .55 + Rf() * .1, dx = (Rf() - .5) * 120, fallTo = 330 - lowY + Rf() * 6;
    const t0 = tFall + delay, land = t0 + Math.sqrt(Math.max(0, fallTo) / 2600) * 1.4 + .12;
    st.move = t => { if (t < tFall) { const k = t > tCr + .2 ? Math.sin(t * 70) * 4 : 0; return [k, 0]; } const u = Math.max(0, t - t0); return [dx * clamp(u / .6), Math.min(fallTo, 1300 * u * u)]; };
    st.hide = t => t > land;
  });
  for (let i = 0; i < 46; i++) { const x = -250 + Rf() * 560, y = 300 - Rf() * 70, a = (Rf() - .5) * 1.4, l = 30 + Rf() * 90; pile.push(W.line(x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, { w: 8, bow: .03 })); }
  inR('r1', pile).forEach((st, i) => appear(st, tFall + .3 + i * .012, INK.black, .05));
  const tSad = tFall + .55;                                               // their smiles drop
  for (const st of flat([man.mouth, wom.mouth])) st.hide = t => t > tSad;
  const sad = inR('r1', [person(-330, 470, .58, { mood: 'sad' }).mouth, person(-205, 470, .58, { mood: 'sad' }).mouth]);
  appear(sad, tSad + .02, INK.black, .12);
  const cant = write(R, 'r1', "YOU CAN'T BUILD HERE", -40, -400, Math.max(aS('b02', "can't") - .15, tCr + .35), aE('b02', 'here') + .1, { h: 70, color: INK.red, maxW: 780 });
  const cantX = inR('r1', xMark(420, -418, 40, { w: 13 }));
  draw(R, cantX, penFree() + .05, penFree() + .4);
  cue('b03', .4, .3);
  // b03: the eraser wipes the red line; a big question mark; they scratch their heads; the title
  const e3 = Math.max(VO.b03 - .3, penFree() + .2); tl.erase(W.zigzag(RG.r1[0] - 470, RG.r1[1] - 475, 940, 120, 5), e3, .45, { width: 140, strength: .97 });
  for (const st of flat([cant, cantX])) { const sx = (st.box[0] + st.box[2]) / 2 - RG.r1[0]; st.hide = t => t > e3 + .45 * clamp((sx + 470) / 940) + .05; }
  const tScr = aS('b03', 'Here') + .1;
  for (const st of flat([man.arms, wom.arms])) st.hide = t => t > tScr;
  const scratch = inR('r1', [person(-330, 470, .58, { arms: 'scratch' }).arms, person(-205, 470, .58, { arms: 'scratch' }).arms]);
  appear(scratch, tScr + .02, INK.black, .1);
  moveAll(scratch, t => [0, t > tScr ? Math.sin(t * 16) * 4 : 0]);
  write(K, 'r1', '?', -265, 40, aS('b03', 'what') - .05, aS('b03', 'before') - .1, { h: 170 });
  write(K, 'r1', 'BEFORE YOU BUY LAND', 0, -400, aS('b03', 'before') - .05, aE('b03', 'land') + .15, { h: 76, maxW: 900 });

  // ═════════ R2 · a lot you love, it checks every box, two tests (b04)
  cue('b04');
  const L2 = lot(-150, 230, .8, { seed: 8, n: 9 });
  draw(K, inR('r2', L2.edge), VO.b04 + .05, aS('b04', 'lot') + .1);
  const flag = inR('r2', [W.line(-150, 220, -150, -10, { w: 8 }), W.poly([[-150, -10], [-60, 20], [-150, 52]], { w: 8 })]);
  draw(K, flag, aS('b04', 'lot') + .12, aS('b04', 'you', 1) + .05);
  for (const x of inR('r2', L2.tufts)) { x.color = INK.green; appear(x, aS('b04', 'lot') + .15, INK.green, .06); }
  const heart = place(inR('r2', [W.curve([[-150, 6], [-182, -34], [-150, -52], [-130, -30], [-110, -52], [-78, -34], [-110, 6], [-130, 26]], { w: 9 })]), 0, -80);
  draw(R, heart, aS('b04', 'love') + .02, aE('b04', 'love') + .1);
  const list = inR('r2', [W.roundRect(170, -150, 250, 330, 18, { w: 9 }), ...[0, 1, 2].map(i => W.rect(200, -100 + i * 90, 44, 44, { w: 7, over: 2 })), ...[0, 1, 2].map(i => W.line(266, -78 + i * 90, 390, -78 + i * 90, { w: 6, alpha: .6 }))]);
  draw(K, list, aE('b04', 'love') + .15, aS('b04', 'checks') + .05);
  [aS('b04', 'checks') + .1, aS('b04', 'every') + .1, aS('b04', 'box') + .05].forEach((t0, i) => draw(G, inR('r2', [checkMark(224, -78 + i * 90, 38)]), t0, t0 + .26));
  write(K, 'r2', '2 TESTS', 0, -390, aS('b04', 'need') - .1, aE('b04', 'tests') + .05, { h: 110 });

  // ═════════ R3 · test one: the soil test (b05)
  cue('b05');
  write(K, 'r3', '1. SOIL TEST', 0, -390, VO.b05 - .05, aS('b05', 'soil'), { h: 96 });
  const gy3 = -30;
  draw(K, inR('r3', [W.line(-450, gy3, -60, gy3, { w: 9 }), W.line(60, gy3, 450, gy3, { w: 9 }), W.poly([[-60, gy3], [-50, gy3 + 70], [50, gy3 + 70], [60, gy3]], { w: 9 })]), aS('b05', 'soil') + .05, aE('b05', 'test', 1));
  const digger = person(-210, gy3, .62, { cap: true, arms: 'shovel' });
  const shovel = inR('r3', [W.line(-140, gy3 - 150, -70, gy3 + 30, { w: 8 }), W.poly([[-92, gy3 + 22], [-62, gy3 + 60], [-40, gy3 + 30], [-70, gy3 + 2]], { w: 8 })]);
  const diggerBody = inR('r3', [digger.head, digger.face, digger.mouth, digger.body, digger.legs]), diggerArms = inR('r3', digger.arms);
  draw(K, [diggerBody, diggerArms, shovel], aE('b05', 'test', 1) + .05, aS('b05', 'checks'));
  const dig0 = aS('b05', 'checks');
  for (const st of flat(shovel)) st.move = t => { const k = t > dig0 && t < aE('b05', 'on', 1) + .6 ? Math.max(0, Math.sin((t - dig0) * 9)) : 0; return [k * 10, -k * 34]; };
  for (const st of flat(diggerArms)) st.move = t => { const k = t > dig0 && t < aE('b05', 'on', 1) + .6 ? Math.max(0, Math.sin((t - dig0) * 9)) : 0; return [k * 6, -k * 22]; };
  const bands = [[gy3 + 90, gy3 + 190, INK.brown], [gy3 + 200, gy3 + 300, INK.grey], [gy3 + 310, gy3 + 410, INK.brown]];
  draw(N, inR('r3', bands.map(([y0, y1, col]) => W.hatch([[-440, y0], [440, y0], [440, y1], [-440, y1]], { w: 8, spacing: 30, alpha: .5, color: col, angle: -.3 }))), aS('b05', 'checks') + .05, aS('b05', 'ground') + .1, { fast: true });
  const mag = inR('r3', [W.circle(0, 230, 78, { w: 10 }), W.line(55, 285, 140, 370, { w: 16 })]);
  const tM0 = Math.max(aS('b05', 'ground') - .2, penFree() + .05); appear(mag, tM0 - .15, INK.black, .1);
  for (const st of flat(mag)) st.move = t => { const u = clamp((t - tM0) / 2.2); return [Math.sin(u * Math.PI * 2) * 260, Math.sin(u * Math.PI * 4) * 40]; };
  write(K, 'r3', 'GOOD TO BUILD?', 160, -230, aS('b05', 'good') - .1, aE('b05', 'build') + .05, { h: 48, maxW: 420 });
  draw(G, inR('r3', [checkMark(330, -120, 52)]), penFree() + .05, penFree() + .35);

  // ═════════ R4 · test two: the perc test (b06)
  cue('b06');
  write(K, 'r4', '2. PERC TEST', 0, -390, VO.b06 - .05, aS('b06', 'a'), { h: 96 });
  const gy4 = -40, hole = [[-330, gy4], [-310, gy4 + 230], [-130, gy4 + 230], [-110, gy4]];
  draw(K, inR('r4', [W.line(-470, gy4, -330, gy4, { w: 9 }), W.poly(hole, { w: 10 }), W.line(-110, gy4, 470, gy4, { w: 9 })]), aS('b06', 'a') + .05, aE('b06', 'test', 1));
  // the water in the hole goes down while the stopwatch runs
  const tW0 = penFree() + .08, tW1 = aE('b06', 'system') + .6;
  const lvl = k => { const y = gy4 + 20 + k * 150, xl = -326 + (y - gy4) / 230 * 14, xr = -114 - (y - gy4) / 230 * 14; return [W.hatch([[xl, y], [xr, y], [-128, gy4 + 226], [-312, gy4 + 226]], { w: 9, spacing: 22, alpha: .6, color: INK.blue, angle: 0 }), W.line(xl, y, xr, y, { w: 8, color: INK.blue })]; };
  const water = inR('r4', lvl(0));
  draw(B, water, tW0, tW0 + .45, { fast: true });
  const swC = [60, 120], sw = inR('r4', [W.circle(swC[0], swC[1], 96, { w: 10 }), W.rect(swC[0] - 18, swC[1] - 128, 36, 26, { w: 8, over: 2 }), W.line(swC[0] + 70, swC[1] - 74, swC[0] + 88, swC[1] - 92, { w: 8 }), dot(swC[0], swC[1], 16)]);
  draw(K, sw, penFree() + .08, aS('b06', 'soil'));
  const NL = 6, step = (tW1 - tW0 - .6) / NL;
  for (const st of flat(water)) st.hide = t => t > tW0 + .6 + step * .5;
  for (let i = 1; i <= NL; i++) { const sh = inR('r4', lvl(i / NL)), b = tW0 + .6 + step * (i + .5); appear(sh, tW0 + .6 + step * (i - .5), INK.blue, .02); for (const x of flat(sh)) { x.color = INK.blue; x.hide = t => i < NL && t > b; } }
  const hands = []; for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * TAU / 12; hands.push(W.line(RG.r4[0] + swC[0], RG.r4[1] + swC[1], RG.r4[0] + swC[0] + Math.cos(a) * 72, RG.r4[1] + swC[1] + Math.sin(a) * 72, { w: 8, bow: 0, color: INK.red })); }
  const tS0 = penFree() + .05; hands.forEach((st, i) => { appear(st, tS0, INK.red, .02); st.hide = t => Math.floor(Math.max(0, t - tS0) * 4) % 12 !== i; });
  const tank = inR('r4', [W.roundRect(180, 170, 250, 120, 26, { w: 9 }), W.line(180, 210, 120, 210, { w: 8 }), W.line(120, 210, 120, gy4, { w: 8 }), W.hatch([[190, 250], [420, 250], [420, 282], [190, 282]], { w: 7, spacing: 16, alpha: .35 })]);
  draw(K, tank, Math.max(aS('b06', 'handle'), penFree() + .08), aE('b06', 'system') + .1);
  write(K, 'r4', 'SEPTIC', 305, 360, penFree() + .05, penFree() + .5, { h: 50 });

  // ═════════ R5 · public sewer = no perc test (b07)
  cue('b07');
  const street = inR('r5', [W.line(-470, -170, 470, -170, { w: 10 }), W.line(-470, -40, 470, -40, { w: 10 }), ...[-380, -200, -20, 160, 340].map(x => W.line(x, -105, x + 90, -105, { w: 8 }))]);
  draw(K, street, VO.b07 - .05, aS('b07', 'public') - .05, { fast: true });
  const pipe = inR('r5', [W.line(-470, 20, 470, 20, { w: 10 }), W.line(-470, 80, 470, 80, { w: 10 }), W.line(-120, 80, -120, 190, { w: 9 }), W.line(-80, 80, -80, 190, { w: 9 }), W.poly([[-120, 190], [-180, 190], [-180, 230]], { w: 9 }), W.poly([[-80, 190], [-20, 190], [-20, 230]], { w: 9 })]);
  draw(K, pipe, aS('b07', 'public'), aE('b07', 'sewer'), { fast: true });
  write(K, 'r5', 'PUBLIC SEWER =', 0, -400, penFree() + .06, aS('b07', "don't") - .45, { h: 76 });
  const mini = inR('r5', [W.poly([[180, 250], [196, 360], [324, 360], [340, 250]], { w: 8 }), W.hatch([[186, 300], [334, 300], [324, 356], [196, 356]], { w: 7, spacing: 16, alpha: .3 }), W.circle(410, 300, 54, { w: 8 }), W.line(410, 300, 410, 262, { w: 7 })]);
  draw(K, mini, penFree() + .06, aS('b07', "don't") - .05, { fast: true });
  draw(R, inR('r5', xMark(300, 300, 150, { w: 18 })), penFree() + .05, penFree() + .32);
  write(R, 'r5', 'NO PERC TEST', 0, -300, penFree() + .05, Math.max(aE('b07', 'test') + .1, penFree() + .7), { h: 76, color: INK.red });

  // ═════════ R6 · contingencies in your contract (b08)
  cue('b08');
  const bulb = inR('r6', [W.circle(0, -280, 60, { w: 9 }), W.line(-22, -214, 22, -214, { w: 8 }), W.line(-18, -196, 18, -196, { w: 8 }), W.line(-90, -340, -120, -370, { w: 7 }), W.line(90, -340, 120, -370, { w: 7 }), W.line(0, -360, 0, -400, { w: 7 })]);
  draw(G, bulb, aS('b08', 'smart') - .2, aE('b08', 'move') + .05);
  const paper = inR('r6', [W.rect(-250, -150, 340, 460, { w: 10, over: 4 }), ...[0, 1, 2, 3, 4, 5].map(i => W.line(-210, -90 + i * 46, 50 - (i % 3) * 40, -90 + i * 46, { w: 6, alpha: .6 })), W.curve([[-200, 250], [-170, 210], [-150, 260], [-120, 215], [-90, 255], [-40, 225]], { w: 7 }), W.line(-210, 272, 40, 272, { w: 5, alpha: .6 })]);
  draw(K, paper, aS('b08', 'put') - .2, aS('b08', 'tests') + .2);
  const shield = inR('r6', [W.poly([[200, -120], [320, -160], [440, -120], [430, 40], [320, 150], [210, 40], [200, -120]], { w: 11, smooth: 1 })]);
  draw(K, shield, penFree() + .08, aS('b08', 'contingencies') + .1);
  write(K, 'r6', 'CONTINGENCIES', 0, 420, penFree() + .08, aE('b08', 'contract') + .05, { h: 82 });
  draw(G, inR('r6', [checkMark(320, -10, 62, { w: 15 })]), penFree() + .05, penFree() + .35);

  // ═════════ R7 · a test fails: walk away and keep your earnest money (b09)
  cue('b09');
  const fp = inR('r7', [W.rect(-420, -230, 240, 310, { w: 9, over: 4 }), ...[0, 1, 2, 3].map(i => W.line(-390, -150 + i * 50, -210, -150 + i * 50, { w: 5, alpha: .6 }))]);
  draw(K, fp, VO.b09 - .3, aS('b09', 'test'));
  write(K, 'r7', 'TEST', -300, -175, aS('b09', 'test') + .02, aE('b09', 'test') + .1, { h: 40 });
  draw(R, inR('r7', xMark(-300, -75, 130, { w: 18 })), Math.max(aS('b09', 'fails') - .05, penFree() + .05), aE('b09', 'fails') + .2);
  const buyer = person(150, 330, .75, { mood: 'smile', arms: 'cup', hair: 'tuft' });
  draw(K, inR('r7', all(buyer)), penFree() + .08, aS('b09', 'keep') - .15);
  const bag = inR('r7', [W.curve([[150, 90], [96, 126], [88, 196], [150, 226], [212, 196], [204, 126], [150, 90]], { w: 10 }), W.poly([[118, 80], [150, 100], [182, 80]], { w: 8 }), ...place(W.text('$', 0, 0, { h: 70 }), 150, 190)]);
  const tB0 = Math.max(aS('b09', 'keep') - .1, penFree()), tB1 = tB0 + .8;
  appear(bag, tB0 - .05, INK.green, .03);
  for (const st of flat(bag)) { st.color = INK.green; st.move = t => { const u = clamp((t - tB0) / (tB1 - tB0)), e = 1 - (1 - u) ** 3; return [(1 - e) * -460, (1 - e) * -160 + Math.sin(Math.PI * u) * -60]; }; st.hide = t => t < tB0 - .05; }
  write(K, 'r7', 'KEEP YOUR', 0, -425, penFree() + .08, aE('b09', 'your') + .1, { h: 72 });
  write(G, 'r7', 'EARNEST MONEY', 0, -315, penFree() + .08, aE('b09', 'money') + .2, { h: 72, color: INK.green });
  draw(K, inR('r7', [W.line(250, 80, 285, 40, { w: 8 }), W.line(270, 130, 325, 120, { w: 8 }), W.line(215, 50, 215, 0, { w: 8 })]), penFree() + .05, penFree() + .3);

  // ═════════ R8 · happy again: the chalet stands (b10)
  cue('b10');
  const L8 = lot(0, 330, 1, { seed: 3 });
  draw(K, inR('r8', L8.edge), VO.b10 - .3, VO.b10 + .2);
  const man8 = person(-330, 470, .58, { mood: 'big', arms: 'holdR', hair: 'tuft' }), wom8 = person(-205, 470, .58, { mood: 'big', arms: 'holdL', hair: 'pony', dress: true });
  draw(K, inR('r8', [all(man8), all(wom8)]), VO.b10 + .25, aE('b10', 'land'));
  draw(K, inR('r8', chalet(60, 330, .9)), aE('b10', 'land') + .05, aS('b10', 'Comment') + .1);
  write(K, 'r8', 'COMMENT "LAND"', 0, -400, penFree() + .08, aE('b10', 'LAND', 1) + .2, { h: 92, maxW: 900 });
  const bub = inR('r8', [W.roundRect(250, -290, 200, 120, 34, { w: 9 }), W.poly([[280, -172], [250, -130], [320, -170]], { w: 8 })]);
  appear(bub, penFree() + .05, INK.black, .14);
  appear(inR('r8', [dot(310, -230, 16), dot(350, -230, 16), dot(390, -230, 16)]), penFree() + .25, INK.black, .1);
  draw(G, inR('r8', L8.tufts), penFree() + .08, penFree() + .45);
  draw(R, inR('r8', [W.curve([[-268, 70], [-290, 40], [-268, 26], [-254, 42], [-240, 26], [-218, 40], [-240, 70], [-254, 84]], { w: 8 })]), penFree() + .05, penFree() + .35);

  // ═════════ R9 · the logo card + Ashwood Real Estate · Licensed in PA
  const CARD = { x: RG.r9[0], y: RG.r9[1] - 60, w: 500, h: 690 }, cardT = Math.max(VO.b10 + LD.b10 + .35, penFree() + .5);
  write(K, 'r9', 'Ashwood Real Estate', 0, 380, cardT + .5, cardT + 1.35, { h: 64, maxW: 860 });
  write(K, 'r9', 'Licensed in PA', 0, 470, penFree() + .08, penFree() + .8, { h: 54, maxW: 700 });
  END = Math.max(cardT + 2.9, penFree() + 1.4);

  tl.end();

  // ───────── camera: arrive + hold per region
  const C = r => [RG[r][0], RG[r][1] + CAMY];
  const camKeys = [[0, ...C('r1'), 1.0, 0, 'l'],
    [VO.b04 - .45, ...C('r1'), 1, 0, 'l'], [VO.b04 + .1, ...C('r2'), 1, 0, 'io'],
    [VO.b05 - .45, ...C('r2'), 1, 0, 'l'], [VO.b05 + .05, ...C('r3'), 1, 0, 'io'],
    [VO.b06 - .45, ...C('r3'), 1, 0, 'l'], [VO.b06 + .05, ...C('r4'), 1, 0, 'io'],
    [VO.b07 - .4, ...C('r4'), 1, 0, 'l'], [VO.b07 + .1, ...C('r5'), 1, 0, 'io'],
    [VO.b08 - .4, ...C('r5'), 1, 0, 'l'], [VO.b08 + .1, ...C('r6'), 1, 0, 'io'],
    [VO.b09 - .45, ...C('r6'), 1, 0, 'l'], [VO.b09 + .1, ...C('r7'), 1, 0, 'io'],
    [VO.b10 - .45, ...C('r7'), 1, 0, 'l'], [VO.b10 + .1, ...C('r8'), 1, 0, 'io'],
    [cardT - .5, ...C('r8'), 1, 0, 'l'], [cardT + .1, ...C('r9'), 1, 0, 'io'],
    [END, RG.r9[0], RG.r9[1] + CAMY - 10, 1.02, 0, 'l']];
  const cam = new W.Camera(camKeys);

  // ───────── ghosts: faint residue of old lessons
  const ghosts = [], gR = mulberry(77);
  for (let i = 0; i < 40; i++) { const x = gR() * 3400 + 100, y = gR() * 6400 + 100, k = gR(), o = { w: 11, alpha: .05 + gR() * .04, color: '#9aa0a8' };
    if (k < .3) ghosts.push(...W.text(['lot 4', 'acre', 'zoning', 'deed?', '$$', 'ok!', 'm²', 'SOLD'][i % 8], x, y, { h: 50 + gR() * 30, ...o }));
    else if (k < .6) ghosts.push(W.circle(x, y, 40 + gR() * 90, o)); else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 400, y + (gR() - .5) * 240, o));
    else ghosts.push(W.line(x, y, x + 160 + gR() * 380, y + (gR() - .5) * 60, o)); }
  const board = new W.Board(tl, { ghosts, W: 3600, H: 6800 });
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

  // ───────── captions: clauses from the narration, ≤ 34 characters, in the Reels safe area
  const subs = [], FUNC = new Set(['the', 'a', 'an', 'in', 'of', 'to', 'and', 'your', 'with', 'for', 'if', 'you', 'it', 'as']);
  for (const id of Object.keys(VO)) {
    const ws = WORDS[id].map(w => [w[0].replace(/^\.\.\./, ''), w[1], w[2]]); let cur = [];
    const emit = ws2 => subs.push({ t0: VO[id] + ws2[0][1] - .05, t1: VO[id] + ws2[ws2.length - 1][2] + .3, text: ws2.map(w => w[0]).join(' ').replace(/\.\.\.$/, '…') });
    const flush = () => { if (cur.length) emit(cur); cur = []; };
    for (const w of ws) { const txt = cur.map(x => x[0]).concat(w[0]).join(' ');
      if (cur.length && txt.length > 34) { let k = cur.length; while (k > 1 && FUNC.has(cur[k - 1][0].toLowerCase())) k--; emit(cur.slice(0, k)); cur = cur.slice(k); }
      cur.push(w); if (/[.,?:]$/.test(w[0]) || /\.\.\.$/.test(w[0])) flush(); }
    flush();
  }
  subs.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < subs.length - 1; i++) subs[i].t1 = Math.min(Math.max(subs[i].t1, subs[i].t0 + 1.0), subs[i + 1].t0 - .04);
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
    const dt = 1 / 30, a = cam.at(t), b = cam.at(Math.max(0, t - dt));
    const sp = Math.hypot((a.x - b.x) * a.z, (a.y - b.y) * a.z) + Math.abs(Math.log(a.z / b.z)) * 900;
    const n = sp > 14 ? Math.min(12, Math.ceil(sp * .5 / 4)) : 1;
    if (n === 1) { board.render(ctx, t, cam); return; }
    const ov = board.overlays; board.overlays = [];
    for (let i = 0; i < n; i++) { board.render(oc, t - dt * .5 * i / (n - 1), cam); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); }
    ctx.globalAlpha = 1; board.overlays = ov;
    for (const o of ov) { ctx.save(); o.draw(ctx, t); ctx.restore(); }
  }
  if (LATE.length) console.warn('late: ' + LATE.join('  '));
  return { dur: END, render, subs, starts: VO };
}
