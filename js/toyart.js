// Ritar en leksak av delarna i assets/toys (Fables 64 × 64-duk). Färgnycklarna i bilderna byts mot designens färger:
//   HUVUDFÄRG #ff40ff/#d000d0/#900090 → c1 · ANDRAFÄRG #40ffff/#00c0c0/#008080 → c2
//   HUD #ffe0b0/#e8b088/#b07850 → skin · HÅR #ffff40/#d0d000/#909000 → hc
// Mönstret läggs på huvudfärgens pixlar. Saknas en bild ritas en enkel reserv så att spelet alltid går.
import { toyDef, toyImg } from './assets.js';
import { colorOf, skinOf, hairOf } from './design.js';
import { partOf, COLORS } from './toys.js';

const KEYS = {
  c1: ['#ff40ff', '#d000d0', '#900090'], c2: ['#40ffff', '#00c0c0', '#008080'],
  skin: ['#ffe0b0', '#e8b088', '#b07850'], hair: ['#ffff40', '#d0d000', '#909000'],
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const KEYMAP = new Map();   // rgb-tal → [grupp, ton]
for (const [g, list] of Object.entries(KEYS)) list.forEach((h, i) => { const [r, gg, b] = hex(h); KEYMAP.set((r << 16) | (gg << 8) | b, [g, i]); });

const srcCache = new Map();   // art → ImageData
function srcData(art) {
  if (srcCache.has(art)) return srcCache.get(art);
  const im = toyImg(art);
  if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, im.width, im.height);
  srcCache.set(art, d);
  return d;
}
// mönstret: true = pixeln på huvudfärgen byts mot andrafärgen (eller en egen färg)
function patternAt(pat, x, y, seed) {
  switch (pat) {
    case 'pat_stripes': return ((x + y) >> 2) % 2 === 0 ? 'c2' : null;
    case 'pat_dots': return (x % 6 === 2 || x % 6 === 3) && (y % 6 === 2 || y % 6 === 3) && ((x / 6 | 0) + (y / 6 | 0)) % 2 === 0 ? 'c2' : null;
    case 'pat_check': return (((x >> 2) + (y >> 2)) % 2 === 0) ? 'c2' : null;
    case 'pat_stars': { const cx = x % 10, cy = y % 10; return ((cx === 4 && cy >= 3 && cy <= 5) || (cy === 4 && cx >= 3 && cx <= 5)) && ((x / 10 | 0) + (y / 10 | 0)) % 2 === 0 ? 'gold' : null; }
    case 'pat_flowers': { const cx = x % 9, cy = y % 9; if (cx === 4 && cy === 4) return 'gold'; return (Math.abs(cx - 4) + Math.abs(cy - 4) === 1) ? 'white' : null; }
    case 'pat_flames': return y > 38 + Math.sin(x * 0.7) * 4 ? (y > 46 + Math.sin(x * 1.1) * 3 ? 'gold' : 'orange') : null;
    case 'pat_rainbow': return ['rb0', 'rb1', 'rb2', 'rb3', 'rb4'][(y >> 2) % 5];
    case 'pat_glitter': return ((x * 7 + y * 13 + seed) % 23 === 0) ? 'white' : ((x * 5 + y * 3 + seed) % 29 === 0 ? 'gold' : null);
    case 'pat_holo': return ['ho0', 'ho1', 'ho2'][((x + y) >> 2) % 3];
    default: return null;
  }
}
const EXTRA = { gold: '#ffd95c', white: '#ffffff', orange: '#ee7b3a', rb0: '#d9493d', rb1: '#ee7b3a', rb2: '#ffd95c', rb3: '#6cc05a', rb4: '#5fa8e0', ho0: '#a6d8f0', ho1: '#f9c8dc', ho2: '#d8fbe8' };

const layerCache = new Map();
// en del omfärgad → canvas (eller null om bilden saknas)
function layer(art, pal, pat) {
  const key = art + '|' + pal.key + '|' + (pat || '');
  if (layerCache.has(key)) return layerCache.get(key);
  const src = srcData(art);
  if (!src) return null;
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'), out = x.createImageData(src.width, src.height);
  const s = src.data, o = out.data;
  for (let i = 0; i < s.length; i += 4) {
    o[i + 3] = s[i + 3];
    if (!s[i + 3]) continue;
    const k = KEYMAP.get((s[i] << 16) | (s[i + 1] << 8) | s[i + 2]);
    if (!k) { o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2]; continue; }
    let [g, tone] = k, rgb;
    if (g === 'c1' && pat) {
      const px = (i / 4) % src.width, py = (i / 4 / src.width) | 0;
      const pg = patternAt(pat, px, py, 0);
      if (pg === 'c2') g = 'c2';
      else if (pg) { const h = hex(EXTRA[pg]); const sh = tone === 2 ? 0.7 : tone === 0 ? 1.12 : 1; rgb = h.map((v) => Math.min(255, Math.round(v * sh))); }
    }
    rgb ||= pal[g][tone];
    o[i] = rgb[0]; o[i + 1] = rgb[1]; o[i + 2] = rgb[2];
  }
  x.putImageData(out, 0, 0);
  if (layerCache.size > 600) layerCache.clear();
  layerCache.set(key, c);
  return c;
}
function paletteOf(d) {
  const c1 = colorOf(d.c1), c2 = colorOf(d.c2), sk = skinOf(d.skin), hc = hairOf(d.hc);
  return { key: [d.c1, d.c2, d.skin, d.hc].join(','), c1: c1.map(hex), c2: c2.map(hex), skin: sk.map(hex), hair: hc.map(hex) };
}

// ---------- reserv (innan Fables bilder finns) ----------
function fallbackPart(ctx, slot, pal, x, y) {
  const f = (rgb) => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  ctx.fillStyle = '#2b1d2e';
  switch (slot) {
    case 'legs': ctx.fillRect(x + 25, y + 44, 14, 19); ctx.fillStyle = f(pal.c2[1]); ctx.fillRect(x + 26, y + 45, 5, 17); ctx.fillRect(x + 33, y + 45, 5, 17); break;
    case 'body': ctx.fillRect(x + 21, y + 25, 22, 21); ctx.fillStyle = f(pal.c1[1]); ctx.fillRect(x + 22, y + 26, 20, 19); ctx.fillStyle = f(pal.skin[1]); ctx.fillRect(x + 16, y + 37, 5, 5); ctx.fillRect(x + 43, y + 37, 5, 5); break;
    case 'head': ctx.fillRect(x + 22, y + 7, 20, 20); ctx.fillStyle = f(pal.skin[1]); ctx.fillRect(x + 23, y + 8, 18, 18); ctx.fillStyle = '#2b1d2e'; ctx.fillRect(x + 27, y + 15, 2, 3); ctx.fillRect(x + 35, y + 15, 2, 3); break;
    case 'hair': ctx.fillStyle = f(pal.hair[1]); ctx.fillRect(x + 22, y + 5, 20, 6); break;
    case 'acc': ctx.fillStyle = f(pal.c2[2]); ctx.fillRect(x + 45, y + 30, 3, 14); break;
    case 'car': ctx.fillRect(x + 6, y + 36, 52, 18); ctx.fillStyle = f(pal.c1[1]); ctx.fillRect(x + 7, y + 37, 50, 16); ctx.fillStyle = '#a6d8f0'; ctx.fillRect(x + 30, y + 39, 12, 6); break;
    case 'wheel': ctx.fillRect(x - 6, y - 6, 12, 12); ctx.fillStyle = '#615a52'; ctx.fillRect(x - 5, y - 5, 10, 10); break;
    default: ctx.fillRect(x + 16, y + 22, 32, 40); ctx.fillStyle = f(pal.c1[1]); ctx.fillRect(x + 17, y + 23, 30, 38); ctx.fillStyle = f(pal.c2[1]); ctx.fillRect(x + 17, y + 23, 30, 8); break;
  }
}

// ---------- hela leksaken ----------
const toyCache = new Map();
// en 64 × 64-canvas med leksaken (cachad per utseende)
export function toyCanvas(d) {
  const key = JSON.stringify([d.line, d.parts, d.c1, d.c2, d.skin, d.hc, d.pattern]);
  if (toyCache.has(key)) return toyCache.get(key);
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const pal = paletteOf(d), pat = d.pattern && d.pattern !== 'pat_none' ? d.pattern : null;
  const put = (slot, art, dx = 0, dy = 0, usePat = true) => {
    if (!art) return;
    const l = layer(art, pal, usePat ? pat : null);
    if (l) x.drawImage(l, dx, dy); else fallbackPart(x, slot, pal, dx, dy);
  };
  const art = (slot) => partOf(slot, d.parts[slot])?.art;
  if (d.line === 'figure') {
    put('legs', art('legs')); put('body', art('body')); put('head', art('head'), 0, 0, false);
    if (d.parts.hair !== 'none') put('hair', art('hair'), 0, 0, false);
    if (d.parts.acc !== 'none') put('acc', art('acc'), 0, 0, false);
  } else if (d.line === 'vehicle') {
    const carArt = art('car'), def = toyDef(carArt);
    put('car', carArt);
    const wArt = art('wheels'), wl = wArt && layer(wArt, pal, null);
    for (const [wx, wy] of def?.wheels || [[16, 56], [48, 56]]) {
      if (wl) x.drawImage(wl, wx - (wl.width >> 1), 62 - wl.height); else fallbackPart(x, 'wheel', pal, wx, wy);   // hjulets underkant på marken (y 62)
    }
    if (d.parts.driver && d.parts.driver !== 'none' && (def ? def.driver : partOf('car', d.parts.car)?.open)) {
      const [nx, ny] = def?.driver || [26, 40];
      const ha = partOf('head', d.parts.driver)?.art;
      put('head', ha, nx - 32, ny - 27, false);
    }
  } else if (d.line === 'build') {
    put('build', art('theme'));
  } else {
    put('gadget', art('gadget'));
  }
  if (toyCache.size > 300) toyCache.clear();
  toyCache.set(key, c);
  return c;
}
// rita leksaken med nederkanten mitt på (cx, by) i skala sc (heltal)
export function drawToy(ctx, d, cx, by, sc = 1) {
  const c = toyCanvas(d);
  ctx.drawImage(c, Math.round(cx - 32 * sc), Math.round(by - 64 * sc), 64 * sc, 64 * sc);
}
// förpackningen (enkel, ritad i kod): w × h runt leksaken
export function drawPack(ctx, d, x, y, w, h) {
  const pk = d.parts.pack || 'pk_box', c1 = colorOf(d.c1), c2 = colorOf(d.c2);
  const ink = '#2b1d2e';
  ctx.fillStyle = ink; ctx.fillRect(x, y, w, h);
  if (pk === 'pk_bag') { ctx.fillStyle = '#d9a066'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#b87a45'; ctx.fillRect(x + 1, y + 1, w - 2, 3); return; }
  ctx.fillStyle = pk === 'pk_eco' ? '#c9a878' : c1[1]; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = c2[1]; ctx.fillRect(x + 1, y + 1, w - 2, Math.max(3, h >> 3));
  if (pk === 'pk_window' || pk === 'pk_collector') { ctx.fillStyle = '#d8eef8'; ctx.fillRect(x + 4, y + (h >> 3) + 3, w - 8, h - (h >> 3) - 9); }
  if (pk === 'pk_blister') { ctx.fillStyle = '#e8f6fc'; ctx.fillRect(x + (w >> 2), y + (h >> 3) + 4, w >> 1, h >> 1); }
  if (pk === 'pk_collector') { ctx.fillStyle = '#ffd95c'; ctx.fillRect(x + 1, y + h - 5, w - 2, 4); }
  if (pk === 'pk_surprise') { ctx.fillStyle = c2[0]; for (let i = 0; i < w; i += 6) ctx.fillRect(x + i, y + (h >> 1), 3, 3); }
}
export { COLORS };
