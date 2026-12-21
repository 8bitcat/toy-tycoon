// Ritar företaget: golv, väggrader, tunna väggar, möbler och figurer i djupordning, pratbubblor, byggrutan.
import { T, floorAt, roomAt, isBuildingWall, inBuilding, idx } from './world.js';
import { ROOMS, DAY_END, ECON } from './data.js';
import { COLORS } from './toys.js';
import { drawToy } from './toyart.js';
import { floorImg, wallImg, objImg, objDef, charImg, iconImg, uiDef } from './assets.js';
import { text, C } from './ui.js';

const FLOOR_FALL = { corridor: '#e6e0d4', lobby: '#d9c8a8', wood_light: '#e0b47a', workshop: '#b08860', playmat: '#7fc6e0', factory: '#9a9a96', warehouse: '#b8ae9a', carpet_blue: '#3b6fc2', carpet_red: '#d9493d', tile_blue: '#5fa8e0', lab: '#d8d4cc', staff: '#ee9b5a', grass: '#6cc05a', paving: '#c4bdb0', asphalt: '#5a5658' };
const ROW = { down: 0, up: 1, right: 2, left: 2 };

function drawFloor(ctx, w, x, y) {
  const name = floorAt(w, x, y);
  const im = floorImg(name, x, y);
  if (im) ctx.drawImage(im, x * T, y * T);
  else { ctx.fillStyle = FLOOR_FALL[name] || '#888'; ctx.fillRect(x * T, y * T, T, T); }
}
function wallFace(ctx, name, x, y) {
  const im = wallImg(name);
  if (im) ctx.drawImage(im, x * T, y * T);
  else { ctx.fillStyle = '#e6e0d4'; ctx.fillRect(x * T, y * T, T, T); ctx.fillStyle = '#615a52'; ctx.fillRect(x * T, y * T, T, 4); }
}
// tunn vägg ovanifrån: lodrät (x i px, y0..y1) eller vågrät
function thinV(ctx, x, y0, y1, col = '#c4bdb0') { ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y0, 4, y1 - y0); ctx.fillStyle = col; ctx.fillRect(x - 1, y0, 2, y1 - y0); }
function thinH(ctx, x0, x1, y, col = '#c4bdb0') { ctx.fillStyle = C.ink; ctx.fillRect(x0, y - 4, x1 - x0, 5); ctx.fillStyle = col; ctx.fillRect(x0, y - 3, x1 - x0, 2); ctx.fillStyle = '#948c80'; ctx.fillRect(x0, y - 1, x1 - x0, 1); }

export function drawWorld(ctx, sim, cam, view, opt = {}) {
  const w = sim.w, t = sim.t;
  const x0 = Math.max(0, Math.floor(cam.x / T)), y0 = Math.max(0, Math.floor(cam.y / T));
  const x1 = Math.min(w.W - 1, Math.ceil((cam.x + view.w) / T)), y1 = Math.min(w.H - 1, Math.ceil((cam.y + view.h) / T) + 1);
  // 1. golv
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawFloor(ctx, w, x, y);
  // skräp
  for (const [k, v] of w.litter) {
    const x = k % w.W, y = (k / w.W) | 0;
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    ctx.fillStyle = '#e8c890'; ctx.fillRect(x * T + 6, y * T + 13, 4, 2); ctx.fillRect(x * T + 14, y * T + 9, 3, 2); ctx.fillStyle = '#c89860'; ctx.fillRect(x * T + 11, y * T + 16, 3, 2);
    if (v > 0.6) { ctx.fillStyle = '#fbf7ef'; ctx.fillRect(x * T + 8, y * T + 18, 4, 2); }
  }
  // löpande bandet längst ner på fabriksgolvet (rapporten 21 dec, s21)
  if (sim.S.belt > 0) for (const r of w.rooms.values()) if (r.type === 'factory') drawBelt(ctx, r, sim, t);
  // skolgårdens planer och kritmålningar
  sim.life?.ground(ctx);
  // 2. väggrader: byggnadens norra vägg och varje rums översta rad
  for (let x = w.bx; x < w.bx + w.bw; x++) {
    if (roomAt(w, x, w.by)) continue;
    wallFace(ctx, 'wall_corridor', x, w.by);
  }
  for (const r of w.rooms.values()) {
    const def = ROOMS[r.type];
    for (let x = r.x; x < r.x + r.w; x++) {
      if (r.door.y === r.y && r.door.x === x) { wallFace(ctx, def.wall, x, r.y); wallFace(ctx, 'wall_door_open', x, r.y); continue; }
      wallFace(ctx, def.wall, x, r.y);
    }
  }
  // väggföremål
  for (const o of w.objs.values()) {
    if (!o.wall) continue;
    const im = objImg(o.key, t) || (o.key === 'wall_window' ? wallImg('wall_window') : null);
    if (im) ctx.drawImage(im, o.x * T, o.y * T + T - im.height);
    else { ctx.fillStyle = '#5c3524'; ctx.fillRect(o.x * T + 2, o.y * T + 3, o.fw * T - 4, 10); }
  }
  // korridorens fönster
  for (let x = w.bx + 1; x < w.bx + w.bw - 1; x += 4) if (!roomAt(w, x, w.by) && ![...w.objs.values()].some((o) => o.wall && o.y === w.by && x >= o.x && x < o.x + o.fw)) wallFace(ctx, 'wall_window', x, w.by);
  // 3. tunna väggar
  for (const r of w.rooms.values()) {
    const d = r.door, px0 = r.x * T, px1 = (r.x + r.w) * T, py0 = (r.y + 1) * T, py1 = (r.y + r.h) * T;
    const side = (x, isDoorSide, dy) => {
      if (!isDoorSide) { thinV(ctx, x, py0 - 2, py1); return; }
      thinV(ctx, x, py0 - 2, dy * T); thinV(ctx, x, (dy + 1) * T, py1);
      ctx.fillStyle = '#8f5a32'; ctx.fillRect(x - 2, dy * T, 4, 2); ctx.fillRect(x - 2, (dy + 1) * T - 2, 4, 2);
    };
    side(px0 + 2, d.x === r.x && d.ox < r.x, d.y);
    side(px1 - 2, d.x === r.x + r.w - 1 && d.ox > d.x, d.y);
    if (d.oy > d.y && d.y === r.y + r.h - 1) {
      thinH(ctx, px0, d.x * T, py1); thinH(ctx, (d.x + 1) * T, px1, py1);
      ctx.fillStyle = '#8f5a32'; ctx.fillRect(d.x * T, py1 - 4, 2, 5); ctx.fillRect((d.x + 1) * T - 2, py1 - 4, 2, 5);
    } else thinH(ctx, px0, px1, py1);
  }
  // byggnadens ytterväggar (väster, öster, söder med ingången)
  const bx0 = w.bx * T, bx1 = (w.bx + w.bw) * T, by0 = w.by * T, by1 = (w.by + w.bh) * T;
  const brick = '#a8323a';
  ctx.fillStyle = C.ink; ctx.fillRect(bx0 - 4, by0, 4, by1 - by0); ctx.fillRect(bx1, by0, 4, by1 - by0);
  ctx.fillStyle = brick; ctx.fillRect(bx0 - 3, by0, 2, by1 - by0); ctx.fillRect(bx1 + 1, by0, 2, by1 - by0);
  ctx.fillStyle = C.ink; ctx.fillRect(bx0 - 4, by1 - 1, w.ex * T - bx0 + 4, 5); ctx.fillRect((w.ex + 1) * T, by1 - 1, bx1 - (w.ex + 1) * T + 4, 5);
  ctx.fillStyle = brick; ctx.fillRect(bx0 - 3, by1, w.ex * T - bx0 + 3, 2); ctx.fillRect((w.ex + 1) * T, by1, bx1 - (w.ex + 1) * T + 3, 2);
  ctx.fillStyle = '#8f5a32'; ctx.fillRect(w.ex * T - 2, by1 - 6, 3, 9); ctx.fillRect((w.ex + 1) * T - 1, by1 - 6, 3, 9);
  // takkant ovanför väggraden
  ctx.fillStyle = C.ink; ctx.fillRect(bx0 - 4, by0 - 4, bx1 - bx0 + 8, 4); ctx.fillStyle = brick; ctx.fillRect(bx0 - 3, by0 - 3, bx1 - bx0 + 6, 2);

  // 4. möbler och figurer i djupordning
  const list = [];
  for (const o of w.objs.values()) {
    if (o.wall || o.zone) continue;   // lekplatserna ritas av life.js
    if (o.x + o.fw < x0 - 1 || o.x > x1 + 1 || o.y > y1 + 1 || o.y + o.fh < y0 - 2) continue;
    // vriden bänk: bakifrån står ryggstödet framför den som sitter; från sidan ritas bänken före dem som sitter på den
    const side = o.key === 'bench' && (o.dir === 'left' || o.dir === 'right');
    list.push({ k: side ? (o.y + 1) * T : (o.y + o.fh) * T + (o.dir === 'up' && o.key === 'bench' ? 1 : 0), o });
  }
  // figurer som står eller går på samma ruta ritas bredvid varandra i stället för ovanpå
  const cell = new Map();
  for (const a of sim.agents.values()) {
    a.sx = 0;
    if (a.hide || (!a.path && a.spot)) continue;
    const k = Math.round(a.x * 2) + ',' + Math.round(a.y * 2);
    (cell.get(k) || cell.set(k, []).get(k)).push(a);
  }
  for (const g of cell.values()) if (g.length > 1) { g.sort((p, q) => (p.id < q.id ? -1 : 1)); g.forEach((a, i) => { a.sx = Math.round((i - (g.length - 1) / 2) * 7); }); }
  for (const a of sim.agents.values()) {
    if (a.x < x0 - 1 || a.x > x1 + 1 || a.y < y0 - 1 || a.y > y1 + 2) continue;
    list.push({ k: (a.y + 1) * T + 0.5 + (a.sx || 0) * 0.01, a });
  }
  sim.life?.depth(list);
  list.sort((p, q) => p.k - q.k);
  for (const it of list) {
    if (it.o) drawObj(ctx, it.o, t, { ...opt, sim });
    else if (it.a) drawAgent(ctx, it.a, sim, opt);
    else it.f(ctx);
  }
  sim.life?.top(ctx);
  // 5. bubblor ovanpå allt
  sim.life?.bubbles(ctx);
  if (opt.showWork) workBadges(ctx, sim);
  for (const f of sim.floats) text(ctx, f.text, Math.round(f.x * T + 12), Math.round(f.y * T), { align: 'center', color: f.color, shadow: C.ink });
  // kvällsdunkel
  const S = sim.S;
  let dark = 0;
  if (S.phase === 'night') dark = 0.55 - Math.abs(sim.night - 0.7) / 0.7 * 0.55 + 0.25;
  else if (S.min > DAY_END) dark = Math.min(0.35, (S.min - DAY_END) / 50 * 0.35);
  if (dark > 0) { ctx.fillStyle = `rgba(20,16,40,${dark.toFixed(3)})`; ctx.fillRect(cam.x, cam.y, view.w + T, view.h + T); }
}

// Bandet: mörk duk med ljusa ränder som rör sig (fortare för varje nivå), rullar i ändarna, sidolist i nivåns färg
// (grå, blå, guld) och kartonger som åker med när fabriken tillverkar. Dörrens ruta hoppas över.
function drawBelt(ctx, r, sim, t) {
  const lv = sim.S.belt, y = (r.y + r.h - 1) * T + 9, X0 = (r.x + 1) * T - 4, X1 = (r.x + r.w - 1) * T + 4;
  const rail = ['#948c80', '#5b8fd9', '#e8b84a'][lv - 1] || '#948c80';
  const on = sim.madeAt != null && sim.t - sim.madeAt < 3 && !sim.noMat?.(), sp = on ? 10 + lv * 8 : 0;
  const d = r.door, segs = d && d.y === r.y + r.h - 1 ? [[X0, d.x * T - 3], [(d.x + 1) * T + 3, X1]] : [[X0, X1]];
  for (const [x0, x1] of segs) {
    if (x1 - x0 < 12) continue;
    ctx.fillStyle = '#2a1c1e'; ctx.fillRect(x0 - 1, y - 1, x1 - x0 + 2, 12);
    ctx.fillStyle = rail; ctx.fillRect(x0, y, x1 - x0, 2); ctx.fillRect(x0, y + 8, x1 - x0, 2);
    ctx.fillStyle = '#4a4450'; ctx.fillRect(x0, y + 2, x1 - x0, 6);
    ctx.fillStyle = '#6a6470';
    for (let x = x0 + ((t * sp) % 6); x < x1 - 1; x += 6) ctx.fillRect(Math.round(x), y + 3, 2, 4);
    ctx.fillStyle = '#2a1c1e'; ctx.fillRect(x0, y + 1, 3, 8); ctx.fillRect(x1 - 3, y + 1, 3, 8);
    if (on) for (let i = 0; i < 1 + lv; i++) {
      const k = ((t * sp / (x1 - x0)) + i / (1 + lv)) % 1, bx = Math.round(x0 + 4 + k * (x1 - x0 - 14));
      ctx.fillStyle = '#2a1c1e'; ctx.fillRect(bx - 1, y - 5, 10, 8);
      ctx.fillStyle = '#d9a066'; ctx.fillRect(bx, y - 4, 8, 6);
      ctx.fillStyle = '#b87a45'; ctx.fillRect(bx + 3, y - 4, 2, 6);
    }
  }
}
const STOP_LAMP = new Set(['saw_bench', 'sewing_station', 'tin_press', 'injection_molder', 'packing_line', 'robot_arm', 'paint_booth']);
function drawObj(ctx, o, t, opt) {
  // vriden sak: sidobild (vänd åt höger, speglas åt vänster) eller baksida; saknas bilden används framsidan
  const dir = o.dir || 'down';
  const open = o.openT > 0 && dir !== 'up' && (dir === 'down' ? objImg(o.key + '_open', t) : objImg(o.key + '_side_open', t));
  const fill = o.key === 'pallet_rack' && opt.sim ? rackLevel(opt.sim) : 0;
  const im = open || (fill ? objImg('pallet_rack_' + fill, t) : null) || (dir === 'up' ? objImg(o.key + '_back', t) : dir !== 'down' ? objImg(o.key + '_side', t) : null) || objImg(o.key, t);
  const bx = o.x * T, bottom = (o.y + o.fh) * T;
  if (im && dir === 'left') { ctx.save(); ctx.translate(bx + ((o.fw * T + im.width) >> 1), bottom - im.height); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); }
  else if (im) ctx.drawImage(im, bx + ((o.fw * T - im.width) >> 1), bottom - im.height);
  if (im && o.openT > 0 && !open && dir === 'down') {   // reserv tills den öppna bilden finns: mörk öppning i dörren
    ctx.fillStyle = '#2b1d2e'; ctx.fillRect(bx + 4, bottom - im.height + 5, 8, im.height - 9);
    ctx.fillStyle = '#ffd95c'; ctx.fillRect(bx + 6, bottom - 12, 4, 3);
  }
  if (!im) {
    ctx.fillStyle = C.ink; ctx.fillRect(bx + 1, bottom - 14, o.fw * T - 2, 13);
    ctx.fillStyle = '#b87a45'; ctx.fillRect(bx + 2, bottom - 13, o.fw * T - 4, 11);
  }
  if (o.key === 'pallet_rack' && !objImg('pallet_rack_1', t)) rackFill(ctx, o, bx, bottom, opt.sim);
  if (o.key === 'packing_line' && opt.sim) packFx(ctx, o, bx, bottom, opt.sim, t);
  // utan material står maskinerna still med en blinkande röd lampa (rapporten 21 dec, a25)
  if (opt.sim && STOP_LAMP.has(o.key) && opt.sim.noMat?.()) {
    const lx = bx + o.fw * T - 7, ly = bottom - (im ? im.height : 14) - 2, on = Math.floor(t * 3) % 2 === 0;
    ctx.fillStyle = '#2a1c1e'; ctx.fillRect(lx - 1, ly - 1, 6, 6);
    ctx.fillStyle = on ? '#e8453c' : '#7a2a2a'; ctx.fillRect(lx, ly, 4, 4);
    if (on) { ctx.fillStyle = '#ffb0a0'; ctx.fillRect(lx, ly, 2, 1); }
  }
  if (o.key === 'display_case' && opt.sim && dir === 'down') caseToy(ctx, o, bx, bottom, opt.sim);
  if (opt.selObj === o.id) { ctx.strokeStyle = C.gold; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, (o.y) * T + 0.5, o.fw * T - 1, o.fh * T - 1); }
}

function drawAgent(ctx, a, sim, opt) {
  if (a.hide) return;
  const p = a.ref;
  const im = charImg(p.sprite);
  let col = 0;
  const moving = !!a.path;
  const pose = moving ? 'stand' : a.pose;
  if (moving) { const ph = Math.floor((a.walk || 0) * (a.run ? 2.4 : 1.6)) % 4; col = [1, 0, 2, 0][ph]; }
  else if (pose === 'sit' || pose === 'lie' || pose === 'work') col = 3;
  const face = a.face || 'down';
  const row = ROW[face];
  const gy = Math.round((a.y + (a.oy || 0)) * T);
  const x = Math.round((a.x + (a.ox || 0)) * T) + (a.shake || 0) + (a.sx || 0);
  let y = gy + T - 36 - Math.round(a.hop || 0);
  if (pose === 'sit' && !moving) y -= 3;
  // barnen i lekrummet hoppar av glädje
  if (a.kind === 'v' && a.ref.vk === 'kid' && a.goal === 'kid' && !moving && ((sim.t * 1.7 + (a.x * 3)) % 2.2) < 0.25) y -= 2;
  ctx.fillStyle = 'rgba(43,29,46,0.25)'; ctx.fillRect(x + 6, gy + T - 4, 12, 3);
  if (im) {
    if (face === 'left') { ctx.save(); ctx.translate(x + 24, y); ctx.scale(-1, 1); ctx.drawImage(im, col * 24, row * 36, 24, 36, 0, 0, 24, 36); ctx.restore(); }
    else ctx.drawImage(im, col * 24, row * 36, 24, 36, x, y, 24, 36);
  } else {
    const kid = a.kind === 'v' && a.ref.vk === 'kid';
    const top = kid ? 12 : 4;
    ctx.fillStyle = C.ink; ctx.fillRect(x + 6, y + top, 12, 34 - top);
    ctx.fillStyle = a.kind === 'b' ? '#3b6fc2' : a.kind === 'v' ? '#6cc05a' : '#d9493d'; ctx.fillRect(x + 7, y + top + 11, 10, 34 - top - 12);
    ctx.fillStyle = '#f6c9a3'; ctx.fillRect(x + 7, y + top + 1, 10, 9);
  }
  // en kartong i famnen (lastbilschauffören, lagerarbetaren)
  if (a.carry) {
    const cx = x + 6, cy = y + 17 + (moving && col !== 0 ? 1 : 0);
    ctx.fillStyle = C.ink; ctx.fillRect(cx - 1, cy - 1, 14, 11);
    ctx.fillStyle = '#d9a066'; ctx.fillRect(cx, cy, 12, 9);
    ctx.fillStyle = '#b87a45'; ctx.fillRect(cx + 5, cy, 2, 9); ctx.fillRect(cx, cy + 8, 12, 1);
  }
  // fikat: en kopp i handen på den som sitter i personalrummet (rapporten 21 dec, a22)
  if (a.kind === 'p' && a.goal === 'rest' && !moving) {
    const cx = x + (face === 'left' ? 3 : 16), cy = y + 19 + (((sim.t + a.x) % 3) < 0.5 ? -2 : 0);
    ctx.fillStyle = '#2a1c1e'; ctx.fillRect(cx - 1, cy - 1, 6, 6); ctx.fillRect(cx + 5, cy + 1, 1, 2);
    ctx.fillStyle = '#fff8ec'; ctx.fillRect(cx, cy, 4, 4);
    ctx.fillStyle = '#8a5a3c'; ctx.fillRect(cx, cy, 4, 1);
  }
  // barnet leker med leksaken som testas (rapporten 17 dec, a7)
  if (a.kind === 'v' && p.vk === 'kid' && a.goal === 'kid' && !moving) {
    const pr = sim.testing?.();
    if (pr?.d) { const bob = ((sim.t * 2.3 + a.x) % 1.6) < 0.4 ? 1 : 0; drawToy(ctx, pr.d, x + (face === 'left' ? 3 : 21), gy + T - 1 - bob, 0.25); }
  }
  if (opt.selAgent === a.id) { ctx.fillStyle = C.gold; ctx.fillRect(x + 9, y - 6, 6, 2); ctx.fillRect(x + 11, y - 4, 2, 2); }
  if (a.kind === 'p' && p.energy < 0.3 && Math.floor(sim.t * 2) % 2) text(ctx, 'Z', x + 18, y - 2, { color: C.blue });
}
// Packlinan: små leksaker åker längs bandet medan fabriken tillverkar, och kartongerna staplas vid änden
// (rapporten 17 dec: «Små leksaker åker på packlinan, kartonger staplas och bärs till lagret»)
function packFx(ctx, o, bx, bottom, sim, t) {
  const W = o.fw * T, p = sim.madeP;
  const on = p && sim.madeAt != null && sim.t - sim.madeAt < 3;
  if (on) {
    const c1 = (COLORS.find((c) => c.id === p.d?.c1) || COLORS[0]).c, c2 = (COLORS.find((c) => c.id === p.d?.c2) || COLORS[1]).c;
    const by = bottom - 17;
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.6 + i / 3) % 1), x = Math.round(bx + 4 + k * (W - 18));
      ctx.fillStyle = C.ink; ctx.fillRect(x - 1, by - 8, 7, 9);
      ctx.fillStyle = c1[1]; ctx.fillRect(x, by - 4, 5, 4);
      ctx.fillStyle = c2[0]; ctx.fillRect(x + 1, by - 7, 3, 3);
      ctx.fillStyle = c1[0]; ctx.fillRect(x, by - 4, 5, 1);
    }
  }
  const n = Math.min(3, Math.floor(sim.cartons || 0));
  for (let i = 0; i < n; i++) {
    const x = bx + W - 12 + (i === 1 ? -3 : 0), y = bottom - 9 - i * 7;
    ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, 12, 9);
    ctx.fillStyle = '#d9a066'; ctx.fillRect(x, y, 10, 7);
    ctx.fillStyle = '#b87a45'; ctx.fillRect(x + 4, y, 2, 7);
  }
}
// montern i museet visar en av dina leksaker (rapporten 17 dec, s6), de mest sålda först
function caseToy(ctx, o, bx, bottom, sim) {
  const r = sim.w.rooms.get(o.room);
  if (!r || r.type !== 'museum') return;
  const ps = [...sim.S.products].sort((a, b) => (b.sold || 0) - (a.sold || 0));
  if (!ps.length) return;
  const cases = r.items.map((id) => sim.w.objs.get(id)).filter((q) => q && q.key === 'display_case').sort((a, b) => a.id - b.id);
  const p = ps[Math.max(0, cases.indexOf(o)) % ps.length];
  const cx = bx + ((o.fw * T) >> 1), top = bottom - 42;
  ctx.fillStyle = '#e8f4ff'; ctx.fillRect(cx - 8, top + 7, 16, 19);
  drawToy(ctx, p.d, cx, top + 26, 0.25);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(cx - 7, top + 8, 2, 8);
}
// hur fullt lagret är: 0 tomt, 1–3 (bilderna pallet_rack_1…3)
function rackLevel(sim) {
  const have = sim.stockTotal(); if (have <= 0) return 0;
  const racks = [...sim.w.objs.values()].filter((q) => q.key === 'pallet_rack').length;
  const k = Math.max(0, have - ECON.stockNoWarehouse * 0.5) / Math.max(1, racks * ECON.rackCap);
  return k < 0.25 ? 1 : k < 0.6 ? 2 : 3;
}
// reserv: pallställen fylls med kartonger efter hur fullt lagret är
function rackFill(ctx, o, bx, bottom, sim) {
  if (!sim) return;
  const cap = sim.stockCap(), have = sim.stockTotal();
  const racks = [...sim.w.objs.values()].filter((q) => q.key === 'pallet_rack');
  const per = Math.max(0, have - ECON.stockNoWarehouse) / Math.max(1, racks.length * ECON.rackCap);
  const k = Math.min(1, cap ? Math.max(per, have > 0 ? 0.08 : 0) : 0);
  const n = Math.round(k * 6);
  const W = o.fw * T;
  for (let i = 0; i < n; i++) {
    const shelf = Math.floor(i / 3), slot = i % 3;
    const x = bx + 5 + slot * Math.floor((W - 10) / 3), y = bottom - 14 - shelf * 16;
    ctx.fillStyle = C.ink; ctx.fillRect(x, y - 9, 12, 10); ctx.fillStyle = '#d9a066'; ctx.fillRect(x + 1, y - 8, 10, 8); ctx.fillStyle = '#b87a45'; ctx.fillRect(x + 5, y - 8, 2, 8);
  }
}
// små märken över arbetsplatserna: vad varje rum arbetar med just nu
function workBadges(ctx, sim) {
  for (const r of sim.w.rooms.values()) {
    const S = sim.S;
    let s = null;
    if (r.type === 'design') { const p = S.projects.find((q) => q.stage === 'design'); if (p) s = `${Math.floor(sim.projectProgress(p) * 100)} %`; }
    if (r.type === 'proto') { const p = S.projects.find((q) => q.stage === 'proto'); if (p) s = `${Math.floor(sim.projectProgress(p) * 100)} %`; }
    if (r.type === 'play') { const p = S.projects.find((q) => q.stage === 'test'); if (p) s = `${Math.floor(p.tp)}/${p.tNeed}`; }
    if (!s) continue;
    const x = (r.x + r.w / 2) * T, y = (r.y + 1) * T + 2;
    const wd = s.length * 4 + 8;
    ctx.fillStyle = C.ink; ctx.fillRect(x - wd / 2 - 1, y - 1, wd + 2, 11); ctx.fillStyle = '#ffd95c'; ctx.fillRect(x - wd / 2, y, wd, 9);
    text(ctx, s, x, y + 2, { align: 'center', color: C.ink });
  }
}

function bubble(ctx, x, y, iconName, t) {
  const bob = Math.round(Math.sin(t * 3 + x) * 1);
  y += bob;
  const def = uiDef('bubble');
  if (def?.img) {
    const im = def.img, s = def.slice || 5, W = 18, H = 17;
    // enkel 9-slice med spets: rita hela bilden uttöjd i mitten
    ctx.drawImage(im, 0, 0, s, s, x - 1, y, s, s);
    ctx.drawImage(im, im.width - s, 0, s, s, x + W - 1 - s, y, s, s);
    ctx.drawImage(im, 0, im.height - s, s, s, x - 1, y + H - s, s, s);
    ctx.drawImage(im, im.width - s, im.height - s, s, s, x + W - 1 - s, y + H - s, s, s);
    ctx.drawImage(im, s, 0, im.width - 2 * s, s, x - 1 + s, y, W - 2 * s, s);
    ctx.drawImage(im, s, im.height - s, im.width - 2 * s, s, x - 1 + s, y + H - s, W - 2 * s, s);
    ctx.drawImage(im, 0, s, s, im.height - 2 * s, x - 1, y + s, s, H - 2 * s);
    ctx.drawImage(im, im.width - s, s, s, im.height - 2 * s, x + W - 1 - s, y + s, s, H - 2 * s);
    ctx.drawImage(im, s, s, im.width - 2 * s, im.height - 2 * s, x - 1 + s, y + s, W - 2 * s, H - 2 * s);
  } else {
    ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y, 18, 15); ctx.fillStyle = '#fff'; ctx.fillRect(x, y + 1, 16, 13);
    ctx.fillStyle = C.ink; ctx.fillRect(x + 7, y + 15, 3, 2);
  }
  if (iconName) { const im = iconImg(iconName); if (im) ctx.drawImage(im, x + 2, y + 2); }
  else text(ctx, '?', x + 8, y + 4, { big: true, align: 'center', color: C.red });
}

// byggrutan (spöket) när ett rum placeras
export function drawGhost(ctx, g, ok, t) {
  const x = g.x * T, y = g.y * T, w = g.w * T, h = g.h * T;
  if (g.yard) {   // lekplats: bara en ruta, ingen vägg och inget storlekshandtag
    ctx.fillStyle = ok ? 'rgba(108,192,90,0.4)' : 'rgba(217,73,61,0.4)'; ctx.fillRect(x, y, w, h);
    const blink = Math.floor(t * 4) % 2 ? C.gold : '#fff';
    ctx.fillStyle = blink; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    return;
  }
  ctx.fillStyle = ok ? 'rgba(108,192,90,0.35)' : 'rgba(217,73,61,0.35)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = ok ? 'rgba(62,143,74,0.5)' : 'rgba(168,50,58,0.5)';
  ctx.fillRect(x, y, w, T);    // väggraden
  const blink = Math.floor(t * 4) % 2 ? C.gold : '#fff';
  ctx.fillStyle = blink;
  ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
  // dörren
  if (ok && g.door) { ctx.fillStyle = '#8f5a32'; ctx.fillRect(g.door.x * T + 4, g.door.y * T + 4, 8, 8); }
  // handtaget i hörnet (ändra storlek): tre gånger större än förut och med en dubbelpil (rapporten 17 dec)
  const hx = x + w - 13, hy = y + h - 13, hs = 26;
  ctx.fillStyle = C.ink; ctx.fillRect(hx, hy, hs, hs);
  ctx.fillStyle = C.gold; ctx.fillRect(hx + 1, hy + 1, hs - 2, hs - 2);
  ctx.fillStyle = '#fff3a8'; ctx.fillRect(hx + 1, hy + 1, hs - 2, 2);
  ctx.fillStyle = C.ink;
  for (let i = 6; i <= 19; i++) ctx.fillRect(hx + i, hy + i, 2, 2);                       // diagonalen
  ctx.fillRect(hx + 5, hy + 5, 7, 2); ctx.fillRect(hx + 5, hy + 5, 2, 7);                 // pilhuvud uppe till vänster
  ctx.fillRect(hx + 15, hy + 19, 7, 2); ctx.fillRect(hx + 20, hy + 14, 2, 7);             // pilhuvud nere till höger
}
export function drawTileCursor(ctx, x, y, fw, ok, t) {
  ctx.fillStyle = ok ? 'rgba(108,192,90,0.45)' : 'rgba(217,73,61,0.45)';
  ctx.fillRect(x * T, y * T, fw * T, T);
  const def = uiDef('cursor_tile');
  if (def?.img) for (let i = 0; i < fw; i++) ctx.drawImage(def.img, (x + i) * T, y * T);
}
export { inBuilding, isBuildingWall, idx };
