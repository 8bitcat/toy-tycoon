// Går igenom spelets skärmar på engelska och listar texter som visas utan översättning (t() med en nyckel som saknas
// i EN). Fångar det som tools/i18n-lista.mjs missar: texter som skickas till t() via variabler och tabeller.
//   node tools/i18n-runtime.mjs   → skriver de saknade nycklarna, en per rad
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { bygg } from './foretag.mjs';

const PORT = 8000 + Math.floor(Math.random() * 900) + 100;   // slumpad: fasta portar krockade med andra sessioners servrar
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 956, height: 440 }, deviceScaleFactor: 1, locale: 'en-US' });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript(() => { localStorage.clear(); localStorage.setItem('toytycoon.lang', 'en'); window.__i18nMiss = new Set(); });
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/index.html`);
await page.waitForFunction(() => window.__st?.scene === 'start');
const frame = () => page.waitForTimeout(120);
// startskärm, kartan och menyerna
for (const m of ['settings', 'more', 'shop', 'gift']) { await page.evaluate((x) => window.__st.G.menus.show(x), m); await frame(); }
await page.evaluate(() => window.__st.G.menus.hide());
await page.evaluate(() => window.__st.G.goto('map')); await frame();
await page.evaluate(bygg, 'en');
const steps = [
  ...['build', 'goals', 'research'].map((p) => [p, null]),
  ...['work', 'mach', 'fun'].map((t) => ['decor', t]),
  ...['designer', 'builder', 'worker', 'stock', 'researcher', 'tester', 'marketer', 'janitor'].map((t) => ['staff', t]),
  ...['projects', 'shop', 'museum', 'news'].map((t) => ['toys', t]),
];
for (const [p, tab] of steps) { await page.evaluate(([a, b]) => window.__st.G.game.openPanel(a, b), [p, tab]); await frame(); }
await page.evaluate(() => { window.__st.G.game.st.panel = null; }); await frame();
// designern: varje linje, varje steg
const lines = await page.evaluate(async () => Object.keys((await import('/js/toys.js')).LINES));
for (const line of lines) {
  const n = await page.evaluate(async (l) => { const g = window.__st.G.game; g.openDesigner(); g.st.designer.start(l); return (await import('/js/toys.js')).LINES[l].steps.length; }, line);
  for (let i = 0; i < n; i++) { await page.evaluate((k) => { window.__st.G.game.st.designer.ds.step = k; }, i); await frame(); }
  await page.evaluate(() => { window.__st.G.game.st.designer = null; });
}
await page.evaluate(() => { const g = window.__st.G.game; g.openDesigner(); }); await frame();
await page.evaluate(() => { window.__st.G.game.st.designer = null; });
// lanseringen, julrapporten, stjärnan och alla händelsekort
await page.evaluate(() => { const G = window.__st.G, S = G.sim.S; const pr = S.projects[0]; if (pr) { pr.stage = 'ready'; G.game.openLaunch(pr); } }); await frame();
await page.evaluate(() => { const g = window.__st.G.game; g.st.launch = null; g.st.report = { month: 11, sold: 4000, revenue: 120000, salaries: 30000, xmas: null, top: [] }; }); await frame();
await page.evaluate(() => { const g = window.__st.G.game; g.st.report = null; }); await frame();
for (let i = 0; i < 14; i++) { await page.evaluate(() => { const ev = window.__st.G.sim.events; ev.choose?.(1); ev.show(); }); await frame(); }
await page.evaluate(() => window.__st.G.sim.events.choose(0));
// en stund i spelet (bubblor, nyheter, rapporter)
await page.evaluate(() => { const sim = window.__st.G.sim; sim.speed = 3; for (let i = 0; i < 30 * 60 * 4; i++) sim.update(1 / 30); });
await page.evaluate(() => window.__st.G.openPause()); await frame();
const miss = await page.evaluate(() => [...window.__i18nMiss].sort());
console.log(miss.join('\n'));
console.log(`\n${miss.length} texter utan engelska${errs.length ? '\nFEL: ' + [...new Set(errs)].join(' | ') : ''}`);
await br.close(); srv.close?.();
