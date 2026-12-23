// Spelskärmen: företaget, HUD:en (kassa, rykte, datum, fart), nästa steg på en prislapp, knapparna längst ner
// (Bygg, Inred, Personal, Forska, Designa, Leksaker, Mål) och deras rutor. Byggläget: rummet dras på plats med fingret.
// Designern (designer.js) och lanseringen öppnas ovanpå spelet.
import { ROOMS, ROOM_ORDER, DECOR, DECOR_ORDER, ROLES, ROLE_ORDER, TRAITS, LEVELS, GOAL_TEXT, periodAt, ECON, MACHINES, MACHINE_NAME } from './data.js';
import { LINES, MARKETING, AUD, trendsIn, CLASSICS, CLASSIC, CLASSIC_WINDOW, MATERIALS, PACKS, RIVALS } from './toys.js';
import { appeal, appealStars, fairPrice, nicePrice, unitCost, rating } from './design.js';
import { T, canPlaceRoom, buildRoom, demolishRoom, placeDecor, roomAt, inMap, idx, removeObj, doorSide, turnRoom, moveObj, rotateObj, roomsOf } from './world.js';
import { drawWorld, drawGhost, drawTileCursor } from './render.js';
import { ui, text, tw, para, wrap, fit, button, iconButton, labelIconButton, paperPanel, chalkPanel, notePanel, bar, stars, icon, fmt, C, nine, box, isDown } from './ui.js';
import { t } from './i18n.js';
import { play, music } from './sound.js';
import { owns } from './kop.js';
import { APP_STORE_ID } from './config.js';
import { maybeOffer, offerActive, offerLeft, fmtLeft, OFFER_BONUS } from './offer.js';
import { priceText } from './shop.js';
import { objImg, charImg } from './assets.js';
import { drawToy, drawPack } from './toyart.js';
import { makeDesigner } from './designer.js';
import { guide, drawArrow } from './guide.js';
import { startOrder, orderGot, orderWhat, fits } from './order.js';
import { openFair, runFair, boothCost, FAIR_MONTH, FAIR_MAX } from './fair.js';
import { seasonAt, seasonNear, seasonOrder } from './season.js';
import { MARKETS } from './export.js';
import { rad } from './rad.js';

const ROLE_ICON = { designer: 'room_design', builder: 'room_proto', worker: 'room_factory', stock: 'room_warehouse', researcher: 'room_lab', tester: 'room_play', marketer: 'room_marketing', janitor: 'gear' };
const ROLE_SHORT = { designer: 'Design', builder: 'Proto', worker: 'Fabrik', stock: 'Lager', researcher: 'Labb', tester: 'Test', marketer: 'Reklam', janitor: 'Städ' };
const STAGE = { design: 'Ritas', proto: 'Prototyp byggs', test: 'Barntest', ready: 'Redo att lansera!' };
const SEASON_M = { pask: 3, sommar: 5, skola: 7 };
const sc10 = (x) => `${(+x || 0).toFixed(1)}/10`;   // betyg «av 10» (rapporten 21 dec, u24)
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

// tipsen efter guiden (sparas för hela appen)
const TIPS_KEY = 'toytycoon.tips';
const TIPS = (() => { try { const v = JSON.parse(localStorage.getItem(TIPS_KEY) || 'null'); if (v && v.done) return { done: v.done, t: v.t || {} }; } catch { /* */ } return { done: {}, t: {} }; })();
function tipDone(k) { if (TIPS.done[k]) return; TIPS.done[k] = 1; try { localStorage.setItem(TIPS_KEY, JSON.stringify(TIPS)); } catch { /* */ } }

export function makeGame(G) {
  const sim = G.sim, S = sim.S, w = sim.w, L = sim.L;
  const cam = { x: 0, y: 0, z: 1 };
  const st = { panel: null, tab: null, mode: null, ghost: null, decor: null, cursor: null, sel: null, toast: null, report: null, star: null, ticker: [], designer: null, launch: null };
  G.gameCalm = () => !st.intro && !st.celebrate && !st.report && !st.monthRep && !st.star && !st.mode && !st.designer && !st.launch && !st.orderCard && !st.fair && !st.duel && !st.offer && !st.cashCard && !st.confirm;
  const game = { cam, st, sim };
  music('dag');
  // knappraden nedtill: 40 pt hög och ovanför hemlinjen (rapporten 17 dec)
  const BAR_H = 24;
  const barY = () => ui.H - BAR_H - 3 - ui.safeB;
  game.barY = barY;

  // ---------- kameran ----------
  function view() { return { w: ui.W / cam.z, h: ui.H / cam.z }; }
  function clampCam() {
    const v = view(), mw = w.W * T, mh = w.H * T;
    cam.x = mw <= v.w ? (mw - v.w) / 2 : Math.max(-20, Math.min(mw - v.w + 20, cam.x));
    cam.y = mh <= v.h ? (mh - v.h) / 2 : Math.max(-24, Math.min(mh - v.h + 34, cam.y));
  }
  function centerOn(tx, ty) { const v = view(); cam.x = tx * T + 12 - v.w / 2; cam.y = ty * T + 12 - v.h / 2; clampCam(); }
  centerOn(w.bx + w.bw / 2 - 0.5, w.by + w.bh / 2);
  game.centerOn = centerOn;
  const toWorld = (ux, uy) => [ux / cam.z + cam.x, uy / cam.z + cam.y];
  const toTile = (ux, uy) => { const [wx, wy] = toWorld(ux, uy); return [Math.floor(wx / T), Math.floor(wy / T)]; };

  // ---------- meddelanden ----------
  sim.hooks.onMsg = (txt, kind, at) => { st.ticker.unshift({ txt, kind, at, life: 9 }); if (st.ticker.length > 3) st.ticker.length = 3; st.unread = (st.unread || 0) + 1; };
  const has = (type) => [...w.rooms.values()].some((r) => r.type === type);
  const hasRole = (role) => S.staff.some((p) => p.role === role);

  // ---------- nästa steg (introduktionen) och målen ----------
  function nextStep() {
    const r = rad(sim), m = S.lastMonth, miss = fmt(m?.missed || 0);
    const BYGG = { design: 'Bygg en designstudio', proto: 'Bygg en prototypverkstad', factory: 'Bygg ett fabriksgolv', staff: 'Bygg ett personalrum', toilet: 'Bygg toaletter', warehouse: 'Bygg ett lager', lab: 'Bygg ett forskningslabb', play: 'Bygg ett lekrum: barnen testar', marketing: 'Bygg en marknadsavdelning' };
    const ANST = { designer: 'Anställ en designer', builder: 'Anställ en prototypbyggare', worker: 'Anställ en fabriksarbetare', janitor: 'Anställ en vaktmästare', researcher: 'Anställ en forskare', tester: 'Anställ en testledare', stock: 'Anställ en lagerarbetare', marketer: 'Anställ en marknadsförare' };
    const kassa = () => { st.cashCard = true; play('open'); };
    switch (r.id) {
      case 'kassa': return { txt: r.varfor ? t('Kassan räckte inte till material: {0} missade', miss) : S.stats.released ? t('Kassan är slut: fabriken står still') : t('Kassan räcker inte: se vad du kan göra'), go: kassa, warn: true };
      case 'laget': return { txt: t('Lönerna är högre än försäljningen. Se över laget'), go: () => openPanel('staff', r.role), warn: true };
      case 'bygg':
        if (r.varfor === 'last') return { txt: t('Lastningen hinner inte: {0} missade. Bygg ett lager', miss), go: () => openPanel('build'), warn: true };
        if (r.varfor === 'lager') return { txt: t('Lagret är fullt: {0} missade. Bygg ett lager till', miss), go: () => openPanel('build'), warn: true };
        if (r.varfor === 'fullt') return { txt: t('Fabriken är full: {0} missade. Bygg ett fabriksgolv till', miss), go: () => openPanel('build'), warn: true };
        return { txt: t(BYGG[r.typ]), go: () => openPanel('build') };
      case 'anstall':
        if (r.varfor === 'last') return { txt: t('Lastningen hinner inte: {0} missade. Anställ en lagerarbetare', miss), go: () => openPanel('staff', 'stock'), warn: true };
        if (r.varfor === 'folk') return { txt: t('Fabriken hinner inte: {0} missade. Anställ', miss), go: () => openPanel('staff', 'worker'), warn: true, staff: true };
        return { txt: t(ANST[r.role]), go: () => openPanel('staff', r.role) };
      case 'maskin':
        if (r.varfor === 'pack') return { txt: t('Packlinan hinner inte: {0} missade. Köp en till', miss), go: () => openPanel('decor', 'mach'), warn: true };
        if (r.varfor) return { txt: t('Inga lediga maskiner: {0} missade. Köp en maskin', miss), go: () => openPanel('decor', 'mach'), warn: true };
        return { txt: t('Köp {0} till fabriken', t(sim.machineFor(r.need))), go: () => openPanel('decor', 'mach') };
      case 'plats': if (r.varfor === 'lager') return { txt: t('Lagret är fullt: {0} missade. Köp ett pallställ', miss), go: () => openPanel('decor', 'work'), warn: true };
        return { txt: t('Köp en arbetsplats till: {0}', t(DECOR[r.key].name)), go: () => openPanel('decor', 'work') };
      case 'band': return { txt: t('Köp ett löpande band till fabriken'), go: () => { const f = [...w.rooms.values()].find((x) => x.type === 'factory'); if (f) { st.panel = null; st.sel = { kind: 'room', id: f.id }; centerOn(f.x + f.w / 2, f.y + f.h / 2); } } };
      case 'lansera': return { txt: t('Lansera «{0}»!', r.pr.d.name), go: () => openLaunch(r.pr) };
      case 'forska': return { txt: t('Välj vad labbet ska forska på'), go: () => openPanel('research') };
      case 'designa': return { txt: r.forsta ? t('Designa din första leksak!') : t('Designa nästa leksak'), go: () => openDesigner() };
      default:
    }
    if (L.free) return { txt: t('Fritt läge: bygg vad du vill'), go: () => openDesigner() };
    const i = S.stars.findIndex((s) => !s);
    if (i >= 0) { const g = L.goals[i]; return { txt: t(GOAL_TEXT[g.t], fmt(g.n)) + ` (${fmt(Math.min(g.n, sim.goalValue(g)))})`, go: () => openPanel('goals') }; }
    return { txt: t('Alla stjärnor! Prova nästa tomt.'), go: () => G.goto('map') };
  }
  game.nextStep = () => nextStep();   // för provet
  const needsWorker = () => { const r = rad(sim); return r.id === 'anstall' && r.varfor === 'folk'; };

  // ---------- guiden: pilen genom de första stegen (bara första tomten, tills första leksaken är lanserad) ----------
  // Ordningen: designstudion (dra, ändra storlek, vrid, bygg) → designer → ställ ut en sak → flytta den → vrid rummet →
  // första leksaken i designern → prototypverkstad + byggare → fabrik + arbetare → sedan pekar pilen på nästa-steg-lappen
  // tills lanseringen. Flaggorna i S.tut sätts där spelaren faktiskt gjort saken (sparas med spelet).
  if (!S.tut) S.tut = (S.level || 0) === 0 && !S.stats.released && !S.products.length ? {} : { done: 1 };
  const tut = S.tut;
  let tutKey = '', tm = 0;
  const tutRoom = (type) => [...w.rooms.values()].find((r) => r.type === type);
  const freeTile = (r, not = null) => {
    let best = null, bd = -1;
    for (let y = r.y + 2; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
      if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => w.occ[idx(w, x + dx, y + dy)])) continue;
      if (not && Math.abs(x - not.x) + Math.abs(y - not.y) < 2) continue;
      const d = r.door ? Math.abs(x - r.door.x) + Math.abs(y - r.door.y) : 0;
      if (d > bd) { bd = d; best = { x, y }; }
    }
    return best;
  };
  // bänken först: den går både att flytta och vrida (sedan krukväxten, sedan det billigaste)
  const tutDecorKey = () => {
    const ok = DECOR_ORDER.filter((k) => { const d = DECOR[k]; return d.tab === 'fun' && !d.iap && !d.wall && !d.room && !decorLock(d); });
    return ['bench', 'plant'].find((k) => ok.includes(k)) || ok.sort((a, b) => DECOR[a].price - DECOR[b].price)[0];
  };
  const at = (id, label, up = null) => ({ id, label, up });   // up: pilen underifrån (null = efter var målet ligger)
  const atTile = (x, y, label) => ({ tile: { x, y }, label });
  function tutBuild(type, label = null) {
    const name = t(ROOMS[type].name);
    // Rummet står redan på en ledig plats. Att dra, ändra storlek och vrida är inga egna steg längre
    // (rapporten 17 dec: 38 steg före första lanseringen), utan står i raden under rummets namn.
    if (st.mode === 'build' && st.ghost?.type === type) return at('bb:ok', t('Tryck Bygg!'));
    if (st.mode === 'build') return at('bb:cancel', t('Avbryt – bygg {0} först', name));
    if (st.panel === 'build') { if (!guide.rect('room:' + type)) st.buildScrollTo = type; return at('room:' + type, t('Välj {0}', name)); }
    return at('bar:build', label || t('Tryck Bygg'));
  }
  // Nedräkning: hur länge projektets steg har kvar i verklig tid, räknat ur hur fort det har gått (rapporten 17 dec:
  // «Något att göra medan leksaken byggs»). null tills det finns en takt att räkna med.
  const etaMap = new Map();
  function eta(pr) {
    const p = sim.projectProgress(pr), now = performance.now() / 1000;
    let e = etaMap.get(pr.id);
    if (!e || e.stage !== pr.stage) { etaMap.set(pr.id, { stage: pr.stage, p, t: now, rate: 0, last: null }); return null; }
    const dt = now - e.t;
    if (dt >= 1) { const r = Math.max(0, (p - e.p) / dt); e.rate = e.rate ? e.rate * 0.7 + r * 0.3 : r; e.p = p; e.t = now; }
    if (sim.paused || !(e.rate > 1e-4)) return e.last;
    e.last = Math.max(1, (1 - p) / e.rate);
    return e.last;
  }
  const fmtEta = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  game.eta = (pr) => eta(pr);
  // under väntan: toaletter och lager om kassan räcker med marginal
  const sideBuild = () => ['toilet', 'warehouse'].find((ty) => !has(ty) && S.cash >= ROOMS[ty].base + ROOMS[ty].min[0] * ROOMS[ty].min[1] * ECON.tilePrice + 6000);
  function tutHire(role) {
    const name = t(ROLES[role].name);
    if (st.panel === 'staff' && (st.tab || ROLE_ORDER[0]) === role) return at('hire', t('Anställ en {0}', name.toLowerCase()));
    if (st.panel === 'staff') return at('tab:' + role, t('Välj {0}', name.toLowerCase()));
    return at('bar:staff', t('Tryck Personal'));
  }
  // 12 steg till första lanseringen (rapporten 17 dec), numrerade i pilens ruta. Inreda, flytta och vrida kommer
  // senare som tips när de behövs (tipStep).
  const TUT_N = 12;
  const step = (n, s) => (s ? { ...s, n } : null);
  function tutStep() {
    if (st.intro) return at('intro:go', t('Tryck här när du är redo'), true);   // underifrån: texten ovanför ska synas
    if (tut.done) return tipStep();
    if (S.stats.released) { tut.done = 1; G.st8('intro_klar'); if (st.celebrate) st.celebrate.bravo = true; else toast(t('Bra jobbat! Nu klarar du dig själv. Följ lappen uppe till vänster.'), 4); G.persist(); return null; }
    if (st.celebrate || st.report || st.monthRep || st.star || sim.events?.card) return null;
    if (st.designer) {
      const ds = st.designer.ds;
      if (!ds.d) return step(3, at('d:line0', t('Välj en leksakstyp')));
      return guide.rect('d:next') ? step(4, at('d:next', t('Välj delar och tryck Nästa'))) : step(5, at('d:start', t('Starta: designstudion börjar rita')));
    }
    if (st.launch) return step(12, at('launch:go', t('Lansera leksaken!')));
    if (!has('design')) return step(1, tutBuild('design'));
    if (!hasRole('designer')) return step(2, tutHire('designer'));
    if (!S.projects.length && !S.products.length) return step(3, at('bar:design', t('Designa din första leksak!')));
    if (!has('proto')) return step(6, tutBuild('proto'));
    if (!hasRole('builder')) return step(7, tutHire('builder'));
    if (!has('factory')) return step(8, tutBuild('factory'));
    if (!hasRole('worker')) return step(9, tutHire('worker'));
    const pr = S.projects[0];
    if (st.panel === 'toys' && guide.rect('toys:launch')) return step(11, at('toys:launch', t('Lansera!')));
    const side = pr && pr.stage !== 'ready' && (!st.panel || st.panel === 'build') && (!st.mode || st.ghost?.type === 'toilet' || st.ghost?.type === 'warehouse') ? sideBuild() : null;
    if (side) return step(10, tutBuild(side, side === 'toilet' ? t('Under väntan: bygg toaletter') : t('Under väntan: bygg ett lager')));
    if (st.mode) return null;
    if (st.panel) return step(pr && pr.stage === 'ready' ? 11 : 10, at('bar:' + st.panel, t('Stäng rutan')));
    if (pr && pr.stage === 'ready') return step(11, at('proj0', t('Lansera!')));
    if (pr) { const e = eta(pr); return step(10, at('proj0', e ? t('Vänta: klar om ca {0}', fmtEta(e)) : t('Vänta: leksaken ritas och byggs'))); }
    return at('note', t('Nästa steg står här'));
  }
  // ---- tipsen efter guiden: inreda, flytta och vrida, första gången de behövs (rapporten 17 dec, s10) ----
  // Sparas för hela appen (toytycoon.tips), inte per tomt. Varje tips visas högst 25 sekunder om spelaren inte gör det.
  let tipLast = performance.now();
  const tipSeen = (k, dt) => { if (st.tipOn !== k) return; TIPS.t[k] = (TIPS.t[k] || 0) + dt; if (TIPS.t[k] > 25) tipDone(k); };
  function tipStep() {
    const now = performance.now(), dt = Math.min(0.2, (now - tipLast) / 1000); tipLast = now;
    if (!S.stats.released || st.intro || st.celebrate || st.report || st.monthRep || st.star || st.launch || st.designer || sim.events?.card) return null;
    const D0 = TIPS.done;
    // 1. första gången någon är stressad och personalrummet finns: inred det
    if (!D0.decor && has('staff') && S.staff.some((p) => (p.stress || 0) > 0.55)) {
      if (st.mode === 'decor') { tipDone('decor'); return null; }
      tipSeen('decor', dt);
      if (st.panel === 'decor' && (st.tab || 'work') === 'fun') { const k = tipFunKey(); return k ? tipK('decor', at('decor:' + k, t('Köp {0} till personalrummet', t(DECOR[k].name).toLowerCase()))) : null; }
      if (st.panel === 'decor') return tipK('decor', at('tab:fun', t('Fliken Trivsel')));
      if (st.panel || st.mode) return null;
      return tipK('decor', at('bar:decor', t('Tips: personalen är stressad. Inred personalrummet')));
    }
    // 2. första gången ett rum är fullt: fler arbetsplatser i Inred
    const fullRole = ROLE_ORDER.find((r) => ROLES[r].room && has(ROLES[r].room) && sim.roleCap(r) > 0 && sim.roleCount(r) >= sim.roleCap(r));
    if (!D0.full && fullRole && (st.panel === 'staff' || st.panel === 'decor' || !st.panel) && !st.mode) {
      tipSeen('full', dt);
      if (st.panel === 'decor') { if ((st.tab || 'work') === 'work') { tipDone('full'); return null; } return tipK('full', at('tab:work', t('Fliken Arbete: fler arbetsplatser'))); }
      if (st.panel === 'staff') return tipK('full', at('bar:decor', t('Rummet är fullt: köp fler arbetsplatser i Inred')));
      return tipK('full', at('bar:decor', t('Tips: ett rum är fullt. Köp fler arbetsplatser i Inred')));
    }
    // 3. flytta och vrida en sak, när det finns något utställt
    if (!D0.move && !st.panel && !st.mode) {
      if (st.sel?.kind === 'obj' && w.objs.get(st.sel.id)?.deco) { tipSeen('move', dt * 3); return tipK('move', at('sel:move', t('Tips: här flyttar och vrider du saken'))); }
      const o = [...w.objs.values()].find((q) => q.deco && !DECOR[q.deco]?.wall && DECOR[q.deco]?.tab === 'fun');
      if (o && !st.sel) { tipSeen('move', dt); return tipK('move', atTile(o.x, o.y, t('Tips: tryck på en sak för att flytta eller vrida den'))); }
    }
    // 4. vrida rummet: första gången ett rum är markerat
    if (!D0.room && st.sel?.kind === 'room' && !st.panel && !st.mode) { tipSeen('room', dt * 4); return tipK('room', at('sel:turnroom', t('Tips: Vrid flyttar dörren till en annan vägg'))); }
    return null;
  }
  const tipK = (k, s) => ({ ...s, k });
  const tipFunKey = () => DECOR_ORDER.find((k) => { const d = DECOR[k]; return d.tab === 'fun' && !d.iap && !decorLock(d) && (d.room === 'staff' || !d.room) && S.cash >= d.price; });
  function drawTut(c, dt) {
    tm += dt;
    let s = tutStep();
    game.tutAt = null;
    // Efter guiden leder bara lappen (rapporten 21 dec, u22): ett tips väntar bakom «+1 tips» tills spelaren trycker.
    st.tipPending = s?.k && st.tipOn !== s.k ? s : null;
    if (st.tipPending) s = null;
    if (!s) return;
    let x, y, up;
    if (s.tile) {
      const key = `${s.tile.x},${s.tile.y}`;
      const v = view();
      const wx = s.tile.x * T + 12, wy = s.tile.y * T + 6;
      if (key !== tutKey && (wx < cam.x + 20 || wx > cam.x + v.w - 20 || wy < cam.y + 50 || wy > cam.y + v.h - 40)) centerOn(s.tile.x, s.tile.y);
      tutKey = key;
      x = (wx - cam.x) * cam.z; y = (wy - cam.y) * cam.z;
      up = y < 64;
      if (up) y = (s.tile.y * T + 20 - cam.y) * cam.z;   // pilen underifrån: peka på rutans nederkant
    } else {
      const r = guide.rect(s.id);
      if (!r) return;
      tutKey = s.id;
      up = s.up ?? (r.y < 40 || s.id === 'proj0' || s.id === 'note');
      if (s.id.startsWith('sel:')) up = false;   // kortet uppe till höger: ovanifrån, så att spetsen inte hamnar på Sälj/Riv
      x = r.x + r.w / 2; y = up ? r.y + r.h : r.y;
    }
    game.tutAt = { x, y, up, label: s.label, n: s.n || 0, id: s.id || 'tile', W: ui.W, H: ui.H };   // för provet (tools/guide-prov.mjs)
    // guidens tratt: guide_1 … guide_12 första gången varje steg visas (rapporten 21 dec, p21)
    if (s.n && !tut.done && !(tut.sent ||= {})[s.n]) { tut.sent[s.n] = 1; G.st8('guide_' + s.n); }
    drawArrow(c, x, y, s.label, tm, ui.W, up, s.n ? t('Steg {0} av {1}', s.n, TUT_N) : null);
  }
  game.tutStep = () => { const s = tutStep(); return s && { ...s }; };
  function openTip() { const k = st.tipPending?.k; if (!k) return; st.tipOn = k; st.tipPending = null; play('open'); }

  // ---------- rutorna ----------
  function openPanel(p, tab = null) { st.panel = p; st.tab = tab; st.mode = null; st.ghost = null; st.sel = null; ui.resetScroll(p); play('open'); }
  game.openPanel = openPanel;
  game.startBuild = (type) => startBuild(type);
  function closePanel() { st.panel = null; }
  function openDesigner(tpl = null) {
    st.panel = null; st.sel = null; st.mode = null;
    st.designer = makeDesigner(G, sim, {
      tpl,
      onClose: () => { st.designer = null; },
      onStart: (d) => {
        const res = sim.startProject(d);
        if (res === 'cash') { play('fel'); noMoney(); return false; }
        st.designer = null; play('build'); G.persist();
        toast(t('Designstudion börjar rita «{0}»!', d.name));
        return true;
      },
    });
    play('open');
  }
  game.openDesigner = openDesigner;
  function openLaunch(pr) {
    st.panel = null; st.sel = null;
    const avail = MARKETING.filter((m) => sim.marketingOk(m));
    // reklamen är förvald bara när kassan ändå räcker till nästa månads löner
    st.launch = { pr, mkt: avail[1] && S.cash - sim.mktCost(avail[1]) >= sim.fixed() ? 1 : 0, price: pr.d.price || fairPrice(pr.d, S.year), seq: 0 };
    play('open');
  }
  game.openLaunch = openLaunch;
  sim.hooks.onReady = (pr) => { toast(t('«{0}» är redo att lanseras!', pr.d.name), 3.5); };

  sim.hooks.onMile = (n, kr) => { play('cash'); toast(t('Milstolpe: {0} sålda leksaker! Butikerna bjuder på {1} kr.', fmt(n), fmt(kr)), 4); };

  // ---------- bygga rum ----------
  function startBuild(type) {
    const def = ROOMS[type];
    const v = view();
    const cx = Math.floor((cam.x + v.w / 2) / T), cy = Math.floor((cam.y + v.h / 2) / T);
    const [sw, sh] = def.start || def.min;
    st.ghost = { type, x: cx - (sw >> 1), y: cy - (sh >> 1), w: sw, h: sh, side: null };
    if (def.start && !findSpot(type, sw, sh, cx, cy)) { st.ghost.w = def.min[0]; st.ghost.h = def.min[1]; }
    st.ghost.x = Math.max(w.bx, Math.min(w.bx + w.bw - st.ghost.w, st.ghost.x));
    st.ghost.y = Math.max(w.by, Math.min(w.by + w.bh - st.ghost.h, st.ghost.y));
    const best = findSpot(type, st.ghost.w, st.ghost.h, cx, cy);
    if (best) { st.ghost.x = best[0]; st.ghost.y = best[1]; }
    st.mode = 'build'; st.panel = null;
    refreshGhost();
    // den gröna ytan ska alltid synas: ligger närmaste lediga plats utanför bilden flyttas kameran dit (Carl 13 dec:
    // «står man längst ner syns inte den gröna ytan»). Marginaler för HUD:en upptill och knapparna nedtill.
    const g = st.ghost, vv = view();
    const gx0 = g.x * T, gy0 = g.y * T, gx1 = (g.x + g.w) * T, gy1 = (g.y + g.h) * T;
    if (gx0 < cam.x + 8 || gx1 > cam.x + vv.w - 8 || gy0 < cam.y + 60 / cam.z || gy1 > cam.y + vv.h - 34 / cam.z) centerOn(g.x + g.w / 2 - 0.5, g.y + g.h / 2 - 0.5);
  }
  function findSpot(type, gw, gh, cx, cy) {
    let best = null, bd = 1e9;
    for (let y = w.by; y <= w.by + w.bh - gh; y++) for (let x = w.bx; x <= w.bx + w.bw - gw; x++) {
      const d = Math.abs(x + gw / 2 - cx) + Math.abs(y + gh / 2 - cy) + (y === w.by ? -2 : 0);
      if (d >= bd) continue;
      if (canPlaceRoom(w, type, x, y, gw, gh).ok) { bd = d; best = [x, y]; }
    }
    return best;
  }
  function refreshGhost() { const g = st.ghost; if (!g) return; g.chk = canPlaceRoom(w, g.type, g.x, g.y, g.w, g.h, g.side); g.door = g.chk.door; }
  function confirmBuild() {
    const g = st.ghost;
    if (!g.chk.ok) { play('fel'); return; }
    if (S.cash < g.chk.cost) { play('fel'); noMoney(); return; }
    const r = buildRoom(w, g.type, g.x, g.y, g.w, g.h, g.side);
    if (!r) { play('fel'); return; }
    S.cash -= g.chk.cost;
    sim.float(g.x + g.w / 2 - 0.5, g.y + 1, '-' + fmt(g.chk.cost), '#d9493d');
    play('build');
    try { window.stats8?.h('rum_' + g.type); } catch { /* ingen statistik */ }
    if (!tut.done && !tut.rum1) { tut.rum1 = 1; G.st8('forsta_rummet'); }   // guidens tratt (rapporten 21 dec, p21)
    sim.afterBuild();
    // första designstudion: en butik betalar i förskott för den första leksaken (balansrundan 23 dec)
    const f1 = r.type === 'design' ? sim.firstOrder() : 0;
    if (f1) { st.coins = { t: 0, n: 8, delta: f1, got: 0 }; toast(t('Leksakslådan beställer din första leksak: +{0} kr i förskott!', fmt(f1)), 4); }
    G.persist();
    st.mode = null; st.ghost = null;
    const role = ROOMS[r.type].staff;
    if (role && ROLES[role] && !S.staff.some((p) => p.role === role)) setTimeout(() => { if (!st.panel && !st.designer) openPanel('staff', role); }, 350);
  }
  function turnGhost() {
    const g = st.ghost, cur = g.door ? doorSide(g.door) : (g.side ?? 0);
    for (let k = 1; k <= 4; k++) {
      const side = (cur + k) % 4, chk = canPlaceRoom(w, g.type, g.x, g.y, g.w, g.h, side);
      if (chk.ok && doorSide(chk.door) === side) { g.side = side; refreshGhost(); play('tap'); tut.turn = 1; return; }
    }
    play('fel'); toast(t('Dörren får inte plats på någon annan vägg här')); tut.turn = 1;
  }
  game.turnGhost = () => turnGhost();

  // ---------- flytta och vrida inredning ----------
  function startMove(o) { tipDone('move'); st.mode = 'move'; st.moveId = o.id; st.panel = null; st.cursor = null; }
  const roomNeed = (d) => t('Står i: {0}', t(ROOMS[d.room].name));
  function tryMoveAt(tx, ty) {
    const o = w.objs.get(st.moveId); if (!o) { st.mode = null; return; }
    const d = DECOR[o.deco];
    if (d.room && roomAt(w, tx, ty)?.type !== d.room) { play('fel'); toast(roomNeed(d)); return; }
    const n = moveObj(w, o, tx, ty);
    if (!n) { play('fel'); st.cursor = { x: tx, y: ty, ok: false, life: 0.6 }; return; }
    play('place'); st.cursor = { x: tx, y: ty, ok: true, life: 0.4 };
    sim.afterBuild(); G.persist();
    st.mode = null; st.sel = { kind: 'obj', id: n.id };
    if (!tut.done && tut.decor === o.id) { tut.decor = n.id; tut.move = 1; }
  }
  function turnObj(o) {
    tipDone('move');
    const n = rotateObj(w, o);
    if (!n) { play('fel'); toast(t('Får inte plats om den vrids här')); return; }
    play('place'); sim.afterBuild(); G.persist(); st.sel = { kind: 'obj', id: n.id };
    if (!tut.done && tut.decor === o.id) { tut.decor = n.id; tut.rot = 1; }
  }
  game.startMove = (o) => startMove(o); game.tryMoveAt = (x, y) => tryMoveAt(x, y); game.turnObj = (o) => turnObj(o);

  // ---------- inreda ----------
  const decorLock = (d) => (d.y && d.y > S.year ? t('År {0}', d.y) : d.need && !sim.researchDone(d.need) ? t('Forska fram') : null);
  function startDecor(key) { st.decor = key; st.mode = 'decor'; st.panel = null; st.cursor = null; }
  function tryDecorAt(tx, ty) {
    const d = DECOR[st.decor];
    const price = d.iap ? 0 : d.price;
    if (d.iap && !owns(d.iap)) { G.openShop(d.iap, 'inred'); return; }
    if (d.iap && [...w.objs.values()].some((o) => o.deco === st.decor)) { toast(t('Finns redan')); play('fel'); return; }
    if (S.cash < price) { noMoney(); play('fel'); return; }
    if (d.room && roomAt(w, tx, ty)?.type !== d.room) { toast(roomNeed(d)); play('fel'); return; }
    const o = placeDecor(w, st.decor, tx, ty);
    if (!o) { play('fel'); st.cursor = { x: tx, y: ty, ok: false, life: 0.6 }; return; }
    S.cash -= price; play('place');
    if (price) sim.float(tx, ty, '-' + price, '#d9493d');
    if (d.rep) S.rep = Math.min(100, S.rep + d.rep);
    st.cursor = { x: tx, y: ty, ok: true, life: 0.4 };
    sim.afterBuild(); G.persist();
    if (d.iap) st.mode = null;
  }

  // ---------- markera i världen ----------
  const OUT_NAME = { tree: 'Träd', bush: 'Buske', flowerbed: 'Rabatt' };
  function pickAt(ux, uy) {
    const [wx, wy] = toWorld(ux, uy);
    let best = null, bd = 16;
    for (const a of sim.agents.values()) {
      const ax = a.x * T + 12, ay = a.y * T + 2, d = Math.hypot(ax - wx, ay - wy);
      if (d < bd) { bd = d; best = a; }
    }
    if (best) return { kind: 'agent', id: best.id };
    const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
    if (!inMap(w, tx, ty)) return null;
    const oid = w.occ[idx(w, tx, ty)];
    const o = oid && w.objs.get(oid);
    if (o && (o.deco || MACHINES[o.key] || (o.out && OUT_NAME[o.key]))) return { kind: 'obj', id: o.id };
    for (const ob of w.objs.values()) if (ob.wall && ob.deco && ob.y === ty && tx >= ob.x && tx < ob.x + ob.fw) return { kind: 'obj', id: ob.id };
    const r = roomAt(w, tx, ty);
    if (r) return { kind: 'room', id: r.id };
    return null;
  }

  // ---------- inmatning ----------
  let drag = null;
  game.pointerDown = (ux, uy) => {
    if (st.designer) { st.designer.pointerDown?.(ux, uy); return; }
    drag = { sx: ux, sy: uy, cx: cam.x, cy: cam.y, moved: false, what: 'pan' };
    if (st.mode === 'build' && st.ghost) {
      const [wx, wy] = toWorld(ux, uy), g = st.ghost;
      const hx = (g.x + g.w) * T, hy = (g.y + g.h) * T;
      if (Math.abs(wx - hx) < 22 / Math.min(cam.z, 1.5) && Math.abs(wy - hy) < 22 / Math.min(cam.z, 1.5)) drag.what = 'resize';
      else if (wx >= g.x * T && wx < hx && wy >= g.y * T && wy < hy) drag.what = 'move';
      drag.g = { ...g };
    }
  };
  game.pointerMove = (ux, uy) => {
    if (st.designer) { st.designer.pointerMove?.(ux, uy); return; }
    if (!drag) return;
    const dx = ux - drag.sx, dy = uy - drag.sy;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    if (drag.what === 'pan') { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; clampCam(); return; }
    const g = st.ghost, def = ROOMS[g.type];
    const tdx = Math.round(dx / cam.z / T), tdy = Math.round(dy / cam.z / T);
    const before = `${g.x},${g.y},${g.w},${g.h}`;
    if (drag.what === 'move') {
      g.x = Math.max(w.bx, Math.min(w.bx + w.bw - g.w, drag.g.x + tdx));
      g.y = Math.max(w.by, Math.min(w.by + w.bh - g.h, drag.g.y + tdy));
    } else {
      g.w = Math.max(def.min[0], Math.min(def.max[0], drag.g.w + tdx, w.bx + w.bw - g.x));
      g.h = Math.max(def.min[1], Math.min(def.max[1], drag.g.h + tdy, w.by + w.bh - g.y));
    }
    if (before !== `${g.x},${g.y},${g.w},${g.h}`) { refreshGhost(); play('tap'); if (drag.what === 'move') tut.drag = 1; else tut.size = 1; }
  };
  game.pointerUp = (ux, uy) => {
    if (st.designer) { st.designer.pointerUp?.(ux, uy); return; }
    const d = drag; drag = null;
    if (!d || d.moved) return;
    if (st.mode === 'decor') { const [tx, ty] = toTile(ux, uy); tryDecorAt(tx, ty); return; }
    if (st.mode === 'move') { const [tx, ty] = toTile(ux, uy); tryMoveAt(tx, ty); return; }
    if (st.mode === 'build') return;
    const p = pickAt(ux, uy);
    st.sel = p;
    if (p) play('tap');
  };
  // zoom: 1 eller 2 (24-pixelsrutorna är stora nog utan mer)
  game.wheel = (dy) => { if (st.designer) return; const v0 = view(); const cx = cam.x + v0.w / 2, cy = cam.y + v0.h / 2; cam.z = dy < 0 ? Math.min(2, cam.z + 1) : Math.max(1, cam.z - 1); const v = view(); cam.x = cx - v.w / 2; cam.y = cy - v.h / 2; clampCam(); };
  game.pinch = (dir) => game.wheel(dir > 0 ? -1 : 1);
  game.onResize = () => clampCam();

  // ---------- introrutan (rapporten 17 dec: introbandet låg kvar över rutorna i flera steg) ----------
  game.showIntro = (lv) => {
    const L1 = LEVELS[lv];
    st.intro = lv === 0
      ? { title: t('År {0}', L1.year), lines: [t('Ett tomt fabrikshus och en dröm om leksaker.'), '', '1. ' + t('Bygg en designstudio'), '2. ' + t('Rita din första leksak'), '3. ' + t('Bygg verkstad och fabrik och lansera den')] }
      : { title: t('År {0}', L1.year), lines: [t(L1.intro)] };
  };
  function drawIntro(c) {
    const W = ui.W, H = ui.H, I = st.intro;
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.55)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 20, 260);
    const lines = I.lines.flatMap((l) => (l ? wrap(l, pw - 24, true) : ['']));
    const ph = 30 + lines.length * 10 + 30, px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const r = paperPanel(c, px, py, pw, ph, I.title, null);
    lines.forEach((l, i) => text(c, l, r.x + 4, r.y + 4 + i * 10, { big: true }));
    const bx = (W >> 1) - 55, by = r.y + r.h - 22;
    guide.mark('intro:go', bx, by, 110, 22);
    button(c, bx, by, 110, 22, t('Kör igång!'), () => { st.intro = null; }, { color: 'green', icon: 'play' });
  }

  // ---------- leksaksmässan varje februari (rapporten 17 dec, s3) ----------
  sim.hooks.canOffer = () => tut.done && G.gameCalm() && !sim.events.card;
  sim.hooks.onDayStart = () => {
    // säsongen börjar: en egen beställning om ingen annan pågår (rapporten 21 dec, s22)
    const sea = seasonAt(S.month);
    if (sea && tut.done && S.stats.released && S.seasonY?.[sea.id] !== S.year) {
      S.seasonY = { ...(S.seasonY || {}), [sea.id]: S.year };
      sim.news(t('{0} börjar: {1} säljer {2} % mer i en månad.', t(sea.name), t(sea.what), Math.round((sea.boost * sea.all - 1) * 100)), 'good');
      if (!S.order || S.order.done || S.order.gone) {
        S.order = seasonOrder(S, sea, nowM());
        sim.news(t('Ny beställning: {0} vill ha {1}.', t(S.order.chain), orderWhat(S.order)), 'good');
        if (G.gameCalm()) { st.orderCard = true; play('open'); }
      }
      G.persist();
    }
    if (S.month !== FAIR_MONTH || S.fair?.y === S.year || !tut.done || !S.products.some((p) => p.active)) return;
    openFair(S);
    st.fair = { paused: sim.paused }; sim.paused = true; st.panel = null; st.mode = null;
    sim.news(t('Leksaksmässan {0} öppnar! Välj vilka leksaker du visar.', S.year), 'good');
    play('open');
  };
  game.openFair = () => { openFair(S); st.fair = { paused: sim.paused }; sim.paused = true; };
  function drawFair(c) {
    const F = S.fair, W = ui.W, H = ui.H;
    if (!F) { st.fair = null; return; }
    const close = () => { sim.paused = st.fair.paused; st.fair = null; G.persist(); };
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 16, 400), ph = H - 34, px = (W - pw) >> 1, py = 22;
    const r = paperPanel(c, px, py, pw, ph, t('Leksaksmässan {0}', F.y), F.res ? close : null);
    const by = r.y + r.h - 20;
    if (!F.res) {
      const cw = (r.w >> 1) - 6, xr = r.x + cw + 12;
      text(c, t('Din monter: välj upp till {0}', FAIR_MAX), r.x, r.y + 2, { color: C.ink2 });
      text(c, t('Rivalerna visar'), xr, r.y + 2, { color: C.ink2 });
      const mine = S.products.filter((p) => p.active).sort((a, b) => b.score - a.score).slice(0, 6);
      mine.forEach((p, i) => {
        const y = r.y + 12 + i * 15, on = F.picked.includes(p.id);
        if (on) { c.fillStyle = '#d8f3c0'; c.fillRect(r.x - 1, y - 2, cw + 2, 14); }
        c.fillStyle = C.ink; c.fillRect(r.x, y, 10, 10); c.fillStyle = on ? C.green : C.white; c.fillRect(r.x + 1, y + 1, 8, 8);
        if (on) text(c, 'v', r.x + 5, y + 2, { align: 'center', color: C.white });
        text(c, fit(p.name, cw - 40), r.x + 14, y + 2, { color: C.ink });
        text(c, sc10(p.score), r.x + cw, y + 2, { align: 'right', color: p.score >= 7 ? C.green : C.ink2 });
        ui.hit(r.x - 1, y - 2, cw + 2, 14, () => {
          if (on) F.picked = F.picked.filter((id) => id !== p.id); else if (F.picked.length < FAIR_MAX) F.picked.push(p.id); else toast(t('Högst {0} leksaker i montern.', FAIR_MAX));
          play('tap');
        });
      });
      F.rivals.forEach((rv, i) => {
        const y = r.y + 12 + i * 22;
        text(c, fit(rv.name, cw - 30), xr, y + 2, { color: C.ink });
        text(c, fit(rv.rival, cw - 30), xr, y + 10, { color: C.ink2 });
        text(c, sc10(rv.score), xr + cw, y + 2, { align: 'right', color: C.ink });
      });
      const cost = boothCost(F.y) * F.picked.length;
      // chansen och vad mässan ger, i den tomma nedre halvan (rapporten 21 dec, u24)
      const myBest = Math.max(0, ...S.products.filter((p) => F.picked.includes(p.id)).map((p) => p.score));
      const rivBest = Math.max(0, ...F.rivals.map((rv) => rv.score));
      if (F.picked.length) {
        const odds = myBest >= rivBest ? t('Du har god chans att vinna priset.') : rivBest - myBest <= 1 ? t('Priset för bästa leksak går att ta i år.') : t('Priset för bästa leksak är svårt i år.');
        let yy = by - 50;
        c.fillStyle = '#fff8ec'; c.fillRect(r.x - 2, yy - 3, r.w + 4, 34);
        text(c, fit(t('Din bästa {0} mot rivalernas {1}.', sc10(myBest), sc10(rivBest)), r.w), r.x, yy, { big: true, color: C.ink }); yy += 11;
        text(c, fit(odds, r.w), r.x, yy, { color: myBest >= rivBest ? C.green : C.ink }); yy += 9;
        text(c, fit(t('Men det du visar säljer 20 % mer resten av året, och köparna beställer direkt.'), r.w), r.x, yy, { color: C.green });
      }
      text(c, fit(t('Monterhyra {0} kr per leksak. Köparna beställer efter betyget.', fmt(boothCost(F.y))), r.w), r.x, by - 12, { color: C.ink2 });
      button(c, r.x, by, 110, 18, t('Hoppa över'), () => { F.res = { skipped: true }; close(); }, { big: false });
      button(c, r.x + r.w - 150, by, 150, 18, F.picked.length ? t('Visa på mässan · {0} kr', fmt(cost)) : t('Visa på mässan'), () => {
        const res = runFair(S, sim.demandOf);
        if (res.cash - res.cost > 0) st.coins = { t: 0, n: 10, delta: res.cash - res.cost, got: 0 };
        const top = res.rows[0];
        sim.news(res.win ? t('BÄST PÅ MÄSSAN: «{0}»! Köparna beställde för {1} kr.', top.name, fmt(res.cash)) : t('Mässan: köparna beställde för {0} kr. Bäst på mässan blev {1} från {2}.', fmt(res.cash), top.name, top.rival), res.win ? 'good' : 'info');
        st.fair.rt = performance.now(); st.fair.shown = 0;   // resultatet rullar upp (rapporten 21 dec, a24)
        try { window.stats8?.h(res.win ? 'massan_vinst' : 'massan'); } catch { /* ingen statistik */ }
        G.persist();
      }, { color: 'green', big: false, disabled: !F.picked.length || S.cash < cost });
      return;
    }
    if (F.res.skipped) { close(); return; }
    const R = F.res, top = R.rows[0];
    // Resultatet rullar upp som julduellen (rapporten 21 dec, a24): raderna kommer en i taget nerifrån, din leksak
    // lyser, och vinner du blir det fanfar och konfetti. Ett tryck hoppar fram till slutet.
    const list = R.rows.slice(0, 6), n = list.length, STEP = 0.6;
    const rt = st.fair.rt ?? (st.fair.rt = performance.now() - 99e3);
    const T0 = (performance.now() - rt) / 1000, shown = Math.min(n, Math.floor(T0 / STEP)), end = shown >= n && T0 > n * STEP + 0.3;
    if (shown > (st.fair.shown || 0)) { st.fair.shown = shown; play(shown === n ? (R.win ? 'fanfare' : 'cash') : 'tap'); }
    if (!end) ui.block(0, 0, W, H, () => { st.fair.rt = performance.now() - 99e3; });
    let y = r.y + 2;
    if (!end) text(c, t('Domarna räknar …'), r.x, y + 1, { big: true, color: C.ink2 });
    else if (R.win) { icon(c, 'trophy', r.x, y - 3); text(c, fit(t('BÄST PÅ MÄSSAN: «{0}»!', top.name), r.w - 20), r.x + 20, y + 1, { big: true, color: '#a8323a' }); }
    else text(c, fit(t('Bäst på mässan: «{0}» från {1}', top.name, top.rival), r.w), r.x, y + 1, { big: true, color: C.ink });
    y += 16;
    text(c, t('Plats'), r.x, y, { color: C.ink2 }); text(c, t('Beställt'), r.x + r.w, y, { align: 'right', color: C.ink2 }); text(c, t('Betyg'), r.x + r.w - 70, y, { align: 'right', color: C.ink2 });
    y += 10;
    list.forEach((row, i) => {
      const k = n - 1 - i;   // plats n visas först
      if (k >= shown) { y += 11; return; }
      const slide = Math.max(0, 1 - (T0 - (k + 1) * STEP) / 0.2), dx = Math.round(slide * 24);
      const glow = row.mine && Math.floor(T0 * 4) % 2 === 0;
      if (row.mine) { c.fillStyle = glow && !end ? '#b9ec8f' : '#d8f3c0'; c.fillRect(r.x - 1, y - 2, r.w + 2, 11); }
      if (i === 0 && end) { c.fillStyle = '#ffe680'; c.fillRect(r.x - 1, y - 2, 3, 11); }
      text(c, fit(`${i + 1}. ${row.name} · ${row.mine ? t('du') : row.rival}`, r.w - 110), r.x + dx, y, { color: C.ink });
      text(c, sc10(row.score), r.x + r.w - 70 + dx, y, { align: 'right', color: C.ink2 });
      text(c, t('{0} st', fmt(row.n)), r.x + r.w + dx, y, { align: 'right', color: row.mine ? C.green : C.ink2 });
      y += 11;
    });
    if (end && R.win) {
      for (let i = 0; i < 40; i++) {
        const sx = r.x + (i * 53) % r.w, sp = 26 + (i * 31) % 30, yy = r.y + ((T0 * sp + (i * 47) % r.h) % r.h);
        c.fillStyle = ['#ffd95c', '#d9493d', '#6cc05a', '#f29bb5'][i % 4]; c.fillRect(Math.round(sx), Math.round(yy), 2, 2);
      }
    }
    if (!end) return;
    y += 3;
    text(c, fit(t('Beställningar +{0} kr · monter -{1} kr', fmt(R.cash), fmt(R.cost)) + (R.win ? ' · ' + t('+4 rykte') : ''), r.w), r.x, y, { color: C.green });
    text(c, fit(t('Leksakerna du visade säljer 20 % mer i år.'), r.w), r.x, y + 10, { color: C.ink2 });
    button(c, r.x + (r.w >> 1) - 45, by, 90, 18, R.win ? t('Härligt!') : t('OK'), close, { color: 'green', big: false });
  }

  // ---------- startpaketet som erbjudande (rapporten 17 dec, p4) ----------
  function drawOffer(c) {
    const W = ui.W, H = ui.H, close = () => { st.offer = false; };
    if (!offerActive()) { close(); return; }
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 20, 270), ph = 120, px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const r = paperPanel(c, px, py, pw, ph, t('Erbjudande i {0} timmar', 72), close);
    c.fillStyle = '#ffe9a0'; c.fillRect(r.x, r.y, 40, 40);
    icon(c, 'teddy', r.x + 12, r.y + 4); icon(c, 'coin', r.x + 12, r.y + 21);
    let y = r.y + 1;
    text(c, t('Startpaketet'), r.x + 46, y, { big: true }); y += 11;
    y += para(c, t('15 000 kr i kassan och statyn Guldnallen (+trivsel, +rykte).'), r.x + 46, y, r.w - 46, { color: C.ink2 }) + 2;
    text(c, fit(t('Köp nu: +{0} kr extra.', fmt(OFFER_BONUS)), r.w - 46), r.x + 46, y, { color: C.green }); y += 9;
    text(c, t('Erbjudandet slutar om {0}', fmtLeft(offerLeft())), r.x, r.y + 48, { big: true, color: C.red });
    const by = r.y + r.h - 20;
    button(c, r.x, by, (r.w >> 1) - 3, 18, t('Inte nu'), close, { big: false });
    button(c, r.x + (r.w >> 1) + 3, by, (r.w >> 1) - 3, 18, t('Till butiken') + ' · ' + priceText('starter'), () => { close(); G.openShop('starter', 'erbjudande'); }, { color: 'green', big: false });
  }

  // ---------- dagens beställning (rapporten 17 dec, s2) ----------
  const nowM = () => S.year * 12 + S.month;
  function tickOrder() {
    if (!tut.done || !S.stats.released || st.celebrate || st.designer) return;
    const o = startOrder(S, nowM()); if (!o) return;
    sim.news(t('Ny beställning: {0} vill ha {1}.', t(o.chain), orderWhat(o)), 'good');
    if (G.gameCalm()) { st.orderCard = true; play('open'); } else toast(t('Ny beställning från {0}!', t(o.chain)), 3.2);
    G.persist();
  }
  function checkOrder() {
    const o = S.order; if (!o || o.done || o.gone) return;
    if (orderGot(S) >= o.n) {
      o.done = true; S.cash += o.bonus; S.rep = Math.min(100, S.rep + o.rep);
      st.coins = { t: 0, n: 10, delta: o.bonus, got: 0 };
      sim.news(t('{0} fick sina leksaker! Bonus +{1} kr.', t(o.chain), fmt(o.bonus)), 'good');
      toast(t('Beställningen klar! +{0} kr', fmt(o.bonus)), 3.2); play('cash');
      try { window.stats8?.h('bestallning_klar'); } catch { /* ingen statistik */ }
    } else if (nowM() >= o.until) {
      o.gone = true;
      sim.news(t('{0} hann inte få sina leksaker. I morgon kommer en ny beställning.', t(o.chain)), 'bad');
    }
  }
  function drawOrderModal(c) {
    const o = S.order, W = ui.W, H = ui.H;
    if (!o) { st.orderCard = false; return; }
    const close = () => { st.orderCard = false; };
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.55)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 20, 270), ph = 128, px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const sea = o.season && seasonAt(SEASON_M[o.season]);
    const r = paperPanel(c, px, py, pw, ph, sea ? t('Beställning: {0}', t(sea.name)) : t('Dagens beställning'), close);
    const got = Math.min(o.n, orderGot(S)), any = S.products.some((p) => p.active && fits(p, o));
    let y = r.y + 4;
    y += para(c, t('{0} vill ha {1} inom {2} månader.', t(o.chain), orderWhat(o), o.months || 3), r.x, y, r.w, { big: true }) + 4;
    bar(c, r.x, y, r.w, got / o.n, C.green2, 8); text(c, `${fmt(got)} / ${fmt(o.n)}`, r.x + (r.w >> 1), y + 1, { align: 'center', color: C.ink });
    y += 13;
    text(c, t('Bonus: +{0} kr och +{1} rykte', fmt(o.bonus), o.rep), r.x, y, { color: C.green }); y += 10;
    if (!o.done && !any) text(c, fit(t('Ingen av dina leksaker passar än. Designa en ny!'), r.w), r.x, y, { color: C.red });
    else if (!o.done) text(c, fit(t('Det som säljs av passande leksaker räknas.'), r.w), r.x, y, { color: C.ink2 });
    const by = r.y + r.h - 20;
    if (!o.done && !any) {
      button(c, r.x, by, (r.w >> 1) - 3, 18, t('Designa'), () => { close(); openDesigner(); }, { color: 'green', icon: 'pencil', big: false });
      button(c, r.x + (r.w >> 1) + 3, by, (r.w >> 1) - 3, 18, t('OK'), close, { big: false });
    } else button(c, r.x + (r.w >> 1) - 40, by, 80, 18, t('OK'), close, { color: 'green', big: false });
  }

  // ---------- kassan tar slut (rapporten 21 dec, u26) ----------
  // Ett rött kort första gången materialet stoppar (sedan högst var tredje månad): fabriken står still, lönerna dras,
  // och tre vägar ut: banklån, säga upp någon eller Liten kassa i butiken. Lappen leder hit så länge kassan är slut.
  sim.hooks.onNoCash = () => {
    if (!tut.done || nowM() - (S.cashCardM ?? -99) < 3) return;
    S.cashCardM = nowM();
    if (G.gameCalm()) { st.cashCard = true; play('fel'); } else toast(t('Kassan räcker inte till material!'), 3.2);
    G.st8('kassa_slut');
  };
  // den roll som kostar mest i löner
  function costlyRole() {
    const sum = {};
    for (const p of S.staff) sum[p.role] = (sum[p.role] || 0) + p.salary;
    return Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0] || firstRole();
  }
  // Vägen ut (balansrundan 23 dec): banklånet först, sedan förskottet från butikerna. Kortet säljer ingenting: Liten kassa
  // låg här förut, som enda knapp när lånet var taget.
  function drawCashCard(c) {
    const W = ui.W, H = ui.H, close = () => { st.cashCard = false; };
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const h = sim.helpOffer(), loan = !S.loan && S.stats.released > 0;
    const pw = Math.min(W - ui.safeL - ui.safeR - 20, 300), ph = 112, px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const r = paperPanel(c, px, py, pw, ph, h && !h.wait && !h.over ? t('Butikerna hjälper till') : t('Kassan räcker inte'), close);
    let y = r.y + 3;
    text(c, fit(t('Kassan: {0} kr', fmt(S.cash)), r.w), r.x, y, { big: true, color: S.cash < 0 ? C.red : C.ink });
    text(c, fit(t('Löner och drift: {0} kr i månaden', fmt(sim.fixed())), r.w - 100), r.x + r.w, y + 1, { align: 'right', color: C.ink2 }); y += 13;
    const off = sim.loanOffer();
    const say = h?.over ? t('Lönerna och driften kostar mer än leksakerna ger. När de är under {0} kr i månaden betalar butikerna ett förskott, så att det går att börja sälja igen.', fmt(h.max))
      : h && !h.wait ? t('Butikerna vill sälja fler av dina leksaker och betalar {0} kr i förskott. Det behöver inte betalas tillbaka.', fmt(h.amount)) + (h.rest ? ' ' + t('Banklånet vilar i {0} månader.', h.rest) : '')
      : h ? t('Nästa förskott från butikerna kan komma om {0} månader. Minska laget så länge, så räcker det längre.', h.wait)
      : loan ? t('Fabriken behöver pengar till material. Lånet betalas med {0} kr i månaden i ett år.', fmt(off.pay))
      : S.loan ? t('Banklånet: {0} kr kvar att betala, {1} kr i månaden.', fmt(S.loan.left), fmt(S.loan.pay)) + ' ' + t('Tar pengarna slut hjälper butikerna till.')
      : t('Tar pengarna slut hjälper butikerna till.');
    para(c, say, r.x, y, r.w, { color: C.ink });
    const by = r.y + r.h - 20, bw = (r.w >> 1) - 3;
    const got = (kr) => { play('cash'); st.coins = { t: 0, n: 10, delta: kr, got: 0 }; close(); G.persist(); };
    if (h && !h.wait && !h.over) button(c, r.x, by, bw, 18, t('Ta emot +{0} kr', fmt(h.amount)), () => { const o = sim.takeHelp(); if (o) got(o.amount); }, { color: 'green', big: false });
    else if (loan) button(c, r.x, by, bw, 18, t('Banklån +{0}', fmt(off.amount)), () => { if (sim.takeLoan()) got(off.amount); }, { color: 'green', big: false });
    else button(c, r.x, by, bw, 18, t('OK'), close, { big: false });
    const go = h?.over ? sim.trimPlan(h.max) : [];
    if (go.length) button(c, r.x + bw + 6, by, bw, 18, t('Minska laget'), () => { close(); askTrim(go); }, { color: 'green', big: false });
    else if (S.staff.length) button(c, r.x + bw + 6, by, bw, 18, t('Se över laget'), () => { close(); openPanel('staff', sim.spareRole() || costlyRole()); }, { big: false });
    guide.mark('cash:loan', r.x, by, bw, 18); guide.mark('cash:team', r.x + bw + 6, by, bw, 18);
  }
  // Kortet kommer fram av sig självt när ett förskott finns att hämta, också i en sparfil som redan sitter fast
  function tickHelp() {
    const h = sim.helpOffer(), k = (h?.over ? 'o' : '') + (S.help?.n || 0) + ':' + (S.help?.m ?? 0);
    if (!h || h.wait || st.helpShown === k || !G.gameCalm() || G.menus?.open || st.panel || sim.events?.card) return;
    st.helpShown = k; st.cashCard = true; play('open'); G.st8('kassa_slut');
  }

  // ---------- frågan innan något går förlorat (rapporten 21 dec, u27) ----------
  game.askFire = (p) => askFire(p);   // för provet
  // laget i ett tryck: vilka som slutar och vad lönerna blir, och frågan först
  function askTrim(go) {
    const n = {}; for (const p of go) n[p.role] = (n[p.role] || 0) + 1;
    const who = Object.entries(n).map(([r, k]) => `${k} x ${t(ROLES[r].name).toLowerCase()}`).join(', '), pay = sim.salaries();
    st.confirm = {
      title: t('Minska laget?'), text: t('{0} av {1} slutar: {2}. Lönerna går från {3} till {4} kr i månaden.', go.length, S.staff.length, who, fmt(pay), fmt(pay - go.reduce((s, p) => s + p.salary, 0))),
      yes: t('Minska laget'), go: () => { for (const p of go) sim.fire(p); play('riv'); G.persist(); st.helpShown = null; },
    };
    play('open');
  }
  function askFire(p, after) {
    const first = p.name.split(' ')[0];
    st.confirm = {
      title: t('Avskeda {0}?', first), text: t('{0} slutar direkt och kommer inte tillbaka. Lönen {1} kr i månaden försvinner.', first, fmt(p.salary)),
      yes: t('Avskeda'), go: () => { sim.fire(p); play('riv'); after?.(); G.persist(); },
    };
    play('open');
  }
  function drawConfirm(c) {
    const q = st.confirm, W = ui.W, H = ui.H, close = () => { st.confirm = null; };
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 20, 240), lines = wrap(q.text, pw - 12).slice(0, 3);
    const ph = 50 + lines.length * 8, px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const r = paperPanel(c, px, py, pw, ph, q.title, close);
    lines.forEach((l, i) => text(c, l, r.x, r.y + 3 + i * 8, { color: C.ink }));
    const by = r.y + r.h - 20, bw = (r.w >> 1) - 3;
    button(c, r.x, by, bw, 18, t('Avbryt'), close, { big: false });
    button(c, r.x + bw + 6, by, bw, 18, q.yes, () => { close(); q.go(); }, { color: 'red', big: false, sound: false });
    guide.mark('confirm:yes', r.x + bw + 6, by, bw, 18);
  }

  // ---------- toast ----------
  // lapparna i kö: en i taget, samma text två gånger blir en (rapporten 17 dec, a3)
  function toast(txt, life = 2.6) {
    if (!txt) return;
    if (st.toast?.txt === txt) { st.toast.life = Math.max(st.toast.life, life); return; }
    if (!st.toast) { st.toast = { txt, life }; return; }
    st.toastQ = (st.toastQ || []).filter((q) => q.txt !== txt).concat({ txt, life }).slice(-3);
  }
  game.toast = toast;
  // pengarna räcker inte: lappen får knappen Butik, som öppnar vid Startpaketet (eller Liten kassa när det är köpt)
  // (rapporten 17 dec, p3)
  function noMoney() { window.balans8?.valutaSlut(); toast(t('Inte tillräckligt med pengar'), 4); if (st.toast) st.toast.shop = true; }
  game.noMoney = noMoney;
  sim.hooks.onToast = (txt) => toast(txt, 3.2);

  // månadens slut, lanseringar och stjärnor (från sim)
  sim.hooks.onDayEnd = (sum) => {
    const profit = sum.revenue + (sum.rea || 0) - sum.salaries - sum.upkeep - (sum.loan || 0) - (sum.partner || 0);
    if (profit > 0 && !S.stats.firstProfit) { S.stats.firstProfit = S.year * 12 + S.month; G.st8('forsta_vinst'); }
    st.monthFlash = 2.5;   // månadskortet uppe till höger blinkar till (det stannar kvar till nästa månad)
    // månadens försäljning flyger som mynt till kassan, som räknar upp (rapporten 17 dec, a8)
    if (sum.revenue > 0) { st.coins = { t: 0, n: Math.max(5, Math.min(14, Math.round(sum.revenue / 2500))), delta: sum.revenue, got: 0 }; play('coin'); }
    if (sum.month === 11 && (sum.sold > 0 || sum.xmas)) {
      // julklappsduellen sänds först, sedan julhandelns rapport (rapporten 17 dec, s4)
      if (sum.duel?.length) { st.duel = { rows: sum.duel, t: 0, sum, done: false }; play('open'); } else { st.report = sum; play('report'); }
      st.panel = null; st.mode = null;
    }
    checkOrder();
    G.dayDone?.({ profit });
    G.persist();
  };
  // betygsfrågan: från andra lanseringen, när det gick bra (rapporten 21 dec, p24)
  sim.hooks.onLaunch = (prod, r, hit) => { if (hit) G.happy?.('tidsandetraff'); else if (r.score >= 8) G.happy?.('bra_betyg'); else if (S.stats.released === 2 && r.score >= 5) G.happy?.('andra_lans'); G.persist(); };
  sim.hooks.onStar = (i) => { st.star = { i, life: 0 }; play('star'); G.onStar(i); G.persist(); };

  // ---------- ritning ----------
  game.draw = (ctx, dt, layers) => {
    sim.update(dt);
    if (st.toast) { st.toast.life -= dt; if (st.toast.life <= 0) st.toast = st.toastQ?.shift() || null; }
    for (const m of st.ticker) m.life -= dt;
    st.ticker = st.ticker.filter((m) => m.life > 0);
    if (st.cursor) { st.cursor.life -= dt; if (st.cursor.life <= 0) st.cursor = null; }
    layers.world(cam, (wctx) => {
      const selAgent = st.sel?.kind === 'agent' ? st.sel.id : null, selObj = st.sel?.kind === 'obj' ? st.sel.id : null;
      drawWorld(wctx, sim, cam, view(), { selAgent, selObj, showWork: true });
      if (st.sel?.kind === 'room') { const r = w.rooms.get(st.sel.id); if (r) { wctx.strokeStyle = C.gold; wctx.lineWidth = 1; wctx.strokeRect(r.x * T + 0.5, r.y * T + 0.5, r.w * T - 1, r.h * T - 1); } }
      if (st.mode === 'build' && st.ghost) drawGhost(wctx, st.ghost, st.ghost.chk.ok, sim.t);
      if (st.cursor) drawTileCursor(wctx, st.cursor.x, st.cursor.y, 1, st.cursor.ok, sim.t);
    });
    layers.ui((c) => drawHud(c, dt));
  };

  function drawHud(c, dt) {
    const W = ui.W, H = ui.H, L0 = ui.safeL + 3, R0 = W - ui.safeR - 3;
    guide.reset();
    st.projR = 0;
    if (st.designer) { st.designer.draw(c, dt); if (st.toast) drawToast(c); drawTut(c, dt); return; }
    // ---- översta raden ----
    const cf = st.coins, shown = cf ? Math.round(S.cash - cf.delta * (1 - cf.got / cf.n)) : S.cash;
    // kassan under noll: blinkar rött och skakar till när den går under (rapporten 21 dec, a25)
    const neg = shown < 0;
    if (neg && !st.wasNeg) { st.cashShake = 0.6; play('fel'); }
    st.wasNeg = neg;
    if (st.cashShake > 0) st.cashShake -= dt;
    const shx = st.cashShake > 0 ? Math.round(Math.sin(st.cashShake * 60) * 2) : 0;
    chip(c, L0 + shx, 3, 'coin', fmt(shown) + ' kr', neg ? C.red : C.ink);
    if (neg && Math.floor(sim.t * 2) % 2 === 0) { c.fillStyle = 'rgba(232,69,60,0.28)'; c.fillRect(L0 + shx + 1, 4, tw(fmt(shown) + ' kr') + 22, 16); }
    if (cf && cf.pulse > 0) { c.fillStyle = 'rgba(255,217,92,' + (0.5 * cf.pulse).toFixed(2) + ')'; c.fillRect(L0 + 2, 5, 16, 14); }
    chip(c, L0 + 82, 3, 'star', t('Rykte') + ' ' + Math.floor(S.rep));
    const per = periodAt(S.min);
    const perName = { arrive: t('Morgon'), work: t('Arbete'), fika: t('Fika'), lunch: t('Lunch'), home: t('Kväll') }[per.kind];
    chip(c, L0 + 156, 3, 'calendar', `${sim.dateText()}  ${hhmm(S.min)} ${perName}`, S.month === 11 ? C.red : C.ink, 128);
    // fyra knappar med text under (rapporten 17 dec); Butiken grön så att den skiljer sig från menyn
    const hb = 26, hh = 25;
    labelIconButton(c, R0 - hb, 2, hb, hh, 'gear', t('Meny'), () => G.openPause());
    labelIconButton(c, R0 - 2 * hb - 2, 2, hb, hh, 'bag', t('Butik'), () => G.openShop(offerActive() ? 'starter' : null, 'hud'), { color: 'green', dot: offerActive() });
    labelIconButton(c, R0 - 3 * hb - 6, 2, hb, hh, sim.paused ? 'play' : 'pause', sim.paused ? t('Spela') : t('Paus'), () => { sim.paused = !sim.paused; });
    labelIconButton(c, R0 - 4 * hb - 8, 2, hb, hh, 'fast', sim.speed + 'x', () => { sim.speed = sim.speed >= 3 ? 1 : sim.speed + 1; sim.paused = false; });
    guide.mark('hud:shop', R0 - 2 * hb - 2, 2, hb, hh);
    // ---- nästa steg: en riktig knapp med pil (rapporten 17 dec: «det är den som leder spelaren efter guiden») ----
    if (!st.mode) {
      const ns = nextStep();
      const big = tw(ns.txt, true) + 40 <= 230;
      const nw = Math.min(230, tw(ns.txt, big) + 40), nh = 19;
      const pr = isDown(L0, 24, nw, nh) ? 1 : 0;
      const nc = ns.warn ? C.white : C.ink;
      button(c, L0, 24, nw, nh, '', ns.go, { color: ns.warn ? 'red' : 'yellow' });
      icon(c, ns.warn ? 'factory' : 'idea', L0 + 3, 25 + pr);
      text(c, fit(ns.txt, nw - 34, big), L0 + 21, 30 + pr - (big ? 1 : 0), { big, color: nc, shadow: ns.warn ? '#00000055' : null });
      text(c, '>', L0 + nw - 9, 29 + pr, { big: true, color: nc });
      guide.mark('note', L0, 24, nw, nh);
      if (L.free) { const fw = tw(t('Fritt'), true) + 8; box(c, L0 + nw + 4, 26, fw, 14, '#fff3d0', C.ink); text(c, t('Fritt'), L0 + nw + 8, 29, { big: true, color: '#a8323a' }); }
      else stars(c, L0 + nw + 4, 27, S.stars.filter(Boolean).length, 3, 12);
      ui.hit(L0 + nw + 4, 24, 40, 18, () => openPanel('goals'));
      st.noteTxt = ns.txt;
      // ett tips som väntar: ett blått märke, tryck så pekar pilen (rapporten 21 dec, u22)
      if (st.tipPending) {
        const s0 = t('+1 tips'), tw0 = tw(s0) + 8, right = S.lastMonth ? R0 - CARD_W - 3 : R0;
        // bredvid stjärnorna, eller under dem när lappen är lång och månadsraden tar platsen
        const roomy = L0 + nw + 46 + tw0 <= right, tx = roomy ? L0 + nw + 46 : L0 + nw + 4, ty = roomy ? 26 : 41;
        box(c, tx, ty, tw0, 13, '#2f5fb3', C.ink);
        text(c, s0, tx + 4, ty + 4, { color: C.white });
        ui.hit(tx - 2, ty - 3, tw0 + 4, 19, openTip);
        guide.mark('tip', tx, ty, tw0, 13);
      }
      // projekten i arbete: små kort under
      let y = 47;
      for (const pr of S.projects.slice(0, 3)) {
        const e = pr.stage !== 'ready' ? eta(pr) : null;
        const s = `${fit(pr.d.name, 70)}: ${t(STAGE[pr.stage])}` + (e ? ` · ${fmtEta(e)}` : '');
        const ww = Math.min(190, tw(s) + 26);
        c.fillStyle = C.ink; c.fillRect(L0 - 1, y - 1, ww + 2, 14); c.fillStyle = pr.stage === 'ready' ? '#c8f0b0' : C.paper; c.fillRect(L0, y, ww, 12);
        icon(c, 'pencil', L0, y - 2, 0);
        text(c, s, L0 + 18, y + 3, { color: C.ink });
        if (pr.stage !== 'ready') { c.fillStyle = C.green2; c.fillRect(L0, y + 11, Math.round(ww * Math.min(1, sim.projectProgress(pr))), 1); }
        st.projR = Math.max(st.projR, L0 + ww);
        ui.hit(L0, y, ww, 12, () => (pr.stage === 'ready' ? openLaunch(pr) : openPanel('toys', 'projects')));
        if (pr === S.projects[0]) guide.mark('proj0', L0, y, ww, 12);
        y += 14;
      }
    }
    // ---- knapparna längst ner ----
    if (!st.mode) {
      const items = [['build', 'hammer', t('Bygg')], ['decor', 'heart', t('Inred')], ['staff', 'people', t('Personal')], ['research', 'flask', t('Forska')], ['design', 'pencil', t('Designa')], ['toys', 'teddy', t('Leksaker')], ['goals', 'trophy', t('Mål')]];
      const bw = Math.min(70, Math.floor((R0 - L0 - (items.length - 1) * 2) / items.length)), bh = BAR_H, y = barY();
      const total = items.length * bw + (items.length - 1) * 2;
      let x = L0 + Math.floor((R0 - L0 - total) / 2);
      for (const [id, ic, label] of items) {
        const active = st.panel === id;
        const dot = id === 'research' ? needsResearchDot() : id === 'decor' ? sim.noSpot() : id === 'staff' ? needsStaffDot() : id === 'toys' ? S.projects.some((p) => p.stage === 'ready') : id === 'design' ? designIdle() : false;
        guide.mark('bar:' + id, x, y, bw, bh);
        button(c, x, y, bw, bh, '', () => (id === 'design' ? openDesigner() : st.panel === id ? closePanel() : openPanel(id, id === 'staff' ? firstRole() : null)), { color: active ? 'green' : 'yellow' });
        const inner = bw - 8, lw = tw(label), showL = 18 + lw <= inner;
        const cx0 = x + 4 + ((inner - (showL ? 18 + lw : 16)) >> 1), pr = isDown(x, y, bw, bh) ? 1 : 0;
        icon(c, ic, cx0, y + ((bh - 16) >> 1) + pr);
        if (showL) text(c, label, cx0 + 18, y + (bh >> 1) - 2 + pr, { color: active ? C.white : C.ink, shadow: active ? '#00000055' : null });
        if (dot) { c.fillStyle = C.ink; c.fillRect(x + bw - 7, y - 1, 7, 7); c.fillStyle = C.red; c.fillRect(x + bw - 6, y, 5, 5); }
        x += bw + 2;
      }
    }
    // ---- meddelanden ----
    // En rad nere till vänster med det senaste och hur många som är olästa (rapporten 17 dec: «I dag klipps de med …»).
    // Texten bryts i stället för att klippas, och ett tryck öppnar alla meddelanden.
    // Nyhetsraden upprepar inte lappen (rapporten 21 dec, u22), och utan nyheter står ett väntande tips där (u21).
    const dupNote = (m) => st.noteTxt && m.txt.toLowerCase().includes(st.noteTxt.toLowerCase());
    if (st.ticker.length && dupNote(st.ticker[0])) st.ticker.shift();
    if (!st.panel && !st.report && !st.launch && !st.mode && !st.ticker.length && st.tipPending && !st.sel) {
      const s0 = st.tipPending.label, maxW = Math.min(300, R0 - L0 - 40);
      const mw = Math.min(maxW, tw(s0) + 32), mh = 12, x = L0, y = barY() - mh - 3;
      c.fillStyle = C.ink; c.fillRect(x - 1, y - 1, mw + 2, mh + 2);
      c.fillStyle = '#dfe9ff'; c.fillRect(x, y, mw, mh);
      icon(c, 'idea', x + 1, y + 1, 10);
      text(c, fit(s0, mw - 24), x + 14, y + 4, { color: '#2f5fb3' });
      text(c, '>', x + mw - 7, y + 4, { color: '#2f5fb3' });
      ui.hit(x, y, mw, mh, openTip);
    }
    if (!st.panel && !st.report && !st.launch && !st.mode && st.ticker.length) {
      const m = st.ticker[0];
      const col = m.kind === 'good' ? C.green : m.kind === 'bad' ? C.red : m.kind === 'warn' ? '#a8323a' : C.ink;
      const maxW = Math.min(300, R0 - L0 - 40);
      const lines = wrap(m.txt, maxW - 30).slice(0, 2);
      const mw = Math.min(maxW, Math.max(...lines.map((l) => tw(l))) + 30), mh = 4 + lines.length * 8;
      const x = L0, y = barY() - mh - 3;
      c.fillStyle = C.ink; c.fillRect(x - 1, y - 1, mw + 2, mh + 2);
      c.fillStyle = m.kind === 'warn' ? '#ffe680' : C.paper; c.fillRect(x, y, mw, mh);
      icon(c, 'news', x + 1, y + ((mh - 16) >> 1), 0);
      lines.forEach((l, i) => text(c, l, x + 18, y + 3 + i * 8, { color: col }));
      if (st.unread > 1) { const s = String(Math.min(99, st.unread)), bw0 = tw(s) + 5; c.fillStyle = C.red; c.fillRect(x + mw - bw0 - 1, y + 1, bw0, mh - 2); text(c, s, x + mw - bw0 + 2, y + ((mh - 5) >> 1), { color: C.white }); }
      ui.hit(x, y, mw, mh, () => { st.unread = 0; st.ticker = []; openPanel('toys', 'news'); });
    }
    if (!st.panel && !st.mode && !st.launch && !st.sel && !st.report && S.lastMonth) drawMonthCard(c, R0);
    if (!st.panel && !st.mode && !st.launch && !st.sel && !st.report && tut.done) { const by0 = S.lastMonth ? 30 + MONTH_H + 2 : 30; drawBadges(c, R0, by0); const sy = drawSeason(c, R0, by0 + BADGE_H + 2); drawLic(c, R0, sy); }
    if (st.orderT === undefined || (st.orderT -= dt) <= 0) { st.orderT = 1; tickOrder(); tickHelp(); if (tut.done && G.gameCalm() && !G.menus?.open && maybeOffer(S)) { st.offer = true; play('open'); G.st8('erbjudande_visat'); } }
    if (st.coins) drawCoins(c, dt, L0, R0);
    if (st.mode === 'build') { drawBuildBar(c); drawGhostSize(c); }
    if (st.mode === 'decor') drawDecorBar(c);
    if (st.mode === 'move') drawMoveBar(c);
    if (st.sel && !st.panel && !st.mode && !st.launch) drawSelCard(c);
    if (st.panel) drawPanel(c);
    if (st.launch) drawLaunch(c);
    if (st.toast && !st.celebrate) drawToast(c);
    if (st.intro) drawIntro(c);
    else if (st.celebrate) drawCelebrate(c, dt);
    else if (st.duel) drawDuel(c, dt);
    else if (st.report) drawReport(c);
    else if (st.monthRep) drawMonthReport(c);
    else if (st.star) drawStar(c);
    else if (st.offer) drawOffer(c);
    else if (st.fair) drawFair(c);
    else if (st.orderCard) drawOrderModal(c);
    else if (st.cashCard) drawCashCard(c);
    else if (st.confirm) drawConfirm(c);
    else if (sim.events?.card) drawCard(c);
    drawTut(c, dt);
  }
  function drawToast(c) {
    const W = ui.W, L0 = ui.safeL + 3, R0 = W - ui.safeR - 3, s = st.toast.txt;
    // Med en ruta öppen ligger lappen i översta raden (över datumet), aldrig över listan eller knapparna.
    // Annars under nästa steg-lappen, till vänster om månadskortet.
    const modal = st.panel || st.launch || st.monthRep || st.report || sim.events?.card;
    let a = modal || !st.projR ? L0 : st.projR + 6, b = modal ? R0 - 4 * 26 - 12 : R0;
    if (!modal && !st.designer && S.lastMonth && !st.mode && !st.sel) b = R0 - 144;
    // i designern: längst ner i högra rutan, så att lappen inte täcker betyget (rapporten 21 dec, u23)
    const tb = st.designer?.ds?.toastBox;
    if (st.designer && tb) { a = tb.a; b = tb.b; }
    const sb = st.toast.shop ? 58 : 0;
    const big = tw(s, true) + 16 + sb <= b - a, mw = Math.min(b - a, tw(s, big) + 16 + sb);
    const lh = big ? 10 : 8, lines = wrap(s, mw - 12 - sb, big).slice(0, modal ? 2 : 3), th = 8 + lines.length * lh;
    const x0 = Math.round((a + b - mw) / 2), y0 = st.designer ? (tb ? tb.bottom - th : barY() - 4 - th) : modal ? Math.max(2, 25 - th) : 47;
    chalkPanel(c, x0, y0, mw, th);
    lines.forEach((l, i) => text(c, l, x0 + ((mw - sb) >> 1), y0 + 5 + i * lh, { big, align: 'center', color: C.chalk }));
    if (sb) {
      const bx = x0 + mw - sb, by = y0 + ((th - 16) >> 1);
      button(c, bx, by, sb - 4, 16, t('Butik'), () => { st.toast = null; G.openShop(owns('starter') ? 'kassa1' : 'starter', 'pengar'); }, { color: 'green', big: false, icon: 'bag' });
      guide.mark('toast:shop', bx, by, sb - 4, 16);
    }
  }
  // ---- korten uppe till höger på en rad (rapporten 21 dec, u21: «Företaget syns där korten låg») ----
  // Månaden är en rad på 20 pt, tidsandan och beställningen två märken på 14 pt under: 36 pt i stället för 80.
  // Tryck på månaden öppnar månadsrapporten, tidsandan Forska och beställningen beställningskortet, som förut.
  const CARD_W = 140, MONTH_H = 20, BADGE_H = 14;
  function drawMonthCard(c, R0) {
    const m = S.lastMonth, profit = m.revenue - m.salaries - m.upkeep - (m.loan || 0) - (m.partner || 0) + (m.museum || 0) + (m.rea || 0);
    const cw = CARD_W, ch = MONTH_H, x = R0 - cw, y = 30;
    if (st.monthFlash > 0) st.monthFlash -= 1 / 60;
    const flash = st.monthFlash > 0 && Math.floor(st.monthFlash * 4) % 2 === 0;
    nine(c, 'panel_box', x, y, cw, ch, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
    if (flash) { c.fillStyle = '#fff3a8'; c.fillRect(x + 2, y + 2, cw - 4, ch - 4); }
    text(c, `${sim.monthName(m.month)} ${m.year}`.toUpperCase(), x + 5, y + 4, { color: C.ink });
    text(c, (profit >= 0 ? '+' : '') + fmt(profit) + ' kr', x + cw - 12, y + 4, { align: 'right', color: profit >= 0 ? C.green : C.red });
    text(c, '>', x + cw - 8, y + 4, { color: C.ink2 });
    text(c, fit(t('Sålt {0} st · löner -{1}', fmt(m.sold), fmt(m.salaries)), cw - 10), x + 5, y + 12, { color: C.ink2 });
    ui.hit(x, y, cw, ch, () => { st.monthRep = true; play('open'); });
    guide.mark('month', x, y, cw, ch);
  }
  // säsongen: en rad under märkena, en månad innan och medan den pågår (rapporten 21 dec, s22)
  function drawSeason(c, R0, y) {
    const n = S.stats.released ? seasonNear(S.month) : null; if (!n) return y;
    const s = n.s, x = R0 - CARD_W, pct = Math.round((s.boost * s.all - 1) * 100);
    const txt = n.now ? t('{0}: {1} +{2} %', t(s.short), t(s.what), pct) : t('{0} om 1 mån: {1}', t(s.short), t(s.what));
    box(c, x, y, CARD_W, 12, n.now ? '#ffe680' : '#fff3d0', C.ink);
    icon(c, 'gift', x + 2, y + 1, 10);
    text(c, fit(txt, CARD_W - 18), x + 14, y + 4, { color: n.now ? '#a8323a' : C.ink });
    ui.hit(x, y, CARD_W, 12, () => openDesigner());
    guide.mark('season', x, y, CARD_W, 12);
    return y + 14;
  }
  // licensen: en rad så länge den gäller (license.js, rapporten 21 dec s23)
  function drawLic(c, R0, y) {
    const a = sim.lic.active(); if (!a) return;
    const d = sim.lic.def(a.id), x = R0 - CARD_W, left = sim.lic.monthsLeft();
    const txt = t('{0}: {1} · {2} mån', t(d.name), t(d.what), left);
    box(c, x, y, CARD_W, 12, a.told && !a.hit ? '#e8dcc8' : '#d8f0ff', C.ink);
    icon(c, 'star', x + 2, y + 1, 10);
    text(c, fit(txt, CARD_W - 18), x + 14, y + 4, { color: left <= 3 ? '#a8323a' : C.ink });
    ui.hit(x, y, CARD_W, 12, () => openDesigner());
    guide.mark('lic', x, y, CARD_W, 12);
  }
  // tidsandan och beställningen som två märken bredvid varandra
  function drawBadges(c, R0, y) {
    const n = nextClassic(), o = S.order, showO = o && !o.gone && !(o.done && S.orderDay !== o.day);
    const bw = (CARD_W - 2) >> 1, bh = BADGE_H;
    let x = R0 - CARD_W;
    if (n) {
      const hot = n.cur && Math.floor(sim.t * 2) % 2 === 0;
      nine(c, 'panel_box', x, y, bw, bh, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
      if (hot) { c.fillStyle = '#fff3a8'; c.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
      icon(c, 'sparkle', x + 2, y + 2, 10);
      const s = n.cur ? t('Tidsanda {0}', n.m >= 12 ? t('{0} år', Math.floor(n.m / 12)) : t('{0} mån', n.m)) : t('Klassiker {0}', n.cl.y);
      text(c, fit(s, bw - 16), x + 14, y + 5, { color: n.cur ? '#a8323a' : C.ink });
      ui.hit(x, y, bw, bh, () => { openPanel('research'); play('open'); });
      guide.mark('classic', x, y, bw, bh);
      x += bw + 2;
    }
    if (showO) {
      const got = Math.min(o.n, orderGot(S)), left = Math.max(0, o.until - nowM());
      nine(c, 'panel_box', x, y, bw, bh, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, o.done ? '#c8f0b0' : C.paper, C.ink));
      icon(c, o.done ? 'check' : 'box', x + 2, y + 2, 10);
      const s = o.done ? t('Klar!') : `${fmt(got)}/${fmt(o.n)} · ${t('{0} mån', left)}`;
      text(c, fit(s, bw - 16), x + 14, y + 5, { color: o.done ? C.green : C.ink });
      if (!o.done) { c.fillStyle = C.green2; c.fillRect(x + 2, y + bh - 3, Math.round((bw - 4) * got / o.n), 1); }
      ui.hit(x, y, bw, bh, () => { st.orderCard = true; play('open'); });
      guide.mark('order', x, y, bw, bh);
    }
  }
  // ---- tidsandeklockan (rapporten 17 dec, s1): nästa klassiker med nedräkning, under månadskortet ----
  // Klassiker som redan har träffats hoppas över. Pågår tidsandan räknas tiden kvar ned.
  function nextClassic() {
    const now = S.year * 12 + S.month;
    let best = null;
    for (const cl of CLASSICS) {
      if (S.hits.includes(cl.id)) continue;
      const a = cl.y * 12, b = (cl.y + CLASSIC_WINDOW) * 12;
      if (now >= b) continue;
      const cur = now >= a, m = cur ? b - now : a - now;
      if (!best || (cur && !best.cur) || (cur === best.cur && m < best.m)) best = { cl, cur, m };
    }
    return best;
  }
  // mynten från månadskortet till kassan; kassan räknar upp med varje mynt som kommer fram
  function drawCoins(c, dt, L0, R0) {
    const cf = st.coins, DUR = 0.75, GAP = 0.08;
    cf.t += Math.min(dt, 0.05); cf.pulse = Math.max(0, (cf.pulse || 0) - dt * 4);
    const x0 = R0 - 70, y0 = 46, x1 = L0 + 10, y1 = 11;
    let got = 0;
    for (let i = 0; i < cf.n; i++) {
      const k = (cf.t - i * GAP) / DUR;
      if (k >= 1) { got++; continue; }
      if (k <= 0) continue;
      const e = k * k * (3 - 2 * k), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(k * Math.PI) * 26;
      icon(c, 'coin', Math.round(x) - 8, Math.round(y) - 8);
    }
    if (got > cf.got) { cf.pulse = 1; if (got === cf.n) play('coin'); }
    cf.got = got;
    if (got >= cf.n && cf.t > cf.n * GAP + DUR + 0.3) st.coins = null;
  }
  // ---- månadsrapporten: försäljning per leksak, löner och det som missades ----
  function drawMonthReport(c) {
    const m = S.lastMonth, W = ui.W, H = ui.H;
    if (!m) { st.monthRep = false; return; }
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - ui.safeL - ui.safeR - 16, 330), ph = H - 36, px = (W - pw) >> 1, py = 22;
    const r = paperPanel(c, px, py, pw, ph, t('Månadsrapport {0}', `${sim.monthName(m.month)} ${m.year}`), () => { st.monthRep = false; });
    let y = r.y + 2;
    text(c, t('Leksak'), r.x, y, { color: C.ink2 }); text(c, t('Sålt'), r.x + r.w - 110, y, { align: 'right', color: C.ink2 });
    text(c, t('Intäkt'), r.x + r.w - 50, y, { align: 'right', color: C.ink2 }); text(c, t('Missade'), r.x + r.w, y, { align: 'right', color: C.ink2 });
    y += 9;
    const rows = (m.top || []).slice(0, Math.max(1, Math.floor((r.h - 78 + (m.museum > 0 ? 9 : 0) + (m.rea > 0 ? 9 : 0)) / 9)));
    if (!rows.length) { text(c, t('Inga leksaker i butikerna än.'), r.x, y, { color: C.ink2 }); y += 9; }
    for (const tp of rows) {
      text(c, fit(tp.name, r.w - 150), r.x, y);
      text(c, fmt(tp.n), r.x + r.w - 110, y, { align: 'right' });
      text(c, tp.kr != null ? '+' + fmt(tp.kr) : '', r.x + r.w - 50, y, { align: 'right', color: C.green });
      text(c, tp.missed > 0 ? fmt(tp.missed) : '-', r.x + r.w, y, { align: 'right', color: tp.missed > 0 ? C.red : C.ink2 });
      y += 9;
    }
    c.fillStyle = C.line; c.fillRect(r.x, y, r.w, 1); y += 4;
    const profit = m.revenue - m.salaries - m.upkeep - (m.loan || 0) - (m.partner || 0) + (m.museum || 0) + (m.rea || 0);
    const row = (a, b, col) => { text(c, a, r.x, y, { color: C.ink }); text(c, b, r.x + r.w - 50, y, { align: 'right', color: col }); y += 9; };
    row(t('Försäljning ({0} st)', fmt(m.sold)), '+' + fmt(m.revenue), C.green);
    if (m.expN > 0) row('  ' + t('varav export ({0} st)', fmt(m.expN)), fmt(m.expKr), C.ink2);
    row(t('Löner ({0} anställda)', m.staff ?? S.staff.length), '-' + fmt(m.salaries), C.red);
    row(t('Drift av rum och maskiner'), '-' + fmt(m.upkeep), C.red);
    if (m.loan > 0) row(t('Banklånet'), '-' + fmt(m.loan), C.red);
    if (m.rea > 0) row(t('Utförsäljning ur lagret'), '+' + fmt(m.rea), C.green);
    if (m.partner > 0) row(t('Delägaren {0} (25 %)', S.partner ? RIVALS.find((R) => R.id === S.partner.id)?.name || '' : ''), '-' + fmt(m.partner), C.red);
    if (m.museum > 0) row(t('Museet ({0} besökare)', fmt(m.museumN || 0)), '+' + fmt(m.museum), C.green);
    text(c, t('Vinst'), r.x, y + 1, { big: true }); text(c, (profit >= 0 ? '+' : '') + fmt(profit) + ' kr', r.x + r.w - 50, y + 1, { big: true, align: 'right', color: profit >= 0 ? C.green : C.red }); y += 14;
    if (m.noMat > 0) {
      // kassan räckte inte till material: det är det som stoppar, inte personalen (rapporten 21 dec, u26)
      para(c, t('Kassan räckte inte till material, så fabriken stod still. Fler anställda hjälper inte. Tryck på Kassan för vägarna vidare.'), r.x, y, r.w - 130, { color: C.red });
      button(c, r.x + r.w - 126, y - 2, 62, 18, t('Kassan'), () => { st.monthRep = false; st.cashCard = true; play('open'); }, { color: 'green', big: false });
      button(c, r.x + r.w - 62, y - 2, 62, 18, t('Personal'), () => { st.monthRep = false; openPanel('staff', costlyRole()); }, { big: false });
    } else if (m.missed > 0 && (m.missShip || 0) > (m.missStock || 0)) {
      para(c, t('Lastningen hann inte: {0} leksaker missades. Bygg ett lager och anställ en lagerarbetare.', fmt(m.missed)), r.x, y, r.w - 130, { color: C.red });
      button(c, r.x + r.w - 62, y - 2, 62, 18, t('Personal'), () => { st.monthRep = false; openPanel('staff', 'stock'); }, { color: 'green', big: false });
    } else if (m.missed > 0 && (m.full || 0) > 25) {
      para(c, t('Lagret var fullt: {0} leksaker missades. Köp fler pallställ till lagret, fler arbetare hjälper inte.', fmt(m.missed)), r.x, y, r.w - 130, { color: C.red });
      button(c, r.x + r.w - 126, y - 2, 124, 18, t('Pallställ'), () => { st.monthRep = false; openPanel(roomsOf(w, 'warehouse').length ? 'decor' : 'build', roomsOf(w, 'warehouse').length ? 'work' : null); }, { color: 'green', big: false });
    } else if (m.missed > 0) {
      // det som faktiskt stoppar (rapporten 21 dec, m21): är alla maskiner upptagna hjälper inte fler arbetare
      const full = sim.roleCount('worker') >= sim.roleCap('worker');
      const beltOk = full && sim.BELT[S.belt || 0], pack = m.capPack > 0 && m.capPack <= m.capMake * 1.1;
      para(c, pack ? t('Packlinan hann inte med: {0} leksaker missades. Köp en packlina till, fler arbetare hjälper inte.', fmt(m.missed)) : beltOk ? t('Fabriken hann inte med: {0} leksaker missades. Alla maskiner har en arbetare: köp fler maskiner eller ett löpande band.', fmt(m.missed)) : full ? t('Fabriken hann inte med: {0} leksaker missades. Alla maskiner har en arbetare, så köp fler maskiner först.', fmt(m.missed)) : t('Fabriken hann inte med: {0} leksaker missades. Det finns lediga maskiner: anställ fler fabriksarbetare.', fmt(m.missed)), r.x, y, r.w - 130, { color: C.red });
      if (beltOk) {
        button(c, r.x + r.w - 126, y - 2, 62, 18, t('Maskiner'), () => { st.monthRep = false; openPanel('decor', 'mach'); }, { color: 'green', big: false });
        button(c, r.x + r.w - 62, y - 2, 62, 18, t('Band'), () => { st.monthRep = false; const f = [...w.rooms.values()].find((x) => x.type === 'factory'); if (f) { st.sel = { kind: 'room', id: f.id }; centerOn(f.x + f.w / 2, f.y + f.h / 2); } }, { color: 'green', big: false });
      } else if (full || pack) button(c, r.x + r.w - 126, y - 2, 124, 18, t('Köp maskiner'), () => { st.monthRep = false; openPanel('decor', 'mach'); }, { color: 'green', big: false });
      else button(c, r.x + r.w - 126, y - 2, 124, 18, t('Anställ'), () => { st.monthRep = false; openPanel('staff', 'worker'); }, { color: 'green', big: false });
    }
  }
  function chip(c, x, y, ic, s, color = C.ink, w0 = 0) {
    const w1 = w0 || tw(s) + 24;
    nine(c, 'panel_box', x, y, w1, 18, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
    icon(c, ic, x + 2, y + 1);
    text(c, fit(s, w1 - 22), x + 20, y + 7, { color });
  }
  const firstRole = () => ROLE_ORDER.find((r) => ROLES[r].room && has(ROLES[r].room) && sim.roleCount(r) < sim.roleCap(r)) || ROLE_ORDER[0];
  const roleMissing = (r) => (ROLES[r].room ? has(ROLES[r].room) && !hasRole(r) : r === 'janitor' && w.litter.size > 5 && !hasRole(r));
  function needsStaffDot() { return ROLE_ORDER.some(roleMissing) || needsWorker(); }
  function needsResearchDot() { return has('lab') && !S.research.cur && sim.availableResearch().length > 0; }
  function designIdle() { return hasRole('designer') && !S.projects.some((p) => p.stage === 'design'); }

  // ---- byggläget: rad längst ner ----
  function drawBuildBar(c) {
    const g = st.ghost, W = ui.W, def = ROOMS[g.type];
    const y = barY() + 1;
    const ok = g.chk.ok, cost = g.chk.cost || 0;
    const msg = ok ? `${t(def.name)} ${g.w}x${g.h - 1}  ${fmt(cost)} kr` : t(g.chk.why);
    const mw = Math.min(W - 160, tw(msg, true) + 16);
    chalkPanel(c, (W - mw) >> 1, 26, mw, 18);
    text(c, fit(msg, mw - 10, true), W >> 1, 32, { big: true, align: 'center', color: ok ? C.chalk : '#ff9a8a' });
    { const hs = t('Dra rummet. Dra i hörnet för storlek. Vrid flyttar dörren.'), hw = tw(hs) + 10; c.fillStyle = '#2b1d2ecc'; c.fillRect((W - hw) >> 1, 45, hw, 11); text(c, hs, W >> 1, 48, { align: 'center', color: C.white }); }
    const bx0 = (W >> 1) - 138;
    guide.mark('bb:ok', bx0, y, 88, 22); guide.mark('bb:turn', bx0 + 92, y, 88, 22); guide.mark('bb:cancel', bx0 + 184, y, 88, 22);
    button(c, bx0, y, 88, 22, t('Bygg'), confirmBuild, { color: 'green', icon: 'check', disabled: !ok || S.cash < cost });
    button(c, bx0 + 92, y, 88, 22, t('Vrid'), turnGhost, { color: 'blue', sound: false });
    button(c, bx0 + 184, y, 88, 22, t('Avbryt'), () => { st.mode = null; st.ghost = null; }, { color: 'red', icon: 'close' });
  }
  // rummets mått vid hörnet medan man drar (rapporten 17 dec)
  function drawGhostSize(c) {
    const g = st.ghost;
    if (!g || !drag || !drag.moved || (drag.what !== 'resize' && drag.what !== 'move')) return;
    const s = `${g.w} x ${g.h - 1}`, bw = tw(s, true) + 10;
    const ux = Math.round(((g.x + g.w) * T - cam.x) * cam.z) + 16, uy = Math.round(((g.y + g.h) * T - cam.y) * cam.z) - 8;
    const x = Math.max(4, Math.min(ui.W - bw - 4, ux)), y = Math.max(28, Math.min(barY() - 16, uy));
    chalkPanel(c, x, y, bw, 15);
    text(c, s, x + (bw >> 1), y + 4, { big: true, align: 'center', color: g.chk.ok ? C.chalk : '#ff9a8a' });
  }
  function drawDecorBar(c) {
    const d = DECOR[st.decor], W = ui.W, H = ui.H;
    const msg = `${t(d.name)} ${d.iap ? '' : fmt(d.price) + ' kr'}`;
    const mw = Math.min(W - 160, tw(msg, true) + 16);
    chalkPanel(c, (W - mw) >> 1, 26, mw, 18);
    text(c, msg, W >> 1, 32, { big: true, align: 'center', color: C.chalk });
    const hint = d.wall ? t('Tryck på en vägg för att hänga upp.') : d.room ? t('Tryck på golvet i: {0}', t(ROOMS[d.room].name)) : t('Tryck på golvet där den ska stå.');
    text(c, hint, W >> 1, 48, { align: 'center', color: C.white, shadow: C.ink });
    guide.mark('decor:done', (W >> 1) - 44, H - 26 - ui.safeB, 88, 22);
    button(c, (W >> 1) - 44, H - 26 - ui.safeB, 88, 22, t('Klar'), () => { st.mode = null; }, { color: 'green', icon: 'check' });
  }
  function drawMoveBar(c) {
    const o = w.objs.get(st.moveId), W = ui.W, H = ui.H;
    if (!o) { st.mode = null; return; }
    const msg = t('Flytta: {0}', t(DECOR[o.deco].name));
    const mw = Math.min(W - 160, tw(msg, true) + 16);
    chalkPanel(c, (W - mw) >> 1, 26, mw, 18);
    text(c, fit(msg, mw - 10, true), W >> 1, 32, { big: true, align: 'center', color: C.chalk });
    text(c, DECOR[o.deco].wall ? t('Tryck på en vägg för att hänga upp.') : t('Tryck på golvet där den ska stå.'), W >> 1, 48, { align: 'center', color: C.white, shadow: C.ink });
    guide.mark('move:cancel', (W >> 1) - 44, H - 26 - ui.safeB, 88, 22);
    button(c, (W >> 1) - 44, H - 26 - ui.safeB, 88, 22, t('Avbryt'), () => { st.mode = null; }, { color: 'red', icon: 'close' });
  }

  // ---- rutan för det markerade ----
  function drawSelCard(c) {
    const s = st.sel, W = ui.W;
    const x = W - ui.safeR - 154, y = 26, w0 = 150;
    if (s.kind === 'agent') {
      const a = sim.agents.get(s.id);
      if (!a) { st.sel = null; return; }
      if (a.kind === 'p') {
        const p = a.ref, R = ROLES[p.role], tr = TRAITS.find((q) => q.id === p.trait);
        const inner = paperPanel(c, x, y, w0, 112, null, () => { st.sel = null; });
        text(c, p.name, inner.x, inner.y, { big: true });
        text(c, t(R.name), inner.x, inner.y + 11, { color: C.ink2 });
        stars(c, inner.x + inner.w - 52, inner.y - 2, p.skill, 5, 10);
        text(c, fit(`${t(tr.name)}: ${t(tr.desc)}`, inner.w), inner.x, inner.y + 20, { color: C.ink2 });
        text(c, t('Ork'), inner.x, inner.y + 30); bar(c, inner.x + 34, inner.y + 29, inner.w - 36, p.energy, p.energy > 0.35 ? C.green2 : C.red);
        const sv = p.stress || 0;
        text(c, t('Stress'), inner.x, inner.y + 39); bar(c, inner.x + 34, inner.y + 38, inner.w - 36, sv, sv > 0.7 ? C.red : sv > 0.45 ? '#f2b33d' : C.green2);
        const doing = sv > 0.72 && !has('staff') ? t('Stressad – saknar personalrum') : sv > 0.72 ? t('Stressad') : a.goal === 'work' ? t('Arbetar') : a.goal === 'rest' ? t('Fikar') : a.noSpot ? t('Saknar arbetsplats!') : t('Går runt');
        text(c, fit(doing, inner.w), inner.x, inner.y + 49, { color: a.noSpot || sv > 0.72 ? C.red : C.ink });
        text(c, t('Lön {0} kr/mån', fmt(p.salary)), inner.x, inner.y + 58);
        const rels = sim.relations(p);
        const fr = rels.filter((q) => q.v > 0).map((q) => q.p.name.split(' ')[0]), en = rels.filter((q) => q.v < 0).map((q) => q.p.name.split(' ')[0]);
        const relS = fr.length ? t('Kompis med {0}', fr.slice(0, 2).join(', ')) : en.length ? t('Osams med {0}', en.slice(0, 2).join(', ')) : t('Inga nära kompisar än');
        text(c, fit(relS, inner.w), inner.x, inner.y + 67, { color: fr.length ? C.green : en.length ? C.red : C.ink2 });
        const hw = (inner.w >> 1) - 2;
        courseBtn(c, p, inner.x, inner.y + 78, hw, 16, () => { st.sel = null; });
        button(c, inner.x + hw + 4, inner.y + 78, hw, 16, t('Avskeda'), () => askFire(p, () => { st.sel = null; }), { color: 'red', big: false });
      } else {
        const v = a.ref;
        const inner = paperPanel(c, x, y, w0, 50, null, () => { st.sel = null; });
        const name = a.kind === 'b' ? t('Du – chefen') : { kid: t('Testbarn'), parent: t('Förälder'), driver: t('Chaufför'), buyer: t('Inköpare') }[v.vk];
        text(c, (v.name ? v.name + ' · ' : '') + name, inner.x, inner.y, { big: true });
        const what = a.kind === 'b' ? t('Går runt och peppar personalen.') : { kid: t('Testar prototypen i lekrummet.'), parent: t('Väntar medan barnet leker.'), driver: t('Hämtar leksaker till butikerna.'), buyer: t('Från ett varuhus. Vill köpa in leksaker.') }[v.vk];
        para(c, what, inner.x, inner.y + 12, inner.w, { color: C.ink2 });
      }
    } else if (s.kind === 'room') {
      const r = w.rooms.get(s.id); if (!r) { st.sel = null; return; }
      const def = ROOMS[r.type];
      const inner = paperPanel(c, x, y, w0, r.type === 'factory' ? 142 : 122, null, () => { st.sel = null; });
      icon(c, def.icon, inner.x, inner.y - 3);
      text(c, t(def.name), inner.x + 18, inner.y, { big: true });
      let yy = inner.y + 14;
      if (def.staff && ROLES[def.staff]) { text(c, t('{0}: {1} av {2} platser', t(ROLES[def.staff].plural), sim.roleCount(def.staff), sim.roleCap(def.staff)), inner.x, yy, { color: sim.roleCount(def.staff) ? C.ink : C.red }); yy += 9; }
      if (r.type === 'factory') { const k = [...sim.machineKinds()].map((x0) => t(MACHINE_NAME[x0])).join(', '); para(c, k || t('Inga maskiner'), inner.x, yy, inner.w, { color: C.ink2 }); yy += 16; }
      if (r.type === 'warehouse') { text(c, t('Lager: {0} av {1}', fmt(sim.stockTotal()), fmt(sim.stockCap())), inner.x, yy); yy += 9; }
      para(c, t(def.desc), inner.x, yy, inner.w, { color: C.ink2 });
      // löpande bandet: köps här i fabrikens kort, nivå 1–3 (rapporten 21 dec, s21)
      if (r.type === 'factory') {
        const lv = S.belt || 0, b = sim.BELT[lv], by = inner.y + inner.h - 55;
        if (lv) text(c, fit(t('Löpande band nivå {0} av 3', lv), inner.w), inner.x, by - 9, { color: C.green });
        if (b) button(c, inner.x, by, inner.w, 18, t('Band nivå {0} · {1} kr', lv + 1, fmt(b.price)), () => {
          const res = sim.buyBelt();
          if (res === 'cash') { play('fel'); noMoney(); return; }
          if (res === 'ok') { play('build'); toast(t('Löpande band nivå {0}: fabriken går fortare!', S.belt)); G.persist(); }
        }, { color: 'green', big: false, disabled: S.cash < b.price });
        else text(c, t('Bandet har högsta nivån.'), inner.x, by + 5, { color: C.ink2 });
        guide.mark('sel:belt', inner.x, by, inner.w, 18);
      }
      guide.mark('sel:turnroom', inner.x, inner.y + inner.h - 35, inner.w, 16);
      button(c, inner.x, inner.y + inner.h - 35, inner.w, 16, t('Vrid (flytta dörren)'), () => {
        tut.room = 1; tipDone('room');
        if (turnRoom(w, r)) { play('build'); sim.afterBuild(); G.persist(); }
        else { play('fel'); toast(t('Dörren får inte plats på någon annan vägg här')); }
      }, { color: 'blue', sound: false });
      button(c, inner.x, inner.y + inner.h - 17, inner.w, 16, t('Riv (+{0} kr)', fmt(Math.round(r.cost * ECON.refund))), () => {
        const riv = () => { const back = demolishRoom(w, r); S.cash += back; play('riv'); st.sel = null; sim.afterBuild(); G.persist(); };
        // ett rum med personal: fråga först (rapporten 21 dec, u27)
        const n = def.staff && ROLES[def.staff] ? sim.roleCount(def.staff) : 0;
        if (n) st.confirm = { title: t('Riva {0}?', t(def.name).toLowerCase()), text: t('{0} {1} arbetar här och förlorar sina platser i rummet.', n, t(ROLES[def.staff].plural).toLowerCase()), yes: t('Riv'), go: riv };
        else riv();
      }, { color: 'red', sound: false });
    } else if (s.kind === 'obj' && OUT_NAME[w.objs.get(s.id)?.key] && !w.objs.get(s.id).deco) {
      const o = w.objs.get(s.id);
      const inner = paperPanel(c, x, y, w0, 50, null, () => { st.sel = null; });
      text(c, t(OUT_NAME[o.key]), inner.x, inner.y, { big: true });
      button(c, inner.x, inner.y + inner.h - 16, inner.w, 16, t('Ta bort (50 kr)'), () => {
        if (S.cash < 50) { play('fel'); noMoney(); return; }
        removeObj(w, o); S.cash -= 50; play('riv'); st.sel = null; sim.afterBuild(); G.persist();
      }, { color: 'red', sound: false });
    } else if (s.kind === 'obj') {
      const o = w.objs.get(s.id); if (!o) { st.sel = null; return; }
      const d = DECOR[o.deco || o.key]; if (!d) { st.sel = null; return; }
      const M = MACHINES[o.key];
      const inner = paperPanel(c, x, y, w0, M ? 88 : 76, null, () => { st.sel = null; });
      text(c, t(d.name), inner.x, inner.y, { big: true });
      para(c, t(d.desc), inner.x, inner.y + 11, inner.w, { color: C.ink2 });
      if (M) { const busy = o.spots.some((q) => q.taken && sim.agents.get(q.taken)?.goal === 'work'); text(c, busy ? t('Igång') : t('Står still – ingen arbetare'), inner.x, inner.y + 30, { color: busy ? C.green : C.red }); }
      const half = (inner.w - 2) >> 1, by = inner.y + inner.h - 34;
      guide.mark('sel:move', inner.x, by, d.rot ? half : inner.w, 16);
      button(c, inner.x, by, d.rot ? half : inner.w, 16, t('Flytta'), () => startMove(o), { color: 'blue', sound: 'tap' });
      if (d.rot) guide.mark('sel:rot', inner.x + half + 2, by, inner.w - half - 2, 16);
      if (d.rot) button(c, inner.x + half + 2, by, inner.w - half - 2, 16, t('Vrid'), () => turnObj(o), { color: 'blue', sound: false });
      button(c, inner.x, inner.y + inner.h - 16, inner.w, 16, d.iap ? t('Ta bort') : t('Sälj (+{0} kr)', Math.round(d.price * 0.5)), () => {
        removeObj(w, o); if (!d.iap) S.cash += Math.round(d.price * 0.5); play('riv'); st.sel = null; sim.afterBuild(); G.persist();
      }, { color: 'red', sound: false });
    }
  }

  // ---- de stora rutorna ----
  function drawPanel(c) {
    const W = ui.W, H = ui.H;
    const pw = Math.min(W - ui.safeL - ui.safeR - 12, 340), py = 30, ph = Math.max(120, barY() - 3 - py);
    const px = ((W - pw) >> 1);
    const titles = { build: t('Bygg'), decor: t('Inred'), staff: t('Personal'), research: t('Forskning'), toys: t('Leksaker'), goals: L.name ? t(L.name) : t('Mål') };
    const inner = paperPanel(c, px, py, pw, ph, titles[st.panel], closePanel);
    ({ build: panelBuild, decor: panelDecor, staff: panelStaff, research: panelResearch, toys: panelToys, goals: panelGoals })[st.panel](c, inner);
  }
  function list(c, id, r, rowH, n, drawRow) {
    const s = ui.scroll(id, r.x, r.y, r.w, r.h, n * rowH); ui.liveScroll(id);
    ui.clip(c, r.x - 2, r.y, r.w + 4, r.h);
    const first = Math.max(0, Math.floor(s.y / rowH)), last = Math.min(n - 1, Math.ceil((s.y + r.h) / rowH));
    for (let i = first; i <= last; i++) drawRow(i, r.y + i * rowH - s.y);
    ui.unclip(c);
    if (s.max > 0) { const sh = Math.max(10, r.h * r.h / (n * rowH)); c.fillStyle = C.grey; c.fillRect(r.x + r.w + 1, r.y + (r.h - sh) * (s.y / s.max), 2, sh); }
  }
  function tabs(c, r, items, cur, onPick) {
    const tabW = Math.floor((r.w + 8) / items.length) - 2;
    const withIcon = items.every(([, , l]) => !l || tabW > 18 + tw(l) + 4);   // samma utseende på alla flikar
    items.forEach(([id, ic, label, dot], i) => {
      const x = r.x - 4 + i * (tabW + 2), on = id === cur;
      nine(c, on ? 'tab_on' : 'tab', x, r.y, tabW, 16, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, on ? C.gold : C.paper2, C.ink));
      if (label && withIcon) { icon(c, ic, x + 2, r.y); text(c, fit(label, tabW - 22), x + 19, r.y + 5, { color: C.ink }); }
      else if (label) text(c, fit(label, tabW - 4), x + (tabW >> 1), r.y + 5, { align: 'center', color: C.ink });   // smala flikar: bara texten
      else icon(c, ic, x + ((tabW - 16) >> 1), r.y);
      if (dot) { c.fillStyle = C.ink; c.fillRect(x + tabW - 6, r.y - 2, 7, 7); c.fillStyle = C.red; c.fillRect(x + tabW - 5, r.y - 1, 5, 5); }
      ui.hit(x, r.y, tabW, 16, () => onPick(id)); guide.mark('tab:' + id, x, r.y, tabW, 16);
    });
  }
  function panelBuild(c, r) {
    const all = ROOM_ORDER;
    // två kolumner: med tre blev korten för smala och beskrivningen rann ut under kortet (Carl 13 dec)
    const cols = r.w >= 200 ? 2 : 1, cw = Math.floor((r.w - (cols - 1) * 4) / cols), ch = 47;
    const rows = Math.ceil(all.length / cols);
    // guiden pekar på ett rum längre ner: rulla dit
    if (st.buildScrollTo) { const i0 = all.indexOf(st.buildScrollTo); st.buildScrollTo = null; if (i0 >= 0) { const sc = ui.scroll('build', r.x, r.y, r.w, r.h, rows * (ch + 4)); sc.y = Math.max(0, Math.min(sc.max, Math.floor(i0 / cols) * (ch + 4))); } }
    list(c, 'build', r, ch + 4, rows, (row, y) => {
      for (let k = 0; k < cols; k++) {
        const i = row * cols + k; if (i >= all.length) break;
        const type = all[i], def = ROOMS[type], x = r.x + k * (cw + 4);
        const exists = def.unique && has(type);
        nine(c, 'panel_note', x, y, cw, ch, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.note, '#b8774f'));
        icon(c, def.icon, x + 3, y + 3);
        text(c, fit(t(def.name), cw - 24, true), x + 21, y + 5, { big: true });
        const minCost = def.base + def.min[0] * def.min[1] * ECON.tilePrice;
        text(c, exists ? t('Finns redan') : t('från {0} kr', fmt(minCost)), x + 21, y + 16, { color: exists ? C.grey : (S.cash >= minCost ? C.green : C.red) });
        const dl = wrap(t(def.desc), cw - 8), nl = Math.floor((ch - 27) / 7);
        dl.slice(0, nl).forEach((l, k) => text(c, k === nl - 1 && dl.length > nl ? fit(l + ' ' + dl[nl], cw - 8) : l, x + 4, y + 26 + k * 7, { color: C.ink2 }));
        if (!exists) ui.hit(x, y, cw, ch, () => startBuild(type));
        if (!exists && y >= r.y && y + ch <= r.y + r.h) guide.mark('room:' + type, x, y, cw, ch);
      }
    });
  }
  function panelDecor(c, r) {
    const tab = st.tab || 'work';
    tabs(c, r, [['work', 'pencil', t('Arbete')], ['mach', 'factory', t('Maskiner')], ['fun', 'heart', t('Trivsel')]], tab, (id) => { st.tab = id; ui.resetScroll('decor'); });
    const keys = DECOR_ORDER.filter((k) => DECOR[k].tab === tab);
    const rowH = 24, lr = { x: r.x, y: r.y + 20, w: r.w, h: r.h - 20 };
    list(c, 'decor', lr, rowH, keys.length, (i, y) => {
      const k = keys[i], d = DECOR[k];
      const iapLock = d.iap && !owns(d.iap), lock = decorLock(d);
      const im = objImg(d.obj);
      if (im) { const sc = Math.min(1, 22 / im.height, 32 / im.width); c.drawImage(im, r.x, y + 1 + (22 - im.height * sc), Math.round(im.width * sc), Math.round(im.height * sc)); }
      text(c, t(d.name), r.x + 36, y + 3, { big: true, color: lock ? C.grey : C.ink });
      const where = d.room ? ' · ' + t(ROOMS[d.room].name) : '';
      text(c, fit(t(d.desc) + where, r.w - 110), r.x + 36, y + 13, { color: C.ink2 });
      if (lock) { icon(c, 'lock', r.x + r.w - 62, y + 3); text(c, lock, r.x + r.w - 44, y + 8, { color: C.grey }); return; }
      const label = iapLock ? '' : d.iap ? t('Gratis') : fmt(d.price) + ' kr';
      if (y >= lr.y && y + 20 <= lr.y + lr.h) guide.mark('decor:' + k, r.x + r.w - 62, y + 2, 60, 18);
      button(c, r.x + r.w - 62, y + 2, 60, 18, label, () => (iapLock ? G.openShop(d.iap, 'inred') : startDecor(k)), { color: iapLock ? 'blue' : 'green', icon: iapLock ? 'lock' : null, big: false });
    });
  }
  function panelStaff(c, r) {
    const roles = ROLE_ORDER;
    const role = st.tab && roles.includes(st.tab) ? st.tab : roles[0];
    // kort namn på varje flik och en röd prick där ett rum står utan personal (rapporten 17 dec)
    tabs(c, r, roles.map((ro) => [ro, ROLE_ICON[ro], t(ROLE_SHORT[ro] || ROLES[ro].name), roleMissing(ro)]), role, (id) => { st.tab = id; ui.resetScroll('staff'); });
    const R = ROLES[role];
    text(c, t(R.plural), r.x, r.y + 20, { big: true });
    const capS = R.room ? t('{0} av {1} platser', sim.roleCount(role), sim.roleCap(role)) : '';
    text(c, capS, r.x + r.w, r.y + 21, { align: 'right', color: sim.roleCount(role) >= sim.roleCap(role) && R.room ? C.red : C.ink2 });
    text(c, fit(t(R.desc), r.w), r.x, r.y + 31, { color: C.ink2 });
    const mine = S.staff.filter((p) => p.role === role);
    const cands = sim.candidates(role);
    if (G.recruitBoost() && !cands.some((q) => q.skill === 5)) { cands[cands.length - 1].skill = 5; cands[cands.length - 1].salary = ROLES[role].salary + ROLES[role].per * 4; }
    // köpraden först efter guiden, så att guiden inte får en ruta till att förklara
    const strip = tut.done ? 15 : 0;
    if (strip) iapStrip(c, r.x, r.y + 39, r.w, 'recruit', 'personal', t('Toppkandidater: alltid en sökande med fem stjärnor'));
    const lr = { x: r.x, y: r.y + 39 + strip, w: r.w, h: r.h - 39 - strip };
    if (R.room && !has(R.room)) { para(c, t('Bygg först: {0}', t(ROOMS[R.room].name)), lr.x, lr.y + 4, lr.w, { big: true, color: C.red }); button(c, lr.x, lr.y + 24, 130, 20, t('Bygg'), () => startBuild(R.room), { color: 'green', icon: 'hammer' }); return; }
    const rows = [...cands.map((q) => ({ cand: q })), ...(mine.length ? [{ head: t('Anställda ({0})', mine.length) }] : []), ...mine.map((p) => ({ staff: p }))];
    list(c, 'staff', lr, 30, rows.length, (i, y) => {
      const row = rows[i];
      if (row.head) {
        text(c, row.head, r.x, y + 16, { big: true, color: C.ink2 });
        const g = sim.groupCourse(role);
        if (g) button(c, r.x + r.w - 132, y + 6, 130, 20, t('Gruppkurs: {0} personer', g.who.length), () => {
          const res = sim.sendGroup(role);
          if (res === 'cash') { play('fel'); noMoney(); } else if (res === 'ok') { toast(t('{0} går kurs i två dagar och kommer tillbaka med en stjärna till var.', g.who.length), 3.2); G.persist(); }
        }, { color: 'blue', big: false, disabled: S.cash < g.cost, sub: fmt(g.cost) + ' kr', sound: false });
        return;
      }
      const p = row.cand || row.staff, tr = TRAITS.find((q) => q.id === p.trait);
      const im = charImg(p.sprite);
      if (im) c.drawImage(im, 0, 0, 24, 30, r.x - 2, y, 24, 30);
      else { c.fillStyle = C.ink; c.fillRect(r.x + 4, y + 4, 12, 24); c.fillStyle = '#f6c9a3'; c.fillRect(r.x + 5, y + 5, 10, 9); }
      text(c, p.name, r.x + 24, y + 5, { big: true });
      stars(c, r.x + 24 + tw(p.name, true) + 4, y + 2, p.skill, 5, 9);
      text(c, fit(`${t(tr.name)} – ${t(tr.desc)} · ${fmt(p.salary)} kr/${t('mån')}`, r.w - (row.staff ? 160 : 100)), r.x + 24, y + 16, { color: C.ink2 });
      if (row.cand) {
        const cost = sim.hireCost(p);
        const full = R.room && sim.roleCount(role) >= sim.roleCap(role);
        if (i === 0 && y + 24 <= lr.y + lr.h) guide.mark('hire', r.x + r.w - 72, y + 4, 70, 20);
        // fullt: knappen anställer inte, den leder till Inred (rapporten 21 dec, m21)
        if (full) button(c, r.x + r.w - 72, y + 4, 70, 20, t('Fullt'), () => { openPanel('decor', role === 'worker' ? 'mach' : 'work'); toast(t('Köp en arbetsplats först, sedan kan du anställa.')); }, { color: 'yellow', sub: t('Till Inred'), big: false });
        else button(c, r.x + r.w - 72, y + 4, 70, 20, t('Anställ'), () => {
          const res = sim.hire(p);
          if (res === 'cash') { play('fel'); noMoney(); }
          else if (res === 'ok') { toast(t('{0} är anställd!', p.name.split(' ')[0])); G.persist(); }
        }, { color: 'green', disabled: S.cash < cost, sub: fmt(cost) + ' kr', big: false, sound: false });
        if (full) text(c, role === 'worker' ? t('Köp fler maskiner i Inred') : t('Köp fler arbetsplatser i Inred'), r.x + 24, y + 25, { color: C.red });
      } else {
        button(c, r.x + r.w - 46, y + 4, 44, 20, t('Avsked'), () => askFire(p), { color: 'red', big: false });
        if (p.away > 0) text(c, t('På kurs: {0} dagar kvar', p.away), r.x + r.w - 50, y + 10, { align: 'right', color: C.blue });
        else courseBtn(c, p, r.x + r.w - 104, y + 4, 56, 20);
      }
    });
  }
  // kursknappen: +1 stjärna för två löner och två dagars frånvaro (rapporten 17 dec, s8)
  function courseBtn(c, p, x, y, w0, h0, after = null) {
    const max = p.skill >= 5, cost = sim.courseCost(p);
    const two = h0 >= 20;
    button(c, x, y, w0, h0, max ? t('Max') : two ? t('Kurs') : t('Kurs {0} kr', fmt(cost)), () => {
      const res = sim.sendCourse(p);
      if (res === 'cash') { play('fel'); noMoney(); return; }
      if (res === 'ok') { toast(t('{0} går en kurs i två dagar och kommer tillbaka med en stjärna till.', p.name.split(' ')[0]), 3.2); G.persist(); after?.(); }
    }, { color: 'blue', big: false, disabled: max || p.away > 0 || S.cash < cost, sub: max || !two ? null : fmt(cost) + ' kr', sound: false });
  }
  // köpet där det gör nytta (rapporten 17 dec, p5): en rad med pris, eller «Köpt ✓»
  function iapStrip(c, x, y, w0, k, from, label) {
    const own = owns(k);
    c.fillStyle = own ? '#d8f3c0' : '#ffe9a0'; c.fillRect(x - 2, y, w0 + 4, 14);
    icon(c, k === 'research' ? 'flask' : 'people', x - 1, y - 1);
    text(c, fit(label, w0 - 80), x + 17, y + 4, { color: C.ink });
    if (own) text(c, t('Köpt ✓'), x + w0, y + 4, { align: 'right', color: C.green });
    else button(c, x + w0 - 62, y + 1, 62, 12, priceText(k), () => G.openShop(k, from), { color: 'green', big: false });
  }
  function panelResearch(c, r) {
    if (!has('lab')) { para(c, t('Bygg ett forskningslabb och anställ forskare. De tar fram nya delar, material, delbyten (som dockhuvuden på hjältar) och ritningarna till tidens stora klassiker.'), r.x, r.y + 4, r.w, { big: true }); button(c, r.x, r.y + 54, 140, 20, t('Bygg labbet'), () => startBuild('lab'), { color: 'green', icon: 'hammer' }); return; }
    const av = sim.availableResearch();
    // klassikerna först (tidsandan), sedan det nyaste
    const order = (n) => (n.kind === 'classic' ? 0 : n.kind === 'mix' ? 1 : 2);
    const ids = av.slice().sort((a, b) => order(a) - order(b) || b.y - a.y || a.fp - b.fp);
    const rate = sim.researchRate();
    text(c, t('{0} färdiga · labbet: {1} poäng/tim', S.research.done.length, Math.round(rate * 60)), r.x, r.y + 2, { color: C.ink2 });
    const strip = tut.done ? 15 : 0;
    if (strip) iapStrip(c, r.x, r.y + 11, r.w, 'research', 'forska', t('Forskningsbidraget: labbet forskar 50 % snabbare'));
    const lr = { x: r.x, y: r.y + 11 + strip, w: r.w, h: r.h - 11 - strip };
    list(c, 'research', lr, 26, Math.max(1, ids.length), (i, y) => {
      const n = ids[i];
      if (!n) { text(c, t('Allt är forskat i år. Nya saker kommer nästa år!'), r.x, y + 8, { color: C.ink2 }); return; }
      const cur = S.research.cur === n.id;
      if (cur) { c.fillStyle = '#fff3a8'; c.fillRect(r.x - 2, y, r.w + 4, 24); }
      const hot = n.kind === 'classic' && S.year >= n.y && S.year < n.y + 3;
      icon(c, n.kind === 'classic' ? 'sparkle' : n.kind === 'mix' ? 'idea' : n.kind === 'mach' ? 'factory' : n.kind === 'mkt' ? 'megaphone' : 'flask', r.x, y + 3);
      text(c, fit(t(n.name), r.w - 96, true), r.x + 18, y + 3, { big: true, color: hot ? '#a8323a' : C.ink });
      text(c, fit((hot ? t('TIDSANDAN NU! ') : '') + t(n.desc || ''), r.w - 96), r.x + 18, y + 14, { color: C.ink2 });
      if (cur) { bar(c, r.x + r.w - 72, y + 6, 70, S.research.pts / n.fp, C.green2, 7); text(c, `${Math.floor(S.research.pts)}/${n.fp}`, r.x + r.w - 37, y + 16, { align: 'center', color: C.ink2 }); }
      else button(c, r.x + r.w - 72, y + 3, 70, 18, t('Forska'), () => { sim.setResearch(n.id); G.persist(); }, { color: 'blue', big: false, sub: `${n.fp} p` });
    });
  }
  // Leksaker: projekten, sortimentet, museet och nyheterna
  // rivalchefens porträtt: huvudet ur figurbilden i en ram (rivals.js, rapporten 21 dec s26)
  function drawFace(c, sprite, x, y, s = 1, bg = '#d8f0ff') {
    const im = charImg(sprite), sz = 16 * s + 4;
    box(c, x, y, sz, sz, bg, C.ink);
    if (im) c.drawImage(im, 4, 1, 16, 16, x + 2, y + 2, 16 * s, 16 * s);
    return sz;
  }
  function panelRivals(c, r, lr) {
    const act = RIVALS.filter((R) => R.from <= S.year + 10);
    const pa = S.partner && RIVALS.find((R) => R.id === S.partner.id);
    text(c, pa ? t('{0} äger en fjärdedel av ditt företag.', pa.name) : t('Rivalerna och deras chefer. Deras stora lanseringar syns i Nyheter.'), lr.x, lr.y + 4, { color: pa ? '#a8323a' : C.ink2 });
    const lr2 = { x: lr.x, y: lr.y + 14, w: lr.w, h: lr.h - 14 };
    list(c, 'toys', lr2, 46, act.length, (i, y) => {
      const R = act[i], b = sim.riv.boss(R.id), on = R.from <= S.year;
      nine(c, 'panel_box', r.x, y, r.w, 44, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, on ? C.paper : C.paper2, C.ink));
      if (b) drawFace(c, b.sprite, r.x + 4, y + 4, 2, on ? (sim.riv.boost(R) ? '#ffd0c8' : '#d8f0ff') : '#ddd');
      text(c, R.name, r.x + 46, y + 4, { big: true, color: on ? C.ink : C.grey });
      text(c, fit(b ? t('Chef: {0} · «{1}»', b.boss, t(b.says)) : '', r.w - 52), r.x + 46, y + 16, { color: C.ink2 });
      const last = S.rivalToys.find((x) => x.rival === R.name);
      const s2 = !on ? t('Startar {0}', R.from) : last ? t('Senast: «{0}» {1}/10 ({2} {3})', last.name, last.score.toFixed(1), t(sim.monthName(last.m)).slice(0, 3), last.y) : t('Inget nytt än');
      text(c, fit(s2, r.w - 52), r.x + 46, y + 27, { color: on ? C.ink : C.grey });
      if (sim.riv.boost(R)) text(c, t('Slår tillbaka!'), r.x + r.w - 4, y + 4, { align: 'right', color: C.red });
    });
  }
  // exporten: fyra marknader med egen smak och egna rivaler (export.js, rapporten 21 dec s25)
  function panelExport(c, r, lr) {
    const m = S.lastMonth;
    text(c, m?.expN ? t('Förra månaden: {0} st utomlands, +{1} kr (frakten tar 15 %)', fmt(m.expN), fmt(m.expKr)) : t('Sälj dina leksaker utomlands. Frakten tar 15 % av priset.'), lr.x, lr.y + 4, { color: C.ink2 });
    const lr2 = { x: lr.x, y: lr.y + 14, w: lr.w, h: lr.h - 14 };
    list(c, 'toys', lr2, 44, MARKETS.length, (i, y) => {
      const M = MARKETS[i], open = sim.exp.open(M.id), ready = sim.exp.ready(M);
      nine(c, open ? 'panel_note' : 'panel_box', r.x, y, r.w, 42, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, open ? C.note : C.paper, C.ink));
      icon(c, 'truck', r.x + 4, y + 4);
      text(c, `${t(M.name)} · ${M.y}`, r.x + 24, y + 4, { big: true, color: ready ? C.ink : C.grey });
      text(c, fit(t('Gillar {0}', t(M.what)) + (M.min ? ' · ' + t('betyg {0}+', M.min) : ''), r.w - 140), r.x + 24, y + 16, { color: C.ink2 });
      text(c, fit(t('Rivaler: {0}', M.rivals.join(', ')), r.w - 140), r.x + 24, y + 26, { color: C.ink2 });
      const bx = r.x + r.w - 104;
      if (open) text(c, t('Öppet'), bx + 100, y + 16, { big: true, align: 'right', color: C.green });
      else if (!ready) text(c, t('Öppnar {0}', M.y), bx + 100, y + 16, { align: 'right', color: C.grey });
      else button(c, bx, y + 10, 100, 22, t('Öppna'), () => { const res = sim.exp.buy(M); if (res) toast(res, 2.5); G.persist(); }, { color: S.cash >= M.cost ? 'green' : 'yellow', sub: fmt(M.cost) + ' kr', big: false });
    });
  }
  function panelToys(c, r) {
    const tab = st.tab || (S.projects.length ? 'projects' : 'shop');
    tabs(c, r, [['projects', 'pencil', t('Projekt')], ['shop', 'box', t('I butik')], ['export', 'truck', t('Export')], ['rivals', 'people', t('Rivaler')], ['museum', 'museum', t('Museum')], ['news', 'news', t('Nyheter')]], tab, (id) => { st.tab = id; ui.resetScroll('toys'); });
    const lr = { x: r.x, y: r.y + 20, w: r.w, h: r.h - 20 };
    if (tab === 'export') { panelExport(c, r, lr); return; }
    if (tab === 'rivals') { panelRivals(c, r, lr); return; }
    if (tab === 'projects') {
      if (!S.projects.length) { para(c, t('Inga leksaker i arbete. Tryck på Designa!'), lr.x, lr.y + 4, lr.w, { big: true }); button(c, lr.x, lr.y + 22, 120, 20, t('Designa'), () => openDesigner(), { color: 'green', icon: 'pencil' }); return; }
      list(c, 'toys', lr, 44, S.projects.length, (i, y) => {
        const pr = S.projects[i];
        nine(c, 'panel_note', r.x, y, r.w, 42, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.note, '#b8774f'));
        drawToy(c, pr.d, r.x + 20, y + 40, 0.5);
        text(c, pr.d.name, r.x + 40, y + 4, { big: true });
        text(c, t(STAGE[pr.stage]) + ' · ' + t(LINES[pr.d.line].name), r.x + 40, y + 15, { color: pr.stage === 'ready' ? C.green : C.ink2 });
        if (pr.stage !== 'ready') { bar(c, r.x + 40, y + 26, r.w - 130, sim.projectProgress(pr), C.green2, 6); text(c, stageHelp(pr), r.x + 40, y + 34, { color: C.ink2 }); }
        if (pr.stage === 'ready' && y >= lr.y && y + 32 <= lr.y + lr.h) guide.mark('toys:launch', r.x + r.w - 84, y + 10, 80, 22);
        if (pr.stage === 'ready') button(c, r.x + r.w - 84, y + 10, 80, 22, t('Lansera!'), () => openLaunch(pr), { color: 'green', icon: 'sparkle' });
        else button(c, r.x + r.w - 84, y + 10, 80, 18, t('Avbryt'), () => { sim.cancelProject(pr); G.persist(); }, { color: 'red', big: false, sound: 'riv' });
      });
      return;
    }
    if (tab === 'shop') {
      // det som missas överst (rapporten 17 dec)
      const act = S.products.filter((p) => p.active || p.stock > 0).sort((a, b) => (b.active ? b.missed || 0 : 0) - (a.active ? a.missed || 0 : 0));
      if (!act.length) { para(c, t('Inga leksaker i butikerna än.'), lr.x, lr.y + 4, lr.w, { big: true }); return; }
      text(c, t('Lager {0} av {1}', fmt(sim.stockTotal()), fmt(sim.stockCap())), r.x + r.w, r.y + 21 - 2, { align: 'right', color: C.ink2 });
      const ns = nextStep(), sh = ns.warn ? ns : null;
      let top0 = 8;
      if (sh) {
        nine(c, 'btn_red', lr.x, lr.y + 8, lr.w, 16);
        text(c, fit(sh.txt, lr.w - 20), lr.x + 6, lr.y + 13, { color: C.white, shadow: '#00000055' });
        text(c, '>', lr.x + lr.w - 9, lr.y + 13, { color: C.white });
        ui.hit(lr.x, lr.y + 8, lr.w, 16, sh.go);
        top0 = 27;
      }
      const lr2 = { x: lr.x, y: lr.y + top0, w: lr.w, h: lr.h - top0 };
      list(c, 'toys', lr2, 46, act.length, (i, y) => {
        const p = act[i];
        nine(c, 'panel_box', r.x, y, r.w, 44, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
        drawToy(c, p.d, r.x + 20, y + 42, 0.5);
        const nm = p.series ? `${p.name} · ${t('del {0}', p.part || 1)}` : p.name;
        text(c, fit(nm, r.w - 150, true), r.x + 40, y + 4, { big: true });
        text(c, `${p.score.toFixed(1)}/10`, r.x + r.w - 110, y + 4, { big: true, color: p.score >= 7 ? C.green : p.score < 5 ? C.red : C.ink });
        if (p.hit) icon(c, 'sparkle', r.x + r.w - 128, y + 1);
        text(c, t('Pris {0} kr · lager {1} · sålt {2}', p.price, fmt(p.stock), fmt(p.sold)), r.x + 40, y + 15, { color: C.ink2 });
        const dem = sim.demandOf(p);
        text(c, p.active ? t('Efterfrågan nu ca {0}/mån', fmt(dem)) + (p.missed > 0 ? ' · ' + t('missade {0}!', fmt(p.missed)) : '') : t('Utgången – säljs ut'), r.x + 40, y + 24, { color: p.missed > 0 ? C.red : C.ink2 });
        if (p.active && !sim.canMake(p)) text(c, t('Saknar {0}!', t(sim.machineFor(p.need))), r.x + 40, y + 33, { color: C.red });
        if (p.active) button(c, r.x + r.w - 80, y + 24, 76, 16, p.make ? t('Tillverkas') : t('Pausad'), () => { p.make = !p.make; G.persist(); }, { color: p.make ? 'green' : 'yellow', big: false });
      });
      return;
    }
    if (tab === 'museum') {
      const all = S.products.slice().reverse();
      if (!all.length) { para(c, t('Här samlas alla leksaker du har släppt.'), lr.x, lr.y + 4, lr.w, { big: true }); return; }
      const cols = Math.max(3, Math.floor(r.w / 64)), cw = Math.floor(r.w / cols);
      list(c, 'toys', lr, 70, Math.ceil(all.length / cols), (row, y) => {
        for (let k = 0; k < cols; k++) {
          const p = all[row * cols + k]; if (!p) break;
          const x = r.x + k * cw;
          drawToy(c, p.d, x + cw / 2, y + 48, 0.75);
          if (p.hit) icon(c, 'sparkle', x + cw - 16, y);
          if (S.xmasYears.length && p.name === S.lastMonth?.xmas?.name) icon(c, 'xmas', x, y);
          text(c, fit(p.name, cw - 4), x + cw / 2, y + 52, { align: 'center' });
          text(c, `${p.year} · ${p.score.toFixed(1)}`, x + cw / 2, y + 61, { align: 'center', color: C.ink2 });
        }
      });
      return;
    }
    // nyheter
    const news = S.log?.length ? S.log : S.news;
    st.unread = 0;
    if (!news.length) { para(c, t('Inga nyheter än.'), lr.x, lr.y + 4, lr.w, { big: true }); return; }
    const trends = trendsIn(S.year).map((x0) => t(x0.name)).join(', ');
    text(c, fit(t('Trender {0}: {1}', S.year, trends || '–'), r.w), r.x, lr.y, { color: '#a8323a' });
    list(c, 'toys', { ...lr, y: lr.y + 10, h: lr.h - 10 }, 22, news.length, (i, y) => {
      const n = news[i], fb = n.rv && sim.riv.boss(n.rv), fx = fb ? 22 : 0;
      text(c, `${t(sim.monthName(n.m)).slice(0, 3)} ${n.y}`, r.x, y + 2, { color: C.ink2 });
      if (fb) drawFace(c, fb.sprite, r.x + 44, y, 1);
      const lines = wrap(n.text, r.w - 50 - fx).slice(0, 2);
      lines.forEach((l, k) => text(c, l, r.x + 46 + fx, y + 2 + k * 9, { color: n.kind === 'good' ? C.green : n.kind === 'bad' ? C.red : n.kind === 'warn' ? '#a8323a' : C.ink }));
    });
  }
  function stageHelp(pr) {
    if (pr.stage === 'design') return !hasRole('designer') ? t('Anställ en designer!') : t('Designerna ritar');
    if (pr.stage === 'proto') return !has('proto') ? t('Bygg en prototypverkstad!') : !hasRole('builder') ? t('Anställ en prototypbyggare!') : t('Byggarna arbetar');
    if (pr.stage === 'test') return !hasRole('tester') ? t('Anställ en testledare!') : t('{0} av {1} barn har testat', Math.floor(pr.tp), pr.tNeed);
    return '';
  }
  function panelGoals(c, r) {
    para(c, t(L.intro), r.x, r.y + 2, r.w, { color: C.ink2 });
    let y = r.y + 34;
    L.goals.forEach((g, i) => {
      const v = sim.goalValue(g), done = S.stars[i];
      icon(c, done ? 'star' : 'star_empty', r.x, y);
      text(c, t(GOAL_TEXT[g.t], fmt(g.n)), r.x + 20, y + 2, { big: true, color: done ? C.green : C.ink });
      bar(c, r.x + 20, y + 11, Math.min(160, r.w - 80), Math.min(1, v / g.n), done ? C.green2 : C.gold, 6);
      text(c, `${fmt(Math.min(v, g.n))} / ${fmt(g.n)}`, r.x + 24 + Math.min(160, r.w - 80), y + 11, { color: C.ink2 });
      y += 24;
    });
    { const k = LEVELS.findIndex((q) => q.open?.lv === S.level); if (k > 0) text(c, G.levelOpen(k) ? t('Nästa tomt är öppen: {0}', t(LEVELS[k].name)) : t('{0} stjärnor öppnar: {1}', LEVELS[k].open.n, t(LEVELS[k].name)), r.x, y + 2, { color: C.ink2 }); }
    text(c, t('Släppta {0} · sålda {1} · tidsandeträffar {2} · julklappar {3}', S.stats.released, fmt(S.stats.sold), S.stats.hits, S.stats.xmas), r.x, y + 12, { color: C.ink2 });
    if (sim.nextMile()) text(c, t('Nästa milstolpe: {0} sålda leksaker', fmt(sim.nextMile())), r.x + 118, r.y + r.h - 13, { color: C.ink2 });
    button(c, r.x, r.y + r.h - 20, 110, 20, t('Alla tomter'), () => G.goto('map'), { color: 'blue', icon: 'trophy' });
  }

  // händelsekortens rad under knappen: «-1400 kr · forskning fortare» översätts del för del (beloppen är inte nycklar)
  const subText = (s0) => (t(s0) !== s0 ? t(s0) : s0.split(' · ').map((x) => { const m = x.match(/^([+-]?[\d\s]+ kr)( nu)?$/); return m ? m[1] + (m[2] ? ' ' + t('nu') : '') : t(x); }).join(' · '));

  // ---- lanseringen: reklam, pris och betyget ----
  function drawLaunch(c) {
    const L1 = st.launch, pr = L1.pr, d = pr.d, W = ui.W, H = ui.H;
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - 20, 400), ph = H - 30, px = (W - pw) >> 1, py = 20;
    const r = paperPanel(c, px, py, pw, ph, t('Lansera «{0}»', d.name), () => { st.launch = null; });
    // vänster: leksaken bredvid förpackningen och vad förpackningen ger (rapporten 17 dec: «Papperspåsen … visar
    // bara en röd stämpel, så spelaren ser en låda med ett minustecken»)
    const lw = 130;
    c.fillStyle = '#f6ecd6'; c.fillRect(r.x, r.y, lw - 4, 66);
    drawToy(c, d, r.x + 32, r.y + 62, 0.75);
    drawPack(c, d, r.x + 62, r.y + 2, 60, 62);
    // licensen gäller för den här typen: en stämpel på bilden (rapporten 21 dec, s23)
    const la = sim.lic.active(), ld = la && sim.lic.def(la.id);
    if (ld && ld.line === d.line) {
      const lt = fit(t('Licens: {0}', t(ld.name)), lw - 22);
      box(c, r.x + 1, r.y + 1, tw(lt) + 18, 12, '#d8f0ff', C.ink);
      icon(c, 'star', r.x + 3, r.y + 2, 10);
      text(c, lt, r.x + 15, r.y + 5, { color: C.ink });
    }
    const PK =PACKS.find((x0) => x0.id === d.parts.pack) || PACKS[1];
    const pkLines = wrap(`${t(PK.name)}: ${packText(PK)}`, lw - 6).slice(0, 2);
    pkLines.forEach((l, i) => text(c, l, r.x, r.y + 70 + i * 8, { color: C.ink2 }));
    const q = sim.quality(pr), sc = rating(d, S, q).score;
    const exact = pr.tested;
    // texterna hålls inom vänsterspalten (engelskan är längre och rann in i priset)
    const head = exact ? t('Barnpanelen: {0}/10', sc.toFixed(1)) : t('Väntat betyg ca {0}', Math.round(sc));
    const headBig = tw(head, true) <= lw - 4;
    text(c, headBig ? head : fit(head, lw - 4), r.x + lw / 2, r.y + 90, { big: headBig, align: 'center', color: sc >= 7 ? C.green : sc < 5 ? C.red : C.ink });
    const hint = exact ? [] : wrap(t('(ett lekrum ger exakt betyg)'), lw - 4).slice(0, 2);
    hint.forEach((l, i) => text(c, l, r.x + lw / 2, r.y + 100 + i * 8, { align: 'center', color: C.ink2 }));
    const ay = r.y + 102 + hint.length * 8;
    const ap = appeal(d, S.year);
    AUD.forEach((a, i) => { icon(c, a.icon || 'aud_' + a.id, r.x + 2, ay + i * 14); stars(c, r.x + 20, ay + 2 + i * 14, appealStars(ap[i]), 5, 9); });
    // höger: reklam och pris
    const rx = r.x + lw + 6, rw = r.w - lw - 6;
    text(c, t('Reklam'), rx, r.y + 2, { big: true });
    // större reklamrader med vad reklamen ger (rapporten 17 dec: 20 pt höga, inget om effekten)
    const avail = MARKETING.filter((m) => sim.marketingOk(m));
    const rowH = Math.max(12, Math.min(19, Math.floor((r.h - 13 - 24 - 50) / avail.length)));
    avail.forEach((m, i) => {
      const y = r.y + 13 + i * rowH, on = L1.mkt === i, cost = sim.mktCost(m), h0 = rowH - 2;
      c.fillStyle = on ? C.gold : C.paper2; c.fillRect(rx, y, rw, h0); c.fillStyle = C.ink; c.fillRect(rx, y + h0, rw, 1);
      if (on) { c.fillStyle = C.ink; c.fillRect(rx, y, 2, h0); }
      const eff = m.boost ? t('+{0} % efterfrågan', Math.round(m.boost * sim.marketerBoost() * 100)) : t('ingen extra efterfrågan');
      if (rowH >= 16) {
        text(c, t(m.name), rx + 5, y + 3, { color: C.ink });
        text(c, eff, rx + 5, y + 10, { color: m.boost ? C.green : C.ink2 });
        text(c, cost ? fmt(cost) + ' kr' : '', rx + rw - 4, y + ((h0 - 5) >> 1), { align: 'right', big: false, color: S.cash >= cost ? C.ink : C.red });
      } else {
        text(c, t(m.name), rx + 5, y + 3, { color: C.ink });
        text(c, (cost ? fmt(cost) + ' kr · ' : '') + eff, rx + rw - 4, y + 3, { align: 'right', color: S.cash >= cost ? C.ink2 : C.red });
      }
      ui.hit(rx, y, rw, h0, () => { L1.mkt = i; play('tap'); });
    });
    let y = r.y + 16 + avail.length * rowH;
    const cost = unitCost(d, S.year), fair = fairPrice(d, S.year);
    text(c, t('Pris till butikerna'), rx, y, { big: true });
    button(c, rx + rw - 96, y - 3, 22, 16, '-', () => { L1.price = nicePrice(Math.max(cost + 1, L1.price * 0.9)); }, { color: 'yellow' });
    text(c, fmt(L1.price) + ' kr', rx + rw - 48, y + 1, { big: true, align: 'center' });
    button(c, rx + rw - 22, y - 3, 22, 16, '+', () => { L1.price = nicePrice(L1.price * 1.1 + 1); }, { color: 'yellow' });
    y += 15;
    const pk = L1.price / fair;
    text(c, t('Tillverkning {0} kr/st · rimligt pris {1} kr', cost, fair), rx, y, { color: C.ink2 }); y += 9;
    text(c, pk > 1.25 ? t('Dyrt – färre köper') : pk < 0.85 ? t('Billigt – många köper, liten vinst') : t('Lagom pris'), rx, y, { color: pk > 1.25 ? C.red : pk < 0.85 ? '#a8323a' : C.green }); y += 11;
    const hit = sim.CLASSIC && S.year && (() => { for (const cl of CLASSICS) if (cl.line === d.line && S.year >= cl.y && S.year < cl.y + 3 && !S.hits.includes(cl.id)) { const m = cl.match({ ...d, tagsAll: [] }); if (m >= 0.66) return cl; } return null; })();
    if (hit) { icon(c, 'sparkle', rx, y - 3); text(c, t('Tidsandan! Barnen drömmer om just detta.'), rx + 18, y + 1, { color: '#a8323a' }); y += 12; }
    if (!sim.canMake({ need: (MATERIALS.find((m0) => m0.id === d.parts.mat) || MATERIALS[0]).need })) { text(c, t('Fabriken saknar maskin för materialet!'), rx, y, { color: C.red }); y += 10; }
    const m = avail[L1.mkt] || avail[0], mc = sim.mktCost(m);
    // serie: ny leksak eller nästa del i en serie som har sålt (rapporten 17 dec, s5). Ett tryck byter.
    const cands = sim.seriesCands(d.line), cur = L1.seq ? cands[L1.seq - 1] : null;
    if (cands.length) {
      const sw = rw - 126, sy = r.y + r.h - 24;
      button(c, rx, sy, sw, 24, '', () => { L1.seq = (L1.seq + 1) % (cands.length + 1); play('tap'); }, { color: cur ? 'blue' : 'yellow', sound: false });
      const root = cur && (S.products.find((p) => p.id === cur.series) || cur);
      // knappen säger vad den gör, utan «…» (rapporten 21 dec, u25)
      const nextC = cands[L1.seq] || null, nextPart = nextC ? sim.seriesPart(nextC) : 0;
      icon(c, 'teddy', rx + 3, sy + 4, 16);
      text(c, fit(cur ? t('Del {0} i serien «{1}»', sim.seriesPart(cur), root.name) : t('Ny leksak eller serie?'), sw - 26), rx + 21, sy + 6, { color: cur ? C.white : C.ink });
      const sub = cur ? t('+{0} % fans · tryck: byt', Math.round(sim.seriesFans(cur) * 100)) : t('Tryck: gör den till del {0}', nextPart || 2);
      text(c, fit(sub, sw - 26), rx + 21, sy + 14, { color: cur ? '#cfe8ff' : C.ink2 });
      guide.mark('launch:series', rx, sy, sw, 24);
    }
    guide.mark('launch:go', rx + rw - 120, r.y + r.h - 24, 120, 24);
    button(c, rx + rw - 120, r.y + r.h - 24, 120, 24, t('Lansera!'), () => {
      const res = sim.launch(pr, m.id, L1.price, cur ? cur.id : null);
      if (res === 'cash') { play('fel'); noMoney(); return; }
      st.launch = null; play('star'); G.persist();
      celebrate(S.products[S.products.length - 1]);
    }, { color: 'green', icon: 'sparkle', disabled: S.cash < mc });
  }

  // vad förpackningen gör, i en mening: de som gillar den mest och det den syns med
  const PACK_DO = { pk_bag: 'Påsen döljer leksaken.', pk_box: 'Bild på leksaken utanpå.', pk_window: 'Leksaken syns genom plasten.', pk_blister: 'Leksaken syns och hänger på kroken.', pk_collector: 'Samlare vill ha hela lådan.', pk_eco: 'Föräldrar gillar miljön.', pk_surprise: 'Barnen vill öppna flera.' };
  function packText(pk) {
    const best = Math.max(...pk.a), who = AUD.filter((a0, i) => pk.a[i] === best && best >= 2).map((a0) => t(a0.name));
    return t(PACK_DO[pk.id] || '') + (who.length ? ' ' + t('Gillas mest av {0}.', who.join(', ')) : '');
  }

  // ---- lanseringen firas (rapporten 17 dec: «spelets stora ögonblick, saknar rörelse») ----
  // Konfetti, LANSERAD! och leksaken i stor bild i 1,5 s, sedan raderna med de första beställningarna.
  const SHOPS = ['Varuhuset Nord', 'Leksakslådan', 'Stadens leksaksaffär', 'Barnens hörna', 'Kvarterets bod', 'Järnvägsbazaren', 'Hamnens varuhus'];
  function celebrate(prod) {
    if (!prod) return;
    const dem = Math.max(30, sim.demandOf(prod));
    const k0 = prod.id % SHOPS.length;
    const orders = [0.45, 0.33, 0.22].map((f, i) => ({ shop: SHOPS[(k0 + i * 2) % SHOPS.length], n: Math.max(5, Math.round(dem * f / 5) * 5) }));
    st.celebrate = { prod, t: 0, orders, paused: sim.paused };
    sim.paused = true;   // tiden står still medan det firas
    try { play('fanfare'); } catch { /* inget ljud */ }
  }
  game.celebrate = (p) => celebrate(p);
  // ---- dela din leksak (rapporten 17 dec, s7): ett kort med leksaken i förpackningen och App Store-länken ----
  function shareCard(prod) {
    const S0 = 4, cw = 200, ch = 150, cv = document.createElement('canvas');
    cv.width = cw * S0; cv.height = ch * S0;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(S0, S0);
    g.fillStyle = '#2b1d2e'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#f4ecd8'; g.fillRect(2, 2, cw - 4, ch - 4);
    g.fillStyle = '#e6d6b4'; for (let y = 6; y < ch - 4; y += 6) g.fillRect(4, y, cw - 8, 1);
    text(g, 'TOY TYCOON', cw >> 1, 7, { big: true, align: 'center', color: '#a8323a' });
    g.fillStyle = 'rgba(255,233,160,0.6)'; g.beginPath(); g.arc(60, 82, 40, 0, Math.PI * 2); g.fill();
    drawToy(g, prod.d, 60, 118, 1);
    drawPack(g, prod.d, 112, 34, 72, 84);
    text(g, fit(prod.name, cw - 12, true), cw >> 1, 124, { big: true, align: 'center', color: C.ink });
    text(g, t('Lanserad {0} · {1}/10', `${sim.monthName(prod.month)} ${prod.year}`, prod.score.toFixed(1)), cw >> 1, 136, { align: 'center', color: C.ink2 });
    return cv;
  }
  async function shareToy(prod) {
    const url = `https://apps.apple.com/app/id${APP_STORE_ID}`;
    const msg = t('Jag har gjort «{0}» i Toy Tycoon!', prod.name);
    try {
      const blob = await new Promise((res) => shareCard(prod).toBlob(res, 'image/png'));
      const file = blob && new File([blob], 'toy-tycoon.png', { type: 'image/png' });
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: msg + ' ' + url, title: 'Toy Tycoon' });
        G.st8('dela_leksak'); return;
      }
    } catch (e) { if (/abort|cancel/i.test(String(e?.name || e?.message || e))) return; }
    const res = await window.flerspel8?.dela({ id: APP_STORE_ID, titel: 'Toy Tycoon', text: msg });
    if (res === 'delad') G.st8('dela_leksak');
    else if (res === 'kopierad') { G.st8('dela_leksak'); toast(t('Länken till App Store är kopierad')); }
  }
  game.shareCard = shareCard;
  function drawCelebrate(c, dt) {
    const E = st.celebrate, W = ui.W, H = ui.H;
    E.t += dt;
    const done = E.t > 1.5 + E.orders.length * 0.45;
    const close = () => { sim.paused = E.paused; st.celebrate = null; };
    ui.block(0, 0, W, H, () => { if (E.t > 1.2) close(); });
    c.fillStyle = 'rgba(29,21,32,0.65)'; c.fillRect(0, 0, W, H);
    // konfetti som regnar
    for (let i = 0; i < 60; i++) {
      const sx = (i * 73) % W, sp = 30 + (i * 37) % 40, y = ((E.t * sp + (i * 53) % H) % (H + 10)) - 10, x = sx + Math.round(Math.sin(E.t * 3 + i) * 4);
      c.fillStyle = ['#ffd95c', '#d9493d', '#5fa8e0', '#6cc05a', '#f29bb5'][i % 5]; c.fillRect(Math.round(x), Math.round(y), 2 + (i % 2), 2);
    }
    // LANSERAD! hoppar in
    const pop = Math.min(1, E.t / 0.25), sc = pop < 1 ? 0.6 + pop * 0.5 : 1 + Math.max(0, 0.1 - (E.t - 0.25)) ;
    const title = t('LANSERAD!');
    const tx = W >> 1, ty = 22;
    const tw0 = tw(title, true) + 24;
    chalkPanel(c, tx - (tw0 >> 1), ty - 6, tw0, 20);
    text(c, title, tx, ty, { big: true, align: 'center', color: C.gold });
    // träffade leksaken tidsandan blir det en tidningsrubrik under
    const hc = E.prod.hit && CLASSIC[E.prod.hit];
    if (hc && E.t > 0.35) {
      const h1 = t('TIDSANDETRÄFF!'), h2 = t('Barnen drömmer om {0}', t(hc.hint));
      const hw = Math.min(W - 40, Math.max(tw(h1, true), tw(h2)) + 20), hx = tx - (hw >> 1), hy = ty + 18;
      c.fillStyle = C.ink; c.fillRect(hx - 1, hy - 1, hw + 2, 26); c.fillStyle = '#f4ecd8'; c.fillRect(hx, hy, hw, 24);
      c.fillStyle = '#c9bc9c'; c.fillRect(hx + 3, hy + 2, hw - 6, 1); c.fillRect(hx + 3, hy + 21, hw - 6, 1);
      text(c, h1, tx, hy + 5, { big: true, align: 'center', color: C.red });
      text(c, fit(h2, hw - 8), tx, hy + 15, { align: 'center', color: C.ink });
    }
    // leksaken stor i mitten, sedan mindre till vänster när beställningarna kommer
    const big = E.t < 1.5;
    const cx = big ? W >> 1 : (W >> 1) - 90, by = big ? Math.round(H * 0.72) : Math.round(H * 0.62);
    const s = big ? 1.6 * sc : 1.0;
    c.fillStyle = 'rgba(255,233,160,0.18)'; c.beginPath(); c.arc(cx, by - 30 * s, 46 * s, 0, Math.PI * 2); c.fill();
    drawToy(c, E.prod.d, cx, by, s);
    text(c, E.prod.name, cx, by + 6, { big: true, align: 'center', color: C.chalk, shadow: C.ink });
    if (!big) {
      const pw = Math.max(180, tw(t('Första beställningarna'), true) + 56), px = (W >> 1) - 30, py = Math.round(H * 0.28);
      // första lanseringen: guidens «Bra jobbat» står som en rad här i stället för ett eget band (rapporten 21 dec, u22)
      const bravo = E.bravo ? wrap(t('Bra jobbat! Nu klarar du dig själv. Följ lappen uppe till vänster.'), pw - 12).slice(0, 2) : [];
      const r = paperPanel(c, px, py, pw, 30 + E.orders.length * 12 + 26 + bravo.length * 8, t('Första beställningarna'), null);
      if (done) bravo.forEach((l, i) => text(c, l, r.x, r.y + 4 + E.orders.length * 12 + 2 + i * 8, { color: C.green }));
      E.orders.forEach((o, i) => {
        if (E.t < 1.5 + i * 0.45) return;
        text(c, t(o.shop), r.x, r.y + 4 + i * 12, { color: C.ink });
        text(c, t('{0} st', fmt(o.n)), r.x + r.w, r.y + 4 + i * 12, { align: 'right', color: C.green });
      });
      if (done) {
        const bw2 = (r.w >> 1) - 3;
        button(c, r.x, r.y + r.h - 20, bw2, 18, t('Dela'), () => shareToy(E.prod), { color: 'blue', big: false, icon: 'megaphone' });
        button(c, r.x + bw2 + 6, r.y + r.h - 20, bw2, 18, t('Härligt!'), close, { color: 'green', big: false });
      }
    }
  }

  // ---- händelsekortet ----
  function drawCard(c) {
    const e = sim.events.card, W = ui.W, H = ui.H;
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.55)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - 40, 300), txt = t(e.text, ...e.v.map((x) => t(String(x))));
    const fx = e.face ? 44 : 0;   // rivalchefens ansikte på budet (rivals.js, s26)
    const lines = wrap(txt, pw - 24 - fx, true), bh = 24, th = Math.max(lines.length * 10, fx ? 38 : 0);
    const ph = 44 + th + e.opts.length * (bh + 4);
    const px = (W - pw) >> 1, py = Math.max(14, (H - ph) >> 1);
    const r = paperPanel(c, px, py, pw, ph, t(e.title), null);
    if (e.face) drawFace(c, e.face, r.x, r.y + 2, 2);
    lines.forEach((l, i) => text(c, l, r.x + fx, r.y + 4 + i * 10, { big: true }));
    let y = r.y + 10 + th;
    e.opts.forEach((o, i) => {
      button(c, r.x, y, r.w, bh, t(o.label), () => { play('tap'); sim.events.choose(i); G.persist(); }, { color: i === 0 ? 'green' : 'yellow', sub: o.sub ? subText(o.sub) : null, sound: false });
      y += bh + 4;
    });
  }

  // ---- julklappsduellen: tv-sänd topplista, femte plats först och vinnaren sist med fanfar ----
  function drawDuel(c, dt) {
    const D = st.duel, W = ui.W, H = ui.H, rows = D.rows, n = rows.length, STEP = 0.9;
    D.t += dt;
    const shown = Math.min(n, Math.floor(D.t / STEP));
    if (shown > (D.shown || 0)) { D.shown = shown; play(shown === n ? 'fanfare' : 'tap'); }
    const end = shown >= n && D.t > n * STEP + 0.4;
    const finish = () => { st.duel = null; st.report = D.sum; play('report'); };
    ui.block(0, 0, W, H, () => { if (!end) D.t = n * STEP + 0.5; });
    c.fillStyle = 'rgba(29,21,32,0.7)'; c.fillRect(0, 0, W, H);
    // tv:n
    const tw0 = Math.min(W - ui.safeL - ui.safeR - 20, 330), th0 = H - 46, x0 = (W - tw0) >> 1, y0 = 14;
    c.fillStyle = C.ink; c.fillRect(x0 - 4, y0 - 4, tw0 + 8, th0 + 8);
    c.fillStyle = '#6b3f22'; c.fillRect(x0 - 3, y0 - 3, tw0 + 6, th0 + 6);
    c.fillStyle = '#1d2f5c'; c.fillRect(x0, y0, tw0, th0);
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = y0; yy < y0 + th0; yy += 3) c.fillRect(x0, yy, tw0, 1);
    c.fillStyle = C.ink; c.fillRect((W >> 1) - 30, y0 + th0 + 4, 60, 4);
    text(c, t('JULKLAPPSDUELLEN {0}', D.sum.year), W >> 1, y0 + 6, { big: true, align: 'center', color: C.gold });
    if (Math.floor(D.t * 2) % 2 === 0) { c.fillStyle = C.red; c.fillRect(x0 + 6, y0 + 7, 5, 5); }
    text(c, t('DIREKT'), x0 + 14, y0 + 7, { color: '#ff7a6a' });
    // topplistan: plats n först, nedifrån och upp
    const rh = 17, ly = y0 + 22;
    for (let k = 0; k < shown; k++) {
      const i = n - 1 - k, row = rows[i], y = ly + i * rh, win = i === 0;
      const fade = Math.min(1, (D.t - (k + 1) * STEP) / 0.25 + 1);
      const x = x0 + 8 + Math.round((1 - Math.max(0, Math.min(1, fade))) * 30);
      c.fillStyle = win ? '#ffd95c' : row.mine ? '#3e8f4a' : '#2c4a8a'; c.fillRect(x, y, tw0 - 16, rh - 3);
      const col = win ? C.ink : C.white;
      text(c, `${i + 1}.`, x + 4, y + 4, { big: true, color: col });
      text(c, fit(row.name + ' · ' + (row.mine ? t('du') : row.rival), tw0 - 110), x + 22, y + 4, { color: col });
      text(c, t('{0} st', fmt(row.n)), x + tw0 - 22, y + 4, { align: 'right', color: col });
    }
    if (end) {
      const w0 = rows[0];
      for (let i = 0; i < (w0.mine ? 40 : 0); i++) {
        const sx = x0 + (i * 53) % tw0, sp = 26 + (i * 31) % 30, yy = y0 + ((D.t * sp + (i * 47) % th0) % th0);
        c.fillStyle = ['#ffd95c', '#d9493d', '#6cc05a', '#f29bb5'][i % 4]; c.fillRect(Math.round(sx), Math.round(yy), 2, 2);
      }
      const msg = w0.mine ? t('ÅRETS JULKLAPP: «{0}»!', w0.name) : t('Årets julklapp blev «{0}» från {1}.', w0.name, w0.rival);
      text(c, fit(msg, tw0 - 12), W >> 1, ly + n * rh + 3, { big: true, align: 'center', color: w0.mine ? C.gold : C.chalk });
      if (w0.mine) text(c, t('+5 000 kr och +6 rykte'), W >> 1, ly + n * rh + 15, { align: 'center', color: '#b8e07a' });
      else if (D.sum.missed > 0) text(c, fit(t('Du missade {0} st i december: fabriken hann inte.', fmt(D.sum.missed)), tw0 - 12), W >> 1, ly + n * rh + 15, { align: 'center', color: '#ff7a6a' });
      button(c, (W >> 1) - 60, y0 + th0 - 24, 120, 20, t('Till julhandeln'), finish, { color: 'green', big: false });
    }
  }
  game.duel = (rows, sum) => { st.duel = { rows, t: 0, sum }; };
  // ---- julhandeln (decembers rapport) ----
  function drawReport(c) {
    const rep = st.report, W = ui.W, H = ui.H;
    ui.block();
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - 30, 320), ph = H - 40, px = (W - pw) >> 1, py = 24;
    const r = paperPanel(c, px, py, pw, ph, t('Julhandeln {0}', rep.year), null);
    let y = r.y + 4;
    if (rep.xmas) { icon(c, 'xmas', r.x, y - 2); text(c, t('ÅRETS JULKLAPP: «{0}»!', rep.xmas.name), r.x + 20, y + 2, { big: true, color: '#a8323a' }); y += 16; }
    text(c, t('Sålt i december: {0} st för {1} kr', fmt(rep.sold), fmt(rep.revenue)), r.x, y, { big: true, color: C.green }); y += 14;
    for (const tp of rep.top) { text(c, fit(`${tp.name}: ${fmt(tp.n)} st`, r.w - 80), r.x + 6, y, { color: C.ink }); if (tp.missed > 0) text(c, t('missade {0}', fmt(tp.missed)), r.x + r.w, y, { align: 'right', color: C.red }); y += 10; }
    y += 4;
    const yr = S.stats.months.filter((m) => m.y === rep.year);
    const sum = yr.reduce((s, m) => s + m.rev, 0);
    text(c, t('Hela året: {0} kr', fmt(sum)), r.x, y, { big: true }); y += 14;
    // staplar per månad
    const max = Math.max(1, ...yr.map((m) => m.rev)), bw = Math.floor((r.w - 4) / 12) - 2;
    yr.forEach((m) => { const h = Math.round(30 * m.rev / max), x = r.x + 2 + m.m * (bw + 2); c.fillStyle = C.ink; c.fillRect(x - 1, y + 30 - h - 1, bw + 2, h + 2); c.fillStyle = m.m === 11 ? C.red : C.green2; c.fillRect(x, y + 30 - h, bw, h); });
    button(c, r.x + r.w - 110, r.y + r.h - 22, 110, 22, t('Gott nytt år!'), () => { st.report = null; }, { color: 'green', icon: 'check' });
  }
  function drawStar(c) {
    const s = st.star, W = ui.W, H = ui.H;
    s.life += 1 / 60;
    ui.block(0, 0, W, H, () => { st.star = null; });
    c.fillStyle = 'rgba(29,21,32,0.55)'; c.fillRect(0, 0, W, H);
    const pw = 220, ph = 96, px = (W - pw) >> 1, py = (H - ph) >> 1;
    chalkPanel(c, px, py, pw, ph);
    text(c, t('Ny stjärna!'), W >> 1, py + 10, { big: true, align: 'center', color: C.gold });
    stars(c, (W >> 1) - 25, py + 24, S.stars.filter(Boolean).length, 3, 16);
    text(c, t(GOAL_TEXT[L.goals[s.i].t], fmt(L.goals[s.i].n)), W >> 1, py + 46, { align: 'center', color: C.chalk });
    const ns = S.stars.filter(Boolean).length, nx = LEVELS[S.level + 1];
    const next = nx && !nx.free && ns === 1 ? nx : S.level === 0 && ns === 3 ? LEVELS.find((x) => x.free) : null;
    if (next) text(c, t('{0} är upplåst!', t(next.name)), W >> 1, py + 58, { align: 'center', color: C.chalk });
    for (let i = 0; i < 30; i++) { const a = i * 2.4 + s.life * 2, rr = 20 + (s.life * 60 + i * 7) % 80; c.fillStyle = ['#ffd95c', '#d9493d', '#5fa8e0', '#6cc05a', '#f29bb5'][i % 5]; c.fillRect(Math.round((W >> 1) + Math.cos(a) * rr * 1.6), Math.round(py + 40 + Math.sin(a) * rr * 0.7 + s.life * 10), 2, 2); }
    button(c, (W >> 1) - 40, py + ph - 26, 80, 20, t('Härligt!'), () => { st.star = null; }, { color: 'green' });
  }

  return game;
}
