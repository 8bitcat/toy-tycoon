// Alla svenska texter i spelet som ska ha engelska: t('…'), sim.T('…') och T('…') i js/, plus namnen och
// beskrivningarna i data.js och toys.js. node tools/i18n-lista.mjs [--saknas] [--json fil]
import fs from 'node:fs';
import { EN } from '../js/i18n-en.js';
import * as D from '../js/data.js';
import * as TY from '../js/toys.js';

const keys = new Set();
const files = fs.readdirSync('js').filter((f) => f.endsWith('.js') && !f.startsWith('i18n')).map((f) => 'js/' + f);
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\b(?:t|T|sim\.T)\(\s*'((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'"));
  // händelsekortens och livets texter: title/text/label/sub/hint i objekt
  for (const m of src.matchAll(/\b(?:title|text|label|sub|hint|name|desc|help|intro): '((?:[^'\\]|\\.)*)'/g)) keys.add(m[1].replace(/\\'/g, "'"));
}
// life.js: pratbubblorna
const life = fs.readFileSync('js/life.js', 'utf8');
for (const m of life.matchAll(/\[([^\]]*)\]/g)) for (const s of m[1].matchAll(/'([^']+)'/g)) if (/[A-Za-zÅÄÖåäö]/.test(s[1]) && !s[1].startsWith('e_')) keys.add(s[1]);
const add = (o, ...f) => { for (const k of f) if (typeof o?.[k] === 'string' && o[k]) keys.add(o[k]); };
for (const r of Object.values(D.ROOMS)) add(r, 'name', 'desc');
for (const r of Object.values(D.ROLES)) add(r, 'name', 'plural', 'desc');
for (const r of D.TRAITS) add(r, 'name', 'desc');
for (const r of Object.values(D.DECOR)) add(r, 'name', 'desc');
for (const v of Object.values(D.MACHINE_NAME)) keys.add(v);
for (const v of D.MONTHS) keys.add(v);
for (const L of D.LEVELS) add(L, 'name', 'intro');
for (const v of Object.values(D.GOAL_TEXT)) keys.add(v);
for (const list of Object.values(TY.LISTS)) for (const p of list) add(p, 'name', 'desc');
for (const L of Object.values(TY.LINES)) { add(L, 'name', 'desc'); for (const s of L.steps) add(s, 'name', 'help'); }
for (const a of TY.AUD) add(a, 'name');
for (const c of TY.CLASSICS) add(c, 'name', 'hint');
for (const tr of TY.TRENDS) add(tr, 'name');
for (const m of TY.MARKETING) add(m, 'name');
for (const n of TY.nodes()) add(n, 'name', 'desc');
for (const c of [...TY.COLORS, ...TY.HAIRC, ...TY.SKINS]) add(c, 'name');
for (const v of Object.values(TY.FAMS)) keys.add(v);
const all = [...keys].filter((k) => /[A-Za-zÅÄÖåäö]/.test(k) && !/^[a-z_0-9]+$/.test(k) && !k.startsWith('assets/') && !k.includes('.png'));
const miss = all.filter((k) => typeof EN[k] !== 'string');
const out = process.argv.includes('--saknas') ? miss : all;
const jf = process.argv.indexOf('--json');
if (jf > 0) fs.writeFileSync(process.argv[jf + 1], JSON.stringify(out.sort(), null, 1));
console.log(`${all.length} texter, ${miss.length} saknar engelska`);
