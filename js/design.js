// En leksaksdesign: vad den består av, vad den är tillgänglig för, vad den kostar att tillverka, hur varje köpargrupp
// gillar den och vad recensenterna ger den.
//
// d = { id, line, parts: { slot: id }, c1, c2, skin, hc, pattern, name, price, classic, from }
// Betyget (1–10) = 10 × (0,30 TEKNIK + 0,35 GILLAS + 0,20 UTSEENDE + 0,15 PUTS) + ORIGINALITET (högst +1,2)
//   TEKNIK   = linjens tekniksteg mot årets förväntan (i nivå 1 · ett steg under 0,75 · två 0,5 · mer 0,3)
//   GILLAS   = snittet av de två köpargrupper som gillar leksaken mest (delarnas a[] + årets trender)
//   UTSEENDE = designpoäng under utvecklingen / målet · PUTS = prototyp- och testpoäng / målet (+ målarbås)
import { LINES, LISTS, AUD, MIX, CLASSICS, CLASSIC, CLASSIC_WINDOW, trendsIn, COLORS, SKINS, HAIRC, PATTERNS, partOf, nodes } from './toys.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FIG_FAM_SLOTS = ['head', 'body', 'legs'];

// ---------- vad är tillgängligt ----------
export const researched = (S, id) => S.research.done.includes(id);
// Retropaketet (köp i appen): guldlacken, glittermönstret och tre ikoniska delar går att använda direkt, oavsett år och
// forskning (och utan delbyte). main.js sätter retro.on varje bildruta från köpen, så att design.js inte behöver läsa köpen själv.
export const retro = { on: false, sold: true };   // sold: köpet finns i butiken (annars vanliga lås)
export const RETRO_PARTS = { head: ['h_dino'], acc: ['acc_raygun'], car: ['car_rocket'], pattern: ['pat_glitter'] };
export const RETRO_COLOR = 'gold';
export const isRetro = (slot, p) => !!p && !!RETRO_PARTS[slot]?.includes(p.id);
// en del: finns den i år, är den forskad, och passar den stommen? → null (ok) eller skälet
export function lockOf(S, d, slot, p) {
  const year = S.year;
  if (!p) return 'none';
  if (isRetro(slot, p)) {
    if (retro.on) return null;   // köpt: passar alla stommar, utan årtal, forskning eller delbyte
    if (retro.sold && (p.y > year || (p.fp && !researched(S, `part-${slot}-${p.id}`)))) return 'retro';
  }
  if (!isRetro(slot, p) || !retro.sold) {
  if (p.y > year) return 'year';
  if (p.classic) { if (!researched(S, 'classic-' + p.classic)) return 'classic'; }
  else if (p.fp && !researched(S, `part-${slot}-${p.id}`)) return 'research';
  }
  if (d && d.line === 'figure' && FIG_FAM_SLOTS.includes(slot) && p.fam) {
    const fam = partOf('stomme', d.parts.stomme)?.fam;
    if (fam && p.fam !== fam && !researched(S, `mix-${slot}-${p.fam}`)) return 'mix';
  }
  return null;
}
export const usable = (S, d, slot, p) => lockOf(S, d, slot, p) === null;
export function colorOk(S, col, kind = 'color') { return !col.y || (retro.on && col.id === RETRO_COLOR) || (col.y <= S.year && researched(S, 'color-' + col.id)) || col.y <= S.startYear - 3; }
export const driverOk = (S) => researched(S, 'mix-driver');

// stegets lista (förare = figurhuvudena)
export function stepList(step) { if (step.id === 'driver') return [{ id: 'none', name: 'Ingen förare', y: 1900, fp: 0, c: 0, a: [1, 1, 1, 1], tags: [] }, ...LISTS.head]; return step.list || []; }

// ---------- ny design ----------
let lop = 0;
export function newDesign(S, line, tpl = null) {
  const L = LINES[line];
  const d = { id: 'd' + Date.now().toString(36) + (++lop), line, parts: {}, c1: 'red', c2: 'blue', skin: 's2', hc: 'brown', pattern: 'pat_none', name: '', price: 0, classic: null };
  for (const st of L.steps) {
    if (!st.list) continue;
    const ok = st.list.filter((p) => usable(S, d, st.id, p));
    d.parts[st.id] = (ok[0] || st.list[0]).id;
    // första stommen bestämmer familjen; välj delar ur den
  }
  if (line === 'vehicle') d.parts.driver = 'none';
  if (line === 'figure') fixFamily(S, d);
  if (tpl) applyTemplate(S, d, tpl);
  d.price = fairPrice(d, S.year);
  return d;
}
export function applyTemplate(S, d, tpl) {
  for (const [k, v] of Object.entries(tpl)) {
    if (['c1', 'c2', 'skin', 'hc', 'pattern'].includes(k)) { d[k] = v; continue; }
    d.parts[k] = v;
  }
}
// efter byte av stomme: delar som inte passar byts mot familjens första
// reset: stommen har bytts, så delarna byts till den nya familjens (annars sitter dockklänningen kvar på hjälten)
export function fixFamily(S, d, reset = false) {
  const fam = partOf('stomme', d.parts.stomme)?.fam;
  for (const slot of FIG_FAM_SLOTS) {
    const p = partOf(slot, d.parts[slot]);
    if (p && usable(S, d, slot, p) && !(reset && p.fam && p.fam !== fam)) continue;
    const alt = LISTS[slot].find((q) => q.fam === fam && usable(S, d, slot, q)) || LISTS[slot].find((q) => usable(S, d, slot, q));
    if (alt) d.parts[slot] = alt.id;
  }
}
export const copyDesign = (d) => JSON.parse(JSON.stringify(d));

// ---------- delarna i en design ----------
export function partsOf(d) {
  const out = [];
  for (const st of LINES[d.line].steps) {
    if (st.id === 'driver') { if (d.parts.driver && d.parts.driver !== 'none') out.push({ slot: 'head', p: partOf('head', d.parts.driver) }); continue; }
    if (!st.list) continue;
    const p = partOf(st.id, d.parts[st.id]);
    if (p) out.push({ slot: st.id, p });
  }
  const pat = partOf('pattern', d.pattern); if (pat) out.push({ slot: 'pattern', p: pat });
  return out.filter((x) => x.p);
}
export function tagsOf(d) { const s = new Set(); for (const { p } of partsOf(d)) for (const t of p.tags || []) s.add(t); return [...s]; }

// ---------- kostnad ----------
// Ny teknik är dyr i början: styckpriset sjunker 6 % per år efter uppfinningsåret (golv 40 %).
export const priceNow = (p, year) => p.c * Math.max(0.4, Math.pow(0.94, Math.max(0, year - Math.max(1950, p.y))));
export function unitCost(d, year) {
  let sum = 0, mul = 1;
  for (const { slot, p } of partsOf(d)) {
    if (slot === 'size' || slot === 'pieces') { mul *= p.mul; sum += Math.max(0, p.c); continue; }
    sum += priceNow(p, year);
  }
  const base = { figure: 3, vehicle: 4, build: 3, gadget: 1 }[d.line];
  return Math.max(2, Math.round((sum + base) * mul));
}
// rimligt grossistpris: tillverkningen × 2,4 + 15 kr, avrundat till «snygga» priser
export function fairPrice(d, year) {
  const c = unitCost(d, year) * 2.4 + 15;
  return nicePrice(c);
}
export function nicePrice(v) {
  if (v < 100) return Math.max(9, Math.round(v / 5) * 5 - 1);
  if (v < 1000) return Math.round(v / 10) * 10 - 1;
  return Math.round(v / 100) * 100 - 1;
}

// ---------- teknik ----------
export function expectedTier(list, year) { let e = 0; for (const p of list) if (p.y <= year && p.tier != null) e = Math.max(e, p.tier); return e; }
export function techScore(d, year) {
  const slots = LINES[d.line].tech;
  let s = 0;
  for (const slot of slots) {
    const p = partOf(slot, d.parts[slot]); if (!p) continue;
    const exp = Math.min(expectedTier(LISTS[slot], year), expectedTier(LISTS[slot], year - 2) + 1);   // två års eftersläp är ok
    const diff = (p.tier || 0) - exp;
    s += diff >= 0 ? 1 : diff === -1 ? 0.75 : diff === -2 ? 0.5 : 0.3;
  }
  return slots.length ? s / slots.length : 1;
}

// ---------- gillas per köpargrupp (0–1) ----------
export function appeal(d, year) {
  const ps = partsOf(d).filter(({ slot }) => slot !== 'pack');
  const trends = trendsIn(year).map((t) => t.tag);
  const tags = tagsOf(d);
  const trendHits = tags.filter((t) => trends.includes(t)).length;
  const tech = techScore(d, year);
  return AUD.map((a, i) => {
    let v = 0, wsum = 0;
    for (const { slot, p } of ps) { const w = ['stomme', 'head', 'car', 'gadget', 'theme', 'bricks'].includes(slot) ? 2 : 1; v += (p.a[i] / 3) * w; wsum += w; }
    v = wsum ? v / wsum : 0.3;
    v = v * (1 - a.tech * 0.35) + tech * a.tech * 0.35;   // äldre barn bryr sig mer om tekniken
    v += Math.min(0.2, trendHits * 0.08);
    return clamp(v, 0, 1);
  });
}
export const appealStars = (v) => Math.round(clamp(v, 0, 1) * 5);

// ---------- originalitet ----------
// delbyten (delar från en annan familj), splitterny teknik och att inte göra samma leksak igen
export function originality(d, S) {
  let o = 0;
  if (d.line === 'figure') {
    const fam = partOf('stomme', d.parts.stomme)?.fam;
    for (const slot of FIG_FAM_SLOTS) { const p = partOf(slot, d.parts[slot]); if (p?.fam && p.fam !== fam) o += 0.3; }
  }
  if (d.line === 'vehicle' && d.parts.driver && d.parts.driver !== 'none') o += 0.25;
  for (const { p } of partsOf(d)) if (p.y >= S.year - 2 && p.y > 1900) o += 0.15;
  // samma som en egen leksak de senaste åren: minus
  const sig = signature(d);
  const same = (S.products || []).filter((q) => q.sig === sig && S.year - q.year < 6).length;
  o -= same * 0.5;
  return clamp(o, -1, 1.2);
}
export function signature(d) { return d.line + ':' + Object.entries(d.parts).filter(([k]) => !['size', 'pack'].includes(k)).map(([k, v]) => k + '=' + v).sort().join(','); }

// ---------- klassikerna ----------
// vilken klassiker träffar designen i år? → { c, m } eller null
export function classicHit(d, year) {
  let best = null;
  for (const c of CLASSICS) {
    if (c.line !== d.line || year < c.y || year >= c.y + CLASSIC_WINDOW) continue;
    const m = c.match({ ...d, tagsAll: tagsOf(d) });
    if (m >= 0.66 && (!best || m > best.m)) best = { c, m };
  }
  return best;
}

// ---------- utvecklingens storlek ----------
export function complexity(d) {
  let n = 0;
  for (const { slot, p } of partsOf(d)) { if (p.id === 'none' || p.id === 't0' || p.id === 'g0' || p.id === 'bt0') continue; n += 1 + (p.tier || 0) * 0.5; if (slot === 'pieces') n += p.mul; }
  return n;
}
export const designNeed = (d) => Math.round(150 + complexity(d) * 32);
export const protoNeed = (d) => Math.round(130 + complexity(d) * 28);
export const testNeed = () => 6;   // så många testbarn ger full barnpanel

// ---------- betyget ----------
// q = { design: 0–1, proto: 0–1, paint: bool }
export function rating(d, S, q = { design: 0.8, proto: 0.8 }) {
  const year = S.year;
  const ap = appeal(d, year).slice().sort((a, b) => b - a);
  const like = (ap[0] + ap[1]) / 2;
  const tech = techScore(d, year);
  const orig = originality(d, S);
  let s = 10 * (0.30 * tech + 0.35 * like + 0.20 * clamp(q.design, 0, 1.15) + 0.15 * clamp(q.proto, 0, 1.15)) + orig * 1.2 * 0.6 + (q.paint ? 0.3 : 0);
  s = clamp(s, 1, 10);
  return { score: Math.round(s * 10) / 10, tech, like, orig };
}

// ---------- utseende ----------
export const colorOf = (id, list = COLORS) => (list.find((c) => c.id === id) || list[0]).c;
export const skinOf = (id) => colorOf(id, SKINS);
export const hairOf = (id) => colorOf(id, HAIRC);
export { PATTERNS, nodes };
