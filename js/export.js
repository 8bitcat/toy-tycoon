// Export (apprapporten 21 dec, s25): Norden 1955, Europa 1965, USA 1975 och Japan 1985. Varje marknad har sin smak
// (leksakstyper som säljer mer där, och hur bra en leksak måste vara), sina egna rivaler och en storlek. Ett
// exportkontor kostar en gång. Sedan säljer varje aktiv leksak också där varje månad, ur samma lager, och frakten tar
// 15 % av priset. Kortet kommer när marknaden öppnar, och fliken Leksaker → Export visar alla marknader.
// Alla rivalnamn är påhittade. Texterna är svenska nycklar (i18n-en.js).

export const MARKETS = [
  { id: 'norden', y: 1955, name: 'Norden', size: 0.25, likes: ['build', 'vehicle'], what: 'byggsatser och fordon', min: 0, rivals: ['Nordleken'], comp: 0.9, cost: 10000 },
  { id: 'europa', y: 1965, name: 'Europa', size: 0.4, likes: ['build', 'figure'], what: 'byggsatser och figurer', min: 5, rivals: ['Spielwerk', 'Jouets Lumière'], comp: 0.85, cost: 25000 },
  { id: 'usa', y: 1975, name: 'USA', size: 0.6, likes: ['figure', 'vehicle'], what: 'figurer och fordon', min: 6, rivals: ['Mega Fun Toys', 'Liberty Playthings'], comp: 0.8, cost: 50000 },
  { id: 'japan', y: 1985, name: 'Japan', size: 0.5, likes: ['gadget', 'figure'], what: 'prylar och figurer', min: 7, rivals: ['Hoshi Gangu', 'Tanuki Toys'], comp: 0.8, cost: 70000 },
];
export const FREIGHT = 0.85;   // andel av priset som blir kvar efter frakten

export function makeExport(sim) {
  const S = sim.S, T = (s, ...v) => sim.T(s, ...v);
  const mi = () => S.year * 12 + S.month;
  const X = {};
  X.open = (id) => (S.exp || []).includes(id);
  X.ready = (M) => S.year >= M.y;
  // smaken: rätt typ säljer mer, fel typ mindre; för dåliga leksaker köps inte alls
  X.taste = (M, p) => (p.score < M.min ? 0 : M.likes.includes(p.line) ? 1.4 : 0.6);
  // exportens efterfrågan på en leksak (alla öppna marknader)
  X.demand = (p, home) => {
    if (!p.active || !S.exp?.length) return 0;
    let n = 0;
    for (const M of MARKETS) if (X.open(M.id)) n += home * M.size * X.taste(M, p) * M.comp;
    return Math.round(n);
  };
  X.buy = (M) => {
    if (X.open(M.id)) return null;
    if (S.cash < M.cost) return T('Kassan räcker inte till exportkontoret.');
    S.cash -= M.cost;
    (S.exp ||= []).push(M.id);
    (S.expSeen ||= []).push(M.id);
    sim.news(T('Exportkontoret i {0} är öppet! Där gillar de {1}. Du möter {2}.', T(M.name), T(M.what), M.rivals.join(' och ')), 'good');
    sim.st8?.('export_' + M.id);
    return T('Dina leksaker säljs nu i {0}.', T(M.name));
  };
  function offer(M) {
    (S.expSeen ||= []).push(M.id);
    sim.events.offer({
      title: 'Export',
      text: 'Varuhus i {0} vill sälja dina leksaker. Ett exportkontor kostar {1} kr. Där gillar de {2}, och de största där är {3}.',
      v: [M.name, M.cost, M.what, M.rivals.join(' · ')],
      opts: [
        { label: 'Öppna exporten', sub: `-${M.cost} kr`, run: () => X.buy(M) },
        { label: 'Inte nu', sub: 'Leksaker → Export', run: () => null },
      ],
    });
  }
  // rivalerna på marknaderna: ibland en nyhet om vad de släpper där
  function rivalNews() {
    const open = MARKETS.filter((M) => X.open(M.id));
    if (!open.length || Math.random() > 0.12) return;
    const M = open[Math.floor(Math.random() * open.length)], r = M.rivals[Math.floor(Math.random() * M.rivals.length)];
    sim.news(T('{0} säljer bra i {1} just nu. Där gillar de {2}.', r, T(M.name), T(M.what)));
  }
  X.dayStart = () => {
    rivalNews();
    if (!S.stats.released || sim.events.card || !(sim.hooks.canOffer?.() ?? true)) return;
    const M = MARKETS.find((x) => X.ready(x) && !X.open(x.id) && !(S.expSeen || []).includes(x.id));
    if (M && S.cash >= M.cost * 0.6) { S.evAt = 0; offer(M); }
  };
  return X;
}
