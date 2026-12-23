// Balansrundan: sparfiler från före balansrundan i riktiga spelet. Ett företag som sitter fast (kassan långt under noll, lånet
// taget) ska få förskottet, kunna ta sig tillbaka genom att bara följa lappen, och ingen tomt eller stjärna får försvinna.
//   node tools/balans-prov.mjs <sparfil.json> [bildmapp] [sv|en] [BREDDxHÖJD]     sparfil: { level, saves: {i: S}, stars: {i: [..]} }
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './serve.mjs';
const [fil, mapp = 'shots/balans', lang = 'sv', mat = '812x375'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(fil, 'utf8')), ID = ['jarnvag', 'hamnen', 'koncern', 'fri'], [bw, bh] = mat.split('x').map(Number);
fs.mkdirSync(mapp, { recursive: true });
const PORT = 21000 + Math.floor(Math.random() * 9000), srv = await startServer(PORT), br = await chromium.launch(), fel = [];
const page = await br.newPage({ viewport: { width: bw, height: bh }, deviceScaleFactor: 2, locale: lang === 'en' ? 'en-US' : 'sv-SE' });
page.on('console', (m) => { if (m.type() === 'error') fel.push('console: ' + m.text()); }); page.on('pageerror', (e) => fel.push('pageerror: ' + e.message));
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.addInitScript(({ D, ID }) => {
  if (localStorage.getItem('prov')) return; localStorage.setItem('prov', '1');
  const st = {}; for (const [i, s] of Object.entries(D.saves)) { s.introShown = true; s.tut = { done: 1 }; localStorage.setItem('toytycoon.save.' + ID[i], JSON.stringify(s)); st[ID[i]] = D.stars[i] || s.stars; }
  localStorage.setItem('toytycoon.prog', JSON.stringify({ stars: st, last: ID[D.level] === undefined ? 0 : D.level, days: [], started: true }));
  localStorage.setItem('toytycoon.gavor', JSON.stringify({ ix: 3, last: '2026-12-01', streak: 1, best: 6 }));
}, { D, ID });
await page.goto(`http://127.0.0.1:${PORT}/`); await page.waitForFunction(() => window.__st?.G?.sceneName === 'start', null, { timeout: 60000 }); await page.waitForTimeout(4000);
const bild = (n) => page.screenshot({ path: path.join(mapp, `${lang}-${n}.png`) });
const lage = () => page.evaluate(() => { const S = __st.G.sim.S, m = S.lastMonth || {}; return { ar: S.year + ':' + (S.month + 1), kassa: Math.round(S.cash), folk: S.staff.length, lon: __st.G.sim.salaries(), lager: __st.G.sim.stockTotal(), sald: m.sold, in: m.revenue, slappta: S.stats.released, lan: S.loan, hjalp: S.help, lapp: __st.G.game.nextStep().txt, kort: !!__st.G.game.st.cashCard, stjarnor: S.stars.map(Number).join('') }; });
console.log('tomter öppna', await page.evaluate(() => [0, 1, 2, 3].map((i) => __st.G.levelOpen(i))), 'mål', await page.evaluate((i) => { __st.G.playLevel(i); return __st.G.sim.L.goals.map((g) => g.t + ' ' + g.n).join(', '); }, D.level));
await bild('0-start'); console.log('laddad', JSON.stringify(await lage()));
// spelet ska ha hunnit rita och gå en stund (datorn kan vara belastad), och en ny beställning stängs först
await page.waitForFunction(() => __st.G.sim.t > 1.5, null, { timeout: 60000 }).catch(async () => { fel.push('spelet går inte: ' + await page.evaluate(() => JSON.stringify([__st.G.sim.t, __st.G.sim.speed, document.hidden, Object.entries(__st.G.game?.st || {}).filter(([, v]) => v).map(([k]) => k)]))); }); await page.evaluate(() => { const st = __st.G.game.st; st.orderCard = false; st.monthRep = false; st.offer = null; }); await page.waitForTimeout(2500); await bild('1-kort'); console.log('efter 2,5 s', JSON.stringify(await lage()));
// tryck på den gröna knappen (se över laget, eller ta emot) tills kassan är över noll
for (let k = 0; k < 40; k++) {
  const h = await page.evaluate(() => __st.G.sim.helpOffer()); if (!h) break;
  if (h.over) {   // «Minska laget» i kortet och Ja i frågan, som spelaren gör
    const p = await page.evaluate(async () => { const g = __st.G.game; g.st.panel = null; g.st.cashCard = true; await new Promise((r) => setTimeout(r, 700)); return { r: (await import('./js/guide.js')).guide.rect('cash:team'), W: (await import('./js/ui.js')).ui.W }; });
    await bild('2-laget'); const f = bw / p.W; await page.mouse.click((p.r.x + p.r.w / 2) * f, (p.r.y + p.r.h / 2) * f); await page.waitForTimeout(400); await bild('2-laget-fraga');
    console.log('frågan', await page.evaluate(() => __st.G.game.st.confirm?.text)); await page.evaluate(() => { const st = __st.G.game.st; st.confirm.go(); st.confirm = null; }); await page.waitForTimeout(200); console.log('efter minskat lag', JSON.stringify(await lage())); continue;
  }
  const b = await page.evaluate(async () => { const g = __st.G.game; g.st.panel = null; g.st.cashCard = true; await new Promise((r) => setTimeout(r, 700)); const { guide } = await import('./js/guide.js'), { ui } = await import('./js/ui.js'); return { r: guide.rect('cash:loan'), W: ui.W }; });
  await bild('2-forskott'); if (!b.r) { fel.push('kortet ritades inte'); break; } const f = bw / b.W; await page.mouse.click((b.r.x + b.r.w / 2) * f, (b.r.y + b.r.h / 2) * f); await page.waitForTimeout(400);
}
await page.waitForTimeout(600); await bild('3-efter'); console.log('efter förskott', JSON.stringify(await lage()));
await page.evaluate(() => __st.G.goto('map')); await page.waitForTimeout(400); await bild('4-karta');
await page.evaluate(() => __st.G.menus.show('gift')); await page.waitForTimeout(300); await bild('5-gava');
await page.evaluate(() => __st.G.menus.show('shop')); await page.waitForTimeout(300); await bild('6-butik');
console.log(fel.length ? fel.join('\n') : 'Inga sidfel'); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
