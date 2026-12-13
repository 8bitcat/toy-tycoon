# -*- coding: utf-8 -*-
"""Figurriggen: en bildruta 24x36, ark 96x108 (4 kolumner x 3 rader)."""
from lib import Cv, R, OUT, box, ell

SKIN = [('#f6c9a3', '#e0a47c'), ('#e0a47c', '#b8774f'), ('#b8774f', '#8a5236'),
        ('#8a5236', '#5c3524'), ('#5c3524', '#3d2420')]
BLUSH = ['#f29bb5', '#d9806e', '#a85a42', '#74402e', '#4a2a22']
MOUTH = ['#a8323a', '#a8323a', '#5c3524', '#3d2420', '#2b1d2e']
HAIR = {  # (blänk, mellan, skugga)
    'black': ('#4b3d52', '#2e2224', '#2e2224'), 'dbrown': ('#9a5c2e', '#5a3a24', '#2e2224'),
    'brown': ('#c07a3a', '#9a5c2e', '#5a3a24'), 'blond': ('#e8d07a', '#d9a441', '#9a5c2e'),
    'lblond': ('#fff3a8', '#e8d07a', '#d9a441'), 'red': ('#ee7b3a', '#b8432f', '#7a2c24'),
    'ink': ('#615a8a', '#3b3b52', '#2e2224'), 'grey': ('#e6e0d4', '#c4bdb0', '#948c80'),
    'white': ('#fbf7ef', '#e6e0d4', '#c4bdb0'), 'pinkdye': ('#f9c8dc', '#f29bb5', '#c77ab8'),
}
WHITE = '#fbf7ef'


class G:
    pass


# ---------------------------------------------------------------- ben
def _legcol(g, sp, i):
    pm, pd = R(sp.get('pants', 'dblue'))
    sk, sh = SKIN[sp['skin']]
    st = sp.get('legs', 'long')
    if st == 'long':
        return pm, pd
    if st == 'shorts':
        return (pm, pd) if i < max(1, (g.LH + 1) // 2 - 1) else (sk, sh)
    if st == 'tights':
        return R(sp.get('tights', 'white'))
    return sk, sh


def legs_fb(cv, g, sp):
    shm, shd = R(sp.get('shoes', 'dbrown'))
    sock = sp.get('sock')
    LW = g.LW
    for side in (0, 1):
        a, b = (12 - LW, 11) if side == 0 else (12, 11 + LW)
        lifted = g.walk and ((g.pose == 1) == (side == (1 if g.view == 'f' else 0)))
        bot = 33 - (2 if lifted else 0)
        for y in range(g.leg_top, bot + 1):
            i = y - g.leg_top
            c, cd = _legcol(g, sp, i)
            if g.sit and i >= 2:
                c = cd
            cv.hl(a, b, y, c)
            if side == 1:
                cv.set(b, y, cd)
                if i >= 1:
                    cv.set(a, y, cd)
            if lifted and y == bot:
                cv.hl(a, b, y, cd)
        if sock and bot >= g.leg_top:
            cv.hl(a, b, bot, sock)
        sa, sb = (a - 1, b - 1) if side == 0 else (a + 1, b + 1)
        sole = lifted and g.view == 'b'
        cv.hl(sa, sb, bot + 1, shd if sole else shm)
        cv.hl(sa, sb, bot + 2, shd)
        if not sole and g.view == 'f':
            cv.set(sa if side == 0 else sa, bot + 1, shm)


def legs_side(cv, g, sp):
    shm, shd = R(sp.get('shoes', 'dbrown'))
    sock = sp.get('sock')
    LW, top = g.LW, g.leg_top
    a = 14 - LW
    if g.sit:
        th = 3 if g.A else 2
        xa, xb = g.tx0 + 1, g.tx1 + 3
        for y in range(top, top + th):
            cv.hl(xa, xb, y, _legcol(g, sp, 0)[0])
        cv.hl(xa, xb - 3, top + th - 1, _legcol(g, sp, 0)[1])
        for y in range(top + th, 34):
            c, cd = _legcol(g, sp, y - top + 1)
            cv.hl(xb - 2, xb, y, c)
            cv.set(xb - 2, y, cd)
        if sock:
            cv.hl(xb - 2, xb, 33, sock)
        cv.hl(xb - 2, xb + 2, 34, shm)
        cv.hl(xb - 2, xb + 2, 35, shd)
        return
    if not g.walk:
        for y in range(top, 34):
            c, cd = _legcol(g, sp, y - top)
            cv.hl(a, 13, y, c)
            cv.set(a, y, cd)
        if sock:
            cv.hl(a, 13, 33, sock)
        cv.hl(a, 15, 34, shm)
        cv.hl(a, 15, 35, shd)
        return
    w = LW - 1
    S = 3 if g.LH >= 6 else 2
    n = 34 - top

    def leg(shift, dark, lift):
        rows = n - (1 if lift else 0)
        xo = 0
        for i in range(rows):
            xo = int(round(shift * (i + 1) / float(n)))
            c, cd = _legcol(g, sp, i)
            cv.hl(a + xo, a + xo + w - 1, top + i, cd if dark else c)
            if not dark:
                cv.set(a + xo, top + i, cd)
        yb = top + rows
        xs = a + xo
        if sock:
            cv.hl(xs, xs + w - 1, yb - 1, sock)
        s1 = shd if dark else shm
        if lift:
            cv.hl(xs - 1, xs + w - 1, yb, s1)
            cv.hl(xs, xs + w, yb + 1, shd)
        else:
            cv.hl(xs, xs + w + 1, yb, s1)
            cv.hl(xs, xs + w + 1, yb + 1, shd)

    if g.pose == 1:
        leg(-S, True, True)
        leg(S, False, False)
    else:
        leg(S, True, False)
        leg(-S, False, True)


# ---------------------------------------------------------------- armar
def _armcol(g, sp, i):
    sl = sp.get('sleeve', ('long', sp['top']))
    st, col = sl[0], R(sl[1])
    sk = SKIN[sp['skin']]
    if st == 'none':
        return sk
    if st == 'short':
        res = col if i < (2 if g.A else 1) else sk
    elif st == 'rolled':
        if i < 3:
            res = col
        elif i == 3:
            res = (col[1], col[1])
        else:
            res = sk
    else:
        res = col
    if res is col and sp.get('sstripe') and i % 2 == 1:
        res = R(sp['sstripe'])
    return res


def _handcol(sp):
    return R(sp['glove']) if sp.get('glove') else SKIN[sp['skin']]


def arm_straight(cv, g, sp, side, swing):
    xi = g.tx0 - 1 if side == 0 else g.tx1 + 1
    xo = xi - 1 if side == 0 else xi + 1
    t = g.tt
    n = g.AL + swing
    cv.set(xi, t, _armcol(g, sp, 0)[0])
    for i in range(n):
        m, d = _armcol(g, sp, i)
        y = t + 1 + i
        if side == 0:
            cv.set(xo, y, m)
            cv.set(xi, y, d)
        else:
            cv.set(xi, y, m)
            cv.set(xo, y, d)
    if sp.get('cuff') and sp.get('sleeve', ('long',))[0] == 'long':
        cv.hl(min(xi, xo), max(xi, xo), t + n, sp['cuff'])
    hm, hd = _handcol(sp)
    cv.rect(min(xi, xo), t + 1 + n, max(xi, xo), t + 2 + n, hm)
    cv.set(max(xi, xo), t + 2 + n, hd)
    return (min(xi, xo), t + 1 + n)


def arm_bent(cv, g, sp, side):
    xi = g.tx0 - 1 if side == 0 else g.tx1 + 1
    xo = xi - 1 if side == 0 else xi + 1
    sg = 1 if side == 0 else -1
    t, ua = g.tt, g.ua
    cv.set(xi, t, _armcol(g, sp, 0)[0])
    for i in range(ua + 2):
        m, d = _armcol(g, sp, i)
        cv.set(xo, t + 1 + i, m if side == 0 else d)
        cv.set(xi, t + 1 + i, d if side == 0 else m)
    m, d = _armcol(g, sp, ua + 1)
    yf = t + 1 + ua
    for k in range(1, 3):
        cv.set(xi + sg * k, yf, m)
        cv.set(xi + sg * k, yf + 1, d)
    hm, hd = _handcol(sp)
    hx = min(xi + sg * 3, xi + sg * 4)
    cv.rect(hx, yf, hx + 1, yf + 1, hm)
    cv.set(hx + 1, yf + 1, hd)
    return (hx, yf)


def arm_elbow(cv, g, sp, side):
    xi = g.tx0 - 1 if side == 0 else g.tx1 + 1
    xo = xi - 1 if side == 0 else xi + 1
    t = g.tt
    cv.set(xi, t, _armcol(g, sp, 0)[0])
    for i in range(g.ua + 2):
        m, d = _armcol(g, sp, i)
        cv.set(xo, t + 1 + i, m if side == 0 else d)
        cv.set(xi, t + 1 + i, d if side == 0 else m)


def arm_side(cv, g, sp, swing, mode, far=False):
    cx = (g.tx0 + g.tx1) // 2
    t = g.tt
    hm, hd = _handcol(sp)
    if mode == 'swing':
        n = g.AL
        xo = 0
        hx = cx
        for i in range(n + 2):
            y = t + 1 + i
            xo = int(round(swing * i / float(n + 1)))
            m, d = _armcol(g, sp, i) if i < n else (hm, hd)
            if far:
                cv.set(cx + xo, y, d)
                cv.set(cx + xo + 1, y, d)
            else:
                cv.set(cx + xo - 1, y, d)
                cv.set(cx + xo, y, m)
                cv.set(cx + xo + 1, y, m)
            if i == n:
                hx = cx + xo
        return (hx, t + 1 + n)
    ua = g.ua
    for i in range(ua + 2):
        m, d = _armcol(g, sp, i)
        cv.set(cx - 1, t + 1 + i, d)
        cv.set(cx, t + 1 + i, m)
        cv.set(cx + 1, t + 1 + i, m)
    yf = t + 1 + ua
    m, d = _armcol(g, sp, ua + 1)
    xe = g.tx1 + (2 if mode == 'work' else 1)
    cv.hl(cx + 1, xe, yf, m)
    cv.hl(cx + 1, xe, yf + 1, m)
    cv.hl(cx, xe, yf + 2, d)
    cv.rect(xe + 1, yf, xe + 2, yf + 1, hm)
    cv.set(xe + 2, yf + 1, hd)
    return (xe + 1, yf)


# ---------------------------------------------------------------- bål
def torso(cv, g, sp):
    m, d = R(sp['top'])
    cv.rect(g.tx0, g.tt, g.tx1, g.tb, m)
    cv.vl(g.tx1, g.tt, g.tb, d)
    if g.A and g.view != 's':
        cv.set(g.tx0 + 1, g.tb - 2, d)
        cv.set(g.tx0 + 2, g.tb - 1, d)


# ---------------------------------------------------------------- klädsel (features)
def f_stripes(c2, step=2, off=1):
    m, d = R(c2)

    def f(cv, g, sp):
        for y in range(g.tt + off, g.tb + 1, step):
            cv.hl(g.tx0, g.tx1 - 1, y, m)
            cv.set(g.tx1, y, d)
    return f


def f_plaid(c2):
    m, d = R(c2)

    def f(cv, g, sp):
        for y in range(g.tt + 1, g.tb + 1, 3):
            cv.hl(g.tx0, g.tx1, y, d)
        for x in range(g.tx0 + 1, g.tx1 + 1, 3):
            for y in range(g.tt, g.tb + 1):
                cv.set(x, y, d if (y - g.tt) % 3 != 1 else m)
    return f


def f_collar(c, open_=True):
    def f(cv, g, sp):
        t = g.tt
        if g.view == 'f':
            cv.hl(9, 10, t, c)
            cv.hl(13, 14, t, c)
            if open_:
                cv.hl(11, 12, t, SKIN[sp['skin']][1])
        elif g.view == 'b':
            cv.hl(9, 14, t, c)
        else:
            cv.hl(g.tx1 - 1, g.tx1, t, c)
    return f


def f_turtle(c):
    m, d = R(c)

    def f(cv, g, sp):
        if g.view == 's':
            cv.hl(g.tx0 + 1, g.tx1, g.tt, m)
        else:
            cv.hl(9, 14, g.tt, m)
            cv.set(14, g.tt, d)
    return f


def f_tie(c, long=4):
    m, d = R(c)

    def f(cv, g, sp):
        t = g.tt
        if g.view == 'f':
            cv.set(11, t, m)
            cv.set(12, t, d)
            cv.vl(11, t + 1, t + long, m)
            cv.vl(12, t + 1, t + long, d)
            cv.set(11, t + long + 1, d)
        elif g.view == 's':
            cv.vl(g.tx1, t + 1, t + 3, m)
    return f


def f_bowtie(c):
    m, d = R(c)

    def f(cv, g, sp):
        if g.view == 'f':
            cv.pts([(10, g.tt), (13, g.tt), (10, g.tt + 1), (13, g.tt + 1)], m)
            cv.hl(11, 12, g.tt, d)
        elif g.view == 's':
            cv.set(g.tx1, g.tt, m)
    return f


def f_buttons(c, n=3, x=12):
    def f(cv, g, sp):
        if g.view == 'f':
            for k in range(n):
                y = g.tt + 2 + k * 2
                if y <= g.tb:
                    cv.set(x, y, c)
    return f


def f_pens():
    def f(cv, g, sp):
        if g.view == 'f':
            cv.set(g.tx0 + 1, g.tt + 2, '#3b6fc2')
            cv.set(g.tx0 + 2, g.tt + 2, '#d9493d')
            cv.hl(g.tx0 + 1, g.tx0 + 2, g.tt + 3, '#c4bdb0')
    return f


def f_badge(c='#fbf7ef', c2='#d9493d'):
    def f(cv, g, sp):
        if g.view == 'f':
            cv.hl(g.tx1 - 2, g.tx1 - 1, g.tt + 2, c2)
            cv.hl(g.tx1 - 2, g.tx1 - 1, g.tt + 3, c)
    return f


def f_logo(kind, c, c2=None):
    def f(cv, g, sp):
        if g.view != 'f':
            if g.view == 'b' and kind == 'num':
                cv.vl(12, g.tt + 1, g.tt + 3, c)
                cv.set(11, g.tt + 1, c)
            return
        y = g.tt + 1
        if kind == 'star':
            cv.pts([(11, y), (12, y), (10, y + 1), (11, y + 1), (12, y + 1), (13, y + 1), (11, y + 2), (12, y + 2),
                    (10, y + 3), (13, y + 3)], c)
        elif kind == 'heart':
            cv.pts([(10, y), (11, y), (13, y), (14, y), (10, y + 1), (11, y + 1), (12, y + 1), (13, y + 1), (14, y + 1),
                    (11, y + 2), (12, y + 2), (13, y + 2), (12, y + 3)], c)
        elif kind == 'num':
            cv.vl(12, y, y + 3, c)
            cv.set(11, y + 1, c)
            cv.hl(11, 13, y + 3, c)
        elif kind == 'band':
            cv.hl(g.tx0, g.tx1, y + 1, c)
            cv.hl(g.tx0, g.tx1, y + 2, c2 or c)
        elif kind == 'flower':
            cv.pts([(11, y), (12, y), (10, y + 1), (13, y + 1), (11, y + 2), (12, y + 2)], c)
            cv.hl(11, 12, y + 1, c2 or '#ffd95c')
        elif kind == 'rocket':
            cv.pts([(12, y), (11, y + 1), (12, y + 1), (11, y + 2), (12, y + 2)], c)
            cv.pts([(10, y + 3), (13, y + 3)], c2 or '#ee7b3a')
            cv.hl(11, 12, y + 3, '#ffd95c')
    return f


def f_splats(cols):
    spots = [(1, 2), (5, 5), (3, 7), (6, 1), (2, 5), (4, 3), (0, 8)]

    def f(cv, g, sp):
        w = g.tx1 - g.tx0 + 1
        for k, (dx, dy) in enumerate(spots):
            x = g.tx0 + dx % w
            y = g.tt + 1 + dy % (g.TH - 1)
            cv.set(x, y, cols[k % len(cols)])
    return f


def f_belt(c='dbrown', buckle='#ffd95c', tools=False):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, y = g.tx0, g.tx1, g.tb
        cv.hl(a, b, y, d)
        if g.view == 'f':
            cv.hl(11, 12, y, buckle)
        if not tools:
            return
        wood, met = '#e8b878', '#aab4c0'
        if g.view == 'f':
            cv.rect(a, y + 1, a + 1, y + 2, m)        # väska
            cv.set(a + 1, y + 1, d)
            cv.set(a, y - 1, '#d9493d')                 # skruvmejsel
            cv.hl(b - 2, b, y, met)                    # hammarhuvud
            cv.vl(b - 1, y + 1, y + 3, wood)
            cv.set(a + 3, y + 1, '#ffd95c')            # måttband
        elif g.view == 'b':
            cv.rect(11, y + 1, 12, y + 2, m)
            cv.set(12, y + 2, d)
            cv.hl(a, a + 2, y, met)
            cv.vl(a + 1, y + 1, y + 3, wood)
            cv.set(b - 1, y + 1, '#ffd95c')
        else:
            cv.rect(a, y + 1, a + 1, y + 2, m)
            cv.hl(a + 2, a + 4, y, met)
            cv.vl(a + 3, y + 1, y + 3, wood)
    return f


def f_apron(c, long=3, pocket=True, stain=None):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        L = min(long, 2) if g.sit else long
        if g.view == 'f':
            cv.vl(a + 2, t, t + 1, d)
            cv.vl(b - 2, t, t + 1, d)
            cv.rect(a + 1, t + 2, b - 1, bt, m)
            cv.rect(a, bt - 2, b, bt + L, m)
            cv.vl(b, bt - 2, bt + L, d)
            cv.hl(a, b, bt - 2, d)
            cv.hl(11, 12, bt - 2, '#ffd95c' if stain is None else d)
            if pocket:
                cv.hl(a + 2, b - 2, bt, d)
                cv.set(a + 3, bt - 1, '#ffd95c')
                cv.set(a + 3, bt - 2 + 1, '#ffd95c')
                cv.set(b - 3, bt - 1, '#aab4c0')
            if stain:
                cv.set(a + 2, t + 4, stain[0])
                cv.set(b - 2, bt + 1, stain[-1])
                cv.set(a + 1, bt + L, stain[0])
            cv.hl(a, b, bt + L, d)
        elif g.view == 'b':
            cv.hl(10, 13, t, d)
            cv.hl(a, b, bt - 2, d)
            cv.pts([(11, bt - 1), (12, bt - 1), (10, bt), (13, bt)], m)
            cv.vl(a, bt - 1, bt + L, m)
            cv.vl(b, bt - 1, bt + L, d)
        else:
            cv.rect(b - 1, t + 2, b, bt + L, m)
            cv.vl(b - 1, t + 2, bt + L, d)
            cv.hl(a, b - 2, bt - 2, d)
            if g.sit:
                cv.rect(b - 1, bt + 1, b + 3, bt + 1, m)
    return f


def f_overall(c, pocket=True):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        k = 3 if g.A else 2
        if g.view == 'f':
            cv.vl(a + 1, t, t + k - 1, m)
            cv.vl(b - 1, t, t + k - 1, d)
            cv.rect(a + 1, t + k, b - 1, bt, m)
            cv.rect(a, bt - (2 if g.A else 1), b, bt, m)
            cv.vl(b, bt - (2 if g.A else 1), bt, d)
            cv.set(a + 1, t + k, '#ffd95c')
            cv.set(b - 1, t + k, '#ffd95c')
            if pocket and g.A:
                cv.hl(10, 13, t + k + 2, d)
                cv.set(10, t + k + 3, d)
                cv.set(13, t + k + 3, d)
            elif pocket:
                cv.hl(11, 12, t + k + 1, d)
        elif g.view == 'b':
            for i in range(k + 1):
                cv.set(a + 1 + i, t + i, m)
                cv.set(b - 1 - i, t + i, d)
            cv.rect(a, t + k + 1, b, bt, m)
            cv.vl(b, t + k + 1, bt, d)
            if g.A:
                cv.rect(a + 1, bt - 1, a + 2, bt, d)
        else:
            cx = (a + b) // 2
            cv.vl(cx, t, t + k, m)
            cv.rect(a, t + k + 1, b, bt, m)
            cv.rect(b - 1, t + k, b, bt, m)
            cv.vl(b, t + k, bt, d)
    return f


def f_hivis(c='yellow', band='#dfe6ee'):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt, d)
        if g.view == 'f':
            tm = R(sp['top'])[0]
            cv.hl(10, 13, t, tm)
            cv.hl(11, 12, t + 1, tm)
            cv.vl(12, t + 2, bt, d)
            cv.vl(a + 1, t, bt, band)
            cv.vl(b - 1, t, bt, band)
        elif g.view == 'b':
            cv.vl(a + 1, t, bt, band)
            cv.vl(b - 1, t, bt, band)
        cv.hl(a, b, bt - 2, band)
        cv.hl(a, b, bt, d)
    return f


def f_cardigan(c, shirt='white', btn='#fbf7ef'):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        sm, sd = R(shirt)
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt, d)
        cv.hl(a, b, bt, d)
        if g.view == 'f':
            cv.hl(10, 13, t, sm)
            cv.rect(11, t + 1, 12, bt, sm)
            cv.vl(12, t + 1, bt, sd)
            cv.vl(10, t + 1, bt, d)
            for y in range(t + 3, bt, 2):
                cv.set(13, y, btn)
            cv.hl(a + 0, a + 1, bt - 3, d)
        elif g.view == 's':
            cv.vl(b, t, bt - 1, sm)
    return f


def f_jacket(c, shirt='white', tie=None, vest=None, btn='#ffd95c', square=None):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        sm, sd = R(shirt)
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt, d)
        if g.view == 'f':
            cv.hl(10, 13, t, sm)
            cv.rect(11, t + 1, 12, t + 3, sm)
            if vest:
                vm, vd = R(vest)
                cv.rect(10, t + 2, 13, bt, vm)
                cv.vl(13, t + 2, bt, vd)
                cv.rect(11, t + 1, 12, t + 2, sm)
                for y in range(t + 4, bt + 1, 2):
                    cv.set(12, y, btn)
                cv.pts([(9, t + 1), (9, t + 2), (14, t + 1), (14, t + 2), (9, t + 3), (14, t + 3)], d)
                cv.set(10, t + 1, d)
                cv.set(13, t + 1, d)
            else:
                cv.pts([(10, t + 1), (13, t + 1), (10, t + 2), (13, t + 2), (10, t + 3), (13, t + 3),
                        (11, t + 4), (12, t + 4)], d)
                cv.set(12, t + 6, btn)
                if bt - t >= 8:
                    cv.set(12, t + 8, btn)
                cv.vl(11, t + 5, bt, d)
            if tie:
                tm, td = R(tie)
                cv.set(11, t, tm)
                cv.set(12, t, td)
                cv.vl(11, t + 1, t + (2 if vest else 3), tm)
                cv.vl(12, t + 1, t + (2 if vest else 3), td)
            if square:
                cv.hl(a + (0 if vest else 0), a + 1, t + 3, square)
            cv.hl(b - 1, b, bt - 2, d)
        elif g.view == 's':
            cv.vl(b, t, t + 2, sm)
            if tie:
                cv.vl(b, t + 1, t + 2, R(tie)[0])
            cv.vl(b - 1, t, t + 3, d)
        else:
            cv.hl(10, 13, t, d)
            cv.vl(12, bt - 3, bt, d)
    return f


def f_labcoat(shirt='sky', tie=None):
    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        m, d = R('white')
        sm, sd = R(shirt)
        L = 2 if g.sit else 4
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt + L, d)
        if g.view == 'f':
            cv.rect(a, bt + 1, 10, bt + L, m)
            cv.rect(13, bt + 1, b, bt + L, m)
            cv.vl(b, bt + 1, bt + L, d)
            cv.hl(10, 13, t, sm)
            cv.rect(11, t + 1, 12, bt, sm)
            cv.vl(12, t + 1, bt, sd)
            cv.pts([(10, t + 1), (13, t + 1), (10, t + 2), (13, t + 2)], d)
            cv.vl(10, t + 3, bt + L, d)
            if tie:
                cv.vl(11, t, t + 3, R(tie)[0])
            cv.set(13, t + 5, '#aab4c0')
            cv.set(13, t + 7, '#aab4c0')
            cv.hl(a + 0, a + 1, bt - 1, d)
            cv.hl(14, b - 1, bt - 1, d)
        elif g.view == 'b':
            cv.rect(a, bt + 1, b, bt + L, m)
            cv.vl(b, bt + 1, bt + L, d)
            cv.hl(10, 13, t, d)
            cv.hl(10, 13, bt - 2, d)
            cv.vl(12, bt, bt + L, d)
        else:
            cv.rect(a, bt + 1, b, bt + L, m)
            cv.vl(b, t, t + 2, sm)
            cv.vl(b - 1, t + 3, bt + L, d)
            if g.sit:
                cv.hl(b, b + 3, bt + 1, m)
    return f


def f_zipjacket(c, collar='tan', pocket=True):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        cm = R(collar)[0]
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt, d)
        cv.hl(a, b, bt, d)
        if g.view == 'f':
            cv.hl(9, 10, t, cm)
            cv.hl(13, 14, t, cm)
            cv.hl(11, 12, t, R(sp['top'])[0])
            cv.vl(12, t + 1, bt - 1, '#dfe6ee')
            if pocket:
                cv.hl(a + 0, a + 1, t + 3, d)
                cv.hl(b - 2, b - 1, t + 3, d)
        elif g.view == 'b':
            cv.hl(9, 14, t, cm)
        else:
            cv.hl(b - 1, b, t, cm)
            cv.vl(b, t + 1, bt - 1, '#dfe6ee')
    return f


def f_hoodie(c):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        if g.view == 'f':
            cv.hl(10, 13, t, d)
            cv.set(10, t + 1, WHITE)
            cv.set(13, t + 1, WHITE)
            cv.set(10, t + 2, WHITE)
            cv.hl(a + 1, b - 1, bt - 1, d)
        elif g.view == 'b':
            cv.rect(9, t, 14, t + 1, d)
            cv.hl(10, 13, t + 2, d)
        else:
            cv.rect(a - 1, t, a + 1, t + 1, d)
        cv.hl(a, b, bt, d)
    return f


def f_knitvest(c, c2):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        tm = R(sp['top'])[0]
        cv.rect(a, t, b, bt, m)
        cv.vl(b, t, bt, d)
        cv.hl(a, b, bt, d)
        if g.view == 'f':
            cv.hl(10, 13, t, tm)
            cv.hl(11, 12, t + 1, tm)
            for y in range(t + 3, bt - 1, 3):
                cv.pts([(a + 1, y), (a + 4, y), (b - 1, y)], c2)
                cv.pts([(a + 2, y + 1), (a + 5, y + 1)], c2)
        elif g.view == 'b':
            for y in range(t + 3, bt - 1, 3):
                cv.pts([(a + 1, y), (a + 4, y), (b - 1, y)], c2)
    return f


def f_suspenders(c):
    def f(cv, g, sp):
        a, b, t, bt = g.tx0, g.tx1, g.tt, g.tb
        if g.view == 'f':
            cv.vl(a + 1, t, bt, c)
            cv.vl(b - 1, t, bt, c)
        elif g.view == 'b':
            for i in range(bt - t + 1):
                k = min(i, 2)
                cv.set(a + 1 + k, t + i, c)
                cv.set(b - 1 - k, t + i, c)
        else:
            cv.vl((a + b) // 2 + 1, t, bt, c)
    return f


def f_skirt(c, long=4, flare=1, hem=None):
    m, d = R(c)

    def f(cv, g, sp):
        a, b, bt = g.tx0, g.tx1, g.tb
        L = min(long, 2) if g.sit else min(long, 33 - bt - 1)
        for i in range(1, L + 1):
            fl = flare if i > 1 else 0
            cv.hl(a - fl, b + fl, bt + i, m)
            cv.set(b + fl, bt + i, d)
            if g.view != 's' and i > 1:
                cv.set(a + 2, bt + i, d)
                cv.set(b - 3, bt + i, d)
        if g.sit and g.view == 's':
            cv.rect(b, bt + 1, b + 3, bt + 2, m)
        cv.hl(a - flare, b + flare, bt + L, hem or d)
    return f


def f_waist(c):
    def f(cv, g, sp):
        cv.hl(g.tx0, g.tx1, g.tb, c)
    return f


def f_necklace(c='#fbf7ef'):
    def f(cv, g, sp):
        if g.view == 'f':
            cv.pts([(10, g.tt), (11, g.tt + 1), (12, g.tt + 1), (13, g.tt)], c)
    return f


def f_scarf(c):
    m, d = R(c)

    def f(cv, g, sp):
        if g.view == 's':
            cv.hl(g.tx0, g.tx1, g.tt, m)
            cv.vl(g.tx0, g.tt + 1, g.tt + 3, d)
        else:
            cv.hl(g.tx0 + 1, g.tx1 - 1, g.tt, m)
            x = g.tx0 + 2 if g.view == 'f' else g.tx1 - 2
            cv.vl(x, g.tt + 1, g.tt + 3, m)
            cv.set(x, g.tt + 4, d)
    return f


def f_vneck(c=None):
    def f(cv, g, sp):
        if g.view == 'f':
            col = c or SKIN[sp['skin']][0]
            cv.hl(10, 13, g.tt, col)
            cv.hl(11, 12, g.tt + 1, col)
    return f


def f_keys():
    def f(cv, g, sp):
        if g.view == 'f':
            cv.set(g.tx1 - 1, g.tb + 1, '#ffd95c')
            cv.set(g.tx1 - 1, g.tb + 2, '#aab4c0')
            cv.set(g.tx1 - 2, g.tb + 2, '#ffd95c')
        elif g.view == 's':
            cv.set(g.tx1 - 1, g.tb + 1, '#ffd95c')
            cv.set(g.tx1 - 1, g.tb + 2, '#aab4c0')
    return f


def f_kneepatch(c):
    def f(cv, g, sp):
        if g.view == 'f' and not g.sit:
            y = g.leg_top + max(1, (33 - g.leg_top) // 2)
            cv.hl(12 - g.LW + 1, 12 - g.LW + 2, y, c)
    return f


# ---------------------------------------------------------------- huvud
def head(cv, g, sp):
    sk, sh = SKIN[sp['skin']]
    x0, x1, y0, y1, v = g.x0, g.x1, g.y0, g.y1, g.view
    shape = (box(x0 + 2, y0, x1 - 2, y0) | box(x0 + 1, y0 + 1, x1 - 1, y0 + 1) | box(x0, y0 + 2, x1, y1 - 2)
             | box(x0 + 1, y1 - 1, x1 - 1, y1 - 1) | box(x0 + 2, y1, x1 - 2, y1))
    cv.pts(shape, sk)
    kid = not g.A
    eye = OUT
    if v == 'f':
        cv.vl(x0 - 1, y1 - 5, y1 - 4, sk)
        cv.vl(x1 + 1, y1 - 5, y1 - 4, sh)
        cv.vl(x1, y0 + 2, y1 - 2, sh)
        cv.set(x1 - 1, y1 - 1, sh)
        cv.hl(x0 + 3, x1 - 2, y1, sh)
        es = sp.get('eyes', 'kid' if kid else 'adult')
        if es == 'happy':
            cv.pts([(x0 + 2, y1 - 4), (x0 + 3, y1 - 5), (x0 + 4, y1 - 4), (x1 - 2, y1 - 4), (x1 - 3, y1 - 5),
                    (x1 - 4, y1 - 4)], eye)
        elif es == 'kid':
            cv.rect(x0 + 2, y1 - 5, x0 + 3, y1 - 4, eye)
            cv.rect(x1 - 3, y1 - 5, x1 - 2, y1 - 4, eye)
            cv.set(x0 + 2, y1 - 5, WHITE)
            cv.set(x1 - 3, y1 - 5, WHITE)
        else:
            cv.vl(x0 + 3, y1 - 5, y1 - 4, eye)
            cv.vl(x1 - 3, y1 - 5, y1 - 4, eye)
            cv.vl(x0 + 2, y1 - 5, y1 - 4, WHITE)
            cv.vl(x1 - 2, y1 - 5, y1 - 4, WHITE)
        if sp.get('brows'):
            bc = HAIR[sp.get('hairc', 'dbrown')][2]
            cv.hl(x0 + 2, x0 + 3, y1 - 6, bc)
            cv.hl(x1 - 3, x1 - 2, y1 - 6, bc)
        if sp.get('lashes'):
            cv.set(x0 + 1, y1 - 5, eye)
            cv.set(x1 - 1, y1 - 5, eye)
        if sp.get('blush', kid):
            bl = BLUSH[sp['skin']]
            cv.set(x0 + 1, y1 - 3, bl)
            cv.set(x1 - 1, y1 - 3, bl)
            if kid:
                cv.set(x0 + 2, y1 - 3, bl)
                cv.set(x1 - 2, y1 - 3, bl)
        if sp.get('freckles'):
            cv.pts([(x0 + 2, y1 - 3), (x0 + 4, y1 - 3), (x1 - 2, y1 - 3), (x1 - 4, y1 - 3)], sh)
        mc = sp.get('lip') or MOUTH[sp['skin']]
        mo = sp.get('mouth', 'smile')
        if mo == 'big':
            cv.hl(x0 + 4, x1 - 4, y1 - 2, mc)
            cv.hl(x0 + 5, x1 - 5, y1 - 2, WHITE)
            cv.hl(x0 + 5, x1 - 5, y1 - 1, mc)
        elif mo == 'open':
            cv.rect(x0 + 5, y1 - 2, x1 - 5, y1 - 1, mc)
        elif mo == 'flat':
            cv.hl(x0 + 5, x1 - 5, y1 - 2, mc)
        else:
            cv.hl(x0 + 5, x1 - 5, y1 - 2, mc)
            cv.set(x0 + 4, y1 - 3, sh)
            cv.set(x1 - 4, y1 - 3, sh)
        cv.set(x0 + 6, y1 - 3, sh) if sp.get('nose') else None
    elif v == 'b':
        cv.vl(x0 - 1, y1 - 5, y1 - 4, sk)
        cv.vl(x1 + 1, y1 - 5, y1 - 4, sh)
        cv.hl(x0 + 2, x1 - 2, y1, sh)
    else:
        cv.set(x1 + 1, y1 - 4, sk)
        cv.rect(x0 + 4, y1 - 5, x0 + 5, y1 - 4, sh)
        cv.set(x0 + 5, y1 - 5, sk)
        cv.hl(x0 + 4, x1 - 3, y1, sh)
        es = sp.get('eyes', 'kid' if kid else 'adult')
        if es == 'happy':
            cv.pts([(x1 - 3, y1 - 4), (x1 - 2, y1 - 5), (x1 - 1, y1 - 4)], eye)
        elif es == 'kid':
            cv.rect(x1 - 3, y1 - 5, x1 - 2, y1 - 4, eye)
            cv.set(x1 - 3, y1 - 5, WHITE)
        else:
            cv.vl(x1 - 2, y1 - 5, y1 - 4, eye)
            cv.vl(x1 - 3, y1 - 5, y1 - 4, WHITE)
        if sp.get('brows'):
            cv.hl(x1 - 3, x1 - 2, y1 - 6, HAIR[sp.get('hairc', 'dbrown')][2])
        if sp.get('blush', kid):
            cv.set(x1 - 4, y1 - 3, BLUSH[sp['skin']])
            if kid:
                cv.set(x1 - 5, y1 - 3, BLUSH[sp['skin']])
        mc = sp.get('lip') or MOUTH[sp['skin']]
        if sp.get('mouth', 'smile') in ('big', 'open'):
            cv.hl(x1 - 2, x1 - 1, y1 - 2, mc)
            cv.set(x1 - 2, y1 - 1, mc)
        else:
            cv.hl(x1 - 2, x1 - 1, y1 - 2, mc)
            cv.set(x1 - 3, y1 - 3, sh)


FRINGE = {
    'short': [1, 0, -1, -1, -1, -1, -1, -1, -1, -1, 0, 1],
    'part': [2, 1, 1, 0, 0, -1, -2, -2, -2, -1, 0, 1],
    'bangs': [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    'spiky': [1, 0, -1, 0, -1, 0, -1, 0, -1, -1, 0, 1],
    'buzz': [0, -1, -2, -2, -2, -2, -2, -2, -2, -2, -1, 0],
    'curly': [1, 0, 0, -1, 0, -1, -1, 0, -1, 0, 0, 1],
    'long': [3, 1, 0, 0, -1, -1, -2, -1, 0, 0, 1, 3],
    'bob': [3, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 3],
    'ponytail': [1, 0, 0, -1, -1, -2, -2, -2, -1, -1, 0, 1],
    'bun': [1, 0, -1, -1, -2, -2, -2, -2, -1, -1, 0, 1],
    'pigtails': [1, 0, 0, 0, -1, 0, 0, -1, 0, 0, 0, 1],
    'braids': [2, 1, 0, 0, -1, -2, -2, -1, 0, 0, 1, 2],
    'puffs': [1, 0, -1, -1, -1, -1, -1, -1, -1, -1, 0, 1],
    'swoop': [0, -1, -2, -2, -1, 0, 0, 1, 1, 1, 2, 3],
}
VOL = ('curly', 'long', 'bob', 'bangs', 'pigtails', 'braids', 'ponytail', 'swoop', 'spiky')


def hair_mask(st, g, td):
    x0, x1, y0, y1, fy, v = g.x0, g.x1, g.y0, g.y1, g.fy, g.view
    m = set()
    tail = set()
    if st == 'none':
        return m, tail
    if st == 'bald':
        if v == 'f':
            m = box(x0 - 1, fy + 1, x0, fy + 3) | box(x1, fy + 1, x1 + 1, fy + 3)
        elif v == 'b':
            m = box(x0 - 1, y1 - 5, x1 + 1, y1 - 4) | box(x0, y1 - 3, x1, y1 - 3) | box(x0 + 1, y1 - 2, x1 - 1, y1 - 2)
        else:
            m = box(x0, y1 - 6, x0 + 3, y1 - 3) | box(x0 + 1, y1 - 2, x0 + 3, y1 - 2) | box(x0 + 4, y1 - 6, x0 + 5, y1 - 6)
        return m, tail
    if st == 'afro':
        e = ell(11.5, y0 + 2.0, 9.3, 7.4)
        if v == 'f':
            e -= box(x0 + 1, fy, x1 - 1, 40) | box(x0 - 1, fy + 3, x1 + 1, 40)
        elif v == 'b':
            e -= box(0, y1 - 1, 24, 40)
        else:
            e -= box(x0 + 6, fy + 1, 30, 40) | box(0, y1 - 1, 30, 40) | box(x1 + 1, fy - 2, 30, 40)
        return e, tail
    top = box(x0 + 3, y0 - 2, x1 - 3, y0 - 2) | box(x0 + 1, y0 - 1, x1 - 1, y0 - 1)
    if st == 'buzz':
        top = box(x0 + 2, y0 - 1, x1 - 2, y0 - 1)
    fr = FRINGE.get(st, FRINGE['short'])
    if v == 'f':
        m |= top
        for i, f in enumerate(fr):
            m |= box(x0 + i, y0, x0 + i, fy + f)
    elif v == 'b':
        bot = y1 - 4 if st == 'buzz' else y1 - 3
        m |= top | box(x0, y0, x1, bot) | box(x0 + 1, bot + 1, x1 - 1, bot + 1)
    else:
        hi = min(fr[4:9])
        m |= top | box(x0, y0, x1, fy + hi) | box(x0, fy + hi, x1 - 2, fy) | box(x0, fy + 1, x0 + 3, y1 - 3)
        m |= box(x0 + 4, fy + 1, x0 + 6, fy + 1)
        if fr[-1] > 0 and st != 'buzz':
            m |= box(x1 - 1, fy + hi, x1, fy + min(1, fr[-2] + 1))
    if st in VOL:
        if v == 'f':
            m |= box(x0 - 1, y0 + 1, x0 - 1, fy + 1) | box(x1 + 1, y0 + 1, x1 + 1, fy + 1)
        elif v == 'b':
            m |= box(x0 - 1, y0 + 1, x0 - 1, y1 - 4) | box(x1 + 1, y0 + 1, x1 + 1, y1 - 4)
        else:
            m |= box(x0 - 1, y0 + 1, x0 - 1, y1 - 4)
    if st == 'long':
        if v == 'f':
            m |= box(x0 - 1, y0 + 1, x0, y1 + 3) | box(x1, y0 + 1, x1 + 1, y1 + 3)
        elif v == 'b':
            m |= box(x0 - 1, y0 + 1, x1 + 1, y1 + 3) | box(x0, y1 + 4, x1, y1 + 4)
        else:
            m |= box(x0 - 1, y0 + 1, x0 + 3, y1 + 3) | box(x0, y1 + 4, x0 + 2, y1 + 4)
    elif st == 'bob':
        if v == 'f':
            m |= box(x0 - 1, y0 + 1, x0, y1 - 1) | box(x1, y0 + 1, x1 + 1, y1 - 1)
        elif v == 'b':
            m |= box(x0 - 1, y0 + 1, x1 + 1, y1 - 1) | box(x0, y1, x1, y1)
        else:
            m |= box(x0 - 1, y0 + 1, x0 + 4, y1 - 1) | box(x0, y1, x0 + 3, y1)
    elif st == 'ponytail':
        if v == 'b':
            tail = box(11, y0 + 2, 12, y0 + 3) | box(10, y0 + 4, 13, y1 - 1) | box(11, y1, 12, y1 + 3)
        elif v == 's':
            tail = (box(x0 - 2, y0 + 3, x0 - 1, y0 + 4) | box(x0 - 3, y0 + 5, x0 - 1, y1 - 2)
                    | box(x0 - 3, y1 - 1, x0 - 2, y1 + 2))
        else:
            tail = box(x1 + 1, y0 + 2, x1 + 2, y0 + 4)
    elif st == 'bun':
        if v == 's':
            tail = box(x0, y0 - 5, x0 + 3, y0 - 5) | box(x0 - 1, y0 - 4, x0 + 4, y0 - 3) | box(x0 + 1, y0 - 2, x0 + 3, y0 - 2)
        else:
            tail = box(10, y0 - 5, 13, y0 - 5) | box(9, y0 - 4, 14, y0 - 4) | box(10, y0 - 3, 13, y0 - 3)
    elif st == 'pigtails':
        if v == 's':
            tail = box(x0 + 1, y1 - 5, x0 + 4, y1 - 1) | box(x0 + 2, y1, x0 + 3, y1)
        else:
            tail = (box(x0 - 3, y1 - 6, x0 - 1, y1 - 2) | box(x0 - 2, y1 - 1, x0 - 1, y1 - 1)
                    | box(x1 + 1, y1 - 6, x1 + 3, y1 - 2) | box(x1 + 1, y1 - 1, x1 + 2, y1 - 1))
    elif st == 'braids':
        if v == 'f':
            tail = box(x0 - 1, fy + 2, x0, y1 + 4) | box(x1, fy + 2, x1 + 1, y1 + 4)
        elif v == 'b':
            tail = box(x0 + 1, y1 - 2, x0 + 2, y1 + 4) | box(x1 - 2, y1 - 2, x1 - 1, y1 + 4)
        else:
            tail = box(x0 + 2, y1 - 3, x0 + 3, y1 + 4)
    elif st == 'puffs':
        if v == 's':
            tail = ell(x0 + 3.5, y0 - 1.5, 3.2, 2.8)
        else:
            tail = ell(x0 + 0.5, y0 - 1.5, 3.0, 2.8) | ell(x1 - 0.5, y0 - 1.5, 3.0, 2.8)
    elif st == 'spiky':
        if v == 's':
            m |= {(x0 + 2, y0 - 3), (x0 + 5, y0 - 3), (x0 + 6, y0 - 3), (x0 + 9, y0 - 3), (x0 - 2, y0 + 2), (x0 - 2, y0 + 5),
                  (x1 + 1, y0)}
        else:
            m |= {(x0 + 2, y0 - 3), (x0 + 5, y0 - 3), (x0 + 6, y0 - 4), (x0 + 6, y0 - 3), (x0 + 9, y0 - 3), (x0 - 2, y0 + 1),
                  (x1 + 2, y0 + 1)}
    elif st == 'curly':
        if v == 's':
            m |= {(x0 + 2, y0 - 3), (x0 + 3, y0 - 3), (x0 + 7, y0 - 3), (x0 + 8, y0 - 3), (x0 - 2, y0 + 2), (x0 - 2, y0 + 3),
                  (x0 - 2, y0 + 6), (x1 + 1, y0 + 1)}
        else:
            m |= {(x0 + 2, y0 - 3), (x0 + 3, y0 - 3), (x0 + 6, y0 - 3), (x0 + 9, y0 - 3), (x0 + 8, y0 - 3), (x0 - 2, y0 + 2),
                  (x0 - 2, y0 + 3), (x1 + 2, y0 + 2), (x1 + 2, y0 + 3)}
            if v == 'b':
                m |= {(x0 - 2, y0 + 6), (x1 + 2, y0 + 6)}
    elif st == 'swoop':
        if v != 's':
            m |= box(x0 + 1, y0 - 3, x0 + 6, y0 - 3)
        else:
            m |= box(x0 + 5, y0 - 3, x1 - 1, y0 - 3) | {(x1 + 1, y0), (x1 + 1, y0 + 1)}
    if st in ('bun', 'puffs'):
        td = 0
    tail = {(x, y + td) for x, y in tail}
    return m, tail


def hair(cv, g, sp):
    st = sp.get('hair', 'short')
    hi, mid, dk = HAIR[sp.get('hairc', 'dbrown')]
    td = -1 if g.pose == 1 else 0
    m, tail = hair_mask(st, g, td)
    if st in ('bun', 'puffs'):
        td = 0
    full = m | tail
    x0, x1, y0 = g.x0, g.x1, g.y0
    for (x, y) in full:
        c = mid
        if st == 'buzz':
            c = dk if (x + y) % 2 == 0 else mid
        elif ((x + 1, y) not in full and x >= 12) or ((x, y + 1) not in full and y > y0 + 1 and (x, y) in tail):
            c = dk
        elif st in ('afro', 'curly', 'puffs') and (x * 3 + y * 5) % 7 == 0:
            c = dk
        elif st == 'braids' and (x, y) in tail and y % 2 == 0:
            c = dk
        cv.set(x, y, c)
    if st not in ('bald', 'buzz', 'none'):
        sh = [(x0 + 2, y0 - 1), (x0 + 3, y0 - 1), (x0 + 4, y0 - 1), (x0 + 1, y0), (x0 + 2, y0)]
        if g.view == 'b':
            sh += [(x0 + 2, y0 + 2), (x0 + 3, y0 + 2), (x0 + 4, y0 + 3), (x0 + 5, y0 + 3)]
        for q in sh:
            if q in full:
                cv.set(q[0], q[1], hi)
    bow = sp.get('bow')
    if bow:
        y1 = g.y1
        if st == 'ponytail':
            if g.view == 'b':
                cv.hl(11, 12, y0 + 3 + td, bow)
            elif g.view == 's':
                cv.vl(x0 - 1, y0 + 3 + td, y0 + 4 + td, bow)
        elif st in ('pigtails',):
            if g.view == 's':
                cv.hl(x0 + 2, x0 + 3, y1 - 6 + td, bow)
            else:
                cv.hl(x0 - 2, x0 - 1, y1 - 7 + td, bow)
                cv.hl(x1 + 1, x1 + 2, y1 - 7 + td, bow)
        elif st == 'braids':
            if g.view == 'f':
                cv.hl(x0 - 1, x0, y1 + 3 + td, bow)
                cv.hl(x1, x1 + 1, y1 + 3 + td, bow)
            elif g.view == 'b':
                cv.hl(x0 + 1, x0 + 2, y1 + 3 + td, bow)
                cv.hl(x1 - 2, x1 - 1, y1 + 3 + td, bow)
            else:
                cv.hl(x0 + 2, x0 + 3, y1 + 3 + td, bow)
        elif st == 'bun':
            if g.view == 's':
                cv.pts([(x0 - 2, y0 - 5), (x0 - 1, y0 - 4), (x0, y0 - 3)], bow)
            else:
                cv.pts([(15, y0 - 5), (14, y0 - 4), (13, y0 - 3)], bow)
        elif st == 'puffs':
            if g.view != 's':
                cv.hl(x0 + 1, x0 + 2, y0, bow)
                cv.hl(x1 - 2, x1 - 1, y0, bow)
        else:  # hårband
            if g.view == 's':
                cv.hl(x0, x1 - 1, y0, bow)
            else:
                cv.hl(x0, x1, y0, bow)
                if g.view == 'f':
                    cv.pts([(x1 - 2, y0 - 1), (x1 - 1, y0 - 2), (x1, y0 - 1)], bow)


def _rows(cv, rows, c, cd=None):
    for y, a, b in rows:
        cv.hl(a, b, y, c)
        if cd:
            cv.hl(b - 1, b, y, cd)


def hat(cv, g, sp):
    h = sp.get('hat')
    if not h:
        return
    name = h[0]
    m, d = R(h[1])
    x0, x1, y0, y1, v = g.x0, g.x1, g.y0, g.y1, g.view
    hm = HAIR[sp.get('hairc', 'dbrown')][1]
    if name == 'cap':
        back = len(h) > 2 and h[2] == 'back'
        vv = v
        if back and v != 's':
            vv = 'b' if v == 'f' else 'f'
        dome = [(y0 - 3, x0 + 2, x1 - 2), (y0 - 2, x0 + 1, x1 - 1), (y0 - 1, x0, x1), (y0, x0, x1), (y0 + 1, x0, x1)]
        _rows(cv, dome, m, d)
        cv.hl(x0 + 3, x0 + 4, y0 - 2, WHITE if h[1] in ('white',) else m)
        if vv == 'f':
            cv.hl(x0 - 1, x1 + 1, y0 + 2, d)
            cv.hl(x0 + 1, x1 - 1, y0 + 3, d) if not g.A else None
            if len(h) > 2 and h[2] != 'back':
                cv.rect(11, y0 - 1, 12, y0, h[2])
        elif vv == 'b':
            cv.hl(x0, x1, y0 + 2, m)
            cv.rect(10, y0 + 1, 13, y0 + 2, hm)
            cv.hl(10, 13, y0 + 2, d)
        else:
            if back:
                cv.hl(x0 - 3, x0 - 1, y0 + 1, d)
            else:
                cv.hl(x1 + 1, x1 + 3, y0 + 1, d)
                cv.hl(x1 - 1, x1 + 2, y0 + 2, d)
    elif name == 'hardhat':
        hi = '#fff3a8' if h[1] == 'yellow' else WHITE
        dome = [(y0 - 4, x0 + 3, x1 - 3), (y0 - 3, x0 + 1, x1 - 1), (y0 - 2, x0, x1), (y0 - 1, x0, x1), (y0, x0, x1),
                (y0 + 1, x0, x1)]
        _rows(cv, dome, m, d)
        if v == 's':
            cv.hl(x0 - 1, x1 + 3, y0 + 2, d)
            cv.rect(x0 + 5, y0 - 4, x0 + 6, y0 + 1, hi)
        else:
            cv.hl(x0 - 1, x1 + 1, y0 + 2, d)
            cv.rect(11, y0 - 4, 12, y0 + 1, hi)
        cv.hl(x0 + 2, x0 + 3, y0 - 2, hi)
    elif name == 'beanie':
        dome = [(y0 - 3, x0 + 2, x1 - 2), (y0 - 2, x0 + 1, x1 - 1), (y0 - 1, x0, x1), (y0, x0, x1)]
        _rows(cv, dome, m, d)
        for x in range(x0 - 1, x1 + 2):
            cv.set(x, y0 + 1, d if (x % 2) else m)
            cv.set(x, y0 + 2, d)
        pc = h[2] if len(h) > 2 else WHITE
        cx = 11 if v != 's' else x0 + 4
        cv.rect(cx, y0 - 5, cx + 1, y0 - 4, pc)
        cv.set(cx + 1, y0 - 4, '#c4bdb0')
    elif name == 'beret':
        if v == 'f':
            rows = [(y0 - 3, x0 + 3, x1), (y0 - 2, x0, x1 + 2), (y0 - 1, x0 - 1, x1 + 2), (y0, x0 - 1, x1 + 1)]
            st = (12, y0 - 4)
        elif v == 'b':
            rows = [(y0 - 3, x0, x1 - 3), (y0 - 2, x0 - 2, x1), (y0 - 1, x0 - 2, x1 + 1), (y0, x0 - 1, x1 + 1),
                    (y0 + 1, x0, x1)]
            st = (11, y0 - 4)
        else:
            rows = [(y0 - 3, x0 + 1, x1 - 3), (y0 - 2, x0 - 1, x1 - 1), (y0 - 1, x0 - 2, x1), (y0, x0 - 1, x1)]
            st = (x0 + 4, y0 - 4)
        _rows(cv, rows, m, d)
        cv.set(st[0], st[1], d)
        cv.hl(rows[1][1] + 2, rows[1][1] + 4, y0 - 2, R(h[1])[0])
    elif name == 'hairnet':
        if v == 'b':
            rows = [(y0 - 3, x0 + 3, x1 - 3), (y0 - 2, x0 + 1, x1 - 1), (y0 - 1, x0, x1)] + \
                   [(y, x0 - 1, x1 + 1) for y in range(y0, y1 - 4)] + [(y1 - 4, x0, x1)]
            band = (y1 - 4, x0, x1)
        elif v == 'f':
            rows = [(y0 - 3, x0 + 3, x1 - 3), (y0 - 2, x0 + 1, x1 - 1), (y0 - 1, x0, x1), (y0, x0 - 1, x1 + 1),
                    (y0 + 1, x0 - 1, x1 + 1)]
            band = (y0 + 2, x0, x1)
        else:
            rows = [(y0 - 3, x0 + 2, x1 - 3), (y0 - 2, x0, x1 - 1), (y0 - 1, x0 - 1, x1), (y0, x0 - 1, x1),
                    (y0 + 1, x0 - 1, x1)] + [(y, x0 - 2, x0 + 3) for y in range(y0 + 2, y1 - 4)]
            band = (y0 + 2, x0 + 4, x1)
        for y, a, b in rows:
            for x in range(a, b + 1):
                cv.set(x, y, WHITE if (x % 2 == 0 and y % 2 == 0) else m)
        cv.hl(band[1], band[2], band[0], d)
    elif name == 'bandana':
        rows = [(y0 - 2, x0 + 2, x1 - 2), (y0 - 1, x0 + 1, x1 - 1), (y0, x0, x1), (y0 + 1, x0, x1)]
        _rows(cv, rows, m, d)
        for x in range(x0 + 1, x1, 3):
            cv.set(x, y0, WHITE)
        if v == 'b':
            cv.pts([(11, y0 + 2), (12, y0 + 2), (10, y0 + 3), (13, y0 + 3)], d)
        elif v == 's':
            cv.pts([(x0 - 1, y0 + 1), (x0 - 2, y0 + 2), (x0 - 1, y0 + 3)], d)


def extras(cv, g, sp):
    x0, x1, y0, y1, fy, v = g.x0, g.x1, g.y0, g.y1, g.fy, g.view
    hi, hm, hd = HAIR[sp.get('hairc', 'dbrown')]
    bc = HAIR[sp['beardc']] if sp.get('beardc') else (hi, hm, hd)
    sk, sh = SKIN[sp['skin']]
    if sp.get('stubble') and v != 'b':
        if v == 'f':
            cv.hl(x0 + 2, x1 - 2, y1, sh)
            cv.pts([(x0 + 1, y1 - 1), (x0 + 3, y1 - 1), (x1 - 3, y1 - 1), (x1 - 1, y1 - 1), (x0, y1 - 2), (x1, y1 - 2)], sh)
        else:
            cv.hl(x0 + 6, x1 - 2, y1, sh)
            cv.pts([(x0 + 7, y1 - 1), (x1 - 3, y1 - 1), (x1 - 1, y1 - 1)], sh)
    if sp.get('beard'):
        if v == 'f':
            mc = MOUTH[sp['skin']]
            cv.hl(x0, x1, y1 - 2, bc[1])
            cv.hl(x0 + 1, x1 - 1, y1 - 1, bc[1])
            cv.hl(x0 + 2, x1 - 2, y1, bc[2])
            cv.vl(x0, y1 - 4, y1 - 3, bc[1])
            cv.vl(x1, y1 - 4, y1 - 3, bc[2])
            cv.hl(x0 + 4, x1 - 4, y1 - 3, bc[1])
            cv.hl(x0 + 5, x1 - 5, y1 - 2, mc)
            cv.set(x1, y1 - 2, bc[2])
            cv.set(x1 - 1, y1 - 1, bc[2])
        elif v == 's':
            cv.hl(x0 + 5, x1, y1 - 2, bc[1])
            cv.hl(x0 + 5, x1 - 1, y1 - 1, bc[1])
            cv.hl(x0 + 6, x1 - 2, y1, bc[2])
            cv.vl(x0 + 6, y1 - 4, y1 - 3, bc[1])
            cv.hl(x1 - 2, x1, y1 - 3, bc[1])
            cv.set(x1 - 1, y1 - 2, MOUTH[sp['skin']])
    elif sp.get('mustache'):
        if v == 'f':
            cv.hl(x0 + 4, x1 - 4, y1 - 3, bc[1])
            cv.set(x0 + 3, y1 - 2, bc[1])
            cv.set(x1 - 3, y1 - 2, bc[1])
        elif v == 's':
            cv.hl(x1 - 2, x1, y1 - 3, bc[1])
            cv.set(x1 - 3, y1 - 2, bc[1])
    gl = sp.get('glasses')
    if gl:
        if v == 'f':
            cv.hl(x0 + 1, x1 - 1, y1 - 6, gl)
            cv.pts([(x0 + 1, y1 - 5), (x0 + 1, y1 - 4), (x0 + 4, y1 - 5), (x0 + 4, y1 - 4), (x1 - 1, y1 - 5), (x1 - 1, y1 - 4),
                    (x1 - 4, y1 - 5), (x1 - 4, y1 - 4)], gl)
            cv.hl(x0 + 1, x0 + 4, y1 - 3, gl)
            cv.hl(x1 - 4, x1 - 1, y1 - 3, gl)
            cv.hl(x0 + 5, x1 - 5, y1 - 6, sk)
            cv.hl(x0 + 5, x1 - 5, y1 - 5, gl)
            cv.set(x0 + 2, y1 - 5, '#a6d8f0')
            cv.set(x1 - 2, y1 - 5, '#a6d8f0')
            cv.set(x0 + 2, y1 - 4, WHITE)
            cv.set(x1 - 2, y1 - 4, WHITE)
        elif v == 's':
            cv.hl(x1 - 4, x1 - 1, y1 - 6, gl)
            cv.hl(x1 - 4, x1 - 1, y1 - 3, gl)
            cv.vl(x1 - 4, y1 - 5, y1 - 4, gl)
            cv.vl(x1 - 1, y1 - 5, y1 - 4, gl)
            cv.hl(x0 + 5, x1 - 5, y1 - 5, gl)
            cv.set(x1 - 3, y1 - 5, '#a6d8f0')
    go = sp.get('goggles')
    if go:
        fr, st, ln = '#6f7a88', '#45403b', '#a6d8f0'
        if go == 'on':
            if v == 'f':
                cv.hl(x0 - 1, x1 + 1, y1 - 5, st)
                for a in (x0 + 1, x1 - 4):
                    cv.rect(a, y1 - 6, a + 3, y1 - 3, fr)
                    cv.rect(a + 1, y1 - 5, a + 2, y1 - 4, ln)
                cv.set(x0 + 3, y1 - 5, OUT)
                cv.set(x0 + 3, y1 - 4, OUT)
                cv.set(x1 - 3, y1 - 5, OUT)
                cv.set(x1 - 3, y1 - 4, OUT)
                cv.set(x0 + 2, y1 - 5, WHITE)
                cv.set(x1 - 2, y1 - 5, WHITE)
            elif v == 's':
                cv.hl(x0 - 1, x1 - 5, y1 - 5, st)
                cv.rect(x1 - 4, y1 - 6, x1, y1 - 3, fr)
                cv.rect(x1 - 3, y1 - 5, x1 - 1, y1 - 4, ln)
                cv.vl(x1 - 2, y1 - 5, y1 - 4, OUT)
                cv.set(x1 - 3, y1 - 5, WHITE)
            else:
                cv.hl(x0 - 1, x1 + 1, y1 - 5, st)
                cv.hl(11, 12, y1 - 5, fr)
        else:
            y = fy - 1
            if v == 'f':
                cv.hl(x0 - 1, x1 + 1, y, st)
                for a in (x0 + 1, x1 - 4):
                    cv.rect(a, y - 1, a + 3, y + 1, fr)
                    cv.rect(a + 1, y, a + 2, y, ln)
                    cv.set(a + 1, y, WHITE)
            elif v == 's':
                cv.hl(x0 - 1, x1 - 4, y, st)
                cv.rect(x1 - 3, y - 1, x1, y + 1, fr)
                cv.hl(x1 - 2, x1 - 1, y, ln)
            else:
                cv.hl(x0 - 1, x1 + 1, y, st)
    if sp.get('pencil'):
        py, pk, tip = '#ffd95c', '#f29bb5', '#45403b'
        if v == 'f':
            cv.set(x1 + 2, y1 - 9, pk)
            cv.set(x1 + 2, y1 - 8, py)
            cv.set(x1 + 1, y1 - 7, py)
            cv.set(x1 + 1, y1 - 6, tip)
        elif v == 'b':
            cv.set(x0 - 2, y1 - 9, pk)
            cv.set(x0 - 2, y1 - 8, py)
            cv.set(x0 - 1, y1 - 7, py)
            cv.set(x0 - 1, y1 - 6, tip)
        else:
            cv.set(x0 + 3, y1 - 7, pk)
            cv.hl(x0 + 4, x0 + 6, y1 - 6, py)
            cv.set(x0 + 7, y1 - 6, '#e8b878')
    er = sp.get('earring')
    if er:
        if v == 'f':
            cv.set(x0 - 1, y1 - 3, er)
            cv.set(x1 + 1, y1 - 3, er)
        elif v == 's':
            cv.set(x0 + 4, y1 - 3, er)
    hp = sp.get('headphones')
    if hp:
        m, d = R(hp)
        if v == 's':
            cv.rect(x0 + 3, y1 - 6, x0 + 6, y1 - 3, m)
            cv.rect(x0 + 4, y1 - 5, x0 + 5, y1 - 4, d)
            cv.vl(x0 + 5, y0 - 2, y1 - 7, d)
        else:
            cv.rect(x0 - 2, y1 - 6, x0 - 1, y1 - 3, m)
            cv.rect(x1 + 1, y1 - 6, x1 + 2, y1 - 3, d)
            cv.hl(x0 + 1, x1 - 1, y0 - 3, d)
            cv.pts([(x0 - 1, y0 - 1), (x0, y0 - 2), (x1 + 1, y0 - 1), (x1, y0 - 2), (x0 - 1, y0), (x1 + 1, y0),
                    (x0 - 1, y0 + 1), (x1 + 1, y0 + 1)], d)


# ---------------------------------------------------------------- saker i handen
PROPS = {
    'briefcase': dict(rows=['..DDD..', '.D...D.', '4444444', '3a333a3', '3333333', '4444444'], f=(-3, 1), s=(-2, 1),
                      hang=True),
    'briefcase_b': dict(rows=['..DDD..', '.D...D.', 'DDDDDDD', 'dMdddMd', 'ddddddd', 'DDDDDDD'], f=(-3, 1), s=(-2, 1),
                        hang=True),
    'handbag': dict(rows=['.R.R.', 'R...R', 'rrrrr', 'rraRr', 'RRRRR'], f=(-2, 0), s=(-1, 0), hang=True),
    'handbag_g': dict(rows=['.F.F.', 'F...F', 'eeeee', 'eeaEe', 'EEEEE'], f=(-2, 0), s=(-1, 0), hang=True),
    'shopbag': dict(rows=['.3.3..', '3h.h3.', '111112', '11r112', '1rrr12', '11r112', '222222'], f=(-3, 0), s=(-2, 0),
                    hang=True),
    'broom': dict(rows=['RRR', 'YaY', 'YaY', 'aYa'], hang=True, f=(0, 0), s=(0, 0)),
    'yoyo': dict(rows=['.w.', '.w.', '.w.', 'rrr', 'ryr', 'rrr'], f=(0, 2), s=(0, 2), hang=True),
    'balloon': dict(rows=['.rrr.', 'rwrrr', 'rwrrR', 'rrrrR', 'rrrRR', '.rRR.', '..R..'], f=(0, 0), s=(0, 0), hang=True, behind=True),
    'notepad': dict(rows=['aaaaa', 'wwwww', 'wGGGw', 'wwwww', 'wGGww', 'wwwww']),
    'clipboard': dict(rows=['3MMM3', '3www3', '3wGw3', '3www3', '3wGw3', '33333']),
    'mug': dict(rows=['.w..', '555.', 'wwwW', 'www.']),
    'phone': dict(rows=['DDD', 'DcD', 'DbD', 'DDD']),
    'newspaper': dict(rows=['wwwwww', 'wDDwGw', 'wGGGGw', 'wGwGGw', 'WWWWWW']),
    'teddy': dict(rows=['22.22', '22222', '2o2o2', '2yoy2', '.2y2.', '22y22', '22.22']),
    'car': dict(rows=['.rrr..', 'rrcrrr', 'RRRRRR', '.D..D.']),
    'ball': dict(rows=['.rw.', 'rrwb', 'ywbb', '.yb.']),
    'doll': dict(rows=['.YY.', 'YssY', 'Yssa', 'VVVV', '.VV.', 'VVVV', '.s.s']),
    'robot': dict(rows=['..r..', 'MMMMM', 'McMcM', '.kkk.', 'MbYrM', 'MMMMM', '.k.k.']),
    'pinwheel': dict(rows=['rrY', 'bwY', 'bee', '.2.', '.2.', '.2.'], f=(-1, -5), s=(0, -5), hang=True),
    'lollipop': dict(rows=['.PP.', 'PwPP', 'PPwP', '.PP.', '..w.', '..w.'], f=(-1, -5), s=(0, -5), hang=True),
    'wrench': dict(rows=['M.M', 'MMM', '.M.', '.M.', '.k.'], f=(-1, -3), s=(0, -3), hang=True),
    'dino': dict(rows=['.ee..', 'eoe..', 'eeeE.', '.eeEE', '.e.e.']),
    'blocks': dict(rows=['.rr..', '.rR..', 'bbYY.', 'bBYa.']),
}


def draw_prop(cv, g, sp, H, mode):
    """mode: 'side' (hänger/hålls i handen vid sidan), 'hold' (böjd arm), 'work' (framför kroppen)."""
    name = sp['prop'][0]
    p = PROPS[name]
    rows = p['rows']
    h = len(rows)
    w = max(len(r) for r in rows)
    hx, hy = H
    v = g.view
    flip = False
    if name == 'balloon':
        if mode == 'work':
            return
        sway = {1: -1, 2: 1}.get(g.pose, 0)
        bx = (17 if v == 'b' else 2) + (sway if v != 'b' else -sway)
        by = max(1, g.y0 - 10)
        ax, ay = bx + 2, by + 7
        cv.post = []
        n = hy - ay
        for i in range(n + 1):
            if v == 'b':
                xx = ax + int(round((hx + 1 - ax) * (max(0, i - n * 0.55) / (n * 0.45)))) if i > n * 0.55 else ax
            else:
                xx = ax + int(round((hx - ax) * (max(0, i - n * 0.55) / (n * 0.45)))) if i > n * 0.55 else ax
            cv.post.append((xx, ay + i, WHITE))
        cv.art(rows, bx, by)
        return
    if name == 'broom':
        if mode == 'work':
            return
        x = hx - 1 if v == 'f' else hx + 2
        cv.vl(x, hy - 9, 31, '#d9a066')
        cv.art(rows, x - 1, 32)
        return
    if p.get('hang'):
        if mode == 'work':
            return
        dx, dy = p['f'] if v != 's' else p['s']
        if v == 'b':
            flip = True
            x, y = hx - dx - w + 2, hy + dy
        else:
            x, y = hx + dx, hy + dy
    else:
        if v == 'b':
            if mode != 'side':
                return
            flip = True
            x, y = hx + 1, hy + 2 - h
        elif v == 's':
            x, y = hx + 1, hy + 2 - h
            if mode == 'work':
                x, y = hx, hy + 1 - h
        elif mode == 'side':
            x, y = hx - w + 1, hy + 2 - h
        elif mode == 'hold':
            x, y = hx - w // 2 + 1, hy - h + 1
        else:
            x, y = 12 - w // 2, hy - h + 1
    cv.art(rows, x, y, flip=flip)


# ---------------------------------------------------------------- bildruta och ark
def draw_frame(sp, view, pose):
    cv = Cv(24, 36)
    g = G()
    A = sp.get('kind', 'adult') == 'adult'
    g.A, g.view, g.pose = A, view, pose
    HH = sp.get('hh', 11 if A else 10)
    TW = sp.get('tw', 8 if A else 6)
    TH = sp.get('th', 10 if A else 6)
    LH = sp.get('lh', 7 if A else 5)
    g.LW = 4 if TW >= 8 else 3
    g.LH, g.TH, g.TW = LH, TH, TW
    g.walk, g.sit = pose in (1, 2), pose == 3
    dy = 1 if g.walk else (min(3, LH - 2) if g.sit else 0)
    g.leg_top = 33 - LH + 1 + dy
    g.tb = g.leg_top - 1
    g.tt = g.tb - TH + 1
    g.y1 = g.tt - 1
    g.y0 = g.y1 - HH + 1
    g.x0, g.x1 = 6, 17
    g.fy = g.y1 - 7
    if view == 's':
        sw = TW - 2
        g.tx0 = 12 - sw // 2
        g.tx1 = g.tx0 + sw - 1
    else:
        g.tx0 = 12 - TW // 2
        g.tx1 = g.tx0 + TW - 1
    g.AL = max(2, TH - 4)
    g.ua = 3 if A else 2
    prop = sp.get('prop')
    hold = bool(prop) and len(prop) > 1 and prop[1]
    feats = sp.get('feats', [])
    H = None
    pmode = 'side'
    if view == 's':
        if g.walk:
            arm_side(cv, g, sp, 2 if pose == 1 else -2, 'swing', far=True)
        legs_side(cv, g, sp)
        torso(cv, g, sp)
        for f in feats:
            f(cv, g, sp)
        if g.sit:
            H = arm_side(cv, g, sp, 0, 'work')
            pmode = 'work'
        elif hold:
            H = arm_side(cv, g, sp, 0, 'hold')
            pmode = 'hold'
        else:
            H = arm_side(cv, g, sp, 0 if not g.walk else (-2 if pose == 1 else 2), 'swing')
    else:
        legs_fb(cv, g, sp)
        torso(cv, g, sp)
        for f in feats:
            f(cv, g, sp)
        pside = 0 if view == 'f' else 1
        if g.sit:
            if view == 'f':
                H = arm_bent(cv, g, sp, 0)
                arm_bent(cv, g, sp, 1)
            else:
                arm_elbow(cv, g, sp, 0)
                arm_elbow(cv, g, sp, 1)
            pmode = 'work'
        else:
            s0 = ((-1 if pose == 1 else 1) if g.walk else 0) * (1 if view == 'f' else -1)
            for side in (0, 1):
                if hold and side == pside:
                    if view == 'f':
                        H = arm_bent(cv, g, sp, side)
                    else:
                        arm_elbow(cv, g, sp, side)
                    pmode = 'hold'
                else:
                    hh = arm_straight(cv, g, sp, side, s0 if side == 0 else -s0)
                    if side == pside:
                        H = hh
    head(cv, g, sp)
    hair(cv, g, sp)
    hat(cv, g, sp)
    extras(cv, g, sp)
    under = None
    if prop and H:
        if PROPS[prop[0]].get('behind'):
            under = Cv(24, 36)
            draw_prop(under, g, sp, H, pmode)
        else:
            draw_prop(cv, g, sp, H, pmode)
    if under:
        under.blit(cv)
        cv = under
    cv.outline()
    for x, y, c in getattr(cv, 'post', []):
        if cv.get(x, y) in (None, OUT):
            cv.set(x, y, c)
    return cv


def sheet(sp):
    sh = Cv(96, 108)
    for r, v in enumerate('fbs'):
        for c in range(4):
            sh.blit(draw_frame(sp, v, c), c * 24, r * 36)
    return sh
