// Rivalerna får ansikten (apprapporten 21 dec, s26): varje rival har en chef med porträtt (klippt ur spelets egna
// figurbilder), chefens egna ord när de släpper något stort, en flik under Leksaker och sent i spelet ett bud på en
// fjärdedel av ditt företag. Säljer du får du pengar nu men rivalen tar en fjärdedel av vinsten varje månad. Säger du
// nej får du rykte, men rivalen slår tillbaka med bättre leksaker i ett år. Alla namn är påhittade.

export const BOSSES = {
  lek: { boss: 'Harald Lek', sprite: 'buyer_02', says: 'Billigt och mycket, det vill barnen ha!' },
  kloss: { boss: 'Greta Kloss', sprite: 'parent_03', says: 'Klossar håller i hundra år.' },
  fant: { boss: 'Viktor Fantasia', sprite: 'marketer_02', says: 'Det bästa vi någonsin gjort!' },
  mega: { boss: 'Max Mega', sprite: 'researcher_02', says: 'Störst vinner. Alltid.' },
  pixel: { boss: 'Pia Pixel', sprite: 'designer_03', says: 'Framtiden är redan här.' },
};
export const SHARE = 0.25;

export function makeRivals(sim, RIVALS) {
  const S = sim.S, T = (s, ...v) => sim.T(s, ...v);
  const mi = () => S.year * 12 + S.month;
  const V = {};
  V.boss = (id) => BOSSES[id] || null;
  V.byName = (name) => RIVALS.find((R) => R.name === name) || null;
  // en rival som slår tillbaka efter ett nej till budet
  V.boost = (R) => (S.rivalBoost && S.rivalBoost.id === R.id && mi() < S.rivalBoost.until ? 1 : 0);
  // en stor lansering: chefens egna ord i nyheterna, med porträttet
  V.launchNews = (R, toy) => {
    const b = V.boss(R.id);
    if (!b) { sim.news(T('{0} släpper «{1}» – recensenterna ger {2}/10.', R.name, toy.name, toy.score.toFixed(1))); return; }
    sim.news(T('{0} på {1} släpper «{2}»: «{3}» Recensenterna ger {4}/10.', b.boss, R.name, toy.name, T(b.says), toy.score.toFixed(1)), 'news', R.id);
  };
  // budet: från den starkaste rivalen när företaget har vuxit (fyra år, gott rykte, minst åtta leksaker)
  V.offerValue = () => {
    const ms = (S.stats.months || []).slice(-12);
    const avg = ms.length ? ms.reduce((a, m) => a + m.rev, 0) / ms.length : 0;
    return Math.max(50000, Math.round((avg * 12 * SHARE * 1.2) / 1000) * 1000);
  };
  V.dayStart = () => {
    if (S.buyout || sim.events.card || !(sim.hooks.canOffer?.() ?? true)) return;
    if (mi() - S.startYear * 12 < 48 || S.rep < 55 || S.stats.released < 8) return;
    const R = RIVALS.filter((x) => x.from <= S.year).sort((a, b) => b.strength - a.strength)[0];
    const b = R && V.boss(R.id); if (!b) return;
    const val = V.offerValue();
    S.buyout = { id: R.id, y: S.year, m: S.month, val, ans: null };
    S.evAt = 0;
    sim.events.offer({
      title: 'Ett bud', face: b.sprite,
      text: '{0} från {1} vill köpa en fjärdedel av ditt företag för {2} kr. Då får {1} en fjärdedel av vinsten varje månad. Säger du nej blir {0} sur och {1} gör bättre leksaker ett år.',
      v: [b.boss, R.name, val],
      opts: [
        { label: 'Sälj en fjärdedel', sub: `+${val} kr · -25 % av vinsten`, run: () => { S.cash += val; S.partner = { id: R.id, share: SHARE }; S.buyout.ans = 'ja'; sim.news(T('Du sålde en fjärdedel av företaget till {0} för {1} kr.', R.name, val), 'good', R.id); sim.st8?.('bud_ja'); return T('{0} äger nu en fjärdedel.', R.name); } },
        { label: 'Nej, inte till salu', sub: '+3 rykte · rivalen slår tillbaka', run: () => { S.rep = Math.min(100, S.rep + 3); S.rivalBoost = { id: R.id, until: mi() + 12 }; S.buyout.ans = 'nej'; sim.news(T('{0}: «Du kommer att ångra dig!» {1} lovar sitt bästa år någonsin.', b.boss, R.name), 'bad', R.id); sim.st8?.('bud_nej'); return null; } },
      ],
    });
  };
  // delägarens del av månadens vinst
  V.partnerCut = (profit) => (S.partner && profit > 0 ? Math.round(profit * S.partner.share) : 0);
  return V;
}
