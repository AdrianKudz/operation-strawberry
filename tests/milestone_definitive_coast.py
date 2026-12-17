"""Native King cels and fair crosswind on the dry arena floor."""
import unittest

import milestone1 as baseline


class DefinitiveCoast(baseline.MilestoneOne):
    def test_definitive_gust_warns_then_pushes_and_zoomies_hold_course(self):
        page = self.open_page('portrait')
        self.start(page)
        result = page.evaluate('''()=>{
            __test.load(9,null,{skipIntro:true});__test.prepareGate();gate.done=true;
            Object.assign(boss,{introduced:true,hp:2,phase:1,time:.31});
            __test.place(boss.x+72,FLOOR);
            const start=p.x, warning=kingGust();
            for(let i=0;i<8;i++) updateEncounter(STEP);
            const still=p.x;
            for(let i=0;i<19;i++) updateEncounter(STEP);
            const pushed=p.x, health=p.health;
            boss.time=.73;
            __test.place(start,FLOOR);
            p.dash=.22;
            for(let i=0;i<8;i++) updateEncounter(STEP);
            return {warning,start,still,pushed,health,dash:p.x};
        }''')
        self.assertLess(result['warning'], 0)
        self.assertEqual(result['start'], result['still'])
        self.assertGreater(result['start']-result['pushed'], 2)
        self.assertLess(result['start']-result['pushed'], 14)
        self.assertEqual(result['health'], 3)
        self.assertEqual(result['dash'], result['start'])

    def test_definitive_king_wing_cel_keeps_strawberry_anchor(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        result = page.evaluate('''()=>{
            const frames=[], grips=[];
            const paint=paintArt, toy=strawberry;
            paintArt=(key,...rest)=>{frames.push(key);return paint(key,...rest);};
            strawberry=(x,y,...rest)=>{grips.push([x,y]);return toy(x,y,...rest);};
            gull(240,190,'glide',true,true,98,-1,.17);
            gull(240,190,'glide',true,true,98,-1,.27);
            return {frames,grips,width:imgs.def_king_glide.naturalWidth};
        }''')
        self.assertIn('def_king_glide', result['frames'])
        self.assertIn('def_king_glide_down', result['frames'])
        self.assertEqual(result['grips'][0], result['grips'][1])
        self.assertGreater(result['width'], 500)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(DefinitiveCoast(name) for name in loader.getTestCaseNames(DefinitiveCoast)
                              if name.startswith('test_definitive_'))
