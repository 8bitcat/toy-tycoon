# -*- coding: utf-8 -*-
"""Whiteboard, prototypverkstad, lekrum."""
from pal import *
from reg import obj

MG, MGH, MGD = '#4f9a6a', '#74b888', '#356e4c'   # maskingrön
RH = '#ea6a5c'


@obj('whiteboard', 2, 0, 'lab', wall=True)
def whiteboard():
    s = S(48, 24)
    s.r(1, 2, 46, 19, M2)
    s.hl(1, 46, 2, M1)
    s.hl(1, 46, 19, M3)
    s.r(3, 4, 44, 17, W1)
    s.hl(3, 44, 4, W2)
    # robotskiss
    s.st(6, 5, ["...b...",
                "..bbb..",
                ".b...b.",
                ".b.b.b.",
                ".bbbbb.",
                "b.bbb.b",
                "b.b.b.b",
                "..bbb..",
                "..b.b..",
                ".bb.bb."], {'b': B3})
    s.p(8, 8, R1)
    s.p(10, 8, R1)
    # pilar och ett kugghjul
    s.hl(15, 20, 8, R1)
    s.st(19, 6, ["r.", ".r", "rr", ".r", "r."], {'r': R1})
    s.st(23, 5, [".g.g.", "ggggg", ".g.g.", "ggggg", ".g.g."], {'g': G3})
    s.hl(15, 21, 13, R1)
    s.p(20, 12, R1)
    s.p(20, 14, R1)
    # formler och diagram
    for (x, y, n) in ((30, 6, 6), (31, 8, 4), (30, 10, 7)):
        for i in range(0, n, 2):
            s.hl(x + i * 1, x + i, y, K2)
        s.hl(x, x + n, y, '#6a6478')
        s.p(x + n // 2, y, W1)
    s.ln(23, 16, 28, 12, B2)
    s.ln(28, 12, 31, 14, B2)
    s.ln(31, 14, 36, 12, B2)
    s.r(39, 5, 43, 9, Y2)
    s.hl(39, 43, 9, Y3)
    s.hl(40, 42, 7, K2)
    s.p(41, 5, R1)
    s.r(38, 12, 42, 15, P1)
    s.p(40, 13, R1)
    s.p(5, 16, G2)
    # pennhylla
    s.r(4, 20, 43, 21, M3)
    s.hl(4, 43, 20, M1)
    s.hl(8, 12, 20, R1)
    s.hl(15, 19, 20, B3)
    s.hl(22, 26, 20, G3)
    s.r(34, 19, 39, 20, W3)      # tavelsudd
    s.hl(34, 39, 19, K2)
    return s.outline()


# ================= PROTOTYPVERKSTAD =================

@obj('workbench', 2, 1, 'proto')
def workbench():
    s = S(48, 36)
    r = rng('wb')
    # ben och hyllplan
    for x0 in (3, 40):
        s.r(x0, 21, x0 + 4, 34, T3)
        s.vl(x0, 21, 34, T2)
        s.vl(x0 + 4, 21, 34, T4)
    s.r(8, 28, 39, 30, T2)
    s.hl(8, 39, 28, T1)
    s.hl(8, 39, 30, T4)
    s.r(8, 22, 39, 27, '#5c3524')     # mörkt under bänken
    # verktygslåda och plankor på hyllan
    s.r(11, 22, 24, 27, K)
    s.box(12, 23, 23, 27, R1, '#ea6a5c', R2)
    s.hl(12, 23, 24, R2)
    s.r(16, 21, 19, 22, M3)
    s.r(17, 25, 18, 26, Y2)
    s.r(27, 24, 38, 27, K)
    s.box(27, 25, 37, 27, T1, T0, T3)
    s.box(29, 23, 38, 24, T2, T0, T4)
    s.p(36, 26, T3)
    # tjock skiva
    s.r(1, 13, 46, 18, T1)
    s.hl(2, 45, 13, T0)
    s.hl(1, 46, 18, T2)
    s.r(1, 19, 46, 20, T3)
    s.hl(1, 46, 20, T4)
    for x in (12, 24, 35):
        s.vl(x, 19, 20, T4)
    for _ in range(8):
        x = r.randint(3, 40)
        s.hl(x, x + r.randint(2, 4), r.randint(14, 17), T2)
    # skruvstycke
    s.r(2, 8, 10, 14, K)
    s.r(3, 9, 5, 13, M3)
    s.r(7, 9, 9, 13, M3)
    s.vl(3, 9, 13, M1)
    s.vl(7, 9, 13, M1)
    s.r(5, 11, 7, 12, M4)
    s.r(2, 14, 10, 15, M4)
    s.hl(2, 10, 14, M2)
    s.hl(10, 13, 11, M1)
    s.r(13, 9, 13, 13, R1)
    # halvbyggd träbil: framhjulet sitter, bakhjulet ligger bredvid
    s.st(15, 5, ["....ttttt....",
                 "...tlllllt...",
                 "...tlddlddt..",
                 "ttttlllllltt.",
                 "tllllllllllld",
                 "tllllllllllld",
                 "tdddddddddddd"], {'t': T0, 'l': T1, 'd': T3}, K)
    wheel(s, 25, 12, 2, K, R1, R1)
    s.p(25, 12, Y2)
    s.p(24, 11, RH)
    s.r(18, 11, 19, 12, T5)         # tom hjulaxel
    s.el(29, 14, 33, 17, K)
    s.el(30, 14, 32, 16, R1)
    s.p(31, 15, Y2)
    # hammare
    s.ln(34, 16, 40, 12, K)
    s.ln(34, 15, 40, 11, T3)
    s.r(39, 8, 43, 11, K)
    s.r(40, 9, 42, 10, M2)
    s.p(40, 9, M1)
    # skruvmejsel, penna, spån
    s.hl(36, 39, 17, Y2)
    s.hl(40, 43, 17, M2)
    s.hl(13, 16, 16, OR)
    s.p(12, 16, K)
    for (x, y) in ((22, 15), (24, 16), (26, 14), (20, 17), (44, 15), (11, 17), (27, 17), (45, 17)):
        s.p(x, y, Y1)
    s.st(23, 16, ["yy", "y."], {'y': T0})
    # sågspån på golvet
    s.p(20, 33, Y1)
    s.p(22, 34, T1)
    s.p(30, 33, Y1)
    return s.outline()


@obj('lathe', 2, 1, 'proto', frames=2)
def lathe(f):
    s = S(48, 36)
    # sockel
    s.r(2, 22, 45, 32, MG)
    s.hl(2, 45, 22, MGD)
    s.vl(2, 22, 32, MGH)
    s.r(40, 23, 45, 32, MGD)
    s.fr(5, 24, 16, 31, MGD)
    s.hl(6, 15, 25, MGH)
    s.p(14, 28, Y2)
    for y in (25, 27, 29):
        s.hl(21, 28, y, MGD)
    s.r(32, 24, 38, 30, K)
    s.r(33, 25, 37, 29, W2)
    s.r(34, 26, 34, 26, G1 if f else G3)
    s.r(36, 26, 36, 26, R1)
    s.hl(34, 36, 28, M3)
    s.r(3, 33, 8, 34, M4)
    s.r(39, 33, 44, 34, M4)
    # spånlåda
    s.r(18, 31, 30, 33, M3)
    s.hl(18, 30, 31, M1)
    # bädd
    s.r(8, 18, 44, 21, M2)
    s.hl(8, 44, 18, M1)
    s.hl(8, 44, 20, M3)
    s.hl(8, 44, 21, M4)
    # spindeldocka
    s.r(2, 6, 13, 21, MG)
    s.hl(3, 12, 6, MGH)
    s.vl(2, 6, 21, MGH)
    s.vl(13, 7, 21, MGD)
    s.cl(2, 6)
    s.el(4, 8, 10, 14, MGD)
    s.el(5, 9, 9, 13, M2)
    s.p(7 + (1 if f else -1), 11 + (0 if f else 0), M4)
    s.p(7, 11 + (1 if f else -1), M4)
    s.p(7, 11, M1)
    s.r(4, 16, 6, 17, R1)
    s.hl(4, 6, 16, '#ea6a5c')
    s.r(8, 16, 9, 17, G1)
    s.st(9, 3, [".y.", "yyy", "kkk"], {'y': Y2, 'k': M4}, K)   # liten lampa
    # chuck
    s.r(14, 10, 17, 16, K)
    s.r(14, 11, 16, 15, M3)
    s.hl(14, 16, 11 + f, M1)
    s.hl(14, 16, 14 - f, M4)
    # arbetsstycke: ett svarvat träben
    prof = [2, 2, 3, 3, 2, 1, 1, 2, 3, 3, 3, 2, 1, 2, 2, 3, 2, 2]
    for i, h in enumerate(prof):
        x = 18 + i
        s.vl(x, 13 - h - 1, 13 + h + 1, K)
        s.vl(x, 13 - h, 13 + h, T1)
        s.p(x, 13 - h, T0)
        s.p(x, 13 + h, T3)
        if (i + f * 2) % 4 == 0:
            s.vl(x, 13 - h + 1, 13 + h - 1, T2)
    # dubbdocka
    s.r(37, 9, 44, 17, MG)
    s.hl(37, 44, 9, MGH)
    s.vl(44, 10, 17, MGD)
    s.r(35, 12, 36, 14, M1)
    s.p(35, 12, M3)
    s.p(35, 14, M3)
    s.el(41, 4, 46, 9, K)
    s.el(42, 5, 45, 8, M2)
    s.p(43 + f, 6, M4)
    # stålhållare och stål
    s.r(23, 17, 27, 19, M4)
    s.hl(23, 27, 17, M3)
    s.ln(25, 17, 26, 15, M1)
    # spån som flyger
    chips = [((27, 9), (29, 7), (24, 20), (30, 17)), ((28, 8), (31, 6), (26, 6), (22, 20), (31, 19))][f]
    for (x, y) in chips:
        s.p(x, y, Y1)
    s.outline()
    for (x, y) in [((30, 4), (25, 5)), ((33, 3), (23, 4), (29, 3))][f]:
        s.p(x, y, T0)
    return s


@obj('printer3d', 1, 1, 'proto', frames=2)
def printer3d(f):
    s = S(24, 36)
    # litet bord med trådrullar i
    s.r(2, 24, 21, 26, T1)
    s.hl(2, 21, 24, T0)
    s.hl(2, 21, 26, T3)
    s.r(3, 27, 20, 34, T2)
    s.r(5, 28, 18, 33, T5)
    s.vl(3, 27, 34, T1)
    s.vl(20, 27, 34, T4)
    wheel(s, 8, 31, 2, B2, W1, B3)
    wheel(s, 14, 31, 2, G2, W1, G3)
    s.p(18, 33, Y2)
    # ram
    s.r(3, 5, 20, 23, M4)
    s.r(5, 7, 18, 20, '#e9eef3')
    s.r(5, 7, 18, 8, M1)
    for (x, y) in ((3, 5), (20, 5), (3, 23), (20, 23)):
        s.r(x - (1 if x > 10 else 0), y - (1 if y > 10 else 0), x + (0 if x > 10 else 1), y + (0 if y > 10 else 1), OR)
    s.hl(5, 18, 5, '#6a7488')
    # display
    s.r(5, 21, 10, 22, B1)
    s.p(6 + f * 2, 21, B3)
    s.p(16, 22, G1 if f else G3)
    s.p(18, 22, R1)
    # skena och skrivhuvud
    s.hl(5, 18, 10, M3)
    hx = 7 + f * 5
    hyy = 9
    s.r(hx - 1, hyy - 1, hx + 4, hyy + 4, K)
    s.r(hx, hyy, hx + 3, hyy + 2, OR)
    s.hl(hx, hx + 3, hyy, '#f9a060')
    s.r(hx + 1, hyy + 3, hx + 2, hyy + 3, M3)
    # bädd
    s.r(6, 19, 17, 20, M2)
    s.hl(6, 17, 19, M1)
    # figuren som växer fram (en liten grön robot)
    rows = ["..g..",
            ".ggg.",
            ".gkg.",
            "ggggg",
            "g.g.g",
            ".ggg.",
            ".g.g."]
    n = 3 if f == 0 else 5
    part = rows[len(rows) - n:]
    fy = 19 - n
    s.st(9, fy, part, {'g': G2, 'k': K}, G4)
    if f:
        s.p(hx + 1, hyy + 4, G1)
    # trådrulle på toppen
    wheel(s, 15, 3, 2, R1, W1, R2)
    s.ln(13, 4, hx + 1, 7, R1)
    return s.outline()


@obj('tool_wall', 2, 0, 'proto', wall=True)
def tool_wall():
    s = S(48, 24)
    s.r(1, 2, 46, 21, T3)
    s.hl(1, 46, 2, T1)
    s.hl(1, 46, 21, T5)
    s.r(3, 4, 44, 19, '#ecca94')
    for y in range(5, 19, 3):
        for x in range(4, 44, 3):
            s.p(x, y, T3)
    s.hl(3, 44, 4, T3)
    W = W1
    # hammare
    s.st(4, 6, ["mmmmm", "mmmmm", "..t..", "..t..", "..t..", "..t..", "..t..", "..r..", "..r.."], {'m': M3, 't': T3, 'r': R1}, W)
    s.hl(4, 8, 6, M1)
    # såg
    s.st(11, 6, ["tt........", "t.mmmmmmm.", "ttmmmmmmmm", "..m.m.m.m."], {'t': T4, 'm': M1}, W)
    s.hl(13, 20, 8, M2)
    # skiftnyckel
    s.st(12, 12, ["m.m", "mmm", ".m.", ".m.", ".m.", "mmm", "m.m"], {'m': M2}, W)
    # skruvmejslar
    for i, c in enumerate([R1, Y2, B2]):
        x = 18 + i * 4
        s.st(x, 11, ["c", "c", "c", "m", "m", "m", "m"], {'c': c, 'm': M2}, W)
    # tång
    s.st(30, 6, ["m.m", "m.m", ".m.", "r.r", "r.r", "r.r"], {'m': M3, 'r': R1}, W)
    # tom kontur: någon har lånat saxen
    s.st(35, 5, [".w.w.", ".w.w.", "..w..", ".w.w.", "w.w.w", ".w.w."], {'w': W})
    # vinkelhake och måttband
    s.st(30, 14, ["y....", "yy...", "y.y..", "yyyyy"], {'y': Y2}, W)
    s.st(37, 13, [".yyy.", "yyyyy", "yykyy", "yyyyy", ".yyy."], {'y': Y2, 'k': K2}, W)
    s.p(42, 16, M1)
    s.p(43, 16, M1)
    # borrmaskin
    s.st(40, 5, ["ccccm", "ccc..", ".c...", ".c..."], {'c': C2, 'm': M2}, W)
    # lapp
    s.r(24, 5, 27, 8, Y1)
    s.hl(24, 27, 8, Y3)
    s.p(25, 6, K2)
    return s.outline()


# ================= LEKRUMMET =================

def _kidchair(s, x0, c, hi, sh, flip=False):
    """Liten barnstol, 9 bred. Ryggen till vänster (eller höger om flip)."""
    bx = x0 + 7 if flip else x0
    s.r(bx, 9, bx + 1, 19, c)
    s.vl(bx if not flip else bx + 1, 9, 19, hi)
    s.r(x0, 17, x0 + 8, 19, c)
    s.hl(x0, x0 + 8, 17, hi)
    s.hl(x0, x0 + 8, 19, sh)
    for x in (x0, x0 + 7):
        s.r(x, 20, x + 1, 27, sh)
    s.p(bx, 9, hi)


@obj('play_table', 2, 1, 'play')
def play_table():
    s = S(48, 30)
    _kidchair(s, 2, R1, '#ea6a5c', R2)
    _kidchair(s, 37, G2, G1, G3, flip=True)
    # bord
    for x in (13, 33):
        s.r(x, 20, x + 1, 27, B3)
        s.vl(x, 20, 27, B2)
    s.r(10, 12, 37, 17, Y2)
    s.hl(11, 36, 12, Y1)
    s.cl(10, 12)
    s.cl(37, 12)
    s.r(10, 18, 37, 19, B2)
    s.hl(10, 37, 19, B3)
    # klosstorn
    block(s, 13, 9, R1, '#ea6a5c', R2, 4)
    block(s, 18, 9, B2, B1, B3, 4)
    block(s, 15, 4, G2, G1, G3, 4)
    s.st(16, 1, [".y.", "yyy", "yyy"], {'y': Y2}, K)
    s.p(14, 10, W1)
    s.p(19, 10, W1)
    # teckning och kritor
    s.r(23, 13, 30, 16, W1)
    s.st(24, 13, ["r.r.", ".r..", "bbbg"], {'r': R1, 'b': B2, 'g': G2})
    s.hl(31, 33, 16, R1)
    s.hl(31, 33, 14, B3)
    s.p(34, 14, S1)
    s.p(34, 16, S1)
    # bil och nalle
    car(s, 24, 7, OR, B1, K)
    teddy_s(s, 32, 7, T3, T1, K)
    # tappad kloss på golvet
    block(s, 22, 24, P2, P1, P3, 3)
    return s.outline()


@obj('toy_chest', 1, 1, 'play')
def toy_chest():
    s = S(24, 30)
    # uppfällt lock
    s.r(2, 3, 21, 11, R2)
    s.r(3, 4, 20, 10, '#7c2630')
    s.hl(2, 21, 3, R1)
    s.vl(2, 3, 11, R1)
    s.vl(21, 3, 11, R1)
    s.p(2, 3, Y3)
    s.p(21, 3, Y3)
    # leksaker som sticker upp
    teddy(s, 4, 7, T3, T1, K)
    rocket(s, 14, 5, K)
    s.st(11, 10, [".bbb.", "bwbbb", "bbbyb", "bbbbb"], {'b': B2, 'w': W1, 'y': Y2}, K)
    s.ln(19, 14, 21, 8, K)
    s.ln(19, 13, 20, 9, M1)       # svärd av skum
    s.p(20, 13, Y2)
    s.p(18, 13, Y2)
    # kistan
    s.r(2, 15, 21, 28, R1)
    s.hl(2, 21, 15, '#ea6a5c')
    s.hl(2, 21, 16, R2)
    s.vl(2, 16, 28, '#ea6a5c')
    s.vl(21, 16, 28, R2)
    s.hl(2, 21, 28, R2)
    for x in (8, 15):
        s.vl(x, 17, 27, R2)
    s.hl(3, 20, 22, R2)
    for (x, y) in ((2, 15), (21, 15), (2, 28), (21, 28)):
        s.r(min(x, 20), min(y, 27), min(x, 20) + 1, min(y, 27) + 1, Y3)
    s.r(10, 17, 13, 20, Y2)
    s.fr(10, 17, 13, 20, Y3)
    s.p(11, 19, K)
    s.st(4, 23, [".y.", "yyy", ".y."], {'y': Y2})
    s.st(17, 23, [".y.", "yyy", ".y."], {'y': Y2})
    s.p(12, 24, Y1)
    return s.outline()


@obj('observer_desk', 1, 1, 'play')
def observer_desk():
    s = S(24, 36)
    # kropp
    s.r(4, 19, 19, 32, T2)
    s.vl(4, 19, 32, T1)
    s.vl(19, 19, 32, T4)
    s.fr(6, 21, 17, 30, T3)
    s.r(3, 32, 20, 34, T4)
    s.hl(3, 20, 32, T3)
    # klistermärkestabell på framsidan
    s.r(7, 22, 16, 29, W1)
    s.hl(7, 16, 29, W3)
    for j, y in enumerate((23, 25, 27)):
        s.p(8, y, K2)
        for i, x in enumerate((10, 12, 14)):
            if (i + j) % 4 != 3:
                s.p(x, y, [Y2, G2, R1, B2][(i + j * 2) % 4])
    # lutande skiva
    s.r(2, 11, 21, 18, T1)
    s.hl(3, 20, 11, T0)
    s.hl(2, 21, 17, T2)
    s.hl(2, 21, 18, T3)
    s.cl(2, 11)
    s.cl(21, 11)
    # skrivplatta med anteckningar
    s.r(4, 8, 13, 17, K)
    s.r(5, 9, 12, 16, T3)
    paper(s, 6, 10, 11, 16, ink=B3)
    s.r(7, 8, 10, 9, M2)
    s.p(7, 12, G2)
    s.p(7, 14, R1)
    s.ln(14, 16, 17, 13, K)
    s.ln(14, 15, 17, 12, Y2)
    # kaffekopp och stoppur
    mug(s, 15, 7, C2, K)
    s.p(16, 5, W1)
    s.p(17, 4, W1)
    s.st(17, 13, [".k.", "www", "wkw", "www"], {'w': W1, 'k': K2}, K)
    return s.outline()


@obj('beanbag', 1, 1, 'play')
def beanbag():
    s = S(24, 24)
    PD = '#6e4488'
    s.el(2, 9, 21, 22, P4)
    s.el(5, 3, 18, 15, P4)
    s.el(3, 9, 20, 20, P3)
    s.el(6, 4, 17, 13, P3)
    # ljus sida uppe till vänster
    s.el(7, 5, 13, 9, P2)
    s.el(4, 11, 10, 15, P2)
    s.p(8, 6, P1)
    s.p(9, 5, P1)
    s.p(5, 12, P1)
    # gropen där man sitter
    s.el(9, 11, 17, 16, P4)
    s.el(10, 11, 17, 14, PD)
    s.hl(10, 16, 16, P3)
    # sömmar
    for (x, y) in ((12, 3), (12, 4), (11, 5), (11, 6), (18, 13), (19, 14), (19, 15), (4, 17), (5, 18), (6, 19)):
        s.p(x, y, PD)
    for x in range(6, 18, 2):
        s.p(x, 21, PD)
    # lapp med stygn
    s.r(14, 17, 18, 20, Y2)
    s.hl(14, 18, 20, Y3)
    s.p(16, 18, R1)
    s.p(13, 18, W1)
    s.p(19, 19, W1)
    s.p(16, 16, W1)
    return s.outline()


@obj('ball_pit', 2, 1, 'play')
def ball_pit():
    s = S(48, 30)
    r = rng('pit')
    # bakre kant
    s.r(2, 6, 45, 10, B2)
    s.hl(3, 44, 6, B1)
    s.cl(2, 6)
    s.cl(45, 6)
    # bollar
    s.r(4, 9, 43, 20, B4)
    cols = [(R1, '#f08a7c', R2), (Y2, Y1, Y3), (G2, G1, G3), (B2, B1, B3), (P2, P1, P3), (OR, '#f9a060', R1), (C1, W1, C2)]
    spots = []
    for row in range(4):
        y = 8 + row * 3
        for i in range(11):
            x = 4 + i * 4 + (2 if row % 2 else 0) + r.randint(-1, 0)
            spots.append((x, y + r.randint(0, 1)))
    spots += [(10, 5), (30, 4), (38, 6), (20, 6)]
    last = None
    for (x, y) in spots:
        c = r.choice([k for k in cols if k is not last])
        last = c
        x = max(3, min(41, x))
        s.st(x, y, [".cc.", "chcc", "cccs", ".ss."], {'c': c[0], 'h': c[1], 's': c[2]}, K2)
    # sidor och framkant (stoppad)
    s.r(2, 10, 4, 27, B2)
    s.vl(2, 10, 27, B1)
    s.r(43, 10, 45, 27, B3)
    s.r(2, 19, 45, 27, B2)
    s.hl(2, 45, 19, B1)
    s.hl(2, 45, 20, B1)
    s.hl(2, 45, 27, B3)
    s.r(2, 26, 45, 26, B3)
    for x in (13, 24, 35):
        s.vl(x, 21, 26, B3)
        s.vl(x + 1, 21, 26, B1)
    for i, x in enumerate((6, 17, 28, 38)):
        c = [Y2, P2, G1, Y2][i]
        s.st(x, 22, [".c.", "ccc", ".c."], {'c': c})
    # en boll som trillat över kanten
    s.st(21, 16, [".cc.", "chcc", "cccs", ".ss."], {'c': R1, 'h': '#f08a7c', 's': R2}, K)
    s.r(2, 28, 4, 28, B4)
    s.r(43, 28, 45, 28, B4)
    return s.outline()


@obj('mirror_window', 2, 0, 'play', wall=True)
def mirror_window():
    s = S(48, 24)
    s.r(1, 3, 46, 20, W2)
    s.hl(1, 46, 3, W1)
    s.hl(1, 46, 20, W4)
    s.vl(46, 3, 20, W3)
    D0, D1, D2 = '#2c3650', '#3b4a6a', '#52648a'
    s.r(3, 5, 44, 18, D0)
    s.hl(3, 44, 5, K)
    s.vl(3, 5, 18, K)
    # svaga spegelbilder: ett barn med ballong och en nalle
    s.st(24, 9, [".ooo.", "ooooo", ".ooo.", "..o..", ".ooo.", "ooooo", ".ooo.", ".o.o."], {'o': D1})
    s.st(31, 6, [".oo.", "oooo", "oooo", ".oo.", "..o.", ".o..", ".o.."], {'o': D1})
    s.st(36, 12, ["o...o", "ooooo", "ooooo", ".ooo.", "ooooo", "ooooo"], {'o': D1})
    # blänk
    for (x, y, n) in ((6, 16, 10), (9, 16, 10), (10, 16, 9), (18, 12, 6), (40, 10, 4)):
        for i in range(n):
            if 4 <= x + i <= 44 and 6 <= y - i <= 18:
                s.p(x + i, y - i, D2 if n > 6 else D1)
    s.p(8, 7, W1)
    s.p(9, 7, B1)
    s.p(8, 8, B1)
    # liten skylt under
    s.r(20, 20, 27, 21, Y2)
    s.hl(21, 26, 21, Y3)
    return s.outline()
