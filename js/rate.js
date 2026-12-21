// Betygsfrågan i App Store (@capacitor-community/in-app-review, som Pixelcity och Santa Surfer). Ställs bara i ett
// glatt ögonblick (andra lanseringen, en stjärna, en tidsandeträff), aldrig innan spelaren har lanserat två leksaker
// (rapporten 21 dec, p24: förut krävdes tre speldagar, och de flesta slutade innan dess), högst var 120:e dag – och Apple själv visar rutan högst tre gånger om året. På webben händer ingenting.
const KEY = 'toytycoon.rate';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
const plug = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.InAppReview || null : null; } catch { return null; } };

export function happyMoment(why, launches = 0) {
  const s = read(); s.happy = (s.happy | 0) + 1; write(s);
  const P = plug() || window.__rateTest;   // låtsaspluginen i proven
  if (!P?.requestReview) return false;
  if (launches < 2) return false;
  if (s.last && Date.now() - s.last < 120 * 864e5) return false;
  s.last = Date.now(); s.n = (s.n | 0) + 1; s.why = String(why || '').slice(0, 12); write(s);
  try { window.stats8?.h('betyg_fragad'); } catch { /* ingen statistik */ }
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1800);
  return true;
}
