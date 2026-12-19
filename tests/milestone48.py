"""Physical route boundaries, staged discoveries and vehicle boarding."""
import unittest

import milestone1 as baseline


class MilestoneFourEight(baseline.MilestoneOne):
    def test_m48_all_obstructions_share_renderer_and_physics(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        results = page.evaluate("""()=>{
            const drawn=[], normal=drawBarrier, checked=[];
            drawBarrier=(barrier,...args)=>{if(barrier) drawn.push(barrier.id);normal(barrier,...args);};
            for(let n=0;n<LEVELS.length;n++){
                __test.load(n,null,{skipIntro:true});
                const verify=()=>{
                    const barrier=routeObstruction();
                    if(!barrier){
                        const marker=nextStop();
                        if(!marker)return;
                        const crossing=marker[1]+96;
                        __test.place(crossing-1,FLOOR-100,145);
                        movePlayer(STEP,1);
                        checked.push({id:marker[0],soft:true,passed:p.x>crossing});
                        return;
                    }
                    __test.place(barrier.limit-1,FLOOR-64,145);
                    movePlayer(STEP,1);
                    drawn.length=0;__test.draw();
                    checked.push({id:barrier.id,style:barrier.style[0],
                        blocked:p.x<=barrier.limit,painted:drawn.includes(barrier.id)});
                };
                for(const stop of CHAPTER_STOPS[n]){
                    if(!gate.done&&stop[1]>=gate.x){verify();gate.done=true;}
                    verify();world.stops.add(stop[0]);
                }
                if(!gate.done) verify();
            }
            return checked;
        }""")
        physical = [row for row in results if not row.get('soft')]
        directions = [row for row in results if row.get('soft')]
        self.assertEqual({row['id'] for row in physical}, {'main','transit','coast-gate'})
        self.assertEqual({row['style'] for row in physical}, {'foam','velvet','park','boarding','coast-gate'})
        self.assertTrue(all(row['blocked'] and row['painted'] for row in physical), physical)
        self.assertGreater(len(directions), 20)
        self.assertTrue(all(row['passed'] for row in directions), directions)

    def test_m48_keys_do_not_exist_until_revealed_and_boarding_survives_continue(self):
        page = self.open_page('portrait')
        self.settle_art(page)
        self.start(page)
        result = page.evaluate("""()=>{
            world.stops.add('cushion');
            __test.place(760);__test.action('bark');
            __test.place(918);__test.step(4);
            const hidden=!world.reveal&&!world.stops.has('hall');
            __test.action('bark');
            const began=revealPosition(world.reveal);
            __test.step(10);
            const stillHiddenFromInventory=!world.stops.has('hall');
            __test.step(32);
            const gotKeys=world.stops.has('hall')&&!world.reveal;
            __test.place(gate.x);__test.action('bark');__test.skip();
            world.stops.add('garden');
            __test.place(2415);__test.action('bark');
            const unlocking=transitOpening();
            __test.step(36);
            const open=transitOpening();
            return {hidden,began,stillHiddenFromInventory,gotKeys,unlocking,open,canBoard:world.stops.has('transit')};
        }""")
        self.assertTrue(result['hidden'] and result['began']['lift'] and result['stillHiddenFromInventory'], result)
        self.assertTrue(result['gotKeys'] and result['canBoard'], result)
        self.assertEqual(result['unlocking'], 0)
        self.assertEqual(result['open'], 1)
        page.reload()
        page.locator('#continue').tap()
        self.assertEqual(page.evaluate('transitOpening()'), 1)
        page.evaluate('__test.place(TRANSIT_DOOR-3);__test.step(2)')
        self.assertTrue(page.evaluate('world.boardAt!==undefined && !dialog'))
        page.evaluate('__test.step(50)')
        self.assertTrue(page.evaluate('dialog?.lines===world.outro'))
        page.locator('#skip').tap()
        self.assertEqual(self.snap(page)['idx'], 1)

    def test_m48_reveals_land_on_actual_support_and_bridge_deploys(self):
        page = self.open_page('landscape')
        self.start(page)
        result = page.evaluate("""()=>{
            const drops=[];
            for(const [chapter,id] of [[7,'laundry'],[8,'flag'],[9,'scarf']]){
                __test.load(chapter,null,{skipIntro:true});__test.prepareGate();gate.done=chapter===8;
                const target=CHAPTER_STOPS[chapter].find(stop=>stop[0]===id);
                world.stops.delete(id);
                __test.place(target[1],interactionSurface(target[1]));__test.action('bark');
                const drop=world.reveal;
                __test.step(44);
                drops.push({id,y:drop.ground,surface:interactionSurface(drop.x),got:world.stops.has(id),gone:!world.reveal});
            }
            __test.load(4,null,{skipIntro:true});__test.prepareGate();
            const q=world.platforms.find(q=>q.behavior==='bridge');
            const treat=world.items.find(item=>item.support===q);
            const visibleBefore=availableTreat(treat);
            __test.place(gate.x);__test.action('bark');__test.skip();
            __test.step(5);
            const deploying=q.y>q.baseY;
            __test.step(30);
            return {drops,visibleBefore,deploying,level:q.y===q.baseY,available:availableTreat(treat)};
        }""")
        self.assertTrue(all(drop['got'] and drop['gone'] for drop in result['drops']), result)
        self.assertTrue(all(drop['y']==drop['surface'] for drop in result['drops']))
        self.assertFalse(result['visibleBefore'])
        self.assertTrue(result['deploying'] and result['level'] and result['available'], result)

    def test_m48_barking_does_not_break_furniture_and_contact_only_counts_once(self):
        page = self.open_page()
        self.start(page)
        result = page.evaluate("""()=>{
            __test.load(1,null,{skipIntro:true});__test.prepareGate();gate.done=true;
            const vase=world.props.find(prop=>prop.name==='Flower vase');
            __test.place(vase.x);__test.action('bark');__test.step(2);
            const quiet=damage;
            __test.action('dash');__test.step(2);
            const hit=damage;
            __test.place(vase.x);__test.action('dash');__test.step(2);
            return {quiet,hit,final:damage,broken:vase.hit};
        }""")
        self.assertEqual(result, {'quiet': 0, 'hit': 25, 'final': 25, 'broken': True})


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(MilestoneFourEight(name) for name in loader.getTestCaseNames(MilestoneFourEight)
                              if name.startswith('test_m48_'))
