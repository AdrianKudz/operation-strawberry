"""Dialogue in restricted embeds, gap physics, and native-pixel action cels."""
import json
import unittest

import milestone1 as baseline


class MilestoneFour(baseline.MilestoneOne):
    def test_m4_compact_dialogue_in_sized_embeds_and_full_views(self):
        sizes = [(390,844),(430,932),(844,390),(390,390),(375,310),(568,268),(320,480)]
        sample = []
        for width, height in sizes:
            with self.subTest(size=(width,height)):
                page = self.open_page('portrait')
                page.set_viewport_size({'width':max(600,width),'height':max(950,height)})
                if (width,height) in sizes[:3]:
                    page.set_viewport_size({'width':width,'height':height})
                    game = page
                else:
                    page.evaluate("""([w,h])=>{
                        const frame=document.createElement('iframe');
                        frame.name='gameEmbed';frame.src='/game-test.html?embedded=1';
                        frame.style.cssText='position:fixed;inset:0;border:0';
                        frame.width=w;frame.height=h;
                        document.body.replaceChildren(frame);
                    }""",[width,height])
                    page.frame_locator('iframe[name="gameEmbed"]').locator('#start').wait_for()
                    game=page.frame(name='gameEmbed')
                    self.assertIsNotNone(game)
                game.locator('#start').wait_for()
                game.locator('#start').click()
                self.settle_art(game)
                game.evaluate('__test.draw()')
                geometry=game.evaluate("""()=>{
                    const box=id=>document.getElementById(id).getBoundingClientRect();
                    const c=box('game'), d=box('dialog'), a=box('next'), text=document.querySelector('#words');
                    return {canvas:[c.x,c.y,c.width,c.height], strip:d.height, overlap:c.bottom-d.top,
                        fits:a.right<=d.right&&a.bottom<=d.bottom&&d.bottom<=innerHeight,
                        overflow:text.scrollHeight-text.clientHeight,
                        ratio:d.height/c.height, portrait:document.querySelector('#portrait').naturalWidth};
                }""")
                self.assertLessEqual(geometry['strip'],58)
                self.assertLessEqual(geometry['overlap'],0)
                self.assertTrue(geometry['fits'],geometry)
                self.assertLessEqual(geometry['overflow'],1)
                self.assertGreaterEqual(geometry['portrait'],200)
                self.assertLess(geometry['ratio'],.38)
                game.locator('#skip').click()
                self.assertEqual(geometry['canvas'],game.evaluate("""()=>{
                    const r=document.querySelector('canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]
                }"""))
                if (width,height) in [(390,844),(844,390),(375,310)]:
                    game.evaluate("__test.load(0);__test.draw()")
                    game.locator('#stage').screenshot(path=baseline.OUT/f'dialogue-{width}x{height}.png')
                sample.append({'viewport':[width,height],**geometry})
        (baseline.OUT/'compact-dialogue.json').write_text(json.dumps(sample,indent=2))

    def test_m4_tap_to_paginate_and_keep_story_on_rotation(self):
        page=self.open_page('small-portrait')
        self.start(page)
        line=('Keep the kitchen floor dry and give Jake a little room. He can cross the water '
              'from the edge or stop on the marked stepping stone. The furniture beyond that '
              'stone will lead straight to the patio without doubling back.')
        page.evaluate("text=>openDialogue([['Sandie',text],['Jake','Got it.']],()=>{})",line)
        shown=[]
        first=page.locator('#words').inner_text()
        self.assertNotEqual(first,line)
        shown.append(first)
        page.locator('#dialogCopy').tap()
        page.set_viewport_size({'width':568,'height':276})
        page.wait_for_function('innerWidth===568')
        for _ in range(12):
            if self.snap(page)['line']!=0:
                break
            shown.append(page.locator('#words').inner_text())
            page.locator('#portrait').tap()
        self.assertEqual(' '.join(shown),line)
        self.assertEqual(self.snap(page)['line'],1)
        self.assertEqual(page.locator('#words').inner_text(),'Got it.')
        page.locator('#next').press('Enter')
        self.assertFalse(page.locator('#dialog').is_visible())

    def test_m4_true_fall_loses_one_heart_and_returns_to_the_near_bank(self):
        page=self.open_page()
        self.start(page)
        result=page.evaluate("""()=>{
            __test.prepareGate();__test.place(gate.x);__test.action('bark');__test.skip();__test.prepareExit();
            const gap=world.gaps[0];
            // Use the uncovered part of the crossing. The floor must disappear
            // before a recovery happens.
            __test.place(gap[0]+19);
            __test.step(9);
            const fall={x:p.x,y:p.y,ground:p.ground,hearts:p.health};
            __test.step(30);
            const bank={x:p.x,y:p.y,ground:p.ground,hearts:p.health,damage,checkpoint};
            p.health=1;
            __test.place(gap[0]+19);
            __test.step(45);
            return {gap,fall,bank,last:{x:p.x,health:p.health,failed}};
        }""")
        self.assertGreater(result['fall']['y'],226)
        self.assertFalse(result['fall']['ground'])
        self.assertEqual(result['fall']['hearts'],3)
        self.assertEqual(result['bank']['hearts'],2)
        self.assertLess(result['bank']['x'],result['gap'][0])
        self.assertLess(result['gap'][0]-result['bank']['x'],120)
        self.assertEqual(result['bank']['damage'],0)
        self.assertEqual(result['last']['x'],result['bank']['checkpoint'],result)
        self.assertEqual(result['last']['health'],3)
        self.assertEqual(result['last']['failed'],1)

    def test_m4_native_action_frames_and_gap_captures(self):
        page=self.open_page()
        self.settle_art(page)
        self.start(page)
        actions=page.evaluate("""()=>Object.entries(ACTOR_ACTIONS).map(([name,recipe])=>{
            const key=APPROVED_CAST[name.toLowerCase()].poses.idle;
            const first=actorActionCel(name,key,0);
            const frames=new Set(recipe.ticks.map((_,i)=>actorActionCel(name,key,(i+.01)/9).toDataURL()));
            const last=actorActionCel(name,key,.37);
            const crop=(source)=>{const {g}=makePaper(256,256);g.drawImage(source,0,0);
                return String(g.getImageData(60,186,134,56).data)};
            return {name,width:first.width,height:first.height,frames:frames.size,stableFeet:crop(first)===crop(last)};
        })""")
        self.assertEqual({actor['name'] for actor in actions},
                         {'Emma','Grandma','Katie','Sandie','Adrian','George','Dev','Paul'})
        for actor in actions:
            self.assertEqual((actor['width'],actor['height']),(256,256))
            self.assertGreaterEqual(actor['frames'],4,actor)
            self.assertTrue(actor['stableFeet'],actor)
        for chapter,(x,name) in enumerate([(1960,'garden'),(558,'lounge'),(2489,'stunt'),
             (2085,'studio'),(1554,'bridge'),(1935,'gym'),(1602,'stage'),(1885,'bedroom'),
             (419,'park'),(2142,'coast')]):
            page.evaluate("""([chapter,x])=>{
                __test.load(chapter);__test.skip();__test.prepareGate();gate.done=true;__test.prepareExit();
                __test.place(x);__test.draw();
            }""",[chapter,x])
            page.locator('#stage').screenshot(path=baseline.OUT/f'm4-{chapter+1:02}-{name}.png')
        page.evaluate("""()=>{__test.load(0);dialog.i=1;showLine();sceneTime=.55;__test.draw()}""")
        page.locator('#stage').screenshot(path=baseline.OUT/'m4-emma.png')


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        MilestoneFour(name) for name in loader.getTestCaseNames(MilestoneFour)
        if name.startswith('test_m4_')
    )
