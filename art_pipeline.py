"""Prepare the Milestone 2 sprites from the supplied pixel art.

Run with Pillow when changing sprite source artwork. The browser build consumes
the checked-in PNGs and does not need Pillow. Original assets stay untouched.
"""
from collections import deque
from pathlib import Path
import random
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "assets"
OUT = SOURCE / "polish"
OUT.mkdir(exist_ok=True)
INK = "#322735"


def save(image, name):
    image.save(OUT / (name + ".png"), optimize=True)


def load(name):
    return Image.open(SOURCE / (name + ".png")).convert("RGBA")


def remove_specks(image, minimum):
    """Drop floating remnants from the sheet's chalk marks and nearby cels."""
    alpha = image.getchannel("A")
    w, h = image.size
    pending = {(x, y) for y in range(h) for x in range(w) if alpha.getpixel((x, y))}
    while pending:
        origin = pending.pop()
        queue = deque([origin])
        pixels = [origin]
        while queue:
            x, y = queue.popleft()
            for near in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if near in pending:
                    pending.remove(near)
                    queue.append(near)
                    pixels.append(near)
        if len(pixels) < minimum:
            for position in pixels:
                alpha.putpixel(position, 0)
    image.putalpha(alpha)
    return image


def refine_actor(path):
    """Use the lossless portrait pixels at the original body anchor."""
    parts = path.stem.split("_")
    name = parts[1]
    portrait_name = "Mum" if name == "mum" else name.capitalize()
    result = load(path.stem).resize((88 if parts[0]=="pose" else 68,100),
                                    Image.Resampling.NEAREST)
    portrait = load("portrait_" + name)
    reference = Image.new("RGBA",(64,64))
    draw = ImageDraw.Draw(reference)
    blend = lambda a,b,f: tuple(round(x*(1-f)+y*f) for x,y in zip(a,b))
    for y in range(64):
        draw.line((0,y,63,y),fill=blend((103,139,125),(194,199,157),y/64))
    rng = random.Random(portrait_name)
    for _ in range(55):
        x,y=rng.randrange(64),rng.randrange(64)
        draw.rectangle((x,y,x+1,y+1),fill=blend((135,166,139),(222,212,167),rng.random()))
    for y in range(49):
        for x in range(64):
            if portrait.getpixel((x,y)) == reference.getpixel((x,y)):
                portrait.putpixel((x,y),(0,0,0,0))
    head=portrait.crop((9,0,55,49)).resize((46,48),Image.Resampling.NEAREST)
    shift=10 if parts[0]=="pose" else 0
    # Clear the old crop while leaving the neck, shoulders and signature props.
    result.paste((0,0,0,0),(shift,0,shift+68,41))
    result.alpha_composite(head,(shift+12,0))
    pixels=result.load()
    for y in range(51,94):
        for x in range(shift+8,shift+57):
            red,green,blue,alpha=pixels[x,y]
            if not alpha:
                continue
            ahead=pixels[x,y-1]
            if ahead[3] and (red,green,blue)==ahead[:3]:
                amount = 14 if (x+2*y)%31 in (0,1) else -10 if (x+3*y)%53==0 else 0
                if amount:
                    pixels[x,y]=(min(255,max(0,red+amount)),
                                 min(255,max(0,green+amount)),
                                 min(255,max(0,blue+amount)),255)
    return result


def sprite(name, size, paint):
    image = Image.new("RGBA", size)
    paint(ImageDraw.Draw(image))
    save(image, "set_" + name)


def quilt(d, tones):
    dark, mid, light, seam = tones
    d.polygon([(0,16),(4,8),(19,5),(35,5),(45,2),(74,3),(90,8),(95,15),
               (92,27),(72,32),(20,32),(4,27)], fill=INK)
    d.polygon([(3,16),(8,10),(25,7),(38,9),(49,5),(73,5),(86,9),(92,15),
               (87,25),(66,28),(21,29),(7,25)], fill=dark)
    d.polygon([(6,14),(15,10),(27,9),(39,11),(54,7),(76,8),(86,11),(90,15),
               (79,20),(62,20),(49,24),(23,22),(11,24)], fill=mid)
    d.line([(12,15),(25,12),(40,15),(52,11),(72,11),(84,14)], fill=light, width=2)
    d.line([(7,23),(23,24),(47,25),(63,23),(78,24),(89,19)], fill=seam)
    for i in range(14,87,9):
        d.line([(i,17-(i%4)),(i+3,19)],fill=light)


def crate(d, taped=False):
    d.polygon([(1,7),(12,1),(89,1),(98,8),(98,62),(90,67),(2,67)], fill=INK)
    d.polygon([(3,8),(15,3),(88,3),(96,9),(88,14),(3,14)], fill="#d8af72")
    d.rectangle((4,14,95,62),fill="#a8734c" if taped else "#885438")
    d.rectangle((5,16,87,61),fill="#c09464" if taped else "#ad764d")
    for j in range(16):
        x, y = 9+(j*31)%73, 15+(j*19)%46
        d.line((x,y,min(86,x+5+(j%5)*3),y),fill="#d2a575" if j%2 else "#9b6a49")
    if taped:
        d.rectangle((43,2,55,40),fill="#d9c49f")
        d.line((44,3,44,37), fill="#f0d4a0")
        d.rectangle((62,35,81,47),fill="#e4d6b0")
        d.line((65,39,78,39),fill="#806452")
        d.line((65,43,74,43),fill="#92765f")
    else:
        d.line((9,55,83,19),fill="#744c37",width=9)
        d.line((9,52,83,16),fill="#c28f59",width=5)
        for y in (18,57):
            d.rectangle((8,y,11,y+3),fill="#473943")
            d.rectangle((81,y,84,y+3),fill="#473943")
    d.rectangle((6,62,94,65),fill="#654139")


def roadcase(d):
    d.rounded_rectangle((0,4,99,58),3,fill=INK)
    d.rectangle((3,7,96,53),fill="#353642",outline="#a49aa0",width=2)
    d.rectangle((8,12,91,48),fill="#484251",outline="#272331",width=2)
    d.line((6,21,93,21),fill="#aaa0a7",width=2)
    for x in (5,85):
        for y in (7,45):
            d.rectangle((x,y,x+9,y+7),fill="#928690")
            d.point((x+4,y+3),fill="#ded4cc")
    for x in (24,68):
        d.rectangle((x,17,x+7,24),fill=INK)
        d.line((x+2,18,x+6,18),fill="#e7c388")
    d.rounded_rectangle((39,33,60,39),1,fill="#221e2e",outline="#736779")
    d.rectangle((12,54,23,58),fill="#211c28")
    d.rectangle((76,54,87,58),fill="#211c28")


def bench(d, gym=False):
    dark, mid, light = ("#503849","#854157","#b36871") if gym else ("#604130","#a87649","#cc9b61")
    d.polygon([(0,13),(12,5),(95,5),(103,10),(103,17),(94,24),(0,24)],fill=INK)
    d.polygon([(2,13),(13,7),(95,7),(100,11),(92,16),(2,17)],fill=light)
    d.polygon([(2,18),(92,17),(100,12),(100,16),(92,22),(2,22)],fill=mid)
    for x in (14,82):
        d.polygon([(x,22),(x+11,22),(x+8,42),(x-3,42)],fill=INK)
        d.line((x+4,24,x+1,38),fill=dark,width=3)
    d.line((18,32,87,32),fill=dark,width=4)
    d.line((24,10,83,10),fill=mid)


def log(d):
    d.rounded_rectangle((1,6,98,38),9,fill=INK)
    d.rounded_rectangle((3,8,96,35),8,fill="#79513c")
    d.polygon([(5,15),(22,7),(68,5),(88,9),(83,15),(50,15),(31,13),(9,20)],fill="#a07248")
    for i in range(10):
        x,y=7+i*7,14+(i*7)%17
        d.line((x,y,x+16,y-1),fill="#503a32" if i%2 else "#af7c4d",width=2)
    d.ellipse((79,9,96,35),fill="#b98958",outline="#593e36",width=2)
    d.ellipse((83,14,93,29),outline="#906043",width=2)
    d.line((89,17,88,25),fill="#78523c")
    for x in range(12,65,5):
        y=9+(x*3)%7
        d.rectangle((x,y,x+5,y+2),fill="#718052" if x%2 else "#8b9556")


def tyres(d):
    for k in range(3):
        y=30-k*10
        d.ellipse((3,y,71,y+15),fill=INK)
        d.ellipse((4,y-4,70,y+11),fill="#46444b",outline="#272433",width=2)
        d.ellipse((10,y-4,63,y+6),fill="#6a666f")
        d.ellipse((21,y-3,54,y+3),fill="#242331")
        for x in range(8,64,7):
            d.line((x,y+4,x+2,y+8),fill="#252630")


def cone(d):
    d.polygon([(2,48),(10,40),(21,40),(29,1),(42,1),(52,40),(62,40),(68,48),
               (64,53),(3,53)],fill=INK)
    d.polygon([(23,43),(30,3),(40,3),(51,43)],fill="#bd583a")
    d.polygon([(24,40),(31,5),(34,5),(35,42)],fill="#ef8a48")
    d.polygon([(26,25),(28,16),(43,16),(45,25)],fill="#fff0bb")
    d.polygon([(24,37),(25,31),(47,31),(48,37)],fill="#e8c590")
    d.polygon([(7,47),(13,43),(58,43),(64,47),(59,50),(8,50)],fill="#6d5054")


def pool(d):
    d.polygon([(0,10),(15,5),(57,3),(88,7),(99,14),(86,21),(50,23),(9,19)],fill="#53483e")
    d.polygon([(3,11),(17,7),(60,5),(86,9),(96,14),(83,19),(44,21),(10,17)],fill="#689294")
    for x,y,w in [(14,11,9),(28,9,19),(59,12,19),(71,17,17),(32,17,9)]:
        d.line((x,y,x+w,y),fill="#b2c9ad")
        d.line((x+3,y+3,x+w-3,y+3),fill="#8ab0aa")


def bookstack(d):
    for i, color in enumerate(("#704e54","#537979","#b8794e","#68718d")):
        x=2+(i*7)%16
        y=40-i*11
        d.polygon([(x,y+3),(x+8,y),(90-x,y),(98-x,y+4),(97-x,y+13),(x,y+13)],fill=INK)
        d.rectangle((x+2,y+4,95-x,y+10),fill=color)
        d.rectangle((x+17,y+5,91-x,y+9),fill="#e2ca9d")
        d.line((x+20,y+7,88-x,y+7),fill="#bf9e78")


def plant(d):
    d.polygon([(12,45),(44,45),(38,66),(19,66)],fill=INK)
    d.polygon([(14,46),(42,46),(36,64),(21,64)],fill="#a86b53")
    d.rectangle((12,44,44,49),fill="#d4996e")
    d.line((26,46,27,11),fill="#647c4a",width=3)
    for x,y,size,color in [(8,13,19,"#799b58"),(28,5,20,"#95a660"),(31,23,22,"#4c7354"),
                           (3,27,22,"#5d8756"),(22,0,13,"#a8ad66")]:
        d.polygon([(x,y+size//2),(x+size//3,y),(x+size,y+2),(x+size-3,y+size//2),
                   (x+size//2,y+size//2+3)],fill=color)
        d.line((x+3,y+size//2,x+size-4,y+4),fill="#c5bd77")


def gull(d, wing):
    # Three hand-drawn frames share the same neck, beak and root.
    wings = [
        [(6,18),(7,4),(11,1),(15,11),(23,18),(18,23)],
        [(3,14),(16,10),(26,15),(21,22),(12,24),(4,21)],
        [(10,21),(26,17),(27,26),(17,33),(14,31),(17,25),(8,29)],
    ]
    d.polygon([(1,19),(13,16),(30,15),(33,9),(40,6),(46,8),(49,12),
               (55,15),(50,19),(45,20),(40,24),(24,27),(11,25)],fill=INK)
    d.polygon([(3,19),(17,18),(29,17),(33,12),(36,8),(42,8),(47,11),(46,16),
               (42,20),(39,23),(23,25),(11,23)],fill="#fff2d8")
    d.polygon([(4,20),(18,20),(25,23),(40,21),(38,24),(22,26),(11,24)],fill="#b5a5a5")
    d.polygon(wings[wing],fill="#9fa7b1",outline=INK)
    if wing == 0:
        d.line((9,5,13,14,19,18),fill="#f4e2d5",width=2)
        d.line((11,4,17,13),fill="#c7c0c6")
    elif wing == 1:
        d.line((5,15,16,12,22,15),fill="#e8dfd8",width=2)
        d.line((6,20,17,19),fill="#6c7084")
    else:
        d.line((14,22,23,20,20,26),fill="#e8dfd8",width=2)
    d.polygon([(46,12),(53,13),(54,15),(48,17),(45,16)],fill="#dca54b")
    d.point((41,11),fill="#312a38")
    d.point((42,10),fill="#fff7d8")
    if wing == 1:
        d.line((23,25,25,29,29,29),fill="#9c6849",width=2)
        d.line((30,24,32,28,35,28),fill="#c1814b")


def lexus(d):
    # Original side-profile redraw of the established early IS250 silhouette.
    d.polygon([(0,36),(4,26),(25,23),(42,9),(62,4),(100,4),(117,11),
               (132,22),(150,27),(159,33),(159,49),(147,52),(10,52),(0,47)],fill=INK)
    d.polygon([(3,36),(7,28),(26,25),(47,11),(63,7),(98,7),(116,13),(130,24),
               (149,29),(156,34),(156,47),(144,50),(13,50),(3,46)],fill="#56606c")
    d.polygon([(35,26),(52,13),(65,9),(97,9),(113,15),(124,25)],fill="#282e3b")
    d.polygon([(42,23),(54,15),(65,11),(79,11),(77,24)],fill="#8993a0")
    d.polygon([(82,11),(96,11),(110,16),(119,24),(81,24)],fill="#6c7b8b")
    d.line((4,36,153,37),fill="#7b8491",width=2)
    d.line((1,45,154,45),fill="#383b48",width=3)
    for x in (28,129):
        d.ellipse((x-14,34,x+14,59),fill="#242431",outline="#151824",width=2)
        d.ellipse((x-8,39,x+8,54),fill="#84848c",outline="#454552",width=2)
        d.line((x-4,43,x+4,51),fill="#494a58")
        d.line((x+4,43,x-4,51),fill="#b4b0a9")
    d.polygon([(147,29),(157,34),(149,36),(140,33)],fill="#f1dda8")
    d.rectangle((5,29,15,33),fill="#b95a57")
    d.line((77,26,75,43),fill="#3f4555")
    d.line((119,25,116,39),fill="#3a4351")


def tree(d, light):
    seed=473 if light else 680
    rng=random.Random(seed)
    bush=[(39,46,31),(72,29,30),(102,44,32),(70,58,41),(116,61,23),(27,71,25)]
    d.polygon([(64,141),(69,88),(48,66),(55,58),(76,76),(89,52),
               (96,54),(88,89),(90,127),(101,137)],fill="#59473c")
    d.polygon([(73,134),(76,81),(82,67),(79,104),(84,131)],fill="#92694c")
    for x,y,r in bush:
        d.ellipse((x-r,y-r,x+r,y+r),fill="#394e4f")
    shades=("#385852","#46664f","#5b7e4c","#789458","#9fa35a","#bec26b")
    for i in range(650):
        x,y,r=rng.choice(bush)
        dx,dy=rng.randrange(-r,r),rng.randrange(-r,r)
        if dx*dx+dy*dy>r*r*.93:
            continue
        px,py=x+dx,y+dy
        shade=max(0,min(5,2-(dy//12)+rng.randrange(-1,2)-(0 if light else 1)))
        width,height=rng.randint(2,10),rng.randint(1,6)
        d.polygon([(px,py),(px+width-1,py-1),(px+width,py+height-1),
                   (px+2,py+height),(px-2,py+height-1)],fill=shades[shade])


def grasses(d):
    rng=random.Random(55)
    for _ in range(460):
        x,y=rng.randrange(160),rng.randrange(24,47)
        width=rng.randrange(1,5)
        d.line((x,y,x+width,y-rng.randrange(2,8)),
               fill=rng.choice(["#4b6848","#627b48","#8c9a54","#abac59","#507758"]))
    for x,y in [(9,28),(37,38),(68,24),(89,36),(123,27),(138,32)]:
        d.rectangle((x,y,x+2,y+1),fill="#efcc7c")
        d.point((x+1,y-1),fill="#fff2ba")


for path in sorted(SOURCE.glob("npc_*.png")) + sorted(SOURCE.glob("pose_*.png")):
    save(refine_actor(path), path.stem)
for path in SOURCE.glob("gull_king_*.png"):
    image = remove_specks(load(path.stem), 110)
    save(image.crop(image.getchannel("A").getbbox()), path.stem)
for name in ("idle0","idle1","run0","run1","run2","run3","jump0","jump1","jump2",
             "land","bark","sit","sniff","sleep","toy","ralph_idle0","ralph_run0",
             "ralph_run1","ralph_run2","ralph_run3"):
    image = remove_specks(load(name), 7)
    save(image, name)

# Blank the decorative number-plate patches on the van.
van = load("prop_transit")
ImageDraw.Draw(van).rectangle((7,85,25,91),fill="#44404b")
save(van, "prop_transit")
save(Image.open(ROOT / "design/title_art_candidate.png").convert("RGBA"), "title_scene")
sprite("pillow",(96,34),lambda d:quilt(d,("#675270","#ad89a3","#d4b2bd","#826c91")))
sprite("cushion",(96,34),lambda d:quilt(d,("#71534c","#ae8064","#deb287","#987460")))
sprite("mattress",(96,34),lambda d:quilt(d,("#594853","#9f7772","#d2a898","#826268")))
sprite("crate",(100,68),crate)
sprite("carton",(100,68),lambda d:crate(d,True))
sprite("roadcase",(100,60),roadcase)
sprite("gym_bench",(104,44),lambda d:bench(d,True))
sprite("bench",(104,44),bench)
sprite("log",(100,40),log)
sprite("tyres",(75,47),tyres)
sprite("cone",(70,55),cone)
sprite("pool",(100,24),pool)
sprite("books",(100,56),bookstack)
sprite("plant",(56,68),plant)
sprite("lexus",(160,60),lexus)
for wing in range(3):
    sprite("gull_" + str(wing),(56,35),lambda d:gull(d,wing))

sprite("tree_sun",(146,143),lambda d:tree(d,True))
sprite("tree_shade",(146,143),lambda d:tree(d,False))
sprite("grasses",(160,48),grasses)


def mirror_jake():
    """The flex gag keeps Jake's drawn head, ears and exact palette."""
    image=Image.new("RGBA",(64,58))
    d=ImageDraw.Draw(image)
    d.polygon([(2,41),(9,31),(18,31),(23,26),(41,26),(46,31),(55,31),
               (62,42),(60,51),(49,55),(42,52),(22,54),(15,55),(5,51)],fill=INK)
    d.polygon([(5,42),(10,34),(18,33),(23,28),(41,28),(46,33),(54,33),
               (59,42),(58,48),(48,52),(42,48),(22,50),(15,51),(8,48)],fill="#b89c91")
    for x in (11,44):
        d.polygon([(x-3,41),(x,36),(x+6,36),(x+9,42),(x+5,46),(x,45)],fill="#e4ccae")
        d.line((x,37,x+5,37),fill="#fff0d1",width=2)
    d.polygon([(21,33),(31,35),(32,42),(25,43),(20,39)],fill="#f2ddc0")
    d.polygon([(35,35),(43,33),(44,39),(40,43),(34,42)],fill="#e6ccb1")
    d.line((24,47,39,47),fill="#896b6d",width=2)
    sprite=load("sit")
    # The upper-right crop contains the approved face and tan ears.
    head=sprite.crop((10,0,sprite.width,min(21,sprite.height)))
    head=head.resize((head.width+7,head.height+6),Image.Resampling.NEAREST)
    image.alpha_composite(head,((64-head.width)//2,6))
    save(image,"set_mirror_jake")


mirror_jake()
