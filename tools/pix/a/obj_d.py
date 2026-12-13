# -*- coding: utf-8 -*-
"""Lager, marknadsavdelning, personalrum."""
from pal import *
from reg import obj
from obj_c import hazard, HZ
from obj_a import _sofa


# ================= LAGER =================

def _toybox(s, x0, y0, x1, y1, c, hi, sh, icon=None):
    s.r(x0 - 1, y0 - 1, x1 + 1, y1 + 1, K)
    s.box(x0, y0, x1, y1, c, hi, sh)
    s.r(x0, y0, x1, y0 + 1, Y2)
    if icon:
        icon(s, x0 + 1, y0 + 3)


def _bay(s, yb, kind):
    """Fyll ett fack. yb = raden där godset står (balkens överkant - 1)."""
    # lastpall
    s.r(6, yb - 1, 41, yb, T2)
    s.hl(6, 41, yb - 1, T0)
    for x in (6, 15, 23, 32, 40):
        s.r(x, yb, x + 1, yb, T4)
    t = yb - 2
    if kind == 0:
        carton(s, 7, t - 9, 18, t, True, R1)
        carton(s, 20, t - 9, 30, t, True, None)
        carton(s, 32, t - 7, 40, t, True, B2)
        s.r(22, t - 4, 26, t - 2, W1)
        s.p(23, t - 3, K2)
        s.p(25, t - 3, R1)
        _toybox(s, 33, t - 11, 38, t - 9, R1, '#ea6a5c', R2)
    elif kind == 1:
        carton(s, 7, t - 6, 15, t, True, None)
        carton(s, 17, t - 9, 27, t, True, G2)
        carton(s, 29, t - 9, 40, t, True, None)
        _toybox(s, 8, t - 11, 14, t - 8, B2, B1, B3)
        s.p(11, t - 9, W1)
        s.r(31, t - 4, 36, t - 2, W1)
        s.hl(32, 35, t - 3, K2)
        s.st(37, t - 5, ["r.r", ".r.", "r.r"], {'r': R1})     # ömtåligt-kryss
    else:
        carton(s, 7, t - 9, 16, t, True, Y2)
        _toybox(s, 19, t - 9, 26, t, P2, P1, P3)
        teddy_s(s, 20, t - 6, T3, T1, None)
        _toybox(s, 29, t - 9, 36, t, G2, G1, G3)
        s.st(30, t - 5, ["..aaa.", "aaaaaa", "k..k.."], {'a': R1, 'k': K})
        carton(s, 38, t - 5, 41, t, False, None)
        s.p(9, t - 3, K2)
        s.p(11, t - 3, K2)


def _rack(level):
    s = S(48, 48)
    # kryssstag bakom
    for (a, b) in ((4, 18), (18, 33)):
        s.ln(5, a, 42, b - 2, M3)
        s.ln(42, a, 5, b - 2, M3)
    # gods, nedifrån och upp
    kinds = [0, 1, 2]
    if level >= 1:
        _bay(s, 45, kinds[0])
    if level >= 2:
        _bay(s, 30, kinds[1])
    if level >= 3:
        _bay(s, 15, kinds[2])
    # balkar
    for y in (16, 31):
        s.r(2, y, 45, y + 1, OR)
        s.hl(2, 45, y, '#f9a060')
        s.hl(2, 45, y + 1, '#c85a28')
        s.r(22, y, 25, y + 1, W1)
        s.p(23, y, K2)
    # stolpar
    for x in (2, 43):
        s.r(x, 2, x + 2, 46, B3)
        s.vl(x, 2, 46, B2)
        s.vl(x + 2, 2, 46, B4)
        for y in range(5, 45, 4):
            s.p(x + 1, y, B4)
        s.r(x - 1, 45, x + 3, 46, Y2)
        s.hl(x - 1, x + 3, 46, Y3)
    s.hl(2, 45, 2, B2)
    s.r(2, 2, 45, 3, B3)
    s.hl(2, 45, 2, B2)
    if level == 0:
        # damm och en kvarglömd tejpbit
        s.p(20, 45, W3)
        s.p(30, 46, W3)
        s.r(12, 45, 14, 46, CB1)
    return s.outline()


@obj('pallet_rack', 2, 1, 'warehouse')
def pallet_rack():
    return _rack(0)


@obj('pallet_rack_1', 2, 1, 'warehouse')
def pallet_rack_1():
    return _rack(1)


@obj('pallet_rack_2', 2, 1, 'warehouse')
def pallet_rack_2():
    return _rack(2)


@obj('pallet_rack_3', 2, 1, 'warehouse')
def pallet_rack_3():
    return _rack(3)


@obj('pallet', 1, 1, 'warehouse')
def pallet():
    s = S(24, 18)
    s.r(1, 12, 22, 13, T1)
    s.hl(1, 22, 12, T0)
    s.hl(1, 22, 13, T3)
    for x in (1, 10, 19):
        s.r(x, 14, x + 3, 15, T3)
        s.vl(x + 3, 14, 15, T4)
    s.hl(1, 22, 16, T2)
    s.hl(1, 22, 16, T4)
    carton(s, 2, 4, 10, 11, True, R1)
    carton(s, 12, 3, 21, 11, True, None)
    s.r(15, 7, 18, 9, W1)
    s.p(16, 8, K2)
    s.r(4, 1, 8, 2, B2)
    s.r(3, 0, 9, 3, K)
    s.r(4, 1, 8, 2, B2)
    s.hl(4, 8, 1, Y2)
    return s.outline()


@obj('forklift', 2, 1, 'warehouse')
def forklift():
    s = S(48, 36)
    # gafflar och stativ (åt vänster)
    s.r(1, 30, 12, 31, M2)
    s.hl(1, 12, 30, M1)
    s.r(9, 20, 11, 31, M3)
    s.r(11, 3, 14, 31, M4)
    s.vl(11, 3, 31, M3)
    s.vl(13, 3, 31, M2)
    s.hl(11, 14, 3, M2)
    for y in (9, 16, 23):
        s.hl(11, 14, y, K2)
    # kedja
    for y in range(5, 28, 2):
        s.p(12, y, M1)
    # kaross
    s.r(15, 19, 43, 30, Y2)
    s.hl(15, 43, 19, Y1)
    s.r(15, 27, 43, 30, Y3)
    s.r(36, 15, 44, 30, Y3)       # motvikt
    s.hl(36, 44, 15, Y2)
    s.vl(44, 16, 30, '#c88a28')
    hazard(s, 37, 24, 44, 28)
    for y in (18, 20):
        s.hl(38, 42, y, '#c88a28')
    s.r(15, 21, 16, 23, Y1)       # lykta
    s.p(15, 22, W1)
    s.r(22, 22, 28, 26, W1)       # nummerskylt utan text
    s.fr(22, 22, 28, 26, Y3)
    s.st(24, 23, ["r.r", ".r.", "r.r"], {'r': R1})
    # förarplats
    s.r(18, 13, 34, 19, K2)
    s.r(27, 12, 33, 18, R2)       # säte
    s.r(31, 9, 34, 18, R2)
    s.vl(31, 9, 18, R1)
    s.hl(27, 30, 12, R1)
    s.ln(19, 18, 22, 13, M3)      # rattstång
    s.r(21, 12, 24, 13, K)
    s.hl(21, 24, 12, M2)
    s.vl(25, 14, 18, R1)          # spak
    s.p(25, 13, Y2)
    # skyddstak
    s.r(16, 4, 17, 19, M4)
    s.r(35, 4, 36, 15, M4)
    s.r(14, 3, 38, 5, M4)
    s.hl(14, 38, 3, M3)
    s.vl(16, 6, 19, M3)
    # varningsljus
    s.st(25, 0, [".oo.", "oyoo", "kkkk"], {'o': OR, 'y': Y1, 'k': M4})
    # hjul
    wheel(s, 20, 30, 4)
    wheel(s, 39, 31, 3)
    # en nalle som maskot på motvikten
    teddy_s(s, 38, 9, T3, T1, K)
    return s.outline()


@obj('loading_door', 2, 0, 'warehouse', wall=True)
def loading_door():
    s = S(48, 24)
    s.r(1, 1, 46, 23, M3)
    s.hl(1, 46, 1, M1)
    s.vl(1, 1, 23, M2)
    s.vl(46, 1, 23, M4)
    s.r(2, 2, 45, 4, M2)       # rullkassett
    s.hl(2, 45, 4, M4)
    s.p(4, 3, R1)
    s.p(43, 3, G1)
    for y in range(5, 20, 3):
        s.hl(4, 43, y, M1)
        s.hl(4, 43, y + 1, M2)
        s.hl(4, 43, y + 2, M3)
    # glasgluggar
    for x in (10, 20, 30):
        s.r(x, 8, x + 6, 9, B1)
        s.p(x + 1, 8, W1)
        s.fr(x - 1, 7, x + 7, 10, M4)
    hazard(s, 4, 20, 43, 22)
    s.r(22, 17, 25, 18, K2)    # handtag
    s.vl(3, 5, 23, M4)
    s.vl(44, 5, 23, M4)
    # kedja
    for y in range(5, 18, 2):
        s.p(41, y, M4)
    s.p(41, 18, Y2)
    return s.outline()


# ================= MARKNADSAVDELNING =================

@obj('marketing_desk', 2, 1, 'marketing')
def marketing_desk():
    s = S(48, 36)
    # hurtsar och knähål
    desk_front(s, 2, 21, 16, 32, WOOD, drawers=1)
    desk_front(s, 31, 21, 45, 32, WOOD, drawers=1)
    s.hl(8, 11, 24, T3)
    s.r(17, 21, 30, 26, T5)
    s.r(17, 21, 30, 22, T4)
    s.r(2, 33, 16, 34, T4)
    s.r(31, 33, 45, 34, T4)
    # papperskorg i knähålet med hopknycklade idéer
    s.st(20, 27, ["w.ww..", "mmmmmm", "mnmnmn", ".mnmn.", ".mmmm."], {'m': M2, 'n': M3, 'w': W1}, K)
    s.st(27, 31, ["ww", "wv"], {'w': W1, 'v': W3}, K)
    desk_top(s, 1, 14, 46, 20)
    # röd telefon med snurrskiva
    s.st(3, 8, [".rrrrrrr.",
                "rr.....rr",
                "..rrrrr..",
                ".rrwwwrr.",
                ".rwwkwwr.",
                "rrrwwwrrr",
                "rrrrrrrrr"], {'r': R1, 'w': W1, 'k': K2}, K)
    s.hl(4, 10, 8, '#ea6a5c')
    for (x, y) in ((12, 15), (13, 16), (14, 17), (13, 18), (12, 17)):
        s.p(x, y, K2)         # sladd
    # annonsprov på ställ
    s.r(17, 2, 29, 13, K)
    s.r(18, 3, 28, 12, Y2)
    for i in range(18, 29, 2):
        s.p(i, 3, Y1)
        s.p(i, 12, Y3)
    s.st(19, 4, ["r...r...r", ".r.rrr.r.", "..rrrrr..", "rrrrrrrrr", "..rrrrr..", ".r.rrr.r.", "r...r...r"], {'r': R1})
    teddy_s(s, 21, 5, T3, T1, None)
    s.hl(20, 26, 11, B3)
    s.r(22, 13, 24, 15, T4)
    # skisser på bordet
    s.r(16, 16, 23, 19, W3)
    paper(s, 15, 15, 22, 18, ink=M2)
    s.r(16, 16, 18, 17, P2)
    s.r(25, 16, 31, 19, W1)
    s.st(26, 16, ["b.b.b", ".bbb.", "b.b.b"], {'b': B2})
    # penn-burk
    s.r(32, 10, 36, 15, K)
    s.r(33, 11, 35, 15, B3)
    s.vl(33, 11, 15, B2)
    s.vl(33, 7, 10, Y2)
    s.p(33, 6, S1)
    s.vl(34, 8, 10, R1)
    s.vl(35, 6, 10, G2)
    s.p(35, 5, S1)
    # megafon och kaffe
    s.st(38, 8, ["......r",
                 "....rrr",
                 "wrrrrrr",
                 "wrrrrrr",
                 "....rrr",
                 "..k...r"], {'r': OR, 'w': W1, 'k': K2}, K)
    s.p(45, 10, Y2)
    mug(s, 40, 15, C2, K)
    return s.outline()


@obj('tv_camera', 1, 1, 'marketing')
def tv_camera():
    s = S(24, 42)
    # stativ på hjul
    s.ln(11, 22, 4, 38, M3)
    s.ln(12, 22, 5, 38, M4)
    s.ln(12, 22, 19, 38, M3)
    s.ln(13, 22, 20, 38, M4)
    s.r(11, 20, 13, 38, M3)
    s.vl(11, 20, 38, M2)
    s.hl(7, 17, 31, M4)
    for x in (4, 12, 19):
        s.r(x - 1, 38, x + 1, 40, K)
        s.p(x, 39, M2)
    s.r(9, 18, 15, 20, M4)
    s.hl(9, 15, 18, M3)
    # kamerahus
    s.r(5, 7, 20, 17, B3)
    s.hl(5, 20, 7, B2)
    s.vl(5, 7, 17, B2)
    s.r(17, 8, 20, 17, B4)
    s.hl(5, 20, 17, B4)
    for y in (10, 12, 14):
        s.hl(13, 16, y, B4)
    s.st(7, 9, [".y.", "yyy", ".y."], {'y': Y2})        # dekal
    s.r(7, 14, 10, 15, W1)
    s.p(8, 14, K2)
    # objektiv åt vänster
    s.r(1, 9, 4, 15, M4)
    s.vl(1, 9, 15, K2)
    s.r(2, 10, 3, 14, GL2)
    s.p(2, 10, W1)
    s.p(3, 13, B3)
    s.vl(4, 8, 16, M3)
    # sökare och lampa
    s.r(12, 3, 18, 6, M4)
    s.hl(12, 18, 3, M3)
    s.r(19, 4, 20, 5, GL1)
    s.r(8, 5, 9, 6, R1)
    s.p(8, 5, '#f08a7c')
    # styrhandtag och kabel
    s.ln(20, 15, 22, 20, M3)
    s.r(21, 20, 22, 22, R1)
    for (x, y) in ((16, 18), (17, 19), (17, 20), (17, 21), (16, 22), (15, 23), (15, 24), (15, 25), (16, 26), (17, 27), (17, 28), (16, 29)):
        s.p(x, y, K2)
    s.outline()
    s.p(6, 3, R1)       # "on air"-blink
    s.p(10, 2, R1)
    return s


@obj('easel', 1, 1, 'marketing')
def easel():
    s = S(24, 42)
    # ben
    s.ln(8, 4, 4, 40, T3)
    s.ln(9, 4, 5, 40, T4)
    s.ln(15, 4, 19, 40, T3)
    s.ln(14, 4, 18, 40, T4)
    s.r(11, 2, 12, 36, T4)
    s.r(9, 1, 14, 3, T3)
    s.hl(9, 14, 1, T1)
    # affisch
    s.r(2, 5, 21, 29, W1)
    s.hl(2, 21, 29, W3)
    s.r(3, 6, 20, 28, Y2)
    # solstrålar
    cx, cy = 11, 15
    for y in range(6, 24):
        for x in range(3, 21):
            dx, dy = x - cx, y - cy
            import math
            a = math.atan2(dy, dx if dx else 0.01)
            if int((a + math.pi) / (math.pi / 6)) % 2 == 0:
                s.p(x, y, Y1)
    # glad nalle
    s.st(5, 8, ["bb........bb",
                "bpb.bbbb.bpb",
                "bbbbbbbbbbbb",
                ".bbbbbbbbbb.",
                ".bbkbbbbkbb.",
                ".bbbbllbbbb.",
                ".brbllkllrb.",
                ".bbblkklbbb.",
                "..bbbllbbb..",
                "...bbbbbb...",
                ".bbbbrrbbbb.",
                "bbbbrrrrbbbb",
                "bb.bbbbbb.bb",
                "...bbbbbb..."], {'b': T3, 'l': T1, 'k': K, 'p': P2, 'r': R1})
    s.p(8, 12, K)
    s.p(13, 12, K)
    s.p(8, 11, W1)
    s.p(13, 11, W1)
    # banderoll med "text"
    s.r(3, 23, 20, 27, R1)
    s.hl(3, 20, 23, '#ea6a5c')
    s.hl(3, 20, 27, R2)
    for x in (5, 7, 8, 10, 12, 13, 15, 17, 18):
        s.p(x, 25, W1)
    s.p(4, 7, R1)
    s.p(19, 7, R1)
    s.st(16, 7, [".w.", "www", ".w."], {'w': W1})
    # list
    s.r(3, 30, 20, 31, T2)
    s.hl(3, 20, 30, T0)
    s.hl(3, 20, 31, T4)
    s.hl(6, 9, 29, B2)       # en pensel på listen
    s.p(10, 29, S1)
    return s.outline()


@obj('poster_board', 2, 0, 'marketing', wall=True)
def poster_board():
    s = S(48, 24)

    def frame(x0, x1, c, bg):
        s.r(x0, 2, x1, 21, c[1])
        s.hl(x0, x1, 2, c[0])
        s.vl(x0, 2, 21, c[0])
        s.hl(x0, x1, 21, c[2])
        s.vl(x1, 2, 21, c[2])
        s.r(x0 + 2, 4, x1 - 2, 19, bg)
        s.hl(x0 + 2, x1 - 2, 4, K2)
    # raket
    frame(1, 15, (Y1, Y2, Y3), B4)
    for (x, y) in ((4, 6), (12, 8), (5, 13), (11, 15), (13, 12)):
        s.p(x, y, Y1)
    rocket(s, 6, 6, None)
    s.st(7, 13, ["o.o", ".o.", "..."], {'o': OR})
    s.p(8, 14, Y2)
    s.hl(4, 12, 17, W1)
    s.hl(6, 10, 18, B1)
    # nalle
    frame(17, 30, (W1, W2, W3), P1)
    teddy(s, 20, 6, T3, T1, None)
    s.st(18, 6, ["r.r", ".r."], {'r': R1})
    s.st(26, 8, ["r.r", ".r."], {'r': R1})
    s.r(19, 16, 28, 18, R1)
    for x in (20, 22, 23, 25, 27):
        s.p(x, 17, W1)
    # bil
    frame(32, 46, (T1, T3, T4), Y1)
    s.r(34, 14, 44, 19, C1)
    s.hl(34, 44, 14, C2)
    car(s, 35, 9, R1, B1, K2)
    s.hl(34, 36, 8, W1)
    s.hl(33 + 1, 35, 6, R1)
    s.st(40, 5, [".y.", "yyy", ".y."], {'y': OR})
    s.hl(36, 42, 17, W1)
    return s.outline()


# ================= PERSONALRUM =================

@obj('sofa_staff', 2, 1, 'staff')
def sofa_staff():
    s = S(48, 30)
    F, HI, SH, DK = '#8a9a52', '#a8b86c', '#6c7c40', '#4e5c30'
    ys = _sofa(s, 2, 45, 5, 10, 6, F, HI, SH, DK)
    # nedsutten dyna: sits som hänger
    s.vl(23, ys, ys + 11, DK)
    s.hl(9, 20, ys + 2, SH)
    s.hl(11, 18, ys + 3, SH)
    s.hl(28, 38, ys + 1, HI)
    # lappar och stygn
    s.r(30, 8, 35, 12, Y2)
    s.hl(30, 35, 12, Y3)
    for (x, y) in ((29, 9), (29, 11), (36, 8), (36, 10), (32, 7), (34, 13)):
        s.p(x, y, W1)
    s.r(9, 21, 13, 24, P2)
    s.p(8, 22, W1)
    s.p(14, 23, W1)
    s.p(11, 20, W1)
    # reva med stoppning som sticker ut, och en fjäder
    s.p(40, 20, W1)
    s.p(41, 21, W1)
    s.p(40, 21, W2)
    s.p(17, 10, DK)
    s.p(18, 11, DK)
    s.p(19, 10, DK)
    # kaffefläck
    s.p(33, 23, SH)
    s.p(34, 24, DK)
    # tidning och en kudde
    s.r(26, ys + 1, 34, ys + 4, K2)
    paper(s, 26, ys, 33, ys + 3, ink=M3)
    s.r(27, ys + 1, 29, ys + 2, B2)
    s.box(8, 9, 15, 15, OR, '#f9a060', '#c85a28', rnd=True)
    s.hl(10, 13, 12, Y2)
    for x in (4, 5, 42, 43):
        s.vl(x, 27, 28, T5)
    return s.outline()


@obj('coffee_machine', 1, 1, 'staff')
def coffee_machine():
    s = S(24, 39)
    # bänkskåp
    s.r(2, 22, 21, 36, W2)
    s.vl(2, 22, 36, W1)
    s.vl(21, 22, 36, W3)
    s.fr(4, 24, 11, 34, W3)
    s.fr(13, 24, 19, 34, W3)
    s.vl(10, 28, 30, M3)
    s.vl(14, 28, 30, M3)
    s.hl(5, 10, 25, W1)
    s.hl(14, 18, 25, W1)
    s.r(2, 36, 21, 37, M3)
    s.r(1, 19, 22, 21, T1)
    s.hl(1, 22, 19, T0)
    s.hl(1, 22, 21, T3)
    # bryggare
    s.r(3, 5, 14, 18, K2)
    s.r(4, 5, 13, 8, R1)
    s.hl(4, 13, 5, '#ea6a5c')
    s.r(11, 9, 13, 17, R1)
    s.vl(13, 9, 17, R2)
    s.r(4, 17, 13, 18, M4)
    s.hl(4, 13, 17, M3)
    s.p(12, 11, Y1)
    s.p(12, 13, G1)
    s.r(5, 3, 12, 5, B1)        # vattentank
    s.hl(5, 12, 3, W1)
    s.r(5, 4, 12, 5, B2)
    # kanna
    s.r(4, 10, 9, 16, GL1)
    s.r(4, 12, 9, 16, H2)
    s.hl(4, 9, 12, '#7a5236')
    s.p(4, 11, W1)
    s.p(5, 13, '#7a5236')
    s.vl(10, 11, 14, K)
    s.p(7, 9, H2)       # droppe
    # muggar och sockerskål
    mug(s, 15, 15, B2, K)
    mug(s, 16, 11, Y2, K)
    s.st(17, 16, ["www", "wrw"], {'w': W1, 'r': R1}) if False else None
    s.p(3, 20, H2)      # spill
    s.p(18, 20, W1)
    s.outline()
    # ånga
    for (x, y) in ((7, 1), (8, 0), (17, 8), (18, 7)):
        s.p(x, y, W1)
    return s


@obj('fridge', 1, 1, 'staff')
def fridge():
    s = S(24, 45)
    CRM, CRH, CRD = '#f3ecd8', '#fffaf0', '#d6cdb8'
    s.r(3, 2, 20, 41, CRM)
    s.hl(4, 19, 2, CRH)
    s.vl(3, 3, 41, CRH)
    s.r(18, 3, 20, 41, CRD)
    s.cl(3, 2)
    s.cl(20, 2)
    s.hl(3, 20, 13, '#b0a68e')
    s.hl(3, 20, 14, CRH)
    s.hl(3, 20, 41, '#b0a68e')
    # handtag
    s.r(16, 6, 17, 11, M3)
    s.vl(16, 6, 11, M1)
    s.r(16, 17, 17, 26, M3)
    s.vl(16, 17, 26, M1)
    # märke
    s.r(6, 4, 11, 5, C2)
    s.p(7, 4, C1)
    # lappar, magneter och en barnteckning
    s.r(5, 16, 9, 20, Y2)
    s.hl(5, 9, 20, Y3)
    s.hl(6, 8, 17, K2)
    s.hl(6, 7, 19, K2)
    s.p(7, 16, R1)
    s.r(11, 18, 14, 22, P2)
    s.hl(11, 14, 22, P3)
    s.p(12, 20, K2)
    s.p(12, 18, B3)
    s.r(5, 23, 12, 30, W1)
    s.hl(5, 12, 30, W3)
    s.st(6, 24, ["..r...", ".rrr.y", "rrrrr.", ".bbb..", ".bkb..", "gggggg"], {'r': R1, 'b': B2, 'k': K2, 'y': Y2, 'g': G2})
    s.p(6, 23, G3)
    s.p(11, 23, G3)
    s.r(6, 33, 9, 36, B1)
    s.hl(6, 9, 36, B2)
    s.p(7, 34, K2)
    s.p(8, 33, OR)
    s.st(12, 33, ["y.y", ".y.", "y.y"], {'y': OR})
    s.r(6, 8, 9, 10, G1)
    s.p(7, 8, Y2)
    # fötter
    s.r(4, 42, 6, 43, M4)
    s.r(17, 42, 19, 43, M4)
    # kaktus i kruka uppe på kylen
    return s.outline()


def _chair_side(s, x0, flip, tone=WOOD):
    """Trästol sedd från sidan. Ryggen ytterst."""
    bx = x0 if not flip else x0 + 7
    s.r(bx, 7, bx + 1, 21, tone[2])
    s.vl(bx, 7, 21, tone[1])
    s.r(x0, 19, x0 + 8, 21, tone[1])
    s.hl(x0, x0 + 8, 19, T0)
    s.hl(x0, x0 + 8, 21, tone[3])
    for x in (x0, x0 + 7):
        s.r(x, 22, x + 1, 31, tone[3])
        s.vl(x, 22, 31, tone[2])
    s.hl(x0 + 2, x0 + 6, 27, tone[3])
    s.r(bx, 9, bx + 1, 10, R1)
    s.r(bx, 13, bx + 1, 14, R1)


@obj('staff_table', 2, 1, 'staff')
def staff_table():
    s = S(48, 33)
    _chair_side(s, 1, False)
    _chair_side(s, 38, True)
    # bordsben
    s.r(22, 21, 25, 29, T3)
    s.vl(22, 21, 29, T2)
    s.r(17, 29, 30, 31, T3)
    s.hl(17, 30, 29, T2)
    s.hl(17, 30, 31, T4)
    # rutig duk
    s.r(8, 13, 39, 18, W1)
    for y in range(13, 19):
        for x in range(8, 40):
            if ((x // 2) + (y // 2)) % 2 == 0:
                s.p(x, y, R1 if (x // 2 + y // 2) % 4 == 0 else '#f08a7c')
    s.cl(8, 13)
    s.cl(39, 13)
    for x in range(8, 40):
        s.p(x, 19, W2 if (x // 2) % 2 else R2)
        if (x // 2) % 2 == 0:
            s.p(x, 20, W2)
    # kakburk
    s.r(19, 4, 26, 13, K)
    s.r(20, 6, 25, 13, GL1)
    s.r(19, 4, 26, 5, R1)
    s.hl(20, 25, 4, '#ea6a5c')
    s.r(22, 2, 23, 3, R1)
    for (x, y) in ((20, 9), (22, 8), (24, 9), (21, 11), (23, 11), (25, 12), (20, 12), (22, 12)):
        s.r(x, y, min(25, x + 1), y, T2)
        s.p(x, y, T4)
    s.vl(20, 6, 8, W1)
    # muggar, bulle på fat
    mug(s, 11, 11, B2, K)
    mug(s, 31, 12, Y2, K)
    s.p(12, 9, W1)
    s.p(13, 8, W1)
    s.r(27, 15, 34, 17, K2)
    s.r(27, 16, 34, 16, W1)
    s.hl(28, 33, 17, W2)
    s.st(29, 13, [".tttt.", "twtwtt", "tttttd"], {'t': T2, 'w': W1, 'd': T4}, K2)
    s.r(13, 16, 17, 17, W1)       # servett
    s.p(15, 16, P2)
    s.p(36, 15, T3)       # smulor
    s.p(24, 16, T3)
    return s.outline()


@obj('foosball', 2, 1, 'staff')
def foosball():
    s = S(48, 33)
    # ben
    for x in (6, 38):
        s.r(x, 24, x + 3, 31, T4)
        s.vl(x, 24, 31, T3)
        s.r(x, 30, x + 3, 31, M3)
    s.hl(10, 37, 28, T5)
    # låda
    s.r(4, 17, 43, 24, T3)
    s.hl(4, 43, 17, T4)
    s.vl(4, 17, 24, T2)
    s.vl(43, 17, 24, T4)
    s.hl(4, 43, 24, T5)
    s.r(20, 19, 27, 22, K2)       # bollucka
    s.p(25, 21, W1)
    # poängkulor
    for i in range(5):
        s.p(7 + i * 2, 20, R1 if i < 3 else W3)
        s.p(32 + i * 2, 20, B2 if i < 2 else W3)
    s.hl(6, 16, 21, M3)
    s.hl(31, 41, 21, M3)
    # sarg och plan
    s.r(3, 6, 44, 16, T2)
    s.hl(4, 43, 6, T0)
    s.hl(3, 44, 16, T3)
    s.cl(3, 6)
    s.cl(44, 6)
    s.r(6, 8, 41, 14, G2)
    s.hl(6, 41, 8, G3)
    s.vl(23, 8, 14, W1)
    s.fr(21, 10, 26, 13, W1)
    s.r(22, 11, 25, 12, G2)
    s.vl(23, 10, 13, W1)
    s.r(6, 10, 7, 12, W1)
    s.r(40, 10, 41, 12, W1)
    for x in range(8, 40, 4):
        s.vl(x, 9, 14, '#78c864') if (x // 4) % 2 else None
    # stänger med spelare; handtag växelvis bak och fram
    rods = [(9, R1, (9, 12)), (14, B2, (10, 13)), (19, R1, (9, 11, 13)), (28, B2, (9, 11, 13)), (33, R1, (10, 13)), (38, B2, (9, 12))]
    for i, (x, c, ys) in enumerate(rods):
        s.vl(x, 4, 18, M1)
        s.p(x, 16, M3)
        for y in ys:
            s.r(x - 1, y, x + 1, y + 1, c)
            s.p(x, y - 1, S1)
            s.p(x - 1, y, '#ea6a5c' if c == R1 else B1)
        if i % 2 == 0:
            s.r(x - 1, 18, x + 1, 21, K2)
            s.vl(x - 1, 18, 21, '#5a5060')
        else:
            s.r(x - 1, 1, x + 1, 4, K2)
            s.vl(x - 1, 1, 4, '#5a5060')
    s.p(25, 12, W1)
    s.p(26, 12, W3)
    return s.outline()


@obj('billiard', 2, 1, 'staff')
def billiard():
    """Biljardbord (Carl 13 dec: «billiarbord … ska göra det bättre personalrum»)."""
    s = S(48, 33)
    # ben
    for x in (5, 39):
        s.r(x, 23, x + 3, 31, T5)
        s.vl(x, 23, 31, T4)
        s.r(x - 1, 30, x + 4, 31, T6)
    s.r(9, 23, 38, 25, T5)
    s.hl(9, 38, 23, T4)
    # sarg i mörkt trä
    s.r(1, 5, 46, 22, T4)
    s.hl(1, 46, 5, T3)
    s.hl(1, 46, 22, T6)
    s.vl(1, 5, 22, T3)
    s.vl(46, 5, 22, T6)
    s.hl(2, 45, 6, T2)
    s.cl(1, 5)
    s.cl(46, 5)
    # filten
    s.r(4, 8, 43, 19, G3)
    s.hl(4, 43, 8, G4)
    s.vl(4, 8, 19, G4)
    s.r(5, 10, 42, 18, G3)
    for (x, y) in ((8, 12), (17, 16), (30, 11), (38, 15), (24, 13)):
        s.p(x, y, '#4a9a58')
    # hål i hörn och mitt
    for (x, y) in ((3, 7), (43, 7), (3, 19), (43, 19), (23, 7), (23, 19)):
        s.r(x, y, x + 1, y + 1, K)
    # diamanter på sargen
    for x in (12, 18, 29, 35):
        s.p(x, 6, W2)
        s.p(x, 21, T2)
    # bollarna: triangel + vit kula
    tri = [(32, 12, Y2), (34, 11, R1), (34, 13, B3), (36, 10, P4), (36, 12, K), (36, 14, OR), (38, 11, G2), (38, 13, R2)]
    for (x, y, c) in tri:
        s.r(x, y, x + 1, y + 1, c)
        s.p(x, y, W1 if c != K else W4)
    s.r(13, 13, 14, 14, W1)
    s.p(14, 14, W3)
    # kön snett över bordet
    s.ln(2, 16, 15, 14, T1)
    s.ln(2, 17, 15, 15, T3)
    s.p(15, 14, B2)
    # kritbit
    s.r(42, 4, 44, 5, B2)
    return s.outline()


@obj('tv_set', 1, 1, 'staff')
def tv_set():
    """Tv på ett lågt skåp – rutan lyser. Personalen tittar från soffan eller stolarna."""
    s = S(24, 39)
    # skåpet
    s.r(2, 27, 21, 37, T3)
    s.hl(2, 21, 27, T2)
    s.hl(2, 21, 37, T5)
    s.vl(21, 27, 37, T4)
    s.vl(11, 29, 35, T5)
    s.p(9, 32, Y3)
    s.p(14, 32, Y3)
    s.r(3, 38, 4, 38, T6)
    s.r(19, 38, 20, 38, T6)
    # tv-lådan
    s.r(1, 8, 22, 26, T4)
    s.hl(1, 22, 8, T3)
    s.vl(1, 8, 26, T3)
    s.hl(1, 22, 26, T6)
    s.vl(22, 8, 26, T6)
    # bildrutan (rundade hörn) som lyser blått
    s.r(3, 10, 16, 24, K2)
    s.r(4, 11, 15, 23, B3)
    s.r(5, 12, 14, 22, B2)
    s.hl(5, 14, 14, B1)
    s.hl(6, 12, 18, B1)
    s.r(7, 16, 9, 20, Y2)   # en figur på rutan
    s.p(8, 15, S1)
    s.p(5, 12, W1)
    s.p(6, 12, W1)
    s.p(5, 13, W1)
    s.cl(3, 10)
    s.cl(16, 10)
    s.cl(3, 24)
    s.cl(16, 24)
    # rattarna
    s.r(18, 12, 20, 14, W3)
    s.p(19, 13, K2)
    s.r(18, 17, 20, 19, W3)
    s.p(19, 18, K2)
    for y in (21, 23):
        s.hl(18, 20, y, T6)
    # antenn
    s.ln(11, 7, 6, 1, M3)
    s.ln(12, 7, 17, 1, M3)
    s.r(10, 6, 13, 7, M4)
    s.p(6, 1, R1)
    s.p(17, 1, R1)
    return s.outline()
