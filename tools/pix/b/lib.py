# -*- coding: utf-8 -*-
"""Gemensamma hjälpmedel för grafiker B (figurer, ikoner, emotes, menyer) – Toy Tycoon."""
import os
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
OUT = '#2b1d2e'
OUT2 = '#3d2a3f'

# Bokstav -> färg (grundpaletten i GRAFIK-SPEC.md)
LET = {
    'o': '#2b1d2e', 'O': '#3d2a3f',
    'w': '#fbf7ef', 'W': '#e6e0d4', 'g': '#c4bdb0', 'G': '#948c80', 'd': '#615a52', 'D': '#45403b',
    'y': '#fff3a8', 'Y': '#ffd95c', 'a': '#f2b33d',
    'n': '#ee7b3a', 'r': '#d9493d', 'R': '#a8323a',
    'p': '#f9c8dc', 'P': '#f29bb5', 'v': '#c77ab8', 'V': '#8d5ba8',
    'c': '#a6d8f0', 'b': '#5fa8e0', 'B': '#3b6fc2', 'N': '#2c4a8a',
    'l': '#b8e07a', 'e': '#6cc05a', 'E': '#3e8f4a', 'F': '#2a6142',
    't': '#7fd8c8', 'T': '#3aa89a',
    'm': '#dfe6ee', 'M': '#aab4c0', 'k': '#6f7a88',
    's': '#f6c9a3', 'S': '#e0a47c', 'h': '#b8774f', 'H': '#8a5236', 'j': '#5c3524',
    '1': '#e8b878', '2': '#d9a066', '3': '#b87a45', '4': '#8f5a32', '5': '#6b3f22',
}

# Klädfärger: (ljus/mellan, skugga)
RAMP = {
    'red': ('#d9493d', '#a8323a'), 'orange': ('#ee7b3a', '#d9493d'), 'yellow': ('#ffd95c', '#f2b33d'),
    'cream': ('#fff3a8', '#ffd95c'), 'amber': ('#f2b33d', '#ee7b3a'),
    'green': ('#6cc05a', '#3e8f4a'), 'dgreen': ('#3e8f4a', '#2a6142'), 'lime': ('#b8e07a', '#6cc05a'),
    'blue': ('#5fa8e0', '#3b6fc2'), 'dblue': ('#3b6fc2', '#2c4a8a'), 'navy': ('#2c4a8a', '#22366a'),
    'sky': ('#a6d8f0', '#5fa8e0'), 'pink': ('#f29bb5', '#c77ab8'), 'lpink': ('#f9c8dc', '#f29bb5'),
    'purple': ('#8d5ba8', '#6a4285'), 'lilac': ('#c77ab8', '#8d5ba8'),
    'teal': ('#3aa89a', '#2b7d78'), 'mint': ('#7fd8c8', '#3aa89a'),
    'white': ('#fbf7ef', '#e6e0d4'), 'lgrey': ('#e6e0d4', '#c4bdb0'), 'grey': ('#c4bdb0', '#948c80'),
    'mgrey': ('#948c80', '#615a52'), 'dgrey': ('#615a52', '#45403b'), 'black': ('#45403b', '#3d2a3f'),
    'brown': ('#b87a45', '#8f5a32'), 'dbrown': ('#8f5a32', '#6b3f22'), 'tan': ('#e8b878', '#d9a066'),
    'khaki': ('#d9a066', '#b87a45'), 'wine': ('#a8323a', '#7a2434'), 'steel': ('#aab4c0', '#6f7a88'),
}


def R(c):
    return RAMP[c] if isinstance(c, str) and c in RAMP else c


def rgba(c):
    c = c.lstrip('#')
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)


class Cv:
    """Liten pixelduk: {(x, y): '#rrggbb'}."""

    def __init__(s, w, h):
        s.w, s.h, s.p = w, h, {}

    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            if c is None:
                s.p.pop((x, y), None)
            else:
                s.p[(x, y)] = c

    def get(s, x, y):
        return s.p.get((x, y))

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.set(x, y, c)

    def hl(s, x0, x1, y, c):
        s.rect(x0, y, x1, y, c)

    def vl(s, x, y0, y1, c):
        s.rect(x, y0, x, y1, c)

    def pts(s, pts, c):
        for x, y in pts:
            s.set(x, y, c)

    def outline(s, c=OUT, diag=False):
        nb = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        if diag:
            nb += [(1, 1), (-1, 1), (1, -1), (-1, -1)]
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if (x, y) not in s.p:
                    for dx, dy in nb:
                        if (x + dx, y + dy) in s.p:
                            add.append((x, y))
                            break
        for q in add:
            s.p[q] = c
        return s

    def art(s, rows, ox=0, oy=0, pal=None, flip=False):
        pal = pal or LET
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, ch in enumerate(row):
                if ch in ('.', ' '):
                    continue
                s.set(ox + i, oy + j, pal[ch] if ch in pal else LET[ch])
        return s

    def blit(s, o, ox=0, oy=0):
        for (x, y), c in o.p.items():
            s.set(x + ox, y + oy, c)
        return s

    def image(s, scale=1):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        px = im.load()
        for (x, y), c in s.p.items():
            px[x, y] = rgba(c)
        if scale != 1:
            im = im.resize((s.w * scale, s.h * scale), Image.NEAREST)
        return im

    def save(s, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        s.image().save(path)


def from_art(rows, pal=None, outline=True, size=None, pad=None):
    """ASCII -> Cv. Med outline läggs 1 px kontur runt och bilden centreras i size."""
    h = len(rows)
    w = max(len(r) for r in rows)
    c = Cv(w + 2, h + 2)
    c.art(rows, 1, 1, pal)
    if outline:
        c.outline()
    if size:
        o = Cv(size[0], size[1])
        ox = (size[0] - (w + 2)) // 2 if pad is None else pad[0]
        oy = (size[1] - (h + 2)) // 2 if pad is None else pad[1]
        o.blit(c, ox, oy)
        return o
    return c


def box(xa, ya, xb, yb):
    return {(x, y) for x in range(xa, xb + 1) for y in range(ya, yb + 1)}


def ell(cx, cy, rx, ry):
    s = set()
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0:
                s.add((x, y))
    return s
