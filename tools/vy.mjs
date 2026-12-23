// Skärmbilder i liggande iPhone-mått med ön och hemlinjen, som i appen (env(safe-area-inset-*) låtsas: 47 pt på
// sidorna, 21 pt nedtill). För att se ändringarna från apprapporten 17 dec före och efter.
//   node tools/vy.mjs [scen,scen,…] [bredd] [höjd] [en]   →  shots/vy/<scen>.jpg
// Scenerna: start, ny (nytt spel), guide, foretag, bygg, personal, butik, manad, lansera, nyheter, leksaker
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
import { bygg } from './foretag.mjs';

const want = (process.argv[2] || 'start,ny,foretag,manad,personal,butik').split(',');
const VW = +(process.argv[3] || 844), VH = +(process.argv[4] || 390), EN = process.argv[5] === 'en';
const OUT = process.env.VY_OUT || 'shots/vy', SUF = process.env.VY_SUF || '', SEED = +(process.env.VY_SEED || 0);
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8100 + Math.floor(Math.random() * 800);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [];

async function sida() {
  const ctx = await br.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: EN ? 'en-US' : 'sv-SE' });
  await ctx.addInitScript(([en, tips]) => {
    try { localStorage.clear(); localStorage.setItem('toytycoon.lang', en ? 'en' : 'sv'); if (!tips) localStorage.setItem('toytycoon.tips', JSON.stringify({ done: { decor: 1, full: 1, move: 1, room: 1 } })); } catch { /* */ }
    const gcs = window.getComputedStyle;
    window.getComputedStyle = function (el, p) {
      const r = gcs.call(this, el, p);
      if (el && el.style && /safe-area-inset/.test(el.style.cssText)) return new Proxy(r, { get: (o, k) => (k === 'paddingLeft' || k === 'paddingRight') ? '47px' : k === 'paddingBottom' ? '21px' : (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });
      return r;
    };
  }, [EN, !!process.env.VY_TIPS]);
  if (SEED) await ctx.addInitScript((s) => { let a = s; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, SEED);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await page.route('https://toytycoon.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.route('https://appar.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"appar":[]}' }));
  await page.goto(`http://127.0.0.1:${PORT}/index.html`);
  await page.waitForFunction(() => window.__st?.scene === 'start', null, { timeout: 30000 });
  await page.waitForTimeout(900);
  return { page, ctx };
}
const shot = async (page, name) => { await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/${name}${SUF}.${SUF ? 'png' : 'jpg'}`, ...(SUF ? {} : { type: 'jpeg', quality: 85, scale: 'css' }) }); console.log('📸', `${OUT}/${name}.jpg`); };
const ev = (page, f, a) => page.evaluate(f, a);

const SCEN = {
  async start(page) { await shot(page, 'start'); },
  async start2(page) { await ev(page, () => { const G = window.__st.G; G.playLevel(0, true); G.sim.S.month = 2; G.sim.S.cash = 14302; G.sim.S.stars[0] = true; G.persist(); G.goto('start'); }); await shot(page, 'start2'); },
  async ny(page) { await ev(page, () => window.__st.G.playLevel(0, true)); await page.waitForTimeout(500); await shot(page, 'ny'); },
  async guide(page) { await ev(page, () => window.__st.G.playLevel(0, true)); await page.waitForTimeout(400); await ev(page, () => window.__st.G.game.openPanel('build')); await shot(page, 'guide'); },
  async foretag(page) {
    await ev(page, bygg, EN ? 'en' : 'sv');
    await ev(page, () => { const g = window.__st.G.game; g.st.sel = null; g.st.panel = null; g.st.report = null; g.st.star = null; g.st.intro = null; });
    await shot(page, 'foretag');
  },
  async bygg(page) { await SCEN.foretag0(page); await ev(page, () => window.__st.G.game.startBuild('lab')); await shot(page, 'bygg'); },
  async dra(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const g = window.__st.G.game; g.startBuild('toilet'); const gh = g.st.ghost, cam = g.cam; const ux = ((gh.x + gh.w) * 24 - cam.x) * cam.z, uy = ((gh.y + gh.h) * 24 - cam.y) * cam.z; g.pointerDown(ux - 3, uy - 3); g.pointerMove(ux + 30, uy + 26); });
    await shot(page, 'dra');
  },
  async morgon(page) {
    await SCEN.foretag0(page);
    for (const [n, f] of [['morgon1', 14], ['morgon2', 14], ['morgon3', 20]]) {
      await ev(page, (f0) => { const G = window.__st.G, sim = G.sim, w = sim.w; if (!window.__m0) { window.__m0 = 1; sim.agents.clear(); sim.S.min = 7 * 60 + 40; sim.S.phase = 'day'; } sim.paused = true; for (let i = 0; i < f0; i++) { sim.paused = false; sim.update(1 / 30); } sim.paused = true; G.game.centerOn(w.ex, w.H - 5); }, f);
      await shot(page, n);
    }
  },
  async lastbil(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const sim = window.__st.G.sim; sim.speed = 1; sim.truck = null; for (const [k, a] of sim.agents) if (a.ref?.vk === 'driver') sim.agents.delete(k); sim.S.phase = 'night'; sim.night = 1.39; sim.update(1 / 30); sim.S.min = 9 * 60 + 29; for (let i = 0; i < 200 && !sim.truck; i++) sim.update(1 / 30); sim.paused = true; });
    for (const [n, f] of [['lastbil1', 20], ['lastbil2', 30], ['lastbil3', 150], ['lastbil4', 150]]) {
      await ev(page, (f0) => { const G = window.__st.G, sim = G.sim; for (let i = 0; i < f0; i++) { sim.paused = false; sim.update(1 / 30); sim.paused = true; } if (sim.truck) G.game.centerOn(sim.truck.x + 1, sim.truck.y - 2); window.__lb = { t: sim.truck?.t, d: !!sim.truck?.driver }; }, f);
      console.log(n, JSON.stringify(await ev(page, () => window.__lb)));
      await shot(page, n);
    }
  },
  async fira(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G; G.game.celebrate(G.sim.S.products[0]); });
    await page.waitForTimeout(200); await shot(page, 'fira1');
    await page.waitForTimeout(2600); await shot(page, 'fira2');
  },
  async fabrik(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, () => {
      const G = window.__st.G, sim = G.sim; sim.speed = 1; sim.paused = true; let carry = 0, maxC = 0;
      for (let i = 0; i < 1500; i++) { sim.S.evAt = 0; if (sim.events.card) sim.events.choose(1); sim.paused = false; sim.update(1 / 30); sim.paused = true; maxC = Math.max(maxC, sim.cartons || 0); for (const a of sim.agents.values()) if (a.carry && a.ref.role === 'stock') carry++; }
      while (sim.S.min < 11 * 60 || sim.S.min > 16 * 60 || sim.S.phase !== 'day') { sim.S.evAt = 0; if (sim.events.card) sim.events.choose(1); sim.paused = false; sim.update(1 / 30); sim.paused = true; }
      G.game.cam.z = 2;
      const o = [...sim.w.objs.values()].find((q) => q.key === 'packing_line'); window.__pk = o ? [o.x, o.y] : null; if (o) G.game.centerOn(o.x + 1, o.y);
      return { carry, maxC: +maxC.toFixed(2), cart: +(sim.cartons || 0).toFixed(2), madeAgo: +(sim.t - (sim.madeAt ?? -99)).toFixed(1) };
    });
    console.log('fabrik', JSON.stringify(r));
    await ev(page, () => { const G = window.__st.G; G.sim.paused = false; G.sim.speed = 1; });
    await shot(page, 'fabrik');
  },
  async barn(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, () => {
      const G = window.__st.G, sim = G.sim, S = sim.S; sim.speed = 1;
      const step = () => { S.evAt = 0; if (sim.events.card) sim.events.choose(1); sim.paused = false; sim.update(1 / 30); sim.paused = true; };
      while (S.min < 10 * 60 || S.phase !== 'day') step();
      const pr = S.projects.find((p) => p.stage === 'test') || S.projects[0]; pr.stage = 'test'; pr.tp = 0;
      let first = null;
      for (let i = 0; i < 900; i++) { step(); const k = [...sim.agents.values()].filter((a) => a.ref.vk === 'kid' && a.goal === 'kid' && !a.path); if (k.length && first == null) first = i; if (k.length >= 2 && i > 300) break; }
      const kids = [...sim.agents.values()].filter((a) => a.ref.vk === 'kid'), par = [...sim.agents.values()].filter((a) => a.ref.vk === 'parent');
      const k0 = kids.find((a) => a.goal === 'kid') || kids[0];
      G.game.cam.z = 2; if (k0) G.game.centerOn(k0.x + 1, k0.y);
      return { kids: kids.length, playing: kids.filter((a) => a.goal === 'kid').length, parents: par.length, firstPlayGameMin: first == null ? null : +(first / 30 * 8).toFixed(0) };
    });
    console.log('barn', JSON.stringify(r));
    await shot(page, 'barn');
  },
  async mynt(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G, S = G.sim.S; G.sim.paused = true; G.sim.hooks.onDayEnd({ ...S.lastMonth, revenue: Math.max(20000, S.lastMonth.revenue) }); });
    await page.waitForTimeout(150); await shot(page, 'mynt1');
    await page.waitForTimeout(200); await shot(page, 'mynt2');
  },
  async lapp(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const g = window.__st.G.game; g.openPanel('staff', 'designer'); g.toast('Farid är anställd!'); g.toast('Prototypen av «Robo Rex» är klar!'); });
    await shot(page, 'lapp1');
    await ev(page, () => { const g = window.__st.G.game; g.st.panel = null; g.st.toast = { txt: 'Prototypen av «Robo Rex» är klar! Barnen kommer och testar den i lekrummet.', life: 3 }; });
    await shot(page, 'lapp2');
  },
  async klocka(page) {
    await SCEN.foretag0(page);
    await shot(page, 'klocka1');
    await ev(page, () => { const G = window.__st.G, S = G.sim.S; S.year = 1958; S.month = 3; });
    await shot(page, 'klocka2');
    await ev(page, () => { const G = window.__st.G, S = G.sim.S; const p = { ...S.products[0], hit: 'c_click' }; G.game.celebrate(p); });
    await page.waitForTimeout(500); await shot(page, 'klocka3');
  },
  async order(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const S = window.__st.G.sim.S; S.order = null; S.orderDay = null; });
    await page.waitForTimeout(1500);
    console.log('order', JSON.stringify(await ev(page, () => window.__st.G.sim.S.order)));
    await shot(page, 'order1');
    await ev(page, () => { const G = window.__st.G, S = G.sim.S; G.game.st.orderCard = false; });
    await shot(page, 'order2');
    await ev(page, () => { const G = window.__st.G, S = G.sim.S, o = S.order; let p = S.products.find((q) => (!o.line || q.line === o.line)); if (p) { p.d.c1 = o.c || p.d.c1; p.sold += o.n; } G.sim.hooks.onDayEnd({ ...S.lastMonth }); });
    await page.waitForTimeout(600);
    console.log('klar', JSON.stringify(await ev(page, () => ({ done: window.__st.G.sim.S.order.done, cash: window.__st.G.sim.S.cash }))));
    await shot(page, 'order3');
  },
  async massa(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G; G.sim.S.fair = null; G.game.st.orderCard = false; G.game.openFair(); });
    await shot(page, 'massa1');
    await ev(page, () => { const G = window.__st.G; G.game.st.toast = null; });
    await ev(page, async () => { const G = window.__st.G; const m = await import('./js/fair.js'); m.runFair(G.sim.S, G.sim.demandOf); });
    await shot(page, 'massa2');
    console.log('massa', JSON.stringify(await ev(page, () => { const F = window.__st.G.sim.S.fair; return { win: F.res.win, cash: F.res.cash, cost: F.res.cost, rows: F.res.rows.map((r) => [r.name, r.score, r.n]) }; })));
  },
  async duell(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, () => {
      const G = window.__st.G, sim = G.sim, S = sim.S; sim.speed = 3; S.month = 11; G.game.st.orderCard = false;
      for (let i = 0; i < 6000 && S.month === 11; i++) { S.evAt = 0; if (sim.events.card) sim.events.choose(1); sim.paused = false; sim.update(1 / 30); sim.paused = true; }
      const d = G.game.st.duel; return { month: S.month, duel: d ? d.rows : null, xmas: S.lastMonth.xmas };
    });
    console.log('duell', JSON.stringify(r));
    await page.waitForTimeout(2000); await shot(page, 'duell1');
    await page.waitForTimeout(3500); await shot(page, 'duell2');
  },
  async serie(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, () => {
      const G = window.__st.G, S = G.sim.S; G.game.st.orderCard = false; G.game.st.toast = null;
      const pr = S.projects[0]; pr.stage = 'ready'; G.game.openLaunch(pr);
      const c = G.sim.seriesCands(pr.d.line); G.game.st.launch.seq = c.length ? 1 : 0;
      return { line: pr.d.line, cands: c.map((p) => [p.name, p.sold, G.sim.seriesFans(p)]) };
    });
    console.log('serie', JSON.stringify(r));
    await shot(page, 'serie1');
    const r2 = await ev(page, () => {
      const G = window.__st.G, S = G.sim.S, L1 = G.game.st.launch, cur = G.sim.seriesCands(L1.pr.d.line)[0];
      const before = G.sim.demandOf(cur);
      const p = G.sim.launch(L1.pr, 'none', L1.price, cur.id); G.game.st.launch = null;
      return { part: p.part, fans: p.fans, series: p.series, d0: before, d1: G.sim.demandOf(cur), dNew: G.sim.demandOf(p) };
    });
    console.log('serie2', JSON.stringify(r2));
    await ev(page, () => { const G = window.__st.G; G.game.st.celebrate = null; G.game.openPanel('toys', 'shop'); });
    await shot(page, 'serie2');
  },
  async museum(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, async () => {
      const G = window.__st.G, g = G.game, sim = G.sim, S = sim.S, w = sim.w; g.st.orderCard = false;
      const W0 = await import('./js/world.js');
      // huset är fullt: marknadsavdelningen får bli museum
      const old = [...w.rooms.values()].find((q) => q.type === 'marketing'); if (!old) return { fel: 'ingen marknadsavdelning' };
      const [ox, oy, ow, oh] = [old.x, old.y, old.w, old.h]; W0.demolishRoom(w, old);
      const room = W0.buildRoom(w, 'museum', ox, oy, Math.min(9, ow), Math.min(7, oh)); if (!room) return { fel: W0.canPlaceRoom(w, 'museum', ox, oy, Math.min(9, ow), Math.min(7, oh)).why, r: [ox, oy, ow, oh] };
      g.st.mode = null; g.st.ghost = null; sim.afterBuild();
      let n = 0; for (let y = room.y + 1; y < room.y + room.h - 1 && n < 4; y += 2) for (let x = room.x + 1; x < room.x + room.w - 1 && n < 4; x += 2) if (W0.placeDecor(w, 'display_case', x, y)) n++;
      sim.afterBuild?.();
      sim.speed = 1; const step = () => { S.evAt = 0; if (sim.events.card) sim.events.choose(1); sim.paused = false; sim.update(1 / 30); sim.paused = true; };
      while (S.min < 10 * 60 || S.phase !== 'day') step();
      const c0 = S.cash; for (let i = 0; i < 900; i++) step();
      g.cam.z = 2; g.centerOn(room.x + room.w / 2, room.y + room.h / 2); window.__room = room.id;
      return { cases: n, room: [room.x, room.y, room.w, room.h], visitors: [...sim.agents.values()].filter((a) => a.ref.vk === 'museum').length, fee: sim.museumFee(), museum: S.monthMuseum, n: S.monthMuseumN };
    });
    console.log('museum', JSON.stringify(r));
    await shot(page, 'museum');
  },
  async dela(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G; G.game.st.orderCard = false; G.game.st.toast = null; G.game.celebrate(G.sim.S.products[0]); });
    await page.waitForTimeout(3200); await shot(page, 'dela1');
    const url = await ev(page, () => { const G = window.__st.G; return G.game.shareCard(G.sim.S.products[0]).toDataURL('image/png'); });
    fs.writeFileSync(`${OUT}/dela-kort.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('📸', `${OUT}/dela-kort.png`);
  },
  async kurs(page) {
    await SCEN.foretag0(page);
    const r = await ev(page, () => {
      const G = window.__st.G, sim = G.sim, S = sim.S; G.game.st.orderCard = false; G.game.st.toast = null;
      const p = S.staff.find((q) => q.role === 'worker' && q.skill < 5); const s0 = p.skill;
      const res = sim.sendCourse(p);
      const other = [...sim.agents.values()].find((a) => a.kind === 'p' && a.ref !== p); if (other) G.game.st.sel = { kind: 'agent', id: other.id };
      return { name: p.name, s0, res, away: p.away, agent: sim.agents.has('p' + p.id) };
    });
    console.log('kurs', JSON.stringify(r));
    await shot(page, 'kurs1');
    const r2 = await ev(page, () => {
      const G = window.__st.G, sim = G.sim, S = sim.S, p = S.staff.find((q) => q.away > 0); const id = p.id;
      const m0 = S.month; sim.speed = 3; G.game.st.panel = null;
      for (let i = 0; i < 20000 && (S.month - m0 + 12) % 12 < 2; i++) { S.evAt = 0; if (sim.events.card) sim.events.choose(1); for (const k of ['duel', 'report', 'fair', 'orderCard', 'monthRep', 'star']) G.game.st[k] = null; sim.paused = false; sim.update(1 / 30); sim.paused = true; }
      while (S.phase !== 'day') { sim.paused = false; sim.update(1 / 30); sim.paused = true; }
      const q = S.staff.find((x) => x.id === id); return { skill: q.skill, away: q.away };
    });
    console.log('kurs2', JSON.stringify(r2));
  },
  async pengar(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G; G.game.st.orderCard = false; G.game.st.toast = null; G.game.st.toastQ = []; G.sim.S.cash = 100; G.game.openPanel('staff', 'designer'); });
    await ev(page, () => { const g = window.__st.G.game; g.noMoney(); });
    await shot(page, 'pengar1');
    await ev(page, () => { window.__st.G.openShop('kassa1', 'pengar'); });
    await shot(page, 'pengar2');
  },
  async erbjudande(page) {
    await SCEN.foretag0(page);
    await ev(page, async () => { const G = window.__st.G; G.game.st.orderCard = false; G.game.st.toast = null; G.game.st.toastQ = []; const m = await import('./js/offer.js'); m._offer.n = 3; m._offer.at = 0; });
    await page.waitForTimeout(1600);
    console.log('erbjudande', JSON.stringify(await ev(page, () => ({ offer: window.__st.G.game.st.offer }))));
    await shot(page, 'erbjudande1');
    await ev(page, () => { const G = window.__st.G; G.game.st.offer = false; });
    await shot(page, 'erbjudande2');
    await ev(page, () => { window.__st.G.openShop('starter', 'erbjudande'); });
    await shot(page, 'erbjudande3');
  },
  async retro(page) {
    await SCEN.foretag0(page);
    const go = (st0, own) => ev(page, async ([st1, own1]) => {
      const G = window.__st.G, g = G.game; g.st.orderCard = false; g.st.toast = null; g.st.toastQ = [];
      const k = await import('./js/kop.js'); if (own1) k.kop.own.retro = true; else delete k.kop.own.retro;
      if (!g.st.designer) { g.openDesigner(); g.st.designer.start('figure'); }
      g.st.designer.ds.step = st1;
    }, [st0, own]);
    for (const [n, st0, own] of [['retro1', 1, false], ['retro2', 5, false], ['retro3', 10, false], ['retro5', 1, true], ['retro6', 10, true]]) { await go(st0, own); await shot(page, n); }
    await ev(page, async () => { const k = await import('./js/kop.js'); delete k.kop.own.retro; window.__st.G.openShop('retro', 'designer'); });
    await shot(page, 'retro4');
  },
  async forska(page) { await SCEN.foretag0(page); await ev(page, () => { const g = window.__st.G.game; g.st.orderCard = false; g.openPanel('research'); }); await shot(page, 'forska'); },
  async personal(page) { await SCEN.foretag0(page); await ev(page, () => window.__st.G.game.openPanel('staff', 'designer')); await shot(page, 'personal'); },
  async leksaker(page) { await SCEN.foretag0(page); await ev(page, () => window.__st.G.game.openPanel('toys', 'shop')); await shot(page, 'leksaker'); },
  async nyheter(page) { await SCEN.foretag0(page); await ev(page, () => window.__st.G.game.openPanel('toys', 'news')); await shot(page, 'nyheter'); },
  async manad(page) { await SCEN.foretag0(page); await ev(page, () => { window.__st.G.game.st.monthRep = true; }); await shot(page, 'manad'); },
  async butik(page) { await ev(page, () => window.__st.G.menus.show('shop')); await shot(page, 'butik'); },
  async lansera(page) {
    await SCEN.foretag0(page);
    await ev(page, () => { const G = window.__st.G, S = G.sim.S; const pr = S.projects[0]; if (pr) { pr.stage = 'ready'; G.game.openLaunch(pr); } });
    await shot(page, 'lansera');
  },
  async foretag0(page) {
    if (await ev(page, () => window.__st.G.sim?.S?.level === 1)) return;
    await ev(page, bygg, EN ? 'en' : 'sv');
    await ev(page, () => { const g = window.__st.G.game; g.st.sel = null; g.st.panel = null; g.st.report = null; g.st.star = null; g.st.intro = null; });
  },
};

for (const n of want) {
  if (!SCEN[n]) { console.log('okänd scen', n); continue; }
  const { page, ctx } = await sida();
  try { await SCEN[n](page); } catch (e) { errs.push(n + ': ' + e.message); }
  await ctx.close();
}
await br.close(); srv.close?.();
console.log(errs.length ? '✗ fel:\n' + errs.join('\n') : '✓ inga fel');
process.exit(errs.length ? 1 : 0);
