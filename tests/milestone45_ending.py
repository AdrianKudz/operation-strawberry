"""Verify the King, reunion staging, and companion artwork in Chromium."""
import unittest

import milestone1 as baseline


class EndingPolish(baseline.MilestoneOne):
    def enter_king_reveal(self, page):
        self.start(page)
        page.evaluate("""()=>{
            __test.load(9);__test.skip();__test.prepareGate();
            __test.place(gate.x);__test.action('bark');__test.skip();
            __test.place(boss.x-150);__test.step();
        }""")
        self.assertTrue(page.locator('#dialog[data-cinematic]').is_visible())

    def test_polish_king_reveal_has_one_continuous_approach(self):
        page = self.open_page('portrait')
        self.enter_king_reveal(page)
        page.evaluate("""()=>{
            window.sampledKing=[];
            const original=gull;
            gull=(x,y,pose,carry,king,...rest)=>{
                if(king) sampledKing.push({x,y,pose,carry});
                return original(x,y,pose,carry,king,...rest);
            };
            __test.step(10);__test.draw();
        }""")
        page.locator('#next').tap()
        page.evaluate('__test.draw()')
        page.set_viewport_size({'width': 320, 'height': 568})
        page.evaluate('__test.step(45);__test.draw()')
        while page.locator('#dialog').is_visible():
            page.locator('#next').tap()
            if page.locator('#dialog').is_visible():
                page.evaluate('__test.draw()')
        samples = page.evaluate('sampledKing')
        self.assertEqual(samples[0], samples[1])
        self.assertEqual(samples[0]['pose'], 'glide')
        self.assertLess(samples[2]['x'], samples[0]['x'])
        self.assertTrue(all(item == samples[2] for item in samples[2:]), samples)
        self.assertEqual(samples[2]['pose'], 'idle')
        self.assertTrue(all(item['carry'] for item in samples))
        page.reload()
        page.locator('#continue').tap()
        page.evaluate('__test.place(boss.x-150);__test.step()')
        self.assertFalse(page.locator('#dialog').is_visible())

    def test_polish_king_departs_once_after_catch_and_stays_gone_on_continue(self):
        page = self.open_page()
        self.enter_king_reveal(page)
        frames = page.evaluate("""()=>{
            __test.skip();
            const original=gull, poses=[];
            gull=(x,y,pose,carry,king,...rest)=>{
                if(king) poses.push({pose,carry,x});
                return original(x,y,pose,carry,king,...rest);
            };
            const sample=()=>{poses.length=0;__test.draw();return poses.slice();};
            boss.hp=1;boss.phase=2;
            __test.place(kingPosition().x-30);
            __test.action('bark');
            const down=sample();
            __test.place(fallenToy().x);
            __test.action('bark');
            __test.step(38);
            const departure=sample();
            const catchTime=boss.caughtAt;
            __test.action('bark');
            __test.step(18);
            const farther=sample();
            __test.step(85);
            return {down,departure,farther,gone:sample(),sameCatch:catchTime===boss.caughtAt};
        }""")
        self.assertEqual([item['pose'] for item in frames['down']], ['defeated'])
        self.assertEqual([item['pose'] for item in frames['departure']], ['glide'])
        self.assertFalse(frames['departure'][0]['carry'])
        self.assertGreater(frames['farther'][0]['x'], frames['departure'][0]['x'])
        self.assertEqual(frames['gone'], [])
        self.assertTrue(frames['sameCatch'])
        page.reload()
        page.locator('#continue').click()
        self.assertTrue(page.evaluate('boss.dead && boss.toyTaken'))
        self.assertEqual(page.evaluate("""()=>{
            let count=0; const original=gull;
            gull=(...args)=>{if(args[4]) count++;return original(...args);};
            __test.draw();
            return count;
        }"""), 0)

    def test_polish_full_reunion_cast_persists_through_dialogue(self):
        page = self.open_page('portrait')
        self.start(page)
        page.evaluate("""()=>{
            __test.load(9);__test.skip();__test.prepareExit();gate.done=true;
            Object.assign(boss,{introduced:true,dead:true,toyTaken:true,hp:0});
            __test.place(world.length-58);__test.step();__test.action('bark');__test.skip();
            window.staged=[];
            const drawPerson=person, drawDog=dog, drawCompanion=drawRalph;
            person=(name,x,y,...args)=>{staged.push([name,x,y]);return drawPerson(name,x,y,...args);};
            dog=(x,y,...args)=>{staged.push(['Jake',x,y]);return drawDog(x,y,...args);};
            drawRalph=(x,y,...args)=>{staged.push(['Ralph',x,y]);return drawCompanion(x,y,...args);};
        }""")
        expected = page.evaluate('Object.keys(APPROVED_CAST).sort()')
        self.assertEqual(len(expected),21)
        first = None
        speakers = set()
        while page.evaluate('dialog?.lines===FINALE && dialog.i<BEACH_DIALOGUE.length'):
            speakers.add(page.locator('#speaker').inner_text())
            cast = page.evaluate('()=>{staged.length=0;__test.draw();return staged.slice();}')
            self.assertEqual(sorted(name.lower() for name,_,_ in cast), expected)
            if first is None:
                first = cast
            self.assertEqual(cast, first)
            page.locator('#next').tap()
        self.assertGreaterEqual(len(speakers), 9)
        self.assertIn('Ian',speakers)
        self.assertEqual(page.locator('#speaker').inner_text(), 'Adrian')
        self.assertEqual(page.evaluate("""()=>{
            staged.length=0;__test.draw();return staged.map(([name])=>name);
        }"""), ['Grandma', 'Adrian', 'Sandie', 'Jake'])
        page.locator('#skip').tap()
        page.click('#skipGoodnight')
        self.assertTrue(page.locator('#end').is_visible())

    def test_polish_runtime_rider_and_ralph_cels(self):
        page = self.open_page()
        self.start(page)
        painted = page.evaluate("""()=>{
            const original=paintArt; let keys=[];
            paintArt=(key,...args)=>{keys.push(key);return original(key,...args);};
            const sample=()=>{keys=[];__test.draw();return keys.slice();};
            __test.load(2);
            const josh=sample();
            __test.skip();__test.place(1410);raceX=p.x+42;world.raceStart=0;levelTime=.6;
            const rider=sample();
            __test.load(8);__test.skip();__test.place(290);ralph.x=240;t=0;
            const idle=sample();
            ralph.vx=32;
            const walk=sample();
            ralph.vx=142;ralph.x=255;
            const run=sample();
            ralph.x+=5.2;
            const runNext=sample();
            const dimensions=[imgs.v13_ralph_run.naturalWidth,imgs.v13_ralph_run.naturalHeight];
            return {josh,rider,idle,walk,run,runNext,dimensions,
                    legacy:('npc_josh' in imgs || 'ralph_idle0' in imgs)};
        }""")
        self.assertTrue(any(key=='def_idle_josh' for key in painted['josh']))
        self.assertIn('hd_def_josh_rider', painted['rider'])
        self.assertIn('def_yamaha', painted['rider'])
        self.assertIn('v13_ralph_idle', painted['idle'])
        self.assertIn('v13_ralph_walk', painted['walk'])
        self.assertIn('v13_ralph_run', painted['run'])
        self.assertIn('v13_ralph_walk', painted['runNext'])
        self.assertEqual(painted['dimensions'], [224, 168])
        self.assertFalse(painted['legacy'])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(EndingPolish(name) for name in loader.getTestCaseNames(EndingPolish)
                              if name.startswith('test_polish_'))
