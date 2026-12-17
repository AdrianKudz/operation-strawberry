"""First-interaction audio, dialogue geometry and opening shots."""
import json
import unittest

import milestone1 as baseline
from milestone2_checks import PROBE

CLICK_ONLY_RESUME = """(() => {
    const resume = AudioContext.prototype.resume;
    let activatingClick = false;
    window.addEventListener('click', event => {
        activatingClick = event.isTrusted;
        setTimeout(() => activatingClick = false);
    }, true);
    AudioContext.prototype.resume = function() {
        return activatingClick ? resume.call(this).then(() => new Promise(resolve => setTimeout(resolve, 700)))
            : Promise.reject(new DOMException('Activation deferred until click', 'NotAllowedError'));
    };
})();"""

# The starting cue is brief. Record rendered PCM blocks beginning
# before the tap, since the cue may finish before Playwright starts polling.
FIRST_CUE_PROBE = """(() => {
    const connect = AudioNode.prototype.connect;
    window.firstCueRms = 0;
    AudioNode.prototype.connect = function(destination,...args) {
        const result = connect.call(this,destination,...args);
        if (destination===this.context.destination && this instanceof DynamicsCompressorNode) {
            const recorder = this.context.createScriptProcessor(1024,1,1);
            recorder.onaudioprocess = ({inputBuffer}) => {
                const samples = inputBuffer.getChannelData(0);
                let energy = 0;
                for (const sample of samples) energy += sample*sample;
                window.firstCueRms = Math.max(window.firstCueRms,Math.sqrt(energy/samples.length));
            };
            connect.call(this,recorder);
            connect.call(recorder,destination);
        }
        return result;
    };
})();"""


class Milestone26(baseline.MilestoneOne):
    def test_m26_first_touch_mouse_and_keyboard_unlock(self):
        details = []
        for name in ('desktop', 'portrait', 'keyboard'):
            with self.subTest(input=name):
                page = self.open_page('portrait' if name == 'portrait' else 'desktop',
                                      live=True, init=PROBE)
                page.evaluate("document.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}))")
                self.assertIsNone(page.evaluate('__test.audio()'))
                button = page.locator('#start')
                if name == 'keyboard':
                    button.focus()
                    page.keyboard.press('Enter')
                elif name == 'portrait':
                    button.tap()
                else:
                    button.click()
                rms = page.wait_for_function("""()=>{
                    const rms=window.outputRms?.();
                    return __test.audio()?.track==='house' && rms>.002 && rms;
                }""").json_value()
                details.append({'input': name, 'track': 'house', 'rms': rms,
                                'diagnostic_clicked': False})
        (baseline.OUT/'first-interaction-audio.json').write_text(json.dumps(details, indent=2))

    def test_m26_first_cue_with_click_only_unlock(self):
        page = self.open_page('portrait', live=True, init=CLICK_ONLY_RESUME + FIRST_CUE_PROBE + """
            localStorage.setItem('operation-strawberry-v3-settings', '{"music":0}');
        """)
        page.locator('#start').tap()
        rms = page.wait_for_function("(__test.audio()?.state==='running' && window.firstCueRms > .002) && window.firstCueRms").json_value()
        (baseline.OUT/'click-only-first-cue.json').write_text(json.dumps({'rms':rms,'music':0},indent=2))
        self.assertTrue(page.locator('#dialog').is_visible())
        self.assertEqual(page.locator('#audioStatus').text_content(), '')

    def test_m26_fixed_dialogue_and_notifications(self):
        for viewport in ('desktop', 'portrait', 'small-portrait', 'landscape'):
            with self.subTest(viewport=viewport):
                page = self.open_page(viewport)
                page.click('#start')
                canvas = page.locator('#game').bounding_box()
                dialog = page.locator('#dialog').bounding_box()
                page.evaluate("notify('Checkpoint')")
                self.assertFalse(page.locator('#toast').is_visible())
                for _ in range(60):
                    if not page.locator('#dialog').is_visible():
                        break
                    self.assertEqual(dialog, page.locator('#dialog').bounding_box())
                    self.assertEqual(canvas, page.locator('#game').bounding_box())
                    page.click('#next')
                self.assertFalse(page.locator('#dialog').is_visible())
                self.assertEqual(canvas, page.locator('#game').bounding_box())
                objective = page.locator('#objective').bounding_box()
                toast = page.locator('#toast').bounding_box()
                self.assertGreater(toast['y'], objective['y'] + objective['height'])
                self.assertEqual(page.evaluate('document.documentElement.scrollWidth'),
                                 page.evaluate('innerWidth'))

    def test_m26_opening_cast_and_exterior_captures(self):
        page = self.open_page()
        self.settle_art(page)
        page.click('#start')
        for line, name in {0:'morning',5:'arrival',7:'garden',8:'theft',9:'title'}.items():
            page.evaluate("""line=>{
                while(dialog.i<line) __test.next();
                sceneTime=.4;__test.draw();
            }""",line)
            self.assertTrue(page.locator('#dialog').evaluate("el=>el.hasAttribute('data-cinematic')"))
            page.screenshot(path=baseline.OUT/f'opening-{name}.png')
        page.click('#skip')
        self.assertFalse(self.snap(page)['dialog'])
        self.assertTrue(page.evaluate('readSave().introSeen'))
        page.evaluate("""()=>{
            window.painted=[];
            const paint=paintArt, pixels=paintPixels, buildCel=actorActionCel;
            let katieCel;
            paintArt=(key,...args)=>{painted.push({key,args});return paint(key,...args)};
            actorActionCel=(name,...args)=>{
                const image=buildCel(name,...args);
                if(name==='Katie') katieCel=image;
                return image;
            };
            paintPixels=(image,...args)=>{
                if(image===katieCel) painted.push({key:'katie_reading',args});
                return pixels(image,...args);
            };
        }""")
        for chapter in (0,1,3,4,5,6,7):
            names = page.evaluate("""chapter=>{
                __test.load(chapter);__test.skip();__test.place(__test.level().gates[0].x);
                painted.length=0;__test.draw();
                return painted.map(entry=>entry.key);
            }""",chapter)
            self.assertFalse(any(name.startswith('def_scout_') for name in names), chapter)
        result = page.evaluate("""()=>{
            __test.load(4);__test.skip();__test.place(120);
            t=0;painted.length=0;__test.draw();
            const idle=painted.find(({key})=>key==='katie_reading');
            const standing=painted.find(({key})=>key==='jake_stand');
            __test.place(145,FLOOR,45);
            painted.length=0;__test.draw();
            const walk=painted.find(({key})=>/^jake_step[0-3]$/.test(key));
            __test.place(180,FLOOR,150);
            painted.length=0;__test.draw();
            const turned=painted.find(({key})=>key==='katie_reading');
            const run=painted.find(({key})=>/^run[0-3]$/.test(key));
            const newCels=[standing,walk].filter(Boolean).map(({key})=>[imgs[key].naturalWidth,imgs[key].naturalHeight]);
            return {idle,turned,standing,walk,run,newCels,books:actionFrames.size>0};
        }""")
        self.assertEqual(result['idle']['key'], result['turned']['key'])
        self.assertEqual(result['idle']['args'][2:4], result['turned']['args'][2:4])
        self.assertNotEqual(result['idle']['args'][-1], result['turned']['args'][-1])
        self.assertTrue(result['standing'] and result['walk'] and result['run'] and result['books'])
        self.assertEqual(result['newCels'], [[42, 30], [42, 30]])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        Milestone26(name) for name in loader.getTestCaseNames(Milestone26)
        if name.startswith('test_m26_')
    )
