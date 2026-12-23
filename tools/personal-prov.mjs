// Personalens känslor: först ett företag utan personalrum (stressen ska stiga, de ska muttra), sedan ett personalrum
// med kaffe, snacks, biljard, tv och soffa (stressen ska sjunka, de ska prata och bli kompisar).
// node tools/personal-prov.mjs  →  shots/personal-*.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';

const PORT = 8000 + Math.floor(Math.random() * 900) + 100;
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 812, height: 375 }, deviceScaleFactor: 2, locale: 'sv-SE' });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/`);
await page.waitForFunction(() => window.__st?.G?.sceneName === 'start', null, { timeout: 120000 }); await page.waitForTimeout(500);
const log = (s) => console.log(s);

log(await page.evaluate(async () => {
  const W = await import('/js/world.js');
  const G = window.__st.G;
  localStorage.clear(); G.playLevel(0, true);
  const sim = G.sim, w = sim.w, S = sim.S, bx = w.bx, by = w.by;
  S.tut = { done: 1 }; S.cash = 90000;
  W.buildRoom(w, 'design', bx, by, 6, 5); W.buildRoom(w, 'proto', bx + 6, by, 6, 5); W.buildRoom(w, 'factory', bx + 12, by, 8, 6);
  sim.afterBuild();
  for (const role of ['designer', 'designer', 'builder', 'worker', 'worker']) { const cs = sim.candidates(role); sim.hire(cs[cs.length - 1]); }
  return 'utan personalrum: ' + S.staff.length + ' anställda';
}));
const run = (months) => page.evaluate((n) => {
  const sim = window.__st.G.sim, S = sim.S, t0 = S.year * 12 + S.month;
  let g = 0; while (S.year * 12 + S.month < t0 + n && g++ < 80000) sim.update(1 / 30);
  return S.staff.map((p) => Math.round((p.stress || 0) * 100)).join('/');
}, months);
const toWork = () => page.evaluate(() => { const sim = window.__st.G.sim, S = sim.S; let g = 0; while ((S.min < 14 * 60 || S.min > 14 * 60 + 40) && g++ < 40000) sim.update(1 / 30); });
const toBreak = () => page.evaluate(() => { const sim = window.__st.G.sim, S = sim.S; let g = 0; while ((S.min < 12 * 60 + 8 || S.min > 12 * 60 + 30) && g++ < 40000) sim.update(1 / 30); });
const msgs = () => page.evaluate(() => window.__st.G.sim.msgs.slice(0, 6).map((m) => m.kind + ': ' + m.text).join('\n  '));
log('stress efter 1 mån: ' + await run(1));
log('stress efter 3 mån: ' + await run(2));
await toWork();
// låt dem prata en stund i realtid så att bubblorna syns
await page.evaluate(() => { const G = window.__st.G; G.game.centerOn(G.sim.w.bx + 9, G.sim.w.by + 3); });
await page.waitForTimeout(5000);
await page.screenshot({ path: 'shots/personal-1-utan-rum.png' });
log('meddelanden:\n  ' + await msgs());
// markera en stressad person
await page.evaluate(() => { const G = window.__st.G, a = [...G.sim.agents.values()].find((x) => x.kind === 'p'); if (a) G.game.st.sel = { kind: 'agent', id: a.id }; });
await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/personal-2-kort.png' });
await page.evaluate(() => { window.__st.G.game.st.sel = null; });

// personalrum med allt
log(await page.evaluate(async () => {
  const W = await import('/js/world.js');
  const sim = window.__st.G.sim, w = sim.w, bx = w.bx, by = w.by;
  const r = W.buildRoom(w, 'staff', bx, by + 8, 7, 6);
  if (!r) return 'personalrummet fick inte plats';
  const out = [];
  for (const [k, x, y] of [['billiard', 2, 3], ['tv_set', 5, 2], ['vending', 0, 4], ['beanbag', 5, 4]]) out.push(k + (W.placeDecor(w, k, r.x + x, r.y + y) ? ' ok' : ' FEL'));
  sim.afterBuild();
  return 'personalrum: ' + out.join(', ') + ' · poäng ' + sim.staffRoomScore() + ' · tv fungerar ' + sim.tvWorks();
}));
log('stress efter 2 mån med rum: ' + await run(2));
await toBreak();
await page.evaluate(() => { const G = window.__st.G; G.game.centerOn(G.sim.w.bx + 3, G.sim.w.by + 10); });
await page.waitForTimeout(6000);
await page.screenshot({ path: 'shots/personal-3-personalrum.png' });
log('stress efter 6 mån med rum: ' + await run(4));
log('relationer: ' + await page.evaluate(() => JSON.stringify(window.__st.G.sim.S.rel)));
log('meddelanden:\n  ' + await msgs());
console.log(errs.length ? errs.join('\n') : 'Inga konsolfel');
await br.close(); srv.close();
