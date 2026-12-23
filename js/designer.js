// Designern: välj linje (figur, fordon, byggsats, pryl) eller en forskad ritning, gå igenom stegen (stomme, huvud,
// hår, kropp … färg, förpackning, namn och pris) och se leksaken växa fram i förhandsvisningen. Delar som inte finns
// än (året), inte är forskade, inte passar stommen (delbyte) eller är en klassikers ritning visas låsta med skälet.
// Spelet står still medan designern är öppen.
import { guide } from './guide.js';
import { LINES, LINE_ORDER, LISTS, AUD, CLASSICS, COLORS, SKINS, HAIRC, PATTERNS, partOf } from './toys.js';
import {
  lockOf, colorOk, driverOk, isRetro, retro, RETRO_COLOR, stepList, newDesign, applyTemplate, fixFamily, unitCost, fairPrice, nicePrice, appeal,
  appealStars, rating, classicHit, designNeed, protoNeed, researched,
} from './design.js';
import { drawToy, drawPack } from './toyart.js';
import { ui, text, tw, para, wrap, fit, button, iconButton, paperPanel, chalkPanel, notePanel, bar, stars, icon, fmt, C, nine, box } from './ui.js';
import { t, LANG } from './i18n.js';
import { play } from './sound.js';

const LOCK_TEXT = { year: (p) => String(p.y), research: () => 'Forska', mix: () => 'Delbyte', classic: () => 'Ritning', retro: () => 'Retro', none: () => '' };
const NAME_A = {
  figure: ['Kapten', 'Lilla', 'Super', 'Prinsessan', 'Robo', 'Gosiga', 'Doktor', 'Riddar', 'Stjärn', 'Kosmo', 'Mysiga', 'Modiga'],
  vehicle: ['Turbo', 'Blixt', 'Raket', 'Super', 'Snabba', 'Rally', 'Mega', 'Glada', 'Rymd', 'Storm'],
  build: ['Bygg', 'Kloss', 'Borg', 'Stads', 'Rymd', 'Mega', 'Mini', 'Glada'],
  gadget: ['Snurr', 'Studs', 'Pling', 'Magi', 'Super', 'Kul', 'Glitter', 'Mini'],
};
const NAME_B = {
  figure: ['Kurre', 'Stella', 'Bolt', 'Mysan', 'Nova', 'Bruno', 'Zappa', 'Lina', 'Rex', 'Pärla', 'Tuffe', 'Vimsan', 'Moln'],
  vehicle: ['racern', 'pilen', 'bussen', 'jeepen', 'tåget', 'kometen', 'jetten', 'flitan'],
  build: ['lådan', 'satsen', 'borgen', 'staden', 'basen', 'byn', 'verkstan'],
  gadget: ['bollen', 'snurran', 'grejen', 'boxen', 'pusslet', 'manicken', 'kulan'],
};
const NAME_EN_A = {
  figure: ['Captain', 'Little', 'Super', 'Princess', 'Robo', 'Cuddly', 'Doctor', 'Sir', 'Star', 'Cosmo', 'Brave', 'Sunny'],
  vehicle: ['Turbo', 'Flash', 'Rocket', 'Super', 'Speedy', 'Rally', 'Mega', 'Happy', 'Space', 'Storm'],
  build: ['Build', 'Brick', 'Castle', 'City', 'Space', 'Mega', 'Mini', 'Happy'],
  gadget: ['Spin', 'Bounce', 'Ping', 'Magic', 'Super', 'Fun', 'Glitter', 'Mini'],
};
const NAME_EN_B = {
  figure: ['Kip', 'Stella', 'Bolt', 'Muffin', 'Nova', 'Bruno', 'Zappy', 'Lina', 'Rex', 'Pearl', 'Tuff', 'Dotty', 'Cloud'],
  vehicle: [' Racer', ' Dart', ' Bus', ' Jeep', ' Train', ' Comet', ' Jet', ' Zoomer'],
  build: [' Box', ' Set', ' Castle', ' Town', ' Base', ' Village', ' Workshop'],
  gadget: [' Ball', ' Spinner', ' Thing', ' Box', ' Puzzle', ' Gizmo', ' Orb'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const randomName = (line) => {
  const A = LANG === 'en' ? NAME_EN_A : NAME_A, B = LANG === 'en' ? NAME_EN_B : NAME_B;
  return line === 'figure' ? `${pick(A.figure)} ${pick(B.figure)}` : `${pick(A[line])}${pick(B[line])}`;
};

export function makeDesigner(G, sim, opt = {}) {
  const S = sim.S;
  const wasPaused = sim.paused;
  sim.paused = true;
  const ds = { step: -1, d: null, look: 'c1' };   // step -1 = välj linje
  function start(line, tpl = null, name = '') {
    ds.d = newDesign(S, line, tpl);
    ds.d.name = name || randomName(line);
    ds.d.price = fairPrice(ds.d, S.year);
    ds.step = 0;
    ui.resetScroll('dsgn-opts');
  }
  if (opt.tpl) start(opt.tpl.line, opt.tpl.tpl, opt.tpl.name);
  const close = () => { sim.paused = wasPaused; opt.onClose?.(); };
  const steps = () => (ds.d ? LINES[ds.d.line].steps : []);
  const cur = () => steps()[ds.step];
  // klassikernas ritningar som labbet har tagit fram (för linjen)
  const blueprints = (line) => CLASSICS.filter((c) => c.line === line && researched(S, 'classic-' + c.id) && (c.tpl || c.gad));
  const hot = (c) => S.year >= c.y && S.year < c.y + 3;
  function partLock(slot, p) {
    if (slot === 'driver' && p.id !== 'none') { if (!driverOk(S)) return 'mix'; return lockOf(S, null, 'head', p); }
    return lockOf(S, ds.d, slot, p);
  }
  function choose(slot, p) {
    const d = ds.d;
    d.parts[slot] = p.id;
    if (slot === 'stomme') fixFamily(S, d, true);
    d.price = fairPrice(d, S.year);
    play('tap');
  }

  function draw(c) {
    const W = ui.W, H = ui.H, L0 = ui.safeL + 4, R0 = W - ui.safeR - 4;
    ui.block();
    c.fillStyle = '#3a2a55'; c.fillRect(0, 0, W, H);
    // prickig bakgrund (som en leksaksaffisch)
    c.fillStyle = '#46336a'; for (let y = 4; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 4; x < W; x += 8) c.fillRect(x, y, 2, 2);
    // rubrik: Byt typ, Förra och Nästa ligger i rubrikraden, inte i hemlinjens zon längst ner (rapporten 21 dec, u23)
    const title = ds.d ? t('Designa: {0}', t(LINES[ds.d.line].name)) : t('Designa en ny leksak');
    const info = `${sim.dateText()}  ${fmt(S.cash)} kr`;
    const nav = ds.d ? navButtons() : [];
    const navW = nav.reduce((s0, b) => s0 + b.w + 4, 0);
    const room = R0 - 26 - tw(info) - 6 - navW - L0;   // plats kvar för rubriken
    const tW = Math.min(260, tw(title, true) + 20, Math.max(60, room));
    chalkPanel(c, L0, 2, tW, 18);
    text(c, fit(title, tW - 16, true), L0 + 10, 7, { big: true, color: C.chalk });
    const showInfo = room >= 60 || !nav.length;
    if (showInfo) text(c, info, R0 - 26, 8, { align: 'right', color: C.gold });
    let nx = L0 + tW + 6;
    for (const b of nav) { button(c, nx, 2, b.w, 18, b.label, b.go, { color: b.color, big: false }); if (b.mark) guide.mark(b.mark, nx, 2, b.w, 18); nx += b.w + 4; }
    iconButton(c, R0 - 20, 1, 20, 'close', close, { color: 'red' });
    if (!ds.d) { drawLines(c, L0, R0, H); return; }
    const ch = H - 26 - (ui.safeB || 0);   // rutorna slutar ovanför hemlinjen
    drawSteps(c, L0, 24, 98, ch);
    const px = L0 + 102, pw = 140;
    drawPreview(c, px, 24, pw, ch);
    ds.toastBox = { a: px + pw + 8, b: R0 - 4, bottom: 24 + ch - 4 };   // lapparna längst ner i högra rutan, inte över betyget
    drawOptions(c, px + pw + 4, 24, R0 - (px + pw + 4), ch);
  }

  // ---- steg 0: välj linje eller ritning ----
  function drawLines(c, L0, R0, H) {
    const n = LINE_ORDER.length, gw = R0 - L0, cw = Math.floor((gw - (n - 1) * 6) / n), ch = 100;
    LINE_ORDER.forEach((line, i) => {
      const x = L0 + i * (cw + 6), y = 26, Li = LINES[line];
      nine(c, 'panel_box', x, y, cw, ch, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
      const demo = newDesign(S, line);
      drawToy(c, demo, x + cw / 2, y + 66, 1);
      icon(c, Li.icon, x + 3, y + 3);
      text(c, t(Li.name), x + cw / 2, y + 70, { big: true, align: 'center' });
      para(c, t(Li.desc), x + 4, y + 81, cw - 8, { color: C.ink2, lh: 6 });
      ui.hit(x, y, cw, ch, () => { start(line); play('tap'); });
      if (i === 0) guide.mark('d:line0', x, y, cw, ch);
    });
    // ritningar
    const bps = LINE_ORDER.flatMap((l) => blueprints(l));
    const y0 = 26 + ch + 8;
    text(c, t('Ritningar från labbet'), L0, y0, { big: true, color: C.gold });
    if (!bps.length) { text(c, t('Forska fram en klassikers ritning i labbet – då kan du göra den här direkt.'), L0, y0 + 12, { color: C.chalkDim }); return; }
    const cols = Math.max(1, Math.min(6, Math.floor((R0 - L0 + 4) / 124))), bw = Math.floor((R0 - L0 + 4) / cols) - 4;   // bredare kort: engelskan klipptes
    bps.slice(0, cols * 2).forEach((cl, i) => {
      const x = L0 + (i % cols) * (bw + 4), y = y0 + 10 + Math.floor(i / cols) * 34;
      const isHot = hot(cl);
      nine(c, 'panel_note', x, y, bw, 32, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, isHot ? '#ffe680' : C.paper2, C.ink));
      const tpl = cl.tpl || { gadget: cl.gad };
      const demo = newDesign(S, cl.line, tpl);
      drawToy(c, demo, x + 14, y + 31, 0.4);
      text(c, fit(t(cl.name), bw - 30), x + 28, y + 5, { color: C.ink });
      text(c, fit(isHot ? t('Tidsandan nu!') : S.year < cl.y ? t('Tidsandan {0}', cl.y) : t('Tidsandan har gått'), bw - 30), x + 28, y + 15, { color: isHot ? '#a8323a' : C.ink2 });
      ui.hit(x, y, bw, 32, () => { start(cl.line, tpl, t(cl.name)); play('tap'); });
    });
  }

  // ---- vänster: stegen ----
  function drawSteps(c, x, y, w, h) {
    nine(c, 'panel_box', x, y, w, h, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
    const list = steps(), rowH = Math.min(15, Math.floor((h - 4) / list.length));
    list.forEach((s, i) => {
      const yy = y + 3 + i * rowH, on = i === ds.step;
      if (on) { c.fillStyle = C.gold; c.fillRect(x + 2, yy, w - 4, rowH - 1); }
      text(c, fit(t(s.name), w - 8), x + 4, yy + 2, { color: C.ink });
      const val = valueText(s);
      if (rowH >= 14 && val) text(c, fit(val, w - 10), x + w - 4, yy + 2, { align: 'right', color: on ? C.ink : C.ink2 });
      ui.hit(x, yy, w, rowH, () => { ds.step = i; ui.resetScroll('dsgn-opts'); play('tap'); });
    });
  }
  // Byt typ, Förra och Nästa till rubrikraden
  function navButtons() {
    const out = [], last = ds.step >= steps().length - 1, bw = (s) => tw(s) + 14;
    const L1 = t('Byt typ'), L2 = t('Förra'), L3 = t('Nästa >');
    out.push({ label: L1, w: bw(L1), color: 'blue', go: () => { ds.d = null; ds.step = -1; play('tap'); } });
    if (ds.step > 0) out.push({ label: L2, w: bw(L2), color: 'yellow', go: () => { ds.step--; ui.resetScroll('dsgn-opts'); play('tap'); } });
    if (!last) out.push({ label: L3, w: bw(L3), color: 'green', mark: 'd:next', go: () => { ds.step++; ui.resetScroll('dsgn-opts'); play('tap'); } });
    return out;
  }
  function valueText(s) {
    const d = ds.d;
    if (s.id === 'look' || s.id === 'final') return '';
    if (s.id === 'driver') return d.parts.driver === 'none' ? '–' : '✓';
    const p = partOf(s.id, d.parts[s.id]);
    return p ? '' : '';
  }

  // ---- mitten: förhandsvisningen och betyget ----
  function drawPreview(c, x, y, w, h) {
    const d = ds.d;
    nine(c, 'panel_box', x, y, w, h, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, '#fbf2dc', C.ink));
    // en liten scen: hylla och skugga
    c.fillStyle = '#e8d6b0'; c.fillRect(x + 4, y + 108, w - 8, 6); c.fillStyle = '#c9a46a'; c.fillRect(x + 4, y + 114, w - 8, 2);
    // förpackningen ritas med leksaken i (plast framför); under rubriken, så att de inte krockar
    if (cur()?.id === 'pack') drawPack(c, d, x + (w >> 1) - 42, y + 14, 84, 96);
    else drawToy(c, d, x + (w >> 1), y + 112, 1.5);
    text(c, fit(d.name, w - 8, true), x + (w >> 1), y + 3, { big: true, align: 'center' });
    let yy = y + 120;
    const cost = unitCost(d, S.year);
    text(c, t('Tillverkning {0} kr/st', cost), x + 5, yy, { color: C.ink }); yy += 9;
    const q = { design: 0.85, proto: 0.85 };
    const sc = rating(d, S, q).score;
    text(c, t('Väntat betyg'), x + 5, yy, { color: C.ink });
    text(c, `ca ${Math.round(sc)}/10`, x + w - 6, yy, { align: 'right', big: true, color: sc >= 7 ? C.green : sc < 5 ? C.red : C.ink }); yy += 11;
    const ap = appeal(d, S.year);
    AUD.forEach((a, i) => {
      icon(c, a.icon, x + 3, yy - 4);
      text(c, fit(t(a.name), 46), x + 20, yy, { color: C.ink2 });
      stars(c, x + w - 52, yy - 2, appealStars(ap[i]), 5, 9);
      yy += 11;
    });
    const hit = classicHit(d, S.year);
    if (hit && !S.hits.includes(hit.c.id)) { icon(c, 'sparkle', x + 3, yy - 4); text(c, fit(t('Tidsandan!'), w - 24), x + 20, yy, { color: '#a8323a' }); }
  }

  // ---- höger: valen i steget ----
  function drawOptions(c, x, y, w, h) {
    const s = cur();
    nine(c, 'panel_box', x, y, w, h, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, C.paper, C.ink));
    text(c, t(s.name), x + 6, y + 5, { big: true });
    const help = s.help ? t(s.help) : '';
    if (help) text(c, fit(help, w - 12 - tw(t(s.name), true) - 6), x + 10 + tw(t(s.name), true), y + 6, { color: C.ink2 });
    const r = { x: x + 4, y: y + 17, w: w - 8, h: h - 21 };
    if (s.id === 'look') drawLook(c, r);
    else if (s.id === 'final') drawFinal(c, r);
    else drawGrid(c, r, s);
  }
  function drawGrid(c, r, s) {
    const d = ds.d;
    const list = stepList(s);
    const slot = s.id;
    const visual = ['stomme', 'head', 'hair', 'body', 'legs', 'acc', 'car', 'wheels', 'driver', 'theme', 'gadget'].includes(slot);
    const cw = visual ? 52 : Math.max(96, Math.floor((r.w - 4) / 2)), ch = visual ? 46 : 30;
    const cols = Math.max(1, Math.floor((r.w + 4) / (cw + 4)));
    // visa inte delar som ligger långt fram i tiden (mer än 10 år)
    const shown = list.filter((p) => (p.y <= S.year + 10 || retro.sold && isRetro(slot === 'driver' ? 'head' : slot, p)) && !(p.classic && !researched(S, 'classic-' + p.classic) && p.y > S.year + 2));
    const rows = Math.ceil(shown.length / cols);
    const sc = ui.scroll('dsgn-opts', r.x, r.y, r.w, r.h, rows * (ch + 4)); ui.liveScroll('dsgn-opts');
    ui.clip(c, r.x - 1, r.y, r.w + 2, r.h);
    shown.forEach((p, i) => {
      const cx = r.x + (i % cols) * (cw + 4), cy = r.y + Math.floor(i / cols) * (ch + 4) - sc.y;
      if (cy + ch < r.y || cy > r.y + r.h) return;
      const lock = partLock(slot, p);
      const on = (slot === 'driver' ? d.parts.driver : d.parts[slot]) === p.id;
      box(c, cx, cy, cw, ch, on ? '#ffe680' : lock ? '#d9ccb0' : '#fffaf0', on ? '#a8323a' : C.ink);
      if (visual) {
        const demo = { ...d, parts: { ...d.parts, [slot]: p.id } };
        if (slot === 'stomme') { const nd = newDesign(S, 'figure'); nd.parts.stomme = p.id; fixFamily(S, nd); Object.assign(demo, { parts: nd.parts }); }
        c.globalAlpha = lock ? 0.45 : 1;
        drawToy(c, demo, cx + cw / 2, cy + ch - 9, 0.55);
        c.globalAlpha = 1;
        text(c, fit(t(p.name), cw - 4), cx + cw / 2, cy + ch - 8, { align: 'center', color: lock ? C.grey : C.ink });
      } else {
        // årtals-/låsbrickan uppe till vänster: namnet börjar efter den (förut ritades brickan över början av namnet)
        const badge = lock ? t(LOCK_TEXT[lock](p)) : p.y >= S.year - 1 && p.y > 1900 ? t('NY') : '';
        const nx = badge ? tw(badge) + 8 : 4, nr = lock ? 20 : 4;
        text(c, fit(t(p.name), cw - nx - nr, true), cx + nx, cy + 4, { big: true, color: lock ? C.grey : C.ink });
        const extra = p.mul ? `×${p.mul}` : p.c ? `+${Math.round(p.c)} kr` : '';
        const ap = p.a ? ` ${'♥'.repeat(Math.max(0, Math.round((p.a[0] + p.a[1] + p.a[2] + p.a[3]) / 4)))}` : '';
        text(c, fit(`${extra}${p.tier != null ? ' · ' + t('nivå {0}', p.tier) : ''}${p.need ? ' · ' + t({ saw: 'sågbänk', sew: 'symaskin', press: 'plåtpress', mold: 'formspruta' }[p.need]) : ''}${ap}`, cw - 8), cx + 4, cy + 17, { color: C.ink2 });
      }
      if (lock) {
        icon(c, 'lock', cx + cw - 17, cy + 1);
        const lt = t(LOCK_TEXT[lock](p));
        if (lt) { const lw = tw(lt) + 4; c.fillStyle = C.ink; c.fillRect(cx + 1, cy + 1, lw, 8); text(c, lt, cx + 3, cy + 2, { color: C.gold }); }
      } else if (p.y >= S.year - 1 && p.y > 1900) { const nt = t('NY'); c.fillStyle = C.red; c.fillRect(cx + 1, cy + 1, tw(nt) + 4, 8); text(c, nt, cx + 3, cy + 2, { color: '#fff' }); }
      if (cy >= r.y - 2) ui.hit(cx, Math.max(cy, r.y), cw, Math.min(ch, r.y + r.h - Math.max(cy, r.y)), () => {
        if (lock === 'retro') { retroShop(); return; }
        if (lock) { play('fel'); sim.hooks.onToast?.(lockHelp(lock, p)); return; }
        choose(slot, p);
      });
    });
    ui.unclip(c);
  }
  // låst retrodel, guldlack eller glitter: butiken öppnar vid Retropaketet
  function retroShop() { play('tap'); G.openShop?.('retro', 'designer'); }
  function lockHelp(lock, p) {
    if (lock === 'year') return t('{0} uppfinns först {1}.', t(p.name), p.y);
    if (lock === 'research') return t('Forska fram «{0}» i labbet.', t(p.name));
    if (lock === 'mix') return t('Delen passar inte stommen. Forska fram delbytet i labbet!');
    if (lock === 'classic') return t('Forska fram klassikerns ritning i labbet.');
    return '';
  }
  // färger och mönster
  function drawLook(c, r) {
    const d = ds.d;
    const rows = [['c1', t('Huvudfärg'), COLORS], ['c2', t('Andra färgen'), COLORS]];
    if (d.line === 'figure') { rows.push(['skin', t('Hud'), SKINS]); if (d.parts.hair !== 'none') rows.push(['hc', t('Hårfärg'), HAIRC]); }
    let y = r.y;
    for (const [key, label, list] of rows) {
      text(c, label, r.x, y + 3, { color: C.ink });
      let x = r.x + 52;
      for (const col of list) {
        if (x + 12 > r.x + r.w) { x = r.x + 52; y += 13; }
        const ok = colorOk(S, col), on = d[key] === col.id;
        c.fillStyle = on ? '#a8323a' : C.ink; c.fillRect(x - 1, y - 1, 12, 12);
        c.fillStyle = col.c[1]; c.fillRect(x, y, 10, 10); c.fillStyle = col.c[0]; c.fillRect(x, y, 10, 3);
        const rl = !ok && !retro.on && retro.sold && col.id === RETRO_COLOR;
        if (!ok) { c.fillStyle = 'rgba(40,30,40,0.6)'; c.fillRect(x, y, 10, 10); }
        if (rl) icon(c, 'sparkle', x - 3, y - 3, 16);
        ui.hit(x - 1, y - 1, 12, 12, () => { if (rl) { retroShop(); return; } if (!ok) { play('fel'); sim.hooks.onToast?.(col.y > S.year ? t('Färgen finns först {0}.', col.y) : t('Forska fram färgen i labbet.')); return; } d[key] = col.id; play('tap'); });
        x += 14;
      }
      y += 16;
    }
    text(c, t('Mönster'), r.x, y + 3, { color: C.ink });
    let x = r.x + 52;
    for (const p of PATTERNS) {
      const lock = lockOf(S, d, 'pattern', p), on = d.pattern === p.id, s = t(p.name), rt = lock === 'retro' ? t('Retro') : '', wd = tw(s) + 8 + (rt ? tw(rt) + 6 : 0);
      if (x + wd > r.x + r.w) { x = r.x + 52; y += 13; }
      if (p.y > S.year + 10 && !(retro.sold && isRetro('pattern', p))) continue;
      box(c, x, y, wd, 11, on ? '#ffe680' : lock ? '#d9ccb0' : '#fffaf0', on ? '#a8323a' : C.ink);
      text(c, s, x + 4, y + 3, { color: lock ? C.grey : C.ink });
      if (rt) { const lw = tw(rt) + 4; c.fillStyle = C.ink; c.fillRect(x + wd - lw - 1, y + 1, lw, 9); text(c, rt, x + wd - lw + 1, y + 3, { color: C.gold }); }
      ui.hit(x, y, wd, 11, () => { if (lock === 'retro') { retroShop(); return; } if (lock) { play('fel'); sim.hooks.onToast?.(lockHelp(lock, p)); return; } d.pattern = p.id; play('tap'); });
      x += wd + 3;
    }
  }
  // namn, pris och start
  function drawFinal(c, r) {
    const d = ds.d;
    let y = r.y + 2;
    text(c, t('Namn'), r.x, y + 4, { color: C.ink });
    box(c, r.x + 34, y, r.w - 34 - 58, 14, '#fffaf0', C.ink);
    text(c, fit(d.name, r.w - 100, true), r.x + 38, y + 4, { big: true });
    ui.hit(r.x + 34, y, r.w - 92, 14, () => {
      const n = typeof window !== 'undefined' && window.prompt ? window.prompt(t('Vad ska leksaken heta?'), d.name) : null;
      if (n && n.trim()) d.name = n.trim().slice(0, 24);
    });
    button(c, r.x + r.w - 54, y - 1, 54, 16, t('Slumpa'), () => { d.name = randomName(d.line); }, { color: 'blue', big: false });
    y += 22;
    const cost = unitCost(d, S.year), fair = fairPrice(d, S.year);
    text(c, t('Pris till butikerna'), r.x, y + 3, { color: C.ink });
    button(c, r.x + r.w - 96, y - 2, 22, 16, '-', () => { d.price = nicePrice(Math.max(cost + 1, d.price * 0.9)); }, { color: 'yellow' });
    text(c, fmt(d.price) + ' kr', r.x + r.w - 48, y + 2, { big: true, align: 'center' });
    button(c, r.x + r.w - 22, y - 2, 22, 16, '+', () => { d.price = nicePrice(d.price * 1.1 + 1); }, { color: 'yellow' });
    y += 16;
    text(c, t('Tillverkning {0} kr/st · rimligt {1} kr · vinst {2} kr/st', cost, fair, d.price - cost), r.x, y, { color: C.ink2 }); y += 14;
    const devCost = sim.devCost(d);
    text(c, t('Utveckling'), r.x, y, { big: true }); y += 11;
    text(c, t('Ritning {0} p · prototyp {1} p', designNeed(d), protoNeed(d)), r.x, y, { color: C.ink2 }); y += 9;
    const days = (need, rate) => (rate > 0 ? Math.max(1, Math.ceil(need / (rate * 480))) : null);
    const dd = days(designNeed(d), sim.designRate() || S.staff.filter((p) => p.role === 'designer').reduce((s0, p) => s0 + sim.workRate(p), 0));
    const pd = days(protoNeed(d), sim.protoRate() || S.staff.filter((p) => p.role === 'builder').reduce((s0, p) => s0 + sim.workRate(p), 0));
    text(c, t('Ungefär {0} + {1} månader med din personal', dd ?? '?', pd ?? '?'), r.x, y, { color: dd ? C.ink2 : C.red }); y += 12;
    const busy = S.projects.filter((p) => p.stage === 'design').length;
    if (busy) { text(c, t('{0} leksak(er) ritas redan – den här ställer sig i kö.', busy), r.x, y, { color: '#a8323a' }); y += 10; }
    guide.mark('d:start', r.x + r.w - 150, r.y + r.h - 26, 150, 24);
    if (ds.toastBox) ds.toastBox.bottom = r.y + r.h - 29;   // lappen ovanför Starta
    button(c, r.x + r.w - 150, r.y + r.h - 26, 150, 24, t('Starta ({0} kr)', fmt(devCost)), () => {
      if (!d.name.trim()) d.name = randomName(d.line);
      if (opt.onStart?.(d)) sim.paused = wasPaused;
    }, { color: 'green', icon: 'check', disabled: S.cash < devCost });
  }
  return { draw, ds, start, choose };   // ds/start/choose används av tools/storebilder.mjs
}
