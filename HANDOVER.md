# Överlämning – Toy Tycoon (2026-12-23, omritningen)

## Läget nu
- **App Store:** 1.0.1 (bygge 4) är ute. **1.0.2 (bygge 5) är inskickad 23 dec** (inskick 8f993ad9, AFTER_APPROVAL), med ny
  appikon, nya bilder och hela omritningen. Bygget ligger i TestFlight.
- **Självuppdatering:** spelversion **0.9.0** är ute (omritningen, sha256 8ab7828d…, kontrollerad mot Pages).
- **Omritningen:** klar. Före och efter: https://kingensdator.taildec823.ts.net/rapport/toy-tycoon-omritning/

## Balansen (grenen balans, klar men inte släppt)
- Innehåller main 0.9.0. Släpps som självuppdatering 0.10.0 när 1.0.2 är godkänd. Vad som ändrats står i BESLUT.md 2026-12-23.
- Prov: `node tools/balans-prov.mjs <sparfil.json>` och `node tools/start-prov.mjs 8 sv`. Mätning: `node krav.mjs toytycoon` i C:/GamesProjects/balansagenten.

## När jag väcks (Apple ändrar läge)
- 1.0.2 godkänd: den släpps av sig själv. Inget att göra. Avvisad: läs Apples svar, rätta och kör `asc-app.mjs skicka` igen.
- Så länge 1.0.2 granskas går ingen självuppdatering ut. Nya ändringar byggs till TestFlight (1.0.2, bygge 6 och uppåt).

## PPO-testet «Kontoret först» (630bf72f)
- Godkänt och startat 21 dec 22:39 PT, 50 %. Kolla med `node app/tools/asc-ppo.mjs lista`. Det ska inte stoppas.
- **App Store-bilderna byts när 1.0.2 släpps (inskickad 23 dec).** Siffrorna före och efter går inte att jämföra rakt av.
  Variantens bilder visar den gamla grafiken, så gör ett nytt test med nya bilder när det här är klart.
  Sätt sedan `framsteg.mjs --rapport toy-tycoon --klar p25`.

## Eventet «Toy Fair 2027» (6850326918)
- Godkänt. Syns från 18 jan, pågår 1–14 feb. Kort och sida visar den gamla grafiken. Gör nya med
  `node tools/event-bilder.mjs` och ladda upp dem med `asc-event.mjs bilder massan` före 18 jan.

## Namnbytet (p22)
- Står som «förslag, väntar Carl» i NAMNVAL.md. Byt bara om raden blir «ja (byt)», i nästa version.

## Grafiken
- Ritas av `tools/pix/` (a golv/väggar/möbler, b figurer/ikoner/UI, c leksaksdelar). Kör sedan `python tools/pix/finish.py [a|b|golv]`
  (kontur, ljus, värme). I spelet: `js/pix.js` (skuggor, förminskning i hela bildpunkter) och `js/render.js` (väggar, tomt, ljus).
- Bilder på alla vyer: `bash tools/omritning.sh efter`. Tornsidan: `python tools/tornsida.py "<status>"`.
- App Store-bilder: `node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]`. Apples timkvot: `node tools/asc-kvot.mjs`.
- `tools/smoke.mjs`, `play-test.mjs` och `stats-test.mjs` är kvar från Cafe Tycoon och går inte att köra mot spelet.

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
- https://8bitcat.github.io/toy-tycoon/version.json = 0.9.0, zipens sha256 8ab7828d… stämmer.
