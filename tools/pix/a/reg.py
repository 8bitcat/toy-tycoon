# -*- coding: utf-8 -*-
"""Register över föremål + specens storlekar (px) som facit."""
OBJECTS = {}

SIZES = {
    'reception_desk': (48, 36), 'waiting_sofa': (48, 30), 'display_case': (24, 42),
    'drafting_table': (48, 36), 'design_pc': (48, 36), 'clay_stand': (24, 33), 'mood_board': (48, 24),
    'lab_bench': (48, 36), 'research_pc': (24, 36), 'material_shelf': (24, 42), 'test_rig': (24, 39),
    'whiteboard': (48, 24),
    'workbench': (48, 36), 'lathe': (48, 36), 'printer3d': (24, 36), 'tool_wall': (48, 24),
    'play_table': (48, 30), 'toy_chest': (24, 30), 'observer_desk': (24, 36), 'beanbag': (24, 24),
    'ball_pit': (48, 30), 'mirror_window': (48, 24),
    'saw_bench': (48, 36), 'sewing_station': (48, 36), 'tin_press': (48, 48), 'injection_molder': (48, 48),
    'paint_booth': (48, 48), 'packing_line': (48, 30), 'robot_arm': (24, 42), 'conveyor': (24, 24),
    'pallet_rack': (48, 48), 'pallet_rack_1': (48, 48), 'pallet_rack_2': (48, 48), 'pallet_rack_3': (48, 48),
    'pallet': (24, 18), 'forklift': (48, 36), 'loading_door': (48, 24),
    'marketing_desk': (48, 36), 'tv_camera': (24, 42), 'easel': (24, 42), 'poster_board': (48, 24),
    'sofa_staff': (48, 30), 'coffee_machine': (24, 39), 'fridge': (24, 45), 'staff_table': (48, 33),
    'foosball': (48, 33), 'billiard': (48, 33), 'tv_set': (24, 39),
    'toilet_stall': (24, 42), 'sink': (24, 30),
    'boss_desk': (48, 36), 'trophy_case': (24, 42), 'armchair': (24, 30), 'sales_chart': (48, 24),
    'plant': (24, 36), 'bench': (48, 24), 'vending': (24, 45), 'water_cooler': (24, 36),
    'trash_bin': (24, 24), 'gumball': (24, 36), 'arcade': (24, 45), 'golden_teddy': (24, 36),
    'noticeboard': (24, 24), 'clock': (24, 24), 'painting': (24, 24),
    'tree': (48, 60), 'bush': (24, 24), 'flowerbed': (24, 24), 'company_sign': (48, 39),
    'lamp_post': (24, 54), 'truck': (72, 54), 'bike_rack': (48, 27),
}


def obj(key, fw, fh, group, frames=1, wall=False):
    def deco(fn):
        OBJECTS[key] = {'fn': fn, 'fw': fw, 'fh': fh, 'group': group, 'frames': frames, 'wall': wall}
        return fn
    return deco
