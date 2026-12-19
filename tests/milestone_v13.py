"""Playtest acceptance for 1.3, including the session's highest-risk save transitions."""
import unittest
import milestone1 as baseline


class PlaytestPolish(baseline.MilestoneOne):
    def test_v13_instructions_keyboard_and_continue(self):
        page = self.open_page()
        page.click('#start')
        self.assertTrue(page.locator('#howToPlay').is_visible())
        self.assertFalse(page.locator('#dialog').is_visible())
        self.assertEqual(page.locator('#howToPlay header img').get_attribute('src'),
                         page.evaluate('ART.approved_jake_stand'))
        page.click('#startAdventure')
        page.click('#skip')
        page.keyboard.down('ArrowRight')
        page.keyboard.down('Space')
        page.evaluate('__test.step(6)')
        self.assertTrue(page.evaluate("p.bark>0&&p.y===FLOOR&&p.x>40&&scrollY===0"))
        self.assertEqual(set(self.snap(page)['input']), {'right', 'bark'})
        page.keyboard.up('Space')
        for key in ('w', 'ArrowUp'):
            page.evaluate('__test.place(40)')
            page.keyboard.down(key)
            page.evaluate('__test.step(10)')
            self.assertLess(self.snap(page)['y'], 205)
            page.keyboard.up(key)
        page.keyboard.up('ArrowRight')
        page.keyboard.press('Escape')
        page.click('#pauseControls')
        self.assertTrue(page.locator('#closeInstructions').is_visible())
        page.click('#closeInstructions')
        self.assertTrue(page.locator('#paused').is_visible())
        page.click('#home')
        page.click('#continue')
        self.assertFalse(page.locator('#howToPlay').is_visible())

    def test_v13_two_mic_takes_count_as_one_studio_sample(self):
        page = self.open_page()
        self.start(page)
        first=page.evaluate("""()=>{
            __test.load(3,null,{skipIntro:true});
            world.stops.add('curtains');world.stops.add('bass');chapterClue('bass');
            __test.place(867);__test.action('bark');
            return [world.vocalFirstTake,world.stops.has('bark'),clueCount,stopObjective()];
        }""")
        self.assertEqual(first, [True,False,1,'Bark again for the final vocal take'])
        page.reload()
        page.click('#continue')
        result=page.evaluate("""()=>{
            const fx=[],normal=AUDIO.effect;
            AUDIO.effect=kind=>{fx.push(kind);normal(kind);};
            __test.place(867);__test.action('bark');
            return [world.stops.has('bark'),clueCount,world.vocalPulse>levelTime,fx.includes('vocal-playback')];
        }""")
        self.assertEqual(result, [True,2,True,True])

    def test_v13_coast_gate_and_left_edge_of_boss_are_physical(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            __test.load(9,null,{skipIntro:true});
            __test.place(COAST_GATE_X-5);__test.move('right');__test.step(20);
            const blocked=p.x===COAST_GATE_X&&!boss.introduced&&routeObstruction().id==='coast-gate';
            __test.prepareGate();__test.place(gate.x);__test.action('bark');__test.skip();
            __test.place(boss.x-150);__test.step();const introduced=dialog?.lines===BOSS_INTRO;
            __test.skip();__test.move('left');__test.step(160);
            const active=p.x===arenaRear().limit&&boss.introduced&&boss.phase===1&&!dialog;
            const timer=boss.time;__test.step(7);const ticking=boss.time>timer;
            __test.fail();const retry=p.x===boss.x-ARENA_RESPAWN_OFFSET;
            return {blocked,introduced,active,ticking,retry,health:p.health};
        }""")
        self.assertTrue(all(result[key] for key in ('blocked','introduced','active','ticking','retry')), result)
        self.assertEqual(result['health'],3)

    def test_v13_boss_save_migrates_before_during_and_after_fight(self):
        page = self.open_page()
        self.start(page)
        cases=page.evaluate("""()=>{
            const restored=(data)=>{
                __test.load(9,{version:1,idx:9,introSeen:true,checkpoint:2600,...data});
                const value=[gate.done,boss.introduced===true,boss.hp,boss.toyTaken===true,p.x];
                __test.step();
                return {value,state,dialog:dialog?.lines===BOSS_INTRO};
            };
            return {
                pre:restored({gateDone:false}),
                midView:restored({gateDone:true,binocularsUsed:false,stops:['remote','clutter','scarf']}),
                approach:restored({gateDone:true,checkpoint:2320}),
                midFight:restored({gateDone:true,bossIntroduced:true,bossHp:2,checkpoint:1940}),
                victory:restored({gateDone:true,bossIntroduced:true,bossHp:0,toyTaken:false,checkpoint:1940}),
                toy:restored({gateDone:true,bossIntroduced:true,bossHp:0,toyTaken:true,checkpoint:1940}),
                finished:restored({gateDone:true,bossIntroduced:true,bossHp:0,toyTaken:true,finale:true,completed:true})
            };
        }""")
        self.assertEqual(cases['pre']['value'][:4],[False,False,3,False])
        self.assertEqual(cases['midView']['value'][:4],[False,False,3,False])
        self.assertEqual(cases['approach']['value'][:4],[True,False,3,False])
        self.assertEqual(cases['midFight']['value'],[True,True,2,False,2481])
        self.assertFalse(cases['midFight']['dialog'])
        self.assertEqual(cases['victory']['value'],[True,True,0,False,2481])
        self.assertGreater(cases['toy']['value'][4], 2800)
        self.assertEqual(cases['finished']['state'],'end')

    def test_v13_sock_reveal_requires_contact_before_trophy(self):
        page = self.open_page()
        self.start(page)
        page.evaluate("""()=>{
            __test.load(7,null,{skipIntro:true});world.stops.add('phone');world.stops.add('underbed');
            __test.place(310);__test.action('bark');__test.step(22);
        }""")
        self.assertTrue(page.evaluate('world.sockRevealed'))
        self.assertNotIn('sock-thief', self.snap(page)['trophies'])
        page.reload()
        page.click('#continue')
        self.assertTrue(page.evaluate('world.sockRevealed'))
        page.evaluate('__test.place(world.secret[0]);__test.step()')
        self.assertIn('sock-thief', self.snap(page)['trophies'])
        self.assertFalse(page.evaluate('world.sockRevealed'))

    def test_v13_rendered_jake_and_revised_props(self):
        page = self.open_page()
        self.settle_art(page)
        rendered=page.evaluate("""()=>{
            const art=[],paint=paintArt;
            paintArt=(key,...args)=>{art.push(key);return paint(key,...args);};
            const sample=(n,x)=>{
                art.length=0;__test.load(n,null,{skipIntro:true});__test.place(x);__test.draw();return art.slice();
            };
            __test.draw();
            const title=art.filter(key=>key.startsWith('approved_jake_'));
            const flat=sample(1,FLAT_FAN_X);
            const rug=world.platforms.find(q=>q.kind==='rug');
            const separation=FLAT_FAN_X-13.5-(rug.x+rug.artOffset+rug.visualWidth/2);
            const theatre=sample(6,260);
            const gym=sample(5,880);
            const race=sample(2,742);
            const workshop=sample(4,1850);
            return {title,flat,theatre,gym,race,workshop,separation,hazards:world.hazards.length,
                results:$('endJake').src===ART.approved_jake_toy};
        }""")
        self.assertTrue(rendered['title'] and rendered['results'])
        self.assertGreater(rendered['separation'], 10)
        self.assertIn('def_fan',rendered['flat'])
        self.assertIn('v13_flight_case',rendered['theatre'])
        self.assertIn('v13_phone',rendered['gym'])
        self.assertFalse(any(key.startswith('approved_jake_') for key in rendered['gym'][:-1]))
        self.assertIn('def_cone_new',rendered['race'])
        self.assertEqual(rendered['hazards'],0)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(PlaytestPolish(name) for name in loader.getTestCaseNames(PlaytestPolish)
                              if name.startswith('test_v13_'))
