# -*- coding: utf-8 -*-
"""7.1 Figurdelar: huvuden, har/hattar, kroppar, ben/baser, tillbehor.
Ankare: hals (32,27) / kropp (32,26)-(32,45) / hander (46,40) och (18,40) / marken y=62."""
from px import *

T = {}


def new(name):
    c = Cv()
    T[name] = c
    return c


FACE = (21, 5, 43, 26)


def eyes(c, xl, y, w=2, h=3, col=OUT, glint=True):
    for x0 in (xl, 64 - xl - w + 1):
        c.fill(rect(x0, y, x0 + w - 1, y + h - 1), col)
        if glint:
            c.put(x0, y, W)


# =====================================================================
# HUVUDEN
# =====================================================================
def heads():
    # --- docka ---
    c = new('head_doll')
    c.shape(ell(*FACE), SKIN)
    for x0, lash in ((25, 24), (36, 40)):
        c.fill(rect(x0, 13, x0 + 3, 17, r=1), OUT)
        c.fill(rect(x0 + 1, 15, x0 + 2, 16), BLUE[2])
        c.put(x0 + 1, 16, BLUE[1])
        c.put(x0 + 1, 14, W)
        c.put(x0 + 2, 14, W) if x0 == 25 else None
        c.put(lash, 13, OUT)
        c.put(lash, 12, OUT2)
    c.pxs([(25, 10), (26, 10), (27, 10)], SKIN[2])
    c.pxs([(23, 19), (24, 19), (23, 20), (24, 20), (25, 20)], PINK[1])
    c.pxs([(23, 19)], PINK[0])
    c.put(32, 18, SKIN[2])
    c.put(31, 18, SKIN[0])
    c.px([(31, 22), (32, 22), (33, 22)], RED[1])
    c.px([(30, 21), (34, 21)], RED[2])
    c.put(32, 23, SKIN[2])
    c.px([(26, 7), (27, 6), (28, 6)], W)  # plastglans

    # --- bebis ---
    c = new('head_baby')
    c.shape(sym(ell(18, 14, 21, 19)), SKIN)
    c.shape(ell(20, 6, 44, 26), SKIN)
    c.shape({(32, 6), (32, 5), (32, 4), (33, 3), (34, 3), (35, 4), (34, 5)}, HAIR)
    eyes(c, 25, 13, 3, 3)
    c.pxs([(25, 11), (26, 10), (27, 11)], SKIN[2])
    c.pxs([(22, 18), (23, 18), (24, 18), (22, 19), (23, 19), (24, 19)], PINK[1])
    c.pxs([(22, 18)], PINK[0])
    c.shape(ell(27, 18, 37, 25), BLUE, t=1)          # nappskold
    c.shape(ell(30, 19, 34, 23), YEL, t=1)           # nappring
    c.put(32, 21, YEL[2])
    c.px([(25, 8), (26, 7), (27, 7)], W)

    # --- hjalte ---
    c = new('head_hero')
    c.shape(sym(ell(19, 13, 22, 18)), SKIN)
    m = rect(22, 5, 42, 22, r=3) | poly([(22, 20), (42, 20), (41, 24), (37, 26), (27, 26), (23, 24)])
    c.shape(m, SKIN)
    c.pxs([(24, 10), (25, 10), (26, 11), (27, 11), (28, 12), (29, 12), (25, 11), (26, 12), (27, 12)], OUT)
    for x0 in (25, 35):
        c.fill(rect(x0, 14, x0 + 3, 15), W)
        c.fill(rect(x0 + 1, 14, x0 + 2, 15), OUT)
        c.put(x0 + 1, 14, DBLUE[1])
    c.px([(32, 16), (32, 17), (33, 18), (32, 18)], SKIN[2])
    c.px([(31, 16), (31, 17)], SKIN[0])
    c.px([(29, 21), (30, 21), (31, 21), (32, 21), (33, 21), (34, 21), (35, 21), (36, 20)], RED[2])
    c.px([(31, 22), (32, 22), (33, 22)], SKIN[2])
    c.px([(32, 24), (32, 25)], SKIN[2])
    c.pxs([(23, 21), (24, 22), (24, 23)], SKIN[2])
    c.px([(26, 7), (27, 6), (28, 6), (29, 6)], W)

    # --- nalle ---
    c = new('head_teddy')
    c.shape(sym(ell(19, 4, 27, 12)), MAIN)
    c.fill(sym(ell(21, 6, 25, 10)), SEC[1])
    c.pxs([(21, 7), (22, 6), (23, 6)], SEC[0])
    c.pxs([(25, 9), (24, 10), (23, 10)], SEC[2])
    hm = c.shape(ell(21, 7, 43, 26), MAIN)
    c.shape(ell(27, 16, 37, 25), WHITE, ol=MAIN[2], t=1)
    c.fill(rect(31, 17, 33, 18, r=0), OUT)
    c.put(32, 19, OUT)
    c.put(31, 17, DGREY[0])
    c.px([(32, 20), (32, 21), (31, 22), (30, 22), (33, 22), (34, 22), (29, 21), (35, 21)], OUT2)
    eyes(c, 25, 13, 3, 3)
    c.px([(32, 8), (32, 10), (32, 12), (32, 14)], MAIN[2])   # som
    c.px([(31, 9), (33, 11), (31, 13)], MAIN[2])
    c.px([(25, 9), (26, 8), (27, 8)], MAIN[0])

    # --- ponny ---
    c = new('head_pony')
    ear = poly([(22, 11), (22, 3), (24, 3), (28, 8)])
    m = sym(ear) | ell(23, 6, 41, 19) | rect(26, 12, 38, 22, r=0) | ell(25, 17, 39, 26)
    c.shape(m, MAIN)
    c.pxs([(23, 5), (23, 6), (24, 7), (24, 8)], PINK[1])
    c.shape(ell(26, 19, 38, 26), flat(MAIN[0]), ol=None, t=1)             # ljus mule
    c.px([(x, 26) for x in range(29, 36)], MAIN[1])
    c.pxs([(38, 23), (37, 25)], MAIN[1])
    c.fill(poly([(31, 8), (33, 8), (34, 13), (33, 18), (31, 18), (30, 13)]), WHITE[0])   # blas
    c.px([(34, 12), (34, 13), (34, 14), (33, 17), (33, 18)], WHITE[1])
    c.fill(sym(rect(28, 22, 29, 23)), OUT2)
    c.pxs([(28, 22)], MAIN[2])
    c.px([(30, 25), (31, 25), (32, 25), (33, 25), (34, 25)], MAIN[2])
    for x0, lash in ((24, 23), (38, 41)):
        c.fill(rect(x0, 12, x0 + 2, 16, r=0), OUT)
        c.put(x0, 12, W)
        c.put(x0 + 1, 13, W) if x0 == 24 else c.put(x0 + 1, 12, W)
        c.put(lash, 11, OUT)
        c.put(lash, 12, OUT)
    c.shape(poly([(28, 4), (36, 4), (38, 8), (35, 12), (33, 9), (31, 12), (29, 9), (27, 10), (26, 7)]), HAIR)
    c.px([(30, 6), (31, 7), (34, 6), (34, 7), (28, 7)], HAIR[2])
    c.px([(29, 5), (30, 5)], W)

    # --- platrobot ---
    c = new('head_robot')
    c.fill({(32, 7), (32, 8)}, METAL[1])
    c.fill({(31, 7), (33, 7), (31, 8), (33, 8)}, OUT)
    c.shape(ell(30, 3, 34, 6), RED, t=1)
    c.put(31, 4, W)
    c.shape(sym(rect(19, 14, 21, 19)), METAL)
    c.shape(rect(21, 9, 43, 26, r=1), MAIN)
    c.shape(rect(23, 11, 41, 18), SEC, ol=MAIN[2], t=1)
    for x0 in (25, 35):
        c.shape(ell(x0, 12, x0 + 4, 16), YEL, t=1)
        c.fill(rect(x0 + 1, 13, x0 + 3, 15, r=0), OUT)
        c.put(x0 + 1, 13, W)
        c.put(x0 + 3, 15, RED[1])
    c.shape(rect(26, 21, 38, 24), METAL, t=1)
    for x in (28, 30, 32, 34, 36):
        c.fill(rect(x, 21, x, 24), OUT2)
    c.pxs([(22, 10), (22, 25), (22, 19)], METAL[0])
    c.pxs([(23, 10), (23, 25)], MAIN[2])
    c.px([(25, 20), (39, 20)], MAIN[0])
    c.px([(40, 22), (40, 23), (40, 24)], MAIN[2])

    # --- monster ---
    c = new('head_monster')
    c.shape(sym(poly([(23, 9), (21, 3), (23, 3), (28, 7)])), SEC)
    m = ell(20, 6, 44, 26)
    m |= sym({(19, 11), (19, 12), (18, 15), (19, 15), (19, 16), (19, 19), (18, 20), (19, 20), (20, 23), (20, 24)})
    m |= {(26, 5), (27, 5), (30, 4), (31, 5), (34, 4), (35, 5), (38, 5), (30, 5), (34, 5)}
    c.shape(m, MAIN)
    for (x, y) in [(24, 9), (27, 22), (38, 21), (41, 12), (30, 8), (36, 18), (23, 17), (41, 17), (34, 9)]:
        c.px([(x, y), (x + 1, y + 1)], MAIN[2])
    c.shape(ell(23, 10, 31, 18), WHITE, t=1)
    c.fill(rect(27, 13, 29, 15), OUT)
    c.put(27, 13, W)
    c.shape(ell(34, 11, 40, 17), WHITE, t=1)
    c.fill(rect(36, 13, 37, 15), OUT)
    c.put(36, 13, W)
    c.px([(24, 9), (25, 8), (26, 8)], OUT)       # ogonbryn, lite snett
    c.px([(39, 10), (38, 9), (37, 9)], OUT)
    c.shape(rect(25, 20, 39, 24, r=2), flat(hx('5c3524')), t=1)
    c.fill(rect(34, 23, 37, 24), PINK[1])
    c.px([(35, 23)], PINK[0])
    c.fill(rect(29, 20, 31, 22), W)
    c.px([(31, 22), (31, 21)], WHITE[2])
    c.px([(40, 8), (41, 8), (41, 9), (22, 21), (23, 22), (24, 6)], SEC[1])

    # --- groda ---
    c = new('head_frog')
    m = sym(ell(21, 6, 30, 17)) | ell(19, 12, 45, 26)
    hm = c.shape(m, MAIN)
    c.shape(sym(ell(23, 8, 28, 14)), WHITE, t=1)
    for x0 in (25, 37):
        c.fill(rect(x0, 10, x0 + 1, 13), OUT)
        c.put(x0, 10, W)
    bandm = band(m, 16, 18)
    c.fill(band(bandm, 16, 16), SEC[0])
    c.fill(band(bandm, 17, 17), SEC[1])
    c.fill(band(bandm, 18, 18), SEC[2])
    c.fill(band(m, 15, 15) - sym(ell(22, 7, 29, 15)), MAIN[2])
    c.shape(ell(43, 14, 46, 18), SEC, t=1)
    c.shape({(45, 19), (46, 20), (46, 21), (44, 20), (44, 21)}, SEC)
    c.px([(x, 22) for x in range(24, 41)], OUT2)
    c.pxs([(23, 21), (22, 20)], OUT2)
    c.px([(x, 23) for x in range(26, 39)], MAIN[0])
    c.pxs([(30, 20)], MAIN[2])
    c.pxs([(23, 23), (24, 24)], PINK[1])
    c.px([(22, 8), (23, 7)], MAIN[0])

    # --- rymdvarelse ---
    c = new('head_alien')
    c.pxs([(25, 5), (24, 4)], OUT)
    m = ell(20, 4, 44, 21) | poly([(22, 15), (42, 15), (37, 24), (34, 26), (30, 26), (27, 24)])
    c.shape(m, MAIN)
    c.shape(sym(ell(22, 2, 25, 5)), SEC, t=1)
    em = poly([(23, 12), (26, 11), (30, 13), (31, 17), (29, 19), (25, 18), (23, 15)])
    c.fill(sym(em), OUT)
    c.pxs([(25, 13), (26, 13), (25, 14)], W)
    c.pxs([(28, 17), (29, 17)], SEC[1])
    c.px([(31, 23), (32, 23), (33, 23)], OUT2)
    c.pxs([(31, 21)], MAIN[2])
    c.px([(29, 6), (30, 6), (30, 7), (34, 6), (36, 8), (35, 8), (32, 8)], SEC[1])
    c.px([(25, 7), (26, 6), (27, 6)], W)

    # --- uggla ---
    c = new('head_owl')
    m = sym(poly([(21, 11), (21, 3), (23, 3), (28, 7)])) | ell(21, 6, 43, 26)
    c.shape(m, MAIN)
    c.shape(ell(22, 9, 32, 20) | ell(32, 9, 42, 20), SEC, ol=MAIN[2], t=1)
    for x0 in (24, 34):
        c.shape(ell(x0, 11, x0 + 6, 17), YEL, t=1)
        c.fill(ell(x0 + 2, 13, x0 + 4, 15), OUT)
        c.put(x0 + 2, 13, W)
    c.shape(poly([(30, 17), (34, 17), (32, 21)]), ORANGE, t=1)
    for x in (26, 31, 36):
        c.px([(x, 23), (x + 1, 24), (x + 2, 23)], MAIN[2])
    c.px([(29, 8), (30, 9), (31, 9), (32, 10), (33, 9), (34, 9), (35, 8)], MAIN[2])
    c.pxs([(22, 5), (22, 6)], MAIN[0])

    # --- katt ---
    c = new('head_cat')
    m = sym(poly([(21, 13), (21, 3), (22, 3), (30, 9)])) | ell(21, 8, 43, 26)
    c.shape(m, MAIN)
    c.fill(sym(poly([(23, 10), (23, 6), (26, 9)])), PINK[1])
    c.shape(ell(27, 18, 37, 25), WHITE, ol=None, t=1)
    for x0 in (25, 35):
        c.shape(ell(x0, 13, x0 + 4, 17), GRN, t=1)
        c.fill(rect(x0 + 2, 13, x0 + 2, 17), OUT)
        c.put(x0 + 1, 14, W)
    c.px([(31, 19), (32, 19), (33, 19), (32, 20)], PINK[1])
    c.px([(32, 21), (31, 22), (30, 22), (33, 22), (34, 22)], OUT2)
    c.pxs([(22, 20), (23, 20), (24, 21), (22, 23), (23, 22)], MAIN[2])
    c.px([(32, 9), (32, 10), (32, 11), (29, 9), (29, 10), (35, 9), (35, 10)], SEC[1])
    c.px([(26, 10), (27, 10)], MAIN[0])

    # --- dinosaurie ---
    c = new('head_dino')
    for cx in (27, 32, 37):
        c.shape(poly([(cx - 2, 8), (cx, 3), (cx + 2, 8)]), SEC, t=1)
    m = ell(21, 6, 43, 22) | ell(20, 15, 44, 26)
    c.shape(m, MAIN)
    for x0 in (24, 35):
        c.shape(ell(x0, 11, x0 + 5, 17), WHITE, t=1)
        c.fill(rect(x0 + 2, 13, x0 + 3, 15), OUT)
        c.put(x0 + 2, 13, W)
    c.pxs([(24, 9), (25, 9), (26, 9)], MAIN[2])
    c.pxs([(29, 20), (29, 21)], MAIN[2])
    c.px([(x, 23) for x in range(25, 40)], OUT2)
    c.pxs([(24, 22)], OUT2)
    c.px([(27, 24), (30, 24), (34, 24), (37, 24)], W)
    c.pxs([(22, 22), (22, 23)], PINK[1])
    c.px([(40, 18), (41, 19), (40, 20), (23, 19), (22, 17), (31, 9), (33, 10)], SEC[1])
    c.px([(26, 19), (27, 19)], MAIN[0])


# =====================================================================
# HAR OCH HATTAR
# =====================================================================
OPEN = ell(22, 10, 42, 31)


def cap(ymax, opening=OPEN):
    return {(x, y) for (x, y) in ell(19, 2, 45, 25) if (x, y) not in opening and y <= ymax}


def hairs():
    # --- langt ---
    c = new('hair_long')
    m = cap(24) | rect(18, 13, 22, 34, r=1) | rect(42, 13, 46, 34, r=1)
    m |= poly([(23, 9), (41, 9), (41, 11), (36, 12), (32, 11), (28, 12), (23, 11)])
    m |= {(17, 33), (17, 32), (47, 33), (47, 32), (23, 33), (41, 33)}
    c.shape(m, HAIR, t=2)
    for x, y0, y1 in ((20, 17, 31), (44, 17, 31), (22, 22, 30), (42, 24, 32)):
        c.px([(x, y) for y in range(y0, y1)], HAIR[2] if x in (22, 42) else HAIR[0])
    c.px([(27, 5), (28, 4), (29, 4), (30, 4), (26, 6)], W)
    c.px([(32, 4), (32, 5), (32, 6), (33, 7)], HAIR[2])
    c.px([(28, 11), (32, 10), (36, 11)], HAIR[2])

    # --- lockigt ---
    c = new('hair_curly')
    cs = [(21, 18), (20, 13), (22, 8), (26, 5), (32, 4), (38, 5), (42, 8), (44, 13), (43, 18), (28, 8), (36, 8), (32, 7),
          (24, 11), (40, 11), (21, 22), (43, 22)]
    m = set()
    for (x, y) in cs:
        m |= ell(x - 3, y - 3, x + 3, y + 3)
    m -= ell(24, 11, 40, 31)
    c.shape(m, HAIR, t=1)
    for (x, y) in cs:
        if (x, y) in m and (x + 1, y + 1) in m:
            c.px([(x, y + 1), (x + 1, y + 1), (x + 2, y), (x + 2, y - 1)], HAIR[2])
            c.px([(x - 1, y - 2), (x, y - 2)], HAIR[0])

    # --- hastsvans ---
    c = new('hair_ponytail')
    c.shape(poly([(42, 7), (46, 5), (48, 8), (48, 16), (46, 22), (44, 25), (43, 20), (45, 14), (43, 11)]), HAIR)
    c.px([(46, 9), (46, 11), (46, 13), (45, 17), (45, 19)], HAIR[2])
    m = cap(14) | poly([(23, 9), (36, 9), (33, 12), (28, 13), (23, 13)])
    c.shape(m, HAIR, t=2)
    c.shape(rect(42, 7, 44, 10), SEC, t=1)
    c.px([(27, 5), (28, 4), (29, 4), (26, 6)], W)
    c.px([(36, 4), (35, 6), (34, 8), (30, 10), (27, 11)], HAIR[2])

    # --- kort ---
    c = new('hair_short')
    m = cap(15) | poly([(23, 9), (41, 9), (41, 11), (37, 10), (30, 12), (25, 13), (23, 13)])
    m |= {(30, 1), (31, 1), (33, 1), (29, 1)}
    c.shape(m, HAIR, t=2)
    c.px([(26, 6), (27, 5), (28, 4), (29, 4)], W)
    c.px([(36, 4), (35, 6), (33, 8), (30, 10), (38, 6), (37, 8), (40, 9)], HAIR[2])

    # --- tuppkam ---
    c = new('hair_mohawk')
    m = poly([(29, 11), (28, 6), (27, 3), (30, 4), (30, 1), (32, 3), (33, 1), (34, 3), (36, 1), (36, 4), (38, 4),
              (37, 7), (36, 11)])
    c.shape(m, HAIR, t=1)
    c.px([(31, 5), (31, 6), (31, 7), (34, 5), (34, 6), (33, 8), (33, 9)], HAIR[2])

    # --- knut ---
    c = new('hair_bun')
    c.shape(ell(28, 1, 36, 7), HAIR, t=1)
    c.px([(31, 3), (32, 4), (33, 5), (30, 5)], HAIR[2])
    m = cap(13) | poly([(23, 9), (41, 9), (41, 12), (36, 10), (32, 11), (28, 10), (23, 12)])
    c.shape(m, HAIR, t=2)
    c.shape(rect(28, 6, 36, 7), SEC, t=1)
    c.shape({(37, 5), (38, 4), (38, 5), (38, 6), (39, 4), (39, 7), (37, 8), (38, 8)}, SEC, t=1)
    c.px([(26, 6), (27, 5), (30, 2)], W)
    c.px([(32, 8), (32, 9), (36, 8), (28, 8)], HAIR[2])

    # --- krona ---
    c = new('hat_crown')
    m = rect(23, 5, 41, 10)
    for cx in (24, 28, 32, 36, 40):
        top = 1 if cx in (24, 32, 40) else 3
        m |= poly([(cx - 2, 6), (cx, top), (cx + 2, 6)])
    m = {(x, y) for (x, y) in m if 23 <= x <= 41}
    c.shape(m, YEL, t=1)
    c.px([(x, 9) for x in range(23, 42)], YEL[2])
    c.px([(x, 10) for x in range(23, 42)], ORANGE[0])
    c.shape(ell(31, 6, 33, 8), MAIN, t=1)
    c.put(31, 6, W)
    c.fill(sym(rect(26, 7, 27, 8)), SEC[1])
    c.pxs([(26, 7)], SEC[0])
    c.pxs([(27, 8)], SEC[2])
    c.pxs([(24, 1), (28, 3)], W)
    c.put(32, 1, W)
    c.pxs([(24, 5), (25, 6)], W)

    # --- riddarhjalm ---
    c = new('hat_knight')
    m = ell(19, 2, 45, 27) | rect(20, 14, 44, 27, r=3)
    c.shape(m, METAL, t=2)
    hole = rect(24, 12, 40, 16)
    c.fill(rect(23, 11, 41, 17), OUT)
    c.erase(hole)
    c.shape(rect(31, 9, 33, 20), METAL, t=1)                # nasskydd
    c.fill(band(m, 8, 8), METAL[2])
    c.fill(band(m, 9, 9) - rect(31, 9, 33, 9), SEC[1])
    c.fill(band(m, 10, 10) - rect(31, 9, 33, 10), SEC[2])
    c.pxs([(26, 20), (28, 20), (26, 22), (28, 22), (27, 24)], OUT2)
    c.pxs([(22, 19), (22, 23), (24, 26)], METAL[0])
    c.pxs([(23, 19), (23, 23)], METAL[2])
    c.px([(24, 6), (25, 5), (26, 4), (27, 4)], W)
    c.shape(poly([(31, 4), (30, 1), (36, 0), (41, 2), (44, 6), (43, 9), (40, 5), (36, 3), (34, 4)]), MAIN, t=1)
    c.px([(33, 2), (35, 2), (38, 3), (41, 5)], MAIN[2])

    # --- rymdhjalm (glaskupa) ---
    c = new('hat_space')
    D = ell(18, 1, 46, 28)
    D = {(x, y) for (x, y) in D if y <= 26}
    inner = ell(19, 2, 45, 27)
    for (x, y) in D:
        for n in ((x + 1, y), (x - 1, y), (x, y - 1)):
            if n not in D and n[1] <= 26:
                c.put(n[0], n[1], OUT)
    c.fill(D - inner, GLASS[1])
    c.fill({(x, y) for (x, y) in D - inner if x > 36 or y > 18}, GLASS[2])
    c.fill({(x, y) for (x, y) in D - inner if x < 28 and y < 12}, GLASS[0])
    rim = D - ell(22, 5, 42, 25)
    c.fill({(x, y) for (x, y) in rim & inner if (x + 2 * y) % 5 == 0}, GLASS[1])
    c.px([(22, 9), (23, 8), (23, 7), (24, 6), (25, 5), (26, 4), (27, 4), (22, 10), (24, 7), (25, 6)], W)
    c.px([(21, 13), (21, 14)], W)
    c.px([(41, 21), (42, 20), (42, 19), (43, 17)], GLASS[0])
    c.shape(rect(22, 25, 42, 28, r=1), METAL, t=1)
    c.fill(rect(23, 27, 41, 27), SEC[1])
    c.px([(25, 26), (30, 26), (35, 26), (40, 26)], METAL[2])

    # --- keps ---
    c = new('hat_cap')
    m = {(x, y) for (x, y) in ell(20, 2, 44, 20) if y <= 11}
    c.shape(m, MAIN, t=2)
    c.px([(32, y) for y in range(3, 12)], MAIN[2])
    c.px([(26, 5), (25, 7), (25, 9), (38, 5), (39, 7), (39, 9)], MAIN[2])
    c.shape(rect(31, 1, 33, 2), SEC, t=1)
    c.shape(rect(29, 6, 35, 10, r=1), WHITE, ol=MAIN[2], t=1)
    c.px([(32, 7), (31, 8), (32, 8), (33, 8), (32, 9)], SEC[1])
    c.shape(poly([(22, 11), (45, 11), (47, 13), (44, 15), (30, 14), (22, 13)]), SEC, t=1)
    c.px([(24, 5), (25, 4), (26, 4)], W)

    # --- cowboyhatt ---
    c = new('hat_cowboy')
    c.shape(rect(24, 1, 40, 10, r=2), MAIN, t=2)
    c.px([(31, 2), (32, 3), (33, 2), (32, 2)], MAIN[2])
    c.fill(rect(25, 7, 39, 8), SEC[1])
    c.fill(rect(25, 8, 39, 8), SEC[2])
    c.fill(rect(31, 7, 33, 8), YEL[1])
    c.put(32, 7, YEL[0])
    bm = ell(17, 9, 47, 14) | {(17, 9), (18, 9), (18, 8), (17, 8), (46, 9), (47, 9), (46, 8), (47, 8)}
    c.shape(bm, MAIN, t=1)
    c.px([(x, 10) for x in range(25, 40)], MAIN[2])
    c.px([(26, 3), (27, 2)], W)

    # --- pirathatt ---
    c = new('hat_pirate')
    c.shape(poly([(40, 6), (43, 1), (46, 2), (47, 5), (44, 9)]), MAIN, t=1)
    c.px([(44, 3), (44, 5), (45, 4)], MAIN[2])
    m = poly([(17, 11), (19, 6), (26, 7), (32, 1), (38, 7), (45, 6), (47, 11), (40, 12), (24, 12)])
    c.shape(m, BLACK, t=1)
    c.fill(band(m, 11, 12), SEC[1])
    c.fill(band(m, 12, 12), SEC[2])
    c.fill(ell(30, 3, 34, 7), W)
    c.px([(31, 8), (32, 8), (33, 8)], W)
    c.px([(31, 5), (33, 5), (32, 7)], OUT)
    c.px([(28, 9), (29, 9), (35, 9), (36, 9), (27, 8), (37, 8)], WHITE[1])

    # --- trollkarlshatt ---
    c = new('hat_wizard')
    m = poly([(23, 11), (29, 3), (35, 0), (40, 1), (38, 3), (36, 4), (41, 11)])
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 8, 9), SEC[1])
    c.fill(band(m, 9, 9), SEC[2])
    c.px([(31, 5), (30, 6), (31, 6), (32, 6), (31, 7)], YEL[1])
    c.put(31, 6, YEL[0])
    c.px([(35, 6), (36, 2), (33, 3)], YEL[1])
    c.shape(ell(18, 10, 46, 15), MAIN, t=1)
    c.px([(x, 11) for x in range(24, 41)], MAIN[2])
    c.px([(21, 12), (22, 11)], W)


# =====================================================================
# KROPPAR
# =====================================================================
ARM = line(42, 31, 45, 37, 4)
HAND = ell(44, 38, 48, 42)


def arms(c, ramp, w=4, hand=SKIN, hand_m=None, y0=31):
    a = line(42, y0, 45, 37, w)
    for f in (lambda m: m, mir):
        c.shape(f(a), ramp)
    for f in (lambda m: m, mir):
        c.shape(f(hand_m or HAND), hand, t=1)


def bodies():
    # --- klanning ---
    c = new('body_dress')
    for f in (lambda m: m, mir):
        c.shape(f(line(42, 33, 45, 38, 3)), SKIN)
        c.shape(f(HAND), SKIN, t=1)
    m = poly([(27, 28), (37, 28), (38, 34), (43, 44), (43, 46), (21, 46), (21, 44), (26, 34)])
    c.shape(m, MAIN, t=2)
    c.shape(sym(ell(36, 28, 43, 34)), MAIN, t=1)
    c.fill(band(m, 34, 35), SEC[1])
    c.fill(band(m, 35, 35), SEC[2])
    c.px([(26, 34), (27, 34)], SEC[0])
    c.shape({(38, 33), (39, 32), (39, 33), (39, 34), (40, 32), (40, 35), (39, 36), (38, 36), (40, 36)}, SEC, t=1)
    c.fill(band(m, 43, 44), SEC[1])
    c.fill(band(m, 44, 44), SEC[2])
    c.fill(band(m, 45, 46), WHITE[0])
    c.fill({(x, y) for (x, y) in band(m, 46, 46) if x % 2 == 0}, WHITE[2])
    for a, b in (((29, 37), (27, 42)), ((32, 37), (32, 42)), ((35, 37), (37, 42)), ((38, 38), (41, 42)),
                 ((26, 38), (23, 42))):
        c.px(line(a[0], a[1], b[0], b[1]), MAIN[2])
    c.px([(29, 28), (30, 28), (31, 28), (33, 28), (34, 28), (35, 28), (30, 29), (31, 29), (33, 29), (34, 29)], W)
    c.px([(32, 31), (32, 33)], W)
    c.pxs([(38, 29), (37, 30)], MAIN[0])

    # --- hjalte ---
    c = new('body_hero')
    for f in (lambda m: m, mir):
        c.shape(f(line(42, 32, 45, 37, 5)), MAIN)
        c.shape(f(rect(43, 36, 48, 37)), SEC, t=1)
        c.shape(f(ell(43, 38, 49, 43)), SKIN, t=1)
        c.px(f({(45, 42), (47, 42)}), SKIN[2])
    m = poly([(23, 28), (41, 28), (42, 32), (38, 41), (38, 46), (26, 46), (26, 41), (22, 32)])
    c.shape(m, MAIN, t=2)
    c.shape(sym(ell(37, 27, 44, 33)), MAIN, t=1)
    c.px([(26, 35), (27, 36), (28, 36), (29, 36), (30, 35), (34, 35), (35, 36), (36, 36), (37, 36), (38, 35),
          (32, 34), (32, 35), (32, 37), (32, 38), (32, 39), (30, 38), (34, 38), (29, 39), (35, 39)], MAIN[2])
    c.px([(27, 33), (28, 33), (35, 33), (36, 33)], MAIN[0])
    star = {(32, 29), (31, 30), (32, 30), (33, 30), (29, 31), (30, 31), (31, 31), (32, 31), (33, 31), (34, 31), (35, 31),
            (31, 32), (32, 32), (33, 32), (30, 33), (31, 33), (33, 33), (34, 33)}
    c.shape(star, SEC, ol=MAIN[2], t=1)
    c.put(32, 31, W)
    c.shape(rect(26, 41, 38, 43) & m, SEC, t=1)
    c.shape(rect(30, 40, 34, 44, r=1), YEL, t=1)
    c.put(32, 42, ORANGE[1])
    c.px([(32, 45), (32, 46)], MAIN[2])

    # --- gosedjur ---
    c = new('body_plush')
    for f in (lambda m: m, mir):
        c.shape(f(line(41, 31, 45, 37, 5) | ell(43, 36, 49, 43)), MAIN)
        c.fill(f(ell(45, 39, 47, 41)), SEC[1])
        c.px(f({(45, 39)}), SEC[0])
    c.shape(ell(23, 27, 41, 47), MAIN, t=2)
    c.shape(ell(27, 32, 37, 45), SEC, ol=None, t=1)
    c.px([(32, y) for y in range(34, 45, 2)], SEC[2])
    c.px([(31, y) for y in range(35, 45, 4)], SEC[2])
    c.px([(33, y) for y in range(37, 45, 4)], SEC[2])
    # rosett
    c.shape({(28, 28), (28, 29), (28, 30), (29, 28), (29, 29), (29, 30), (30, 29), (36, 28), (36, 29), (36, 30), (35, 28),
             (35, 29), (35, 30), (34, 29), (31, 29), (32, 29), (33, 29), (31, 30), (33, 30), (32, 28), (32, 30)}, RED, t=1)
    c.px([(32, 29)], RED[2])
    c.px([(28, 28), (35, 28)], ORANGE[0])
    # lapp med stygn
    c.fill(rect(25, 37, 27, 40), MAIN[0])
    c.px([(24, 37), (24, 39), (28, 38), (28, 40), (25, 41), (27, 41), (25, 36), (27, 36)], MAIN[2])
    c.px([(39, 35), (40, 37), (39, 39)], MAIN[2])

    # --- platrobot ---
    c = new('body_robot')
    c.shape(rect(29, 25, 35, 28), METAL, t=1)
    c.px([(29, 27), (31, 27), (33, 27), (35, 27)], METAL[2])
    for f in (lambda m: m, mir):
        c.shape(f(line(42, 32, 45, 36, 3)), GREY)
        c.px(f({(43, 33), (44, 33), (44, 35), (45, 35), (46, 35)}), DGREY[2])
        c.shape(f(ell(39, 28, 44, 33)), SEC, t=1)
        claw = ell(43, 37, 49, 43) - rect(45, 40, 47, 43)
        c.shape(f(claw), METAL, t=1)
        c.px(f({(46, 38)}), RED[1])
    m = rect(24, 28, 40, 45, r=1)
    c.shape(m, MAIN, t=2)
    c.shape(rect(27, 31, 37, 39), DGREY, t=1)
    for x, col in ((28, RED), (31, YEL), (34, GRN)):
        c.fill(rect(x, 32, x + 1, 33), col[1])
        c.put(x, 32, col[0])
        c.put(x + 1, 33, col[2])
    c.fill(rect(28, 35, 32, 38), W)
    c.px([(30, 37), (31, 36), (31, 35)], RED[2])
    c.px([(28, 38), (30, 38), (32, 38)], GREY[1])
    c.px([(34, 35), (35, 35), (36, 35), (34, 37), (35, 37), (36, 37)], OUT)
    c.fill(band(m, 41, 42), SEC[1])
    c.fill(band(m, 42, 42), SEC[2])
    c.px([(25, 29), (39, 29), (25, 44), (39, 44), (25, 36), (39, 36)], METAL[0])
    c.px([(26, 30), (40 - 1, 30)], MAIN[2])
    c.px([(26, 29), (27, 29), (28, 29)], W)

    # --- bebisdrakt ---
    c = new('body_onesie')
    for f in (lambda m: m, mir):
        c.shape(f(line(41, 31, 45, 37, 4)), MAIN)
        c.fill(f(line(44, 36, 46, 37, 1) | {(43, 37), (47, 37), (44, 37)}), SEC[1])
        c.shape(f(HAND), SKIN, t=1)
    m = rect(24, 28, 40, 46, r=3) | ell(23, 33, 41, 47)
    c.shape(m, MAIN, t=2)
    c.shape(ell(27, 27, 37, 35), WHITE, ol=SEC[2], t=1)
    c.px([(32, 30), (31, 31), (32, 31), (33, 31), (32, 32), (30, 31), (34, 31)], YEL[1])
    c.put(32, 31, ORANGE[1])
    c.px([(28, 43), (32, 44), (36, 43)], W)
    c.px([(28, 44), (32, 45), (36, 44)], MAIN[2])
    c.px([(26, 38), (27, 39), (37, 39), (38, 38)], MAIN[2])
    # fotter/prickar
    for (x, y) in [(26, 36), (38, 36), (30, 39), (35, 40), (27, 42), (37, 42)]:
        c.put(x, y, SEC[1])

    # --- rymddrakt ---
    c = new('body_space')
    for f in (lambda m: m, mir):
        c.shape(f(line(42, 32, 45, 37, 5)), MAIN)
        c.px(f({(42, 34), (43, 34), (44, 34), (45, 34), (46, 34)}), METAL[1])
        c.px(f({(42, 35), (43, 35), (44, 35), (45, 35), (46, 35)}), METAL[2])
        c.shape(f(ell(43, 37, 49, 43)), SEC, t=1)
        c.px(f({(44, 38), (45, 38), (46, 38), (47, 38), (48, 38)}), METAL[1])
    m = rect(23, 28, 41, 46, r=3)
    c.shape(m, MAIN, t=2)
    c.shape(sym(ell(37, 27, 44, 33)), MAIN, t=1)
    c.shape(rect(27, 32, 37, 39, r=1), WHITE, t=1)
    c.fill(rect(29, 34, 30, 35), RED[1])
    c.put(29, 34, ORANGE[0])
    c.fill(rect(32, 34, 33, 35), GRN[1])
    c.put(32, 34, GRN[0])
    c.fill(rect(35, 34, 35, 35), YEL[1])
    c.fill(rect(29, 37, 35, 37), DBLUE[2])
    c.px([(30, 37), (32, 37)], TEAL[0])
    c.px([(38, 37), (39, 38), (39, 39), (39, 40), (38, 41)], SEC[1])
    c.px([(39, 37), (40, 38), (40, 39), (40, 40)], SEC[2])
    c.shape(rect(23, 42, 41, 43) & m, SEC, t=1)
    c.shape(rect(30, 41, 34, 44), METAL, t=1)
    c.put(32, 43, DBLUE[1])
    c.px([(26, 31), (25, 31), (26, 30)], YEL[1])
    c.shape(rect(25, 26, 39, 29, r=1), METAL, t=1)
    c.px([(27, 28), (30, 28), (33, 28), (36, 28)], METAL[2])
    c.px([(25, 33), (25, 34)], W)

    # --- troja och vast ---
    c = new('body_casual')
    for f in (lambda m: m, mir):
        c.shape(f(ARM), MAIN)
        c.px(f({(44, 37), (45, 37), (46, 37), (47, 37)}), MAIN[2])
        c.shape(f(HAND), SKIN, t=1)
    m = rect(24, 28, 40, 46, r=2)
    c.shape(m, MAIN, t=2)
    vest = (rect(24, 28, 29, 45) | rect(35, 28, 40, 45) | poly([(29, 28), (31, 28), (29, 34)]) |
            poly([(35, 28), (33, 28), (35, 34)])) & m
    c.shape(vest, SEC, ol=None, t=1)
    c.px([(29, y) for y in range(34, 46)] + [(30, 31), (30, 32), (31, 29), (30, 33)], SEC[2])
    c.px([(35, y) for y in range(34, 46)] + [(34, 31), (34, 32), (33, 29), (34, 33)], SEC[2])
    c.px([(29, 28), (30, 28), (31, 28), (33, 28), (34, 28), (35, 28), (31, 29), (33, 29)], W)
    c.px([(30, 37), (31, 37), (32, 37), (33, 37), (34, 37)], MAIN[0])
    c.px([(30, 39), (31, 39), (32, 39), (33, 39), (34, 39)], MAIN[2])
    c.px([(x, 46) for x in range(30, 35)] + [(31, 45), (33, 45)], MAIN[2])
    c.px([(28, 37), (28, 41)], YEL[1])
    c.px([(25, 39), (26, 39), (27, 39), (37, 39), (38, 39), (39, 39)], SEC[2])
    c.px([(37, 31), (38, 31), (38, 32)], W)   # knappmarke

    # --- rustning ---
    c = new('body_armor')
    c.shape(rect(28, 25, 36, 28), METAL, t=1)
    for f in (lambda m: m, mir):
        c.shape(f(ARM), METAL)
        c.px(f({(43, 34), (44, 34), (45, 34), (46, 34)}), METAL[2])
        c.shape(f(ell(43, 37, 49, 43)), METAL, t=1)
        c.px(f({(44, 38), (45, 38), (46, 38), (47, 38)}), SEC[1])
        c.px(f({(45, 41), (47, 41)}), METAL[2])
    m = poly([(24, 28), (40, 28), (41, 32), (39, 42), (38, 46), (26, 46), (25, 42), (23, 32)])
    c.shape(m, METAL, t=2)
    c.shape(sym(ell(36, 27, 44, 33)), METAL, t=1)
    c.pxs([(40, 29)], W)
    c.pxs([(41, 31)], METAL[2])
    crest = poly([(28, 30), (36, 30), (36, 38), (32, 41), (28, 38)])
    c.shape(crest, MAIN, t=1)
    c.px([(32, y) for y in range(32, 39)] + [(30, 34), (31, 34), (33, 34), (34, 34)], SEC[1])
    c.shape(rect(26, 43, 38, 44) & m, DWOOD, t=1)
    c.fill(rect(31, 43, 33, 44), YEL[1])
    c.px([(25, 30), (39, 30), (26, 40), (38, 40), (25, 35), (39, 35)], OUT2)
    c.px([(27, 45), (30, 45), (34, 45), (37, 45)], METAL[2])
    c.px([(25, 32), (25, 33)], W)

    # --- ninja ---
    c = new('body_ninja')
    for f in (lambda m: m, mir):
        c.shape(f(ARM), MAIN)
        c.px(f({(43, 35), (44, 35), (45, 35), (46, 35), (44, 37), (45, 37), (46, 37), (47, 37)}), SEC[1])
        c.px(f({(43, 36), (44, 36), (45, 36), (46, 36)}), SEC[2])
        c.shape(f(HAND), SKIN, t=1)
    m = rect(24, 28, 40, 46, r=2)
    c.shape(m, MAIN, t=2)
    c.fill(poly([(30, 28), (34, 28), (32, 32)]), BLACK[1])
    c.px(line(35, 28, 28, 38), MAIN[2])
    c.px(line(36, 28, 29, 38), MAIN[0])
    c.px(line(29, 28, 32, 32), MAIN[2])
    c.shape(rect(24, 39, 40, 42) & m, SEC, t=1)
    c.shape({(36, 43), (36, 44), (35, 45), (35, 46), (38, 43), (39, 44), (39, 45)}, SEC, t=1)
    c.shape(ell(35, 38, 39, 43), SEC, t=1)
    c.px([(37, 40), (37, 41)], SEC[2])
    c.px([(26, 32), (27, 32), (26, 33)], W)   # liten stjarna
    c.px([(27, 44), (30, 44)], MAIN[2])


# =====================================================================
# BEN OCH BASER
# =====================================================================
def legs():
    # --- docka ---
    c = new('legs_doll')
    c.shape(sym(rect(34, 47, 37, 57)), SKIN, t=1)
    c.shape(rect(26, 44, 38, 48, r=1), MAIN, t=1)
    c.px([(27, 48), (29, 48), (31, 48), (33, 48), (35, 48), (37, 48)], W)
    c.fill(sym(rect(34, 54, 37, 56)), W)
    c.pxs([(34, 54), (36, 54)], WHITE[2])
    c.pxs([(37, 55), (37, 56)], WHITE[1])
    c.shape(sym(rect(33, 57, 39, 61, r=1)), MAIN, t=1)
    c.fill(sym(rect(34, 57, 37, 57)), SEC[1])
    c.pxs([(38, 58)], W)
    c.pxs([(35, 58), (36, 58)], SEC[0])

    # --- hjalte ---
    c = new('legs_hero')
    c.shape(sym(rect(33, 46, 39, 55)), MAIN, t=1)
    c.shape(rect(25, 44, 39, 48), MAIN, t=1)
    c.px([(32, 46), (32, 47), (32, 48)], MAIN[2])
    c.pxs([(35, 51), (36, 51), (37, 51)], MAIN[2])
    c.pxs([(34, 49), (34, 50)], MAIN[0])
    boot = rect(33, 54, 40, 61, r=1) | {(41, 59), (41, 60), (41, 61), (40, 61)}
    c.shape(sym(boot), SEC, t=1)
    c.fill(sym(rect(33, 54, 40, 54)), SEC[0])
    c.fill(sym(rect(33, 55, 40, 55)), SEC[2])
    c.fill(sym(rect(33, 61, 41, 61)), OUT2)
    c.pxs([(35, 57), (35, 58)], W)

    # --- gosedjurstassar ---
    c = new('legs_plush')
    c.shape(sym(ell(32, 43, 41, 56)), MAIN, t=1)
    c.shape(sym(ell(33, 51, 43, 61)), MAIN, t=1)
    c.fill(sym(ell(36, 55, 40, 59)), SEC[1])
    c.pxs([(36, 56), (37, 55)], SEC[0])
    c.pxs([(40, 58), (39, 59)], SEC[2])
    c.pxs([(35, 53), (38, 52), (41, 53)], SEC[1])
    c.px([(32, 45), (32, 47), (32, 49)], MAIN[2])

    # --- larvfotter ---
    c = new('legs_robot')
    c.shape(rect(27, 44, 37, 50), METAL, t=1)
    c.px([(29, 46), (32, 46), (35, 46)], METAL[2])
    c.shape(rect(29, 50, 35, 58), MAIN, t=1)
    c.fill(rect(31, 52, 33, 54), YEL[1])
    c.put(31, 52, W)
    c.px([(30, 56), (32, 56), (34, 56)], MAIN[2])
    for f in (lambda m: m, mir):
        tr = f(rect(35, 50, 45, 61, r=2))
        c.shape(tr, BLACK, t=1)
        for y in (52, 55, 58):
            c.fill(f(rect(36, y, 44, y)), GREY[1])
            c.fill(f(rect(36, y + 1, 44, y + 1)), BLACK[2])
        c.px(f({(36, 52), (36, 55), (36, 58)}), GREY[0])
        c.shape(f(rect(34, 47, 46, 50, r=1)), MAIN, t=1)
        c.px(f({(36, 49), (40, 49), (44, 49)}), SEC[1])

    # --- rullbas ---
    c = new('legs_wheels')
    c.shape(ell(22, 55, 27, 61) | ell(37, 55, 42, 61), BLACK, t=1)
    c.shape(ell(30, 56, 34, 61), BLACK, t=1)
    c.px([(24, 58), (39, 58), (32, 59)], METAL[0])
    m = poly([(26, 44), (38, 44), (42, 49), (43, 55), (21, 55), (22, 49)])
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 51, 52), SEC[1])
    c.fill(band(m, 52, 52), SEC[2])
    c.shape(rect(21, 55, 43, 56), METAL, t=1)
    c.px([(24, 56), (28, 56), (32, 56), (36, 56), (40, 56)], METAL[2])
    c.shape(ell(30, 46, 34, 49), YEL, t=1)
    c.put(31, 47, W)
    c.px([(25, 48), (26, 47)], W)
    c.px([(39, 46), (40, 48)], MAIN[2])

    # --- sjojungfrustjart ---
    c = new('legs_tail')
    fl = poly([(32, 54), (24, 52), (18, 54), (15, 61), (24, 59), (32, 61), (40, 59), (49, 61), (46, 54), (40, 52)])
    c.shape(fl, SEC, t=1)
    for a in ((30, 56, 19, 59), (31, 57, 25, 58), (34, 56, 45, 59), (33, 57, 39, 58), (29, 55, 21, 56), (35, 55, 43, 56)):
        c.px(line(*a) & fl, SEC[2])
    m = poly([(25, 44), (39, 44), (40, 48), (38, 52), (35, 56), (29, 56), (26, 52), (24, 48)])
    c.shape(m, MAIN, t=2)
    for y in (47, 50, 53, 56):
        off = 0 if (y // 3) % 2 == 0 else 2
        for x in range(22 + off, 44, 4):
            for p in ((x, y), (x + 1, y + 1), (x + 2, y + 1), (x + 3, y)):
                if p in m and (p[0] + 1, p[1]) in m and (p[0] - 1, p[1]) in m:
                    c.put(p[0], p[1], MAIN[2])
            if (x + 1, y) in m and (x, y) in m:
                c.put(x + 1, y, MAIN[0])
    c.fill(band(m, 44, 45), SEC[1])
    c.fill(band(m, 45, 45), SEC[2])
    c.px([(28, 44), (32, 44), (36, 44)], W)

    # --- hastkropp (kentaur) ---
    c = new('legs_horse')
    c.shape(poly([(13, 46), (9, 47), (6, 52), (6, 59), (9, 60), (10, 54), (13, 50)]), HAIR, t=1)
    c.px([(8, 51), (8, 53), (8, 55), (8, 57), (10, 49)], HAIR[2])
    for x0 in (18, 30):
        c.shape(rect(x0, 52, x0 + 2, 58), flat(MAIN[2]), t=1)
        c.shape(rect(x0, 59, x0 + 3, 61), BLACK, t=1)
    m = ell(11, 44, 38, 55) | ell(28, 43, 41, 55) | rect(12, 50, 15, 58) | rect(35, 50, 38, 58)
    c.shape(m, MAIN, t=2)
    for x0 in (12, 35):
        c.shape(rect(x0 - 1, 59, x0 + 3, 61, r=0), BLACK, t=1)
        c.put(x0, 59, GREY[1])
        c.fill(rect(x0, 57, x0 + 3, 58), W)
    bl = rect(17, 44, 26, 49) & m
    c.shape(bl, SEC, t=1)
    c.px([(x, 49) for x in range(18, 26, 2)], YEL[1])
    c.px([(20, 46), (23, 46), (21, 47)], SEC[0])
    c.px([(16, 51), (17, 52), (33, 52), (34, 51)], MAIN[2])
    c.px([(37, 47), (38, 48)], MAIN[0])

    # --- jeans ---
    c = new('legs_jeans')
    m = rect(25, 44, 39, 49) | rect(25, 48, 31, 58) | rect(33, 48, 39, 58)
    c.shape(m, DBLUE, t=1)
    c.px([(32, 45), (32, 46), (32, 47), (32, 48)], DBLUE[2])
    c.px([(32, 44)], YEL[1])
    c.px([(26, 46), (27, 47), (28, 47), (38, 46), (37, 47), (36, 47)], ORANGE[0])
    c.fill(sym(rect(33, 57, 39, 58)), BLUE[0])
    c.pxs([(39, 57), (39, 58)], BLUE[1])
    c.pxs([(35, 51), (36, 52), (35, 52)], BLUE[1])
    c.px([(27, 44), (37, 44)], DBLUE[2])
    sh = rect(33, 58, 40, 61, r=1) | {(41, 60), (41, 61)}
    c.shape(sym(sh), MAIN, t=1)
    c.fill(sym(rect(33, 61, 41, 61)), W)
    c.fill(sym(rect(40, 60, 41, 60)), W)
    c.pxs([(36, 59), (37, 59), (36, 60), (37, 60)], SEC[1])
    c.pxs([(34, 59)], MAIN[0])
    # jeansbyxans nederkant over skon
    c.fill(sym(rect(33, 57, 39, 57)), BLUE[0])


# =====================================================================
# TILLBEHOR (greppet i handen pa 46,40)
# =====================================================================
def accs():
    # --- svard ---
    c = new('acc_sword')
    blade = line(47, 34, 54, 13, 4) | {(54, 10), (55, 10), (54, 9)}
    c.shape(blade, MAIN, t=1)
    c.px(line(48, 33, 54, 14), MAIN[0])
    c.px([(50, 30), (51, 26), (53, 21)], W)
    c.shape(line(41, 35, 51, 37, 2), SEC, t=1)
    c.shape(rect(45, 38, 47, 43), DWOOD, t=1)
    c.px([(45, 39), (46, 39), (47, 39), (45, 41), (46, 41), (47, 41)], DWOOD[2])
    c.shape(ell(44, 43, 48, 46), YEL, t=1)

    # --- skold ---
    c = new('acc_shield')
    m = poly([(38, 31), (54, 31), (55, 40), (52, 47), (46, 51), (40, 47), (37, 40)])
    c.shape(m, MAIN, t=2)
    inner = poly([(40, 33), (52, 33), (53, 40), (50, 46), (46, 49), (42, 46), (39, 40)])
    c.fill(m - inner, METAL[1])
    c.fill({(x, y) for (x, y) in m - inner if y < 33 or x < 40}, METAL[0])
    c.fill({(x, y) for (x, y) in m - inner if x > 51 and y > 33 or y > 46}, METAL[2])
    c.fill(rect(45, 33, 47, 48) & inner, SEC[1])
    c.fill(rect(40, 38, 52, 40) & inner, SEC[1])
    c.fill(rect(47, 33, 47, 48) & inner, SEC[2])
    c.fill(rect(40, 40, 52, 40) & inner, SEC[2])
    c.shape(ell(44, 37, 48, 41), YEL, t=1)
    c.put(45, 38, W)
    c.px([(39, 32), (53, 32), (46, 50), (38, 40), (54, 40)], W)

    # --- trollstav ---
    c = new('acc_wand')
    c.shape(line(46, 43, 51, 25, 2), WHITE, t=1)
    for i, (x, y) in enumerate(sorted(line(46, 43, 51, 25, 2), key=lambda p: -p[1])):
        if (y // 3) % 2 == 0:
            c.put(x, y, MAIN[1])
    star = poly([(52, 12), (54, 17), (59, 18), (55, 21), (57, 26), (52, 23), (47, 26), (49, 21), (45, 18), (50, 17)])
    c.shape(star, YEL, t=1)
    c.px([(51, 17), (52, 16), (51, 18)], W)
    c.px([(58, 12), (44, 14), (60, 23), (43, 23)], YEL[1])
    c.px([(58, 11), (58, 13), (57, 12), (59, 12)], YEL[0])
    c.px([(52, 20), (53, 20)], ORANGE[0])

    # --- handvaska ---
    c = new('acc_bag')
    c.shape(pline([(43, 46), (43, 42), (45, 40), (48, 40), (50, 42), (50, 46)]), SEC, t=1)
    m = poly([(40, 46), (53, 46), (55, 56), (38, 56)])
    c.shape(m, MAIN, t=2)
    flap = poly([(40, 46), (53, 46), (52, 50), (47, 52), (41, 50)])
    c.shape(flap, SEC, ol=MAIN[2], t=1)
    c.shape(rect(45, 50, 48, 52), YEL, t=1)
    c.px([(41, 53), (40, 55)], MAIN[0])
    c.px([(x, 55) for x in range(40, 54, 2)], MAIN[2])
    c.put(41, 47, W)

    # --- stralpistol ---
    c = new('acc_raygun')
    c.shape(rect(45, 39, 48, 45, r=0), SEC, t=1)
    c.px([(45, 41), (46, 41), (47, 41), (48, 41), (45, 43), (46, 43), (47, 43), (48, 43)], SEC[2])
    c.shape(poly([(47, 30), (50, 27), (53, 30)]), SEC, t=1)
    c.shape(ell(43, 30, 55, 39), MAIN, t=1)
    c.shape(ell(46, 32, 50, 36), GLASS, t=1)
    c.put(47, 33, W)
    for x, hh in ((56, 3), (58, 2)):
        c.shape(rect(x, 35 - hh, x + 1, 34 + hh), SEC if x == 56 else YEL, t=1)
    c.shape(ell(60, 33, 62, 36), RED, t=1)
    c.put(60, 33, W)
    c.px([(45, 32), (46, 31)], W)
    c.px([(49, 40), (50, 41), (49, 42)], OUT)   # avtryckare

    # --- mikrofon ---
    c = new('acc_mic')
    c.shape(rect(45, 35, 47, 44), BLACK, t=1)
    c.px([(45, 37), (45, 38), (45, 39)], GREY[1])
    c.shape(rect(44, 33, 48, 35), SEC, t=1)
    c.shape(ell(42, 24, 50, 33), METAL, t=1)
    for (x, y) in ell(42, 24, 50, 33):
        if (x + y) % 2 == 0 and (x + 1, y) in ell(43, 25, 49, 32):
            c.put(x, y, METAL[2])
    c.px([(44, 26), (45, 25), (44, 27)], W)
    c.px([(46, 41)], RED[1])

    # --- boll ---
    c = new('acc_ball')
    m = ell(41, 29, 55, 43)
    c.shape(m, WHITE, t=2)
    c.shape(poly([(48, 36), (41, 30), (48, 28)]) & m, MAIN, ol=None, t=1)
    c.shape(poly([(48, 36), (56, 32), (56, 42)]) & m, SEC, ol=None, t=1)
    c.shape(poly([(48, 36), (50, 44), (40, 42)]) & m, MAIN, ol=None, t=1)
    c.shape(poly([(48, 36), (53, 28), (56, 31)]) & m, YEL, ol=None, t=1)
    c.shape(ell(47, 35, 49, 37), WHITE, ol=None, t=1)
    c.px([(44, 32), (45, 31), (46, 31)], W)

    # --- blomma ---
    c = new('acc_flower')
    c.shape(pline([(46, 43), (46, 36), (47, 31)], 2), DGRN, t=1)
    c.shape(poly([(48, 37), (52, 34), (53, 36), (50, 39)]), GRN, t=1)
    c.shape(poly([(45, 39), (41, 37), (41, 35), (44, 36)]), GRN, t=1)
    cx, cy = 48, 25
    pet = set()
    for dx, dy in ((0, -5), (5, -1), (3, 5), (-3, 5), (-5, -1)):
        pet |= ell(cx + dx - 3, cy + dy - 3, cx + dx + 3, cy + dy + 3)
    c.shape(pet, MAIN, t=1)
    for dx, dy in ((0, -5), (5, -1), (3, 5), (-3, 5), (-5, -1)):
        c.put(cx + dx - 1, cy + dy - 1, W)
    c.shape(ell(45, 22, 51, 28), YEL, t=1)
    c.px([(47, 25), (49, 24), (48, 26)], ORANGE[1])

    # --- bok ---
    c = new('acc_book')
    c.shape(rect(41, 33, 53, 48), WHITE, t=1)
    c.px([(53, y) for y in range(35, 48, 2)], WHITE[2])
    m = rect(40, 32, 52, 47)
    c.shape(m, MAIN, t=1)
    c.fill(rect(40, 32, 42, 47), SEC[1])
    c.fill(rect(42, 32, 42, 47), SEC[2])
    c.put(40, 32, SEC[0])
    c.shape(rect(44, 35, 50, 39), WHITE, ol=MAIN[2], t=1)
    c.px([(45, 36), (46, 36), (47, 36), (48, 36), (45, 38), (46, 38), (47, 38)], GREY[1])
    c.shape(ell(45, 41, 49, 45), YEL, ol=MAIN[2], t=1)
    c.px([(46, 43), (48, 43), (47, 44)], ORANGE[1])

    # --- gitarr ---
    c = new('acc_guitar')
    c.shape(line(49, 34, 57, 14, 2), DWOOD, t=1)
    c.shape(poly([(56, 13), (58, 8), (61, 9), (60, 14)]), MAIN, t=1)
    c.px([(58, 10), (60, 11), (58, 12)], METAL[0])
    m = ell(39, 40, 53, 54) | ell(42, 32, 52, 43)
    c.shape(m, MAIN, t=2)
    c.shape(ell(44, 44, 49, 49), flat(hx('5c3524')), t=1)
    c.shape(poly([(49, 45), (53, 47), (51, 52), (48, 51)]) & m, SEC, ol=None, t=1)
    c.px(line(46, 46, 57, 15), WHITE[0])
    c.px(line(45, 45, 49, 34), WHITE[1])
    c.shape(rect(42, 50, 47, 51), WHITE, t=1)
    c.px([(41, 44), (42, 43), (44, 34), (45, 34)], W)

    # --- nappflaska ---
    c = new('acc_bottle')
    c.shape(rect(43, 34, 49, 46, r=1), WHITE, t=1)
    c.fill(rect(44, 38, 48, 45), hx('fff3a8'))
    c.fill(rect(48, 38, 48, 45), YEL[1])
    c.px([(44, 37), (45, 37), (46, 37), (47, 37), (48, 37)], W)
    c.px([(47, 36), (47, 39), (47, 42), (46, 39), (46, 42)], GREY[1])
    c.px([(44, 35), (44, 36)], W)
    c.shape(rect(42, 31, 50, 33), SEC, t=1)
    c.shape(ell(44, 26, 48, 31) | rect(45, 23, 47, 27, r=0), ORANGE, t=1)
    c.fill(ell(44, 26, 48, 31) | rect(45, 23, 47, 27), YEL[1])
    c.px([(47, 24), (47, 25), (48, 28), (48, 29), (47, 30)], YEL[2])
    c.px([(45, 24), (45, 27)], YEL[0])

    # --- kam ---
    c = new('acc_comb')
    m = rect(47, 20, 50, 45, r=1)
    for y in range(21, 35, 2):
        m |= rect(42, y, 47, y)
    c.shape(m, MAIN, t=1)
    c.fill(rect(47, 37, 50, 44), SEC[1])
    c.fill(rect(50, 37, 50, 44), SEC[2])
    c.px([(47, 38), (48, 40), (47, 42)], SEC[0])
    c.px([(48, 22), (48, 23), (48, 24)], W)
    c.shape(ell(47, 43, 50, 46), SEC, t=1)
    c.put(48, 44, OUT)


def build():
    heads()
    hairs()
    bodies()
    legs()
    accs()
    return T
