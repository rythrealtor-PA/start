// The house: a cozy Poconos living room (gray couch, stone fireplace, a big window to a snowy backyard with pines,
// the front door on the left) and the backyard outside. World units: the room is 0..2600 wide, the wall meets
// the floor at FLOOR_Y; people stand on the floor at about y = 1420..1560.
import { TAU, clamp, lerp, ell, rect, rrect, move, path, blob, tube, line, spline, shade, tint, mix, INK, OW, hash, noise1, softShadow } from './kit.js';

export const FLOOR_Y = 1200, ROOM_W = 2600;
const WALL = '#EBDCC8', WALL_D = '#DCC8AE', FLOOR = '#C48C5C', FLOOR_D = '#A9724A', TRIM = '#FBF7F0';

function pine(g, x, y, h, snow = true, col = '#2F6B4F') {
  line(g, [[x, y], [x, y - h * .2]], h * .07, '#6B4A33');
  for (let i = 0; i < 3; i++) {
    const w = h * (.34 - i * .075), yb = y - h * (.16 + i * .24), yt = yb - h * .42;
    blob(g, [[x - w, yb], [x, yt], [x + w, yb]], { fill: shade(col, 1 - i * .06), ow: 3.5 });
    if (snow) blob(g, [[x - w * .55, yt + h * .26], [x, yt + 2], [x + w * .55, yt + h * .26], [x + w * .2, yt + h * .2], [x, yt + h * .26], [x - w * .2, yt + h * .2]], { fill: '#FFFFFF', ow: 0 });
  }
}
export function snowfall(g, x0, y0, x1, y1, t, n = 60, seed = 3, size = 1) {
  g.save(); g.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++) {
    const sp = 40 + hash(i, seed) * 50, x = x0 + ((hash(i, seed, 1) * (x1 - x0) + Math.sin(t * .9 + i) * 18) % (x1 - x0) + (x1 - x0)) % (x1 - x0), y = y0 + ((hash(i, seed, 2) * (y1 - y0) + t * sp) % (y1 - y0));
    g.globalAlpha = .5 + hash(i, seed, 3) * .5; g.beginPath(); g.arc(x, y, (2.5 + hash(i, seed, 4) * 3.5) * size, 0, TAU); g.fill();
  }
  g.restore();
}
// the backyard seen through the window / at the door: sky, snow field, pines, a fence
export function yardView(g, x0, y0, x1, y1, t, o = {}) {
  g.save(); path(g, rect(x0, y0, x1 - x0, y1 - y0)); g.clip();
  const sky = g.createLinearGradient(0, y0, 0, y1); sky.addColorStop(0, '#B7CFE2'); sky.addColorStop(1, '#E6EEF4'); g.fillStyle = sky; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const hz = lerp(y0, y1, .58);
  blob(g, spline([[x0 - 40, hz + 30], [x0 + (x1 - x0) * .3, hz - 40], [x0 + (x1 - x0) * .7, hz - 10], [x1 + 40, hz - 50], [x1 + 40, y1 + 40], [x0 - 40, y1 + 40]], true, 8), { fill: '#AFC3D6', ow: 0 });
  for (let i = 0; i < 7; i++) pine(g, x0 + (i + .3) / 7 * (x1 - x0) + hash(i, 4) * 40, hz + 10 + hash(i, 5) * 20, 150 + hash(i, 6) * 90, true, '#3C7A5C');
  g.fillStyle = '#F7FAFC'; g.fillRect(x0, hz + 20, x1 - x0, y1 - hz);
  for (let i = 0; i < 9; i++) { const fx = x0 + 30 + i * (x1 - x0 - 60) / 8; line(g, [[fx, hz + 70], [fx, hz + 120]], 7, '#9C7A5B'); }
  line(g, [[x0, hz + 84], [x1, hz + 84]], 6, '#9C7A5B'); line(g, [[x0, hz + 106], [x1, hz + 106]], 6, '#9C7A5B');
  if (o.snow !== false) snowfall(g, x0, y0, x1, y1, t, 46, 11, .9);
  g.restore();
}
function flames(g, cx, by, w, t) {
  const glow = g.createRadialGradient(cx, by - 40, 10, cx, by - 40, w * 1.4); glow.addColorStop(0, 'rgba(255,180,80,.55)'); glow.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = glow; g.fillRect(cx - w * 1.5, by - w * 1.6, w * 3, w * 1.8);
  for (const [k, col, hk] of [[1, '#F2652F', 1], [.7, '#F7A531', .78], [.42, '#FBE27A', .55]]) for (let i = -2; i <= 2; i++) {
    const x = cx + i * w * .2 * k, h = w * .9 * hk * (1 - Math.abs(i) * .18) * (1 + .18 * noise1(t * 5 + i * 3, 7)), sw = Math.sin(t * 6 + i) * 8;
    blob(g, spline([[x - w * .13 * k, by], [x - w * .08 * k + sw * .4, by - h * .5], [x + sw, by - h], [x + w * .1 * k + sw * .3, by - h * .45], [x + w * .13 * k, by]], true, 6), { fill: col, ow: 0 });
  }
  for (const dx of [-60, 0, 60]) blob(g, rrect(cx + dx - 46, by - 18, 92, 24, 11), { fill: '#7A4A2E', ow: 4 });
}
// The room in world units, drawn at the current transform. t for the fire, snow, and the door (door 0 closed .. 1 open).
export function livingRoom(g, t, o = {}) {
  const door = o.door ?? 0;
  // wall
  const wg = g.createLinearGradient(0, 0, 0, FLOOR_Y); wg.addColorStop(0, '#E4D3BC'); wg.addColorStop(1, WALL); g.fillStyle = wg; g.fillRect(-400, -200, ROOM_W + 800, FLOOR_Y + 200);
  for (let x = -400; x < ROOM_W + 400; x += 120) line(g, [[x, -200], [x, FLOOR_Y]], 3, 'rgba(160,130,95,.12)');
  // ceiling: wood with beams, a pendant light
  g.fillStyle = '#B07C50'; g.fillRect(-400, -900, ROOM_W + 800, 760); for (let x = -400; x < ROOM_W + 400; x += 70) line(g, [[x, -900], [x, -140]], 3, 'rgba(90,55,30,.25)');
  blob(g, rect(-400, -170, ROOM_W + 800, 50), { fill: '#8A5D3B', ow: 4 }); blob(g, rect(-400, -126, ROOM_W + 800, 22), { fill: TRIM, ow: 4 });
  for (const bx of [200, 1000, 1800, 2600]) blob(g, rect(bx - 40, -900, 80, 780), { fill: '#8A5D3B', shade: '#74492D', shadeP: rect(bx + 10, -900, 40, 780), ow: 4 });
  // the front door (left)
  const DX = 250, DW = 300, DT = 430;
  blob(g, rect(DX - 26, DT - 26, DW + 52, FLOOR_Y - DT + 26), { fill: TRIM, ow: OW });
  if (door > 0) yardView(g, DX, DT, DX + DW, FLOOR_Y, t, { snow: true });
  else blob(g, rect(DX, DT, DW, FLOOR_Y - DT), { fill: '#1F1A24', ow: 0 });
  const dw = DW * (1 - door * .82);
  blob(g, rect(DX, DT, dw, FLOOR_Y - DT), { fill: '#A06A42', shade: '#8A5733', shadeP: rect(DX + dw * .55, DT, dw, FLOOR_Y - DT), ow: OW, paint: gg => {
    for (const [px, py, pw, ph] of [[.14, .07, .72, .34], [.14, .5, .72, .42]]) { path(gg, rrect(DX + dw * px, DT + (FLOOR_Y - DT) * py, dw * pw, (FLOOR_Y - DT) * ph, 8)); gg.lineWidth = 4; gg.strokeStyle = 'rgba(60,30,15,.45)'; gg.stroke(); }
  } });
  blob(g, ell(DX + dw * .86, DT + (FLOOR_Y - DT) * .52, 13, 13, 16), { fill: '#E8B53A', ow: 4 });
  o.doorKnob && o.doorKnob([DX + dw * .86, DT + (FLOOR_Y - DT) * .52]);
  // picture frames, clock
  blob(g, rect(760, 520, 170, 220), { fill: '#7FA7C9', ow: OW, paint: gg => { gg.fillStyle = '#F2C14E'; gg.beginPath(); gg.arc(845, 600, 34, 0, TAU); gg.fill(); blob(gg, [[760, 740], [820, 640], [870, 700], [930, 610], [930, 740]], { fill: '#4E8A69', ow: 0 }); } });
  blob(g, rect(744, 504, 202, 252), { fill: null, ow: 0 });
  path(g, rect(752, 512, 186, 236)); g.lineWidth = 16; g.strokeStyle = '#7B5537'; g.stroke(); path(g, rect(744, 504, 202, 252)); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  // the big window (centre)
  const WX = 1040, WW = 620, WT = 360, WB = 930;
  blob(g, rect(WX - 34, WT - 34, WW + 68, WB - WT + 90), { fill: TRIM, ow: OW });
  yardView(g, WX, WT, WX + WW, WB, t);
  path(g, rect(WX, WT, WW, WB - WT)); g.save(); g.clip(); g.globalAlpha = .18; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(WX + 80, WT); g.lineTo(WX + 220, WT); g.lineTo(WX + 60, WB); g.lineTo(WX - 80, WB); g.fill(); g.restore();
  line(g, [[WX + WW / 2, WT], [WX + WW / 2, WB]], 16, TRIM, 'butt'); line(g, [[WX, (WT + WB) / 2], [WX + WW, (WT + WB) / 2]], 14, TRIM, 'butt');
  path(g, rect(WX, WT, WW, WB - WT)); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  blob(g, rect(WX - 50, WB + 30, WW + 100, 30), { fill: TRIM, ow: OW });
  // fireplace (right)
  const FX = 1880, FW = 470;
  blob(g, rect(FX, 640, FW, FLOOR_Y - 640), { fill: '#C9B8A3', ow: OW, paint: gg => {
    for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const sx = FX + c * 86 + (r % 2) * 43 - 30, sy = 650 + r * 62; blob(gg, rrect(sx, sy, 78, 54, 16), { fill: shade('#C9B8A3', .9 + hash(r, c) * .16), ow: 2.5, ink: 'rgba(80,60,45,.55)' }); }
  } });
  blob(g, rect(FX - 40, 610, FW + 80, 44), { fill: '#7B5537', shade: '#62432A', shadeP: rect(FX - 40, 640, FW + 80, 20), ow: OW });
  const FBX = FX + 95, FBW = FW - 190, FBT = 860;
  blob(g, spline([[FBX, FLOOR_Y], [FBX, FBT + 60], [FBX + FBW / 2, FBT], [FBX + FBW, FBT + 60], [FBX + FBW, FLOOR_Y]], true, 6), { fill: '#2A2026', ow: OW });
  g.save(); path(g, spline([[FBX, FLOOR_Y], [FBX, FBT + 60], [FBX + FBW / 2, FBT], [FBX + FBW, FBT + 60], [FBX + FBW, FLOOR_Y]], true, 6)); g.clip(); flames(g, FBX + FBW / 2, FLOOR_Y - 14, FBW * .42, t); g.restore();
  // mantle things
  blob(g, rrect(FX + 40, 520, 60, 90, 10), { fill: '#E4613F', ow: 4 }); blob(g, rrect(FX + 120, 560, 120, 50, 8), { fill: '#F2C14E', ow: 4 });
  blob(g, ell(FX + 360, 560, 44, 44, 24), { fill: '#FBF7F0', ow: 4 }); line(g, [[FX + 360, 560], [FX + 360, 532]], 4); line(g, [[FX + 360, 560], [FX + 380, 566]], 4);
  // baseboard + floor
  blob(g, rect(-400, FLOOR_Y - 30, ROOM_W + 800, 34), { fill: TRIM, ow: 4 });
  const fg = g.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 720); fg.addColorStop(0, FLOOR_D); fg.addColorStop(1, FLOOR); g.fillStyle = fg; g.fillRect(-400, FLOOR_Y + 4, ROOM_W + 800, 2400);
  for (let i = 1; i < 12; i++) { const y = FLOOR_Y + 4 + Math.pow(i / 12, 1.6) * 720; line(g, [[-400, y], [ROOM_W + 400, y]], 3, 'rgba(90,50,25,.22)'); }
  for (let i = -8; i < 30; i++) { const x = i * 130; line(g, [[x, FLOOR_Y + 4], [ROOM_W / 2 + (x - ROOM_W / 2) * 2.2, FLOOR_Y + 720]], 2.5, 'rgba(90,50,25,.16)'); }
  // window light on the floor
  g.save(); g.globalAlpha = .16; g.fillStyle = '#FFF6DF'; g.beginPath(); g.moveTo(WX + 20, FLOOR_Y + 6); g.lineTo(WX + WW - 20, FLOOR_Y + 6); g.lineTo(WX + WW + 260, FLOOR_Y + 600); g.lineTo(WX + 120, FLOOR_Y + 600); g.fill(); g.restore();
  // rug
  blob(g, ell(1380, FLOOR_Y + 300, 640, 120, 60), { fill: '#7E95B5', ow: OW, paint: gg => { path(gg, ell(1380, FLOOR_Y + 300, 560, 96, 60)); gg.lineWidth = 8; gg.strokeStyle = '#E9E2D4'; gg.stroke(); } });
  // the couch (in front of the window)
  const CX = 1010, CW = 680, CB = FLOOR_Y + 120;
  softShadow(g, CX + CW / 2, CB + 6, CW * .62, 34, .3);
  blob(g, rrect(CX + 30, CB - 330, CW - 60, 210, 40), { fill: '#98A0AA', shade: '#838B95', shadeP: rect(CX, CB - 200, CW, 100), ow: OW });
  for (let i = 0; i < 3; i++) blob(g, rrect(CX + 60 + i * 190, CB - 310, 180, 150, 30), { fill: '#A7AFB9', shade: '#939BA5', shadeP: rect(CX + 60 + i * 190, CB - 200, 180, 60), ow: 4 });
  blob(g, rrect(CX + 70, CB - 300, 120, 110, 26), { fill: '#E8B53A', ow: 4 }); blob(g, rrect(CX + CW - 190, CB - 300, 120, 110, 26), { fill: '#E4613F', ow: 4 });
  blob(g, rrect(CX + 40, CB - 170, CW - 80, 120, 30), { fill: '#A7AFB9', shade: '#8E96A0', shadeP: rect(CX, CB - 90, CW, 60), ow: OW });
  blob(g, rrect(CX - 10, CB - 230, 90, 210, 36), { fill: '#8E96A0', ow: OW }); blob(g, rrect(CX + CW - 80, CB - 230, 90, 210, 36), { fill: '#8E96A0', ow: OW });
  for (const lx of [CX + 30, CX + CW - 50]) blob(g, rect(lx, CB - 24, 20, 26), { fill: '#5B4031', ow: 3.5 });
  // floor lamp + plant
  line(g, [[CX + CW + 120, CB], [CX + CW + 120, CB - 560]], 8, '#3B3640'); blob(g, ell(CX + CW + 120, CB, 50, 12, 20), { fill: '#3B3640', ow: 3.5 });
  blob(g, [[CX + CW + 50, CB - 560], [CX + CW + 190, CB - 560], [CX + CW + 160, CB - 660], [CX + CW + 80, CB - 660]], { fill: '#F6E7C1', ow: OW });
  g.save(); g.globalAlpha = .22; const lg = g.createRadialGradient(CX + CW + 120, CB - 560, 10, CX + CW + 120, CB - 560, 260); lg.addColorStop(0, '#FFE7A8'); lg.addColorStop(1, 'rgba(255,231,168,0)'); g.fillStyle = lg; g.fillRect(CX + CW - 160, CB - 820, 560, 560); g.restore();
  const PX = 640; blob(g, [[PX - 60, FLOOR_Y + 60], [PX + 60, FLOOR_Y + 60], [PX + 46, FLOOR_Y + 160], [PX - 46, FLOOR_Y + 160]], { fill: '#D9714E', ow: OW });
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .32, L = 150 + hash(i, 9) * 80, tx = PX + Math.cos(a) * L, ty = FLOOR_Y + 60 + Math.sin(a) * L; line(g, [[PX, FLOOR_Y + 60], [tx, ty]], 5, '#3F6E3F'); blob(g, ell(tx, ty, 34, 20, 20, 0, TAU, a + .6), { fill: i % 2 ? '#4E9A5A' : '#5BAE68', ow: 4 }); }
}
