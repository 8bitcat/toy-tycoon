// De första minuterna på riktigt, utan spolning: en ny spelare följer guidens pil och sedan lappen.
//   node tools/start-prov.mjs [minuter] [sv|en] [BREDDxHÖJD] [bildmapp]
// Skriver när kassan växer första gången, guidens slut och sidfel. Tiden är spelets egen (dt), så en seg dator ger rätt tal.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const [min = '8', lang = 'sv', mat = '390x844', mapp = 'shots/start'] = process.argv.slice(2), [bw, bh] = mat.split('x').map(Number);
fs.mkdirSync(mapp, { recursive: true });
const PORT = 21000 + Math.floor(Math.random() * 9000), srv = await startServer(PORT), br = await chromium.launch(), fel = [];
const page = await br.newPage({ viewport: { width: bw, height: bh }, deviceScaleFactor: 2, locale: lang === 'en' ? 'en-US' : 'sv-SE' });
page.on('console', (m) => { if (m.type() === 'error') fel.push('console: ' + m.text()); }); page.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/`);
await page.waitForFunction(() => window.__st?.G?.sceneName === 'start', null, { timeout: 120000 });
await page.screenshot({ path: `${mapp}/${lang}-0-start.png` });
await page.evaluate(() => {
  localStorage.clear(); __st.G.playLevel(0, true);
  // spelets tid: samma tak på 0,1 s per bild som main.js
  window.__P = { t: 0, ev: [] }; let last = performance.now(), cash = __st.G.sim.S.cash, fo = 0;
  const f = (n) => { P.t += Math.min(0.1, (n - last) / 1000); last = n; const c = __st.G.sim.S.cash; if (!fo && __st.G.sim.S.firstOrder) { fo = 1; P.ev.push([Math.round(P.t), 'förskottet på första leksaken']); } if (c > cash) P.ev.push([Math.round(P.t), '+' + Math.round(c - cash)]); cash = c; requestAnimationFrame(f); }, P = window.__P; requestAnimationFrame(f);
});
let last = '', n = 0, still = 0, klar = 0; const t0 = Date.now();
while (Date.now() - t0 < min * 60000 * 3) {
  await page.waitForTimeout(500);
  const s = await page.evaluate(() => { const G = __st.G, g = G.game; return { a: g?.tutAt || null, W: 0, done: !!G.sim.S.tut?.done, t: __P.t, lapp: g?.nextStep?.()?.txt }; });
  if (s.t > min * 60) break;
  if (s.done && !klar) { klar = Math.round(s.t); console.log('guiden klar efter', klar, 's'); }
  // efter guiden: rutorna stängs som med knappen, så att klockan går vidare
  if (s.done) await page.evaluate(() => { const st = __st.G.game.st; st.celebrate = st.report = st.offer = null; st.monthRep = st.orderCard = st.star = false; __st.G.sim.paused = false; if (__st.G.sim.events.card) __st.G.sim.events.choose(0); });
  const key = s.a ? s.a.id + '|' + s.a.label.replace(/\d+:\d+/, '') : 'lapp|' + s.lapp;
  if (key !== last) { last = key; still = 0; n++; console.log(String(Math.round(s.t)).padStart(4), 's', key); if (n % 5 === 1) await page.screenshot({ path: `${mapp}/${lang}-${String(n).padStart(2, '0')}.png` }); } else still++;
  if (!s.a || /^Vänta|^Wait/.test(s.a.label) || !(still < 1 || still % 4 === 0)) continue;
  const k = bw / s.a.W0 || bw / await page.evaluate(async () => (await import('./js/ui.js')).ui.W), x = s.a.x * k, y = s.a.y * k + (s.a.up ? -4 : 4) * k;
  if (/^Dra|^Drag/.test(s.a.label)) { await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(x + i * 7 * k, y + i * 3 * k); await page.mouse.up(); } else await page.mouse.click(x, y);
}
await page.screenshot({ path: `${mapp}/${lang}-slut.png` });
const r = await page.evaluate(() => ({ t: Math.round(__P.t), ev: __P.ev.slice(0, 12), kassa: Math.round(__st.G.sim.S.cash), slappta: __st.G.sim.S.stats.released, sald: __st.G.sim.S.stats.sold }));
console.log(JSON.stringify(r)); console.log('första pengarna efter', r.ev[0]?.[0], 's'); console.log(fel.length ? fel.join('\n') : 'Inga sidfel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
