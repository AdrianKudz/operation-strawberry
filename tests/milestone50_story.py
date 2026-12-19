"""Release checks for continuous dialogue shots and soundtrack transport."""
import unittest

import milestone1 as baseline


class ReleaseStory(baseline.MilestoneOne):
    def test_release_score_keeps_its_place_through_dialogue_pause(self):
        page = self.open_page(live=True)
        page.locator('#start').click()
        page.locator('#startAdventure').click()
        page.wait_for_function("__test.audio()?.track==='house' && __test.audio().step>=5")
        before = page.evaluate('__test.audio().step')
        page.locator('#next').click()
        page.locator('#next').click()
        self.assertEqual(page.evaluate('__test.audio().track'), 'house')
        self.assertGreaterEqual(page.evaluate('__test.audio().step'), before)
        page.locator('#pause').click()
        self.assertEqual(page.evaluate('__test.audio().track'), '')
        page.locator('#resume').click()
        page.wait_for_function("__test.audio()?.track==='house' && __test.audio().step>=4")
        self.assertGreaterEqual(page.evaluate('__test.audio().step'), before-1)

    def test_release_sweets_flight_does_not_restart_between_lines(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        shots = page.evaluate('''()=>{
            __test.load(5);__test.skip();openDialogue(world.outro,()=>{});
            let current;
            const original=gull;
            gull=(x,y,...rest)=>{current=[x,y];return original(x,y,...rest);};
            __test.step(30);__test.draw();
            const first=current;
            __test.next();__test.draw();
            const nextLine=current;
            __test.step(15);__test.draw();
            return {first,nextLine,later:current,line:dialog.i};
        }''')
        self.assertEqual(shots['line'], 1)
        self.assertEqual(shots['first'], shots['nextLine'])
        self.assertGreater(shots['later'][0], shots['nextLine'][0])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(ReleaseStory(name) for name in loader.getTestCaseNames(ReleaseStory)
                              if name.startswith('test_release_'))
