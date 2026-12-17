"""Check the visible floor, suspended routes, and compact play dock."""
import unittest

import milestone1 as baseline


class Grounding(baseline.MilestoneOne):
    def test_grounding_sections_and_carriage_contact(self):
        page = self.open_page()
        self.start(page)
        self.settle_art(page)
        result = page.evaluate("""()=>{
            const original=paintFloor, sections=[];
            let materials=[];
            paintFloor=(material,blend)=>{
                if(blend) materials.push(material);
                return original(material,blend);
            };
            for(let n=0;n<LEVELS.length;n++){
                __test.load(n,null,{skipIntro:true});
                for(const [start,,,material] of SCENE_SECTIONS[world.theme]){
                    materials=[];
                    __test.place(start+45);__test.draw();
                    sections.push({material,painted:materials.slice()});
                }
            }
            __test.load(4,null,{skipIntro:true});__test.prepareExit();gate.done=true;
            const q=world.platforms.find(q=>q.behavior==='move');
            __test.step();
            __test.place(q.x+q.w/2,q.y-4,0,30);
            __test.step(10);
            const x=p.x, carriageX=q.x, supported=p.support===q;
            __test.step(18);
            return {sections,supported,stillSupported:p.support===q,height:p.y,top:q.y,
                travel:p.x-x,carriageTravel:q.x-carriageX};
        }""")
        self.assertEqual(len(result['sections']), 18)
        for section in result['sections']:
            self.assertEqual(section['painted'], [section['material']])
        self.assertTrue(result['supported'] and result['stillSupported'], result)
        self.assertEqual(result['height'], result['top'])
        self.assertGreater(abs(result['travel']), 1)
        self.assertAlmostEqual(result['travel'], result['carriageTravel'])

    def test_grounding_hazard_stops_and_ralph_hops_at_crossings(self):
        page = self.open_page('portrait')
        self.start(page)
        result = page.evaluate("""()=>{
            __test.prepareExit();gate.done=true;
            world.stops.delete('garden');
            const [left,right]=world.gaps[0];
            const vacuum=world.hazards.find(h=>h.kind==='vacuum');
            vacuum.x=left-14;
            __test.place(right+65);
            updateHazard(vacuum,STEP);
            const warnedBeforeMoving=vacuum.x===left-14&&vacuum.alertAt===levelTime;
            for(let i=0;i<45;i++){
                levelTime+=STEP;
                updateHazard(vacuum,STEP);
            }
            const heldAtBank=vacuum.x===left-11;
            world.stops.add('garden');
            __test.place(left-80);
            updateHazard(vacuum,STEP);
            const stayedAtGarden=vacuum.x===left-11;
            __test.load(8,null,{skipIntro:true});__test.prepareExit();gate.done=true;
            const [parkLeft,parkRight]=world.gaps[0];
            __test.place(parkRight+90);ralph.x=parkLeft-10;
            const samples=[];
            for(let i=0;i<75;i++){
                __test.step();
                if(gapAt(ralph.x)) samples.push(ralph.y);
            }
            return {warnedBeforeMoving,heldAtBank,stayedAtGarden,samples,landed:ralph.x>parkRight,floor:ralph.y};
        }""")
        self.assertTrue(result['warnedBeforeMoving'])
        self.assertTrue(result['heldAtBank'])
        self.assertTrue(result['stayedAtGarden'])
        self.assertTrue(result['landed'])
        self.assertGreater(len(result['samples']), 2)
        self.assertLess(max(result['samples']), 226)
        self.assertAlmostEqual(result['floor'], 226, delta=.5)

    def test_grounding_desktop_dock_does_not_resize_the_canvas(self):
        page = self.open_page()
        page.click('#start')
        geometry = """()=>{
            const c=$('game').getBoundingClientRect(), s=$('stage').getBoundingClientRect();
            return {canvas:[c.x,c.y,c.width,c.height], below:s.bottom-c.bottom};
        }"""
        during = page.evaluate(geometry)
        page.click('#skip')
        playing = page.evaluate(geometry)
        self.assertEqual(during['canvas'], playing['canvas'])
        self.assertGreater(during['below'], 60)
        self.assertLessEqual(playing['below'], 2)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(Grounding(name) for name in loader.getTestCaseNames(Grounding)
                              if name.startswith('test_grounding_'))
