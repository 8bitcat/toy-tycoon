# -*- coding: utf-8 -*-
"""Bygger alla leksaksdelar (avsnitt 7), manifest-c.json och oversiktsbilderna c-*.png.
Kor:  python tools/pix/c/build_all.py"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import *
import figures
import vehicles
import builds
import gadgets

F = figures.build()
V, META = vehicles.build()
B = builds.build()
G = gadgets.build()

ALL = {}
for d in (F, V, B, G):
    ALL.update(d)

# ---------------------------------------------------------------- spara + manifest
os.makedirs(TOYS, exist_ok=True)
manifest = {}
for name, cv in ALL.items():
    cv.save(name)
    if name in META:
        e = {'file': 'toys/%s.png' % name, 'wheels': META[name]['wheels']}
        if 'driver' in META[name]:
            e['driver'] = META[name]['driver']
        e['wheel'] = META[name]['wheel']
        manifest[name] = e
    else:
        manifest[name] = 'toys/%s.png' % name
with open(os.path.join(ASSETS, 'manifest-c.json'), 'w', encoding='utf-8') as fh:
    json.dump({'toys': manifest}, fh, indent=1)

# ---------------------------------------------------------------- kontroller
EXPECT = """head_doll head_baby head_hero head_teddy head_pony head_robot head_monster head_frog head_alien head_owl head_cat
head_dino hair_long hair_curly hair_ponytail hair_short hair_mohawk hair_bun hat_crown hat_knight hat_space hat_cap
hat_cowboy hat_pirate hat_wizard body_dress body_hero body_plush body_robot body_onesie body_space body_casual body_armor
body_ninja legs_doll legs_hero legs_plush legs_robot legs_wheels legs_tail legs_horse legs_jeans acc_sword acc_shield
acc_wand acc_bag acc_raygun acc_mic acc_ball acc_flower acc_book acc_guitar acc_bottle acc_comb car_sedan car_racer
car_truck car_bus car_train car_plane car_rocket car_monster car_pram car_tractor car_fire car_jeep wheel_wood wheel_tin
wheel_rubber wheel_big wheel_spoke build_house build_castle build_rocket build_car build_robot build_ship build_dollhouse
build_city build_dino bricks_wood bricks_click bricks_magnet gad_yoyo gad_top gad_hoop gad_ball gad_disc gad_cube gad_coil
gad_kite gad_jumprope gad_marbles gad_drawboard gad_clay gad_spinner gad_popit gad_slime gad_petegg gad_owl gad_robodog
gad_handheld gad_horse gad_duck gad_scooter gad_cards gad_surprise gad_blindbox gad_rock gad_memory gad_loom gad_skates
gad_drum gad_xylophone gad_tea""".split()
problems = []
for n in EXPECT:
    if n not in ALL:
        problems.append('SAKNAS ' + n)
for n in ALL:
    if n not in EXPECT:
        problems.append('EXTRA ' + n)
SIZES = {'wheel_wood': 12, 'wheel_tin': 12, 'wheel_rubber': 12, 'wheel_big': 18, 'wheel_spoke': 14}
for n, cv in ALL.items():
    x0, y0, x1, y1 = cv.bbox()
    if n in SIZES:
        if cv.w != SIZES[n]:
            problems.append('STORLEK ' + n)
        continue
    if x0 < 0 or y0 < 0 or x1 > 63 or y1 > 62:
        problems.append('UTANFOR %s %s' % (n, (x0, y0, x1, y1)))
    if n.startswith(('legs_', 'gad_', 'build_', 'bricks_')) and y1 != 62:
        problems.append('MARK %s nederkant y=%d' % (n, y1))
    if n.startswith('head_') and not (x0 >= 17 and x1 <= 47 and y0 >= 1 and y1 <= 28):
        problems.append('HUVUDRUTA %s %s' % (n, (x0, y0, x1, y1)))
    if n.startswith('head_') and (32, 27) not in cv.p:
        problems.append('HALS %s har ingen pixel pa (32,27)' % n)
for n, m in META.items():
    w = ALL[m['wheel']]
    for (x, y) in m['wheels']:
        if y - w.h // 2 + w.h - 1 != 62:
            problems.append('HJUL %s star inte pa marken' % n)
print('delar:', len(ALL), ' problem:', len(problems))
for p in problems:
    print('  ', p)


# ---------------------------------------------------------------- oversikter
def compose(*names):
    c = Cv()
    for n in names:
        c.paste(ALL[n])
    return c


def vehicle(car, head=None, hair=None, wheel=None):
    c = Cv()
    c.paste(ALL[car])
    w = ALL[wheel or META[car]['wheel']]
    for (x, y) in META[car]['wheels']:
        c.paste(w, x - w.w // 2, y - w.h // 2)
    if head:
        dx, dy = META[car]['driver']
        c.paste(ALL[head], dx - 32, dy - 27)
        if hair:
            c.paste(ALL[hair], dx - 32, dy - 27)
    return c


def grp(prefixes):
    return [(k, v) for k, v in ALL.items() if k.startswith(prefixes)]


sheet(grp(('head_', 'hair_', 'hat_')), 'c-heads.png', 7, 4)
sheet(grp(('body_', 'legs_', 'acc_')), 'c-bodies.png', 7, 4)
veh = []
for k in ALL:
    if k.startswith('car_'):
        veh.append((k, ALL[k]))
        veh.append((k + ' + hjul', vehicle(k)))
veh += grp('wheel_')
sheet(veh, 'c-vehicles.png', 6, 4)
sheet(grp(('build_', 'bricks_')), 'c-builds.png', 6, 4)
sheet(grp('gad_'), 'c-gadgets.png', 8, 4)

# riktiga farger till c-mix
RAMP = {
    'red': R('ee7b3a', 'd9493d', 'a8323a'), 'blue': R('5fa8e0', '3b6fc2', '2c4a8a'), 'green': R('b8e07a', '6cc05a', '3e8f4a'),
    'yellow': R('fff3a8', 'ffd95c', 'f2b33d'), 'pink': R('f9c8dc', 'f29bb5', 'c77ab8'), 'purple': R('c77ab8', '8d5ba8', '5c3a78'),
    'brown': R('d9a066', 'b87a45', '8f5a32'), 'white': R('fbf7ef', 'e6e0d4', 'c4bdb0'), 'teal': R('7fd8c8', '3aa89a', '2a7a72'),
    'orange': R('f2b33d', 'ee7b3a', 'd9493d'), 'sky': R('a6d8f0', '5fa8e0', '3b6fc2'), 'grey': R('dfe6ee', 'aab4c0', '6f7a88'),
    'dark': R('615a52', '45403b', '2e2224'), 'cream': R('fff3a8', 'e8d07a', 'd9a441'), 'lime': R('b8e07a', '6cc05a', '2a6142'),
    'skin1': R('f6c9a3', 'e0a47c', 'b8774f'), 'skin2': R('e0a47c', 'b8774f', '8a5236'), 'skin3': R('b8774f', '8a5236', '5c3524'),
    'hbrown': R('9a5c2e', '5a3a24', '2e2224'), 'hblond': R('e8d07a', 'd9a441', '9a5c2e'), 'hred': R('ee7b3a', 'b8432f', '8a2a24'),
    'hblack': R('615a52', '3b3b52', '2e2224'), 'hpink': R('f9c8dc', 'f29bb5', 'c77ab8'), 'hblue': R('a6d8f0', '5fa8e0', '3b6fc2'),
}


def col(cv, main, sec, skin='skin1', hair='hbrown'):
    return cv.recolor(keymap(RAMP[main], RAMP[sec], RAMP[skin], RAMP[hair]))


mix = [
    ('docka+hjalte+svard', col(compose('legs_hero', 'body_hero', 'head_doll', 'hair_long', 'acc_sword'), 'red', 'blue',
                              'skin1', 'hblond')),
    ('rymdnalle', col(compose('legs_robot', 'body_space', 'head_teddy', 'hat_space'), 'white', 'orange')),
    ('rymdnalle 2', col(compose('legs_robot', 'body_space', 'head_teddy', 'hat_space', 'acc_raygun'), 'brown', 'cream')),
    ('platrobot', col(compose('legs_robot', 'body_robot', 'head_robot', 'acc_raygun'), 'teal', 'red')),
    ('ponny', col(compose('legs_horse', 'body_plush', 'head_pony', 'hair_long'), 'white', 'purple', 'skin1', 'hpink')),
    ('racer + groda', col(vehicle('car_racer', 'head_frog'), 'green', 'yellow')),
    ('dockvagn + docka', col(vehicle('car_pram', 'head_doll', 'hair_curly'), 'sky', 'pink', 'skin1', 'hred')),
    ('riddare', col(compose('legs_hero', 'body_armor', 'head_hero', 'hat_knight', 'acc_shield'), 'blue', 'yellow', 'skin2')),
    ('sjojungfru', col(compose('legs_tail', 'body_dress', 'head_doll', 'hair_ponytail', 'acc_comb'), 'teal', 'purple',
                       'skin3', 'hblack')),
    ('trollkatt', col(compose('legs_jeans', 'body_ninja', 'head_cat', 'hat_wizard', 'acc_wand'), 'purple', 'orange')),
    ('bebis', col(compose('legs_plush', 'body_onesie', 'head_baby', 'hat_cap', 'acc_bottle'), 'sky', 'yellow', 'skin1',
                  'hblond')),
    ('monster + gitarr', col(compose('legs_jeans', 'body_casual', 'head_monster', 'hair_mohawk', 'acc_guitar'), 'lime',
                             'purple', 'skin1', 'hred')),
    ('rymdcowboy', col(compose('legs_wheels', 'body_hero', 'head_alien', 'hat_cowboy', 'acc_ball'), 'green', 'brown')),
    ('ugglepirat', col(compose('legs_doll', 'body_dress', 'head_owl', 'hat_pirate', 'acc_book'), 'brown', 'red')),
    ('dinokung', col(compose('legs_plush', 'body_plush', 'head_dino', 'hat_crown', 'acc_flower'), 'green', 'cream')),
    ('ninja', col(compose('legs_hero', 'body_ninja', 'head_hero', 'hair_short', 'acc_mic'), 'dark', 'red', 'skin2', 'hblack')),
    ('prinsessa', col(compose('legs_doll', 'body_dress', 'head_doll', 'hair_bun', 'hat_crown', 'acc_bag'), 'pink', 'yellow',
                      'skin1', 'hbrown')),
    ('grodkentaur', col(compose('legs_horse', 'body_casual', 'head_frog', 'hat_cowboy', 'acc_flower'), 'green', 'red',
                        'skin1', 'hblond')),
    ('nalle', col(compose('legs_plush', 'body_plush', 'head_teddy'), 'brown', 'cream')),
    ('robot pa hjul', col(compose('legs_wheels', 'body_robot', 'head_robot', 'hat_cap'), 'yellow', 'blue')),
    ('sedan + nalle', col(vehicle('car_sedan', 'head_teddy'), 'red', 'white')),
    ('flygplan + katt', col(vehicle('car_plane', 'head_cat'), 'yellow', 'red')),
    ('brandbil + bebis', col(vehicle('car_fire', 'head_baby'), 'red', 'yellow')),
    ('traktor + dino', col(vehicle('car_tractor', 'head_dino'), 'green', 'yellow')),
    ('jeep + hjalte', col(vehicle('car_jeep', 'head_hero', 'hair_short'), 'lime', 'brown', 'skin2', 'hblack')),
    ('monstertruck', col(vehicle('car_monster'), 'blue', 'orange')),
    ('anglok', col(vehicle('car_train'), 'green', 'red')),
    ('raket trahjul', col(vehicle('car_rocket', wheel='wheel_wood'), 'white', 'blue')),
    ('buss', col(vehicle('car_bus'), 'yellow', 'dark')),
    ('lastbil', col(vehicle('car_truck', wheel='wheel_tin'), 'orange', 'grey')),
    ('klosshus', col(ALL['build_house'], 'yellow', 'red')),
    ('klossdino', col(ALL['build_dino'], 'green', 'orange')),
    ('gunghast', col(ALL['gad_horse'], 'white', 'red')),
    ('anka', col(ALL['gad_duck'], 'yellow', 'white')),
    ('agg', col(ALL['gad_petegg'], 'sky', 'pink')),
    ('teservis', col(ALL['gad_tea'], 'white', 'pink')),
]
sheet(mix, 'c-mix.png', 6, 4)

# ankarprov: alla huvuden x alla kroppar x ben i en stor matris (granskas for hand)
heads = [k for k in ALL if k.startswith('head_')]
bods = [k for k in ALL if k.startswith('body_')]
legl = [k for k in ALL if k.startswith('legs_')]
hats = [k for k in ALL if k.startswith(('hair_', 'hat_'))]
accs = [k for k in ALL if k.startswith('acc_')]
grid = []
i = 0
for h in heads:
    for b in bods:
        grid.append(('', compose(legl[i % len(legl)], b, h, hats[(i * 5) % len(hats)], accs[(i * 7) % len(accs)])))
        i += 1
sheet(grid, 'c-ankarprov.png', 18, 2, label=False)
print('klart')
