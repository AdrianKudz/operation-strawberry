from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
root=Path(__file__).resolve().parents[1]; html=(root/'index.html').read_text().replace("if(new URLSearchParams(location.search).has('test'))",'if(true)'); shots=root/'screenshots_v3';shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); results={}
 for name,size,touch in [('desktop',(960,540),False),('portrait',(390,844),True),('landscape',(844,390),True),('small_phone',(320,568),True)]:
  ctx=b.new_context(viewport={'width':size[0],'height':size[1]},is_mobile=touch,has_touch=touch,device_scale_factor=1); page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.wait_for_timeout(500); page.screenshot(path=str(shots/f'{name}_title.png'));page.click('#start');page.wait_for_timeout(200);page.screenshot(path=str(shots/f'{name}_dialogue.png'));page.click('#skip');page.wait_for_timeout(200);page.screenshot(path=str(shots/f'{name}_play.png'));before=page.evaluate('__test.snapshot().x');
  if touch:
   c=ctx.new_cdp_session(page);r=page.locator('[data-control=right]').bounding_box();j=page.locator('[data-control=jump]').bounding_box();pt=lambda x,i:{'x':x['x']+x['width']/2,'y':x['y']+x['height']/2,'id':i};c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt(r,1)]});page.wait_for_timeout(220);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pt(r,1),pt(j,2)]});page.wait_for_timeout(170);s=page.evaluate('__test.snapshot()');c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  else:
   page.keyboard.down('ArrowRight');page.wait_for_timeout(220);page.keyboard.down('Space');page.wait_for_timeout(170);s=page.evaluate('__test.snapshot()');page.keyboard.up('Space');page.keyboard.up('ArrowRight')
  print(name,errors,s);assert s['x']>before+15,(name,s);assert s['y']<215,(name,s);page.click('#pause');assert page.locator('#paused').is_visible();page.click('#resume');assert not page.locator('#paused').is_visible();assert not errors,errors;audio=page.evaluate('__test.audio()');assert audio['state']=='running';results[name]={'movement_and_jump':True,'pause_resume':True,'audio':audio,'errors':errors};ctx.close()
 print(results);(root/'V3_UI_TESTS.json').write_text(json.dumps(results,indent=2));b.close()
