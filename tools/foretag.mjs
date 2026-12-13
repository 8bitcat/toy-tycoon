// Ett levande företag i hamnfabriken (1975) för skärmbilder och provkörningar. bygg() skickas till page.evaluate
// och körs i sidan, så den får inte använda något utanför sig själv.
// bygger företaget och spolar fram; körs i sidan
export async function bygg(lang) {
  const W = await import('/js/world.js');
  const D = await import('/js/design.js');
  const G = window.__st.G;
  G.persist = () => {}; G.levelOpen = () => true;
  G.playLevel(1, true);
  const sim = G.sim, w = sim.w, S = sim.S, bx = w.bx, by = w.by;
  S.cash = 400000;
  const log = [];
  // två rader rum med en korridor emellan; södra radens dörrar mot korridoren (sida 2 = norr) och en hall från
  // ingången (kolumn 14) upp till korridoren, så att ingen behöver gå runt hela huset
  const b = (type, x, y, rw, rh, side = null) => { const r = W.buildRoom(w, type, bx + x, by + y, rw, rh, side); log.push(type + (r ? '' : ' FEL')); return r; };
  b('design', 0, 0, 6, 6);
  b('lab', 6, 0, 6, 6);
  b('proto', 12, 0, 6, 6);
  b('factory', 18, 0, 10, 6);
  b('staff', 0, 8, 6, 6, 2);
  b('toilet', 6, 8, 3, 5, 2);
  b('play', 9, 8, 5, 6, 2);
  b('marketing', 15, 8, 5, 6, 2);
  b('warehouse', 20, 8, 7, 6, 2);
  sim.afterBuild();
  const hire = (role, n = 1) => { for (let i = 0; i < n; i++) { const cs = sim.candidates(role); const c = cs[cs.length - 1]; if (c) sim.hire(c); } };
  hire('designer', 2); hire('builder', 2); hire('worker', 3); hire('stock'); hire('researcher', 2); hire('tester'); hire('marketer'); hire('janitor');
  // tre leksaker i olika linjer
  const mk = (line, name, parts) => { const d = D.newDesign(S, line); d.name = name; Object.assign(d.parts, parts); if (parts.stomme) { D.fixFamily(S, d, true); Object.assign(d.parts, parts); } d.price = D.fairPrice(d, S.year); return sim.startProject(d); };
  const en = lang === 'en';
  const FIG = en ? ['Captain Comet', 'Puffy Bear', 'Star Pony', 'Robo Rex', 'Lady Luna'] : ['Kapten Komet', 'Puffnallen', 'Stjärnponnyn', 'Robo Rex', 'Lady Luna'];
  const CAR = en ? ['Dune Racer', 'Turbo Truck', 'Moon Rover'] : ['Sandracern', 'Turbobilen', 'Månbilen'];
  mk('figure', FIG[0], { stomme: 'hero', mat: 'm_cloth' });
  mk('figure', FIG[1], { stomme: 'plush', mat: 'm_cloth' });
  // forskning på gång
  const av = sim.availableResearch?.() || [];
  if (av.length && !S.research.cur) S.research.cur = (av.find((n) => n.kind === 'classic') || av[0]).id;
  // spola fram ett halvår och lansera det som blir klart
  let launched = 0;
  for (let m = 0; m < 9; m++) {
    const t0 = S.year * 12 + S.month; let g = 0;
    sim.speed = 3;
    while (S.year * 12 + S.month === t0 && g++ < 40000) sim.update(1 / 30);
    for (const pr of S.projects.filter((p) => p.stage === 'ready')) { sim.launch(pr, 'paper'); launched++; }
    if (sim.events?.card) sim.events.choose(0);
    G.game.st.report = null; G.game.st.star = null;
    if (S.projects.length < 2) { if (m % 2) mk('vehicle', CAR[(m >> 1) % CAR.length], { mat: 'm_wood' }); else mk('figure', FIG[2 + ((m >> 1) % 3)], { stomme: ['plush', 'robot', 'doll'][(m >> 1) % 3], mat: 'm_cloth' }); }
  }
  // fram till förmiddagen, när alla är på plats och jobbar
  { let g = 0; while ((S.min < 10 * 60 + 20 || S.min > 11 * 60) && g++ < 60000) { sim.update(1 / 30); if (sim.events?.card) sim.events.choose(0); } }
  for (const pr of S.projects.filter((p) => p.stage === 'ready')) { sim.launch(pr, 'paper'); launched++; }
  { const av2 = sim.availableResearch?.() || []; if (!S.research.cur && av2.length) S.research.cur = (av2.find((n) => n.kind === 'classic') || av2[0]).id; }
  G.game.st.ticker.length = 0; G.game.st.toast = null; G.game.st.report = null; G.game.st.star = null;
  S.cash = Math.max(S.cash, 120000);
  sim.speed = 1;
  log.push('lanserade ' + launched + ', produkter ' + S.products.length + ', projekt ' + S.projects.map((p) => p.stage).join('/') + ', personal ' + S.staff.length);
  return log;
}

