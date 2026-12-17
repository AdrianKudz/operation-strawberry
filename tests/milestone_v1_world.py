"""Regression coverage for release route feedback and the interruption-safe finale."""
import unittest

import milestone1 as baseline


class VersionOneWorld(baseline.MilestoneOne):
    def test_v1_rig_feather_requires_contact_on_its_actual_surface(self):
        page = self.open_page('portrait')
        self.start(page)
        page.evaluate("""()=>{
            __test.load(6,null,{skipIntro:true});__test.prepareGate();gate.done=true;
            __test.place(1380,FLOOR);__test.action('bark');__test.step(3);
        }""")
        self.assertFalse(page.evaluate("world.stops.has('rig')"))
        page.evaluate("__test.place(1380,interactionSurface(1380));__test.step(4)")
        self.assertTrue(page.evaluate("world.stops.has('rig')"))
        self.assertEqual(page.evaluate('nextStop()[0]'), 'bow')
        self.assertIsNone(page.evaluate('routeObstruction()'))

    def test_v1_workbench_has_no_fixed_stepping_stone_before_build(self):
        page = self.open_page('landscape')
        self.start(page)
        result = page.evaluate("""()=>{
            __test.load(4,null,{skipIntro:true});__test.prepareGate();
            const [left,right]=world.gaps[0];
            const pieces=world.platforms.filter(q=>q.x>=left&&q.x+q.w<=right);
            const treatsThere=world.items.filter(item=>pieces.includes(item.support));
            return {span:right-left,parts:pieces.map(q=>q.behavior),
                treats:treatsThere.map(availableTreat),openGap:!!gapAt((left+right)/2),obstacle:routeObstruction()};
        }""")
        self.assertGreater(result['span'], 240)
        self.assertEqual(result['parts'], ['bridge', 'bridge', 'bridge'])
        self.assertEqual(result['treats'], [False, False, False])
        self.assertTrue(result['openGap'])
        self.assertIsNone(result['obstacle'])

    def test_v1_reload_mid_approach_does_not_replay_king_intro(self):
        page = self.open_page('portrait')
        self.start(page)
        page.evaluate("""()=>{
            __test.load(9,null,{skipIntro:true});__test.prepareGate();
            __test.place(gate.x);__test.action('bark');__test.skip();
            __test.place(boss.x-145);__test.step(2);
        }""")
        self.assertTrue(page.evaluate('dialog?.lines===BOSS_INTRO'))
        page.reload()
        page.locator('#continue').tap()
        self.assertTrue(page.evaluate('boss.introduced'))
        page.evaluate('__test.place(boss.x-145);__test.step(2)')
        self.assertFalse(page.evaluate('dialog?.lines===BOSS_INTRO'))
        self.assertEqual(self.snap(page)['boss'], 3)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        VersionOneWorld(name) for name in loader.getTestCaseNames(VersionOneWorld)
        if name.startswith('test_v1_')
    )
