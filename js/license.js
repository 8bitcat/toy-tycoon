// Licensleksaker (apprapporten 21 dec, s23): en påhittad tv-serie eller film blir stor, och du kan köpa licensen.
// Under två år säljer nya leksaker av rätt typ med licensen mycket mer – om serien blir en succé. Floppar den säljer de
// bara lite mer. Efter två år går licensen ut och leksakerna får inte säljas längre. Ett beslut med risk.
// Alla namn är påhittade. Texterna är svenska nycklar (i18n-en.js).

export const LICENSES = [
  { id: 'prarie', y: 1955, m: 2, name: 'Präriepatrullen', kind: 'tv-serien', line: 'figure', what: 'figurer', hit: 0.75, base: 8000 },
  { id: 'agent', y: 1965, m: 8, name: 'Agent Nolla', kind: 'tv-serien', line: 'gadget', what: 'prylar', hit: 0.65, base: 13000 },
  { id: 'stjarn', y: 1977, m: 4, name: 'Stjärnfärden', kind: 'rymdfilmen', line: 'vehicle', what: 'fordon', hit: 0.8, base: 19000 },
  { id: 'robot', y: 1985, m: 8, name: 'Robotronerna', kind: 'tecknade serien', line: 'figure', what: 'figurer', hit: 0.7, base: 23000 },
  { id: 'urtid', y: 1993, m: 4, name: 'Urtidsdalen', kind: 'äventyrsfilmen', line: 'figure', what: 'figurer', hit: 0.75, base: 27000 },
  { id: 'troll', y: 2004, m: 8, name: 'Trollskogen', kind: 'fantasyfilmen', line: 'build', what: 'byggsatser', hit: 0.7, base: 32000 },
];
export const LIC_MONTHS = 24, LIC_REVEAL = 2;
const MUL = { early: 1.5, hit: 2.2, flop: 1.1 };

export function makeLicenses(sim) {
  const S = sim.S, T = (s, ...v) => sim.T(s, ...v);
  const mi = () => S.year * 12 + S.month;
  const L = {};
  L.def = (id) => LICENSES.find((x) => x.id === id) || null;
  // licensen som gäller nu (köpt och inte utgången)
  L.active = () => (S.lic && !S.lic.done && mi() < S.lic.until ? S.lic : null);
  L.cost = (d) => Math.max(d.base, Math.round(((S.lastMonth?.revenue || 0) * 1.2) / 1000) * 1000);
  L.monthsLeft = () => { const a = L.active(); return a ? a.until - mi() : 0; };
  // efterfrågans faktor för en leksak med licens
  L.mul = (p, m = mi()) => {
    if (!p.lic || !S.lic || S.lic.id !== p.lic || m >= S.lic.until) return 1;
    if (m - S.lic.from < LIC_REVEAL) return MUL.early;
    return S.lic.hit ? MUL.hit : MUL.flop;
  };
  // vid lanseringen: nya leksaker av rätt typ får licensen
  L.tag = (prod) => {
    const a = L.active(); if (!a) return;
    const d = L.def(a.id); if (!d || prod.line !== d.line) return;
    prod.lic = a.id;
    sim.news(T('«{0}» säljs med licensen {1}.', prod.name, T(d.name)), 'good');
  };
  L.buy = (d) => {
    const c = L.cost(d);
    if (S.cash < c) return T('Kassan räcker inte till licensen.');
    S.cash -= c;
    S.lic = { id: d.id, from: mi(), until: mi() + LIC_MONTHS, hit: Math.random() < d.hit, told: false, cost: c };
    (S.licSeen ||= []).push(d.id);
    sim.news(T('Du har köpt licensen för {0}. Designa {1} medan den gäller!', T(d.name), T(d.what)), 'good');
    sim.st8?.('licens_' + d.id);
    return T('Licensen gäller i två år. Designa {0}!', T(d.what));
  };
  function offer(d) {
    const c = L.cost(d);
    sim.events.offer({
      title: 'Licenserbjudande',
      text: '{0} är den nya {1} som alla barn pratar om. Licensen kostar {2} kr och gäller i två år: nya {3} du lanserar med {0} säljer mycket mer. Men ingen vet om {1} blir en succé.',
      v: [d.name, d.kind, c, d.what],
      opts: [
        { label: 'Köp licensen', sub: `-${c} kr · 2 år`, run: () => L.buy(d) },
        { label: 'Nej tack', sub: '', run: () => { (S.licSeen ||= []).push(d.id); return null; } },
      ],
    });
  }
  // vid varje månads början: avslöja succé eller flopp, låt licensen gå ut, och erbjud nästa
  L.dayStart = () => {
    const now = mi(), a = S.lic;
    if (a && !a.done) {
      const d = L.def(a.id);
      if (!a.told && now - a.from >= LIC_REVEAL) {
        a.told = true;
        if (a.hit) sim.news(T('{0} blev en succé! Alla barn vill ha leksakerna.', T(d.name)), 'good');
        else sim.news(T('{0} floppade. Licensleksakerna säljer bara lite mer.', T(d.name)), 'bad');
      }
      if (now >= a.until) {
        a.done = true;
        let n = 0;
        for (const p of S.products) if (p.lic === a.id && p.active) { p.active = false; p.make = false; n++; }
        sim.news(T(n ? 'Licensen för {0} har gått ut. Licensleksakerna får inte säljas längre ({1} st).' : 'Licensen för {0} har gått ut.', T(d.name), n));
      }
    }
    if (L.active() || !S.stats.released || !(sim.hooks.canOffer?.() ?? true)) return;
    // ett erbjudande gäller ett halvår från seriens premiär
    const d = LICENSES.find((x) => !(S.licSeen || []).includes(x.id) && now >= x.y * 12 + x.m && now < x.y * 12 + x.m + 6);
    if (d) { S.evAt = 0; offer(d); }
  };
  return L;
}
