# -*- coding: utf-8 -*-
"""Väggframsidor 24x24. Översta 4 px = ovankant (ljus list), nedersta 3 px = golvlist."""
from pal import *

WALLS = {}


def wall(name):
    def deco(fn):
        WALLS[name] = fn
        return fn
    return deco


def _shade(s):
    """Skugga under krönet, så att väggen får djup."""
    for x in range(24):
        for y, k in ((4, .72), (5, .86)):
            c = s.px[x, y]
            s.px[x, y] = tuple(int(v * k + t * (1 - k) * .5) for v, t in zip(c[:3], (90, 50, 60))) + (255,)
    return s


def base(face, top=('#fff4dc', '#f2e0b8', '#dcc498', '#a07c50'), skirt=('#fff4dc', '#e0c890', '#9c7a48')):
    s = S(24, 24, wrap=True)
    s.r(0, 4, 23, 20, face)
    for i, c in enumerate(top):
        s.hl(0, 23, i, c)
    for i, c in enumerate(skirt):
        s.hl(0, 23, 21 + i, c)
    return s


@wall('wall_corridor')
def corridor():
    s = base('#f7f0df', skirt=(G4, G3, G4))
    r = rng('wc')
    s.speck(r, 8, ['#f1e8d3'], 0, 5, 23, 11)
    s.hl(0, 23, 4, '#e6dcc4')            # skugga under listen
    # grön panel nedtill
    s.r(0, 13, 23, 20, G3)
    s.hl(0, 23, 12, W1)
    s.hl(0, 23, 13, G1)
    s.hl(0, 23, 14, G2)
    for x in (0, 8, 16):
        s.vl(x, 15, 20, G4)
        s.vl(x + 1, 15, 20, '#4fa350')
        s.fr(x + 3, 16, x + 6, 19, '#4fa350')
        s.hl(x + 3, x + 6, 19, G4)
    return _shade(s)


@wall('wall_lobby')
def lobby():
    s = base('#dc7f52', skirt=('#fff4dc', '#e0c890', '#9c7a48'))
    s.hl(0, 23, 4, '#b86240')
    # tapetmönster: små romber
    for (x, y) in ((3, 8), (15, 8), (9, 12), (21, 12), (3, 16), (15, 16)):
        s.p(x, y - 1, '#ea966a')
        s.p(x - 1, y, '#ea966a')
        s.p(x + 1, y, '#ea966a')
        s.p(x, y + 1, '#c86c44')
        s.p(x, y, Y2)
    # vit list
    s.hl(0, 23, 18, W1)
    s.hl(0, 23, 19, W2)
    s.hl(0, 23, 20, '#b86240')
    return _shade(s)


@wall('wall_design')
def design():
    s = base('#a8d4e0', skirt=(W1, T2, T4))
    s.hl(0, 23, 4, '#8cc4e4')
    r = rng('wd')
    s.speck(r, 6, ['#b8e0e8'], 0, 5, 23, 19)
    # nålade skisser
    s.r(2, 7, 9, 16, K2)
    paper(s, 3, 7, 9, 15, ink='#a6b4c8')
    s.st(4, 9, [".bb.", "bbbb", "b..b"], {'b': B3})      # bilskiss
    s.p(6, 7, R1)                                        # nål
    s.r(13, 9, 19, 15, K2)
    s.r(13, 8, 18, 14, Y1)
    s.hl(13, 18, 14, Y3)
    s.st(14, 9, ["r..r", ".rr.", ".rr.", "r..r"], {'r': R1})
    s.p(15, 8, B3)
    s.r(20, 6, 22, 8, P2)                                # klisterlapp
    s.hl(20, 22, 8, P3)
    s.r(11, 17, 13, 19, G1)
    s.hl(11, 13, 19, G2)
    return _shade(s)


@wall('wall_lab')
def lab():
    s = base('#ccd6d2', top=(W1, M1, M1, M3), skirt=(M1, M3, M4))
    s.hl(0, 23, 4, M2)
    # plåtskarvar
    s.vl(11, 5, 20, '#b9c2cb')
    s.vl(12, 5, 20, '#d9e0e6')
    for y in (6, 19):
        s.p(9, y, M3)
        s.p(14, y, M3)
    # rör
    s.hl(0, 23, 8, M1)
    s.hl(0, 23, 9, M2)
    s.hl(0, 23, 10, M3)
    s.hl(0, 23, 11, '#b0bac4')   # skugga
    s.r(5, 7, 7, 11, M3)
    s.vl(5, 7, 10, M1)
    s.r(17, 7, 19, 11, M3)
    s.vl(17, 7, 10, M1)
    # tunt rött rör med kran
    s.hl(0, 23, 15, R1)
    s.hl(0, 23, 16, R2)
    s.r(10, 14, 13, 17, Y3)
    s.hl(10, 13, 14, Y1)
    s.vl(11, 12, 13, M3)
    s.hl(9, 13, 12, R1)
    return _shade(s)


@wall('wall_workshop')
def workshop():
    s = base('#e6c088', top=(W1, T1, T2, T4), skirt=(T2, T3, T5))
    s.hl(0, 23, 4, T3)
    s.hl(0, 23, 5, T2)
    # hålpanel
    for y in range(7, 19, 3):
        for x in range(1, 24, 3):
            s.p(x, y, T3)
            s.p(x, y + 1, '#f2d4a2')
    s.hl(0, 23, 19, T2)
    s.hl(0, 23, 20, T3)
    # en krok med en liten nyckel
    s.p(10, 8, M3)
    s.st(9, 9, ["mmm", "m.m", "mmm", ".m.", ".mm", ".m."], {'m': M3})
    s.p(9, 9, M1)
    return _shade(s)


@wall('wall_play')
def play():
    s = base('#fff0b0', skirt=(W1, P2, P3))
    s.hl(0, 23, 4, '#f2dc8c')
    # tapet: ballonger och stjärnor
    def balloon(x, y, c, hi, sh):
        s.st(x, y, [".ccc.", "chccc", "ccccs", ".css.", "..c.."], {'c': c, 'h': hi, 's': sh})
        s.p(x + 2, y + 5, W4)
        s.p(x + 3, y + 6, W4)
        s.p(x + 2, y + 7, W4)
    balloon(2, 6, R1, P1, R2)
    balloon(10, 10, B2, B1, B3)
    balloon(17, 5, G2, G1, G3)
    for (x, y) in ((8, 6), (22, 14), (4, 17), (15, 18)):
        s.p(x, y, Y3)
        s.p(x - 1, y, Y2)
        s.p(x + 1, y, Y2)
        s.p(x, y - 1, Y2)
        s.p(x, y + 1, Y2)
    return _shade(s)


def _brick(s, y0, y1, tones, mortar, r):
    s.r(0, y0, 23, y1, mortar)
    row = 0
    y = y0
    while y <= y1:
        off = 0 if row % 2 == 0 else 4
        for k in range(-1, 4):
            x0 = off + k * 8
            f, hi, sh = r.choice(tones)
            s.r(x0, y, x0 + 6, min(y + 2, y1), f)
            s.hl(x0, x0 + 6, y, hi)
            if y + 2 <= y1:
                s.hl(x0 + 1, x0 + 6, y + 2, sh)
        y += 4
        row += 1


@wall('wall_factory')
def factory():
    s = base('#a8624c', top=(M1, M2, M2, M4), skirt=('#c5c0b5', '#9d978c', '#615a52'))
    r = rng('wf')
    tones = [('#a8624c', '#bd7860', '#8f4c3e'), ('#9c5846', '#b06c56', '#84453a'),
             ('#b06a50', '#c48066', '#96523f'), ('#946058', '#a8746a', '#7c4a44')]
    _brick(s, 4, 20, tones, '#c9bfae', r)
    s.hl(0, 23, 4, '#6b3f32')
    # sotigt nedtill
    for x in range(24):
        if r.random() < .5:
            s.p(x, 20, '#7c4a44')
    # stålskena med kabel och fäste
    s.hl(0, 23, 9, M1)
    s.hl(0, 23, 10, M3)
    s.hl(0, 23, 11, M4)
    s.r(6, 8, 7, 12, M3)
    s.p(6, 8, M1)
    s.r(18, 8, 19, 12, M3)
    s.p(18, 8, M1)
    # hängande kabel
    for x, y in ((8, 12), (9, 13), (10, 14), (11, 14), (12, 14), (13, 14), (14, 14), (15, 13), (16, 13), (17, 12)):
        s.p(x, y, K2)
    return _shade(s)


@wall('wall_warehouse')
def warehouse():
    s = base(M2, top=(M1, M2, M2, M4), skirt=(Y2, '#3a3438', '#3a3438'))
    for x in range(0, 24, 4):
        s.vl(x, 4, 20, M1)
        s.vl(x + 1, 4, 20, '#c4ccd6')
        s.vl(x + 2, 4, 20, M2)
        s.vl(x + 3, 4, 20, M3)
    s.hl(0, 23, 4, M4)
    s.hl(0, 23, 12, M3)
    s.hl(0, 23, 13, M1)
    for x in (2, 10, 18):
        s.p(x, 11, M4)
        s.p(x, 14, M4)
    # rostfläck
    s.p(14, 18, '#b8774f')
    s.p(14, 19, '#b8774f')
    s.p(15, 19, '#9a5c2e')
    # varningsrand på golvlisten
    for x in range(24):
        s.p(x, 21, Y2 if (x // 3) % 2 == 0 else '#3a3438')
        s.p(x, 22, Y3 if ((x + 1) // 3) % 2 == 0 else '#3a3438')
    s.hl(0, 23, 23, '#45403b')
    return _shade(s)


@wall('wall_marketing')
def marketing():
    s = base('#c25a48', skirt=('#fff4dc', '#e0c890', '#9c7a48'))
    s.hl(0, 23, 4, R2)
    r = rng('wm')
    for y in range(6, 20, 2):
        for x in range((y // 2) % 2 * 2, 24, 4):
            s.p(x, y, '#b44e40')
    # affischramar
    s.r(2, 7, 10, 18, K2)
    s.r(3, 8, 9, 17, Y1)
    s.fr(2, 7, 10, 18, Y3)
    s.st(4, 9, ["..y..", "yyyyy", ".yyy.", "y...y"], {'y': OR})     # stjärna
    s.hl(4, 8, 15, B3)
    s.hl(5, 7, 16, B2)
    s.r(14, 9, 21, 17, K2)
    s.r(15, 10, 20, 16, B1)
    s.fr(14, 9, 21, 17, W1)
    teddy_s(s, 15, 10, T3, T1, None)
    s.hl(15, 20, 16, G2)
    return _shade(s)


@wall('wall_staff')
def staff():
    s = base('#f4a862', skirt=(T1, T3, T4))
    s.hl(0, 23, 4, '#d9823f')
    r = rng('ws')
    s.speck(r, 10, ['#f7b676', '#ee9c54'], 0, 5, 23, 13)
    # bård
    s.hl(0, 23, 13, W1)
    s.r(0, 14, 23, 15, '#e8804a')
    for x in range(1, 24, 4):
        s.p(x, 14, Y2)
        s.p(x + 1, 15, Y2)
    s.hl(0, 23, 16, W1)
    s.r(0, 17, 23, 20, '#ee9a52')
    for x in range(0, 24, 6):
        s.vl(x, 17, 20, '#d9823f')
    return _shade(s)


@wall('wall_toilet')
def toilet():
    s = base('#eaf4f8', skirt=(B1, B3, B4))
    r = rng('wt')
    for ty in range(3):
        for tx in range(4):
            x0, y0 = tx * 6, 4 + ty * 6
            f = B2 if ty == 1 else r.choice([B1, B1, '#b6e0f4', '#98cfea'])
            s.r(x0, y0, x0 + 4, y0 + 4, f)
            s.hl(x0, x0 + 4, y0, '#d4eef8' if ty != 1 else '#8cc6f0')
            s.p(x0, y0 + 1, W1)
            s.hl(x0 + 1, x0 + 4, y0 + 4, '#8cc4e4' if ty != 1 else B3)
    s.hl(0, 23, 4, '#8cc4e4')
    s.hl(0, 23, 20, '#c4dce6')
    return _shade(s)


@wall('wall_office')
def office():
    s = base(T4, top=(T1, T2, T3, T6), skirt=(T3, T5, T6))
    s.hl(0, 23, 4, T6)
    s.r(0, 5, 23, 9, '#7c4c2a')
    s.hl(0, 23, 10, Y3)       # guldlist
    s.hl(0, 23, 11, T6)
    # träådring
    r = rng('wo')
    for _ in range(6):
        x = r.randint(0, 20)
        s.hl(x, x + 3, r.randint(5, 9), T4)
    # speglar (fyllningar)
    for x in (0, 12):
        s.vl(x, 12, 20, T5)
        s.vl(x + 1, 12, 20, '#a06a3c')
        s.fr(x + 3, 13, x + 9, 19, T5)
        s.r(x + 4, 14, x + 8, 18, '#9c6638')
        s.hl(x + 4, x + 8, 14, T3)
        s.vl(x + 4, 14, 18, T3)
        s.hl(x + 4, x + 9, 19, T6)
    return _shade(s)


@wall('wall_outer')
def outer():
    s = base(R1, top=(W1, W2, W3, W5), skirt=('#d6d0c3', '#b3ac9f', '#7c766c'))
    r = rng('wout')
    tones = [('#c8503e', '#e8705a', '#a03a32'), ('#bc4a3a', '#d8644e', '#943630'),
             ('#d05c46', '#ea7c62', '#a8403a'), ('#b44438', '#cc5c4a', '#8c322e')]
    _brick(s, 4, 20, tones, '#ead9c4', r)
    s.hl(0, 23, 4, '#8a2a32')
    # stensockel
    s.r(0, 19, 23, 20, '#c4bdb0')
    s.hl(0, 23, 19, '#e2ddd2')
    for x in (5, 17):
        s.p(x, 20, '#948c80')
    return _shade(s)


@wall('wall_window')
def window():
    s = S(24, 24)
    # ram
    s.r(3, 5, 20, 18, K)
    s.r(4, 6, 19, 17, W1)
    s.r(5, 7, 18, 16, B1)
    # himmel med moln och sol
    s.r(5, 7, 18, 10, '#bfe4f6')
    s.st(6, 9, [".ww..", "wwwww"], {'w': W1})
    s.st(14, 12, [".ww.", "wwww"], {'w': W1})
    s.r(15, 7, 16, 8, Y1)
    # träd-topp långt bort
    s.st(5, 14, ["..gg....", ".gggg.gg", "gggggggg"], {'g': G2})
    s.hl(5, 18, 16, G3)
    # spröjs
    s.vl(11, 7, 16, W1)
    s.vl(12, 7, 16, W2)
    s.hl(5, 18, 11, W1)
    # blänk
    s.p(6, 8, W1)
    s.p(7, 7, W1)
    s.p(13, 13, '#d6f0fa')
    s.p(14, 12 + 3, '#d6f0fa')
    s.hl(4, 19, 17, W3)
    s.vl(19, 6, 17, W3)
    # fönsterbräda med liten kruka
    s.r(2, 19, 21, 20, K)
    s.r(3, 19, 20, 19, W1)
    s.hl(3, 20, 20, W3)
    s.r(15, 17, 17, 18, OR)
    s.p(16, 16, G2)
    s.p(15, 15, G3)
    s.p(17, 15, G2)
    return s


@wall('wall_door_open')
def door_open():
    s = S(24, 24)
    # karm
    s.r(2, 2, 21, 23, K)
    s.r(3, 3, 20, 23, T2)
    s.hl(3, 20, 3, T1)
    s.vl(3, 3, 23, T1)
    s.vl(20, 4, 23, T4)
    # öppningen: mörkt upptill, golvet syns nedtill
    s.r(5, 5, 18, 23, K2)
    s.r(5, 5, 18, 9, K)
    s.r(5, 16, 18, 23, '#8a8078')
    s.r(5, 19, 18, 23, '#b8ae9e')
    s.r(5, 22, 18, 23, '#d6cdbc')
    for x in range(5, 19, 2):
        s.p(x, 15, '#8a8078')
        s.p(x + 1, 18, '#b8ae9e')
        s.p(x, 21, '#d6cdbc')
    # öppen dörr, uppslagen åt vänster (sedd snett)
    s.r(5, 5, 9, 23, K)
    s.r(5, 5, 8, 23, T3)
    s.vl(5, 5, 23, T2)
    s.vl(8, 5, 23, T4)
    s.r(6, 8, 7, 12, T4)
    s.r(6, 16, 7, 21, T4)
    s.p(7, 14, Y2)
    s.p(7, 15, Y3)
    # ljus från rummet
    s.p(10, 23, W1)
    s.p(12, 22, W1)
    s.hl(11, 17, 23, '#e6e0d4')
    return s
