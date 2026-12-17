// Leksaksmässan (apprapporten 17 dec, s3): varje februari väljer spelaren upp till tre leksaker att visa i montern.
// Rivalerna visar sina, köparna beställer och den bästa leksaken på mässan får ett pris.
// - Montern kostar per leksak. Beställningarna betalas direkt (grossistpris = halva priset).
// - Leksakerna som visades säljer 20 % mer resten av året (sim.demandOf läser p.fairY).
// - Bäst på mässan: +4 rykte. Två lägen sparas i S.fair: { y, rivals, picked } och efteråt { …, res }.
import { RIVALS, rivalToyName, LINES } from './toys.js';

export const FAIR_MONTH = 1;          // februari
export const FAIR_MAX = 3;            // leksaker i montern
export const boothCost = (year) => Math.round((500 + (year - 1950) * 20) / 100) * 100;

function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

// mässan öppnar: rivalernas leksaker för året (tre, från de rivaler som finns)
export function openFair(S) {
  const year = S.year, rnd = seeded(year * 7919 + (S.level || 0) * 31);
  // tre olika rivaler när det finns så många (annars samma rival med flera leksaker)
  const act = RIVALS.filter((R) => R.from <= year).map((R) => ({ R, k: rnd() })).sort((a, b) => a.k - b.k).map((x) => x.R);
  const rivals = [];
  for (let i = 0; i < 3 && act.length; i++) {
    const R = act[i % act.length], line = R.lines[Math.floor(rnd() * R.lines.length)];
    const score = Math.round(Math.min(9.6, Math.max(3, 4.4 + R.strength * 2 + rnd() * 2.4 + (year - 1950) / 50)) * 10) / 10;
    rivals.push({ rival: R.name, line, name: rivalToyName(line, rnd), score });
  }
  const best = (S.products || []).filter((p) => p.active).sort((a, b) => b.score - a.score).slice(0, FAIR_MAX).map((p) => p.id);
  S.fair = { y: year, rivals, picked: best, res: null };
  return S.fair;
}

// visa: beställningarna och placeringen. demandOf = sim.demandOf
export function runFair(S, demandOf) {
  const F = S.fair, year = S.year, rnd = seeded(year * 104729 + 7);
  const mine = (S.products || []).filter((p) => F.picked.includes(p.id));
  const cost = boothCost(year) * mine.length;
  const rows = [
    ...mine.map((p) => ({ mine: true, id: p.id, name: p.name, line: p.line, score: p.score, show: p.score + (p.hit ? 0.8 : 0) + rnd() * 0.6 })),
    ...F.rivals.map((r) => ({ mine: false, name: r.name, rival: r.rival, line: r.line, score: r.score, show: r.score + rnd() * 0.6 })),
  ].sort((a, b) => b.show - a.show);
  // rivalernas beställningar på samma skala som dina: efterfrågan per betygspoäng från dina leksaker
  const q = (sc) => Math.pow(Math.max(1, sc) / 10, 2.4);
  const ref = mine.reduce((a, p) => a + demandOf(p, FAIR_MONTH) * 0.5 / q(p.score), 0) / Math.max(1, mine.length);
  let cash = 0;
  rows.forEach((r, i) => {
    const place = [1.6, 1.25, 1][Math.min(i, 2)] * (i > 3 ? 0.8 : 1);
    if (r.mine) {
      const p = mine.find((q) => q.id === r.id);
      r.n = Math.max(10, Math.round(demandOf(p, FAIR_MONTH) * 0.5 * place / 10) * 10);
      r.kr = Math.round(r.n * p.price * 0.5);
      cash += r.kr;
      p.fairY = year;
    } else r.n = Math.max(10, Math.round(ref * q(r.score) * place / 10) * 10);
  });
  const win = rows[0].mine;
  F.res = { rows, cost, cash, win };
  S.cash += cash - cost;
  if (win) S.rep = Math.min(100, S.rep + 4);
  return F.res;
}
export const lineName = (l) => LINES[l]?.name || l;
