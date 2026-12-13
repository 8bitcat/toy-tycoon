# Toy Tycoon – koncept

Skrivet 2026-12-13 enligt konceptfabrikens upplägg (`studio\STUDIO.md`). Konceptfilen för tornet:
`studio\fabrik\koncept\k-202612132049-toy.json` (fas/fasText).

- **Appen:** den reserverade «Toy Tycoon» i App Store Connect, `io.eightbitcat.toytycoon`, Apple ID **6846571408**.
- **Genre:** tycoon/management, 4+. Liggande pixelspel 384×216, iPhone och iPad.
- **Motor:** tycoonmotorn från Pixel Pizza, via Cafe Tycoon (commit ff77320), som har det senaste appskalet:
  köp, dagens gåva, notiser, pushserver, statistik, betygsfråga, självuppdatering och hemmabygget i WSL.
  Stationerna, leksakerna, verkstaden, menyerna och figurerna är nya.

## Pitch

Du ärver morbror Ivars dammiga verkstadsbod och gör varje leksak med egna händer: syr nallen, sågar träbilen,
doppar den i färgburken, skruvar på hjulen, drar upp fjädern precis lagom och slår in paketet. Barnen vid disken
vet exakt vad de vill ha. När kassan och de nöjda barnen räcker flyttar du till en riktig leksaksaffär på torget,
med plåtpress, fler färger och ett eget biträde.

## Fantasin

Verkstadsboden luktar sågspån och lack. På väggen hänger verktygstavlan med konturer av varje verktyg, och i
hörnet står trendradion som varje morgon ropar ut dagens fluga: «Rymdfeber – raketer och robotar!», «Ankvecka!»,
«Allt ska vara rött i dag!». Barnen kommer med sina föräldrar, skolbarnen springer in efter skolan och samlarna i
rutig kavaj betalar dubbelt för en guldlackad robot.

## Egna figurer och leksaker (inga kända märken)

| Leksak | Station | Lokal |
|---|---|---|
| **Nalle** (tygnalle med knappögon) | Sybordet | Boden |
| **Träbil** (klossbil) | Sågbänken | Boden |
| **Anka** (träanka på dragsnöre) | Sågbänken (ankmallen) | Boden |
| **Robot** (plåtrobot med antenn) | Plåtpressen | Affären |
| **Raket** (plåtraket med fenor) | Plåtpressen | Affären |

- **Färg:** röd, blå, gul (boden) + grön, lila (affären) + guld (köp «Guldlack»). Omålat trä/tyg är också ett val.
- **Tillbehör (ett):** hjul, rosett (boden), vingar (affären), **vevfjäder** (boden).
- **Presentpapper:** inslagen eller inte, alltid sist.
- **Småleksaker i glasburken** (som bakverken i kaféet): kulpåse (boden), jojo och snurra (affären). Köps i paket
  om sex och säljs till fast pris.

## Så spelas det

1. Barnen ställer sig vid disken. Bubblan visar leksaken och numret på din hylla (menyn), ibland en småleksak till.
2. Du trycker på stationerna i ordning: kropp → färg → tillbehör → (vevfjäder) → papper. Pilen visar nästa steg de
   två första dagarna.
3. **Vevfjädern (det egna skicklighetsmomentet):** nålen vandrar över skalan. Tryck när den står i det gröna:
   perfekt = full dricks och «PERFEKT!». För tidigt = «Lite slapp» (mindre dricks). Låter du den gå i botten brister
   fjädern och leksaken måste i skrotlådan.
4. Ge leksaken över disken. Rätt leksak = betalning + dricks efter hur länge barnet väntat. Fel = avdrag.
5. **Kvällen:** dagens kassa och stjärnor, köp delar hos grossisten, ändra hyllan, **designa egna leksaker** (kropp,
   färg, tillbehör, papper, namn och pris; stjärnor per kundgrupp syns direkt), läs **morgondagens trend**, anställ,
   bygg ut.

## Kärnloop

```
  önskan i bubblan → bygg leksaken i stationerna → sälj (+dricks, ⭐) → kvällen: delar, design, trend, utbyggnad
        ^                                                                                   |
        +-----------------------------------------------------------------------------------+
```

## ASCII-skiss av huvudskärmen (liggande)

```
+--------------------------------------------------------------------------------+
| VERKSTADSBODEN  Dag 4    Nästa: Leksaksaffären  [☺ 62/100][¤ 1840/3000]   🛍 II  |
|  [verktygstavla]    ~ TRENDRADIO: Ankvecka! ~         ( röd bil+hjul )  ( 2 )   |
|  [SYBORD] [SÅGBÄNK]        [hylla 1 2 3]                (barn)        (barn)    |
|  ===================== DISK ============================== [glasburk: kulor]   |
|        (du, med träbil i handen)  ->                                            |
|  [röd][blå][gul]   [hjul][rosett]   [VEV |||||█|>]   [PAPPER]   [SKROT]         |
+--------------------------------------------------------------------------------+
```

## Progression (grundregel 6)

- **Verkstadsboden:** solo, 2 platser vid disken, 3 hyllplatser, 1 sorts småleksak.
- **Leksaksaffären på torget:** 3 000 kr + 100 nöjda barn. 3 platser, 5 hyllplatser, plåtpressen (robot, raket),
  grön och lila, vingar, jojo och snurra, och **biträdet** (anställs när kassan räcker till två veckolöner och snittet
  är 18 barn per dag) som tar hand om småleksakerna.
- **Leksaksfabriken** och **Leksakskedjan** syns låsta («kommer i en uppdatering»).
- HUD:en visar alltid nästa mål med två mätare.

## Retention (RETENTION.md)

- Dagens gåva: sju kort (dag 5 mysterielåda, dag 7 störst), svit +10 %/dag upp till +100 %, en missad dag nollar bara
  bonusen.
- **Trendradion:** morgondagens fluga står i kvällsmenyn – ett skäl att komma tillbaka och designa om hyllan.
- Notisfrågan i verkstadens egen ruta efter första dagen med vinst, sedan Apples ruta.
- Betygsfrågan i glada ögonblick (femstjärnig dag, ny lokal), aldrig för nya spelare, högst var 120:e dag.
- Statistik: `toy-tycoon` på stats.8bitcat.io (intro_klar, forsta_vinst, fjader_perfekt, affaren_oppnad, …).

## Notiser

- Lokal 18:00 om dagen inte är spelad: «Barnen står redan vid boden – öppna verkstaden!» (roterande texter).
- Lokal efter 3 och 7 dagar.
- Server (toytycoon.8bitcat.io, Cloudflare gratisnivå): kom-tillbaka-push, aldrig 21–08.

## Betalplan (samma prisnivåer som Pixel Pizza, Cafe Tycoon och School Tycoon)

| Köp | Pris | Vad |
|---|---|---|
| **Allt** | $3.99 | Startpaketet + Guldlack + Fler hyllplatser |
| Startpaketet | $1.99 | 1 500 kr i kassan och en guldnalle på disken (kosmetisk) |
| Guldlack | $1.99 | Guldfärg i designern och i affären – samlarna älskar den |
| Fler hyllplatser | $1.99 | +2 leksaker på hyllan i varje lokal |
| Liten kassapåse | $1.99 | 1 000 kr |
| Kassapåse | $3.99 | 2 500 kr |
| Kassaskåpet | $9.99 | 8 000 kr |

Inga annonser, inga prenumerationer. Inget köp säljer personal eller hoppar över boden (solo-regeln). Allt går att
nå utan att betala. Butiken visar Apples priser, «Allt» överst och «Återställ köp» sist.

## Stil och ljud

- **Formspråk (grundregel 1):** menyerna är leksakslådor av ljust trä med spikhuvuden, kritbokstäver på en grön
  griffeltavla i ramen, knappar som målade träklossar i rött, gult och blått och rutigt presentpapper som band.
  Inga menyer kopierade från pizza- eller kaféspelet.
- **Ljud:** lokal AI via GPU-kön: sågljud, symaskin, plåtpress, fjäderklick, pappersprassel, kassaklocka och
  speldosemusik (ACE-Step). Syntljuden från motorn ligger kvar som reserv tills AI-ljuden är klara.

## Risker

- Tredje disk-tycoonen på samma motor i dag. Vevfjädern, trendradion och leksaksgrafiken ska göra det eget.
- Inga igenkännbara leksaksmärken, figurer eller förpackningar (APPLE-FEL 2.3.10).
