"""Rendered playtest correction regressions."""
import unittest

import milestone1 as baseline


class Props(baseline.MilestoneOne):
    def test_props_race_and_workshop_ground_clearance(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            __test.load(2,null,{skipIntro:true});gate.done=true;__test.prepareExit();
            const ramp=world.platforms.find(q=>q.kind==='ramp'&&q.x===2148);
            const tyre=world.platforms.find(q=>q.kind==='tyre'&&q.x>ramp.x+ramp.w);
            const gap=tyre.x+tyre.artOffset-tyre.visualWidth/2-ramp.x-ramp.w;
            __test.place(tyre.x-22);__test.move('right');__test.step(32);
            const solid=Math.abs(p.x+p.w/2-tyre.x)<.03&&p.ground;
            __test.place(ramp.x-32);__test.move('right');
            __test.step(72);
            const launches=Number.isFinite(p.rampAt);
            __test.load(4,null,{skipIntro:true});
            const readable=[80,1000,1480,2420].every(position=>{
                renderX=position;
                return ['Dave','Ian'].every(name=>world.platforms.every(q=>
                    Math.abs(q.x+q.artOffset-workshopSpot(name))>=q.visualWidth/2+12));
            });
            return {gap,solid,launches,readable,total:TREAT_IDS.size};
        }""")
        self.assertGreater(result['gap'], 20, result)
        self.assertTrue(result['solid'] and result['launches'] and result['readable'], result)
        self.assertEqual(result['total'],145)

    def test_props_belt_bench_and_safe_spring_rebound(self):
        page = self.open_page('portrait')
        self.start(page)
        result = page.evaluate("""()=>{
            const gym=()=>__test.load(5,null,{skipIntro:true});
            gym();
            const first=kind=>world.platforms.find(q=>q.kind===kind);
            const belt=first('treadmill'), bench=first('bench');
            __test.place(belt.x-27);__test.move('right');__test.step(28);
            const blocked=p.x+p.w/2<=belt.x+.02;
            __test.move('');
            __test.place(belt.x+40,belt.y-5,0,160);__test.step(5);
            const contact=p.support===belt&&p.y===belt.y;
            const stood=p.x;
            __test.step(12);
            const beltDrifts=p.support===belt&&p.x<stood-3;
            __test.place(bench.x+28,bench.y-6,0,140);__test.step(6);
            const benchContact=p.support===bench&&p.y===bench.y;
            gym();
            __test.place(93);__test.action('jump',true);
            let normal=FLOOR;
            for(let i=0;i<43;i++){__test.step();normal=Math.min(normal,p.y);}
            const ball=first('ball');
            __test.place(ball.x+ball.w/2,ball.y-10,0,180);
            let spring=FLOOR;
            for(let i=0;i<36;i++){__test.step();spring=Math.min(spring,p.y);}
            const rebounds=[];
            for(const direction of [1,-1]){
                gym();
                const q=first('ball');
                __test.place(direction>0?q.x-18:q.x+q.w+18);
                __test.move(direction>0?'right':'left');
                for(let i=0;i<35&&q.impactAt===undefined;i++) __test.step();
                const impact=q.impactAt;
                const backwards=Number.isFinite(impact)&&direction*p.vx<0;
                __test.step(65);
                rebounds.push(backwards&&q.impactAt===impact&&p.health===3);
            }
            __test.fail();
            return {blocked,contact,beltDrifts,benchContact,normal,spring,rebounds,health:p.health,still:!p.rebound&&!p.ballLift};
        }""")
        for name in ('blocked','contact','beltDrifts','benchContact','still'):
            self.assertTrue(result[name],result)
        self.assertLess(result['spring'],result['normal']-45,result)
        self.assertEqual(result['rebounds'],[True,True],result)
        self.assertEqual(result['health'],3)

    def test_props_ralph_joins_speaks_and_stays_after_louisa_leaves(self):
        page = self.open_page('landscape')
        self.start(page)
        page.evaluate("""()=>{
            __test.load(8,null,{skipIntro:true});__test.place(195);__test.step(12);
        }""")
        self.assertEqual(page.evaluate('ralph.x'),248)
        page.evaluate('__test.place(272)')
        page.locator('[data-control=bark]').tap()
        page.locator('#next').tap()
        self.assertEqual(page.locator('#speaker').text_content(),'Ralph — thoughts')
        self.assertEqual(page.locator('#portrait').get_attribute('data-mood'),'excited')
        self.assertTrue(page.locator('#portrait').evaluate('el=>el.src===ART.full_ralph_surprised'))
        page.locator('#skip').tap()
        page.evaluate("""()=>{
            gate.done=true;
            __test.prepareExit();world.stops.delete('goodbye');
            __test.place(PAW_GREETING_X);ralph.x=p.x-30;
        }""")
        page.locator('[data-control=bark]').tap()
        page.evaluate('__test.step(19)')
        self.assertIn('mans-best-friend',self.snap(page)['trophies'])
        page.locator('#skip').tap()
        page.evaluate('__test.place(2632);__test.step()')
        self.assertIn('Stay with Jake',page.locator('#words').text_content())
        page.locator('#skip').tap()
        page.evaluate("__test.place(2745);__test.step(48)")
        self.assertTrue(page.evaluate("world.stops.has('goodbye')&&ralph.x>2600&&p.x<world.length"))
        page.reload()
        page.locator('#continue').tap()
        self.assertTrue(page.evaluate("world.ralphGreetingDone&&world.stops.has('goodbye')"))


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        Props(name) for name in loader.getTestCaseNames(Props) if name.startswith('test_props_')
    )
