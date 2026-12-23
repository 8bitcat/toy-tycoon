# -*- coding: utf-8 -*-
"""Efterarbetet som gör all grafik till samma stil (omritningen 23 dec): konturen tar färg av det den ligger mot
(sel-out, aldrig svart), ljus uppifrån vänster och varm skugga nedtill höger på varje form, varma vita toner.
Leksaksdelarna (assets/toys) har nyckelfärger och får samma behandling i js/toyart.js när de målats.
    python tools/pix/finish.py      ritar om allt från källorna (a, b, emotes-raw) och efterarbetar"""
import os
import subprocess
import sys
from collections import deque
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.normpath(os.path.join(HERE, '..', '..', 'assets'))
INK = {(0x2b, 0x1d, 0x2e), (0x2a, 0x1c, 0x1e)}
DEEP = (0x2a, 0x1c, 0x1e)
N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
N8 = N4 + ((1, 1), (-1, 1), (1, -1), (-1, -1))
WARM = {(0xfb, 0xf7, 0xef): (0xff, 0xf8, 0xec), (0xe6, 0xe0, 0xd4): (0xf0, 0xe4, 0xcc), (0xc4, 0xbd, 0xb0): (0xd2, 0xc2, 0xaa),
        (0x94, 0x8c, 0x80): (0x9c, 0x8c, 0x7c), (0x61, 0x5a, 0x52): (0x68, 0x5a, 0x50), (0x45, 0x40, 0x3b): (0x4c, 0x40, 0x3e),
        (0x3d, 0x2a, 0x3f): (0x46, 0x2e, 0x34), (0x2e, 0x22, 0x24): (0x3a, 0x28, 0x2a),
        (0xd9, 0x49, 0x3d): (0xdc, 0x50, 0x40), (0xa8, 0x32, 0x3a): (0xa6, 0x34, 0x3a),
        (0x2c, 0x4a, 0x8a): (0x34, 0x4c, 0x8c), (0x6f, 0x7a, 0x88): (0x70, 0x78, 0x88), (0x4a, 0x52, 0x60): (0x50, 0x52, 0x62)}


def mix(a, b, k):
    return tuple(round(a[i] * (1 - k) + b[i] * k) for i in range(3))


def light(c, k=.2):
    return mix(c, (255, 244, 196), k)


def dark(c, k=.18):
    return mix(c, (70, 30, 62), k)


def finish(im, shade=True):
    im = im.convert('RGBA')
    W, H = im.size
    src = im.load()
    P = {(x, y): src[x, y][:3] for y in range(H) for x in range(W) if src[x, y][3]}
    P = {k: WARM.get(v, v) for k, v in P.items()}
    ink = {k for k, v in P.items() if v in INK}
    # ögon, munnar och små hål: fristående prickar inne i en form behåller den mörka tonen
    keep, seen = set(), set()
    for s in ink:
        if s in seen:
            continue
        comp, q, edge = [s], deque([s]), False
        seen.add(s)
        while q:
            x, y = q.popleft()
            for dx, dy in N4:
                n = (x + dx, y + dy)
                if n not in P:
                    edge = True
                elif n in ink and n not in seen:
                    seen.add(n)
                    comp.append(n)
                    q.append(n)
        if not edge and len(comp) <= 9:
            keep.update(comp)
    out = dict(P)
    if shade:
        # yta med samma färg: bara ytor på minst sex bildpunkter får form
        size, done = {}, set()
        for s, c in P.items():
            if s in done or s in ink:
                continue
            comp, q = [s], deque([s])
            done.add(s)
            while q:
                x, y = q.popleft()
                for dx, dy in N4:
                    n = (x + dx, y + dy)
                    if n in P and n not in done and P[n] == c:
                        done.add(n)
                        comp.append(n)
                        q.append(n)
            for p in comp:
                size[p] = len(comp)
        wall = lambda p: p not in P or p in ink
        for (x, y), c in P.items():
            if (x, y) in ink or size[(x, y)] < 6:
                continue
            u, d, l, r = wall((x, y - 1)), wall((x, y + 1)), wall((x - 1, y)), wall((x + 1, y))
            if (d and not u) or (r and not l and not u):
                out[(x, y)] = dark(c, .24 if d else .16)
            elif (u and not d) or (l and not r and not d):
                out[(x, y)] = light(c, .30 if u else .16)
    for (x, y) in ink:
        if (x, y) in keep:
            out[(x, y)] = DEEP
            continue
        acc, w = [0, 0, 0], 0
        for i, (dx, dy) in enumerate(N8):
            n = (x + dx, y + dy)
            if n in P and n not in ink:
                k = 3 if i < 4 else 1
                w += k
                for j in range(3):
                    acc[j] += P[n][j] * k
        if not w:
            out[(x, y)] = DEEP
            continue
        c = tuple(a / w for a in acc)
        # ljusare kontur uppe till vänster, tyngre på undersidan
        top = (x, y - 1) not in P or (x - 1, y) not in P
        bot = (x, y + 1) not in P
        f, m = (.40, .46) if bot else (.52, .30) if top else (.42, .42)
        out[(x, y)] = mix(tuple(v * f for v in c), DEEP, m)
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = o.load()
    for k, c in out.items():
        px[k] = tuple(int(max(0, min(255, v))) for v in c) + (255,)
    return o


def folder(name, src=None, shade=True, skip=()):
    d = os.path.join(ASSETS, name)
    for f in sorted(os.listdir(src or d)):
        if f.endswith('.png') and f not in skip:
            finish(Image.open(os.path.join(src or d, f)), shade).save(os.path.join(d, f))


def main():
    what = sys.argv[1:] or ['a', 'b']
    env = dict(os.environ, PYTHONIOENCODING='utf-8')
    jobs = []
    if 'a' in what or 'golv' in what:
        arg = ['floors', 'walls'] + (['objects'] if 'a' in what else [])
        jobs.append(subprocess.Popen([sys.executable, 'build.py', *arg], cwd=os.path.join(HERE, 'a'), env=env, stdout=subprocess.DEVNULL))
    if 'b' in what:
        jobs.append(subprocess.Popen([sys.executable, 'build.py'], cwd=os.path.join(HERE, 'b'), env=env, stdout=subprocess.DEVNULL))
    assert all([j.wait() == 0 for j in jobs])
    if 'a' in what or 'golv' in what:
        for f in ('wall_window', 'wall_door_open'):
            p = os.path.join(ASSETS, 'walls', f + '.png')
            finish(Image.open(p)).save(p)
    if 'a' in what:
        folder('objects')
    if 'b' in what:
        folder('emotes', os.path.join(HERE, 'emotes-raw'))
        folder('chars')
        folder('icons')
        folder('ui', skip=('appicon.png', 'panel_box.png', 'panel_dark.png', 'bar_bg.png', 'bar_fill.png'))
    print('omritat:', what)


if __name__ == '__main__':
    main()
