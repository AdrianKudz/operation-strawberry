"""Milestone 1 browser regressions against the same build on every screen."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import json
import os
import shutil
import statistics
import subprocess
import sys
import unittest

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('STRAWBERRY_TEST_OUTPUT', ROOT / 'screenshots'))
SAVE = 'operation-strawberry-v3'
VIEWPORTS = {
    'desktop': (1280, 800, False),
    'small-portrait': (320, 568, True),
    'portrait': (390, 844, True),
    'large-portrait': (430, 932, True),
    'landscape': (844, 390, True),
}


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class MilestoneOne(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        OUT.mkdir(parents=True, exist_ok=True)
        cls.temp = TemporaryDirectory(prefix='strawberry-')
        cls.addClassCleanup(cls.temp.cleanup)
        test_html = Path(cls.temp.name, 'game-test.html')
        subprocess.run([sys.executable, str(ROOT / 'build.py'), '--test-output', str(test_html)], check=True)
        subprocess.run([sys.executable, str(ROOT / 'build_web.py')], check=True)
        shutil.copytree(ROOT / 'dist', Path(cls.temp.name, 'release'))
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietServer, directory=cls.temp.name))
        cls.addClassCleanup(server.server_close)
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        cls.addClassCleanup(server.shutdown)
        cls.address = f'http://127.0.0.1:{server.server_port}'
        cls.playwright = sync_playwright().start()
        cls.addClassCleanup(cls.playwright.stop)
        name = os.environ.get('STRAWBERRY_TEST_BROWSER', 'chromium')
        executable = os.environ.get('STRAWBERRY_BROWSER_PATH')
        if name == 'chromium' and not executable:
            executable = shutil.which('chromium')
        cls.browser_name = name
        cls.browser = getattr(cls.playwright, name).launch(executable_path=executable, headless=True)
        cls.addClassCleanup(cls.browser.close)
        print(f'{name} {cls.browser.version}', flush=True)

    def open_page(self, viewport='desktop', *, live=False, init=None, release=False):
        width, height, touch = VIEWPORTS[viewport]
        context = self.browser.new_context(
            viewport={'width': width, 'height': height},
            has_touch=touch,
            is_mobile=touch and self.browser_name != 'firefox',
            device_scale_factor=2 if touch else 1,
        )
        self.addCleanup(context.close)
        if not live:
            context.add_init_script('window.requestAnimationFrame = () => 0')
        if init:
            context.add_init_script(init)
        page = context.new_page()
        throttle = os.environ.get('STRAWBERRY_TEST_CPU_RATE')
        if throttle and live and self.browser_name == 'chromium':
            cdp = context.new_cdp_session(page)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': float(throttle)})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        self.addCleanup(self.assertEqual, [], errors)
        response = page.goto(self.address + ('/release/' if release else '/game-test.html'))
        self.assertEqual(response.status, 200)
        return page

    @staticmethod
    def snap(page):
        return page.evaluate('__test.snapshot()')

    @staticmethod
    def start(page):
        page.click('#start')
        page.click('#startAdventure')
        page.click('#skip')

    @staticmethod
    def settle_art(page):
        page.evaluate('Promise.all(Object.values(imgs).map(image => image.decode()))')

    def test_full_route_without_assistance(self):
        route = (ROOT / 'tests/route.js').read_text()
        runs = {}
        for viewport in ('desktop', 'portrait'):
            with self.subTest(viewport=viewport):
                page = self.open_page(viewport)
                self.start(page)
                result = page.evaluate(route)
                print(viewport, json.dumps(result), flush=True)
                self.assertTrue(result['passed'], result)
                self.assertEqual(result['secrets'], [])
                self.assertEqual([chapter['chapter'] for chapter in result['chapters']], list(range(1, 11)))
                self.assertTrue(page.locator('#end').is_visible())
                page.click('#watchCredits')
                self.assertEqual(page.locator('#creditName').inner_text(), 'Jake')
                page.click('#skipCredits')
                self.assertTrue(page.locator('#end').is_visible())
                runs[viewport] = result
        if len(runs) == 2:
            self.assertEqual(runs['desktop'], runs['portrait'])

    def test_checkpoints_intro_gate_boss_and_restart(self):
        page = self.open_page()
        self.start(page)
        page.evaluate("""() => {
            __test.prepareGate();__test.place(540);
            __test.step(2);
        }""")
        initial = self.snap(page)
        self.assertGreater(initial['checkpoint'], 390)
        page.evaluate('__test.fail()')
        retry = self.snap(page)
        self.assertEqual(retry['x'], initial['checkpoint'])
        self.assertFalse(retry['dialog'])
        page.evaluate("""() => {
            __test.prepareGate();__test.place(1030);
            __test.action('bark');
            __test.skip();
        }""")
        saved = self.snap(page)
        self.assertTrue(saved['gate'])
        self.assertGreater(saved['checkpoint'], initial['checkpoint'])
        page.reload()
        page.click('#continue')
        resumed = self.snap(page)
        for field in ('checkpoint', 'gate', 'treats', 'damage', 'runSeconds'):
            self.assertEqual(resumed.get(field), saved.get(field), field)
        self.assertFalse(resumed['dialog'])
        page.click('#pause')
        page.click('#restart')
        restarted = self.snap(page)
        self.assertFalse(restarted['dialog'])
        self.assertEqual(restarted['x'], 40)
        self.assertFalse(restarted['gate'])
        # Restart applies the original chapter entry snapshot after a reload as well.
        self.assertEqual(restarted['treats'], 0)

        page.evaluate("""() => {
            __test.load(9); __test.skip();
            __test.prepareGate();__test.place(1380); __test.action('bark'); __test.skip();
            __test.place(__test.boss().x-140); __test.step();
        }""")
        self.assertTrue(self.snap(page)['dialog'])
        page.click('#skip')
        page.evaluate('__test.fail()')
        safe = self.snap(page)
        self.assertTrue(safe['bossIntroduced'])
        self.assertFalse(safe['dialog'])
        self.assertLess(safe['x'], 2490)
        page.evaluate("""() => {
            __test.place(__test.boss().x-140);
            for (let i=0;i<240&&__test.snapshot().bossPhase!==2;i++) __test.step();
            __test.action('bark');
        }""")
        self.assertEqual(self.snap(page)['boss'], 2)
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['boss'], 2)
        self.assertFalse(self.snap(page)['dialog'])
        self.assertTrue(self.snap(page)['bossIntroduced'])

    def test_legacy_and_corrupt_saves_and_unavailable_storage(self):
        page = self.open_page()
        page.evaluate("(key)=>localStorage.setItem(key, JSON.stringify({idx:3,damage:45,treats:6,secrets:['Quality Control']}))", SAVE)
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['idx'], 3)
        self.assertEqual(self.snap(page)['damage'], 45)
        self.assertEqual(self.snap(page)['secrets'], ['Quality Control'])
        page.evaluate("(key)=>localStorage.setItem(key,'{broken')", SAVE)
        page.reload()
        self.assertTrue(page.locator('#continue').is_hidden())
        page.evaluate("(key)=>localStorage.setItem(key, JSON.stringify({idx:1,damage:'45',secrets:{},achievements:false,invoice:{sofa:-9}}))", SAVE)
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['damage'], 0)
        self.assertEqual(self.snap(page)['secrets'], [])
        blocked = self.open_page(init="""Object.defineProperty(window,'localStorage',{
            get(){throw new DOMException('denied','SecurityError')}
        });""")
        self.start(blocked)
        blocked.click('#pause')
        blocked.click('#home')
        self.assertTrue(blocked.locator('#storageStatus').is_visible())
        blocked.click('#continue')
        self.assertFalse(self.snap(blocked)['dialog'])

    def test_controls_dialogue_pause_and_audio_settings(self):
        page = self.open_page(live=True)
        page.click('#start')
        page.click('#startAdventure')
        self.assertEqual(page.locator('#next').evaluate('(el)=>document.activeElement===el'), True)
        page.keyboard.press('Enter')
        self.assertEqual(self.snap(page)['line'], 1)
        page.keyboard.press('Escape')
        self.assertTrue(page.locator('#paused').is_visible())
        page.keyboard.press('e')
        self.assertEqual(self.snap(page)['line'], 1)
        page.click('#resume')
        page.keyboard.press('s')
        self.assertFalse(self.snap(page)['dialog'])
        page.wait_for_function("__test.audio()?.state==='running'")
        page.wait_for_function("__test.audio()?.track==='house'")
        page.keyboard.down('ArrowRight')
        page.wait_for_function('__test.snapshot().x>65')
        page.keyboard.down('w')
        page.wait_for_function('__test.snapshot().y<205')
        page.keyboard.up('w')
        page.evaluate("dispatchEvent(new Event('blur'))")
        self.assertEqual(self.snap(page)['input'], [])
        page.wait_for_function('Math.abs(__test.snapshot().vx)<1')
        page.keyboard.up('ArrowRight')
        page.click('#pause')
        frozen = self.snap(page)
        page.wait_for_timeout(160)
        self.assertEqual(self.snap(page)['runSeconds'], frozen['runSeconds'])
        self.assertEqual(page.evaluate('__test.audio().track'), '')
        page.locator('#musicVolume').fill('21')
        page.locator('#effectsVolume').fill('78')
        self.assertEqual(self.snap(page)['options']['music'], 21)
        self.assertEqual(self.snap(page)['options']['effects'], 78)
        page.select_option('#screenShake','off')
        page.select_option('#frameRate', '30')
        page.select_option('#motion', 'reduced')
        page.click('#pauseMute')
        self.assertTrue(page.evaluate('__test.audio().muted'))
        page.click('#home')
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['options'], {
            'muted':True,'music':21,'effects':78,'screenShake':False,'frameRate':'30','motion':'reduced',
        })
        self.assertTrue(page.evaluate("document.documentElement.hasAttribute('data-reduce-motion')"))
        page.evaluate("""() => {
            Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.assertTrue(self.snap(page)['paused'])
        page.evaluate("delete document.hidden")
        page.click('#resume')
        self.assertFalse(self.snap(page)['paused'])

    def test_physics_motion_and_30_fps_fallback(self):
        page = self.open_page()
        self.start(page)
        results = page.evaluate("""() => {
            const h=__test;
            const jump=hold=>{
                h.place(40);h.action('jump',hold);
                let y=226;
                for(let i=0;i<42;i++){h.step();y=Math.min(y,h.snapshot().y);}
                return y;
            };
            const tap=jump(false), held=jump(true);
            const sofa=h.level().platforms[0];
            h.place(sofa.x-33);h.move('right');h.step(30);
            const wall=h.snapshot();
            h.action('jump',true);h.step(36);
            const clear=h.snapshot();
            h.load(4);h.skip();h.prepareGate();
            const platform=h.level().platforms.find(q=>q.behavior==='move');
            h.place(platform.x+platform.w/2,platform.y-2,0,80);h.step(4);
            const offset=h.snapshot().x-platform.x;
            h.step(24);
            const carried=h.snapshot().x-platform.x;
            h.place(platform.x+platform.w/2,platform.y+12,0,-320);h.step(10);
            const pass=h.snapshot().y<platform.y;
            h.load(8);h.skip();h.prepareGate();
            const bank=h.level().gaps[0][0];
            h.place(bank-5);h.move('right');
            for(let i=0;i<12&&h.snapshot().ground;i++) h.step();
            h.step(3);h.action('jump',true);h.step();
            const coyote=h.snapshot().vy;
            h.load(0);h.skip();h.place(145,210,0,120);h.action('jump',true);
            h.step(12);
            const buffered=h.snapshot().vy;
            const sample=(hz,forced)=>{
                h.load(0);h.skip();h.resetClock();h.move('right');
                const start=h.snapshot().runSeconds;
                changeOption('frameRate',forced);
                let draws=0;
                for(let i=0;i<=2*hz;i++) if(h.frame(i*1000/hz)) draws++;
                return {draws, rate:h.snapshot().rate, x:h.snapshot().x, seconds:h.snapshot().runSeconds-start};
            };
            const samples = [sample(60,'auto'),sample(60,'30'),sample(120,'auto'),sample(30,'auto')];
            return {tap, held, wall, clear, sofaX:sofa.x, offset, carried, pass, coyote, buffered, samples};
        }""")
        self.assertGreater(results['tap']-results['held'], 17, results)
        self.assertAlmostEqual(results['wall']['x'], results['sofaX']-12, delta=.05)
        self.assertGreater(results['clear']['x'], results['wall']['x']+50)
        self.assertAlmostEqual(results['offset'], results['carried'], delta=.001)
        self.assertTrue(results['pass'])
        self.assertLess(results['coyote'], -260, results)
        self.assertLess(results['buffered'], -170, results)
        sixty, forced, high, slow = results['samples']
        for sample in (sixty, forced, high, slow):
            self.assertAlmostEqual(sample['x'], sixty['x'], delta=.01, msg=results)
            self.assertAlmostEqual(sample['seconds'], 2, delta=.001, msg=results)
        self.assertEqual(slow['rate'], 30)
        self.assertAlmostEqual(sixty['draws'], 121, delta=2)
        self.assertAlmostEqual(high['draws'], 121, delta=2)
        self.assertAlmostEqual(forced['draws'], 61, delta=2)

    def test_optional_secrets_challenges_and_invoice(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate('''() => {
            const h=__test;
            const go=(chapter)=>{h.load(chapter);h.skip();};
            const bark=(x,count=1)=>{h.place(x);for(let i=0;i<count;i++) h.action('bark');};
            const get=(chapter)=>{
                go(chapter);
                if(chapter===2) { bark(165);h.step(110); }
                const [x,height]=h.level().secret;
                h.prepareGate();h.place(x,226-height);
                if(chapter===2){h.action('dash');h.step();}else h.action('bark');
            };
            const exit=()=>{
                h.prepareExit();h.place(h.level().length-52);h.step();
                return document.getElementById('words').textContent;
            };
            get(0);
            go(1);h.prepareGate();
            bark(1430);h.skip();
            const careful=exit();
            go(1);h.prepareGate();
            bark(1190,3);
            bark(1430);h.skip();
            h.prepareExit();
            for(const prop of h.level().props){h.place(prop.x,prop.name==='Bookshelf contents'?FLOOR-71:FLOOR);h.action('dash');h.step(2);}
            const high=exit();
            const damage=h.snapshot().damage;
            get(2);
            h.place(1510);h.action('dash');
            world.rivalFinished=true;
            exit();
            const lostRace=h.snapshot().trophies.includes('born-to-be-wild');
            go(2);bark(165);h.step(110);h.prepareGate();h.place(1510);h.action('dash');exit();
            const wonRace=h.snapshot().trophies.includes('born-to-be-wild');
            go(3);
            bark(1450);
            const gated=h.snapshot().gate;
            h.prepareGate();
            bark(1450);h.skip();bark(1450,3);
            get(4);
            go(5);bark(880);
            const dance=()=>{
                go(6);h.prepareGate();h.place(1010);h.step();
            };
            const routine=()=>{
                while(!h.snapshot().gate){
                    h.action(h.snapshot().danceAction);
                    h.step(85);
                }
                h.skip();
            };
            dance();h.action('bark');routine();
            const wrongDance=h.snapshot().secrets.includes('Natural Performer');
            dance();routine();
            go(7);h.prepareGate();bark(h.level().secret[0]);h.step(18);
            go(8);h.prepareGate();
            const ball=h.ball();
            h.place(ball.x-15);h.action('dash');h.action('bark');
            ball.x=ball.goal-4;h.step(20);h.skip();
            const scored=h.snapshot().gate;
            get(9);
            bark(1380);h.skip();
            const boss=h.boss();
            h.place(boss.x-150);h.step();h.skip();
            for(let hit=0;hit<3;hit++){
                h.place(boss.x-145);
                for(let step=0;step<460&&h.snapshot().bossPhase!==2;step++) h.step();
                h.place(h.snapshot().king.x-22);
                h.action('bark');
            }
            h.place(fallenToy().x);
            h.action('bark');
            h.place(h.level().length-52);h.step();h.action('bark');h.skip();h.skip();h.step(340);
            return {careful,high,damage,lostRace,wonRace,gated,wrongDance,scored,snapshot:h.snapshot()};
        }''')
        self.assertIn('Nothing broken', result['careful'])
        self.assertIn('invoice', result['high'])
        self.assertEqual(result['damage'], 760)
        self.assertFalse(result['lostRace'])
        self.assertTrue(result['wonRace'])
        self.assertFalse(result['gated'])
        self.assertFalse(result['wrongDance'])
        self.assertTrue(result['scored'])
        self.assertEqual(len(result['snapshot']['secrets']), 10, result)
        self.assertEqual(result['snapshot']['state'], 'end', result)
        self.assertTrue(page.locator('#bonusEnd').is_visible())
        self.assertEqual(page.locator('#finalBill').inner_text(), f"£{result['damage']}")

    def test_viewports_multitouch_and_screenshots(self):
        for viewport, (width, height, touch) in VIEWPORTS.items():
            with self.subTest(viewport=viewport):
                page = self.open_page(viewport)
                self.settle_art(page)
                page.evaluate('__test.draw()')
                page.screenshot(path=OUT / f'{viewport}-title.png')
                page.click('#start')
                page.click('#startAdventure')
                page.evaluate('__test.draw()')
                page.screenshot(path=OUT / f'{viewport}-dialogue.png')
                page.click('#skip')
                if touch:
                    buttons = page.locator('.controls button').all()
                    self.assertEqual(len(buttons), 5)
                    for button in buttons:
                        box = button.bounding_box()
                        self.assertGreaterEqual(box['width'], 44)
                        self.assertGreaterEqual(box['height'], 44)
                        self.assertLessEqual(box['x']+box['width'], width)
                        self.assertLessEqual(box['y']+box['height'], height)
                    if self.browser_name == 'chromium':
                        session = page.context.new_cdp_session(page)
                        move = buttons[1].bounding_box()
                        jump = buttons[-1].bounding_box()
                        point = lambda box, i: {'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':i}
                        session.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':[point(move,1)]})
                        page.evaluate('__test.step(8)')
                        session.send('Input.dispatchTouchEvent', {
                            'type':'touchStart', 'touchPoints':[point(move,1),point(jump,2)],
                        })
                        page.evaluate('__test.step(9)')
                        airborne = self.snap(page)
                        self.assertGreater(airborne['x'], 65)
                        self.assertLess(airborne['y'], 200)
                        session.send('Input.dispatchTouchEvent', {'type':'touchCancel','touchPoints':[]})
                        self.assertEqual(self.snap(page)['input'], [])
                        session.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':[point(move,1)]})
                        page.set_viewport_size({'width': height, 'height': width})
                        page.wait_for_function('__test.snapshot().input.length===0', polling=25, timeout=3000)
                        session.send('Input.dispatchTouchEvent', {'type':'touchEnd', 'touchPoints':[]})
                        page.set_viewport_size({'width': width, 'height': height})
                else:
                    self.assertTrue(page.locator('#controls').is_hidden())
                page.evaluate("__test.place(175);__test.step(180);__test.draw()")
                page.screenshot(path=OUT / f'{viewport}-play.png')
                page.click('#pause')
                page.screenshot(path=OUT / f'{viewport}-pause.png')
                for selector in ('#resume','#restart','#home','#musicVolume','#frameRate'):
                    self.assertTrue(page.locator(selector).is_visible(), selector)
                panel = page.locator('#paused')
                self.assertTrue(panel.evaluate('(el)=>el.scrollHeight<=el.clientHeight+2'))
                self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), width)

    def test_all_scenes_and_release_integrity(self):
        page = self.open_page()
        self.start(page)
        self.settle_art(page)
        for index in range(10):
            page.evaluate("""index=>{
                __test.load(index);__test.skip();__test.place(Math.min(660,__test.level().gates[0].x-130));
                __test.draw();
            }""", index)
            page.screenshot(path=OUT / f'chapter-{index+1:02}.png')
        release = self.open_page(live=True, release=True)
        self.assertTrue(release.locator('#start').is_visible())
        self.start(release)
        release.keyboard.down('ArrowRight')
        release.wait_for_function("document.getElementById('treats').textContent==='1'")
        release.keyboard.up('ArrowRight')
        self.assertFalse(release.evaluate("'__test' in window"))
        self.assertEqual(release.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)"), 0)
        files = {path.name for path in (ROOT / 'dist').iterdir()}
        self.assertEqual(files, {'index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png'})

    def test_measured_render_cadence(self):
        if self.browser_name != 'chromium':
            self.skipTest('Frame-time comparison runs in the primary Chromium environment')
        page = self.open_page('landscape', live=True)
        self.settle_art(page)
        self.start(page)
        page.evaluate("""() => {
            window.samples = [];
            const original = renderFrame;
            renderFrame = alpha => { samples.push(performance.now());original(alpha); };
        }""")
        metrics = {}
        for mode in ('auto','30'):
            page.click('#pause')
            page.select_option('#frameRate',mode)
            page.click('#resume')
            page.wait_for_timeout(350)
            page.evaluate('samples.length=0')
            page.wait_for_timeout(2100)
            times = page.evaluate('samples')
            intervals = [b-a for a,b in zip(times,times[1:])]
            surface = page.locator('#game').evaluate("""canvas=>({
                backing:canvas.width, display:canvas.getBoundingClientRect().width,
                smoothing:canvas.getContext('2d').imageSmoothingEnabled
            })""")
            metrics[mode] = {
                'fps':round(1000/statistics.mean(intervals), 1),
                'median_ms':round(statistics.median(intervals), 1),
                'p95_ms':round(statistics.quantiles(intervals,n=20)[18], 1),
                'surface':surface,
            }
        print('Live headless landscape cadence', json.dumps(metrics), flush=True)
        self.assertEqual(metrics['auto']['surface']['display'], metrics['30']['surface']['display'])
        self.assertGreater(metrics['auto']['surface']['backing'], metrics['30']['surface']['backing'])
        self.assertFalse(metrics['30']['surface']['smoothing'])
        self.assertGreaterEqual(metrics['auto']['fps'], 25)
        self.assertAlmostEqual(metrics['30']['fps'], 30, delta=3)
        (OUT / 'cadence.json').write_text(json.dumps(metrics, indent=2))


if __name__ == '__main__':
    unittest.main(verbosity=2)
