# -*- coding: utf-8 -*-
"""Översiktsbilder (x4) till assets/_preview/."""
import os
from PIL import Image, ImageDraw
from pal import ASSETS, col

BG = (60, 52, 66, 255)
CELL = (150, 158, 148, 255)
PREV = os.path.join(ASSETS, '_preview')


def sheet(items, path, cell_w, cell_h, cols, scale=4, tile=None):
    """items: [(namn, PIL-bild eller lista av bilder)]"""
    rows = (len(items) + cols - 1) // cols
    pad, lab = 2, 4
    W = cols * (cell_w + pad) + pad
    H = rows * (cell_h + pad + lab) + pad
    im = Image.new('RGBA', (W, H), BG)
    for i, (name, img) in enumerate(items):
        cx = pad + (i % cols) * (cell_w + pad)
        cy = pad + (i // cols) * (cell_h + pad + lab)
        ImageDraw.Draw(im).rectangle([cx, cy, cx + cell_w - 1, cy + cell_h - 1], fill=CELL)
        imgs = img if isinstance(img, list) else [img]
        if tile:
            for ty in range(cell_h // 24):
                for tx in range(cell_w // 24):
                    im.alpha_composite(imgs[(tx * 2 + ty * 3 + (tx * ty)) % len(imgs)], (cx + tx * 24, cy + ty * 24))
        else:
            tw = sum(g.width for g in imgs) + 2 * (len(imgs) - 1)
            x = cx + (cell_w - tw) // 2
            for g in imgs:
                im.alpha_composite(g, (x, cy + cell_h - g.height - 1))
                x += g.width + 2
    im = im.resize((W * scale, H * scale), Image.NEAREST)
    d = ImageDraw.Draw(im)
    for i, (name, img) in enumerate(items):
        cx = pad + (i % cols) * (cell_w + pad)
        cy = pad + (i // cols) * (cell_h + pad + lab)
        d.text((cx * scale + 2, (cy + cell_h) * scale + 2), name, fill=(240, 236, 226, 255))
    os.makedirs(PREV, exist_ok=True)
    im.convert('RGB').save(path)
    return path
