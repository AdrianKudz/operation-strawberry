from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
r=Path(__file__).resolve().parents[1]; shots=r/'screenshots_v3';shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);pg=b.new_page(viewport={'width':960,'height':540});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content((r/'index.html').read_text().replace("if(new URLSearchParams(location.search).has('test'))",'if(true)'));pg.click('#start');pg.wait_for_timeout(400)
 for i in range(10):
  pg.evaluate(f'loadLevel({i})');pg.wait_for_timeout(150);pg.screenshot(path=str(shots/f'chapter_{i+1:02d}_dialogue.png'));pg.click('#skip');pg.evaluate('()=>{__test.jumpTo(260);__test.step(2)}');pg.wait_for_timeout(130);pg.screenshot(path=str(shots/f'chapter_{i+1:02d}.png'))
 pg.evaluate('()=>{completeGate();while(__test.snapshot().dialog)__test.next();__test.jumpTo(__test.boss().x-125);__test.step(2)}');pg.wait_for_timeout(150)
 if pg.locator('#dialog').is_visible():pg.click('#skip')
 pg.wait_for_timeout(350);pg.screenshot(path=str(shots/'boss.png'))
 pg.evaluate('ending()');pg.click('#skip');pg.wait_for_timeout(200);pg.screenshot(path=str(shots/'end.png'));pg.click('#watchCredits');pg.wait_for_timeout(200);assert pg.locator('#credits').is_visible();pg.click('#skipCredits');assert pg.locator('#end').is_visible();assert not errors,errors
 print('All 10 chapters rendered; ending/credits UI passed; errors:',errors);b.close()
# contact sheet of actual screenshots
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';h=ImageFont.truetype(font,26);f=ImageFont.truetype(font,15)
can=Image.new('RGB',(1020,1900),'#382b35');d=ImageDraw.Draw(can);d.text((28,18),'OPERATION STRAWBERRY  •  V3',font=h,fill='#ffe1a1');d.text((30,55),'Actual rendered gameplay — new pixel-art environments',font=f,fill='#f1d8be');labels=['House 44','Adrian & Sandie’s','Josh’s stunt course','Brendan’s studio','Dave’s workshop','Dev’s gym','George’s theatre','Mali’s room','Walkies & Pompey','Bob’s house','Seagull King','Ending']
for i,label in enumerate(labels):
 a=shots/(f'chapter_{i+1:02d}.png' if i<10 else 'boss.png' if i==10 else 'end.png');im=Image.open(a).convert('RGB').resize((470,264));x=28+(i%2)*492;y=91+(i//2)*298;d.text((x,y),label,font=f,fill='#ffe1a1');can.paste(im,(x,y+23))
can.save('/mnt/data/Operation_Strawberry_V3_Gameplay.jpg',quality=91)
