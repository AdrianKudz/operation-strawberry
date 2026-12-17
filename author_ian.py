"""Draw Ian's native gameplay cels and prepare the original portrait sheet.

Gameplay cels are standalone drawings on the approved 128-unit body geometry.
The optional portrait input is the illustrated six-tile artwork, never a photo.
"""
from argparse import ArgumentParser
from pathlib import Path

from PIL import Image, ImageDraw


ASSETS=Path(__file__).resolve().parent/'assets'/'definitive'
INK='#302633'
SKIN='#e9aa83'
LIT='#f9c898'
BLUSH='#d98d71'
SKIN_SHADE='#b97564'
POLO='#344668'
POLO_DARK='#273650'
STRIPE='#6b81a1'
MOODS=('friendly','cheeky','laughing','surprised','proud','puzzled')


class Cel:
    def __init__(self,image=None):
        self.image=image or Image.new('RGBA',(256,256))
        self.d=ImageDraw.Draw(self.image)

    @staticmethod
    def points(points):
        return [(round(x*2),round(y*2)) for x,y in points]

    def poly(self,points,color,edge=INK,width=2):
        self.d.polygon(self.points(points),fill=color,outline=edge,width=width)

    def line(self,points,color,width=2):
        self.d.line(self.points(points),fill=color,width=width,joint='curve')

    def ellipse(self,x,y,w,h,color,edge=None,width=1):
        self.d.ellipse([round(v*2) for v in (x,y,x+w,y+h)],fill=color,outline=edge,width=width)

    def rect(self,x,y,w,h,color):
        self.d.rectangle([round(v*2) for v in (x,y,x+w,y+h)],fill=color)


def shoe(c,x,y,visible=True):
    c.poly([(x,y-4),(x+9,y-4),(x+13,y-2),(x+14,y+1),(x+12,y+3),(x-2,y+3),(x-3,y+1)],'#5b443c')
    c.line([(x-1,y+2),(x+11,y+2)],'#a78b71' if visible else '#786452')
    c.line([(x+4,y-2),(x+10,y-1)],'#a9886d',1)
    c.rect(x+6,y-1,2,.5,'#cfb39a')


def legs(c,walk=None):
    far,near=walk or ((0,0),(0,0))
    for (x,dark,lit),(dx,lift) in [((65,'#776e63','#a69a82'),far),((51,'#988971','#b6a78d'),near)]:
        end=x+dx
        y=114.5-lift
        c.poly([(x-3,85),(x+12,85),(x+12,96),(end+10,105-lift),(end+9,y),
                (end-1,y),(end-2,105-lift),(x-2,93)],dark)
        c.poly([(x,88),(x+6,88),(x+7,96),(end+6,y-1),(end+1,y-1),(end,104-lift)],lit,None)
        c.line([(x+8,90),(x+9,96),(end+8,102-lift)],'#6c6059',1)
        c.line([(end+2,y-5),(end+7,y-5)],'#d0b89b',1)
        shoe(c,end,y,lit=='#b6a78d')


def hand(c,x,y,open_hand=False,one_finger=False):
    points=[(x-3,y-3),(x+2,y-4),(x+5,y-1),(x+5,y+2),(x+2,y+4),(x-2,y+3),(x-4,y+1)]
    if open_hand:
        points=[(x-4,y+1),(x-4,y-3),(x-1,y-3),(x-1,y-7),(x+1,y-7),(x+2,y-4),
                (x+4,y-6),(x+5,y-5),(x+4,y-2),(x+7,y-3),(x+7,y-1),(x+4,y+3),(x,y+5)]
    if one_finger:
        points=[(x-4,y-3),(x,y-4),(x+3,y-3),(x+9,y-4),(x+10,y-2),(x+4,y),(x+4,y+3),(x-2,y+4),(x-4,y+1)]
    c.poly(points,SKIN)
    c.line([(x-2,y-2),(x+2,y-2)],LIT,2)
    c.line([(x,y+2),(x+3,y+1)],SKIN_SHADE,1)


def forearm(c,elbow,wrist):
    x,y=elbow;a,b=wrist
    contour=[(x-3,y-2),(x+3,y-3),(a+3,b-3),(a+4,b+1),(a+1,b+3),(x-4,y+3)]
    c.poly(contour,SKIN)
    c.line([(x-1,y-1),(a+1,b-1)],LIT,2)
    c.line([(x,y+2),(a+1,b+1)],BLUSH,1)


def sleeve(c,upper,elbow):
    x,y=upper;a,b=elbow
    c.poly([(x-5,y-3),(x+5,y-4),(a+4,b-4),(a+4,b+2),(a-5,b+3),(a-6,b-1)],POLO_DARK)
    c.line([(x-2,y-2),(a-3,b-2)],'#576b8b',2)
    c.line([(a-4,b+.5),(a+2,b-.3)],STRIPE,2)


def shirt(c,breathe=0):
    top=55+breathe
    head=[(53,top-3),(59,top-7),(69,top-7),(76,top-2)]
    c.poly([*head,(83,top+2),(86,top+8),(82,72),(83,81),(81,88),(52,89),(46,85),(45,76),(46,65),(43,60)],POLO)
    c.poly([(48,62),(57,59),(60,65),(59,82),(55,87),(49,85),(47,77)],'#435575',None)
    c.poly([(79,59),(83,62),(80,73),(81,82),(79,87),(70,88),(73,80),(74,68)],POLO_DARK,None)
    for y in (63,69,75,81):
        c.line([(47,y),(54,y+1),(64,y+2),(74,y+2),(81,y+1)],STRIPE,3)
        c.line([(56,y+2),(67,y+3),(75,y+2)],'#536583',1)
    c.line([(49,84),(58,86),(73,86),(80,84)],'#243047',2)
    c.poly([(53,top-4),(59,top-8),(64,top-3),(70,top-3),(76,top-6),(79,top-1),(74,top+4),
            (69,top+1),(68,top+8),(64,top+8),(61,top+1),(56,top+4)],'#253349')
    c.line([(54,top-3),(57,top+1),(60,top-1)],'#8697ac',2)
    c.line([(77,top-3),(74,top+1),(71,top-1)],'#7185a3',2)
    c.rect(66,top+5,1,1,'#c6ad94')


def head(c,mood='friendly',offset=(0,0)):
    dx,dy=offset
    def points(coords):return [(x+dx,y+dy) for x,y in coords]
    def poly(coords,color,edge=INK,width=2):c.poly(points(coords),color,edge,width)
    def line(coords,color,width=2):c.line(points(coords),color,width)
    def dot(x,y,w,h,color):c.ellipse(x+dx,y+dy,w,h,color)
    poly([(58,48),(73,47),(74,53),(69,58),(62,57),(57,54)],BLUSH)
    poly([(43,31),(45,26),(49,22),(56,18),(67,18),(76,20),(81,25),(84,34),(83,43),
          (79,50),(73,54),(63,55),(55,52),(50,47),(46,47),(43,43),(42,37)],SKIN)
    poly([(43,36),(46,34),(51,38),(51,43),(56,48),(65,51),(73,52),(79,49),(73,54),(63,55),
          (55,52),(49,47),(45,46),(42,42)],SKIN_SHADE,None)
    poly([(54,28),(61,24),(72,23),(78,26),(80,31),(77,33),(69,30),(60,31),(54,35)],LIT,None)
    poly([(76,34),(80,35),(81,38),(84,40),(80,43),(73,42),(73,39)],LIT,None)
    poly([(42,33),(43,25),(47,22),(49,21),(52,19),(55,20),(58,17),(64,18),(66,17),
          (73,18),(77,20),(80,23),(81,27),(77,25),(71,23),(64,23),(56,27),(52,31),(49,37),(46,36),(44,39)],'#aaa8a4')
    poly([(43,31),(47,24),(53,21),(56,22),(63,19),(71,19),(76,21),(74,23),(65,22),
          (57,24),(51,28),(48,35),(46,37)],'#ddd8cd',None)
    line([(47,27),(52,23),(59,21),(66,19),(72,20)],'#fcf1d8',2)
    line([(47,31),(53,26),(61,23),(70,22),(79,25)],'#eae3d5',2)
    line([(46,34),(52,28),(59,25)],'#8c8790',1)
    line([(49,35),(50,31),(53,29)],'#f2e8d3',1)
    line([(47,39),(45,40),(47,44)],'#c18a75',1)
    dot(58,42,8,3,'#e39b7d');dot(76,42,4,2,'#d48970')
    sweat=mood=='surprise'
    tilt=mood=='puzzled'
    line([(56,31 if not sweat else 29),(61,30 if not tilt else 32),(66,31)],'#7c6662',2)
    line([(73,31 if not sweat else 28),(77,31)],'#7c6662',2)
    # The upper rim is slightly heavier, as on the rectangular photo frames.
    line([(49,35),(54,34),(57,34)],'#42363c',3)
    poly([(54,33),(67,33),(69,35),(68,41),(65,42),(56,41),(54,38)],'#efc29f','#3b3540',2)
    poly([(71,34),(80,34),(82,35),(81,40),(78,41),(72,40)],'#f6cba5','#443740',2)
    line([(68,35),(70,34),(72,35)],'#39313d',2)
    line([(55,34),(57,34)],'#b7a39d',1)
    line([(75,35),(78,35)],'#a89ba2',1)
    if mood in ('blink','laugh','laugh-back'):
        line([(58,37),(61,36),(64,37)],'#695153',2)
        line([(74,37),(76,36),(78,37)],'#695153',2)
    else:
        look=-1 if mood in ('puzzled','look') else 0
        dot(58,36,7,3,'#fcdec4');dot(73,36,6,3,'#fcdec4')
        dot(61+look,35.5,2.5,3.8,'#463844');dot(75.8+look,35.5,2,3.5,'#493a45')
        dot(62+look,36,1,1,'#fce9ca')
    line([(71,39),(72,42),(76,42)],'#ae725f',1)
    if mood in ('talk','laugh','laugh-back','surprise'):
        size=2 if mood in ('talk','surprise') else 4
        dot(65.5,45,8 if mood!='surprise' else 5,size,'#713c43')
        if mood.startswith('laugh'):line([(67,46),(72,46)],'#ffe6ce',1)
    elif tilt:
        line([(65,48),(69,46),(73,47)],'#995b55',2)
    else:
        line([(63,46),(66,48),(70,48),(74,46)],'#995b55',2)
        line([(67,50),(71,50)],'#ffd0ab',1)


def booklet(c,x,y):
    c.poly([(x-9,y-6),(x-3,y-7),(x,y-4),(x+7,y-7),(x+10,y-3),(x+7,y+5),
            (x+1,y+6),(x-1,y+4),(x-8,y+5)],'#f3deb6')
    c.line([(x,y-3),(x,y+4)],'#ad785f',1)
    c.line([(x-6,y-3),(x-2,y-2),(x-3,y+1)],'#7a97ac',1)
    c.line([(x+3,y-1),(x+6,y-2),(x+6,y+1)],'#b06769',1)


def controller(c,x,y):
    c.poly([(x-10,y-3),(x-5,y-5),(x+4,y-5),(x+8,y-3),(x+11,y+4),(x+9,y+7),(x+6,y+6),
            (x+3,y+2),(x-4,y+2),(x-7,y+7),(x-10,y+6)],'#4c4658')
    c.line([(x-6,y-2),(x-2,y-2),(x-4,y-2),(x-4,y+1)],'#a0a0a5',2)
    c.rect(x+5,y-1,1,1,'#e39486');c.rect(x+7,y+1,1,1,'#9ebe98')


def held_brick(c,x,y,color='#b75158'):
    c.poly([(x-7,y-3),(x+5,y-3),(x+8,y-5),(x+8,y+1),(x+5,y+4),(x-7,y+4)],color)
    c.poly([(x-7,y-3),(x-4,y-6),(x+8,y-6),(x+5,y-3)],'#eea17f',INK,1)
    for n in (-3,2):c.rect(x+n,y-7,2,1.5,'#f2b390')


ARMS = {
    'book': ((46,67),(65,72),(82,65),(79,71)),
    'controller': ((46,67),(64,76),(84,66),(79,76)),
    'controller_down': ((46,67),(67,78),(85,69),(83,83)),
    'brick': ((46,67),(59,72),(83,66),(82,71)),
    'place_reach': ((47,66),(62,74),(86,66),(96,70)),
    'place_press': ((47,69),(63,79),(86,71),(99,78)),
    'gesture': ((47,67),(46,81),(85,65),(94,57)),
    'point': ((47,67),(46,82),(86,66),(98,63)),
    'surprise': ((46,65),(43,58),(86,64),(94,54)),
    'proud': ((46,67),(52,77),(82,66),(73,76)),
    'laugh': ((47,67),(56,77),(84,66),(78,76)),
    'laugh_back': ((47,67),(57,74),(83,65),(78,76)),
}


def ian(pose='idle',walk=None):
    c=Cel()
    breathe=-.5 if pose in ('breathe','laugh_back') else 0
    legs(c,walk)
    if walk:
        a,b=walk
        elbows=((47,70),(44-a[0]/2,83),(83,68),(84+a[0]/2,82-b[1]))
    else:
        elbows=ARMS.get(pose,((47,69),(45,83),(82,68),(82,83)))
    near,near_hand,far,far_hand=elbows
    forearm(c,far,far_hand)
    sleeve(c,(76,59+breathe),far)
    shirt(c,breathe)
    forearm(c,near,near_hand)
    sleeve(c,(48,60+breathe),near)
    mood={'book':'puzzled','blink':'blink','talk':'talk','look':'look','laugh':'laugh',
          'laugh_back':'laugh-back','surprise':'surprise'}.get(pose,'friendly')
    head(c,mood,(1 if pose=='place_press' else 0,breathe+(.8 if pose in ('book','place_press') else 0)))
    if pose=='book':booklet(c,71,69)
    if pose.startswith('controller'):controller(c,71 if pose=='controller' else 77,75 if pose=='controller' else 80)
    if pose in ('brick','place_reach','place_press'):held_brick(c,far_hand[0]+2,far_hand[1]+2)
    hand(c,*near_hand,open_hand=pose=='surprise')
    hand(c,*far_hand,open_hand=pose in ('gesture','surprise'),one_finger=pose=='point')
    return c.image


def dave_work(press=False):
    base=Image.open(ASSETS/'hd_def_idle_dave.png').convert('RGBA')
    c=Cel(base)
    y=80 if press else 72
    c.poly([(73,69),(78,69),(82,73),(87,y),(94,y+1),(96,y+4),(93,y+7),(86,y+6),(77,79),(73,76)],'#d98d71')
    c.poly([(71,66),(77,66),(80,69),(80,73),(75,73),(71,71)],'#383939')
    c.line([(81,74),(85,y+2),(92,y+2)],LIT,2)
    held_brick(c,96,y+4,'#527caa')
    hand(c,94,y+3)
    return c.image


def split_portraits(sheet):
    with Image.open(sheet) as source:
        if source.size!=(1536,1024):
            raise ValueError('Expected the authored 3 by 2 portrait sheet at 1536 × 1024.')
        for i,mood in enumerate(MOODS):
            col,row=i%3,i//3
            x,y=col*512,row*512
            tile=source.crop((x+38,y+4,x+475,y+509)).convert('RGB')
            tile.resize((218,252),Image.Resampling.LANCZOS).save(ASSETS/f'full_ian_{mood}.webp',quality=94,method=6)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--portrait-sheet',type=Path)
    sheet=parser.parse_args().portrait_sheet
    if sheet:split_portraits(sheet)
    base=ian()
    base.save(ASSETS/'hd_def_idle_ian.png',optimize=True)
    base.resize((128,128),Image.Resampling.NEAREST).save(ASSETS/'def_idle_ian.png',optimize=True)
    for pose,key in [('blink','hd_def_idle_ian_blink'),('talk','hd_def_idle_ian_speak'),
                     *((pose,'hd_ian_'+pose) for pose in ('breathe','book','controller','controller_down','brick',
                        'place_reach','place_press','gesture','point','surprise','proud','look','laugh','laugh_back'))]:
        ian(pose).save(ASSETS/f'{key}.png',optimize=True)
    ian('proud').save(ASSETS/'hd_ian_reunion.png',optimize=True)
    for index,step in enumerate([((4,1),(-4,0)),((7,2),(-5,0)),((-4,0),(4,1)),((-5,0),(7,2))]):
        key=f'ian_walk_{index}'
        walk=ian(walk=step)
        walk.save(ASSETS/f'hd_{key}.png',optimize=True)
        walk.resize((128,128),Image.Resampling.NEAREST).save(ASSETS/f'{key}.png',optimize=True)
    for press,pose in [(False,'ready'),(True,'place')]:
        dave_work(press).save(ASSETS/f'hd_dave_brick_{pose}.png',optimize=True)
