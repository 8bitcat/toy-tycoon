# Beslut (Carl satt inte vid datorn – rekommenderat val, en rad per beslut)

- 2026-12-13 Appen: den reserverade «Toy Tycoon» i App Store Connect (io.eightbitcat.toytycoon, Apple ID 6846571408). Statistiknamn `toy-tycoon`, sparnycklar `toytycoon.*`.
- 2026-12-13 Motorn: kopierad med `git archive` från Cafe Tycoon HEAD (ff77320), som är Pixel Pizza-motorn med det senaste appskalet (gåvor, «Allt» i butiken, notiser, push, stats8, betyg, Capgo). Stationer, leksaker, verkstad, menyer och figurer skrivs nya.
- 2026-12-13 Konceptet: leksaksverkstad vid disk (KONCEPT.md). Eget skicklighetsmoment = vevfjädern (tryck i det gröna), eget tycoonmoment = trendradion (dagens fluga ändrar efterfrågan).
- 2026-12-13 Koncept-JSON för tornet skapad för hand i studio/fabrik/koncept (k-202612132049-toy.json, status «i produktion»), eftersom spelet kom direkt från Carl och inte från en fabriksomgång.
- 2026-12-13 Köpen: samma prisnivåer som tycoon-spelen – Allt $3.99, Startpaketet/Guldlack/Fler hyllplatser $1.99, kassapåsar $1.99/$3.99/$9.99.
- 2026-12-13 Kompisar (SPELMENYER) ingår inte i 1.0, samma beslut som Cafe Tycoon och School Tycoon. Kom-tillbaka-push från egen server toytycoon.8bitcat.io ingår.
- 2026-12-13 21:00 Ny uppdelning: sessionen «Leksakstycoon med forskningslabb» har fått Carls nya vision (leksaksföretag 1950→nu, flera rum, fri leksaksdesigner) och äger KONCEPT.md, js/ och fas/fasText. toy-tycoon-20 tar appskalet, servern, hemmabygget och ASC.
- 2026-12-13 ASC: push påslaget på App ID:t, pris gratis, alla länder utom Kina, DSA redan false, App Privacy = statistiken (Product Interaction + Device ID, Analytics, inte kopplat), TestFlight-gruppen Intern med Carl.
- 2026-12-13 Pushservern toytycoon.8bitcat.io driftsatt (Cloudflare gratisnivå). Kontots fem gratis cron-triggers var slut (fel 10072) – i stället väcker Durable Object-hubben sig själv med ett larm varje timme. Ingen uppgradering (ny kostnad). Servertestet godkänt.
- 2026-12-13 Git-författare 8bitcat <hello@8bitcat.io> som i kaféets repo (repot blir publikt på GitHub Pages). .gitattributes håller skalskripten i LF för WSL.
- 2026-12-13 Provbygge hemma (byggkön job-000012, utan uppladdning): signerad ipa med push i profilen, inskickskoll 0 fel. iPad behålls (UIDeviceFamily [1, 2]) som i School Tycoon – iPad 13"-bilder krävs före inskick.
- 2026-12-13 Köpen i ASC enligt KONCEPT.md v2 och School Tycoons id:n (io.eightbitcat.toytycoon.allt/starter/research/recruit/kassa1–3), USD 3.99/1.99/1.99/1.99/1.99/3.99/9.99, alla länder utom Kina. Granskningsbilden läggs när butiken i spelet finns. Kaféets granskningsbild och skärmbilder borttagna.
- 2026-12-13 Butikstexter (en-US + sv) från KONCEPT.md v2 skickade till ASC: undertitel «Invent toys from 1950 to today» / «Leksaker från 1950 till i dag», kategori Games → Simulation + Casual, 4+. Granskningsnoterna (knappnamn) skrivs klart när spelet går.
