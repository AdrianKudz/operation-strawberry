"""Author the Definitive Edition humanoid cels from approved game artwork.

Run with Pillow when changing these cels. The normal game build uses the
checked-in PNGs. All coordinates describe the approved 128-unit pose geometry.
Half coordinates and thin strokes are painted on the native 256-pixel grid.
"""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw


ASSETS = Path(__file__).resolve().parent / 'assets'
OUT = ASSETS / 'definitive'
BASE = ASSETS / 'approved_cast'

# Near eye, far eye, iris, cheek, lip and hair. The eyes across the two sides
# of a face retain the three-quarter perspective of the approved silhouettes.
FACES = {
    'sandie': ((63, 51), (73, 50), '#507a9c', '#e3a47e', '#9c563f', '#d3945a'),
    'adrian': ((64, 47), (73, 47), '#644c34', '#ba795b', '#84492f', '#986e57'),
    'emma': ((63, 49), (75, 48), '#68513b', '#dda17a', '#a1614c', '#d7a55b'),
    'paul': ((62, 44), (72, 44), '#637d8b', '#dea47d', '#8b513d', '#c7c6c5'),
    'grandma': ((64, 54), (76, 53), '#6d7180', '#dda47e', '#a65e53', '#e3bb86'),
    'josh': ((63, 42), (74, 42), '#614628', '#d88a64', '#925136', '#be8749'),
    'brendan': ((66, 43), (75, 42), '#645040', '#d89673', '#976047', '#cd8956'),
    'dave': ((64, 54), (73, 53), '#7b5c42', '#e2a07e', '#a46047', '#d7a158'),
    'katie': ((63, 49), (74, 48), '#664e38', '#e0a17b', '#a76850', '#dfab65'),
    'dev': ((63, 37), (72, 36), '#67492e', '#cd9065', '#8e4b36', '#c6914c'),
    'george': ((64, 48), (73, 47), '#588095', '#df9c74', '#9f5a45', '#d3a157'),
    'mali': ((64, 49), (74, 48), '#635043', '#be7b54', '#8e463b', '#7e5b4f'),
    'mum': ((63, 50), (72, 49), '#68462b', '#c78159', '#994b45', '#a25840'),
    'adam': ((61, 37), (71, 36), '#644632', '#bf805b', '#8e4937', '#9d6b50'),
    'louisa': ((63, 50), (73, 49), '#674b33', '#d7936f', '#a35e53', '#ba8054'),
    'amaya': ((64, 94), (70, 93), '#628386', '#dda47c', '#a66b50', '#c28c50'),
    'franklin': ((62, 69), (71, 69), '#548cb4', '#e1a575', '#a46543', '#ce995a'),
    'bob': ((63, 44), (72, 43), '#677c88', '#dda17b', '#a26750', '#cbd0ca'),
}
MOUTHS = {
    'sandie': (68,58), 'adrian': (70,52), 'emma': (69,55), 'paul': (68,52),
    'grandma': (70,62), 'josh': (69,48), 'brendan': (70,49), 'dave': (66,61),
    'katie': (68,55), 'dev': (69,42), 'george': (67,54), 'mali': (68,54),
    'mum': (66,55), 'adam': (67,44), 'louisa': (69,58), 'amaya': (68,97),
    'franklin': (66,75), 'bob': (68,51),
}

# Drawn highlights on visible material, in the world-facing three-quarter pose.
# Each entry is a half-pixel-width stepped path.
HAIR = {
    'sandie': [[(48,56),(50,49),(55,43),(61,39),(68,36)],[(48,62),(46,70)],[(81,54),(82,62),(80,68)]],
    'adrian': [[(48,36),(50,32),(54,32),(56,34)],[(55,31),(59,28),(63,29),(65,32)],[(65,31),(68,28),(72,30),(73,34)],[(74,34),(78,33),(81,36)]],
    'emma': [[(47,65),(49,55),(53,46),(57,41)],[(44,76),(47,71)],[(80,60),(83,68),(82,76)],[(62,31),(67,30),(75,34)]],
    'paul': [[(46,38),(51,33),(57,29),(65,28)],[(53,37),(58,33),(66,31),(73,33)],[(61,35),(70,34),(76,37)],[(46,45),(47,49)]],
    'grandma': [[(47,59),(48,50),(55,43),(63,39)],[(50,60),(52,54),(58,47)],[(81,58),(81,64),(78,67)]],
    'josh': [[(48,40),(52,34),(57,33),(58,29)],[(54,29),(59,25),(65,26),(67,30)],[(64,34),(68,29),(73,29),(76,34)],[(76,33),(81,35)]],
    'brendan': [[(46,41),(51,37),(56,36),(61,31)],[(48,32),(55,28),(59,29),(64,25)],[(58,35),(65,29),(69,29),(72,33)],[(71,29),(78,27),(80,32)]],
    'dave': [[(48,47),(55,43),(58,38)],[(54,41),(61,36),(65,37),(67,41)],[(61,45),(66,41),(70,41),(72,45)],[(72,41),(77,43),(79,47)]],
    'katie': [[(45,62),(48,50),(55,40),(63,33)],[(49,64),(53,55),(56,50)],[(77,57),(83,68),(81,75)]],
    'dev': [[(52,28),(58,23),(64,25),(66,20)],[(60,30),(66,25),(71,25),(75,29)],[(72,24),(79,26),(83,30)],[(51,34),(54,31)]],
    'george': [[(49,43),(55,39),(59,35)],[(57,35),(63,33),(68,35),(70,39)],[(63,42),(68,39),(72,39),(77,43)]],
    'mali': [[(46,71),(46,56),(50,44),(58,36)],[(50,70),(51,57),(57,43)],[(54,67),(55,53),(62,41)],[(69,36),(75,40),(80,50),(83,58)]],
    'mum': [[(46,46),(48,39),(57,34),(64,32)],[(49,50),(54,43),(61,39),(70,37)],[(48,55),(57,47),(65,44),(73,43)],[(78,53),(79,63)]],
    'adam': [[(49,30),(53,26),(57,28)],[(58,26),(61,23),(65,24),(67,26)],[(67,25),(72,23),(76,28)],[(55,45),(58,49),(64,51),(69,50)]],
    'louisa': [[(47,68),(49,57),(55,46),(63,40),(70,36)],[(50,64),(55,55),(59,49)],[(78,56),(81,65),(78,70)]],
    'amaya': [[(53,95),(57,91),(61,91)],[(55,99),(57,95),(61,96)]],
    'franklin': [[(49,65),(53,61),(57,61),(59,57)],[(56,66),(61,62),(64,63)],[(64,60),(68,58),(73,62),(76,65)]],
    'bob': [[(44,40),(49,34),(56,31),(64,29)],[(50,38),(55,34),(63,33),(71,32)],[(65,35),(72,34),(78,37)],[(44,46),(46,52)]],
}

# Garment-specific contours. Colours come from the corresponding material,
# with secondary seams, cuff details and folds below.
CLOTHES = {
    'sandie': ('#fff1d5','#bd9479', [[(49,64),(53,69),(53,76)],[(78,65),(75,70),(77,77)],[(54,80),(64,82),(74,80)]]),
    'adrian': ('#7092bc','#202941', [[(49,61),(52,68),(51,77)],[(77,58),(75,67),(69,72)],[(56,56),(61,66),(65,72)],[(76,77),(73,82)]]),
    'emma': ('#a2ce7d','#2f643d', [[(51,64),(55,70),(55,76)],[(76,65),(75,72),(78,79)],[(54,80),(63,82),(75,80)]]),
    'paul': ('#6687af','#26394f', [[(49,62),(52,70),(51,77)],[(77,61),(77,70),(79,78)],[(55,77),(62,80),(71,79)]]),
    'grandma': ('#f38c99','#9c3a57', [[(49,70),(51,77),(52,84)],[(77,68),(75,76),(78,84)],[(53,86),(61,86),(70,84)]]),
    'josh': ('#797582','#262530', [[(51,56),(55,61),(57,67)],[(74,55),(71,61),(69,65)],[(58,74),(61,71),(71,71),(74,76)],[(49,77),(52,82)]]),
    'brendan': ('#b28379','#523d4b', [[(50,58),(52,68),(52,75)],[(74,57),(74,64),(71,75)],[(53,80),(55,83),(59,84)]]),
    'dave': ('#6a7069','#2c2934', [[(51,66),(53,72),(53,77)],[(74,66),(75,74),(77,80)],[(56,82),(64,83),(73,81)]]),
    'katie': ('#8b7862','#423944', [[(51,65),(55,71),(54,77)],[(78,65),(75,72),(77,81)],[(54,80),(64,82),(73,80)]]),
    'dev': ('#848689','#303035', [[(50,53),(56,57),(59,58)],[(74,53),(70,60),(66,62)],[(53,76),(58,77),(62,76)],[(75,78),(76,86)]]),
    'george': ('#8293db','#2d3057', [[(51,60),(54,67),(53,77)],[(73,59),(70,64),(70,76)],[(53,76),(54,81),(61,81)]]),
    'mali': ('#918395','#39303c', [[(49,63),(52,69),(51,76)],[(76,63),(72,66),(73,74)],[(58,75),(62,72),(70,72),(74,77)],[(56,81),(66,82),(75,80)]]),
    'mum': ('#ddaf61','#735041', [[(48,65),(50,69),(49,77)],[(74,62),(75,68),(76,77)],[(58,63),(57,70),(58,78)]]),
    'adam': ('#8eb9eb','#254b91', [[(44,54),(49,58),(55,57)],[(77,51),(76,58),(82,61)],[(50,71),(57,73),(65,72)],[(76,73),(82,76),(84,80)]]),
    'louisa': ('#fff0d2','#bd9377', [[(50,65),(53,70),(54,76)],[(76,63),(73,69),(76,77)],[(55,78),(62,80),(73,78)]]),
    'amaya': ('#b8d476','#688643', [[(54,107),(55,111),(53,115)],[(57,111),(61,112),(65,111)]]),
    'franklin': ('#8db6e5','#21487e', [[(53,80),(54,85),(53,90)],[(71,79),(70,86),(73,91)],[(56,91),(63,92),(70,91)]]),
    'bob': ('#86a8d5','#2a507c', [[(46,62),(50,68),(49,77)],[(77,62),(77,70),(81,74)],[(53,77),(60,79),(70,78)]]),
}


def locate(key):
    preferred = OUT / f'{key}.png'
    return preferred if preferred.is_file() else BASE / f'{key}.png'


def coordinates(points):
    return [(round(x * 2), round(y * 2)) for x, y in points]


def line(draw, color, *points, width=1):
    draw.line(coordinates(points), fill=color, width=width)


def cluster(draw, color, *points):
    draw.polygon(coordinates(points), fill=color)


def dot(draw, point, color):
    draw.point(coordinates([point])[0], fill=color)


def eye(draw, center, iris, narrow=False, blink=False, glasses=False):
    x, y = center
    width = 1.3 if narrow else 1.9
    if blink:
        cluster(draw, '#dda27f', (x-width,y-2), (x+width,y-2), (x+width,y+1.5), (x-width,y+1.5))
        line(draw, '#59382f', (x-width,y), (x-.5,y+.5), (x+width,y))
        return
    cluster(draw, '#3a2827', (x-width-.5,y-.5), (x-width+.5,y-1.5), (x+width-.5,y-1.5),
            (x+width+.3,y-.5), (x+width-.5,y+2), (x-width+.5,y+1.8))
    line(draw, '#f2d4b4', (x-width,y+.3), (x-width,y+1), width=1)
    line(draw, iris, (x+.7,y), (x+.7,y+1.5), width=2)
    dot(draw, (x+.5,y+.5), '#1e191e')
    dot(draw, (x,y-.7), '#f6e4cb')
    if not glasses:
        line(draw, '#80564a', (x-width,y-3.1), (x-.5,y-3.5), (x+width,y-3))


def glasses(draw, near, far):
    for (x, y), half in ((near, 4), (far, 3)):
        line(draw, '#272834', (x-half,y-2), (x+half,y-2.5), (x+half+.5,y+1),
             (x+half-1,y+3), (x-half+1,y+3), (x-half,y+1), (x-half,y-2), width=2)
        line(draw, '#b1a4a2', (x-half+.5,y-2), (x-.5,y-2), (x+1,y-2.5))
        dot(draw, (x+half,y-1), '#d0beb6')
    line(draw, '#332b34', (near[0]+4,near[1]-1), (far[0]-3,far[1]-1))


def skin_and_hair(draw, name, blink, hidden_face=False):
    near, far, iris, cheek, lip, shine = FACES[name]
    for path in HAIR[name]:
        line(draw, shine, *path, width=2)
        start = path[1 if len(path) > 2 else 0]
        dot(draw, (start[0]+.5,start[1]-.5), '#ebc390' if name not in {'adrian','mali','mum','adam'} else '#bd8b6a')
    if name == 'mali':
        for x, y in ((47,54),(47,60),(50,48),(51,55),(53,48),(77,47),(79,52),(83,62)):
            line(draw, '#aa8060', (x,y), (x+.5,y-1), (x+1.5,y-1))
    if name == 'mum':
        for x, y in ((49,43),(54,38),(60,35),(54,44),(60,41),(70,39),(51,51),(58,48)):
            line(draw, '#c56b49', (x,y), (x+1,y-1), (x+2,y-1))
    if hidden_face:
        return
    wear_glasses = name in {'adrian','grandma'}
    eye(draw, near, iris, blink=blink, glasses=wear_glasses)
    eye(draw, far, iris, narrow=True, blink=blink, glasses=wear_glasses)
    if wear_glasses:
        glasses(draw, near, far)
    if name == 'emma':
        line(draw, '#4b3943', (54,33),(56,30),(61,30),(62,33),(61,35),(55,35), (54,33), width=2)
        line(draw, '#4b3943', (64,32),(69,30),(73,31),(74,34),(71,36),(65,35),(64,32), width=2)
        line(draw, '#d1b58f', (56,31),(60,31));line(draw,'#d1b58f',(66,32),(71,32))
    if name == 'dev':
        line(draw, '#4e3e43', (56,41),(58,43),(57,45),(57,47), width=2)
        line(draw, '#f3e4cb', (57.5,43), (57.5,46));dot(draw,(57,42),'#fdf1d6')
    ex,ey = near
    if name not in {'amaya','adam','dev','brendan'}:
        cluster(draw, cheek, (ex-3,ey+4),(ex-.5,ey+3.5),(ex+2,ey+5),(ex+.5,ey+6),(ex-2,ey+5.5))
        line(draw, lip, (ex+4,ey+8),(ex+6,ey+8.5),(ex+8,ey+7.5))
    if name in {'brendan','adam'}:
        for px, py in ((ex-4,ey+7),(ex-2,ey+8),(ex,ey+9),(ex+2,ey+9),(ex+4,ey+9),(ex+6,ey+8),(ex+9,ey+7)):
            line(draw, '#805639' if name=='brendan' else '#714936', (px,py),(px+.5,py+.5))
    if name in {'paul','bob','grandma'}:
        line(draw, '#cb8e71', (ex-2,ey+3),(ex-.5,ey+4),(ex+1,ey+4))
        line(draw, '#d89b7d', (ex+9,ey+7),(ex+9.5,ey+8.5))


def garment(draw, name, altered_pose):
    light, shade, paths = CLOTHES[name]
    for path in paths:
        if altered_pose and path[0][0]>71:
            continue
        line(draw, shade, *((x+.5,y+1) for x,y in path), width=2)
        line(draw, light, *path)
    if name in {'sandie','paul','grandma','louisa'}:
        y0,y1 = {'sandie':(65,80),'paul':(62,76),'grandma':(69,84),'louisa':(65,77)}[name]
        for x in (55,59,63,67,71,74):
            line(draw, light, (x,y0+(x//4)%3), (x-.5,y0+4), (x,y0+8))
            line(draw, shade, (x+1,y1-4), (x+.5,y1))
    if name in {'sandie','louisa'}:
        for x in range(54,75,3):
            line(draw, '#ffe4c2', (x,63),(x,65),(x-.5,66))
        line(draw,'#fff6e0',(51,76),(56,77),(61,76))
    if name in {'josh','mali'}:
        for x in (61,69):
            line(draw, '#bda8a0', (x,57),(x-.5,64),(x+.5,67))
            dot(draw, (x+.5,67.5),'#e4c69e')
    if name == 'adrian':
        line(draw,'#c5837d',(66,60),(66,66),(67,70),width=2)
        line(draw,'#f3d9a4',(62,66),(67,65))
        for y in (73,78,82): dot(draw,(69,y),'#a8a1a5')
    if name == 'brendan':
        line(draw,'#cbae7c',(59,55),(62,60),(67,62),(70,58),(71,55),width=2)
        dot(draw,(66,61.5),'#fff0b3')
        for x in (51,55,76,79):
            line(draw,'#b68972',(x,59),(x+.5,67),(x,75))
        for y in (61,68,76): dot(draw,(56,y),'#e2c6a2')
    if name == 'emma':
        for x, y in ((55,68),(63,64),(68,73),(74,68),(58,77),(71,78)):
            line(draw,'#b4d59a',(x-1,y),(x+1,y));line(draw,'#d0e3ad',(x,y-1),(x,y+1))
    if name in {'adam','bob','franklin'}:
        x,y = {'adam':(77,60),'bob':(73,67),'franklin':(67,84)}[name]
        line(draw,'#d5e2f4',(x-2,y-2),(x+2,y-2),(x+2,y+1),(x,y+3),(x-2,y+1),(x-2,y-2))
        line(draw,'#f7eecf',(x-.5,y-.5),(x-.5,y+.5),(x+1,y+1))
        dot(draw,(x+1,y-.5),'#fff4ce')
    if name == 'mum':
        for x,y in ((49,64),(54,63),(52,69),(54,75),(49,77),(74,63),(77,70),(75,76)):
            line(draw,'#f1b35a',(x-2,y),(x+2,y)); line(draw,'#788c52',(x,y-2),(x-1,y+2))
    if name == 'amaya':
        line(draw, '#b5da70',(58,87),(61,84),(63,85),(65,88),(67,85),(70,85),(69,88))
        for x,y in ((54,110),(59,109),(55,114),(61,113),(64,111)):
            dot(draw,(x,y),'#ead18c'); dot(draw,(x+.5,y+.5),'#82ad62')


def trousers(draw, name):
    if name == 'amaya':
        return
    if name in {'dev','adam','franklin'}:
        hem = {'dev':91,'adam':95,'franklin':96}[name]
        line(draw,'#c3a69e',(50,hem),(57,hem+.5),(62,hem-.5))
        line(draw,'#9f8584',(66,hem+.5),(72,hem),(77,hem+.5))
    else:
        shade = '#c9a474' if name in {'paul','bob'} else '#7897b1' if name in {'sandie','emma','dave','katie','louisa','george'} else '#737180'
        line(draw, shade, (52,87),(54,94),(52,101),(52,106))
        line(draw, shade, (74,88),(71,96),(73,102),(74,106))
        line(draw,'#222535',(57,97),(58,101),(56,104))
    if name in {'adrian','bob','paul'}:
        for x in (50,70):
            line(draw,'#ae835d',(x,112),(x+6,112),(x+9,114))
            line(draw,'#573c36',(x,115),(x+8,115))
    else:
        for x in (50,70):
            line(draw,'#eeeee7',(x,112),(x+4,111),(x+8,113))
            line(draw,'#a59a9b',(x,115),(x+9,115))
            dot(draw,(x+4,112),'#fff4d5')


def cel(key, name, *, expression=''):
    with Image.open(locate(key)) as original:
        approved = original.convert('RGBA')
    canvas = approved.resize((256,256), Image.Resampling.NEAREST)
    overlay = Image.new('RGBA', canvas.size)
    draw = ImageDraw.Draw(overlay)
    altered = 'kick' in key or 'binoculars' in key or 'crawl' in key or 'move' in key
    # The existing bent poses retain their limb shapes. Detail is laid in along
    # the new contours without repainting a stationary figure atop them.
    skin_and_hair(draw, name, expression=='blink', hidden_face='binoculars_eyes' in key)
    if expression == 'speak':
        x,y = MOUTHS[name]
        cluster(draw, '#6f4143', (x-1.5,y-.5), (x+1.5,y-.5), (x+2,y), (x+1,y+1.5), (x-.5,y+1.5), (x-1.5,y+.5))
        line(draw, '#eec2ab', (x-.5,y-.5), (x+1,y-.5))
        dot(draw, (x+.5,y+1.5), FACES[name][3])
    garment(draw, name, altered)
    if not ('kick' in key or 'crawl' in key):
        trousers(draw, name)
    if 'binoculars' in key:
        y = 42 if 'eyes' in key else 62
        x = 72 if 'eyes' in key else 69
        for side in (x-7,x+6):
            line(draw,'#d1c7bd',(side-3,y),(side-1,y-2),(side+1,y-2))
            dot(draw,(side-.5,y+.5),'#77c1cf')
    if 'headphones' in key:
        line(draw,'#c3a6a0',(50,35),(54,30),(60,28),(66,29))
        line(draw,'#e0caba',(51,44),(54,42),(56,44))
        line(draw,'#534657',(51,49),(54.5,52))
    overlay.putalpha(ImageChops.darker(overlay.getchannel('A'), canvas.getchannel('A')))
    canvas.alpha_composite(overlay)
    suffix = f'_{expression}' if expression else ''
    canvas.save(OUT / f'hd_{key}{suffix}.png', optimize=True)


def rider():
    with Image.open(locate('def_josh_rider')) as original:
        canvas = original.convert('RGBA').resize((128,140), Image.Resampling.NEAREST)
    overlay = Image.new('RGBA', canvas.size)
    draw = ImageDraw.Draw(overlay)
    cluster(draw,'#242d3c',(35,17),(41,16),(48,17),(48,20),(43,22),(37,21),(35,19))
    line(draw,'#8197a4',(35,18),(38,17),(42,17),(46,18),(48,18),width=2)
    line(draw,'#586476',(36,20),(39,21),(43,21),(46,20))
    line(draw,'#b8aa9d',(18,12),(23,8),(29,7),(35,7),(39,9),width=2)
    line(draw,'#6f6674',(14,17),(16,13),(20,12));line(draw,'#6f6674',(36,25),(40,24),(44,24))
    line(draw,'#777282',(22,30),(24,34),(24,40),(20,45),width=2)
    line(draw,'#90808c',(29,32),(34,36),(39,38),(45,38),(53,36),width=2)
    line(draw,'#302d3b',(31,38),(36,42),(44,42),(53,39),width=2)
    line(draw,'#857985',(54,36),(58,35),(61,36));line(draw,'#b9aaa4',(58,35),(60,36))
    line(draw,'#716779',(23,49),(29,51),(36,54),(40,57),(37,62),width=2)
    line(draw,'#9d8e90',(34,65),(42,65));line(draw,'#c1aaa1',(36,66),(42,66))
    overlay.putalpha(ImageChops.darker(overlay.getchannel('A'), canvas.getchannel('A')))
    canvas.alpha_composite(overlay)
    canvas.save(OUT/'hd_def_josh_rider.png', optimize=True)


def main():
    cast = json.loads((BASE/'runtime.json').read_text(encoding='utf-8'))
    count = 1
    for name in FACES:
        actor = cast[name]
        key = actor['poses'].get('sit') or actor['poses']['idle']
        cel(key, name)
        cel(key, name, expression='blink')
        cel(key, name, expression='speak')
        count += 3
        special = set(actor.get('movement', [])) | set(actor['poses'].values()) - {key}
        if name == 'brendan': special.add('brendan_headphones')
        if name == 'bob': special.update(('bob_binoculars_chest', 'bob_binoculars_eyes'))
        for pose in sorted(special):
            cel(pose, name)
            count += 1
    rider()
    print(f'Authored {count} Definitive Edition portrait-aligned gameplay cels')


if __name__ == '__main__':
    main()
