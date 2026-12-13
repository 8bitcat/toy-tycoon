# -*- coding: utf-8 -*-
"""Fabriksgolvet: maskiner med två bildrutor."""
from pal import *
from reg import obj

MG, MGH, MGD = '#4f9a6a', '#74b888', '#356e4c'   # maskingrön
HZ = '#3a3438'


def hazard(s, x0, y0, x1, y1, ph=0):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            s.p(x, y, Y2 if ((x + y + ph) // 3) % 2 == 0 else HZ)


@obj('saw_bench', 2, 1, 'factory', frames=2)
def saw_bench(f):
    s = S(48, 36)
    # stativ
    s.r(4, 21, 43, 31, MG)
    s.hl(4, 43, 21, MGD)
    s.vl(4, 21, 31, MGH)
    s.r(39, 22, 43, 31, MGD)
    for y in (24, 26, 28):
        s.hl(8, 16, y, MGD)
    s.r(20, 23, 29, 30, K)
    s.r(21, 24, 28, 29, W2)
    s.r(22, 25, 24, 27, G2 if f else G3)
    s.r(26, 25, 27, 27, R1)
    s.hl(22, 27, 28, M3)
    hazard(s, 32, 27, 38, 29)
    s.r(5, 32, 8, 34, M4)
    s.r(39, 32, 42, 34, M4)
    # sågspån som samlas under
    s.st(12, 31, ["..yy..", ".yyyy.", "yyyyyy"], {'y': T0}, None)
    s.p(14, 32, Y1)
    s.p(16, 33, T1)
    # bord
    s.r(1, 14, 46, 19, M1)
    s.hl(1, 46, 14, W1)
    s.hl(1, 46, 19, M2)
    s.r(1, 20, 46, 20, M3)
    s.hl(14, 32, 16, M3)            # spåret
    # anhåll
    s.r(1, 12, 46, 13, M3)
    s.hl(1, 46, 12, M2)
    # planka som matas in från höger, avsågad bit till vänster
    s.r(25, 10, 45, 13, T1)
    s.hl(25, 45, 10, T0)
    s.hl(25, 45, 13, T3)
    for x in (30, 36, 41):
        s.hl(x, x + 2, 11, T2)
    s.r(5, 10, 16, 13, T1)
    s.hl(5, 16, 10, T0)
    s.hl(5, 16, 13, T3)
    s.vl(16, 10, 13, T2)
    s.vl(25, 10, 13, T2)
    # klinga
    cx, cy = 21, 15
    for dy in range(-8, 1):
        w = int((64 - dy * dy) ** .5 + .5)
        for dx in range(-w, w + 1):
            d2 = dx * dx + dy * dy
            if d2 >= 49:
                tooth = ((dx + dy * 2 + f * 2) % 4) < 2
                if tooth:
                    s.p(cx + dx, cy + dy, M3)
            else:
                s.p(cx + dx, cy + dy, M2 if d2 > 16 else M1)
    for i in range(6):
        s.p(cx - 5 + i + f, cy - 6 + i, W1)
    s.r(cx - 1, cy - 2, cx + 1, cy - 1, M4)
    # klingskydd
    s.st(cx - 6, 3, ["....rrrrr....", "..rrhhhhhrr..", ".rrr.....rrr.", "rr.........rr"], {'r': R1, 'h': '#f08a7c'})
    s.ln(cx + 6, 6, 44, 3, M3)
    s.r(43, 3, 45, 9, M3)
    # sågspån
    s.st(9, 16, [".yy.y", "yyyyy"], {'y': T0})
    s.p(34, 17, T0)
    s.p(11, 15, Y1)
    s.p(30, 18, Y1)
    s.outline()
    for (x, y) in [((15, 7), (12, 5), (17, 4)), ((14, 6), (11, 8), (16, 3), (13, 3), (28, 7))][f]:
        s.p(x, y, T0)
    return s


@obj('sewing_station', 2, 1, 'factory', frames=2)
def sewing_station(f):
    s = S(48, 36)
    # stålstativ med pedal
    for x in (3, 43):
        s.r(x, 21, x + 1, 34, M3)
        s.vl(x, 21, 34, M2)
    s.hl(5, 42, 31, M3)
    s.r(16, 31 - f, 27, 33, M4)
    s.hl(16, 27, 31 - f, M2)
    s.r(20, 23, 27, 27, M4)       # motor
    s.hl(20, 27, 23, M3)
    s.p(25, 25, R1)
    s.ln(28, 25, 34, 21, K2)
    # korg med färdiga nallar
    s.r(33, 25, 42, 33, T2)
    for y in range(26, 33, 2):
        for x in range(33 + (y // 2) % 2, 43, 2):
            s.p(x, y, T4)
    s.hl(33, 42, 25, T0)
    s.hl(33, 42, 33, T4)
    teddy_s(s, 34, 20, P2, P1, K)
    teddy_s(s, 38, 21, T3, T1, K)
    # bordsskiva
    s.r(1, 15, 46, 19, T1)
    s.hl(2, 45, 15, T0)
    s.hl(1, 46, 19, T2)
    s.r(1, 20, 46, 20, T3)
    # tygrulle på ställ
    s.r(3, 4, 9, 15, P2)
    s.vl(3, 4, 15, P1)
    s.r(8, 4, 9, 15, P3)
    s.r(4, 3, 8, 3, P1)
    s.r(5, 2, 7, 2, T4)
    for y in (6, 9, 12):
        s.p(5, y, W1)
        s.p(7, y + 1, W1)
    s.r(2, 15, 10, 16, M3)
    # tyget löper till maskinen
    for x in range(10, 25):
        y = 13 + ((x + f) // 3) % 2 if x < 17 else 14
        s.r(x, y, x, 16, P2)
        s.p(x, y, P1)
        if (x + f) % 4 == 0:
            s.p(x, 15, W1)
    s.r(17, 15, 26, 17, P2)
    s.hl(17, 26, 17, P3)
    s.p(20, 16, W1)
    s.p(24, 16, W1)
    # symaskin
    s.r(18, 13, 39, 15, W2)
    s.hl(18, 39, 15, W3)
    s.r(33, 3, 38, 13, W1)
    s.vl(38, 4, 13, W3)
    s.r(19, 3, 38, 7, W1)
    s.hl(20, 37, 3, '#ffffff')
    s.hl(19, 34, 7, W3)
    s.r(19, 3, 23, 10, W1)
    s.hl(19, 23, 10, W3)
    s.vl(19, 4, 9, '#ffffff')
    s.cl(19, 3)
    s.cl(38, 3)
    s.r(25, 4, 30, 6, R1)           # märkesskylt utan text
    s.p(26, 5, Y2)
    s.p(29, 5, Y2)
    s.r(35, 9, 36, 10, K2)
    # nål
    ny = 11 + f * 2
    s.vl(21, 11, ny, M3)
    s.p(21, ny + 1, M1)
    s.r(20, 14, 22, 14, M3)
    # handhjul
    s.r(39, 4, 41, 9, M3)
    s.vl(39, 4 + f, 5 + f, M1)
    s.vl(41, 7 - f, 8 - f, M4)
    # trådrullar
    s.st(27, 0, ["rrr", "rrr", "www"], {'r': C2, 'w': W2}, K)
    s.st(32, 0, ["rrr", "rrr", "www"], {'r': Y2, 'w': W2}, K)
    s.ln(27, 2, 22, 3, C1)
    # sax och nåldyna
    s.st(11, 16, ["m.m", ".m.", "r.r"], {'m': M3, 'r': R1})
    s.st(42, 12, [".m.m", ".rrr", "rrrr"], {'m': M1, 'r': R1}, K)
    return s.outline()


@obj('tin_press', 2, 1, 'factory', frames=2)
def tin_press(f):
    s = S(48, 48)
    # fot
    s.r(3, 38, 36, 46, B3)
    s.hl(3, 36, 38, B2)
    s.vl(3, 38, 46, B2)
    s.r(32, 39, 36, 46, B4)
    hazard(s, 4, 43, 35, 45)
    s.hl(3, 36, 46, B4)
    s.r(8, 40, 12, 41, M2)
    s.p(15, 40, R1 if f else R2)
    s.p(17, 40, G4 if f else G1)
    # bord
    s.r(5, 33, 34, 37, M2)
    s.hl(5, 34, 33, M1)
    s.hl(5, 34, 37, M3)
    # pelare
    for x in (6, 30):
        s.r(x, 9, x + 3, 32, M2)
        s.vl(x, 9, 32, M1)
        s.vl(x + 3, 9, 32, M3)
    # krona
    s.r(3, 2, 36, 10, B3)
    s.hl(4, 35, 2, B2)
    s.vl(3, 2, 10, B2)
    s.hl(3, 36, 10, B4)
    s.r(33, 3, 36, 10, B4)
    s.cl(3, 2)
    s.cl(36, 2)
    for x in (6, 12, 27, 33):
        s.p(x, 4, B1)
        s.p(x, 8, B4)
    s.r(15, 4, 24, 8, Y2)
    s.fr(15, 4, 24, 8, Y3)
    s.st(18, 5, [".r.", "rrr", ".r."], {'r': R1})
    # svänghjul på sidan
    s.el(34, 5, 46, 17, K)
    s.el(35, 6, 45, 16, M3)
    s.el(37, 8, 43, 14, M2)
    s.el(39, 10, 41, 12, M4)
    if f == 0:
        s.ln(36, 11, 44, 11, M4)
        s.ln(40, 7, 40, 15, M4)
    else:
        s.ln(37, 8, 43, 14, M4)
        s.ln(43, 8, 37, 14, M4)
    s.p(40, 11, M1)
    # rem ner till motorn
    s.ln(36, 16, 38, 30, K2)
    s.ln(44, 16, 43, 30, K2)
    # press-släde
    ry = 11 + f * 9
    s.r(18, 11, 21, ry, M1)
    s.vl(21, 11, ry, M3)
    s.r(11, ry, 28, ry + 7, B2)
    s.hl(11, 28, ry, B1)
    s.vl(11, ry, ry + 7, B1)
    s.hl(11, 28, ry + 7, B3)
    s.vl(28, ry, ry + 7, B3)
    s.r(14, ry + 8, 25, ry + 9, M4)
    s.p(13, ry + 2, Y2)
    s.p(26, ry + 2, Y2)
    # dyna och plåt
    s.r(12, 30, 27, 32, M4)
    s.hl(12, 27, 30, M3)
    if f == 0:
        s.r(10, 28, 29, 29, K)
        s.hl(10, 29, 28, Y1)
        s.hl(10, 29, 29, Y3)
        s.p(14, 28, W1)
        s.p(22, 28, W1)
    else:
        s.hl(10, 13, 29, Y3)
        s.hl(26, 29, 29, Y3)
    # låda med färdiga plåtbilar
    s.r(37, 34, 46, 46, T2)
    s.hl(37, 46, 34, T0)
    s.vl(46, 35, 46, T4)
    s.hl(37, 46, 46, T4)
    s.hl(37, 46, 40, T3)
    s.vl(41, 35, 46, T3)
    s.r(37, 31, 46, 33, T5)
    car(s, 37, 28, R1, B1, K)
    s.st(39, 25, ["..bbbb.", ".bwwbwb", "bbbbbbb"], {'b': B2, 'w': W1}, K)
    s.p(45, 31, Y2)
    s.outline()
    if f:   # gnistor
        for (x, y) in ((8, 27), (7, 30), (31, 28), (9, 25), (30, 25)):
            s.p(x, y, Y1)
        s.p(6, 28, W1)
        s.p(32, 30, W1)
    return s


@obj('injection_molder', 2, 1, 'factory', frames=2)
def injection_molder(f):
    s = S(48, 48)
    r = rng('inj')
    CR, CRH, CRD = '#e9e2d2', '#fbf7ef', '#c4bdb0'
    # underrede
    s.r(2, 31, 45, 44, CR)
    s.hl(2, 45, 31, CRD)
    s.vl(2, 31, 44, CRH)
    s.r(41, 32, 45, 44, CRD)
    s.r(2, 42, 45, 44, OR)
    s.hl(2, 45, 44, R2)
    s.r(4, 45, 9, 46, M4)
    s.r(38, 45, 43, 46, M4)
    # kontrollpanel
    s.r(26, 33, 39, 41, K)
    s.r(27, 34, 38, 40, M4)
    s.r(28, 35, 33, 38, '#1f4a3a')
    s.st(29, 36, ["g.g.", ".g.g"] if f == 0 else [".g.g", "g.g."], {'g': G1})
    s.p(35, 35, R1)
    s.p(37, 35, Y2 if f else Y3)
    s.p(35, 37, G1)
    s.p(37, 37, B2)
    s.hl(28, 37, 40, M3)
    # låda med färdiga plastankor
    s.r(4, 34, 16, 41, K)
    s.box(5, 35, 15, 41, B2, B1, B3)
    duck(s, 5, 31, K)
    duck(s, 10, 32, K)
    s.p(13, 37, W1)
    for y in (33, 36, 39):
        s.hl(19, 23, y, CRD)
    # bädd
    s.r(2, 27, 45, 30, M2)
    s.hl(2, 45, 27, M1)
    s.hl(2, 45, 30, M3)
    # dragstänger
    for y in (15, 25):
        s.hl(3, 24, y, M1)
        s.hl(3, 24, y + 1, M3)
    s.r(2, 13, 4, 27, M4)
    s.vl(2, 13, 27, M3)
    # fast formhalva
    s.r(21, 12, 25, 27, B3)
    s.vl(21, 12, 27, B2)
    s.hl(21, 25, 12, B2)
    s.vl(25, 13, 27, B4)
    # rörlig formhalva
    mx = 15 if f == 0 else 7
    s.r(mx, 12, mx + 5, 27, B3)
    s.hl(mx, mx + 5, 12, B2)
    s.vl(mx, 12, 27, B2)
    s.vl(mx + 5, 13, 27, B4)
    s.r(mx + 1, 17, mx + 4, 23, M3)
    s.hl(5, mx - 1, 20, M1)
    s.hl(5, mx - 1, 21, M3)
    if f:
        # formen öppen: en nygjuten anka trillar ut
        s.r(13, 13, 20, 26, '#566070')
        duck(s, 14, 18, K)
        s.p(16, 25, Y2)
    # cylinder med värmeband
    s.r(26, 18, 40, 23, M2)
    s.hl(26, 40, 18, M1)
    s.hl(26, 40, 23, M3)
    for x in (28, 32, 36):
        s.r(x, 18, x + 1, 23, OR)
        s.p(x, 18, '#f9a060')
        s.p(x, 23, R2)
    s.r(40, 16, 44, 26, M3)
    s.vl(40, 16, 26, M2)
    s.p(42, 19, R1)
    # tratt med plastkulor
    s.pg([(28, 5), (41, 5), (37, 16), (32, 16)], M1)
    s.pg([(38, 6), (41, 5), (37, 16), (36, 16)], M2)
    s.r(33, 16, 36, 17, M3)
    s.r(27, 3, 42, 5, M2)
    s.hl(27, 42, 3, W1)
    for x in range(29, 41):
        for y in (1, 2, 3):
            if y > 1 or 31 < x < 38:
                s.p(x, y, r.choice([R1, Y2, B2, G2, P2, OR]))
    s.r(31, 8, 32, 13, GL2)       # nivåglas
    s.r(31, 10 + f, 32, 13, Y2)
    # signallampa
    s.r(44, 6, 46, 15, K)
    s.r(44, 7, 45, 9, R2 if f == 0 else R1)
    s.r(44, 10, 45, 12, Y3 if f else Y1)
    s.r(44, 13, 45, 14, G1 if f == 0 else G3)
    s.outline()
    # ånga
    puffs = [((18, 9), (19, 7)), ((12, 10), (16, 8), (17, 6), (14, 5), (15, 9))][f]
    for (x, y) in puffs:
        s.p(x, y, W1)
        s.p(x + 1, y, W2)
    return s


@obj('paint_booth', 2, 1, 'factory', frames=2)
def paint_booth(f):
    s = S(48, 48)
    # bakvägg och sidor
    s.r(3, 8, 44, 40, '#f0ece2')
    s.r(2, 8, 5, 45, M2)
    s.vl(2, 8, 45, M1)
    s.vl(5, 8, 40, M3)
    s.r(42, 8, 45, 45, M2)
    s.vl(42, 8, 40, M1)
    s.vl(45, 8, 45, M3)
    for x in range(8, 42, 5):
        s.vl(x, 11, 39, '#e2ddd0')
    # färgstänk på bakväggen
    for (x, y, c) in ((9, 14, B2), (10, 15, B2), (9, 16, B1), (35, 13, Y2), (36, 14, Y2), (36, 15, Y3), (31, 20, G2), (12, 30, P2),
                      (13, 31, P2), (38, 25, R1), (38, 26, R1), (38, 27, R2), (27, 12, R1), (16, 20, G1), (33, 33, B2)):
        s.p(x, y, c)
    # huv med fläkt och lysrör
    s.r(1, 3, 46, 8, M3)
    s.hl(1, 46, 3, M1)
    s.hl(1, 46, 8, M4)
    s.r(30, 1, 39, 3, M2)
    s.hl(30, 39, 1, M1)
    for x in range(8, 26, 3):
        s.vl(x + f, 5, 6, M4)
    hazard(s, 40, 5, 45, 7)
    s.r(7, 9, 40, 10, Y1)
    s.hl(7, 40, 10, Y2)
    # golvgaller
    s.r(6, 40, 41, 43, M3)
    for x in range(7, 41, 3):
        s.vl(x, 40, 43, M4)
    s.hl(6, 41, 40, M2)
    s.r(2, 44, 45, 46, M4)
    s.hl(2, 45, 44, M3)
    # vridbord
    s.r(22, 34, 31, 36, M2)
    s.hl(22, 31, 34, M1)
    s.hl(22, 31, 36, M3)
    s.r(25, 37, 28, 39, M4)
    # leksaksroboten som målas: vänster halva röd, höger omålad plåt (mer röd i ruta 2)
    rows = [".....y.....",
            "....aa.....",
            "..aaaaaaa..",
            "..akaaaka..",
            "..aaaaaaa..",
            "..aammmaa..",
            "...aaaaa...",
            ".aaaaaaaaa.",
            "a.aayaaya.a",
            "a.aaaaaaa.a",
            "a.aaaaaaa.a",
            "..aaa.aaa..",
            "..aa...aa..",
            ".aaa...aaa."]
    lim = 5 if f == 0 else 8
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == '.':
                continue
            x, y = 21 + i, 20 + j
            painted = i < lim or (f == 1 and i == lim and j % 2)
            base = R1 if painted else M1
            if ch == 'k':
                c = K
            elif ch == 'y':
                c = Y2
            elif ch == 'm':
                c = K2
            else:
                c = base
                if not painted and i >= 8:
                    c = M2
                if painted and (i <= 2 or j in (2, 7)):
                    c = '#ea6a5c'
            s.p(x, y, c)
    for j, row in enumerate(rows):       # kontur runt roboten
        for i, ch in enumerate(row):
            if ch != '.':
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ii, jj = i + dx, j + dy
                    if not (0 <= jj < len(rows) and 0 <= ii < len(row)) or rows[jj][ii] == '.':
                        s.p(21 + ii, 20 + jj, K)
    # sprutpistol på slang
    for (x, y) in ((7, 9), (7, 10), (7, 11), (8, 12), (8, 13), (8, 14), (9, 15), (9, 16), (9, 17), (10, 18), (10, 19), (10, 20), (10, 21)):
        s.p(x, y, K2)
    s.r(8, 21, 15, 26, K)
    s.r(9, 22, 14, 24, M4)
    s.hl(9, 14, 22, M3)
    s.r(15, 22, 17, 24, K)
    s.r(15, 23, 16, 23, M1)
    s.r(10, 25, 12, 29, K)
    s.r(10, 25, 11, 28, M4)
    s.r(11, 18, 13, 21, R1)       # färgkopp
    s.hl(11, 13, 18, '#ea6a5c')
    # sprutmoln
    if f:
        rr = rng('spray')
        for x in range(17, 23):
            for y in range(19, 29):
                d = abs(y - 23) - (x - 17) // 1
                if d <= 1 and rr.random() < .6:
                    s.p(x, y, rr.choice([R1, P2, '#ea6a5c', P1]))
    else:
        s.p(18, 23, P2)
        s.p(19, 22, P1)
    # färgburkar
    for i, (c, hi, d) in enumerate([(B2, B1, B3), (Y2, Y1, Y3), (G2, G1, G3)]):
        x = 33 + i * 3 - (1 if i == 2 else 0)
        y = 33 if i != 1 else 29
        if i == 2:
            x, y = 36, 33
        if i == 1:
            x, y = 34, 28
        s.r(x - 1, y - 1, x + 4, y + 6, K)
        s.r(x, y, x + 3, y + 5, M1)
        s.r(x, y + 1, x + 3, y + 4, c)
        s.vl(x, y + 1, y + 4, hi)
        s.hl(x, x + 3, y, c)
        s.p(x + 2, y + 5, c)
    s.p(39, 39, G2)
    s.p(32, 39, B2)
    return s.outline()


@obj('packing_line', 2, 1, 'factory', frames=2)
def packing_line(f):
    s = S(48, 30)
    # ben och kartongbuntar under
    for x in (4, 42):
        s.r(x, 23, x + 1, 28, M3)
        s.vl(x, 23, 28, M2)
    s.hl(6, 41, 26, M3)
    for i in range(3):
        s.r(12, 22 + i * 2, 28, 23 + i * 2, CB1 if i % 2 == 0 else CB2)
        s.hl(12, 28, 23 + i * 2, CB3)
    s.r(31, 23, 36, 27, K)
    s.box(32, 24, 35, 27, R1, '#ea6a5c', R2)       # tejprulle-låda
    s.p(33, 25, W1)
    # förkläde
    s.r(1, 18, 46, 21, MG)
    s.hl(1, 46, 18, MGH)
    s.hl(1, 46, 21, MGD)
    s.r(20, 19, 27, 20, Y2)
    s.p(22, 19, K2)
    s.p(25, 20, K2)
    # rullbana
    s.r(1, 11, 46, 17, M3)
    s.hl(1, 46, 11, M2)
    for x in range(2, 46):
        ph = (x + f * 2) % 4
        c = [M1, W1, M2, M3][ph]
        s.vl(x, 12, 16, c)
    s.hl(1, 46, 17, M4)
    # öppen kartong som packas, en nalle tittar upp
    s.r(3, 5, 16, 15, K)
    s.r(4, 8, 15, 15, CB2)
    s.hl(4, 15, 8, CB3)
    s.vl(15, 8, 15, CB3)
    s.r(5, 6, 14, 8, T5)
    s.pg([(4, 7), (1, 4), (3, 3), (6, 6)], CB1)       # flikar
    s.pg([(15, 7), (18, 4), (16, 3), (13, 6)], CB1)
    teddy_s(s, 7, 2, T3, T1, K)
    s.r(5, 11, 9, 13, W1)
    s.p(6, 12, R1)
    s.p(8, 12, K2)
    # tejpad kartong (åker vidare)
    x0 = 21 + f * 2
    carton(s, x0, 5, x0 + 10, 15, True, R1)
    s.r(x0 + 6, 10, x0 + 8, 12, W1)
    # färggrann leksakskartong
    x1 = 35 + f * 2
    s.r(x1 - 1, 6, x1 + 8, 16, K)
    s.box(x1, 7, x1 + 7, 15, B2, B1, B3)
    s.r(x1, 7, x1 + 7, 8, Y2)
    s.r(x1 + 2, 10, x1 + 5, 13, GL1)
    s.st(x1 + 2, 10, ["r..r", "rrrr", ".rr."], {'r': R1})
    # tejphållare
    s.st(17, 13, [".rr.", "rwwr", "mmmm"], {'r': R1, 'w': W2, 'm': M3}, K)
    return s.outline()


@obj('robot_arm', 1, 1, 'factory', frames=2)
def robot_arm(f):
    s = S(24, 42)
    OH, OD = '#f9a060', '#c85a28'
    # fot
    s.r(4, 36, 19, 40, M4)
    s.hl(4, 19, 36, M3)
    hazard(s, 5, 38, 18, 39)
    s.r(7, 31, 16, 35, M3)
    s.hl(7, 16, 31, M2)
    s.p(9, 33, G1 if f else G3)
    s.p(14, 33, R1)
    if f == 0:
        sh, el, wr = (11, 28), (6, 15), (15, 8)
    else:
        sh, el, wr = (11, 28), (12, 14), (17, 18)
    # kabel
    s.ln(sh[0] - 2, sh[1], el[0] - 2, el[1] + 2, K2)
    # överarm
    thick(s, sh[0], sh[1] - 2, el[0], el[1], OR, 4)
    thick(s, sh[0], sh[1] - 2, el[0], el[1], OH, 1)
    thick(s, sh[0] + 3, sh[1] - 2, el[0] + 3, el[1], OD, 1)
    # underarm
    thick(s, el[0], el[1], wr[0], wr[1], OR, 3)
    thick(s, el[0], el[1], wr[0], wr[1], OH, 1)
    # leder
    s.el(sh[0] - 2, sh[1] - 3, sh[0] + 5, sh[1] + 4, M4)
    s.el(sh[0] - 1, sh[1] - 2, sh[0] + 4, sh[1] + 3, M2)
    s.p(sh[0] + 1, sh[1], M4)
    s.el(el[0] - 1, el[1] - 1, el[0] + 4, el[1] + 4, M4)
    s.el(el[0], el[1], el[0] + 3, el[1] + 3, M1)
    # gripklo med en kloss
    gx, gy = wr[0], wr[1] + 2
    s.r(gx, gy, gx + 3, gy + 1, M3)
    s.vl(gx - 1, gy + 1, gy + 5, M2)
    s.vl(gx + 4, gy + 1, gy + 5, M2)
    s.p(gx - 1, gy + 5, M4)
    s.p(gx + 4, gy + 5, M4)
    s.r(gx, gy + 2, gx + 3, gy + 5, R1 if f == 0 else B2)
    s.hl(gx, gx + 3, gy + 2, '#ea6a5c' if f == 0 else B1)
    s.p(gx + 1, gy + 3, W1)
    return s.outline()


@obj('conveyor', 1, 1, 'factory', frames=2)
def conveyor(f):
    s = S(24, 24)
    # ben
    for x in (3, 19):
        s.r(x, 18, x + 1, 22, M3)
        s.vl(x, 18, 22, M2)
    s.hl(5, 18, 20, M4)
    # bakre skena
    s.r(0, 6, 23, 7, M2)
    s.hl(0, 23, 6, M1)
    # band
    s.r(0, 8, 23, 15, '#4a4856')
    for x in range(-6, 30, 6):
        xx = x + f * 3
        for i in range(4):
            s.p(xx + i, 11 - i, '#6a6878')
            s.p(xx + i, 12 + i, '#6a6878')
    s.hl(0, 23, 8, '#3a3844')
    s.hl(0, 23, 15, '#3a3844')
    # främre skena med rullar
    s.r(0, 16, 23, 18, M2)
    s.hl(0, 23, 16, M1)
    s.hl(0, 23, 18, M3)
    for x in range(1, 24, 6):
        s.p((x + f * 3) % 24, 17, M4)
    s.r(10, 17, 13, 17, Y2)
    # kontur bara uppe och nere, så att bitarna går ihop i sidled
    for x in range(24):
        s.p(x, 5, K)
        if s.g(x, 19)[3] == 0:
            s.p(x, 19, K)
    for x in (2, 5, 18, 21):
        s.vl(x, 20, 22, K)
    s.hl(3, 4, 23, K)
    s.hl(19, 20, 23, K)
    s.hl(6, 17, 21, K) if False else None
    return s
