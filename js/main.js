// Toy Tycoon – start. En canvas i enhetens egna pixlar. Gränssnittet ritas i UI-pixlar med en HELTALSSKALA
// (aldrig bråkskala, aldrig suddigt) så att UI-höjden blir ca 225–250 pixlar och bredden minst ~470 (iPad: annars blir knappraden för trång); företaget ritas med samma skala × zoom.
// Scenerna: start → tomtkartan → spelet. Ovanpå ligger rutorna i menus.js.
import { ui, text as uiText, tw } from './ui.js';
import { loadAssets } from './assets.js';
import { unlockAudio, play } from './sound.js';
import { t } from './i18n.js';
import { LEVELS, kravOk } from './data.js';
import { newSave, makeSim } from './sim.js';
import { makeGame } from './game.js';
import { makeMenus, makeStart, makeMap } from './menus.js';
import { VERSION, STATS_APP } from './config.js';
import { startaAppuppdatering } from './appupdate.js';
import { happyMoment } from './rate.js';
import { bindSave, claimPendingCash, owns } from './kop.js';
import { startOffer } from './offer.js';
import { retro } from './design.js';
import { startShop, sold } from './shop.js';
import { startNotify } from './notify.js';
import { buildRoom, placeDecor } from './world.js';

startaAppuppdatering();   // tidigt: Capgo vill ha notifyAppReady inom 15 s

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
let S = 4, dpr = 1;
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
document.body.appendChild(probe);
function resize() {
  dpr = window.devicePixelRatio || 1;
  const cw = Math.round(window.innerWidth * dpr), ch = Math.round(window.innerHeight * dpr);
  canvas.width = cw; canvas.height = ch;
  canvas.style.width = window.innerWidth + 'px'; canvas.style.height = window.innerHeight + 'px';
  S = Math.max(1, Math.floor(Math.min(ch / 225, cw / 470)));
  ui.S = S; ui.W = Math.floor(cw / S); ui.H = Math.floor(ch / S);
  const m = safeInset();
  lastSafe = m;
  ui.safeL = ui.safeR = Math.ceil(m * dpr / S);
  // Hemlinjen (rapporten 17 dec: «hemlinjen ligger mitt över Personal, Forska och Designa»): knappraden lyfts minst
  // 20 pt på en telefon i liggande läge, och mer om WKWebView säger att hemlinjen tar mer.
  const b = safeBottom(), phone = window.innerWidth / window.innerHeight > 1.9;
  ui.safeB = Math.ceil(Math.max(b, phone ? 20 : 0) * dpr / S);
  lastSafeB = b;
  G.scene?.onResize?.();
}
let lastSafeB = -1;
function safeBottom() { return parseFloat(getComputedStyle(probe).paddingBottom) || 0; }
// Kameraön/notchen i liggande läge (TestFlight 13 dec: «Menyn ligger under den svarta rutan»). Marginalen läggs på
// BÅDA sidor, eftersom ön hamnar till vänster eller höger beroende på hur telefonen vänds. WKWebView ger ibland
// env(safe-area-inset-*) = 0 de första bildrutorna – därför mäts den om varje halvsekund, och i appen på en smal
// iPhone (bredd/höjd > 1,9) antas minst 50 pt om värdet ändå är 0.
let lastSafe = -1;
function safeInset() {
  const cs = getComputedStyle(probe);
  let m = Math.max(parseFloat(cs.paddingLeft) || 0, parseFloat(cs.paddingRight) || 0);
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (!m && native && window.innerWidth / window.innerHeight > 1.9) m = 50;
  return m;
}
setInterval(() => { if (safeInset() !== lastSafe || safeBottom() !== lastSafeB) resize(); }, 500);

// ---------- sparningar ----------
const PROG = 'toytycoon.prog';
const saveKey = (i) => 'toytycoon.save.' + LEVELS[i].id;
const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full eller privat */ } };
const prog = readJSON(PROG, { stars: {}, last: null, days: [] });
// Tomter som en gång varit öppna låses aldrig (balansrundan 23 dec, då kraven höjdes). Första starten efter
// uppdateringen sparar allt som den gamla regeln hade öppnat: en stjärna på tomten före, eller en sparfil.
if (!prog.open) {
  const old = (i) => prog.stars[LEVELS[i].id] || [];
  prog.open = LEVELS.filter((L, i) => i === 0 || !!localStorage.getItem(saveKey(i)) || (L.free ? old(0).length > 0 && old(0).every(Boolean) : old(i - 1).some(Boolean))).map((L) => L.id);
  writeJSON(PROG, prog);
}

const G = {
  scene: null, sim: null, game: null, menus: null, sceneName: null, prevScene: null,
  st8(h) { try { window.stats8?.h(h); } catch { /* ingen statistik */ } },
  lastLevel: () => prog.last,
  levelStars: (i) => prog.stars[LEVELS[i].id] || [false, false, false],
  levelOpen: (i) => prog.open.includes(LEVELS[i].id) || kravOk(i, G.levelStars),
  levelSave: (i) => (G.sim?.S.level === i ? G.sim.S : readJSON(saveKey(i), null)),
  hasSave: (i) => !!localStorage.getItem(saveKey(i)),
  activeSave: () => G.sim?.S || (prog.last !== null ? readJSON(saveKey(prog.last), null) : null),
  persist() {
    if (!G.sim) return;
    const s = G.sim.serialize();
    writeJSON(saveKey(s.level), s);
    // en tagen stjärna försvinner inte när tomten börjas om
    const had = G.levelStars(s.level);
    prog.stars[LEVELS[s.level].id] = s.stars.map((x, k) => x || !!had[k]);
    LEVELS.forEach((L, i) => { if (!prog.open.includes(L.id) && kravOk(i, G.levelStars)) prog.open.push(L.id); });
    prog.last = s.level;
    writeJSON(PROG, prog);
  },
  // spelaren vill spela: senaste tomten, annars den första
  play() { G.playLevel(prog.last ?? 0); },
  playLevel(i, fresh = false) {
    if (!G.levelOpen(i)) return;
    if (G.sim) G.persist();
    let s = fresh ? null : readJSON(saveKey(i), null);
    if (!s || s.v !== 1) { s = newSave(i); claimPendingCash(s); if (i === 0 && !prog.started) { prog.started = true; G.st8('spel_start'); } if (LEVELS[i].free) G.st8('fritt_lage'); }
    if (s.min === undefined) s.min = 0;
    G.sim = makeSim(s, { sound: play, researchBoost: () => (owns('research') ? 1.5 : 1) });
    G.sim.T = t;
    G.sim.resume();
    prog.last = i; writeJSON(PROG, prog);
    G.persist();
    G.goto('game');
    if (!s.introShown) { s.introShown = true; G.game.showIntro(i); }
  },
  goto(name) {
    G.menus?.hide();
    if (name !== G.sceneName) G.prevScene = G.sceneName;
    G.sceneName = name;
    if (name !== 'game' && G.sim) { G.persist(); }
    if (name === 'game') { G.game = makeGame(G); G.scene = G.game; }
    else if (name === 'map') G.scene = makeMap(G);
    else G.scene = makeStart(G);
    window.__st.scene = name;
  },
  openPause() { G.menus.show('pause'); if (G.sim) G.sim.paused = true; },
  // butik_oppnad + varifrån (rapporten 17 dec, p1): hud, start, inred, pengar, erbjudande, forska, personal
  openShop(k = null, from = 'annat') { G.st8('butik_oppnad'); G.st8('butik_oppnad:' + from); G.menus.show('shop', k); },
  toast(s) { if (G.game && G.sceneName === 'game') G.game.toast(s); else G.flash = { s, life: 2.5 }; },
  happy(why) { if (G.sim) happyMoment(why, G.sim.S.stats.released || 0); },
  onStar(i) {
    G.st8('stjarna'); G.st8('stjarna_' + (i + 1));
    window.balans8?.niva(LEVELS.reduce((n, L, k) => n + (k === G.sim.S.level ? G.sim.S.stars : G.levelStars(k)).filter(Boolean).length, 0));
    // nästa tomt öppnades just nu
    const k = LEVELS.findIndex((L) => L.open?.lv === G.sim.S.level), opened = k > 0 && !prog.open.includes(LEVELS[k].id);
    G.persist();
    if (opened && prog.open.includes(LEVELS[k].id)) { play('fanfare'); G.toast(t('Ny tomt öppen: {0}!', t(LEVELS[k].name))); }
    G.happy('stjarna');
  },
  recruitBoost: () => owns('recruit'),
  // startskärmens levande företag
  makeDemo() {
    const s = newSave(0);
    s.cash = 1e6;
    const sim = makeSim(s, { demo: true });
    sim.T = t;
    const w = sim.w, bx = w.bx, by = w.by;
    buildRoom(w, 'design', bx + 1, by, 6, 5);
    buildRoom(w, 'proto', bx + 8, by, 6, 5);
    buildRoom(w, 'factory', bx + 15, by, 7, 6);
    buildRoom(w, 'play', bx + 1, by + 8, 6, 5);
    buildRoom(w, 'staff', bx + 16, by + 9, 5, 4);
    for (const [k, x, y] of [['plant', bx + 8, by + 7], ['vending', bx + 13, by + 7], ['display_case', bx + 9, by + 11]]) placeDecor(w, k, x, y);
    const add = (role, n = 1) => { for (let i = 0; i < n; i++) { const c = sim.candidates(role)[0]; if (!c) return; c.skill = 4; sim.hire(c); } };
    add('designer', 1); add('builder', 1); add('worker', 2); add('tester'); add('janitor');
    s.min = 9 * 60 + 20;
    const d = { id: 'demo', line: 'figure', parts: { stomme: 'plush', head: 'h_teddy', hair: 'none', body: 'b_plush', legs: 'l_plush', acc: 'none', joints: 'j0', tech: 't0', mat: 'm_cloth', size: 's30', pack: 'pk_box' }, c1: 'brown', c2: 'red', skin: 's2', hc: 'brown', pattern: 'pat_none', name: 'Nalle', price: 29 };
    s.projects.push({ id: 999, d, stage: 'test', dp: 1, dq: 1, pp: 1, pq: 1, tp: 0, dNeed: 1, pNeed: 1, tNeed: 999, started: 0 });
    s.products.push({ id: 998, d, name: 'Nalle', line: 'figure', need: 'sew', score: 7, price: 29, cost: 9, mkt: 0, age: 0, sold: 0, revenue: 0, stock: 0, made: 0, active: true, make: true, hist: [], year: 1950, month: 0 });
    sim.resume();
    sim.speed = 1;
    const cam = { x: 0, y: 0, z: 1 };
    const fit = () => { const vw = ui.W / cam.z, vh = ui.H / cam.z; cam.x = Math.round((bx + w.bw / 2) * 24 - vw / 2 - Math.min(80, ui.W * 0.2)); cam.y = Math.round((by + w.bh / 2) * 24 - vh / 2); };
    fit();
    return { sim, cam, fit };
  },
};
window.__st = { G, scene: null, prog };
G.menus = makeMenus(G);
bindSave(() => G.activeSave(), () => G.persist());
resize();
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------- rita ----------
let last = performance.now();
const layers = {
  world(cam, f) {
    ctx.save();
    const z = S * cam.z;
    ctx.setTransform(z, 0, 0, z, -Math.round(cam.x * z), -Math.round(cam.y * z));
    ctx.imageSmoothingEnabled = false;
    cam.x = Math.round(cam.x * z) / z; cam.y = Math.round(cam.y * z) / z;
    f(ctx);
    ctx.restore();
  },
  ui(f) { ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false; ui.ctx = ctx; f(ctx); ctx.restore(); },
};
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1d1520'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ui.begin(); ui.markScrolls();
  retro.on = owns('retro'); retro.sold = sold('retro');
  if (G.menus.open && G.sim) G.sim.paused = true;
  if (G.sceneName === 'game') window.balans8?.tick(dt);
  G.scene?.draw(ctx, dt, layers);
  layers.ui((c) => {
    G.menus.draw(c);
    if (G.flash) {
      G.flash.life -= dt;
      if (G.flash.life <= 0) G.flash = null;
      else { const w0 = tw(G.flash.s) + 16; c.fillStyle = '#2b1d2e'; c.fillRect((ui.W - w0) >> 1, ui.H - 30, w0, 13); uiText(c, G.flash.s, ui.W >> 1, ui.H - 26, { align: 'center', color: '#ffd95c' }); }
    }
  });
  // efter första dagen med vinst: skolans egen fråga om påminnelser (sedan Apples ruta om spelaren säger ja)
  if (G.notisAsk && !G.menus.open && G.sceneName === 'game' && G.gameCalm?.()) { G.notisAsk = false; G.menus.show('notis'); }
  if (!G.menus.open && G.sim && G.wasMenu) { G.sim.paused = false; }
  G.wasMenu = !!G.menus.open;
  requestAnimationFrame(frame);
}

// ---------- inmatning ----------
const pts = new Map();
let pinch0 = 0, pinched = false;
const toUi = (e) => [Math.floor(e.clientX * dpr / S), Math.floor(e.clientY * dpr / S)];
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  canvas.setPointerCapture?.(e.pointerId);
  const [x, y] = toUi(e);
  pts.set(e.pointerId, { x, y, sx: x, sy: y });
  if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); pinched = false; return; }
  const r = ui.pointerDown(x, y);
  pts.get(e.pointerId).ui = !!r;
  pts.get(e.pointerId).scroll = ui.scrollAt(x, y);
  if (pts.get(e.pointerId).scroll) pts.get(e.pointerId).sy0 = pts.get(e.pointerId).scroll.y;
  if (!r && !G.menus.open) G.scene?.pointerDown?.(x, y);
});
canvas.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId); if (!p) return;
  const [x, y] = toUi(e); p.x = x; p.y = y;
  if (pts.size === 2) {
    const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (!pinched && pinch0 && Math.abs(d - pinch0) > 25) { G.scene?.pinch?.(d - pinch0); pinched = true; }
    return;
  }
  if (p.scroll) { if (Math.abs(y - p.sy) > 3) p.scrolled = true; p.scroll.y = Math.max(0, Math.min(p.scroll.max, p.sy0 - (y - p.sy))); return; }
  if (!p.ui && !G.menus.open) G.scene?.pointerMove?.(x, y);
});
function up(e) {
  const p = pts.get(e.pointerId); if (!p) return;
  pts.delete(e.pointerId);
  if (pinched) { if (!pts.size) pinched = false; return; }
  const [x, y] = toUi(e);
  const moved = Math.abs(x - p.sx) + Math.abs(y - p.sy) > 5;
  if (p.scroll && p.scrolled) return;
  if (p.ui) { if (!moved || p.scroll) ui.tap(p.sx, p.sy); ui.pointerDown(-1, -1); return; }
  if (!G.menus.open) G.scene?.pointerUp?.(x, y);
  ui.pointerDown(-1, -1);
}
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); ui.pointerDown(-1, -1); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = toUi(e); const s = ui.scrollAt(x, y); if (s) { s.y = Math.max(0, Math.min(s.max, s.y + e.deltaY * 0.3)); return; } G.scene?.wheel?.(e.deltaY); }, { passive: false });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (G.menus.open) G.menus.hide(); else if (G.sceneName === 'game') G.openPause(); }
  if (e.key === ' ' && G.sim) G.sim.paused = !G.sim.paused;
});

// ---------- appen kommer fram / går undan ----------
document.addEventListener('visibilitychange', () => { if (document.hidden) G.persist(); });
window.addEventListener('pagehide', () => G.persist());
// speldagar (betygsfrågan kräver några)
{
  const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  if (!prog.days.includes(k)) { prog.days.push(k); if (prog.days.length > 90) prog.days.shift(); writeJSON(PROG, prog); }
}

// ---------- start ----------
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startNotify(G);
startOffer();
startShop(() => { G.persist(); });
const ready = loadAssets().then(() => {
  G.goto('start');
  requestAnimationFrame((n) => { last = n; frame(n); });
});
// länken från App Store-händelsen Leksaksmässan (toytycoon://massan, rapporten 21 dec p23): fortsätt spelet och öppna
// årets mässa om den inte redan hållits och det finns leksaker att visa
function openLink(url) {
  if (!/massan/.test(url || '')) return;
  G.st8('lank_massan');
  ready.then(() => {
    if (G.sceneName !== 'game') G.play();
    setTimeout(() => {
      const g = G.game, S = G.sim?.S;
      if (!g || !S) return;
      if (S.fair?.y !== S.year && S.products.some((p) => p.active)) g.openFair();
      else G.toast(t('Leksaksmässan öppnar varje februari. Visa dina tre bästa leksaker då!'));
    }, 700);
  });
}
window.__st.openLink = openLink;
try {
  const AP = window.Capacitor?.Plugins?.App;
  AP?.addListener?.('appUrlOpen', (e) => openLink(e?.url));
  AP?.getLaunchUrl?.()?.then?.((r) => openLink(r?.url))?.catch?.(() => {});
} catch { /* webben */ }
// testerna
window.__st.newGame = (i = 0) => G.playLevel(i, true);
