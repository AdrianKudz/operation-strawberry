"""Playable chapter objectives, health, boss persistence and controller input."""
import unittest

import milestone1 as baseline


class MilestoneThree(baseline.MilestoneOne):
    def test_m3_hearts_separate_from_invoice_and_assist_opt_in(self):
        page = self.open_page()
        self.start(page)
        self.assertEqual(page.locator('#health').inner_text(), '♥♥♥')
        page.evaluate("""()=>{__test.prepareGate();__test.place(1030);__test.action('bark');__test.skip();}""")
        page.evaluate("""()=>{
            const vacuum=world.hazards[0];
            __test.place(vacuum.x);__test.step(2);
        }""")
        self.assertEqual(self.snap(page)['health'], 2)
        self.assertEqual(self.snap(page)['damage'], 0)
        page.evaluate("__test.hit(p.x+10,'repeat')")
        self.assertEqual(self.snap(page)['health'], 2)
        page.evaluate("""()=>{
            p.inv=0;__test.hit(p.x+10,'second');
            p.inv=0;__test.hit(p.x+10,'third');
        }""")
        self.assertEqual(self.snap(page)['health'], 3)
        self.assertEqual(self.snap(page)['x'], self.snap(page)['checkpoint'])
        page.evaluate('__test.fail();__test.fail()')
        self.assertFalse(self.snap(page)['assist'])
        page.click('#pause')
        page.click('#assist')
        self.assertTrue(self.snap(page)['assist'])
        page.reload()
        page.click('#continue')
        self.assertTrue(self.snap(page)['assist'])
        self.assertEqual(self.snap(page)['health'], 3)

    def test_m3_studio_samples_and_dave_trolley(self):
        page = self.open_page()
        self.start(page)
        page.evaluate("""()=>{
            __test.load(3);__test.skip();__test.place(176);__test.action('bark');
        }""")
        self.assertNotIn('curtains',self.snap(page)['stops'])
        page.evaluate("""()=>{
            __test.action('bark');
            const speaker=world.platforms.find(q=>q.kind==='speaker');
            __test.place(speaker.x+speaker.w/2,speaker.y-15,0,125);__test.step(30);
        }""")
        self.assertIn('bass',self.snap(page)['stops'])
        self.assertEqual(self.snap(page)['clueCount'],1)
        page.evaluate("""()=>{
            __test.place(867);__test.action('bark');__test.action('bark');
            __test.place(1265);__test.action('bark');
            __test.place(1450);__test.action('bark');__test.skip();__test.draw();
        }""")
        self.assertTrue(self.snap(page)['gate'])
        self.assertEqual(self.snap(page)['clueCount'],3)
        page.screenshot(path=baseline.OUT/'mechanic-studio.png')
        page.evaluate("""()=>{
            __test.load(4);__test.skip();
            const lift=world.platforms.find(q=>q.behavior==='move');
            __test.place(lift.x+lift.w/2,lift.y-12,0,110);__test.step(16);
            __test.place(781);__test.action('bark');
        }""")
        self.assertEqual(self.snap(page)['clueCount'],1)
        self.assertTrue(page.evaluate('world.trolley.active'))
        page.evaluate("""()=>{__test.move('right');__test.step(39);__test.move('');__test.step(55);}""")
        self.assertIn('switch',self.snap(page)['stops'])
        self.assertEqual(self.snap(page)['clueCount'],2)
        page.reload();page.click('#continue')
        self.assertEqual(self.snap(page)['clueCount'],2)
        self.assertIn('switch',self.snap(page)['stops'])

    def test_m3_boss_all_phases_retry_reload_and_toy(self):
        page = self.open_page('landscape')
        self.settle_art(page)
        self.start(page)
        page.evaluate("""()=>{
            changeOption('muted',true);
            __test.load(9);__test.skip();__test.prepareGate();
            __test.place(gate.x);__test.action('bark');__test.skip();
            __test.place(boss.x-145);__test.step();__test.skip();
        }""")
        for hits in (3,2,1):
            self.assertEqual(self.snap(page)['boss'],hits)
            page.evaluate("""()=>{
                __test.place(boss.x-148);
                for(let i=0;i<120&&boss.phase!==1;i++) __test.step();
                __test.draw();
            }""")
            self.assertEqual(self.snap(page)['bossPhase'],1)
            page.screenshot(path=baseline.OUT/f'm3-boss-{4-hits}.png')
            if hits==2:
                self.assertEqual(page.evaluate('fallingSweets().length'),5)
            if hits==1:
                self.assertIn('getting away',page.locator('#objective').inner_text())
            page.evaluate("""()=>{
                for(let i=0;i<370&&boss.phase!==2;i++) __test.step();
                __test.place(kingPosition().x-35);__test.action('bark');
            }""")
            self.assertEqual(self.snap(page)['boss'],hits-1)
            if hits>1:
                page.evaluate('__test.fail()')
                page.reload();page.click('#continue')
                self.assertTrue(self.snap(page)['bossIntroduced'])
                self.assertEqual(self.snap(page)['health'],3)
        self.assertIsNotNone(self.snap(page)['toy'])
        page.reload();page.click('#continue')
        self.assertIsNotNone(self.snap(page)['toy'])
        page.evaluate("""()=>{
            __test.place(fallenToy().x);__test.action('bark');
            __test.place(2805);__test.action('bark');__test.draw();
        }""")
        self.assertIsNone(self.snap(page)['toy'])
        self.assertTrue(page.evaluate("world.returned.has('def_tape_measure')"))
        page.screenshot(path=baseline.OUT/'m3-reunion.png')

    def test_m3_cardio_has_four_playable_reps_and_safe_misses(self):
        page = self.open_page('portrait')
        self.settle_art(page)
        self.start(page)
        page.evaluate("""()=>{
            __test.load(5);__test.skip();__test.prepareGate();completeGate();__test.skip();
            const treadmill=world.platforms.find(q=>q.kind==='treadmill'&&q.x>1650);
            __test.place(treadmill.x+treadmill.w/2,treadmill.y-12,0,140);
            __test.step(17);__test.draw();
        }""")
        self.assertTrue(page.evaluate('Boolean(world.cardio)'))
        page.screenshot(path=baseline.OUT/'m3-treadmill.png')
        page.evaluate('__test.step(145)')
        self.assertEqual(page.evaluate('world.cardio.cleared'),0)
        self.assertEqual(self.snap(page)['health'],3)
        page.evaluate("""()=>{
            for(let i=0;i<690&&world.cardio;i++){
              if(2.35-world.cardio.elapsed%2.35<.32&&world.cardio.height===0) __test.action('jump');
              __test.step();
            }
        }""")
        self.assertIn('cardio',self.snap(page)['stops'])
        self.assertFalse(page.evaluate('Boolean(world.cardio)'))

    def test_m3_simulated_controller_movement_jump_and_pause(self):
        page = self.open_page(init="""(()=>{
            window.pad={connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
            Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
        })();""")
        self.start(page)
        page.evaluate("""()=>{
            pollPad();
            pad.axes[0]=1;pad.buttons[0].pressed=true;
            pollPad();__test.step(12);
        }""")
        sample=self.snap(page)
        self.assertGreater(sample['x'],50)
        self.assertLess(sample['y'],220)
        page.evaluate("pad.buttons[9].pressed=true;pollPad()")
        self.assertTrue(self.snap(page)['paused'])
        page.click('#resume')
        page.evaluate("""()=>{
            pollPad();pad.axes[0]=0;pad.buttons[0].pressed=false;pad.buttons[9].pressed=false;
            pollPad();__test.step(20);
        }""")
        self.assertAlmostEqual(self.snap(page)['vx'],0,delta=1)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        MilestoneThree(name) for name in loader.getTestCaseNames(MilestoneThree)
        if name.startswith('test_m3_')
    )
