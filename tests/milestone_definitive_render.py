"""Verify that the Definitive Edition's backing retains native art samples."""
import unittest

import milestone1 as baseline


class DefinitiveRendering(baseline.MilestoneOne):
    def open_at(self, width, height, density=1):
        touch = density > 1
        context = self.browser.new_context(
            viewport={'width': width, 'height': height}, device_scale_factor=density,
            has_touch=touch, is_mobile=touch and self.browser_name != 'firefox',
        )
        self.addCleanup(context.close)
        context.add_init_script('window.requestAnimationFrame = () => 0')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        self.addCleanup(self.assertEqual, [], errors)
        self.assertEqual(page.goto(self.address + '/game-test.html').status, 200)
        return page

    def test_definitive_physical_resolution_preserves_layout_and_world_units(self):
        for width, height, density, expected in ((1920, 1080, 1, [1920, 1080]),
                                                 (440, 956, 3, [1440, 810])):
            with self.subTest(width=width, density=density):
                page = self.open_at(width, height, density)
                self.start(page)
                result = page.evaluate('''() => {
                    resizeSurface();
                    const bounds=()=>[c.clientWidth,c.clientHeight];
                    const before=bounds(), auto=[c.width,c.height];
                    const physics=[W,H,FLOOR,p.x,p.y];
                    changeOption('frameRate','30');__test.draw();
                    return {auto,before,after:bounds(),fallback:[c.width,c.height],fit:getComputedStyle(c).objectFit,
                        physics,same:JSON.stringify(physics)===JSON.stringify([W,H,FLOOR,p.x,p.y]),
                        transform:ctx.getTransform().a,nearest:!ctx.imageSmoothingEnabled};
                }''')
                self.assertEqual(result['auto'], expected)
                self.assertEqual(result['fallback'], [960, 540])
                self.assertEqual(result['physics'][:3], [480, 270, 226])
                self.assertTrue(result['same'])
                self.assertTrue(result['nearest'])
                self.assertEqual(result['before'], result['after'])
                expected_aperture = 3 / 2 if density > 1 else 16 / 9
                self.assertAlmostEqual(result['before'][0] / result['before'][1], expected_aperture, delta=.01)
                if density > 1:
                    self.assertEqual(result['fit'], 'cover')
                self.assertEqual(result['transform'], 2)

    def test_definitive_art_samples_survive_composition_and_flip(self):
        page = self.open_at(1920, 1080)
        pixels = page.evaluate('''() => {
            resizeSurface();
            const {canvas,g}=makePaper(4,4);
            for(const [i,color] of ['#f00000','#00e000','#0000d0','#c0c000'].entries()) {
                area(g,color,i,0,1,4);
            }
            paintPixels(canvas,10,33,1,1);
            paintPixels(canvas,12,33,1,1,true);
            const row=x=>[...ctx.getImageData(x,132,4,1).data];
            return {regular:row(40),mirrored:row(48),smoothing:ctx.imageSmoothingEnabled};
        }''')
        colors = [[240, 0, 0, 255], [0, 224, 0, 255], [0, 0, 208, 255], [192, 192, 0, 255]]
        self.assertEqual(pixels['regular'], sum(colors, []))
        self.assertEqual(pixels['mirrored'], sum(reversed(colors), []))
        self.assertFalse(pixels['smoothing'])

    def test_definitive_budget_applies_between_frames_and_recovers(self):
        page = self.open_at(1920, 1080)
        self.start(page)
        self.settle_art(page)
        result = page.evaluate('''() => {
            resizeSurface();
            const auto=c.width, position=p.x, count=()=>world.platforms.length;
            const initialPlatforms=count();
            for(let i=0;i<21;i++) sampleRenderBudget(13);
            __test.draw();
            const oneBelow=c.width;
            sampleRenderBudget(13);
            const beforeNextDraw=c.width;
            __test.draw();
            const reduced=c.width;
            for(let i=0;i<480;i++) sampleRenderBudget(3);
            __test.draw();
            return {auto,oneBelow,beforeNextDraw,reduced,recovered:c.width,rate:frameRate(),
                stable:p.x===position&&count()===initialPlatforms};
        }''')
        self.assertEqual([result[key] for key in ('auto', 'oneBelow', 'beforeNextDraw', 'reduced', 'recovered')],
                         [1920, 1920, 1920, 1440, 1920])
        self.assertEqual(result['rate'], 60)
        self.assertTrue(result['stable'])

    def test_definitive_native_environment_caches_and_collectibles(self):
        page = self.open_at(1920, 1080)
        self.start(page)
        self.settle_art(page)
        result = page.evaluate('''() => {
            __test.load(8,null,{skipIntro:true});__test.place(ball.x);__test.draw();
            const [frame]=footballFrames.values();
            const props=['strawberry_keys','strawberry_treat'].map(key=>[imgs[key].naturalWidth,imgs[key].naturalHeight]);
            const glass=barrierFrame('patio');
            const tile=floorTiles.get('park');
            return {ball:[frame.width,frame.height],gate:[glass.width,glass.height],
                ground:[tile.width,tile.height],props};
        }''')
        self.assertEqual(result['ball'], [80, 80])
        self.assertEqual(result['gate'], [102, 318])
        self.assertEqual(result['ground'], [1024, 88])
        self.assertEqual(result['props'], [[72, 76], [64, 37]])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        DefinitiveRendering(name) for name in loader.getTestCaseNames(DefinitiveRendering)
        if name.startswith('test_definitive_')
    )
