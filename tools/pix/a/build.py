# -*- coding: utf-8 -*-
"""Bygger all grafik för grafiker A (golv, väggar, föremål), manifest-a.json och översiktsbilder.

    python tools/pix/a/build.py            allt
    python tools/pix/a/build.py floors     bara golv (+ översikt)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import ASSETS, S
import preview

PREV = preview.PREV


def build_floors(man):
    import floors
    items = {}
    for key, (fn, v) in floors.FLOORS.items():
        s = fn(v)
        assert (s.w, s.h) == (24, 24), key
        s.save(os.path.join(ASSETS, 'floors', key + '.png'))
        man['floors'][key] = 'floors/' + key + '.png'
        items[key] = s.im
    # översikt: varje golv för sig (3x3) + blandat a/b
    cells = []
    names = sorted({k.rsplit('_', 1)[0] for k in items})
    for n in names:
        vs = [k for k in items if k.rsplit('_', 1)[0] == n]
        for k in vs:
            cells.append((k, [items[k]]))
        cells.append((n + ' mix', [items[k] for k in vs] + [items[vs[0]]]))
    preview.sheet(cells, os.path.join(PREV, 'a-floors.png'), 72, 72, 6, tile='mix')


def build_walls(man):
    import walls
    items = []
    for key, fn in walls.WALLS.items():
        s = fn()
        assert (s.w, s.h) == (24, 24), key
        s.save(os.path.join(ASSETS, 'walls', key + '.png'))
        man['walls'][key] = 'walls/' + key + '.png'
        items.append((key, s.im))
    from PIL import Image
    cells = []
    d = dict(items)
    for key, im in items:
        if key in ('wall_window', 'wall_door_open'):
            continue
        row = Image.new('RGBA', (96, 24))
        for i in range(4):
            row.alpha_composite(im, (i * 24, 0))
        if key in ('wall_lobby', 'wall_outer', 'wall_staff', 'wall_corridor', 'wall_office', 'wall_toilet'):
            row.alpha_composite(d['wall_window'], (24, 0))
            row.alpha_composite(d['wall_door_open'], (72, 0))
        cells.append((key, row))
    cells.append(('wall_window', d['wall_window']))
    cells.append(('wall_door_open', d['wall_door_open']))
    preview.sheet(cells, os.path.join(PREV, 'a-walls.png'), 100, 28, 3)


def build_objects(man):
    import objects
    groups = {}
    for key, o in objects.OBJECTS.items():
        frames = []
        for f in range(o['frames']):
            s = o['fn'](f) if o['frames'] > 1 else o['fn']()
            assert (s.w, s.h) == objects.SIZES[key], (key, s.w, s.h, objects.SIZES[key])
            name = key if f == 0 else key + '_2'
            s.save(os.path.join(ASSETS, 'objects', name + '.png'))
            frames.append((name, s.im))
        e = {'file': 'objects/' + key + '.png', 'w': s.w, 'h': s.h, 'fw': o['fw'], 'fh': o['fh']}
        if o['wall']:
            e['wall'] = True
        if len(frames) > 1:
            e['frames'] = ['objects/' + n + '.png' for n, _ in frames]
        man['objects'][key] = e
        groups.setdefault(o['group'], []).append((key, [im for _, im in frames]))
    missing = set(objects.SIZES) - set(objects.OBJECTS)
    if missing:
        print('SAKNAS:', sorted(missing))
    sheets = [('1', ['reception', 'design', 'lab']), ('2', ['proto', 'play']), ('3', ['factory']),
              ('4', ['warehouse', 'marketing', 'staff']), ('5', ['toilet', 'office', 'corridor']), ('6', ['outdoor'])]
    for n, gs in sheets:
        cells = [c for g in gs for c in groups.get(g, [])]
        if cells:
            cw = 102 if n != '6' else 76
            ch = 62 if n == '6' else 50
            preview.sheet(cells, os.path.join(PREV, 'a-objects-%s.png' % n), cw, ch, 4 if n != '6' else 4)


def main():
    what = sys.argv[1:] or ['floors', 'walls', 'objects', 'scenes']
    mpath = os.path.join(ASSETS, 'manifest-a.json')
    man = {'tile': 24, 'floors': {}, 'walls': {}, 'objects': {}}
    if os.path.exists(mpath):
        old = json.load(open(mpath, encoding='utf-8'))
        for k in ('floors', 'walls', 'objects'):
            if k not in what:
                man[k] = old.get(k, {})
    if 'floors' in what:
        build_floors(man)
    if 'walls' in what:
        build_walls(man)
    if 'objects' in what:
        build_objects(man)
    with open(mpath, 'w', encoding='utf-8') as f:
        json.dump(man, f, indent=1, ensure_ascii=False)
    if 'scenes' in what:
        import scenes
        scenes.main()
    # kontroll: varje fil i manifestet finns
    n = 0
    for sec in ('floors', 'walls', 'objects'):
        for k, v in man[sec].items():
            files = [v] if isinstance(v, str) else [v['file']] + v.get('frames', [])
            for p in files:
                assert os.path.exists(os.path.join(ASSETS, p)), p
                n += 1
    print('manifest-a.json OK:', {k: len(man[k]) for k in ('floors', 'walls', 'objects')}, 'filer:', n)


if __name__ == '__main__':
    main()
