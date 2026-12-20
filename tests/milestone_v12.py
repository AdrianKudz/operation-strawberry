"""Acceptance tests for Version 1.2 level geometry, props and challenge routes."""
import unittest

import milestone1 as baseline


class Reconstruction(baseline.MilestoneOne):
    def test_v12_fan_reaches_bookcase_without_holding_jump(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            const trial=(boost)=>{
                __test.load(1,null,{skipIntro:true});__test.prepareExit();
                const top=world.platforms.find(q=>q.behavior==='fanShelf');
                __test.place(FLAT_FAN_X);
                __test.move('right');
                __test.action(boost?'bark':'jump',!boost);
                let high=p.y,shelf=false;
                for(let i=0;i<90;i++){
                    __test.step();
                    high=Math.min(high,p.y);
                    if(p.support===top){shelf=true;break;}
                    if(p.x-p.w/2>top.x+top.w)break;
                }
                return {high,shelf,top:top.y};
            };
            return {jump:trial(false),fan:trial(true)};
        }""")
        self.assertGreater(result['jump']['high'], result['jump']['top'], result)
        self.assertFalse(result['jump']['shelf'], result)
        self.assertLess(result['fan']['high'], result['fan']['top'] - 15, result)
        self.assertTrue(result['fan']['shelf'], result)

    def test_v12_walk_only_cannot_clear_authored_gap_without_consequence(self):
        page = self.open_page()
        self.start(page)
        cases = page.evaluate("""()=>{
            const cases=[];
            for(let chapter=0;chapter<LEVELS.length;chapter++){
                const spans=CROSSINGS[chapter].gaps.length;
                for(let i=0;i<spans;i++){
                    __test.load(chapter,null,{skipIntro:true});__test.prepareExit();
                    gate.done=chapter!==4;
                    const [left,right,type]=world.gaps[i];
                    __test.place(left-17,FLOOR,145);__test.move('right');
                    // Advance the same horizontal movement and gravity used by gameplay.
                    for(let n=0;n<100&&p.health===3&&p.x<right+10;n++)
                        if(movePlayer(STEP,1))break;
                    cases.push({chapter,type,heart:p.health,x:p.x,left,right,
                        result:p.health<3?'recovery':p.x<=right?'stopped':'crossed'});
                }
            }
            __test.load(1,null,{skipIntro:true});__test.prepareExit();
            __test.place(FLAT_SPILL[0]+5,FLOOR,145);__test.move('right');
            for(let i=0;i<12;i++)movePlayer(STEP,1);
            return {cases,spillSpeed:p.vx,spillHearts:p.health};
        }""")
        self.assertGreaterEqual(len(cases['cases']), 10)
        self.assertTrue(all(test['result'] != 'crossed' for test in cases['cases']), cases)
        self.assertGreater(sum(test['result']=='recovery' for test in cases['cases']), 6)
        self.assertLess(cases['spillSpeed'], 70)
        self.assertEqual(cases['spillHearts'], 3)

    def test_v12_race_countdown_and_automatic_ramp(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            __test.load(2,null,{skipIntro:true});
            __test.place(RACE_START_X);
            __test.action('bark');__test.move('right');
            __test.step(40);
            const held=p.x===RACE_START_X-13&&p.ground&&raceX===RACE_START_X+29;
            const sign=$('objective').textContent;
            __test.step(75);
            const running=p.x>RACE_START_X-13&&raceX>RACE_START_X+29;
            const ramp=world.platforms.find(q=>q.slope);
            __test.place(ramp.x-14,FLOOR,145);
            __test.move('right');
            let launch=false;
            for(let i=0;i<55;i++){
                __test.step();
                if(p.rampAt!==undefined&&p.vy<-100){launch=true;break;}
            }
            return {held,sign,running,launch};
        }""")
        self.assertTrue(result['held'] and result['running'], result)
        self.assertIn('Race starts', result['sign'])
        self.assertTrue(result['launch'], result)

    def test_v12_keys_are_carried_only_after_physical_pickup(self):
        page = self.open_page()
        self.start(page)
        self.settle_art(page)
        result = page.evaluate("""()=>{
            const actual=[], normal=paintArt;
            paintArt=(key,...args)=>{actual.push(key);return normal(key,...args);};
            const keys=()=>{actual.length=0;__test.draw();return actual.filter(key=>key==='strawberry_keys').length;};
            __test.load(0);dialog.i=12;showLine();
            const asking=keys();
            __test.skip();world.stops.add('cushion');world.stops.add('toolbox');
            __test.place(935);
            const hidden=keys();
            __test.action('bark');__test.step(3);
            const revealed=keys();
            __test.step(40);
            const carried=keys();
            __test.place(gate.x);__test.action('bark');
            return {asking,hidden,revealed,carried,returned:keys(),owns:world.stops.has('hall')&&gate.done};
        }""")
        self.assertEqual([result[key] for key in ('asking','hidden','revealed','carried','returned')],
                         [0,0,1,1,1], result)
        self.assertTrue(result['owns'])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(Reconstruction(name) for name in loader.getTestCaseNames(Reconstruction)
                              if name.startswith('test_v12_'))
