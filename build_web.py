"""Build the static website in dist/."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import NamedTemporaryFile
import hashlib
import json
import shutil

from build import ROOT, build


WEB_FILES = ('index.html', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png')


def build_web(destination, standalone):
    destination.mkdir(parents=True, exist_ok=True)
    unexpected = {file.name for file in destination.iterdir()}.difference(WEB_FILES)
    if unexpected:
        raise ValueError(f'Unexpected staging files: {", ".join(sorted(unexpected))}')
    for size in (192, 512):
        shutil.copyfile(ROOT / 'assets' / f'app_icon_{size}.png', destination / f'icon-{size}.png')
    html = standalone.read_text(encoding='utf-8')
    if 'window.__test' in html:
        raise ValueError('Test hook leaked into release staging')
    links = '<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png">'
    html = html.replace('</head>', links + '</head>')
    offline_script = ('<script>if("serviceWorker" in navigator && location.protocol === "https:" && '
                      'new URLSearchParams(location.search).get("offline")==="1"){'
                      'navigator.serviceWorker.register("./sw.js").catch(console.warn);}</script>')
    html = html.replace('</body>', offline_script + '</body>')
    manifest = {
        'name': 'Jake the Dog: Operation Strawberry · Artwork & Gameplay Reconstruction',
        'short_name': 'Operation Strawberry',
        'id': './', 'start_url': './', 'scope': './', 'display': 'standalone',
        'background_color': '#302633', 'theme_color': '#302633',
        'icons': [{'src': f'icon-{size}.png', 'sizes': f'{size}x{size}', 'type': 'image/png', 'purpose': 'any'}
                  for size in (192, 512)],
    }
    (destination / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    version = hashlib.sha256(html.encode()).hexdigest()[:12]
    (destination / 'sw.js').write_text('''// Optional offline mode for authorized use on a device.
const PREFIX = 'strawberry-family-', CACHE = PREFIX + "''' + version + '''", FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const u=new URL(e.request.url);if(!FILES.some(f=>new URL(f,self.registration.scope).pathname===u.pathname))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));});
''', encoding='utf-8')
    with NamedTemporaryFile(mode='w', encoding='utf-8', dir=destination.parent, delete=False) as temporary:
        temporary.write(html)
        temporary_path = Path(temporary.name)
    try:
        temporary_path.replace(destination / 'index.html')
    finally:
        temporary_path.unlink(missing_ok=True)
    print('Staged website in', destination)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--destination', type=Path, default=ROOT / 'dist')
    args = parser.parse_args()
    standalone = ROOT / 'index.html'
    build(standalone)
    build_web(args.destination, standalone)
