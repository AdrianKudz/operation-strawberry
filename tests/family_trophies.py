"""Trigger, migration, presentation and artwork checks for the 1.1 collection."""
import json
import unittest

import milestone1 as baseline
from milestone2_checks import PROBE


class FamilyTrophies(baseline.MilestoneOne):
    def has(self,page,trophy):
        return trophy in self.snap(page)['trophies']

    def test_opening_physical_keys_and_transit(self):
        page=self.open_page('portrait')
        page.tap('#start')
        page.tap('#startAdventure')
        self.assertFalse(self.has(page,'adventure-begins'))
        page.tap('#skip')
        self.assertTrue(self.has(page,'adventure-begins'))
        page.evaluate("""()=>{
            world.stops.add('cushion');__test.place(760);__test.action('bark');
            __test.place(918);__test.action('bark');__test.step(9);
        }""")
        self.assertFalse(self.has(page,'key-investigator'))
        page.evaluate('__test.step(33)')
        self.assertTrue(self.has(page,'key-investigator'))
        page.evaluate("""()=>{
            __test.place(gate.x);__test.action('bark');__test.skip();
            world.stops.add('garden');__test.place(2420);__test.action('bark');__test.step(48);
        }""")
        self.assertFalse(self.has(page,'all-aboard'))
        page.evaluate('__test.place(TRANSIT_DOOR);__test.step(50)')
        self.assertTrue(self.has(page,'all-aboard'))

    def test_race_completion_and_race_win_are_distinct(self):
        page=self.open_page();self.start(page)
        for lost in (True,False):
            page.evaluate("""lost=>{
                __test.load(2,null,{skipIntro:true});__test.place(RACE_START_X);__test.action('bark');
                __test.step(110);__test.prepareGate();__test.place(gate.x);__test.action('dash');__test.step(1);
                __test.prepareExit();world.rivalFinished=lost;
            }""",lost)
            self.assertFalse(self.has(page,'born-to-be-wild'))
            if lost:self.assertFalse(self.has(page,'two-wheels-good'))
            page.evaluate('__test.place(world.length-55);__test.step(1)')
            self.assertTrue(self.has(page,'two-wheels-good'))
            self.assertEqual(self.has(page,'born-to-be-wild'),not lost)

    def test_recording_needs_three_different_samples(self):
        page=self.open_page();self.start(page)
        page.evaluate("""()=>{
            __test.load(3,null,{skipIntro:true});world.stops.add('curtains');
            finishStop(CHAPTER_STOPS[3][1]);finishStop(CHAPTER_STOPS[3][1]);
            finishStop(CHAPTER_STOPS[3][2]);
        }""")
        self.assertFalse(self.has(page,'barking-mad'))
        self.assertEqual(page.evaluate("trophyProgress(TROPHY_INDEX.get('barking-mad'))"),2)
        page.evaluate('finishStop(CHAPTER_STOPS[3][3])')
        self.assertTrue(self.has(page,'barking-mad'))

    def test_workshop_meeting_and_bridge_usability(self):
        page=self.open_page('portrait');self.start(page)
        page.evaluate('__test.load(4)')
        self.assertFalse(self.has(page,'meet-master-builder'))
        self.assertTrue(page.locator('#portrait').evaluate("el=>el.src===ART.full_ian_puzzled"))
        page.tap('#skip')
        self.assertTrue(self.has(page,'meet-master-builder'))
        page.evaluate("__test.place(gate.x);__test.action('bark')")
        self.assertFalse(self.has(page,'brick-by-brick'))
        page.evaluate("__test.prepareGate();__test.place(gate.x);__test.action('bark');__test.step(49)")
        self.assertEqual(page.evaluate('world.brickClick'),3)
        self.assertFalse(page.evaluate('world.brickBridgeReady'))
        self.assertFalse(self.has(page,'brick-by-brick'))
        page.tap('#skip')
        self.assertTrue(page.evaluate('world.brickBridgeReady'))
        self.assertTrue(self.has(page,'brick-by-brick'))
        self.assertTrue(page.evaluate("world.platforms.filter(q=>q.behavior==='bridge').every(q=>q.y===q.baseY)"))

    def test_cardio_reps_unlock_only_after_four_successes(self):
        page=self.open_page();self.start(page)
        page.evaluate("""()=>{
            __test.load(5,null,{skipIntro:true});__test.prepareGate();completeGate();__test.skip();
            const belt=world.platforms.find(q=>q.kind==='treadmill'&&q.x>1650);
            __test.place(belt.x+belt.w/2,belt.y-12,0,140);__test.step(17);
            __test.step(145);
        }""")
        self.assertEqual(page.evaluate('world.cardio.cleared'),0)
        self.assertFalse(self.has(page,'no-pain-no-treats'))
        page.evaluate("""()=>{
            for(let i=0;i<600&&world.cardio&&world.cardio.cleared<3;i++){
                if(2.35-world.cardio.elapsed%2.35<.32&&world.cardio.height===0) __test.action('jump');
                __test.step();
            }
        }""")
        self.assertFalse(self.has(page,'no-pain-no-treats'))
        page.evaluate("""()=>{
            for(let i=0;i<150&&world.cardio;i++){
                if(2.35-world.cardio.elapsed%2.35<.32&&world.cardio.height===0) __test.action('jump');
                __test.step();
            }
        }""")
        self.assertTrue(self.has(page,'no-pain-no-treats'))

    def test_theatre_performance_and_perfect_routine(self):
        page=self.open_page();self.start(page)
        for mistakes in (True,False):
            page.evaluate("""miss=>{
                __test.load(6,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);__test.step();
                if(miss) __test.action('bark');
                while(dance.i<dance.sequence.length-1){
                    __test.action(dance.sequence[dance.i]);__test.step(85);
                }
            }""",mistakes)
            self.assertFalse(self.has(page,'strictly-come-barking'))
            if mistakes:self.assertFalse(self.has(page,'paws-and-applause'))
            page.evaluate('__test.action(dance.sequence[dance.i])')
            self.assertTrue(self.has(page,'paws-and-applause'))
            self.assertEqual(self.has(page,'strictly-come-barking'),not mistakes)

    def test_mali_barks_and_hidden_sock(self):
        page=self.open_page();self.start(page)
        page.evaluate("""()=>{
            __test.load(7,null,{skipIntro:true});__test.place(350,FLOOR-42);
            __test.action('bark');__test.place(30);__test.action('bark');
            __test.place(125);__test.action('bark');__test.action('bark');
        }""")
        self.assertFalse(self.has(page,'literally-nobody-asked'))
        self.assertFalse(self.has(page,'sock-thief'))
        page.evaluate("__test.action('bark')")
        self.assertTrue(self.has(page,'literally-nobody-asked'))
        page.evaluate("world.stops.add('phone');world.stops.add('underbed');__test.place(350);__test.action('bark');__test.step(18)")
        self.assertTrue(self.has(page,'sock-thief'))

    def test_valid_goal_and_optional_ralph_contact(self):
        page=self.open_page();self.start(page)
        page.evaluate("""()=>{
            __test.load(8,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x-100);
            Object.assign(ball,{x:ball.goal-3,v:350,loft:65});__test.step(1);
        }""")
        self.assertFalse(self.has(page,'play-up-pompey'))
        page.evaluate('Object.assign(ball,{x:ball.goal-3,v:350,loft:0});__test.step(1)')
        self.assertTrue(self.has(page,'play-up-pompey'))
        page.evaluate("__test.skip();world.stops.add('flag');__test.place(PAW_GREETING_X);ralph.x=p.x-120;__test.action('bark');__test.step(20)")
        self.assertFalse(self.has(page,'mans-best-friend'))
        page.evaluate("ralph.x=p.x-35;__test.action('bark');__test.step(20)")
        self.assertTrue(self.has(page,'mans-best-friend'))

    def test_spoilery_trophies_wait_for_binoculars_beach_and_reunion(self):
        page=self.open_page();self.start(page)
        page.evaluate("__test.load(9,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);__test.action('bark')")
        self.assertFalse(self.has(page,'eagle-eyes'))
        page.click('#next')
        self.assertTrue(self.has(page,'eagle-eyes'))
        page.evaluate('__test.skip();__test.place(COAST_START+16);__test.step()')
        self.assertFalse(self.has(page,'beach-day'))
        page.evaluate('__test.place(BEACH_ARENA+16);__test.step()')
        self.assertTrue(self.has(page,'beach-day'))
        page.evaluate("Object.assign(boss,{hp:0,introduced:true,dead:true,toyTaken:true});ending()")
        self.assertFalse(self.has(page,'very-good-boy'))
        page.click('#skip')
        self.assertTrue(self.has(page,'very-good-boy'))

    def test_boss_damage_persists_and_clean_full_attempt_earns_flawless(self):
        page=self.open_page();self.start(page)
        setup="""()=>{
            __test.load(9,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);
            __test.action('bark');__test.skip();__test.place(boss.x-136);__test.step();__test.skip();
        }"""
        page.evaluate(setup)
        page.evaluate("boss.hp=2;__test.hit(boss.x,'Test damage in the arena')")
        self.assertFalse(page.evaluate('readSave().bossClean'))
        page.reload();page.click('#continue')
        self.assertFalse(self.snap(page)['bossClean'])
        for clean in (False,True):
            if clean:page.evaluate(setup)
            page.evaluate("""()=>{
                for(let i=0;i<3&&boss.hp;i++){boss.phase=2;__test.place(kingPosition().x-22);__test.action('bark');}
            }""")
            self.assertTrue(self.has(page,'get-off-my-strawberry'))
            self.assertEqual(self.has(page,'flawless-fur'),clean)

    def test_invoice_awards_high_and_no_damage_across_adventures(self):
        page=self.open_page();self.start(page)
        page.evaluate("""()=>{
            __test.load(1,null,{skipIntro:true});__test.prepareExit();gate.done=true;
            __test.place(1190,194);__test.action('dash');__test.step();
        }""")
        self.assertEqual(self.snap(page)['damage'],450)
        self.assertFalse(self.has(page,'financial-liability'))
        page.evaluate("__test.place(1920);__test.action('dash');__test.step()")
        self.assertTrue(self.has(page,'financial-liability'))
        page.evaluate("""()=>{
            __test.prepareGate();__test.place(gate.x);__test.action('bark');__test.skip();
            __test.prepareExit();__test.place(world.length-55);__test.step();
        }""")
        self.assertFalse(self.has(page,'model-citizen'))
        page.evaluate('mainMenu()');page.click('#start');page.click('#confirmNewGame');page.click('#startAdventure');page.click('#skip')
        page.evaluate("""()=>{
            __test.load(1,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);
            __test.action('bark');__test.skip();__test.prepareExit();__test.place(world.length-55);__test.step();
        }""")
        self.assertTrue(self.has(page,'model-citizen'))
        self.assertTrue(self.has(page,'financial-liability'))

    def test_ian_jokes_count_punchlines_and_distinct_jokes(self):
        page=self.open_page();self.start(page)
        page.evaluate("__test.load(4);__test.skip();__test.place(WORKSHOP_START.ian);__test.action('bark')")
        page.click('#skip')
        self.assertEqual(self.snap(page)['jokes'],0)
        page.evaluate("__test.action('bark')")
        self.assertFalse(self.snap(page)['dialog'])
        spoken=[]
        for number in range(1,5):
            page.evaluate("__test.step(167);__test.action('bark');while(dialog&&$('portrait').dataset.mood!=='laughing')__test.next()")
            self.assertEqual(page.locator('#speaker').inner_text(),'Ian')
            self.assertEqual(page.locator('#portrait').get_attribute('data-mood'),'laughing')
            spoken.append(page.locator('#words').inner_text())
            self.assertEqual(self.snap(page)['jokes'],number)
            self.assertEqual(self.has(page,'dad-joke-survivor'),number>=3)
            page.click('#skip')
        self.assertEqual(len(set(spoken)),4)
        page.evaluate("__test.step(167);__test.action('bark');__test.next();__test.next()")
        self.assertEqual(self.snap(page)['jokes'],4)

    def test_secrets_and_platinum_derive_from_unique_evidence(self):
        page=self.open_page();self.start(page)
        for chapter in range(10):
            page.evaluate("""chapter=>{
                __test.load(chapter,null,{skipIntro:true});discover(world.secret[2]);discover(world.secret[2]);
            }""",chapter)
            self.assertEqual(self.has(page,'super-sniffer'),chapter==9)
        page.evaluate("""()=>{
            const all=freshTrophyProfile();
            for(const {id} of TROPHY_CATALOGUE) if(!['model-citizen','operation-complete'].includes(id)) all.earned[id]=null;
            Object.assign(all,{secrets:SECRET_IDS,recordings:RECORDING_IDS,jokes:IAN_JOKE_IDS.slice(0,3)});
            importTrophyHistory(null,all);
        }""")
        self.assertFalse(self.has(page,'operation-complete'))
        self.assertEqual(page.evaluate("trophyProgress(TROPHY_INDEX.get('operation-complete'))"),24)
        page.evaluate("""()=>{
            __test.load(1,null,{skipIntro:true});__test.prepareGate();__test.place(gate.x);
            __test.action('bark');__test.skip();__test.prepareExit();__test.place(world.length-55);__test.step();
        }""")
        self.assertTrue(self.has(page,'operation-complete'))
        self.assertEqual(len(self.snap(page)['trophies']),26)
        self.assertIsNotNone(page.evaluate("trophyProfile.earned['operation-complete']"))

    def test_old_backups_merge_without_losing_new_progress_or_inventing_dates(self):
        page=self.open_page();self.start(page)
        page.evaluate('mainMenu()');page.click('#saveBackup')
        historical={'game':'operation-strawberry','format':1,'save':{'idx':2,'version':1,'damage':502,
            'achievements':['Financial Liability','Model Citizen','Race winner','A Very Good Boy','Literally Nobody Asked'],
            'secrets':['Quality Control','Lost Property','Made up secret']}}
        page.locator('#backupFile').set_input_files({'name':'v1.json','mimeType':'application/json','buffer':json.dumps(historical).encode()})
        page.click('#restoreBackup')
        actual=page.evaluate('trophyProfile')
        self.assertEqual(set(actual['earned']),{'adventure-begins','financial-liability','model-citizen',
            'born-to-be-wild','very-good-boy','literally-nobody-asked','sock-thief'})
        self.assertEqual(actual['secrets'],['ironing','sock'])
        for identifier,date in actual['earned'].items():
            if identifier!='adventure-begins':self.assertIsNone(date)
        page.click('#saveBackup')
        with page.expect_download() as export:
            page.click('#downloadBackup')
        payload=json.loads(export.value.path().read_text())
        self.assertEqual(payload['format'],2)
        self.assertEqual(payload['trophies'],actual)
        fresh=self.open_page('portrait');fresh.tap('#saveBackup')
        fresh.locator('#backupFile').set_input_files(export.value.path())
        fresh.tap('#restoreBackup');fresh.reload()
        self.assertEqual(fresh.evaluate('trophyProfile'),actual)

    def test_cabinet_styles_navigation_and_pause_boundary(self):
        for size in ('small-portrait','large-portrait','landscape','desktop'):
            with self.subTest(size=size):
                page=self.open_page(size)
                page.click('#menuTrophies')
                self.assertEqual(page.locator('.trophy-entry').count(),26)
                self.assertEqual(page.locator('#trophySummary').inner_text(),'0 / 26 earned · 0%')
                page.locator('[data-trophy="flawless-fur"]').scroll_into_view_if_needed()
                self.assertIn('Hidden trophy',page.locator('[data-trophy="flawless-fur"]').inner_text())
                page.check('#trophySpoilers')
                self.assertIn('Flawless Fur',page.locator('[data-trophy="flawless-fur"]').inner_text())
                page.click('[data-trophy="flawless-fur"]')
                self.assertTrue(page.locator('#trophyDetailTitle').evaluate('el=>el===document.activeElement'))
                page.keyboard.press('Escape')
                self.assertTrue(page.locator('#menuTrophies').evaluate('el=>el===document.activeElement'))
                self.start(page);page.click('#pause');page.click('#pauseTrophies')
                self.assertEqual(page.locator('#trophyCount-bronze').inner_text(),'1')
                page.click('[data-filter="earned"]')
                self.assertEqual(page.locator('.trophy-entry').count(),1)
                before=self.snap(page)
                page.keyboard.press('ArrowRight');page.evaluate('__test.step(60)')
                self.assertEqual(self.snap(page),before)
                page.click('#closeTrophies')
                self.assertTrue(page.locator('#paused').is_visible())
                page.click('#resume')
                self.assertFalse(self.snap(page)['paused'])

    def test_queued_trophies_reduced_motion_and_mute(self):
        page=self.open_page();page.click('#start');page.click('#startAdventure')
        page.evaluate("""()=>{
            changeOption('motion','reduced');changeOption('muted',true);
            earnTrophy('key-investigator');earnTrophy('all-aboard');__test.step(20);
        }""")
        self.assertFalse(page.locator('#trophyToast').is_visible())
        page.click('#skip');page.evaluate('__test.step(2)')
        self.assertEqual(page.locator('#trophyToastName').inner_text(),'Key Investigator')
        self.assertEqual(page.locator('#trophyToast').evaluate('el=>getComputedStyle(el).animationName'),'none')
        self.assertTrue(page.evaluate('__test.audio().muted'))
        page.evaluate('__test.step(275)')
        self.assertEqual(page.locator('#trophyToastName').inner_text(),'All Aboard')
        page.reload()
        self.assertFalse(page.locator('#trophyToast').is_visible())
        self.assertTrue(self.has(page,'key-investigator'))

    def test_original_trophy_cues_are_audible_and_respect_effects_and_mute(self):
        page=self.open_page(live=True,init=PROBE)
        page.click('#audioCheck')
        page.wait_for_function("__test.audio()?.state==='running'")
        page.evaluate("changeOption('music',0);AUDIO.quiet()")
        page.wait_for_timeout(250)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        cues={}
        for tier in ('bronze','silver','gold','platinum'):
            page.evaluate('tier=>AUDIO.trophy(tier)',tier)
            page.wait_for_function('window.outputRms() > .001',polling=12,timeout=3000)
            cues[tier]=page.evaluate('window.outputRms()')
            page.evaluate('AUDIO.quiet()')
            page.wait_for_timeout(230)
        page.evaluate("changeOption('effects',0);AUDIO.trophy('platinum',true)")
        page.wait_for_timeout(85)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        page.evaluate("changeOption('effects',85);changeOption('muted',true);AUDIO.trophy('gold')")
        page.wait_for_timeout(85)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        print('Original trophy cue RMS',json.dumps(cues),flush=True)

    def test_artwork_cast_and_badges_are_native_and_distinct(self):
        page=self.open_page();self.settle_art(page);self.start(page)
        result=page.evaluate("""()=>{
            const a=APPROVED_CAST.ian;
            const portraits=Object.values(a.expressions).map(key=>[imgs[key].naturalWidth,imgs[key].naturalHeight]);
            const frames=Object.keys(imgs).filter(key=>/^hd_(?:def_idle_ian|ian_)/.test(key));
            const valid=frames.every(key=>imgs[key].naturalWidth===256&&imgs[key].naturalHeight===256);
            const badges=TROPHY_CATALOGUE.map(entry=>entry.icon);
            return {portraits,frames:frames.length,valid,cast:Object.keys(APPROVED_CAST).length,
                badges:badges.every(key=>imgs[key].naturalWidth===96&&imgs[key].naturalHeight===96),
                distinct:new Set(badges.map(key=>ART[key])).size,
                workshop:LEVELS[4].cast,theatre:LEVELS[6].cast,credit:CREDIT_SCENES.filter(([name])=>name==='Ian').length};
        }""")
        self.assertEqual(result['portraits'],[[218,252]]*6)
        self.assertGreaterEqual(result['frames'],22)
        self.assertTrue(result['valid'] and result['badges'])
        self.assertEqual(result['distinct'],26)
        self.assertEqual(result['cast'],21)
        self.assertEqual(result['workshop'],['Dave','Ian'])
        self.assertEqual(result['theatre'][:2],['George','Katie'])
        self.assertEqual(result['credit'],1)


def load_tests(loader,tests,pattern):
    return unittest.TestSuite(FamilyTrophies(name) for name in loader.getTestCaseNames(FamilyTrophies)
                              if name in FamilyTrophies.__dict__ and name.startswith('test_'))
