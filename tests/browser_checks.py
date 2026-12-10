from playwright.sync_api import sync_playwright
from pathlib import Path
import json,time,os
ROOT=Path(__file__).resolve().parents[1]
SHOTS=ROOT/"screenshots"
SHOTS.mkdir(exist_ok=True)
url='http://127.0.0.1:8765/index.html?test=1'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':960,'height':540}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((ROOT/'index.html').read_text().replace("if(new URLSearchParams(location.search).has('test'))",'if(true)'));page.wait_for_timeout(300);page.screenshot(path=str(SHOTS/'jake_title_preview.png'));page.click('#start');page.wait_for_timeout(200);page.screenshot(path=str(SHOTS/'jake_dialogue_preview.png'));
 def snap():return page.evaluate('window.__test.snapshot()')
 def skip():
  for _ in range(30):
   if not snap()['dialog']:return
   page.click('#next')
  raise RuntimeError('dialog did not finish')
 skip();page.wait_for_timeout(100);page.screenshot(path=str(SHOTS/'jake_house44_preview.png'));
 page.keyboard.down('ArrowRight');page.wait_for_timeout(650);page.keyboard.up('ArrowRight');print('movement',snap());assert snap()['x']>95
 page.keyboard.press('Space');page.wait_for_timeout(150);assert snap()['y']<210;print('jump',snap())
 page.keyboard.press('Escape');assert page.locator('#paused').is_visible();page.click('#resume');assert not page.locator('#paused').is_visible()
 # Test actual jump over first solid obstacle.
 page.evaluate('window.__test.jumpTo(205)');page.keyboard.down('ArrowRight');page.keyboard.press('Space');page.wait_for_timeout(1100);page.keyboard.up('ArrowRight');print('jump obstacle',snap());assert snap()['x']>280
 # Test all chapter gates and endings with direct test-only positioning, while actually activating mechanics.
 results=[]
 for i in range(10):
  skip();s=snap();assert s['idx']==i,(i,s);g=page.evaluate('window.__test.level().gates[0]');
  for a in page.evaluate('window.__test.clues()'):
   page.evaluate(f'window.__test.jumpTo({a["x"]})');page.wait_for_timeout(70)
  if g['kind']=='football':
   page.evaluate('window.__test.jumpTo(window.__test.ball().x-15)');page.keyboard.down('ArrowRight');page.wait_for_timeout(4300);page.keyboard.up('ArrowRight')
  else:
   page.evaluate(f'window.__test.jumpTo({g["x"]-45})');page.wait_for_timeout(70)
   if g['kind']=='dance':
    for k in ['Space','e','Space','Shift','e']:page.keyboard.press(k);page.wait_for_timeout(50)
   else:page.keyboard.press('e' if g['kind']=='bark' else 'Shift');page.wait_for_timeout(80)
  s=snap();assert s['gate'],(i,g,s);skip();
  if i in [1,4,6,8]: page.screenshot(path=str(SHOTS/f'level{i+1}_preview.png'))
  if i==9:
   page.evaluate('window.__test.jumpTo(window.__test.boss().x-75)')
   for hit in range(3):
    page.wait_for_function('window.__test.snapshot().bossPhase===2',timeout=8000);page.keyboard.press('e');page.wait_for_timeout(100);assert snap()['boss']==2-hit,snap()
   page.screenshot(path=str(SHOTS/'jake_boss_preview.png'))
  page.evaluate('window.__test.jumpTo(window.__test.level().length-50)');page.wait_for_timeout(120);skip();results.append({'chapter':i+1,'gate':True,'progression':True,'boss':s.get('boss') if i==9 else None});print('passed',i+1,snap())
 assert snap()['state']=='end';assert page.locator('#end').is_visible();page.screenshot(path=str(SHOTS/'jake_ending_preview.png'));
 # Continue / chapter save. Start then reload.
 page.click('#again');skip();assert snap()['idx']==0
 print('errors',errors);assert not errors
 # Touch events through actual pointer controls in mobile-sized chromium context.
 mobile=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2);mp=mobile.new_page();mp.set_content((ROOT/'index.html').read_text().replace("if(new URLSearchParams(location.search).has('test'))",'if(true)'));mp.click('#start');
 for _ in range(10):
  if not mp.locator('#dialog').is_visible():break
  mp.click('#next')
 mp.screenshot(path=str(SHOTS/'jake_mobile_preview.png'));before=mp.evaluate('window.__test.snapshot().x');client=mobile.new_cdp_session(mp);r=mp.locator('[data-control=right]').bounding_box();j=mp.locator('[data-control=jump]').bounding_box();pt=lambda b,i:{'x':b['x']+b['width']/2,'y':b['y']+b['height']/2,'id':i};client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt(r,1)]});mp.wait_for_timeout(180);client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt(r,1),pt(j,2)]});mp.wait_for_timeout(150);ss=mp.evaluate('window.__test.snapshot()');client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});print('mobile',before,ss);assert ss['x']>before+12 and ss['y']<210
 (ROOT/'TEST_RESULTS.json').write_text(json.dumps({'chapters':results,'chromium_errors':errors,'keyboard_movement':True,'keyboard_jump':True,'solid_obstacle_jump':True,'pause':True,'save_continue':'not verified: file and localhost blocked by browser policy','simulated_mobile_multitouch':True,'actual_ios_safari':False,'full_unassisted_playthrough':False},indent=2));browser.close()
