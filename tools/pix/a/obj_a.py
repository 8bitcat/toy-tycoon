# -*- coding: utf-8 -*-
"""Reception, designstudio, forskningslabb."""
from pal import *
from reg import obj

TQ = '#2a8478'   # mörk turkos


# ================= RECEPTION =================

@obj('reception_desk', 2, 1, 'reception')
def reception_desk():
    s = S(48, 36)
    # framsida
    s.r(2, 18, 45, 34, C2)
    s.r(2, 18, 45, 19, TQ)
    s.vl(2, 18, 34, '#48b8a8')
    s.vl(45, 18, 34, TQ)
    for x0 in (5, 33):
        s.fr(x0, 22, x0 + 9, 30, TQ)
        s.r(x0 + 1, 23, x0 + 8, 29, '#48b8a8')
        s.hl(x0 + 1, x0 + 8, 23, C1)
        s.st(x0 + 3, 24, ["..y..", "yyyyy", ".yyy.", "y...y"], {'y': Y2})
        s.p(x0 + 5, 25, Y1)
    # tre klossar som emblem
    block(s, 16, 23, R1, '#ea6a5c', R2, 5, TQ)
    block(s, 22, 23, Y2, Y1, Y3, 5, TQ)
    block(s, 28, 23, B2, B1, B3, 5, TQ)
    s.p(18, 25, W1)
    s.p(24, 25, OR)
    s.p(30, 25, W1)
    s.r(2, 32, 45, 34, T4)
    s.hl(2, 45, 32, T5)
    s.hl(3, 44, 33, T3)
    # bänkskiva
    s.r(1, 11, 46, 17, T1)
    s.hl(2, 45, 11, T0)
    s.hl(1, 46, 16, T2)
    s.hl(1, 46, 17, T3)
    for x in (9, 20, 31, 40):
        s.hl(x, x + 3, 13, T2)
    # ringklocka
    s.st(5, 6, ["..k..", ".yyy.", "ywyyo", "yyyyo", "ooooo"], {'y': Y2, 'w': W1, 'o': Y3, 'k': M3}, K)
    s.r(4, 11, 10, 11, M3)
    s.hl(3, 11, 12, K)
    # gästbok och penna
    s.r(13, 11, 25, 15, K2)
    paper(s, 14, 11, 19, 14, ink=M2)
    paper(s, 20, 11, 24, 14, ink=M2)
    s.vl(19, 11, 14, W3)
    s.ln(26, 14, 29, 11, B3)
    s.p(26, 14, Y2)
    # liten vas med blomma
    s.st(30, 5, [".p.", "pyp", ".p.", ".g.", ".g.", "bbb", "bbb", ".b."], {'p': P2, 'y': Y2, 'g': G3, 'b': B2}, K)
    s.p(30, 10, B1)
    # nalle som sitter på disken
    teddy(s, 37, 3, T3, T1, K)
    s.r(40, 8, 40, 8, R1)   # liten rosett
    s.p(39, 8, R1)
    s.p(41, 8, R1)
    return s.outline()


def _sofa(s, x0, x1, yb, back, seat, f, hi, sh, dk):
    """Soffa: ryggstöd från yb, sits, framkant. Returnerar sitsens y."""
    s.r(x0 + 3, yb, x1 - 3, yb + 10, f)
    s.hl(x0 + 4, x1 - 4, yb, hi)
    s.hl(x0 + 3, x1 - 3, yb + 1, hi)
    s.cl(x0 + 3, yb)
    s.cl(x1 - 3, yb)
    ys = yb + 10
    s.r(x0 + 5, ys, x1 - 5, ys + 6, f)
    s.hl(x0 + 5, x1 - 5, ys, sh)
    s.hl(x0 + 5, x1 - 5, ys + 1, hi)
    s.r(x0 + 5, ys + 7, x1 - 5, ys + 11, sh)
    s.hl(x0 + 5, x1 - 5, ys + 7, dk)
    # armstöd
    for a, b in ((x0, x0 + 5), (x1 - 5, x1)):
        s.r(a, ys - 4, b, ys + 11, f)
        s.hl(a + 1, b - 1, ys - 4, hi)
        s.hl(a, b, ys - 3, hi)
        s.r(a, ys + 3, b, ys + 11, sh)
        s.cl(a, ys - 4)
        s.cl(b, ys - 4)
    s.vl(x0 + 5, ys + 1, ys + 11, dk)
    s.vl(x1 - 5, ys + 1, ys + 11, dk)
    return ys


@obj('waiting_sofa', 2, 1, 'reception')
def waiting_sofa():
    s = S(48, 30)
    ys = _sofa(s, 2, 45, 4, 10, 6, C2, C1, '#2f9488', TQ)
    # dynskarv, knappar
    s.vl(23, ys, ys + 11, TQ)
    s.vl(24, ys + 1, ys + 6, C1)
    for x in (13, 34):
        s.p(x, 9, TQ)
        s.p(x, 8, C1)
    s.vl(23, 6, 13, '#2f9488')
    # kuddar
    s.box(8, 8, 15, 15, Y2, Y1, Y3, rnd=True)
    s.st(10, 10, [".r.r", "rrrr", ".rr."], {'r': R1})
    s.box(32, 9, 39, 15, P2, P1, P3, rnd=True)
    s.p(35, 12, W1)
    s.p(36, 11, W1)
    # en tidning på sitsen
    s.r(18, ys + 1, 26, ys + 4, K2)
    paper(s, 18, ys, 25, ys + 3, ink=M3)
    s.r(19, ys + 1, 21, ys + 2, R1)
    # ben
    for x in (4, 5, 42, 43):
        s.vl(x, 26, 28, T4)
    return s.outline()


def _case(s, tone, back, items):
    """Glasskåp 24x42 med tre hyllplan; items(s) ritar innehållet."""
    lt, md, dk, vd = tone[:4]
    s.r(2, 3, 21, 40, md)
    s.r(1, 2, 22, 4, lt)
    s.hl(1, 22, 4, dk)
    s.vl(2, 5, 40, lt)
    s.vl(21, 5, 40, dk)
    s.r(4, 6, 19, 31, back)
    for y in (14, 23):
        s.hl(4, 19, y, lt)
        s.hl(4, 19, y + 1, dk)
    s.hl(4, 19, 6, vd)
    items(s)
    # glasblänk
    for (x, y, n) in ((5, 12, 5), (7, 13, 3), (13, 30, 6), (5, 22, 3)):
        for i in range(n):
            if s.g(x + i, y - i) == col(back):
                s.p(x + i, y - i, W1)
    # mittpost
    s.hl(4, 19, 32, dk)
    # underskåp
    s.r(3, 33, 20, 39, md)
    s.fr(4, 34, 11, 38, dk)
    s.fr(12, 34, 19, 38, dk)
    s.hl(5, 10, 35, lt)
    s.hl(13, 18, 35, lt)
    s.p(10, 36, Y2)
    s.p(13, 36, Y2)
    s.hl(2, 21, 40, vd)


@obj('display_case', 1, 1, 'reception')
def display_case():
    s = S(24, 42)

    def items(s):
        rocket(s, 5, 7, K2)
        ball(s, 13, 9, R1, Y2, K2)
        s.p(18, 13, Y2)
        s.p(11, 12, B2)
        s.p(11, 13, B2)
        robot(s, 5, 15, M2, B2, K2)
        teddy_s(s, 13, 17, T3, T1, K2)
        car(s, 4, 27, R1, B1, K2)
        duck(s, 14, 27, K2)
        s.r(11, 8, 12, 8, Y3)
    _case(s, WOOD, '#cfeaf6', items)
    # liten skylt på toppen
    s.r(8, 1, 15, 1, Y2)
    return s.outline()


# ================= DESIGNSTUDIO =================

@obj('drafting_table', 2, 1, 'design')
def drafting_table():
    s = S(48, 36)
    # bockben
    for x0 in (7, 28):
        s.ln(x0, 22, x0 - 3, 34, T4)
        s.ln(x0 + 1, 22, x0 - 2, 34, T3)
        s.ln(x0 + 5, 22, x0 + 8, 34, T4)
        s.ln(x0 + 4, 22, x0 + 7, 34, T3)
        s.hl(x0 - 1, x0 + 6, 28, T4)
    s.hl(8, 30, 29, T5)
    # lutande skiva
    s.r(2, 5, 38, 21, T1)
    s.hl(3, 37, 5, T0)
    s.vl(2, 5, 21, T0)
    s.vl(38, 5, 21, T3)
    s.r(2, 21, 38, 23, T3)
    s.hl(2, 38, 21, T2)
    s.hl(2, 38, 23, T4)
    # ritpapper med bilskiss
    s.r(6, 7, 31, 19, W3)
    s.r(5, 6, 30, 18, W1)
    for x in range(7, 30, 4):
        s.vl(x, 7, 17, '#e4eef6')
    for y in range(8, 18, 4):
        s.hl(6, 29, y, '#e4eef6')
    s.st(9, 8, ["....bbbbbb.....",
                "...b.....b.....",
                "..b......bbbb..",
                "bbb..........b.",
                "b.............b",
                "bbwwbbbbbbwwbbb",
                ".w..w....w..w..",
                "..ww......ww..."], {'b': B3, 'w': B3})
    s.hl(9, 23, 17, R1)
    s.p(9, 16, R1)
    s.p(23, 16, R1)
    s.ln(26, 8, 28, 10, R1)
    s.p(28, 8, R1)
    s.p(6, 6, R1)
    s.p(29, 6, R1)
    # vinkelhake och linjal
    s.r(3, 19, 36, 20, Y2)
    s.hl(3, 36, 20, Y3)
    for x in range(5, 36, 3):
        s.p(x, 19, Y3)
    s.r(32, 8, 36, 12, C1)
    s.fr(32, 8, 36, 12, C2)
    s.p(34, 10, C2)
    # pennor på hyllkanten
    s.hl(6, 11, 22, R1)
    s.p(12, 22, S1)
    s.hl(15, 19, 22, B2)
    s.p(20, 22, S1)
    s.r(24, 21, 26, 22, P2)      # suddgummi
    # arbetslampa
    s.ln(39, 14, 43, 6, M3)
    s.ln(43, 6, 38, 2, M3)
    s.st(34, 1, [".ggg.", "ggggg", "gyyyg"], {'g': G3, 'y': Y1}, K)
    s.r(39, 14, 41, 16, M3)
    # pall framför
    s.r(36, 24, 45, 27, R1)
    s.hl(37, 44, 24, '#ea6a5c')
    s.hl(36, 45, 27, R2)
    s.cl(36, 24)
    s.cl(45, 24)
    s.vl(38, 28, 34, M3)
    s.vl(43, 28, 34, M3)
    s.vl(40, 28, 33, M4)
    s.hl(38, 43, 31, M3)
    # hopknycklat papper på golvet under
    s.st(16, 31, [".ww.", "wwvw", ".vw."], {'w': W1, 'v': W3}, K)
    return s.outline()


@obj('design_pc', 2, 1, 'design')
def design_pc():
    s = S(48, 36)
    # ben och hurts
    s.r(3, 21, 4, 34, M3)
    s.r(30, 21, 45, 33, W2)
    s.vl(30, 21, 33, W3)
    for y in (22, 26, 30):
        s.fr(32, y, 43, y + 3, W3)
        s.hl(33, 42, y + 1, W1)
        s.hl(36, 39, y + 2, M3)
    s.hl(30, 45, 34, M3)
    # datorlåda under bordet
    s.r(8, 23, 14, 33, M4)
    s.vl(8, 23, 33, M3)
    s.p(11, 25, G1)
    s.hl(10, 12, 27, M3)
    s.hl(10, 12, 29, M3)
    s.hl(8, 14, 34, K2)
    # kabel
    for (x, y) in ((15, 30), (16, 31), (17, 32), (18, 32), (19, 31), (20, 30), (20, 29), (20, 28), (20, 22), (20, 23), (20, 24), (20, 25), (20, 26), (20, 27)):
        s.p(x, y, K2)
    # skiva
    s.r(1, 14, 46, 19, W1)
    s.hl(1, 46, 19, W2)
    s.r(1, 20, 46, 20, W3)
    s.vl(46, 14, 19, W2)
    # skärm med leksaksrobot i 3D
    s.r(7, 1, 26, 13, K2)
    s.r(8, 2, 25, 12, '#26304f')
    s.r(8, 2, 25, 3, M4)
    s.p(9, 2, R1)
    s.p(11, 2, Y2)
    s.p(13, 2, G2)
    s.r(8, 4, 10, 12, '#3a4670')
    for y in (5, 7, 9, 11):
        s.p(9, y, [R1, Y2, G2, B2][(y - 5) // 2])
    robot(s, 14, 4, C1, OR, None)
    for x in range(12, 24, 2):
        s.p(x, 12, '#4a5a8a')
    s.p(21, 5, W1)
    s.p(22, 6, B1)
    s.p(23, 5, B1)
    s.r(15, 14, 18, 15, M3)
    s.hl(13, 20, 16, M2)
    # tangentbord
    s.r(8, 17, 21, 18, W3)
    for x in range(9, 21, 2):
        s.p(x, 17, W1)
    s.hl(8, 21, 18, W4)
    # ritplatta och penna
    s.r(26, 15, 37, 18, M4)
    s.r(27, 15, 35, 17, '#6a7488')
    s.st(29, 15, ["..c..", ".c.c."], {'c': C1})
    s.ln(34, 17, 38, 13, W1)
    s.p(38, 13, R1)
    # mugg, figur och klisterlappar
    mug(s, 40, 13, OR, K)
    s.p(41, 11, W2)
    s.p(42, 10, W2)
    teddy_s(s, 28, 7, P2, P1, K)
    s.r(2, 15, 5, 17, Y2)
    s.hl(2, 5, 17, Y3)
    s.hl(3, 4, 16, K2)
    return s.outline()


@obj('clay_stand', 1, 1, 'design')
def clay_stand():
    s = S(24, 33)
    CL, CLH, CLS, CLD = '#c98a62', '#e0a47c', '#a86c48', '#8a5236'
    # piedestal
    s.r(7, 20, 16, 30, W2)
    s.vl(7, 20, 30, W1)
    s.r(13, 20, 16, 30, W3)
    s.vl(10, 21, 29, W3)
    s.r(5, 29, 18, 31, W3)
    s.hl(5, 18, 29, W1)
    s.hl(5, 18, 31, W4)
    # snurrplatta
    s.r(3, 16, 20, 18, T2)
    s.hl(3, 20, 16, T0)
    s.hl(3, 20, 18, T4)
    s.r(8, 19, 15, 19, M3)
    # lerfigur: en nalle, halvfärdig
    s.st(6, 2, ["cc.....hh.",
                "chc...cccc",
                ".cccccccc.",
                ".chcccccs.",
                ".ckccckcs.",
                ".cccddccs.",
                ".scckccs..",
                "..sssss...",
                ".ccccccc..",
                "hcccccccss",
                "cc.cccc.cs",
                "...cccs...",
                "..ccccss..",
                ".ccc..css."], {'c': CL, 'h': CLH, 's': CLS, 'k': K, 'd': CLD})
    # ståltråd som sticker ut där armen inte är klar
    s.p(17, 12, M3)
    s.p(18, 11, M3)
    s.p(19, 11, M1)
    # lerklump och modellerpinne
    s.st(15, 13, [".cc", "ccs"], {'c': CL, 's': CLS}, K)
    s.ln(2, 14, 5, 11, T3)
    s.p(5, 11, M1)
    s.p(4, 15, CLS)
    s.p(11, 17, CL)
    return s.outline()


@obj('mood_board', 2, 0, 'design', wall=True)
def mood_board():
    s = S(48, 24)
    r = rng('mood')
    s.r(1, 2, 46, 21, T3)
    s.hl(1, 46, 2, T2)
    s.hl(1, 46, 21, T4)
    s.r(3, 4, 44, 19, '#dba86c')
    s.speck(r, 40, ['#cf9a5e', '#e6b67c'], 3, 4, 44, 19)
    s.hl(3, 44, 4, '#b8834c')
    # tygbitar
    s.r(5, 6, 11, 12, P2)
    for y in range(7, 12, 2):
        for x in range(6, 11, 2):
            s.p(x, y, W1)
    s.r(5, 13, 5, 13, K2)
    for x in range(5, 12, 2):
        s.p(x, 13, P2)       # sicksackkant
    s.r(13, 5, 18, 10, B2)
    for y in range(5, 11, 2):
        s.hl(13, 18, y, B1)
    s.r(8, 14, 14, 18, G2)
    for x in range(9, 14, 2):
        s.vl(x, 14, 18, G3)
    s.hl(8, 14, 16, G1)
    # färgprov
    for i, c in enumerate([R1, OR, Y2, G2, C1, B2, P3]):
        s.r(17 + i * 3, 14, 18 + i * 3, 18, c)
        s.hl(17 + i * 3, 18 + i * 3, 18, W1)
    # skisser
    s.r(21, 5, 29, 12, '#b8834c')
    paper(s, 20, 4, 28, 11, ink=W1)
    teddy_s(s, 22, 5, B3, W1, None)
    s.p(22, 10, B3)
    s.r(32, 6, 39, 12, '#b8834c')
    s.r(31, 5, 38, 11, Y1)
    s.st(32, 6, [".rrr..", "rr.rr.", "r...r.", "rr.rr.", ".rrr.."], {'r': R1})
    s.p(37, 9, R1)
    # foto och rött snöre mellan nålarna
    s.r(40, 8, 44, 13, W1)
    s.r(41, 9, 43, 11, B1)
    s.p(42, 11, G2)
    s.ln(16, 5, 24, 4, R2)
    s.ln(24, 4, 35, 5, R2)
    s.ln(35, 5, 42, 8, R2)
    for (x, y, c) in ((8, 6, Y2), (16, 5, R1), (24, 4, R1), (35, 5, R1), (42, 8, R1), (11, 14, W1)):
        s.p(x, y, c)
    s.r(40, 15, 43, 18, P1)
    s.hl(40, 43, 18, P2)
    s.p(41, 16, K2)
    return s.outline()


# ================= FORSKNINGSLABB =================

@obj('lab_bench', 2, 1, 'lab', frames=2)
def lab_bench(f):
    s = S(48, 36)
    # underskåp
    s.r(2, 21, 45, 32, W2)
    s.hl(2, 45, 21, M3)
    for x0 in (3, 17, 31):
        s.fr(x0, 23, x0 + 12, 31, W3)
        s.hl(x0 + 1, x0 + 11, 24, W1)
        s.vl(x0 + 10, 26, 28, M3)
    s.r(34, 25, 38, 27, Y2)       # varningsdekal
    s.p(36, 26, K)
    s.r(2, 33, 45, 34, M3)
    s.hl(2, 45, 34, M4)
    # skiva
    s.r(1, 15, 46, 19, M1)
    s.hl(1, 46, 15, W1)
    s.hl(1, 46, 19, M2)
    s.r(1, 20, 46, 20, M3)
    # kolvar som bubblar
    flask(s, 3, 8, G2, K, 3)
    flask(s, 10, 8, P3, K, 4)
    bub = [((5, 6, G1), (6, 4, G1), (12, 5, P2)), ((6, 6, G1), (4, 3, G1), (13, 6, P2), (11, 3, P2))][f]
    for (x, y, c) in bub:
        s.p(x, y, c)
    s.p(4 + f, 12, G1)
    s.p(13 - f, 12, P1)
    # provrörsställ
    for i, c in enumerate([R1, Y2, B2]):
        x = 18 + i * 3
        s.r(x, 8, x + 1, 15, K)
        s.vl(x, 9, 14, GL1)
        s.vl(x + 1, 9, 14, GL2)
        s.r(x, 11 + (i + f) % 2, x + 1, 14, c)
    s.r(17, 13, 27, 16, K)
    s.r(17, 13, 26, 15, T2)
    s.hl(17, 26, 13, T0)
    # skål med plastgranulat
    s.r(28, 12, 37, 17, K)
    s.r(29, 13, 36, 16, W2)
    s.hl(29, 36, 16, W3)
    s.r(29, 11, 36, 12, R1)
    r = rng('gran')
    for x in range(29, 37):
        for y in (10, 11, 12):
            if y > 10 or 30 < x < 35:
                s.p(x, y, r.choice([R1, Y2, B2, G2, P2, OR, W1]))
    s.p(38, 17, Y2)
    s.p(27, 18, B2)
    s.p(39, 18, R1)
    # provbitar: en anka i plast och klossar
    duck(s, 40, 10, K)
    block(s, 41, 16, C1, W1, C2, 3, K)
    return s.outline()


@obj('research_pc', 1, 1, 'lab')
def research_pc():
    s = S(24, 36)
    desk_front(s, 2, 22, 21, 30, WOOD, drawers=1)
    s.r(2, 31, 4, 34, T3)
    s.r(19, 31, 21, 34, T3)
    desk_top(s, 1, 17, 22, 21)
    # dator
    monitor(s, 4, 3, 17, 14, '#1f4a3a', W2, W3, K)
    s.st(7, 6, ["......g.", "....g.g.", ".g.g..g.", "g.g....."], {'g': G1})
    s.hl(6, 15, 11, G3)
    s.p(15, 13, G2)
    s.r(7, 15, 14, 16, W3)
    s.hl(6, 15, 16, W4)
    # tangentbord
    s.r(4, 18, 15, 19, W2)
    for x in range(5, 15, 2):
        s.p(x, 18, W4)
    s.hl(4, 15, 20, T3)
    # lapp på skärmen, mugg, diskett
    s.r(16, 4, 19, 7, Y2)
    s.hl(16, 19, 7, Y3)
    s.p(17, 5, K2)
    mug(s, 17, 14, B2, K)
    s.p(18, 12, W1)
    s.r(17, 19, 20, 20, K2)
    s.p(18, 19, M1)
    return s.outline()


@obj('material_shelf', 1, 1, 'lab')
def material_shelf():
    s = S(24, 42)
    # bakstycke och stolpar
    s.r(3, 3, 20, 39, '#8a94a2')
    s.r(2, 2, 3, 40, M2)
    s.vl(2, 2, 40, M1)
    s.r(20, 2, 21, 40, M3)
    for y in (11, 21, 31, 39):
        s.r(2, y, 21, y + 1, M2)
        s.hl(2, 21, y, M1)
        s.hl(2, 21, y + 1, M3)
    s.hl(2, 21, 2, M1)
    # 1: tygrullar
    for i, (c, d, l) in enumerate([(P2, P3, P1), (B2, B3, B1), (Y2, Y3, Y1)]):
        x = 4 + i * 5
        s.r(x, 4, x + 4, 10, K2)
        s.r(x, 4, x + 3, 10, c)
        s.vl(x, 5, 10, l)
        s.vl(x + 3, 5, 10, d)
        s.r(x + 1, 4, x + 2, 4, W1)
        if i == 0:
            s.p(x + 1, 6, W1)
            s.p(x + 2, 8, W1)
        if i == 1:
            s.hl(x, x + 3, 7, B1)
            s.hl(x, x + 3, 9, B1)
    s.r(19, 8, 19, 10, G2)
    # 2: burkar med plastgranulat
    r = rng('jars')
    for i, lid in enumerate([R1, G3, B3]):
        x = 4 + i * 5
        s.r(x, 14, x + 4, 20, K2)
        s.r(x, 15, x + 3, 20, GL1)
        s.r(x, 14, x + 3, 14, lid)
        for yy in range(16 + i % 2, 21):
            for xx in range(x, x + 4):
                s.p(xx, yy, r.choice([[R1, OR, Y2], [G2, G1, C1], [B2, P2, P3]][i]))
        s.p(x, 15, W1)
        s.r(x + 1, 18, x + 2, 19, W1)
    # 3: träbitar
    s.r(4, 27, 12, 30, K2)
    s.box(4, 27, 11, 30, T2, T0, T4)
    s.hl(6, 9, 28, T3)
    s.r(6, 24, 13, 26, K2)
    s.box(6, 24, 12, 26, T1, T0, T3)
    s.el(14, 25, 19, 30, T3)
    s.el(15, 26, 18, 29, T1)
    s.p(16, 27, T3)
    s.p(17, 28, T3)
    # 4: metall: kugghjul och fjädrar i en back
    s.r(4, 34, 12, 38, K2)
    s.box(4, 34, 11, 38, B3, B2, B4)
    s.st(5, 32, ["m.m.m", ".mmm.", "mmkmm"], {'m': M1, 'k': M3}, K2)
    s.st(14, 33, ["mm.", ".mm", "mm.", ".mm", "mm.", ".mm"], {'m': M1}, K2)
    s.p(18, 38, M1)
    s.p(19, 37, Y3)
    # etiketter på hyllkanten
    for y in (11, 21, 31):
        s.r(9, y, 13, y + 1, W1)
        s.p(10, y, K2)
        s.p(12, y, K2)
    return s.outline()


@obj('test_rig', 1, 1, 'lab', frames=2)
def test_rig(f):
    s = S(24, 39)
    # sockel med mätare
    s.r(3, 28, 20, 37, B3)
    s.hl(3, 20, 28, B2)
    s.vl(3, 28, 37, B2)
    s.r(17, 29, 20, 37, B4)
    s.hl(3, 20, 37, B4)
    s.el(5, 29, 11, 35, K)
    s.el(6, 30, 10, 34, W1)
    if f == 0:
        s.ln(8, 32, 7, 31, R1)
    else:
        s.ln(8, 32, 10, 31, R1)
    s.p(8, 32, K)
    s.r(13, 30, 14, 31, R1 if f else R2)
    s.r(13, 33, 14, 34, G4 if f else G1)
    s.r(16, 30, 18, 34, Y2)
    s.p(17, 31, K)
    s.p(17, 33, K)
    # ram
    s.r(4, 3, 5, 27, M2)
    s.vl(4, 3, 27, M1)
    s.r(18, 3, 19, 27, M2)
    s.vl(19, 3, 27, M3)
    s.r(3, 1, 20, 4, M3)
    s.hl(3, 20, 1, M1)
    s.p(5, 3, M4)
    s.p(18, 3, M4)
    # övre ok (rör sig) med skruv
    y = 8 - 3 * f
    s.vl(11, 5, y, M1)
    s.vl(12, 5, y, M3)
    s.r(6, y, 17, y + 2, M4)
    s.hl(6, 17, y, M3)
    s.r(9, y + 3, 10, y + 4, M3)
    s.r(13, y + 3, 14, y + 4, M3)
    # nedre fäste
    s.r(7, 25, 16, 27, M4)
    s.hl(7, 16, 25, M3)
    # dockan
    hy = y + 5
    # armar uppåt in i klämmorna
    s.vl(9, y + 4, hy + 6, S1)
    s.vl(14, y + 4, hy + 6, S1)
    # huvud
    s.r(10, hy, 13, hy + 3, S1)
    s.hl(10, 13, hy - 1, H4)
    s.p(9, hy, H4)
    s.p(14, hy, H4)
    s.p(10, hy, H4)
    s.p(13, hy, H4)
    if f == 0:
        s.p(10, hy + 2, K)
        s.p(13, hy + 2, K)
        s.hl(11, 12, hy + 3, R1)
    else:
        s.p(10, hy + 1, K)
        s.p(13, hy + 1, K)
        s.p(10, hy + 2, W1)
        s.p(13, hy + 2, W1)
        s.r(11, hy + 3, 12, hy + 3, K)
    # kropp (sträcks i ruta 2)
    by = hy + 4
    s.r(10, by, 13, 21, P2)
    s.hl(10, 13, by, P3)
    s.vl(13, by, 21, P3)
    s.r(9, 20, 14, 21, P2)
    s.p(11, by + 2, W1)
    if f:
        s.hl(10, 13, by + 3, P1)
        s.hl(10, 13, by + 6, P1)
    # ben ner i fästet
    s.vl(10, 22, 24, S1)
    s.vl(13, 22, 24, S1)
    s.outline()
    if f:   # svettdroppar och ansträngningsstreck
        s.p(7, hy + 1, B1)
        s.p(16, hy, B1)
        s.p(7, 15, Y2)
        s.p(16, 17, Y2)
    return s
