// Lägger till engelska texter sist i js/i18n-en.js. node tools/en-lagg.mjs fil.json  ({ "svenska": "English" })
// Nycklar som redan finns hoppas över.
import fs from 'node:fs';
import { EN } from '../js/i18n-en.js';
const add = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const f = 'js/i18n-en.js';
let src = fs.readFileSync(f, 'utf8');
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const rows = Object.entries(add).filter(([k]) => typeof EN[k] !== 'string').map(([k, v]) => `  ${q(k)}: ${q(v)},`);
const end = src.lastIndexOf('};');
src = src.slice(0, end) + rows.join('\n') + '\n' + src.slice(end);
fs.writeFileSync(f, src);
console.log(`+${rows.length} engelska texter`);
