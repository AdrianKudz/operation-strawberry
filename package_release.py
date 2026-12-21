"""Build the playable HTML, static website and rebuildable source archives."""
from argparse import ArgumentParser
from hashlib import sha256
from html import escape
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo
import base64
import json
import subprocess
import sys

from build import CAST_MANIFEST, ROOT, RUNTIME_FILES, build, runtime_assets
from build_web import WEB_FILES, build_web


TITLE = 'Operation_Strawberry_V1.5'
HTML = f'{TITLE}.html'
WEB = f'{TITLE}_Web.zip'
SOURCE = f'{TITLE}_Source.zip'
COMPLETE = f'{TITLE}_Complete.zip'
GUIDE = f'{TITLE}_Guide.txt'
DIALOGUE = f'{TITLE}_Dialogue.md'
REVIEW = f'{TITLE}_Report.md'
GALLERY = f'{TITLE}_Gallery.html'
COMPARISON = f'{TITLE}_Comparison.html'
CHECKSUMS = 'SHA256SUMS.txt'
LAN_FILES = ('PLAY_ON_PHONE.cmd', 'phone_server.py', 'Serve-Game.ps1')
SOURCE_DOCUMENTS = (
    'AGENTS.md', 'APPROVED_RELEASE_SPEC.md', 'NARRATIVE_BEATS.md', 'CURRENT_DIALOGUE.md',
    'GAME_DESIGN.md', 'ART_AND_REFERENCES.md', 'SOUNDTRACK_TRACKLIST.json', GUIDE,
    'HANDOFF_STATUS.md', 'QA_MATRIX.md',
    'requirements-test.txt', 'design/NARRATIVE_VOICES.md', 'export_dialogue.js', 'README.md',
)
ART_AUTHORS = ('author_hd_cast.py', 'author_hd_props.py', 'redraw_dogs.py',
               'author_ian.py', 'author_trophy_badges.py')
MEDIA = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
}


def make_zip(path, files):
    """Use stable entry order, permissions and timestamps to make repeats reproducible."""
    with ZipFile(path, 'w') as archive:
        for name, source in sorted(files.items()):
            entry = ZipInfo(name)
            entry.external_attr = 0o100644 << 16
            codec = ZIP_STORED if source.suffix == '.zip' else ZIP_DEFLATED
            archive.writestr(entry, source.read_bytes(), compress_type=codec, compresslevel=9)
    with ZipFile(path) as archive:
        bad_entry = archive.testzip()
        if bad_entry:
            raise ValueError(f'{path.name} failed its archive integrity check at {bad_entry}')


def source_files():
    cast = json.loads(CAST_MANIFEST.read_text(encoding='utf-8'))
    paths = set(runtime_assets(cast).values())
    paths.update({CAST_MANIFEST, ROOT / 'assets/definitive/sources.json',
                  ROOT / 'assets/app_icon_192.png', ROOT / 'assets/app_icon_512.png'})
    paths.update(ROOT / name for name in (*RUNTIME_FILES, *SOURCE_DOCUMENTS, *LAN_FILES,
                  'build.py', 'build_web.py', 'package_release.py', 'preview.py',
                  'soundtrack.mp3', 'render_soundtrack.py'))
    paths.update(ROOT / name for name in ART_AUTHORS if (ROOT / name).is_file())
    paths.update(path for path in (ROOT / 'tests').iterdir() if path.is_file() and path.suffix in {'.py', '.js'})
    return {path.relative_to(ROOT).as_posix(): path for path in paths}


def checksums(output, names):
    entries = []
    for name in names:
        file = output / name
        with file.open('rb') as content:
            digest = sha256()
            for piece in iter(lambda: content.read(2**20), b''):
                digest.update(piece)
        entries.append(f'{digest.hexdigest()}  {name}\n')
        print(f'{name}: {file.stat().st_size:,} bytes, SHA-256 {digest.hexdigest()}')
    (output / CHECKSUMS).write_text(''.join(entries), encoding='utf-8')


def build_packages(output):
    output.mkdir(parents=True, exist_ok=True)
    build(output / HTML)
    with TemporaryDirectory(prefix='.strawberry-web-', dir=output) as temporary:
        web = Path(temporary)
        build_web(web, output / HTML)
        make_zip(output / WEB, {name: web / name for name in WEB_FILES})
    make_zip(output / SOURCE, source_files())
    copyfile(ROOT / GUIDE, output / GUIDE)
    copyfile(ROOT / 'CURRENT_DIALOGUE.md', output / DIALOGUE)
    for name in LAN_FILES:
        copyfile(ROOT / name, output / name)
    checksums(output, (HTML, WEB, SOURCE, GUIDE, DIALOGUE))


def review_media(directory, filename, label):
    path = (directory / filename).resolve()
    if not path.is_relative_to(directory) or path.suffix.lower() not in MEDIA:
        raise ValueError(f'Expected a reviewed screenshot or recording within {directory}: {filename}')
    media_type = MEDIA[path.suffix.lower()]
    encoded = base64.b64encode(path.read_bytes()).decode('ascii')
    src = f'data:{media_type};base64,{encoded}'
    if media_type.startswith('video/'):
        return f'<video src="{src}" controls muted playsinline preload="metadata" aria-label="{label}"></video>'
    return f'<img src="{src}" alt="{label}" decoding="async" loading="lazy">'


def build_gallery(output, manifest, *, compare=False):
    entries = json.loads(manifest.read_text(encoding='utf-8'))
    if not isinstance(entries, list) or not entries:
        raise ValueError(f'{manifest} must contain a nonempty list of review entries')
    directory = manifest.resolve().parent
    page_title = 'Before and after' if compare else 'Gallery'
    sections = []
    for entry in entries:
        title = escape(entry['title'])
        caption = f'<p>{escape(entry["caption"])}</p>' if entry.get('caption') else ''
        if compare:
            frames = ''.join(
                f'<figure><figcaption>{label}</figcaption><div class="frame">'
                f'{review_media(directory, entry[key], f"{title}, {label}")}</div></figure>'
                for key, label in [('before', '1.4 Level Design and Final Polish'), ('after', '1.5 Narrative Edition')]
            )
        else:
            frames = f'<div class="frame">{review_media(directory, entry["image"], title)}</div>'
        sections.append(f'<section><h2>{title}</h2>{caption}<div class="frames">{frames}</div></section>')

    stylesheet = '''
      :root { color-scheme:dark; font: 16px/1.5 system-ui,sans-serif; background:#1e1724; color:#faf1e7 }
      body { margin:0; }
      main { max-width:1200px; margin:auto; padding:clamp(16px,4vw,48px); }
      header { border-bottom:1px solid #6b546a; padding-bottom:18px; }
      h1,h2 { font-family:Georgia,serif; line-height:1.2; }
      h1 { margin:6px 0 20px; }
      h2 { color:#ffdba0; margin:0 0 10px; }
      p { margin:0 0 12px; color:#e6d5e2; }
      button { font:inherit; padding:8px 14px; min-height:44px; border:1px solid #a684a0;
        border-radius:6px; background:#463147; color:#faf1e7; cursor:pointer; }
      button:focus-visible { outline:2px solid #ffdba0; outline-offset:3px; }
      section { margin:24px 0; padding:clamp(12px,2vw,24px); background:#2a2030; border-radius:12px; }
      .frames { display:grid; gap:12px; }
      .compare .frames { grid-template-columns:repeat(2,minmax(0,1fr)); }
      figure { margin:0; }
      figcaption { margin:0 0 6px; color:#e6d5e2; }
      .frame { overflow:auto; border:1px solid #6b546a; background:#18131c; }
      img,video { display:block; max-width:100%; height:auto; margin:0 auto; }
      .native img { max-width:none; image-rendering:pixelated; }
      @media(max-width:700px) { .compare .frames { grid-template-columns:minmax(0,1fr); } }
    '''
    controls = '''<script>
      const toggle = document.querySelector('button');
      toggle.addEventListener('click', () => {
        const native = document.body.classList.toggle('native');
        toggle.setAttribute('aria-pressed', String(native));
      });
    </script>'''
    layout = 'compare' if compare else ''
    body = ''.join(sections)
    output.write_text(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Operation Strawberry 1.5 · {page_title}</title><style>{stylesheet}</style></head>
<body class="{layout}"><main><header><p>Jake the Dog: Operation Strawberry · Narrative Edition</p>
<h1>{page_title}</h1><button type="button" aria-pressed="false">Show images at original size</button></header>
{body}</main>{controls}</body></html>''', encoding='utf-8')


def finish_packages(output, review, evidence, gallery, comparison):
    review_output = output / REVIEW
    if review.resolve() != review_output.resolve():
        copyfile(review, review_output)
    build_gallery(output / GALLERY, gallery)
    if comparison:
        build_gallery(output / COMPARISON, comparison, compare=True)
    names = (HTML, WEB, SOURCE, GUIDE, DIALOGUE, REVIEW, GALLERY, *LAN_FILES)
    if comparison:
        names += (COMPARISON,)
    files = {name: output / name for name in names}
    if evidence:
        for path in sorted(evidence.iterdir()):
            if path.is_file() and path.suffix.lower() in MEDIA:
                files[f'evidence/{path.name}'] = path
    checksums(output, names)
    files[CHECKSUMS] = output / CHECKSUMS
    make_zip(output / COMPLETE, files)
    checksums(output, (*names, COMPLETE))


def build_from_revision(output, revision):
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='.strawberry-source-', dir=output) as temporary:
        snapshot = Path(temporary)
        compressed = snapshot / 'revision.zip'
        subprocess.run(['git', 'archive', '--format=zip', '--output', str(compressed), revision],
                       cwd=ROOT, check=True)
        with ZipFile(compressed) as archive:
            archive.extractall(snapshot)
        subprocess.run([sys.executable, str(snapshot / 'package_release.py'), str(output.resolve())], check=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='Folder for the downloadable files')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--revision', metavar='GIT_REVISION', help='Build from the tracked files at this Git revision')
    mode.add_argument('--complete', type=Path, metavar='REVIEW',
                      help='Add the final review and combine previously built files into one ZIP')
    parser.add_argument('--evidence', type=Path, metavar='DIRECTORY',
                        help='Add reviewed visuals to the complete ZIP under evidence/')
    parser.add_argument('--gallery', type=Path, metavar='JSON',
                        help='List of gallery entries, each with title, image and optional caption')
    parser.add_argument('--comparison', type=Path, metavar='JSON',
                        help='List of comparison entries, each with title, before, after and optional caption')
    args = parser.parse_args()
    if args.complete:
        if not args.gallery:
            parser.error('--complete requires --gallery')
        finish_packages(args.output, args.complete, args.evidence, args.gallery, args.comparison)
    else:
        if args.evidence or args.gallery or args.comparison:
            parser.error('--evidence, --gallery and --comparison require --complete')
        if args.revision:
            build_from_revision(args.output.resolve(), args.revision)
        else:
            build_packages(args.output)
