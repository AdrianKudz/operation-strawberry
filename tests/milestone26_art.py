"""Runtime artwork selection, native portrait framing and scene regression."""
import json
import unittest

import milestone1 as baseline


class DefinitiveArtwork(baseline.MilestoneOne):
    def test_art_release_uses_curated_runtime_assets(self):
        page = self.open_page(release=True)
        self.settle_art(page)
        assets = json.loads((baseline.ROOT/'assets/definitive/sources.json').read_text())
        result = page.evaluate("""keys=>{
            const native=Object.entries(APPROVED_CAST).flatMap(([name,actor])=>name==='ian'
                ? Object.values(actor.expressions)
                : ['calm','concerned','laughing','surprised'].map(mood=>actor.expressions[mood]));
            return {
              integrated:keys.filter(key=>imgs[key]?.naturalWidth).length,
              portraits:native.length,
              minPortraitWidth:Math.min(...native.map(key=>imgs[key].naturalWidth)),
              allPoses:Object.entries(APPROVED_CAST).filter(([slug])=>!['jake','ralph'].includes(slug))
                  .every(([,actor])=>imgs[actor.poses.sit??actor.poses.idle].naturalWidth>=128),
              availableScenes:Object.values(SCENE_SECTIONS).flat().every(([,key])=>imgs['plate_'+key]?.naturalWidth),
              uncachedLegacyImages:Object.keys(imgs).some(key=>/^(gull_king_|set_gull_|scenery_)/.test(key)),
              hook:typeof window.__test
            };
        }""",list(assets))
        self.assertEqual(result,{'integrated':len(assets),'portraits':86,'minPortraitWidth':209,
                                 'allPoses':True,'availableScenes':True,'uncachedLegacyImages':False,
                                 'hook':'undefined'})

    def test_art_gameplay_scale_extensions_and_collision(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        sections = [(0,980,'hallway'),(0,1960,'transit'),(1,870,'fan'),(1,1920,'lexus'),
                    (2,1190,'stunt-course'),(3,1390,'recording-booth'),
                    (4,1360,'workbench'),(8,1940,'football'),
                    (9,2100,'promenade'),(9,2530,'beach-arena')]
        for chapter,x,name in sections:
            page.evaluate("""([chapter,x])=>{
                __test.load(chapter);__test.skip();__test.place(x);__test.draw();
            }""",[chapter,x])
            page.screenshot(path=baseline.OUT/f'definitive-{name}.png')
        result=page.evaluate("""()=>{
            __test.load(4);__test.skip();
            const bridge=world.platforms.find(q=>q.behavior==='bridge');
            const candidate=world.platforms[0];
            __test.place(candidate.x+candidate.w/2,candidate.y-20);
            __test.step(35);
            return {brick:candidate.key, supported:p.support===candidate,
                y:p.y, walkableTop:topOf(candidate,p.x), bridge:bridge.key, gateLocked:!gate.done};
        }""")
        self.assertEqual(result['brick'],'v14_brick_car')
        self.assertTrue(result['supported'])
        self.assertEqual(result['y'],result['walkableTop'])
        self.assertEqual(result['bridge'],'def_brick_bridge_new')
        self.assertTrue(result['gateLocked'])

    def test_art_cinematic_and_crowned_boss(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        page.evaluate("""()=>{
            window.painted=[];
            const original=paintArt;
            paintArt=(key,...rest)=>{window.painted.push(key);return original(key,...rest)};
            __test.load(9);__test.skip();
            __test.prepareGate();__test.place(1380);__test.action('bark');
            __test.next();__test.draw();
        }""")
        self.assertIn('def_binoculars',page.evaluate('painted'))
        page.screenshot(path=baseline.OUT/'cinema-binoculars.png')
        page.evaluate("""()=>{
            __test.skip();__test.place(boss.x-200);__test.step();__test.draw();
        }""")
        self.assertTrue(page.locator('#dialog[data-cinematic]').is_visible())
        self.assertIn('def_king_glide',page.evaluate('painted'))
        page.screenshot(path=baseline.OUT/'cinema-king-reveal.png')
        page.evaluate("""()=>{
            __test.skip();__test.place(boss.x-160);
            painted.length=0;boss.phase=1;boss.time=.55;__test.draw();
        }""")
        self.assertIn('def_king_dive',page.evaluate('painted'))
        page.screenshot(path=baseline.OUT/'definitive-king-dive.png')
        page.evaluate("""()=>{painted.length=0;boss.phase=2;boss.time=.5;__test.draw()}""")
        self.assertIn('def_king_stunned',page.evaluate('painted'))
        page.screenshot(path=baseline.OUT/'definitive-king-recovery.png')
        page.evaluate("""()=>{ending();sceneTime=.25;__test.draw()}""")
        page.screenshot(path=baseline.OUT/'cinema-reunion.png')
        page.evaluate("""()=>{dialog.i=15;showLine();__test.draw()}""")
        page.screenshot(path=baseline.OUT/'cinema-ironing-callback.png')
        page.click('#skip')
        page.click('#skipGoodnight')
        self.assertTrue(page.locator('#end').is_visible())


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        DefinitiveArtwork(name) for name in loader.getTestCaseNames(DefinitiveArtwork)
        if name.startswith('test_art_')
    )
