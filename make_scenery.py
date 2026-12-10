from PIL import Image,ImageDraw
from pathlib import Path
import random,math
A=Path(__file__).parent/'assets';W,H,F=720,270,226

def rgb(c):return tuple(int(c[i:i+2],16) for i in (1,3,5)) if isinstance(c,str) else c[:3]
def sh(c,d):return tuple(max(0,min(255,v+d)) for v in rgb(c))
def mix(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(rgb(a),rgb(b)))

def build(theme):
 rng=random.Random(theme);im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
 def r(x,y,w,h,c):
  if w>0 and h>0:d.rectangle((round(x),round(y),round(x+w-1),round(y+h-1)),fill=c)
 def p(points,c):d.polygon(points,fill=c)
 def l(points,c,w=1):d.line(points,fill=c,width=w)
 def box(x,y,w,h,c,depth=3):
  r(x,y,w,h,sh(c,-32));r(x+1,y+1,w-2,h-2,c);r(x+2,y+1,w-4,2,sh(c,26));r(x+w-depth,y+3,depth-1,h-5,sh(c,-17))
 def ellipse(x,y,w,h,c):d.ellipse((x,y,x+w,y+h),fill=c)
 def texture(x,y,w,h,c,count=60):
  for _ in range(count):
   xx=rng.randint(x,x+w-1);yy=rng.randint(y,y+h-1);r(xx,yy,rng.choice([1,2,3]),1,sh(c,rng.choice([-8,-5,5,9])))
 def cloud(x,y,s=1):
  for a,b,c,e in [(0,9,66,9),(7,3,43,10),(18,-2,25,14),(42,6,27,9)]:r(x+a*s,y+b*s,c*s,e*s,'#dbe7d8')
  r(x+8*s,y+14*s,47*s,3*s,'#c1d6d0')
 def tree(x,y,scale=1,colors=None):
  if colors is None:colors=['#55775d','#6d8d63','#8ca273','#a4b27b']
  def q(a,b,c,e,col):r(x+a*scale,y+b*scale,c*scale,e*scale,col)
  q(-4,-54,8,54,'#897157');q(0,-54,3,51,'#aa8d63');q(-11,-10,5,6,'#9e8962');q(5,-4,9,3,'#7f7857')
  for a,b,c,e in [(-28,-79,55,39),(-23,-92,48,40),(-13,-101,29,47),(-31,-67,24,24),(10,-72,24,25)]:q(a,b,c,e,colors[0]);q(a+2,b+2,c-5,e-5,colors[1])
  for a,b,c,e in [(-20,-88,21,14),(-10,-97,20,11),(-28,-72,18,11),(0,-80,27,12),(-9,-67,20,8)]:q(a,b,c,e,colors[2]);q(a+2,b+1,c-6,3,colors[3]);
  for i in range(18):q(rng.randint(-21,19),rng.randint(-85,-51),rng.randint(2,5),2,colors[rng.randrange(1,4)])
 def plant(x,y):
  box(x-7,y-15,16,15,'#b88b73');r(x-9,y-17,20,4,'#a4755c');l([(x,y-17),(x,y-42)],'#6d8f64',2)
  for a,b in [(-11,-37),(1,-41),(-12,-28),(2,-32),(-8,-47)]:p([(x,y+b+8),(x+a,y+b),(x+a+5,y+b-4),(x+a+13,y+b+1),(x+a+7,y+b+8)],'#7d9b6a')
 def frame(x,y,w,h,c):
  box(x,y,w,h,'#a18564');r(x+3,y+3,w-6,h-6,'#e0d5b8');r(x+6,y+6,w-12,h-12,c);p([(x+6,y+h-9),(x+w/3,y+h/2),(x+w*.60,y+h-9)],'#98ac81');p([(x+w*.40,y+h-9),(x+w*.71,y+h*.38),(x+w-6,y+h-9)],'#789a7b');r(x+w-13,y+10,5,5,'#efd49a')
 def window(x,y,w=72,h=88):
  box(x-5,y-4,w+10,h+9,'#b6a180');r(x,y,w,h,'#b2d0d0');r(x+2,y+2,w-4,h*.42,'#c3ddda');r(x+2,y+h*.65,w-4,h*.35-2,'#95ad87');
  p([(x+2,y+h*.68),(x+w*.3,y+h*.48),(x+w*.7,y+h*.68)],'#a3b79c');p([(x+w*.4,y+h*.68),(x+w*.76,y+h*.46),(x+w-2,y+h*.68)],'#91ab90');r(x+w/2-2,y,4,h,'#f0e7d4');r(x,y+h*.52-2,w,4,'#f0e7d4');r(x-8,y+h+2,w+16,5,'#d8c9ac');r(x-11,y-12,w+22,3,'#a18a73')
  for dx in [-8,w-8]:
   p([(x+dx,y-9),(x+dx+15,y-9),(x+dx+12,y+24),(x+dx+15,y+69),(x+dx+13,y+h+9),(x+dx,y+h+9)],'#c3b4a1');r(x+dx+2,y-7,3,h+15,'#dfd2bc');r(x+dx+10,y-6,2,h+14,'#b3a18f')
 def books(x,y,w=54,h=111):
  box(x,y,w,h,'#93765b');r(x+4,y+4,w-8,h-8,'#68594b');n=5
  for j in range(n):
   sy=y+5+int((h-9)/n*j);sw=int((h-9)/n);xx=x+6
   while xx<x+w-9:
    bw=rng.randint(3,6);bh=rng.randint(sw-7,sw-3);cc=rng.choice(['#bd7a72','#8baa98','#c4a377','#7799a4','#c59a9f','#d8c1a4','#a39caf']);r(xx,sy+sw-bh-2,bw,bh,cc);r(xx,sy+sw-bh,bw,1,sh(cc,31));r(xx+1,sy+sw-5,1,2,sh(cc,-20));xx+=bw+1
   r(x+2,sy+sw-2,w-4,3,'#bd9a73');
 def sofa(x,y,w=106,h=45):
  box(x+7,y-h,w-14,h-9,'#a38c77');box(x,y-h+15,w,27,'#a88d74');box(x+11,y-h+20,w-22,15,'#c3a88b');box(x+3,y-h+13,13,26,'#8f7967');box(x+w-16,y-h+13,13,26,'#8f7967');
  for xx in [x+18,x+w-39]:box(xx,y-h+6,20,16,'#cdbfae');l([(xx+2,y-h+7),(xx+17,y-h+20)],'#b29f90')
  for xx in [x+7,x+w-13]:r(xx,y-4,6,4,'#6f6156')
  r(x+w-35,y-h+23,22,16,'#ddd0b9');
  for xx in range(x+w-35,x+w-13,4):r(xx,y-h+24,1,15,'#beaf9b')
 def tv(x,y):
  box(x,y-31,78,31,'#b39570');
  for a in range(x+3,x+76,4):r(a,y-28,1,26,'#937857');r(x+35,y-17,2,7,'#625342');r(x+41,y-17,2,7,'#625342')
  box(x+1,y-76,76,42,'#4d5357');r(x+5,y-72,68,34,'#68858c');r(x+6,y-71,66,8,'#9bb3af');p([(x+6,y-39),(x+25,y-59),(x+37,y-39)],'#7f9d93');r(x+9,y-35,58,3,'#41464c')
 def ironing(x,y):
  r(x,y-52,86,5,'#bc9b88');r(x+3,y-54,77,3,'#d8c3b0');l([(x+12,y-47),(x+65,y)],'#8d8a82',3);l([(x+73,y-47),(x+22,y)],'#8d8a82',3);box(x+17,y-66,22,12,'#78949a');r(x+20,y-69,12,3,'#a4b6b4');r(x+48,y-60,20,7,'#e1d7c1');r(x+50,y-63,17,3,'#a3a5ab')
 def desk(x,y,w=98):
  box(x,y-48,w,8,'#997a62');r(x+5,y-40,5,40,'#7c6b5c');r(x+w-10,y-40,5,40,'#7c6b5c');box(x+8,y-93,60,38,'#484b57');r(x+12,y-89,52,30,'#617c82');
  for i in range(8):r(x+15+i*6,y-83+(i%4)*4,4,8,'#94b5a2');r(x+31,y-55,10,7,'#4b4b56');box(x+10,y-46,55,4,'#645b64')
 def speaker(x,y,w=32,h=72):
  box(x,y-h,w,h,'#5b5968');r(x+4,y-h+5,w-8,h-10,'#44434e');
  for cy,sz in [(y-h+14,13),(y-h+38,20)]:ellipse(x+(w-sz)//2,cy,sz,sz,'#837b89');ellipse(x+(w-sz)//2+3,cy+3,sz-6,sz-6,'#55505d');ellipse(x+(w-sz)//2+5,cy+5,sz-10,sz-10,'#a3989b')
 def clutter(x,y):
  for j in range(8):
   bx=x+rng.randint(0,78);bh=rng.randint(12,29);bw=rng.randint(17,32);by=y-bh-rng.choice([0,0,21,36,49]);cc=rng.choice(['#b49977','#a59b84','#b0a193','#a6b29a','#bdab91']);box(bx,by,bw,bh,cc);r(bx+bw//2-2,by+1,4,bh-2,sh(cc,18));r(bx+3,by+5,9,2,sh(cc,-20))
 outdoor=theme in ['bike','park','coast']
 if outdoor:
  for yy in range(F):r(0,yy,W,1,mix('#91bac8','#d1ddc6',yy/F))
  for x,y,s in [(20,24,1),(170,45,1),(325,18,1),(520,38,1),(655,22,1)]:cloud(x,y,s)
  if theme=='coast':
   r(0,123,W,79,'#86adb1');r(0,124,W,4,'#a2c5c4');
   for _ in range(95):x=rng.randrange(W);y=rng.randrange(136,199);r(x,y,rng.randint(6,27),1,rng.choice(['#a1c1bd','#b6cfca','#779ca6']))
   r(0,196,W,30,'#d6c4a3');
   for x,col in [(30,'#bb8b7d'),(122,'#8aa5a8'),(232,'#c3ab7a'),(525,'#a4ad8c'),(622,'#c39182')]:
    box(x,159,55,47,col);p([(x-5,160),(x+27,138),(x+60,160)],'#777e7b');p([(x,157),(x+27,142),(x+52,157)],sh(col,-16));box(x+20,171,16,35,'#bdb5a0');r(x+25,176,6,10,'#8eaaad');
   for x in range(0,W,37):r(x,207,21,2,'#bca887')
  else:
   p([(0,139),(50,109),(112,136),(180,102),(249,141),(310,119),(391,145),(477,104),(541,136),(610,114),(720,139),(720,226),(0,226)],'#a0b6a1');p([(0,171),(90,147),(168,173),(252,147),(339,172),(432,145),(520,175),(626,146),(720,171),(720,226),(0,226)],'#8fae8c');
   for x in range(35,W,110):tree(x,200,rng.choice([.8,1,1.1]),['#729780','#8dad85','#a3b78d','#b9c3a1'])
   r(0,197,W,29,'#9fb18a');
   for x in range(0,W,48):box(x,187,4,25,'#a28b6d');r(x+4,191,44,3,'#b6a181');r(x+4,201,44,2,'#b6a181')
   if theme=='park':
    for x in [120,414,630]:
     box(x,194,53,5,'#a18467');box(x,182,53,4,'#b49470');r(x+5,186,3,24,'#8d7a64');r(x+45,186,3,24,'#8d7a64')
   if theme=='bike':
    for x in [120,385,630]:r(x,164,44,25,'#819f9a');r(x+2,166,40,21,'#b8d0be');r(x+5,170,32,3,'#e2d7b5');r(x+13,180,17,2,'#8b9d91');r(x+10,189,3,29,'#807d71');r(x+31,189,3,29,'#807d71')
  ground='#b8ab8e' if theme=='coast' else '#82976e';r(0,F,W,H-F,ground);r(0,F,W,4,sh(ground,29));texture(0,F+5,W,H-F-5,ground,400)
  for x in range(2,W,17):r(x,F+2,6,2,sh(ground,20));r(x+5,F+4,2,2,sh(ground,-20))
 else:
  wall={'house':'#e5d5bd','lounge':'#e5dcd0','studio':'#756c81','brick':'#d8cdbb','gym':'#c2c8c2','stage':'#6d526d','teen':'#d6c5d1','beach':'#d8c8b0'}[theme]
  for yy in range(F):r(0,yy,W,1,mix(sh(wall,-9),sh(wall,10),yy/F))
  for x in range(8,W,24):r(x,24,1,145,sh(wall,4));r(x+1,24,1,145,sh(wall,-3))
  r(0,0,W,7,sh(wall,16));r(0,7,W,2,sh(wall,-20));r(0,12,W,4,sh(wall,9));r(0,171,W,55,sh(wall,-17));r(0,169,W,3,sh(wall,6));r(0,172,W,2,sh(wall,-30));r(0,218,W,8,sh(wall,-25));r(0,218,W,2,sh(wall,15))
  for x in range(10,W,26):r(x,178,1,39,sh(wall,-22))
  if theme=='house':
   window(33,56);frame(153,80,33,28,'#a6bfc1');ironing(125,217);plant(253,217);window(290,55,77,94);sofa(385,217,100,42);books(504,111,48,105);ironing(598,217);frame(570,64,33,27,'#aab6a1')
  if theme=='lounge':
   books(20,98,58,119);tv(88,217);plant(177,217);window(218,48,98,111);sofa(325,217,137,47);frame(478,72,40,36,'#b6c1b0');box(494,177,92,6,'#c5b294');r(502,183,4,34,'#8c8174');r(575,183,4,34,'#8c8174');box(510,183,22,15,'#7f7d78');plant(554,176);window(615,56,70,91)
  if theme=='studio':
   for x in range(12,W,106):
    box(x,34,69,58,'#696070');
    for a in range(5):r(x+5+a*12,40,7,46,'#5c5668');r(x+5+a*12,41,2,45,'#837786')
   desk(65,217,124);speaker(205,217,43,90);desk(281,217,119);speaker(424,217,42,96);desk(508,217,122);speaker(650,217,37,82)
   for x in [25,245,477]:l([(x,216),(x,200),(x+13,195),(x+26,206)],'#8f788f',2)
  if theme=='brick':
   for x in range(20,W,175):
    for y in [68,133,190]:
     box(x,y,145,6,'#aa9072');
     for j in range(4):
      cc=rng.choice(['#bf796d','#d1b467','#82a28b','#779daa']);bx=x+8+j*31;bh=rng.randint(10,23);box(bx,y-bh,22,bh,cc)
      for z in [3,12]:r(bx+z,y-bh-3,6,3,sh(cc,12))
   desk(560,217,112)
  if theme=='gym':
   for x in [30,262,492]:
    box(x,48,188,113,'#879b9b');r(x+4,52,180,105,'#b1c5c1');l([(x+4,142),(x+120,52)],'#d0dcd5',3);l([(x+50,157),(x+183,66)],'#c4d5ce',2);r(x+4,116,180,4,'#a1b6b1')
    r(x+12,174,150,4,'#7b827f');r(x+14,178,4,39,'#737d7b');r(x+157,178,4,39,'#737d7b')
    for j in range(6):box(x+20+j*21,164,16,11,'#7b7f7c');r(x+25+j*21,167,6,4,'#a0a29b')
   for x in [200,432,675]:box(x,180,20,37,'#a38b7f');r(x+4,182,12,10,'#c8a59e')
  if theme=='stage':
   r(0,0,W,226,'#6b566f');r(0,164,W,62,'#5c4e62');
   for x in [0,228,469,708]:
    p([(x,0),(x+52,0),(x+42,76),(x+27,131),(x+32,217),(x,217)],'#a36d83');
    for j in range(7):l([(x+j*6,0),(x+j*4,80),(x+j*3,160),(x+j*4,217)],'#87556f',2)
   for x in [100,170,337,410,580,645]:
    box(x-10,30,20,13,'#a99b92');p([(x-6,43),(x+6,43),(x+48,226),(x-48,226)],mix('#6b566f','#d6c09b',.20));r(x-4,40,8,3,'#d9c4a1')
   for x in [75,303,538]:box(x,190,39,27,'#918171');r(x+4,194,31,2,'#b3a08a')
  if theme=='teen':
   window(38,57,76,90);frame(137,60,35,32,'#a7b7bd');frame(179,73,38,35,'#c9b0c6');box(136,172,135,44,'#ac96ad');box(141,167,120,13,'#c5b6c9');box(145,160,34,12,'#d4c5d2');r(176,168,83,33,'#a492b0');
   for y in range(175,199,7):r(180,y,75,2,'#b8a6be');r(180,y+3,40,1,'#9688a5')
   books(303,111,50,106);desk(405,217,101);window(564,56,78,91);clutter(625,217)
  if theme=='beach':
   for x in [15,174,334,515]:books(x,90,50,127);clutter(x+52,216)
   window(260,50,67,100);frame(628,65,41,37,'#aabbbb');clutter(608,217)
  floor= '#989a91' if theme=='lounge' else '#8e7969' if theme in ['house','brick','beach'] else '#867e82' if theme in ['studio','stage','teen'] else '#9b9b92';r(0,F,W,H-F,floor);r(0,F,W,3,sh(floor,22));
  for y in range(F+5,H,11):r(0,y,W,1,sh(floor,-15));
  if theme!='lounge':
   for j,y in enumerate(range(F+5,H,11)):
    for x in range((j%2)*32,W,64):r(x,y,1,11,sh(floor,-13));r(x+3,y+5,22,1,sh(floor,8))
  texture(0,F+4,W,H-F-4,floor,900)
 # subtle dither only on clear regions; no source photo pixels
 im.save(A/f'scenery_{theme}.png',optimize=True)
for t in ['house','lounge','bike','studio','brick','gym','stage','teen','park','beach','coast']:build(t)
