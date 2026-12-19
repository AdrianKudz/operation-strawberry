"""Live keyboard, exported pixel geometry and actual Web Audio signal checks."""
import json
import statistics
import unittest

import milestone1 as baseline

# Observe the compressor already wired to the system destination. This measures
# PCM after mix, per-channel gain, mute and compression, ahead of OS routing.
PROBE = """(() => {
    const original=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args) {
        const connected=original.call(this,destination,...args);
        if(destination===this.context.destination && this instanceof DynamicsCompressorNode){
            const analyser=this.context.createAnalyser();
            analyser.fftSize=2048;
            original.call(this,analyser);
            const wave=new Float32Array(analyser.fftSize);
            window.outputRms=()=>{
                analyser.getFloatTimeDomainData(wave);
                let energy=0;
                for(const sample of wave) energy+=sample*sample;
                return Math.sqrt(energy/wave.length);
            };
        }
        return connected;
    };
})();"""


class MilestoneTwo(baseline.MilestoneOne):
    def test_m2_keyboard_and_default_motion(self):
        page = self.open_page()
        self.assertTrue(page.locator('.keysHelp').first.is_visible())
        self.assertFalse(self.snap(page)['options']['screenShake'])
        page.click('#start')
        page.click('#startAdventure')
        page.keyboard.press('Enter')
        self.assertEqual(self.snap(page)['line'], 1)
        page.keyboard.press('s')
        page.locator('#game').click(position={'x':170,'y':110})
        self.assertTrue(page.locator('#game').evaluate('(game)=>game===document.activeElement'))

        for left, right in [('a','d'), ('ArrowLeft','ArrowRight')]:
            page.evaluate('__test.place(155)')
            page.keyboard.down(left)
            page.evaluate('__test.step(8)')
            page.keyboard.up(left)
            self.assertLess(self.snap(page)['x'], 148)
            page.keyboard.down(right)
            page.evaluate('__test.step(18)')
            page.keyboard.up(right)
            self.assertGreater(self.snap(page)['x'], 151)

        for jump in ('w','ArrowUp'):
            page.evaluate('__test.place(50)')
            page.keyboard.down('ArrowRight')
            page.keyboard.down(jump)
            page.evaluate('__test.step(12)')
            self.assertGreater(self.snap(page)['x'], 62)
            self.assertLess(self.snap(page)['y'], 185)
            page.keyboard.up(jump)
            page.keyboard.up('ArrowRight')

        for key, action in [('ArrowRight','right'),(' ','bark')]:
            page.evaluate("""key=>{
                window.dispatchEvent(new KeyboardEvent('keydown',{key,code:'Unidentified',cancelable:true}));
            }""", key)
            self.assertIn(action,self.snap(page)['input'])
            page.evaluate("""key=>{
                window.dispatchEvent(new KeyboardEvent('keyup',{key,code:'Unidentified'}));
            }""", key)
            self.assertNotIn(action,self.snap(page)['input'])

        page.evaluate('__test.prepareGate();__test.place(1030)')
        page.keyboard.press('e')
        self.assertTrue(self.snap(page)['gate'])
        page.click('#skip')
        page.evaluate('__test.place(1210)')
        page.keyboard.down('Shift')
        page.evaluate('__test.step(9)')
        page.keyboard.up('Shift')
        self.assertGreater(self.snap(page)['vx'], 180)
        self.assertEqual(page.locator('#dash').get_attribute('aria-label'),'Zoomies recharging')
        page.keyboard.press('Escape')
        self.assertEqual(page.locator('#screenShake').input_value(),'off')
        page.select_option('#screenShake','on')
        page.reload()
        self.assertTrue(self.snap(page)['options']['screenShake'])

    def test_m2_touch_actions_together(self):
        if self.browser_name!='chromium':
            self.skipTest('Multi-contact device simulation uses the Chromium protocol')
        page=self.open_page('landscape')
        self.start(page)
        session=page.context.new_cdp_session(page)
        controls=[]
        for index,kind in enumerate(('right','jump','bark','dash')):
            box=page.locator(f'[data-control={kind}]').bounding_box()
            self.assertGreaterEqual(box['height'],44)
            controls.append({'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':index})
        for i in range(4):
            session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':controls[:i+1]})
        self.assertCountEqual(self.snap(page)['input'],['right','jump','bark','dash'])
        page.evaluate('__test.step(8)')
        self.assertGreater(self.snap(page)['x'],47)
        self.assertLess(self.snap(page)['y'],200)
        self.assertTrue(page.evaluate('p.bark>0&&p.dash>0'))
        session.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]})
        self.assertEqual(self.snap(page)['input'],[])

    def test_m2_audio_output_and_interruption(self):
        page = self.open_page(live=True, init=PROBE)

        def peak(label, threshold=.002):
            page.wait_for_function(
                """threshold=>{
                    window.signalPeak=Math.max(window.signalPeak||0, window.outputRms?.()||0);
                    return window.signalPeak>threshold;
                }""", arg=threshold, polling=12, timeout=4000,
            )
            value = page.evaluate('window.signalPeak')
            page.evaluate('window.signalPeak=0')
            return value

        evidence = {}
        page.click('#audioCheck')
        page.wait_for_function("__test.audio()?.track==='menu'")
        page.wait_for_timeout(420)
        evidence['menu'] = peak('menu')
        self.start(page)
        for chapter, theme in enumerate(('house','lounge','bike','studio','brick','gym','stage','teen','park','beach')):
            page.evaluate("chapter=>{__test.load(chapter);__test.skip();}", chapter)
            page.wait_for_function('theme=>__test.audio()?.track===theme', arg=theme)
            evidence[theme] = peak(theme)
        page.evaluate("""()=>{
            __test.action('bark');
            __test.prepareGate();__test.place(1380);__test.action('bark');__test.skip();
            __test.place(__test.boss().x-145);__test.step();__test.skip();
        }""")
        page.wait_for_function("__test.audio()?.track==='boss'")
        evidence['boss-theme'] = peak('boss-theme')
        page.click('#pause')
        page.wait_for_timeout(365)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        page.locator('#musicVolume').fill('0')
        page.click('#resume')
        page.wait_for_timeout(240)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)

        for cue in ('bark','jump','land','dash','treat','break','squeak','goal','crowd','boss','remix'):
            page.evaluate('()=>{AUDIO.quiet();window.signalPeak=0;}')
            page.wait_for_timeout(110)
            page.evaluate('cue=>AUDIO.effect(cue)',cue)
            evidence['fx-'+cue] = peak(cue)
        page.evaluate('()=>{AUDIO.quiet();window.signalPeak=0;}')
        page.wait_for_timeout(125)
        page.evaluate('AUDIO.note(420,.09,.05)')
        evidence['dialogue'] = peak('dialogue')

        page.click('#pause')
        page.locator('#effectsVolume').fill('0')
        page.click('#resume')
        page.evaluate("AUDIO.effect('bark')")
        page.wait_for_timeout(100)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        page.click('#pause')
        page.locator('#effectsVolume').fill('85')
        page.locator('#musicVolume').fill('57')
        page.click('#pauseMute')
        page.click('#resume')
        page.wait_for_timeout(200)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        page.click('#pause')
        page.click('#pauseMute')
        page.click('#resume')
        page.evaluate('window.signalPeak=0')
        evidence['unmute'] = peak('unmute')
        page.evaluate("""()=>{
            Object.defineProperty(document,'hidden',{configurable:true,value:true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.assertTrue(self.snap(page)['paused'])
        page.wait_for_timeout(180)
        self.assertLess(page.evaluate('window.outputRms()'),.0001)
        page.evaluate("""()=>{
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
            window.signalPeak=0;
        }""")
        page.click('#resume')
        evidence['visibility-resume'] = peak('visibility-resume')
        print('Post-mix non-silent RMS',json.dumps(evidence,sort_keys=True),flush=True)
        (baseline.OUT/'audio-rms.json').write_text(json.dumps(evidence,indent=2))

    def test_m2_native_input_to_render_latency(self):
        page=self.open_page(live=True)
        self.start(page)
        self.settle_art(page)
        page.evaluate("""()=>{
            window.samples=[];
            window.inputAt=0;
            window.addEventListener('keydown',event=>{
                if(event.key==='ArrowRight') window.inputAt=performance.now();
            },true);
            const render=renderFrame;
            renderFrame=(alpha)=>{
                render(alpha);
                if(window.inputAt&&renderX>window.startX+.2){
                    window.samples.push(performance.now()-window.inputAt);
                    window.inputAt=0;
                }
            };
        }""")
        for _ in range(18):
            page.evaluate("()=>{__test.place(50);window.startX=50;}")
            page.keyboard.down('ArrowRight')
            page.wait_for_function('window.samples.length>0&&window.inputAt===0',polling=8)
            page.keyboard.up('ArrowRight')
        times=page.evaluate('samples')
        self.assertEqual(len(times),18)
        p95=statistics.quantiles(times,n=20)[18]
        info={'count':len(times),'median_ms':round(statistics.median(times),1),'p95_ms':round(p95,1)}
        print('Native keyboard event to first movement render',json.dumps(info),flush=True)
        self.assertLess(p95,80)
        (baseline.OUT/'latency.json').write_text(json.dumps(info,indent=2))

    def test_m2_art_at_gameplay_scale(self):
        page=self.open_page()
        self.settle_art(page)
        self.start(page)
        cases=[(0,165),(1,160),(2,600),(3,455),(4,710),
               (5,510),(6,325),(7,330),(8,165),(9,2565)]
        for chapter,x in cases:
            page.evaluate("""args=>{
                const [chapter,x]=args;
                __test.load(chapter);__test.skip();
                if(chapter===9){
                    __test.prepareGate();__test.place(1380);__test.action('bark');__test.skip();
                    __test.place(x);__test.step();__test.skip();
                    __test.step(20);
                } else __test.place(x);
                if(chapter===2) raceX=x+109;
                __test.draw();
            }""",[chapter,x])
            page.screenshot(path=baseline.OUT/f'play-chapter-{chapter+1:02}.png')
        data=page.evaluate("""()=>{
            __test.load(0);__test.skip();
            const samples=__test.level().platforms;
            const double=img=>img.naturalWidth*2;
            return {imageFailures:Object.values(imgs).filter(img=>!img.naturalWidth).length,
                sofa:samples[0].key, cabinet:samples[2].key,
                contactsGround:samples[2].y+samples[2].height*(1-samples[2].anchor)===FLOOR,
                artMatchesAspect:Math.abs(samples[2].height/samples[2].visualWidth-
                  imgs[samples[2].key].naturalHeight/imgs[samples[2].key].naturalWidth)<.001,
                extraBoard:samples.some(q=>q.key==='def_ironing_board'),
                backing:document.getElementById('game').width,logical:480};
        }""")
        self.assertEqual(data['imageFailures'],0)
        self.assertEqual(data['sofa'],'def_sofa_new')
        self.assertEqual(data['cabinet'],'def_coffee_table')
        self.assertTrue(data['contactsGround'] and data['artMatchesAspect'])
        self.assertFalse(data['extraBoard'])
        self.assertGreaterEqual(data['backing'],data['logical']*2)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        MilestoneTwo(name) for name in loader.getTestCaseNames(MilestoneTwo)
        if name.startswith('test_m2_')
    )


if __name__=='__main__':
    unittest.main(verbosity=2)
