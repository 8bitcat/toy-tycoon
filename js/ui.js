// Gränssnittet, ritat i canvas i spelpixlar («UI-pixlar», heltalsskala). Utseendet är leksakslådan:
// kartong med tejp, mörkblå affischrutor, gula prislappar och plastklossknappar (Fables 9-slice-bilder i assets/ui).
// Omedelbart läge: varje bildruta ritas allt om och knapparna registrerar sina träffytor med en funktion.
import { SMALL, BIG, textW, eachTextPixel } from './core/floor-pix.js';
import { uiImg, uiDef, iconImg } from './assets.js';
import { play } from './sound.js';
import { shrink } from './pix.js';

export const C = {
  ink: '#3a2226', ink2: '#5a3a34', paper: '#fbedcc', paper2: '#e6cfa0', line: '#e0c890', margin: '#c8a468',
  chalk: '#fbf7ef', chalkDim: '#a9b8d8', board: '#34457c', wood: '#ffd95c', gold: '#ffd95c', red: '#d9493d',
  green: '#3e8f4a', green2: '#6cc05a', blue: '#3b6fc2', note: '#ffe680', grey: '#948c80', white: '#ffffff', dark: '#1d1520',
};
export const FONT = { s: SMALL, b: BIG };

// ---------- text (cachad per sträng/färg) ----------
const tcache = new Map();
function textCanvas(s, font, color) {
  const key = (font === BIG ? 'b' : 's') + color + '|' + s;
  let c = tcache.get(key);
  if (c) return c;
  const w = Math.max(1, textW(font, s)), h = font === BIG ? 11 : 9, top = font === BIG ? 2 : 2;
  c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = color;
  eachTextPixel(font, s, 0, top, 1, (px, py) => { if (py >= 0 && py < h) x.fillRect(px, py, 1, 1); });
  c.top = top;
  if (tcache.size > 3000) tcache.clear();
  tcache.set(key, c);
  return c;
}
export const tw = (s, big = false) => textW(big ? BIG : SMALL, String(s));
// text(ctx, s, x, y, { color, big, align, shadow }) – y = versalhöjdens överkant
export function text(ctx, s, x, y, o = {}) {
  s = String(s);
  const font = o.big ? BIG : SMALL;
  const w = textW(font, s);
  let x0 = o.align === 'center' ? x - (w >> 1) : o.align === 'right' ? x - w : x;
  x0 = Math.round(x0); const y0 = Math.round(y);
  if (o.shadow) { const sc = textCanvas(s, font, o.shadow); ctx.drawImage(sc, x0 + 1, y0 - sc.top + 1); }
  const c = textCanvas(s, font, o.color || C.ink);
  ctx.drawImage(c, x0, y0 - c.top);
  return w;
}
export function wrap(s, maxW, big = false) {
  const out = []; let line = '';
  for (const part of String(s).split('\n')) {
    for (const w of part.split(/\s+/)) {
      const cand = line ? line + ' ' + w : w;
      if (tw(cand, big) <= maxW || !line) line = cand; else { out.push(line); line = w; }
    }
    out.push(line); line = '';
  }
  return out.filter((l, i, a) => l !== '' || i < a.length - 1);
}
export function fit(s, maxW, big = false) {
  s = String(s);
  if (tw(s, big) <= maxW) return s;
  while (s.length > 1 && tw(s + '..', big) > maxW) s = s.slice(0, -1);
  return s + '..';
}
export function para(ctx, s, x, y, maxW, o = {}) {
  const lines = wrap(s, maxW, o.big); const lh = o.lh || (o.big ? 10 : 7);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, o));
  return lines.length * lh;
}

// ---------- 9-slice ----------
export function nine(ctx, name, x, y, w, h, fallback) {
  const def = uiDef(name), im = def?.img;
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (!im) { fallback ? fallback(ctx, x, y, w, h) : box(ctx, x, y, w, h, C.paper, C.ink); return; }
  // sx/sy: kanterna i sidled och höjdled. Blyertsknapparna är 24×16 med slice 8 – då lämnas minst en rad i mitten
  // (sy = 7) som kan dras ut, annars blir det ett glapp mitt i knappen.
  const iw = im.width, ih = im.height, s0 = def.slice || 8;
  const sx = Math.min(s0, Math.floor((iw - 1) / 2)), sy = Math.min(s0, Math.floor((ih - 1) / 2));
  const mw = iw - 2 * sx, mh = ih - 2 * sy;
  const cw = Math.max(0, w - 2 * sx), ch = Math.max(0, h - 2 * sy);
  ctx.drawImage(im, 0, 0, sx, sy, x, y, sx, sy);
  ctx.drawImage(im, iw - sx, 0, sx, sy, x + w - sx, y, sx, sy);
  ctx.drawImage(im, 0, ih - sy, sx, sy, x, y + h - sy, sx, sy);
  ctx.drawImage(im, iw - sx, ih - sy, sx, sy, x + w - sx, y + h - sy, sx, sy);
  if (cw) { ctx.drawImage(im, sx, 0, mw, sy, x + sx, y, cw, sy); ctx.drawImage(im, sx, ih - sy, mw, sy, x + sx, y + h - sy, cw, sy); }
  if (ch) { ctx.drawImage(im, 0, sy, sx, mh, x, y + sy, sx, ch); ctx.drawImage(im, iw - sx, sy, sx, mh, x + w - sx, y + sy, sx, ch); }
  if (cw && ch) ctx.drawImage(im, sx, sy, mw, mh, x + sx, y + sy, cw, ch);
}
export function box(ctx, x, y, w, h, fill, edge) {
  ctx.fillStyle = edge; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
}
const small = new Map();   // ikoner i mindre storlek, omritade till hela bildpunkter
// små stjärnor (≤ 11) ritas för hand, 9×9: en krympt 16-stjärna blir grumlig
const STAR_S = ['....k....', '...kyk...', '..kkYkk..', 'kkyYYYkkk', 'kyYYYYYak', '.kYYYYak.', '.kYYYYak.', 'kyYakyYak', 'kkkk.kkkk'];
const STAR_COL = { star: { k: '#7a4a1c', y: '#fff0a8', Y: '#f8c840', a: '#dc922c' }, star_empty: { k: '#6b5a50', y: '#c4b6a6', Y: '#a89a8c', a: '#8e8074' } };
function starSmall(name) {
  const k = name + ':s'; if (small.has(k)) return small.get(k);
  const cv = document.createElement('canvas'); cv.width = cv.height = 9; const g = cv.getContext('2d');
  STAR_S.forEach((r, y) => [...r].forEach((ch, x) => { const f = STAR_COL[name][ch]; if (f) { g.fillStyle = f; g.fillRect(x, y, 1, 1); } }));
  small.set(k, cv); return cv;
}
export function icon(ctx, name, x, y, size = 0) {
  if (size && size <= 11 && STAR_COL[name]) { ctx.drawImage(starSmall(name), Math.round(x + (size - 9) / 2), Math.round(y + (size - 9) / 2)); return; }
  const im = iconImg(name);
  if (!im) { ctx.fillStyle = C.grey; ctx.fillRect(Math.round(x) + 2, Math.round(y) + 2, (size || 16) - 4, (size || 16) - 4); return; }
  if (size && size < im.width) { const k = name + size; if (!small.has(k)) small.set(k, shrink(im, size, Math.round(size * im.height / im.width))); ctx.drawImage(small.get(k), Math.round(x), Math.round(y)); }
  else if (size && size !== im.width) { const m = Math.max(1, Math.round(size / im.width)); ctx.drawImage(im, Math.round(x + (size - im.width * m) / 2), Math.round(y + (size - im.height * m) / 2), im.width * m, im.height * m); }
  else ctx.drawImage(im, Math.round(x), Math.round(y));
}

// ---------- träffytor ----------
let regions = [], down = null, scrolls = new Map(), clipStack = [];
export const ui = {
  W: 480, H: 240, S: 4, safeL: 0, safeR: 0, safeB: 0,
  begin() { regions = []; clipStack = []; },
  // f(x,y) anropas vid tryck. opt: { sound, block }
  hit(x, y, w, h, f, opt = {}) {
    const cl = clipStack[clipStack.length - 1];
    if (cl) { const x0 = Math.max(x, cl[0]), y0 = Math.max(y, cl[1]), x1 = Math.min(x + w, cl[0] + cl[2]), y1 = Math.min(y + h, cl[1] + cl[3]); if (x1 <= x0 || y1 <= y0) return; x = x0; y = y0; w = x1 - x0; h = y1 - y0; }
    regions.push({ x, y, w, h, f, opt });
  },
  // en yta som sväljer tryck (modala rutor)
  block(x = 0, y = 0, w = ui.W, h = ui.H, f = null) { regions.push({ x, y, w, h, f: f || (() => {}), opt: { sound: false, block: true } }); },
  find(px, py) {
    for (let i = regions.length - 1; i >= 0; i--) { const r = regions[i]; if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return r; }
    return null;
  },
  pointerDown(px, py) { down = ui.find(px, py); return down; },
  tap(px, py) {
    const r = ui.find(px, py);
    if (!r) return false;
    if (r.opt.sound !== false && !r.opt.block) play(r.opt.sound || 'click');
    r.f(px, py);
    return true;
  },
  // rullbar lista: id, rektangel, innehållets höjd
  scroll(id, x, y, w, h, contentH) {
    let s = scrolls.get(id); if (!s) { s = { y: 0, x, y0: y, w, h, max: 0 }; scrolls.set(id, s); }
    Object.assign(s, { x, y0: y, w, h, max: Math.max(0, contentH - h) });
    s.y = Math.max(0, Math.min(s.max, s.y));
    return s;
  },
  scrollAt(px, py) { for (const s of scrolls.values()) if (s.max > 0 && px >= s.x && px < s.x + s.w && py >= s.y0 && py < s.y0 + s.h && s.live) return s; return null; },
  markScrolls() { for (const s of scrolls.values()) s.live = false; },
  liveScroll(id) { const s = scrolls.get(id); if (s) s.live = true; },
  resetScroll(id) { const s = scrolls.get(id); if (s) s.y = 0; },
  clip(ctx, x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); clipStack.push([x, y, w, h]); },
  unclip(ctx) { ctx.restore(); clipStack.pop(); },
};

// ---------- knappar och rutor ----------
const BTN = { yellow: 'btn_yellow', green: 'btn_green', red: 'btn_red', blue: 'btn_blue' };
const BTN_FALL = { yellow: ['#ffd95c', '#b8774f'], green: ['#6cc05a', '#2a6142'], red: ['#ee7b3a', '#a8323a'], blue: ['#5fa8e0', '#2c4a8a'] };
// button(ctx, x, y, w, h, label, onTap, { color, icon, big, disabled, sub })
export function button(ctx, x, y, w, h, label, onTap, o = {}) {
  const color = o.color || 'yellow';
  const pressed = down && down.x === x && down.y === y && down.w === w && down.h === h;
  const name = BTN[color] + (pressed ? '_down' : '');
  nine(ctx, name, x, y, w, h, (c, X, Y, W, H) => {
    const [f, e] = BTN_FALL[color];
    box(c, X, Y, W, H, f, e); c.fillStyle = '#ffffff55'; c.fillRect(X + 1, Y + 1, W - 2, 1);
  });
  const tc = o.disabled ? C.grey : (color === 'yellow' ? C.ink : C.white);
  const big = o.big ?? (h >= 18);
  const dy = (pressed ? 1 : 0) + (!big && h <= 20 ? 1 : 0);   // knappens yta börjar under knopparna: liten text en bildpunkt ner
  const iconW = o.icon ? 16 + (label ? 2 : 0) : 0;
  const lw = label ? tw(label, big) : 0;
  let cx = x + ((w - iconW - lw) >> 1);
  if (o.icon) { icon(ctx, o.icon, cx, y + ((h - 16) >> 1) + dy - (o.sub ? 3 : 0)); cx += iconW; }
  if (label) text(ctx, label, cx, y + ((h - (big ? 7 : 5)) >> 1) + dy - (o.sub ? 3 : 0), { big, color: tc, shadow: color === 'yellow' ? null : '#00000055' });
  if (o.sub) text(ctx, o.sub, x + (w >> 1), y + h - 9 + dy, { align: 'center', color: color === 'yellow' ? C.ink2 : '#ffffffcc' });
  if (o.disabled) { ctx.fillStyle = '#e6e0d488'; ctx.fillRect(x, y, w, h); }
  if (onTap) ui.hit(x, y, w, h, (px, py) => { if (o.disabled) { o.onDisabled?.(); play('fel'); return; } onTap(px, py); }, { sound: o.disabled ? false : (o.sound || 'click') });
}
export const isDown = (x, y, w, h) => !!(down && down.x === x && down.y === y && down.w === w && down.h === h);
// rund ikonknapp (HUD)
export function iconButton(ctx, x, y, size, name, onTap, o = {}) {
  const pressed = down && down.x === x && down.y === y && down.w === size;
  nine(ctx, (o.color ? BTN[o.color] : 'btn_yellow') + (pressed ? '_down' : ''), x, y, size, size);
  icon(ctx, name, x + ((size - 16) >> 1), y + ((size - 16) >> 1) + (pressed ? 1 : 0));
  if (o.dot) { ctx.fillStyle = C.ink; ctx.fillRect(x + size - 7, y - 1, 7, 7); ctx.fillStyle = C.red; ctx.fillRect(x + size - 6, y, 5, 5); }
  if (o.badge) { const bw = tw(o.badge) + 4; ctx.fillStyle = C.ink; ctx.fillRect(x + size - bw + 2, y + size - 7, bw, 8); text(ctx, o.badge, x + size - bw + 4, y + size - 5, { color: C.gold }); }
  if (o.active) { ctx.fillStyle = C.gold; ctx.fillRect(x - 1, y - 1, size + 2, 1); ctx.fillRect(x - 1, y + size, size + 2, 1); ctx.fillRect(x - 1, y - 1, 1, size + 2); ctx.fillRect(x + size, y - 1, 1, size + 2); }
  if (onTap) ui.hit(x, y, size, size, onTap, { sound: o.sound });
}
// HUD-knapp med ikon och kort text under (rapporten 17 dec: «text under ikonerna uppe till höger»)
export function labelIconButton(ctx, x, y, w, h, name, label, onTap, o = {}) {
  const pressed = down && down.x === x && down.y === y && down.w === w && down.h === h;
  const color = o.color || 'yellow';
  nine(ctx, BTN[color] + (pressed ? '_down' : ''), x, y, w, h, (c, X, Y, W, H) => { const [f, e] = BTN_FALL[color]; box(c, X, Y, W, H, f, e); });
  const dy = pressed ? 1 : 0;
  icon(ctx, name, x + ((w - 16) >> 1), y + 1 + dy);
  text(ctx, fit(label, w - 2), x + (w >> 1), y + h - 7 + dy, { align: 'center', color: color === 'yellow' ? C.ink : C.white, shadow: color === 'yellow' ? null : '#00000055' });
  if (o.dot) { ctx.fillStyle = C.ink; ctx.fillRect(x + w - 7, y - 1, 7, 7); ctx.fillStyle = C.red; ctx.fillRect(x + w - 6, y, 5, 5); }
  if (onTap) ui.hit(x, y, w, h, onTap, { sound: o.sound });
}
// anteckningsblocket: panel med rubrik på en griffeltavla. → inre rektangel
export function paperPanel(ctx, x, y, w, h, title, onClose) {
  nine(ctx, 'panel_box', x, y, w, h, (c, X, Y, W, H) => {
    box(c, X, Y, W, H, C.paper, C.ink);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(X + 1, Y + 1, W - 2, 2);
    c.fillStyle = '#c9e0f0aa'; c.fillRect(X + 4, Y + 1, 14, 5); c.fillRect(X + W - 18, Y + 1, 14, 5);
  });
  ui.block(x, y, w, h);
  let top = y + 6;
  if (title) {
    const tw0 = Math.min(w - 40, tw(title, true) + 16);
    nine(ctx, 'panel_dark', x + ((w - tw0) >> 1), y - 6, tw0, 18, (c, X, Y, W, H) => { box(c, X, Y, W, H, C.board, C.wood); });
    text(ctx, title, x + (w >> 1), y, { big: true, align: 'center', color: C.chalk });
    top = y + 16;
  }
  if (onClose) iconButton(ctx, x + w - 18, y - 6, 20, 'close', onClose, { color: 'red' });
  return { x: x + 8, y: top, w: w - 16, h: y + h - top - 6 };
}
export function chalkPanel(ctx, x, y, w, h) {
  nine(ctx, 'panel_dark', x, y, w, h, (c, X, Y, W, H) => { box(c, X, Y, W, H, C.board, C.wood); });
}
export function notePanel(ctx, x, y, w, h) {
  nine(ctx, 'panel_note', x, y, w, h, (c, X, Y, W, H) => { box(c, X, Y, W, H, C.note, '#b8774f'); });
}
// mätare
export function bar(ctx, x, y, w, v, color = C.green2, h = 5) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.paper2; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, v)));
  if (f > 0) { ctx.fillStyle = color; ctx.fillRect(x + 1, y + 1, f, h - 2); ctx.fillStyle = '#ffffff55'; ctx.fillRect(x + 1, y + 1, f, 1); }
}
export function stars(ctx, x, y, n, of = 3, size = 16) {
  for (let i = 0; i < of; i++) icon(ctx, i < n ? 'star' : 'star_empty', x + i * (size + 1), y, size);
}
// pengar
export const fmt = (n) => { const s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (n < 0 ? '-' : '') + s; };
