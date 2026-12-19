"""Trusted desktop and touch input across the release viewport matrix."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import shutil
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

PHONES = ((320, 568), (375, 667), (390, 844), (430, 932), (440, 956))
DESKTOPS = ((1366, 768), (1920, 1080))
TABLETS = ((768, 1024), (1024, 768))
BOX_SELECTORS = ('#stage', '#game', '#dialog', '#next', '#skip', '#pause')
SHOT_SIZES = ((320, 568), (390, 844), (440, 956), (956, 440), (1920, 1080))
TRUST_PROBE = """(() => {
    window.trusted = [];
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointermove', 'keydown', 'keyup']) {
        window.addEventListener(type, e => {
            if (e.isTrusted)
                trusted.push([type, e.pointerType ?? e.code, e.target.dataset.control ?? e.target.id]);
        }, true);
    }
})()"""


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def assert_fit(box, width, height, name):
    assert box, name + ' has no visible box'
    assert box['x'] >= -1 and box['y'] >= -1, (name, box)
    assert box['x'] + box['width'] <= width + 1, (name, box)
    assert box['y'] + box['height'] <= height + 1, (name, box)


def safe_area(cdp, portrait):
    insets = dict(top=24, bottom=24, left=0, right=0) if portrait else dict(top=0, bottom=14, left=28, right=28)
    try:
        cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': insets})
    except Exception as error:
        if "wasn't found" not in str(error):
            raise
        return None
    return insets


def touch_play(page, cdp):
    points = {}
    for index, action in enumerate(('right', 'jump', 'bark', 'dash'), 1):
        box = page.locator(f'[data-control={action}]').bounding_box()
        points[action] = {'x': box['x'] + box['width'] / 2, 'y': box['y'] + box['height'] / 2, 'id': index}
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [points['right']]})
    page.evaluate('__test.step(8)')
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [points['right'], points['jump']]})
    page.evaluate('__test.step(8)')
    vertical = page.evaluate('__test.snapshot().y')
    assert vertical < 208, vertical
    cdp.send('Input.dispatchTouchEvent', {
        'type': 'touchStart',
        'touchPoints': [points['right'], points['jump'], points['bark'], points['dash']],
    })
    pressed = page.evaluate('__test.snapshot().input')
    movement = page.evaluate("""()=>{
        const before = p.x;
        __test.step(6);
        return {dx:p.x-before, bark:p.bark, dash:p.dash};
    }""")
    assert set(pressed) == {'right', 'jump', 'bark', 'dash'}, pressed
    assert movement['dx'] > 5 and movement['bark'] > 0 and movement['dash'] > 0, movement
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchCancel', 'touchPoints': []})
    assert page.evaluate('__test.snapshot().input') == []
    return {'jumpY': round(vertical, 2), 'combinedDx': round(movement['dx'], 2), 'held': pressed}


def keyboard_play(page):
    page.keyboard.down('ArrowRight')
    page.evaluate('__test.step(8)')
    page.keyboard.down('w')
    page.evaluate('__test.step(8)')
    vertical = page.evaluate('__test.snapshot().y')
    assert vertical < 208, vertical
    page.keyboard.press('KeyE')
    page.keyboard.press('KeyX')
    movement = page.evaluate("""()=>{
        const before = p.x;
        __test.step(6);
        return {dx:p.x-before, bark:p.bark, dash:p.dash};
    }""")
    page.keyboard.up('w')
    page.keyboard.up('ArrowRight')
    assert movement['dx'] > 5 and movement['bark'] > 0 and movement['dash'] > 0, movement
    assert page.evaluate('__test.snapshot().input') == []
    return {'jumpY': round(vertical, 2), 'combinedDx': round(movement['dx'], 2)}


def audit_viewport(browser, url, output, width, height, touch):
    context = browser.new_context(
        viewport={'width': width, 'height': height}, has_touch=touch,
        is_mobile=touch, device_scale_factor=2 if touch else 1,
    )
    try:
        context.add_init_script('window.requestAnimationFrame = () => 0')
        context.add_init_script(TRUST_PROBE)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
        cdp = context.new_cdp_session(page)
        insets = safe_area(cdp, height > width) if touch else None
        assert page.goto(url).status == 200
        if insets:
            padding = page.evaluate("""Object.fromEntries(
                ['top','bottom','left','right'].map(side => [
                    side, parseFloat(getComputedStyle(document.body).getPropertyValue('padding-'+side))
                ]))""")
            assert all(padding[side] >= value for side, value in insets.items()), (padding, insets)
        page.locator('#start').tap() if touch else page.locator('#start').click()
        assert_fit(page.locator('#howToPlay').bounding_box(), width, height, 'instructions')
        page.locator('#startAdventure').tap() if touch else page.locator('#startAdventure').click()
        page.evaluate('__test.draw()')
        for name in BOX_SELECTORS:
            if name == '#pause' and page.locator(name).is_hidden():
                continue
            assert_fit(page.locator(name).bounding_box(), width, height, name)
        changed_height = height - 48 if touch else height
        if touch:
            page.set_viewport_size({'width': width, 'height': changed_height})
            assert_fit(page.locator('#dialog').bounding_box(), width, changed_height, '#dialog after toolbar resize')
            assert_fit(page.locator('#skip').bounding_box(), width, changed_height, '#skip after toolbar resize')
            page.set_viewport_size({'width': width, 'height': height})
        if (width, height) in SHOT_SIZES:
            page.screenshot(path=output / f'{width}x{height}-dialogue.png')
        page.locator('#skip').tap() if touch else page.keyboard.press('KeyS')
        if touch:
            controls = page.locator('.controls button').all()
            assert len(controls) == 5
            for button in controls:
                box = button.bounding_box()
                assert_fit(box, width, height, button.get_attribute('data-control'))
                assert box['width'] >= 44 and box['height'] >= 44, box
            movement = touch_play(page, cdp)
            right = page.locator('[data-control=right]').bounding_box()
            point = {'x': right['x'] + right['width'] / 2, 'y': right['y'] + right['height'] / 2, 'id': 1}
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [point]})
            assert page.evaluate('__test.snapshot().input') == ['right']
            page.set_viewport_size({'width': height, 'height': width})
            page.wait_for_function('__test.snapshot().input.length===0')
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            page.set_viewport_size({'width': width, 'height': height})
        else:
            assert page.locator('#controls').is_hidden()
            movement = keyboard_play(page)
        page.evaluate('__test.draw()')
        if (width, height) in SHOT_SIZES:
            page.screenshot(path=output / f'{width}x{height}-play.png')
        page.locator('#pause').tap() if touch else page.keyboard.press('Escape')
        for name in ('#resume', '#restart', '#home', '#musicVolume', '#effectsVolume', '#frameRate'):
            assert page.locator(name).is_visible(), name
            assert_fit(page.locator(name).bounding_box(), width, height, name)
        assert page.evaluate('document.documentElement.scrollWidth') == width
        assert page.evaluate('scrollX===0 && scrollY===0')
        assert not errors, errors
        events = page.evaluate('trusted')
        event_type = 'pointerdown' if touch else 'keydown'
        assert sum(event[0] == event_type for event in events) >= 4, events
        return {'size': [width, height], 'safeAreaOverride': insets, 'touch': touch,
                'result': 'pass', 'movement': movement, 'trustedEvents': len(events)}
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('test_html', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0),
                                 partial(QuietServer, directory=args.test_html.resolve().parent))
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    url = f'http://127.0.0.1:{server.server_port}/{args.test_html.name}'
    try:
        with sync_playwright() as runner:
            browser = runner.chromium.launch(executable_path=(os.environ.get('STRAWBERRY_BROWSER_PATH') or shutil.which('chromium')))
            results = {'chromium': browser.version, 'runs': []}
            sizes = [(w, h, True) for w, h in (*PHONES, *((h, w) for w, h in PHONES), *TABLETS)]
            sizes += [(w, h, False) for w, h in DESKTOPS]
            for width, height, touch in sizes:
                try:
                    result = audit_viewport(browser, url, args.output, width, height, touch)
                except Exception as error:
                    result = {'size': [width, height], 'result': 'fail', 'reason': str(error)}
                print(json.dumps(result), flush=True)
                results['runs'].append(result)
            browser.close()
        (args.output / 'viewport-audit.json').write_text(json.dumps(results, indent=2) + '\n')
        return 1 if any(run['result'] == 'fail' for run in results['runs']) else 0
    finally:
        server.shutdown()
        thread.join()
        server.server_close()


if __name__ == '__main__':
    raise SystemExit(main())
