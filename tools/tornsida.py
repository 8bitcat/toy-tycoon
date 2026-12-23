# Tornsidan för omritningen: före och efter sida vid sida. python tools/tornsida.py "<status>"
import os, sys, html
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = 'D:/GamesProjects/kontrolltorn/app/rapporter/toy-tycoon-omritning'; os.makedirs(D + '/b', exist_ok=True)
O = 'tools/out/omritning/'
S = [('fabriken', 'Fabriken och rummen', [('ny', 'Tom fabrik med entré'), ('foretag', 'Leksaksföretaget'), ('fabrik', 'Fabriksgolvet'), ('kontor', 'Kontoret'), ('fika', 'Personalrummet'), ('barn', 'Barnen testar'), ('band-golv', 'Löpande bandet'), ('museum', 'Museet')]),
     ('starten', 'Starten och guiden', [('start', 'Startskärmen'), ('guide', 'Guiden'), ('bygg', 'Bygg rum'), ('fritt-karta', 'Tomterna'), ('fritt-intro', 'Fritt läge, introt'), ('fritt-hud', 'Fritt läge'), ('fritt-mal', 'Målen')]),
     ('designern', 'Designern', [('design-typ', 'Välj leksak'), ('design-huvud', 'Huvudet'), ('design-farg', 'Färg och mönster'), ('design-namn', 'Namn och pris'), ('lansera', 'Lansera'), ('fira1', 'Firandet'), ('fira2', 'Firandet, betyget')]),
     ('rutorna', 'Rutorna', [('butik', 'Butiken'), ('personal', 'Personalen'), ('leksaker', 'Leksakerna'), ('nyheter', 'Nyheterna'), ('manad', 'Månadsrapporten'), ('massan', 'Leksaksmässan'), ('band-kort', 'Kortet för bandet'), ('klocka1', 'Tidsklockan'), ('klocka2', 'Tidsklockan, resan'), ('klocka3', 'Tidsklockan, framme')]),
     ('rivalerna', 'Rivalerna', [('rivaler-flik', 'Fliken Rivaler'), ('rivaler-bud', 'Budet'), ('rivaler-nyheter', 'Rivalerna i nyheterna'), ('rivaler-rapport', 'Rivalerna i rapporten')])]
def spara(a):
    src, ut, w = a; im = Image.open(src).convert('RGB'); im.thumbnail((w, w), Image.LANCZOS); im.save(f'{D}/b/{ut}.jpg', quality=88)
def par(k, t): return f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{k}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{k}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'
B, n, J = '', 0, []
for i, h, L in S:
    B += f'<section id="{i}"><h2>{h} <span>{len(L)} vyer</span></h2>'
    for k, t in L: J += [(f'{O}{k}-{s}.png', f'{k}-{s}', 1266) for s in ('fore', 'efter')]; B += par(k, t); n += 1
    B += '</section>'
J += [('tools/out/ikon-fore.png', 'ikon-fore', 512), ('assets/ui/appicon.png', 'ikon-efter', 512)]
B += '<section id="ikon"><h2>Appikonen</h2>' + par('ikon', 'Appikonen') + '</section>'; n += 1
with ThreadPoolExecutor(4) as p: list(p.map(spara, J))
css = open('D:/GamesProjects/kontrolltorn/app/rapporter/cafe-tycoon-omritning/index.html', encoding='utf8').read().split('<style>')[1].split('</style>')[0]
nav = ' '.join(f'<a href="#{i}">{h}</a>' for i, h, _ in S) + ' <a href="#ikon">Appikonen</a>'
open(D + '/index.html', 'w', encoding='utf8').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Toy Tycoon – omritningen, före och efter</title><style>{css}</style></head><body><header><h1>Toy Tycoon – omritningen</h1><p>{n} vyer, före till vänster och efter till höger. Golven, väggarna, fasaden, trädgården, möblerna, maskinerna, figurerna, leksakerna, ikonerna, knapparna, rutorna och appikonen är omritade i spelets egen stil, med färgade konturer i stället för svarta, ljus uppifrån vänster och lika stora bildpunkter överallt.</p><p>{html.escape(sys.argv[1] if len(sys.argv) > 1 else "")}</p></header><nav>{nav}</nav><main>{B}</main></body></html>')
print(n, 'vyer')
