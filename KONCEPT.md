# Toy Tycoon – koncept (version 2, Carls vision 13 dec 21:00)

Ersätter verkstadsbod-konceptet från 20:55. Carl 13 dec: «ett leksaksföretag som tar fram gamla kända leksaker …
väldigt många val … baserat på det året man är på … släppa gamla ikoniska leksaker fast med andra namn … ser ut som
School Tycoon, lite mer detaljer och större figurer … ett livligt kontor med flera olika rum … labb där man forskar,
prototypar och bygger, personalrum … kombinera med designern i Smartphone Empire, fast mycket friare: alla sorters
leksaker … huvudet från en barbie kan bli på en actionfigur men först när du forskat fram det.»

- **Appen:** den reserverade «Toy Tycoon» i App Store Connect, `io.eightbitcat.toytycoon`, Apple ID **6846571408**.
- **Genre:** tycoon/management, 4+. Liggande, iPhone och iPad.
- **Motor:** School Tycoons rum- och personalmotor (rutnät, rum med dörrar, figurer som går, BFS, inredning, gåvor,
  köp, notiser, statistik, självuppdatering). Rutan är **24 px** (School Tycoon: 16) och figurerna **24 × 36**, så att
  allt blir större och mer detaljerat. Designern, forskningen per år och marknaden byggs nya efter Smartphone Empires
  modell (delar med uppfinningsår, forskning, betyg, försäljning per månad, rivaler).

## Pitch

År 1950. Du tar över ett tomt fabrikshus vid järnvägen och startar ett leksaksföretag. Du bygger rummen själv:
designstudio, forskningslabb, prototypverkstad, lekrum där barn testar, fabriksgolv, lager, personalrum. Folk kommer
och går hela dagen. Du ritar leksakerna del för del – huvud, kropp, ben, hår, tillbehör, hjul, motor, material,
färg, förpackning – och släpper dem år för år medan leksakshistorien rullar förbi: klickklossar, modedockor,
äventyrsfigurer, racerbanor, vridkuber, förvandlingsrobotar, fickdjur, pratugglor, fingersnurror. Träffa
tidsandan och din leksak blir årets julklapp.

## Det viktiga (Carls punkter)

1. **Året styr allt.** Spelet går från 1950 (eller valt startår 1950 · 1965 · 1980 · 1995 · 2010) till i dag.
   Varje del, material och funktion har ett uppfinningsår. Barnen förväntar sig årets teknik.
2. **Klassikerna med egna namn.** Ca 40 ikoniska leksakstyper kommer i tur och ordning (tabell nedan). Labbet kan
   forska fram «ritningen» när året är inne, och du släpper den under eget namn. Släpper du den i rätt år blir den en
   **tidsandeträff** (stor efterfrågan, nyhetsrubrik). Alla namn och utseenden är egna – inga märken eller figurer.
3. **Väldigt många val, fri design.** Fyra leksakslinjer med lager på lager av delar (avsnittet Designern).
4. **Blanda delar – efter forskning.** Varje del hör till en familj (dockhuvud, hjältehuvud, djurhuvud …). Från
   början passar bara familjens egna delar. Labbet forskar fram **delbyten** («Dockhuvud på actionfigur»,
   «Figur i fordonet», «Bil som blir robot») och då går det att blanda. Blandningar ger **originalitet** (barnen och
   recensenterna älskar nytt) men passar inte alla köpargrupper.
5. **Ser ut som School Tycoon, större och livligare.** Rum med väggframsida, uppskuret 3/4-perspektiv, folk som
   kommer på morgonen och går hem på kvällen, testbarn med föräldrar i lekrummet, lastbilen vid lagret, maskiner som
   rör sig, pratbubblor och idélampor.

## Rummen

| Rum | Personal | Gör |
|---|---|---|
| **Reception** | – | Ingången: besökare, testbarn med föräldrar, butiksköpare, bud. Monter med dina leksaker. |
| **Designstudio** | Designer | Designpoäng under utvecklingen → leksakens **utseende** och puts. Ritbord (1950) → CAD-dator (1985) → ritplatta (2010). |
| **Forskningslabb** | Forskare | Forskningspoäng → nya delar, material, funktioner, maskiner, delbyten och klassikerritningar. |
| **Prototypverkstad** | Prototypbyggare | Bygger prototypen: färre fel, bättre **hållbarhet**. Snickarbänk, svarv, 3D-skrivare (2012). |
| **Lekrummet** | Testledare | Barn kommer med en förälder och leker med prototypen. Barnpanelens dom visar betyget innan lansering. |
| **Fabriksgolvet** | Fabriksarbetare | Maskinerna avgör vad som går att tillverka: sågbänk, symaskin, plåtpress, formspruta (plast, 1958), målarbås, packlina. Kapacitet = leksaker per månad. |
| **Lagret** | Lagerarbetare | Färdiga leksaker i pallställ. Lastbilen hämtar. Fullt lager stoppar fabriken. |
| **Marknadsavdelning** | Marknadsförare | Kampanjer: tidningsannons (1950), radio, tv-reklam (1958), katalog, webben (1998), sociala medier (2010), influencers (2015). |
| **Personalrum** | – | Personalen vilar, fikar och pratar. Utan det sjunker orken och farten. |
| **Toaletter** | – | Måste finnas. Trivsel. |
| **Chefens kontor** | Du (VD) | Ett per företag. Säljtavlan, årets mål, +rykte. |

Personalen har skicklighet (1–5 stjärnor), egenskaper (Kreativ, Noggrann, Snabb, Nyfiken, Sömnig …), lön per månad
och ork. Vaktmästaren plockar skräp och spån.

## Tid

- **En arbetsdag på kontoret = en månad.** 08:00 kommer personalen, 17:00 går de hem, natten är kort. Ett år = tolv
  dagar ≈ 12 minuter vid 1× (2× och 4× finns).
- **December är julhandeln:** tre gånger så stor försäljning. Årets julklapp utses varje december.
- Nyheter varje månad: rivalernas släpp, trender («Rymdfeber 1969!», «Disco 1978», «Miljöåret 2019»), uppfinningar.

## Designern (Smartphone Empire-modellen, mycket friare)

Ett steg i taget med en stor pixelbild av leksaken i mitten. Låsta delar visar vad som behöver forskas fram. Varje val
ändrar bilden, styckkostnaden och stjärnorna per köpargrupp direkt.

**Linjer och lager**

| Linje | Lager (steg) |
|---|---|
| **Figurer** (dockor, äventyrsfigurer, gosedjur, robotar, småfigurer) | Stomme · Huvud · Hår/hjälm · Kropp/dräkt · Ben/bas · Tillbehör · Leder & funktion · Material · Storlek |
| **Fordon** (bilar, tåg, flyg, rymdskepp, dockvagnar, traktorer) | Kaross · Hjul · Drift (dra, fjäder, batteri, sladdfjärr, radiostyrd, app) · Förare (figurhuvud, efter forskning) · Dekor · Material |
| **Byggsatser** (träklossar, klickklossar, magnetklossar, robotsatser) | Klosstyp · Tema (hus, slott, rymdbas, stad, piratskepp, dockhus, robot) · Antal bitar · Figurer · Motor/programmering |
| **Prylar & pyssel** (jojo, snurra, ring, boll, flygtallrik, vridkub, fjädertrappa, drake, ritplatta, lera, fickdjur, fingersnurra, poppis, slime …) | Pryl · Material · Funktion (ljus, ljud, glöd, doft, chip) · Mönster |

**Alla linjer:** två färger + mönster (ränder, prickar, stjärnor, flammor, blommor, guld från köp), förpackning
(papperspåse, kartong, fönsterlåda, blisterkort, samlarbox, överraskningsboll), namn, pris och köpargrupp.

**Betyget (1–10)** = årets teknik i delarna (mot vad barnen förväntar sig i år) + utseende (designpoäng, färger,
tema mot årets trend) + puts (prototyp, testning) + originalitet (blandningar, nya delar) − fel. Köpargrupper:
**Småbarn**, **Barn 4–7**, **Barn 8–12**, **Samlare**. Varje del gillas olika av grupperna.

## Klassikerna (egna namn, i tidsordning – urval)

| År | I spelet | Typ |
|---|---|---|
| start | Nalle, Träbil, Dockvagn, Gunghäst, Snurra, Jojo, Plåtbil, Fjädertåg, Kulpåse | finns från början |
| 1950 | Plåtroboten Bolt | uppdragbar plåtrobot |
| 1952 | Knölgubben | sätt ansiktet på en knöl |
| 1955 | Kladdleran | modellera i burk |
| 1957 | Flygtallriken | kastskiva |
| 1958 | Klickklossar | byggklossar som klickar ihop |
| 1958 | Snurringen | ring att snurra runt höften |
| 1959 | Modedockan Vivi | tonårsdocka med garderob |
| 1960 | Vredritaren | ritplatta med två vred |
| 1964 | Kapten Kurage | ledad äventyrsfigur 30 cm |
| 1966 | Knutspelet | spel på en prickig matta |
| 1968 | Blixtbilarna | små racerbilar med bana |
| 1969 | Skumbollen | mjuk boll för inomhus |
| 1975 | Stenkompisen | ett husdjur som är en sten |
| 1977 | Stjärnkrigarna | 10 cm rymdhjältar |
| 1978 | Fyrfärgsminnet | minnesspel med ljus och ljud |
| 1980 | Vridkuben | pussel att vrida |
| 1982 | Svärdsprinsen Brokk | muskelhjälte med svärd och borg |
| 1983 | Adoptivdockan | docka med adoptionsbevis |
| 1983 | Manponnyn | ponny med långt hår att kamma |
| 1984 | Bilrobotarna | bil som blir robot |
| 1985 | Sagonallen | nalle som läser sagor |
| 1988 | Karategrodorna | groda + hjälte + kampsport |
| 1991 | Fickvärlden | ett helt hus i en ask |
| 1993 | Bönkramisarna | små samlargosedjur |
| 1996 | Fickdjuret | ett digitalt husdjur i ett ägg |
| 1996 | Kittelmonstret | gosedjur som skrattar |
| 1998 | Pratugglan | pratande uggla som lär sig ord |
| 1999 | Monsterkorten | samlarkort |
| 1999 | Robothunden | robotvalp |
| 2000 | Sparkisen | sparkcykel |
| 2001 | Trenddockorna | dockor med stora huvuden |
| 2011 | Portalfigurerna | figur som syns i ett spel |
| 2013 | Gummibandsvävaren | armband av gummiband |
| 2016 | Slimesatsen | gör ditt eget slime |
| 2017 | Fingersnurran | snurra i handen |
| 2017 | Överraskningsbollen | packa upp lager för lager |
| 2020 | Poppis | bubblor att trycka |
| 2021 | Mjukisarna | runda gosedjur |
| 2024 | Monsterboxen | blindbox med små monster |
| 2025 | AI-kompisen | gosedjur som pratar med en AI |

## Kärnloop

```
  forska (labbet) → designa (designern) → utveckla (studio + prototyp + lekrum) → tillverka (fabrik, lager)
        ^                                                                                    |
        +----- pengar, rykte, nya rum och personal  ←  sälj varje månad, julhandeln, årets julklapp
```

## ASCII-skiss av huvudskärmen (liggande)

```
+--------------------------------------------------------------------------------------+
| ¤ 48 200 kr   ★ Rykte 42   MAJ 1964  10:42        [Kapten Kurage: utveckling 64%] ▶▶ ⏸ 🛍 |
|  +--DESIGNSTUDIO--+  +--FORSKNINGSLABB--+  +--LEKRUMMET---------+                    |
|  | (ritbord)(ritb)|  | (labbänk) (dator)|  | (barn) (matta) 💡  |   +--LAGER------+   |
|  |  👩‍🎨      👨‍🎨  |  |  🧑‍🔬   ...      |  | (förälder)         |   | [pall][pall]|   |
|  +------  -------+  +------  ---------+  +------  ------------+   +---  --------+   |
|   korridor  (folk som går)  (vaktmästare)  (testbarn kommer in)        🚚           |
|  +--FABRIKSGOLVET--------------------------+  +PERSONALRUM+  +RECEPTION-----+       |
|  | [formspruta]=>[målarbås]=>[packlina] 📦 |  | (soffa)☕ |  | (monter) (disk) |       |
|  +-----------------------------------------+  +-----------+  +------ in ------+       |
| [BYGG] [INRED] [PERSONAL] [FORSKA] [DESIGNA] [LEKSAKER] [MÅL]                          |
+--------------------------------------------------------------------------------------+
```

## Progression och mål

- **Fabrikshuset vid järnvägen** (1950, liten tomt) → **Leksaksfabriken** (större tomt, köps när rykte och kassa
  räcker) → **Leksakskoncernen** (stor tomt, egen tv-studio). Gamla byggnader behålls (sparfil per tomt som i School
  Tycoon, men året och forskningen följer med).
- Mål med stjärnor per tomt (som School Tycoons banor): t.ex. «Sälj 5 000 leksaker», «Släpp en tidsandeträff»,
  «Årets julklapp», «Rykte 60», «Forska fram 10 saker».
- **Leksaksmuseet:** alla dina släppta leksaker med bild, år, betyg och sålda exemplar.

## Retention (RETENTION.md)

- Dagens gåva: sju kort, svit +10 %/dag upp till +100 %, en missad dag nollar bara bonusen.
- **Nästa klassiker:** HUD:en visar vilken leksak tidsandan väntar på härnäst («1958: något som klickar ihop …»).
- Notisfrågan efter första lanseringen med vinst, sedan Apples ruta. Betygsfrågan efter tidsandeträff och årets
  julklapp, aldrig för nya spelare, högst var 120:e dag.
- Statistik: `toy-tycoon` på stats.8bitcat.io (intro_klar, forsta_lansering, forsta_vinst, tidsandetraff,
  arets_julklapp, ny_tomt).

## Notiser

- Lokal 18:00 om spelet inte öppnats: «Fabriken står still – barnen väntar på nästa leksak!» (roterande).
- Lokal efter 3 och 7 dagar. Server (toytycoon.8bitcat.io, Cloudflare gratisnivå): kom-tillbaka-push, aldrig 21–08.

## Betalplan (samma prisnivåer som tycoon-spelen)

| Köp | Pris | Vad |
|---|---|---|
| **Allt** | $3.99 | Startpaketet + Forskningsbidraget + Toppkandidater |
| Startpaketet | $1.99 | 15 000 kr i kassan och Guldnallen i receptionen (+trivsel, +rykte) |
| Forskningsbidraget | $1.99 | Labbet forskar 50 % snabbare, för alltid |
| Toppkandidater | $1.99 | Fler och skickligare personer att anställa |
| Liten kassa | $1.99 | 10 000 kr |
| Kassa | $3.99 | 25 000 kr |
| Kassavalvet | $9.99 | 80 000 kr |

Inga annonser, inga prenumerationer. Allt går att nå utan att betala. Butiken visar Apples priser, «Allt» överst och
«Återställ köp» sist.

## Stil och ljud

- **Formspråk:** menyerna är leksakslådor – ljus kartong med tejpkanter och tryckta rutor, knappar som runda
  plastklossar med knoppar i rött, gult, blått och grönt, rubriker i stämpelstil. Egen pixelstil, inga menyer
  kopierade från School Tycoon.
- **Grafik:** Fable pixlar allt (som i School Tycoon) efter `docs/GRAFIK-SPEC.md`: 24 px rutor, figurer 24 × 36,
  leksaksdelar på en 64 × 64-duk med färgnycklar som spelet färgar om.
- **Ljud:** syntljud från motorn först, AI-ljud via GPU-kön sedan (formspruta, symaskin, barnskratt, kassaklocka,
  speldosemusik).

## Risker

- **Stort spel.** 1.0 tar med alla rum, alla fyra linjerna och klassikerna fram till i dag, men en tomt i taget och
  färre maskinvarianter. Fler tomter och tv-studion kan komma i 1.1.
- **Inga igenkännbara märken.** Klassikerna är leksakstyper med egna namn och eget utseende (APPLE-FEL 2.3.10).
  Namn som liknar ett varumärke (t.ex. ett hjältenamn med ett bindestreck i) används aldrig.
