// Bilder av alla menyer, rutor, flikar och designerns steg i iPhone 17 Pro Max liggande (956 × 440), för att leta
// text som rinner över (Carl 13 dec: «gå igenom alla menyer … kolla texterna»). Bygger på i18n-runtime.mjs.
//   node tools/menyer.mjs [sv|en]  →  shots/meny/<språk>/NN-namn.png + ark-N.png (sex bilder per ark)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { bygg } from './foretag.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const LANG = process.argv[2] === 'en' ? 'en' : 'sv', DIR = `shots/meny/${LANG}`;
fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
let N = 0;
const shot = async (name) => { await page.waitForTimeout(150); await page.screenshot({ path: `${DIR}/${String(++N).padStart(3, '0')}-${name}.png` }); };

const PORT = 8000 + Math.floor(Math.random() * 900) + 100;   // slumpad: fasta portar krockade med andra sessioners servrar
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 956, height: 440 }, deviceScaleFactor: 1, locale: LANG === 'en' ? 'en-US' : 'sv-SE' });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript((LANGX) => { localStorage.clear(); localStorage.setItem('toytycoon.lang', LANGX); window.__i18nMiss = new Set(); }, LANG);
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/index.html`);
await page.waitForFunction(() => window.__st?.scene === 'start');
const frame = () => page.waitForTimeout(120);
// startskärm, kartan och menyerna
await shot('start');
for (const m of ['settings', 'more', 'shop', 'gift']) { await page.evaluate((x) => window.__st.G.menus.show(x), m); await shot(m); }
await page.evaluate(() => window.__st.G.menus.hide());
await page.evaluate(() => window.__st.G.goto('map')); await shot('karta');
await page.evaluate(bygg, LANG);
const steps = [
  ...['build', 'goals', 'research'].map((p) => [p, null]),
  ...['work', 'mach', 'fun'].map((t) => ['decor', t]),
  ...['designer', 'builder', 'worker', 'stock', 'researcher', 'tester', 'marketer', 'janitor'].map((t) => ['staff', t]),
  ...['projects', 'shop', 'museum', 'news'].map((t) => ['toys', t]),
];
await shot('kontor');
for (const [p, tab] of steps) { await page.evaluate(([a, b]) => window.__st.G.game.openPanel(a, b), [p, tab]); await shot(p + '-' + (tab || '')); }
// markerat: ett rum, en person, en sak
for (const k of ['room', 'agent', 'obj']) { await page.evaluate((kind) => { const G = window.__st.G, g = G.game, sim = G.sim; g.st.panel = null; const id = kind === 'room' ? [...sim.w.rooms.keys()][1] : kind === 'agent' ? [...sim.agents.values()].find((a) => a.kind === 'p')?.id : [...sim.w.objs.values()].find((o) => o.deco)?.id; g.st.sel = id != null ? { kind, id } : null; }, k); await shot('markerat-' + k); }
await page.evaluate(() => { window.__st.G.game.st.sel = null; });
await page.evaluate(() => window.__st.G.game.startBuild('lab')); await shot('bygglage');
await page.evaluate(() => { const g = window.__st.G.game; g.st.mode = null; g.st.ghost = null; });
await page.evaluate(() => { window.__st.G.game.st.panel = null; }); await frame();
// designern: varje linje, varje steg
const lines = await page.evaluate(async () => Object.keys((await import('/js/toys.js')).LINES));
for (const line of lines) {
  const n = await page.evaluate(async (l) => { const g = window.__st.G.game; g.openDesigner(); g.st.designer.start(l); return (await import('/js/toys.js')).LINES[l].steps.length; }, line);
  for (let i = 0; i < n; i++) { await page.evaluate((k) => { window.__st.G.game.st.designer.ds.step = k; }, i); await shot(`design-${line}-${i}`); }
  await page.evaluate(() => { window.__st.G.game.st.designer = null; });
}
await page.evaluate(() => { const g = window.__st.G.game; g.openDesigner(); }); await shot('design-val');
await page.evaluate(() => { window.__st.G.game.st.designer = null; });
// lanseringen, julrapporten, stjärnan och alla händelsekort
await page.evaluate(() => { const G = window.__st.G, S = G.sim.S; const pr = S.projects[0]; if (pr) { pr.stage = 'ready'; G.game.openLaunch(pr); } }); await shot('lansera');
await page.evaluate(() => { const g = window.__st.G.game; g.st.launch = null; g.st.report = { month: 11, sold: 4000, revenue: 120000, salaries: 30000, xmas: null, top: [] }; }); await shot('julrapport');
await page.evaluate(() => { const g = window.__st.G.game; g.st.report = null; }); await frame();
for (let i = 0; i < 14; i++) { await page.evaluate(() => { const ev = window.__st.G.sim.events; ev.choose?.(1); ev.show(); }); await shot('handelse-' + i); }
await page.evaluate(() => window.__st.G.sim.events.choose(0));
// en stund i spelet (bubblor, nyheter, rapporter)
await page.evaluate(() => { const sim = window.__st.G.sim; sim.speed = 3; for (let i = 0; i < 30 * 60 * 4; i++) sim.update(1 / 30); });
await shot('kontor-senare');
await page.evaluate(() => window.__st.G.openPause()); await shot('paus');
const miss = await page.evaluate(() => [...window.__i18nMiss].sort());
console.log(miss.join('\n'));
console.log(`\n${miss.length} texter utan engelska${errs.length ? '\nFEL: ' + [...new Set(errs)].join(' | ') : ''}`);
await br.close(); srv.close?.();
// ark med sex bilder (2 × 3) för genomgång
execFileSync('python', ['-X', 'utf8', '-c', `
import glob,os
from PIL import Image
fs=sorted(glob.glob('${DIR}/[0-9]*.png'))
for k in range(0,len(fs),6):
    ims=[Image.open(f).convert('RGB') for f in fs[k:k+6]]
    w,h=ims[0].size
    sh=Image.new('RGB',(w*2,h*3),(0,0,0))
    for i,im in enumerate(ims): sh.paste(im,((i%2)*w,(i//2)*h))
    sh.save('${DIR}/ark-%02d.png'%(k//6+1))
print(len(fs),'bilder')
`], { stdio: 'inherit' });
