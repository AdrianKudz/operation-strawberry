"""Play all ten chapters using trusted Chromium keyboard events at a stepped clock."""
import argparse
from collections import Counter
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import shutil
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ACTIONS = {'bark': 'KeyE', 'jump': 'Space', 'dash': 'KeyX'}
MOVEMENT = {'left': 'ArrowLeft', 'right': 'ArrowRight'}


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def play(page, planner, path, all_secrets):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
    assert page.goto(path).status == 200
    page.evaluate("""() => {
        window.trustedKeys = 0;
        window.addEventListener('keydown', event => {
            if (event.isTrusted) window.trustedKeys++;
        }, true);
    }""")
    page.locator('#mute').click()
    page.locator('#start').click()
    page.evaluate(planner, {'trustedInput': True, 'readDialogue': True, 'allSecrets': all_secrets})
    counts = Counter()
    direction = ''
    for _ in range(10000):
        item = page.evaluate('__test.nextRouteInput()')
        if 'result' in item:
            break
        cmd = item['command']
        counts[cmd if cmd != 'action' else item['action']] += 1
        keyboard = page.keyboard
        if cmd == 'move':
            if direction:
                keyboard.up(MOVEMENT[direction])
            direction = item['direction']
            if direction:
                keyboard.down(MOVEMENT[direction])
        elif cmd == 'action':
            key = ACTIONS[item['action']]
            if key == 'Space':
                keyboard.up(key)
            if item.get('hold') and key == 'Space':
                keyboard.down(key)
            else:
                keyboard.press(key)
        else:
            keyboard.press('Enter' if cmd == 'next' else 'KeyS')
    else:
        item = {'result': {'passed': False, 'reason': 'input budget',
                           'snapshot': page.evaluate('__test.snapshot()')}}
    result = item['result']
    result['errors'] = errors
    result['commands'] = dict(counts)
    result['trustedKeydownCount'] = page.evaluate('window.trustedKeys')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('test_html', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--all-secrets', action='store_true')
    parser.add_argument('--route', type=Path, default=ROOT / 'tests' / 'route.js')
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0),
                                 partial(QuietServer, directory=args.test_html.resolve().parent))
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    url = f'http://127.0.0.1:{server.server_port}/{args.test_html.name}'
    try:
        with sync_playwright() as runner:
            browser = runner.chromium.launch(executable_path=(os.environ.get('STRAWBERRY_BROWSER_PATH') or shutil.which('chromium')))
            page = browser.new_page(viewport={'width': 1366, 'height': 768})
            page.add_init_script('window.requestAnimationFrame = () => 0')
            result = play(page, args.route.read_text(), url, args.all_secrets)
            if result['passed']:
                assert page.locator('#end').is_visible()
                page.evaluate('__test.draw()')
                page.screenshot(path=args.output.with_suffix('.png'))
                page.locator('#watchCredits').click()
                assert page.locator('#creditName').text_content() == 'Jake'
                page.locator('#skipCredits').click()
                assert page.locator('#end').is_visible()
            result['chromium'] = browser.version
            browser.close()
        args.output.write_text(json.dumps(result, indent=2) + '\n')
        print(json.dumps(result))
        return 0 if result['passed'] and not result['errors'] else 1
    finally:
        server.shutdown()
        worker.join()
        server.server_close()


if __name__ == '__main__':
    raise SystemExit(main())
