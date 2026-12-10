"""Original pixel portraits and sprites, based on user-provided descriptions and photos.
No source photos included in the public build. All art drawn on a fixed pixel grid.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import random,math,colorsys,re
R=Path(__file__).parent; A=R/'assets'; A.mkdir(exist_ok=True)
# skin base, hair, clothes, hair style, face feature, outfit
CAST={
'Sandie':('#efc3a9','#a47b53','#74394b','long','smile','top'),
'Adrian':('#ad7958','#302a29','#435974','short','glasses','suit'),
'Josh':('#e5b89c','#373a40','#353941','helmet','neutral','biker'),
'Brendan':('#e6b599','#75583f','#65756a','fringe','neutral','headphones'),
'Dave':('#f0c2a6','#9d784f','#6da8c1','spiky','smile','palm'),
'George':('#edc3a7','#b58b54','#343d58','fringe','smile','stage'),
'Dev':('#dba77b','#694535','#c79066','wavy','smile','muscle'),
'Mali':('#a56c52','#302630','#39333b','braids','flat','top'),
'Paul':('#e1b398','#a3a59e','#4778a5','short','stubble','tools'),
'Emma':('#e9bda2','#907855','#5e9265','shoulder','smile','floral'),
'Grandma':('#eabca8','#d5b982','#e4518c','bob','olderglasses','top'),
'Katie':('#edc1a3','#a58a60','#498d9a','shoulder','smile','floral'),
'Mum':('#a16a4a','#29242b','#b35d50','twists','smile','print'),
'Adam':('#ae7959','#34292b','#285ea0','short','stubble','football'),
'Louisa':('#efc2aa','#4d3935','#d0d0c5','long','smile','coat'),
'Amaya':('#bd896a','#644634','#419b5f','curls','smile','child'),
'Franklin':('#cb9577','#6c4b36','#2863a3','curls','smile','football'),
'Bob':('#dfb095','#a19b91','#2f68b4','short','older','football'),
}
def rgb(s):return tuple(int(s[i:i+2],16) for i in (1,3,5)) if isinstance(s,str) else s[:3]
def shade(c,d):return tuple(max(0,min(255,x+d)) for x in rgb(c))
def mix(a,b,f):return tuple(round(x*(1-f)+y*f) for x,y in zip(rgb(a),rgb(b)))
ink=(60,43,50)
def portrait(name, data):
 skin,hair,shirt,style,feat,outfit=data; sk=rgb(skin); ha=rgb(hair); sh=rgb(shirt); rng=random.Random(name)
 im=Image.new('RGBA',(64,64)); d=ImageDraw.Draw(im)
 def p(points,c):d.polygon(points,fill=c)
 def r(box,c):d.rectangle(box,fill=c)
 # warm colour-block landscape-like dialogue frame behind figure
 for y in range(64):r((0,y,63,y),mix((103,139,125),(194,199,157),y/64))
 for i in range(55):
  x=rng.randrange(64);y=rng.randrange(64);r((x,y,x+1,y+1),mix((135,166,139),(222,212,167),rng.random()))
 # bust, neck
 p([(4,64),(6,52),(12,47),(24,43),(40,43),(52,47),(59,54),(60,64)],ink)
 p([(7,63),(9,53),(17,48),(26,44),(38,44),(49,48),(55,54),(57,63)],sh)
 p([(7,63),(9,53),(16,49),(20,49),(18,63)],shade(sh,-30));p([(45,49),(51,50),(55,54),(57,63),(52,63)],shade(sh,-28))
 p([(24,36),(24,47),(31,52),(40,46),(40,37)],ink);p([(26,35),(26,46),(32,49),(38,45),(38,35)],shade(sk,-12));r((27,40,36,43),shade(sk,-24));r((29,44,36,46),shade(sk,9))
 # long hair silhouette
 if style in ('long','braids','shoulder','bob'):
  low=61 if style in ('long','braids') else 49 if style=='shoulder' else 41
  p([(12,18),(15,9),(21,5),(37,4),(46,9),(51,19),(52,low-4),(47,low),(41,low-2),(39,41),(22,40),(23,low-1),(14,low),(10,low-6)],ink)
  p([(13,19),(17,10),(23,6),(40,6),(47,12),(49,19),(50,low-5),(46,low-2),(42,low-4),(40,38),(23,38),(21,low-3),(15,low-2),(12,low-6)],ha)
  for x in [15,18,21,43,46,48]:
   p([(x,16),(x+1,23),(x,low-5),(x+2,low-4),(x+3,22)],shade(ha,16 if x%2 else -13))
 # face silhouette, ears
 p([(20,12),(27,8),(38,9),(45,14),(47,23),(48,30),(45,38),(40,44),(34,47),(29,47),(23,44),(18,38),(16,29),(16,19)],ink)
 p([(21,13),(27,10),(38,11),(43,15),(45,23),(46,30),(43,37),(39,42),(34,45),(29,45),(24,42),(20,37),(18,29),(18,19)],sk)
 p([(19,20),(22,15),(28,12),(27,19),(23,23),(22,30),(24,38),(28,42),(33,45),(28,44),(23,41),(20,35),(18,28)],shade(sk,-22))
 p([(34,14),(39,15),(43,20),(43,27),(40,28),(40,21),(36,20)],shade(sk,13))
 p([(20,29),(24,32),(26,36),(22,35),(20,33)],shade(sk,-10));p([(37,34),(42,31),(43,35),(38,37)],mix(sk,(207,110,106),.22))
 p([(16,24),(13,25),(13,31),(17,34),(19,31),(17,25)],ink);r((14,26,17,30),shade(sk,-12));p([(46,24),(49,25),(49,31),(46,34),(44,31)],ink);r((46,26,48,30),sk)
 # hair front, haircut-specific
 if style=='helmet':
  p([(12,29),(12,15),(17,7),(26,3),(39,3),(48,7),(53,15),(53,31),(49,37),(43,39),(38,35),(21,35),(15,31)],ink)
  p([(14,27),(14,15),(19,8),(27,5),(39,5),(47,9),(51,15),(51,31),(47,35),(41,36),(40,29),(20,29)],ha)
  p([(17,14),(22,8),(31,7),(26,12),(19,17)],shade(ha,26));p([(17,18),(49,18),(49,29),(42,32),(19,30)],(99,134,147));p([(19,20),(46,20),(44,22),(19,24)],(176,205,206));p([(34,21),(46,21),(46,28),(40,30),(34,28)],(76,103,123));r((15,32,22,34),shade(ha,15));r((43,34,49,35),shade(ha,-15))
 else:
  if style in ('short','twists','curls','spiky','fringe','wavy'):
   if style=='short':top=[(16,21),(15,12),(19,8),(25,5),(38,5),(45,9),(48,14),(47,23),(43,18),(41,14),(25,14),(19,20)]
   elif style=='spiky':top=[(15,22),(14,12),(19,9),(20,4),(25,8),(28,2),(31,7),(37,3),(39,9),(46,7),(45,13),(49,16),(47,24),(42,16),(33,13),(25,16),(19,20)]
   elif style=='fringe':top=[(15,22),(14,14),(18,8),(25,5),(37,4),(46,9),(50,17),(46,25),(42,21),(39,17),(34,22),(29,16),(24,20),(20,15),(18,24)]
   elif style=='wavy':top=[(15,23),(13,14),(17,8),(22,8),(24,3),(33,5),(39,2),(44,8),(49,11),(50,19),(46,24),(42,18),(36,15),(32,20),(26,16),(22,20),(18,25)]
   else:top=[(14,23),(13,15),(16,10),(19,5),(25,4),(31,1),(37,4),(44,5),(49,10),(51,17),(48,24),(42,19),(38,17),(30,19),(24,16),(19,21)]
   p(top,ink);p([(x+(1 if x<32 else -1),y+1) for x,y in top],ha)
   for i in range(22):
    x=rng.randint(18,45);y=rng.randint(7,13);r((x,y,x+1,y+1),shade(ha,rng.choice([-11,10,22])))
   if style in ('curls','twists','wavy'):
    for x,y in [(17,12),(21,8),(27,6),(33,8),(39,7),(45,11),(25,13),(36,12)]:
     d.ellipse((x-3,y-3,x+3,y+3),fill=shade(ha,-10),outline=shade(ha,20));r((x-1,y-2,x+1,y-1),shade(ha,30 if style!='twists' else 20))
   if style=='twists':
    for x,y in [(16,16),(20,8),(26,5),(36,8),(43,10),(46,17)]:p([(x,y),(x+2,y+1),(x+4,y+10),(x+2,y+12),(x,y+7)],(141,63,58))
    d.ellipse((10,31,17,40),outline=(239,217,185),width=2);d.ellipse((46,31,53,40),outline=(239,217,185),width=2)
  else:
   p([(14,24),(14,14),(18,8),(25,5),(36,4),(46,9),(50,16),(50,25),(44,17),(37,12),(29,16),(25,21),(21,20),(18,29)],ink)
   p([(16,23),(16,14),(20,9),(26,7),(36,6),(45,11),(48,16),(48,23),(43,16),(37,11),(29,15),(24,20),(20,19),(18,25)],ha)
   for x in range(18,45,4):p([(x,11),(x+3,8),(x+4,9),(x+1,15)],shade(ha,17))
   if style=='braids':
    for x in [13,17,21,43,47,50]:
     for y in range(20,56,4):p([(x,y),(x+3,y+1),(x+2,y+4),(x,y+3)],shade(ha,19));r((x,y+3,x+1,y+4),shade(ha,-11))
  # brows, eyes, nose, mouth
  brow=shade(ha,-12);r((22,23,27,24),brow);r((36,23,41,24),brow)
  if feat=='flat':r((22,24,27,24),brow);r((36,24,41,24),brow)
  for x in [22,36]:
   r((x,26,x+5,29),ink);r((x+1,27,x+4,29),(241,230,210));r((x+2,26,x+4,29),shade(ha,-25));r((x+2,26,x+2,26),(255,247,224));r((x,30,x+4,30),shade(sk,-9))
  p([(31,27),(30,32),(29,33),(32,34),(35,33),(33,32)],shade(sk,-24));r((32,30,33,32),shade(sk,18))
  mouth=mix(sk,(110,48,54),.62)
  if feat=='smile' or feat=='olderglasses':p([(25,36),(28,37),(36,37),(40,35),(38,40),(33,42),(29,40)],mouth);r((28,37,37,38),(247,222,203));r((30,40,34,40),mix(sk,(201,97,97),.5))
  else:r((28,37,36,38),mouth);r((31,39,34,39),shade(sk,10))
  if feat in ('stubble','older'):
   for x,y in [(22,34),(24,37),(26,41),(29,42),(32,42),(35,41),(38,39),(40,35),(36,35),(28,35)]:r((x,y,x+1,y+1),mix(sk,ha,.5))
  if feat in ('older','olderglasses','stubble') and name!='Adam':
   r((21,31,24,31),shade(sk,-27));r((39,31,42,31),shade(sk,-27));r((25,19,38,19),shade(sk,-12));r((24,40,26,40),shade(sk,-18));r((37,40,40,40),shade(sk,-18))
  if 'glasses' in feat:
   rim=(48,39,47);d.rounded_rectangle((19,24,29,32),radius=2,outline=rim,width=2);d.rounded_rectangle((34,24,44,32),radius=2,outline=rim,width=2);r((30,26,33,27),rim);r((20,25,22,25),(191,205,200));r((35,25,37,25),(191,205,200))
 # outfit details
 if outfit=='suit':
  p([(24,46),(31,53),(38,46),(42,48),(36,64),(27,64),(21,49)],(239,233,218));p([(30,50),(33,50),(35,54),(33,56),(36,63),(30,63),(28,58),(31,55)],(128,48,61));p([(17,49),(24,46),(27,54),(25,57),(29,64),(21,64)],shade(sh,-20));p([(47,49),(40,46),(37,54),(39,57),(35,64),(43,64)],shade(sh,-20));r((43,57,49,58),shade(sh,22))
 elif outfit in ('football','stage','coat','biker','tools','headphones'):
  r((26,48,38,50),shade(sh,-25));r((28,48,36,49),shade(sh,18))
  if outfit=='football':
   for x in [10,13,49,52]:r((x,52,x,59),(237,238,224));r((43,53,48,58),(236,228,200));r((23,57,41,58),(222,223,210))
  if outfit=='stage':p([(26,48),(31,53),(38,48),(39,64),(25,64)],(238,232,217));r((22,55,23,63),shade(sh,-25));r((40,55,41,63),shade(sh,-25))
  if outfit=='coat':p([(20,49),(28,51),(31,64),(20,64)],shade(sh,18));p([(43,49),(36,51),(33,64),(44,64)],shade(sh,18));r((31,54,33,63),shade(sh,-38))
  if outfit=='tools':r((42,55,49,61),shade(sh,-30));r((46,51,47,58),(220,215,193));r((45,51,48,52),(166,178,178))
  if outfit=='biker':p([(20,49),(25,52),(23,64),(16,64)],shade(sh,-20));r((30,52,33,63),shade(sh,20))
  if outfit=='headphones':d.arc((11,4,53,41),180,360,fill=(46,42,54),width=3);r((12,20,17,34),(39,38,48));r((47,20,52,34),(39,38,48));r((13,22,15,31),(102,115,119));r((48,22,50,31),(102,115,119));r((22,49,28,53),(57,51,56));r((36,49,42,53),(57,51,56))
 elif outfit=='muscle':
  p([(8,62),(11,52),(18,47),(24,46),(28,50),(31,52),(34,51),(38,46),(46,48),(53,54),(56,63)],sk);p([(13,55),(23,53),(29,55),(29,59),(22,60),(16,58)],shade(sk,-22));p([(35,55),(43,53),(51,56),(48,59),(41,60),(35,59)],shade(sk,-22));r((31,54,33,63),shade(sk,-27));r((17,51,23,52),shade(sk,30));r((42,51,48,52),shade(sk,30));r((24,62,29,63),shade(sk,14));r((35,62,40,63),shade(sk,14))
 elif outfit in ('palm','floral','print'):
  for x,y in [(13,54),(19,60),(45,53),(49,60),(32,56),(38,62)]:
   r((x,y,x+1,y+1),shade(sh,85));r((x-1,y+1,x+2,y+1),shade(sh,55));r((x,y+2,x,y+3),shade(sh,35))
 return im
for name,data in CAST.items():
 im=portrait(name,data); slug=name.lower(); im.save(A/f'portrait_{slug}.png')
 # full-body NPC sprite: a compact head, torso, arms, hands, legs and feet.
 skin,hair,shirt,style,feat,outfit=data; sk=rgb(skin); sh=rgb(shirt); full=Image.new('RGBA',(34,50));d=ImageDraw.Draw(full)
 # head extracted from hand-drawn portrait, remove green background by recreating transparency based on polygon.
 mask=Image.new('L',(64,64));m=ImageDraw.Draw(mask)
 if style=='helmet':m.polygon([(11,15),(16,5),(25,1),(41,1),(50,6),(54,16),(54,31),(48,39),(16,39),(11,30)],fill=255)
 elif style in ('long','shoulder','bob','braids'):m.polygon([(10,15),(16,6),(24,3),(39,3),(48,9),(53,19),(53,48 if style!='bob' else 43),(11,48 if style!='bob' else 43)],fill=255)
 else:m.polygon([(12,15),(17,4),(28,0),(38,1),(49,7),(52,16),(51,31),(43,42),(34,47),(24,45),(15,35),(12,29)],fill=255)
 head=im.copy();head.putalpha(mask);head=head.crop((9,0,55,49)).resize((23,24),Image.Resampling.NEAREST)
 # foot shadow & trouser outlines
 d.polygon([(9,32),(25,32),(26,45),(25,48),(19,48),(17,39),(15,48),(8,48),(7,44)],fill=ink)
 pants=(61,69,82) if outfit!='biker' else (43,46,52)
 d.rectangle((9,34,15,45),fill=pants);d.rectangle((19,34,24,45),fill=shade(pants,-6));d.rectangle((9,35,10,44),fill=shade(pants,18));d.rectangle((8,46,15,48),fill=(39,36,43));d.rectangle((19,46,26,48),fill=(39,36,43))
 if outfit=='muscle':sh=sk
 d.polygon([(6,24),(11,21),(23,21),(28,24),(30,33),(27,38),(23,36),(24,32),(24,37),(10,37),(10,31),(8,38),(4,36),(4,28)],fill=ink)
 d.polygon([(7,25),(12,23),(22,23),(27,25),(28,33),(26,35),(24,32),(23,36),(11,36),(10,31),(7,35),(6,32)],fill=sh)
 d.rectangle((7,26,8,31),fill=shade(sh,18));d.rectangle((24,26,25,31),fill=shade(sh,-20));d.rectangle((5,34,8,36),fill=sk);d.rectangle((26,34,29,36),fill=sk)
 if outfit=='suit':d.polygon([(13,23),(20,23),(20,33),(14,33)],fill=(234,227,211));d.polygon([(16,24),(18,24),(19,31),(17,34),(15,31)],fill=(128,49,62));d.rectangle((12,33,22,35),fill=shade(sh,-20))
 if outfit=='muscle':d.rectangle((11,26,15,27),fill=shade(sk,-17));d.rectangle((19,26,23,27),fill=shade(sk,-17));d.line((17,28,17,35),fill=shade(sk,-23));d.line((14,31,20,31),fill=shade(sk,-18));d.line((14,34,20,34),fill=shade(sk,-18));d.rectangle((28,32,32,35),fill=(224,126,69))
 if outfit=='football':d.rectangle((20,25,22,27),fill=(244,232,206));d.rectangle((12,30,22,31),fill=(221,228,221))
 if outfit=='palm':
  for x,y in [(12,26),(21,27),(15,31)]:d.rectangle((x,y,x+1,y+1),fill=(223,234,220))
 if outfit=='tools':d.rectangle((10,34,24,35),fill=(164,111,54));d.rectangle((22,32,23,38),fill=(192,194,181))
 full.alpha_composite(head,(6,0));full.save(A/f'npc_{slug}.png')
# Ralph distinct brown dog, derive silhouette from approved original character artwork, with a darker muzzle and ears.
for n in ['idle0','run0','run1','run2','run3']:
 im=Image.open(A/(n+'.png')).convert('RGBA'); px=im.load()
 for y in range(im.height):
  for x in range(im.width):
   r,g,b,a=px[x,y]
   if a and r>85 and r>=g*.97 and r>b*1.03:
    L=(r*.3+g*.55+b*.15)/255;px[x,y]=(int(38+L*99),int(25+L*69),int(23+L*48),a)
 im=im.resize((im.width+3,im.height),Image.Resampling.NEAREST);im.save(A/f'ralph_{n}.png')
# Preview gallery, no source photos.
prev=Image.new('RGB',(5*160,4*180),(236,223,199));d=ImageDraw.Draw(prev)
names=['Jake']+list(CAST)+['Ralph']
for i,n in enumerate(names):
 x=(i%5)*160;y=(i//5)*180
 if n=='Jake':im=Image.open(A/'jake_portrait.png').convert('RGBA').resize((112,112),Image.Resampling.NEAREST)
 elif n=='Ralph':im=Image.open(A/'ralph_idle0.png').convert('RGBA').resize((105,84),Image.Resampling.NEAREST)
 else:im=Image.open(A/f'portrait_{n.lower()}.png').resize((112,112),Image.Resampling.NEAREST)
 prev.paste(im,(x+(160-im.width)//2,y+10),im);d.text((x+15,y+130),n,fill=(59,43,43));
prev.save(R/'design/cast_v2.png')
