# -*- coding: utf-8 -*-
"""Ikoner 16x16 och de tre nya pratbubble-ikonerna. Kör: python icons.py"""
import os
import shutil
from lib import ASSETS, from_art, ROOT

I = {}
I['coin'] = """
....YYYY....
..YYyyyyYY..
.YyyYYYYYaY.
.YyYYaaYYYa.
YyYYaYYaYYYa
YyYYaYYYYYYa
YyYYaYYYYYYa
YyYYaYYaYYYa
.YYYYaaYYYa.
.YaYYYYYYaa.
..aaYYYYaa..
....aaaa....
"""
I['star'] = """
......y......
.....yYa.....
.....yYa.....
....yYYYa....
yyyyyYYYYaaaa
.yYYYYYYYYYa.
..yYYYYYYYa..
...yYYYYYa...
...yYYYYYa...
..yYYYaYYYa..
..yYYa.aYYa..
.yYa.....aYa.
"""
I['star_empty'] = I['star'].replace('y', 'G').replace('Y', 'd').replace('a', 'D')
I['heart'] = """
.rrr...rrr.
rPPrr.rrrrr
rPrrrrrrrrR
rrrrrrrrrrR
rrrrrrrrrrR
.rrrrrrrrR.
..rrrrrrR..
...rrrrR...
....rrR....
.....R.....
"""
I['smile'] = """
...YYYYYY...
.YYyyYYYYYY.
.YyYYYYYYYa.
YYYoYYYYoYYa
YYYoYYYYoYYa
YPYYYYYYYYPa
YYoYYYYYYoYa
YYYoYYYYoYaa
.YYYooooYYa.
.YYYYYYYYaa.
...aaaaaa...
"""
I['frown'] = """
...bbbbbb...
.bbccbbbbbb.
.bcbbbbbbbB.
bbbobbbbobbB
bbbobbbbobbB
bbbbbbbbbbcB
bbbbbbbbbbcB
bbbbooooobBB
.bbobbbbobB.
.bbbbbbbbBB.
...BBBBBB...
"""
I['flask'] = """
....mmmm....
....mccm....
.....cM.....
.....cM.....
....mccM....
...mcccMM...
...mccccM...
..mPPPPPPM..
..mPpPPvPM..
.mPPPPpPPvM.
.mPpPPPPPvM.
.mPPPPPPvvM.
..MMMMMMMM..
"""
I['hammer'] = """
.....MMM....
....MmmMM...
...MmmMMMk..
..MmMMMMkk..
...MMMMkk...
....12kk....
....321.....
...321......
..321.......
.321........
321.........
21..........
"""
I['bulldoze'] = """
.....DDDDD....
.....DccYD....
.....DccYD....
m..YYYYYYYY...
mm.YyYYYYYa...
mmmYYYYYYYYY..
mmkYaaaaaaaY..
mk.DDDDDDDDD..
k.DkDkDkDkDkD.
..DDDDDDDDDDD.
"""
I['gear'] = """
.....mm.....
..m.mmmM.m..
.mmMmmmmMmM.
..MmmmmmmM..
.mmmM..MmmM.
mmmM....MmMk
mmmM....MmMk
.mmmM..MmMk.
..MmmmmmMk..
.mMMmmmMkMk.
..k.MMMk.k..
.....kk.....
"""
I['pause'] = """
.www...www.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.wwW...wwW.
.WWW...WWW.
"""
I['play'] = """
.ww.......
.wwww.....
.wwwwww...
.wwwwwwww.
.wwwwwwwwW
.wwwwwwwWW
.wwwwwwWW.
.wwwwWW...
.wwWW.....
.WW.......
"""
I['fast'] = """
ww....ww.....
wwww..wwww...
wwwwwwwwwwww.
wwwwwwwwwwwwW
wwwwwwwwwwwWW
wwwwwwwwwwWW.
wwwWW.wwwWW..
wWW...wWW....
"""
I['calendar'] = """
..D......D..
.rDrrrrrrDr.
.rrrrrrrrrR.
.RRRRRRRRRR.
.wwwwwwwwww.
.wDwDwDwDwW.
.wwwwwwwwwW.
.wDwrrwDwwW.
.wwwrrwwwwW.
.wDwDwDwwwW.
.WWWWWWWWWW.
"""
I['trophy'] = """
.YYYYYYYYYYYY.
Ya.YyYYYYYa.Ya
Y..YyYYYYYa..a
Ya.YyYYYYYa.Ya
.YYYyYYYYaaaa.
....YyYYYa....
.....YYYa.....
......Ya......
......Ya......
....YYYYaa....
...44444444...
...45555554...
"""
I['lock'] = """
...MMMMMM...
..MmMMMMkM..
..Mm....kM..
..Mm....kM..
.YYYYYYYYYY.
.YyyYYYYYYa.
.YyYYooYYYa.
.YYYYooYYYa.
.YYYYYoYYYa.
.YYYYYYYYaa.
.aaaaaaaaaa.
"""
I['gift'] = """
...rr..rr...
..r..rr..r..
...rrrrrr...
.YYYYrrYYYY.
.YyYYrrYYYa.
.aaaaRRaaaa.
..bbbrrbbb..
..bcbrrbbB..
..bbbrrbbB..
..bbbrrbbB..
..BBBRRBBB..
"""
I['bag'] = """
....4444....
...4....4...
...4....4...
.nnnnnnnnnn.
.nyynnnnnnr.
.nynnnnnnnr.
.nnnnYYnnnr.
.nnnYYYYnnr.
.nnnnYYnnnr.
.nnnnnnnnnr.
.rrrrrrrrrr.
"""
I['games'] = """
..vvvv..vvvv..
.vppvvvvvvvvV.
vpvwvvvvvvrvvV
vvwwwvvvvrvYvV
vvvwvvvvvvbvvV
vvvvvvvvvvvvvV
vvvVVVVVVVvvvV
.vVV......VVV.
"""
I['sound_on'] = """
.....M.......
....MM...w...
MMMMmM....w..
MmmmmM..w.w..
MmmmmM...ww..
MmmmmM..w.w..
MkkkmM....w..
....kM...w...
.....k.......
"""
I['sound_off'] = """
.....M.......
....MM.......
MMMMmM.r...r.
MmmmmM..r.r..
MmmmmM...r...
MmmmmM..r.r..
MkkkmM.r...r.
....kM.......
.....k.......
"""
I['music'] = """
....bbbbbbbb
....bccccbbB
....bBBBBBbB
....bB....bB
....bB....bB
....bB....bB
.bbbbB.bbbbB
bccbbBbccbbB
bbbbbBbbbbbB
.BBBB..BBBB.
"""
I['bell'] = """
.....aa.....
....YYYY....
...YyYYYa...
...YyYYYa...
..YyYYYYYa..
..YyYYYYYa..
..YyYYYYYa..
.YYYYYYYYYa.
.aaaaaaaaaa.
....rRR.....
.....R......
"""
I['arrow_up'] = """
.....ee.....
....elee....
...elleeE...
..elleeeeE..
.elleeeeeeE.
eeeeleeEEEEE
....leeE....
....leeE....
....leeE....
....leeE....
....EEEE....
"""
I['close'] = """
rr......rr
rrr....rrR
.rrr..rrR.
..rrrrrR..
...rrrR...
...rrrr...
..rrRrrr..
.rrR..rrr.
rrR....rrR
rR......RR
"""
I['check'] = """
.........ll.
........leeE
.......leeE.
ll....leeE..
lee..leeE...
.leeleeE....
..leeeE.....
...leE......
....E.......
"""
I['fire'] = """
.....r......
....rr......
....rnr..r..
...rnnr.rr..
..rnnnnrnr..
.rnnYnnnnnr.
.rnYYYnnYnr.
rnnYyYYnYYnr
rnYYyyYYYYnr
rnYyywyyYYnr
.rnYywwyYnr.
..rrnYYnrr..
"""
I['pencil'] = """
.........PP.
........PPPv
.......MPPv.
......YYMv..
.....YyYa...
....YyYa....
...YyYa.....
..YyYa......
.1YYa.......
.11a........
D1..........
"""
I['factory'] = """
........g.g..
.........g.dd
..........gdd
..r...r...rrr
.rr..rr..rrrr
rrr.rrr.rrrrr
rrrrrrrrrrrrR
rYYrrYYrrYYrR
rYYrrYYrrYYrR
rrrrrrrrrrrrR
rrrrr555rrrrR
RRRRR555RRRRR
"""
I['box'] = """
.1111WW1111.
11111WW11111
222222222222
2111WW111113
2111WW111113
211111111113
2111111DD113
211111D11D13
211111111113
233333333333
"""
I['megaphone'] = """
.........rr..
.......rrrr.w
.....rrrrrr..
MMMrrrrrrrr.w
MmMrnnrrrrr..
MMMrrrrrrrr.w
.44..RRRRRR..
.44....RRRR.w
.4.......RR..
"""
I['teddy'] = """
.33......33.
311333333113
333333333333
.3333333333.
.33o3333o33.
.3333333333.
.3331111333.
.3311oo1133.
.4311111134.
..44111144..
....4444....
"""
I['idea'] = """
...yyyyyy...
..yywyyYYY..
.yywyyyYYYY.
.yywyyyYYYa.
.yyyyyYYYYa.
.yyyYYYYYaa.
..YYYYYYaa..
...YYaYaa...
...MmmmmM...
...MkkkkM...
....Mmmk....
.....kk.....
"""
I['clock'] = """
...rrrrrr...
.rrwwGGwwrr.
.rwwwwowwwR.
rwwwwwowwwwR
rwwwwwowwwwR
rGwwwwoooGwR
rGwwwwwwwGwR
rwwwwwwwwwwR
.rwwwwwwwwR.
.rRwwGGwwRR.
...RRRRRR...
"""
I['truck'] = """
.wwwwwwww.....
.wwwwwwwwbbb..
.wwYYYwwwbccb.
.wwYaYwwwbccbb
.wwYYYwwwbbbbb
.WWWWWWWWBBBBa
.DDDDDDDDDDDDD
..DkD....DkD..
...D......D...
"""
I['chart'] = """
.........eee
........eeel
....e..ee.e.
...eeeee....
..ee..e..BB.
.ee......Bb.
.....BB..Bb.
.BB..Bb..Bb.
.Bb..Bb..Bb.
.Bb..Bb..Bb.
dddddddddddd
"""
I['news'] = """
wwwwwwwwwww.
wDDDwDDDDDwW
wwwwwwwwwwwW
wGGGGwcccbwW
wwwwwwcYbbwW
wGGGGwbbeewW
wwwwwwwwwwwW
wGGGGGGGGGwW
wwwwwwwwwwwW
wGGGGGGwwwwW
WWWWWWWWWWWW
"""
I['people'] = """
...55....aa...
..5555..aaaa..
..5ss5..aSSa..
..ssss..SSSS..
...ss....SS...
.bbbbbb.rrrrr.
bbbbbbbbrrrrrr
bbbbbbbBrrrrrR
bbbbbbbBrrrrrR
BBBBBBBBRRRRRR
"""
I['museum'] = """
......r......
......rr.....
......m......
....mmmmm....
..mmmmYmmmm..
mmmmmmmmmmmmm
MMMMMMMMMMMMM
.wW.wW.wW.wW.
.wW.wW.wW.wW.
.wW.wW.wW.wW.
MMMMMMMMMMMMM
mmmmmmmmmmmmk
"""
I['sparkle'] = """
.....y.......
.....y.......
....yYy......
..yyYwYyy....
....yYy...y..
.....y...yYy.
.....y....y..
..y..........
.yYy.....y...
..y.....yYy..
.........y...
"""
I['xmas'] = """
...rr.rr...F.
..r.rrr.r.FE.
...rrrrr.FEF.
.eeeerreeeEFE
.elleRReeeEE.
.EEEERREEEE..
..wwwrrwwww..
..wrwrrwrwW..
..wwwrrwwwW..
..wrwrrwrwW..
..WWWRRWWWW..
"""
# ---- rum
I['room_reception'] = """
.....aa.....
....YYYY....
..YYyYYYYa..
.YYyYYYYYYa.
.YyYYYYYYYa.
.aaaaaaaaaa.
dddddddddddd
.3333333333.
.3211111123.
.3333333333.
"""
I['room_design'] = """
...333333...
.3311111133.
.31rr11YY13.
311rr11YY113
3111111111b3
31ee11..11b3
31ee11..1113
.3111111113.
..33vv1133..
....3333....
"""
I['room_lab'] = """
.mmm....mmm.
.mcm....mcm.
.mcm....mcm.
.mcm....mPm.
.mem....mPm.
3meM3333mPM3
.mem....mPm.
.meM....mPM.
..M......M..
444444444444
"""
I['room_proto'] = """
........MMM.
.......Mm...
.......Mm..M
.......MmmMM
......MmMMM.
.....MmM....
....MmM.....
.MMMmM......
Mm.MMk......
M..Mk.......
MMMk........
.kk.........
"""
I['room_play'] = """
....YYYY....
...YYoYYY...
.nnYYYYYY...
..nYYYYY....
....YYYY...Y
..YYYYYYYYYY
.YYyyYYYYYYa
.YYYyyyYYYaa
..YYYYYYYaa.
...aaaaaa...
"""
I['room_factory'] = """
....1111....
....1WW1....
....1111....
....2222....
DDDDDDDDDDDD
DkMkMkMkMkMD
DDDDDDDDDDDD
.D........D.
.D........D.
"""
I['room_warehouse'] = """
MMMMMMMMMMMM
M.11.111...M
M.12.112.22M
MMMMMMMMMMMM
M.222..11..M
M.223..12..M
MMMMMMMMMMMM
M111.22.111M
M112.23.112M
MMMMMMMMMMMM
k..........k
"""
I['room_marketing'] = """
...D....D...
....D..D....
.4444444444.
.4cccccc4a4.
.4cYYcbc444.
.4cYYbbc4a4.
.4ceeeec444.
.4444444444.
..5......5..
"""
I['room_staff'] = """
...w..w.....
..w..w......
...w..w.....
.wwwwwwww...
.w555555wWW.
.wwwwwwww.W.
.wwrwwwwwWW.
..wwwwwwW...
...WWWWW....
MMMMMMMMMMM.
"""
I['room_toilet'] = """
..wwwww.....
..wwwwW.....
..wwwwW.....
..wwwwW.....
..wwwwwwwww.
.wwccccccwW.
.wwwwwwwwwW.
..wwwwwwWW..
...wwwwW....
...wwwwW....
..WWWWWWW...
"""
I['room_office'] = """
.Y...YY...Y.
.Ya..Yy..YY.
.YYa.Yy.aYY.
.YYYYYyYYYa.
.YrYYbbYYra.
.YYYYYYYYYa.
.aaaaaaaaaa.
............
..44444444..
..4wwwwww5..
..55555555..
"""
# ---- leksakslinjer
I['line_figure'] = """
....5555....
...555555...
...5ssss5...
...5osso5...
...ssPPss...
....ssss....
..PPPPPPPP..
.sPPPyyPPPs.
.s.PPPPPP.s.
...PPPPPP...
..PPPPPPPP..
...ss..ss...
...RR..RR...
"""
I['line_vehicle'] = """
....rrrrr.....
...rccrccr....
..rrccrccrr...
rrrrrrrrrrrrr.
ryrrrrrrrrrrR.
RRDDDRRRRDDDR.
..DMD....DMD..
...D......D...
"""
I['line_build'] = """
.....rr.rr....
....rrrrrrr...
....rPrrrrR...
....rrrrrrR...
.bb.bb.YY.YY..
bbbbbbbYYYYYYY
bcbbbbByYYYYYa
bbbbbbBYYYYYYa
BBBBBBBaaaaaaa
"""
I['line_gadget'] = """
......w.....
......w.....
.....w......
.....w......
...rrrrr....
..rPrrrrr...
.rPryyyrrr..
.rryYYYyrR..
.rryYYYyrR..
.rrryyyrRR..
..rrrrrRR...
...RRRRR....
"""
# ---- köpargrupper
I['aud_toddler'] = """
...PPPP.....
..PpPPPP....
.PpPPbPPP...
.PPPbbbPP...
.PPPPbPPv...
..PPPPPv....
...vvvw.....
......ww....
.......ww...
........cc..
.......c..c.
........cc..
"""
I['aud_kid'] = """
...rrrr...
..rwrrrr..
.rwrrrrrr.
.rwrrrrrR.
.rrrrrrrR.
.rrrrrrRR.
..rrrrRR..
...rRRR...
....RR....
....w.....
.....w....
....w.....
.....w....
"""
I['aud_tween'] = """
...bbbbbb.....
..bcbbbbbb....
.bcbbYYbbbB...
.bbbbYYbbbB...
.bbbbbbbbbBNNN
.BBBBBBBBBNNNN
..........NNN.
"""
I['aud_collector'] = """
...MMMMM....
..McccccM...
.MccwccccM..
.McwcccccM..
.McccccccM..
.McccccccM..
..McccccM...
...MMMMM4...
........34..
.........34.
..........34
"""

E = {}
E['e_gear_0'] = """
...MM...
.M.mm.M.
..mmmm..
MmmDDmmM
MmmDDmmM
..mmmm..
.M.mm.M.
...MM...
"""
E['e_gear_1'] = """
.M....M.
MmM..MmM
.Mmmmm..
..mDDm..
..mDDm..
.MmmmmM.
MmM..MmM
.M....M.
"""
E['e_toy'] = """
33....33
31333313
.333333.
.3o33o3.
.331133.
.31oo13.
..3333..
"""
E['e_laugh_0'] = """
.o......o.
o.o....o.o
..........
.oooooooo.
.owwwwwwo.
.oRRRRRRo.
..oRPPRo..
...oooo...
"""
E['e_laugh_1'] = """
o.o....o.o
.o......o.
..........
.oooooooo.
.owwwwwwo.
.oRRRRRRo.
.oRRPPRRo.
..oRPPRo..
...oooo...
"""

GROUPS = {
    'ui': ['coin', 'star', 'star_empty', 'heart', 'smile', 'frown', 'flask', 'hammer', 'bulldoze', 'gear', 'pause', 'play',
           'fast', 'calendar', 'trophy', 'lock', 'gift', 'bag', 'games', 'sound_on', 'sound_off', 'music', 'bell',
           'arrow_up', 'close', 'check', 'fire', 'pencil', 'factory', 'box', 'megaphone', 'teddy', 'idea', 'clock',
           'truck', 'chart', 'news', 'people', 'museum', 'sparkle', 'xmas'],
    'rum': ['room_reception', 'room_design', 'room_lab', 'room_proto', 'room_play', 'room_factory', 'room_warehouse',
            'room_marketing', 'room_staff', 'room_toilet', 'room_office'],
    'linjer': ['line_figure', 'line_vehicle', 'line_build', 'line_gadget'],
    'grupper': ['aud_toddler', 'aud_kid', 'aud_tween', 'aud_collector'],
}
ORDER = sum(GROUPS.values(), [])
SRC_EMOTES = r'D:\GamesProjects\school-tycoon\assets\emotes'


def rows(t):
    return [r for r in t.strip('\n').split('\n')]


def build():
    icons, emotes = {}, {}
    for n in ORDER:
        r = rows(I[n])
        assert len(r) <= 14 and max(len(x) for x in r) <= 14, n
        from_art(r, size=(16, 16)).save(os.path.join(ASSETS, 'icons', n + '.png'))
        icons[n] = 'icons/%s.png' % n
    os.makedirs(os.path.join(ASSETS, 'emotes'), exist_ok=True)
    for f in sorted(os.listdir(SRC_EMOTES)):
        if f.endswith('.png'):
            shutil.copyfile(os.path.join(SRC_EMOTES, f), os.path.join(ASSETS, 'emotes', f))
            emotes[f[:-4]] = 'emotes/' + f
    for n, t in E.items():
        from_art(rows(t), outline=not n.startswith('e_laugh'), size=(16, 16)).save(
            os.path.join(ASSETS, 'emotes', n + '.png'))
        emotes[n] = 'emotes/%s.png' % n
    return icons, emotes


if __name__ == '__main__':
    a, b = build()
    print(len(a), 'ikoner', len(b), 'emotes')
