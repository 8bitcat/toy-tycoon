# -*- coding: utf-8 -*-
"""Översikt b-icons.png (x4): ikoner och emotes på ljus och mörk botten."""
import os
from PIL import Image, ImageDraw
from lib import ASSETS, rgba
import icons as IC


def build():
    icons, emotes = IC.build()
    S, cols = 4, 12
    names = [('icons', n) for n in IC.ORDER] + [('emotes', n) for n in sorted(emotes)]
    cw, ch = 16 * S + 44, 16 * S + 26
    rows = (len(names) + cols - 1) // cols
    W, H = cols * cw + 16, rows * ch + 16
    im = Image.new('RGBA', (W, H * 2), rgba('#efe8d8'))
    d = ImageDraw.Draw(im)
    d.rectangle([0, H, W, H * 2], fill=rgba('#2c4a8a'))
    for k, (bg, ink) in enumerate((('#efe8d8', '#2b1d2e'), ('#2c4a8a', '#fbf7ef'))):
        for i, (folder, n) in enumerate(names):
            x, y = 16 + (i % cols) * cw, 8 + (i // cols) * ch + k * H
            t = Image.open(os.path.join(ASSETS, folder, n + '.png')).convert('RGBA')
            t = t.resize((t.width * S, t.height * S), Image.NEAREST)
            im.alpha_composite(t, (x + (64 - t.width) // 2, y + (64 - t.height) // 2))
            d.text((x - 4, y + 66), n[:16], fill=rgba(ink))
    im.convert('RGB').save(os.path.join(ASSETS, '_preview', 'b-icons.png'))


if __name__ == '__main__':
    build()
    print('ok')
