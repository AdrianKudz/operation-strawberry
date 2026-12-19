"""Capture playable 1.1 artwork and cabinet evidence from explicit test builds."""
import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
from pathlib import Path
import shutil
import subprocess
import sys
from threading import Thread

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'assets'/'definitive'
SETUP={
    'workshop':"__test.load(4);__test.draw()",
    'building':"__test.load(4,null,{skipIntro:true});__test.prepareGate();__test.place(1470);__test.action('bark');__test.step(33);__test.draw()",
    'theatre':"__test.load(6,null,{skipIntro:true});__test.place(120);__test.draw()",
    'reunion':"""__test.load(9,null,{skipIntro:true});__test.prepareExit();gate.done=true;
      Object.assign(boss,{hp:0,dead:true,introduced:true,toyTaken:true});ending();dialog.i=5;showLine();__test.draw()""",
}
PORTRAITS={
    'friendly':'Relaxed smile in the workshop.', 'cheeky':'Knowing grin before the pun.',
    'laughing':'Ian enjoying his own joke.', 'surprised':'A startled reaction to Jake.',
    'proud':'Encouraging Dave and George.', 'puzzled':'Trying to make sense of the upside-down plans.',
}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass


def browser_page(browser,url,width,height,density=1):
    page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=density,
                          has_touch=density>1,is_mobile=density>1)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    assert page.goto(url).status==200
    page.evaluate('Promise.all(Object.values(imgs).map(image=>image.decode()))')
    return page,errors


def picture(page,dest):
    content=page.screenshot(type='png',scale='css')
    with Image.open(BytesIO(content)) as shot:
        shot.save(dest,'WEBP',quality=93,method=4)


def gameplay_clip(page,dest,step,count=16):
    frames=[]
    for i in range(count):
        raw=page.evaluate('i=>{'+step+';__test.draw();return c.toDataURL("image/webp",.92).split(",")[1]}',i)
        with Image.open(BytesIO(base64.b64decode(raw))) as image:
            image.thumbnail((880,495),Image.Resampling.LANCZOS)
            frames.append(image.convert('RGB'))
    frames[0].save(dest,'WEBP',save_all=True,append_images=frames[1:],duration=110,loop=0,quality=89,method=3)


def ui_clip(page,dest,selector):
    frames=[]
    for elapsed in (0,85,170,255,340,500,700,900,1100,1450,1750,2150):
        page.evaluate("""([target,elapsed])=>{
          for(const animation of document.querySelector(target).getAnimations({subtree:true})){
            animation.pause();animation.currentTime=elapsed;
          }
        }""",[selector,elapsed])
        with Image.open(BytesIO(page.screenshot(type='png',scale='css'))) as shot:
            shot.thumbnail((780,650),Image.Resampling.LANCZOS)
            frames.append(shot.convert('RGB'))
    frames[0].save(dest,'WEBP',save_all=True,append_images=frames[1:],duration=125,loop=0,quality=86,method=3)


def asset_board(paths,destination,size=(680,400),columns=5):
    image=Image.new('RGB',size,'#42313e')
    text=ImageDraw.Draw(image)
    cell=size[0]//columns
    rows=(len(paths)+columns-1)//columns
    height=size[1]//rows
    for i,(path,label) in enumerate(paths):
        with Image.open(path) as icon:
            rgba=icon.convert('RGBA')
            if path.name.startswith('hd_'):rgba=rgba.crop(rgba.getbbox())
            rgba.thumbnail((cell-12,height-21),Image.Resampling.NEAREST)
            x,y=(i%columns)*cell,(i//columns)*height
            image.paste(rgba,(x+(cell-rgba.width)//2,y+3),rgba)
            text.text((x+5,y+height-15),label,fill='#ffe8b7')
    image.save(destination,'WEBP',lossless=True)


def capture(port,destination,has_baseline):
    entries=[]
    def add(title,caption,name):entries.append({'title':title,'caption':caption,'image':name})
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=shutil.which('chromium'))
        host=f'http://127.0.0.1:{port}'
        desktop,errors=browser_page(browser,host+'/current.html',1920,1080)
        catalogue=desktop.evaluate('TROPHY_CATALOGUE')
        badges=[(ART/f'{item["icon"]}.png',item['title']) for item in catalogue]
        asset_board(badges,destination/'all-badges.webp',(820,505))
        add('All 25 trophies','Original 96 × 96 art with four different metallic frames.','all-badges.webp')
        desktop.click('#menuTrophies')
        desktop.check('#trophySpoilers')
        desktop.click('[data-trophy="brick-by-brick"]')
        picture(desktop,destination/'cabinet-desktop.webp')
        add('Cabinet on desktop','Trophy detail, progress, tier counts and spoiler controls.','cabinet-desktop.webp')
        desktop.click('#closeTrophies')
        desktop.click('#start');desktop.click('#startAdventure');desktop.click('#skip')
        desktop.evaluate('__test.step(1);__test.draw()')
        ui_clip(desktop,destination/'notification-motion.webp','#trophyToast')
        picture(desktop,destination/'notification.webp')
        add('First unlock','A Bronze notification queues and plays during the adventure.','notification.webp')
        add('Trophy notification motion','Recorded entrance and metallic highlight from the live layout.','notification-motion.webp')
        for scene,script in SETUP.items():
            desktop.evaluate('()=>{'+script+'}')
            picture(desktop,destination/f'{scene}-desktop.webp')
        add('Chapter 5 with Ian','Workshop introduction with Dave correcting the plans.','workshop-desktop.webp')
        add('Building the bridge','Ian and Dave set the final bricks before Jake crosses.','building-desktop.webp')
        add('Chapter 7 with Katie and George','Katie remains beside George in the theatre.','theatre-desktop.webp')
        add('All 21 together','The family on the beach while Ian speaks to George.','reunion-desktop.webp')
        if has_baseline:
            old,old_errors=browser_page(browser,host+'/baseline.html',1920,1080)
            old.evaluate('()=>{__test.load(4);__test.draw()}')
            picture(old,destination/'workshop-before.webp')
            with Image.open(destination/'workshop-before.webp') as before, Image.open(destination/'workshop-desktop.webp') as after:
                matched=Image.new('RGB',(1440,425),'#302633'); labels=ImageDraw.Draw(matched)
                for col,(image,label) in enumerate([(before,'1.0 Definitive Edition'),(after,'1.1 Family & Trophies')]):
                    image.thumbnail((710,398),Image.Resampling.LANCZOS)
                    matched.paste(image,(5+col*720,22));labels.text((10+col*720,5),label,fill='#ffe8b9')
                matched.save(destination/'workshop-before-and-after.webp','WEBP',quality=94)
            add('Workshop before and after','Matched 1920 × 1080 capture of the same gameplay room.','workshop-before-and-after.webp')
            assert not old_errors,old_errors
            old.close()
        desktop.evaluate("__test.load(4,null,{skipIntro:true});__test.place(207);t=1.46")
        gameplay_clip(desktop,destination/'ian-breathes.webp','__test.step(6)')
        add('Ian at rest','Native idle, breathing and controller handling in the actual workshop.','ian-breathes.webp')
        desktop.evaluate('()=>{'+SETUP['building'].replace('__test.step(33);','')+'}')
        gameplay_clip(desktop,destination/'ian-builds.webp','if(i===6||i===12) __test.next();__test.step(6)')
        add('Construction motion','Individual reach, grip and press cels as the pieces lock into place.','ian-builds.webp')
        desktop.evaluate("__test.load(4);__test.skip();__test.place(WORKSHOP_START.ian);__test.action('bark');__test.next();__test.next()")
        gameplay_clip(desktop,destination/'ian-laughs.webp','__test.step(6)',10)
        add('Ian laughing','The labra-contractor punchline and Ian’s reaction.','ian-laughs.webp')
        desktop.evaluate("""()=>{
            mainMenu();
            const collection={version:1,earned:Object.fromEntries(TROPHY_CATALOGUE.map(t=>[t.id,null])),
                secrets:SECRET_IDS,jokes:IAN_JOKE_IDS,recordings:RECORDING_IDS};
            importTrophyHistory(null,collection);
        }""")
        desktop.click('#menu [data-platinum]')
        ui_clip(desktop,destination/'platinum-motion.webp','#platinumModal')
        picture(desktop,destination/'platinum-desktop.webp')
        add('Platinum celebration','The optional showpiece is available after all 24 other trophies.','platinum-desktop.webp')
        add('Platinum celebration motion','Jake hops into the original platinum trophy presentation.','platinum-motion.webp')
        assert not errors,errors
        desktop.close()
        for width,height in [(440,956),(956,440),(320,568)]:
            phone,issues=browser_page(browser,host+'/current.html',width,height,3)
            phone.tap('#menuTrophies')
            if width==440:phone.tap('[data-trophy="dad-joke-survivor"]')
            filename=f'cabinet-{width}x{height}.webp'
            picture(phone,destination/filename)
            add(f'Trophy Cabinet · {width} × {height}', 'Chromium touch emulation at DPR 3.',filename)
            phone.tap('#closeTrophies')
            if width==440:
                phone.evaluate('()=>{'+SETUP['reunion']+'}')
                picture(phone,destination/'reunion-portrait.webp')
                add('Reunion on a phone','The same 21-character reunion at 440 CSS pixels in portrait.','reunion-portrait.webp')
            assert not issues,issues
            phone.close()
        browser.close()
    poses=['hd_def_idle_ian','hd_ian_breathe','hd_def_idle_ian_blink','hd_ian_book','hd_ian_controller',
           'hd_ian_brick','hd_ian_place_reach','hd_ian_place_press','hd_ian_point','hd_ian_proud',
           'hd_ian_walk_0','hd_ian_walk_1','hd_ian_walk_2','hd_ian_walk_3','hd_ian_reunion']
    asset_board([(ART/f'{name}.png',name.removeprefix('hd_ian_').removeprefix('hd_def_').replace('_',' ').title())
                 for name in poses],destination/'ian-native-cels.webp',(730,358))
    add('Ian’s gameplay cels','Native 256 × 256 source frames shown against the same background.','ian-native-cels.webp')
    for mood,caption in PORTRAITS.items():
        name=f'full_ian_{mood}.webp'
        shutil.copyfile(ART/name,destination/name)
        add(f'Ian · {mood}',caption,name)
    for entry,(badge,_) in zip(catalogue,badges):
        shutil.copyfile(badge,destination/badge.name)
        add(entry['title'],f"{entry['tier'].capitalize()} · {entry['description']}",badge.name)
    (destination/'gallery.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
    print(f'{len(entries)} verified gallery entries in {destination}')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--baseline',type=Path)
    args=parser.parse_args()
    output=args.output.resolve();output.mkdir(parents=True,exist_ok=True)
    folder=output/'capture-build';folder.mkdir(exist_ok=True)
    subprocess.run([sys.executable,str(ROOT/'build.py'),'--test-output',str(folder/'current.html')],check=True)
    if args.baseline:shutil.copyfile(args.baseline,folder/'baseline.html')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=folder))
    Thread(target=server.serve_forever,daemon=True).start()
    try:capture(server.server_port,output,bool(args.baseline))
    finally:server.shutdown();server.server_close()


if __name__=='__main__':main()
