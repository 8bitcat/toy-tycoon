# -*- coding: utf-8 -*-
"""Golv 24x24, sömlösa (omritade 23 dec 2026). Lugna ytor i spelets varma palett, så att möbler och figurer syns.
Varje funktion tar varianten ('a', 'b', 'c'). corridor, lab och staff läggs schackrutigt (js/assets.js CHECK)."""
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


def plate(s, x0, y0, x1, y1, c, hi, sh):
    """En platta: ljus kant uppe till vänster, skugga nere till höger."""
    s.r(x0, y0, x1, y1, c)
    s.hl(x0, x1 - 1, y0, hi)
    s.vl(x0, y0, y1 - 1, hi)
    s.hl(x0 + 1, x1, y1, sh)
    s.vl(x1, y0 + 1, y1, sh)


@floor('corridor')
def corridor(v):
    """Gräddvita plattor, varannan en ton varmare, med en inlagd färgbricka där fyra plattor möts."""
    s, r = T('corridor' + v)
    c, hi, sh = ('#f3e7cf', '#fbf3e0', '#e4d4b6') if v == 'a' else ('#ecdcbf', '#f6ead2', '#dcc8a6')
    plate(s, 0, 0, 23, 23, c, hi, sh)
    if v == 'a':
        for i in range(6):
            s.p(5 + i, 11 - i, hi)
            s.p(7 + i, 12 - i, hi)
    k = '#e09a78' if v == 'a' else '#8cc0b0'
    s.st(0, 0, ["cc", "c."], {'c': k})
    s.st(22, 0, ["cc", ".c"], {'c': k})
    s.st(0, 22, ["c.", "cc"], {'c': k})
    s.st(22, 22, [".c", "cc"], {'c': k})
    return s


@floor('lobby')
def lobby(v):
    """Klinker i terrakotta och grädde med mässingsbricka i korsningen."""
    s, r = T('lobby' + v)
    cream = ('#f4e4c6', '#fdf3de', '#dcc49c', '#ead6b2')
    terra = ('#d8835a', '#eda17a', '#b0603f', '#cb744d')
    for qy in range(2):
        for qx in range(2):
            f, hi, sh, vein = cream if (qx + qy) % 2 == 0 else terra
            x0, y0 = qx * 12, qy * 12
            plate(s, x0, y0, x0 + 11, y0 + 11, f, hi, sh)
            x, y = x0 + r.randint(2, 4), y0 + r.randint(4, 8)
            for i in range(5):
                s.p(x + i, y - i // 2, vein)
    if v == 'b':
        s.r(11, 11, 12, 12, Y3)
        s.p(11, 11, Y1)
    return s


@floor('wood_light')
def wood_light(v):
    """Ljus ekparkett med lugn ådring."""
    s, r = T('wood' + v)
    tones = [('#e8b87c', '#f4d09c', '#d6a064'), ('#e0ac6e', '#eec48c', '#cc9458'), ('#ecc28a', '#f8d8a8', '#dcaa70')]
    for row in range(4):
        y0 = row * 6
        off = [0, 14, 6, 19][row] + (9 if v == 'b' else 0)
        for k in range(2):
            x0 = off + k * 12
            f, hi, gr = tones[(row * 2 + k + (1 if v == 'b' else 0)) % 3]
            s.r(x0, y0, x0 + 11, y0 + 5, f)
            s.hl(x0, x0 + 11, y0, hi)
            x = x0 + r.randint(2, 4)
            s.hl(x, x + r.randint(3, 5), y0 + 2, gr)
            s.hl(x + 2, x + 5, y0 + 3, hi)
            s.vl(x0, y0, y0 + 5, '#b67e48')
        s.hl(0, 23, y0 + 5, '#c08a52')
    return s


@floor('lab')
def lab(v):
    """Ljusa labbplattor med en mintgrön bricka."""
    s, r = T('lab' + v)
    c, hi, sh = ('#dfe6e2', '#f1f6f0', '#c2ccca') if v == 'a' else ('#d2dcda', '#e6eeea', '#b6c2c2')
    for qy in range(2):
        for qx in range(2):
            plate(s, qx * 12, qy * 12, qx * 12 + 11, qy * 12 + 11, c, hi, sh)
    if v == 'b':
        s.r(9, 9, 14, 14, '#8ccabc')
        s.fr(9, 9, 14, 14, '#6caea2')
        s.hl(9, 13, 9, '#b4e2d4')
        s.vl(9, 9, 13, '#b4e2d4')
    return s


@floor('workshop')
def workshop(v):
    """Breda, slitna golvplank med spikar och lite sågspån."""
    s, r = T('workshop' + v)
    tones = [('#c48a52', '#d8a26a', '#b07840'), ('#b87e48', '#cc9660', '#a46c38')]
    for row in range(2):
        y0 = row * 12
        f, hi, gr = tones[row]
        s.r(0, y0, 23, y0 + 11, f)
        s.hl(0, 23, y0, hi)
        for yy, x, n in ((3, 3, 7), (4, 12, 6), (7, 8, 9), (8, 1, 4)):
            x += r.randint(0, 4)
            s.hl(x, x + n, y0 + yy, gr)
        s.hl(r.randint(2, 6), 14, y0 + 6, hi)
        s.hl(0, 23, y0 + 10, gr)
        s.hl(0, 23, y0 + 11, '#80502c')
        jx = (6 if row == 0 else 18) + (5 if v == 'b' else 0)
        s.vl(jx, y0, y0 + 11, '#80502c')
        s.vl(jx + 1, y0, y0 + 10, hi)
        for dy in (3, 8):
            s.p(jx - 2, y0 + dy, '#6c4226')
            s.p(jx + 3, y0 + dy, '#6c4226')
    if v == 'b':
        for x, y in ((14, 4), (16, 5), (15, 6), (18, 4), (13, 6), (16, 3)):
            s.p(x, y, '#f4d9a0')
        s.st(9, 17, ["yy.", "y.y", ".yy"], {'y': '#f0cc90'})
    return s


@floor('playmat')
def playmat(v):
    """Pusselmatta i skumgummi, dämpade pastellfärger."""
    s, r = T('playmat' + v)
    sets = {'r': ('#e88872', '#f6aa92', '#cc6c5a'), 'y': ('#f6d680', '#fff0b0', '#dcb458'),
            'b': ('#88bce0', '#b0daf0', '#6aa2cc'), 'g': ('#a0cc7c', '#c4e49c', '#80b062')}
    lay = [['r', 'y'], ['b', 'g']]
    for qy in range(2):
        for qx in range(2):
            f, hi, sh = sets[lay[qy][qx]]
            x0, y0 = qx * 12, qy * 12
            plate(s, x0, y0, x0 + 11, y0 + 11, f, hi, sh)
            if v == 'b':
                s.st(x0 + 5, y0 + 5, [".h.", "hhh", ".h."], {'h': hi})
    for qy in range(2):
        for qx in range(2):
            f, hi, sh = sets[lay[qy][qx]]
            x0, y0 = qx * 12, qy * 12
            s.r(x0 + 11, y0 + 4, x0 + 13, y0 + 7, f)
            s.r(x0 + 12, y0 + 3, x0 + 13, y0 + 8, f)
            s.vl(x0 + 14, y0 + 4, y0 + 7, sh)
            s.hl(x0 + 12, x0 + 13, y0 + 3, hi)
            s.hl(x0 + 12, x0 + 13, y0 + 8, sh)
            s.r(x0 + 4, y0 + 11, x0 + 7, y0 + 13, f)
            s.r(x0 + 3, y0 + 12, x0 + 8, y0 + 13, f)
            s.hl(x0 + 4, x0 + 7, y0 + 14, sh)
            s.vl(x0 + 3, y0 + 12, y0 + 13, hi)
    return s


@floor('factory')
def factory(v):
    """Slipad betong i stora gjutplattor. b har sliten varningsrand."""
    s, r = T('factory' + v)
    c, hi, sh, sp = '#c4b8a4', '#d4c9b6', '#a89c8a', '#b8ac98'
    plate(s, 0, 0, 23, 23, c, hi, sh)
    for x, y, n in ((4, 9, 4), (14, 11, 5), (6, 17, 3), (17, 19, 3)):
        s.hl(x, x + n, y, sp)
        s.hl(x + 1, x + n + 1, y + 1, sp)
    if v == 'a':
        for x, y in ((2, 2), (21, 2), (2, 21), (21, 21)):
            s.p(x, y, '#98907e')
    else:
        for y in range(1, 6):
            for x in range(24):
                s.p(x, y, ('#f2c650' if y > 1 else '#fadc7c') if ((x + y) // 4) % 2 == 0 else '#5a4a48')
        s.hl(0, 23, 6, sh)
        for x, y in ((3, 4), (9, 2), (15, 5), (20, 3)):
            s.p(x, y, c)
    return s


@floor('warehouse')
def warehouse(v):
    """Gråare betong än fabriken, med golvfog och hjulspår."""
    s, r = T('warehouse' + v)
    c, hi, sh, sp = '#b2aeaa', '#c4c0ba', '#969290', '#a6a29e'
    plate(s, 0, 0, 23, 23, c, hi, sh)
    for x, y, n in ((5, 5, 5), (13, 9, 4), (4, 15, 4), (15, 18, 4)):
        s.hl(x, x + n, y, sp)
    if v == 'b':
        for y in range(1, 22, 3):
            s.vl(8, y, y + 1, sp)
            s.vl(15, y, y + 1, sp)
    return s


@floor('carpet_red')
def carpet_red(v):
    """Tegelröd plyschmatta med medaljonger."""
    s, r = T('carpet_red' + v)
    c, d, l = '#b8463c', '#a63c36', '#cc6250'
    s.fill(c)
    for y in range(0, 24, 4):
        for x in range((y // 4 % 2) * 4, 24, 8):
            s.hl(x, x + 1, y, d)
    s.st(8, 8, ["...l...", "..ldl..", ".ldydl.", "ldyYydl", ".ldydl.", "..ldl..", "...l..."],
         {'l': l, 'd': d, 'y': '#e09a4c', 'Y': '#f6d080'})
    for x, y in ((23, 23), (22, 23), (0, 23), (1, 23), (23, 22), (23, 0), (23, 1)):
        s.p(x, y, l)
    if v == 'b':
        s.p(11, 5, l)
        s.p(11, 17, l)
    return s


@floor('staff')
def staff(v):
    """Varmt persikofärgat linoleum, schackrutigt."""
    s, r = T('staff' + v)
    c, hi, sh = ('#eab078', '#f8c894', '#d2945a') if v == 'a' else ('#e0a064', '#f0ba80', '#c6864c')
    plate(s, 0, 0, 23, 23, c, hi, sh)
    s.st(3, 3, ["hh", "h."], {'h': hi})
    s.st(19, 19, [".s", "ss"], {'s': sh})
    return s


@floor('tile_blue')
def tile_blue(v):
    """Badrumsklinker: ljusblå med mörkare mönsterplattor."""
    s, r = T('tile_blue' + v)
    s.fill('#d8ecec')
    for ty in range(4):
        for tx in range(4):
            x0, y0 = tx * 6, ty * 6
            mork = (tx + ty) % 4 == 0
            f, hi, sh = ('#6ea6d6', '#90c0e6', '#588ec0') if mork else ('#8cc2e2', '#b0dcf0', '#76acd2')
            s.r(x0, y0, x0 + 4, y0 + 4, f)
            s.hl(x0, x0 + 4, y0, hi)
            s.vl(x0, y0, y0 + 4, hi)
            s.hl(x0 + 1, x0 + 4, y0 + 4, sh)
    return s


@floor('carpet_blue')
def carpet_blue(v):
    """Mörkblå direktörsmatta med guldruter."""
    s, r = T('carpet_blue' + v)
    c, d, l = '#3a4f8e', '#32457e', '#5470b2'
    s.fill(c)
    for i in range(12):
        for a, b in ((i, 11 - i), (12 + i, i), (i, 12 + i), (12 + i, 23 - i)):
            s.p(a, b, d)
    s.st(9, 9, ["..l..", ".lyl.", "lyYyl", ".lyl.", "..l.."], {'l': l, 'y': '#d8a040', 'Y': '#fae0a0'})
    for x, y in ((23, 23), (22, 23), (0, 23), (23, 22), (23, 0)):
        s.p(x, y, l)
    if v == 'b':
        for x, y in ((11, 4), (11, 18), (4, 11), (18, 11)):
            s.p(x, y, l)
    return s


@floor('grass', 'abc')
def grass(v):
    """Lugn gräsyta med tuvor. b har klöver, c har blommor."""
    s, r = T('grass' + v)
    s.fill('#82bc4e')
    for x, y, n in ((2, 5, 5), (13, 2, 4), (7, 13, 6), (17, 17, 5), (1, 20, 4)):
        s.hl(x, x + n, y, '#8ac656')
        s.hl(x + 1, x + n - 1, y + 1, '#8ac656')
    pts = {'a': [(4, 8), (15, 13)], 'b': [(3, 3), (15, 8), (7, 17)], 'c': [(11, 9)]}[v]
    for x, y in pts:
        s.st(x, y, ["l...l", ".g.g.", ".ggd."], {'l': '#a8d65a', 'g': '#67a63e', 'd': '#4c8a36'})
    if v == 'b':
        s.st(17, 18, ["gg.", "ggg", ".d."], {'g': '#6cb046', 'd': '#4c8a36'})
    if v == 'c':
        for x, y, c, m in ((5, 5, '#fff8ec', '#f6d050'), (18, 4, '#f4a8b8', '#fff0a0'),
                           (16, 18, '#fff0a0', '#d8a030'), (4, 18, '#fff8ec', '#f6d050')):
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                s.p(x + dx, y + dy, c)
            s.p(x, y, m)
            s.p(x, y + 2, '#4c8a36')
            s.p(x + 1, y + 2, '#67a63e')
    return s


@floor('paving')
def paving(v):
    """Varma gatstenar i förband med mossa i fogen."""
    s, r = T('paving' + v)
    s.fill('#94826e')
    tones = [('#d8c8ac', '#ecdec4', '#bcaa8e'), ('#ccba9e', '#e0d0b4', '#b09c80'), ('#d2c0a2', '#e6d6ba', '#b6a284')]
    for row in range(2):
        for k in range(2):
            x0, y0 = (0 if row == 0 else 6) + k * 12, row * 12
            f, hi, sh = tones[(row + k + (1 if v == 'b' else 0)) % 3]
            plate(s, x0 + 1, y0 + 1, x0 + 11, y0 + 11, f, hi, sh)
            s.hl(x0 + 4, x0 + 6, y0 + (5 if k else 7), sh)
    if v == 'b':
        s.st(17, 10, ["gg.", "lgg", ".g."], {'g': '#67a63e', 'l': '#a8d65a'})
        s.p(0, 0, '#67a63e')
        s.p(1, 0, '#86c04a')
    return s


@floor('asphalt')
def asphalt(v):
    """Varmgrå asfalt."""
    s, r = T('asphalt' + v)
    s.fill('#625a5e')
    for x, y in ((3, 4), (11, 2), (19, 6), (6, 12), (16, 14), (2, 19), (12, 20), (21, 18)):
        s.p(x, y, '#746a6c')
        s.p(x + 1, y + 1, '#544c52')
    if v == 'b':
        s.st(8, 9, ["ss...", ".sss.", "...ss"], {'s': '#544c52'})
    return s
