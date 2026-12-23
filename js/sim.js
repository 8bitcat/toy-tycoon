// Simuleringen: klockan (en arbetsdag = en månad), personalen, projekten (design → prototyp → barntest → lansering),
// fabriken, lagret, försäljningen, rivalerna, nyheterna, forskningen och målen.
// Allt som sparas ligger i S (sparfilen). Figurernas positioner (agents) räknas fram igen vid start.
import {
  DAY_START, DAY_END, MIN_PER_SEC, periodAt, ECON, ROOMS, ROLES, TRAITS, FIRST, LAST, KID_SPRITES, PARENT_SPRITES,
  LEVELS, DECOR, MACHINES, MONTHS, goalsFor, MILES,
} from './data.js';
import {
  LINES, MATERIALS, MARKETING, TECH, CLASSICS, CLASSIC, CLASSIC_WINDOW, TRENDS, RIVALS, rivalToyName, nodes, partOf,
} from './toys.js';
import { rating, classicHit, designNeed, protoNeed, testNeed, unitCost, fairPrice, signature, appeal, copyDesign } from './design.js';
import { makeLife } from './life.js';
import { seasonMul } from './season.js';
import { makeEvents } from './events.js';
import { makeLicenses } from './license.js';
import { makeExport, FREIGHT } from './export.js';
import { makeRivals } from './rivals.js';
import {
  makeWorld, serializeWorld, idx, inBuilding, inMap, findPath, roomsOf, randomCorridor, walkableBase, canStep, truckSpot, roomAt,
} from './world.js';

const WALK = 0.62;          // rutor per spelminut
const rnd = Math.random;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const TRUCK_IN = 12;   // spelminuter som lastbilen kör in
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BELT = [{ price: 6000, m: 1.25, p: 1.5 }, { price: 15000, m: 1.5, p: 2 }, { price: 35000, m: 1.8, p: 2.6 }];
const fmtKr = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const WORK_USES = ['design', 'build', 'machine', 'stock', 'research', 'test', 'market', 'boss'];

export function newSave(levelIx) {
  const L = LEVELS[levelIx];
  const S = {
    v: 1, gv: 2, level: levelIx, cash: L.cash, rep: L.rep, startYear: L.year, year: L.year, month: 0, min: DAY_START, phase: 'day',
    world: null, staff: [], nextId: 1,
    research: { done: [], cur: null, pts: 0 },
    projects: [], products: [], rivalToys: [], news: [], hits: [], xmasYears: [],
    stats: { released: 0, sold: 0, hits: 0, xmas: 0, monthBest: 0, revenue: 0, months: [], kids: 0 },
    stars: L.free ? [] : [false, false, false], tut: 0, cands: null, candKey: '', seen: {},
  };
  // senare kapitel: allt som uppfunnits minst tre år före startåret är redan forskat
  for (const n of nodes()) if (n.y <= L.year - 3) S.research.done.push(n.id);
  return S;
}

export function makeSim(S, hooks = {}) {
  const L = { ...LEVELS[S.level], goals: goalsFor(S.level, S) };
  const w = makeWorld(L, S.world);
  const sim = { S, L, w, agents: new Map(), msgs: [], floats: [], hooks, speed: 1, paused: false, night: 0, t: 0, truck: null };
  sim.T = (s, ...v) => s.replace(/\{(\d)\}/g, (_, i) => String(v[+i] ?? ''));   // main.js byter till i18n
  // S.log: alla meddelanden (sparas), som fliken Nyheter visar när man trycker på meddelanderaden
  const say = (text, kind = 'info', at = null, rv = null) => { sim.msgs.unshift({ text, kind, at, t: performance.now() }); if (sim.msgs.length > 30) sim.msgs.pop(); (S.log ||= []).unshift(rv ? { text, y: S.year, m: S.month, kind, rv } : { text, y: S.year, m: S.month, kind }); if (S.log.length > 50) S.log.pop(); hooks.onMsg?.(text, kind, at); };
  sim.say = say;
  const float = (x, y, text, color) => sim.floats.push({ x, y, text, color, life: 1.6 });
  sim.float = float;
  const sound = (n) => hooks.sound?.(n);
  // startskärmens levande företag (main.js makeDemo, hooks.demo) mäts inte (rapporten 21 dec, p21)
  const st8 = (h) => { if (hooks.demo) return; try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
  sim.st8 = st8;
  const news = (text, kind = 'news', rv = null) => { S.news.unshift(rv ? { text, y: S.year, m: S.month, kind, rv } : { text, y: S.year, m: S.month, kind }); if (S.news.length > 40) S.news.pop(); say(text, kind === 'news' ? 'info' : kind, null, rv); };
  sim.news = news;

  // ---------- hjälp ----------
  const nid = () => S.nextId++;
  const researchDone = (id) => S.research.done.includes(id) || (TECH.find((t) => t.id === id)?.fp === 0);
  const trait = (p) => TRAITS.find((t) => t.id === p.trait) || TRAITS[0];
  const fx = (p, k) => trait(p).fx[k] || 0;
  sim.researchDone = researchDone;
  sim.fx = fx;
  const objsIn = (r) => r.items.map((id) => w.objs.get(id)).filter(Boolean);
  const spotsIn = (rooms, use) => rooms.flatMap((r) => objsIn(r).flatMap((o) => o.spots.filter((s) => s.use === use)));
  const allSpots = (use) => [...w.objs.values()].flatMap((o) => o.spots.filter((s) => s.use === use));
  sim.spotsIn = spotsIn;
  const objOfSpot = (s) => { for (const o of w.objs.values()) if (o.spots.includes(s)) return o; return null; };
  sim.objOfSpot = objOfSpot;
  const roleSpots = (role) => { const R = ROLES[role]; return R.room ? spotsIn(roomsOf(w, R.room), R.use) : []; };
  sim.roleSpots = roleSpots;
  // datumet som text: «MAJ 1964»
  sim.dateText = () => `${sim.T(MONTHS[S.month]).toUpperCase().slice(0, 3)} ${S.year}`;
  sim.monthName = (m = S.month) => sim.T(MONTHS[m]);

  // ---------- personal ----------
  function makeCandidate(role) {
    const skill = clamp(Math.round(1 + rnd() * 2.2 + (S.rep / 100) * 2 * rnd()), 1, 5);
    const R = ROLES[role];
    const t = pick(TRAITS);
    const sal = Math.round((R.salary + R.per * (skill - 1)) * (t.id === 'sovig' ? 0.85 : 1) * (1 + (S.year - 1950) * 0.012) / 10) * 10;
    return { id: 0, role, name: `${pick(FIRST)} ${pick(LAST)}`, skill, trait: t.id, salary: sal, sprite: pick(R.sprites) };
  }
  sim.candidates = (role) => {
    const key = S.year * 12 + S.month;
    if (!S.cands || S.candKey !== key) { S.cands = {}; S.candKey = key; }
    if (!S.cands[role]) S.cands[role] = [makeCandidate(role), makeCandidate(role), makeCandidate(role)].sort((a, b) => a.skill - b.skill);
    return S.cands[role];
  };
  sim.hireCost = (c) => c.salary * ECON.hireMonths;
  sim.hire = (c) => {
    const cost = sim.hireCost(c);
    // fullt rum: ingen anställs utan arbetsplats (rapporten 21 dec, m21: knappen «Fullt» anställde ändå)
    if (ROLES[c.role]?.room && sim.roleCount(c.role) >= sim.roleCap(c.role)) return 'full';
    if (S.cash < cost) return 'cash';
    S.cash -= cost;
    const p = { ...c, id: nid(), energy: 1, hired: S.year * 12 + S.month };
    S.staff.push(p);
    S.cands[c.role] = S.cands[c.role].filter((x) => x !== c);
    spawnStaff(p, true);
    sound('hire');
    if (S.staff.length === 1) st8('forsta_anstallning');
    return 'ok';
  };
  sim.fire = (p) => {
    S.staff = S.staff.filter((s) => s !== p);
    const a = sim.agents.get('p' + p.id); if (a) releaseSpot(a);
    sim.agents.delete('p' + p.id);
  };
  // kurs (rapporten 17 dec, s8): +1 stjärna, borta två dagar
  sim.courseCost = (p) => Math.round(p.salary * 2.5 / 100) * 100;
  sim.sendCourse = (p) => {
    if (p.skill >= 5 || p.away > 0) return 'no';
    const cost = sim.courseCost(p);
    if (S.cash < cost) return 'cash';
    S.cash -= cost; p.away = 2;
    const a = sim.agents.get('p' + p.id); if (a) { releaseSpot(a); a.done = true; leave(a); }
    sound('hire');
    return 'ok';
  };
  // gruppkursen: en tredjedel av rollen åt gången, de med minst erfarenhet först, så att de andra håller igång arbetet
  sim.groupCourse = (role) => {
    const all = S.staff.filter((p) => p.role === role); if (all.length < 4) return null;
    const n = Math.ceil(all.length / 3) - all.filter((p) => p.away > 0).length;
    const who = all.filter((p) => p.skill < 5 && !(p.away > 0)).sort((a, b) => a.skill - b.skill).slice(0, Math.max(0, n));
    return who.length > 1 ? { who, cost: who.reduce((k, p) => k + sim.courseCost(p), 0) } : null;
  };
  sim.sendGroup = (role) => {
    const g = sim.groupCourse(role); if (!g) return 'no';
    if (S.cash < g.cost) return 'cash';
    for (const p of g.who) sim.sendCourse(p);
    return 'ok';
  };
  // hur många platser rollen har och hur många som arbetar där
  // maskinerna står still utan material: röd lampa i render.js (rapporten 21 dec, a25)
  sim.noMat = () => sim.noMatAt != null && sim.t - sim.noMatAt < 2;
  sim.noSpot = () => [...sim.agents.values()].some((a) => a.kind === 'p' && a.noSpot && ROLES[a.ref?.role]?.room);
  sim.roleCap = (role) => (ROLES[role].room ? roleSpots(role).length : 99);
  sim.roleCount = (role) => S.staff.filter((p) => p.role === role).length;

  // ---------- figurerna ----------
  // agent: { id, kind: 'p' personal | 'b' chefen | 'v' besökare, ref, x, y, path, goal, spot, face, pose, wait, think }
  function mkAgent(key, kind, ref, x, y) {
    const a = { id: key, kind, ref, x, y, path: null, goal: null, spot: null, face: 'down', pose: 'stand', wait: 0, step: 0, think: 0 };
    sim.agents.set(key, a);
    return a;
  }
  // Porten: fem rutor bredd i stället för tre, och den som kommer väntar på tur om alla rutor är upptagna
  // (rapporten 17 dec: «tretton anställda kommer in genom porten på samma ruta, ovanpå varandra»).
  const GATE = [0, -1, 1, -2, 2];
  const gateFree = (x, y) => walkableBase(w, x, y) && ![...sim.agents.values()].some((a) => Math.abs(a.x - x) < 0.9 && Math.abs(a.y - y) < 0.9);
  const spawnPoint = () => [w.ex + pick(GATE.slice(0, 3)), w.H - 1];
  function freeGate() {
    const opts = GATE.map((d) => [w.ex + d, w.H - 1]).filter(([x, y]) => gateFree(x, y));
    return opts.length ? pick(opts) : null;
  }
  function spawnStaff(p, walking) {
    if (sim.agents.has('p' + p.id) || p.away > 0) return;
    const at = walking ? freeGate() : [w.ex, w.ey];
    if (!at) return;   // porten är full: försök igen om en stund
    mkAgent('p' + p.id, 'p', p, at[0], at[1]);
  }
  const boss = { id: 0, name: 'Du', sprite: 'boss', role: 'boss', energy: 1, skill: 3, trait: 'glad' };
  sim.boss = boss;
  function spawnBoss(walking) {
    if (sim.agents.has('boss')) return;
    const at = walking ? freeGate() : [w.ex, w.ey];
    if (!at) return;
    mkAgent('boss', 'b', boss, at[0], at[1]);
  }
  function releaseSpot(a) { if (a.spot) { if (a.spot.taken === a.id) a.spot.taken = 0; a.spot = null; } }
  function goTo(a, tx, ty, goal) {
    const p = findPath(w, Math.round(a.x), Math.round(a.y), (x, y) => x === tx && y === ty);
    if (!p) return false;
    a.path = p; a.goal = goal; a.pose = 'stand';
    return true;
  }
  const atSpot = (a) => !!a.spot && Math.round(a.x) === a.spot.x && Math.round(a.y) === a.spot.y;
  function goSpot(a, spots, goal) {
    const free = spots.filter((s) => !s.taken || s.taken === a.id);
    if (!free.length) return false;
    free.sort((p, q) => (Math.abs(p.x - a.x) + Math.abs(p.y - a.y)) - (Math.abs(q.x - a.x) + Math.abs(q.y - a.y)));
    for (const s of free.slice(0, 4)) {
      releaseSpot(a);
      if (goTo(a, s.x, s.y, goal)) { s.taken = a.id; a.spot = s; return true; }
    }
    return false;
  }
  const outside = (x, y) => !inBuilding(w, Math.round(x), Math.round(y));
  sim.outside = outside;
  function wander(a, near = null) {
    let t;
    if (near) {
      for (let k = 0; k < 10; k++) {
        const x = near[0] + Math.round((rnd() - 0.5) * 4), y = near[1] + Math.round((rnd() - 0.5) * 3);
        if (inBuilding(w, x, y) && !w.room[idx(w, x, y)] && !w.occ[idx(w, x, y)] && walkableBase(w, x, y)) { t = [x, y]; break; }
      }
    }
    t ||= randomCorridor(w);
    releaseSpot(a);
    goTo(a, t[0], t[1], 'wander');
  }
  // en ledig ruta inne i ett rum
  function tileIn(r) {
    for (let k = 0; k < 30; k++) {
      const x = r.x + Math.floor(rnd() * r.w), y = r.y + 1 + Math.floor(rnd() * (r.h - 1));
      if (walkableBase(w, x, y) && !w.occ[idx(w, x, y)]) return [x, y];
    }
    return null;
  }
  function leave(a) {
    releaseSpot(a);
    const [x, y] = a.exit || pick(GATE.map((d) => [w.ex + d, w.H - 1]).filter(([gx, gy]) => walkableBase(w, gx, gy)));
    if (!goTo(a, x, y, 'home')) sim.agents.delete(a.id);
  }

  // ---------- personalens beslut ----------
  function decideStaff(a, per) {
    const p = a.ref;
    if (per.kind === 'home' || p.away > 0) { if (a.goal !== 'home') leave(a); return; }
    const tired = p.energy < 0.3;
    // lunch tar alla; fikat bara den som behöver det (annars går halva arbetsdagen åt till att gå fram och tillbaka
    // till personalrummet, och fabriken står still medan alla fikar samtidigt)
    // a.fikaTo: 2–4 utvalda går alltid på fikat och stannar en stund efteråt, så att personalrummet lever
    // (rapporten 21 dec, a22). Fikat är 20 spelminuter (2,5 s), kortare än vägen dit.
    const breakTime = per.kind === 'lunch' || (per.kind === 'fika' && (p.energy < 0.65 || a.goal === 'rest')) || a.fikaTo > S.min;
    const staffRooms = roomsOf(w, 'staff');
    if ((breakTime || tired) && staffRooms.length) {
      if (a.goal === 'rest' && a.spot) return;
      if (goSpot(a, spotsIn(staffRooms, 'rest'), 'rest')) return;
    }
    if (breakTime) {
      if (rnd() < 0.3 && goSpot(a, allSpots('drink'), 'drink')) return;
      if (rnd() < 0.2 && goSpot(a, allSpots('vend'), 'vend')) return;
      if (!a.path && a.goal !== 'rest') wander(a);
      return;
    }
    if (p.toilet > 0.8 && roomsOf(w, 'toilet').length) { if (goSpot(a, allSpots('toilet'), 'toilet')) return; }
    if (p.role === 'janitor') {
      let best = null, bd = 1e9;
      for (const [k] of w.litter) { const x = k % w.W, y = (k / w.W) | 0, d = Math.abs(x - a.x) + Math.abs(y - a.y); if (d < bd && !claimedLitter.has(k)) { bd = d; best = k; } }
      if (best !== null) {
        claimedLitter.set(best, a.id);
        releaseSpot(a);
        if (goTo(a, best % w.W, (best / w.W) | 0, 'clean')) { a.litter = best; return; }
        claimedLitter.delete(best);
      }
      if (!a.path) wander(a);
      return;
    }
    // lagerarbetaren hämtar kartongerna vid packlinan och bär dem till lagret
    if (p.role === 'stock' && !a.carry && (sim.cartons || 0) >= 3 && per.kind === 'work') {
      const t0 = packTile();
      if (t0) { releaseSpot(a); if (goTo(a, t0[0], t0[1], 'fetch')) return; }
    }
    const R = ROLES[p.role];
    let sp = roleSpots(p.role);
    // fabriksarbetarna: helst vid en maskin som behövs för det som tillverkas
    if (p.role === 'worker') {
      const need = new Set(S.products.filter((q) => q.active && q.make).map((q) => q.need));
      const useful = sp.filter((s) => { const M = MACHINES[objOfSpot(s)?.key]; return M && (need.has(M.kind) || M.kind === 'robot'); });
      if (useful.some((s) => !s.taken || s.taken === a.id)) {
        if (a.spot && !useful.includes(a.spot) && a.spot.use === 'machine') releaseSpot(a);
        sp = useful;
      }
    }
    if (a.spot && a.spot.use === R.use && sp.includes(a.spot)) {
      // står vid platsen: jobba. Annars (vägen nollställdes när perioden bytte) gå dit igen, i stället för att
      // fastna mitt i korridoren och «jobba» där.
      if (atSpot(a)) { a.goal = 'work'; a.pose = a.spot.pose; a.face = a.spot.face; return; }
      if (goTo(a, a.spot.x, a.spot.y, 'work')) return;
      releaseSpot(a);
    }
    if (goSpot(a, sp, 'work')) return;
    // ingen plats: vänta vid rummets dörr och säg det (rapporten 21 dec, a21: förut stod de stilla mitt på golvet)
    if (!a.path) {
      const room = R.room && roomsOf(w, R.room)[0], door = room?.door;
      wander(a, door ? [door.ox ?? door.x, door.oy ?? door.y] : null);
      if (!a.noSpot || rnd() < 0.3) { sim.life?.say(a, 'Ingen plats!'); sim.life?.emote(a, 'e_question'); }
      a.noSpot = true;
    }
  }
  function packTile() {
    for (const o of w.objs.values()) {
      if (o.key !== 'packing_line') continue;
      const opts = [];
      for (let x = o.x; x < o.x + o.fw; x++) opts.push([x, o.y + o.fh]);
      opts.push([o.x + o.fw, o.y], [o.x - 1, o.y]);
      for (const [x, y] of opts) if (inBuilding(w, x, y) && walkableBase(w, x, y) && !w.occ[idx(w, x, y)]) return [x, y];
    }
    return null;
  }
  function decideBoss(a, per) {
    if (per.kind === 'home') { if (a.goal !== 'home') leave(a); return; }
    const breakTime = per.kind === 'fika' || per.kind === 'lunch';
    if (breakTime && roomsOf(w, 'staff').length && rnd() < 0.7) { if (a.goal === 'rest' && a.spot) return; if (goSpot(a, spotsIn(roomsOf(w, 'staff'), 'rest'), 'rest')) return; }
    const desk = allSpots('boss');
    if (!breakTime && desk.length && rnd() < 0.75) { if (a.spot && a.spot.use === 'boss') { a.goal = 'work'; return; } if (goSpot(a, desk, 'work')) return; }
    // chefen går runt och tittar till verkstaden
    const rooms = [...w.rooms.values()].filter((r) => r.type !== 'toilet');
    if (rooms.length && rnd() < 0.6) { const r = pick(rooms); const t = tileIn(r); if (t) { releaseSpot(a); if (goTo(a, t[0], t[1], 'inspect')) return; } }
    wander(a);
  }
  const claimedLitter = new Map();

  // ---------- besökarna ----------
  // testbarn med förälder (lekrummet), lastbilschauffören (lagret) och köpare från varuhusen (receptionen → chefen)
  let visitId = 1;
  function spawnVisitor(vk, sprite, extra = {}) {
    const key = 'v' + (visitId++);
    const [x, y] = extra.from || spawnPoint();
    const ref = { id: key, vk, sprite, name: extra.name || '', energy: 1 };
    const a = mkAgent(key, 'v', ref, x, y);
    Object.assign(a, extra);
    return a;
  }
  sim.testing = () => S.projects.find((p) => p.stage === 'test') || null;
  function testerReady() {
    return [...sim.agents.values()].some((a) => a.kind === 'p' && a.ref.role === 'tester' && a.goal === 'work' && !a.path && a.spot?.use === 'test' && atSpot(a));
  }
  sim.testerReady = testerReady;
  function maybeKids(per) {
    if (per.kind === 'home' || per.kind === 'arrive' || S.min > DAY_END - 60) return;
    // barnen kommer så fort ett barntest pågår och en testare finns på plats (rapporten 17 dec, a7)
    const pr = sim.testing();
    if (!pr || !S.staff.some((p) => p.role === 'tester')) return;
    if (pr.id !== kidTest) { kidTest = pr.id; kidCool = 0; }
    const kids = [...sim.agents.values()].filter((a) => a.kind === 'v' && a.ref.vk === 'kid');
    const free = allSpots('kid').filter((s) => !s.taken).length;
    if (free <= 0 || kids.length >= 4) return;
    if (kidCool > 0) return;
    kidCool = 10 + rnd() * 8;
    const kid = spawnVisitor('kid', pick(KID_SPRITES), { name: pick(FIRST) });
    const par = spawnVisitor('parent', pick(PARENT_SPRITES)); par.kidId = kid.id; kid.parentId = par.id; par.x += rnd() < 0.5 ? 1 : -1;
    sim.life?.emote(kid, 'e_toy');
  }
  let kidCool = 0, kidTest = null;
  function decideVisitor(a, per) {
    const v = a.ref;
    if (a.done || per.kind === 'home') { if (a.goal !== 'home') leave(a); return; }
    if (v.vk === 'kid') {
      if (!sim.testing()) { a.done = true; leave(a); return; }
      if (a.spot?.use === 'kid' && !a.path) return;
      if (goSpot(a, allSpots('kid'), 'kid')) return;
      wander(a, [w.ex, w.ey - 2]);
      a.patience = (a.patience || 0) + 1;
      if (a.patience > 3) { a.done = true; leave(a); }
      return;
    }
    if (v.vk === 'parent') {
      const kid = sim.agents.get(a.kidId);
      if (!kid) { a.done = true; leave(a); return; }
      if (a.spot && !a.path) return;
      if (goSpot(a, allSpots('wait'), 'sitwait')) return;
      if (goSpot(a, allSpots('sitbench'), 'sitwait')) return;
      if (rnd() < 0.3 && goSpot(a, allSpots('admire'), 'admire')) return;
      wander(a, [w.ex, w.ey - 1]);
      return;
    }
    if (v.vk === 'driver') {
      const wh = roomsOf(w, 'warehouse')[0];
      // bär kartongen till bilen, sedan nästa
      if (a.carry && a.exit) { if (goTo(a, a.exit[0], a.exit[1], 'unload')) return; a.carry = false; }
      if (a.loads >= 2 || !wh) { a.done = true; leave(a); return; }
      const t = tileIn(wh);
      if (t && goTo(a, t[0], t[1], 'load')) return;
      a.done = true; leave(a);
      return;
    }
    if (v.vk === 'museum') {
      // två montrar, sedan hem
      if ((a.seen || 0) >= 2) { a.done = true; leave(a); return; }
      if (a.spot && !a.path) return;
      if (goSpot(a, spotsIn(roomsOf(w, 'museum'), 'admire'), 'museum')) return;
      wander(a, [w.ex, w.ey - 2]);
      a.patience = (a.patience || 0) + 1; if (a.patience > 3) { a.done = true; leave(a); }
      return;
    }
    if (v.vk === 'buyer') {
      if (!a.met) {
        a.met = 1;
        if (goSpot(a, allSpots('visit'), 'visit')) return;
      }
      if (a.met === 1) {
        a.met = 2;
        const office = roomsOf(w, 'office')[0];
        const t = office && tileIn(office);
        if (t && goTo(a, t[0], t[1], 'meet')) return;
      }
      a.done = true; leave(a);
    }
  }
  function maybeTruck(per) {
    if (per.kind !== 'work' || sim.truck) return;
    const stock = sim.stockTotal();
    if (stock < 20 || !roomsOf(w, 'warehouse').length) return;
    // två turer per dag: förmiddag och eftermiddag
    const slot = S.min < 12 * 60 ? 'am' : 'pm';
    if (truckDone[slot] || (slot === 'am' && S.min < 9 * 60 + 30) || (slot === 'pm' && S.min < 13 * 60 + 30)) return;
    truckDone[slot] = true;
    const ts = truckSpot(w);
    sim.truck = { x: ts.x, y: ts.y, t: 0, leaving: 0, driver: null };   // chauffören kliver ur när bilen stannat
    sound('truck');
  }
  let truckDone = {};
  // museet (rapporten 17 dec, s6): besökare betalar inträde och tittar på leksakerna i montrarna
  sim.museumFee = () => Math.round((8 + Math.min(15, S.products.length) * 3) * (1 + (S.year - 1950) * 0.04));
  function maybeMuseum(per) {
    if (per.kind === 'home' || per.kind === 'arrive' || S.min > DAY_END - 45 || museumCool > 0) return;
    const rooms = roomsOf(w, 'museum'); if (!rooms.length || !S.products.length) return;
    const spots = spotsIn(rooms, 'admire'); if (!spots.length) return;
    const now = [...sim.agents.values()].filter((a) => a.kind === 'v' && a.ref.vk === 'museum').length;
    if (now >= Math.min(5, spots.length + 1)) return;
    museumCool = (24 + rnd() * 16) / (0.7 + S.rep / 100);
    spawnVisitor('museum', pick(rnd() < 0.35 ? KID_SPRITES : PARENT_SPRITES));
  }
  let museumCool = 0;
  function maybeBuyer(per) {
    if (per.kind !== 'work' || buyerToday >= 2 || !S.products.some((p) => p.active)) return;
    if (!roomsOf(w, 'reception').length) return;
    if (rnd() < 0.0015 * (1 + S.rep / 50)) { buyerToday++; spawnVisitor('buyer', pick(['buyer_01', 'buyer_02'])); }
  }
  let buyerToday = 0;

  // ---------- rörelse ----------
  // Köa: går någon strax framför i samma riktning väntar man på tur (högst 4 spelminuter, så att ingen fastnar).
  // Möten blockerar aldrig, bara den som går bakom någon.
  function queued(a) {
    const [tx, ty] = a.path[0], ux = Math.sign(tx - a.x), uy = Math.sign(ty - a.y);
    if (!ux && !uy) return false;
    for (const b of sim.agents.values()) {
      if (b === a || !b.path || !b.path.length) continue;
      const dx = b.x - a.x, dy = b.y - a.y, along = dx * ux + dy * uy, side = Math.abs(dx * uy - dy * ux);
      if (along <= 0.05 || along > 0.7 || side > 0.45) continue;
      const [bx, by] = b.path[0];
      if (Math.sign(bx - b.x) * ux + Math.sign(by - b.y) * uy >= 0) return true;   // samma håll eller från sidan, inte mot mig
    }
    return false;
  }
  function moveAgent(a, dm) {
    if (!a.path || !a.path.length) return true;
    if (queued(a)) { a.qw = (a.qw || 0) + dm; if (a.qw < 4) return false; } else a.qw = 0;
    let budget = WALK * dm * (a.kind === 'p' ? 1 + fx(a.ref, 'speed') * 0.5 : 1) * (a.run ? 1.5 : 1) * (outside(a.x, a.y) ? 1.4 : 1);
    while (budget > 0 && a.path.length) {
      const [tx, ty] = a.path[0];
      if (a.step === 0) {
        const cx = Math.round(a.x), cy = Math.round(a.y);
        if ((tx !== cx || ty !== cy) && (!walkableBase(w, tx, ty) || !canStep(w, cx, cy, tx, ty))) { a.path = null; a.goal = null; releaseSpot(a); return true; }
      }
      const dx = tx - a.x, dy = ty - a.y, d = Math.abs(dx) + Math.abs(dy);
      if (Math.abs(dx) > Math.abs(dy)) a.face = dx > 0 ? 'right' : 'left'; else if (dy !== 0) a.face = dy > 0 ? 'down' : 'up';
      if (d <= budget) { a.x = tx; a.y = ty; budget -= d; a.path.shift(); a.step = 0; } else { a.x += Math.sign(dx) * Math.min(Math.abs(dx), budget); a.y += Math.sign(dy) * Math.min(Math.abs(dy), budget); budget = 0; a.step = 1; }
      a.walk = (a.walk || 0) + dm;
    }
    if (!a.path.length) { a.path = null; arrive(a); return true; }
    return false;
  }
  function arrive(a) {
    if (a.goal === 'home') {
      sim.agents.delete(a.id);
      if (a.kind === 'p' && a.litter != null) claimedLitter.delete(a.litter);
      if (a.kind === 'v' && a.ref.vk === 'driver' && sim.truck) sim.truck.leaving = 1;
      return;
    }
    if (a.spot) { a.pose = a.spot.pose; a.face = a.spot.face; }
    a.noSpot = false;
    if (a.goal === 'clean' && a.litter != null) { a.wait = 6; a.cleaning = a.litter; }
    if (a.goal === 'vend') { const inc = 4; S.cash += inc; float(a.x, a.y - 1, '+' + inc + ' kr', '#ffd95c'); a.wait = 2; if (rnd() < 0.4) dropLitter(a.x, a.y + 1); }
    if (a.goal === 'admire') a.wait = 4;
    if (a.goal === 'museum') {
      a.wait = 10 + rnd() * 8; a.seen = (a.seen || 0) + 1;
      if (!a.paid) { a.paid = true; const fee = sim.museumFee(); S.cash += fee; S.monthMuseum = (S.monthMuseum || 0) + fee; S.monthMuseumN = (S.monthMuseumN || 0) + 1; float(a.x, a.y - 1, '+' + fee + ' kr', '#ffd95c'); if (rnd() < 0.3) S.rep = clamp(S.rep + 0.05, 0, 100); }
      sim.life?.emote(a, pick(['e_heart', 'e_sparkle', 'e_toy']));
    }
    if (a.goal === 'drink') { a.wait = 4; a.ref.energy = clamp(a.ref.energy + 0.05, 0, 1); }
    if (a.goal === 'toilet') a.wait = 8;
    if (a.goal === 'wander') a.wait = 4 + rnd() * 10;
    if (a.goal === 'inspect') { a.wait = 6 + rnd() * 8; sim.life?.emote(a, rnd() < 0.5 ? 'e_thumb' : 'e_gear'); }
    if (a.goal === 'kid') { a.wait = 22 + rnd() * 12; sim.life?.emote(a, 'e_toy'); }
    if (a.goal === 'sitwait') a.wait = 999;
    if (a.goal === 'load') { a.wait = 3; a.loads = (a.loads || 0) + 1; a.carry = true; }
    if (a.goal === 'unload') { a.wait = 2; a.carry = false; float(a.x, a.y - 1, '+1', '#fff'); }
    if (a.goal === 'fetch') { a.wait = 1.5; a.carry = true; sim.cartons = Math.max(0, (sim.cartons || 0) - 3); }
    if (a.goal === 'work' && a.carry && a.kind === 'p') { a.carry = false; float(a.x, a.y - 1, '+1', '#fff'); }
    if (a.goal === 'visit') a.wait = 4;
    if (a.goal === 'meet') { a.wait = 10; sim.life?.emote(a, 'e_thumb'); }
    a.run = false;
    sim.life?.arrive(a);
  }
  function dropLitter(x, y) {
    x = Math.round(x); y = Math.round(y);
    for (const o of w.objs.values()) if (o.key === 'trash_bin' && Math.abs(o.x - x) + Math.abs(o.y - y) <= 4 && rnd() < 0.8) return;
    const tries = [[x, y], [x + 1, y], [x - 1, y], [x, y + 1]];
    for (const [tx, ty] of tries) {
      if (inBuilding(w, tx, ty) && !w.occ[idx(w, tx, ty)] && walkableBase(w, tx, ty)) { const k = idx(w, tx, ty); w.litter.set(k, Math.min(1, (w.litter.get(k) || 0) + 0.5)); return; }
    }
  }

  // ---------- ett steg ----------
  let lastPeriod = null;
  sim.update = (dtReal) => {
    sim.t += dtReal;
    for (const f of sim.floats) { f.life -= dtReal; f.y -= dtReal * 0.6; }
    sim.floats = sim.floats.filter((f) => f.life > 0);
    if (sim.paused) return;
    if (S.phase === 'night') { sim.night += dtReal; if (sim.night > 1.4) startDay(); return; }
    let dm = dtReal * MIN_PER_SEC * sim.speed;
    dm = Math.min(dm, 3);
    S.min += dm;
    const per = periodAt(S.min);
    if (lastPeriod !== per.kind + per.from) {
      const was = lastPeriod; lastPeriod = per.kind + per.from;
      if (was !== null) { sim.life?.period(per); if (per.kind === 'fika' || per.kind === 'lunch') sound('bell'); }
      // fikat: 2–4 anställda går till personalrummet med en kopp (rapporten 21 dec, a22: rummet var tomt kl. 10.10)
      if (per.kind === 'fika' && roomsOf(w, 'staff').length) {
        const crew = [...sim.agents.values()].filter((a) => a.kind === 'p' && a.goal !== 'home' && !(a.ref.away > 0));
        const n = Math.min(crew.length, 2 + Math.floor(rnd() * 3), spotsIn(roomsOf(w, 'staff'), 'rest').length);
        for (const a of crew.sort(() => rnd() - 0.5).slice(0, n)) a.fikaTo = per.to + 70;
      }
      const keep = new Set(['home', 'toilet', 'clean', 'kid', 'sitwait', 'load', 'unload', 'meet', 'visit']);
      for (const a of sim.agents.values()) {
        a.think = 0;
        if (keep.has(a.goal) || a.kind === 'v') continue;
        a.wait = 0; if (a.path) { a.path = null; } a.goal = null;
        a.x = Math.round(a.x); a.y = Math.round(a.y);
      }
    }
    if (per.kind !== 'home') {
      for (const p of S.staff) if (!sim.agents.has('p' + p.id) && rnd() < dm * 0.6 && !p.left) spawnStaff(p, true);
      if (!sim.agents.has('boss') && !boss.left && rnd() < dm * 0.4) spawnBoss(true);
    }
    kidCool -= dm; museumCool -= dm;
    maybeKids(per); maybeTruck(per); maybeBuyer(per); maybeMuseum(per);
    if (sim.truck) {
      const tr = sim.truck;
      tr.t += dm;
      // lastbilen kör in i ca 1,5 s (12 spelminuter), sedan kliver chauffören ur (rapporten 17 dec)
      if (!tr.driver && !tr.leaving && tr.t >= TRUCK_IN) { const d = spawnVisitor('driver', 'driver', { from: [tr.x + 1, tr.y], exit: [tr.x + 1, tr.y], loads: 0 }); tr.driver = d.id; }
      if (tr.leaving) { tr.leaving += dm; if (tr.leaving > 6) sim.truck = null; }
    }
    tickAgents(dm, per);
    sim.life.update(dtReal, per);
    sim.events?.tick(dtReal);
    tickWork(dm, per);
    if (per.kind === 'home' && (S.min > DAY_END + 50 || ![...sim.agents.values()].length)) endDay();
  };

  let srNow = 0;
  function tickAgents(dm, per) {
    srNow = sim.staffRoomScore();
    tickSocial(dm);
    for (const a of [...sim.agents.values()]) {
      if (a.kind === 'p') {
        const p = a.ref;
        p.toilet = (p.toilet || 0) + dm * 0.0012;
        if (a.goal === 'toilet' && !a.path) p.toilet = 0;
        const working = a.goal === 'work' && !a.path && atSpot(a);
        // stress: växer av arbete (dubbelt utan personalrum), sjunker på rasten – mer ju bättre personalrummet är
        if (working || a.goal === 'clean') p.stress = clamp((p.stress || 0) + dm * 0.0006 * (srNow < 0 ? 1.7 : 1) * (p.trait === 'lugn' ? 0.6 : p.trait === 'glad' ? 0.8 : 1), 0, 1);
        else if (a.goal === 'rest' && !a.path) p.stress = clamp((p.stress || 0) - dm * (0.003 + Math.max(0, srNow) * 0.0018), 0, 1);
        else if (!a.path && per.kind !== 'work') p.stress = clamp((p.stress || 0) - dm * 0.0005, 0, 1);
        if (a.goal === 'rest' && !a.path) p.energy = clamp(p.energy + dm * (0.006 + coffee() * 0.003), 0, 1);
        else if (working || a.goal === 'clean') p.energy = clamp(p.energy - dm * 0.0010 * (1 - fx(p, 'energy')) * (1 - Math.min(0.3, sim.comfort() * 0.03)), 0, 1);
        // fabriken sprider spån
        if (working && p.role === 'worker' && rnd() < dm * 0.004) dropLitter(a.x + (rnd() < 0.5 ? -1 : 1), a.y);
      }
      if (a.wait > 0) {
        a.wait -= dm;
        if (a.cleaning != null && a.wait <= 0) { w.litter.delete(a.cleaning); claimedLitter.delete(a.cleaning); a.cleaning = null; a.litter = null; a.goal = null; }
        if (a.wait <= 0) finishWait(a);
        else continue;
      }
      if (a.path) { moveAgent(a, dm); continue; }
      a.think -= dm;
      if (a.think > 0 && a.goal) continue;
      a.think = 6 + rnd() * 6;
      if (a.kind === 'p') decideStaff(a, per); else if (a.kind === 'b') decideBoss(a, per); else decideVisitor(a, per);
    }
  }
  function finishWait(a) {
    if (a.goal === 'kid') {
      // ett barn har testat klart
      const pr = sim.testing();
      if (pr) {
        const t = S.staff.find((p) => p.role === 'tester');
        pr.tp += 1 + (t ? fx(t, 'test') : 0);
        pr.kidLike = (pr.kidLike || 0) + 1;
        S.stats.kids++;
        float(a.x, a.y - 1.2, '★', '#ffd95c');
        sim.life?.emote(a, rnd() < 0.7 ? 'e_laugh' : 'e_thumb');
      }
      a.done = true; releaseSpot(a); a.goal = null;
      const par = sim.agents.get(a.parentId); if (par) { par.done = true; par.wait = 0; releaseSpot(par); par.goal = null; }
      return;
    }
    if (a.goal === 'load' || a.goal === 'unload' || a.goal === 'fetch') { a.goal = null; return; }
    if (a.goal === 'visit' || a.goal === 'meet') { a.goal = null; return; }
    if (a.goal !== 'work' && a.goal !== 'sitwait') releaseSpot(a);
    a.goal = null;
  }
  const coffee = () => [...w.objs.values()].some((o) => o.key === 'coffee_machine') ? 1 : 0;
  // trivsel: inredningens poäng (dämpad) minus skräp
  sim.comfort = () => {
    let d = 0;
    for (const o of w.objs.values()) if (o.deco) d += DECOR[o.deco]?.decor || 0;
    const n = Math.max(3, S.staff.length);
    return clamp(d / n * 1.2 - w.litter.size / n * 2 + (roomsOf(w, 'toilet').length ? 0 : -4) + (roomsOf(w, 'staff').length ? 1 : -3), -6, 10);
  };

  // ---------- stress, känslor och kompisar ----------
  // Carl 13 dec: «de som jobbar i fabriken har känslor, kan bråka, bli kompisar, att de behöver ett personalrum, om deras
  // stress blir för hög … ska de säga det och morra». p.stress 0–1 (växer av arbete, sjunker på rasten och över natten).
  // S.rel['<id>-<id>']: −1 ovänner … +1 kompisar. Pratbubblorna ritas i life.js (chat).
  if (!S.rel) S.rel = {};
  const relKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  sim.rel = (p, q) => S.rel[relKey(p.id, q.id)] || 0;
  const bumpRel = (p, q, d) => { const k = relKey(p.id, q.id); S.rel[k] = clamp((S.rel[k] || 0) + d, -1, 1); return S.rel[k]; };
  // vännerna och ovännerna (för personalkortet): [{ p, v }] sorterat, starkast först
  sim.relations = (p) => S.staff.filter((q) => q !== p).map((q) => ({ p: q, v: sim.rel(p, q) })).filter((x) => Math.abs(x.v) >= 0.5).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  // personalrummet: kaffe, snacks, spel (biljard/fotbollsspel), tv med soffa eller stolar → 0–4. −1: inget personalrum.
  sim.staffKeys = new Set();
  sim.staffRoomScore = () => {
    const rooms = roomsOf(w, 'staff');
    if (!rooms.length) { sim.staffKeys = new Set(); return -1; }
    const ids = new Set(rooms.map((r) => r.id)), k = new Set();
    for (const o of w.objs.values()) if (ids.has(o.room)) k.add(o.key);
    sim.staffKeys = k;
    const seat = k.has('sofa_staff') || k.has('staff_table') || k.has('armchair') || k.has('beanbag');
    return (k.has('coffee_machine') ? 1 : 0) + (k.has('vending') ? 1 : 0) + (k.has('billiard') || k.has('foosball') ? 1 : 0) + (k.has('tv_set') && seat ? 1 : 0);
  };
  sim.tvWorks = () => sim.staffKeys.has('tv_set') && ['sofa_staff', 'staff_table', 'armchair', 'beanbag'].some((x) => sim.staffKeys.has(x));
  const first = (p) => p.name.split(' ')[0];
  let socialT = 0;
  function tickSocial(dm) {
    socialT += dm;
    if (socialT < 15) return;
    socialT = 0;
    const list = [...sim.agents.values()].filter((a) => a.kind === 'p' && !a.path && (a.goal === 'rest' || a.goal === 'work'));
    const roomOf = (a) => roomAt(w, Math.round(a.x), Math.round(a.y));
    for (const a of list) a.ref.mates = 0;
    const busy = new Set();
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], ra = roomOf(a);
      if (!ra || ra !== roomOf(b)) continue;
      const pa = a.ref, pb = b.ref, r = sim.rel(pa, pb);
      // kompisar i samma rum jobbar lite bättre, ovänner lite sämre
      if (a.goal === 'work' && b.goal === 'work') { const m = r >= 0.5 ? 0.05 : r <= -0.5 ? -0.05 : 0; pa.mates += m; pb.mates += m; }
      if (busy.has(a.id) || busy.has(b.id) || Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 5) continue;
      const resting = a.goal === 'rest' && b.goal === 'rest';
      if (rnd() > (resting ? 0.35 : 0.05)) continue;
      busy.add(a.id); busy.add(b.id);
      const sa = pa.stress || 0, sb = pb.stress || 0;
      const pFight = clamp((sa + sb) / 2 - 0.45 + (r < -0.3 ? 0.25 : 0) - (r > 0.5 ? 0.3 : 0) + (srNow < 0 ? 0.1 : 0), 0, 0.8) * (resting ? 0.6 : 1);
      if (rnd() < pFight) {
        const v = bumpRel(pa, pb, -0.18);
        pa.stress = clamp(sa + 0.05, 0, 1); pb.stress = clamp(sb + 0.05, 0, 1);
        sim.life?.chat(a, b, 'fight', v);
        if (v <= -0.5 && r > -0.5) say(sim.T('{0} och {1} har blivit osams! Ett bättre personalrum lugnar.', first(pa), first(pb)), 'warn', [a.x, a.y]);
      } else {
        const v = bumpRel(pa, pb, resting ? 0.12 : 0.05);
        pa.stress = clamp(sa - 0.03, 0, 1); pb.stress = clamp(sb - 0.03, 0, 1);
        sim.life?.chat(a, b, 'friend', v);
        if (v >= 0.5 && r < 0.5) say(sim.T('{0} och {1} har blivit kompisar!', first(pa), first(pb)), 'good', [a.x, a.y]);
      }
    }
  }

  // ---------- arbetet: design, prototyp, forskning, fabrik ----------
  // den som sitter på sin arbetsplats och arbetar → poäng per spelminut
  const workingAgents = (role) => [...sim.agents.values()].filter((a) => a.kind === 'p' && a.ref.role === role && a.goal === 'work' && !a.path && atSpot(a));
  const stressFx = (p) => ((p.stress || 0) > 0.9 ? 0.75 : (p.stress || 0) > 0.7 ? 0.88 : 1) * (1 + Math.max(-0.1, Math.min(0.1, p.mates || 0)));
  const workRate = (p) => (0.55 + p.skill * 0.18) * (1 + fx(p, 'speed')) * (p.energy < 0.3 ? 0.7 : 1) * (1 + Math.max(-0.1, Math.min(0.1, sim.comfort() * 0.012))) * stressFx(p);
  sim.workRate = workRate;
  sim.designRate = () => workingAgents('designer').reduce((s, a) => s + workRate(a.ref) * (objOfSpot(a.spot)?.key === 'design_pc' ? 1.3 : 1), 0);
  sim.protoRate = () => workingAgents('builder').reduce((s, a) => s + workRate(a.ref) * ({ lathe: 1.15, printer3d: 1.4 }[objOfSpot(a.spot)?.key] || 1), 0);
  function tickWork(dm, per) {
    if (per.kind === 'home') return;
    // design
    const dp = S.projects.find((p) => p.stage === 'design');
    if (dp) {
      for (const a of workingAgents('designer')) {
        const p = a.ref, r = workRate(p) * dm * (objOfSpot(a.spot)?.key === 'design_pc' ? 1.3 : 1);
        dp.dp += r; dp.dq += r * clamp(0.62 + p.skill * 0.07 + fx(p, 'design'), 0.5, 1.15);
      }
      if (dp.dp >= dp.dNeed) {
        dp.stage = 'proto';
        say(sim.T('«{0}» är färdigritad. Nu bygger prototypverkstaden den!', dp.d.name), 'good');
        sound('research');
        if (!roomsOf(w, 'proto').length) say(sim.T('Bygg en prototypverkstad och anställ en prototypbyggare.'), 'warn');
      }
    }
    // prototyp
    const pp = S.projects.find((p) => p.stage === 'proto');
    if (pp) {
      for (const a of workingAgents('builder')) {
        const p = a.ref, r = workRate(p) * dm * ({ lathe: 1.15, printer3d: 1.4 }[objOfSpot(a.spot)?.key] || 1);
        pp.pp += r; pp.pq += r * clamp(0.62 + p.skill * 0.07 + fx(p, 'quality'), 0.5, 1.15);
      }
      if (pp.pp >= pp.pNeed) {
        if (roomsOf(w, 'play').length) { pp.stage = 'test'; say(sim.T('Prototypen av «{0}» är klar! Barnen kommer och testar den i lekrummet.', pp.d.name), 'good'); }
        else { pp.stage = 'ready'; say(sim.T('Prototypen av «{0}» är klar och kan lanseras! (Ett lekrum ger barntest: bättre betyg.)', pp.d.name), 'good'); hooks.onReady?.(pp); }
        sound('research');
      }
    }
    // barntest
    const tp = sim.testing();
    if (tp && tp.tp >= tp.tNeed) {
      tp.stage = 'ready'; tp.tested = true;
      say(sim.T('Barnpanelen har testat «{0}». Redo att lanseras!', tp.d.name), 'good');
      sound('cure');
      hooks.onReady?.(tp);
    }
    tickResearch(dm);
    tickFactory(dm);
    tickMarketing(dm);
  }

  // ---------- forskning ----------
  const NODES = nodes();
  sim.availableResearch = () => NODES.filter((n) => n.y <= S.year && !researchDone(n.id));
  sim.researchRate = () => workingAgents('researcher').reduce((s, a) => s + workRate(a.ref) * (1 + fx(a.ref, 'research')) * (objOfSpot(a.spot)?.key === 'research_pc' ? 1.15 : 1), 0) * (sim.hooks.researchBoost?.() || 1);
  function tickResearch(dm) {
    if (!S.research.cur || researchDone(S.research.cur)) return;
    const pts = workingAgents('researcher').reduce((s, a) => s + workRate(a.ref) * (1 + fx(a.ref, 'research')) * (objOfSpot(a.spot)?.key === 'research_pc' ? 1.15 : 1), 0) * dm;
    S.research.pts += pts * (sim.hooks.researchBoost?.() || 1);
    const n = NODES.find((x) => x.id === S.research.cur);
    if (n && S.research.pts >= n.fp) {
      S.research.done.push(n.id);
      // en klassikers ritning tar med sig delarna den behöver
      if (n.kind === 'classic') {
        const c = CLASSIC[n.classic];
        for (const [slot, id] of Object.entries(c?.tpl || {})) {
          const p = partOf(slot === 'driver' ? 'head' : slot, id);
          const pid = `part-${slot === 'driver' ? 'head' : slot}-${id}`;
          if (p && p.fp && !p.classic && p.y <= S.year + 2 && !S.research.done.includes(pid)) S.research.done.push(pid);
        }
        if (c?.tpl?.pattern) { const pid = 'part-pattern-' + c.tpl.pattern; if (!S.research.done.includes(pid)) S.research.done.push(pid); }
      }
      say(sim.T('Färdigforskat: {0}!', sim.T(n.name)), 'good');
      sound('research');
      hooks.onResearch?.(n);
      S.research.cur = S.research.queue?.shift() || null; S.research.pts = 0;
      if (!S.research.cur) say(sim.T('Labbet väntar på nästa forskning.'), 'warn');
      checkGoals();
    }
  }
  sim.setResearch = (id) => { if (S.research.cur !== id) { S.research.cur = id; S.research.pts = 0; } };

  // ---------- projekten ----------
  // starta utvecklingen av en design (från designern)
  sim.startProject = (d) => {
    const cost = sim.devCost(d);
    if (S.cash < cost) return 'cash';
    S.cash -= cost;
    const pr = { id: nid(), d: copyDesign(d), stage: 'design', dp: 0, dq: 0, pp: 0, pq: 0, tp: 0, dNeed: designNeed(d), pNeed: protoNeed(d), tNeed: testNeed(d), started: S.year * 12 + S.month };
    S.projects.push(pr);
    say(sim.T('Designstudion börjar rita «{0}».', d.name), 'info');
    if (!roomsOf(w, 'design').length) say(sim.T('Bygg en designstudio och anställ en designer.'), 'warn');
    st8('projekt_startat');
    return 'ok';
  };
  sim.devCost = (d) => Math.round((designNeed(d) + protoNeed(d)) * 1.2 * (1 + (S.year - 1950) * 0.02) / 50) * 50;
  sim.cancelProject = (pr) => { S.projects = S.projects.filter((p) => p !== pr); };
  sim.quality = (pr) => ({ design: pr.dNeed ? pr.dq / pr.dNeed : 0, proto: pr.pNeed ? pr.pq / pr.pNeed + (pr.tested ? 0.1 : 0) : 0, paint: [...w.objs.values()].some((o) => o.key === 'paint_booth') });
  sim.projectProgress = (pr) => {
    if (pr.stage === 'design') return pr.dp / pr.dNeed;
    if (pr.stage === 'proto') return pr.pp / pr.pNeed;
    if (pr.stage === 'test') return pr.tp / pr.tNeed;
    return 1;
  };
  // förväntat betyg (barnpanelen visar det exakt, annars ±1)
  sim.expectScore = (pr) => rating(pr.d, S, sim.quality(pr)).score;
  sim.marketingOk = (m) => !m.need || researchDone(m.need);
  sim.mktCost = (m) => Math.round(m.cost * (1 + (S.year - 1950) * 0.02) / 50) * 50;
  sim.marketerBoost = () => 1 + S.staff.filter((p) => p.role === 'marketer').length * 0.15;

  // lansera: betyget sätts, produkten börjar säljas och tillverkas
  // samlarserier (rapporten 17 dec, s5): leksaker i samma linje som har sålt kan få en uppföljare
  sim.seriesCands = (line) => S.products.filter((p) => p.line === line && (p.sold || 0) >= 100).sort((a, b) => (b.revenue || 0) - (a.revenue || 0)).filter((p, i, a) => a.findIndex((q) => (q.series || q.id) === (p.series || p.id)) === i).slice(0, 3);
  sim.seriesPart = (p) => S.products.filter((q) => (q.series || q.id) === (p.series || p.id)).length + 1;
  sim.seriesFans = (p) => Math.round(Math.min(0.5, (p.score / 10) * 0.6 * Math.min(1, (p.sold || 0) / 1500)) * 100) / 100;
  sim.launch = (pr, mktId = 'none', price = pr.d.price, seq = null) => {
    const m = MARKETING.find((x) => x.id === mktId) || MARKETING[0];
    const mc = sim.mktCost(m);
    if (S.cash < mc) return 'cash';
    S.cash -= mc;
    const q = sim.quality(pr);
    const r = rating(pr.d, S, q);
    const hit = classicHit(pr.d, S.year);
    const isNewHit = hit && !S.hits.includes(hit.c.id);
    const prod = {
      id: nid(), d: pr.d, name: pr.d.name, line: pr.d.line, sig: signature(pr.d), year: S.year, month: S.month, score: r.score,
      price: price || fairPrice(pr.d, S.year), cost: unitCost(pr.d, S.year), mkt: m.boost * sim.marketerBoost(), mktId: m.id,
      hit: isNewHit ? hit.c.id : null, age: 0, sold: 0, revenue: 0, stock: 0, made: 0, active: true, make: true, hist: [],
      need: (MATERIALS.find((x) => x.id === pr.d.parts.mat) || MATERIALS[0]).need, appeal: appeal(pr.d, S.year),
    };
    const pred = seq && S.products.find((p) => p.id === seq);
    if (pred) {
      // uppföljaren ärver fansen; blir den sämre än förra delen blir fansen besvikna
      if (!pred.series) { pred.series = pred.id; pred.part = 1; }
      prod.series = pred.series; prod.part = sim.seriesPart(pred); prod.fans = sim.seriesFans(pred);
      const root = S.products.find((p) => p.id === pred.series) || pred;
      if (r.score < pred.score - 1) { prod.fans = Math.round(prod.fans * 50) / 100; S.rep = clamp(S.rep - 1, 0, 100); news(sim.T('Fansen av «{0}» är besvikna på del {1}.', root.name, prod.part), 'bad'); }
      else news(sim.T('«{0}» är del {1} i serien «{2}». Samlarna vill ha alla!', prod.name, prod.part, root.name), 'good');
    }
    sim.lic.tag(prod);   // licensleksaker (license.js, rapporten 21 dec s23)
    S.products.push(prod);
    S.projects = S.projects.filter((p) => p !== pr);
    S.stats.released++;
    if (isNewHit) {
      S.hits.push(hit.c.id); S.stats.hits++;
      S.rep = clamp(S.rep + 5, 0, 100);
      news(sim.T('TIDSANDETRÄFF! «{0}» är precis vad barnen drömmer om – som {1}!', prod.name, sim.T(hit.c.name)), 'good');
      st8('tidsandetraff');
    }
    S.rep = clamp(S.rep + (r.score >= 8 ? 3 : r.score >= 6 ? 1 : r.score < 4 ? -2 : 0), 0, 100);
    news(sim.T('Recensenterna ger «{0}» {1}/10.', prod.name, r.score.toFixed(1)), r.score >= 7 ? 'good' : r.score < 5 ? 'bad' : 'info');
    if (!sim.canMake(prod)) say(sim.T('Fabriken saknar {0} för «{1}» – inget tillverkas!', sim.T(machineFor(prod.need)), prod.name), 'warn');
    if (!roomsOf(w, 'factory').length) say(sim.T('Bygg ett fabriksgolv: leksakerna måste tillverkas.'), 'warn');
    sound('cash');
    if (S.stats.released === 1) st8('forsta_lansering');
    hooks.onLaunch?.(prod, r, isNewHit ? hit : null);
    checkGoals();
    return prod;
  };
  const machineFor = (need) => ({ saw: 'en sågbänk', sew: 'en symaskin', press: 'en plåtpress', mold: 'en formspruta' }[need] || need);
  sim.machineFor = machineFor;

  // ---------- fabriken ----------
  // varje arbetare vid en maskin tillverkar leksaker av maskinens material; packlinan packar dem. Robotarmen tar allt.
  sim.machineKinds = () => { const s = new Set(); for (const o of w.objs.values()) if (MACHINES[o.key]) s.add(MACHINES[o.key].kind); return s; };
  sim.canMake = (prod) => { const k = sim.machineKinds(); return (k.has(prod.need) || k.has('robot')) && k.has('pack'); };
  sim.stockCap = () => ECON.stockNoWarehouse + [...w.objs.values()].filter((o) => o.key === 'pallet_rack').length * ECON.rackCap;
  sim.stockTotal = () => S.products.reduce((s, p) => s + (p.stock || 0), 0);
  const cap = { saw: 0, sew: 0, press: 0, mold: 0, robot: 0, pack: 0 };
  sim.cap = cap;
  let rr = 0;
  // Taket: fabriken tillverkar högst det butikerna hinner sälja på åtta månader (julen räknas med, så att det går att lägga upp ett lager).
  // Förut fylldes lagret med leksaker ingen köpte längre, kassan gick till deras material och nya leksaker fick inte
  // plats (balansrundan 23 dec). Räknas om varje speltimme.
  const maxAt = new Map();
  function makeMax(p) {
    const k = (S.year * 12 + S.month) * 24 + Math.floor(S.min / 60), c = maxAt.get(p.id);
    if (c && c.k === k) return c.n;
    let n = 0;
    const f = p.hit ? 0.94 : 0.88;
    for (let i = 0; i < 8; i++) { const d = sim.demandOf(p, (S.month + i) % 12) * Math.pow(f, i); n += d + sim.exp.demand(p, d); }
    n = Math.max(60, Math.round(n));
    maxAt.set(p.id, { k, n });
    return n;
  }
  sim.makeMax = makeMax;
  const cap0 = { make: 0, pack: 0, full: 0, tid: 0 };   // månadens kapacitet, så att rådet ser om packlinan eller maskinerna stoppar
  function tickFactory(dm) {
    for (const k in cap) cap[k] = 0;
    const ws = workingAgents('worker');
    const bl = BELT[(S.belt || 0) - 1];   // löpande bandet (rapporten 21 dec, s21)
    for (const a of ws) {
      const o = objOfSpot(a.spot), M = o && MACHINES[o.key];
      if (!M || !M.rate) continue;
      cap[M.kind] += M.rate * workRate(a.ref) * dm * (bl ? bl.m : 1);
    }
    // packlinorna går av sig själva så länge någon arbetar i fabriken
    if (ws.length) for (const o of w.objs.values()) if (o.key === 'packing_line') cap.pack += MACHINES.packing_line.rate * dm * (bl ? bl.p : 1);
    if (!cap.pack) return;
    cap0.pack += cap.pack; for (const k in cap) if (k !== 'pack') cap0.make += cap[k];
    // ryms inte allt i lagret får varje leksak plats efter hur många som vill ha den, så att de långsamma inte tar storsäljarens plats
    const alla = S.products.filter((p) => p.active && p.make), del = Math.min(1, sim.stockCap() / Math.max(1, alla.reduce((s, p) => s + makeMax(p), 0)));
    const want = alla.filter((p) => p.stock < Math.max(20, makeMax(p) * del));
    let room = sim.stockCap() - sim.stockTotal();
    cap0.tid += dm; if (room <= 0 || (del < 1 && !want.length)) cap0.full += dm;
    if (!want.length) return;
    if (room <= 0) { if (!fullWarn) { fullWarn = true; say(sim.T('Lagret är fullt! Bygg pallställ eller sluta tillverka något.'), 'warn'); } return; }
    fullWarn = false;
    let pack = cap.pack;
    // rättvis fördelning: varje produkt i tur och ordning
    for (let i = 0; i < want.length && pack > 0 && room > 0; i++) {
      const p = want[(rr + i) % want.length];
      let n = Math.min(cap[p.need] || 0, pack / want.length * 1.0001);
      const fromRobot = Math.min(cap.robot, pack / want.length - n);
      n += Math.max(0, fromRobot);
      n = Math.min(n, room);
      if (n <= 0) continue;
      const cost = n * p.cost;
      // kassan räcker inte: fabriken står still (rapporten 21 dec, u26: kortet med vägar ut i game.js)
      if (S.cash < cost) { S.monthNoMat = (S.monthNoMat || 0) + n; sim.noMatAt = sim.t; if (!cashWarn) { cashWarn = true; say(sim.T('Kassan räcker inte till material!'), 'bad'); sim.hooks.onNoCash?.(); } continue; }
      cashWarn = false;
      cap[p.need] = Math.max(0, (cap[p.need] || 0) - n); cap.robot = Math.max(0, cap.robot - Math.max(0, fromRobot));
      S.cash -= cost;
      p.part = (p.part || 0) + n;
      const whole = Math.floor(p.part); p.part -= whole;
      p.stock += whole; p.made += whole; S.monthMade = (S.monthMade || 0) + whole; S.monthCost = (S.monthCost || 0) + cost;
      // för bilden: leksakerna åker på packlinan och kartongerna staplas vid den (rapporten 17 dec, a6)
      if (whole > 0) { sim.madeAt = sim.t; sim.madeP = p; sim.cartons = Math.min(4, (sim.cartons || 0) + whole * 0.08); }
      pack -= n; room -= n;
    }
    rr++;
  }
  let fullWarn = false, cashWarn = false;
  sim.stopMaking = (p, on) => { p.make = on; };
  sim.retire = (p) => { p.active = false; p.make = false; };

  // ---------- reklam (pågående) ----------
  function tickMarketing() { /* marknadsförarnas effekt räknas i månadsförsäljningen */ }

  // ---------- försäljningen (vid dagens = månadens slut) ----------
  const SEASON = [0.6, 0.7, 0.85, 0.9, 0.9, 0.85, 0.8, 0.85, 1, 1.1, 1.6, 3.0];
  sim.season = (m = S.month) => SEASON[m];
  sim.demandOf = (p, m = S.month) => {
    const year = S.year;
    const base = 520 * (1 + (year - 1950) * 0.035) * (LINES[p.line].base || 1);
    const q = Math.pow(clamp(p.score, 1, 10) / 10, 2.4) * 1.7;
    const life = p.age < 2 ? 1 : Math.pow(p.hit ? 0.94 : 0.88, p.age - 1);
    const mkt = 1 + p.mkt * Math.pow(0.78, p.age);
    const rep = 0.55 + S.rep / 100 * 0.9;
    const hit = p.hit ? 2.5 : 1;
    const fair = fairPrice(p.d, p.year);
    const price = clamp(Math.pow(fair / Math.max(1, p.price), 1.6), 0.15, 2);
    const rivals = S.rivalToys.filter((r) => r.line === p.line && (year * 12 + m) - (r.y * 12 + r.m) < 8 && r.score >= p.score - 0.5).length;
    const comp = 1 / (1 + 0.15 * rivals);
    const fairB = p.fairY === year ? 1.2 : 1;   // visad på årets leksaksmässa (fair.js)
    // serien: uppföljaren har fans från början, och samlarna köper mer av varje del när flera delar finns ute
    const ser = p.series ? (1 + (p.fans || 0) * Math.pow(0.85, p.age)) * (1 + 0.08 * S.products.filter((q) => q.active && q !== p && q.series === p.series).length) : 1;
    const sea = seasonMul(p.line, m);   // påsk, sommarlov och skolstart (season.js, rapporten 21 dec s22)
    const lic = sim.lic.mul(p, year * 12 + m);   // licensen för en tv-serie eller film (license.js, s23)
    return Math.max(0, Math.round(base * q * life * mkt * rep * SEASON[m] * hit * price * comp * fairB * ser * sea * lic));
  };
  function monthlySales() {
    const shipMul = S.staff.some((p) => p.role === 'stock') ? 1 : roomsOf(w, 'warehouse').length ? 0.85 : 0.7;
    let revenue = 0, sold = 0, missStock = 0, missShip = 0, expN = 0, expKr = 0, rea = 0, reaN = 0;
    const full = sim.stockTotal() > sim.stockCap() * 0.9;
    const top = [];
    for (const p of S.products) {
      if (!p.active && !p.stock) continue;
      const dem = p.active ? Math.round(sim.demandOf(p) * (0.9 + rnd() * 0.2)) : Math.round(sim.demandOf(p) * 0.5);
      const n = Math.min(p.stock, Math.round(dem * shipMul));
      p.stock -= n; p.sold += n; p.revenue += n * p.price;
      // exporten säljer ur samma lager efter hemmamarknaden, frakten tar en del av priset (export.js, s25)
      const xd = sim.exp.demand(p, dem), xn = Math.min(p.stock, Math.round(xd * shipMul)), xkr = Math.round(xn * p.price * FREIGHT);
      p.stock -= xn; p.sold += xn; p.revenue += xkr; p.lastExp = xn;
      expN += xn; expKr += xkr; revenue += xkr; sold += xn;
      p.hist.push({ y: S.year, m: S.month, n: n + xn, dem: dem + xd });
      if (p.hist.length > 24) p.hist.shift();
      p.lastDem = dem + xd; p.lastSold = n + xn; p.missed = Math.max(0, dem + xd - n - xn);
      // varför det missades: fabriken hann inte (lagret tog slut) eller lastningen hann inte (ingen lagerarbetare)
      if (p.active && p.missed > 0) { const ship = Math.round((dem + xd) * (1 - shipMul)); missShip += Math.min(p.missed, ship); missStock += Math.max(0, p.missed - ship); }
      revenue += n * p.price; sold += n;
      // utförsäljning: det som inte hinner säljas på ett halvår går till en lågprisbutik, så att gamla leksaker aldrig
      // blockerar lagret (utgångna leksaker alltid, de andra bara när lagret är fullt)
      if (!p.active || full) { const x = p.stock - dem * 6; if (x > 0) { p.stock -= x; reaN += x; rea += Math.round(x * p.cost * 0.6); } }
      top.push({ p, n: n + xn });
      p.age++;
      // utgången: ingen vill ha den längre
      if (p.active && p.age > 4 && dem < 12) { p.active = false; p.make = false; news(sim.T('«{0}» har gått ur tiden. Den säljs inte längre i butikerna.', p.name)); }
    }
    return { revenue, sold, missStock, missShip, expN, expKr, rea, reaN, top: top.sort((a, b) => b.n - a.n) };
  }

  // ---------- rivalerna och nyheterna ----------
  function monthlyWorld() {
    const year = S.year;
    for (const R of RIVALS) {
      const bo = sim.riv.boost(R);   // rivalen slår tillbaka efter ett nej till budet (rivals.js, s26)
      if (R.from > year || rnd() > (bo ? 0.3 : 0.14)) continue;
      const line = pick(R.lines);
      const score = Math.round(clamp(4.2 + R.strength * 2 + rnd() * 2.6 + (year - 1950) / 50 + bo, 1, 9.6) * 10) / 10;
      const t = { rival: R.name, rid: R.id, line, name: rivalToyName(line), score, y: year, m: S.month };
      S.rivalToys.unshift(t); if (S.rivalToys.length > 40) S.rivalToys.pop();
      if (score >= 7.5) sim.riv.launchNews(R, t);
    }
    if (S.month === 0) {
      // nyårsnyheter: tidsandan i år och ryktena om nästa år
      for (const c of CLASSICS) {
        if (c.y === year) news(sim.T('Tidsandan {0}: barnen drömmer om {1}!', year, sim.T(c.hint)), 'good');
        else if (c.y === year + 1) news(sim.T('Det viskas om {0} – nästa år kan det bli stort.', sim.T(c.hint)));
      }
      for (const tr of TRENDS) if (tr.from === year) news(sim.T('Ny trend: {0}!', sim.T(tr.name)));
      for (const R of RIVALS) if (R.from === year) news(sim.T('En ny konkurrent: {0}.', R.name));
    }
  }

  // ---------- dagar (= månader) ----------
  function startDay() {
    S.phase = 'day'; sim.night = 0; S.min = DAY_START; lastPeriod = null; truckDone = {}; buyerToday = 0; kidCool = 10;
    cap0.make = cap0.pack = cap0.full = cap0.tid = 0; S.monthMade = 0; S.monthCost = 0; S.monthMuseum = 0; S.monthMuseumN = 0; S.monthNoMat = 0;
    const stressed = S.staff.filter((p) => (p.stress || 0) > 0.7).length, hasStaffRoom = roomsOf(w, 'staff').length > 0;
    if (stressed && S.staff.length >= 2) say(hasStaffRoom ? sim.T('{0} i personalen är stressade. Kaffe, snacks, biljard eller tv i personalrummet hjälper.', stressed) : sim.T('Personalen är stressad och muttrar: bygg ett personalrum!'), 'warn');
    for (const p of S.staff) if (p.away > 0 && --p.away === 0) { p.skill = Math.min(5, p.skill + 1); news(sim.T('{0} är tillbaka från kursen: nu {1} stjärnor.', p.name.split(' ')[0], p.skill), 'good'); }
    for (const p of S.staff) { p.left = false; p.energy = clamp(p.energy + 0.6, 0, 1); p.toilet = rnd() * 0.3; p.stress = clamp((p.stress || 0) * (hasStaffRoom ? 0.55 : 0.85), 0, 1); }
    boss.left = false;
    // ingen testledare på två månader: leksaken kan lanseras utan barntest i stället för att fastna för alltid
    if (!S.staff.some((p) => p.role === 'tester')) for (const p of S.projects) if (p.stage === 'test' && (p.noTest = (p.noTest || 0) + 1) > 2) { p.stage = 'ready'; say(sim.T('«{0}» kan lanseras utan barntest.', p.d.name), 'good'); }
    if (S.research.cur == null && sim.availableResearch().length && roomsOf(w, 'lab').length && S.staff.some((p) => p.role === 'researcher')) say(sim.T('Labbet väntar: välj vad forskarna ska ta fram.'), 'warn');
    sim.events?.dayStart();
    sim.lic?.dayStart();
    sim.exp?.dayStart();
    sim.riv?.dayStart();
    sim.hooks.onDayStart?.();
    checkGoals();
  }
  function endDay() {
    for (const a of [...sim.agents.values()]) releaseSpot(a);
    sim.agents.clear(); claimedLitter.clear(); sim.life?.clear(); sim.truck = null;
    const sales = monthlySales();
    const salaries = sim.salaries(), upkeep = sim.upkeep();
    const isDec = S.month === 11;
    let xmas = null, duel = null;
    if (isDec && sales.top.length) {
      // årets julklapp: julklappsduellen (rapporten 17 dec, s4) – dina tre mest sålda mot årets tre bästa från
      // rivalerna. Rivalerna räknas med 5 % avdrag, som förut.
      const best = sales.top[0];
      const rivs = S.rivalToys.filter((r) => r.y === S.year).sort((a, b) => b.score - a.score).slice(0, 3);
      // Rivalerna säljer i spelarens storlek (rapporten 21 dec, m22): din bästsäljare i december är skalan, och
      // betyget avgör om rivalens leksak säljer mer eller mindre. Förut räknades rivalen som en full efterfrågan
      // (3 803 st mot 123 i provet), så att en ny spelare aldrig kunde vinna.
      const q = (sc) => Math.pow(clamp(sc, 1, 10) / 10, 2.4), qBest = q(best.p.score) * (best.p.hit ? 2.5 : 1);
      const rivN = (r) => Math.max(10, Math.round(best.n * q(r.score) / qBest * (0.85 + rnd() * 0.3)));
      duel = [
        ...sales.top.slice(0, 3).filter((x) => x.n > 0).map((x) => ({ name: x.p.name, n: x.n, mine: true })),
        ...rivs.map((r) => ({ name: r.name, rival: r.rival, n: rivN(r), mine: false })),
      ].sort((a, b) => (b.mine ? b.n : b.n * 0.95) - (a.mine ? a.n : a.n * 0.95)).slice(0, 5);
      const riv = duel.find((d) => !d.mine);
      if (duel[0]?.mine) {
        xmas = { name: duel[0].name };
        S.xmasYears.push(S.year); S.stats.xmas++;
        S.rep = clamp(S.rep + 6, 0, 100);
        S.cash += 5000;
        news(sim.T('ÅRETS JULKLAPP {0}: «{1}»! +5 000 kr i pris från leksaksbranschen.', S.year, duel[0].name), 'good');
        st8('arets_julklapp');
      } else if (riv) news(sim.T('Årets julklapp {0} blev {1} från {2}.', S.year, riv.name, riv.rival));
    }
    // banklånet betalas av en gång i månaden (rapporten 21 dec, u26)
    let loan = 0;
    if (S.loan?.rest > 0) S.loan.rest--;   // lånet vilar efter ett förskott
    else if (S.loan?.left > 0) {
      loan = Math.min(S.loan.left, S.loan.pay); S.loan.left -= loan;
      if (S.loan.left <= 0) { S.loan = null; news(sim.T('Banklånet är betalt!'), 'good'); }
    }
    // delägaren tar sin del av vinsten (budet i rivals.js, s26)
    const partner = sim.riv.partnerCut(sales.revenue - salaries - upkeep - loan);
    S.cash += sales.revenue + sales.rea - salaries - upkeep - loan - partner;
    if (sales.reaN >= 50) news(sim.T('Lågprisbutiken köpte {0} gamla leksaker ur lagret för {1} kr.', fmtKr(sales.reaN), fmtKr(sales.rea)));
    S.stats.sold += sales.sold; S.stats.revenue += sales.revenue; checkMiles();
    S.stats.monthBest = Math.max(S.stats.monthBest, sales.revenue);
    // ryktet: monter, pokaler och kontoret
    let rep = 0;
    for (const o of w.objs.values()) if (o.deco) rep += DECOR[o.deco]?.rep || 0;
    S.rep = clamp(S.rep + Math.min(1.5, rep * 0.12) + (roomsOf(w, 'office').length ? 0.2 : 0) - (sales.sold === 0 && S.products.some((p) => p.active) ? 0.5 : 0) - 0.15, 0, 100);
    const summary = { year: S.year, month: S.month, revenue: sales.revenue, sold: sales.sold, salaries, upkeep, made: S.monthMade || 0, cost: Math.round(S.monthCost || 0), top: sales.top.slice(0, 8).map((t) => ({ name: t.p.name, n: t.n, kr: t.n * t.p.price, missed: t.p.missed })), missed: sales.top.reduce((a, t) => a + (t.p.active ? t.p.missed || 0 : 0), 0), missStock: sales.missStock, missShip: sales.missShip, dem: sales.top.reduce((a, t) => a + (t.p.active ? t.p.lastDem || 0 : 0), 0), staff: S.staff.length, loan, noMat: Math.round(S.monthNoMat || 0), xmas, duel, museum: S.monthMuseum || 0, museumN: S.monthMuseumN || 0, expN: sales.expN, expKr: sales.expKr, partner, rea: sales.rea, capMake: Math.round(cap0.make), capPack: Math.round(cap0.pack), full: cap0.tid ? Math.round(cap0.full / cap0.tid * 100) : 0 };
    S.lastMonth = summary;
    S.stats.months.push({ y: S.year, m: S.month, rev: sales.revenue, sold: sales.sold, cash: Math.round(S.cash) }); if (S.stats.months.length > 36) S.stats.months.shift();
    monthlyWorld();
    S.month++;
    if (S.month > 11) { S.month = 0; S.year++; }
    S.phase = 'night'; sim.night = 0;
    sim.hooks.onDayEnd?.(summary);
    checkGoals();
  }

  // ---------- löpande bandet i fabriken, nivå 1–3 (rapporten 21 dec, s21) ----------
  // Varje nivå gör maskinerna snabbare (m) och packlinorna ännu snabbare (p): svaret på «Fabriken hinner inte»
  // när alla maskiner redan har en arbetare. Bandet syns längst ner på fabriksgolvet (render.js).
  sim.BELT = BELT;
  sim.buyBelt = () => {
    const lv = S.belt || 0, b = BELT[lv];
    if (!b) return 'max';
    if (!roomsOf(w, 'factory').length) return 'room';
    if (S.cash < b.price) return 'cash';
    S.cash -= b.price; S.belt = lv + 1;
    news(sim.T('Löpande band nivå {0}: maskinerna går {1} % fortare och packlinorna {2} % fortare.', lv + 1, Math.round((b.m - 1) * 100), Math.round((b.p - 1) * 100)), 'good');
    st8('band_' + (lv + 1));
    return 'ok';
  };

  // ---------- kostnaderna och banklånet (rapporten 21 dec, u26) ----------
  sim.salaries = () => S.staff.reduce((s, p) => s + p.salary, 0);
  sim.upkeep = () => Math.round((w.rooms.size * 40 + [...w.objs.values()].filter((o) => MACHINES[o.key]).length * 25) * (1 + (S.year - 1950) * 0.02));
  // Lånet: tre månaders löner och drift (minst 20 000 kr), 10 % ränta, betalas tillbaka på tolv månader.
  sim.loanOffer = () => {
    const amount = clamp(Math.ceil((sim.salaries() + sim.upkeep()) * 3 / 5000) * 5000, 20000, 300000);
    const total = Math.round(amount * 1.1);
    return { amount, total, pay: Math.ceil(total / 12) };
  };
  sim.takeLoan = () => {
    if (S.loan) return null;
    const o = sim.loanOffer();
    S.loan = { amount: o.amount, left: o.total, pay: o.pay };
    S.cash += o.amount;
    news(sim.T('Banken lånar ut {0} kr. Du betalar {1} kr i månaden i ett år.', fmtKr(o.amount), fmtKr(o.pay)), 'good');
    st8('banklan');
    return S.loan;
  };

  // ---------- vägen tillbaka när kassan är slut (balansrundan 23 dec) ----------
  // Förut fanns bara ett lån. Var det taget och kassan under noll gick den bara nedåt, för alltid. Nu betalar butikerna i
  // förskott: kassan lyfts till en nivå som räcker till lönerna och det som saknas för att sälja igen, och banklånet
  // vilar ett halvår. Det kostar ingenting, betalas inte tillbaka och går att få igen efter tre månader. Lånet erbjuds
  // först när något har släppts. Gäller också sparfiler som redan sitter fast.
  const HELP_WAIT = 3, HELP_REST = 6, nowM = () => S.year * 12 + S.month;
  const infl = () => 1 + (S.year - 1950) * 0.02;
  sim.fixed = () => sim.salaries() + sim.upkeep() + (S.loan && !(S.loan.rest > 0) ? S.loan.pay : 0);
  sim.devGuess = () => Math.round(1800 * infl());
  // det som saknas för att kunna rita, bygga och tillverka en leksak
  sim.missing = () => {
    let n = 0;
    for (const [room, role] of [['design', 'designer'], ['proto', 'builder'], ['factory', 'worker']]) {
      const R = ROOMS[room];
      if (!roomsOf(w, room).length) n += R.base + R.min[0] * R.min[1] * ECON.tilePrice;
      if (!sim.roleCount(role)) n += Math.round((ROLES[role].salary + ROLES[role].per) * (1 + (S.year - 1950) * 0.012));
    }
    if (!S.projects.length && !S.products.some((p) => p.active)) n += sim.devGuess();
    if (S.projects.some((p) => p.stage === 'test') && !sim.roleCount('tester') && !S.products.some((p) => p.active)) n += Math.round(ROLES.tester.salary * 1.3 * infl());
    return n;
  };
  sim.broke = () => {
    if (S.cash < 0) return true;
    const miss = sim.missing();
    if (miss > 0 && S.cash < miss) return true;
    const fixed = sim.fixed();
    if (!S.stats.released) return S.cash < fixed;
    return S.cash < fixed && (S.lastMonth?.noMat > 0 || (S.monthNoMat || 0) > 0 || S.cash < fixed * 0.5);
  };
  // null: behövs inte, eller så är banklånet kvar att ta. wait: månader tills nästa förskott
  sim.helpOffer = () => {
    if (!sim.broke() || (S.stats.released && !S.loan)) return null;
    const base = (S.stats.released ? 20000 : 10000) * infl(), m = S.lastMonth;
    // ett stort lag som kostar mer än det säljer äter upp förskottet på en månad: då behöver laget ses över först.
    // Det går alltid, eftersom det inte kostar något att säga upp.
    const max = Math.round(Math.max(base, m ? m.revenue - (m.cost || 0) : 0)), pay = sim.salaries() + sim.upkeep();
    if (pay > max) return { over: pay, max, wait: 0, amount: 0, rest: 0 };
    const goal = clamp(sim.fixed() * 2, base, base * 3) + sim.missing();
    return { amount: Math.ceil((goal - S.cash) / 500) * 500, wait: S.help ? Math.max(0, S.help.m + HELP_WAIT - nowM()) : 0, rest: S.loan ? HELP_REST : 0 };
  };
  sim.takeHelp = () => {
    const o = sim.helpOffer();
    if (!o || o.wait || o.over) return null;
    S.cash += o.amount; S.help = { m: nowM(), n: (S.help?.n || 0) + 1 };
    if (S.loan) S.loan.rest = HELP_REST;
    news(sim.T('Butikerna beställer fler leksaker och betalar {0} kr i förskott.', fmtKr(o.amount)), 'good');
    st8('forskott');
    return o;
  };
  // första beställningen: en butik betalar i förskott när designstudion är byggd (första belöningen kom efter 4,5 minuter)
  sim.firstOrder = () => {
    if (S.level !== 0 || S.firstOrder || S.stats.released || S.products.length || S.projects.length) return 0;
    S.firstOrder = 1; S.cash += 1500;
    return 1500;
  };
  // Vem som kan sluta när lönerna är för höga, i den ordning det märks minst. Testledaren är aldrig med så länge lekrummet
  // finns: utan testledare fastnar varje ny leksak i barntestet.
  const LEAN = [['worker', 4], ['researcher', 1], ['stock', 1], ['marketer', 0], ['designer', 1], ['builder', 1], ['worker', 2], ['janitor', 0], ['researcher', 0], ['worker', 1]];
  sim.spareRole = (staff = S.staff) => {
    const c = (r) => staff.filter((p) => p.role === r).length, m = S.lastMonth;
    if (c('researcher') && !S.research.cur && !sim.availableResearch().length) return 'researcher';
    if (c('tester') > 1 || (c('tester') && !roomsOf(w, 'play').length)) return 'tester';
    if (m && c('worker') > 2 && (m.made || 0) < (m.capMake || 0) * 0.7) return 'worker';
    return LEAN.find(([r, n]) => c(r) > n)?.[0] || null;
  };
  // förslaget «Minska laget»: de som slutar för att lönerna ska rymmas i max (minst erfarna först)
  sim.trimPlan = (max) => {
    let left = S.staff.slice(); const go = [];
    while (left.reduce((s, p) => s + p.salary, 0) + sim.upkeep() > max) {
      const role = sim.spareRole(left); if (!role) break;
      const p = left.filter((q) => q.role === role).sort((a, b) => a.skill - b.skill || b.salary - a.salary)[0];
      left = left.filter((q) => q !== p); go.push(p);
    }
    return go;
  };

  // ---------- mål ----------
  sim.goalValue = (g) => {
    switch (g.t) {
      case 'released': return S.stats.released;
      case 'sold': return S.stats.sold;
      case 'hit': return S.stats.hits;
      case 'xmas': return S.stats.xmas;
      case 'rep': return Math.floor(S.rep);
      case 'cash': return Math.floor(S.cash);
      case 'research': return S.research.done.length - S.research.done.filter((id) => (NODES.find((n) => n.id === id)?.y || 0) <= S.startYear - 3).length;
      case 'month': return S.stats.monthBest;
      default: return 0;
    }
  };
  function checkGoals() {
    L.goals.forEach((g, i) => {
      if (S.stars[i]) return;
      if (sim.goalValue(g) >= g.n) { S.stars[i] = true; sim.hooks.onStar?.(i, g); }
    });
  }
  sim.checkGoals = checkGoals;
  // gamla sparfiler börjar vid den milstolpe de redan har passerat, utan en rad firanden på en gång
  if (S.mile == null) S.mile = MILES.filter((n) => n <= S.stats.sold).length;
  sim.nextMile = () => MILES[S.mile] || 0;
  function checkMiles() {
    let hit = 0; while (MILES[S.mile] && S.stats.sold >= MILES[S.mile]) hit = MILES[S.mile++];
    if (!hit) return;
    const kr = Math.max(500, Math.round(sim.fixed() / 200) * 100); S.cash += kr;
    news(sim.T('Milstolpe: {0} sålda leksaker!', fmtKr(hit))); sim.hooks.onMile?.(hit, kr);
  }

  // ---------- bygga ----------
  sim.afterBuild = () => {
    for (const a of [...sim.agents.values()]) {
      if (a.spot && !objOfSpot(a.spot)) { a.spot = null; a.goal = null; }
      a.think = 0; if (a.path) { a.path = null; a.goal = null; }
    }
  };
  sim.serialize = () => { S.world = serializeWorld(w); return S; };

  // ---------- start ----------
  sim.resume = () => {
    lastPeriod = null;
    if (S.phase === 'night') { startDay(); return; }
    const per = periodAt(S.min);
    if (per.kind === 'home') return;
    for (const p of S.staff) spawnStaff(p, false);
    spawnBoss(false);
  };
  sim.startDay = startDay;
  sim.dropLitter = dropLitter;
  sim.releaseSpot = releaseSpot;
  sim.life = makeLife(sim);
  sim.events = makeEvents(sim);
  sim.lic = makeLicenses(sim);
  sim.exp = makeExport(sim);
  sim.riv = makeRivals(sim, RIVALS);
  sim.randomFloor = () => randomCorridor(w);
  sim.periodNow = () => periodAt(S.min);
  sim.inMap = (x, y) => inMap(w, x, y);
  sim.partOf = partOf;
  sim.CLASSIC = CLASSIC; sim.CLASSIC_WINDOW = CLASSIC_WINDOW; sim.ROOMS = ROOMS;
  return sim;
}
