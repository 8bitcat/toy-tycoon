# -*- coding: utf-8 -*-
"""Översikt b-chars.png (x4) och b-walk.gif."""
import os
from PIL import Image, ImageDraw
from lib import ASSETS, rgba
import chars as CH

PREV = os.path.join(ASSETS, '_preview')
BG1, BG2, BGP, INK = rgba('#efe8d8'), rgba('#86a8a0'), rgba('#d8d0c0'), rgba('#2b1d2e')


def overview(scale=4, cols=7):
    names = CH.ORDER
    cw, chh = 96 * scale + 16, 108 * scale + 28
    rows = (len(names) + cols - 1) // cols
    im = Image.new('RGBA', (cols * cw + 16, rows * chh + 16), BGP)
    d = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        x, y = 16 + (i % cols) * cw, 8 + (i // cols) * chh
        d.text((x, y + 2), n, fill=INK)
        y += 18
        d.rectangle([x, y, x + 48 * scale - 1, y + 108 * scale - 1], fill=BG1)
        d.rectangle([x + 48 * scale, y, x + 96 * scale - 1, y + 108 * scale - 1], fill=BG2)
        sh = Image.open(os.path.join(ASSETS, 'chars', n + '.png')).resize((96 * scale, 108 * scale), Image.NEAREST)
        im.alpha_composite(sh, (x, y))
    im.convert('RGB').save(os.path.join(PREV, 'b-chars.png'))
    return im


def walk_gif(scale=5):
    names = ['boss', 'designer_01', 'researcher_01', 'builder_01', 'worker_02', 'tester_01', 'marketer_02', 'stock_01',
             'janitor', 'kid_02', 'kid_04', 'kid_03', 'kid_10', 'parent_03', 'buyer_01']
    sheets = [Image.open(os.path.join(ASSETS, 'chars', n + '.png')) for n in names]
    cyc = [1, 0, 2, 0]
    W, H = len(names) * 28 + 8, 4 * 40 + 8
    frames = []
    for t in range(4):
        fr = Image.new('RGBA', (W, H), rgba('#d9c9a3'))
        d = ImageDraw.Draw(fr)
        for yy in range(0, H, 12):
            d.line([(0, yy), (W, yy)], fill=rgba('#cdbb92'))
        for i, sh in enumerate(sheets):
            for r in range(4):
                row = r if r < 3 else 2
                cell = sh.crop((cyc[t] * 24, row * 36, cyc[t] * 24 + 24, row * 36 + 36))
                if r == 3:
                    cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
                x, y = 6 + i * 28, 4 + r * 40
                d.ellipse([x + 5, y + 33, x + 18, y + 37], fill=rgba('#b9a57c'))
                fr.alpha_composite(cell, (x, y))
        frames.append(fr.resize((W * scale, H * scale), Image.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=128))
    frames[0].save(os.path.join(PREV, 'b-walk.gif'), save_all=True, append_images=frames[1:], duration=170, loop=0)
    strip = Image.new('RGBA', (W * 4 * 2, H * 2))
    for t in range(4):
        strip.alpha_composite(frames[t].convert('RGBA').resize((W * 2, H * 2), Image.NEAREST), (t * W * 2, 0))
    return strip


if __name__ == '__main__':
    CH.build()
    overview()
    walk_gif()
    print('ok')
