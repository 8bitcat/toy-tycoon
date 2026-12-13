# -*- coding: utf-8 -*-
"""7.2 Fordon: karosser (fran sidan, at hoger, utan hjul) och hjul.
Hjulpunkten ar hjulets mitt; ett 12-pixelshjul pa y=57 star pa marken y=62."""
from px import *

T = {}
META = {}


def new(name, wheels=None, driver=None, wheel=None):
    c = Cv()
    T[name] = c
    if wheels:
        META[name] = {'wheels': wheels}
        if driver:
            META[name]['driver'] = driver
        META[name]['wheel'] = wheel or 'wheel_rubber'
    return c


def arch(x, y=57, r=7):
    return ell(x - r, y - r, x + r - 1, y + r + 2)


def rivets(c, pts, col=METAL[0]):
    c.px(pts, col)


def cars():
    # --- rund 50-talsbil, oppen ---
    W1 = [[15, 57], [48, 57]]
    c = new('car_sedan', W1, [30, 43])
    c.shape(rect(17, 36, 24, 46, r=1), RED, t=1)                       # ryggstod
    c.px([(18, 38), (20, 38), (22, 38), (18, 41), (20, 41), (22, 41)], RED[2])
    c.shape(poly([(44, 43), (47, 32), (49, 32), (48, 43)]), GLASS, ol=METAL[2], t=1)   # vindruta
    c.px([(47, 34), (47, 36)], W)
    c.shape(line(39, 43, 42, 37, 1) | ell(40, 35, 43, 38), BLACK, t=1)   # ratt
    m = rect(3, 43, 60, 56, r=5) | poly([(3, 47), (2, 38), (4, 38), (12, 44)]) | ell(40, 41, 61, 56)
    m -= arch(15) | arch(48)
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 49, 50), SEC[1])
    c.fill(band(m, 50, 50), SEC[2])
    c.fill(band(m, 48, 48), MAIN[2])
    for x in (27, 40):
        c.px([(x, y) for y in range(45, 55) if (x, y) in m], MAIN[2])
    c.px([(36, 47), (37, 47)], METAL[0])
    c.shape(rect(1, 52, 5, 54, r=0), METAL, t=1)
    c.shape(rect(58, 52, 62, 54, r=0), METAL, t=1)
    c.shape(ell(57, 44, 61, 48), YEL, t=1)
    c.put(58, 45, W)
    c.shape(rect(2, 44, 3, 47), RED, t=1)
    c.px([(46, 43), (47, 43), (48, 43), (49, 43), (50, 43), (51, 43), (8, 45), (9, 44)], W)
    c.shape(rect(52, 40, 54, 41), METAL, t=1)                              # huvprydnad

    # --- racerbil, oppen ---
    c = new('car_racer', [[14, 57], [49, 57]], [28, 45])
    c.shape(rect(1, 46, 6, 48) | rect(1, 50, 5, 52), METAL, t=1)         # avgasror
    c.px([(1, 47), (1, 51)], OUT)
    c.shape(poly([(4, 46), (4, 34), (12, 34), (14, 46)]), SEC, t=1)       # vinge bak
    c.px([(6, 37), (7, 37), (8, 37), (9, 37)], W)
    c.shape(poly([(36, 45), (39, 39), (41, 39), (40, 45)]), GLASS, ol=METAL[2], t=1)
    m = poly([(5, 46), (20, 44), (40, 44), (52, 47), (62, 52), (62, 55), (56, 57), (8, 57), (5, 54)])
    m -= arch(14) | arch(49)
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 50, 51) & cols(m, 5, 60), SEC[1])
    c.fill(band(m, 51, 51), SEC[2])
    c.shape(ell(27, 45, 37, 55), WHITE, t=1)
    c.px(pline([(30, 48), (34, 48), (31, 53)]), OUT)                      # 7
    c.px([(33, 49), (32, 51)], OUT)
    c.px([(22, 46), (23, 46), (24, 46), (42, 46), (43, 46), (44, 47)], W)
    c.shape(rect(59, 50, 62, 51), YEL, ol=None, t=1)
    c.px([(8, 49), (9, 49), (20, 53), (21, 53), (22, 53)], MAIN[2])

    # --- lastbil med flak ---
    c = new('car_truck', [[14, 57], [49, 57]])
    c.shape(rect(4, 50, 60, 56) - arch(14) - arch(49), DGREY, t=1)        # ram
    bed = rect(2, 38, 37, 50)
    c.shape(bed, SEC, t=1)
    for x in (2, 13, 25, 36):
        c.fill(rect(x, 38, x + 1, 50), SEC[2])
    c.fill(rect(3, 43, 36, 43), SEC[2])
    c.fill(rect(3, 44, 36, 44), SEC[0])
    c.shape(rect(4, 33, 14, 38) | rect(16, 34, 24, 38) | rect(26, 31, 34, 38), WOOD, t=1)   # last: lador
    c.px([(9, 33), (9, 34), (9, 35), (9, 36), (9, 37), (20, 34), (20, 35), (20, 36), (20, 37), (30, 31), (30, 32), (30, 33),
          (30, 34), (30, 35), (30, 36), (30, 37)], DWOOD[1])
    cab = poly([(40, 28), (52, 28), (56, 38), (61, 40), (61, 55), (40, 55)])
    cab -= arch(49)
    c.shape(cab, MAIN, t=2)
    c.shape(poly([(43, 31), (51, 31), (54, 38), (43, 38)]), GLASS, t=1)
    c.px([(45, 33), (46, 32), (44, 34)], W)
    c.px([(42, y) for y in range(40, 54)], MAIN[2])
    c.px([(44, 42), (45, 42)], METAL[0])
    c.shape(rect(59, 43, 62, 47), YEL, t=1)
    c.shape(rect(57, 52, 62, 54), METAL, t=1)
    c.shape(rect(58, 48, 61, 50), METAL, t=1)
    c.px([(59, 48), (59, 49), (59, 50)], OUT2)
    c.fill(band(cab, 39, 39), SEC[1])
    c.px([(41, 29), (42, 29), (43, 29)], W)

    # --- buss ---
    c = new('car_bus', [[15, 57], [48, 57]])
    m = rect(2, 26, 61, 56, r=3)
    m -= arch(15) | arch(48)
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 26, 28), MAIN[0])
    c.fill(band(m, 29, 29), MAIN[2])
    for x in (5, 15, 25, 35):
        c.shape(rect(x, 32, x + 7, 40, r=0), GLASS, t=1)
        c.px([(x + 1, 34), (x + 2, 33), (x + 1, 33)], W)
    # passagerarsiluetter (leksaksfigurer)
    for x, col in ((8, RED), (18, YEL), (28, GRN)):
        c.fill(ell(x, 35, x + 3, 38) | rect(x, 39, x + 3, 40), col[1])
        c.put(x + 1, 36, col[0])
    c.shape(rect(45, 32, 51, 54, r=0), GLASS, t=1)                         # dorr
    c.px([(48, y) for y in range(32, 55)], OUT2)
    c.px([(46, 34), (46, 35)], W)
    c.shape(poly([(54, 32), (59, 32), (61, 40), (54, 40)]), GLASS, t=1)
    c.fill(band(m, 43, 45), SEC[1])
    c.fill(band(m, 45, 45), SEC[2])
    c.fill(band(m, 43, 43), SEC[0])
    c.fill(rect(45, 43, 51, 45), GLASS[1])
    c.shape(rect(59, 47, 62, 50), YEL, t=1)
    c.shape(rect(1, 53, 4, 55), METAL, t=1)
    c.shape(rect(59, 53, 62, 55), METAL, t=1)
    c.shape(rect(8, 23, 40, 25, r=0), METAL, t=1)                          # takracke
    c.px([(12, 25), (20, 25), (28, 25), (36, 25)], METAL[2])
    c.px([(x, 50) for x in range(24, 40, 2)], MAIN[2])

    # --- anglok ---
    c = new('car_train', [[14, 57], [30, 57], [46, 57]], wheel='wheel_tin')
    c.shape(poly([(52, 50), (62, 58), (62, 60), (50, 60), (50, 50)]), RED, t=1)    # kofangare
    c.px(line(54, 53, 60, 59), RED[2])
    c.px(line(52, 54, 56, 59), RED[2])
    c.shape(rect(4, 52, 54, 56) - arch(14) - arch(30) - arch(46), DGREY, t=1)
    c.shape(rect(44, 24, 49, 36) | rect(42, 21, 51, 25, r=1), BLACK, t=1)   # skorsten
    c.fill(rect(43, 26, 50, 26), SEC[1])
    c.shape(ell(31, 29, 38, 37), YEL, t=1)                                   # angdom
    c.put(33, 31, W)
    c.shape(rect(25, 31, 27, 36), YEL, t=1)                                   # visselpipa
    boiler = rect(20, 35, 56, 51, r=3)
    c.shape(boiler, MAIN, t=2)
    for x in (28, 40, 50):
        c.fill(rect(x, 35, x + 1, 51) & boiler, SEC[1])
        c.fill(rect(x + 1, 35, x + 1, 51) & boiler, SEC[2])
        c.put(x, 35, SEC[0])
    c.shape(ell(55, 39, 60, 47), flat(MAIN[2]), t=1)
    c.shape(ell(57, 33, 61, 37), YEL, t=1)                                   # lykta
    c.put(58, 34, W)
    cab = rect(4, 27, 22, 52, r=0)
    c.shape(cab, MAIN, t=2)
    c.shape(rect(2, 23, 24, 27, r=1), SEC, t=1)
    c.shape(rect(8, 31, 18, 40, r=0), GLASS, t=1)
    c.px([(9, 33), (10, 32), (9, 32)], W)
    c.px([(5, 44), (21, 44), (5, 50), (21, 50), (13, 44), (13, 50)], METAL[0])
    c.fill(rect(5, 46, 21, 47), SEC[1])
    c.px([(24, 38), (25, 38), (26, 38), (32, 38), (33, 38), (34, 38)], W)
    c.px([(23, 48), (26, 48), (31, 48), (35, 48), (44, 48), (48, 48), (53, 48)], MAIN[2])

    # --- propellerplan, oppet ---
    c = new('car_plane', [[38, 57]], [30, 38], wheel='wheel_rubber')
    c.shape(line(36, 50, 38, 56, 2), DGREY, t=1)                             # hjulstall
    c.shape(line(9, 47, 7, 59, 2), DGREY, t=1)                               # sporrstall
    c.shape(rect(4, 59, 10, 61, r=1), BLACK, t=1)
    c.shape(poly([(3, 40), (2, 24), (8, 24), (14, 38)]), SEC, t=1)           # fena
    c.px([(4, 28), (5, 28), (6, 28), (4, 31), (5, 31), (6, 31), (7, 31)], W)
    c.shape(poly([(37, 37), (40, 31), (42, 31), (41, 37)]), GLASS, ol=METAL[2], t=1)
    m = poly([(3, 40), (14, 37), (50, 36), (55, 38), (57, 43), (55, 48), (48, 51), (22, 51), (8, 46), (3, 44)])
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 43, 44) & cols(m, 5, 54), SEC[1])
    c.fill(band(m, 44, 44) & cols(m, 5, 54), SEC[2])
    c.shape(ell(17, 39, 24, 46), WHITE, t=1)                                  # markning
    c.shape(ell(19, 41, 22, 44), RED, ol=None, t=1)
    c.shape(poly([(24, 47), (46, 47), (42, 53), (20, 53)]), SEC, t=1)        # vinge
    c.px([(25, 48), (26, 48), (27, 48), (28, 48)], W)
    c.px([(26, 51), (32, 51), (38, 51)], SEC[2])
    c.shape(rect(1, 40, 8, 42, r=0), SEC, t=1)                                # stabilisator
    c.shape(rect(59, 28, 60, 58, r=0), WOOD, t=1)                             # propeller
    c.px([(59, 29), (59, 30), (59, 57), (60, 57)], RED[1])
    c.shape(ell(56, 40, 61, 46), RED, t=1)
    c.put(57, 41, W)
    c.px([(46, 38), (47, 38), (48, 38), (16, 39)], W)
    c.px([(50, 40), (50, 42), (52, 41)], MAIN[2])

    # --- rymdraket pa hjul ---
    c = new('car_rocket', [[18, 57], [44, 57]])
    c.shape(poly([(8, 40), (1, 37), (4, 43), (0, 44), (4, 46), (1, 51), (8, 48)]), ORANGE, t=1)   # plastflamma
    c.px([(4, 41), (5, 42), (4, 44), (5, 46), (6, 44), (6, 43), (6, 45)], YEL[1])
    c.shape(rect(10, 52, 50, 56) - arch(18) - arch(44), DGREY, t=1)
    c.shape(poly([(8, 37), (4, 26), (12, 26), (20, 36)]), SEC, t=1)           # fena
    c.shape(poly([(8, 50), (5, 57), (11, 57), (16, 51)]), SEC, t=1)
    m = poly([(8, 36), (20, 33), (40, 33), (50, 36), (50, 51), (40, 53), (20, 53), (8, 51)])
    c.shape(m, MAIN, t=2)
    nose = poly([(50, 35), (57, 38), (62, 43), (62, 44), (57, 49), (50, 52)])
    c.shape(nose, RED, t=1)
    c.px([(52, 38), (53, 38), (54, 39)], W)
    for x in (24, 36):
        c.shape(ell(x, 38, x + 8, 46), METAL, t=1)
        c.shape(ell(x + 2, 40, x + 6, 44), GLASS, ol=METAL[2], t=1)
        c.put(x + 3, 41, W)
    for x in (12, 13):
        c.fill(rect(x, 36, x, 51) & m, SEC[1] if x == 12 else SEC[2])
    for x in (47, 48):
        c.fill(rect(x, 35, x, 52) & m, SEC[1] if x == 47 else SEC[2])
    c.px([(x, 35) for x in range(16, 46, 4)] + [(x, 50) for x in range(16, 46, 4)], MAIN[2])
    c.px([(21, 34), (22, 34), (23, 34), (24, 34), (25, 34)], W)
    c.shape(rect(8, 40, 9, 48), METAL, t=1)

    # --- monstertruck ---
    c = new('car_monster', [[16, 54], [47, 54]], wheel='wheel_big')
    c.shape(rect(14, 41, 50, 44), DGREY, t=1)                                 # ram
    for x in (13, 44):
        c.shape(rect(x, 38, x + 5, 47), YEL, t=1)                             # fjadrar
        for y in (40, 42, 44, 46):
            c.fill(rect(x, y, x + 5, y), ORANGE[1])
    c.shape(line(22, 42, 41, 42, 1), METAL, t=1)
    c.shape(rect(20, 14, 22, 22) | rect(20, 14, 34, 15), METAL, t=1)          # storbage
    for x in (24, 29):
        c.shape(ell(x, 10, x + 3, 13), YEL, t=1)
        c.put(x + 1, 11, W)
    m = poly([(6, 26), (22, 26), (26, 18), (40, 18), (45, 27), (58, 29), (60, 33), (60, 40), (6, 40)])
    c.shape(m, MAIN, t=2)
    c.shape(poly([(28, 20), (39, 20), (43, 27), (28, 27)]), GLASS, t=1)
    c.px([(30, 22), (31, 21), (30, 21)], W)
    c.px([(33, y) for y in range(20, 28)], OUT2)
    # flamdekal
    fl = poly([(60, 34), (50, 31), (44, 34), (38, 31), (40, 35), (32, 33), (36, 37), (28, 37), (38, 39), (60, 39)])
    c.shape(fl & m, SEC, ol=None, t=1)
    c.px([(26, y) for y in range(28, 40)], MAIN[2])
    c.px([(29, 30), (30, 30)], METAL[0])
    c.shape(rect(58, 31, 61, 34), YEL, t=1)
    c.shape(rect(3, 37, 7, 40) | rect(58, 38, 62, 40), METAL, t=1)
    c.shape(rect(4, 28, 6, 32), RED, t=1)
    c.px([(8, 28), (9, 28), (10, 28), (11, 28), (12, 28)], W)
    c.px([(10, 33), (14, 33), (18, 33), (10, 36), (14, 36), (18, 36)], MAIN[2])

    # --- dockvagn, oppen ---
    c = new('car_pram', [[18, 56], [42, 56]], [36, 38], wheel='wheel_spoke')
    c.shape(pline([(12, 36), (6, 30), (3, 25)], 2), METAL, t=1)               # handtag
    c.shape(rect(1, 23, 5, 25), DWOOD, t=1)
    # sufflett
    hood = {(x, y) for (x, y) in ell(8, 18, 40, 52) if y <= 37 and x <= 26}
    c.shape(hood, SEC, t=2)
    for a in ((24, 36, 10, 30), (24, 36, 15, 23), (24, 36, 22, 19)):
        c.px(line(*a) & hood, SEC[2])
    c.px([(x, 37) for x in range(9, 27) if x % 2 == 0], W)
    c.px([(12, 26), (13, 25), (14, 24)], W)
    # korg
    m = {(x, y) for (x, y) in ell(8, 20, 50, 50) if y >= 37}
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 37, 38), WHITE[0])
    c.fill({(x, y) for (x, y) in band(m, 39, 39) if x % 3 != 0}, WHITE[0])
    c.fill({(x, y) for (x, y) in band(m, 38, 38) if x % 3 == 1}, WHITE[2])
    c.fill(band(m, 43, 44), SEC[1])
    c.fill(band(m, 44, 44), SEC[2])
    for x in range(14, 46, 5):
        c.px([(x, 41), (x + 1, 41), (x, 46), (x + 1, 47)], MAIN[0] if x % 2 else MAIN[2])
    # fjadring
    c.shape(pline([(18, 55), (22, 50), (38, 50), (42, 55)], 1), METAL, t=1)
    c.shape(line(18, 56, 42, 56, 1), METAL, t=1)
    c.px([(26, 49), (34, 49)], METAL[0])

    # --- traktor, oppen ---
    c = new('car_tractor', [[16, 54], [48, 54]], [20, 38], wheel='wheel_big')
    c.shape(rect(44, 20, 46, 37) | rect(43, 18, 47, 20), BLACK, t=1)          # avgasror
    c.px([(44, 22), (44, 24), (44, 26)], GREY[1])
    c.shape(rect(12, 33, 16, 44, r=1) | rect(12, 41, 26, 45, r=1), RED, t=1)  # sits
    c.shape(line(33, 39, 30, 33, 1), DGREY, t=1)                              # rattstang
    c.shape(rect(27, 31, 32, 33), BLACK, t=1)
    c.shape(rect(22, 46, 56, 52) - ell(38, 44, 57, 64) - ell(6, 44, 25, 64), DGREY, t=1)
    m = poly([(30, 38), (56, 37), (59, 39), (59, 51), (30, 51)])
    c.shape(m, MAIN, t=2)
    c.shape(rect(56, 40, 60, 50), METAL, t=1)                                  # grill
    for y in (42, 44, 46, 48):
        c.fill(rect(57, y, 59, y), METAL[2])
    c.shape(ell(55, 34, 59, 38), YEL, t=1)
    c.put(56, 35, W)
    for x in (36, 40, 44, 48):
        c.px([(x, 42), (x, 43), (x, 44), (x, 45), (x, 46)], MAIN[2])
        c.px([(x + 1, 42), (x + 1, 43)], MAIN[0])
    c.fill(band(m, 48, 49), SEC[1])
    c.fill(band(m, 49, 49), SEC[2])
    fen = {(x, y) for (x, y) in ell(4, 40, 28, 64) - ell(7, 44, 25, 64) if y <= 52}
    c.shape(fen, SEC, t=1)
    c.px([(32, 39), (33, 39), (34, 39), (35, 39)], W)
    c.px([(9, 44), (10, 43), (11, 42)], W)

    # --- brandbil, oppen ---
    c = new('car_fire', [[15, 57], [48, 57]], [44, 39])
    c.shape(poly([(49, 40), (52, 31), (54, 31), (53, 40)]), GLASS, ol=METAL[2], t=1)
    c.shape(rect(34, 33, 38, 42, r=1), BLACK, t=1)                             # ryggstod
    m = rect(3, 39, 60, 56, r=2) | rect(3, 34, 32, 40, r=1)
    m -= arch(15) | arch(48)
    c.shape(m, MAIN, t=2)
    # stege
    for y in (27, 31):
        c.shape(line(2, y + 2, 36, y - 3, 1), WHITE, t=1)
    for x in range(5, 35, 4):
        yy = 29 - (x - 2) * 5 // 34
        c.px([(x, yy), (x, yy + 1), (x, yy + 2), (x, yy + 3)], WHITE[1])
    c.shape(rect(8, 30, 10, 34) | rect(26, 28, 28, 34), METAL, t=1)
    c.shape(ell(17, 40, 27, 50), SEC, t=1)                                     # slangrulle
    c.shape(ell(20, 43, 24, 47), METAL, ol=SEC[2], t=1)
    c.px([(18, 44), (19, 42), (22, 41), (25, 42), (26, 45), (25, 48), (22, 49), (19, 48)], SEC[2])
    c.shape(rect(5, 42, 13, 48), METAL, t=1)                                   # pumppanel
    c.shape(ell(6, 43, 8, 45), WHITE, ol=None, t=1)
    c.put(7, 44, RED[1])
    c.shape(ell(10, 43, 12, 45), WHITE, ol=None, t=1)
    c.put(11, 44, OUT)
    c.px([(6, 47), (8, 47), (10, 47), (12, 47)], YEL[1])
    c.fill(band(m, 52, 53), W)
    c.fill(band(m, 53, 53), WHITE[2])
    c.shape(rect(56, 34, 59, 38, r=1), BLUE, t=1)                              # blaljus
    c.put(57, 35, W)
    c.shape(rect(55, 38, 60, 39), METAL, t=1)
    c.shape(rect(58, 44, 61, 48), YEL, t=1)
    c.shape(rect(1, 53, 4, 55) | rect(59, 53, 62, 55), METAL, t=1)
    c.shape(ell(30, 40, 34, 44), YEL, t=1)                                     # klocka
    c.px([(40, 42), (41, 42), (42, 42), (4, 36), (5, 36), (6, 36)], W)
    c.px([(38, y) for y in range(43, 56)], MAIN[2])

    # --- terrangbil, oppen ---
    c = new('car_jeep', [[16, 57], [47, 57]], [29, 41])
    c.shape(ell(1, 40, 9, 53), BLACK, t=1)                                     # reservhjul
    c.shape(ell(3, 44, 6, 49), METAL, t=1)
    c.shape(rect(12, 24, 14, 42) | rect(12, 24, 22, 26), METAL, t=1)           # storbage
    c.shape(rect(41, 27, 43, 41), METAL, t=1)                                  # vindruteram
    c.fill(rect(42, 29, 42, 38), GLASS[1])
    c.shape(rect(16, 34, 22, 42, r=1), DWOOD, t=1)                             # sate
    m = poly([(7, 41), (44, 41), (46, 43), (59, 43), (60, 46), (60, 56), (7, 56)])
    m -= arch(16, r=8) | arch(47, r=8)
    c.shape(m, MAIN, t=2)
    fen = (arch(16, r=10) - arch(16, r=8)) | (arch(47, r=10) - arch(47, r=8))
    c.shape({(x, y) for (x, y) in fen if y <= 55 and 5 <= x <= 60}, SEC, t=1)
    c.px([(26, y) for y in range(43, 55)] + [(37, y) for y in range(43, 55)], MAIN[2])
    c.px([(33, 46), (34, 46)], METAL[0])
    c.shape(ell(28, 45, 34, 51) - ell(28, 45, 34, 51), SEC)
    star = {(31, 48), (30, 49), (31, 49), (32, 49), (31, 50), (29, 49), (33, 49), (31, 47), (31, 51)}
    c.fill(star, W)
    c.shape(rect(57, 45, 61, 49), YEL, t=1)
    c.put(58, 46, W)
    c.shape(rect(58, 52, 62, 55), METAL, t=1)
    c.shape(rect(50, 38, 53, 43), DGRN, t=1)                                   # dunk pa huven
    c.put(51, 39, GRN[0])
    c.px([(46, 44), (47, 44), (48, 44), (49, 44), (9, 43), (10, 43)], W)
    c.px([(55, 46), (55, 48), (55, 50)], MAIN[2])


def wheels():
    def wh(name, n):
        c = Cv(n, n)
        T[name] = c
        return c

    full = lambda n: ell(1, 1, n - 2, n - 2)
    # tra
    c = wh('wheel_wood', 12)
    c.shape(full(12), WOOD, t=1)
    c.px(list(ell(3, 3, 8, 8) - ell(4, 4, 7, 7)), WOOD[2])
    c.shape(ell(4, 4, 7, 7), DWOOD, ol=None, t=1)
    c.px([(3, 2), (2, 3)], W)
    c.px([(8, 9), (9, 7)], WOOD[2])
    # plat
    c = wh('wheel_tin', 12)
    c.shape(full(12), METAL, t=1)
    c.shape(ell(3, 3, 8, 8), RED, ol=METAL[2], t=1)
    c.fill(rect(5, 5, 6, 6), YEL[1])
    c.px([(5, 1), (6, 10), (1, 6), (10, 5)], METAL[2])
    c.px([(3, 2), (2, 3)], W)
    # gummi
    c = wh('wheel_rubber', 12)
    c.shape(full(12), BLACK, t=1)
    c.shape(ell(3, 3, 8, 8), SEC, ol=BLACK[2], t=1)
    c.fill(rect(5, 5, 6, 6), METAL[1])
    c.put(5, 5, W)
    c.px([(3, 2), (2, 3)], GREY[1])
    # stort, grovt monster
    c = wh('wheel_big', 18)
    m = ell(1, 1, 16, 16)
    lugs = {(8, 0), (9, 0), (0, 8), (0, 9), (17, 8), (17, 9), (8, 17), (9, 17), (2, 2), (3, 2), (2, 3), (14, 2), (15, 2),
            (15, 3), (2, 14), (2, 15), (3, 15), (15, 14), (15, 15), (14, 15), (4, 1), (13, 1), (1, 4), (1, 13), (16, 4),
            (16, 13), (4, 16), (13, 16)}
    lugs = {(8, 1), (9, 1)}
    c.shape(m, BLACK, t=1)
    import math
    for i in range(12):
        a = i * math.pi / 6
        x = 8.5 + 7.2 * math.cos(a)
        y = 8.5 + 7.2 * math.sin(a)
        c.put(int(x), int(y), GREY[1] if i % 2 == 0 else BLACK[2])
        x2 = 8.5 + 5.6 * math.cos(a + 0.26)
        y2 = 8.5 + 5.6 * math.sin(a + 0.26)
        c.put(int(x2), int(y2), BLACK[2])
    c.shape(ell(5, 5, 12, 12), YEL, ol=BLACK[2], t=1)
    c.shape(ell(7, 7, 10, 10), METAL, ol=ORANGE[0], t=1)
    c.px([(6, 8), (11, 9), (8, 6), (9, 11)], ORANGE[1])
    c.px([(4, 3), (3, 4)], GREY[0])
    # ekrar
    c = wh('wheel_spoke', 14)
    m = ell(1, 1, 12, 12)
    c.shape(m - ell(3, 3, 10, 10), WHITE, t=1)
    for (x, y) in ell(2, 2, 11, 11):
        if (x, y) in c.p and c.p[(x, y)] == OUT:
            pass
    inner = ell(3, 3, 10, 10)
    for (x, y) in list(inner):
        on_spoke = x in (6, 7) and False
        dx, dy = x - 6.5, y - 6.5
        if abs(dx) < 0.6 or abs(dy) < 0.6 or abs(abs(dx) - abs(dy)) < 0.6:
            c.put(x, y, METAL[1])
        else:
            c.p.pop((x, y), None)
    c.shape(ell(5, 5, 8, 8), SEC, t=1)
    c.put(6, 6, W)
    c.px([(3, 2), (2, 3)], W)


def build():
    cars()
    wheels()
    return T, META
