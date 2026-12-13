# -*- coding: utf-8 -*-
"""Översikter b-ui.png (paneler och knappar uttöjda med 9-slice, x4) och b-logo-appicon.png."""
import os
from PIL import Image, ImageDraw, ImageFont
from lib import ASSETS, rgba
import ui as U

PREV = os.path.join(ASSETS, '_preview')


def load(n, folder='ui'):
    return Image.open(os.path.join(ASSETS, folder, n + '.png')).convert('RGBA')


def nine(im, w, h, s):
    """9-slice: hörnen s x s töjs inte."""
    W, H = im.size
    o = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    xs = [(0, s, 0, s), (s, W - s, s, w - s), (W - s, W, w - s, w)]
    ys = [(0, s, 0, s), (s, H - s, s, h - s), (H - s, H, h - s, h)]
    for (sx0, sx1, dx0, dx1) in xs:
        for (sy0, sy1, dy0, dy1) in ys:
            if dx1 <= dx0 or dy1 <= dy0 or sx1 <= sx0 or sy1 <= sy0:
                continue
            o.paste(im.crop((sx0, sy0, sx1, sy1)).resize((dx1 - dx0, dy1 - dy0), Image.NEAREST), (dx0, dy0))
    return o


def ui_sheet():
    U.build()
    W, H = 380, 300
    im = Image.new('RGBA', (W, H), rgba('#86a8a0'))
    lab = []

    def put(t, x, y, name=None):
        im.alpha_composite(t, (x, y))
        if name:
            lab.append((x, y + t.height + 1, name))
    pb, pd, pn = load('panel_box'), load('panel_dark'), load('panel_note')
    put(pb, 4, 4, 'panel_box')
    put(nine(pb, 150, 96, 8), 34, 4, '150x96')
    put(nine(pb, 60, 36, 8), 34, 112, '60x36')
    put(nine(pb, 84, 24, 8), 100, 112, '84x24')
    put(pd, 192, 4, 'panel_dark')
    put(nine(pd, 150, 44, 8), 222, 4, '150x44')
    put(nine(pd, 60, 36, 8), 222, 60, '60x36')
    put(nine(pd, 84, 24, 8), 288, 60, '84x24')
    put(pn, 192, 60, 'panel_note')
    put(nine(pn, 110, 30, 8), 222, 108, '110x30')
    put(nine(pn, 36, 36, 8), 338, 100, '36x36')
    # knappar
    txt = {'yellow': 'BYGG', 'green': u'KÖP', 'red': 'RIV', 'blue': 'MER'}
    for i, col in enumerate(('yellow', 'green', 'red', 'blue')):
        y = 150 + i * 26
        b, bd = load('btn_' + col), load('btn_%s_down' % col)
        put(b, 4, y, None)
        put(bd, 30, y, None)
        put(nine(b, 72, 16, 8), 58, y, None)
        put(nine(bd, 72, 16, 8), 134, y, None)
        put(nine(b, 40, 16, 8), 210, y, None)
        lab.append((4, y + 17, 'btn_%s / _down' % col))
        lab.append((58 + 22, y + 5, '#' + txt[col]))
        lab.append((134 + 22, y + 7, '#' + txt[col]))
    # flikar på en panel
    t0, t1 = load('tab'), load('tab_on')
    put(nine(pb, 116, 50, 8), 258, 165, 'tab_on + tab + tab')
    put(nine(t1, 36, 16, 8), 262, 150)
    put(nine(t0, 36, 16, 8), 299, 150)
    put(nine(t0, 36, 16, 8), 336, 150)
    put(t0, 258, 232, 'tab')
    put(t1, 286, 232, 'tab_on')
    # bubbla, mätare, markör
    bu = load('bubble')
    put(bu, 4, 258, 'bubble')
    bb = nine(bu, 20, 20, 5)
    em = load('e_toy', 'emotes')
    bb.alpha_composite(em, (2, 0))
    put(bb, 30, 256, '+ e_toy')
    b2 = nine(bu, 20, 20, 5)
    b2.alpha_composite(load('e_gear_0', 'emotes'), (2, 0))
    put(b2, 60, 256)
    b3 = nine(bu, 20, 20, 5)
    b3.alpha_composite(load('e_laugh_1', 'emotes'), (2, 0))
    put(b3, 84, 256)
    put(nine(bu, 44, 24, 5), 110, 254, '44x24')
    bg, bf = load('bar_bg'), load('bar_fill')
    put(bg, 170, 258, 'bar_bg')
    put(bf, 192, 258, 'bar_fill')
    bar = nine(bg, 64, 6, 2)
    bar.alpha_composite(bf.resize((38, 6), Image.NEAREST).crop((0, 0, 38, 6)), (1, 0))
    put(bar, 170, 276, '64 px, 60 %')
    put(load('cursor_tile'), 250, 262, 'cursor_tile')
    S = 4
    big = im.resize((W * S, H * S), Image.NEAREST)
    d = ImageDraw.Draw(big)
    try:
        f = ImageFont.truetype('arialbd.ttf', 30)
    except Exception:
        f = ImageFont.load_default()
    for x, y, t in lab:
        if t.startswith('#'):
            d.text((x * S, y * S), t[1:], fill=rgba('#2b1d2e'), font=f)
        else:
            d.text((x * S, y * S), t, fill=rgba('#2b1d2e'))
    big.convert('RGB').save(os.path.join(PREV, 'b-ui.png'))


def logo_sheet():
    lg = load('logo')
    ai = Image.open(os.path.join(ASSETS, 'ui', 'appicon.png'))
    assert ai.mode == 'RGB' and ai.size == (1024, 1024)
    W, H = 180 * 4 + 40 + 512 + 40, 600
    im = Image.new('RGBA', (W, H), rgba('#efe8d8'))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 300, 180 * 4 + 40, H], fill=rgba('#2c4a8a'))
    big = lg.resize((720, 224), Image.NEAREST)
    im.alpha_composite(big, (20, 30))
    im.alpha_composite(big, (20, 330))
    im.paste(ai.resize((512, 512), Image.NEAREST), (780, 20))
    im.paste(ai.resize((64, 64), Image.NEAREST), (780, 536))
    im.paste(ai.resize((128, 128), Image.LANCZOS).resize((60, 60), Image.LANCZOS), (860, 538))
    d.text((20, 270), 'logo 180x56 (x4)', fill=rgba('#2b1d2e'))
    d.text((940, 560), 'appicon 1024x1024 (visas 512, 64 och 60)', fill=rgba('#2b1d2e'))
    im.convert('RGB').save(os.path.join(PREV, 'b-logo-appicon.png'))


if __name__ == '__main__':
    ui_sheet()
    logo_sheet()
    print('ok')
