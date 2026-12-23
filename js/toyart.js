// Ritar en leksak av delarna i assets/toys (Fables 64 × 64-duk). Färgnycklarna i bilderna byts mot designens färger:
//   HUVUDFÄRG #ff40ff/#d000d0/#900090 → c1 · ANDRAFÄRG #40ffff/#00c0c0/#008080 → c2
//   HUD #ffe0b0/#e8b088/#b07850 → skin · HÅR #ffff40/#d0d000/#909000 → hc
// Mönstret läggs på huvudfärgens pixlar. Saknas en bild ritas en enkel reserv så att spelet alltid går.
import { toyDef, toyImg } from './assets.js';
import { colorOf, skinOf, hairOf } from './design.js';
import { partOf, COLORS } from './toys.js';
import { finish, epx2, shrink } from './pix.js';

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
  finish(c);
  c.key = key;
  if (toyCache.size > 300) toyCache.clear();
  toyCache.set(key, c);
  return c;
}
// rita leksaken med nederkanten mitt på (cx, by) i skala sc. Andra storlekar än 1 ritas om till hela bildpunkter.
const sizeCache = new Map();
export function drawToy(ctx, d, cx, by, sc = 1) {
  let c = toyCanvas(d);
  const n = Math.max(8, Math.round(64 * sc));
  if (n !== 64) {
    const key = c.key + n;
    let k = sizeCache.get(key);
    if (!k) { k = n < 64 ? shrink(c, n, n) : n % 128 === 0 ? epx2(c) : shrink(epx2(c), n, n); if (sizeCache.size > 400) sizeCache.clear(); sizeCache.set(key, k); }
    c = k;
  }
  ctx.drawImage(c, Math.round(cx - n / 2), Math.round(by - n), n, n);
}
// förpackningen (enkel, ritad i kod): w × h runt leksaken
// ---------- förpackningen, med leksaken i (Carl 13 dec: «en kartong … genomskinlig, så man ser att det är plast framför») ----------
// Leksakens verkliga storlek mäts en gång per design (ritas på en dold duk), så att den passar i fönstret.
const fitCache = new Map();
function toyBounds(d) {
  const key = JSON.stringify(d.parts) + d.c1 + d.c2 + (d.hc || '') + (d.skin || '') + d.line;
  if (fitCache.has(key)) return fitCache.get(key);
  let b = { x0: -20, x1: 20, y0: -60, y1: 0 };
  try {
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 240;
    const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    drawToy(cx, d, 120, 220, 1);
    const px = cx.getImageData(0, 0, 240, 240).data;
    let x0 = 240, x1 = -1, y0 = 240, y1 = -1;
    for (let yy = 0; yy < 240; yy++) for (let xx = 0; xx < 240; xx++) if (px[(yy * 240 + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    if (x1 >= 0) b = { x0: x0 - 120, x1: x1 + 1 - 120, y0: y0 - 220, y1: y1 + 1 - 220 };
  } catch { /* ingen duk (test i node) */ }
  if (fitCache.size > 200) fitCache.clear();
  fitCache.set(key, b);
  return b;
}
// ritar leksaken så att den fyller rutan (wx, wy, ww, wh) och står på dess botten, klippt till rutan
function toyIn(ctx, d, wx, wy, ww, wh, max = 1.6) {
  const b = toyBounds(d), bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  const sc = Math.max(0.3, Math.min(max, (ww - 4) / bw, (wh - 3) / bh));
  const cx = wx + ww / 2 - ((b.x0 + b.x1) / 2) * sc, by = wy + wh - 1 - b.y1 * sc;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  drawToy(ctx, d, Math.round(cx), Math.round(by), sc);
  ctx.restore();
}
// genomskinlig plast: en blå ton, två diagonala glansränder och en ljus kant
function plastic(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(190,225,245,0.22)'; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let k = 0; k < h + w; k++) { ctx.fillRect(x + k - Math.round(h * 0.6), y + h - k, 3, 1); ctx.fillRect(x + k - Math.round(h * 0.6) + 9, y + h - k, 1, 1); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
  ctx.fillStyle = 'rgba(120,160,190,0.6)'; ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x + w - 1, y, 1, h);
}
// en tryckt logga: rad med små block i kontrastfärgen
function logo(ctx, x, y, w, col) { ctx.fillStyle = col; for (let i = 0, cx = x; cx < x + w - 2; i++) { const bw = 3 + ((i * 7) % 4); ctx.fillRect(cx, y, bw, 3); cx += bw + 1; } }

export function drawPack(ctx, d, x, y, w, h) {
  const pk = d.parts.pack || 'pk_box', c1 = colorOf(d.c1), c2 = colorOf(d.c2);
  const ink = '#4a2c2a';
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const shell = (fill, top = c2[1]) => {
    ctx.fillStyle = ink; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + w - 4, y + 1, 3, h - 2);     // sidan i skugga
    if (top) { ctx.fillStyle = top; ctx.fillRect(x + 1, y + 1, w - 2, 10); logo(ctx, x + 5, y + 4, Math.min(34, w - 10), c1[0]); }
  };
  if (pk === 'pk_bag') {
    // papperspåse: vikt överkant, leksaken syns inte – bara en stämpel
    ctx.fillStyle = ink; ctx.fillRect(x + 2, y + 6, w - 4, h - 6);
    ctx.fillStyle = '#d9a066'; ctx.fillRect(x + 3, y + 7, w - 6, h - 8);
    ctx.fillStyle = '#b87a45'; for (let i = x + 3; i < x + w - 3; i += 4) ctx.fillRect(i, y + 7, 2, 3);
    ctx.fillStyle = '#c48a52'; ctx.fillRect(x + 3, y + 14, w - 6, 2);
    const r = Math.min(16, w >> 3), cx = x + (w >> 1), cy = y + (h >> 1) + 6;
    ctx.fillStyle = c1[1]; ctx.fillRect(cx - r, cy - r + 2, r * 2, r * 2 - 4); ctx.fillRect(cx - r + 2, cy - r, r * 2 - 4, r * 2);
    logo(ctx, cx - r + 3, cy - 1, r * 2 - 6, '#fff7e6');
    return;
  }
  if (pk === 'pk_surprise') {
    shell(c1[1]);
    ctx.fillStyle = c2[0];
    for (let yy = y + 18; yy < y + h - 10; yy += 16) for (let xx = x + 6 + ((yy / 16) % 2 ? 8 : 0); xx < x + w - 10; xx += 16) {
      ctx.fillRect(xx, yy, 5, 2); ctx.fillRect(xx + 4, yy + 1, 2, 3); ctx.fillRect(xx + 2, yy + 4, 3, 2); ctx.fillRect(xx + 2, yy + 8, 2, 2);   // ett ?
    }
    return;
  }
  if (pk === 'pk_box') {
    // vanlig kartong: stängd, med en tryckt bild av leksaken på framsidan
    shell(c1[1]);
    const px = x + 6, py = y + 15, pw = w - 13, ph = h - 26;
    ctx.fillStyle = ink; ctx.fillRect(px - 1, py - 1, pw + 2, ph + 2);
    ctx.fillStyle = '#fbf2dc'; ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = c2[1]; ctx.fillRect(px, py + ph - 5, pw, 5);
    toyIn(ctx, d, px + 2, py + 2, pw - 4, ph - 4, 1.2);
    ctx.fillStyle = c2[1]; ctx.fillRect(x + 1, y + h - 9, w - 2, 8); logo(ctx, x + 5, y + h - 7, Math.min(26, w - 10), c1[0]);
    return;
  }
  if (pk === 'pk_blister') {
    // blisterkort: kort med hål att hänga i, plastbubbla över leksaken
    shell(c1[1], null);
    ctx.fillStyle = c2[1]; ctx.fillRect(x + 1, y + 1, w - 2, 14);
    ctx.fillStyle = ink; ctx.fillRect(x + (w >> 1) - 6, y + 4, 12, 4); ctx.fillStyle = '#3a2a55'; ctx.fillRect(x + (w >> 1) - 5, y + 5, 10, 2);
    logo(ctx, x + 5, y + 18, Math.min(30, w - 10), c2[0]);
    const bx = x + 8, by = y + 25, bw = w - 16, bh = h - 31;
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, bw, bh);
    toyIn(ctx, d, bx + 1, by + 1, bw - 2, bh - 2);
    plastic(ctx, bx, by, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(bx + 1, by - 1, bw - 2, 1); ctx.fillRect(bx - 1, by + 1, 1, bh - 2);
    return;
  }
  // fönsterlåda, samlarbox och miljökartong: kartong med ett fönster (plast, utom miljökartongen)
  const eco = pk === 'pk_eco', coll = pk === 'pk_collector';
  shell(eco ? '#c9a878' : coll ? '#2b2440' : c1[1], eco ? '#7aa35a' : coll ? '#d4a017' : c2[1]);
  const wx = x + 7, wy = y + 15, ww = w - 15, wh = h - (coll ? 31 : 25);
  ctx.fillStyle = eco ? '#efe2c4' : '#f6f1e4'; ctx.fillRect(wx, wy, ww, wh);                 // lådans insida
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(wx, wy, ww, 4); ctx.fillRect(wx, wy, 3, wh);
  toyIn(ctx, d, wx + 2, wy + 3, ww - 4, wh - 3);
  if (!eco) plastic(ctx, wx, wy, ww, wh);
  ctx.fillStyle = ink; ctx.fillRect(wx - 1, wy - 1, ww + 2, 1); ctx.fillRect(wx - 1, wy + wh, ww + 2, 1); ctx.fillRect(wx - 1, wy - 1, 1, wh + 2); ctx.fillRect(wx + ww, wy - 1, 1, wh + 2);
  if (coll) { ctx.fillStyle = '#d4a017'; ctx.fillRect(x + 1, y + h - 14, w - 2, 13); ctx.fillStyle = '#fff3a8'; for (let i = 0; i < 5; i++) { const sx = x + (w >> 1) - 20 + i * 9; ctx.fillRect(sx, y + h - 9, 5, 1); ctx.fillRect(sx + 2, y + h - 11, 1, 5); } }
  else if (eco) { ctx.fillStyle = '#5e8a40'; const lx = x + w - 16, ly = y + h - 9; ctx.fillRect(lx, ly, 8, 4); ctx.fillRect(lx + 2, ly - 2, 5, 2); ctx.fillRect(lx - 2, ly + 3, 3, 1); }
  else { ctx.fillStyle = c2[1]; ctx.fillRect(x + 1, y + h - 9, w - 2, 8); logo(ctx, x + 5, y + h - 7, Math.min(26, w - 10), c1[0]); }
}
export { COLORS };
