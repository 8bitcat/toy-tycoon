# -*- coding: utf-8 -*-
"""Golv 24x24, sömlösa. Varje funktion tar varianten ('a', 'b', 'c')."""
from pal import *

FLOORS = {}


def floor(name, variants='ab'):
    def deco(fn):
        for v in variants:
            FLOORS[name + '_' + v] = (fn, v)
        return fn
    return deco


def T(name):
    return S(24, 24, wrap=True), rng(name)


@floor('corridor')
def corridor(v):
    s, r = T('corridor' + v)
    s.fill('#efe8d8')
    s.speck(r, 70, ['#e7dfcd', '#f5f0e4', '#eae2d1'])
    # små färgprickar i linoleumet
    for c in [P2, C1, Y2, B2, OR, G2, P3] + ([C2, Y3] if v == 'b' else [B1]):
        x, y = r.randint(0, 23), r.randint(0, 23)
        s.p(x, y, c)
        if r.random() < .35:
            s.p(x + 1, y, c)
    s.speck(r, 6, ['#dcd3c0'])
    # svag blänkrand
    for i in range(5):
        s.p(3 + i, (8 if v == 'a' else 15) - i, '#f9f5ec')
    return s


@floor('lobby')
def lobby(v):
    s, r = T('lobby' + v)
    cream = ('#f7edd9', '#fffaf0', '#e6d6bb', '#ecdfc6')
    terra = ('#dd8a5e', '#eda07a', '#b86a45', '#cf7a50')
    for qy in range(2):
        for qx in range(2):
            f, hi, sh, vein = cream if (qx + qy) % 2 == 0 else terra
            x0, y0 = qx * 12, qy * 12
            s.r(x0, y0, x0 + 11, y0 + 11, f)
            # marmorådror
            for _ in range(2):
                x, y = x0 + r.randint(1, 8), y0 + r.randint(1, 8)
                for i in range(r.randint(3, 6)):
                    s.p(min(x0 + 10, x + i), min(y0 + 10, y + (i + r.randint(0, 1)) // 2), vein)
            s.speck(r, 3, [hi], x0 + 1, y0 + 1, x0 + 10, y0 + 10)
            s.hl(x0, x0 + 11, y0, hi)
            s.vl(x0, y0, y0 + 11, hi)
            s.hl(x0, x0 + 11, y0 + 11, sh)
            s.vl(x0 + 11, y0, y0 + 11, sh)
    # liten mässingsruta i mitten på b
    if v == 'b':
        s.r(11, 11, 12, 12, Y3)
        s.p(11, 11, Y1)
    return s


@floor('wood_light')
def wood_light(v):
    s, r = T('wood' + v)
    tones = ['#ecc084', '#e6b676', '#efc78e', '#e2ae6c']
    for row in range(4):
        y0 = row * 6
        off = (0 if row % 2 == 0 else 12) + (6 if v == 'b' else 0)
        for k in range(2):
            x0 = off + k * 12
            f = tones[(row * 2 + k + (1 if v == 'b' else 0)) % 4]
            s.r(x0, y0, x0 + 11, y0 + 5, f)
            for _ in range(3):
                x = x0 + r.randint(1, 7)
                s.hl(x, x + r.randint(2, 4), y0 + r.randint(1, 4), r.choice(['#f6d6a0', '#d9a468']))
            s.vl(x0, y0, y0 + 4, '#c98f55')
            s.p(x0 + 1, y0 + 1, '#b87a45')
            s.p(x0 + 11, y0 + 1, '#b87a45')
        s.hl(0, 23, y0 + 5, '#c98f55')
        s.hl(0, 23, y0, '#f4d29c')
    if v == 'b':   # en kvist
        s.r(16, 14, 17, 15, '#c98f55')
        s.p(16, 14, T3)
    return s


@floor('lab')
def lab(v):
    s, r = T('lab' + v)
    s.fill('#cfd6dc')
    s.speck(r, 60, ['#c6ced5', '#d8dee4', '#cad2d9'])
    # epoxiblänk
    for i in range(7):
        s.p(14 + i, 9 - i, '#e6ecf1')
        s.p(15 + i, 9 - i, '#dde4ea')
    s.speck(r, 4, [M2])
    if v == 'a':
        s.st(4, 15, [".cc.", "cccc", ".ccc"], {'c': '#b5dcd6'})
        s.p(5, 15, C1)
    else:
        s.st(13, 14, [".gg..", "ggggg", ".ggg."], {'g': '#c2dcae'})
        s.p(15, 15, G1)
        s.st(3, 5, ["pp", "pp"], {'p': '#dcc6dc'})
        s.p(8, 20, P2)
    return s


@floor('workshop')
def workshop(v):
    s, r = T('workshop' + v)
    tones = ['#c88e56', '#bd8249', '#cf965e']
    for row in range(2):
        y0 = row * 12
        f = tones[(row + (1 if v == 'b' else 0)) % 3]
        s.r(0, y0, 23, y0 + 11, f)
        for _ in range(7):
            x = r.randint(0, 20)
            s.hl(x, x + r.randint(3, 7), y0 + r.randint(1, 10), r.choice(['#b0763f', '#d6a26c', '#b87a45']))
        s.hl(0, 23, y0 + 11, T4)
        s.hl(0, 23, y0, '#dcaa74')
        jx = (5 if row == 0 else 17) + (6 if v == 'b' else 0)
        s.vl(jx, y0, y0 + 11, T4)
        s.p(jx - 2, y0 + 2, T5)
        s.p(jx - 2, y0 + 9, T5)
        s.p(jx + 2, y0 + 2, T5)
        s.p(jx + 2, y0 + 9, T5)
    # sågspån
    piles = [(18, 19)] if v == 'a' else [(4, 17), (15, 4)]
    for (x, y) in piles:
        for _ in range(6):
            s.p(x + r.randint(-3, 3), y + r.randint(-2, 2), r.choice([Y1, '#f4d9a0', T1]))
    s.speck(r, 3, ['#f4d9a0'])
    if v == 'b':   # en hyvelspån
        s.st(9, 10, ["yy.", "y.y", ".yy"], {'y': '#f4d9a0'})
    return s


@floor('playmat')
def playmat(v):
    s, r = T('playmat' + v)
    sets = {'r': ('#ec8274', '#f6a294', '#d96a5e'), 'y': ('#fbe08a', '#fff3b8', '#ecc45e'),
            'b': ('#8cc2ea', '#b4dcf6', '#6ca8d8'), 'g': ('#9ad482', '#bce8a4', '#7cbc68')}
    lay = [['r', 'y'], ['b', 'g']] if v == 'a' else [['g', 'b'], ['y', 'r']]
    for qy in range(2):
        for qx in range(2):
            f, hi, sh = sets[lay[qy][qx]]
            x0, y0 = qx * 12, qy * 12
            s.r(x0, y0, x0 + 11, y0 + 11, f)
            s.hl(x0, x0 + 11, y0, hi)
            s.vl(x0, y0, y0 + 11, hi)
            s.hl(x0, x0 + 11, y0 + 11, sh)
            s.vl(x0 + 11, y0, y0 + 11, sh)
            # skumstruktur
            for (xx, yy) in ((3, 3), (8, 3), (3, 8), (8, 8)):
                s.p(x0 + xx, y0 + yy, sh)
    # pusselflikar: en knopp in i grannen åt höger och nedåt
    for qy in range(2):
        for qx in range(2):
            f, hi, sh = sets[lay[qy][qx]]
            x0, y0 = qx * 12, qy * 12
            s.r(x0 + 11, y0 + 4, x0 + 13, y0 + 7, f)
            s.r(x0 + 12, y0 + 3, x0 + 13, y0 + 8, f)
            s.vl(x0 + 14, y0 + 4, y0 + 7, sh)
            s.hl(x0 + 12, x0 + 13, y0 + 3, hi)
            s.r(x0 + 4, y0 + 11, x0 + 7, y0 + 13, f)
            s.r(x0 + 3, y0 + 12, x0 + 8, y0 + 13, f)
            s.hl(x0 + 4, x0 + 7, y0 + 14, sh)
            s.vl(x0 + 3, y0 + 12, y0 + 13, hi)
    return s


def _concrete(s, r, base, tones, dark):
    s.fill(base)
    s.speck(r, 90, tones)
    s.speck(r, 8, [dark])


@floor('factory')
def factory(v):
    s, r = T('factory' + v)
    _concrete(s, r, '#bcb6aa', ['#b3ada1', '#c5c0b5', '#b8b2a6'], '#9d978c')
    # spricka och oljefläck
    if v == 'a':
        x, y = 4, 17
        for i in range(8):
            s.p(x + i, y + (i // 3) - (1 if i == 5 else 0), '#948c80')
        s.st(15, 6, [".oo.", "oooo", ".ooo"], {'o': '#a39d92'})
        s.p(16, 7, '#8f897f')
        s.p(20, 19, M3)   # tappad mutter
        s.p(21, 19, M2)
    else:
        # gul/svart varningslinje längs överkanten
        for y in range(0, 5):
            for x in range(24):
                s.p(x, y, Y2 if ((x + y) // 4) % 2 == 0 else '#3a3438')
        s.hl(0, 23, 0, Y1)
        for x in range(24):
            if ((x + 0) // 4) % 2:
                s.p(x, 0, '#4a4448')
        s.hl(0, 23, 5, '#9d978c')
        s.speck(r, 5, ['#d9b84e', '#4a4448'], 0, 1, 23, 4)   # slitage
        s.st(9, 14, ["oo.", "ooo", ".oo"], {'o': '#a39d92'})
    return s


@floor('warehouse')
def warehouse(v):
    s, r = T('warehouse' + v)
    _concrete(s, r, '#a9acb0', ['#a2a5a9', '#b1b4b8', '#adb0b4'], '#8f9297')
    s.hl(0, 23, 23, '#8a8d92')
    s.vl(23, 0, 23, '#8a8d92')
    s.hl(0, 22, 0, '#b9bcc0')
    s.vl(0, 0, 22, '#b9bcc0')
    if v == 'b':
        # däckspår
        for y in range(1, 23, 2):
            s.p(8, y, '#989ba0')
            s.p(9, y + 1, '#989ba0')
            s.p(15, y, '#989ba0')
            s.p(16, y + 1, '#989ba0')
    else:
        s.st(13, 13, ["o.o", ".o."], {'o': '#96999e'})
    return s


@floor('carpet_red')
def carpet_red(v):
    s, r = T('carpet_red' + v)
    s.fill('#d2463c')
    for y in range(24):
        for x in range(24):
            if (x + y) % 2 == 0 and r.random() < .5:
                s.p(x, y, '#c63d36')
    s.speck(r, 26, ['#dd5a4a', '#bb3634'])
    # svagt rutmönster i luggen
    pts = [(6, 6), (18, 18)] if v == 'a' else [(18, 6), (6, 18)]
    for (x, y) in pts:
        s.st(x - 2, y - 2, ["..o..", ".o.o.", "o...o", ".o.o.", "..o.."], {'o': '#e2685a'})
        s.p(x, y, Y2)
    return s


@floor('staff')
def staff(v):
    s, r = T('staff' + v)
    s.fill('#f0a45e')
    s.speck(r, 70, ['#eb9a52', '#f4b06e', '#ee9f58'])
    s.speck(r, 7, ['#f9cf96', '#d9823f', Y2, '#e8804a'])
    # linoleumrutor, svagt
    s.hl(0, 23, 23, '#e29048')
    s.vl(23, 0, 23, '#e29048')
    s.hl(0, 22, 0, '#f7bb7e')
    if v == 'b':
        s.st(10, 12, ["k.", "kk"], {'k': '#d9823f'})   # kaffefläck
        s.p(15, 6, '#f9cf96')
    return s


@floor('tile_blue')
def tile_blue(v):
    s, r = T('tile_blue' + v)
    s.fill('#e4f1f6')
    for ty in range(4):
        for tx in range(4):
            x0, y0 = tx * 6, ty * 6
            f = r.choice([B2, B2, B2, '#6fb4e6', '#5299d2'])
            if v == 'b' and (tx, ty) in ((1, 2), (3, 0)):
                f = B3
            if v == 'a' and (tx, ty) == (2, 1):
                f = B1
            s.r(x0, y0, x0 + 4, y0 + 4, f)
            s.hl(x0, x0 + 3, y0, '#8cc6f0' if f != B3 else B2)
            s.p(x0, y0 + 1, '#8cc6f0' if f != B3 else B2)
            s.hl(x0 + 1, x0 + 4, y0 + 4, '#4a8cc8' if f != B3 else B4)
    return s


@floor('carpet_blue')
def carpet_blue(v):
    s, r = T('carpet_blue' + v)
    s.fill('#34509a')
    for y in range(24):
        for x in range(24):
            if (x + y) % 2 == 0 and r.random() < .5:
                s.p(x, y, '#2f488e')
    s.speck(r, 14, ['#3d5cab'])
    # mönsterkant: inlagd ram med guldprickar i hörnen
    s.fr(1, 1, 22, 22, '#4668b8')
    for x in range(3, 21, 2):
        s.p(x, 1, '#2c4a8a')
        s.p(x, 22, '#2c4a8a')
        s.p(1, x, '#2c4a8a')
        s.p(22, x, '#2c4a8a')
    for (x, y) in ((1, 1), (22, 1), (1, 22), (22, 22)):
        s.p(x, y, Y3)
    # mittornament
    orn = ["..o..", ".oyo.", "oyyyo", ".oyo.", "..o.."] if v == 'a' else ["o...o", ".oyo.", ".yyy.", ".oyo.", "o...o"]
    s.st(9, 9, orn, {'o': '#5a7cc8', 'y': Y3})
    s.p(11, 11, Y1)
    return s


@floor('grass', 'abc')
def grass(v):
    s, r = T('grass' + v)
    s.fill('#6fc25c')
    s.speck(r, 60, ['#66b855', '#78c964', '#6cbe59'])
    for _ in range(9 if v != 'b' else 13):
        x, y = r.randint(0, 23), r.randint(0, 23)
        s.p(x, y, G3)
        s.p(x, y - 1, '#4fa350')
        s.p(x + 1, y - 2, G1)
    s.speck(r, 6, [G1])
    if v == 'b':
        s.st(14, 10, ["g.g", ".g."], {'g': G3})
        s.p(5, 17, '#e8e0c8')   # liten sten
        s.p(6, 17, W3)
    if v == 'c':
        for (x, y, c) in ((5, 6, W1), (16, 4, P2), (10, 15, Y2), (19, 17, W1), (3, 19, P2)):
            s.p(x, y - 1, c)
            s.p(x - 1, y, c)
            s.p(x + 1, y, c)
            s.p(x, y + 1, c)
            s.p(x, y, Y3 if c != Y2 else OR)
            s.p(x, y + 2, G3)
    return s


@floor('paving')
def paving(v):
    s, r = T('paving' + v)
    s.fill('#9c958a')
    tones = ['#cfc8ba', '#c6bfb1', '#d6d0c3', '#cac3b5']
    for row in range(2):
        y0 = row * 12
        off = 0 if row == 0 else 6
        for k in range(2):
            x0 = off + k * 12
            f = r.choice(tones)
            s.r(x0 + 1, y0 + 1, x0 + 11, y0 + 11, f)
            s.hl(x0 + 1, x0 + 11, y0 + 1, '#e2ddd2')
            s.vl(x0 + 1, y0 + 1, y0 + 11, '#e2ddd2')
            s.hl(x0 + 2, x0 + 11, y0 + 11, '#b3ac9f')
            s.vl(x0 + 11, y0 + 2, y0 + 11, '#b3ac9f')
            for _ in range(5):
                s.p(x0 + r.randint(3, 9), y0 + r.randint(3, 9), r.choice(['#bdb6a8', '#dcd6ca']))
    if v == 'b':
        s.p(0, 0, G2)
        s.p(1, 0, G3)
        s.p(0, 23, G1)
        s.p(18, 12, G3)
        s.p(18, 11, G2)
        s.p(9, 5, '#a8a194')
        s.p(10, 6, '#a8a194')
        s.p(10, 7, '#a8a194')
    else:
        s.p(6, 12, G3)
        s.p(7, 12, G2)
    return s


@floor('asphalt')
def asphalt(v):
    s, r = T('asphalt' + v)
    s.fill('#56525a')
    s.speck(r, 110, ['#4e4a52', '#5e5a62', '#524e56'])
    s.speck(r, 12, ['#77737a', '#444048'])
    s.speck(r, 3, ['#8a868c'])
    if v == 'b':
        s.r(11, 0, 13, 23, '#ece8e0')
        s.vl(13, 0, 23, '#cfcbc4')
        s.speck(r, 6, ['#b9b5b0', '#77737a'], 11, 0, 13, 23)
    return s
