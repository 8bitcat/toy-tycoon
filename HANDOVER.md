# Överlämning – Toy Tycoon (2026-12-17, toy-tycoon-41)

## Läget nu
- **App Store:** 1.0 (bygge 2) är ute. **1.0.1 (bygge 4) ligger hos App Review** sedan 17 dec (inskick 3be358ee),
  med det nya köpet Retropaketet (6848588282, $1.99) i samma inskick. Släpps av sig själv när den är godkänd.
- **Självuppdatering:** spelversion **0.6.0** «Retropaketet …» är ute (sha256 6c1bc234…, kontrollerad mot Pages).
- **Rapportens 37 val (kontrolltornet-9e):** 36 klara, p7 (belöningsvideo) hoppad enligt rapportens råd.
  En rad per del i BESLUT.md. Släpp: 0.3.0, 0.4.0, 0.5.0 och 0.6.0 (självuppdatering) och 1.0.1 (App Store).

## När jag väcks (Apple ändrar läge)
- **1.0.1 godkänd (READY_FOR_SALE):** starta PPO-testet (designern först mot kontoret först), kolla att Retropaketet
  syns i butiken (StoreKit-pris), skicka klart-notis (`klart.mjs --app 'Toy Tycoon' --typ slappt`).
- **Avvisad:** läs Apples svar (`asc-app.mjs granskning`), rätta, bygg nytt bygge (5) och skicka in igen.
- Ingen egen vakt eller loop körs. Inget jobb i byggkön eller grafikkortskön.

## Väntar
- 17 dec 11:5x: inskick 3be358ee står **IN_REVIEW** (1.0.1 + Retropaketet).
- App Review för 1.0.1 + Retropaketet. Kolla med `node app/tools/asc-app.mjs inskick`.
- Retropaketet syns i appens butik först när StoreKit svarar med köpet (`late: true` i js/kop.js), alltså efter godkännandet.
- **PPO-test (p2):** Product Page Optimization med designern först mot kontoret först. Starta när 1.0.1 är
  READY_FOR_SALE (Apple testar bara en version som är till salu).
- **Apple Search Ads:** kräver Carls ja (ny kostnad). Inte gjort.

## Nästa steg
- Speländring utan ändring i app/: `node tools/slapp.mjs X.Y.Z "…"`, med tornets .gitignore/.vscode undanstoppade
  (`git stash push -- .gitignore .vscode`, sedan `git stash pop`). Kör slapp en gång, inte två.
- Ändring i appskalet: bygg hemma via byggkön (`jobb.mjs ny/kor`, `ios-linux/bygg.sh toytycoon <version>`), sedan
  `asc-testflight.mjs --bundle io.eightbitcat.toytycoon`, `asc-app.mjs bygge`, `koll`, `skicka`.
- Skärmbilder: `node tools/storebilder.mjs` (designern först; Retropaketet räknas som köpt så ingen låst del syns),
  uppladdning `asc-app.mjs bilder --om`. Köpens granskningsbilder: `tools/iap-bild.mjs [retro]`.

## Öppna frågor och fällor
- `gh` har ofta carlpalsson aktivt, och då nekas pushen med 403. Pusha med `T=$(gh auth token --user 8bitcat)` i en
  inline-credential.helper (se BESLUT.md 2026-12-15).
- Byggkön: uppladdningen till Apple kan hänga utan utskrift. Då startar köns stoppvakt om bygget efter 10 min och får
  409 (byggnumret är redan registrerat). Bygg om med `--bygge <nästa> --hoppa-over-windows`.
- Tornets fönsternamn i `.vscode/` och `.gitignore` är ändrade lokalt men inte committade. De tillhör tornet.
- `tools/smoke.mjs` fungerar inte (väntar på den gamla motorns `__pp`). Använd guide-prov.mjs, menyer.mjs och vy.mjs.

## Bevis
- `node tools/guide-prov.mjs`: ✓ guiden klar, inga konsolfel. `node tools/menyer.mjs`: 0 texter utan engelska.
- `node tools/vy.mjs retro`: retrodelarna låsta med «Retro» och upplåsta efter köp, butiken öppen vid paketet.
- `node app/tools/asc-app.mjs koll`: 1.0.1 PREPARE→inskickad, bygge 4 VALID, 5 bilder per storlek och språk.
- `asc-testflight.mjs`: bygge 4 IN_BETA_TESTING, Carl INSTALLED.
- https://8bitcat.github.io/toy-tycoon/version.json = 0.6.0.
