# -*- coding: utf-8 -*-
"""Alla figurer i Toy Tycoon. Kör: python chars.py  -> assets/chars/*.png"""
import os
from lib import ASSETS
from charlib import *

W = '#fbf7ef'
C = {}

# ---- VD
C['boss'] = dict(skin=0, tw=10, lh=7, hair='part', hairc='dbrown', mustache=True, brows=True, top='navy',
                 pants='navy', shoes='black', cuff=W, mouth='smile',
                 feats=[f_jacket('navy', 'white', tie='red', vest='wine', square='#ffd95c')])

# ---- designers
C['designer_01'] = dict(skin=0, hair='bob', hairc='black', hat=('beret', 'red'), pencil=True, lashes=True, blush=True,
                        lip='#d9493d', top='white', sstripe='navy', pants='black', shoes='red',
                        feats=[f_stripes('navy'), f_splats(['#ffd95c', '#6cc05a', '#f29bb5']), f_scarf('red')],
                        prop=('notepad', True))
C['designer_02'] = dict(skin=3, hair='afro', hairc='black', glasses='#d9493d', pencil=True, top='mint',
                        sleeve=('short', 'mint'), pants='khaki', shoes='white',
                        feats=[f_collar('#fbf7ef'), f_buttons('#3aa89a', 2), f_splats(['#d9493d', '#ffd95c', '#8d5ba8']),
                               f_belt('dbrown')])
C['designer_03'] = dict(skin=1, hair='bun', hairc='red', bow='#ffd95c', hat=None, lashes=True, earring='#ffd95c',
                        top='black', pants='dgrey', shoes='lilac', sleeve=('rolled', 'black'),
                        feats=[f_turtle('black'), f_apron('lilac', 3, stain=['#ffd95c', '#5fa8e0', '#d9493d'])])

# ---- forskare
C['researcher_01'] = dict(skin=2, hair='spiky', hairc='grey', goggles='on', top='white', pants='dgrey', shoes='black',
                          mouth='big', lh=8,
                          feats=[f_labcoat('sky', tie='red'), f_pens()], prop=('clipboard', True))
C['researcher_02'] = dict(skin=4, hair='bun', hairc='black', goggles='up', lashes=True, top='white', pants='teal',
                          shoes='white', earring='#7fd8c8',
                          feats=[f_labcoat('lime'), f_pens(), f_badge()])

# ---- prototypbyggare
C['builder_01'] = dict(skin=1, hair='short', hairc='brown', beard=True, pencil=True, brows=True, top='red',
                       sleeve=('rolled', 'red'), pants='dblue', shoes='dbrown', tw=10,
                       feats=[f_plaid('wine'), f_apron('tan', 3), f_belt('dbrown', tools=True)])
C['builder_02'] = dict(skin=3, hair='ponytail', hairc='black', bow='#ffd95c', hat=('bandana', 'red'), lashes=True,
                       top='teal', sleeve=('rolled', 'teal'), pants='khaki', shoes='dbrown', goggles=None,
                       feats=[f_apron('brown', 3), f_belt('dbrown', tools=True)], prop=('wrench', False))

# ---- fabriksarbetare
C['worker_01'] = dict(skin=0, hair='short', hairc='brown', hat=('cap', 'dblue', '#ffd95c'), top='white',
                      sleeve=('short', 'white'), glove='yellow', pants='dblue', shoes='black', stubble=True,
                      feats=[f_overall('dblue')])
C['worker_02'] = dict(skin=2, hair='bun', hairc='black', hat=('hairnet', 'sky'), lashes=True, top='yellow',
                      sleeve=('rolled', 'yellow'), glove='white', pants='green', shoes='dgrey',
                      feats=[f_overall('green')])
C['worker_03'] = dict(skin=4, hair='buzz', hairc='black', hat=('cap', 'red', '#fbf7ef'), mustache=True, top='lgrey',
                      sleeve=('long', 'lgrey'), glove='orange', pants='orange', shoes='black', tw=10,
                      feats=[f_overall('orange')])
C['worker_04'] = dict(skin=1, hair='ponytail', hairc='blond', hat=('hairnet', 'lpink'), lashes=True, top='lpink',
                      sleeve=('short', 'lpink'), glove='sky', pants='purple', shoes='dgrey', bow='#d9493d',
                      feats=[f_overall('purple')])

# ---- testledare
C['tester_01'] = dict(skin=0, hair='long', hairc='blond', glasses='#3b6fc2', lashes=True, blush=True, top='pink',
                      legs='tights', tights='white', shoes='red', bow='#5fa8e0',
                      feats=[f_cardigan('pink', 'white', '#fff3a8'), f_skirt('dblue', 4)], prop=('notepad', True))
C['tester_02'] = dict(skin=3, hair='curly', hairc='black', top='green', pants='khaki', shoes='dbrown', mouth='big',
                      feats=[f_cardigan('green', 'cream', '#ffd95c'), f_bowtie('red')], prop=('notepad', True))

# ---- marknadsförare
C['marketer_01'] = dict(skin=0, hair='swoop', hairc='blond', eyes='happy', mouth='big', top='white', cuff='#a6d8f0',
                        pants='mgrey', shoes='dbrown',
                        feats=[f_collar('#fbf7ef', False), f_tie('red', 5), f_suspenders('#3b6fc2'), f_belt('black')])
C['marketer_02'] = dict(skin=2, hair='bob', hairc='red', eyes='happy', mouth='big', lashes=True, earring='#ffd95c',
                        lip='#d9493d', top='lilac', legs='tights', tights='black', shoes='lilac',
                        feats=[f_jacket('lilac', 'white', btn='#ffd95c'), f_necklace(), f_skirt('lilac', 3, 0)],
                        prop=('phone', True))

# ---- lager, vaktmästare, chaufför
C['stock_01'] = dict(skin=3, hair='short', hairc='black', hat=('hardhat', 'yellow'), stubble=True, top='dblue',
                     glove='tan', pants='dgrey', shoes='dbrown', tw=10,
                     feats=[f_hivis('orange'), f_belt('black')], prop=('clipboard', True))
C['janitor'] = dict(skin=1, hair='short', hairc='grey', hat=('beanie', 'dgreen', '#ffd95c'), mustache=True,
                    brows=True, top='lgrey', sleeve=('rolled', 'lgrey'), pants='teal', shoes='black', lh=6,
                    feats=[f_overall('teal'), f_keys()], prop=('broom', False))
C['driver'] = dict(skin=1, hair='short', hairc='dbrown', hat=('cap', 'dgreen', '#ffd95c'), stubble=True,
                   top='white', sleeve=('long', 'brown'), pants='dblue', shoes='dbrown',
                   feats=[f_zipjacket('brown', 'tan')], prop=('clipboard', True))

# ---- inköpare
C['buyer_01'] = dict(skin=2, hair='part', hairc='black', glasses='#45403b', top='mgrey', pants='mgrey', shoes='black',
                     cuff=W, lh=8, mouth='flat', brows=True,
                     feats=[f_jacket('mgrey', 'white', tie='dblue', square='#fbf7ef')], prop=('briefcase', False))
C['buyer_02'] = dict(skin=4, hair='bun', hairc='black', lashes=True, earring='#fbf7ef', lip='#a8323a', top='teal',
                     pants='teal', shoes='black', cuff=W,
                     feats=[f_jacket('teal', 'cream', btn='#ffd95c'), f_necklace()], prop=('briefcase_b', False))

# ---- barn (tre storlekar: liten th5/lh4, mellan th6/lh5, stor th6/lh6)
S_ = dict(kind='kid', th=5, lh=4)
M_ = dict(kind='kid', th=6, lh=5)
L_ = dict(kind='kid', th=7, lh=6)
C['kid_01'] = dict(M_, skin=0, hair='short', hairc='brown', top='red', sleeve=('short', 'red'), sstripe=None,
                   legs='shorts', pants='dblue', shoes='white', sock=W,
                   feats=[f_stripes('white')], prop=('car', False))
C['kid_02'] = dict(S_, skin=3, hair='pigtails', hairc='black', bow='#f29bb5', top='yellow', sleeve=('short', 'yellow'),
                   legs='bare', shoes='red', sock=W,
                   feats=[f_logo('flower', '#f29bb5', '#fbf7ef'), f_skirt('yellow', 2, 1, '#f2b33d')],
                   prop=('teddy', True))
C['kid_03'] = dict(L_, skin=1, hair='spiky', hairc='red', freckles=True, mouth='big', top='green',
                   sleeve=('short', 'green'), pants='dblue', shoes='red',
                   feats=[f_logo('star', '#ffd95c'), f_kneepatch('#5fa8e0')], prop=('yoyo', False))
C['kid_04'] = dict(M_, skin=4, hair='puffs', hairc='black', bow='#ffd95c', top='white', sleeve=('short', 'white'),
                   pants='purple', shoes='yellow',
                   feats=[f_overall('purple')], prop=('lollipop', False))
C['kid_05'] = dict(S_, skin=2, hair='bangs', hairc='black', top='lime', pants='orange', legs='shorts', shoes='dblue',
                   sock=W, feats=[f_hoodie('lime'), f_logo('rocket', '#d9493d')], prop=('robot', True))
C['kid_06'] = dict(L_, skin=0, hair='long', hairc='lblond', bow='#d9493d', top='pink', sleeve=('short', 'pink'),
                   legs='tights', tights='white', shoes='red',
                   feats=[f_logo('heart', '#d9493d'), f_skirt('dblue', 3, 1)], prop=('doll', True))
C['kid_07'] = dict(M_, skin=4, hair='buzz', hairc='black', mouth='big', top='yellow', sleeve=('short', 'yellow'),
                   legs='shorts', pants='red', shoes='white', sock=W,
                   feats=[f_logo('num', '#d9493d')], prop=('ball', False))
C['kid_08'] = dict(M_, skin=1, hair='braids', hairc='brown', bow='#d9493d', glasses='#8d5ba8', top='teal',
                   sleeve=('short', 'teal'), legs='bare', shoes='dbrown', sock=W,
                   feats=[f_stripes('mint', 2, 1), f_collar('#fbf7ef', False), f_skirt('teal', 3, 1, '#7fd8c8')],
                   prop=('pinwheel', False))
C['kid_09'] = dict(L_, skin=3, hair='curly', hairc='dbrown', hat=('cap', 'dblue', 'back'), top='orange',
                   pants='dgrey', shoes='white', headphones=None,
                   feats=[f_hoodie('orange'), f_logo('band', '#fbf7ef', '#fff3a8')], prop=('dino', True))
C['kid_10'] = dict(S_, skin=0, hair='ponytail', hairc='red', bow='#6cc05a', freckles=True, top='white',
                   sleeve=('short', 'white'), sstripe=None, pants='lilac', shoes='green',
                   feats=[f_stripes('lpink', 2, 0), f_overall('lilac')], prop=('balloon', False))

# ---- föräldrar
C['parent_01'] = dict(skin=0, hair='long', hairc='brown', lashes=True, blush=True, top='dgreen', pants='dblue',
                      shoes='dbrown', earring='#ffd95c',
                      feats=[f_cardigan('dgreen', 'cream', '#ffd95c'), f_scarf('amber')], prop=('handbag', False))
C['parent_02'] = dict(skin=3, hair='short', hairc='black', beard=True, top='grey', pants='dblue', shoes='white',
                      lh=8, feats=[f_hoodie('grey'), f_logo('star', '#ffd95c')], prop=('mug', True))
C['parent_03'] = dict(skin=1, hair='bun', hairc='white', glasses='#a8323a', blush=True, top='lilac', legs='tights',
                      tights='tan', shoes='wine', lh=6, th=10,
                      feats=[f_cardigan('lilac', 'white', '#fbf7ef'), f_necklace(), f_skirt('wine', 4, 1)],
                      prop=('handbag_g', False))
C['parent_04'] = dict(skin=0, hair='bald', hairc='blond', beard=True, brows=True, top='red', pants='khaki',
                      shoes='dbrown', lh=8, tw=10, sleeve=('rolled', 'red'),
                      feats=[f_plaid('wine'), f_collar('#a8323a'), f_belt('dbrown')], prop=('shopbag', False))
C['parent_05'] = dict(skin=4, hair='afro', hairc='black', lashes=True, earring='#ffd95c', lip='#d9493d',
                      top='yellow', sleeve=('short', 'yellow'), legs='bare', shoes='orange', mouth='big',
                      feats=[f_vneck(), f_waist('#d9493d'), f_skirt('yellow', 5, 1, '#f2b33d')], prop=('phone', True))
C['parent_06'] = dict(skin=2, hair='part', hairc='grey', mustache=True, glasses='#615a52', top='white',
                      pants='khaki', shoes='dbrown', lh=6,
                      feats=[f_collar('#fbf7ef', False), f_knitvest('dgreen', '#ffd95c'), f_bowtie('wine')],
                      prop=('newspaper', True))

ORDER = (['boss', 'designer_01', 'designer_02', 'designer_03', 'researcher_01', 'researcher_02', 'builder_01',
          'builder_02', 'worker_01', 'worker_02', 'worker_03', 'worker_04', 'tester_01', 'tester_02', 'marketer_01',
          'marketer_02', 'stock_01', 'janitor'] + ['kid_%02d' % i for i in range(1, 11)]
         + ['parent_%02d' % i for i in range(1, 7)] + ['driver', 'buyer_01', 'buyer_02'])


def build():
    out = {}
    for name in ORDER:
        sh = sheet(C[name])
        sh.save(os.path.join(ASSETS, 'chars', name + '.png'))
        out[name] = 'chars/%s.png' % name
    return out


if __name__ == '__main__':
    print(len(build()), 'figurer')
