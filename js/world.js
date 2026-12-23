// Företagets karta: rutnät, rum, dörrar, möbler och maskiner, var man får gå och vägen dit (BFS).
// Koordinater i rutor. Byggnaden ligger mitt på tomten med gräs runt om. Byggnadens översta rad är väggrad
// (väggframsidor), och varje rums översta rad är rummets egen väggrad. Övriga väggar är tunna kanter.
import { ROOMS, DECOR, ECON } from './data.js';
const YARD = {}, YARD_ROWS = 3;   // (skolgården finns inte här; tre rader asfalt söderut för lastbilen)

export const T = 24;

export function makeWorld(level, saved) {
  const [bw, bh] = level.size, out = level.out;
  const W = bw + out * 2, H = bh + out * 2 + YARD_ROWS;   // skolgården: extra rader nedtill (gamla koordinater gäller)
  const bx = out, by = out;
  const w = {
    W, H, bx, by, bw, bh,
    ex: bx + (bw >> 1), // ingångens kolumn
    room: new Int16Array(W * H),       // rummets id, 0 = korridor/ute
    occ: new Int32Array(W * H),        // blockerande sak (objekt-id), 0 = fritt
    zone: new Int32Array(W * H),       // lekplats på skolgården (objekt-id), blockerar inte
    rooms: new Map(), objs: new Map(), nextId: 1,
    litter: new Map(),                 // ruta → skräp (0..1)
    ver: 0,                            // räknas upp vid varje ändring (vägarna räknas om)
  };
  w.ey = by + bh - 1;                  // ingångens ruta (nedersta raden inne)
  if (saved) {
    w.nextId = saved.nextId;
    for (const r of saved.rooms) addRoomRaw(w, r);
    for (const o of saved.objs) addObjRaw(w, o);
    for (const [k, v] of saved.litter || []) w.litter.set(k, v);
  } else {
    outdoorDecor(w, level);
  }
  return w;
}
export function serializeWorld(w) {
  return {
    nextId: w.nextId,
    rooms: [...w.rooms.values()].map((r) => ({ id: r.id, type: r.type, x: r.x, y: r.y, w: r.w, h: r.h, door: r.door, cost: r.cost })),
    objs: [...w.objs.values()].map((o) => ({ id: o.id, key: o.key, x: o.x, y: o.y, fw: o.fw, fh: o.fh, room: o.room, deco: o.deco, wall: o.wall, out: o.out, price: o.price, yard: o.yard, zone: o.zone, dir: o.dir, earned: o.earned })),
    litter: [...w.litter.entries()].filter(([, v]) => v > 0.05),
  };
}

// ---------- rutor ----------
export const idx = (w, x, y) => y * w.W + x;
export const inMap = (w, x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H;
export const inBuilding = (w, x, y) => x >= w.bx && x < w.bx + w.bw && y >= w.by && y < w.by + w.bh;
export const isBuildingWall = (w, x, y) => y === w.by && x >= w.bx && x < w.bx + w.bw;
export const roomAt = (w, x, y) => (inMap(w, x, y) ? w.rooms.get(w.room[idx(w, x, y)]) || null : null);
// rummets väggrad (översta raden), utom dörren
export function isRoomWall(w, x, y) {
  const r = roomAt(w, x, y);
  return !!r && y === r.y && !(r.door && r.door.x === x && r.door.y === y);
}
export function isDoor(w, x, y) { const r = roomAt(w, x, y); return !!r && r.door && r.door.x === x && r.door.y === y; }

// golvtyp för ritningen
export function floorAt(w, x, y) {
  const r = roomAt(w, x, y);
  if (r) return ROOMS[r.type].floor;
  if (inBuilding(w, x, y)) return 'corridor';
  // ute: gång från ingången rakt ner, gångplattor framför och asfalt (lastplatsen) runt byggnadens östra hörn
  if (Math.abs(x - w.ex) <= 1 && y > w.by + w.bh - 1) return 'paving';
  if (y >= w.by + w.bh && y <= w.by + w.bh + 1 && x >= w.bx - 1 && x <= w.bx + w.bw) return 'paving';
  if (y >= w.by + w.bh + 2 && y <= w.by + w.bh + 4 && x >= w.bx + 1 && x <= w.bx + w.bw) return 'asphalt';
  return 'grass';
}

// ---------- gå ----------
// kan man stå på rutan (bortsett från möbler)?
export function walkableBase(w, x, y) {
  if (!inMap(w, x, y)) return false;
  if (isBuildingWall(w, x, y) && !roomAt(w, x, y)) return false;
  if (isRoomWall(w, x, y)) return false;
  return true;
}
// får man gå från a till b (grannar)?
export function canStep(w, ax, ay, bx, by) {
  const ra = w.room[idx(w, ax, ay)], rb = w.room[idx(w, bx, by)];
  const ina = inBuilding(w, ax, ay), inb = inBuilding(w, bx, by);
  if (ina !== inb) { // bara genom ingången
    const [ix, iy, ox, oy] = ina ? [ax, ay, bx, by] : [bx, by, ax, ay];
    return ix === w.ex && iy === w.ey && ox === w.ex && oy === w.ey + 1;
  }
  if (ra !== rb) { // bara genom dörren
    const check = (rid, x, y, x2, y2) => { const r = w.rooms.get(rid); return r && r.door && r.door.x === x && r.door.y === y && r.door.ox === x2 && r.door.oy === y2; };
    return check(ra, ax, ay, bx, by) || check(rb, bx, by, ax, ay);
  }
  if (ina === false) return true;
  // samma rum eller korridor: väggens kant mellan byggnadens nedersta rad och ute är redan täckt ovan
  return true;
}
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// BFS från (sx,sy) till närmaste mål. goal(x,y) → true. allowBlocked: mål får vara upptagna av en möbel.
// Returnerar listan av rutor [[x,y],...] (utan start) eller null.
let prev = null, seen = null, stamp = 0, queue = null;
export function findPath(w, sx, sy, goal, maxNodes = 99999) {
  const N = w.W * w.H;
  if (!prev || prev.length < N) { prev = new Int32Array(N); seen = new Int32Array(N); queue = new Int32Array(N); }
  stamp++;
  let qh = 0, qt = 0;
  const s = idx(w, sx, sy);
  seen[s] = stamp; prev[s] = -1; queue[qt++] = s;
  while (qh < qt) {
    const c = queue[qh++], cx = c % w.W, cy = (c / w.W) | 0;
    if (c !== s && goal(cx, cy)) {
      const path = []; let k = c;
      while (k !== s) { path.push([k % w.W, (k / w.W) | 0]); k = prev[k]; }
      return path.reverse();
    }
    if (qh > maxNodes) break;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (!inMap(w, nx, ny)) continue;
      const n = idx(w, nx, ny);
      if (seen[n] === stamp) continue;
      if (!walkableBase(w, nx, ny)) continue;
      if (!canStep(w, cx, cy, nx, ny)) continue;
      const blocked = w.occ[n] !== 0;
      if (blocked && !goal(nx, ny)) continue;
      seen[n] = stamp; prev[n] = c;
      if (blocked) { // målet: stanna här, gå inte vidare genom möbeln
        const path = []; let k = n;
        while (k !== s) { path.push([k % w.W, (k / w.W) | 0]); k = prev[k]; }
        return path.reverse();
      }
      queue[qt++] = n;
    }
  }
  if (goal(sx, sy)) return [];
  return null;
}
export const pathTo = (w, sx, sy, tx, ty) => (sx === tx && sy === ty ? [] : findPath(w, sx, sy, (x, y) => x === tx && y === ty));

// alla rutor som går att nå från ingången (utan att gå genom möbler)
export function reachable(w) {
  const N = w.W * w.H, r = new Uint8Array(N), q = [];
  const s = idx(w, w.ex, w.ey);
  r[s] = 1; q.push(s);
  while (q.length) {
    const c = q.pop(), cx = c % w.W, cy = (c / w.W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (!inMap(w, nx, ny)) continue;   // ute räknas också (skolgården)
      const n = idx(w, nx, ny);
      if (r[n] || !walkableBase(w, nx, ny) || !canStep(w, cx, cy, nx, ny) || w.occ[n]) continue;
      r[n] = 1; q.push(n);
    }
  }
  return r;
}
// når man alla rum och alla sakers platser (spots) från ingången?
export function allConnected(w) {
  const r = reachable(w);
  const ok = (x, y) => {
    if (r[idx(w, x, y)]) return true;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (inMap(w, nx, ny) && r[idx(w, nx, ny)] && canStep(w, nx, ny, x, y) && walkableBase(w, x, y)) return true; }
    return false;
  };
  for (const rm of w.rooms.values()) if (!rm.door || !r[idx(w, rm.door.ox, rm.door.oy)]) return false;
  for (const o of w.objs.values()) for (const sp of o.spots || []) if (!ok(sp.x, sp.y)) return false;
  return true;
}

// ---------- rum ----------
function addRoomRaw(w, r) {
  const room = { ...r, items: [] };
  w.rooms.set(r.id, room);
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) w.room[idx(w, x, y)] = r.id;
  w.ver++;
  return room;
}
function removeRoomRaw(w, room) {
  for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) if (w.room[idx(w, x, y)] === room.id) w.room[idx(w, x, y)] = 0;
  w.rooms.delete(room.id);
  w.ver++;
}

// Får ett rum ligga här? → { ok, why, door, cost }
export function canPlaceRoom(w, type, x, y, rw, rh, side = null) {
  const def = ROOMS[type];
  if (rw < def.min[0] || rh < def.min[1]) return { ok: false, why: 'För litet' };
  if (rw > def.max[0] || rh > def.max[1]) return { ok: false, why: 'För stort' };
  if (x < w.bx || y < w.by || x + rw > w.bx + w.bw || y + rh > w.by + w.bh) return { ok: false, why: 'Utanför fabriken' };
  for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) {
    const i = idx(w, xx, yy);
    if (w.room[i]) return { ok: false, why: 'Krockar med ett rum' };
    if (w.occ[i]) return { ok: false, why: 'Något står i vägen' };
    if (xx === w.ex && (yy === w.ey || yy === w.ey - 1)) return { ok: false, why: 'Ingången måste vara fri' };
  }
  // väggföremål i korridorens väggrad som skulle hamna inne i rummet
  for (const o of w.objs.values()) if (o.wall && !o.room && o.y >= y && o.y < y + rh && o.x + o.fw > x && o.x < x + rw) return { ok: false, why: 'Något står i vägen' };
  if (def.unique && [...w.rooms.values()].some((r) => r.type === type)) return { ok: false, why: 'Finns redan' };
  // prova att lägga rummet och hitta en dörr
  const id = -1;
  const probe = { id, type, x, y, w: rw, h: rh, door: null };
  w.rooms.set(id, probe);
  for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) w.room[idx(w, xx, yy)] = id;
  let door = null;
  for (const d of doorCandidates(w, probe, side)) {
    probe.door = d;
    if (allConnected(w)) { door = d; break; }
  }
  for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) w.room[idx(w, xx, yy)] = 0;
  w.rooms.delete(id);
  if (!door) return { ok: false, why: 'Behöver en dörr mot korridoren' };
  const cost = def.base + rw * rh * ECON.tilePrice;
  return { ok: true, door, cost };
}
// dörrens sida: 0 söder, 1 väster, 2 norr, 3 öster (medsols sett uppifrån)
export const doorSide = (d) => (d.oy > d.y ? 0 : d.ox < d.x ? 1 : d.oy < d.y ? 2 : 3);
// dörrkandidater: helst söderut mot ingången, sedan sidorna, sist norrut. side: önskad sida först.
function doorCandidates(w, r, side = null) {
  const c = [];
  const push = (x, y, ox, oy, pref) => {
    if (!inBuilding(w, ox, oy) || w.room[idx(w, ox, oy)] !== 0 || isBuildingWall(w, ox, oy) || w.occ[idx(w, ox, oy)]) return;
    c.push({ x, y, ox, oy, pref: pref + Math.abs(x - w.ex) * 0.1 + Math.abs(oy - w.ey) * 0.05 });
  };
  const mid = r.x + (r.w >> 1);
  for (let x = r.x; x < r.x + r.w; x++) push(x, r.y + r.h - 1, x, r.y + r.h, Math.abs(x - mid) * 0.3);
  for (let y = r.y + 1; y < r.y + r.h; y++) { push(r.x, y, r.x - 1, y, 3 + (r.y + r.h - 1 - y) * 0.2); push(r.x + r.w - 1, y, r.x + r.w, y, 3 + (r.y + r.h - 1 - y) * 0.2); }
  for (let x = r.x + 1; x < r.x + r.w - 1; x++) push(x, r.y, x, r.y - 1, 8);
  if (side != null) for (const d of c) if (doorSide(d) !== side) d.pref += 100;
  return c.sort((a, b) => a.pref - b.pref).map(({ x, y, ox, oy }) => ({ x, y, ox, oy }));
}
export function buildRoom(w, type, x, y, rw, rh, side = null) {
  const chk = canPlaceRoom(w, type, x, y, rw, rh, side);
  if (!chk.ok) return null;
  const room = addRoomRaw(w, { id: w.nextId++, type, x, y, w: rw, h: rh, door: chk.door, cost: chk.cost });
  furnish(w, room);
  return room;
}
export function demolishRoom(w, room) {
  for (const o of [...w.objs.values()]) if (o.room === room.id) removeObjRaw(w, o);
  removeRoomRaw(w, room);
  return Math.round(room.cost * ECON.refund);
}
export const roomsOf = (w, type) => [...w.rooms.values()].filter((r) => r.type === type);
// Vrid rummet: dörren flyttas till nästa vägg medsols (eller nästa plats på samma vägg).
// Rummets egna möbler ställs om; köpt inredning står kvar. → nya dörren eller null
export function turnRoom(w, r) {
  const cur = doorSide(r.door), old = r.door;
  const auto = [...w.objs.values()].filter((o) => o.room === r.id && !o.deco);
  const saved = auto.map((o) => { const c = { ...o }; delete c.spots; return c; });
  for (const o of auto) removeObjRaw(w, o);
  const cands = doorCandidates(w, r);
  for (let k = 1; k <= 4; k++) {
    const side = (cur + k) % 4;
    for (const d of cands) {
      if (doorSide(d) !== side || (d.x === old.x && d.y === old.y)) continue;
      if (w.occ[idx(w, d.x, d.y)]) continue;
      r.door = d; w.ver++;
      if (allConnected(w)) { furnish(w, r); return d; }
    }
  }
  r.door = old; w.ver++;
  for (const o of saved) addObjRaw(w, o);
  return null;
}

// ---------- saker ----------
// o: { key, x, y, fw, fh, room, deco, wall, out } — x,y = övre vänstra rutan i fotavtrycket
function addObjRaw(w, o) {
  const obj = { ...o, id: o.id || w.nextId++ };
  obj.spots = spotsFor(w, obj);
  w.objs.set(obj.id, obj);
  if (obj.zone) { for (let y = obj.y; y < obj.y + obj.fh; y++) for (let x = obj.x; x < obj.x + obj.fw; x++) w.zone[idx(w, x, y)] = obj.id; }
  else if (!obj.wall) for (let y = obj.y; y < obj.y + obj.fh; y++) for (let x = obj.x; x < obj.x + obj.fw; x++) w.occ[idx(w, x, y)] = obj.id;
  const r = w.rooms.get(obj.room); if (r) r.items.push(obj.id);
  w.ver++;
  return obj;
}
function removeObjRaw(w, o) {
  if (o.zone) { for (let y = o.y; y < o.y + o.fh; y++) for (let x = o.x; x < o.x + o.fw; x++) if (w.zone[idx(w, x, y)] === o.id) w.zone[idx(w, x, y)] = 0; }
  else if (!o.wall) for (let y = o.y; y < o.y + o.fh; y++) for (let x = o.x; x < o.x + o.fw; x++) if (w.occ[idx(w, x, y)] === o.id) w.occ[idx(w, x, y)] = 0;
  w.objs.delete(o.id);
  const r = w.rooms.get(o.room); if (r) r.items = r.items.filter((i) => i !== o.id);
  w.ver++;
}
export function removeObj(w, o) { removeObjRaw(w, o); }

// Platserna där någon står/sitter vid en sak: { x, y, pose: 'sit'|'stand'|'lie', face: 'up'|'down'|'left'|'right', use }
// use: 'student' (elevbänk), 'teach', 'treat' (personal), 'patient', 'rest', 'eat', 'read', 'toilet', 'research', 'vend', 'drink'
const FRONT = { down: [0, 1, 'up'], up: [0, -1, 'down'], right: [1, 0, 'left'], left: [-1, 0, 'right'] };
const roomTypeOf = (w, o) => w.rooms.get(o.room)?.type || null;
function spotsFor(w, o) {
  const s = [];
  const add = (x, y, pose, face, use) => s.push({ x, y, pose, face, use, taken: 0 });
  // vriden sak: platsen framför den (dit fronten pekar)
  const dir = o.dir || 'down', [fx, fy, ff] = FRONT[dir];
  const front = (use) => add(o.x + fx, o.y + fy, 'stand', ff, use);
  const below = (dx, pose, use) => add(o.x + dx, o.y + o.fh, pose, 'up', use);   // framför (söder om) saken
  switch (o.key) {
    // arbetsplatser
    case 'drafting_table': case 'design_pc': below(0, 'sit', 'design'); break;
    case 'lab_bench': below(0, 'stand', 'research'); below(1, 'stand', 'research'); break;
    case 'research_pc': below(0, 'sit', 'research'); break;
    case 'workbench': case 'lathe': below(0, 'stand', 'build'); break;
    case 'printer3d': front('build'); break;
    case 'observer_desk': below(0, 'stand', 'test'); break;
    case 'marketing_desk': below(0, 'sit', 'market'); break;
    case 'pallet_rack': below(0, 'stand', 'stock'); break;
    case 'boss_desk': below(0, 'sit', 'boss'); break;
    case 'saw_bench': case 'sewing_station': case 'tin_press': case 'injection_molder': below(0, 'stand', 'machine'); break;
    case 'paint_booth': case 'packing_line': break;   // går av sig själva
    case 'robot_arm': front('machine'); break;
    // testbarnen
    case 'play_table': below(0, 'sit', 'kid'); below(1, 'sit', 'kid'); break;
    case 'ball_pit': add(o.x, o.y, 'sit', 'down', 'kid'); add(o.x + 1, o.y, 'sit', 'down', 'kid'); break;
    case 'toy_chest': front('kid'); break;
    case 'beanbag': add(o.x, o.y, 'sit', 'down', roomTypeOf(w, o) === 'play' ? 'kid' : 'sitbench'); break;
    // vila, besök och trivsel
    case 'sofa_staff': add(o.x, o.y, 'sit', 'down', 'rest'); add(o.x + 1, o.y, 'sit', 'down', 'rest'); break;
    case 'staff_table': add(o.x, o.y, 'sit', 'right', 'rest'); add(o.x + 1, o.y, 'sit', 'left', 'rest'); break;
    case 'coffee_machine': case 'fridge': front('rest'); break;
    case 'foosball': add(o.x - 1, o.y, 'stand', 'right', 'rest'); add(o.x + 2, o.y, 'stand', 'left', 'rest'); break;
    case 'billiard': add(o.x - 1, o.y, 'stand', 'right', 'rest'); add(o.x + 2, o.y, 'stand', 'left', 'rest'); add(o.x, o.y + 1, 'stand', 'up', 'rest'); break;
    case 'arcade': front('rest'); break;
    case 'toilet_stall': add(o.x, o.y, 'stand', 'up', 'toilet'); break;
    case 'reception_desk': below(0, 'stand', 'visit'); below(1, 'stand', 'visit'); break;
    case 'waiting_sofa': add(o.x, o.y, 'sit', 'down', 'wait'); add(o.x + 1, o.y, 'sit', 'down', 'wait'); break;
    case 'bench': for (let y = o.y; y < o.y + o.fh; y++) for (let x = o.x; x < o.x + o.fw; x++) add(x, y, 'sit', dir, 'sitbench'); break;
    case 'display_case': case 'trophy_case': case 'golden_teddy': case 'gumball': front('admire'); break;
    case 'vending': {   // tre köplatser: rakt framför och snett framför (en liten kö)
      front('vend');
      const [sx, sy] = fy ? [1, 0] : [0, 1];
      add(o.x + fx + sx, o.y + fy + sy, 'stand', ff, 'vend'); add(o.x + fx - sx, o.y + fy - sy, 'stand', ff, 'vend');
      break;
    }
    case 'water_cooler': front('drink'); break;
    default: break;
  }
  // lekplatser: en plats per lekare (slot = vilken roll i leken)
  if (o.yard && YARD[o.yard]) YARD[o.yard].slots.forEach(([dx, dy, face], i) => s.push({ x: o.x + dx, y: o.y + dy, pose: 'stand', face, use: 'play', slot: i, taken: 0 }));
  // platser utanför kartan eller på väggrader tas bort
  return s.filter((p) => inMap(w, p.x, p.y) && walkableBase(w, p.x, p.y));
}

// Försöker ställa en sak; behåller den bara om allt fortfarande går att nå. → objektet eller null
export function tryPlace(w, o, { check = true } = {}) {
  if (o.zone) {
    if (!yardFree(w, o.x, o.y, o.fw, o.fh)) return null;
  } else if (!o.wall) {
    for (let y = o.y; y < o.y + o.fh; y++) for (let x = o.x; x < o.x + o.fw; x++) {
      if (!inMap(w, x, y) || !walkableBase(w, x, y) || w.occ[idx(w, x, y)] || w.zone[idx(w, x, y)]) return null;
      if (w.room[idx(w, x, y)] !== (o.room || 0)) return null;
      if (isDoor(w, x, y)) return null;
      if (inBuilding(w, x, y) && x === w.ex && y >= w.ey - 1) return null;
      for (const r of w.rooms.values()) if (r.door && r.door.ox === x && r.door.oy === y) return null;   // framför en dörr
    }
  } else {
    for (let x = o.x; x < o.x + o.fw; x++) {
      const okWall = isRoomWall(w, x, o.y) ? w.room[idx(w, x, o.y)] === (o.room || 0) : (isBuildingWall(w, x, o.y) && !o.room);
      if (!okWall) return null;
      for (const p of w.objs.values()) if (p.wall && p.y === o.y && x >= p.x && x < p.x + p.fw) return null;
    }
  }
  const obj = addObjRaw(w, o);
  if (check && !obj.wall && !allConnected(w)) { removeObjRaw(w, obj); if (!o.id) w.nextId--; return null; }
  return obj;
}

// ---------- automatisk inredning ----------
function furnish(w, r) {
  const x0 = r.x, x1 = r.x + r.w - 1, y0 = r.y + 1, y1 = r.y + r.h - 1;   // inne (utan väggraden)
  const cx = r.x + ((r.w - 1) >> 1);
  const put = (key, x, y, fw = 1, fh = 1, extra = {}) => tryPlace(w, { key, x, y, fw, fh, room: r.id, ...extra });
  const wallPut = (key, x, fw = 1) => tryPlace(w, { key, x, y: r.y, fw, fh: 0, room: r.id, wall: true });
  const tiles = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tiles.push([x, y]);
  const fill = (key, list, fw = 1, fh = 1, max = 99) => { let n = 0; for (const [x, y] of list) { if (n >= max) break; if (put(key, x, y, fw, fh)) n++; } return n; };
  const corners = [[x1, y0], [x0, y0], [x1, y1], [x0, y1]];
  const windows = () => { for (let x = x0; x <= x1; x++) if ((x - x0) % 3 === 1) wallPut('wall_window', x); };
  // skrivbord och maskiner (2 × 1) i rader med en gång framför: arbetsplatsen står söder om saken
  const grid = (dx = 0) => { const g = []; for (let y = y0; y + 1 <= y1; y += 2) for (let x = x0 + dx; x + 1 <= x1; x += 3) g.push([x, y]); return g; };
  const area = (r.w) * (r.h - 1);
  switch (r.type) {
    case 'design':
      fill('drafting_table', grid(), 2, 1, Math.max(1, Math.min(3, Math.floor(area / 10))));
      put('plant', x1, y1) || put('plant', x1, y0);
      wallPut('mood_board', x0, 2) || wallPut('mood_board', x0 + 1, 2); windows();
      break;
    case 'lab':
      fill('lab_bench', grid(), 2, 1, 1);
      put('material_shelf', x1, y0) || fill('material_shelf', corners, 1, 1, 1);
      put('test_rig', x1, y1);
      wallPut('whiteboard', x0, 2) || wallPut('whiteboard', x0 + 1, 2); windows();
      break;
    case 'proto':
      fill('workbench', grid(), 2, 1, 1);
      if (area >= 16) fill('lathe', grid(), 2, 1, 1);
      wallPut('tool_wall', x0, 2) || wallPut('tool_wall', x0 + 1, 2); windows();
      break;
    case 'play':
      fill('play_table', grid(1), 2, 1, 1) || fill('play_table', grid(), 2, 1, 1);
      put('observer_desk', x0, y0) || fill('observer_desk', corners, 1, 1, 1);
      put('toy_chest', x1, y0) || fill('toy_chest', corners, 1, 1, 1);
      put('beanbag', x1, y1) || put('beanbag', x0, y1);
      wallPut('mirror_window', x0 + 1, 2) || wallPut('mirror_window', x0 + 2, 2);
      break;
    case 'factory':
      fill('packing_line', grid(), 2, 1, 1);
      fill('saw_bench', grid(), 2, 1, 1);
      if (area >= 24) fill('sewing_station', grid(), 2, 1, 1);
      windows();
      break;
    case 'warehouse':
      fill('pallet_rack', grid(), 2, 1, Math.max(1, Math.min(2, Math.floor(area / 10))));
      wallPut('loading_door', x1 - 1, 2) || wallPut('loading_door', x0, 2);
      break;
    case 'marketing':
      fill('marketing_desk', grid(), 2, 1, 1);
      put('easel', x1, y0) || fill('easel', corners, 1, 1, 1);
      wallPut('poster_board', x0, 2) || wallPut('poster_board', x0 + 1, 2); windows();
      break;
    case 'staff':
      put('sofa_staff', x0, y0, 2, 1) || fill('sofa_staff', tiles, 2, 1, 1);
      put('coffee_machine', x1, y0); put('fridge', x1 - 1 > x0 + 1 ? x1 - 1 : x1, y0);
      put('staff_table', x0, y0 + 2, 2, 1) || fill('staff_table', tiles.slice(r.w), 2, 1, 1);
      windows();
      break;
    case 'toilet': {
      const n = Math.max(1, r.w - 1);
      const stalls = []; for (let x = x0; x <= x1; x++) stalls.push([x, y0]);
      fill('toilet_stall', stalls, 1, 1, n);
      put('sink', x0, y1) || put('sink', x1, y1);
      break;
    }
    case 'office':
      put('boss_desk', x0, y0, 2, 1) || fill('boss_desk', grid(), 2, 1, 1);
      put('trophy_case', x1, y0); put('armchair', x1, y1) || put('armchair', x0, y1);
      wallPut('sales_chart', x0, 2) || wallPut('sales_chart', x0 + 1, 2); windows();
      break;
    case 'reception':
      put('reception_desk', cx - 1, y0, 2, 1) || fill('reception_desk', grid(), 2, 1, 1);
      put('waiting_sofa', x0, y1, 2, 1) || put('waiting_sofa', x1 - 1, y1, 2, 1);
      put('display_case', x1, y0) || put('display_case', x0, y0);
      put('plant', x0, y0) || put('plant', x1, y1);
      windows();
      break;
  }
}

// gräs, träd och skylt runt skolan (bara utseende, men träden blockerar)
function outdoorDecor(w, level) {
  const add = (key, x, y, fw, fh) => tryPlace(w, { key, x, y, fw, fh, room: 0, out: true }, { check: false });
  const sy = w.by + w.bh + 1;
  add('company_sign', w.ex + 2, sy, 2, 1);
  add('lamp_post', w.ex - 2, sy, 1, 1);
  add('bike_rack', w.bx + 1, sy, 2, 1);
  add('lamp_post', w.bx + w.bw - 2, sy, 1, 1);
  let seed = level.id.length * 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 50; i++) {
    const x = Math.floor(rnd() * (w.W - 2)), y = Math.floor(rnd() * (w.H - 2));
    if (x >= w.bx - 2 && x < w.bx + w.bw + 1 && y >= w.by - 2 && y < w.by + w.bh + 5) continue;
    if (Math.abs(x - w.ex) <= 2) continue;
    const k = rnd();
    if (k < 0.35) add('tree', x, y, 2, 2); else if (k < 0.7) add('bush', x, y, 1, 1); else add('flowerbed', x, y, 1, 1);
  }
}
// var lastbilen står (ute, på asfalten söder om byggnaden, nära lagret om det finns)
export function truckSpot(w) {
  const wh = [...w.rooms.values()].find((r) => r.type === 'warehouse');
  const y = w.by + w.bh + 2;
  let x = wh ? Math.min(w.bx + w.bw - 3, Math.max(w.bx + 1, wh.x + (wh.w >> 1) - 1)) : w.bx + w.bw - 4;
  if (Math.abs(x + 1 - w.ex) <= 2) x = w.ex + 3;
  return { x, y };
}

// ---------- inredning från Inred-menyn ----------
export function placeDecor(w, key, x, y) {
  const d = DECOR[key];
  const room = roomAt(w, x, y);
  if (d.room && (!room || room.type !== d.room)) return null;
  const o = { key: d.obj, x, y, fw: d.w || 1, fh: d.wall ? 0 : 1, room: room ? room.id : 0, deco: key, wall: !!d.wall, price: d.price };
  return tryPlace(w, o);
}
// får saken plats någonstans? Lappen ber aldrig om en maskin som inte går att ställa ut (rad.js). Minns svaret tills
// något byggs eller rivs.
function spotCache(w) {
  const sig = [...w.rooms.values()].map((r) => `${r.id}.${r.x}.${r.y}.${r.w}.${r.h}`).join() + ':' + [...w.objs.keys()].join();
  if (w.spotSig !== sig) { w.spotSig = sig; w.spotFor = {}; }
  return w.spotFor;
}
// ryms ett rum till av typen (minsta storleken)?
export function hasRoomSpot(w, type) {
  const c = spotCache(w), k = 'rum:' + type; if (k in c) return c[k];
  const [rw, rh] = ROOMS[type].min;
  for (let y = w.by; y <= w.by + w.bh - rh; y++) for (let x = w.bx; x <= w.bx + w.bw - rw; x++) if (canPlaceRoom(w, type, x, y, rw, rh).ok) return (c[k] = true);
  return (c[k] = false);
}
export function hasSpotFor(w, key) {
  const c = spotCache(w); if (key in c) return c[key];
  for (const r of roomsOf(w, DECOR[key].room)) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    const o = placeDecor(w, key, x, y);
    if (o) { removeObjRaw(w, o); return (c[key] = true); }
  }
  return (c[key] = false);
}
// ---------- flytta och vrida utplacerad inredning ----------
export const ROT_ORDER = ['down', 'left', 'up', 'right'];   // medsols sett uppifrån
const footFor = (d, dir) => (d.wall ? [d.w || 1, 0] : dir === 'left' || dir === 'right' ? [1, d.w || 1] : [d.w || 1, 1]);
// flyttar (och/eller vrider) en köpt sak till (x, y). Går det inte står den kvar. → objektet eller null
export function moveObj(w, o, x, y, dir = o.dir || 'down') {
  const d = DECOR[o.deco]; if (!d) return null;
  const room = roomAt(w, x, y);
  if (d.room && (!room || room.type !== d.room)) return null;
  const old = { ...o }, uses = (o.spots || []).length > 0; delete old.spots;
  removeObjRaw(w, o);
  const [fw, fh] = footFor(d, dir);
  const n = { ...old, x, y, fw, fh, dir, room: room ? room.id : 0 };
  if (dir === 'down') delete n.dir;
  const res = tryPlace(w, n);
  // platsen framför (köp, vatten, läsa) måste finnas och vara fri, annars står saken kvar
  const inside = (p) => p.x >= res.x && p.x < res.x + res.fw && p.y >= res.y && p.y < res.y + res.fh;
  const [fx, fy] = FRONT[dir];
  const usable = res && (res.spots.some(inside) || res.spots.some((p) => p.x === res.x + fx && p.y === res.y + fy && !w.occ[idx(w, p.x, p.y)]));
  if (res && uses && !usable) removeObjRaw(w, res);
  else if (res) return res;
  addObjRaw(w, old);
  return null;
}
// vrider en sak ett kvarts varv medsols (provar nästa riktning som får plats). → objektet eller null
export function rotateObj(w, o) {
  const cur = ROT_ORDER.indexOf(o.dir || 'down');
  for (let k = 1; k < 4; k++) {
    const dir = ROT_ORDER[(cur + k) % 4];
    const res = moveObj(w, o, o.x, o.y, dir) || (DECOR[o.deco]?.w > 1 && (dir === 'left' || dir === 'right') ? moveObj(w, o, o.x, o.y - 1, dir) : null);
    if (res) return res;
  }
  return null;
}

// slumpad gångbar korridorruta (för rasterna)
export function randomCorridor(w, rnd = Math.random) {
  for (let k = 0; k < 40; k++) {
    const x = w.bx + Math.floor(rnd() * w.bw), y = w.by + 1 + Math.floor(rnd() * (w.bh - 1));
    const i = idx(w, x, y);
    if (!w.room[i] && !w.occ[i] && walkableBase(w, x, y)) return [x, y];
  }
  return [w.ex, w.ey];
}

// ---------- skolgården ----------
// fri yta för en lekplats: ute, inget som står där, inte gången från ingången och inte gården närmast dörren
function yardFree(w, x0, y0, fw, fh) {
  for (let y = y0; y < y0 + fh; y++) for (let x = x0; x < x0 + fw; x++) {
    if (!inMap(w, x, y) || inBuilding(w, x, y)) return false;
    if (y >= w.H - 1 || x <= 0 || x >= w.W - 1) return false;
    const i = idx(w, x, y);
    if (w.occ[i] || w.zone[i]) return false;
    if (Math.abs(x - w.ex) <= 1 && y >= w.by + w.bh) return false;      // gången
    if (y <= w.by + w.bh + 1 && x >= w.bx - 1 && x <= w.bx + w.bw) return false;   // gården framför skolan
  }
  return true;
}
export function canPlaceYard(w, key, x, y) {
  const d = YARD[key];
  if (!yardFree(w, x, y, d.w, d.h)) {
    for (let yy = y; yy < y + d.h; yy++) for (let xx = x; xx < x + d.w; xx++) if (inBuilding(w, xx, yy)) return { ok: false, why: 'Lekplatser byggs ute på skolgården' };
    return { ok: false, why: 'Något står i vägen' };
  }
  return { ok: true, cost: d.price };
}
export function placeYard(w, key, x, y) {
  const d = YARD[key];
  return tryPlace(w, { key: 'yard_' + key, x, y, fw: d.w, fh: d.h, room: 0, out: true, zone: true, yard: key, price: d.price });
}
// närmaste lediga plats för en lekplats (sökning från (cx, cy))
export function findYardSpot(w, key, cx, cy) {
  const d = YARD[key];
  let best = null, bd = 1e9;
  for (let y = 0; y <= w.H - d.h; y++) for (let x = 0; x <= w.W - d.w; x++) {
    const dist = Math.abs(x + d.w / 2 - cx) + Math.abs(y + d.h / 2 - cy);
    if (dist >= bd) continue;
    if (yardFree(w, x, y, d.w, d.h)) { bd = dist; best = [x, y]; }
  }
  return best;
}
