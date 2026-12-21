# Överlämning – Toy Tycoon (2026-12-21, rapporten 21 dec)

## Läget nu
- **App Store:** 1.0.1 (bygge 4) är ute (READY_FOR_SALE), med Retropaketet.
- **Självuppdatering:** spelversion **0.8.1** är ute (sha256 303ec482…, kontrollerad mot Pages). 0.7.0, 0.8.0 och 0.8.1
  innehåller rapportens val.
- **Rapportens 25 val (kontrolltornet-49):** 23 klara. p25 (PPO) väntar på Apples granskning och p22 (namnet) på Carls svar i NAMNVAL.md. En rad per del i BESLUT.md.

## När jag väcks (Apple ändrar läge)
- Ingen egen vakt, loop eller bakgrundsjobb körs. Inget jobb i byggkön eller grafikkortskön.
- PPO godkänt: `node app/tools/asc-ppo.mjs starta`. Avvisat: läs Apples svar, rätta varianten och kör `skicka` igen.
- Eventet godkänt: inget att göra, det publiceras 18 jan av sig självt. Avvisat: rätta och kör `asc-event.mjs skicka massan`.
- NAMNVAL-raden blir «ja (byt)»: gör 1.0.2 enligt avsnittet nedan, efter PPO-testet.

## Väntar på Apple
- **PPO-testet «Kontoret först»** (630bf72f, inskick 88a4f7b1) står WAITING_FOR_REVIEW. När det är godkänt:
  `node app/tools/asc-ppo.mjs starta`, sedan `framsteg.mjs --rapport toy-tycoon --klar p25`. Kolla med `asc-ppo.mjs lista`.
- **In-App Event «Toy Fair 2027»** (6850326918, inskick baae1d43) står WAITING_FOR_REVIEW. Den syns från 18 jan och
  pågår 1–14 feb. Kolla med `node app/tools/asc-event.mjs lage`.

## Nästa version (1.0.2, nytt bygge)
- **Namnbytet (p22):** står som «förslag, väntar Carl» i NAMNVAL.md («Toy Tycoon: Factory Sim» / «Design toys, run a
  company»). App Store-läget tar frågan till Carl. Byt bara om raden blir «ja (byt)», på en-US och sv i nästa version,
  och först när PPO-testet är klart, eftersom en ny version avslutar testet.
- Bygg hemma: `wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/toy-tycoon/ios-linux/bygg.sh toytycoon <version>`, sedan
  `asc-testflight.mjs --bundle io.eightbitcat.toytycoon`, `asc-app.mjs bygge`, `koll` och `skicka`.

## Nästa steg
- En speländring utan ändring i app/: `node tools/slapp.mjs X.Y.Z "…"`.
  - Stoppa först undan tornets .gitignore/.vscode med `git stash push -- .gitignore .vscode`, och kör `git stash pop` efteråt.
  - Pushen kräver 8bitcat-kontot i samma skal (se fällorna nedan). Kör slapp en gång, inte två.
- Prov:
  - `node tools/guide-prov.mjs` (skriver också ut statistikhändelserna) och `node tools/i18n-lista.mjs --saknas`.
  - Egna scener: `node shots/prov21.mjs <scen>` (shots/ ignoreras av git). Scenerna är sasong, licens, fritt, export,
    rivaler, betyg, lank, band, kassa, fabrik och fler.
- Eventbilder: `node tools/event-bilder.mjs`. Ladda upp med `node app/tools/asc-event.mjs bilder massan`.

## Nytt i spelet (moduler)
- `js/season.js` (påsk, sommarlov, skolstart), `js/license.js` (licensleksaker), `js/export.js` (fyra marknader),
  `js/rivals.js` (chefer, porträtt, budet). Fritt läge är `LEVELS[3]` (free: true) i data.js.
- Statistik: guide_1 … guide_12, forsta_rummet, licens_<id>, export_<id>, bud_ja/bud_nej, fritt_lage, lank_massan.
  Startskärmens demo skickar ingenting (hooks.demo).

## Öppna frågor och fällor
- Pushen nekas ofta med 403, eftersom `gh` har carlpalsson aktivt. Pusha med `T=$(gh auth token --user 8bitcat)` i en
  inline-credential.helper (se BESLUT.md 2026-12-15).
- Tornets fönsternamn i `.vscode/` och `.gitignore` är ändrade lokalt men inte committade. De tillhör tornet.
- Gamla sparfiler har kvar rivalnamn på svenska. Bara nya rivalleksaker får engelska namn.
- appar-8bitcat har ingen git-remote. Ändringen är driftsatt och committad lokalt.

## Bevis
- BESLUT.md: en rad per rapportdel med commit, rekommenderade val och provresultat.
- `node tools/guide-prov.mjs`: ✓ guiden klar, alla guide_1–guide_12 skickas, inga konsolfel. `node tools/i18n-lista.mjs --saknas`: bara den kända kommentaren.
- Provbilder: shots/p21/ (svenska och engelska). Eventbilder: app/store/event/massan/.
- https://8bitcat.github.io/toy-tycoon/version.json = 0.8.1, zipens sha256 303ec482… stämmer.
- `asc-ppo.mjs lista` och `asc-event.mjs lage`: båda WAITING_FOR_REVIEW 21 dec.
