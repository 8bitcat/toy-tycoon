# Toy Tycoon – grafikspec (för Fable, 2026-12-13)

Spelet: ett leksaksföretag i pixelstil, 1950 → i dag. Man bygger ett företagshus rum för rum (reception,
designstudio, forskningslabb, prototypverkstad, lekrum där barn testar, fabriksgolv med maskiner, lager,
marknadsavdelning, personalrum, toaletter, chefens kontor), anställer personal som kommer och går, och ritar egna
leksaker del för del i en designer (huvud, kropp, ben, hår, tillbehör, hjul, kaross …) som säljs år för år.

Känslan: livligt, glatt, varmt, lite komiskt managementspel, **större och mer detaljerat än School Tycoon**
(se `D:\GamesProjects\school-tycoon\assets\_preview\` för den stilnivå vi bygger vidare på – men inget ska
kopieras därifrån, allt ritas nytt i större format). **Helt egen grafik**: inga kända leksaksmärken, figurer,
logotyper eller förpackningar (inga byggklossar med känd logga, ingen känd docka, ingen känd hjälte).

## Teknik (gäller alla)

- **Bas: 24 × 24 px per ruta** (School Tycoon hade 16). Spelet ritar i heltalsskala, utan utjämning.
- **Perspektiv: rakt uppifrån i 3/4 («RPG-vy»)**: golv uppifrån, möbler och figurer lite snett framifrån.
  Ljuset uppifrån vänster.
- **PNG med alfakanal**, alfa är 0 eller 255 (inga halvgenomskinliga kanter). Ingen skugga under möbler – spelet
  ritar den.
- **Kontur:** mörk färgad kontur, `#2b1d2e` eller en mörkare ton av fyllnaden. Inte ren svart.
- **Palett:** gemensam grundpalett (nedan), enstaka extra toner går bra, inga gradienter.
- Allt läggs under `D:\GamesProjects\toy-tycoon\assets\` i mapparna nedan.
- Skriv generatorskript i Python (Pillow finns) under `D:\GamesProjects\toy-tycoon\tools\pix\<a|b|c>\` så att
  grafiken går att göra om. Spara översiktsbilder (förstorade ×4) i `assets/_preview/` med prefix `a-`, `b-`, `c-`.
- **Tre grafiker arbetar samtidigt.** Var och en skriver bara sina egna filer och sitt eget manifest:
  **A** → `assets/manifest-a.json` (avsnitt 1–3), **B** → `assets/manifest-b.json` (avsnitt 4–6),
  **C** → `assets/manifest-c.json` (avsnitt 7). Rör inte de andras filer.

### Grundpalett

```
kontur      #2b1d2e  #3d2a3f
hud         #f6c9a3  #e0a47c  #b8774f  #8a5236  #5c3524
hår         #2e2224  #5a3a24  #9a5c2e  #d9a441  #e8d07a  #b8432f  #3b3b52
vitt/grått  #fbf7ef  #e6e0d4  #c4bdb0  #948c80  #615a52  #45403b
trä         #e8b878  #d9a066  #b87a45  #8f5a32  #6b3f22
gult        #fff3a8  #ffd95c  #f2b33d
orange/röd  #ee7b3a  #d9493d  #a8323a
rosa/lila   #f9c8dc  #f29bb5  #c77ab8  #8d5ba8
blått       #a6d8f0  #5fa8e0  #3b6fc2  #2c4a8a
grönt       #b8e07a  #6cc05a  #3e8f4a  #2a6142
turkos      #7fd8c8  #3aa89a
metall      #dfe6ee  #aab4c0  #6f7a88
```

## 1. Golv – `assets/floors/` (A) — 24 × 24, sömlösa, två varianter `_a` och `_b`

| Fil | Var | Beskrivning |
|---|---|---|
| `corridor_a/_b` | korridor | ljus linoleum med små färgprickar |
| `lobby_a/_b` | reception | rutigt marmorgolv, kräm/terrakotta |
| `wood_light_a/_b` | designstudio | ljust parkettgolv |
| `lab_a/_b` | forskningslabb | grått epoxigolv med enstaka fläckar |
| `workshop_a/_b` | prototypverkstad | breda plankor med lite sågspån |
| `playmat_a/_b` | lekrummet | mjuka pusselmattor i rött/gult/blått/grönt |
| `factory_a/_b` | fabriksgolvet | betong med gul/svart varningslinje i kanten av `_b` |
| `warehouse_a/_b` | lager | slät grå betong med fogar |
| `carpet_red_a/_b` | marknadsavdelning | röd heltäckningsmatta |
| `staff_a/_b` | personalrum | varm orange linoleum |
| `tile_blue_a/_b` | toaletter | små blå klinkers |
| `carpet_blue_a/_b` | chefens kontor | djupblå matta med mönsterkant |
| `grass_a/_b/_c` | ute | gräs, `_c` med blommor |
| `paving_a/_b` | ute | gångplattor |
| `asphalt_a/_b` | ute | asfalt (lastplats, parkering), `_b` med vit parkeringslinje |

## 2. Väggar – `assets/walls/` (A) — 24 × 24 «väggframsida»

Spelet ritar rummets **norra vägg** som en rad väggframsidor ovanför rummets översta golvrad; övriga väggar är
tunna kanter ovanifrån. Översta 4 px = väggens ovankant (ljus list), nedersta 3 px = golvlist. Sömlösa i sidled.

`wall_corridor` (krämvit, grön panel nedtill) · `wall_lobby` (varm terrakotta med vit list) · `wall_design`
(pastellblå med nålade skisser) · `wall_lab` (grå med rör) · `wall_workshop` (verktygstavla av hålpanel) ·
`wall_play` (tapet med ballonger) · `wall_factory` (tegel, industriell) · `wall_warehouse` (korrugerad plåt) ·
`wall_marketing` (röd med affischramar) · `wall_staff` (orange) · `wall_toilet` (blått kakel) · `wall_office`
(mörk träpanel) · `wall_outer` (rött tegel, ytterväggen)

Överlägg (24 × 24, genomskinligt runt): `wall_window` (fönster med himmel), `wall_door_open` (dörröppning med
öppen dörr, golvet syns).

## 3. Möbler, maskiner och föremål – `assets/objects/` (A)

**Bredd = fotavtryck × 24.** Höjden får sticka upp ovanför fotavtrycket (nederkanten ritas på fotavtryckets
nederkant). Ange `w,h,fw,fh` i manifestet. `wall: true` = hängs på väggframsidan (24 px hög). Maskiner som rör sig
får 2 bildrutor (`key` + `key_2`, i manifestet som `frames`).

| Fil | px | Fotavtryck | Beskrivning |
|---|---|---|---|
| **Reception** ||||
| `reception_desk` | 48×36 | 2×1 | receptionsdisk med ringklocka och liten nalle |
| `waiting_sofa` | 48×30 | 2×1 | väntsoffa |
| `display_case` | 24×42 | 1×1 | glasmonter med leksaker på hyllorna |
| **Designstudio** ||||
| `drafting_table` | 48×36 | 2×1 | lutande ritbord med skisser, pall framför (1950-tal) |
| `design_pc` | 48×36 | 2×1 | skrivbord med dator och ritplatta (modernare) |
| `clay_stand` | 24×33 | 1×1 | piedestal med en lerfigur under arbete |
| `mood_board` | 48×24 | wall | anslagstavla med tygbitar, färgprov och skisser |
| **Forskningslabb** ||||
| `lab_bench` | 48×36 | 2×1 | labbänk med kolvar, plastgranulat och provbitar, 2 rutor (bubblor) |
| `research_pc` | 24×36 | 1×1 | skrivbord med dator |
| `material_shelf` | 24×42 | 1×1 | hylla med provburkar: tyg, plast, trä, metall |
| `test_rig` | 24×39 | 1×1 | provmaskin som drar i en docka (hållfasthet), 2 rutor |
| `whiteboard` | 48×24 | wall | whiteboard med skisser av en robot och pilar |
| **Prototypverkstad** ||||
| `workbench` | 48×36 | 2×1 | snickarbänk med skruvstycke, verktyg, en halvbyggd träbil |
| `lathe` | 48×36 | 2×1 | svarv/fräs, 2 rutor (snurrar) |
| `printer3d` | 24×36 | 1×1 | 3D-skrivare med en liten figur, 2 rutor |
| `tool_wall` | 48×24 | wall | verktygstavla med konturer |
| **Lekrummet** ||||
| `play_table` | 48×30 | 2×1 | lågt barnbord med två små stolar, leksaker på bordet |
| `toy_chest` | 24×30 | 1×1 | leksakskista, locket öppet, saker sticker upp |
| `observer_desk` | 24×36 | 1×1 | testledarens pult med anteckningsblock |
| `beanbag` | 24×24 | 1×1 | saccosäck |
| `ball_pit` | 48×30 | 2×1 | liten bollhav-låda |
| `mirror_window` | 48×24 | wall | spegelfönster (mörkt glas) |
| **Fabriksgolvet** ||||
| `saw_bench` | 48×36 | 2×1 | sågbänk för trä, 2 rutor |
| `sewing_station` | 48×36 | 2×1 | industrisymaskin med tygrulle, 2 rutor |
| `tin_press` | 48×48 | 2×1 | plåtpress, 2 rutor (upp/ner) |
| `injection_molder` | 48×48 | 2×1 | formspruta för plast med tratt och form, 2 rutor |
| `paint_booth` | 48×48 | 2×1 | målarbås med sprutpistol, 2 rutor |
| `packing_line` | 48×30 | 2×1 | packbord med rullband och kartonger, 2 rutor |
| `robot_arm` | 24×42 | 1×1 | industrirobotarm (från 1985), 2 rutor |
| `conveyor` | 24×24 | 1×1 | rullband, 2 rutor (rör sig) |
| **Lager** ||||
| `pallet_rack` | 48×48 | 2×1 | pallställ, tomt |
| `pallet_rack_1` / `_2` / `_3` | 48×48 | 2×1 | samma, fyllt en tredjedel / två tredjedelar / helt med kartonger |
| `pallet` | 24×18 | 1×1 | lastpall med kartonger |
| `forklift` | 48×36 | 2×1 | gaffeltruck (står parkerad) |
| `loading_door` | 48×24 | wall | rulldörr till lastkajen |
| **Marknadsavdelning** ||||
| `marketing_desk` | 48×36 | 2×1 | skrivbord med telefon, skisser till annonser |
| `tv_camera` | 24×42 | 1×1 | tv-kamera på stativ |
| `easel` | 24×42 | 1×1 | staffli med reklamaffisch (en glad nalle) |
| `poster_board` | 48×24 | wall | inramade reklamaffischer |
| **Personalrum** ||||
| `sofa_staff` | 48×30 | 2×1 | sliten personalrumssoffa |
| `coffee_machine` | 24×39 | 1×1 | kaffebryggare på bänk |
| `fridge` | 24×45 | 1×1 | kylskåp med lappar |
| `staff_table` | 48×33 | 2×1 | bord med stolar och kakburk |
| `foosball` | 48×33 | 2×1 | fotbollsspel |
| **Toaletter** ||||
| `toilet_stall` | 24×42 | 1×1 | toalettbås |
| `sink` | 24×30 | 1×1 | handfat med spegel |
| **Chefens kontor** ||||
| `boss_desk` | 48×36 | 2×1 | stort skrivbord, lampa, namnskylt, en guldnalle |
| `trophy_case` | 24×42 | 1×1 | pokalskåp |
| `armchair` | 24×30 | 1×1 | fåtölj |
| `sales_chart` | 48×24 | wall | tavla med stigande försäljningskurva |
| **Korridor och inredning** ||||
| `plant` | 24×36 | 1×1 | krukväxt |
| `bench` | 48×24 | 2×1 | bänk |
| `vending` | 24×45 | 1×1 | godisautomat |
| `water_cooler` | 24×36 | 1×1 | vattenautomat |
| `trash_bin` | 24×24 | 1×1 | papperskorg |
| `gumball` | 24×36 | 1×1 | tuggummiautomat på fot |
| `arcade` | 24×45 | 1×1 | arkadmaskin (egen påhittad skärm) |
| `golden_teddy` | 24×36 | 1×1 | staty: guldnalle på sockel |
| `noticeboard` | 24×24 | wall | anslagstavla med lappar |
| `clock` | 24×24 | wall | väggklocka |
| `painting` | 24×24 | wall | tavla med en gunghäst |
| **Ute** ||||
| `tree` | 48×60 | 2×2 | lövträd |
| `bush` | 24×24 | 1×1 | buske |
| `flowerbed` | 24×24 | 1×1 | rabatt |
| `company_sign` | 48×39 | 2×1 | skylt på stolpar, tom yta (spelet skriver företagsnamnet) |
| `lamp_post` | 24×54 | 1×1 | gatlykta |
| `truck` | 72×54 | 3×2 | leveranslastbil sedd snett framifrån-höger, skåpet tomt (ingen text) |
| `bike_rack` | 48×27 | 2×1 | cykelställ med cyklar |

## 4. Figurer – `assets/chars/` (B)

Söta, lite chibi-aktiga figurer med stort huvud men **mer detaljer än School Tycoon** (ansikte, kläder, händer).
**En bildruta = 24 × 36 px**, fötterna på nedersta raden (barn är mindre och står längre ner i rutan).
Ett ark per figur, **96 × 108 px**: 4 kolumner × 3 rader.

- Kolumner: `0 stå`, `1 gå steg 1`, `2 gå steg 2`, `3 sitter/arbetar` (sitter vid bord eller arbetar med händerna
  framför sig)
- Rader: `0 framifrån (söder)`, `1 bakifrån (norr)`, `2 från höger (öster)` – spelet spegelvänder för väster.

| Fil | Vem |
|---|---|
| `boss` | VD:n – du: kavaj, väst, stolt hållning |
| `designer_01` … `designer_03` | designers: konstnärlig stil, basker, polo, färgfläckar, penna bakom örat |
| `researcher_01` … `researcher_02` | forskare: labbrock, skyddsglasögon |
| `builder_01` … `builder_02` | prototypbyggare: snickarförkläde, verktygsbälte, upprullade ärmar |
| `worker_01` … `worker_04` | fabriksarbetare: overall, keps eller hårnät, arbetshandskar, olika färger |
| `tester_01` … `tester_02` | testledare i lekrummet: kofta, anteckningsblock |
| `marketer_01` … `marketer_02` | marknadsförare: skjorta och slips / dräkt, glad |
| `stock_01` | lagerarbetare: varselväst och hjälm |
| `janitor` | vaktmästare: overall, mössa |
| `kid_01` … `kid_10` | barn 4–10 år (testbarn), olika hudtoner, frisyrer och kläder, några med en leksak i handen |
| `parent_01` … `parent_06` | föräldrar, olika stil och ålder |
| `driver` | lastbilschaufför: keps och jacka |
| `buyer_01` … `buyer_02` | inköpare från butikskedjor: kostym/dräkt, portfölj |

## 5. Ikoner – `assets/icons/` (B) — 16 × 16

Gränssnitt: `coin`, `star`, `star_empty`, `heart`, `smile`, `frown`, `flask`, `hammer`, `bulldoze`, `gear`,
`pause`, `play`, `fast`, `calendar`, `trophy`, `lock`, `gift`, `bag` (butik), `games` (fler spel), `sound_on`,
`sound_off`, `music`, `bell`, `arrow_up`, `close`, `check`, `fire`, `pencil` (designa), `factory`, `box` (lager),
`megaphone` (marknad), `teddy` (leksaker), `idea`, `clock`, `truck`, `chart`, `news` (tidning), `people`
(personal), `museum`, `sparkle` (tidsandan), `xmas` (julklapp, ett paket med rosett och gran-kvist).

Rum (för byggmenyn): `room_reception`, `room_design`, `room_lab`, `room_proto`, `room_play`, `room_factory`,
`room_warehouse`, `room_marketing`, `room_staff`, `room_toilet`, `room_office`.

Leksakslinjer: `line_figure` (liten docka), `line_vehicle` (bil), `line_build` (tre klossar), `line_gadget` (jojo).

Köpargrupper: `aud_toddler` (napp/skallra), `aud_kid` (barn 4–7, ballong), `aud_tween` (barn 8–12, keps),
`aud_collector` (samlare, förstoringsglas).

Kopiera **pratbubblornas småikoner** från `D:\GamesProjects\school-tycoon\assets\emotes\` till
`assets/emotes/` (samma namn) och lägg in dem i manifest-b under `"emotes"` – de är 16 px och funkar som de är.
Rita dessutom tre nya emotes (16 × 16): `e_gear` (kugghjul som snurrar, 2 rutor `e_gear_0`/`_1`),
`e_toy` (liten nalle), `e_laugh` (skrattande mun, 2 rutor).

## 6. Menyer – `assets/ui/` (B) — 9-slice, hörnen 8 × 8 töjs inte

Formspråk: **leksakslådan**. Ljus kartong med tejpade kanter, tryckta rutor och stämplar; knappar som runda
**plastklossar med knoppar** ovanpå (tjocka, glansiga), flikar som etiketter. Egen stil – inte School Tycoons
anteckningsblock.

| Fil | Storlek | Beskrivning |
|---|---|---|
| `panel_box` | 24×24 | ljus kartong med tejpkant (huvudrutorna) |
| `panel_dark` | 24×24 | mörkblå leksaksaffisch-ruta med prickig ram (rubriker, stora besked) |
| `panel_note` | 24×24 | gul prislapp/etikett (små tips och mål) |
| `btn_yellow` / `_down` | 24×16 | gul plastkloss-knapp med knoppar i överkanten |
| `btn_green` / `_down` | 24×16 | grön (ja/köp) |
| `btn_red` / `_down` | 24×16 | röd (riv/nej) |
| `btn_blue` / `_down` | 24×16 | blå (övrigt) |
| `tab` / `tab_on` | 24×16 | flik som en hängande prislapp |
| `bubble` | 16×16 | pratbubbla (9-slice 5 px hörn) med spets nertill i mitten |
| `bar_bg` / `bar_fill` | 16×6 | mätare |
| `cursor_tile` | 24×24 | markering av ruta vid bygge (gul hörnmarkering) |
| `logo` | ca 180×56 | titeln **TOY TYCOON** i tjocka, glada pixelbokstäver som ser ut som byggklossar/leksaksbokstäver i olika färger, med en liten nalle eller gunghäst |
| `appicon` | 1024×1024 | rita i 64×64, förstora ×16 (nearest). Motiv: en glad leksaksfabrik eller en stor nalle med en skiftnyckel framför en färgglad fabrik med skorsten som puffar stjärnor. Starka färger, **ingen text, ingen alfa** |

## 7. Leksaker – `assets/toys/` (C) — duken är 64 × 64

Det här är hjärtat i spelet: spelaren bygger egna leksaker av delar i en designer. Varje del är en **egen PNG på
en 64 × 64-duk** (genomskinligt runt), och spelet lägger delarna ovanpå varandra. Därför måste alla delar i en
grupp följa samma **ankarpunkter**. Leksakerna ritas **framifrån** (figurer) eller **från sidan, åt höger**
(fordon), med ett litet 3/4-djup, i samma pixelstil och palett som resten. Marken är y = 62.

### Färgnycklar (spelet färgar om)

Rita varje del i **sina egna naturliga färger**, men de ytor som spelaren ska kunna färga ritas med exakt dessa
nyckelfärger (ljus / mellan / mörk). Använd dem **aldrig** till något annat:

| Nyckel | Ljus | Mellan | Mörk | Används till |
|---|---|---|---|---|
| HUVUDFÄRG | `#ff40ff` | `#d000d0` | `#900090` | kläder, kaross, plast, päls – det mesta |
| ANDRAFÄRG | `#40ffff` | `#00c0c0` | `#008080` | detaljer, ränder, bälten, fälgar, mönsterytor |
| HUD | `#ffe0b0` | `#e8b088` | `#b07850` | hud på människohuvuden och händer |
| HÅR | `#ffff40` | `#d0d000` | `#909000` | hår, man, päls på djurhuvuden om den ska följa hårfärgen |

Kontur, ögon, metall, vitt och andra fasta detaljer ritas i vanliga palettfärger.

### 7.1 Figurer (lager i ordning: ben → kropp → huvud → hår → tillbehör)

Ankare (alla delar i gruppen ska passa ihop med alla andra):
- **Huvud:** halsens/hakans nederkant i mitten på **(32, 27)**. Huvudet ryms i rutan x 18–46, y 3–28.
- **Hår/hatt:** ritas för samma huvudruta (x 16–48, y 0–28) och ligger ovanpå huvudet. Det ska se rätt ut både på
  ett människohuvud och (någorlunda) på ett djurhuvud.
- **Kropp:** halsen upptill i mitten på (32, 26), höften nedtill på y = 45. Armarna är en del av kroppen, med
  **höger hand (i bilden) på (46, 40)** och vänster hand på (18, 40).
- **Ben/bas:** höften upptill på (32, 45), fötterna/basen på marken y = 62.
- **Tillbehör:** ritas på hela duken så att greppet sitter i handen på (46, 40).

| Fil | Del |
|---|---|
| **Huvuden** `head_*` | `head_doll` (dockansikte, stora ögon, rosiga kinder), `head_baby` (bebis, napp), `head_hero` (fyrkantig haka, bestämd blick), `head_teddy` (nallebjörn, öron), `head_pony` (ponnyhuvud), `head_robot` (plåtlåda med antenn och knappögon), `head_monster` (lurvigt monster, en tand), `head_frog` (groda med pannband), `head_alien` (rymdvarelse med stora ögon), `head_owl` (uggla), `head_cat` (katt), `head_dino` (snäll dinosaurie) |
| **Hår/hattar** `hair_*` | `hair_long`, `hair_curly`, `hair_ponytail`, `hair_short`, `hair_mohawk`, `hair_bun`, `hat_crown`, `hat_knight` (riddarhjälm), `hat_space` (genomskinlig rymdhjälm: ritad som glaskupa med blänk, glaset får vara ljusblått), `hat_cap`, `hat_cowboy`, `hat_pirate`, `hat_wizard` |
| **Kroppar** `body_*` | `body_dress` (klänning), `body_hero` (muskulös överkropp, bälte med spänne), `body_plush` (rund gosedjurskropp med sömmar), `body_robot` (plåtkropp med rattar), `body_onesie` (bebisdräkt), `body_space` (rymddräkt), `body_casual` (tröja och väst), `body_armor` (rustning), `body_ninja` (dräkt med skärp) |
| **Ben/baser** `legs_*` | `legs_doll` (smala ben, skor), `legs_hero` (kraftiga ben, stövlar), `legs_plush` (korta tassar), `legs_robot` (larvfötter), `legs_wheels` (rullbas med hjul), `legs_tail` (sjöjungfrustjärt), `legs_horse` (hästkropp med fyra ben – kentaur), `legs_jeans` (jeans och gympaskor) |
| **Tillbehör** `acc_*` | `acc_sword` (trä/skumsvärd), `acc_shield`, `acc_wand` (trollstav med stjärna), `acc_bag` (handväska), `acc_raygun` (leksaksstrålpistol, rund och snäll), `acc_mic`, `acc_ball`, `acc_flower`, `acc_book`, `acc_guitar`, `acc_bottle` (nappflaska), `acc_comb` (kam) |

### 7.2 Fordon (från sidan, åt höger; lager: kaross → hjul → förare)

Karossen ritas utan hjul. Ange i manifestet för varje kaross var hjulen sitter (`"wheels": [[x, y], …]`, hjulets
mittpunkt) och, för öppna fordon, var en förare kan sitta (`"driver": [x, y]` = halsen på förarens huvud, huvudet
ritas i full storlek och sticker upp – lite komiskt, som ett leksaksfordon med stort huvud).

| Fil | Del |
|---|---|
| **Karosser** `car_*` | `car_sedan` (rund 50-talsbil, öppen), `car_racer` (racerbil, öppen), `car_truck` (lastbil med flak), `car_bus`, `car_train` (ånglok), `car_plane` (propellerplan, öppen), `car_rocket` (rymdraket på hjul), `car_monster` (monstertruck), `car_pram` (dockvagn, öppen – föraren ligger i vagnen), `car_tractor` (öppen), `car_fire` (brandbil, öppen), `car_jeep` (terrängbil, öppen) |
| **Hjul** `wheel_*` | `wheel_wood` (12×12), `wheel_tin` (12×12), `wheel_rubber` (12×12, ANDRAFÄRG på fälgen), `wheel_big` (18×18, grovt mönster), `wheel_spoke` (14×14, ekrar, till dockvagnen) |

Hjulen är små PNG:er (inte 64-duk) som spelet centrerar på hjulpunkterna.

### 7.3 Byggsatser (färdigbyggda modeller i klossar, 64 × 64)

`build_house`, `build_castle`, `build_rocket`, `build_car`, `build_robot`, `build_ship` (piratskepp),
`build_dollhouse`, `build_city` (två hus och en lyktstolpe), `build_dino`. Ritade i **klickklossar med knoppar**
(egna, utan logga). HUVUDFÄRG och ANDRAFÄRG på klossarna, fasta färger på fönster och detaljer.
Dessutom tre lösa högar: `bricks_wood` (träklossar med bokstäver), `bricks_click` (lösa klickklossar),
`bricks_magnet` (genomskinliga magnetplattor).

### 7.4 Prylar och pyssel (en hel leksak per fil, 64 × 64, centrerad, på marken y = 62)

`gad_yoyo`, `gad_top` (snurra), `gad_hoop` (ring), `gad_ball` (studsboll), `gad_disc` (flygtallrik),
`gad_cube` (vridkub – egen färgsättning, gärna 2×2-rutor per sida), `gad_coil` (fjädertrappa), `gad_kite`,
`gad_jumprope`, `gad_marbles` (kulpåse), `gad_drawboard` (ritplatta med två vred), `gad_clay` (lerburkar),
`gad_spinner` (fingersnurra), `gad_popit` (bubbelplatta), `gad_slime` (slimeburk), `gad_petegg` (digitalt husdjur i
ett ägg med liten skärm), `gad_owl` (pratande uggleleksak, egen design), `gad_robodog` (robotvalp),
`gad_handheld` (fickspel med egen påhittad skärm), `gad_horse` (gunghäst), `gad_duck` (dragdjur: anka på hjul),
`gad_scooter` (sparkcykel), `gad_cards` (bunt samlarkort med påhittade monster), `gad_surprise` (överraskningsboll),
`gad_blindbox` (liten låda + ett litet monster), `gad_rock` (husdjurssten med ögon), `gad_memory` (rund skiva med
fyra färgade knappar), `gad_loom` (gummibandsvävare), `gad_skates` (rullskridskor), `gad_drum` (leksakstrumma),
`gad_xylophone`, `gad_tea` (leksaksteservis).

### 7.5 Manifestet för leksakerna

```json
{
  "toys": {
    "head_doll": "toys/head_doll.png",
    "car_sedan": { "file": "toys/car_sedan.png", "wheels": [[18, 56], [46, 56]], "driver": [28, 40] },
    "wheel_wood": "toys/wheel_wood.png"
  }
}
```

Gör också en översiktsbild `assets/_preview/c-mix.png` där några delar är ihopsatta (t.ex. dockhuvud + hjältekropp +
hjälteben + svärd, nallehuvud + rymdhjälm + rymddräkt, plåtrobot, en bil med ett grodhuvud som förare) och
omfärgade, så att det syns att ankarna stämmer.

## 8. Manifestformat (alla)

```json
{
  "tile": 24,
  "floors":  { "lobby_a": "floors/lobby_a.png" },
  "walls":   { "wall_lobby": "walls/wall_lobby.png", "wall_window": "walls/wall_window.png" },
  "objects": { "reception_desk": { "file": "objects/reception_desk.png", "w": 48, "h": 36, "fw": 2, "fh": 1 },
               "mood_board":     { "file": "objects/mood_board.png", "w": 48, "h": 24, "fw": 2, "fh": 0, "wall": true },
               "tin_press":      { "file": "objects/tin_press.png", "w": 48, "h": 48, "fw": 2, "fh": 1, "frames": ["objects/tin_press.png", "objects/tin_press_2.png"] } },
  "chars":   { "boss": "chars/boss.png" },
  "icons":   { "coin": "icons/coin.png" },
  "emotes":  { "e_heart": "emotes/e_heart.png" },
  "ui":      { "panel_box": { "file": "ui/panel_box.png", "slice": 8 }, "bubble": { "file": "ui/bubble.png", "slice": 5 }, "logo": "ui/logo.png", "appicon": "ui/appicon.png" },
  "toys":    { "head_doll": "toys/head_doll.png" }
}
```
