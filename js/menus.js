// Startskärmen, tomtkartan (progressionen) och rutorna ovanpå: paus, inställningar, dagens belöning, butiken,
// «Fler spel från 8bitcat», spelets egen notisfråga och belöningsrutan. Allt i leksakslådans formspråk.
import { ui, text, tw, para, fit, wrap, button, iconButton, paperPanel, chalkPanel, notePanel, stars, icon, fmt, C, nine, box } from './ui.js';
import { t, LANG, setLang } from './i18n.js';
import { play, music, isMuted, setMuted, isMusicOff, setMusicOff } from './sound.js';
import { LEVELS, GOAL_TEXT, MONTHS, goalsFor } from './data.js';
import { CARDS, preview, giftReady, claim, gv, streakNow } from './gavor.js';
import { notisOn, setNotis, askOnce, declineAsk } from './notify.js';
import { PRODUCTS, ORDER, owns, kop } from './kop.js';
import { buy, restore, priceText, canBuy, sold } from './shop.js';
import { APP_STORE_ID, VERSION } from './config.js';
import { offerActive, offerLeft, fmtLeft, OFFER_BONUS } from './offer.js';
import { uiImg } from './assets.js';
import { drawWorld } from './render.js';
import { appinfo, vidAppinfo } from './appupdate.js';

// versionsraden: spelets version, appens bygge och om en uppdatering väntar på omstart
const APP = { spel: VERSION, app: null, paket: null, vantar: null };
const hamtaInfo = () => appinfo().then((i) => Object.assign(APP, i)).catch(() => {});
hamtaInfo(); vidAppinfo(hamtaInfo);
export function versionText() {
  let s = t('Version {0}', APP.spel);
  if (APP.app) s += ` · ${t('app {0}', APP.app)}`;
  return s;
}

// «Fler spel från 8bitcat»: listan kommer från https://appar.8bitcat.io/flerspel (js/flerspel8.js, läser App Store
// direkt, bara våra spel som är ute, appen själv borttagen, Apples ikoner). MORE är den inbyggda reservlistan som bara
// används utan nät (ikonerna i img/more/<id>.jpg ligger i appen). bara = visas bara på det språket.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
].filter((g) => g.id !== APP_STORE_ID);
export const BUNDLE = 'io.eightbitcat.toytycoon';
const reserv = () => MORE.filter((g) => !g.bara || g.bara === LANG)
  .map((g) => ({ id: g.id, namn: LANG === 'en' ? (g.en || g.sv) : g.sv, ikon: null, url: storeUrl(g.id) }));
// listan som rutan visar: reserven direkt, sedan App Stores lista när den kommit (sparas 12 h i flerspel8)
let flerLista = null, flerSprak = null, flerHamtar = false;
export function hamtaFler() {
  const F = window.flerspel8;
  if (flerHamtar || !F) return;
  flerHamtar = true; const sprak = LANG;
  F.hamta({ app: 'toytycoon', bundle: BUNDLE, reserv: reserv() })
    .then((l) => { if (Array.isArray(l) && l.length) { flerLista = l; flerSprak = sprak; } })
    .catch(() => {}).finally(() => { flerHamtar = false; });
}
const flerNu = () => (flerLista && flerSprak === LANG ? flerLista : reserv()).filter((g) => g && g.id !== APP_STORE_ID && g.bundle !== BUNDLE);
const iconCache = {};
function moreIcon(g) {
  const k = g.ikon || g.id;
  if (iconCache[k] !== undefined) return iconCache[k];
  iconCache[k] = null;
  const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = 24; c.height = 24; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 24, 24); iconCache[k] = c; };
  // Apples ikon; går den inte att hämta (utan nät) används appens egen om den finns
  img.onerror = () => { if (g.ikon && img.src.indexOf('img/more/') < 0) img.src = `img/more/${g.id}.jpg`; };
  img.src = g.ikon || `img/more/${g.id}.jpg`;
  return null;
}
// Dela spelet: alltid appens riktiga App Store-länk (flerspel8.dela), aldrig en webbsida
export async function delaSpelet(G) {
  const F = window.flerspel8;
  if (!F) return;
  const res = await F.dela({ id: APP_STORE_ID, titel: 'Toy Tycoon', text: t('Spela Toy Tycoon med mig! Bygg ett leksaksföretag från 1950 till i dag.') });
  if (res === 'delad') G.st8('dela');
  else if (res === 'kopierad') { G.st8('dela'); G.toast(t('Länken till App Store är kopierad')); }
}
export const storeUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=toytycoon-flerspel&mt=8`;
function openUrl(u) {
  try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) { B.open({ url: u }); return; } } catch { /* ok */ }
  window.open(u, '_blank');
}

// ---------- rutorna ovanpå (modal) ----------
export function makeMenus(G) {
  const M = { open: null, data: null };
  setTimeout(hamtaFler, 2500); // listan ska finnas när rutan öppnas
  M.show = (kind, data = null) => { M.open = kind; M.data = data; M.jump = null; ui.resetScroll('m:' + kind); play('open'); if (kind === 'more') { G.st8('fler_spel'); hamtaFler(); } };
  M.hide = () => { M.open = null; M.data = null; };

  M.draw = (c) => {
    if (!M.open) return;
    ui.block(0, 0, ui.W, ui.H, M.open === 'reward' ? M.hide : null);
    c.fillStyle = 'rgba(29,21,32,0.6)'; c.fillRect(0, 0, ui.W, ui.H);
    ({ pause: drawPause, settings: drawSettings, gift: drawGift, shop: drawShop, more: drawMore, notis: drawNotis, reward: drawReward })[M.open]?.(c);
  };
  const panel = (w, h, title, close = true) => { const W = ui.W, H = ui.H; w = Math.min(w, W - ui.safeL - ui.safeR - 8); h = Math.min(h, H - 20); return paperPanel(ui.ctx, (W - w) >> 1, Math.max(12, (H - h) >> 1), w, h, title, close ? M.hide : null); };

  function drawPause(c) {
    const r = panel(200, 194, t('Paus'));
    const bw = r.w, bh = 20; let y = r.y + 2;
    const b = (label, ic, f, color = 'yellow') => { button(c, r.x, y, bw, bh, label, f, { icon: ic, color }); y += bh + 4; };
    b(t('Fortsätt'), 'play', M.hide, 'green');
    b(t('Alla tomter'), 'trophy', () => { M.hide(); G.goto('map'); });
    b(t('Inställningar'), 'gear', () => M.show('settings'));
    b(t('Fler spel'), 'games', () => M.show('more'));
    b(t('Tipsa en vän'), 'megaphone', () => delaSpelet(G));
    b(t('Till start'), 'arrow_up', () => { M.hide(); G.goto('start'); }, 'blue');
  }
  function drawSettings(c) {
    const r = panel(240, 196, t('Inställningar'));
    let y = r.y + 2;
    const row = (label, on, f) => { text(c, label, r.x, y + 6, { big: true }); button(c, r.x + r.w - 64, y, 64, 18, on ? t('På') : t('Av'), f, { color: on ? 'green' : 'red', big: false }); y += 22; };
    row(t('Musik'), !isMusicOff(), () => setMusicOff(!isMusicOff()));
    row(t('Ljud'), !isMuted(), () => setMuted(!isMuted()));
    row(t('Påminnelser'), notisOn(), () => setNotis(!notisOn()));
    text(c, t('Språk'), r.x, y + 6, { big: true });
    button(c, r.x + r.w - 130, y, 62, 18, 'Svenska', () => setLang('sv'), { color: LANG === 'sv' ? 'green' : 'yellow', big: false });
    button(c, r.x + r.w - 64, y, 64, 18, 'English', () => setLang('en'), { color: LANG === 'en' ? 'green' : 'yellow', big: false });
    y += 24;
    button(c, r.x, y, (r.w >> 1) - 2, 18, t('Återställ köp'), async () => { const n = await restore(); G.toast(n === 'web' ? t('Köpen finns i appen') : n === 'error' ? t('Gick inte just nu') : t('Återställt: {0}', n)); }, { color: 'blue', big: false });
    button(c, r.x + (r.w >> 1) + 2, y, (r.w >> 1) - 2, 18, t('Betygsätt'), () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`), { color: 'blue', big: false, icon: 'star' });
    y += 22;
    const w3 = Math.floor((r.w - 6) / 3);
    button(c, r.x, y, w3, 18, t('Integritet'), () => openUrl('https://8bitcat.github.io/toy-tycoon/privacy.html'), { color: 'yellow', big: false });
    button(c, r.x + w3 + 3, y, w3, 18, t('Fler spel'), () => M.show('more'), { color: 'yellow', big: false });
    button(c, r.x + 2 * (w3 + 3), y, r.w - 2 * (w3 + 3), 18, t('Dela'), () => delaSpelet(G), { color: 'green', big: false, icon: 'megaphone' });
    text(c, `Toy Tycoon · ${versionText()}`, r.x + (r.w >> 1), r.y + r.h - 6, { align: 'center', color: C.ink2 });
    if (APP.vantar) text(c, t('Version {0} är hämtad – starta om appen', APP.vantar), r.x + (r.w >> 1), r.y + r.h - 15, { align: 'center', color: C.green });
  }
  function drawGift(c) {
    const r = panel(330, 176, t('Dagens belöning'));
    const now = Date.now(), ready = giftReady(now), pv = preview(now);
    const streak = ready ? streakNow(now) : gv.streak;
    icon(c, 'fire', r.x, r.y);
    text(c, t('Dag {0} i fabriken', streak), r.x + 18, r.y + 4, { big: true, color: C.red });
    text(c, t('Bonus +{0} %', Math.round(pv.bonus * 100)), r.x + r.w, r.y + 4, { align: 'right', color: C.ink2 });
    const cw = Math.floor((r.w - 6 * 3) / 7), y = r.y + 20;
    CARDS.forEach((card, i) => {
      const x = r.x + i * (cw + 3), cur = i === pv.ix, past = i < (gv.ix % 7) || (!ready && i === ((gv.ix + 6) % 7) && false);
      nine(c, cur && ready ? 'panel_note' : 'panel_box', x, y, cw, 54, (cc, X, Y, W, H) => box(cc, X, Y, W, H, cur ? C.note : C.paper, C.ink));
      text(c, t('Dag {0}', i + 1), x + (cw >> 1), y + 4, { align: 'center', color: C.ink2 });
      icon(c, card.kind === 'mystery' ? 'gift' : card.kind === 'big' ? 'trophy' : 'coin', x + ((cw - 16) >> 1), y + 13);
      text(c, card.kind === 'mystery' ? '?' : fmt(card.kr), x + (cw >> 1), y + 33, { align: 'center' });
      if (card.rep) text(c, `+${card.rep}★`, x + (cw >> 1), y + 42, { align: 'center', color: C.ink2 });
      if (past) icon(c, 'check', x + cw - 14, y + 38);
    });
    if (ready) {
      button(c, r.x + (r.w >> 1) - 60, r.y + r.h - 24, 120, 22, t('Ta emot {0} kr', fmt(pv.kr)), () => {
        const save = G.activeSave();
        const got = claim(save);
        if (got) { play('gift'); G.persist(); M.show('reward', { title: t('Dagens belöning'), lines: [t('+{0} kr', fmt(got.kr)), got.rep ? t('+{0} rykte', got.rep) : null, got.happy ? t('Personalen blir piggare!') : null].filter(Boolean), icon: 'gift' }); }
      }, { color: 'green', icon: 'gift', sound: false });
    } else text(c, t('Kom tillbaka i morgon för nästa kort!'), r.x + (r.w >> 1), r.y + r.h - 14, { big: true, align: 'center', color: C.ink2 });
  }
  // Butiken (rapporten 17 dec): märken på Allt och Startpaketet, hela texterna på två rader och «Återställ köp»
  // sist i listan i stället för i rubrikraden där den såg ut som en flik.
  const BADGE = { allt: 'Tre köp i ett' };   // bara det som går att kontrollera, «Populärast» saknade siffror (balansrundan 23 dec)
  function drawShop(c) {
    const r = panel(330, 214, t('Leksaksbutiken'));
    const rowH = 30;
    const keys = ORDER.filter(sold);
    const contentH = keys.length * rowH + 34;
    const s = ui.scroll('m:shop', r.x, r.y, r.w, r.h, contentH); ui.liveScroll('m:shop');
    // öppnad för ett visst köp (t.ex. från «Inte tillräckligt med pengar»): rulla dit en gång
    if (M.data && typeof M.data === 'string' && M.jump !== M.data) { M.jump = M.data; const i = keys.indexOf(M.data); if (i > 0) s.y = Math.max(0, Math.min(Math.max(0, contentH - r.h), i * rowH - 24)); }
    ui.clip(c, r.x - 2, r.y, r.w + 4, r.h);
    keys.forEach((k, i) => {
      const p = PRODUCTS[k], y = r.y + i * rowH - s.y;
      if (y > r.y + r.h || y + rowH < r.y) return;
      const hl = M.data === k;
      if (k === 'allt' || hl) { c.fillStyle = hl ? '#fff3a8' : '#ffe9a0'; c.fillRect(r.x - 2, y, r.w + 4, rowH - 2); }
      icon(c, p.icon, r.x, y + 6);
      text(c, t(p.name), r.x + 18, y + 3, { big: true });
      const offer = (k === 'starter' || k === 'allt') && offerActive() && !owns(k);
      if (offer || BADGE[k]) {
        const bs = (offer ? t('+{0} kr extra · {1}', fmt(OFFER_BONUS), fmtLeft(offerLeft())) : t(BADGE[k])).toUpperCase(), bx = r.x + 22 + tw(t(p.name), true), bw = tw(bs) + 6;
        c.fillStyle = C.ink; c.fillRect(bx - 1, y + 2, bw + 2, 10); c.fillStyle = offer ? '#c0208a' : k === 'allt' ? C.red : C.green; c.fillRect(bx, y + 3, bw, 8);
        text(c, bs, bx + 3, y + 5, { color: C.white });
      }
      wrap(t(p.desc), r.w - 100).slice(0, 2).forEach((l, j) => text(c, l, r.x + 18, y + 13 + j * 7, { color: C.ink2 }));
      const own = p.once && owns(k);
      button(c, r.x + r.w - 74, y + 5, 72, 19, own ? '✓ ' + t('Upplåst') : priceText(k), async () => {
        if (own) return;
        const res = await buy(k);
        if (res === 'ok') { play('buy'); G.persist(); M.show('reward', { title: t('Tack för köpet!'), lines: [t(p.name), t(p.desc)], icon: p.icon }); }
        else if (res === 'web') G.toast(t('Köpen finns i appen'));
        else if (res === 'error') G.toast(t('Köpet gick inte igenom'));
      }, { color: own ? 'yellow' : 'green', disabled: own, big: false, sound: false });
    });
    const yb = r.y + keys.length * rowH - s.y + 2;
    text(c, t('Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto.'), r.x + (r.w >> 1), yb, { align: 'center', color: C.ink2 });
    button(c, r.x + (r.w >> 1) - 50, yb + 10, 100, 16, t('Återställ köp'), async () => { const n = await restore(); G.toast(n === 'web' ? t('Köpen finns i appen') : n === 'error' ? t('Gick inte just nu') : t('Återställt: {0}', n)); }, { color: 'blue', big: false });
    ui.unclip(c);
    if (s.max > 0) { const sh = Math.max(10, r.h * r.h / contentH); c.fillStyle = C.grey; c.fillRect(r.x + r.w + 3, r.y + (r.h - sh) * (s.y / s.max), 2, sh); }
  }
  function drawMore(c) {
    const r = panel(320, 210, t('Fler spel från 8bitcat'));
    const list = flerNu();
    const cols = 2, cw = Math.floor((r.w - 4) / cols), rowH = 30;
    const rows = Math.ceil(list.length / cols);
    const s = ui.scroll('m:more', r.x, r.y, r.w, r.h, rows * rowH); ui.liveScroll('m:more');
    ui.clip(c, r.x - 2, r.y, r.w + 4, r.h);
    list.forEach((g, i) => {
      const x = r.x + (i % cols) * (cw + 4), y = r.y + Math.floor(i / cols) * rowH - s.y;
      const ic = moreIcon(g);
      c.fillStyle = C.ink; c.fillRect(x, y + 1, 26, 26);
      if (ic) c.drawImage(ic, x + 1, y + 2);
      if (g.genre) { text(c, fit(g.namn || '', cw - 34), x + 30, y + 6, { color: C.ink }); text(c, fit(g.genre, cw - 34), x + 30, y + 16, { color: C.ink2 }); }
      else para(c, g.namn || '', x + 30, y + 6, cw - 34, { color: C.ink });
      ui.hit(x, y, cw, rowH - 2, () => { G.st8('fler_spel_tryck'); openUrl(g.url || storeUrl(g.id)); });
    });
    ui.unclip(c);
  }
  function drawNotis(c) {
    const r = panel(260, 120, t('Påminnelser?'), false);
    para(c, t('Vill du att fabriken påminner dig när en leksak är klar och när dagens belöning väntar? Högst en gång om dagen.'), r.x, r.y + 2, r.w, { big: false, color: C.ink });
    button(c, r.x, r.y + r.h - 22, (r.w >> 1) - 2, 20, t('Ja tack'), () => { M.hide(); askOnce(); }, { color: 'green', icon: 'bell' });
    button(c, r.x + (r.w >> 1) + 2, r.y + r.h - 22, (r.w >> 1) - 2, 20, t('Inte nu'), () => { M.hide(); declineAsk(); }, { color: 'red' });
  }
  function drawReward(c) {
    const d = M.data || {}, W = ui.W, H = ui.H;
    const pw = 220, ph = 40 + (d.lines?.length || 0) * 11 + 24, px = (W - pw) >> 1, py = (H - ph) >> 1;
    chalkPanel(c, px, py, pw, ph);
    if (d.icon) icon(c, d.icon, (W >> 1) - 8, py + 6);
    text(c, d.title || '', W >> 1, py + 26, { big: true, align: 'center', color: C.gold });
    (d.lines || []).forEach((l, i) => text(c, fit(l, pw - 12), W >> 1, py + 40 + i * 11, { align: 'center', color: C.chalk }));
    const tt = performance.now() / 1000;
    for (let i = 0; i < 24; i++) { const a = i * 2.6 + tt * 1.5, rr = 30 + (tt * 50 + i * 9) % 90; c.fillStyle = ['#ffd95c', '#d9493d', '#5fa8e0', '#6cc05a', '#f29bb5'][i % 5]; c.fillRect(Math.round((W >> 1) + Math.cos(a) * rr * 1.5), Math.round((H >> 1) + Math.sin(a) * rr * 0.6), 2, 2); }
    text(c, t('Tryck för att fortsätta'), W >> 1, py + ph - 9, { align: 'center', color: C.chalkDim });
  }
  return M;
}

// ---------- startskärmen ----------
export function makeStart(G) {
  const sc = { demo: G.makeDemo() };
  music('meny');
  sc.draw = (c, dt, layers) => {
    const W = ui.W, H = ui.H;
    if (sc.demo) {
      sc.demo.sim.update(dt);
      layers.world(sc.demo.cam, (wc) => drawWorld(wc, sc.demo.sim, sc.demo.cam, { w: W / sc.demo.cam.z, h: H / sc.demo.cam.z }));
    }
    layers.ui((c2) => {
      c2.fillStyle = 'rgba(58,34,38,0.12)'; c2.fillRect(0, 0, W, H);
      const L0 = ui.safeL + 8;
      // loggan
      const logo = uiImg('logo');
      const pw = Math.min(170, W * 0.42);
      chalkPanel(c2, L0, 8, pw, H - 16);
      if (logo) { const sc2 = Math.max(1, Math.floor((pw - 12) / logo.width)); const lw = logo.width * sc2; c2.drawImage(logo, L0 + ((pw - lw) >> 1), 16, lw, logo.height * sc2); }
      else text(c2, 'TOY TYCOON', L0 + (pw >> 1), 24, { big: true, align: 'center', color: C.gold });
      let y = 16 + (logo ? logo.height * Math.max(1, Math.floor((pw - 12) / logo.width)) : 20) + 8;
      const bw = pw - 16, x = L0 + 8;
      const has = G.lastLevel() !== null;
      button(c2, x, y, bw, 26, has ? t('Fortsätt') : t('Spela'), () => G.play(), { color: 'green', icon: 'play' }); y += 30;
      button(c2, x, y, bw, 20, t('Tomter'), () => G.goto('map'), { icon: 'trophy' }); y += 23;
      // fyra knappar med text (rapporten 17 dec: «De fyra ikonerna … har ingen text»), «!» på gåvan när den väntar
      const half = (bw - 3) >> 1, gr = giftReady();
      button(c2, x, y, half, 20, t('Gåva'), () => G.menus.show('gift'), { icon: 'gift', big: false });
      if (gr) { c2.fillStyle = C.ink; c2.fillRect(x + half - 8, y - 3, 10, 10); c2.fillStyle = C.red; c2.fillRect(x + half - 7, y - 2, 8, 8); text(c2, '!', x + half - 3, y, { align: 'center', color: C.white }); }
      button(c2, x + half + 3, y, bw - half - 3, 20, t('Butik'), () => G.openShop(null, 'start'), { icon: 'bag', color: 'green', big: false });
      y += 23;
      button(c2, x, y, half, 20, t('Fler spel'), () => G.menus.show('more'), { icon: 'games', big: false });
      button(c2, x + half + 3, y, bw - half - 3, 20, t('Meny'), () => G.menus.show('settings'), { icon: 'gear', big: false });
      y += 26;
      // en rad om var man slutade, så att «Fortsätt» känns som att fortsätta något
      const sv = has ? G.activeSave() : null;
      if (sv && LEVELS[sv.level]) {
        text(c2, fit(t('Senast: {0}', t(LEVELS[sv.level].name)), bw), L0 + (pw >> 1), y, { align: 'center', color: C.gold });
        const ns = (sv.stars || []).filter(Boolean).length;
        const s2 = `${t(MONTHS[sv.month] || 'Januari').slice(0, 3).toUpperCase()} ${sv.year} · ${fmt(sv.cash)} kr`;
        const w2 = tw(s2) + 4 + 3 * 9;
        text(c2, s2, L0 + ((pw - w2) >> 1), y + 9, { color: C.gold });
        stars(c2, L0 + ((pw - w2) >> 1) + tw(s2) + 4, y + 7, ns, 3, 8);
        y += 18;
      }
      const sn = gr ? streakNow() : gv.streak;
      if (sn > 0) { icon(c2, 'fire', L0 + (pw >> 1) - 30, y - 3); text(c2, t('Dag {0} i fabriken', sn), L0 + (pw >> 1) - 12, y + 2, { color: C.gold }); }
      text(c2, versionText(), L0 + (pw >> 1), H - 16, { align: 'center', color: C.chalk });
      if (APP.vantar) text(c2, t('Version {0} är hämtad – starta om appen', APP.vantar), L0 + (pw >> 1), H - 26, { align: 'center', color: C.gold });
    });
  };
  return sc;
}

// ---------- tomtkartan (progressionen) ----------
export function makeMap(G) {
  const sc = {};
  music('meny');
  sc.draw = (c, dt, layers) => {
    layers.ui((c2) => {
      const W = ui.W, H = ui.H;
      // bakgrund: leksaksaffischens prickar
      c2.fillStyle = '#3a2a55'; c2.fillRect(0, 0, W, H);
      c2.fillStyle = '#46336a'; for (let y = 4; y < H; y += 8) for (let x = (y / 8) % 2 ? 0 : 4; x < W; x += 8) c2.fillRect(x, y, 2, 2);
      const r = paperPanel(c2, ui.safeL + 8, 18, W - ui.safeL - ui.safeR - 16, H - 26, t('Tomterna'), () => G.goto(G.prevScene || 'start'));
      const n = LEVELS.length, cw = Math.floor((r.w - (n - 1) * 4) / n);
      LEVELS.forEach((L, i) => {
        const x = r.x + i * (cw + 4), y = r.y + 4, h = r.h - 8;
        const open = G.levelOpen(i), st = G.levelStars(i), save = G.hasSave(i);
        nine(c2, open ? 'panel_note' : 'panel_box', x, y, cw, h, (cc, X, Y, Wd, Hd) => box(cc, X, Y, Wd, Hd, open ? C.note : C.paper2, C.ink));
        text(c2, String(i + 1), x + 4, y + 4, { big: true, color: C.ink2 });
        text(c2, String(L.year), x + cw - 4, y + 4, { big: true, align: 'right', color: '#a8323a' });
        para(c2, t(L.name), x + 4, y + 16, cw - 8, { big: true, lh: 10, color: open ? C.ink : C.grey });
        if (L.free) para(c2, t('Inga mål · dubbel startkassa'), x + 4, y + 46, cw - 8, { color: C.ink2, lh: 6 });
        else stars(c2, x + ((cw - 38) >> 1), y + 44, st.filter(Boolean).length, 3, 12);
        let yy = y + 60;
        goalsFor(i, save ? G.levelSave(i) : null).forEach((g, k) => { icon(c2, st[k] ? 'star' : 'star_empty', x + 3, yy - 2, 8); para(c2, t(GOAL_TEXT[g.t], fmt(g.n)), x + 13, yy, cw - 16, { color: C.ink2, lh: 6 }); yy += 15; });
        if (!open) { icon(c2, 'lock', x + ((cw - 16) >> 1), y + h - 40); para(c2, t('Ta {0} stjärnor på tomt {1}', L.open.n, L.open.lv + 1), x + 4, y + h - 22, cw - 8, { color: C.grey, lh: 6 }); return; }
        button(c2, x + 3, y + h - 22, cw - 6, 19, save ? t('Fortsätt') : t('Starta'), () => G.playLevel(i), { color: 'green', big: false });
        if (save) button(c2, x + 3, y + h - 40, cw - 6, 15, t('Börja om'), () => { if (sc.confirm === i) { G.playLevel(i, true); } else { sc.confirm = i; G.toast(t('Tryck igen för att börja om tomten')); } }, { color: 'red', big: false });
      });
    });
  };
  return sc;
}
