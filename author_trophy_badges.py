"""Original 96 px collectible engravings, plus workshop tabletop artwork."""
from pathlib import Path

from PIL import Image, ImageDraw


ASSETS = Path(__file__).resolve().parent / 'assets' / 'definitive'
INK = '#302330'
CREAM = '#ffedc3'
PALE = '#e0d2ba'
COPPER = '#d4855d'
RED = '#d64958'
GREEN = '#6e9f6a'
BLUE = '#83bed2'
NAVY = '#435c7f'
GOLD = '#f6c466'

METALS = {
    'bronze': ('#513137', '#995637', '#d28b5d', '#ffca98', '#422934', '#643d42'),
    'silver': ('#34394b', '#6d8194', '#a4bdc7', '#f2f2e2', '#292d43', '#3c455c'),
    'gold': ('#5a3b36', '#a77439', '#dcaa50', '#ffe1a1', '#3b303a', '#594239'),
    'platinum': ('#4d3b64', '#9d85ad', '#d6bfd9', '#fff0e7', '#3b2b4a', '#564063'),
}
FRAMES = {
    'bronze': [(27, 5), (68, 5), (77, 11), (80, 19), (87, 25), (87, 70), (80, 80),
               (67, 83), (62, 91), (33, 91), (28, 83), (15, 80), (8, 70), (8, 25), (16, 18), (18, 11)],
    'silver': [(47, 5), (61, 11), (76, 9), (82, 17), (87, 37), (87, 65), (81, 78),
               (69, 85), (48, 92), (26, 86), (15, 78), (9, 65), (9, 37), (14, 17), (20, 9), (34, 11)],
    'gold': [(48, 3), (57, 9), (67, 9), (74, 15), (84, 19), (83, 29), (90, 38), (87, 51),
             (90, 66), (83, 76), (71, 79), (64, 87), (48, 94), (32, 87), (25, 79), (13, 76),
             (6, 66), (9, 51), (6, 38), (13, 29), (12, 19), (22, 15), (30, 9), (39, 9)],
    'platinum': [(48, 2), (56, 8), (65, 7), (73, 14), (87, 16), (85, 27), (92, 39), (89, 53),
                 (92, 68), (84, 78), (72, 82), (65, 90), (48, 95), (31, 90), (24, 82), (12, 78),
                 (4, 68), (7, 53), (4, 39), (11, 27), (9, 16), (23, 14), (31, 7), (40, 8)],
}


class Ink:
    def __init__(self, size=(96, 96)):
        self.image = Image.new('RGBA', size)
        self.d = ImageDraw.Draw(self.image)

    def poly(self, points, color, edge=INK, width=2):
        self.d.polygon(points, fill=color, outline=edge, width=width)

    def line(self, points, color, width=2):
        self.d.line(points, fill=color, width=width, joint='curve')

    def oval(self, bounds, color, edge=INK, width=2):
        self.d.ellipse(bounds, fill=color, outline=edge, width=width)

    def rect(self, bounds, color, edge=None, width=1):
        self.d.rectangle(bounds, fill=color, outline=edge, width=width)

    def sparkle(self, x, y, radius=5, color=CREAM):
        self.poly([(x, y-radius), (x+1, y-1), (x+radius, y), (x+1, y+1),
                   (x, y+radius), (x-1, y+1), (x-radius, y), (x-1, y-1)], color, None)

    def sprite(self, name, box):
        source=Image.open(ASSETS / (name+'.png')).convert('RGBA')
        source=source.crop(source.getbbox())
        x,y,w,h=box
        source.thumbnail((w,h),Image.Resampling.NEAREST)
        self.image.alpha_composite(source,(x+(w-source.width)//2,y+(h-source.height)//2))


def frame(tier):
    art=Ink()
    shade, mid, metal, shine, well, glow=METALS[tier]
    outline=FRAMES[tier]
    for factor,color in ((1,shade),(.94,mid),(.86,metal),(.78,shade),(.72,well)):
        points=[(round(48+(x-48)*factor),round(48+(y-48)*factor)) for x,y in outline]
        art.poly(points,color,INK if factor in (1,.72) else None,1)
    art.oval((23,22,73,75),glow,None)
    art.line([(19,18),(30,10),(50,9)],shine,2)
    art.line([(14,32),(14,57)],shine,2)
    art.line([(81,65),(76,74),(65,78)],mid,2)
    art.line([(31,83),(48,88),(64,83)],shine,1)
    for x,y in [(16,24),(81,24),(18,72),(78,72)]:
        art.rect((x-1,y-1,x+1,y+1),shine,shade)
    if tier in ('gold','platinum'):
        for x in (34,48,62):
            art.poly([(x,80),(x+2,82),(x,84),(x-2,82)],shine,None)
    else:
        art.rect((42,83,54,84),shine)
    if tier=='platinum':
        art.sparkle(21,22,4,'#efc7ff');art.sparkle(77,65,4,'#c1e7f0')
    return art


def paw(art,x,y,color,light,scale=1):
    def box(a,b,c,d):return tuple(round(v) for v in (x+a*scale,y+b*scale,x+c*scale,y+d*scale))
    art.oval(box(-10,0,10,16),color,INK)
    for a,b in [(-13,-5),(-5,-11),(4,-11),(12,-5)]:
        art.oval(box(a-4,b-4,a+4,b+4),color,INK)
        art.rect(box(a-1,b-2,a+1,b-1),light)
    art.line([(round(x-5*scale),round(y+5*scale)),(round(x+2*scale),round(y+4*scale))],light,2)


def berry(art,x,y,s=1,color=RED):
    def shape(points):return [(round(x+a*s),round(y+b*s)) for a,b in points]
    art.poly(shape([(-13,-8),(-8,-13),(-1,-11),(7,-13),(13,-7),(12,3),(2,14),(-3,14),(-11,5)]),color)
    art.poly(shape([(-1,-9),(-9,-15),(-5,-18),(1,-14),(3,-19),(7,-18),(7,-13),(12,-16),(14,-13),(8,-8),(3,-10)]),GREEN)
    for a,b in [(-7,-5),(1,-4),(8,-3),(-4,1),(4,3),(0,8)]:
        art.line(shape([(a,b),(a+1,b+1)]),'#ffe087',2)


def brick(art,x,y,w=18,color='#d76358',top='#f4a171',shadow='#8c434a'):
    art.poly([(x,y),(x+7,y-5),(x+w+6,y-5),(x+w,y+1)],top)
    art.poly([(x+w,y+1),(x+w+6,y-5),(x+w+6,y+4),(x+w,y+9)],shadow)
    art.poly([(x,y),(x+w,y),(x+w,y+9),(x,y+9)],color)
    art.line([(x+3,y+2),(x+w-3,y+2)],top,1)
    for right in range(x+5,x+w+1,7):
        art.oval((right-2,y-6,right+3,y-3),top,shadow,1)


def crown(art,x=27,y=33):
    art.poly([(x,y+16),(x-4,y-3),(x+10,y+6),(x+20,y-5),(x+29,y+5),(x+43,y-3),
              (x+38,y+18),(x+31,y+23),(x+6,y+21)],GOLD)
    art.line([(x+1,y+9),(x+7,y+14),(x+31,y+15),(x+38,y+9)],'#fff0a9',3)
    art.line([(x+3,y+18),(x+34,y+20)],'#a46442',2)
    for a,b in [(1,1),(20,0),(40,0)]: art.oval((x+a-3,y+b-5,x+a+2,y+b),CREAM,'#a7664c',1)
    art.poly([(x+20,y+8),(x+24,y+12),(x+20,y+16),(x+16,y+12)],RED,None)


def flag(art,x,y,size):
    art.line([(x,y+1),(x-6,y+size+7)],'#deaa69',4)
    art.poly([(x,y),(x+size,y+4),(x+size-4,y+size-2),(x-3,y+size-7)],CREAM)
    cell=(size-4)//4
    for row in range(3):
        for col in range(4):
            if (row+col)%2==0:
                a=x+1+col*cell-row;b=y+3+row*cell+col//2
                art.rect((a,b,a+cell-1,b+cell-1),'#4b4954')


def wheel(art,x,y,r=13):
    art.oval((x-r,y-r,x+r,y+r),'#34313f')
    art.oval((x-r+4,y-r+4,x+r-4,y+r-4),'#9eb1b5','#575868',2)
    art.line([(x-r+5,y),(x+r-4,y),(x,y-r+4),(x,y+r-4)],'#ede2c8',2)
    art.oval((x-3,y-3,x+3,y+3),COPPER,INK,1)


def adventure(art):
    paw(art,36,47,'#f0c18e','#fff0c6',.9)
    berry(art,61,52,.67);art.sparkle(60,27,4)


def keys(art):
    art.sprite('strawberry_keys',(23,17,50,60))
    art.sparkle(68,35,5);art.sparkle(27,59,3)


def transit(art):
    art.poly([(20,45),(29,40),(30,34),(65,34),(73,41),(77,53),(77,62),(67,66),(23,66),(18,60)],'#eee8d8')
    art.poly([(23,48),(29,43),(39,43),(39,50),(29,52)],'#759caa',INK,1)
    art.poly([(46,40),(63,40),(65,43),(65,63),(46,63)],'#353544',INK,1)
    art.poly([(65,42),(73,43),(74,63),(66,63)],'#e1dcca',INK,1)
    art.line([(48,54),(62,54),(62,60)],'#896d58',2)
    art.line([(33,37),(65,37)],'#fff7dc',2)
    art.rect((19,54,23,57),GOLD)
    wheel(art,29,64,7);wheel(art,69,64,7)
    art.sparkle(66,27,3)


def motorcycle(art):
    wheel(art,61,55,17)
    art.poly([(19,49),(19,39),(24,29),(34,25),(45,28),(54,39),(48,51),(31,52)],NAVY)
    art.poly([(23,36),(35,33),(50,39),(43,45),(25,45)],'#334054',INK,1)
    art.line([(25,31),(35,29),(44,32)],BLUE,2)
    art.line([(23,48),(42,48)],COPPER,2)
    art.sparkle(64,27,4)


def microphone(art):
    art.line([(45,53),(45,67),(58,67)],PALE,4)
    art.oval((32,22,51,54),'#a0adb0')
    art.line([(36,27),(36,40)],'#f0ddba',2)
    for y in range(28,46,4):art.line([(39,y),(47,y)],'#58546c',1)
    art.d.arc((27,36,57,62),0,180,fill=COPPER,width=3)
    art.line([(34,69),(60,69)],NAVY,3)
    paw(art,65,43,'#f0b38d',CREAM,.55)
    art.d.arc((15,31,29,55),85,270,fill=GOLD,width=2)


def polo(art):
    art.poly([(31,30),(40,24),(48,30),(54,25),(63,29),(73,43),(65,48),(60,43),
              (60,66),(33,66),(34,44),(28,50),(21,42)],NAVY)
    for y in (42,48,54,60):art.line([(36,y),(57,y)],'#82aac0',2)
    art.poly([(40,25),(47,30),(43,35),(39,32)],'#b0c5d3',INK,1)
    art.poly([(54,26),(47,30),(52,35),(57,30)],'#6b91ae',INK,1)
    art.rect((46,32,47,40),CREAM)
    brick(art,49,63,19)


def bridge(art):
    brick(art,22,60,13,'#47849b','#8cc3d1','#405f84')
    brick(art,48,60,15,'#be5c58','#f3a069','#854652')
    brick(art,27,49,37,'#b98342','#ffd073','#916246')
    brick(art,35,39,19,'#609663','#a6c579','#3b695d')
    art.sparkle(62,30,4);art.sparkle(24,40,3)


def gym(art):
    art.line([(28,51),(61,38)],'#acb6bf',7)
    for x,y in [(26,52),(64,37)]:
        art.poly([(x-9,y-10),(x-2,y-13),(x+7,y-9),(x+7,y+9),(x,y+12),(x-8,y+7)],'#5e6884')
        art.line([(x-4,y-7),(x-4,y+5),(x+1,y+8)],'#bec1c9',2)
    art.poly([(40,61),(49,55),(61,58),(68,55),(70,63),(64,68),(61,72),(48,69),(40,72)],'#d2667d')
    art.line([(47,62),(58,60),(62,63)],'#fcc1b9',2)


def theatre(art):
    art.poly([(49,30),(61,30),(76,70),(25,70)],'#ac674c',None)
    art.poly([(51,31),(59,31),(69,67),(33,67)],'#dfa26c',None)
    art.poly([(43,22),(58,18),(66,24),(63,34),(48,37),(41,30)],'#655373')
    art.oval((48,25,63,33),GOLD,'#985e55',1)
    paw(art,49,57,'#f9d6a1',CREAM,.72);art.sparkle(33,38,4)


def mali(art):
    art.poly([(23,42),(25,32),(35,24),(47,24),(55,34),(54,51),(47,63),(32,62),(24,55)],'#433040')
    art.poly([(31,37),(41,31),(50,37),(50,52),(44,58),(35,57),(30,52)],'#bb805d')
    art.line([(33,43),(38,44)],INK,2);art.line([(44,44),(48,43)],INK,2)
    art.line([(37,52),(43,52)],'#583842',2)
    art.line([(26,41),(23,58),(30,66)],'#70475a',4)
    for y,dx in [(34,0),(45,4),(56,0)]:art.line([(57,y),(63+dx,y-2),(69+dx,y)],GOLD,3)


def sock(art):
    art.poly([(40,25),(62,25),(61,47),(53,62),(35,67),(23,62),(20,54),(25,48),(38,45)],'#a76692')
    art.poly([(40,25),(62,25),(61,34),(40,35)],'#84bdbe',INK,1)
    for y in (28,32):art.line([(42,y),(58,y)],'#d7e5cf',1)
    art.poly([(23,53),(29,47),(38,50),(37,59),(29,63),(22,59)],'#78aeb6',None)
    paw(art,47,51,'#e8bdd0',CREAM,.48);art.sparkle(66,55,3)


def football(art):
    for x in range(44,76,7):art.line([(x,36),(x-4,65)],'#7fa2af',1)
    for y in (41,48,55,62):art.line([(42,y),(76,y)],'#7fa2af',1)
    art.line([(40,67),(40,33),(75,33),(76,67)],NAVY,6)
    art.line([(41,66),(41,33),(75,33),(76,66)],CREAM,3)
    art.sprite('def_football_new',(21,44,28,29))
    art.line([(19,54),(25,54)],GOLD,2);art.line([(25,64),(32,64)],GOLD,2)


def binoculars(art):
    art.poly([(24,36),(35,28),(44,29),(48,35),(53,29),(63,28),(73,36),(76,59),
              (68,66),(55,65),(48,57),(40,65),(27,65),(20,59)],'#627076')
    art.rect((44,42,53,52),'#9e928d',INK,2)
    for x in (34,63):
        art.oval((x-12,35,x+13,61),'#3f5568');art.oval((x-8,39,x+9,56),'#7da9c0',INK,1)
        art.line([(x-5,43),(x,41),(x+4,42)],'#d1e6de',2)
    art.poly([(58,50),(57,45),(61,47),(64,43),(66,47),(70,45),(69,50)],GOLD,None)


def beach(art):
    art.poly([(21,57),(36,55),(54,60),(74,54),(75,66),(64,72),(29,72)],'#e5b177')
    art.line([(20,55),(28,52),(37,54),(44,58),(54,58),(67,52),(75,53)],BLUE,4)
    art.line([(25,61),(41,62),(51,64),(64,60)],CREAM,2)
    art.line([(51,33),(52,55),(56,65)],'#b6885b',3)
    art.poly([(30,41),(38,31),(51,26),(62,29),(73,36),(76,42),(65,39),(55,42),(44,39)],RED)
    art.poly([(41,39),(49,29),(54,28),(56,40),(51,41)],CREAM,None)
    art.sparkle(65,25,4)


def invoice(art):
    art.poly([(26,26),(64,23),(70,30),(68,68),(35,73),(26,67)],'#e9ce9c')
    art.poly([(63,24),(63,32),(69,32)],'#b78060',None)
    for y in (34,41,48,58,63):art.line([(33,y),(45,y-1)],'#9c6d55',2)
    # An embossed pound sign, drawn to match the badge’s pixel width.
    art.line([(43,57),(49,54),(50,43),(53,36),(60,36),(63,39)],'#7c4452',4)
    art.line([(45,47),(59,47)],'#7c4452',3)
    art.line([(44,57),(62,57)],'#7c4452',3)
    art.line([(48,60),(62,60)],'#bf825e',2)


def vase(art):
    art.poly([(38,29),(58,29),(59,37),(55,44),(67,54),(65,63),(59,70),(37,70),(30,64),(29,54),(41,44),(36,38)],'#8eb4ba')
    art.poly([(45,36),(42,44),(35,53),(36,62),(41,66),(51,65),(45,59),(45,52),(49,43)],'#d1ded5',None)
    art.oval((39,27,58,34),'#d8e8e0',INK,1)
    art.line([(39,51),(48,54),(56,53),(62,50)],'#718ca3',2)
    art.sparkle(65,39,8);art.sparkle(26,48,4)


def race(art):
    wheel(art,57,59,16)
    flag(art,31,22,34)
    art.line([(20,46),(29,45),(34,43)],COPPER,3)
    art.sparkle(71,34,4)


def dad_joke(art):
    art.poly([(22,32),(31,24),(58,24),(69,29),(73,39),(69,51),(62,56),(62,64),
              (51,57),(33,57),(23,51),(20,42)],'#f2d7b3')
    for x in (37,55):art.oval((x-7,32,x+7,42),'#a2b7bc',NAVY,2)
    art.line([(43,35),(48,35)],NAVY,2)
    art.d.arc((35,39,56,51),5,170,fill='#a35756',width=3)
    art.line([(41,46),(50,47)],CREAM,2)
    art.sparkle(70,61,5,color=GOLD)


def dance(art):
    paw(art,36,55,'#d893ad','#fbe3d0',.80)
    paw(art,60,44,'#a0c3d3','#fff2d3',.74)
    art.sparkle(29,33,6);art.sparkle(69,61,6);art.sparkle(57,25,3)
    art.line([(21,62),(26,63)],'#b18bce',2)


def friends(art):
    paw(art,34,52,'#efe0ba','#fff6d5',.78)
    paw(art,61,50,'#b77a63','#edab85',.78)
    art.poly([(42,32),(44,29),(48,30),(51,27),(55,29),(55,33),(49,39),(42,34)],'#e28083',None)


def defeated(art):
    crown(art,22,33)
    art.poly([(48,69),(52,59),(55,50),(68,44),(77,40),(77,49),(72,56),(66,61),(60,63),(52,70)],'#f4e2c7')
    art.line([(52,67),(58,58),(71,46)],'#af8a87',2)
    art.sparkle(28,61,4)


def flawless(art):
    art.poly([(28,34),(47,27),(68,34),(67,54),(61,66),(48,73),(35,66),(29,54)],'#a77348')
    art.poly([(33,37),(47,32),(64,38),(62,54),(57,62),(48,68),(38,62),(34,52)],'#d6aa63',CREAM,1)
    art.oval((32,44,42,62),'#ac7962')
    art.oval((56,44,64,60),'#a97a64')
    art.poly([(39,42),(43,37),(55,38),(60,43),(59,57),(54,63),(42,63),(37,57),(37,47)],'#f0d9ae')
    for x in (43,54):art.oval((x-2,48,x+2,52),INK,None)
    art.oval((45,53,52,58),'#674857',INK,1)
    art.line([(43,60),(53,60)],'#a26e68',1)
    art.sparkle(69,53,4)


def good_boy(art):
    art.sprite('jake_toy_wag',(16,24,63,49))
    art.sparkle(68,30,6);art.sparkle(25,35,4);art.sparkle(72,64,3)


def sniffer(art):
    art.poly([(32,37),(41,33),(57,33),(66,38),(67,48),(58,59),(48,64),(37,58),(29,48)],'#a16b41')
    art.poly([(33,39),(43,36),(55,36),(63,40),(61,45),(52,47),(39,46),(34,43)],'#eebc68',None)
    art.oval((35,43,43,49),'#5b3c45',None);art.oval((53,43,61,49),'#5b3c45',None)
    art.line([(46,52),(48,57),(53,53)],'#f3c782',2)
    for x,y in [(33,29),(50,25),(65,29),(73,37),(73,55),(63,66),(49,73),(35,67),(24,56),(23,39)]:
        art.sparkle(x,y,2 if x%2 else 3)


def platinum(art):
    berry(art,48,45,1.15,'#c93558')
    crown(art,28,21)
    art.poly([(39,57),(57,57),(53,63),(53,66),(62,69),(63,74),(33,74),(34,69),(43,66),(43,63)],'#dbbed9')
    art.line([(38,71),(57,71)],CREAM,2)
    paw(art,23,47,'#dac1e2',CREAM,.46);paw(art,73,47,'#bfcfe4',CREAM,.46)
    art.sparkle(69,26,5);art.sparkle(50,77,3)


BADGES = {
    'adventure-begins':adventure,'key-investigator':keys,'all-aboard':transit,'two-wheels-good':motorcycle,
    'barking-mad':microphone,'meet-master-builder':polo,'brick-by-brick':bridge,'no-pain-no-treats':gym,
    'paws-and-applause':theatre,'literally-nobody-asked':mali,'sock-thief':sock,'play-up-pompey':football,
    'eagle-eyes':binoculars,'beach-day':beach,'financial-liability':invoice,'model-citizen':vase,
    'born-to-be-wild':race,'dad-joke-survivor':dad_joke,'strictly-come-barking':dance,'mans-best-friend':friends,
    'get-off-my-strawberry':defeated,'flawless-fur':flawless,'very-good-boy':good_boy,'super-sniffer':sniffer,
    'operation-complete':platinum,
}


def workshop_objects():
    art=Ink((96,64))
    brick(art,10,47,63,'#526f72','#9eae88','#4f5566')
    brick(art,25,38,39,'#b74f55','#f1836d','#8e4151')
    brick(art,30,30,31,'#dc6261','#f7aa7b','#a44554')
    brick(art,40,21,19,'#54805c','#b8b865','#47615e')
    for x,y in [(35,33),(43,34),(52,33),(32,42),(45,42),(61,41)]:art.rect((x,y,x+2,y+2),GOLD)
    art.image.save(ASSETS / 'workshop_model.png',optimize=True)
    art=Ink((96,48))
    brick(art,5,31,26,NAVY,BLUE,'#39465f');brick(art,36,22,20,RED,'#f4a889')
    brick(art,55,30,29,'#bd914d',GOLD,'#8f644f');brick(art,12,15,15,GREEN,'#bac584','#507258')
    art.image.save(ASSETS / 'workshop_pieces.png',optimize=True)
    art=Ink((72,30))
    art.poly([(4,20),(11,4),(35,7),(58,4),(67,20),(39,25),(34,23)],'#e0b68b')
    art.poly([(7,18),(13,5),(35,8),(56,5),(63,17),(38,22),(33,20)],'#f4deb4')
    art.line([(35,8),(35,19)],'#bb866a',1)
    for x,y in [(16,11),(22,14),(44,11),(49,15)]:art.line([(x,y),(x+6,y-1)],'#7fa0ad',2)
    art.image.save(ASSETS / 'workshop_plans.png',optimize=True)


if __name__=='__main__':
    for i,(slug,emblem) in enumerate(BADGES.items()):
        tier='bronze' if i<14 else 'silver' if i<20 else 'gold' if i<24 else 'platinum'
        art=frame(tier)
        emblem(art)
        art.image.save(ASSETS / ('trophy_'+slug+'.png'),optimize=True)
    sealed=frame('silver')
    sealed.poly([(34,44),(34,36),(40,29),(55,29),(62,36),(62,44),(56,46),(56,38),(52,35),
                 (43,35),(40,38),(40,46)],'#af8592')
    sealed.poly([(30,43),(65,43),(66,62),(59,68),(35,68),(30,62)],'#856277',INK,2)
    sealed.oval((44,50,51,57),'#352d42',INK,1);sealed.rect((46,55,49,62),'#352d42')
    sealed.image.save(ASSETS / 'trophy_sealed.png',optimize=True)
    workshop_objects()
