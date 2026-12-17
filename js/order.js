// Dagens beställning (apprapporten 17 dec, s2): en butikskedja beställer något nytt varje kalenderdag mot bonus.
// «50 röda fordon inom 3 månader». Beställningen räknas fram ur dagens datum, så att morgondagens notis kan
// säga vad som väntar. Den räknar det som säljs av passande leksaker från det att den kom, även leksaker som
// lanseras efteråt. Bonusen är högre när ingen leksak passar än (då behövs något nytt).
import { t } from './i18n.js';
import { dayKey } from './gavor.js';

export const CHAINS = ['Leksakslådan', 'Varuhuset Nord', 'Barnens hörna', 'Järnvägsbazaren', 'Stadens leksaksaffär', 'Hamnens varuhus'];
const COLS = ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange', 'white'];
const COL_PL = { red: 'röda', blue: 'blå', yellow: 'gula', green: 'gröna', pink: 'rosa', purple: 'lila', orange: 'orangea', white: 'vita' };
const LINE_PL = { figure: 'figurer', vehicle: 'fordon', build: 'byggsatser', gadget: 'prylar' };
const LINES = Object.keys(LINE_PL);
export const ORDER_MONTHS = 3;

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export const fits = (p, o) => (!o.line || p.line === o.line) && (!o.c || p.d?.c1 === o.c || p.d?.c2 === o.c);
export const orderShort = (o) => [o.c && t(COL_PL[o.c]), t(o.line ? LINE_PL[o.line] : 'leksaker')].filter(Boolean).join(' ');
export const orderWhat = (o) => t('{0} st {1}', o.n, orderShort(o));

// dagens beställning för sparfilen S (eller morgondagens: day = dayKey(i morgon))
export function makeOrder(S, day = dayKey()) {
  const r = hash(day + ':' + (S.level || 0)), pick = (a, k) => a[(r >>> k) % a.length];
  const kind = r % 3;   // 0 färg, 1 linje, 2 båda
  const o = { day, chain: pick(CHAINS, 3), c: kind !== 1 ? pick(COLS, 7) : null, line: kind !== 0 ? pick(LINES, 11) : null };
  const sold = Math.max(40, S.lastMonth?.sold || 0);
  const k = kind === 2 ? 0.35 : 0.6;
  o.n = Math.max(20, Math.min(600, Math.round(sold * k / 10) * 10));
  // passar ingen leksak behövs något nytt: hälften så många, dubbelt så lång tid och högre bonus
  const has = (S.products || []).some((p) => p.active && fits(p, o));
  if (!has) o.n = Math.max(20, Math.round(o.n / 20) * 10);
  o.months = has ? ORDER_MONTHS : ORDER_MONTHS * 2;
  o.bonus = Math.round((o.n * (has ? 12 : 30) + 1500) / 500) * 500;
  o.rep = has ? 1 : 3;
  return o;
}

// startar dagens beställning när ingen pågår och dagens inte redan har kommit
export function startOrder(S, now) {
  const day = dayKey();
  if (S.order && !S.order.done && !S.order.gone) return null;
  if (S.orderDay === day) return null;
  const o = makeOrder(S, day);
  o.base = Object.fromEntries((S.products || []).map((p) => [p.id, p.sold || 0]));
  o.until = now + o.months;
  S.order = o; S.orderDay = day;
  return o;
}
export const orderGot = (S, o = S.order) => (S.products || []).filter((p) => fits(p, o)).reduce((s, p) => s + Math.max(0, (p.sold || 0) - (o.base?.[p.id] || 0)), 0);
