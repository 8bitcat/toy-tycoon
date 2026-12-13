# -*- coding: utf-8 -*-
"""7.3 Byggsatser i klickklossar (egna, utan logga) + tre losa hogar."""
from px import *

T = {}
CW, CH = 4, 3
COL = {'M': MAIN, 'S': SEC, 'R': RED, 'Y': YEL, 'G': GRN, 'g': DGRN, 'K': DGREY, 'H': WHITE, 'O': ORANGE, 'L': METAL,
       'B': BLUE, 'b': DBLUE, 'T': WOOD, 'D': DWOOD, 'P': PINK, 'E': BLACK, 'W': GLASS, 'V': PURP}
NOSTUD = set('W')


def bricks(name, rows, maxlen=4, post=None):
    c = Cv()
    T[name] = c
    ncol = max(len(r) for r in rows)
    rows = [r.ljust(ncol, '.') for r in rows]
    x0 = 32 - (ncol * CW) // 2
    y0 = 62 - len(rows) * CH

    def at(r, i):
        if r < 0 or r >= len(rows) or i < 0 or i >= ncol:
            return '.'
        return rows[r][i]

    for r, row in enumerate(rows):
        i = 0
        while i < ncol:
            ch = row[i]
            if ch == '.':
                i += 1
                continue
            j = i
            while j + 1 < ncol and row[j + 1] == ch:
                j += 1
            # dela upp i klossar, forskjutet varannan rad (forband)
            k = i
            first = True
            while k <= j:
                ln = maxlen
                if first and (r % 2 == 1) and (j - i + 1) > 2:
                    ln = max(1, maxlen // 2)
                first = False
                e = min(j, k + ln - 1)
                ramp = COL[ch]
                X0, X1 = x0 + k * CW, x0 + (e + 1) * CW - 1
                Y0 = y0 + r * CH
                for x in range(X0, X1 + 1):
                    c.put(x, Y0, ramp[0])
                    c.put(x, Y0 + 1, ramp[1])
                    c.put(x, Y0 + 2, ramp[2])
                c.put(X1, Y0, ramp[1])
                c.put(X1, Y0 + 1, ramp[2])
                c.put(X0, Y0 + 1, ramp[0])
                if ch == 'W':
                    for x in range(X0, X1 + 1):
                        for y in range(Y0, Y0 + 3):
                            c.put(x, y, GLASS[1] if (x + y) % 5 else GLASS[0])
                    c.put(X1, Y0 + 2, GLASS[2])
                k = e + 1
            i = j + 1
    # knoppar dar det ar fritt ovanfor
    for r, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == '.' or ch in NOSTUD:
                continue
            if at(r - 1, i) == '.':
                ramp = COL[ch]
                X = x0 + i * CW
                Y = y0 + r * CH - 1
                c.put(X + 1, Y, ramp[0])
                c.put(X + 2, Y, ramp[1])
    if post:
        post(c, x0, y0)
    c.outline()
    return c


def models():
    bricks('build_house', [
        ".........RR....",
        ".......SSRR....",
        ".....SSSSRR....",
        "....SSSSSSSS...",
        "...SSSSSSSSSS..",
        "..SSSSSSSSSSSS.",
        ".SSSSSSSSSSSSSS",
        "..MMMMMMMMMMMM.",
        "..MWWWMMMMWWWM.",
        "..MWWWMMMMWWWM.",
        "..MHHHMMMMHHHM.",
        "..MMMMMDDMMMMM.",
        "..MMMMMDDMMMMM.",
        "..MYRYMDDMRYRM.",
        "..MGGGMDDMGGGM.",
        "GGGGGGGGGGGGGGG",
    ], post=lambda c, x0, y0: c.px([(x0 + 8 * 4 + 2, y0 + 12 * 3 + 1)], YEL[0]))

    bricks('build_castle', [
        "......K........",
        "......KRRR.....",
        "......KRR......",
        "......K........",
        "M.M..S.S.S..M.M",
        "MMM..SSSSS..MMM",
        "MWM..SSSSS..MWM",
        "MWM..SWWWS..MWM",
        "MMM..SSSSS..MMM",
        "MMMM.M.M.M.MMMM",
        "MMMMMMMMMMMMMMM",
        "MMMSSSSSSSSSMMM",
        "MMMMMMDDDMMMMMM",
        "MWMMMDDDDDMMMWM",
        "MMMMMDDDDDMMMMM",
        "MMMMMDDDDDMMMMM",
        "GGGGBBDDDDDBBGG",
    ], post=lambda c, x0, y0: c.px([(x0 + 28, y0 + 43), (x0 + 28, y0 + 44)], YEL[1]))

    bricks('build_rocket', [
        ".......R.......",
        "......RRR......",
        "......RRR......",
        ".....RRRRR.....",
        ".....MMMMM.....",
        ".....MWWWM.....",
        ".....MWWWM.....",
        ".....MMMMM.....",
        ".....SSSSS.....",
        ".....MMMMM.....",
        ".....MHHHM.....",
        ".....MHRHM.....",
        ".....MMMMM.....",
        "....SMMMMMS....",
        "...SSMMMMMSS...",
        "..SSSMMMMMSSS..",
        "..SS.KKKKK.SS..",
        "..SS..OYO..SS..",
        "..SS...Y...SS..",
    ])

    bricks('build_car', [
        "....MMMMMMM....",
        "...MMWWMWWWM...",
        "...MMWWMWWWM...",
        ".MMMMMMMMMMMMM.",
        "RMMMMMMMMMMMMMY",
        "SSSSSSSSSSSSSSS",
        "MMEEEMMMMMEEEML",
        "..ELE.....ELE..",
        "..EEE.....EEE..",
    ])

    def robot_post(c, x0, y0):
        pass

    bricks('build_robot', [
        ".......R.......",
        ".......L.......",
        "...MMMMMMMMM...",
        "...MHHHMHHHM...",
        "...MHEHMHEHM...",
        "...MMMMMMMMM...",
        "...MMKLKLKMM...",
        "...MMMMMMMMM...",
        "......LLL......",
        "..SSMMMMMMMSS..",
        "..SSMYMRMGMSS..",
        "..LLMMMMMMMLL..",
        "..LLMMSSSMMLL..",
        "..KK.MMMMM.KK..",
        ".....LL.LL.....",
        ".....MM.MM.....",
        ".....MM.MM.....",
        "....SSS.SSS....",
    ], post=robot_post)

    bricks('build_ship', [
        ".......K.......",
        ".......KRR.....",
        ".......K.......",
        "...HHHHKHHHH...",
        "...RRRRKRRRR...",
        "...HHHEKEHHH...",
        "...RRRRKRRRR...",
        "....HHHKHHH....",
        ".......K.......",
        "TT.....K.....TT",
        "MMM....K....MMM",
        "MMMMMMMMMMMMMMM",
        ".SSSSSSSSSSSSS.",
        ".MMYMMYMMYMMYM.",
        "..MMMMMMMMMMM..",
        "BbBBBbBBBbBBBbB",
    ])

    bricks('build_dollhouse', [
        "......SS.......",
        ".....SSSS......",
        "....SSSSSS.....",
        "...SSSSSSSS....",
        "..SSSSSSSSSS...",
        ".SSSSSSSSSSSS..",
        ".MPPPPPMHHHHM..",
        ".MPWWPPMHHYHM..",
        ".MPWWPPMHRRHM..",
        ".MPPPBBMHRRRM..",
        ".MMMMMMMMMMMM..",
        ".MHHHHHMPPPPM..",
        ".MHGHHHMPWWPM..",
        ".MHTHTTMPPPPM..",
        ".MHTHTTMPDDPM..",
        ".MMMMMMMMMMMM..",
    ], maxlen=3)

    bricks('build_city', [
        ".KKKKKK........",
        ".MMMMMM........",
        ".MWMMWM........",
        ".MWMMWM........",
        ".MMMMMM...RR...",
        ".MWMMWM..SSSS..",
        ".MWMMWM.SSSSSS.",
        ".MMMMMM.SSSSSSS",
        ".MWMMWM.YHHHHH.",
        ".MWMMWMYYYWWHH.",
        ".MMMMMM.KHWWHH.",
        ".MSSSSM.KHHHDH.",
        ".MDDWWM.KHHHDH.",
        ".MDDWWM.KHHHDH.",
        "KKKKKKKKKKKKKKK",
    ], maxlen=3, post=lambda c, x0, y0: c.px([(x0 + 4 * i * 2 + 5, y0 + 43) for i in range(7)], YEL[0]))

    def dino_post(c, x0, y0):
        c.px([(x0 + 42, y0 + 4)], W)

    bricks('build_dino', [
        ".........MMMM..",
        "........MMHEMM.",
        "........MMMMMMM",
        "........MMMHRHH",
        "..S.....MMMM...",
        "..SS.S.MMMM....",
        ".MSSSSSMMMM....",
        "MMMMMMMMSSMMM..",
        "MMMMMMMMSSM.M..",
        ".MMMMMMMSSM....",
        "..MMMMMMSS.....",
        "...MMMMMMM.....",
        "....MMM.MMM....",
        "....MM...MM....",
        "....MM...MM....",
        "...MMM..MMM....",
        "GGGGGGGGGGGGGGG",
    ], maxlen=3, post=dino_post)


# ---------------------------------------------------------------- losa hogar
FONT = {
    'A': ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    'B': ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    'C': ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    'T': ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    'O': ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    'Y': ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    '?': ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
}


def glyph(c, ch, x, y, col):
    for j, row in enumerate(FONT[ch]):
        for i, v in enumerate(row):
            if v == '1':
                c.put(x + i, y + j, col)


def cube(c, x, y, s, letter, col):
    """traklots: framsida s x s med ovansida och hogersida (3/4)"""
    top = poly([(x, y), (x + 3, y - 3), (x + s + 2, y - 3), (x + s - 1, y)])
    side = poly([(x + s - 1, y), (x + s + 2, y - 3), (x + s + 2, y + s - 4), (x + s - 1, y + s - 1)])
    c.shape(top, flat(WOOD[0]), t=1)
    c.shape(side, flat(WOOD[2]), t=1)
    front = rect(x, y, x + s - 1, y + s - 1)
    c.shape(front, WOOD, t=1)
    c.fill(rect(x + 1, y + 1, x + s - 2, y + s - 2) - rect(x + 3, y + 3, x + s - 4, y + s - 4), col[1])
    c.fill(rect(x + 1, y + 1, x + s - 2, y + 2), col[0])
    c.fill(rect(x + 1, y + s - 2, x + s - 2, y + s - 2), col[2])
    glyph(c, letter, x + (s - 5) // 2, y + (s - 7) // 2, col[2])
    c.px([(x + 4, y - 2), (x + 8, y - 2), (x + 6, y - 1)], WOOD[1])   # adring
    c.px([(x + 3, y + 3), (x + 4, y + 3)], W)


def click(c, x, y, n, ramp, h=7):
    """klickkloss fran sidan med ovansida och n knoppar"""
    w = n * 5 + 1
    body = rect(x, y, x + w - 1, y + h - 1)
    for i in range(n):
        c.shape(rect(x + 1 + i * 5, y - 3, x + 4 + i * 5, y - 1), ramp, t=1)
    c.shape(body, ramp, t=1)
    c.fill(rect(x, y, x + w - 1, y), ramp[0])
    c.fill(rect(x + 1, y + 1, x + w - 2, y + 1), ramp[1])
    c.px([(x + 1, y + 2), (x + 2, y + 2)], W)


def tile(c, pts, ramp):
    m = poly(pts)
    c.shape(m, ramp, t=2)
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    inner = poly([(round(cx + (px_ - cx) * 0.62), round(cy + (py_ - cy) * 0.62)) for px_, py_ in pts])
    c.fill(inner & m, ramp[0])
    for (x, y) in inner & m:
        if (x - y) % 7 == 0:
            c.put(x, y, W)
        elif (x - y) % 7 == 1:
            c.put(x, y, ramp[1])
    for a, b in zip(pts, pts[1:] + pts[:1]):
        mx, my = (a[0] + b[0]) // 2, (a[1] + b[1]) // 2
        px2 = round(mx + (cx - mx) * 0.14)
        py2 = round(my + (cy - my) * 0.14)
        if (px2, py2) in m:
            c.put(px2, py2, METAL[0])


def piles():
    c = Cv()
    T['bricks_wood'] = c
    cube(c, 3, 46, 16, 'T', RED)
    cube(c, 22, 46, 16, 'O', BLUE)
    cube(c, 41, 46, 16, 'Y', GRN)
    cube(c, 12, 27, 16, 'A', MAIN)
    cube(c, 32, 27, 16, 'B', SEC)
    cube(c, 22, 8, 16, 'C', YEL)

    c = Cv()
    T['bricks_click'] = c
    click(c, 22, 31, 2, YEL)
    click(c, 12, 41, 4, MAIN)
    click(c, 36, 41, 2, GRN)
    click(c, 4, 51, 3, SEC)
    click(c, 22, 51, 4, RED)
    click(c, 45, 51, 3, MAIN)
    # en platt 2x2 sedd ovanifran, lutad mot hogen
    m = poly([(46, 30), (58, 33), (55, 45), (43, 42)])
    c.shape(m, SEC, t=1)
    for (x, y) in ((47, 33), (53, 35), (46, 38), (52, 40)):
        c.shape(ell(x, y, x + 3, y + 3), SEC, ol=SEC[2], t=1)
        c.put(x + 1, y + 1, W)
    # en los etta framfor
    click(c, 13, 34, 1, BLUE)
    c.p = {(x, y + 4): v for (x, y), v in c.p.items()}

    c = Cv()
    T['bricks_magnet'] = c
    tile(c, [(6, 40), (26, 40), (26, 60), (6, 60)], MAIN)
    tile(c, [(28, 40), (48, 40), (48, 60), (28, 60)], SEC)
    tile(c, [(6, 38), (26, 38), (16, 20)], YEL)
    tile(c, [(28, 38), (48, 38), (38, 20)], GRN)
    tile(c, [(18, 20), (36, 20), (27, 36)], MAIN)
    tile(c, [(50, 48), (61, 44), (61, 58), (50, 61)], RED)
    tile(c, [(40, 18), (50, 38), (59, 30)], SEC)


def build():
    models()
    piles()
    return T
