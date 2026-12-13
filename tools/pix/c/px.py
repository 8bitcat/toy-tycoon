# -*- coding: utf-8 -*-
"""Litet pixelbibliotek for grafiker C (leksakerna). Masker = mangder av (x, y)."""
import os
from PIL import Image, ImageDraw

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
TOYS = os.path.join(ASSETS, 'toys')
PREVIEW = os.path.join(ASSETS, '_preview')


def hx(s):
    s = s.lstrip('#')
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


def R(a, b, c):
    return (hx(a), hx(b), hx(c))


OUT = hx('2b1d2e')
OUT2 = hx('3d2a3f')
# fargnycklar (spelet fargar om) - exakt dessa varden
MAIN = R('ff40ff', 'd000d0', '900090')
SEC = R('40ffff', '00c0c0', '008080')
SKIN = R('ffe0b0', 'e8b088', 'b07850')
HAIR = R('ffff40', 'd0d000', '909000')
KEYS = {'main': MAIN, 'sec': SEC, 'skin': SKIN, 'hair': HAIR}
# fasta fargramper ur grundpaletten
WHITE = R('fbf7ef', 'e6e0d4', 'c4bdb0')
GREY = R('c4bdb0', '948c80', '615a52')
DGREY = R('948c80', '615a52', '45403b')
BLACK = R('615a52', '45403b', '2e2224')
METAL = R('dfe6ee', 'aab4c0', '6f7a88')
WOOD = R('e8b878', 'd9a066', 'b87a45')
DWOOD = R('b87a45', '8f5a32', '6b3f22')
YEL = R('fff3a8', 'ffd95c', 'f2b33d')
ORANGE = R('f2b33d', 'ee7b3a', 'd9493d')
RED = R('ee7b3a', 'd9493d', 'a8323a')
PINK = R('f9c8dc', 'f29bb5', 'c77ab8')
PURP = R('c77ab8', '8d5ba8', '5c3a78')
BLUE = R('a6d8f0', '5fa8e0', '3b6fc2')
DBLUE = R('5fa8e0', '3b6fc2', '2c4a8a')
GRN = R('b8e07a', '6cc05a', '3e8f4a')
DGRN = R('6cc05a', '3e8f4a', '2a6142')
TEAL = R('7fd8c8', '3aa89a', '2a7a72')
GLASS = R('e4f4fb', 'a6d8f0', '5fa8e0')
W = hx('fbf7ef')


def flat(c):
    return (c, c, c)


# ---------- masker ----------
def ell(x0, y0, x1, y1):
    cx = (x0 + x1) / 2.0
    cy = (y0 + y1) / 2.0
    rx = (x1 - x0 + 1) / 2.0
    ry = (y1 - y0 + 1) / 2.0
    return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0}


def rect(x0, y0, x1, y1, r=0):
    m = set()
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            dx = min(x - x0, x1 - x)
            dy = min(y - y0, y1 - y)
            if dx + dy < r:
                continue
            m.add((x, y))
    return m


def poly(pts, size=96):
    im = Image.new('L', (size, size), 0)
    ImageDraw.Draw(im).polygon([(x + 16, y + 16) for x, y in pts], fill=255, outline=255)
    px = im.load()
    return {(x - 16, y - 16) for x in range(size) for y in range(size) if px[x, y]}


def line(x0, y0, x1, y1, w=1):
    pts = set()
    dx = abs(x1 - x0)
    dy = -abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx + dy
    x, y = x0, y0
    while True:
        lo = -((w - 1) // 2)
        for i in range(lo, lo + w):
            for j in range(lo, lo + w):
                pts.add((x + i, y + j))
        if x == x1 and y == y1:
            break
        e2 = 2 * err
        if e2 >= dy:
            err += dy
            x += sx
        if e2 <= dx:
            err += dx
            y += sy
    return pts


def pline(pts, w=1):
    m = set()
    for a, b in zip(pts, pts[1:]):
        m |= line(a[0], a[1], b[0], b[1], w)
    return m


def mir(m, cx=32):
    return {(2 * cx - x, y) for (x, y) in m}


def sym(m, cx=32):
    return set(m) | mir(m, cx)


def shift(m, dx, dy):
    return {(x + dx, y + dy) for (x, y) in m}


def band(m, y0, y1):
    return {(x, y) for (x, y) in m if y0 <= y <= y1}


def cols(m, x0, x1):
    return {(x, y) for (x, y) in m if x0 <= x <= x1}


# ---------- duk ----------
class Cv:
    def __init__(s, w=64, h=64):
        s.w = w
        s.h = h
        s.p = {}

    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.p[(x, y)] = c

    def px(s, pts, c):
        for (x, y) in pts:
            s.put(x, y, c)

    def pxs(s, pts, c, cx=32):
        """punkter + spegelbild runt cx"""
        for (x, y) in pts:
            s.put(x, y, c)
            s.put(2 * cx - x, y, c)

    def fill(s, mask, c):
        for (x, y) in mask:
            s.put(x, y, c)

    def erase(s, mask):
        for p in mask:
            s.p.pop(p, None)

    def shape(s, mask, ramp, ol=OUT, t=None):
        mask = set(mask)
        if not mask:
            return mask
        if isinstance(ramp[0], int):
            ramp = (ramp, ramp, ramp)
        if ol is not None:
            for (x, y) in mask:
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if n not in mask:
                        s.put(n[0], n[1], ol)
        xs = [p[0] for p in mask]
        ys = [p[1] for p in mask]
        if t is None:
            t = 2 if min(max(xs) - min(xs), max(ys) - min(ys)) >= 11 else 1
        for (x, y) in mask:
            lit = any((x - k, y) not in mask or (x, y - k) not in mask for k in range(1, t + 1))
            drk = any((x + k, y) not in mask or (x, y + k) not in mask for k in range(1, t + 1))
            c = ramp[1] if lit == drk else (ramp[0] if lit else ramp[2])
            s.put(x, y, c)
        return mask

    def part(s, mask, within, ramp, t=1):
        """skuggad delyta inuti en form, utan kontur"""
        return s.shape(set(mask) & set(within), ramp, ol=None, t=t)

    def outline(s, c=OUT):
        add = []
        for (x, y) in list(s.p.keys()):
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n not in s.p:
                    add.append(n)
        for n in add:
            s.put(n[0], n[1], c)

    def paste(s, o, dx=0, dy=0):
        for (x, y), c in o.p.items():
            s.put(x + dx, y + dy, c)

    def recolor(s, mp):
        o = Cv(s.w, s.h)
        o.p = {k: mp.get(v, v) for k, v in s.p.items()}
        return o

    def bbox(s):
        xs = [p[0] for p in s.p]
        ys = [p[1] for p in s.p]
        return (min(xs), min(ys), max(xs), max(ys))

    def image(s):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        px = im.load()
        for (x, y), c in s.p.items():
            px[x, y] = (c[0], c[1], c[2], 255)
        return im

    def save(s, name):
        os.makedirs(TOYS, exist_ok=True)
        s.image().save(os.path.join(TOYS, name + '.png'))


def keymap(main=None, sec=None, skin=None, hair=None):
    mp = {}
    for key, val in (('main', main), ('sec', sec), ('skin', skin), ('hair', hair)):
        if val:
            for a, b in zip(KEYS[key], val):
                mp[a] = b
    return mp


def sheet(items, fname, cols_n=6, scale=4, bg=(214, 222, 232), cell=64, label=True):
    """items: lista av (namn, Cv eller Image)"""
    os.makedirs(PREVIEW, exist_ok=True)
    rows = (len(items) + cols_n - 1) // cols_n
    lab = 12 if label else 0
    cw = cell * scale + 8
    chh = cell * scale + 8 + lab
    im = Image.new('RGB', (cols_n * cw, rows * chh), bg)
    d = ImageDraw.Draw(im)
    for i, (name, cv) in enumerate(items):
        ox = (i % cols_n) * cw + 4
        oy = (i // cols_n) * chh + 4
        d.rectangle([ox, oy, ox + cell * scale - 1, oy + cell * scale - 1], fill=(236, 240, 246))
        # marklinje
        d.line([ox, oy + 63 * scale, ox + cell * scale - 1, oy + 63 * scale], fill=(200, 206, 216))
        src = cv.image() if isinstance(cv, Cv) else cv
        if src.size != (cell, cell):
            t = Image.new('RGBA', (cell, cell), (0, 0, 0, 0))
            t.paste(src, ((cell - src.size[0]) // 2, (cell - src.size[1]) // 2))
            src = t
        big = src.resize((cell * scale, cell * scale), Image.NEAREST)
        im.paste(big, (ox, oy), big)
        if label:
            d.text((ox + 2, oy + cell * scale), name, fill=(40, 30, 50))
    im.save(os.path.join(PREVIEW, fname))
