// Säsongerna (apprapporten 21 dec, s22): påsk, sommarlov och skolstart ger tre toppar till under året, så att det
// finns något att planera mellan mässan i februari och julen. Varje säsong har en leksakstyp som säljer mer (line ×
// boost) och lite mer av allt (all). När säsongen börjar kommer en egen beställning av den typen (game.js), och
// HUD:en visar säsongen en månad innan och medan den pågår.
import { CHAINS } from './order.js';

export const SEASONS = [
  { id: 'pask', m: 3, name: 'Påsken', short: 'Påsk', line: 'figure', what: 'figurer', boost: 1.5, all: 1.1 },
  { id: 'sommar', m: 5, name: 'Sommarlovet', short: 'Sommarlov', line: 'vehicle', what: 'fordon', boost: 1.5, all: 1.15 },
  { id: 'skola', m: 7, name: 'Skolstarten', short: 'Skolstart', line: 'build', what: 'byggsatser', boost: 1.5, all: 1.1 },
];
export const seasonAt = (m) => SEASONS.find((s) => s.m === m) || null;
// säsongen nu, eller den som börjar nästa månad
export function seasonNear(m) {
  const now = seasonAt(m);
  if (now) return { s: now, now: true };
  const next = seasonAt((m + 1) % 12);
  return next ? { s: next, now: false } : null;
}
// efterfrågans faktor för en leksak en viss månad
export const seasonMul = (line, m) => { const s = seasonAt(m); return s ? s.all * (line === s.line ? s.boost : 1) : 1; };

// säsongens egen beställning: hälften av förra månadens försäljning av typen, två månader, högre bonus
export function seasonOrder(S, s, now) {
  const sold = Math.max(40, S.lastMonth?.sold || 0);
  const has = (S.products || []).some((p) => p.active && p.line === s.line);
  const n = Math.max(30, Math.min(800, Math.round(sold * (has ? 0.5 : 0.25) / 10) * 10));
  const o = {
    day: S.orderDay, season: s.id, chain: CHAINS[(S.year + s.m) % CHAINS.length], c: null, line: s.line, n,
    months: 2, bonus: Math.round((n * (has ? 16 : 36) + 2500) / 500) * 500, rep: 2,
  };
  o.base = Object.fromEntries((S.products || []).map((p) => [p.id, p.sold || 0]));
  o.until = now + o.months;
  return o;
}
