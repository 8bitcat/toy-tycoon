// Felsökning: var är personalen mitt på arbetsdagen? node tools/dbg-personal.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { bygg } from './foretag.mjs';
const PORT = 8000 + Math.floor(Math.random() * 900) + 100;   // slumpad: fasta portar krockade med andra sessioners servrar
const srv = await startServer(PORT);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 956, height: 440 } });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.addInitScript(() => { localStorage.clear(); localStorage.setItem('toytycoon.lang', 'sv'); });
await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await page.goto(`http://127.0.0.1:${PORT}/index.html`);
await page.waitForFunction(() => window.__st?.scene === 'start');
console.log((await page.evaluate(bygg, 'sv')).join(' · '));
const dump = () => page.evaluate(async () => {
  const W = await import('/js/world.js');
  const sim = window.__st.G.sim, S = sim.S, w = sim.w;
  const out = [`${sim.dateText()} min ${S.min} agenter ${sim.agents.size} personal ${S.staff.length} bx ${w.bx} by ${w.by} bw ${w.bw} bh ${w.bh} ex ${w.ex} ey ${w.ey} W ${w.W} H ${w.H}`];
  out.push('rum: ' + [...w.rooms.values()].map((r) => `${r.type}@${r.x},${r.y} ${r.w}x${r.h} dörr ${JSON.stringify(r.door)}`).join(' | '));
  for (const p of S.staff) {
    const a = [...sim.agents.values()].find((x) => x.ref === p || x.ref === p.id);
    const room = a ? W.roomAt?.(w, Math.floor(a.x), Math.floor(a.y))?.type : '-';
    out.push(`${p.role.padEnd(10)} ${p.name.padEnd(18)} energi ${Math.round(p.energy ?? -1)} glad ${Math.round(p.happy ?? -1)} agent ${a ? `pose ${a.pose} goal ${JSON.stringify(a.goal)?.slice(0, 60)} wait ${a.wait} path ${a.path?.length ?? 0} @${a.x?.toFixed?.(1)},${a.y?.toFixed?.(1)} rum ${room} spot ${a.spot ? a.spot.use || a.spot.kind : '-'}` : 'SAKNAS'}`);
  }
  const keys = sim.agents.size ? Object.keys([...sim.agents.values()][0]) : [];
  out.push('agentfält: ' + keys.join(','));
  return out.join('\n');
});
console.log(await dump());
await br.close(); srv.close?.();
