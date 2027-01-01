// "Poconos Airbnb math" — flat code animation, 1080x1920, 30 fps. Voice: ElevenLabs Chris. No music, no SFX.
// Version A = "Did you know…" hook, Version B = "3 things" hook. Every beat hangs off a spoken word (timeline_<V>.json).
// Safe zones: nothing important below y 1536 (bottom 20%) or right of x 918 (right 15%); text is centred on x 480.
import { TAU, clamp, lerp, inv, eo, ei, eio, back, bounce, hash, pop, INK, C, fs, poly, rr, circ, ell, line, at, say, sayS, textW } from './engine/kit.js';
import * as A from './engine/art.js';

const SW = 1080, SH = 1920, TX = 480, MAXW = 820;            // text centre x and max width (right 15% kept clear)

export async function build(V) {
  const TL = await (await fetch(`timeline_${V}.json`)).json(), S = TL.starts, WD = TL.words, END = TL.end;
  const logo = new Image(); logo.src = 'assets/ashwood_logo_src.jpg'; await logo.decode();
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const wt = (id, w, k = 0, which = 1) => { let n = 0; for (const x of WD[id]) if (norm(x[0]).startsWith(norm(w)) && n++ === k) return S[id] + x[which]; throw new Error(`${w} not in ${id}`); };
  const wS = (id, w, k = 0) => wt(id, w, k, 1), wE = (id, w, k = 0) => wt(id, w, k, 2), lineEnd = id => S[id] + TL.dur[id];

  // ───────── shared pieces
  const snow = (c, t, n = 70, a = 1) => { c.save(); c.globalAlpha = a; for (let i = 0; i < n; i++) { const sp = 40 + hash(i * 3.3) * 70, r = 3 + hash(i * 7.1) * 5;
    const x = ((hash(i * 1.7) * 1200 + Math.sin(t * .8 + i) * 30) % 1200) - 60, y = ((hash(i * 9.1) * 2000 + t * sp) % 2000) - 40; circ(c, x, y, r); fs(c, '#fff', 1.6, '#A9BDD0'); } c.restore(); };
  const winterBG = (c, gy = 1040) => { const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#CFE3F4'); g.addColorStop(1, '#F4F8FC'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    c.fillStyle = '#E2ECF5'; poly(c, [[-50, gy - 40], [160, gy - 250], [330, gy - 120], [560, gy - 330], [760, gy - 140], [930, gy - 280], [1130, gy - 60], [1130, gy + 10], [-50, gy + 10]]); c.fill();
    c.fillStyle = '#fff'; c.fillRect(0, gy - 10, SW, SH); c.fillStyle = '#EEF3F8'; ell(c, 540, gy + 420, 900, 240); c.fill(); };
  const foreground = (c, gy, cx = 540) => { poly(c, [[cx - 70, gy + 12], [cx + 70, gy + 12], [cx + 250, SH + 20], [cx - 250, SH + 20]]); fs(c, '#E3EBF3', 0);
    for (let i = 0; i < 7; i++) { const u = i / 6, y = lerp(gy + 60, 1880, u * u), w = lerp(80, 240, u * u); circ(c, cx - w - 30, y, 8 + u * 10); fs(c, '#C9D7E4', 0); circ(c, cx + w + 30, y, 8 + u * 10); fs(c, '#C9D7E4', 0); }
    at(c, 60, 1930, 1.3, 0, () => A.pine(c, 300)); at(c, 1010, 1950, 1.4, 0, () => A.pine(c, 300)); };
  const paperBG = c => { c.fillStyle = '#F5F1E8'; c.fillRect(0, 0, SW, SH); c.fillStyle = 'rgba(0,0,0,.035)'; for (let i = 0; i < 90; i++) { circ(c, hash(i * 2.2) * SW, hash(i * 4.4) * SH, 2 + hash(i) * 3); c.fill(); } };
  // a floating bill (slow bob + spin) used around the cabin on the hook / CTA / end frames
  const FLOAT = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + .3, r: 360 + hash(i * 5) * 90, y: -420 + hash(i * 3) * 380, sp: .25 + hash(i * 8) * .2, rot: (hash(i * 2) - .5) * 1.2 }));
  const floaters = (c, t, cx, cy, k = 1) => { for (const f of FLOAT) { const a = f.a + t * f.sp * .6, x = cx + Math.cos(a) * f.r * .95, y = cy + f.y + Math.sin(t * 1.3 + f.a * 3) * 26;
    at(c, x, y, .95 * k, f.rot + Math.sin(t * 1.1 + f.a) * .25, () => A.bill(c)); } };
  // title text at the top: pops in, fits MAXW
  const title = (c, str, y, size, t0, t, o = {}) => { if (t < t0 || (o.t1 != null && t > o.t1)) return; let s = size; c.font = `900 ${s}px Montserrat`; const w = textW(c, str, s); if (w > (o.maxW ?? MAXW)) s *= (o.maxW ?? MAXW) / w;
    const k = o.from0 ? 1 + .1 * Math.exp(-(t - t0) * 7) * Math.cos((t - t0) * 20) : pop(t, t0, o.d ?? .3, o.b ?? 2.2);
    const sh = o.shake ? Math.exp(-(t - t0) * 9) * 10 : 0; sayS(c, str, (o.x ?? TX) + Math.sin(t * 70) * sh, y, s, k, { color: o.color ?? '#fff', outline: o.outline ?? s * .17 }); };
  const card = (c, x, y, w) => { const h = w * logo.height / logo.width; rr(c, x - 8, y - 8, w + 16, h + 16, 14); fs(c, '#fff', 4); c.save(); rr(c, x, y, w, h, 8); c.clip(); c.drawImage(logo, x, y, w, h); c.restore(); };
  const disclaimer = (c, t, t0) => { if (t < t0) return; c.save(); c.globalAlpha = clamp((t - t0) / .3); say(c, 'Example numbers. Results vary.', TX, 1440, 34, { color: '#fff', outline: 7, weight: 800 }); c.restore(); };

  // ───────── shots: {t0, t1, bg, world(c,t), ui(c,t), focus:[x,y], zoom:[s0,s1], bumps:[[t,amp]], shakes:[[t,amp]], cam(t) → {fx,fy,s}}
  const shots = [];
  const shot = o => { shots.push({ focus: [540, 800], zoom: [1, 1.05], bumps: [], shakes: [], ...o }); };

  buildMain();

  // ═════════════════════════ both versions (A: "Did you know…" hook; B: "3 things" hook + 3-strip recap)
  function buildMain() {
    // shared: the map's cabins, the bill bursts, the deck couple, the three hook worlds
    const PIN = [-70, -10], ICONS = [];
    for (let i = 0; ICONS.length < 30 && i < 400; i++) { const x = (hash(i * 1.37 + .2) - .5) * 600, y = (hash(i * 2.91 + .7) - .5) * 560; if (Math.hypot(x, y * 1.02) > 330 || Math.hypot(x - 150, (y - 170) * 1.7) < 175 || y > 200 && x < 120) continue; if (ICONS.some(q => Math.hypot(q.x - x, q.y - y) < 58)) continue; ICONS.push({ x, y, d: Math.hypot(x - PIN[0], y - PIN[1]) }); }
    const mapWorld = (c, t, tPin, tRip) => { c.fillStyle = '#E4EFF7'; c.fillRect(0, 0, SW, SH); at(c, 540, 740, 1.02, 0, () => { A.pocoMap(c, t);
      for (const q of ICONS) { const k = pop(t, tRip + q.d / 420 * .7, .22, 2.6); if (k > 0) at(c, q.x, q.y + 10, k * 1.15, 0, () => A.miniCabin(c)); }
      const u = inv(tPin, tPin + .5, t); if (t >= tPin) at(c, PIN[0], PIN[1] - (1 - bounce(u)) * 700, 1, 0, () => { c.globalAlpha = .25; ell(c, 0, 4, 34 * bounce(u), 9); fs(c, '#000', 0); c.globalAlpha = 1; A.pin(c); }); }); };
    const mkBurst = (n, spd) => Array.from({ length: n }, (_, i) => { const w = [[-90, -223], [0, -223], [90, -223], [-98, -102], [98, -102], [0, -372], [98, -470]][i % 7]; return { x: w[0], y: w[1], vx: (hash(i * 3.7) - .5) * 900 * spd, vy: (-500 - hash(i * 1.9) * 700) * spd, r: (hash(i) - .5) * 6, s: .9 + hash(i * 6.1) * .5 }; });
    const burstOf = B => (c, t, t0, cx, cy, s) => { if (t < t0) return; const u = t - t0; for (const b of B) { const drag = 1 - Math.exp(-u * 2.2), vx = b.vx / 2.2 * drag, fall = b.vy / 2.2 * drag + 160 * u;
      at(c, cx + (b.x + vx) * s, cy + (b.y + fall) * s, b.s, b.r * u * .5 + b.r * .2 + Math.sin(u * 3 + b.r) * .4, () => A.bill(c)); } };
    const deckCouple = (c, t) => { at(c, -110, -26, .62, 0, () => A.person(c, { coat: C.red, long: true, beanie: '#3F7FD6', mug: '#fff', t })); at(c, 20, -26, .64, 0, () => A.person(c, { coat: '#2E7D5B', scarf: '#F2C14E', mug: '#F2C14E', t: t + .4 })); };
    const rockers = (c, t) => { c.save(); c.beginPath(); c.rect(-400, -700, 800, 674); c.clip();
      [[-112, 0, '#8E6CCF', true], [42, 1.3, '#3F7FD6', false]].forEach(([x, ph, coat, long]) => { const r = Math.sin(t * 2.2 + ph) * .06;
        at(c, x, -26, .62, r, () => { A.rocker(c, 0); at(c, -6, 96, 1, 0, () => A.person(c, { coat, grey: true, long, t })); }); }); c.restore(); };
    const coffeeWorld = (c, t) => { winterBG(c, 1130); foreground(c, 1130); at(c, 540, 1130, 1.32, 0, () => A.cabinScene(c, { t: t + 3, onDeck: () => deckCouple(c, t) })); snow(c, t + 5, 90); };
    const sunsetBG = (c, gy) => { const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#5E4F93'); g.addColorStop(.45, '#E9788A'); g.addColorStop(.8, '#FFB56B'); g.addColorStop(1, '#FFD89A'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
      const sg = c.createRadialGradient(780, gy - 260, 40, 780, gy - 260, 300); sg.addColorStop(0, 'rgba(255,240,170,.95)'); sg.addColorStop(.35, 'rgba(255,220,130,.6)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = sg; c.fillRect(0, 0, SW, gy);
      circ(c, 780, gy - 260, 95); fs(c, '#FFE9A6', 0);
      c.fillStyle = '#C9708A'; poly(c, [[-50, gy - 40], [160, gy - 250], [330, gy - 120], [560, gy - 330], [760, gy - 140], [930, gy - 280], [1130, gy - 60], [1130, gy + 10], [-50, gy + 10]]); c.fill();
      c.fillStyle = '#FBE3D2'; c.fillRect(0, gy - 10, SW, SH); };
    const sunsetWorld = (c, t) => { sunsetBG(c, 1130); at(c, 540, 1130, 1.32, 0, () => A.cabinScene(c, { t: t + 3, onDeck: () => rockers(c, t) }));
      c.fillStyle = 'rgba(255,120,60,.14)'; c.fillRect(0, 0, SW, SH); };
    const mBurst = burstOf(mkBurst(46, 1.35));
    const machineWorld = (tPull, stops, tFlash) => (c, t) => { winterBG(c, 1100); foreground(c, 1100);
      const lev = t < tPull ? 0 : t < tPull + .16 ? eo((t - tPull) / .16) : 1 - eo((t - tPull - .16) / .35);
      at(c, 540, 1100, 1.2, 0, () => A.cabinScene(c, { t: t + 3, lever: lev, reels: t > tPull + .08 ? { t, stop: stops } : null }));
      mBurst(c, t, tFlash, 540, 1100, 1.2); snow(c, t + 5); };

    if (V === 'A') {
    const tMap = wS('a01', 'average') - .04, tZ0 = wS('a01', 'about') - .34, tCab = wS('a01', 'about'), t55 = wS('a01', '$55,000');
    // 1 · the cabin, already drawn: DID YOU KNOW? (frame 1 = thumbnail)
    shot({ t0: 0, t1: tMap, focus: [540, 760], zoom: [1, 1.15], zoomE: eo,
      world: (c, t) => { winterBG(c, 1080); foreground(c, 1080); at(c, 540, 1080, 1.3, 0, () => A.cabinScene(c, { t: t + 3 })); floaters(c, t + 2, 540, 780); snow(c, t + 5); },
      ui: (c, t) => title(c, 'DID YOU KNOW? 🤔', 250, 104, 0, t, { from0: true }) });
    // 2 · the Poconos map: pin drops, ~30 cabins ripple in, then a zoom punch into one of them
    const tPin = tMap + .06, tLand = tPin + .5, tRip = tLand + .12, hero = ICONS.reduce((b, q) => (q.d > 60 && q.d < b.d ? q : b), { d: 1e9 });
    shot({ t0: tMap, t1: tCab, focus: [540, 800], zoom: [1.02, 1.06],
      cam: t => { const u = ei(inv(tZ0, tCab, t)); return { fx: lerp(540, 540 + hero.x * 1.02, eo(inv(tZ0, tCab, t) * 1.6)), fy: lerp(800, 740 + hero.y * 1.02 - 20, eo(inv(tZ0, tCab, t) * 1.6)), s: 1 + u * 7 }; },
      world: (c, t) => mapWorld(c, t, tPin, tRip),
      ui: (c, t) => title(c, 'POCONOS AIRBNB', 250, 96, tMap + .05, t, { color: '#fff' }) });
    // 3 · the hero cabin: $0 → $55,000 counter, lands with a shake, bills burst; then "?" + magnifier + BUT HOW MUCH DO YOU KEEP?
    const tC0 = tCab + .1, tC1 = tC0 + 1.2, tQ = wS('a01', 'last') + .05, tKeep = tQ + .32, tMag = tQ + .65;
    const BURST = Array.from({ length: 22 }, (_, i) => { const w = [[-90, -223], [0, -223], [90, -223], [-98, -102], [98, -102], [0, -372]][i % 6]; return { x: w[0], y: w[1], vx: (hash(i * 3.7) - .5) * 900, vy: -500 - hash(i * 1.9) * 700, r: (hash(i) - .5) * 6 }; });
    const burst = (c, t, t0, cx, cy, s) => { if (t < t0) return; const u = t - t0; for (const b of BURST) { const drag = 1 - Math.exp(-u * 2.2), vx = b.vx / 2.2 * drag, fall = b.vy / 2.2 * drag + 160 * u;
      at(c, cx + (b.x + vx) * s, cy + (b.y + fall) * s, .9, b.r * u * .5 + b.r * .2 + Math.sin(u * 3 + b.r) * .4, () => A.bill(c)); } };
    shot({ t0: tCab, t1: S.a02, focus: [540, 820], zoom: [1, 1.05], bumps: [[tCab, .15]], shakes: [[tC1, 16]],
      world: (c, t) => { winterBG(c, 1100); foreground(c, 1100); at(c, 540, 1100, 1.05, 0, () => A.cabinScene(c, { t: t + 3, pines: 'both' })); burst(c, t, tC1, 540, 1100, 1.05); snow(c, t + 5);
        if (t > tQ) at(c, 540, 830, 1.05, -.08, () => A.qmark(c, eo(inv(tQ, tQ + .28, t))));
        if (t > tMag) at(c, lerp(1250, 735, eo(inv(tMag, tMag + .35, t))), 860 + Math.sin((t - tMag) * 3) * 14, 1, Math.sin((t - tMag) * 2.6) * .12, () => A.magnifier(c)); },
      ui: (c, t) => { const v = Math.round(55000 * eo(inv(tC0, tC1, t))); const land = t >= tC1;
        sayS(c, '$' + v.toLocaleString('en-US'), TX + (land ? Math.sin(t * 60) * 12 * Math.exp(-(t - tC1) * 8) : 0), 250, 168, land ? 1 + .25 * Math.exp(-(t - tC1) * 7) : .9 + .1 * eo(inv(tC0, tC1, t)), { color: C.green, outline: 26 });
        title(c, '/ YEAR 💰', 385, 84, tC1, t, { color: C.green });
        title(c, 'BUT HOW MUCH', 500, 80, tKeep, t); title(c, 'DO YOU KEEP? 👀', 596, 80, tKeep + .08, t); } });

    } else hookB();

    // 4 · the board scene: cabin + stack on the left, the money board on the right (a02 … a06)
    const BX = 560, BY = 370, BW = 342, BH = 730, CAB = [232, 1090, .7], STK = [458, 1090];
    const ID2 = V === 'A' ? 'a02' : 'b02', tBoard = V === 'A' ? S.a02 : wS('b02', "let's") - .06;
    const tTag = wS(ID2, '$250,000'), tSmall = wS(ID2, 'smaller'), tDial = tSmall - .25;
    const t14 = wS('a03', '14'), t3500 = wS('a03', '$3,500'), t42 = wS('a03', '$42,000');
    const CHK = [4, 5, 6, 11, 12, 13, 18, 19, 20, 25, 26, 27, 2, 23].sort((a, b) => a - b).map((i, k) => ({ i, t0: t14 + .05 + k * .058 }));
    const fly0 = wS('a03', "that's") - .05;
    const costT = { tax: wS('a04', 'taxes'), ins: wS('a04', 'insurance'), util: wS('a04', 'heat'), tool: wS('a05', 'repairs'), app: wS('a05', "airbnb's"), broom: wS('a05', 'cleaning') };
    const amtT = { tax: wS('a04', '$5,000'), ins: wS('a04', '$2,000'), util: wS('a04', '$4,000'), tool: wS('a05', '$3,000'), app: wS('a05', '$1,300'), broom: wS('a05', 'covers') };
    const SLOT = { tax: [105, 470], ins: [265, 470], tool: [425, 470], util: [140, 652], app: [330, 652], broom: [478, 652] };
    const TAKE = { tax: 3, ins: 1, util: 2, tool: 2, app: 1, broom: 0 };
    const tPile = wS('a06', '$15,300') - .1, PILE = { tax: [220, 640, -.3], ins: [340, 610, .25], util: [262, 520, -.08], tool: [380, 700, .4], app: [150, 570, -.45] };
    const stackN = t => { let n = 0; for (const q of CHK) n += t > fly0 + CHK.indexOf(q) * .05 + .35 ? 1 : 0; if (t > t42) n = Math.round(lerp(14, 24, eo(inv(t42, t42 + .5, t))));
      for (const k in TAKE) for (let j = 0; j < TAKE[k]; j++) if (t > amtT[k] + j * .09 + .05) n--; return Math.max(0, n); };
    const boardLines = t => {
      const L = [], col = t < S.a04 - .1;
      if (col) { L.push({ amt: '$250 × 14', label: 'a night × nights a month', k: inv(t14, t14 + .3, t), color: INK });
        L.push({ amt: '$3,500 / mo', label: 'per month', k: inv(t3500, t3500 + .3, t), color: C.green });
        L.push({ amt: '$42,000 / yr', label: 'per year', k: inv(t42, t42 + .3, t), color: C.green, big: true }); return L; }
      L.push({ amt: '+ $42,000', label: 'per year', color: C.green, gap: 72 });
      const R = [['tax', '− $5,000', 'taxes'], ['ins', '− $2,000', 'insurance'], ['util', '− $4,000', 'heat, power, internet'], ['tool', '− $3,000', 'repairs & supplies'], ['app', '− $1,300', 'Airbnb fee']];
      for (const [k, a, l] of R) L.push({ amt: a, label: l, color: C.red, k: inv(amtT[k], amtT[k] + .3, t), gap: 72 });
      L.push({ amt: '$0', label: 'cleaning: guest pays', color: C.green, k: inv(amtT.broom, amtT.broom + .3, t), tick: inv(amtT.broom + .15, amtT.broom + .45, t), gap: 76 });
      L.push({ amt: '− $15,300', label: 'costs per year', color: C.red, big: true, rule: true, k: inv(tPile, tPile + .3, t) });
      return L; };
    const boardWorld = (c, t) => {
      paperBG(c);
      c.fillStyle = '#fff'; ell(c, 290, 1112, 300, 44); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
      at(c, CAB[0], CAB[1], CAB[2], 0, () => { at(c, -300, 14, 1, 0, () => A.pine(c, 280)); A.cabin(c, { t: t + 3 }); });
      at(c, STK[0], STK[1], 1, 0, () => A.stack(c, stackN(t)));
      // the swinging price tag (a02)
      if (t < S.a03 && t > tTag - .1) { const sw = .22 * Math.exp(-(t - tTag) * 1.2) * Math.sin((t - tTag) * 5) + .04 * Math.sin(t * 2.1);
        const dy = (1 - eo(inv(tTag - .1, tTag + .2, t))) * -300; at(c, 96, 400 + dy, 1, 0, () => { c.rotate(sw); line(c, 0, 0, 0, 62, 4); c.translate(46, 62); A.priceTag(c, '$250,000'); }); at(c, 96, 400 + dy, 1, 0, () => { circ(c, 0, 0, 13); fs(c, C.red, 4); circ(c, -4, -4, 4); fs(c, '#FF9EA2', 0); }); }
      // the calendar: 14 nights get a green check, then the checks fly into the stack as bills (a03)
      if (t > S.a03 - .05 && t < S.a04 - .05) { const k = back(inv(S.a03, S.a03 + .3, t)); at(c, 60 + 200 * (1 - k), 390, k, 0, () => A.calendar(c, 30, CHK.filter((_, j) => t < fly0 + j * .05), t));
        CHK.forEach((q, j) => { const f0 = fly0 + j * .05, u = inv(f0, f0 + .4, t); if (u <= 0 || u >= 1) return; const x0 = 60 + 34 + (q.i % 7) * 55.3, y0 = 390 + 100 + Math.floor(q.i / 7) * 54;
          at(c, lerp(x0, STK[0], eio(u)), lerp(y0, STK[1] - 14 * j - 30, eio(u)) - Math.sin(u * Math.PI) * 120, .6 + .3 * u, u * 3, () => A.bill(c)); }); }
      // cost icons slide in from the left, bills fly off the stack into them (a04, a05); then they pile up (a06)
      if (t > S.a04 - .05) for (const k of ['broom', 'tax', 'ins', 'util', 'tool', 'app']) { const t0 = costT[k]; if (t < t0 - .05) continue;
        const [sx, sy] = SLOT[k], u = eo(inv(t0 - .05, t0 + .3, t)); let x = lerp(-220, sx, u), y = sy, r = (1 - u) * -.6, s = .8;
        if (PILE[k] && t > tPile) { const v = eio(inv(tPile + Object.keys(PILE).indexOf(k) * .07, tPile + Object.keys(PILE).indexOf(k) * .07 + .45, t)); x = lerp(x, PILE[k][0], v); y = lerp(y, PILE[k][1], v) - Math.sin(v * Math.PI) * 80; r = lerp(r, PILE[k][2], v); s = lerp(.8, .84, v); }
        const sq = 1 + .14 * Math.exp(-(t - amtT[k]) * 10) * (t > amtT[k] ? Math.sin((t - amtT[k]) * 30) : 0);
        at(c, x, y, s * sq, r, () => A.icon(c, k));
        for (let j = 0; j < TAKE[k]; j++) { const f0 = amtT[k] + j * .09, v = inv(f0, f0 + .38, t); if (v <= 0 || v >= 1) continue;
          at(c, lerp(STK[0], sx, eio(v)), lerp(STK[1] - 300, sy, eio(v)) - Math.sin(v * Math.PI) * 90, .55, v * 4, () => A.bill(c)); } }
      at(c, BX, BY, 1, 0, () => A.board(c, BW, BH, 'THE MATH', boardLines(t)));
      // the dial turned down from 55K (a02)
      if (t < S.a03 && t > tDial) { const k = back(inv(tDial, tDial + .3, t)), a = lerp(1.0, -.95, eio(inv(tSmall + .1, tSmall + .95, t)));
        at(c, BX + BW / 2 - 10, 720, .9 * k, 0, () => { A.dial(c, a, [['55K', 1.0, C.green], ['42K', -.95, C.green]]); at(c, Math.sin(a) * 60 + 30, -Math.cos(a) * 60 + 40, 1, a * .6, () => A.hand(c)); }); }
    };
    const boardUI = (c, t) => {
      title(c, '$250,000 CABIN', 200, 92, tTag, t, { t1: S.a03 });
      title(c, 'SMALLER NUMBERS ✅', 300, 66, tSmall, t, { t1: S.a03, color: C.green });
      title(c, '$3,500 / MONTH', 230, 92, t3500, t, { t1: t42, color: C.green });
      title(c, '$42,000 / YEAR', 230, 100, t42, t, { t1: S.a04 - .05, color: C.green });
      title(c, 'NOW THE COSTS 👇', 230, 86, S.a04 + .05, t, { t1: amtT.tax, color: C.red });
      const POP = [['tax', '− $5,000'], ['ins', '− $2,000'], ['util', '− $4,000'], ['tool', '− $3,000'], ['app', '− $1,300']];
      POP.forEach(([k, s], i) => title(c, s, 240, 124, amtT[k], t, { t1: i < 4 ? Math.min(costT[POP[i + 1][0]], amtT[POP[i + 1][0]]) : costT.broom, color: C.red, shake: true }));
      title(c, 'CLEANING?', 240, 100, costT.broom, t, { t1: wS('a05', "guest's") });
      title(c, 'GUEST PAYS ✅', 240, 100, wS('a05', "guest's"), t, { t1: S.a06, color: C.green });
      title(c, 'COSTS: $15,300', 240, 110, tPile, t, { t1: S.a07, color: C.red, shake: true });
    };
    const sec = [tBoard, S.a03, S.a04, S.a05, S.a06, S.a07];
    for (let i = 0; i < 5; i++) shot({ t0: sec[i], t1: sec[i + 1], focus: [540, 760], zoom: [1, 1.04], bumps: [[sec[i], i ? .07 : .12]], shakes: i >= 2 ? Object.values(amtT).filter(x => x > sec[i] && x < sec[i + 1] && i < 4).map(x => [x, 7]).concat(i === 4 ? [[tPile, 9]] : []) : [],
      world: boardWorld, ui: boardUI });

    // 5 · YOU KEEP: happy cabin + the (smaller but still big) green stack
    const tK = wS('a07', 'keep'), t267 = wS('a07', '$26,700'), t22 = wS('a07', '$2,200'), tBef = wS('a07', 'before');
    shot({ t0: S.a07, t1: S.a08, focus: [540, 820], zoom: [1, 1.05], bumps: [[S.a07, .12], [t267, .06]],
      world: (c, t) => { winterBG(c, 1060); foreground(c, 1060, 420); at(c, 400, 1060, .95, 0, () => A.cabinScene(c, { t: t + 3, pines: 'left', happy: eo(inv(tK, tK + .4, t)), moundW: 1100 }));
        at(c, 770, 1072, 1.2, 0, () => A.stack(c, 15 + (t > t267 ? Math.round(2 * Math.exp(-(t - t267) * 3)) : 0), { seed: 5 }));
        if (t > t267) { const u = t - t267; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (hash(i * 4) - .5) * 1.6, v = 700 + hash(i) * 500, d = (1 - Math.exp(-u * 3)) / 3;
          if (u < 2.5) at(c, 770 + Math.cos(a) * v * d, 880 + Math.sin(a) * v * d + 300 * u * u * .5, .8, u * (hash(i * 9) - .5) * 6, () => A.bill(c)); }
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 60 + eo(clamp(u / .5)) * 150; if (u < .6) { c.save(); c.globalAlpha = 1 - u / .6; line(c, 770 + Math.cos(a) * r, 860 + Math.sin(a) * r, 770 + Math.cos(a) * (r + 40), 860 + Math.sin(a) * (r + 40), 9, C.gold); c.restore(); } } }
        snow(c, t + 5, 50); },
      ui: (c, t) => { title(c, 'YOU KEEP:', 190, 80, tK, t); title(c, '$26,700 / YR', 300, 124, t267, t, { color: C.green, shake: true });
        title(c, '≈ $2,200 / MO', 430, 96, t22, t, { color: C.green }); title(c, 'before mortgage', 520, 48, tBef, t, { color: '#fff' }); } });

    // 6 · the scale: $2,200 vs MORTGAGE; guests with suitcases pay the bank
    const tLess = wS('a08', 'less'), tBag = wS('a08', '$2,200'), tIf = wS('a08', 'if'), tG = wS('a08', 'guests');
    const SC = [470, 1110, 1.15];
    shot({ t0: S.a08, t1: V === 'A' ? S.a09 : S.b09, focus: [540, 800], zoom: [1, 1.05], bumps: [[S.a08, .12]],
      world: (c, t) => { paperBG(c); c.fillStyle = '#fff'; ell(c, 480, 1120, 470, 40); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        const tilt = .2 * eo(inv(tBag + .25, tBag + .85, t)) + (t > tBag + .25 ? .03 * Math.sin((t - tBag) * 9) * Math.exp(-(t - tBag - .25) * 3) : 0);
        at(c, SC[0], SC[1], SC[2], 0, () => A.scale(c, tilt, () => { if (t > tBag - .2) at(c, 0, -(1 - bounce(inv(tBag - .2, tBag + .25, t))) * 600, .82, 0, () => A.bag(c, '$2,200')); },
          () => at(c, 0, -2, .82 * (1 + (t > wS('a08', 'mortgage') ? .08 * Math.exp(-(t - wS('a08', 'mortgage')) * 5) * Math.sin((t - wS('a08', 'mortgage')) * 25) : 0)), 0, () => A.bank(c, 'MORTGAGE'))));
        // the bank's position (right pan) in screen space, for the coins
        const bx = SC[0] + Math.cos(-tilt) * 280 * SC[2], by = SC[1] + (-330 - Math.sin(-tilt) * 280 + 150 - 80) * SC[2];
        [0, 1, 2].forEach(i => { const t0 = tIf - .2 + i * .32, u = t - t0; if (u < 0) return; const x = Math.min(-80 + u * 360, 420 + i * 66) ;
          at(c, x + 20, 1120, .8, 0, () => A.guest(c, u * 1.6, ['#E07A5F', '#3D9970', '#8E6CCF'][i]));
          for (let j = 0; j < 2; j++) { const c0 = tG - .1 + i * .22 + j * .12, v = inv(c0, c0 + .5, t); if (v <= 0 || v >= 1) continue;
            at(c, lerp(x + 60, bx, v), lerp(1000, by, v) - Math.sin(v * Math.PI) * 190, 1, v * 6, () => A.coin(c, 20)); } }); },
      ui: (c, t) => { title(c, 'MORTGAGE < $2,200?', 220, 84, tLess, t, { t1: tIf }); title(c, 'MORTGAGE < $2,200? ✅', 220, 84, tIf, t, { d: .2, b: 1.2 });
        title(c, 'YOUR GUESTS PAY IT', 330, 76, tG, t, { color: C.green }); } });

    if (V === 'A') {
    // 7 · + YOU OWN IT: the couple on the deck with coffee, snow, chimney smoke
    const tOwn = wS('a09', 'own');
    shot({ t0: S.a09, t1: S.a10, focus: [540, 860], zoom: [1, 1.06], bumps: [[S.a09, .1]],
      world: coffeeWorld,
      ui: (c, t) => title(c, '+ YOU OWN IT 🏡', 250, 100, tOwn, t) });
    } else stripsB();
    // ═════ B hook (0–5.5 s): a checklist builds at the top; vacation home → (whip pan) → place to retire → money machine; then the map + $55,000
    function hookB() {
      const tW = wS('b01', 'a', 1) - .04, tAnd = wS('b01', 'and') - .04, tMoney = wS('b01', 'money'), tPull = tMoney + .08, tMach = wS('b01', 'machine');
      const stops = [tMach + .02, tMach + .17, tMach + .32], tFlash = tMach + .5;
      const check3 = (c, t, n, t3) => { title(c, '✅ VACATION HOME 🏔️', 170, 76, 0, t, { from0: true });
        if (n > 1) title(c, '✅ PLACE TO RETIRE 🌅', 262, 76, tW + .06, t);
        if (n > 2 && t > t3) title(c, '✅ MONEY MACHINE 💵', 380, 106, t3, t, { color: C.gold, shake: true, b: 2.6 }); };
      shot({ t0: 0, t1: tW, focus: [540, 1000], zoom: [1.3, 1.46], zoomE: eo, world: coffeeWorld, ui: (c, t) => check3(c, t, 1) });
      shot({ t0: tW, t1: tAnd, whip: true, focus: [540, 1000], zoom: [1.32, 1.4], world: sunsetWorld, ui: (c, t) => check3(c, t, 2) });
      shot({ t0: tAnd, t1: S.b02, focus: [540, 880], zoom: [1.25, 1.3], bumps: [[tAnd, .1], [tMoney, .15]], shakes: [[tFlash, 18]], flash: [tFlash, 2 / 30],
        world: machineWorld(tPull, stops, tFlash), ui: (c, t) => check3(c, t, 3, tFlash) });
      // the map: pin on "Poconos", cabins ripple on "average Airbnb", the counter rolls on "$55,000"
      const tPin = S.b02 + .05, tRip = wS('b02', 'average') - .05, tC0 = wS('b02', '$55,000'), tC1 = tC0 + 1.2, tB = wS('b02', "let's") - .06;
      shot({ t0: S.b02, t1: tB, focus: [540, 760], zoom: [1, 1.06], bumps: [[S.b02, .12]], shakes: [[tC1, 14]],
        world: (c, t) => mapWorld(c, t, tPin, tRip),
        ui: (c, t) => { title(c, 'POCONOS AIRBNB', 250, 96, S.b02 + .05, t, { t1: tC0 });
          if (t >= tC0) { const v = Math.round(55000 * eo(inv(tC0, tC1, t))), land = t >= tC1;
            sayS(c, '$' + v.toLocaleString('en-US'), TX + (land ? Math.sin(t * 60) * 12 * Math.exp(-(t - tC1) * 8) : 0), 230, 164, land ? 1 + .25 * Math.exp(-(t - tC1) * 7) : .9 + .1 * eo(inv(tC0, tC1, t)), { color: C.green, outline: 26 });
            title(c, '/ YEAR 💰', 362, 80, tC1, t, { color: C.green }); title(c, '(Poconos average)', 1290, 46, tC1 + .1, t); } } });
    }
    // ═════ B recap: 3 vertical strips pop in (coffee, sunset, money machine), then slide together into ONE cabin
    function stripsB() {
      const t1 = wS('b09', 'vacation') - .05, t2 = wS('b09', 'place') - .05, t3 = wS('b09', 'money-making') - .05, tAll = wS('b09', 'all') - .04, tOne = tAll + .34;
      const worlds = [coffeeWorld, sunsetWorld, machineWorld(-10, [-5, -5, -5], 1e9)], T0 = [t1, t2, t3], tops = ['#CFE3F4', '#5E4F93', '#CFE3F4'], bots = ['#fff', '#FBE3D2', '#fff'];
      shot({ t0: S.b09, t1: tOne, focus: [540, 960], zoom: [1, 1.03], bumps: [[t1, .04], [t2, .04], [t3, .04]],
        world: (c, t) => { paperBG(c); const u = eio(inv(tAll, tOne, t));
          for (let i = 0; i < 3; i++) { if (t < T0[i]) continue; const k = back(inv(T0[i], T0[i] + .3, t), 1.4);
            const x0 = i * 360 + (1 - i) * 360 * u, yo = (1 - k) * -1920;
            c.save(); c.beginPath(); c.rect(x0, 0, 360, SH); c.clip(); c.translate(0, yo);
            const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, tops[i]); g.addColorStop(.5, tops[i]); g.addColorStop(.62, bots[i]); g.addColorStop(1, bots[i]); c.fillStyle = g; c.fillRect(x0, 0, 360, SH);
            c.translate(x0 + 180, 980); c.scale(.74, .74); c.translate(-540, -980); worlds[i](c, t); c.restore();
            c.save(); c.translate(0, yo); rr(c, x0 - 7, -10, 14, SH + 20, 6); fs(c, '#fff', 4); c.restore(); } },
        ui: (c, t) => { if (t < tAll) { title(c, '✅ VACATION HOME', 170, 74, t1, t); title(c, '✅ PLACE TO RETIRE', 262, 74, t2, t); title(c, '✅ MONEY MACHINE 💵', 372, 96, t3, t, { color: C.gold }); }
          else title(c, '✅ ✅ ✅', 230, 100, tAll, t); } });
      shot({ t0: tOne, t1: S.a10, focus: [540, 780], zoom: [1, 1.05], bumps: [[tOne, .14]],
        world: (c, t) => { winterBG(c, 1080); foreground(c, 1080); at(c, 540, 1080, 1.3, 0, () => A.cabinScene(c, { t: t + 3, onDeck: () => deckCouple(c, t) })); floaters(c, t + 2, 540, 780); snow(c, t + 5); },
        ui: (c, t) => { title(c, '✅ ✅ ✅', 190, 80, tOne - 10, t); title(c, 'ALL IN ONE CABIN', 310, 104, tOne, t, { color: C.gold, shake: true }); } });
    }

    // 8 · CTA: the cabin with the money floating (like frame 1), logo, COMMENT "AIRBNB"
    const tCom = wS('a10', 'comment'), tEnd = lineEnd('a10') + .25;
    const ctaWorld = (c, t) => { winterBG(c, 1080); foreground(c, 1080); at(c, 540, 1080, 1.3, 0, () => A.cabinScene(c, { t: t + 3, onDeck: V === 'B' ? () => deckCouple(c, t) : null })); floaters(c, t + 2, 540, 780); snow(c, t + 5); };
    shot({ t0: S.a10, t1: tEnd, focus: [540, 760], zoom: [1.04, 1.08], bumps: [[S.a10, .1], [tCom, .05]], world: ctaWorld,
      ui: (c, t) => { card(c, 56, 80, 96); title(c, 'RUN THE NUMBERS?', 340, 80, S.a10 + .05, t, { t1: tCom }); title(c, 'COMMENT "AIRBNB" 👇', 340, 92, tCom, t, { color: C.green }); disclaimer(c, t, tCom); } });
    // 9 · end card (the last frame matches the first: cabin + money)
    shot({ t0: tEnd, t1: END + 1, focus: [540, 760], zoom: [1.08, 1.1], world: ctaWorld, ui: (c, t) => endCard(c, t, tEnd) });
  }

  function endCard(c, t, t0) {
    const k = eo(inv(t0, t0 + .35, t)); card(c, 56, 80, 96);
    c.save(); c.globalAlpha = k; rr(c, 90, 1150, 780, 250, 34); fs(c, 'rgba(255,255,255,.94)', 5);
    say(c, 'Ashwood Real Estate', TX, 1218, 58, { color: INK, outline: 0, shadow: false }); say(c, 'Licensed in PA', TX, 1290, 44, { color: C.grey, outline: 0, weight: 800, shadow: false });
    say(c, 'Example numbers. Results vary.', TX, 1354, 32, { color: C.grey, outline: 0, weight: 700, shadow: false }); c.restore();
    title(c, 'COMMENT "AIRBNB" 👇', 340, 92, t0 - 10, t, { color: C.green });
  }

  // ───────── captions: word by word, 1–3 words a chunk, money in green, costs in red
  const GREEN = new Set(['$55,000', '$250', '$3,500', '$42,000', '$26,700', '$2,200']), RED = new Set(['$5,000', '$2,000', '$4,000', '$3,000', '$1,300', '$15,300']);
  const chunks = [];
  for (const id of TL.order) { let cur = [];
    const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
    for (const [w, s, e] of WD[id]) { const disp = w.replace(/[.,:]+$/, '').toUpperCase(), key = w.replace(/[.,:?!]+$/, '');
      cur.push({ w: disp, s: S[id] + s, e: S[id] + e, col: GREEN.has(key) ? C.green : RED.has(key) ? C.red : '#fff' });
      if (/[.,?!:]$/.test(w) || cur.length >= 3 || /^\$/.test(key)) flush(); }
    flush(); }
  chunks.forEach((ch, i) => { ch.t0 = ch[0].s; const nx = chunks[i + 1]; ch.t1 = Math.min(nx ? nx[0].s : 1e9, ch[ch.length - 1].e + .45); });
  function captions(c, t) {
    const ch = chunks.find(q => t >= q.t0 - .02 && t < q.t1); if (!ch) return;
    let size = 92; c.font = `900 ${size}px Montserrat`; const gap = size * .36;
    const ws = ch.map(q => textW(c, q.w, size)), tot = ws.reduce((a, b) => a + b, 0) + gap * (ch.length - 1); if (tot > MAXW) size *= MAXW / tot;
    const k = size / 92; let x = TX - tot * k / 2;
    ch.forEach((q, i) => { const w = ws[i] * k; if (t >= q.s - .03) { const p = 1 + .14 * Math.exp(-(t - q.s) * 14); sayS(c, q.w, x + w / 2, 1150, size, p, { color: q.col, outline: size * .17 }); } x += w + gap * k; });
  }

  // ───────── render
  function drawShot(c, sh, t) {
    let fx = sh.focus[0], fy = sh.focus[1], s = lerp(sh.zoom[0], sh.zoom[1], (sh.zoomE ?? (u => u))(inv(sh.t0, sh.t1, t)));
    if (sh.cam) { const q = sh.cam(t); fx = q.fx; fy = q.fy; s *= q.s; }
    for (const [tb, amp] of sh.bumps) if (t >= tb) { const u = t - tb; s *= 1 + amp * (u < 4 / 30 ? eo(u / (4 / 30)) : Math.exp(-(u - 4 / 30) * 2.2)); }
    let ox = 0, oy = 0; for (const [ts, amp] of sh.shakes) if (t >= ts && t < ts + .4) { const d = Math.exp(-(t - ts) * 10) * amp; ox += Math.sin(t * 91) * d; oy += Math.cos(t * 73) * d; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, SW, SH);
    c.translate(fx + ox, fy + oy); c.scale(s, s); c.translate(-fx, -fy); sh.world(c, t); c.restore();
    c.save(); c.translate(ox * .5, oy * .5); sh.ui?.(c, t); c.restore();
    if (sh.flash && t >= sh.flash[0] && t < sh.flash[0] + sh.flash[1]) { c.fillStyle = '#fff'; c.fillRect(0, 0, SW, SH); }
  }
  const OFF = [0, 1].map(() => { const e = document.createElement('canvas'); e.width = SW; e.height = SH; return e; });
  const WH = 2 / 30;
  function render(c, t) {
    t = clamp(t, 0, END - 1e-4);
    const wi = shots.findIndex(q => q.whip && t >= q.t0 - WH && t < q.t0 + WH);
    if (wi > 0) {                                  // whip pan (camera pans left): 4 frames of horizontal motion blur between two shots
      const u = (t - (shots[wi].t0 - WH)) / (2 * WH), A0 = OFF[0].getContext('2d'), B0 = OFF[1].getContext('2d');
      drawShot(A0, shots[wi - 1], Math.min(t, shots[wi].t0 - 1e-3)); drawShot(B0, shots[wi], Math.max(t, shots[wi].t0));
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, SW, SH);
      const N = 14; for (const [cv, base] of [[OFF[0], eio(u) * SW], [OFF[1], -(1 - eio(u)) * SW]]) for (let k = 0; k < N; k++) { c.globalAlpha = 1 / (k + 1); c.drawImage(cv, base + (k / (N - 1) - .5) * 340, 0); }
      c.restore();
    } else drawShot(c, shots.find(q => t >= q.t0 && t < q.t1) || shots[shots.length - 1], t);
    c.save(); captions(c, t); c.restore();
  }
  return { dur: END, render, shots };
}
