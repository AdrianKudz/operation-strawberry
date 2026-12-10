"""Generate compatible expression variants from the existing personalised portrait renderer.
These are original pixel edits, not new likenesses; review before final release.
"""
from pathlib import Path
from PIL import Image, ImageDraw
r=Path(__file__).resolve().parent; A=r/'assets'
# Execute definitions only (do not regenerate approved base sprites or the existing cast).
s=(r/'make_art.py').read_text().split('for name,data in CAST.items():')[0]
s=s.replace('def portrait(name, data):','def portrait(name, data, expression="neutral"):')
s=s.replace("if feat=='flat':r((22,24,27,24),brow);r((36,24,41,24),brow)","""if feat=='flat':r((22,24,27,24),brow);r((36,24,41,24),brow)
  if expression=='surprised':
   r((22,23,27,24),sk);r((36,23,41,24),sk);r((22,20,27,21),brow);r((36,20,41,21),brow)
  elif expression=='unimpressed':
   r((22,23,27,24),sk);r((36,23,41,24),sk);r((22,24,27,25),brow);r((36,24,41,25),brow)""")
s=s.replace("if feat=='smile' or feat=='olderglasses':p(","if expression=='surprised':d.ellipse((28,35,36,42),fill=mouth);r((30,36,34,36),(246,222,198))\n  elif expression=='unimpressed':r((28,38,36,38),mouth);r((31,39,34,39),shade(sk,10))\n  elif expression=='happy' or feat=='smile' or feat=='olderglasses':p(")
ns={'__file__':str(r/'make_art.py')};exec(compile(s,'portrait-defs','exec'),ns)
for name,data in ns['CAST'].items():
 if data[3]=='helmet':continue # no facial expressions through opaque riding visor
 for expression in ('happy','surprised','unimpressed'):
  ns['portrait'](name,data,expression).save(A/f'expression_{name.lower()}_{expression}.png',optimize=True)
# Pose props: small standalone overlays on existing NPCs, no invented face changes.
# These are optional animation keyframes, not full articulated animation.
for name,kind in [('adrian','calculator'),('paul','tool'),('grandma','iron'),('dev','sweets'),('brendan','keyboard'),('dave','brick'),('george','mic'),('mali','phone'),('bob','remote')]:
 im=Image.new('RGBA',(44,50));base=Image.open(A/f'npc_{name}.png').convert('RGBA');im.alpha_composite(base,(5,0));d=ImageDraw.Draw(im);ink='#453039'
 if kind in ('calculator','phone','remote'):
  d.rounded_rectangle((29,25,39,39),radius=2,fill='#4c505a',outline=ink);d.rectangle((31,27,37,30),fill='#9cc4b1');
  for y in (33,36):
   for x in (31,34,37):d.point((x,y),fill='#e6c6a0')
 elif kind=='tool':d.line((29,33,41,22),fill='#929c9e',width=3);d.line((29,33,33,29),fill='#b65d4c',width=4)
 elif kind=='iron':d.polygon([(27,35),(39,35),(34,29),(32,27),(29,32)],fill='#e2ded2',outline=ink);d.rectangle((30,29,35,30),fill='#7b9dac')
 elif kind=='sweets':d.polygon([(29,26),(41,27),(40,38),(29,38)],fill='#c85a58',outline=ink);d.rectangle((31,30,38,34),fill='#f2d99b');d.point((34,31),fill='#6c924d')
 elif kind=='keyboard':d.rectangle((25,31,43,38),fill='#5d596e',outline=ink);d.rectangle((27,33,41,36),fill='#e9ddce');[d.line((x,33,x,35),fill=ink) for x in range(28,41,3)]
 elif kind=='brick':d.rectangle((29,30,42,37),fill='#ce594f',outline=ink);d.rectangle((31,28,34,30),fill='#e98a70');d.rectangle((37,28,40,30),fill='#e98a70')
 elif kind=='mic':d.line((31,32,38,23),fill='#525b65',width=3);d.ellipse((35,20,41,26),fill='#b6b9b5',outline=ink)
 im.save(A/f'pose_{name}_{kind}.png',optimize=True)
print('Expression variants and signature-prop keyframes generated')
