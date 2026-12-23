// Förpackningarna i designerns förhandsvisning: varje sort med en figur och en bil → shots/pack-prov.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const PORT = 8000 + Math.floor(Math.random() * 900) + 100;
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 956, height: 440 }, deviceScaleFactor: 2, locale: 'sv-SE' });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/`);
await page.waitForFunction(() => window.__st?.G?.sceneName === 'start', null, { timeout: 120000 }); await page.waitForTimeout(500);
await page.evaluate(() => { localStorage.clear(); const G = window.__st.G; G.levelOpen = () => true; G.playLevel(1, true); G.sim.S.tut = { done: 1 }; });
fs.mkdirSync('shots/pack', { recursive: true });
const packs = ['pk_bag', 'pk_box', 'pk_window', 'pk_blister', 'pk_collector', 'pk_eco', 'pk_surprise'];
const files = [];
for (const line of ['figure', 'vehicle']) for (const pk of packs) {
  await page.evaluate(([l, p]) => {
    const g = window.__st.G.game; g.st.designer = null; g.openDesigner(); g.st.designer.start(l);
    const ds = g.st.designer.ds; ds.d.parts.pack = p; ds.step = ds.d ? (window.__packStep = 0) : 0;
  }, [line, pk]);
  const n = await page.evaluate(async (l) => (await import('/js/toys.js')).LINES[l].steps.findIndex((s) => s.id === 'pack'), line);
  await page.evaluate((k) => { window.__st.G.game.st.designer.ds.step = k; }, n);
  await page.waitForTimeout(200);
  const f = `shots/pack/${line}-${pk}.png`;
  await page.screenshot({ path: f });
  files.push(f);
}
await br.close(); srv.close();
execFileSync('python', ['-X', 'utf8', '-c', `
from PIL import Image
fs=${JSON.stringify(files)}
ims=[Image.open(f) for f in fs]
ims=[im.crop((int(im.width*0.25),int(im.height*0.09),int(im.width*0.5),int(im.height*0.54))) for im in ims]
w,h=ims[0].size
sh=Image.new('RGB',(w*7,h*2))
for i,im in enumerate(ims): sh.paste(im,((i%7)*w,(i//7)*h))
sh.save('shots/pack-prov.png')
`]);
console.log(errs.length ? errs.join('\n') : 'Inga fel', files.length);
