// Livet på kontoret: ikoner och pratbubblor över huvudena, ångan från kaffet, spånet från sågen, lastbilen som
// backar in vid lagret. Ren stämning – simuleringen (sim.js) påverkas inte av något här.
import { T } from './world.js';
import { emoteImg, objImg } from './assets.js';
import { text, C, tw } from './ui.js';

const rnd = Math.random;
const pick = (a) => a[Math.floor(rnd() * a.length)];

const SAY = {
  rest: ['Kaffe!', 'Mm, bulle', 'Skönt…', 'Vilken vecka', 'Ha!', 'Fika!', 'Påtår?', 'Vem tog sista kakan?', 'Fem minuter till…', 'Har du hört…', 'Min katt gjorde så här:', 'Snart helg!', 'Vilken leksak hade du som liten?'],
  coffee: ['Kaffe = liv', 'Starkt!', 'Mer socker', 'Ahh…'],
  snack: ['Chips!', 'Bara en till', 'Godis-dags', 'Knaper knaper'],
  tv: ['Titta, vår reklam!', 'Vem vinner?', 'Höj ljudet!', 'Spännande!', 'Det där har jag sett'],
  pool: ['Snyggt stöt!', 'Åtta i hörnet', 'Fusk!', 'Min tur!', 'Ajdå, vit kula'],
  noroom: ['Grrr…', 'Var ska man fika?!', 'Vi behöver ett personalrum!', 'Mrrrr…', 'Jag orkar inte mer!', 'Inte ens en stol…', 'Morr!'],
  stress: ['Puh!', 'Så mycket nu…', 'Andas…', 'Grr…', 'Jag behöver en paus', 'Hjälp!'],
  happy: ['Vilket gäng!', 'Bästa jobbet!', 'Visslar…', 'Livet leker!'],
  design: ['Hmm…', 'En idé!', 'Lite rosa?', 'Större ögon!', 'Fler hjul!', 'Den här blir hit!', 'Prickar eller ränder?', 'Barn älskar knappar'],
  build: ['Nästan!', 'Lim…', 'Så där!', 'Aj, tummen!', 'Var är skruven?', 'Den håller!', 'Mät två gånger…'],
  factory: ['Bang bang!', 'Nästa!', 'Rullar på', 'Hundra till!', 'Vem stängde av?', 'Packat!'],
  research: ['Eureka!', 'Intressant', 'Prov 3…', 'Plast som studsar?', 'Det luktar bränt', 'Anteckna!'],
  test: ['Vad tycker du?', 'Bra lekt!', 'Försiktigt!', 'Visa mig'],
  kidHi: ['Får jag prova?', 'Är den ny?', 'Jag vill leka!', 'Min tur!'],
  parent: ['Titta så glad!', 'Var försiktig!', 'Det blir en favorit!', 'Vad kostar den?', 'Den köper vi!', 'Fem minuter till.'],
  kid: ['Wow!', 'Min!', 'Igen!', 'Coolt!', 'Mer!', 'Mamma, kolla!', 'Får jag behålla den?', 'Brrrm!'],
  boss: ['Bra jobbat!', 'Fint!', 'Hur går det?', 'Till julhandeln!', 'Snyggt!'],
  market: ['Slogan…', 'Köp nu!', 'Ny affisch!', 'Årets julklapp!', 'Hur låter: Supersnabb?'],
  buyer: ['Vi tar 500!', 'Fina saker', 'Till jul?', 'Vad kostar den?'],
  stock: ['Hit med pallen', 'Fullt här!', 'Truck kommer!'],
};
// två som pratar: A säger något, B svarar. Bråk: A anklagar, B fräser tillbaka.
const CHAT = {
  hi: ['Hej kompis!', 'Har du sett?', 'Ska vi äta ihop?', 'Snygg tröja!', 'Kul idé igår!', 'Vill du ha en bulle?'],
  yes: ['Haha, ja!', 'Absolut!', 'Gärna!', 'Du är bäst', 'Precis!', 'Tack!'],
  friends: ['Bästisar!', 'Vi är ett team', 'High five!'],
  fight: ['Det var MIN idé!', 'Du tog min mugg!', 'Flytta på dig!', 'Sluta smaska!', 'Du är för långsam!', 'Vem lämnade disken?!'],
  back: ['Nej, MIN!', 'Gjorde jag inte!', 'Själv då!', 'Hmpf!', 'Lägg av!', 'Grrr!'],
};


export function makeLife(sim) {
  const L = { t: 0, floats: [], fixed: [], later: [] };
  const later = (dt, f) => L.later.push({ t: L.t + dt, f });

  function emote(a, name, life = 1.8) { if (a) a.ico = { name, life, max: life, dx: 0, dy: 0 }; }
  function say(a, s, gold = false, life = 2.2) { if (a && s) a.bub = { s: sim.T(s), life, max: life, gold }; }
  function floatIcon(x, y, im, { up = 10, life = 1, name = null } = {}) { L.floats.push({ x, y, im, name, up, life, max: life }); }
  // huvudets mitt i pixlar (figurerna är 24 × 36)
  function head(a) { return [Math.round((a.x + (a.ox || 0)) * T) + 12 + (a.sx || 0), Math.round((a.y + (a.oy || 0)) * T) + T - 36 - Math.round(a.hop || 0) + 2]; }

  const roomHasStaff = () => [...sim.w.rooms.values()].some((r) => r.type === 'staff');
  let tick = 0;
  function update(dt, per) {
    L.t += dt;
    for (const f of L.later.splice(0)) if (f.t <= L.t) f.f(); else L.later.push(f);
    for (const a of sim.agents.values()) {
      if (a.ico) { a.ico.life -= dt; if (a.ico.life <= 0) a.ico = null; }
      if (a.bub) { a.bub.life -= dt; if (a.bub.life <= 0) a.bub = null; }
    }
    for (const f of L.floats) f.life -= dt;
    L.floats = L.floats.filter((f) => f.life > 0);
    tick += dt;
    if (tick < 0.5) return;
    tick = 0;
    const ch = (p) => rnd() < p * sim.speed;
    for (const a of sim.agents.values()) {
      if (a.path || a.ico || a.bub) continue;
      const p = a.ref;
      if (a.kind === 'p') {
        if (p.energy < 0.3 && ch(0.08)) { emote(a, 'e_zzz'); continue; }
        // stress: muttrar och morrar – värst utan personalrum
        if ((p.stress || 0) > 0.72 && ch(0.05)) {
          const none = !roomHasStaff();
          say(a, pick(none ? SAY.noroom : SAY.stress)); emote(a, none ? 'e_anger' : 'e_sweat', 1.6);
          continue;
        }
        if (a.goal === 'rest') {
          const k = sim.staffKeys, opts = [SAY.rest];
          if (k.has('coffee_machine')) opts.push(SAY.coffee);
          if (k.has('vending')) opts.push(SAY.snack);
          if (sim.tvWorks?.()) opts.push(SAY.tv);
          if (k.has('billiard')) opts.push(SAY.pool);
          if (ch(0.06)) say(a, pick(pick(opts)));
          else if (ch(0.05)) { const [x, y] = head(a); floatIcon(x + 6, y + 8, null, { name: 'e_steam', up: 8, life: 1.2 }); }
          else if ((p.stress || 0) < 0.2 && ch(0.02)) { say(a, pick(SAY.happy)); emote(a, 'e_note', 1.4); }
          continue;
        }
        if (a.goal !== 'work') continue;
        if (p.role === 'worker') { if (ch(0.12)) { const [x, y] = head(a); floatIcon(x + (rnd() - 0.5) * 20, y + 18, null, { name: 'e_sparkle', up: 6, life: 0.5 }); } if (ch(0.03)) emote(a, 'e_gear'); else if (ch(0.012)) say(a, pick(SAY.factory)); continue; }
        if (p.role === 'stock') { if (ch(0.01)) say(a, pick(SAY.stock)); continue; }
        if (p.role === 'designer' && sim.S.projects.some((q) => q.stage === 'design')) { if (ch(0.025)) emote(a, 'e_idea'); else if (ch(0.012)) say(a, pick(SAY.design)); continue; }
        if (p.role === 'builder' && sim.S.projects.some((q) => q.stage === 'proto')) { if (ch(0.03)) emote(a, 'e_gear'); else if (ch(0.01)) say(a, pick(SAY.build)); continue; }
        if (p.role === 'researcher' && sim.S.research.cur) { if (ch(0.025)) emote(a, rnd() < 0.5 ? 'e_idea' : 'e_sparkle'); else if (ch(0.008)) say(a, pick(SAY.research)); continue; }
        if (p.role === 'tester' && sim.testing()) { if (ch(0.02)) say(a, pick(SAY.test)); continue; }
        if (p.role === 'marketer') { if (ch(0.012)) say(a, pick(SAY.market)); continue; }
      } else if (a.kind === 'v') {
        if (p.vk === 'kid' && a.goal === 'kid') { if (ch(0.08)) emote(a, pick(['e_laugh', 'e_toy', 'e_heart'])); else if (ch(0.07)) say(a, pick(SAY.kid)); }
        if (p.vk === 'parent' && a.goal === 'sitwait' && ch(0.03)) say(a, pick(SAY.parent));
        if (p.vk === 'buyer' && a.goal === 'meet' && ch(0.08)) say(a, pick(SAY.buyer));
      } else if (a.kind === 'b' && a.goal === 'inspect' && ch(0.04)) say(a, pick(SAY.boss));
    }
  }
  // två i samma rum har pratat (sim.js tickSocial): kind 'friend' eller 'fight', v = hur de står varandra nu
  function chat(a, b, kind, v) {
    if (!a || !b || a.bub || b.bub) return;
    if (kind === 'fight') {
      say(a, pick(CHAT.fight), false, 2.4); emote(a, 'e_anger', 1.8);
      later(1.0, () => { say(b, pick(CHAT.back), false, 2.2); emote(b, v <= -0.5 ? 'e_fight' : 'e_anger', 1.8); });
      return;
    }
    say(a, pick(CHAT.hi), false, 2.2);
    later(1.0, () => { say(b, pick(v >= 0.5 ? CHAT.friends : CHAT.yes), false, 2.2); if (v >= 0.3) { emote(a, 'e_heart', 1.4); emote(b, 'e_heart', 1.4); } else emote(b, 'e_laugh', 1.2); });
  }
  function arrive(a) {
    if (a.goal === 'rest' && rnd() < 0.3) emote(a, 'e_heart', 1.2);
    if (a.kind === 'v' && a.ref.vk === 'driver' && a.goal === 'unload') emote(a, 'e_plus', 1.4);
    if (a.kind === 'v' && a.ref.vk === 'kid' && a.goal === 'kid') say(a, pick(SAY.kidHi), false, 2.4);
  }
  function period(per) {
    const staff = [...sim.agents.values()].filter((a) => a.kind === 'p' && !a.path);
    if (per.kind === 'fika' && staff.length) say(pick(staff), 'Fika!');
    if (per.kind === 'lunch' && staff.length) say(pick(staff), 'Lunch!');
  }
  function clear() { L.floats = []; L.fixed = []; L.later = []; }
  function ground() { /* inget på marken */ }
  // lastbilen ritas i djupordning med figurerna
  function depth(list) {
    const tr = sim.truck;
    if (!tr) return;
    // rutor från platsen: in från höger på 12 spelminuter (ca 1,5 s) och saktar in, ut åt höger
    const k = Math.min(1, tr.t / 12);
    const slide = tr.leaving ? tr.leaving * 1.2 : 8 * (1 - k) * (1 - k);
    const x = (tr.x + slide) * T, y = tr.y * T;
    list.push({ k: (tr.y + 1) * T, f: (ctx) => drawTruck(ctx, x, y) });
  }
  function drawTruck(ctx, x, y) {
    const im = objImg('truck', L.t);
    if (im) { ctx.drawImage(im, Math.round(x), Math.round(y + T - im.height)); return; }
    const X = Math.round(x), Y = Math.round(y + T);
    ctx.fillStyle = C.ink; ctx.fillRect(X - 1, Y - 31, 74, 26); ctx.fillStyle = '#fbf7ef'; ctx.fillRect(X, Y - 30, 50, 24);
    ctx.fillStyle = '#d9493d'; ctx.fillRect(X + 50, Y - 22, 22, 16); ctx.fillStyle = '#5fa8e0'; ctx.fillRect(X + 60, Y - 20, 10, 6);
    ctx.fillStyle = '#d9493d'; ctx.fillRect(X + 4, Y - 24, 42, 3);
    text(ctx, 'LEKSAKER', X + 25, Y - 18, { align: 'center', color: '#a8323a' });
    ctx.fillStyle = C.ink; for (const wx of [8, 36, 60]) { ctx.fillRect(X + wx, Y - 7, 9, 7); }
  }
  function top(ctx) {
    for (const f of L.floats) {
      const k = 1 - f.life / f.max, im = f.im || (f.name ? emoteImg(f.name, L.t) : null);
      const x = Math.round(f.x), y = Math.round(f.y - k * f.up);
      if (im) ctx.drawImage(im, x - (im.width >> 1), y - im.height);
      else { ctx.fillStyle = f.name === 'e_steam' ? 'rgba(255,255,255,0.7)' : '#ffd95c'; ctx.fillRect(x - 1, y - 2, 2, 2); }
    }
  }
  function bubbles(ctx) {
    for (const a of sim.agents.values()) {
      if (a.hide || (!a.bub && !a.ico)) continue;
      const [hx, hy] = head(a);
      if (a.ico) {
        const e = a.ico, k = 1 - e.life / e.max, im = emoteImg(e.name, L.t);
        const rise = Math.min(3, k * 8), bx = Math.round(hx + e.dx), by = Math.round(hy - 1 - rise + e.dy);
        if (!(e.life < 0.3 && Math.floor(e.life * 20) % 2)) {
          if (im) ctx.drawImage(im, bx - (im.width >> 1), by - im.height);
          else fallbackIcon(ctx, e.name, bx, by);
        }
      }
      if (a.bub) {
        const off = a.ico ? 14 : 0;
        textBubble(ctx, a.bub.s, Math.round(hx), Math.round(hy - 1 - off), a.bub.gold, a.bub.life / a.bub.max);
      }
    }
  }
  function textBubble(ctx, s, cx, tipY, gold, lifeK) {
    const wd = tw(s) + 6, h = 9, x = cx - (wd >> 1), y = tipY - h - 2 + (lifeK > 0.9 ? 1 : 0);
    ctx.fillStyle = C.ink; ctx.fillRect(x + 1, y, wd - 2, h); ctx.fillRect(x, y + 1, wd, h - 2);
    ctx.fillStyle = gold ? '#ffe680' : '#ffffff'; ctx.fillRect(x + 1, y + 1, wd - 2, h - 2);
    ctx.fillStyle = C.ink; ctx.fillRect(cx - 1, y + h, 3, 1); ctx.fillRect(cx, y + h + 1, 1, 1);
    ctx.fillStyle = gold ? '#ffe680' : '#ffffff'; ctx.fillRect(cx, y + h - 1, 1, 2);
    text(ctx, s, x + 3, y + 2, { color: gold ? '#a8323a' : C.ink });
  }
  function fallbackIcon(ctx, name, cx, by) {
    const col = { e_heart: '#d9493d', e_idea: '#ffd95c', e_sparkle: '#ffd95c', e_gear: '#948c80', e_toy: '#ee7b3a', e_laugh: '#ffd95c', e_happy: '#6cc05a', e_zzz: '#3b6fc2', e_question: '#3b6fc2', e_box: '#b87a45' }[name] || '#fff';
    const chr = { e_question: '?', e_exclaim: '!', e_zzz: 'Z', e_plus: '+' }[name];
    if (chr) { text(ctx, chr, cx, by - 6, { align: 'center', color: col, shadow: '#fff' }); return; }
    ctx.fillStyle = C.ink; ctx.fillRect(cx - 3, by - 6, 7, 5); ctx.fillRect(cx - 2, by - 7, 5, 7);
    ctx.fillStyle = col; ctx.fillRect(cx - 2, by - 6, 5, 5); ctx.fillRect(cx - 1, by - 6, 3, 5);
  }
  return { update, arrive, period, clear, ground, depth, top, bubbles, emote, say, floatIcon, chat, L };
}
