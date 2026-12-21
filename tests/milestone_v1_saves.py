"""Protection and portability of the standalone game's progress."""
import json
import unittest

import milestone1 as baseline


class ReleaseSaves(baseline.MilestoneOne):
    def test_v1_new_game_requires_confirmation_only_with_a_save(self):
        page = self.open_page('small-portrait')
        page.evaluate("key=>localStorage.setItem(key,'{\"idx\":2,\"damage\":15}')", baseline.SAVE)
        page.reload()
        page.locator('#start').tap()
        self.assertTrue(page.locator('#newGameConfirm').is_visible())
        self.assertTrue(page.locator('#cancelNewGame').evaluate('el=>el===document.activeElement'))
        page.keyboard.press('Escape')
        self.assertFalse(page.locator('#newGameConfirm').is_visible())
        self.assertEqual(page.evaluate('readSave().idx'), 2)
        page.locator('#start').tap()
        page.locator('#confirmNewGame').tap()
        page.locator('#startAdventure').tap()
        self.assertEqual(self.snap(page)['idx'], 0)
        self.assertEqual(self.snap(page)['damage'], 0)
        self.assertTrue(page.locator('#dialog').is_visible())

    def test_v1_completed_adventure_survives_reload_and_return_to_title(self):
        page = self.open_page()
        self.start(page)
        page.evaluate("""()=>{
            __test.load(9,null,{skipIntro:true});__test.prepareExit();gate.done=true;
            world.binocularsUsed=true;
            Object.assign(boss,{introduced:true,dead:true,toyTaken:true,hp:0});
            addDamage(15,'Flower vase');ending();
        }""")
        page.reload()
        page.locator('#continue').click()
        self.assertTrue(page.locator('#dialog').is_visible())
        page.locator('#skip').click()
        page.locator('#skipGoodnight').click()
        self.assertTrue(page.locator('#end').is_visible())
        self.assertTrue(page.evaluate('readSave().completed'))
        page.reload()
        page.locator('#continue').click()
        self.assertTrue(page.locator('#end').is_visible())
        self.assertFalse(page.locator('#dialog').is_visible())
        self.assertEqual(page.locator('#finalBill').inner_text(), '£15')
        self.assertIn('Flower vase', page.locator('#invoiceRows').inner_text())
        page.locator('#watchCredits').click()
        self.assertEqual(page.locator('#creditName').inner_text(), 'Jake')
        page.locator('#skipCredits').click()
        page.locator('#again').click()
        page.locator('#cancelNewGame').click()
        self.assertTrue(page.locator('#end').is_visible())
        page.locator('#finishHome').click()
        self.assertFalse(page.locator('#end').is_visible())
        self.assertTrue(page.locator('#continue').is_visible())
        self.assertTrue(page.evaluate('readSave().completed'))

    def test_v1_backup_download_restore_and_reject_invalid_file(self):
        page = self.open_page()
        page.evaluate("key=>localStorage.setItem(key,'{\"idx\":4,\"damage\":117}')", baseline.SAVE)
        page.reload()
        page.locator('#saveBackup').click()
        with page.expect_download() as download:
            page.locator('#downloadBackup').click()
        self.assertEqual(download.value.suggested_filename, 'Operation_Strawberry_Save.json')
        backup_file = download.value.path()
        self.assertEqual(json.loads(backup_file.read_text())['save']['damage'], 117)
        page.locator('#backupFile').set_input_files({
            'name': 'broken.json', 'mimeType': 'application/json', 'buffer': b'{broken',
        })
        page.locator('#backupStatus').wait_for()
        self.assertTrue(page.locator('#restoreBackup').is_disabled())
        self.assertEqual(page.evaluate('readSave().damage'), 117)

        fresh = self.open_page('portrait')
        self.assertTrue(fresh.locator('#continue').is_hidden())
        fresh.locator('#saveBackup').tap()
        fresh.locator('#backupFile').set_input_files({
            'name': 'Operation_Strawberry_Save.json', 'mimeType': 'application/json',
            'buffer': backup_file.read_bytes(),
        })
        fresh.locator('#restoreBackup').tap()
        fresh.reload()
        fresh.locator('#continue').tap()
        self.assertEqual(self.snap(fresh)['idx'], 4)
        self.assertEqual(self.snap(fresh)['damage'], 117)

    def test_v1_reload_keeps_collected_keys_and_gate_completion_during_dialogue(self):
        page = self.open_page('landscape')
        self.start(page)
        page.evaluate("""()=>{
            world.stops.add('cushion');
            __test.place(760);__test.action('bark');
            __test.place(918);__test.action('bark');__test.step(8);
        }""")
        self.assertTrue(page.evaluate('!!world.reveal'))
        self.assertNotIn('hall', self.snap(page)['stops'])
        page.reload()
        page.locator('#continue').tap()
        self.assertEqual(self.snap(page)['nextStop'][0], 'hall')
        page.evaluate("__test.place(918);__test.action('bark');__test.step(42)")
        self.assertIn('hall', self.snap(page)['stops'])
        page.reload()
        page.locator('#continue').tap()
        self.assertIn('hall', self.snap(page)['stops'])
        self.assertFalse(page.evaluate('!!world.reveal'))
        page.evaluate('__test.place(gate.x);__test.action(\'bark\')')
        self.assertTrue(page.locator('#dialog').is_visible())
        page.reload()
        page.locator('#continue').tap()
        self.assertTrue(self.snap(page)['gate'])
        self.assertFalse(self.snap(page)['dialog'])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(ReleaseSaves(name) for name in loader.getTestCaseNames(ReleaseSaves)
                              if name.startswith('test_v1_'))
