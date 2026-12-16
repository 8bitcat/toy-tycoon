# Överlämning – Toy Tycoon (2026-12-16)

## Läget nu
- **App Store:** 1.0 (bygge 2) är ute, READY_FOR_SALE sedan 14 dec. Apple ID 6846571408, bundle io.eightbitcat.toytycoon.
  Inget ligger hos Apple för granskning.
- **Självuppdatering:** spelversion **0.1.2** «Ljudet spelas nu på iPhone» är släppt 16 dec (version.json på GitHub
  Pages, paket `app-paket/toytycoon-0.1.2.zip`, sha256 d4d15140…, kontrollerad mot Pages). Appen hämtar den vid nästa
  start och byter vid omstarten efter det.
- **Ljudfelet (16 dec):** Capacitors filserver ger status 0 på ljudfiler. sound.js (0efa79f) och manifesten i
  assets.js (01210d7) godtar nu status 0. Prov: `node tools/ljud-prov.mjs` (20/20 ljud avkodas; `--gammal` visar
  felet, 0/20). Kvar: lyssna på telefonen efter två starter (musik + effekter).

## Klart i den här sessionen (Kontrolltornet «Dela + Fler spel»)
- **Dela:** knappen Dela i Inställningar och «Tipsa en vän» i Paus. Båda delar https://apps.apple.com/app/id6846571408
  via `flerspel8.dela` (iOS delningsruta, annars kopieras länken).
- **Fler spel:** listan kommer från appar.8bitcat.io/flerspel med Apples ikoner, namn och genre, och Toy Tycoon själv är
  inte med. Den inbyggda listan `MORE` i js/menus.js används bara utan nät. `js/flerspel8.js` är kopierad oförändrad
  från `D:\GamesProjects\appar-8bitcat\klient\`.
- Fliken i webbläsaren hette «School Tycoon» från gaffeln och heter nu Toy Tycoon.
- Commits: 2186f01 (funktionen), b04ab11 (släpp 0.1.1, tagg v0.1.1), 7fea94e (BESLUT.md). Allt är pushat som 8bitcat.

## Väntar
- Ingenting. Inget väntar hos Apple, i byggkön eller på grafikkortet.

## Nästa steg (när något nytt kommer)
- Speländring utan ändring i app/: `node tools/slapp.mjs 0.1.2 "…"`.
- Ändring i appskalet (Capacitor, tillägg, Info.plist): nytt bygge hemma via byggkön, sedan TestFlight och inskick.
- Kvar från tidigare: lägg Toy Tycoon i «Fler spel» i de andra apparna. Det sker nu av sig självt för appar som använder
  flerspel8. Egna ljud via ai-ljud kan göras senare.

## Öppna frågor och fällor
- `gh` har ofta carlpalsson aktivt, och då nekas pushen med 403. Byt inte konto, utan pusha med
  `T=$(gh auth token --user 8bitcat)` i en inline-credential.helper (se BESLUT.md 2026-12-15).
- `tools/smoke.mjs` fungerar inte längre: det väntar på den gamla motorns `__pp`. Använd i stället `tools/guide-prov.mjs`,
  `tools/menyer.mjs` och `tools/dela-prov.mjs`.
- Tornets fönsternamn i `.vscode/` och `.gitignore` är ändrade lokalt men inte committade. De tillhör tornet.

## Bevis
- `node tools/dela-prov.mjs`: 12/12 ✓, skärmbilder i `shots/dela/`.
- `node tools/guide-prov.mjs`: ✓ guiden klar, inga konsolfel.
- `node app/tools/asc-app.mjs koll`: 1.0 READY_FOR_SALE, bygge 2 VALID.
- https://8bitcat.github.io/toy-tycoon/version.json = 0.1.1.
- BESLUT.md (rader 2026-12-15) och git log.
