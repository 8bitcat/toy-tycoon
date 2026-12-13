# -*- coding: utf-8 -*-
"""Toy Tycoon – grafiker A: palett och rithjälp (24 px per ruta)."""
import os
import random
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
TILE = 24

# --- grundpaletten ur GRAFIK-SPEC.md ---
K, K2 = '#2b1d2e', '#3d2a3f'
S1, S2, S3, S4, S5 = '#f6c9a3', '#e0a47c', '#b8774f', '#8a5236', '#5c3524'
H1, H2, H3, H4, H5, H6, H7 = '#2e2224', '#5a3a24', '#9a5c2e', '#d9a441', '#e8d07a', '#b8432f', '#3b3b52'
W1, W2, W3, W4, W5, W6 = '#fbf7ef', '#e6e0d4', '#c4bdb0', '#948c80', '#615a52', '#45403b'
T1, T2, T3, T4, T5 = '#e8b878', '#d9a066', '#b87a45', '#8f5a32', '#6b3f22'
Y1, Y2, Y3 = '#fff3a8', '#ffd95c', '#f2b33d'
OR, R1, R2 = '#ee7b3a', '#d9493d', '#a8323a'
P1, P2, P3, P4 = '#f9c8dc', '#f29bb5', '#c77ab8', '#8d5ba8'
B1, B2, B3, B4 = '#a6d8f0', '#5fa8e0', '#3b6fc2', '#2c4a8a'
G1, G2, G3, G4 = '#b8e07a', '#6cc05a', '#3e8f4a', '#2a6142'
C1, C2 = '#7fd8c8', '#3aa89a'
M1, M2, M3 = '#dfe6ee', '#aab4c0', '#6f7a88'
# --- enstaka extra toner ---
M4 = '#4a5260'      # mörk metall
GL1, GL2 = '#d6f0fa', '#8cc4e4'   # glas
T6 = '#4a2a18'      # mörkaste trä
T0 = '#f6d6a0'      # ljusaste trä (blänk)
TY = '#3a3438'      # däck, gummi
CB1, CB2, CB3 = '#e3b57f', '#c9935a', '#a8733f'   # kartong

WOOD = (T1, T2, T3, T4, T5)
DWOOD = (T3, T4, T5, T6, K)

_cc = {}


def col(c):
    if c is None or isinstance(c, tuple):
        return c
    v = _cc.get(c)
    if v is None:
        v = _cc[c] = (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255)
    return v


class S:
    """En liten duk med pixelverktyg. Alla rektanglar är inklusive (x0,y0,x1,y1)."""

    def __init__(s, w, h, wrap=False):
        s.w, s.h, s.wrap = w, h, wrap
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.px = s.im.load()

    def p(s, x, y, c):
        if s.wrap:
            x %= s.w
            y %= s.h
        if 0 <= x < s.w and 0 <= y < s.h:
            s.px[x, y] = col(c)

    def g(s, x, y):
        if 0 <= x < s.w and 0 <= y < s.h:
            return s.px[x, y]
        return (0, 0, 0, 0)

    def r(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.p(x, y, c)

    def hl(s, x0, x1, y, c):
        s.r(x0, y, x1, y, c)

    def vl(s, x, y0, y1, c):
        s.r(x, y0, x, y1, c)

    def ln(s, x0, y0, x1, y1, c):
        dx, dy = abs(x1 - x0), abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        e = dx - dy
        while True:
            s.p(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * e
            if e2 > -dy:
                e -= dy
                x0 += sx
            if e2 < dx:
                e += dx
                y0 += sy

    def el(s, x0, y0, x1, y1, c):
        ImageDraw.Draw(s.im).ellipse([x0, y0, x1, y1], fill=col(c))
        s.px = s.im.load()

    def pg(s, pts, c):
        ImageDraw.Draw(s.im).polygon(pts, fill=col(c))
        s.px = s.im.load()

    def box(s, x0, y0, x1, y1, f, hi=None, sh=None, rnd=False):
        """Fylld låda med ljus kant uppe/vänster och mörk nere/höger."""
        s.r(x0, y0, x1, y1, f)
        if hi:
            s.hl(x0, x1, y0, hi)
            s.vl(x0, y0, y1, hi)
        if sh:
            s.hl(x0, x1, y1, sh)
            s.vl(x1, y0, y1, sh)
        if rnd:
            for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
                s.cl(x, y)

    def fr(s, x0, y0, x1, y1, c):
        """Ram (bara kanten)."""
        s.hl(x0, x1, y0, c)
        s.hl(x0, x1, y1, c)
        s.vl(x0, y0, y1, c)
        s.vl(x1, y0, y1, c)

    def cl(s, x, y):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.px[x, y] = (0, 0, 0, 0)

    def clr(s, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.cl(x, y)

    def st(s, x, y, rows, m, ol=None):
        """Stämpla ascii-rader. m: tecken -> färg. ol: konturfärg runt stämpeln."""
        cells = set()
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in m:
                    cells.add((i, j))
        if ol:
            for (i, j) in cells:
                for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (i + di, j + dj) not in cells:
                        s.p(x + i + di, y + j + dj, ol)
        for (i, j) in cells:
            s.p(x + i, y + j, m[rows[j][i]])

    def outline(s, c=K):
        """Kontur runt allt som är ritat (4-grannar)."""
        c = col(c)
        todo = []
        for y in range(s.h):
            for x in range(s.w):
                if s.px[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if s.g(x + dx, y + dy)[3]:
                            todo.append((x, y))
                            break
        for x, y in todo:
            s.px[x, y] = c
        return s

    def paste(s, o, x, y):
        s.im.alpha_composite(o.im if isinstance(o, S) else o, (x, y))
        s.px = s.im.load()

    def fill(s, c):
        s.r(0, 0, s.w - 1, s.h - 1, c)

    def speck(s, rnd, n, cols, x0=0, y0=0, x1=None, y1=None):
        x1 = s.w - 1 if x1 is None else x1
        y1 = s.h - 1 if y1 is None else y1
        for _ in range(n):
            s.p(rnd.randint(x0, x1), rnd.randint(y0, y1), rnd.choice(cols))

    def save(s, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        # alfa ska vara 0 eller 255
        for y in range(s.h):
            for x in range(s.w):
                a = s.px[x, y][3]
                assert a in (0, 255), (path, x, y, a)
        s.im.save(path)


def rng(name):
    return random.Random('toy-' + name)


# ---------- små leksaker och prylar som återkommer (ger liv åt bänkarna) ----------

def teddy(s, x, y, a=T3, b=T1, ol=K):
    """Liten nalle 7x9."""
    s.st(x, y, ["a.....a",
                "aaaaaaa",
                "akaaaka",
                "aabkbaa",
                ".aaaaa.",
                "aaabaaa",
                "aabbbaa",
                ".aaaaa.",
                "aa...aa"], {'a': a, 'b': b, 'k': K}, ol)


def teddy_s(s, x, y, a=T3, b=T1, ol=K):
    """Mininalle 5x6."""
    s.st(x, y, ["a...a",
                "aaaaa",
                "akbka",
                ".aaa.",
                "aabaa",
                "a.a.a"], {'a': a, 'b': b, 'k': K}, ol)


def car(s, x, y, a=R1, w=B1, ol=K):
    """Leksaksbil 9x5, åt höger."""
    s.st(x, y, ["..aaaa...",
                ".awwawa..",
                "aaaaaaaay",
                "akkaaakka",
                ".kk...kk."], {'a': a, 'w': w, 'k': K, 'y': Y2}, ol)


def robot(s, x, y, a=M2, b=R1, ol=K):
    """Plåtrobot 5x8."""
    s.st(x, y, ["..y..",
                "aaaaa",
                "akaka",
                "aaaaa",
                ".bbb.",
                "abyba",
                ".bbb.",
                ".a.a."], {'a': a, 'b': b, 'k': K, 'y': Y2}, ol)


def duck(s, x, y, ol=K):
    s.st(x, y, [".yy...",
                ".ykoo.",
                "yyy...",
                "yyyyy.",
                ".yyy.."], {'y': Y2, 'o': OR, 'k': K}, ol)


def rocket(s, x, y, ol=K):
    s.st(x, y, ["..r..",
                ".rrr.",
                ".www.",
                ".wbw.",
                ".www.",
                "rwwwr",
                "r.y.r"], {'r': R1, 'w': W1, 'b': B2, 'y': Y2}, ol)


def doll(s, x, y, hair=H4, dress=P2, ol=K):
    s.st(x, y, [".hhh.",
                "hssshh",
                "hksk.h",
                ".sss.",
                "sdddss",
                ".ddd.",
                "ddddd",
                ".s.s."], {'h': hair, 's': S1, 'k': K, 'd': dress}, ol)


def ball(s, x, y, a=R1, b=W1, ol=K):
    s.st(x, y, [".aaa.",
                "ahaab",
                "aabba",
                "abbaa",
                ".aaa."], {'a': a, 'b': b, 'h': W1}, ol)


def block(s, x, y, c, hi, sh, sz=5, ol=K):
    """Träkloss med ljus och mörk sida."""
    if ol:
        s.r(x - 1, y - 1, x + sz, y + sz, ol)
    s.box(x, y, x + sz - 1, y + sz - 1, c, hi, sh)


def carton(s, x0, y0, x1, y1, tape=True, label=None, ol=K):
    """Kartong sedd snett framifrån: lock upptill, framsida nedtill."""
    if ol:
        s.r(x0 - 1, y0 - 1, x1 + 1, y1 + 1, ol)
    s.r(x0, y0, x1, y1, CB2)
    s.r(x0, y0, x1, y0 + 2, CB1)
    s.hl(x0, x1, y0 + 3, CB3)
    s.vl(x1, y0 + 3, y1, CB3)
    s.hl(x0, x1, y1, CB3)
    if tape:
        mx = (x0 + x1) // 2
        s.vl(mx, y0, y0 + 5, W2)
        s.vl(mx + 1, y0, y0 + 5, W3)
    if label:
        s.r(x0 + 2, y1 - 4, x0 + 5, y1 - 2, label)


def paper(s, x0, y0, x1, y1, ink=B3, bg=W1, n=None):
    s.r(x0, y0, x1, y1, bg)
    s.hl(x0, x1, y1, W2 if bg == W1 else bg)
    for i, y in enumerate(range(y0 + 1, y1, 2)):
        if n is not None and i >= n:
            break
        s.hl(x0 + 1, x1 - 1 - (i % 2), y, ink)


def mug(s, x, y, c=R1, ol=K):
    s.st(x, y, ["wwww.",
                "ccccc",
                "cccc.c",
                "cccc."], {'w': H2, 'c': c}, ol)
    s.p(x + 4, y + 1, c)


def flask(s, x, y, liq=G2, ol=K, lvl=3):
    """E-kolv 7x9."""
    rows = [".ggg.",
            "..g..",
            "..g..",
            ".ggg.",
            ".ggg.",
            "ggggg",
            "ggggg"]
    if ol:
        s.st(x, y, rows, {'g': GL1}, ol)
    s.st(x, y, rows, {'g': GL1})
    for j in range(7 - lvl, 7):
        for i, ch in enumerate(rows[j]):
            if ch == 'g':
                s.p(x + i, y + j, liq)
    s.p(x + 1, y + 4, W1)


def monitor(s, x0, y0, x1, y1, scr=B4, body=W2, sh=W3, ol=K):
    if ol:
        s.r(x0 - 1, y0 - 1, x1 + 1, y1 + 1, ol)
    s.box(x0, y0, x1, y1, body, W1, sh)
    s.r(x0 + 2, y0 + 2, x1 - 2, y1 - 2, scr)
    s.fr(x0 + 1, y0 + 1, x1 - 1, y1 - 1, K2)


def desk_front(s, x0, y0, x1, y1, tone=WOOD, drawers=2, knob=Y2):
    """Framsida med lådor."""
    s.r(x0, y0, x1, y1, tone[1])
    s.hl(x0, x1, y0, tone[3])
    s.vl(x0, y0, y1, tone[2])
    s.vl(x1, y0, y1, tone[2])
    if drawers:
        w = (x1 - x0 - 1) // drawers
        for i in range(drawers):
            a = x0 + 2 + i * w
            b = a + w - 3
            s.fr(a, y0 + 2, b, y1 - 2, tone[3])
            s.r(a + 1, y0 + 3, b - 1, y1 - 3, tone[2])
            s.hl(a + 1, b - 1, y0 + 3, tone[1])
            mx = (a + b) // 2
            s.r(mx - 1, (y0 + y1) // 2, mx + 1, (y0 + y1) // 2, knob)


def desk_top(s, x0, y0, x1, y1, tone=WOOD):
    s.r(x0, y0, x1, y1, tone[0])
    s.hl(x0 + 1, x1 - 1, y0, T0 if tone is WOOD else tone[0])
    s.hl(x0, x1, y1, tone[2])
    s.vl(x1, y0, y1, tone[1])


def thick(s, x0, y0, x1, y1, c, w=3):
    """Tjock linje (w x w-fyrkanter längs linjen)."""
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        x = round(x0 + (x1 - x0) * i / n)
        y = round(y0 + (y1 - y0) * i / n)
        s.r(x, y, x + w - 1, y + w - 1, c)


def wheel(s, cx, cy, r, tire=TY, hub=M1, hub2=M3):
    s.el(cx - r, cy - r, cx + r, cy + r, tire)
    h = max(1, r - 2)
    s.el(cx - h, cy - h, cx + h, cy + h, hub2)
    if h > 1:
        s.el(cx - h + 1, cy - h + 1, cx + h - 1, cy + h - 1, hub)
    s.p(cx, cy, hub2)
