# -*- coding: utf-8 -*-
"""Förstora valda föremål x8 för granskning: python zoom.py ut.png key1 key2 ..."""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import ASSETS
out, keys = sys.argv[1], sys.argv[2:]
ims = [Image.open(os.path.join(ASSETS, 'objects', k + '.png')).convert('RGBA') for k in keys]
W = sum(i.width for i in ims) + 4 * (len(ims) + 1)
H = max(i.height for i in ims) + 8
c = Image.new('RGBA', (W, H), (150, 158, 148, 255))
x = 4
for i in ims:
    c.alpha_composite(i, (x, H - 4 - i.height)); x += i.width + 4
c.resize((W * 8, H * 8), Image.NEAREST).convert('RGB').save(out)
