"""Build and ensure the private Cloud preview is running on one fixed port."""
from argparse import ArgumentParser, SUPPRESS
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import URLError
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent
STAGING = ROOT / 'dist'
LOG_DIR = Path(tempfile.gettempdir()) / f'strawberry-preview-{sha256(str(ROOT).encode()).hexdigest()[:12]}'


class PreviewHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)
        return None


def ready(port):
    index = STAGING / 'index.html'
    if not index.is_file():
        return False
    try:
        with urlopen(f'http://127.0.0.1:{port}/', timeout=1.5) as response:
            return sha256(response.read()).digest() == sha256(index.read_bytes()).digest()
    except (OSError, URLError):
        return False


def occupied(port):
    with socket.socket() as probe:
        return probe.connect_ex(('127.0.0.1', port)) == 0


def start(port):
    subprocess.run([sys.executable, str(ROOT / 'build_web.py')], check=True, cwd=ROOT)
    if ready(port):
        print(f'Updated build verified on the existing port {port} listener.')
        return 0
    if occupied(port):
        print(f'Port {port} is occupied by a different service.', file=sys.stderr)
        return 1
    LOG_DIR.mkdir(mode=0o700, exist_ok=True)
    log_path = LOG_DIR / f'port-{port}.log'
    with log_path.open('ab') as log:
        worker = subprocess.Popen(
            [sys.executable, __file__, '--serve', '--port', str(port)],
            cwd=ROOT, stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True,
        )
    for _ in range(20):
        if worker.poll() is not None:
            break
        if ready(port):
            print(f'Private preview ready on port {port}.')
            return 0
        time.sleep(.15)
    print(f'Could not verify port {port}. Server log at {log_path}', file=sys.stderr)
    return 1


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=3000)
    parser.add_argument('--status', action='store_true', help='Verify the exact staged build is being served.')
    parser.add_argument('--serve', action='store_true', help=SUPPRESS)
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error('port must be between 1 and 65535')
    if args.status:
        serving = ready(args.port)
        print(f'Port {args.port} is {"serving the current build" if serving else "unavailable or serving a different build"}.')
        return 0 if serving else 1
    if args.serve:
        with ThreadingHTTPServer(('0.0.0.0', args.port), partial(PreviewHandler, directory=STAGING)) as server:
            server.serve_forever()
    return start(args.port)


if __name__ == '__main__':
    sys.exit(main())
