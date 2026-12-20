"""Version 1.4 authored routes, save compatibility and finale acceptance."""
import unittest
import milestone1 as baseline


class LevelDesign(baseline.MilestoneOne):
    def test_v14_solid_bookcase_and_mandatory_ramp(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
          const h=__test;
          h.load(1,null,{skipIntro:true});
          const shelf=world.platforms.find(q=>q.behavior==='fanShelf');
          h.place(FLAT_FAN_X);h.move('right');h.step(90);
          const blocked=p.x<=shelf.x-10&&!world.stops.has('furniture');
          h.place(FLAT_FAN_X);h.move('right');h.action('jump',true);h.step(78);
          const jumpFailed=p.x<=shelf.x-10&&!world.stops.has('furniture');
          h.place(FLAT_FAN_X);h.move('right');h.action('bark');h.step(88);
          const fanWorked=world.stops.has('furniture')&&p.x>shelf.x;
          const crossing=mode=>{
           h.load(1,null,{skipIntro:true});h.prepareExit();gate.done=true;
           if(mode==='jump')world.platforms=world.platforms.filter(q=>!q.slope);
           h.place(mode==='jump'?2236:2070,FLOOR,145);h.move('right');
           let kick=mode==='zoomies';
           if(mode==='jump'){h.action('jump',true);h.action('dash');}
           for(let i=0;i<155&&p.health===3&&p.x<2440;i++){
            if(kick&&p.x>2155){h.action('dash');kick=false;}
            h.step();
           }
           return {x:p.x,health:p.health,ramp:p.rampAt!==undefined};
          };
          return {blocked,jumpFailed,fanWorked,walk:crossing('walk'),jump:crossing('jump'),zoomies:crossing('zoomies')};
        }""")
        self.assertTrue(all(result[key] for key in ('blocked','jumpFailed','fanWorked')), result)
        self.assertLess(result['walk']['x'],2424,result)
        self.assertLess(result['jump']['x'],2424,result)
        self.assertGreaterEqual(result['zoomies']['x'],2424,result)
        self.assertTrue(result['zoomies']['ramp'],result)

    def test_v14_bridge_switch_backtrack_reloads_and_cannot_strand_player(self):
        page = self.open_page()
        self.start(page)
        page.evaluate("""()=>{
          __test.load(4,null,{skipIntro:true});
          for(const id of BRICK_TYPES){world.stops.add(id);chapterClue(id);}
          __test.place(gate.x);__test.action('bark');
        }""")
        self.assertFalse(self.snap(page)['gate'])
        page.evaluate("__test.place(1090);__test.action('bark')")
        self.assertEqual(self.snap(page)['nextStop'][0],'feed')
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['nextStop'][0],'feed')
        page.evaluate("__test.place(1090);__test.action('bark')")
        self.assertEqual(self.snap(page)['nextStop'][0],'supply')
        page.evaluate("__test.place(1090);__test.action('bark');__test.place(822);__test.action('bark');__test.place(gate.x);__test.action('bark');__test.skip();__test.step(35)")
        self.assertTrue(self.snap(page)['gate'])
        self.assertIn('brick-by-brick',self.snap(page)['trophies'])
        self.assertTrue(page.evaluate('world.brickBridgeReady'))
        page.evaluate("__test.place(1090);__test.action('bark')")
        self.assertIn('feed',self.snap(page)['stops'])

    def test_v14_keyboard_contacts_change_note_and_do_not_repeat_when_still(self):
        page = self.open_page()
        self.start(page)
        notes=page.evaluate("""()=>{
         __test.load(3,null,{skipIntro:true});
         const keys=world.platforms.find(q=>q.kind==='keyboard');
         const tones=[];AUDIO.keyboard=pitch=>tones.push(pitch);
         __test.place(keys.x+3,keys.y);__test.step(16);
         __test.move('right');__test.step(16);
         return tones;
        }""")
        self.assertGreaterEqual(len(notes),3,notes)
        self.assertEqual(notes,list(dict.fromkeys(notes)))

    def test_v14_unique_treats_and_grandfathered_platinum(self):
        page = self.open_page()
        self.start(page)
        page.evaluate('__test.place(120);__test.step()')
        self.assertEqual(self.snap(page)['treats'],1)
        page.reload()
        page.click('#continue')
        self.assertEqual(self.snap(page)['treats'],1)
        page.evaluate('restartChapter();__test.place(120);__test.step()')
        self.assertEqual(self.snap(page)['treats'],1)
        result=page.evaluate("""()=>{
         const all=[...TREAT_IDS];
         const before=freshTrophyProfile();
         const old=freshTrophyProfile();
         for(const entry of TROPHY_CATALOGUE){
          if(['every-last-crumb','operation-complete'].includes(entry.id))continue;
          before.earned[entry.id]=null;old.earned[entry.id]=null;
         }
         for(const profile of [before,old]){
          profile.secrets=[...SECRET_IDS];profile.jokes=[...IAN_JOKE_IDS];profile.recordings=[...RECORDING_IDS];
         }
         old.earned['operation-complete']=null;
         reconcileTrophies(before);reconcileTrophies(old);
         const waits=!Object.hasOwn(before.earned,'operation-complete');
         const inherited=Object.hasOwn(old.earned,'operation-complete');
         const active=world.items.find(item=>!item.support&&!item.taken);
         treatIds=new Set(all.filter(id=>id!==active.id));
         __test.place(active.x);__test.step();
         const earned=Object.hasOwn(trophyProfile.earned,'every-last-crumb');
         before.earned['every-last-crumb']=null;reconcileTrophies(before);
         return {waits,inherited,total:all.length,earned,platinum:Object.hasOwn(before.earned,'operation-complete')};
        }""")
        self.assertGreater(result['total'],100,result)
        self.assertTrue(all(result[k] for k in ('waits','inherited','earned','platinum')),result)

    def test_v14_each_authored_treat_has_a_collectible_contact(self):
        page = self.open_page()
        self.start(page)
        result=page.evaluate("""()=>{
         const misses=[];
         for(let chapter=0;chapter<LEVELS.length;chapter++){
          __test.load(chapter,null,{skipIntro:true});__test.prepareExit();gate.done=true;
          if(boss)Object.assign(boss,{introduced:true,dead:true,toyTaken:true});
          world.stops.delete('transit');
          for(const item of world.items){
           const support=item.support;
           const x=support?support.x+support.w/2:item.x;
           const y=support?topOf(support,x):FLOOR;
           __test.place(x,y);
           __test.step(4);
           if(!item.taken)misses.push([item.id,x,y,p.x,p.y,support?.kind]);
          }
         }
         return {misses,total:TREAT_IDS.size,count:treatIds.size,
           award:Object.hasOwn(trophyProfile.earned,'every-last-crumb')};
        }""")
        self.assertEqual(result['misses'],[],result)
        self.assertEqual(result['count'],result['total'])
        self.assertTrue(result['award'])

    def test_v14_canonical_beach_cast_and_skip_night(self):
        page = self.open_page('portrait')
        self.start(page)
        self.settle_art(page)
        cast=page.evaluate("""()=>{
         __test.load(9,null,{skipIntro:true});
         __test.prepareExit();gate.done=true;world.binocularsUsed=true;
         Object.assign(boss,{introduced:true,dead:true,hp:0,toyTaken:true});
         ending();
         const ids=BEACH_REUNION.map(([name])=>name.toLowerCase());
         finishDialogue();
         __test.step(112);__test.draw();
         return {ids,approved:Object.keys(APPROVED_CAST),state};
        }""")
        self.assertCountEqual(cast['ids'],cast['approved'])
        self.assertEqual(len(set(cast['ids'])),21)
        self.assertEqual(cast['state'],'goodnight')
        page.locator('#skipGoodnight').tap()
        self.assertTrue(page.locator('#end').is_visible())
        self.assertTrue(page.evaluate('readSave().completed'))
        page.locator('#watchCredits').tap()
        self.assertEqual(page.locator('#creditName').inner_text(),'Jake')
        page.locator('#skipCredits').tap()
        self.assertTrue(page.locator('#end').is_visible())


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(
        LevelDesign(name) for name in loader.getTestCaseNames(LevelDesign)
        if name.startswith('test_v14_')
    )
