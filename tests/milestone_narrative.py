"""Narrative Edition acceptance on desktop and mobile browser viewports."""
import unittest

import milestone1 as baseline


class Narrative(baseline.MilestoneOne):
    def test_narrative_chapter_openings_wrap_and_use_the_approved_portraits(self):
        for viewport in ('desktop', 'small-portrait', 'landscape'):
            with self.subTest(viewport=viewport):
                page = self.open_page(viewport)
                self.settle_art(page)
                self.start(page)
                errors = page.evaluate("""() => {
                    const failures = [];
                    for(let chapter=0;chapter<LEVELS.length;chapter++){
                        __test.load(chapter);
                        let text='', seen=0, steps=0;
                        while(dialog&&steps++<100){
                            const [speaker,words,mood]=dialog.lines[dialog.i];
                            const portraitNode=$('portrait');
                            const face=APPROVED_CAST[speaker.toLowerCase()]?.expressions[mood];
                            if(portraitNode.src!==(face?ART[face]:portrait(speaker)) ||
                                $('speaker').textContent!==speechName(speaker)){
                                failures.push([chapter,dialog.i,speaker,mood]);
                            }
                            text+=(text?' ':'')+$('words').textContent;
                            if($('words').scrollHeight>$('words').clientHeight+1) failures.push(['overflow',chapter,dialog.i]);
                            if(dialog.pageEnd===words.length){
                                if(text!==words) failures.push(['missing words',chapter,dialog.i,text]);
                                text='';seen++;
                            }
                            nextLine();
                        }
                        if(seen!==LEVELS[chapter].intro.length||!introSeen) failures.push(['intro',chapter,seen]);
                    }
                    return failures;
                }""")
                self.assertEqual(errors, [])
                if viewport == 'small-portrait':
                    page.evaluate("""() => {
                        __test.load(1);
                        nextLine();nextLine();nextLine();
                        __test.draw();
                    }""")
                    self.assertEqual(page.locator('#words').inner_text(), 'Hey, he’s fluffy!')
                    page.screenshot(path=baseline.OUT / 'narrative-portrait.png')
                if viewport == 'landscape':
                    page.evaluate("""() => {
                        __test.load(4);__test.skip();
                        __test.place(WORKSHOP_START.ian+44); __test.action('bark');
                        while(dialog&&dialog.i<3) nextLine();
                        __test.draw();
                    }""")
                    self.assertEqual(page.locator('#speaker').inner_text(), 'Ian')
                    page.screenshot(path=baseline.OUT / 'narrative-landscape.png')

    def test_narrative_race_outcome_and_skip_advance_through_real_controls(self):
        page = self.open_page()
        self.start(page)
        for lost in (True, False):
            page.evaluate("""lost=>{
                __test.load(2,null,{skipIntro:true});
                __test.place(RACE_START_X);
                action('bark');
                __test.step(110);
                __test.prepareGate();
                __test.place(gate.x);
                action('dash');
                __test.prepareExit();
                world.rivalFinished=lost;
                __test.place(world.length-66);
                __test.step();
                __test.draw();
            }""", lost)
            self.assertEqual(self.snap(page)['dialog'], True)
            self.assertEqual(page.evaluate('dialog.lines===RACE_WIN_OUTRO'), not lost)
            self.assertEqual('born-to-be-wild' in self.snap(page)['trophies'], not lost)
            self.assertEqual(page.locator('#portrait').get_attribute('data-mood'), 'smirk')
            if not lost:
                page.screenshot(path=baseline.OUT / 'narrative-race-win.png')
            page.keyboard.press('KeyS')
            self.assertEqual(self.snap(page)['idx'], 3)
            self.assertEqual(page.locator('#speaker').inner_text(), 'Brendan')

    def test_narrative_damage_performance_and_studio_reactions_match_state(self):
        page = self.open_page()
        self.start(page)
        results = page.evaluate("""() => {
            __test.load(1,null,{skipIntro:true});
            advance();
            const careful=dialog.lines===FLAT_CAREFUL_OUTRO;
            __test.skip();__test.load(1,null,{skipIntro:true});
            addDamage(50,'Test breakage');
            advance();
            const damaged=dialog.lines===FLAT_DAMAGE_OUTRO;
            __test.skip();__test.load(3,null,{skipIntro:true});
            const keyboard=world.platforms.find(q=>q.kind==='keyboard');
            __test.place(keyboard.x+3,keyboard.y);__test.step(8);
            const firstNote=dialogueBubble?.line===NARRATIVE_REACTIONS[4].keyboard[1];
            dialogueBubble=null;
            __test.move('right');__test.step(12);
            const repeats=dialogueBubble?.line===NARRATIVE_REACTIONS[4].keyboard[1];
            __test.load(6,null,{skipIntro:true});__test.prepareGate();
            dance={mistakes:1};completeGate();
            const recovered=dialog.lines===DANCE_RECOVERY;
            __test.skip();__test.load(8,null,{skipIntro:true});__test.prepareGate();
            ball.skilled=true;completeGate();
            const skilled=dialog.lines===FOOTBALL_SKILLED;
            return {careful,damaged,firstNote,repeats,recovered,skilled};
        }""")
        self.assertEqual(results, dict(careful=True, damaged=True, firstNote=True,
                                       repeats=False, recovered=True, skilled=True))

    def test_narrative_old_checkpoint_replays_safely_and_skip_keeps_night_scene(self):
        page = self.open_page('portrait')
        self.start(page)
        page.evaluate("""() => {
            __test.load(9,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);
            __test.action('bark');__test.skip();
            Object.assign(boss,{introduced:true,dead:true,toyTaken:true,hp:0});
            ending();
            nextLine();
        }""")
        page.reload()
        page.locator('#continue').tap()
        self.assertIn('He got it', page.locator('#words').inner_text())
        self.assertEqual(page.evaluate('dialog.i'), 0)
        page.locator('#skip').tap()
        self.assertTrue(page.locator('#goodnight').is_visible())
        self.assertIn('very-good-boy', self.snap(page)['trophies'])
        page.evaluate('__test.step(250);__test.draw()')
        page.screenshot(path=baseline.OUT / 'narrative-goodnight.png')
        page.locator('#skipGoodnight').tap()
        self.assertTrue(page.locator('#end').is_visible())
        page.reload()
        page.locator('#continue').tap()
        self.assertTrue(page.locator('#end').is_visible())


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        Narrative(name) for name in loader.getTestCaseNames(Narrative)
        if name.startswith('test_narrative_')
    )
