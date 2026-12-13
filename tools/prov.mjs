// Provkörning av Toy Tycoon: startar spelet i Chromium, bygger ett företag via spelets egna funktioner, ritar och
// lanserar en leksak, spolar fram månader och tar skärmbilder. Fångar alla konsolfel.
// node tools/prov.mjs [--months 14]  →  shots/prov-*.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';

const PORT = 8000 + Math.floor(Math.random() * 900) + 100;   // slumpad: fasta portar krockade med andra sessioners servrar
const months = +(process.argv[process.argv.indexOf('--months') + 1] || 14) || 14;
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 812, height: 375 }, deviceScaleFactor: 2, locale: 'sv-SE' });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('response', (r) => { if (r.status() >= 400) errs.push('http ' + r.status() + ' ' + r.url()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/`);
await page.waitForTimeout(2500);
await page.screenshot({ path: 'shots/prov-1-start.png' });

// nytt spel och ett litet företag
const res = await page.evaluate(async () => {
  const W = await import('/js/world.js');
  const G = window.__st.G;
  G.playLevel(0, true);
  const sim = G.sim, w = sim.w, S = sim.S, bx = w.bx, by = w.by;
  const out = [];
  const b = (type, x, y, rw, rh) => { const r = W.buildRoom(w, type, x, y, rw, rh); out.push(type + (r ? ' ok' : ' FEL')); return r; };
  b('design', bx + 0, by, 6, 5);
  b('proto', bx + 6, by, 6, 5);
  b('factory', bx + 12, by, 8, 6);
  b('staff', bx + 0, by + 9, 5, 5);
  b('toilet', bx + 5, by + 10, 3, 4);
  b('warehouse', bx + 15, by + 8, 6, 6);
  sim.afterBuild();
  const hire = (role, n = 1) => { for (let i = 0; i < n; i++) { const cs = sim.candidates(role); const c = cs[cs.length - 1]; out.push(role + ' ' + sim.hire(c)); } };
  hire('designer'); hire('builder'); hire('worker', 2); hire('stock');
  out.push('spots design ' + sim.roleCap('designer') + ' build ' + sim.roleCap('builder') + ' machine ' + sim.roleCap('worker') + ' stock ' + sim.roleCap('stock'));
  out.push('cash ' + S.cash);
  return out;
});
console.log(res.join('\n'));
await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/prov-2-bygge.png' });

// designern
await page.evaluate(() => window.__st.G.game.openDesigner());
await page.waitForTimeout(500);
await page.screenshot({ path: 'shots/prov-3-designer-linje.png' });
await page.evaluate(() => { const st = window.__st.G.game.st; });
// välj figur genom att trycka på första kortet: x≈L0+..., enklare via intern start
await page.mouse.click(70, 120);
await page.waitForTimeout(400);
await page.screenshot({ path: 'shots/prov-4-designer-stomme.png' });
await page.mouse.click(70, 82);  // huvud-steget i listan (ungefär)
await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/prov-5-designer-huvud.png' });

// starta projektet direkt via sim
const r2 = await page.evaluate(async () => {
  const D = await import('/js/design.js');
  const G = window.__st.G, sim = G.sim, S = sim.S;
  G.game.st.designer = null; sim.paused = false;
  const d = D.newDesign(S, 'figure'); d.name = 'Provnallen'; d.price = D.fairPrice(d, S.year);
  d.parts.mat = 'm_cloth';
  return [sim.startProject(d), JSON.stringify(d.parts), D.rating(d, S).score];
});
console.log('projekt', r2);

// spola fram
for (let m = 0; m < months; m++) {
  const info = await page.evaluate(() => {
    const sim = window.__st.G.sim, S = sim.S;
    sim.speed = 3;
    const t0 = S.year * 12 + S.month;
    let guard = 0;
    while (S.year * 12 + S.month === t0 && guard++ < 40000) sim.update(1 / 30);
    // lansera allt som är klart
    for (const pr of S.projects.filter((p) => p.stage === 'ready')) sim.launch(pr, 'paper');
    if (!S.projects.length) {
      const D = window.__D;
    }
    if (window.__st.G.sim.events.card) window.__st.G.sim.events.choose(0);
    window.__st.G.game.st.report = null;
    const pr = S.projects[0];
    return `${S.year}-${S.month + 1} kassa ${Math.round(S.cash)} rykte ${S.rep.toFixed(1)} proj ${pr ? pr.stage + ' ' + Math.round(sim.projectProgress(pr) * 100) + '%' : '-'} prod ${S.products.map((p) => p.name + ':' + p.stock + '/' + p.sold).join(',')} sålt ${S.lastMonth?.sold} intäkt ${S.lastMonth?.revenue} stress ${S.staff.map((p) => Math.round((p.stress || 0) * 100)).join('/')} kompisar ${Object.values(S.rel || {}).filter((v) => v >= 0.5).length} osams ${Object.values(S.rel || {}).filter((v) => v <= -0.5).length}`;
  });
  console.log(info);
  if (m === 2) { await page.waitForTimeout(800); await page.screenshot({ path: 'shots/prov-6-kontor.png' }); }
}
await page.evaluate(() => { const G = window.__st.G; G.sim.speed = 1; G.game.openPanel('toys', 'shop'); });
await page.waitForTimeout(500);
await page.screenshot({ path: 'shots/prov-7-leksaker.png' });
await page.evaluate(() => window.__st.G.game.openPanel('research'));
await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/prov-8-forskning.png' });
await page.evaluate(() => { const G = window.__st.G; G.game.st.panel = null; });
await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/prov-9-kontor-sent.png' });
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].slice(0, 15).join('\n') : 'Inga konsolfel');
await br.close(); srv.close();
