"""Build a public-safe static staging folder. Does not publish or upload anything."""
from pathlib import Path
from tempfile import NamedTemporaryFile
import hashlib, json, shutil, subprocess, sys
r=Path(__file__).resolve().parent
subprocess.run([sys.executable,str(r/'build.py')],check=True)
d=r/'dist'; d.mkdir(exist_ok=True)
allowed={'index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png'}
for p in d.iterdir():
 if p.name not in allowed: raise SystemExit(f'Unexpected file in dist: {p.name}; inspect manually before deploying.')
for n in (192,512):shutil.copy2(r/'assets'/f'app_icon_{n}.png',d/f'icon-{n}.png')
html=(r/'index.html').read_text()
assert 'window.__test' not in html, 'Test hook leaked into release staging'
html=html.replace('</head>','<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"></head>')
# No cache of private content by default. Opt-in offline mode only after privacy approval.
html=html.replace('</body>','<script>if("serviceWorker" in navigator && location.protocol === "https:" && new URLSearchParams(location.search).get("offline")==="1"){navigator.serviceWorker.register("./sw.js").catch(console.warn);}</script></body>')
manifest={'name':'Jake the Dog: Operation Strawberry','short_name':'Operation Strawberry','id':'./','start_url':'./','scope':'./','display':'standalone','background_color':'#302633','theme_color':'#302633','icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]}
(d/'manifest.webmanifest').write_text(json.dumps(manifest,indent=2))
ver=hashlib.sha256(html.encode()).hexdigest()[:12]
(d/'sw.js').write_text('''// Optional offline mode. Do not enable for access-restricted family content without approval.
const CACHE = 'strawberry-'''+ver+'''', FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('strawberry-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const u=new URL(e.request.url);if(!FILES.some(f=>new URL(f,self.registration.scope).pathname===u.pathname))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));});
''')
with NamedTemporaryFile(mode='w',encoding='utf-8',dir=r,delete=False) as temporary:
    temporary.write(html)
    temporary_path=Path(temporary.name)
try:
    temporary_path.replace(d/'index.html')
finally:
    temporary_path.unlink(missing_ok=True)
assert {p.name for p in d.iterdir()}==allowed
print('Staging web build:',d,'(not uploaded; offline disabled by default)')
