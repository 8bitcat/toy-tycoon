# -*- coding: utf-8 -*-
"""7.4 Prylar och pyssel: en hel leksak per fil, centrerad, pa marken y=62."""
import math
from px import *
from builds import glyph

T = {}


def new(name):
    c = Cv()
    T[name] = c
    return c


def ring(x0, y0, x1, y1, w=2):
    return ell(x0, y0, x1, y1) - ell(x0 + w, y0 + w, x1 - w, y1 - w)


def gadgets():
    # ---------------- jojo ----------------
    c = new('gad_yoyo')
    c.shape(pline([(30, 38), (26, 30), (30, 22), (26, 14), (29, 8)], 1), WHITE, t=1)     # snore
    c.shape(ring(26, 2, 33, 9, 2), WHITE, t=1)
    c.shape(ell(24, 37, 48, 61), flat(MAIN[2]), t=1)
    c.shape(rect(30, 40, 36, 60), METAL, t=1)
    m = ell(16, 37, 40, 61)
    c.shape(m, MAIN, t=2)
    c.shape(ring(20, 41, 36, 57, 2), SEC, ol=None, t=1)
    star = poly([(28, 44), (30, 48), (34, 48), (31, 51), (32, 55), (28, 52), (24, 55), (25, 51), (22, 48), (26, 48)])
    c.shape(star, YEL, ol=None, t=1)
    c.px([(20, 43), (21, 42), (22, 41), (23, 41)], W)

    # ---------------- snurra ----------------
    c = new('gad_top')
    c.shape(rect(30, 12, 33, 28), WOOD, t=1)
    c.shape(ell(28, 7, 35, 14), RED, t=1)
    c.put(30, 9, W)
    c.shape(rect(31, 56, 32, 61), METAL, t=1)
    m = ell(12, 24, 51, 44) | poly([(12, 34), (51, 34), (34, 57), (29, 57)])
    c.shape(m, MAIN, t=2)
    c.fill(band(m, 32, 35), SEC[1])
    c.fill(band(m, 35, 35), SEC[2])
    c.fill(band(m, 32, 32), SEC[0])
    c.fill(band(m, 42, 43), YEL[1])
    c.fill(band(m, 49, 50), SEC[1])
    for x in range(14, 50, 6):
        c.px([(x, 33), (x + 1, 34), (x, 34), (x + 1, 33)], W)
    c.px([(17, 29), (18, 28), (19, 27), (20, 27), (21, 26)], W)
    c.px([(8, 30), (7, 33), (55, 28), (56, 31), (9, 44), (54, 43)], GREY[0])   # fartstreck

    # ---------------- rockring ----------------
    c = new('gad_hoop')
    m = ring(7, 8, 56, 61, 4)
    c.shape(m, MAIN, t=1)
    for (x, y) in m:
        a = math.atan2(y - 34.5, x - 31.5)
        if int((a + math.pi) / (math.pi / 8)) % 4 == 0:
            c.put(x, y, SEC[1] if (x - 31.5) + (y - 34.5) < 6 else SEC[2])
    c.px([(14, 16), (15, 15), (16, 14), (17, 13), (12, 19), (13, 18)], W)

    # ---------------- studsboll ----------------
    c = new('gad_ball')
    m = ell(13, 25, 50, 61)
    c.shape(m, MAIN, t=2)
    swirl = {(x, y) for (x, y) in m if 0 <= (y - 30 + (x - 13) * 0.45 + 4 * math.sin((x - 13) / 6.0)) % 14 < 5}
    c.shape(swirl & ell(15, 27, 48, 59), SEC, ol=None, t=1)
    c.fill(ell(19, 30, 26, 36), W)
    c.px([(21, 38), (20, 39)], W)
    for (x, y) in m:
        if (x - 31.5) ** 2 + (y - 43) ** 2 > 16.5 ** 2 and x + y > 82:
            c.put(x, y, MAIN[2])

    # ---------------- flygtallrik (kastskiva) ----------------
    c = new('gad_disc')
    c.shape(ell(5, 42, 58, 61), flat(MAIN[2]), t=1)
    m = ell(5, 38, 58, 57)
    c.shape(m, MAIN, t=2)
    c.shape(ring(11, 41, 52, 54, 2), SEC, ol=None, t=1)
    c.shape(ell(22, 44, 41, 51), MAIN, ol=MAIN[2], t=1)
    c.shape(poly([(32, 45), (33, 47), (36, 47), (34, 48), (35, 50), (32, 49), (29, 50), (30, 48), (28, 47), (31, 47)]), YEL,
            ol=None, t=1)
    c.px([(12, 43), (13, 42), (14, 42), (15, 41), (16, 41)], W)
    c.px([(x, 59) for x in range(16, 48, 3)], MAIN[1])

    # ---------------- vridkub 2x2 ----------------
    c = new('gad_cube')
    fx, fy, s = 9, 30, 15
    faces = [(YEL, MAIN), (SEC, YEL)]
    body = poly([(fx - 1, fy - 1), (fx + 11, fy - 13), (fx + 2 * s + 12, fy - 13), (fx + 2 * s + 12, fy + 2 * s - 12),
                 (fx + 2 * s, fy + 2 * s), (fx - 1, fy + 2 * s)])
    c.shape(body, flat(OUT2), t=1)
    cf = [[MAIN, YEL], [SEC, MAIN]]
    for i in range(2):
        for j in range(2):
            c.shape(rect(fx + i * s, fy + j * s, fx + i * s + s - 2, fy + j * s + s - 2, r=1), cf[j][i], ol=None, t=2)
            c.px([(fx + i * s + 2, fy + j * s + 2), (fx + i * s + 3, fy + j * s + 2)], W)
    ct = [[WHITE, SEC], [GRN, WHITE]]
    for i in range(2):
        for j in range(2):
            x = fx + i * s + (2 - j) * 6 - 1
            y = fy - (2 - j) * 6
            p = poly([(x, y + 4), (x + 5, y), (x + s + 3, y), (x + s - 2, y + 4)])
            c.shape(p, ct[j][i], ol=None, t=1)
    cs = [[ORANGE, GRN], [SEC, ORANGE]]
    for i in range(2):
        for j in range(2):
            x = fx + 2 * s + i * 6
            y = fy + j * s - i * 6
            p = poly([(x, y), (x + 4, y - 5), (x + 4, y + s - 7), (x, y + s - 2)])
            c.shape(p, cs[j][i], ol=None, t=1)
    c.outline()

    # ---------------- fjadertrappa ----------------
    c = new('gad_coil')
    n = 26
    for i in range(n + 1):
        a = math.pi - i * math.pi / n
        ca, sa = math.cos(a), math.sin(a)
        x0, y0 = 32 + 11 * ca, 61 - 11 * sa * 1.5
        x1, y1 = 32 + 25 * ca, 61 - 25 * sa * 1.5
        col = (MAIN if i % 2 == 0 else SEC)
        c.px(line(int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1)), 1), col[1])
        c.put(int(round(x1)), int(round(y1)), col[0])
        c.put(int(round(x0)), int(round(y0)), col[2])
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        if i % 2 == 0:
            c.put(int(round(mx)), int(round(my)), col[0])
    c.outline()
    c.px([(16, 30), (17, 29), (19, 27)], W)

    # ---------------- drake ----------------
    c = new('gad_kite')
    c.shape(pline([(30, 44), (26, 49), (30, 53), (24, 57), (20, 61)], 1), WHITE, t=1)
    for (x, y, col) in ((27, 48, RED), (28, 53, YEL), (22, 58, SEC)):
        c.shape({(x - 2, y - 1), (x - 2, y + 1), (x - 1, y), (x, y), (x + 1, y), (x + 2, y - 1), (x + 2, y + 1), (x - 2, y),
                 (x + 2, y)}, col, t=1)
    K = [(34, 2), (54, 20), (30, 45), (14, 18)]
    m = poly(K)
    c.shape(m, MAIN, t=2)
    c.shape(poly([(34, 2), (54, 20), (34, 19)]) & m, SEC, ol=None, t=1)
    c.shape(poly([(14, 18), (34, 19), (30, 45)]) & m, SEC, ol=None, t=1)
    c.px(line(34, 3, 30, 44) | line(15, 18, 53, 20), WOOD[2])
    c.shape(ell(30, 15, 37, 22), YEL, t=1)
    c.px([(32, 18), (35, 18)], OUT)
    c.px([(32, 20), (33, 21), (34, 21), (35, 20)], OUT)
    c.px([(34, 6), (35, 7), (22, 16), (23, 15)], W)
    c.shape(pline([(34, 19), (44, 34), (50, 50), (48, 61)], 1), flat(GREY[1]), ol=None)

    # ---------------- hopprep ----------------
    c = new('gad_jumprope')
    m = ring(9, 26, 54, 61, 3)
    m = {(x, y) for (x, y) in m if not (26 <= x <= 37 and y < 32)}
    c.shape(m, WHITE, t=1)
    for (x, y) in m:
        a = math.atan2(y - 43.5, x - 31.5)
        if int((a + math.pi) / (math.pi / 14)) % 2 == 0:
            c.put(x, y, RED[1])
    for f in (lambda mm: mm, mir):
        h = f(line(39, 28, 46, 9, 5))
        c.shape(h, MAIN, t=1)
        c.shape(f(line(39, 27, 40, 24, 5)), SEC, t=1)
        c.shape(f(ell(43, 3, 50, 10)), SEC, t=1)
        c.px(f({(42, 20), (43, 17), (44, 14)}), MAIN[2])
        c.px(f({(45, 5)}), W)

    # ---------------- kulpase ----------------
    c = new('gad_marbles')
    bag = ell(8, 30, 40, 61) | poly([(18, 32), (20, 22), (30, 22), (32, 32)])
    c.shape(bag, MAIN, t=2)
    c.shape(poly([(17, 22), (33, 22), (35, 17), (30, 19), (25, 16), (20, 19), (15, 17)]), MAIN, t=1)
    c.shape(rect(18, 23, 32, 25), SEC, t=1)
    c.shape(pline([(32, 24), (38, 27), (40, 33)], 1), SEC, t=1)
    c.shape(ell(38, 33, 42, 37), YEL, t=1)
    c.px([(14, 40), (15, 38), (16, 37), (13, 43)], W)
    c.px([(22, 30), (24, 34), (28, 31), (20, 44), (30, 50), (18, 52), (26, 56)], MAIN[2])
    c.shape(poly([(22, 42), (24, 46), (28, 46), (25, 49), (26, 53), (22, 50), (18, 53), (19, 49), (16, 46), (20, 46)]), SEC,
            ol=None, t=1)
    for (x, y, col) in ((42, 51, BLUE), (51, 53, RED), (46, 43, GRN), (55, 45, YEL), (36, 55, TEAL)):
        c.shape(ell(x - 4, y - 4, x + 4, y + 4), col, t=1)
        c.px([(x - 1, y), (x, y + 1), (x + 1, y - 1), (x + 2, y)], W if col is not YEL else ORANGE[1])
        c.px([(x - 2, y - 2), (x - 1, y - 3)], W)
    # ligger pa marken: justera sa nedersta kulan nar y=61
    # ---------------- ritplatta med tva vred ----------------
    c = new('gad_drawboard')
    m = rect(5, 17, 58, 61, r=3)
    c.shape(m, MAIN, t=2)
    c.shape(rect(11, 22, 52, 47, r=1), GREY, ol=MAIN[2], t=1)
    c.fill(rect(12, 23, 51, 46), hx('c4bdb0'))
    c.fill(rect(12, 23, 51, 23), GREY[1])
    d = pline([(15, 43), (15, 34), (22, 28), (29, 34), (29, 43), (15, 43)]) | pline([(20, 43), (20, 38), (24, 38), (24, 43)])
    d |= pline([(29, 40), (36, 40), (36, 30), (40, 26), (44, 30), (44, 40), (48, 40)])
    d |= ring(42, 25 - 1, 48, 30 - 1, 1) - rect(42, 27, 48, 31)
    c.px(d, DGREY[2])
    for x in (9, 48):
        c.shape(ell(x, 50, x + 7, 57), WHITE, t=1)
        c.px([(x + 3, 51), (x + 3, 52), (x + 4, 51)], GREY[1])
    c.fill(rect(22, 51, 42, 56), SEC[1])
    c.fill(rect(22, 56, 42, 56), SEC[2])
    c.px([(25, 53), (27, 53), (29, 53), (31, 53), (33, 53), (35, 53), (37, 53), (39, 53)], SEC[0])
    c.px([(8, 19), (9, 19), (10, 19), (7, 20)], W)

    # ---------------- lerburkar ----------------
    c = new('gad_clay')

    def tub(x, y, col, lid=True, w=18, h=15):
        c.shape(rect(x, y, x + w - 1, y + h - 1, r=1), col, t=2)
        c.fill(rect(x + 3, y + 5, x + w - 4, y + h - 5), W)
        c.fill(rect(x + 5, y + 7, x + w - 6, y + h - 7), col[1])
        c.px([(x + 3, y + 5)], WHITE[2])
        if lid:
            c.shape(rect(x - 1, y - 4, x + w, y - 1, r=1), col, t=1)
            c.px([(x + 1, y - 3), (x + 2, y - 3)], W)

    tub(4, 46, MAIN)
    tub(26, 46, SEC, lid=False)
    tub(14, 26, YEL)
    # oppen burk med lerklump och en liten lerorm
    c.shape(ell(26, 39, 43, 47), SEC, t=1)
    c.shape(ell(29, 36, 40, 44), SEC, t=1)
    c.px([(31, 38), (32, 37)], W)
    sn = pline([(47, 60), (52, 57), (56, 60), (59, 55), (57, 49)], 3)
    c.shape(sn, GRN, t=1)
    c.shape(ell(54, 44, 60, 50), GRN, t=1)
    c.px([(56, 46), (59, 46)], OUT)
    c.put(57, 49, RED[1])
    c.shape(rect(45, 40, 51, 43, r=1), flat(SEC[2]), t=1)     # locket bredvid

    # ---------------- fingersnurra ----------------
    c = new('gad_spinner')
    cx, cy = 32, 46
    m = ell(cx - 7, cy - 7, cx + 7, cy + 7)
    lob = []
    for k in range(3):
        a = -math.pi / 2 + k * 2 * math.pi / 3
        lx, ly = int(round(cx + 14 * math.cos(a))), int(round(cy + 14 * math.sin(a)))
        lob.append((lx, ly))
        m |= ell(lx - 8, ly - 8, lx + 8, ly + 8)
        m |= line(cx, cy, lx, ly, 9)
    c.shape(m, MAIN, t=2)
    for (lx, ly) in lob:
        c.shape(ell(lx - 5, ly - 5, lx + 5, ly + 5), SEC, t=1)
        c.shape(ell(lx - 2, ly - 2, lx + 2, ly + 2), METAL, t=1)
    c.shape(ell(cx - 5, cy - 5, cx + 5, cy + 5), METAL, t=1)
    c.shape(ell(cx - 2, cy - 2, cx + 2, cy + 2), YEL, t=1)
    c.px([(cx - 3, cy - 3), (cx - 2, cy - 4)], W)
    c.px([(26, 24), (27, 23), (12, 46), (13, 45)], W)
    c.px([(8, 34), (9, 31), (55, 34), (54, 31)], GREY[0])

    # ---------------- bubbelplatta ----------------
    c = new('gad_popit')
    m = rect(8, 13, 55, 61, r=5)
    c.shape(m, MAIN, t=2)
    rows = [RED, ORANGE, YEL, GRN, BLUE]
    popped = {(1, 0), (3, 2), (0, 3), (4, 4), (2, 1)}
    for j in range(5):
        for i in range(5):
            x, y = 11 + i * 9, 17 + j * 9
            col = rows[j]
            b = ell(x, y, x + 6, y + 6)
            if (i, j) in popped:
                c.shape(b, (col[2], col[1], col[0]), ol=MAIN[2], t=1)
            else:
                c.shape(b, col, ol=MAIN[2], t=1)
                c.px([(x + 2, y + 1), (x + 1, y + 2)], W)
    c.px([(10, 16), (11, 15), (12, 14)], W)

    # ---------------- slimeburk ----------------
    c = new('gad_slime')
    c.shape(rect(41, 54, 58, 61, r=1), SEC, t=1)                # locket bredvid
    c.px([(43, 56), (46, 56), (49, 56), (52, 56), (55, 56)], SEC[2])
    jar = rect(12, 32, 44, 61, r=3)
    c.shape(jar, GLASS, t=2)
    sl = rect(14, 36, 42, 59, r=2)
    c.shape(sl, MAIN, ol=None, t=2)
    top = ell(10, 22, 46, 40) | ell(6, 30, 18, 48) | rect(8, 36, 14, 52, r=2) | ell(38, 28, 50, 44) | rect(44, 36, 48, 46,
                                                                                                           r=1)
    c.shape(top, MAIN, t=2)
    c.shape(rect(11, 33, 45, 35), GLASS, ol=None, t=1)
    c.fill(rect(11, 33, 45, 33) - top, GLASS[0])
    c.shape(top & rect(0, 0, 63, 33) | ell(6, 30, 18, 48) | rect(8, 36, 14, 52, r=2) | ell(40, 30, 50, 44) | rect(44, 36, 48,
                                                                                                             46, r=1),
            MAIN, ol=None, t=2)
    for x in (22, 32):
        c.shape(ell(x, 25, x + 7, 32), WHITE, t=1)
        c.fill(rect(x + 3, 28, x + 5, 30), OUT)
        c.put(x + 3, 28, W)
    c.px([(27, 35), (28, 36), (29, 36), (30, 36), (31, 35)], MAIN[2])
    c.px([(15, 26), (16, 25), (17, 24), (9, 36), (9, 37)], W)
    c.px([(18, 44), (19, 43), (16, 50), (38, 52), (36, 46)], MAIN[0])
    c.px([(40, 40), (40, 41), (40, 42), (40, 48), (40, 49)], W)
    c.shape(rect(20, 46, 36, 55, r=1), WHITE, ol=MAIN[2], t=1)    # etikett
    c.shape(ell(25, 48, 31, 53), SEC, ol=None, t=1)

    # ---------------- digitalt husdjur i agg ----------------
    c = new('gad_petegg')
    c.shape(ring(27, 2, 36, 11, 2), METAL, t=1)
    c.shape(rect(30, 10, 33, 14), METAL, t=1)
    m = ell(13, 13, 50, 61) | ell(16, 11, 47, 40)
    c.shape(m, MAIN, t=2)
    zig = set()
    for x in range(13, 51):
        yy = 43 + (abs((x % 8) - 4))
        zig |= {(x, yy), (x, yy + 1), (x, yy + 2)}
    c.shape(zig & m, SEC, ol=None, t=1)
    c.shape(rect(20, 20, 43, 40, r=2), WHITE, ol=MAIN[2], t=1)
    c.shape(rect(22, 22, 41, 38), flat(hx('b8e07a')), t=1)
    pet = ["...11...", "..1111..", ".1101111", "11111111", ".111111.", "..1..1.."]
    for j, row in enumerate(pet):
        for i, v in enumerate(row):
            if v == '1':
                c.fill(rect(24 + i * 2, 25 + j * 2, 25 + i * 2, 26 + j * 2), DGRN[2])
    c.px([(38, 24), (39, 24), (38, 25), (39, 36), (37, 36)], DGRN[1])
    for x in (22, 30, 38):
        c.shape(ell(x, 51, x + 4, 55), YEL, t=1)
        c.put(x + 1, 52, W)
    c.px([(19, 17), (20, 16), (21, 15), (22, 15)], W)

    # ---------------- pratande uggleleksak ----------------
    c = new('gad_owl')
    c.shape(sym(ell(34, 57, 42, 61)), ORANGE, t=1)
    c.pxs([(36, 60), (39, 60)], ORANGE[2])
    c.shape(sym(poly([(46, 34), (54, 40), (55, 50), (50, 54), (46, 50)])), SEC, t=1)
    c.pxs([(50, 42), (51, 45), (50, 48)], SEC[2])
    m = ell(13, 14, 51, 60) | sym(poly([(15, 26), (13, 8), (17, 8), (26, 16)]))
    c.shape(m, MAIN, t=2)
    c.shape(ell(21, 36, 43, 58), WHITE, ol=MAIN[2], t=2)
    for y in range(44, 55, 3):
        for x in range(27, 38, 3):
            c.put(x + (y % 2), y, GREY[1])
    for y in (39, 41):
        for x in range(25, 40, 4):
            c.px([(x, y), (x + 1, y + 1), (x + 2, y)], WHITE[2])
    for x0 in (16, 33):
        c.shape(ell(x0, 18, x0 + 14, 32), SEC, ol=MAIN[2], t=1)
        c.shape(ell(x0 + 2, 20, x0 + 12, 30), WHITE, t=1)
        c.fill(ell(x0 + 5, 23, x0 + 9, 27), OUT)
        c.px([(x0 + 5, 23), (x0 + 6, 23), (x0 + 5, 24)], W)
        c.fill({(x, y) for (x, y) in ell(x0 + 2, 20, x0 + 12, 30) if y <= 21}, PINK[1])   # ogonlock
    c.shape(poly([(29, 29), (35, 29), (32, 35)]), ORANGE, t=1)
    c.put(31, 30, YEL[0])
    c.pxs([(15, 11), (15, 12)], MAIN[0])
    c.px([(28, 15), (30, 16), (32, 15), (34, 16), (36, 15)], MAIN[2])
    c.shape(ell(30, 55, 34, 58), RED, t=1)       # prata-knapp

    # ---------------- robotvalp ----------------
    c = new('gad_robodog')
    c.shape(pline([(12, 38), (7, 32), (6, 26)], 2), METAL, t=1)                 # svansantenn
    c.shape(ell(4, 22, 8, 26), RED, t=1)
    for x in (16, 36):                                                            # bortre ben
        c.shape(rect(x, 48, x + 4, 60), DGREY, t=1)
    body = rect(11, 34, 42, 50, r=3)
    c.shape(body, WHITE, t=2)
    c.shape(rect(17, 38, 30, 46, r=1), MAIN, t=1)
    c.px([(19, 40), (20, 40), (22, 40), (23, 40), (25, 40), (26, 40)], MAIN[2])
    c.px([(19, 43), (21, 43)], YEL[1])
    c.fill(rect(24, 43, 27, 43), SEC[1])
    for x in (11, 31):                                                            # narmre ben
        c.shape(rect(x, 46, x + 6, 56, r=1), WHITE, t=1)
        c.shape(ell(x, 44, x + 6, 50), MAIN, t=1)
        c.put(x + 3, 47, METAL[0])
        c.shape(rect(x - 1, 56, x + 8, 61, r=1), SEC, t=1)
        c.px([(x + 1, 59), (x + 4, 59)], SEC[2])
    c.shape(rect(38, 30, 44, 38), METAL, t=1)                                     # hals
    c.px([(39, 32), (41, 32), (43, 32), (39, 35), (41, 35), (43, 35)], METAL[2])
    c.shape(poly([(36, 14), (40, 6), (44, 8), (43, 18)]), MAIN, t=1)              # ora
    head = rect(36, 14, 58, 32, r=3) | rect(50, 22, 61, 32, r=2)
    c.shape(head, WHITE, t=2)
    c.shape(rect(40, 17, 55, 22, r=1), flat(OUT2), t=1)                           # visir
    c.fill(rect(43, 18, 45, 21), SEC[1])
    c.fill(rect(50, 18, 52, 21), SEC[1])
    c.px([(43, 18), (50, 18)], W)
    c.shape(ell(58, 23, 61, 26), BLACK, ol=None, t=1)
    c.px(pline([(52, 29), (56, 30), (60, 29)]), OUT2)
    c.shape(rect(54, 30, 56, 33), PINK, t=1)
    c.px([(38, 16), (39, 15), (13, 36), (14, 35)], W)
    c.px([(36, 26), (37, 26)], RED[1])

    # ---------------- fickspel (liggande, egen paahittad skarm) ----------------
    c = new('gad_handheld')
    m = rect(3, 26, 60, 61, r=7)
    c.shape(m, MAIN, t=2)
    c.shape(rect(19, 30, 44, 54, r=1), DGREY, t=1)
    scr = rect(21, 32, 42, 52)
    c.fill(scr, hx('b8e07a'))
    c.fill(rect(21, 32, 42, 32), GRN[1])
    for x in range(22, 42, 4):                                                    # spelet: fanga stjarnor med en korg
        c.fill(rect(x, 50, x + 2, 51), DGRN[1])
    c.px([(29, 47), (30, 48), (31, 48), (32, 48), (33, 48), (34, 47), (29, 46), (34, 46)], DGRN[2])   # korgen
    for (x, y) in ((25, 36), (37, 39), (31, 41), (39, 34)):
        c.px([(x, y), (x - 1, y + 1), (x + 1, y + 1), (x, y + 2), (x, y + 1)], DGRN[2])
    c.px([(22, 34), (23, 34), (24, 34), (26, 34), (27, 34)], DGRN[1])
    for y in (36, 46):                                                            # tva runda knappar till vanster
        c.shape(ell(8, y, 14, y + 6), SEC, t=1)
        c.put(10, y + 2, W)
    c.shape(ell(47, 38, 57, 48), SEC, t=1)                                        # en stor till hoger
    c.px([(50, 41), (51, 40)], W)
    c.shape(ell(50, 51, 54, 55), YEL, t=1)
    for x in (48, 51, 54):
        c.px([(x, 31), (x, 33)], MAIN[2])
    c.px([(8, 31), (9, 30), (10, 29), (11, 29)], W)
    c.px([(27, 57), (28, 57), (29, 57), (33, 57), (34, 57), (35, 57)], MAIN[2])

    # ---------------- gunghast ----------------
    c = new('gad_horse')
    rock = ring(4, 30, 59, 61, 3)
    rock = {(x, y) for (x, y) in rock if y >= 52}
    c.shape(rock, WOOD, t=1)
    c.px([(12, 57), (22, 60), (40, 60), (50, 57)], WOOD[2])
    c.shape(poly([(13, 30), (8, 33), (6, 42), (9, 43), (11, 36), (15, 34)]), SEC, t=1)      # svans
    for a in ((18, 40, 14, 56), (40, 40, 46, 56)):
        c.shape(line(a[0], a[1], a[2], a[3], 3), flat(MAIN[2]), t=1)
    for a in ((22, 40, 22, 57), (36, 40, 38, 57)):
        c.shape(line(a[0], a[1], a[2], a[3], 4), MAIN, t=1)
    body = ell(13, 28, 44, 44) | poly([(34, 34), (40, 16), (48, 14), (46, 36)])
    head = poly([(39, 16), (42, 10), (46, 8), (56, 18), (57, 23), (52, 25), (46, 21), (42, 22)])
    c.shape(body | head, MAIN, t=2)
    c.shape(poly([(44, 6), (45, 2), (48, 7)]), MAIN, t=1)                        # ora
    mane = poly([(41, 8), (45, 7), (42, 14), (40, 24), (36, 30), (35, 24), (38, 14)])
    c.shape(mane, SEC, t=1)
    c.px([(40, 12), (39, 17), (38, 22)], SEC[2])
    c.fill(rect(49, 15, 50, 17), OUT)
    c.put(49, 15, W)
    c.px([(55, 21), (54, 23), (53, 23)], MAIN[2])
    c.shape(rect(41, 17, 47, 18), WOOD, t=1)                                       # handtagspinne
    c.shape(poly([(22, 27), (34, 27), (35, 33), (33, 37), (23, 37), (21, 33)]), RED, t=1)   # sadel
    c.px([(23, 36), (26, 36), (29, 36), (32, 36)], YEL[1])
    c.px(pline([(50, 20), (46, 26), (40, 30)]), YEL[2])                           # tygel
    c.px([(16, 32), (17, 31), (18, 30)], W)
    c.pxs([], W)

    # ---------------- dragdjur: anka pa hjul ----------------
    c = new('gad_duck')
    c.shape(pline([(52, 50), (58, 40), (60, 30)], 1), flat(WHITE[1]), t=1)
    c.shape(ring(57, 23, 62, 29, 2), RED, t=1)
    c.shape(rect(8, 49, 52, 54, r=1), WOOD, t=1)
    c.px([(14, 51), (24, 52), (36, 51), (46, 52)], WOOD[2])
    for x in (17, 43):
        c.shape(ell(x - 6, 50, x + 5, 61), RED, t=1)
        c.shape(ell(x - 2, 54, x + 1, 57), YEL, ol=RED[2], t=1)
    body = ell(12, 28, 46, 49) | poly([(12, 38), (5, 28), (10, 27), (18, 32)])
    c.shape(body, MAIN, t=2)
    c.shape(ell(32, 12, 50, 30), MAIN, t=2)
    c.shape(poly([(48, 20), (58, 22), (58, 25), (48, 27)]), ORANGE, t=1)
    c.px([(50, 24), (51, 24), (52, 24), (53, 24), (54, 24)], ORANGE[2])
    c.fill(rect(42, 17, 44, 20), OUT)
    c.px([(42, 17), (43, 17)], W)
    c.shape(poly([(18, 34), (34, 33), (36, 40), (28, 45), (18, 42)]), SEC, t=1)
    c.px([(22, 38), (26, 39), (30, 38), (23, 41), (27, 42)], SEC[2])
    c.px([(36, 16), (37, 15), (38, 14), (16, 32), (17, 31)], W)
    c.shape(poly([(38, 12), (40, 8), (42, 11), (44, 8), (45, 13)]), MAIN, t=1)
    c.px([(45, 24), (44, 25)], PINK[1])

    # ---------------- sparkcykel ----------------
    c = new('gad_scooter')
    c.shape(line(46, 52, 41, 10, 3), METAL, t=1)
    c.shape(rect(33, 7, 50, 10, r=1), METAL, t=1)
    c.shape(rect(31, 6, 36, 11, r=1), SEC, t=1)
    c.shape(rect(47, 6, 52, 11, r=1), SEC, t=1)
    c.px([(32, 8), (48, 8)], W)
    c.shape(ell(39, 20, 45, 24), YEL, t=1)                                         # ringklocka
    c.put(41, 21, W)
    c.shape(poly([(8, 49), (40, 49), (46, 44), (50, 46), (44, 55), (8, 55)]), MAIN, t=1)
    c.fill(rect(10, 50, 38, 50), SEC[1])
    c.px([(x, 50) for x in range(11, 38, 3)], SEC[2])
    c.shape(poly([(4, 47), (14, 47), (16, 51), (4, 51)]), MAIN, t=1)               # bakskarm
    for x in (10, 50):
        c.shape(ell(x - 6, 50, x + 5, 61), BLACK, t=1)
        c.shape(ell(x - 3, 53, x + 2, 58), SEC, ol=BLACK[2], t=1)
        c.put(x - 1, 55, W)
    c.px([(42, 20), (43, 28), (44, 36), (45, 44)], METAL[0])
    c.px([(20, 52), (21, 52), (22, 52)], W)

    # ---------------- samlarkort ----------------
    c = new('gad_cards')

    def card(pts, ramp, face=False):
        m = poly(pts)
        c.shape(m, ramp, t=1)
        return m

    b1 = card([(6, 22), (30, 14), (42, 52), (18, 60)], MAIN)
    for (x, y) in b1:
        if (x + y) % 6 == 0 and (x + 1, y) in b1 and (x - 1, y) in b1:
            c.put(x, y, MAIN[0])
    c.shape(ell(19, 32, 29, 42) & b1, SEC, ol=None, t=1)
    b2 = card([(14, 16), (40, 14), (44, 56), (18, 58)], SEC)
    c.fill({(x, y) for (x, y) in b2 if (x // 3 + y // 3) % 2 == 0 and (x + 2, y) in b2 and (x - 2, y) in b2
            and (x, y - 2) in b2 and (x, y + 2) in b2}, SEC[0])
    f = card([(24, 12), (52, 16), (48, 61), (20, 57)], WHITE)
    pic = poly([(27, 19), (48, 22), (46, 42), (25, 39)])
    c.shape(pic, BLUE, ol=MAIN[1], t=1)
    c.shape(ell(30, 25, 43, 39), GRN, t=1)                                         # paahittat monster
    c.shape(poly([(31, 27), (30, 22), (34, 25)]), GRN, t=1)
    c.shape(poly([(41, 27), (43, 22), (39, 25)]), GRN, t=1)
    c.shape(ell(33, 28, 36, 31), WHITE, ol=None, t=1)
    c.shape(ell(38, 29, 41, 32), WHITE, ol=None, t=1)
    c.px([(35, 30), (39, 31)], OUT)
    c.px([(34, 35), (35, 36), (36, 36), (37, 36), (38, 36), (39, 35)], OUT)
    c.px([(36, 37)], W)
    c.fill(rect(26, 44, 44, 45), MAIN[1])
    c.px([(26, 48), (28, 48), (30, 48), (32, 48), (34, 48), (38, 49), (40, 49), (26, 51), (28, 51), (30, 51), (32, 52),
          (36, 52)], GREY[1])
    for i in range(3):
        c.px([(27 + i * 4, 55), (26 + i * 4, 56), (27 + i * 4, 56), (28 + i * 4, 56), (27 + i * 4, 57)], YEL[2])
    c.shape(ell(42, 51, 47, 56), RED, t=1)
    c.put(44, 53, W)
    c.px([(26, 15), (27, 15), (28, 15)], MAIN[1])

    # ---------------- overraskningsboll ----------------
    c = new('gad_surprise')
    m = ell(11, 21, 52, 61)
    c.shape(m, MAIN, t=2)
    low = {(x, y) for (x, y) in m if y >= 42 + (1 if (x // 3) % 2 else -1)}
    c.shape(low, SEC, ol=None, t=2)
    c.px([(x, 42 + (1 if (x // 3) % 2 else -1) - 1) for x in range(12, 52) if (x, 41) in m], MAIN[2])
    c.shape(ell(24, 26, 40, 40), WHITE, ol=MAIN[2], t=1)
    glyph(c, '?', 30, 30, MAIN[1])
    c.px([(16, 30), (17, 28), (18, 27), (19, 26), (15, 33)], W)
    for (x, y) in ((20, 50), (30, 54), (42, 49), (36, 46), (25, 46)):
        c.px([(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], YEL[1])
        c.put(x, y, W)
    for (x, y) in ((8, 14), (54, 12), (57, 30), (5, 34)):
        c.px([(x, y - 2), (x, y - 1), (x, y), (x, y + 1), (x, y + 2), (x - 2, y), (x - 1, y), (x + 1, y), (x + 2, y)], YEL[1])
        c.put(x, y, W)
    c.shape(rect(30, 17, 33, 21), YEL, t=1)

    # ---------------- blindbox: lada + litet monster ----------------
    c = new('gad_blindbox')
    c.shape(poly([(6, 34), (2, 24), (22, 20), (26, 30)]), SEC, t=1)                 # uppfalld flik
    box = rect(6, 34, 34, 61)
    side = poly([(34, 34), (40, 29), (40, 56), (34, 61)])
    c.shape(side, flat(MAIN[2]), t=1)
    c.shape(poly([(6, 34), (12, 29), (40, 29), (34, 34)]), flat(OUT2), t=1)
    c.shape(box, MAIN, t=2)
    c.shape(ell(12, 39, 28, 55), WHITE, ol=MAIN[2], t=1)
    glyph(c, '?', 18, 44, SEC[2])
    c.fill(rect(6, 57, 34, 58), SEC[1])
    c.px([(8, 36), (9, 36), (10, 36)], W)
    # monstret
    c.shape(sym(rect(48, 57, 51, 61, r=0), 49) , GRN, t=1)
    mm = ell(41, 36, 59, 58)
    c.shape(mm | {(44, 35), (45, 34), (55, 34), (56, 35), (50, 35)}, GRN, t=2)
    c.shape(poly([(43, 37), (41, 31), (46, 35)]), YEL, t=1)
    c.shape(poly([(57, 37), (59, 31), (54, 35)]), YEL, t=1)
    c.shape(ell(44, 40, 50, 46), WHITE, t=1)
    c.shape(ell(51, 41, 56, 46), WHITE, t=1)
    c.fill(rect(47, 42, 48, 44), OUT)
    c.fill(rect(53, 43, 54, 44), OUT)
    c.px(pline([(45, 51), (48, 53), (53, 53), (56, 51)]), OUT)
    c.px([(48, 54), (52, 54)], W)
    c.px([(43, 48), (57, 49), (50, 56)], DGRN[1])
    c.shape(sym(rect(53, 57, 56, 61, r=0), 50), GRN, t=1)

    # ---------------- husdjurssten ----------------
    c = new('gad_rock')
    c.shape(rect(6, 47, 57, 61, r=2), MAIN, t=2)                                    # liten lada/bo
    c.fill(rect(8, 55, 55, 56), SEC[1])
    c.px([(x, 56) for x in range(8, 56, 2)], SEC[2])
    for x in range(8, 56, 3):                                                       # halm
        c.shape(line(x, 49, x + (x % 4) - 2, 43, 1), YEL, t=1)
    rock = poly([(14, 50), (11, 38), (16, 26), (28, 20), (42, 22), (51, 32), (52, 44), (48, 50)])
    c.shape(rock, GREY, t=2)
    c.px([(20, 30), (21, 29), (22, 28), (40, 40), (41, 41), (44, 36), (18, 44), (30, 46), (31, 46), (36, 26)], GREY[2])
    c.px([(19, 28), (20, 27), (24, 24), (25, 24)], W)
    for x0 in (20, 33):
        c.shape(ell(x0, 29, x0 + 9, 38), WHITE, t=1)
        c.fill(ell(x0 + 4, 32, x0 + 7, 36), OUT)
        c.put(x0 + 4, 33, W)
    c.px(pline([(27, 42), (30, 44), (34, 44), (37, 42)]), OUT2)
    c.pxs([], W)
    c.px([(18, 40), (19, 41), (20, 40), (42, 41), (43, 42), (44, 41)], PINK[1])
    c.shape({(40, 21), (41, 20), (42, 21), (39, 19), (39, 23), (43, 19), (43, 23), (38, 20), (38, 22), (44, 20), (44, 22),
             (41, 21), (41, 22)}, SEC, t=1)                                           # rosett
    for x in range(8, 56, 5):
        c.px([(x, 48), (x + 1, 47)], YEL[1])

    # ---------------- minnesspel: rund skiva med fyra knappar ----------------
    c = new('gad_memory')
    c.shape(ell(6, 24, 57, 61), flat(BLACK[2]), t=1)
    m = ell(6, 19, 57, 56)
    c.shape(m, BLACK, t=2)
    inner = ell(9, 22, 54, 53)
    quad = [(PURP, lambda x, y: x < 31 and y < 37), (TEAL, lambda x, y: x > 32 and y < 37),
            (ORANGE, lambda x, y: x < 31 and y > 38), (YEL, lambda x, y: x > 32 and y > 38)]
    for col, fn in quad:
        q = {(x, y) for (x, y) in inner if fn(x, y)} - ell(23, 30, 40, 45)
        c.shape(q, col, ol=None, t=2)
    lit = {(x, y) for (x, y) in inner if x > 32 and y < 37} - ell(23, 30, 40, 45)
    c.px([(x, y) for (x, y) in lit if (x + y) % 2 == 0 and (x, y - 3) in lit and (x + 3, y) in lit], W)   # tand knapp
    c.shape(ell(25, 32, 38, 43), MAIN, t=1)
    c.shape(ell(29, 35, 34, 40), SEC, t=1)
    c.px([(15, 28), (16, 27), (17, 26), (18, 26)], W)
    c.px([(46, 20), (48, 18), (50, 20), (52, 17)], TEAL[0])

    # ---------------- gummibandsvavare ----------------
    c = new('gad_loom')
    board = poly([(8, 30), (50, 30), (58, 52), (2, 52)])
    c.shape(poly([(2, 52), (58, 52), (58, 56), (2, 56)]), GREY, t=1)
    c.shape(board, WHITE, t=1)
    cols5 = [RED, YEL, SEC, GRN, MAIN]
    pegs = []
    for j, y in enumerate((33, 40, 47)):
        row = []
        for i in range(6):
            x = 12 + i * 7 + (j - 1) * (i - 2.5) * 0.9
            row.append((int(round(x)), y))
        pegs.append(row)
    for j in range(2):
        for i in range(6):
            a = pegs[j][i]
            b = pegs[j + 1][min(5, i + (1 if j == 0 else 0))] if i % 2 == 0 else pegs[j + 1][i]
            c.px(line(a[0], a[1], b[0], b[1], 1), cols5[(i + j) % 5][1])
            c.px(line(a[0] + 1, a[1], b[0] + 1, b[1], 1), cols5[(i + j) % 5][2])
    for row in pegs:
        for (x, y) in row:
            c.shape(rect(x - 1, y - 4, x + 1, y), MAIN, t=1)
            c.put(x - 1, y - 4, W)
    # krok och fardigt armband
    c.shape(pline([(52, 26), (58, 12), (56, 9), (54, 11)], 1), METAL, t=1)
    c.shape(rect(50, 24, 54, 30, r=1), SEC, t=1)
    br = ring(20, 53, 44, 61, 2)
    c.shape(br, RED, t=1)
    for (x, y) in br:
        k = int((math.atan2(y - 57, x - 32) + math.pi) / (math.pi / 6))
        c.put(x, y, cols5[k % 5][1])
    c.px([(6, 20), (9, 17), (12, 21)], YEL[1])
    c.shape(ring(4, 14, 9, 19, 2), SEC, t=1)
    c.shape(ring(11, 18, 16, 23, 2), RED, t=1)
    c.shape(ring(16, 12, 21, 17, 2), YEL, t=1)

    # ---------------- rullskridskor ----------------
    c = new('gad_skates')

    def skate(dx, dy, ramp, back=False):
        boot = poly([(14, 16), (28, 16), (29, 34), (44, 38), (50, 44), (50, 50), (12, 50)])
        boot = shift(boot, dx, dy)
        c.shape(boot, ramp if not back else flat(ramp[2]), t=2)
        if not back:
            c.fill(shift(rect(14, 16, 28, 19), dx, dy) & boot, SEC[1])
            c.fill(shift(rect(14, 19, 28, 19), dx, dy) & boot, SEC[2])
            for k in range(5):
                x, y = 27 + dx + k * 3, 24 + dy + k * 3
                c.px([(x, y), (x - 1, y + 1), (x - 2, y + 2), (x + 1, y - 1)], W)
                c.put(x - 3, y + 2, WHITE[2])
            c.shape(shift(poly([(20, 14), (22, 9), (24, 14)]), dx, dy), W, t=1)       # rosett
            c.shape(shift(poly([(24, 14), (27, 10), (28, 15)]), dx, dy), W, t=1)
            c.px(shift({(16, 24), (17, 23), (16, 30), (16, 36), (20, 46), (30, 46)}, dx, dy), ramp[0])
            c.px(shift({(15, 22), (16, 21)}, dx, dy), W)
        c.shape(shift(rect(11, 50, 52, 52), dx, dy), METAL, t=1)
        c.shape(shift(rect(50, 46, 55, 51, r=1), dx, dy), SEC if not back else flat(SEC[2]), t=1)   # bromskloss
        for x in (18, 44):
            w = shift(ell(x - 5, 52, x + 4, 61), dx, dy)
            c.shape(w, YEL if not back else flat(YEL[2]), t=1)
            c.shape(shift(ell(x - 2, 55, x + 1, 58), dx, dy), METAL, ol=ORANGE[1], t=1)

    skate(6, -6, MAIN, back=True)
    skate(-4, 0, MAIN)

    # ---------------- leksakstrumma ----------------
    c = new('gad_drum')
    c.shape(line(10, 8, 30, 26, 2), WOOD, t=1)
    c.shape(ell(7, 5, 12, 10), WOOD, t=1)
    c.shape(line(54, 8, 36, 26, 2), WOOD, t=1)
    c.shape(ell(52, 5, 57, 10), WOOD, t=1)
    body = rect(10, 30, 53, 55) | ell(10, 48, 53, 61)
    c.shape(body, MAIN, t=2)
    for i, x in enumerate(range(10, 54, 7)):
        c.px(line(x, 34, x + 3, 53) & body, SEC[1])
        c.px(line(x + 7, 34, x + 3, 53) & body, SEC[1])
        c.px(line(x + 1, 34, x + 4, 53) & body, SEC[2])
    rim_b = (ell(10, 48, 53, 61) - ell(10, 44, 53, 57)) & body
    c.shape(rim_b, YEL, ol=None, t=1)
    c.shape(ell(10, 23, 53, 37), YEL, t=1)
    c.shape(ell(12, 24, 51, 34), WHITE, ol=YEL[2], t=2)
    c.px([(20, 28), (21, 27), (22, 27), (23, 26)], W)
    c.px([(36, 31), (37, 31), (38, 30)], WHITE[2])
    c.shape(pline([(10, 34), (4, 44), (10, 54)], 1), RED, t=1)                     # barrem
    c.px([(x, 55 + (1 if 18 < x < 46 else 0) + (1 if 26 < x < 38 else 0)) for x in range(13, 51, 4)], ORANGE[1])

    # ---------------- xylofon ----------------
    c = new('gad_xylophone')
    frame = poly([(4, 40), (60, 46), (60, 56), (4, 60)])
    c.shape(frame, MAIN, t=1)
    c.px([(x, 58 - (x - 4) // 14) for x in range(6, 60, 2)], MAIN[2])
    bars = [RED, ORANGE, YEL, GRN, TEAL, BLUE, PURP]
    for i, col in enumerate(bars):
        x = 6 + i * 8
        top = 20 + i * 2
        bot = 58 - i
        c.shape(rect(x, top, x + 5, bot, r=1), col, t=1)
        c.put(x + 2, top + 3, METAL[0])
        c.put(x + 2, bot - 3, METAL[0])
        c.put(x + 3, top + 3, OUT2)
        c.put(x + 3, bot - 3, OUT2)
        c.px([(x + 1, top + 1)], W)
    c.shape(line(24, 14, 52, 6, 2), WOOD, t=1)                                      # klubba
    c.shape(ell(18, 10, 26, 18), SEC, t=1)
    c.px([(20, 12), (21, 12)], W)
    for x in (10, 52):
        c.shape(ell(x - 3, 56, x + 3, 61), RED, t=1)
        c.put(x, 58, YEL[1])

    # ---------------- leksaksteservis ----------------
    c = new('gad_tea')
    c.shape(ell(2, 54, 61, 61), SEC, t=1)                                           # bricka
    c.px([(x, 59) for x in range(8, 56, 3)], SEC[2])
    # kanna
    c.shape(ring(30, 30, 44, 46, 3), MAIN, t=1)                                     # handtag
    c.shape(poly([(12, 36), (4, 30), (3, 33), (9, 42), (13, 42)]), MAIN, t=1)       # pip
    pot = ell(10, 26, 38, 56)
    c.shape(pot, MAIN, t=2)
    c.shape(ell(16, 23, 32, 30), SEC, t=1)
    c.shape(ell(22, 18, 26, 23), YEL, t=1)
    c.put(23, 19, W)
    for (x, y) in ((18, 38), (27, 44), (30, 35)):                                    # blommor
        c.px([(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)], W)
        c.put(x, y, YEL[1])
    c.fill(band(pot, 50, 51), SEC[1])
    c.px([(14, 32), (15, 31), (16, 30), (13, 35)], W)
    # kopp pa fat
    c.shape(ell(38, 54, 60, 60), WHITE, t=1)
    c.shape(ring(53, 43, 61, 51, 2), MAIN, t=1)
    cup = {(x, y) for (x, y) in ell(41, 34, 56, 57) if y >= 43}
    c.shape(cup, MAIN, t=1)
    c.shape(ell(41, 40, 56, 46), WHITE, t=1)
    c.shape(ell(43, 42, 54, 45), flat(hx('b87a45')), ol=None, t=1)
    c.px([(44, 42), (45, 42)], hx('e8b878'))
    c.fill(band(cup, 50, 51), SEC[1])
    c.px([(47, 53), (46, 54), (48, 54), (47, 55)], W)
    c.px([(47, 36), (48, 34), (47, 32), (50, 37), (51, 35)], WHITE[1])               # anga


def build():
    gadgets()
    return T
