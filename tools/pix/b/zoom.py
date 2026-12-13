# -*- coding: utf-8 -*-
"""Hjälp vid granskning: python zoom.py ut.png namn1 namn2 ... (x6, två bakgrunder)"""
import sys, os
from PIL import Image
from lib import ASSETS, rgba
out, names = sys.argv[1], sys.argv[2:]
S = 6
im = Image.new('RGBA', (len(names) * (96 * S + 8), 108 * S), rgba('#efe8d8'))
for i, n in enumerate(names):
    sh = Image.open(os.path.join(ASSETS, 'chars', n + '.png')).resize((96 * S, 108 * S), Image.NEAREST)
    im.alpha_composite(sh, (i * (96 * S + 8), 0))
im.save(out)
