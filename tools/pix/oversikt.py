# -*- coding: utf-8 -*-
"""Översiktsbilder av den färdiga grafiken i assets/: python tools/pix/oversikt.py → tools/out/{golv,obj,chars,ikoner}.png"""
import glob
import os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
os.makedirs('tools/out', exist_ok=True)
F = lambda n: Image.open('assets/%s.png' % n).convert('RGBA')
VAGG = dict(corridor='corridor', lobby='lobby', wood_light='design', lab='lab', workshop='workshop', playmat='play', factory='factory',
            warehouse='warehouse', carpet_red='marketing', staff='staff', tile_blue='toilet', carpet_blue='office', grass='outer', paving='outer', asphalt='outer')
A = Image.new('RGB', (500, 228), (30, 20, 24))
for i, (n, v) in enumerate(VAGG.items()):
    ox, oy = (i % 5) * 100, (i // 5) * 76
    for y in range(3):
        for x in range(4):
            k = 'ab'[(x + y) % 2] if n in ('corridor', 'lab', 'staff') else 'b' if (x * 3 + y) % 5 == 0 else 'a'
            A.paste(F('walls/wall_' + v) if y == 0 else F('floors/%s_%s' % (n, k)), (ox + x * 24, oy + y * 24))
A.resize((2000, 912), 0).save('tools/out/golv.png')
O = Image.new('RGB', (624, 640), (196, 184, 164))
x = y = 0
for f in sorted(glob.glob('assets/objects/*.png')):
    im = Image.open(f)
    if x + im.width + 3 > 624:
        x, y = 0, y + 62
    O.paste(im, (x + 1, y + 61 - im.height), im)
    x += im.width + 4
O.crop((0, 0, 624, y + 62)).resize((1872, (y + 62) * 3), 0).save('tools/out/obj.png')
C = Image.new('RGB', (16 * 26, 118), (210, 190, 160))
for i, f in enumerate(sorted(glob.glob('assets/chars/*.png'))):
    im = Image.open(f).crop((0, 0, 24, 36))
    C.paste(im, ((i % 16) * 26, (i // 16) * 38), im)
C.resize((C.width * 4, C.height * 4), 0).save('tools/out/chars.png')
I = Image.new('RGB', (360, 108), (244, 227, 189))
for i, f in enumerate(sorted(glob.glob('assets/icons/*.png')) + sorted(glob.glob('assets/emotes/*.png'))):
    im = Image.open(f).convert('RGBA')
    I.paste(im, ((i % 20) * 18 + 1, (i // 20) * 18 + 1), im)
I.resize((1440, 432), 0).save('tools/out/ikoner.png')
