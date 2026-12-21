// Bilderna till App Store-händelsen Leksaksmässan (app/tools/asc-event.mjs, rapporten 21 dec p23) ur riktigt spel:
// kortet 1920×1080 (kort.jpg) är mässans resultat med din leksak som vinnare, och sidan 1080×1920 (sida.jpg) är
// mässans två skärmar (välj leksaker, resultatet) på spelets prickiga affischbakgrund. Inga rubriker: App Store skriver
// händelsens namn själv.
//   node tools/event-bilder.mjs [en|sv]  → app/store/event/massan/<en|sv>/kort.jpg + sida.jpg
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { bygg } from './foretag.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8600 + Math.floor(Math.random() * 300);
const SPRAK = process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const lang of SPRAK) {
    const ut = path.join(ROOT, 'app', 'store', 'event', 'massan', lang);
    fs.mkdirSync(ut, { recursive: true });
    const page = await br.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: lang === 'en' ? 'en-US' : 'sv-SE' });
    const errs = [];
    page.on('pageerror', (x) => errs.push(x.message));
    await page.addInitScript((l) => { try { localStorage.clear(); localStorage.setItem('toytycoon.lang', l); } catch { /* */ } }, lang);
    await page.route('https://**', (r) => r.fulfill({ status: 204, body: '' }));
    await page.goto(`http://127.0.0.1:${PORT}/index.html`);
    await page.waitForFunction(() => window.__st?.scene === 'start');
    console.log(lang, (await page.evaluate(bygg, lang)).join(' · '));
    const ev = (f, a) => page.evaluate(f, a);
    const lugn = () => ev(() => { const g = window.__st.G.game; Object.assign(g.st, { sel: null, panel: null, report: null, star: null, intro: null, orderCard: false, offer: false, monthRep: false, toast: null, cashCard: false, confirm: null }); g.st.ticker.length = 0; if (window.__st.G.sim.events) window.__st.G.sim.events.card = null; });
    // mässan öppnar: välj leksaker
    await lugn();
    await ev(() => { const G = window.__st.G; G.sim.S.products.forEach((p, i) => { p.score = Math.max(p.score, 8.6 - i * 0.3); }); G.game.openFair(); });
    await wait(700);
    const valj = await page.screenshot({ type: 'png' });
    // resultatet: din leksak vinner, konfettin är igång
    await ev(async () => { const G = window.__st.G, S = G.sim.S; const { runFair } = await import('/js/fair.js'); S.fair.rivals.forEach((r) => { r.score = Math.min(r.score, 7.2); }); runFair(S, G.sim.demandOf); G.game.st.fair.rt = performance.now(); G.game.st.fair.shown = 0; });
    await wait(5200);
    const res = await page.screenshot({ type: 'png' });
    fs.writeFileSync(path.join(ut, 'kort.png'), res);
    await page.close();
    // sidan 1080×1920: bakgrunden från tomtkartan och de två skärmarna staplade
    const p2 = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await p2.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0"><canvas id="c" width="1080" height="1920"></canvas></body>');
    await p2.evaluate(async ([a, b]) => {
      const c = document.getElementById('c').getContext('2d');
      c.imageSmoothingEnabled = false;
      c.fillStyle = '#3a2a55'; c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = '#46336a'; for (let y = 8; y < 1920; y += 16) for (let x = (y / 16) % 2 ? 0 : 8; x < 1080; x += 16) c.fillRect(x, y, 4, 4);
      const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + src; });
      const [i1, i2] = await Promise.all([img(a), img(b)]);
      const h = Math.round(1080 * i1.height / i1.width), gap = 64, y0 = Math.round((1920 - 2 * h - gap) / 2);
      for (const [im, y] of [[i1, y0], [i2, y0 + h + gap]]) { c.fillStyle = '#17151a'; c.fillRect(0, y - 8, 1080, h + 16); c.drawImage(im, 0, 0, im.width, im.height, 0, y, 1080, h); }
    }, [valj.toString('base64'), res.toString('base64')]);
    await p2.locator('#c').screenshot({ path: path.join(ut, 'sida.jpg'), type: 'jpeg', quality: 92 });
    await p2.close();
    // kortet som jpg
    const p3 = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await p3.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0"><img src="data:image/png;base64,${res.toString('base64')}" style="display:block;width:1920px;height:1080px;image-rendering:pixelated"></body>`);
    await p3.screenshot({ path: path.join(ut, 'kort.jpg'), type: 'jpeg', quality: 92 });
    await p3.close();
    fs.unlinkSync(path.join(ut, 'kort.png'));
    console.log(lang, '✓ kort.jpg, sida.jpg', errs.length ? '✗ ' + errs.join(' | ') : '');
  }
} finally { await br.close(); srv.close?.(); }
process.exit(0);
