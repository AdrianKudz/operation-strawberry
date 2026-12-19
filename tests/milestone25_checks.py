"""Character and iPhone playtest regressions with reproducible visual evidence."""

import unittest

import milestone1 as baseline


class Milestone25(baseline.MilestoneOne):
    def test_m25_cast_and_expressions(self):
        page=self.open_page()
        self.settle_art(page)
        page.click('#start')
        page.click('#startAdventure')
        summary=page.evaluate("""() => ({
            cast:Object.keys(APPROVED_CAST).length,
            expressions:new Set(Object.values(APPROVED_CAST).flatMap(c=>Object.values(c.expressions))).size,
            assignments:LEVELS.flatMap(level=>[level.intro,level.gates[0].speech,level.outro])
              .concat([FINALE,...IAN_JOKES]).flatMap(lines=>(lines??[]).flatMap(([speaker,,override],i)=>{
                const mood=override??PORTRAIT_MOODS.get(lines)?.[i];
                return mood&&APPROVED_CAST[speaker.toLowerCase()].expressions[mood] ? [] : mood ? [mood] : [];
              })),
            missing:Object.values(imgs).filter(i=>!i.naturalWidth).length
        })""")
        self.assertEqual(summary,{'cast':21,'expressions':86,'assignments':[],'missing':0})
        for line,mood,filename in [(0,'concerned','grandma'),(5,'happy','sandie'),(9,'surprised','sandie')]:
            page.evaluate('(line)=>{dialog.i=line;showLine();__test.draw();}',line)
            portrait=page.locator('#portrait')
            self.assertEqual(portrait.get_attribute('data-mood'),mood)
            self.assertTrue(portrait.evaluate('(el,id)=>el.src===ART[APPROVED_CAST[id].expressions[el.dataset.mood]]',
                                              filename))
            page.screenshot(path=baseline.OUT/f'expression-{filename}-{mood}.png')
        page.evaluate('()=>{dialog.i=7;showLine()}')
        self.assertEqual(page.locator('#portrait').get_attribute('data-mood'),'neutral')
        self.assertTrue(page.locator('#portrait').evaluate('(el)=>el.src===ART.cast_jake'))

    def test_m25_credits_preferences_and_coast(self):
        page=self.open_page()
        self.start(page)
        page.evaluate("""()=>{
            localStorage.setItem(SETTINGS,JSON.stringify({reduceMotion:false,music:31,effects:72}));
        }""")
        page.reload()
        self.assertTrue(self.snap(page)['options']['screenShake'])
        self.assertEqual(self.snap(page)['options']['music'],31)
        page.click('#start')
        self.assertTrue(page.locator('#confirmNewGame').is_visible())
        page.click('#confirmNewGame')
        page.click('#startAdventure')
        page.click('#skip')
        page.evaluate("""()=>{
          __test.load(9);__test.skip();
          __test.prepareGate();__test.place(1380);__test.action('bark');__test.skip();
          __test.place(COAST_START+1);__test.step();
        }""")
        self.assertIn('seafront',page.locator('#toast').text_content())
        self.assertGreaterEqual(self.snap(page)['checkpoint'],1950)
        page.reload();page.click('#continue')
        self.assertEqual(page.evaluate('world.reachedCoast'),True)
        page.evaluate('ending();__test.skip()')
        page.click('#watchCredits')
        self.assertIn('Starring',page.locator('#creditLine').text_content())
        page.evaluate('__test.step(250)')
        self.assertEqual(page.locator('#creditName').text_content(),'Jake')
        result=page.evaluate("""()=>{
            const seen=[];
            for(let i=0;i<=CREDIT_SCENES.length;i++){
                creditsTime=(i+.1)*CREDIT_SECONDS;renderCredit();
                seen.push(document.querySelector('#creditName').textContent);
            }
            return seen;
        }""")
        self.assertEqual(len(result),22)
        self.assertEqual(len(set(result)),22)
        self.assertEqual(result.count('Jake'),1)
        self.assertEqual(result.count('Ian'),1)
        page.click('#skipCredits')
        self.assertTrue(page.locator('#watchCredits').evaluate('(el)=>el===document.activeElement'))

    def test_m25_extended_touch_hold_and_native_gesture_recovery(self):
        if self.browser_name!='chromium':
            self.skipTest('Realistic multi-contact input uses the Chromium protocol')
        page=self.open_page('portrait')
        self.start(page)
        cdp=page.context.new_cdp_session(page)
        buttons=page.locator('#controls')
        right=page.locator('[data-control=right]')
        box=right.bounding_box()
        contact={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':1}
        self.assertGreater(buttons.bounding_box()['y'],500)
        self.assertGreaterEqual(box['height'],55)
        for attempt in range(3):
            page.evaluate('__test.place(40)')
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[contact]})
            if attempt==0:
                page.wait_for_timeout(950)
            page.evaluate('__test.step(150)')
            self.assertIn('right',self.snap(page)['input'])
            self.assertGreater(self.snap(page)['x'],110)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            self.assertEqual(self.snap(page)['input'],[])
            self.assertEqual(page.evaluate('getSelection().toString()'),'')
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[contact]})
        for name in ('selectstart','dragstart','contextmenu'):
            self.assertFalse(right.evaluate('(el,name)=>el.dispatchEvent(new Event(name,{bubbles:true,cancelable:true}))',name))
        self.assertEqual(self.snap(page)['input'],[])
        cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[contact]})
        self.assertIn('right',self.snap(page)['input'])
        page.evaluate("""()=>window.dispatchEvent(new TouchEvent('touchend',{touches:[]}))""")
        self.assertEqual(self.snap(page)['input'],[])
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})

    def test_m25_capture_gameplay_cast(self):
        page=self.open_page()
        self.settle_art(page)
        self.start(page)
        available=page.evaluate("""() => Object.keys(APPROVED_CAST)""")
        for slug in available:
            # Isolate each actor from neighbours at the game's usual Canvas scale.
            # The full chapter captures in milestone2_checks exercise normal staging.
            point=page.evaluate("""id=>{
                const chapter=id==='jake'?0:id==='ralph'?8:LEVELS.findIndex(
                    level=>level.cast.some(name=>name.toLowerCase()===id));
                __test.load(chapter);
                __test.skip();
                let target;
                if(id==='jake') {
                    world.npcs=[];
                    __test.place(160);
                    target=p.x;
                } else if(id==='ralph') {
                    world.npcs=[];
                    __test.place(150);
                    ralph.x=97;ralph.y=FLOOR;
                    target=ralph.x;
                } else {
                    const actor=world.npcs.find(item=>item.name.toLowerCase()===id);
                    if(!actor) throw Error('Missing staged actor '+id);
                    world.npcs=[actor];
                    __test.place(Math.max(25,actor.x-40));
                    if(id==='josh') openDialogue(world.intro,()=>{});
                    target=actor.x;
                }
                __test.draw();
                return {x:target-renderCam,y:FLOOR};
            }""",slug)
            box=page.locator('#game').bounding_box()
            unit=box['width']/480
            x=box['x']+max(0,point['x']-39)*unit
            y=box['y']+(point['y']-87)*unit
            if slug=='josh':
                # The approved standing pose sits behind dialogue in normal play.
                # Capture its actual render with the dialogue panel temporarily hidden.
                page.locator('#dialog').evaluate('(el)=>el.hidden=true')
            page.screenshot(path=baseline.OUT/f'actor-{slug}.png',
                            clip={'x':x,'y':y,'width':78*unit,'height':94*unit})

        for name,chapter,x in [('lounge-tv',1,1270),('driveway',1,1918),('studio-desk',3,1770),
                               ('coast-threshold',9,1960)]:
            page.evaluate("""([chapter,x])=>{
                __test.load(chapter);
                __test.skip();__test.place(x);__test.draw();
            }""",[chapter,x])
            page.screenshot(path=baseline.OUT/f'{name}.png')


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        Milestone25(name) for name in loader.getTestCaseNames(Milestone25)
        if name.startswith('test_m25_')
    )


if __name__=='__main__':
    unittest.main(verbosity=2)
