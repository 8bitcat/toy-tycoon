# -*- coding: utf-8 -*-
"""Toaletter, chefens kontor, korridor/inredning, ute."""
import math
from pal import *
from reg import obj
from obj_a import _case

RH = '#ea6a5c'


# ================= TOALETTER =================

@obj('toilet_stall', 1, 1, 'toilet')
def toilet_stall():
    s = S(24, 42)
    # stolpar och överliggare
    s.r(2, 3, 21, 5, M2)
    s.hl(2, 21, 3, M1)
    s.hl(2, 21, 5, M3)
    s.r(2, 6, 4, 40, W1)
    s.vl(4, 6, 40, W3)
    s.r(19, 6, 21, 40, W2)
    s.vl(21, 6, 40, W3)
    # under dörren: golv och toastolens fot
    s.r(5, 35, 18, 39, '#3d4458')
    s.r(10, 35, 14, 39, W1)
    s.vl(14, 35, 39, W3)
    s.hl(5, 18, 39, '#566070')
    # dörr
    s.r(5, 7, 18, 34, C1)
    s.hl(5, 18, 7, '#a8e8dc')
    s.vl(5, 7, 34, '#a8e8dc')
    s.vl(18, 7, 34, C2)
    s.hl(5, 18, 34, C2)
    s.fr(7, 10, 16, 20, C2)
    s.fr(7, 23, 16, 32, C2)
    s.hl(8, 15, 11, '#a8e8dc')
    s.hl(8, 15, 24, '#a8e8dc')
    # skylt, lås (grönt = ledigt) och handtag
    s.r(9, 12, 14, 18, W1)
    s.st(10, 13, [".kk.", ".kk.", "kkkk", ".kk.", ".kk."], {'k': B3})
    s.r(15, 21, 17, 22, M3)
    s.p(15, 21, M1)
    s.r(7, 21, 9, 22, G2)
    s.p(7, 21, G1)
    # toapappersremsa som hänger över kanten
    s.r(11, 1, 14, 2, W1)
    s.st(13, 3, ["ww", "ww", "ww", "wv", "ww", ".w", ".w"], {'w': W1, 'v': W2})
    s.r(2, 40, 4, 40, M3)
    s.r(19, 40, 21, 40, M3)
    return s.outline()


@obj('sink', 1, 1, 'toilet')
def sink():
    s = S(24, 30)
    # spegel
    s.r(5, 1, 18, 12, W2)
    s.hl(5, 18, 1, W1)
    s.r(7, 3, 16, 10, GL1)
    s.hl(7, 16, 3, GL2)
    for i in range(4):
        s.p(8 + i, 8 - i, W1)
        s.p(12 + i, 9 - i, W1)
    s.hl(5, 18, 12, W4)
    s.p(17, 2, R1)       # klistermärke
    # kran
    s.r(11, 13, 12, 16, M2)
    s.vl(11, 13, 16, M1)
    s.hl(10, 13, 13, M2)
    s.p(9, 14, R1)
    s.p(14, 14, B2)
    # tvål
    s.st(16, 12, [".k.", "ppp", "ppp", "ppp"], {'p': P2, 'k': M3}, K)
    # ho
    s.r(3, 17, 20, 21, W1)
    s.r(5, 17, 18, 19, W2)
    s.r(6, 18, 17, 19, B1)
    s.p(12, 19, M3)
    s.p(8, 18, W1)
    s.hl(4, 19, 21, W3)
    s.cl(3, 21)
    s.cl(20, 21)
    s.hl(5, 18, 22, W3)
    s.hl(5, 18, 22, W2)
    # pelare
    s.r(9, 23, 14, 28, W2)
    s.vl(9, 23, 28, W1)
    s.vl(14, 23, 28, W3)
    s.r(8, 27, 15, 28, W3)
    s.p(12, 17, B1)      # droppe
    return s.outline()


# ================= CHEFENS KONTOR =================

@obj('boss_desk', 2, 1, 'office')
def boss_desk():
    s = S(48, 36)
    D = DWOOD
    # framsida med fyllningar
    s.r(2, 20, 45, 32, T4)
    s.hl(2, 45, 20, T6)
    s.vl(2, 20, 32, T3)
    s.vl(45, 20, 32, T5)
    for x0 in (4, 18, 32):
        w = 11
        s.fr(x0, 22, x0 + w, 30, T5)
        s.r(x0 + 1, 23, x0 + w - 1, 29, '#9c6638')
        s.hl(x0 + 1, x0 + w - 1, 23, T3)
        s.hl(x0 + 1, x0 + w, 30, T6)
        if x0 != 18:
            s.hl(x0 + 4, x0 + 7, 26, Y2)
            s.hl(x0 + 4, x0 + 7, 27, Y3)
    # snidad stjärna i mitten
    s.st(21, 24, ["..y..", "yyyyy", ".yyy.", "y...y"], {'y': Y3})
    s.p(23, 25, Y1)
    s.r(2, 33, 45, 34, T5)
    s.hl(2, 45, 33, T4)
    # skiva
    s.r(1, 13, 46, 18, T3)
    s.hl(2, 45, 13, T2)
    s.hl(1, 46, 18, T4)
    s.r(1, 19, 46, 19, T5)
    # skrivunderlägg i läder
    s.r(15, 14, 31, 17, G4)
    s.fr(15, 14, 31, 17, G3)
    paper(s, 18, 14, 25, 16, ink=M3)
    s.ln(27, 16, 30, 14, K)
    s.p(30, 14, Y2)
    # banklampa
    s.st(3, 4, [".ggggggg.",
                "ghgggggdd",
                "ggggggggd",
                ".yyyyyyy."], {'g': G2, 'h': G1, 'd': G3, 'y': Y1}, K)
    s.r(7, 8, 8, 12, Y3)
    s.vl(7, 8, 12, Y2)
    s.r(5, 12, 10, 13, Y3)
    s.hl(5, 10, 12, Y1)
    s.p(11, 9, Y2)
    s.p(11, 10, Y3)
    # namnskylt
    s.r(13, 9, 24, 12, K)
    s.r(14, 10, 23, 12, Y2)
    s.hl(14, 23, 10, Y1)
    s.hl(14, 23, 12, Y3)
    for x in (15, 17, 18, 20, 22):
        s.p(x, 11, T5)
    # guldnalle på liten sockel
    teddy(s, 36, 2, Y2, Y1, K)
    s.p(37, 4, Y1)
    s.p(41, 8, Y3)
    s.p(42, 9, Y3)
    s.r(35, 11, 43, 13, K)
    s.r(36, 11, 42, 12, T5)
    s.hl(36, 42, 11, T4)
    # myntstapel och penn-ställ
    s.st(31, 9, ["yyy", "ooo", "yyy", "ooo"], {'y': Y2, 'o': Y3}, K)
    s.st(27, 7, ["b.r", "b.r", "kkk", "kkk"], {'b': B3, 'r': R1, 'k': K2}, K)
    s.outline()
    s.p(34, 2, W1)        # blänk
    s.p(44, 4, W1)
    return s


@obj('trophy_case', 1, 1, 'office')
def trophy_case():
    s = S(24, 42)

    def items(s):
        # stor pokal
        s.st(8, 7, ["yyyyyyy", "ohyyyyo", "ohyyyyo", ".oyyy.", "..yy..", "..oo..", ".oooo."], {'y': Y2, 'h': Y1, 'o': Y3}, K2)
        s.p(6, 8, Y3)
        s.p(16, 8, Y3)
        s.p(5, 7, W1)
        s.p(17, 12, W1)
        # silverpokal och medalj
        s.st(5, 16, ["mmmmm", "mwmmd", ".mmd.", "..m..", "..m..", ".ddd."], {'m': M1, 'w': W1, 'd': M3}, K2)
        s.st(13, 16, ["r...r", ".r.r.", "..r..", ".yyy.", ".yhy.", ".yyy."], {'r': R1, 'y': Y2, 'h': Y1}, K2)
        # guldbil och plakett
        car(s, 4, 27, Y2, Y1, K2)
        s.st(15, 26, ["tttt", "tyyt", "tyyt", "tttt", ".tt."], {'t': T5, 'y': Y2}, K2)
    _case(s, DWOOD, '#5a3a52', items)
    s.hl(4, 19, 6, K)
    # krön
    s.r(9, 0, 14, 1, Y3)
    s.hl(10, 13, 0, Y1)
    return s.outline()


@obj('armchair', 1, 1, 'office')
def armchair():
    s = S(24, 30)
    F, HI, SH, DK = R2, R1, '#8a2832', '#6a1e2a'
    # rygg
    s.r(4, 2, 19, 16, F)
    s.hl(6, 17, 2, HI)
    s.hl(5, 18, 3, HI)
    for x, y in ((4, 2), (5, 2), (19, 2), (18, 2), (4, 3), (19, 3)):
        s.cl(x, y)
    s.vl(19, 4, 16, SH)
    for (x, y) in ((8, 6), (12, 6), (15, 6), (10, 10), (14, 10)):
        s.p(x, y, DK)
        s.p(x, y - 1, RH)
    # sits
    s.r(6, 16, 17, 20, F)
    s.hl(6, 17, 16, DK)
    s.hl(6, 17, 17, HI)
    s.r(6, 21, 17, 26, SH)
    s.hl(6, 17, 21, DK)
    # armstöd
    for a in (2, 17):
        s.r(a, 12, a + 4, 26, F)
        s.hl(a + 1, a + 3, 12, RH)
        s.hl(a, a + 4, 13, HI)
        s.r(a, 20, a + 4, 26, SH)
        s.cl(a, 12)
        s.cl(a + 4, 12)
    s.vl(6, 17, 26, DK)
    s.vl(17, 17, 26, DK)
    # mässingsnitar
    for x in range(8, 17, 2):
        s.p(x, 25, Y3)
    s.p(3, 24, Y3)
    s.p(20, 24, Y3)
    for x in (4, 18):
        s.r(x, 27, x + 1, 28, T5)
    return s.outline()


@obj('sales_chart', 2, 0, 'office', wall=True)
def sales_chart():
    s = S(48, 24)
    s.r(1, 2, 46, 21, T4)
    s.hl(1, 46, 2, T3)
    s.hl(1, 46, 21, T6)
    s.r(2, 3, 45, 20, Y3)
    s.fr(2, 3, 45, 20, Y3)
    s.hl(2, 45, 3, Y1)
    s.r(4, 5, 43, 18, W1)
    for y in range(7, 18, 3):
        s.hl(5, 42, y, '#dde6ee')
    for x in range(9, 42, 5):
        s.vl(x, 6, 17, '#dde6ee')
    s.vl(6, 6, 17, K2)
    s.hl(6, 42, 17, K2)
    # staplar
    for i, h in enumerate([2, 3, 3, 5, 6, 8, 10]):
        x = 8 + i * 5
        s.r(x, 17 - h, x + 2, 16, [B1, B1, B2, B2, B2, B3, B3][i])
        s.vl(x + 2, 17 - h, 16, B3 if i < 5 else B4)
    # stigande kurva med pil
    pts = [(7, 15), (13, 13), (18, 14), (24, 11), (29, 10), (34, 8), (40, 6)]
    for a, b in zip(pts, pts[1:]):
        s.ln(a[0], a[1], b[0], b[1], R1)
        s.ln(a[0], a[1] - 1, b[0], b[1] - 1, R1)
    s.st(38, 4, ["rrrr", "..rr", ".r.r", "r..r"], {'r': R1})
    for (x, y) in pts[:-1]:
        s.p(x, y - 1, W1)
    # liten nalle och mynt i hörnet
    s.st(8, 6, [".y.", "yhy", ".y."], {'y': Y2, 'h': Y1})
    teddy_s(s, 13, 5, T3, T1, None)
    return s.outline()


# ================= KORRIDOR OCH INREDNING =================

@obj('plant', 1, 1, 'corridor')
def plant():
    s = S(24, 36)
    # kruka
    s.pg([(6, 25), (17, 25), (15, 34), (8, 34)], OR)
    s.r(5, 23, 18, 25, OR)
    s.hl(5, 18, 23, '#f9a060')
    s.hl(5, 18, 25, '#c85a28')
    s.vl(7, 26, 33, '#f9a060')
    s.vl(15, 26, 33, '#c85a28')
    s.hl(8, 15, 29, W1)
    s.hl(8, 15, 30, Y2)
    s.r(7, 22, 16, 22, H2)
    # stammar
    s.ln(11, 22, 9, 12, G4)
    s.ln(12, 22, 14, 10, G4)
    s.ln(12, 22, 17, 16, G4)
    s.ln(11, 22, 5, 17, G4)

    def leaf(x0, y0, x1, y1, c, hi, vein):
        s.el(x0, y0, x1, y1, c)
        s.el(x0, y0, x1 - 2, y1 - 2, hi) if hi else None
        s.ln(x0 + 1, y1 - 1, x1 - 1, y0 + 1, vein)
    leaf(2, 12, 9, 19, G3, None, G4)
    leaf(14, 11, 21, 19, G3, None, G4)
    leaf(8, 2, 16, 12, G3, G2, G4)
    leaf(3, 5, 11, 14, G2, G1, G3)
    leaf(13, 5, 20, 13, G2, G1, G3)
    leaf(7, 12, 16, 20, G2, None, G3)
    s.p(5, 7, W1)
    s.p(10, 4, G1)
    s.p(15, 7, W1)
    # en liten rosa blomma
    s.st(10, 14, [".p.", "pyp", ".p."], {'p': P2, 'y': Y2})
    return s.outline()


@obj('bench', 2, 1, 'corridor')
def bench():
    s = S(48, 24)
    # ryggstöd
    for x in (6, 40):
        s.r(x, 3, x + 1, 12, M4)
    s.r(3, 3, 44, 5, T1)
    s.hl(3, 44, 3, T0)
    s.hl(3, 44, 5, T3)
    s.r(3, 7, 44, 8, T2)
    s.hl(3, 44, 8, T3)
    # sits
    s.r(2, 11, 45, 15, T1)
    s.hl(2, 45, 11, T0)
    s.hl(2, 45, 13, T3)
    s.hl(2, 45, 14, T2)
    s.r(2, 16, 45, 17, T3)
    s.hl(2, 45, 17, T4)
    for x in (13, 24, 35):
        s.p(x, 12, T3)
        s.p(x, 4, T3)
    # gjutjärnsben
    for x in (5, 39):
        s.r(x, 18, x + 3, 22, M4)
        s.vl(x, 18, 22, M3)
        s.cl(x + 1, 21)
        s.cl(x + 2, 21)
        s.cl(x + 1, 22)
        s.cl(x + 2, 22)
    s.hl(9, 38, 19, M4)
    # kvarglömd kloss och ett inristat hjärta
    block(s, 30, 8, B2, B1, B3, 3)
    s.st(17, 12, ["r.r", ".r."], {'r': T4})
    return s.outline()


@obj('vending', 1, 1, 'corridor')
def vending():
    s = S(24, 45)
    r = rng('vend')
    s.r(2, 2, 21, 42, R1)
    s.hl(3, 20, 2, RH)
    s.vl(2, 3, 42, RH)
    s.r(19, 3, 21, 42, R2)
    s.hl(2, 21, 42, R2)
    # skylt upptill: karamellränder (ingen text)
    s.r(4, 4, 18, 8, W1)
    for x in range(4, 19):
        for y in range(4, 9):
            if ((x + y) // 2) % 2 == 0:
                s.p(x, y, P2)
    s.fr(4, 4, 18, 8, Y2)
    s.st(9, 5, ["y.y", ".y.", "y.y"], {'y': Y2})
    # glas med godis
    s.r(4, 10, 14, 31, K2)
    s.r(5, 11, 13, 30, '#3a3458')
    cols = [R1, Y2, G2, B2, P2, OR, C1, W1]
    for row in range(5):
        y = 12 + row * 4
        for i in range(3):
            x = 5 + i * 3
            c = r.choice(cols)
            if row == 2 and i == 1:
                continue      # en slut-såld plats
            s.r(x, y, x + 1, y + 1, c)
            s.p(x, y, W1)
            s.p(x + 1, y + 1, r.choice(cols))
        s.hl(5, 13, y + 2, M3)
    for i in range(6):
        s.p(6 + i, 22 - i, '#5a5478')
    # knappsats, myntinkast
    s.r(16, 11, 18, 20, W2)
    for y in (12, 14, 16, 18):
        s.p(16, y, K2)
        s.p(18, y, K2)
    s.r(16, 22, 18, 25, M3)
    s.vl(17, 23, 24, K)
    s.p(17, 27, G1)
    s.r(16, 29, 18, 30, Y2)
    # utmatningslucka med en karamell som trillat ner
    s.r(4, 34, 16, 39, K2)
    s.r(5, 35, 15, 36, M3)
    s.hl(5, 15, 35, M1)
    s.r(9, 37, 11, 38, Y2)
    s.p(8, 37, R1)
    s.p(12, 38, R1)
    s.r(3, 43, 6, 43, M4)
    s.r(17, 43, 20, 43, M4)
    return s.outline()


@obj('water_cooler', 1, 1, 'corridor')
def water_cooler():
    s = S(24, 36)
    # skåp
    s.r(6, 17, 16, 33, W1)
    s.vl(6, 17, 33, '#ffffff')
    s.r(14, 18, 16, 33, W3)
    s.hl(6, 16, 17, W3)
    s.r(7, 19, 13, 22, M1)
    s.r(8, 21, 9, 22, B2)
    s.r(11, 21, 12, 22, R1)
    s.p(8, 23, M3)
    s.p(11, 23, M3)
    s.r(7, 25, 13, 26, M3)
    s.hl(7, 13, 25, M2)
    s.p(9, 24, B1)       # droppe
    for y in (29, 31):
        s.hl(8, 12, y, W3)
    s.r(6, 34, 16, 34, M3)
    # vattenflaska
    s.r(9, 14, 13, 16, B2)
    s.r(7, 3, 15, 14, B1)
    s.hl(8, 14, 2, B1)
    s.r(7, 7, 15, 14, B2)
    s.hl(7, 15, 7, GL1)
    s.vl(8, 3, 13, W1)
    s.vl(14, 4, 14, B3)
    s.cl(7, 3)
    s.cl(15, 3)
    s.p(11, 10, B1)
    s.p(12, 8, GL1)
    s.p(10, 12, B1)
    # mugghållare
    s.r(17, 15, 19, 24, W2)
    s.vl(19, 15, 24, W3)
    for y in (17, 19, 21, 23):
        s.hl(17, 19, y, W4)
    # tappad mugg
    s.st(18, 31, ["ww.", "wwv"], {'w': W1, 'v': W3}, K)
    return s.outline()


@obj('trash_bin', 1, 1, 'corridor')
def trash_bin():
    s = S(24, 24)
    s.pg([(6, 10), (17, 10), (16, 21), (7, 21)], M2)
    for y in range(11, 21, 2):
        for x in range(7 + (y // 2) % 2, 17, 2):
            s.p(x, y, M3)
    s.vl(7, 11, 20, M1)
    s.vl(16, 11, 20, M3)
    s.r(5, 8, 18, 10, M2)
    s.hl(5, 18, 8, M1)
    s.hl(5, 18, 10, M3)
    s.hl(7, 16, 21, M4)
    # skräp: papper, godispapper, bananskal över kanten
    s.st(7, 4, ["..ww..w.", ".wwvw.ww", "wwwwwwvw", "wvwwwwww"], {'w': W1, 'v': W3})
    s.st(13, 3, ["p.p", "ppp", "p.p"], {'p': P2})
    s.st(15, 7, ["yy.", "yyy", ".yy", "..y", "..y"], {'y': Y2})
    s.p(17, 11, Y3)
    s.p(9, 6, B2)
    # en miss på golvet
    s.st(2, 19, ["ww", "wv"], {'w': W1, 'v': W3}, K)
    return s.outline()


@obj('gumball', 1, 1, 'corridor')
def gumball():
    s = S(24, 36)
    r = rng('gum')
    # fot och stång
    s.r(6, 32, 17, 34, R2)
    s.hl(6, 17, 32, R1)
    s.r(8, 30, 15, 31, R1)
    s.r(11, 23, 12, 30, M2)
    s.vl(11, 23, 30, M1)
    # myntverk
    s.r(6, 16, 17, 23, R1)
    s.hl(6, 17, 16, RH)
    s.vl(6, 16, 23, RH)
    s.vl(17, 16, 23, R2)
    s.hl(6, 17, 23, R2)
    s.r(9, 18, 12, 21, M1)
    s.fr(9, 18, 12, 21, M3)
    s.p(11, 19, K)
    s.r(14, 19, 15, 21, K2)
    s.p(15, 22, Y2)
    # glaskula
    s.el(3, 1, 20, 17, GL1)
    balls = [R1, Y2, G2, B2, P2, OR, W1, C1]
    for y in range(7, 17, 2):
        for x in range(4, 20, 2):
            dx, dy = x + 1 - 11.5, y + 1 - 9
            if dx * dx / 64 + dy * dy / 60 < 1:
                c = r.choice(balls)
                s.r(x, y, x + 1, y + 1, c)
                s.p(x, y, W1 if c != W1 else P1)
    for i in range(4):
        s.p(6 + i, 6 - i, W1)
    s.p(6, 8, W1)
    s.r(9, 0, 14, 1, R1)
    s.hl(10, 13, 0, RH)
    # en tuggummikula på golvet
    s.st(18, 31, ["pp", "pp"], {'p': P2}, K)
    return s.outline()


@obj('arcade', 1, 1, 'corridor')
def arcade():
    s = S(24, 45)
    PD = '#6e4488'
    s.r(3, 2, 20, 42, P4)
    s.vl(3, 2, 42, P3)
    s.r(18, 3, 20, 42, PD)
    s.hl(3, 20, 2, P3)
    # ljusskylt: stjärnor och blixt, ingen text
    s.r(4, 3, 19, 8, Y2)
    s.hl(4, 19, 3, Y1)
    s.hl(4, 19, 8, Y3)
    s.st(6, 4, [".r.", "rrr", ".r."], {'r': R1})
    s.st(15, 4, [".r.", "rrr", ".r."], {'r': R1})
    s.st(10, 4, ["..bb", ".bb.", "bbbb", ".bb.", "bb.."] [:4], {'b': B3})
    # skärm med ett påhittat spel: en rymdnalle som fångar stjärnor
    s.r(4, 10, 19, 23, K)
    s.r(5, 11, 18, 22, '#1c1a3a')
    for (x, y) in ((6, 12), (15, 13), (9, 15), (17, 17), (7, 19), (13, 12)):
        s.p(x, y, '#5a5478')
    s.st(13, 14, [".y.", "yyy", ".y."], {'y': Y2})
    s.st(6, 14, ["g.g", "ggg", "g.g"], {'g': G1})
    s.st(15, 18, ["r.r", "rrr"], {'r': R1})
    s.st(9, 18, ["c.c", "ccc", "ckc", ".c."], {'c': C1, 'k': K})
    s.p(10, 16, W1)
    s.p(10, 14, W1)
    s.hl(6, 9, 12, W1)        # poäng
    s.p(17, 12, R1)
    s.p(16, 12, R1)
    s.p(5, 11, '#3a3668')
    s.p(6, 11, '#3a3668')
    # kontrollpanel
    s.r(2, 24, 21, 28, M2)
    s.hl(2, 21, 24, M1)
    s.hl(2, 21, 28, M3)
    s.vl(7, 22, 25, K)
    s.r(6, 20, 8, 22, R1)
    s.p(6, 20, RH)
    s.r(11, 25, 12, 26, Y2)
    s.r(14, 25, 15, 26, B2)
    s.r(17, 25, 18, 26, G2)
    # framsida med dekor och myntlucka
    for i in range(10):
        s.p(4 + i, 40 - i, C1)
        s.p(5 + i, 40 - i, C2)
        s.p(8 + i, 40 - i, Y2)
    s.r(13, 31, 18, 38, K2)
    s.r(14, 32, 17, 37, M4)
    s.r(15, 33, 15, 35, Y1)
    s.r(17, 33, 17, 35, Y1)
    s.p(15, 37, R1)
    s.r(3, 43, 6, 43, K2)
    s.r(17, 43, 20, 43, K2)
    return s.outline()


@obj('golden_teddy', 1, 1, 'corridor')
def golden_teddy():
    s = S(24, 36)
    GD = '#c88a28'
    # sockel
    s.r(5, 25, 18, 33, W2)
    s.vl(5, 25, 33, W1)
    s.r(15, 25, 18, 33, W3)
    s.r(4, 23, 19, 24, W1)
    s.hl(4, 19, 24, W3)
    s.r(4, 33, 19, 34, W3)
    s.hl(4, 19, 34, W4)
    s.r(8, 27, 14, 30, Y3)
    s.hl(8, 14, 27, Y1)
    for x in (9, 11, 12):
        s.p(x, 29, T5)
    # guldnalle
    s.st(4, 3, ["yy.........yy.",
                "yhy..yyyy..yoy",
                "yyyyyyyyyyyyy.",
                ".yhyyyyyyyyoo.",
                ".yhykyyyykyoo.",
                ".yyyyyllyyyoo.",
                ".yyyylkklyyo..",
                "..yyyyllyyoo..",
                "...yyyyyyoo...",
                "..yyyyyyyyyo..",
                "yyyhyyllyyyooo",
                "yyyhylllllyooo",
                "yy.yylllllyo.o",
                "...yyyllyyyo..",
                "...yyyyyyyoo..",
                "..yyyy..yyyoo.",
                ".yyhyy..yyyoo.",
                ".yyyyy..yyyoo.",
                "..........dd.."], {'y': Y2, 'h': Y1, 'o': Y3, 'l': Y1, 'k': T5, 'd': GD})
    s.st(9, 12, ["r.r", "rrr", "r.r"], {'r': R1})     # rosett
    s.outline()
    # glitter
    for (x, y) in ((2, 5), (21, 9), (20, 2)):
        s.p(x, y, W1)
        s.p(x - 1, y, Y1)
        s.p(x + 1, y, Y1)
        s.p(x, y - 1, Y1)
        s.p(x, y + 1, Y1)
    return s


@obj('noticeboard', 1, 0, 'corridor', wall=True)
def noticeboard():
    s = S(24, 24)
    r = rng('nb')
    s.r(2, 3, 21, 20, T3)
    s.hl(2, 21, 3, T1)
    s.hl(2, 21, 20, T5)
    s.r(4, 5, 19, 18, '#dba86c')
    s.speck(r, 16, ['#cf9a5e', '#e6b67c'], 4, 5, 19, 18)
    s.hl(4, 19, 5, '#b8834c')
    paper(s, 5, 6, 10, 12, ink=M3)
    s.p(7, 6, R1)
    s.r(12, 6, 17, 10, Y2)
    s.hl(12, 17, 10, Y3)
    s.hl(13, 16, 8, K2)
    s.p(14, 6, B3)
    s.r(5, 14, 9, 17, P1)
    s.st(6, 15, ["r.r", ".r."], {'r': R1})
    s.p(7, 14, G3)
    s.r(11, 12, 18, 17, W1)
    teddy_s(s, 12, 12, T3, T1, None)
    s.st(17, 13, ["y", "y"], {'y': Y2})
    s.p(15, 12, R1)
    s.r(16 + 1, 16, 18, 17, B1)
    return s.outline()


@obj('clock', 1, 0, 'corridor', wall=True)
def clock():
    s = S(24, 24)
    s.el(3, 2, 20, 19, R1)
    s.el(4, 3, 19, 18, RH)
    s.el(5, 4, 19, 18, R1)
    s.el(6, 5, 17, 16, W1)
    s.el(7, 6, 17, 16, W2)
    s.el(6, 5, 16, 15, W1)
    for a in range(12):
        x = 11.5 + 4.6 * math.cos(a * math.pi / 6)
        y = 10.5 + 4.6 * math.sin(a * math.pi / 6)
        s.p(int(round(x)), int(round(y)), [R1, K2, K2][a % 3] if a % 3 == 0 else M3)
    s.ln(11, 10, 11, 7, K)
    s.ln(12, 10, 12, 7, K)
    s.ln(12, 11, 15, 12, K)
    s.ln(11, 11, 9, 14, R1)
    s.p(11, 10, Y2)
    # små klockor upptill, som en leksaksväckarklocka
    s.st(4, 1, [".yy", "yyy", "yy."], {'y': Y2}, K)
    s.st(17, 1, ["yy.", "yyy", ".yy"], {'y': Y2}, K)
    s.r(11, 0, 12, 1, M3)
    s.p(6, 20, R2)
    s.p(17, 20, R2)
    return s.outline()


@obj('painting', 1, 0, 'corridor', wall=True)
def painting():
    s = S(24, 24)
    s.r(2, 3, 21, 20, Y3)
    s.hl(2, 21, 3, Y1)
    s.vl(2, 3, 20, Y2)
    s.hl(2, 21, 20, '#c88a28')
    s.vl(21, 3, 20, '#c88a28')
    s.r(4, 5, 19, 18, B1)
    s.fr(3, 4, 20, 19, T5)
    s.r(4, 15, 19, 18, '#e8b878')
    s.hl(4, 19, 15, T2)
    s.p(6, 7, W1)
    s.hl(5, 7, 8, W1)
    s.p(17, 6, Y1)
    # gunghäst
    s.st(6, 6, ["......w.w...",
                ".....rwww...",
                "....rrwwkw..",
                "t...rwwwwww.",
                "tt.wwww..w..",
                ".twwswww....",
                "..wwssww....",
                "..w.ww.w....",
                "..w....w....",
                "r.w....w..r.",
                ".rrrrrrrrr.."], {'w': W1, 'r': R1, 'k': K, 's': B2, 't': H4})
    s.p(9, 12, Y2)
    return s.outline()


# ================= UTE =================

@obj('tree', 2, 2, 'outdoor')
def tree():
    s = S(48, 60)
    r = rng('tree')
    # stam
    s.pg([(20, 58), (28, 58), (27, 40), (21, 40)], T4)
    s.r(21, 38, 27, 56, T4)
    s.vl(21, 38, 56, T3)
    s.vl(22, 40, 54, T3)
    s.r(26, 38, 27, 57, T5)
    s.p(24, 47, T5)
    s.p(24, 48, T5)
    s.p(23, 51, T5)
    s.r(18, 57, 30, 58, T4)
    s.p(18, 57, 0) if False else None
    s.ln(24, 40, 16, 33, T4)
    s.ln(25, 40, 32, 34, T5)
    # krona: klumpar, mörkt underst, ljust uppe till vänster
    blobs = [(24, 22, 19, 17), (12, 26, 10, 10), (36, 27, 10, 10), (17, 13, 10, 9), (31, 13, 10, 9), (24, 8, 9, 7), (24, 33, 13, 8)]
    for (cx, cy, rx, ry) in blobs:
        s.el(cx - rx, cy - ry, cx + rx, cy + ry, G4)
    for (cx, cy, rx, ry) in blobs:
        s.el(cx - rx, cy - ry, cx + rx - 1, cy + ry - 2, G3)
    lit = [(20, 18, 13, 11), (10, 23, 7, 6), (15, 11, 8, 6), (29, 11, 8, 6), (23, 6, 7, 4), (34, 23, 7, 6), (24, 29, 9, 5)]
    for (cx, cy, rx, ry) in lit:
        s.el(cx - rx, cy - ry, cx + rx, cy + ry, G2)
    for (cx, cy, rx, ry) in [(16, 14, 6, 4), (9, 21, 4, 3), (22, 5, 5, 2), (28, 9, 5, 3), (20, 22, 6, 3), (33, 21, 4, 2)]:
        s.el(cx - rx, cy - ry, cx + rx, cy + ry, '#8fd06a')
    # lövtofsar
    for _ in range(46):
        x, y = r.randint(5, 43), r.randint(4, 38)
        c = s.g(x, y)
        if c == col(G2):
            s.p(x, y, G3)
            s.p(x + 1, y + 1, G3)
        elif c == col(G3):
            s.p(x, y, G4)
            s.p(x - 1, y - 1, G2)
        elif c == col('#8fd06a'):
            s.p(x, y, G1)
    # äpplen och en liten fågel
    for (x, y) in ((12, 28), (33, 17), (27, 30), (18, 20), (37, 29)):
        s.r(x, y, x + 1, y + 1, R1)
        s.p(x, y, RH)
        s.p(x + 1, y - 1, G4)
    s.st(30, 22, [".bb.", "bkby", "bbb.", ".b.."], {'b': B2, 'k': K, 'y': Y2}, G4)
    s.p(31, 24, W1)
    # gräs vid roten
    s.p(17, 57, G3)
    s.p(31, 57, G3)
    s.p(19, 56, G2)
    return s.outline()


@obj('bush', 1, 1, 'outdoor')
def bush():
    s = S(24, 24)
    r = rng('bush')
    for (cx, cy, rx, ry, c) in [(11, 14, 9, 7, G4), (7, 12, 5, 5, G4), (16, 11, 5, 5, G4), (11, 8, 5, 4, G4),
                                (11, 13, 9, 6, G3), (7, 11, 5, 4, G3), (16, 10, 5, 4, G3), (11, 7, 5, 3, G3),
                                (9, 11, 6, 4, G2), (14, 8, 4, 2, G2), (7, 9, 3, 2, '#8fd06a'), (11, 6, 3, 1, '#8fd06a')]:
        s.el(cx - rx, cy - ry, cx + rx, cy + ry, c)
    for _ in range(14):
        x, y = r.randint(3, 20), r.randint(5, 19)
        if s.g(x, y) == col(G2):
            s.p(x, y, G3)
        elif s.g(x, y) == col(G3):
            s.p(x, y, G4)
    for (x, y) in ((6, 14), (14, 12), (17, 16), (10, 17), (12, 9)):
        s.p(x, y, R1)
        s.p(x, y - 1, P2)
    s.r(10, 20, 12, 21, T5)
    return s.outline()


@obj('flowerbed', 1, 1, 'outdoor')
def flowerbed():
    s = S(24, 24)
    # jord och stenkant
    s.r(2, 14, 21, 20, H2)
    s.hl(2, 21, 14, T5)
    for x in range(2, 22, 5):
        s.r(x, 18, x + 3, 21, W3)
        s.hl(x, x + 3, 18, W1)
        s.hl(x, x + 3, 21, W4)
        s.p(x + 4, 20, W5) if x + 4 < 22 else None
    s.r(2, 21, 21, 21, W4)
    # tulpaner
    for i, (x, c, d) in enumerate([(4, R1, R2), (8, Y2, Y3), (12, P2, P3), (16, W1, W3), (19, OR, R1)]):
        top = 5 + (i * 3) % 4
        s.vl(x, top + 3, 16, G3)
        s.p(x - 1, top + 6, G2)
        s.p(x + 1, top + 8, G2)
        s.p(x - 1, top + 9, G3)
        s.st(x - 1, top, ["c.c", "ccc", "cdc"], {'c': c, 'd': d}, K2)
    # blad och en liten snigel
    for x in (3, 7, 11, 15, 20):
        s.p(x, 15, G2)
        s.p(x, 16, G3)
    s.st(13, 15, [".tt", "ytt"], {'t': T2, 'y': Y1})
    return s.outline()


@obj('company_sign', 2, 1, 'outdoor')
def company_sign():
    s = S(48, 39)
    # stolpar
    for x in (7, 38):
        s.r(x, 24, x + 2, 37, T3)
        s.vl(x, 24, 37, T2)
        s.vl(x + 2, 24, 37, T4)
    # blommor vid foten
    for (x, c) in ((5, P2), (11, Y2), (36, Y2), (42, R1)):
        s.p(x, 35, c)
        s.p(x, 36, G3)
        s.p(x, 37, G3)
        s.p(x + 1, 37, G2)
    # tavla
    s.r(2, 6, 45, 25, R1)
    s.hl(3, 44, 6, RH)
    s.vl(2, 6, 25, RH)
    s.hl(2, 45, 25, R2)
    s.vl(45, 7, 25, R2)
    s.r(5, 9, 42, 22, W1)
    s.hl(5, 42, 9, W3)
    s.hl(5, 42, 22, W2)
    s.vl(5, 9, 22, W2)
    s.fr(4, 8, 43, 23, Y2)
    for (x, y) in ((4, 8), (43, 8), (4, 23), (43, 23)):
        s.p(x, y, Y1)
    # TOYS i klossfärger
    for x, rows, c in ((9, ["###", ".#.", ".#.", ".#.", ".#.", ".#."], R1), (15, ["####", "#..#", "#..#", "#..#", "#..#", "####"], B3),
                       (22, ["#.#", "#.#", "###", ".#.", ".#.", ".#."], Y3), (28, ["####", "#...", "####", "...#", "...#", "####"], G3)):
        s.st(x + 2, 13, [q for q in rows], {'#': c})
    # glödlampor längs överkanten
    for i, x in enumerate(range(6, 43, 4)):
        c = [Y1, R1, B2, G2][i % 4]
        s.p(x, 7, c if c != R1 else Y2)
    # klossar och nalle på toppen
    block(s, 18, 1, B2, B1, B3, 4)
    block(s, 23, 1, Y2, Y1, Y3, 4)
    block(s, 28, 1, G2, G1, G3, 4)
    s.p(19, 2, W1)
    s.p(24, 2, OR)
    s.p(29, 2, W1)
    teddy_s(s, 36, 0, T3, T1, K)
    return s.outline()


@obj('lamp_post', 1, 1, 'outdoor')
def lamp_post():
    s = S(24, 54)
    DG, DG2 = '#2f4a40', '#3e6654'
    # fot och stolpe
    s.r(8, 49, 15, 52, DG)
    s.hl(8, 15, 49, DG2)
    s.r(9, 45, 14, 48, DG)
    s.vl(9, 45, 48, DG2)
    s.r(11, 14, 12, 45, DG)
    s.vl(11, 14, 45, DG2)
    s.r(10, 30, 13, 31, DG2)
    s.r(10, 13, 13, 14, DG2)
    # lykta
    s.r(8, 5, 15, 12, Y1)
    s.r(9, 6, 14, 11, '#fffbe0')
    s.r(10, 8, 13, 11, Y2)
    s.vl(8, 5, 12, DG)
    s.vl(15, 5, 12, DG)
    s.vl(11, 5, 6, DG)
    s.hl(8, 15, 12, DG)
    s.r(7, 3, 16, 4, DG)
    s.hl(7, 16, 3, DG2)
    s.r(9, 1, 14, 2, DG)
    s.r(11, 0, 12, 0, DG2)
    # arm med blomkorg
    s.hl(13, 19, 18, DG)
    s.p(19, 19, DG)
    s.p(14, 17, DG2)
    s.vl(18, 19, 21, K2)
    s.r(15, 22, 21, 25, T3)
    s.hl(15, 21, 22, T2)
    s.cl(15, 25)
    s.cl(21, 25)
    for (x, y, c) in ((15, 20, P2), (17, 20, G2), (20, 20, R1), (21, 21, G2), (16, 21, G3), (19, 21, Y2), (18, 21, P2), (14, 22, G2), (22, 23, G3)):
        s.p(x, y, c)
    # liten affisch på stolpen
    s.r(9, 34, 14, 39, W1)
    s.st(10, 35, ["r.r", ".r.", "r.r"], {'r': R1})
    s.hl(10, 13, 39, W3)
    s.outline()
    for (x, y) in ((5, 6), (18, 8), (6, 10)):
        s.p(x, y, Y1)
    return s


@obj('truck', 3, 2, 'outdoor')
def truck():
    s = S(72, 54)
    CB, CBH, CBD = C2, C1, '#2a8478'
    # skåp: sida (tom yta, spelet kan skriva här) och tak
    s.r(2, 8, 42, 41, W1)
    s.r(2, 5, 42, 8, '#ffffff')
    s.hl(2, 42, 8, W2)
    s.r(2, 38, 42, 41, W2)
    s.vl(2, 6, 41, W2)
    s.r(40, 8, 42, 41, W3)
    s.fr(4, 10, 38, 35, W2)
    for x in (15, 27):
        s.vl(x, 11, 34, '#f3eee4')
    # nallen i en gul sol på skåpsidan
    s.el(13, 12, 30, 29, Y2)
    s.el(14, 13, 28, 27, Y1)
    s.st(16, 14, [".aa.....aa.", "abba...abba", "abaaaaaaaba", ".aaaaaaaaa.", ".aakaaakaa.", ".aakabbkaa.", ".aabbkbbaa.",
                  ".aabbkbbaa.", "..aabbbaa..", "...rrrrr..."], {'a': T3, 'b': T1, 'k': K, 'r': R1})
    s.r(2, 36, 42, 37, R1)          # rand nedtill
    s.hl(2, 42, 38, Y2)
    for x in (4, 12, 20, 28, 36):
        s.p(x, 9, M2)
        s.p(x, 40, M2)
    s.r(2, 31, 3, 34, R1)           # baklykta
    s.p(2, 29, OR)
    # ram under, tank, stänkskydd
    s.r(4, 42, 60, 44, M4)
    s.hl(4, 60, 42, M3)
    s.r(26, 43, 36, 47, M3)
    s.hl(26, 36, 43, M2)
    s.hl(26, 36, 47, M4)
    s.p(28, 45, Y2)
    s.r(5, 42, 6, 49, K2)
    # hytt, sidan
    s.r(43, 17, 57, 43, CB)
    s.r(44, 13, 57, 17, CB)
    s.hl(45, 57, 13, CBH)
    s.vl(43, 18, 43, CBD)
    s.r(43, 37, 57, 43, CBD)
    s.hl(43, 57, 36, Y2)
    s.r(43, 34, 57, 35, R1)
    s.r(45, 17, 55, 28, K2)         # sidoruta
    s.r(46, 18, 54, 27, B1)
    s.r(46, 18, 54, 20, GL1)
    for i in range(4):
        s.p(47 + i, 26 - i, W1)
        s.p(50 + i, 26 - i, GL1)
    # chauffören skymtar: keps och näsa
    s.st(48, 21, [".rrrr.", "rrrrrr", ".ssss.", ".sssk.", ".ssss."], {'r': R1, 's': S2, 'k': K})
    s.hl(51, 54, 30, M1)            # dörrhandtag
    s.vl(56, 18, 42, CBD)
    # hytt, fronten (snett framifrån-höger)
    s.r(58, 15, 69, 43, CBH)
    s.r(58, 13, 67, 15, CBH)
    s.hl(58, 66, 13, '#b4ece0')
    s.vl(58, 13, 43, CB)
    s.vl(69, 16, 43, CB)
    s.r(60, 17, 68, 28, K2)         # vindruta
    s.r(60, 18, 67, 27, GL1)
    s.r(60, 23, 67, 27, B1)
    for i in range(4):
        s.p(61 + i, 22 - i, W1)
    s.ln(62, 27, 66, 23, K2)        # torkare
    s.r(61, 31, 67, 38, M2)         # grill
    for y in (32, 34, 36):
        s.hl(61, 67, y, M4)
    s.hl(61, 67, 31, M1)
    s.st(63, 29, ["y.y.y", "yyyyy"], {'y': Y2})       # märke: liten krona
    s.r(59, 36, 60, 38, Y1)         # strålkastare
    s.r(68, 36, 69, 38, Y1)
    s.p(59, 36, W1)
    s.p(68, 36, W1)
    s.r(55, 40, 70, 44, M1)         # stötfångare
    s.hl(55, 70, 40, W1)
    s.hl(55, 70, 44, M3)
    s.r(57, 42, 58, 43, OR)
    s.r(68, 42, 69, 43, OR)
    s.r(62, 42, 65, 43, W1)         # skylt utan text
    s.hl(62, 65, 43, W3)
    # backspeglar, takljus, avgasrör
    s.r(70, 19, 70, 24, K2)
    s.hl(69, 70, 21, M3)
    for x in (47, 51, 55, 60, 64):
        s.r(x, 11, x + 1, 12, OR)
        s.p(x, 11, Y1)
    s.r(41, 1, 42, 6, M3)
    s.vl(41, 1, 6, M2)
    # hjul
    for cx in (12, 23):
        wheel(s, cx, 46, 5)
        s.p(cx - 1, 45, W1)
    wheel(s, 50, 46, 5)
    s.p(49, 45, W1)
    s.outline()
    s.p(40, 0, W2)                  # avgaspuff
    s.p(43, 0, W1)
    return s


def _bike(s, x0, c, hi, basket):
    y = 19
    for cx in (x0 + 5, x0 + 17):
        s.el(cx - 5, y - 5, cx + 5, y + 5, TY)
        s.el(cx - 4, y - 4, cx + 4, y + 4, M1)
        s.el(cx - 3, y - 3, cx + 3, y + 3, 0) if False else None
        s.el(cx - 3, y - 3, cx + 3, y + 3, W2)
        for d in (1, 2, 3):
            for (dx, dy) in ((-d, 0), (d, 0), (0, -d), (0, d)):
                s.p(cx + dx, y + dy, M2)
        s.p(cx - 2, y - 2, M2)
        s.p(cx + 2, y + 2, M2)
        s.p(cx + 2, y - 2, M2)
        s.p(cx - 2, y + 2, M2)
        s.el(cx - 3, y - 3, cx + 3, y + 3, None) if False else None
        s.p(cx, y, M4)
    # ram
    s.ln(x0 + 5, y, x0 + 9, y - 8, c)
    s.ln(x0 + 9, y - 8, x0 + 16, y - 8, c)
    s.ln(x0 + 9, y - 7, x0 + 16, y - 7, hi)
    s.ln(x0 + 5, y, x0 + 11, y, c)
    s.ln(x0 + 11, y, x0 + 16, y - 8, c)
    s.ln(x0 + 11, y, x0 + 9, y - 8, c)
    s.ln(x0 + 17, y, x0 + 16, y - 11, c)
    # sadel och styre
    s.r(x0 + 7, y - 10, x0 + 10, y - 9, K2)
    s.hl(x0 + 14, x0 + 18, y - 12, K2)
    s.p(x0 + 18, y - 11, K2)
    s.p(x0 + 11, y + 1, M3)      # pedal
    s.hl(x0 + 10, x0 + 12, y + 2, K2)
    if basket:
        s.r(x0 + 18, y - 11, x0 + 22, y - 7, T2)
        for yy in range(y - 10, y - 6, 2):
            s.hl(x0 + 18, x0 + 22, yy, T4)
        teddy_s(s, x0 + 18, y - 16, T3, T1, K)
    else:
        s.p(x0 + 19, y - 10, Y1)       # lykta
        s.p(x0 + 4, y - 6, R1)         # reflex


@obj('bike_rack', 2, 1, 'outdoor')
def bike_rack():
    s = S(48, 27)
    # ställ
    s.r(1, 24, 46, 25, M3)
    s.hl(1, 46, 24, M2)
    for x in (4, 15, 27, 38):
        s.vl(x, 12, 24, M2)
        s.vl(x + 4, 12, 24, M3)
        s.hl(x + 1, x + 3, 11, M2)
    _bike(s, 1, R1, RH, False)
    _bike(s, 23, B2, B1, True)
    return s.outline()
