# -*- coding: utf-8 -*-
"""Scenbilder: golv, vägg och föremål hopsatta till rum, för att se att allt hänger ihop."""
import json
import os
from PIL import Image, ImageDraw
from pal import ASSETS

PREV = os.path.join(ASSETS, '_preview')
T = 24
_cache = {}


def img(rel):
    if rel not in _cache:
        _cache[rel] = Image.open(os.path.join(ASSETS, rel)).convert('RGBA')
    return _cache[rel]


class Scene:
    def __init__(s, tw, th, bg=(60, 52, 66, 255)):
        s.man = json.load(open(os.path.join(ASSETS, 'manifest-a.json'), encoding='utf-8'))
        s.im = Image.new('RGBA', (tw * T, th * T), bg)
        s.items = []
        s.edges = []

    def floor(s, x, y, w, h, name, variants='ab', top=None):
        for j in range(h):
            for i in range(w):
                k = (i * 7 + j * 13 + (i * j) % 3 + x + y * 3) % 5
                v = variants[0] if k < 3 or len(variants) == 1 else variants[1 + (k - 3) % (len(variants) - 1)]
                if top and j == 0:
                    v = top
                s.im.alpha_composite(img(s.man['floors'][name + '_' + v]), ((x + i) * T, (y + j) * T))

    def room(s, x, y, w, h, floor, wall, variants='ab', top=None):
        """Väggrad på y, golv på y+1 .. y+h-1."""
        for i in range(w):
            s.im.alpha_composite(img(s.man['walls'][wall]), ((x + i) * T, y * T))
        s.floor(x, y + 1, w, h - 1, floor, variants, top)
        s.edges.append((x, y, w, h))

    def over(s, key, tx, ty):
        s.im.alpha_composite(img(s.man['walls'][key]), (tx * T, ty * T))

    def put(s, key, tx, ty, frame=0, dx=0, dy=0):
        """tx,ty = fotavtryckets nedre vänstra ruta."""
        o = s.man['objects'][key]
        f = o['frames'][frame] if 'frames' in o else o['file']
        g = img(f)
        if o.get('wall'):
            s.im.alpha_composite(g, (tx * T + dx, ty * T + dy))
            return
        px, py = tx * T + dx, (ty + 1) * T - g.height + dy - 2
        s.items.append((py + g.height, px, py, g, o))

    def finish(s, path, scale=3):
        d = ImageDraw.Draw(s.im)
        for (x, y, w, h) in s.edges:       # tunna väggkanter
            x0, y0, x1, y1 = x * T, y * T, (x + w) * T - 1, (y + h) * T - 1
            d.rectangle([x0, y0, x0 + 1, y1], fill=(61, 42, 63, 255))
            d.rectangle([x1 - 1, y0, x1, y1], fill=(61, 42, 63, 255))
            d.rectangle([x0, y1 - 1, x1, y1], fill=(61, 42, 63, 255))
        sh = Image.new('RGBA', s.im.size, (0, 0, 0, 0))
        ds = ImageDraw.Draw(sh)
        for (_, px, py, g, o) in s.items:  # enkel skugga (spelet ritar sin egen)
            ds.ellipse([px + 1, py + g.height - 6, px + g.width - 2, py + g.height + 2], fill=(30, 20, 40, 70))
        s.im.alpha_composite(sh)
        for (_, px, py, g, o) in sorted(s.items, key=lambda t: t[0]):
            s.im.alpha_composite(g, (px, py))
        out = s.im.resize((s.im.width * scale, s.im.height * scale), Image.NEAREST).convert('RGB')
        os.makedirs(PREV, exist_ok=True)
        out.save(path)
        return path


def scene_factory():
    s = Scene(22, 19)
    # --- fabriksgolv (14 x 8) ---
    s.room(0, 0, 14, 8, 'factory', 'wall_factory', variants='a', top='b')
    s.over('wall_window', 2, 0)
    s.over('wall_window', 8, 0)
    s.put('clock', 5, 0)
    s.put('noticeboard', 11, 0)
    s.put('saw_bench', 0, 2)
    s.put('sewing_station', 3, 2, 1)
    s.put('tin_press', 6, 2)
    s.put('injection_molder', 9, 2, 1)
    s.put('paint_booth', 12, 2, 1)
    for i in range(5):
        s.put('conveyor', 2 + i, 4, i % 2)
    s.put('robot_arm', 7, 4)
    s.put('packing_line', 8, 4, 1)
    s.put('robot_arm', 1, 4, 1)
    s.put('pallet', 11, 4)
    s.put('pallet', 12, 5)
    s.put('lathe', 0, 6, 1)
    s.put('workbench', 3, 6)
    s.put('trash_bin', 5, 6)
    s.put('saw_bench', 6, 7, 1)
    s.put('sewing_station', 9, 7)
    s.put('plant', 13, 7)
    s.put('water_cooler', 13, 4)
    # --- lager (8 x 8) ---
    s.room(14, 0, 8, 8, 'warehouse', 'wall_warehouse')
    s.put('loading_door', 19, 0)
    s.put('pallet_rack_3', 14, 2)
    s.put('pallet_rack_2', 16, 2)
    s.put('pallet_rack_1', 14, 5)
    s.put('pallet_rack', 16, 5)
    s.put('forklift', 19, 4)
    s.put('pallet', 18, 6)
    s.put('pallet', 20, 7)
    s.put('pallet', 21, 7)
    s.put('pallet', 15, 7)
    # --- designstudio (7 x 6) ---
    s.room(0, 8, 7, 6, 'wood_light', 'wall_design')
    s.over('wall_window', 5, 8)
    s.put('mood_board', 2, 8)
    s.put('drafting_table', 0, 10)
    s.put('design_pc', 3, 10)
    s.put('clay_stand', 6, 10)
    s.put('drafting_table', 1, 12)
    s.put('design_pc', 4, 13)
    s.put('plant', 0, 13)
    s.put('display_case', 5, 9, dy=-10) if False else None
    # --- forskningslabb + prototyp (7 x 6) ---
    s.room(7, 8, 7, 6, 'lab', 'wall_lab')
    s.put('whiteboard', 8, 8)
    s.put('lab_bench', 7, 10, 1)
    s.put('material_shelf', 9, 10)
    s.put('test_rig', 10, 10, 1)
    s.put('research_pc', 12, 10)
    s.put('printer3d', 13, 10, 1)
    s.put('lab_bench', 8, 13)
    s.put('test_rig', 11, 13)
    s.put('research_pc', 12, 13)
    # --- lekrum (8 x 6) ---
    s.room(14, 8, 8, 6, 'playmat', 'wall_play')
    s.put('mirror_window', 15, 8)
    s.put('painting', 19, 8)
    s.put('toy_chest', 14, 10)
    s.put('observer_desk', 18, 10)
    s.put('ball_pit', 20, 10)
    s.put('play_table', 15, 12)
    s.put('beanbag', 19, 12)
    s.put('beanbag', 20, 13)
    s.put('play_table', 17, 13, dx=6) if False else None
    s.put('toy_chest', 21, 13)
    # --- ute (22 x 5) ---
    for i in range(22):
        s.im.alpha_composite(img('walls/wall_outer.png'), (i * T, 14 * T))
    for x in (1, 4, 16, 19):
        s.over('wall_window', x, 14)
    s.over('wall_door_open', 10, 14)
    s.floor(0, 15, 22, 4, 'grass', 'abc')
    s.floor(9, 15, 3, 4, 'paving')
    s.floor(12, 15, 6, 3, 'asphalt', 'a')
    for j in range(3):
        s.im.alpha_composite(img('floors/asphalt_b.png'), (17 * T, (15 + j) * T))
    s.put('truck', 12, 17)
    s.put('company_sign', 5, 17)
    s.put('tree', 0, 18)
    s.put('tree', 19, 18)
    s.put('bush', 3, 15)
    s.put('bush', 8, 18)
    s.put('flowerbed', 4, 18)
    s.put('flowerbed', 7, 15)
    s.put('lamp_post', 9, 18)
    s.put('bike_rack', 2, 16) if False else None
    s.put('bike_rack', 6, 18) if False else None
    s.put('bench', 10, 18, dx=6)
    return s.finish(os.path.join(PREV, 'a-scene-factory.png'))


def scene_office():
    s = Scene(22, 15)
    # reception (8 x 5)
    s.room(0, 0, 8, 5, 'lobby', 'wall_lobby')
    s.over('wall_window', 1, 0)
    s.over('wall_door_open', 6, 0)
    s.put('painting', 3, 0)
    s.put('clock', 4, 0)
    s.put('reception_desk', 3, 2)
    s.put('display_case', 0, 2)
    s.put('plant', 7, 2)
    s.put('waiting_sofa', 0, 4)
    s.put('golden_teddy', 3, 4)
    s.put('gumball', 5, 4)
    s.put('display_case', 7, 4)
    # marknad (7 x 5)
    s.room(8, 0, 7, 5, 'carpet_red', 'wall_marketing')
    s.put('poster_board', 9, 0)
    s.put('marketing_desk', 8, 2)
    s.put('easel', 11, 2)
    s.put('tv_camera', 13, 2)
    s.put('marketing_desk', 10, 4)
    s.put('plant', 14, 4)
    s.put('easel', 8, 4)
    # chefens kontor (7 x 5)
    s.room(15, 0, 7, 5, 'carpet_blue', 'wall_office')
    s.over('wall_window', 16, 0)
    s.put('sales_chart', 18, 0)
    s.put('trophy_case', 15, 2)
    s.put('boss_desk', 18, 3)
    s.put('armchair', 21, 2)
    s.put('armchair', 16, 4)
    s.put('plant', 21, 4)
    s.put('golden_teddy', 17, 2)
    # korridor (22 x 3)
    s.room(0, 5, 22, 3, 'corridor', 'wall_corridor')
    for x in (2, 12):
        s.over('wall_door_open', x, 5)
    s.put('noticeboard', 5, 5)
    s.put('clock', 9, 5)
    s.put('painting', 16, 5)
    s.put('bench', 6, 6)
    s.put('vending', 4, 6)
    s.put('arcade', 10, 6)
    s.put('water_cooler', 14, 6)
    s.put('trash_bin', 15, 6)
    s.put('plant', 0, 6)
    s.put('gumball', 18, 6)
    s.put('bench', 19, 6)
    # personalrum (9 x 7)
    s.room(0, 8, 9, 7, 'staff', 'wall_staff')
    s.over('wall_window', 4, 8)
    s.put('noticeboard', 7, 8)
    s.put('fridge', 0, 10)
    s.put('coffee_machine', 1, 10)
    s.put('vending', 2, 10)
    s.put('sofa_staff', 5, 10)
    s.put('staff_table', 1, 13)
    s.put('foosball', 5, 13)
    s.put('arcade', 8, 11)
    s.put('trash_bin', 4, 14)
    s.put('plant', 8, 14)
    # toaletter (5 x 7)
    s.room(9, 8, 5, 7, 'tile_blue', 'wall_toilet')
    for i in range(3):
        s.put('toilet_stall', 9 + i, 10)
    s.put('sink', 12, 10)
    s.put('sink', 13, 10)
    s.put('trash_bin', 13, 13)
    s.put('plant', 9, 14)
    # prototypverkstad (8 x 7)
    s.room(14, 8, 8, 7, 'workshop', 'wall_workshop')
    s.put('tool_wall', 15, 8)
    s.put('tool_wall', 19, 8)
    s.put('workbench', 14, 10)
    s.put('lathe', 17, 10)
    s.put('printer3d', 20, 10)
    s.put('material_shelf', 21, 10)
    s.put('workbench', 15, 13)
    s.put('saw_bench', 18, 13)
    s.put('clay_stand', 21, 13)
    s.put('bike_rack', 14, 14) if False else None
    return s.finish(os.path.join(PREV, 'a-scene-rooms.png'))


def main():
    print(scene_factory())
    print(scene_office())


if __name__ == '__main__':
    main()
