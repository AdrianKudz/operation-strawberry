"""Release-candidate traversal, interruption, and finale regressions."""
import json
import unittest

import milestone1 as baseline


class MilestoneFourFive(baseline.MilestoneOne):
    def test_m45_complete_routes_with_secrets_and_retries(self):
        route = (baseline.ROOT / 'tests/route.js').read_text()
        cases = (
            ('portrait', {'allSecrets': True, 'readDialogue': True}),
            ('landscape', {'missCrossing': True}),
        )
        results = {}
        for viewport, options in cases:
            with self.subTest(viewport=viewport):
                page = self.open_page(viewport)
                page.evaluate("changeOption('muted', true)")
                page.locator('#start').tap()
                page.locator('#startAdventure').tap()
                result = page.evaluate(route, options)
                print(viewport, json.dumps(result), flush=True)
                self.assertTrue(result['passed'], result)
                self.assertEqual(sum(result['stops']), 46)
                self.assertEqual(len(result['chapters']), 10)
                self.assertTrue(page.locator('#end').is_visible())
                self.assertTrue(page.evaluate('__test.audio().muted'))
                if options.get('allSecrets'):
                    self.assertEqual(len(result['secrets']), 10)
                    self.assertGreater(result['playedPages'], 100)
                    self.assertEqual(result['dialoguesSkipped'], 0)
                    self.assertTrue(page.locator('#bonusEnd').is_visible())
                else:
                    self.assertEqual(result['intentionalFalls'], 3)
                    self.assertEqual(result['secrets'], [])
                results[viewport] = result
                page.context.close()
        (baseline.OUT/'m45-routes.json').write_text(json.dumps(results, indent=2))

    def test_m45_visibility_interrupt_releases_control_and_keeps_save(self):
        page = self.open_page('portrait')
        self.start(page)
        page.keyboard.down('ArrowRight')
        page.evaluate('__test.step(25)')
        self.assertIn('right', self.snap(page)['input'])
        page.evaluate("""()=>{
            Object.defineProperty(document,'hidden',{configurable:true,value:true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.assertEqual(self.snap(page)['input'], [])
        self.assertTrue(page.locator('#paused').is_visible())
        x = self.snap(page)['x']
        page.evaluate('__test.step(30)')
        self.assertEqual(self.snap(page)['x'], x)
        page.evaluate("""()=>{
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        page.locator('#home').click()
        page.reload()
        page.locator('#continue').click()
        self.assertFalse(self.snap(page)['dialog'])
        self.assertFalse(self.snap(page)['paused'])
        self.assertEqual(self.snap(page)['input'], [])

    def test_m45_recovery_avoids_active_moving_hazard(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            __test.prepareExit();
            gate.done=true;
            const gap=world.gaps[0];
            const hazard=world.hazards.find(h=>h.kind==='vacuum');
            // The pursuing vacuum is away from its starting position.
            hazard.x=1932;
            hazard.stun=0;
            let checked=clearGround(1932);
            __test.place(gap[0]+19);
            recoverFall(gap);
            return {checked,x:p.x,health:p.health,hazard:hazard.x};
        }""")
        self.assertFalse(result['checked'])
        self.assertGreaterEqual(abs(result['x']-result['hazard']), 36)
        self.assertEqual(result['health'], 2)

    def test_m45_invoice_and_animated_gag_preserve_credits_timing(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            addDamage(25,'Television');addDamage(6,'Pillow');addDamage(5,'Television');
            ending();__test.skip();showResults();
            return {bills:[...$('invoiceRows').children].map(item=>item.textContent),
                total:$('finalBill').textContent,card:CREDIT_SECONDS};
        }""")
        self.assertEqual(result['total'], '£36')
        self.assertEqual(result['bills'], ['Television','£30','Pillow','£6'])
        self.assertEqual(result['card'], 4.5)
        page.locator('#watchCredits').click()
        self.assertEqual(page.locator('#creditName').inner_text(), 'Jake')
        frames = page.evaluate("""()=>{
            const start=CREDIT_SCENES.length*CREDIT_SECONDS;
            creditsTime=start+1.25;renderCredit();__test.draw();
            const perched=$('game').toDataURL();
            creditsTime=start+2.1;renderCredit();__test.draw();
            return {animated:perched!==$('game').toDataURL(),growled:creditGrowled};
        }""")
        self.assertTrue(frames['animated'])
        self.assertTrue(frames['growled'])
        self.assertTrue(page.locator('#credits[data-gull-gag]').is_visible())
        page.locator('#skipCredits').click()
        self.assertTrue(page.locator('#end').is_visible())


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        MilestoneFourFive(name) for name in loader.getTestCaseNames(MilestoneFourFive)
        if name.startswith('test_m45_')
    )
