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
                const hd=imgs['hd_'+base], hdBlink=imgs['hd_'+base+'_blink'];
                const {g}=makePaper(256,256);
                g.drawImage(imgs[base],0,0,256,256);
                const basePixels=g.getImageData(0,0,256,256).data;
                g.clearRect(0,0,256,256);g.drawImage(hd,0,0);
                const hdPixels=g.getImageData(0,0,256,256).data;
                let paintedDetails=0,bottom=-1;
                for(let offset=0;offset<hdPixels.length;offset+=4){
                    if(!hdPixels[offset+3]) continue;
                    bottom=Math.max(bottom,Math.floor(offset/(4*256)));
                    if(basePixels[offset]!==hdPixels[offset]||basePixels[offset+1]!==hdPixels[offset+1]||
                        basePixels[offset+2]!==hdPixels[offset+2]) paintedDetails++;
                }
                painted.length=0;
                person(name[0].toUpperCase()+name.slice(1),240,226);
                return {name, size:[hd.naturalWidth,hd.naturalHeight], bottom, paintedDetails,
                    choseHD:painted.some(key=>key.startsWith('hd_'+base)),blinkWidth:hdBlink.naturalWidth};
            });
        }""")
        self.assertEqual(len(result), 18)
        for actor in result:
            with self.subTest(actor=actor['name']):
                self.assertEqual(actor['size'], [256, 256])
                self.assertEqual(actor['bottom'], 235)
                self.assertGreater(actor['paintedDetails'], 250)
                self.assertTrue(actor['choseHD'])
                self.assertEqual(actor['blinkWidth'], 256)


def load_tests(loader, tests, pattern):
    return unittest.TestSuite(DefinitiveCast(name) for name in loader.getTestCaseNames(DefinitiveCast)
                              if name.startswith('test_definitive_'))
