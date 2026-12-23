// Rådet på lappen uppe till vänster (balansrundan 23 dec): vad företaget behöver härnäst, räknat ur simuleringen.
// game.js sätter texten och öppnar rätt ruta, balansagentens adapter följer samma råd utan skärm.
// Regeln: lappen ber aldrig om något som kostar mer än kassan tål. Förut sa den «Anställ» och «Köp en maskin» fast
// det var packlinan, ett fullt lager eller lönerna som stoppade, och den som följde den gick i konkurs utan väg ut.
import { ROOMS, ROLES, DECOR, ECON, MACHINES } from './data.js';
import { roomsOf, hasSpotFor, hasRoomSpot } from './world.js';

const MASKIN = { saw: 'saw_bench', sew: 'sewing_station', press: 'tin_press', mold: 'injection_molder' };

export function rad(sim) {
  const { S, w } = sim, m = S.lastMonth, rel = S.stats.released > 0;
  const has = (t) => roomsOf(w, t).length > 0, n = (r) => sim.roleCount(r);
  const fast = sim.fixed();
  // tål kassan köpet? Två månaders löner och drift ska finnas kvar, så att nästa leksak hinner ut
  const rad2 = (kr) => S.cash - kr >= fast * 2;
  const lon = (r) => Math.round((ROLES[r].salary + ROLES[r].per) * (1 + (S.year - 1950) * 0.012));
  const vinst = m ? m.revenue + (m.rea || 0) - (m.cost || 0) - m.salaries - m.upkeep : 0;
  // en anställning ska också rymmas i förra månadens vinst, eller så ska kassan räcka i ett halvår
  const tal = (r) => rad2(lon(r)) && (vinst >= lon(r) || S.cash > (fast + lon(r)) * 6);
  const rum = (t) => rad2(ROOMS[t].base + ROOMS[t].min[0] * ROOMS[t].min[1] * ECON.tilePrice) && hasRoomSpot(w, t);
  // en maskin som finns att köpa och får plats, annars ett fabriksgolv till, annars inget råd
  const kop = (key, extra) => {
    const d = DECOR[key];
    if ((d.need && !sim.researchDone(d.need)) || (d.y && S.year < d.y)) return null;
    if (!hasSpotFor(w, key)) return rum('factory') ? { id: 'bygg', typ: 'factory', varfor: 'fullt' } : null;
    return extra.saknas ? (S.cash >= d.price ? { id: 'maskin', key, need: MACHINES[key].kind, ...extra } : null) : rad2(d.price) ? { id: 'maskin', key, need: MACHINES[key].kind, ...extra } : null;
  };

  if (sim.broke()) return { id: 'kassa' };
  if (!has('design')) return { id: 'bygg', typ: 'design' };
  if (!n('designer')) return { id: 'anstall', role: 'designer' };
  if (!S.projects.length && !S.products.length) return { id: 'designa', forsta: true };
  if (!has('proto')) return { id: 'bygg', typ: 'proto' };
  if (!n('builder')) return { id: 'anstall', role: 'builder' };
  if (!has('factory')) return { id: 'bygg', typ: 'factory' };
  if (!n('worker')) return { id: 'anstall', role: 'worker' };
  // lekrummet finns men ingen testledare: nästa leksak kommer inte vidare
  if (has('play') && !n('tester') && S.projects.some((p) => p.stage === 'test') && S.cash >= lon('tester') * 1.5) return { id: 'anstall', role: 'tester' };
  const klar = S.projects.find((p) => p.stage === 'ready');
  if (klar) return { id: 'lansera', pr: klar };
  const miss = S.products.find((p) => p.active && !sim.canMake(p));
  const mk = miss && kop(sim.machineKinds().has('pack') ? MASKIN[miss.need] : 'packing_line', { saknas: true });
  if (mk) return mk;

  // lönerna äter upp kassan: minska laget i den roll som har folk över, innan pengarna är slut
  if (rel && m && vinst < 0 && S.cash < fast * 4) { const role = sim.spareRole(); if (role) return { id: 'laget', role }; }

  const flask = rel && m && m.missed >= 20 && m.missed > 0.25 * (m.dem || m.missed + m.sold) ? flaskhals() : null;
  if (flask) return flask;
  if ((rel || S.staff.some((p) => (p.stress || 0) > 0.55)) && !has('staff') && rum('staff')) return { id: 'bygg', typ: 'staff' };
  if (rel && !has('toilet') && rum('toilet')) return { id: 'bygg', typ: 'toilet' };
  if (sim.stockTotal() > ECON.stockNoWarehouse * 0.6 && !has('warehouse') && rum('warehouse')) return { id: 'bygg', typ: 'warehouse' };
  if (w.litter.size > 5 && !n('janitor') && tal('janitor')) return { id: 'anstall', role: 'janitor' };
  if (rel && !has('lab') && rum('lab')) return { id: 'bygg', typ: 'lab' };
  if (has('lab') && !n('researcher') && tal('researcher')) return { id: 'anstall', role: 'researcher' };
  if (n('researcher') && !S.research.cur && sim.availableResearch().length) return { id: 'forska' };
  if (S.stats.released >= 2 && !has('play') && rum('play')) return { id: 'bygg', typ: 'play' };
  if (has('play') && !n('tester') && tal('tester')) return { id: 'anstall', role: 'tester' };
  if (!S.projects.some((p) => p.stage === 'design') && S.cash >= sim.devGuess() + fast) return { id: 'designa' };
  // gott om pengar: väx, så att målen går att nå med lappens hjälp
  if (rel && m && vinst > 0 && S.cash > fast * 10) {
    for (const [role, bord] of [['designer', 'drafting_table'], ['builder', 'workbench']]) if (n(role) < 3) {
      if (n(role) < sim.roleCap(role)) return { id: 'anstall', role };
      if (hasSpotFor(w, bord) && rad2(DECOR[bord].price)) return { id: 'plats', key: bord, role };
    }
    const b = sim.BELT[S.belt || 0];
    if (b && S.cash > b.price + fast * 6) return { id: 'band' };
    if (!has('marketing') && rum('marketing')) return { id: 'bygg', typ: 'marketing' };
    if (has('marketing') && !n('marketer')) return { id: 'anstall', role: 'marketer' };
  }
  return { id: 'mal' };

  // vad som stoppade förra månaden: lastningen, materialet, packlinan, maskinerna eller för få arbetare
  function flaskhals() {
    if ((m.missShip || 0) > (m.missStock || 0)) {
      if (!has('warehouse')) return rum('warehouse') ? { id: 'bygg', typ: 'warehouse', varfor: 'last' } : null;
      return !n('stock') && tal('stock') ? { id: 'anstall', role: 'stock', varfor: 'last' } : null;
    }
    if (m.noMat > 0) return S.cash < fast * 2 ? { id: 'kassa', varfor: 'material' } : null;
    // lagret var fullt en stor del av månaden: varken maskiner eller arbetare hjälper, bara plats
    if ((m.full || 0) > 25) {
      if (!has('warehouse')) return rum('warehouse') ? { id: 'bygg', typ: 'warehouse', varfor: 'lager' } : null;
      if (!rad2(DECOR.pallet_rack.price)) return null;
      return hasSpotFor(w, 'pallet_rack') ? { id: 'plats', key: 'pallet_rack', varfor: 'lager' } : rum('warehouse') ? { id: 'bygg', typ: 'warehouse', varfor: 'lager' } : null;
    }
    // packlinan hinner packa mindre än maskinerna tillverkar: fler arbetare hjälper inte
    if (m.capPack > 0 && m.capPack <= m.capMake * 1.1) return kop('packing_line', { varfor: 'pack' });
    const want = S.products.filter((p) => p.active && p.make).sort((a, b) => (b.missed || 0) - (a.missed || 0));
    const kinds = new Set(want.map((p) => p.need));
    let platser = 0; for (const o of w.objs.values()) if (MACHINES[o.key]?.rate && (kinds.has(MACHINES[o.key].kind) || MACHINES[o.key].kind === 'robot')) platser += o.spots.filter((s) => s.use === 'machine').length;
    if (n('worker') >= Math.min(platser, sim.roleCap('worker'))) return want[0] ? kop(MASKIN[want[0].need], { varfor: 'maskin' }) : null;
    return tal('worker') ? { id: 'anstall', role: 'worker', varfor: 'folk' } : null;
  }
}
