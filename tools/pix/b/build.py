# -*- coding: utf-8 -*-
"""Bygger allt för grafiker B och skriver assets/manifest-b.json. Kör: python build.py"""
import json
import os
from PIL import Image
from lib import ASSETS
import chars, icons, ui, preview_chars, preview_icons, preview_ui


def main():
    man = {'tile': 24, 'chars': chars.build()}
    man['charFrame'] = {'w': 24, 'h': 36, 'cols': ['stand', 'walk1', 'walk2', 'work'], 'rows': ['south', 'north', 'east']}
    man['icons'], man['emotes'] = icons.build()
    man['ui'] = ui.build()
    with open(os.path.join(ASSETS, 'manifest-b.json'), 'w', encoding='utf-8') as f:
        json.dump(man, f, indent=1, ensure_ascii=False)
    preview_chars.overview()
    preview_chars.walk_gif()
    preview_icons.build()
    preview_ui.ui_sheet()
    preview_ui.logo_sheet()
    check()


def check():
    man = json.load(open(os.path.join(ASSETS, 'manifest-b.json'), encoding='utf-8'))
    n = 0
    want = {'chars': (96, 108), 'icons': (16, 16)}
    uis = {'panel_box': (24, 24), 'panel_dark': (24, 24), 'panel_note': (24, 24), 'tab': (24, 16), 'tab_on': (24, 16),
           'bubble': (16, 16), 'bar_bg': (16, 6), 'bar_fill': (16, 6), 'cursor_tile': (24, 24), 'appicon': (1024, 1024)}
    for grp in ('chars', 'icons', 'emotes', 'ui'):
        for k, v in man[grp].items():
            path = os.path.join(ASSETS, v['file'] if isinstance(v, dict) else v)
            assert os.path.isfile(path), path
            im = Image.open(path)
            if grp in want:
                assert im.size == want[grp], (k, im.size)
            if grp == 'ui':
                exp = uis.get(k, (24, 16) if k.startswith('btn_') else None)
                assert exp is None or im.size == exp, (k, im.size)
            if k == 'appicon':
                assert im.mode == 'RGB', im.mode
            else:
                assert im.mode == 'RGBA', (k, im.mode)
                al = set(im.getchannel('A').tobytes())
                assert al <= {0, 255}, (k, al)
            n += 1
    print('manifest-b.json ok:', n, 'filer;', {g: len(man[g]) for g in ('chars', 'icons', 'emotes', 'ui')})


if __name__ == '__main__':
    main()
