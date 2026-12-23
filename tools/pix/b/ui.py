# -*- coding: utf-8 -*-
"""Menyer i leksakslåde-stil, logon och appikonen. Kör: python ui.py"""
import math
import os
from PIL import Image
from lib import ASSETS, Cv, OUT, box, ell, from_art, rgba

UI = os.path.join(ASSETS, 'ui')
W = '#fbf7ef'

# (blänk, mellan, skugga, djup)
BR = {
    'yellow': ('#fff3a8', '#ffd95c', '#f2b33d', '#d98a2e'),
    'green': ('#b8e07a', '#6cc05a', '#3e8f4a', '#2a6142'),
    'red': ('#ee7b3a', '#d9493d', '#a8323a', '#7a2434'),
    'blue': ('#a6d8f0', '#5fa8e0', '#3b6fc2', '#2c4a8a'),
    'orange': ('#ffd95c', '#ee7b3a', '#d9493d', '#a8323a'),
    'purple': ('#f9c8dc', '#c77ab8', '#8d5ba8', '#6a4285'),
    'teal': ('#b8f0e4', '#7fd8c8', '#3aa89a', '#2b7d78'),
}


def frame(w, h, cut=1):
    """Kontur runt en rundad ruta; returnerar (duk, inre punkter)."""
    c = Cv(w, h)
    inner = box(1, 1, w - 2, h - 2)
    for x in range(w):
        for y in range(h):
            edge = x in (0, w - 1) or y in (0, h - 1)
            corner = (min(x, w - 1 - x) + min(y, h - 1 - y)) < cut
            if corner:
                inner.discard((x, y))
                continue
            if edge:
                c.set(x, y, OUT)
    return c, inner


# ---------------------------------------------------------------- paneler
def panel_box():
    """Varmt papper med ljus överkant, läpp i trä nedtill och små mässingshörn."""
    INK, K, k, e, E, ln = '#5a3424', '#fbedcc', '#fff8e4', '#e6cfa0', '#c08a50', '#f0dcb0'
    c, inner = frame(24, 24)
    for x in range(24):
        for y in range(24):
            if c.get(x, y):
                c.set(x, y, INK)
    for (x, y) in inner:
        c.set(x, y, K)
    c.hl(1, 22, 1, k)
    c.vl(1, 1, 20, k)
    c.vl(22, 2, 20, e)
    c.hl(1, 22, 20, e)
    c.hl(1, 22, 21, E)
    c.hl(1, 22, 22, '#9a6638')
    c.hl(6, 17, 3, ln)
    c.hl(6, 17, 18, ln)
    c.vl(3, 6, 15, ln)
    c.vl(20, 6, 15, ln)
    for fx in (0, 1):                 # mässingshörn
        for fy in (0, 1):
            for x, y, q in ((1, 1, '#ffe89a'), (2, 1, '#f6d050'), (3, 1, '#f6d050'), (4, 1, '#d8a030'), (1, 2, '#f6d050'),
                            (1, 3, '#f6d050'), (1, 4, '#d8a030'), (2, 2, '#f6d050'), (3, 2, '#d8a030'), (2, 3, '#d8a030')):
                c.set(23 - x if fx else x, 21 - y if fy else y, q)
    return c


def panel_dark():
    """Nattblå skylt med guldlist och stjärnor i hörnen."""
    B, b, dk, g, gd = '#34457c', '#4c62a2', '#283562', '#e0ac48', '#a87434'
    c, inner = frame(24, 24, 2)
    for x in range(24):
        for y in range(24):
            if c.get(x, y):
                c.set(x, y, '#262244')
    for (x, y) in inner:
        d = min(x, y, 23 - x, 23 - y)
        c.set(x, y, (b if y < 12 and (y == 1 or x == 1) else dk) if d == 1 else (g if (y == 3 or x == 3) else gd) if d == 3 else B)
    for (cx, cy) in ((3, 3), (20, 3), (3, 20), (20, 20)):
        c.rect(cx - 1, cy - 1, cx + 1, cy + 1, B)
        c.pts([(cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)], '#f6d050')
        c.set(cx, cy, '#fff8e4')
    return c


def panel_note():
    Y, y_, a, r = '#ffd95c', '#fff3a8', '#f2b33d', '#d9493d'
    c = Cv(24, 24)
    pts = set()
    for x in range(24):
        for y in range(24):
            cutl = (x + y < 4) or (x + (23 - y) < 4)
            cutr = ((23 - x) + y < 1) or ((23 - x) + (23 - y) < 1)
            if not cutl and not cutr:
                pts.add((x, y))
    for (x, y) in pts:
        edge = any(q not in pts for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
        c.set(x, y, OUT if edge else Y)
    for (x, y) in pts:
        if c.get(x, y) == Y:
            if c.get(x, y - 1) == OUT or c.get(x - 1, y) == OUT:
                c.set(x, y, y_)
    for (x, y) in pts:
        if c.get(x, y) in (Y, y_) and (c.get(x, y + 1) == OUT or c.get(x + 1, y) == OUT):
            c.set(x, y, a)
    # hål med förstärkningsring
    c.rect(4, 4, 7, 7, W)
    c.pts([(4, 4), (7, 4), (4, 7), (7, 7)], Y)
    c.rect(5, 5, 6, 6, OUT)
    c.hl(18, 21, 20, r)
    c.set(21, 19, r)
    return c


# ---------------------------------------------------------------- knappar
def button(col, down=False):
    H, L, D, S = BR[col]
    c = Cv(24, 16)
    oy = 2 if down else 0
    top, bot = 3 + oy, 15
    # kloss
    for y in range(top, bot + 1):
        for x in range(24):
            corner = (x in (0, 23)) and (y in (top, bot))
            if corner:
                continue
            edge = x in (0, 23) or y in (top, bot)
            c.set(x, y, OUT if edge else L)
    side = 0 if down else 2
    c.hl(1, 22, top + 1, L if down else H)
    c.vl(1, top + 2, bot - 2 - side, L if down else H)
    c.vl(22, top + 2, bot - 1, D)
    c.hl(2, 22, bot - 1 - side, D)
    if not down:
        c.hl(1, 22, bot - 2, D)
        c.hl(1, 22, bot - 1, S)
        c.hl(2, 21, bot - 3, D)
        c.rect(2, top + 2, 4, top + 2, W)
        c.set(2, top + 3, W)
        c.hl(18, 20, top + 2, H)
    else:
        c.hl(1, 22, top + 1, D)
        c.hl(2, 21, top + 2, L)
    # knoppar
    for a in (2, 17):
        c.hl(a, a + 4, oy, OUT)
        c.vl(a - 1, oy + 1, oy + 2, OUT)
        c.vl(a + 5, oy + 1, oy + 2, OUT)
        c.hl(a, a + 4, oy + 1, H)
        c.hl(a, a + 4, oy + 2, L)
        c.set(a + 4, oy + 1, L)
        c.set(a + 4, oy + 2, D)
        c.set(a, oy + 1, W if not down else H)
    return c


def tab(on=False):
    c = Cv(24, 16)
    K, k, e = ('#f4e3bd', '#fbf0d6', '#d9a066') if on else ('#d9a066', '#e8b878', '#b87a45')
    top = 0 if on else 2
    pts = set()
    for x in range(24):
        for y in range(top, 16):
            if x + (y - top) < 3 or (23 - x) + (y - top) < 3:
                continue
            pts.add((x, y))
    for (x, y) in pts:
        nb = ((x + 1, y), (x - 1, y), (x, y - 1)) if on else ((x + 1, y), (x - 1, y), (x, y - 1), (x, y + 1))
        edge = any(q not in pts and not (on and q[1] > 15) for q in nb)
        c.set(x, y, OUT if edge else K)
    for (x, y) in pts:
        if c.get(x, y) == K and (c.get(x, y - 1) == OUT or c.get(x - 1, y) == OUT):
            c.set(x, y, k)
    for (x, y) in pts:
        if c.get(x, y) == K and c.get(x + 1, y) == OUT:
            c.set(x, y, e)
    if on:
        c.hl(3, 20, 1, '#d9493d')
        c.hl(2, 21, 2, '#d9493d')
        c.hl(2, 21, 3, '#a8323a')
        hy = 6
    else:
        c.hl(1, 22, 14, e)
        hy = 6
    # hål med ring (prislapp) och en bit snöre
    c.rect(3, hy, 6, hy + 3, W)
    c.pts([(3, hy), (6, hy), (3, hy + 3), (6, hy + 3)], K)
    c.rect(4, hy + 1, 5, hy + 2, OUT)
    return c


BUBBLE = """
..oooooooooooo..
.owwwwwwwwwwwwo.
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwwo
owwwwwwwwwwwwwWo
owwwwwwwwwwwwWWo
.oWWWWwwwwWWWWo.
..oooowwwWoooo..
.....owwWo......
......owo.......
.......o........
................
"""
BAR_BG = """
.oooooooooooooo.
oOOOOOOOOOOOOOOo
oDDDDDDDDDDDDDDo
oDDDDDDDDDDDDDDo
odddddddddddddDo
.oooooooooooooo.
"""
BAR_FILL = """
................
llllllllllllllll
eeeeeeeeeeeeeeee
eeeeeeeeeeeeeeee
EEEEEEEEEEEEEEEE
................
"""


def cursor_tile():
    c = Cv(24, 24)
    Y, y_, a = '#ffd95c', '#fff3a8', '#f2b33d'
    for fx in (0, 1):
        for fy in (0, 1):
            def P(x, y, col):
                c.set(23 - x if fx else x, 23 - y if fy else y, col)
            for i in range(0, 9):
                for t in range(0, 4):
                    o = OUT if (t in (0, 3) or i == 8) else Y
                    P(i, t, o)
                    P(t, i, o)
            for i in range(1, 8):
                P(i, 1, y_ if not fy else Y)
                P(i, 2, Y if not fy else a)
                P(1, i, y_ if not fx else Y)
                P(2, i, Y if not fx else a)
            P(1, 1, y_)
            P(2, 2, Y)
            P(3, 3, OUT)
    return c


# ---------------------------------------------------------------- logo
GLY = {
    'T': ['##########', '##########', '##########', '...####...', '...####...', '...####...', '...####...', '...####...',
          '...####...', '...####...'],
    'O': ['.########.', '##########', '##########', '###....###', '###....###', '###....###', '###....###', '##########',
          '##########', '.########.'],
    'Y': ['###....###', '###....###', '###....###', '.###..###.', '..######..', '...####...', '...####...', '...####...',
          '...####...', '...####...'],
    'C': ['.########.', '##########', '##########', '###....###', '###.......', '###.......', '###....###', '##########',
          '##########', '.########.'],
    'N': ['###....###', '####...###', '#####..###', '######.###', '###.######', '###..#####', '###...####', '###....###',
          '###....###', '###....###'],
}
TEDDY = """
.33........33.
3113......3113
31133333333113
.333333333333.
.322333333333.
.33o333333o33.
.33o333333o33.
.3P3311113P33.
.33311oo11334.
..3311RR1134..
...33333344...
....rrRRrr....
..333rRRr334..
.33331111334..
333311111133 4
33.31111113.34
...31111114...
.4433111133 44
.443333333344.
4114......4114
.44........44.
"""
HORSE = """
................44....
...............4333...
.............4433o33..
............44333333w.
...........443333333..
...........4433333....
..5...rrrrr.33333.....
.55.33rYYYr3333.......
.5.333rrrrr3333.......
.5.333333333333.......
...333333333334.......
...334.....334........
...33.......33........
...33.......33........
a..33.......33.....a..
aa.34.......34....aa..
.aaYYYYYYYYYYYYYYaa...
..aaaaaaaaaaaaaaaa....
"""


def glyph(ch, col, cell=2, studs=True):
    H, L, D, S = BR[col]
    g = GLY[ch]
    w, h = 10 * cell, 10 * cell
    m = set()
    for j, row in enumerate(g):
        for i, q in enumerate(row):
            if q == '#':
                m |= box(i * cell, j * cell, i * cell + cell - 1, j * cell + cell - 1)
    c = Cv(w + 2, h + 8)
    ox, oy = 1, 4
    for (x, y) in m:      # djup
        for k in (1, 2):
            c.set(ox + x, oy + y + k, S)
    for (x, y) in m:
        col_ = L
        if (x, y - 1) not in m or (x - 1, y) not in m:
            col_ = H
        if (x + 1, y) not in m or (x, y + 1) not in m:
            col_ = D
        c.set(ox + x, oy + y, col_)
    for (x, y) in m:      # blänk
        if (x - 1, y) in m and (x, y - 1) in m and ((x - 2, y) not in m or (x, y - 2) not in m) and (x + y) % 9 < 3:
            pass
    if studs:
        xs = sorted(x for (x, y) in m if y == 0)
        runs = []
        for x in xs:
            if runs and x == runs[-1][1] + 1:
                runs[-1][1] = x
            else:
                runs.append([x, x])
        for a, b in runs:
            n = max(1, (b - a + 1) // 7)
            span = (b - a + 1)
            for k in range(n):
                sx = a + int((k + 0.5) * span / n) - 2
                c.rect(ox + sx, oy - 2, ox + sx + 3, oy - 1, L)
                c.hl(ox + sx, ox + sx + 3, oy - 2, H)
                c.set(ox + sx + 3, oy - 1, D)
                c.set(ox + sx, oy - 2, W)
    c.outline()
    return c


def logo():
    c = Cv(180, 56)
    # rad 1: nalle  T O Y  gunghäst
    row1 = [('T', 'red'), ('O', 'yellow'), ('Y', 'blue')]
    row2 = [('T', 'green'), ('Y', 'orange'), ('C', 'blue'), ('O', 'red'), ('O', 'yellow'), ('N', 'purple')]
    lw = 22
    x = (180 - (3 * lw + 2 * 3)) // 2
    for i, (ch, col) in enumerate(row1):
        c.blit(glyph(ch, col), x + i * (lw + 3), 0 + (1 if i == 1 else 0))
    x2 = (180 - (6 * lw + 5 * 2)) // 2
    for i, (ch, col) in enumerate(row2):
        c.blit(glyph(ch, col), x2 + i * (lw + 2), 27 + (1 if i % 2 else 0))
    t = from_art([r for r in TEDDY.strip('\n').split('\n')])
    c.blit(t, x - 22, 3)
    hs = from_art([r for r in HORSE.strip('\n').split('\n')])
    c.blit(hs, x + 3 * lw + 12, 5)
    # små stjärnor
    for (sx, sy, col) in ((12, 8, '#ffd95c'), (166, 6, '#ffd95c'), (24, 20, '#f29bb5'), (158, 24, '#7fd8c8')):
        s = Cv(5, 5)
        s.pts([(2, 0), (2, 4), (0, 2), (4, 2), (1, 2), (3, 2), (2, 1), (2, 3)], col)
        s.set(2, 2, W)
        c.blit(s, sx, sy)
    return c


# ---------------------------------------------------------------- appikon
def shaded(c, pts, L, D, H, off=2):
    for (x, y) in pts:
        col = L
        if (x + off, y + off) not in pts:
            col = D
        elif (x - off, y - off) not in pts:
            col = H
        c.set(x, y, col)


def fin(cv):
    """Lagret genom efterarbetet (tools/pix/finish.py): färgad kontur och formljus."""
    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    from finish import finish
    im = finish(cv.image())
    px, o = im.load(), Cv(cv.w, cv.h)
    for y in range(cv.h):
        for x in range(cv.w):
            if px[x, y][3]:
                o.p[(x, y)] = '#%02x%02x%02x' % px[x, y][:3]
    return o


def appicon():
    S = 64
    c = Cv(S, S)
    # solnedgångshimmel med strålar bakom nallen
    for y in range(S):
        for x in range(S):
            ang = math.atan2(y - 38.5, x - 31.5)
            k = int(math.floor((ang + math.pi) / (math.pi / 10)))
            r = math.hypot(y - 38.5, x - 31.5)
            a, b = ('#ffe49a', '#ffd673') if r < 27 else ('#ffd07a', '#ffbe5e') if r < 38 else ('#f8b45c', '#f0a04c')
            c.set(x, y, a if k % 2 else b)
    # mark
    c.rect(0, 52, 63, 63, '#86c04a')
    c.hl(0, 63, 52, '#b8e07a')
    # fabrik
    f = Cv(S, S)
    f.rect(4, 30, 59, 54, '#d9493d')
    for k in range(4):                      # sågtandstak
        xa = 4 + k * 14
        for i in range(14):
            for y in range(30 - (13 - i) // 2 - 1, 30):
                f.set(xa + i, y, '#ee7b3a' if i < 11 else '#a8323a')
    f.rect(46, 24, 59, 54, '#a8323a')
    for xa in (7, 21, 35, 49):
        f.rect(xa, 34, xa + 7, 41, '#ffd95c')
        f.rect(xa, 34, xa + 7, 35, '#fff3a8')
        f.vl(xa + 4, 34, 41, '#f2b33d')
    # skorsten
    f.rect(8, 6, 17, 28, '#fbf7ef')
    for yy in (6, 7, 8, 14, 15, 16, 22, 23, 24):
        f.hl(8, 17, yy, '#d9493d')
    f.vl(16, 6, 28, '#c4bdb0')
    f.vl(17, 6, 28, '#948c80')
    for yy in (6, 7, 8, 14, 15, 16, 22, 23, 24):
        f.hl(16, 17, yy, '#a8323a')
    f.rect(7, 4, 18, 5, '#615a52')
    f.outline()
    c.blit(fin(f))
    # rökpuffar och stjärnor
    p = Cv(S, S)
    for (cx, cy, r) in ((20, 5, 3.2), (26, 8, 2.6), (15, 2, 2.2)):
        for q in ell(cx, cy, r, r):
            p.set(q[0], q[1], '#fbf7ef')
    p.outline()
    c.blit(fin(p))

    def star(cx, cy, big):
        s = Cv(S, S)
        if big:
            pts = [(0, -4), (0, -3), (-1, -2), (0, -2), (1, -2), (-4, -1), (-3, -1), (-2, -1), (-1, -1), (0, -1), (1, -1),
                   (2, -1), (3, -1), (4, -1), (-3, 0), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (3, 0), (-2, 1), (-1, 1),
                   (0, 1), (1, 1), (2, 1), (-2, 2), (-1, 2), (0, 2), (1, 2), (2, 2), (-3, 3), (-2, 3), (2, 3), (3, 3)]
        else:
            pts = [(0, -2), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (0, -1), (-1, 1), (0, 1), (1, 1), (-2, 2), (2, 2)]
        for dx, dy in pts:
            s.set(cx + dx, cy + dy, '#ffd95c')
        s.set(cx, cy - 1, '#fff3a8')
        s.set(cx - 1, cy, '#fff3a8')
        s.outline()
        c.blit(fin(s))
    star(36, 9, True)
    star(54, 13, True)
    # nallen
    Lc, Dc, Hc, T, Td = '#b87a45', '#8f5a32', '#d9a066', '#e8b878', '#d9a066'
    t = Cv(S, S)
    body = ell(31.5, 62, 17, 13)
    shaded(t, body, Lc, Dc, Hc)
    for q in ell(31.5, 63, 9.5, 9):
        t.set(q[0], q[1], T)
    arm_l = ell(14, 56, 5, 7)
    shaded(t, arm_l, Lc, Dc, Hc)
    t.outline()
    c.blit(fin(t))
    # skiftnyckel i höjd tass
    wv = Cv(S, S)
    for i in range(0, 16):
        x = 50 + i // 3
        y = 46 - i
        wv.rect(x, y, x + 2, y, '#aab4c0')
        wv.set(x, y, '#dfe6ee')
        wv.set(x + 2, y, '#6f7a88')
    head = ell(56.5, 28, 4.6, 4.6) - box(55, 22, 58, 26)
    for q in head:
        wv.set(q[0], q[1], '#aab4c0')
    for q in head:
        if (q[0] - 1, q[1] - 1) not in head:
            wv.set(q[0], q[1], '#dfe6ee')
        elif (q[0] + 1, q[1] + 1) not in head:
            wv.set(q[0], q[1], '#6f7a88')
    wv.outline()
    c.blit(fin(wv))
    a = Cv(S, S)
    arm_r = ell(50, 50, 5, 6.5)
    shaded(a, arm_r, Lc, Dc, Hc)
    for q in ell(50.5, 47, 2.6, 2.2):
        a.set(q[0], q[1], T)
    a.outline()
    c.blit(fin(a))
    h = Cv(S, S)
    ears = ell(18.5, 26.5, 6, 6) | ell(44.5, 26.5, 6, 6)
    shaded(h, ears, Lc, Dc, Hc)
    for q in ell(18.5, 26.5, 3, 3) | ell(44.5, 26.5, 3, 3):
        h.set(q[0], q[1], '#f29bb5')
    hd = ell(31.5, 37, 16, 13)
    shaded(h, hd, Lc, Dc, Hc)
    for q in ell(31.5, 42.5, 7.5, 5.5):
        h.set(q[0], q[1], T)
    for q in ell(31.5, 42.5, 7.5, 5.5):
        if (q[0] + 1, q[1] + 2) not in ell(31.5, 42.5, 7.5, 5.5):
            h.set(q[0], q[1], Td)
    for y in range(26, 33, 2):
        h.set(31, y, Dc)
        h.set(32, y + 1, Dc)
    for x, y in ((18, 33), (19, 34), (44, 33), (43, 34), (21, 46), (22, 47), (41, 46), (40, 47), (25, 28), (37, 28)):
        h.set(x, y, Hc)
    # ögon, nos, mun, kinder
    for ex in (23, 37):
        h.rect(ex, 33, ex + 2, 36, OUT)
        h.set(ex, 33, W)
        h.set(ex + 1, 33, W)
        h.set(ex, 34, W)
    h.rect(29, 39, 34, 40, OUT)
    h.hl(30, 33, 41, OUT)
    h.set(30, 39, '#615a52')
    h.vl(31, 42, 43, OUT)
    h.vl(32, 42, 43, OUT)
    h.pts([(28, 44), (29, 45), (30, 45), (33, 45), (34, 45), (35, 44)], OUT)
    h.rect(31, 44, 32, 46, '#d9493d')
    h.hl(31, 32, 44, OUT)
    for q in ell(20.5, 40.5, 2.4, 1.6) | ell(42.5, 40.5, 2.4, 1.6):
        h.set(q[0], q[1], '#f29bb5')
    h.outline()
    c.blit(fin(h))
    # rosett
    b = Cv(S, S)
    b.art(['rr....rr', 'rrr..rrR', 'rrrRRrrR', 'rrr..rRR', 'rR....RR'], 28, 50)
    b.rect(31, 51, 32, 53, '#ffd95c')
    b.outline()
    c.blit(fin(b))
    return c


def build():
    out = {}

    def put(name, cv, **kw):
        cv.save(os.path.join(UI, name + '.png'))
        out[name] = dict(file='ui/%s.png' % name, **kw) if kw else 'ui/%s.png' % name
    put('panel_box', panel_box(), slice=8)
    put('panel_dark', panel_dark(), slice=8)
    put('panel_note', panel_note(), slice=8)
    for col in ('yellow', 'green', 'red', 'blue'):
        put('btn_' + col, button(col), slice=8)
        put('btn_%s_down' % col, button(col, True), slice=8)
    put('tab', tab(False), slice=8)
    put('tab_on', tab(True), slice=8)
    R_ = lambda t: [r for r in t.strip('\n').split('\n')]
    put('bubble', Cv(16, 16).art(R_(BUBBLE)), slice=5)
    put('bar_bg', Cv(16, 6).art(R_(BAR_BG)), slice=2)
    put('bar_fill', Cv(16, 6).art(R_(BAR_FILL)))
    put('cursor_tile', cursor_tile())
    lg = logo()
    put('logo', lg, w=lg.w, h=lg.h)
    ai = appicon()
    assert len(ai.p) == 64 * 64
    im = ai.image().convert('RGB').resize((1024, 1024), Image.NEAREST)
    im.save(os.path.join(UI, 'appicon.png'))
    out['appicon'] = 'ui/appicon.png'
    return out


if __name__ == '__main__':
    print(len(build()), 'ui-filer')
