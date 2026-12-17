"""Check the native human cels used by the Definitive Edition renderer."""
import unittest

import milestone1 as baseline


class DefinitiveCast(baseline.MilestoneOne):
    def test_definitive_cast_uses_native_detail_without_moving_feet(self):
        page = self.open_page()
        self.settle_art(page)
        self.start(page)
        result = page.evaluate("""()=>{
            const painted=[], original=paintArt;
            paintArt=(key,...args)=>{painted.push(key);return original(key,...args)};
            return Object.entries(APPROVED_CAST).filter(([name])=>!['jake','ralph'].includes(name)).map(([name,actor])=>{
                const base=actor.poses.sit??actor.poses.idle;
                const image=imgs[base];
                const width=image.naturalWidth,height=image.naturalHeight;
                const {g}=makePaper(width,height);
                g.drawImage(image,0,0);
                const pixels=g.getImageData(0,0,width,height).data;
                let bottom=-1, ink=0;
                for(let offset=3;offset<pixels.length;offset+=4){
                    if(!pixels[offset])continue;
                    bottom=Math.floor(offset/(4*width));ink++;
                }
                painted.length=0;
                person(name[0].toUpperCase()+name.slice(1),240,226);
                return {name, size:[width,height], bottom, ink,choseApproved:painted.includes(base),ground:actor.ground};
            });
        }""")
        self.assertEqual(len(result), 19)
        for actor in result:
            with self.subTest(actor=actor['name']):
                self.assertIn(actor['size'], [[128,128],[256,256]])
                self.assertAlmostEqual((actor['bottom']+1)*128/actor['size'][1], actor['ground'], delta=2)
                self.assertGreater(actor['ink'], 400)
                self.assertTrue(actor['choseApproved'])


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(DefinitiveCast(name) for name in loader.getTestCaseNames(DefinitiveCast)
                              if name.startswith('test_definitive_'))
