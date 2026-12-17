"""Build the playable HTML, static website and rebuildable source archives."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo
import json
import subprocess
import sys

from build import CAST_MANIFEST, ROOT, RUNTIME_FILES, build, runtime_assets
from build_web import WEB_FILES, build_web


TITLE = 'Operation_Strawberry_V1.0'
HTML = f'{TITLE}.html'
WEB = f'{TITLE}_Web.zip'
SOURCE = f'{TITLE}_Source.zip'
COMPLETE = f'{TITLE}_Complete.zip'
README = 'Operation_Strawberry_README.txt'
REVIEW = 'Operation_Strawberry_Final_Review.md'
CHECKSUMS = 'SHA256SUMS.txt'
LAN_FILES = ('PLAY_ON_PHONE.cmd', 'phone_server.py', 'Serve-Game.ps1')
SOURCE_DOCUMENTS = (
    'AGENTS.md', 'APPROVED_RELEASE_SPEC.md', 'NARRATIVE_BEATS.md', 'CURRENT_DIALOGUE.md',
    'GAME_DESIGN.md', 'ART_AND_REFERENCES.md', 'SOUNDTRACK_TRACKLIST.json', README,
    'requirements-test.txt',
)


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
    copyfile(ROOT / README, output / README)
    for name in LAN_FILES:
        copyfile(ROOT / name, output / name)
    checksums(output, (HTML, WEB, SOURCE, README))


def finish_packages(output, review, evidence):
    review_output = output / REVIEW
    if review.resolve() != review_output.resolve():
        copyfile(review, review_output)
    names = (HTML, WEB, SOURCE, README, REVIEW, *LAN_FILES)
    files = {name: output / name for name in names}
    if evidence:
        for path in sorted(evidence.iterdir()):
            if path.is_file() and path.suffix.lower() in {'.png', '.jpg', '.jpeg', '.webp'}:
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
                        help='Add reviewed screenshot images to the complete ZIP under evidence/')
    args = parser.parse_args()
    if args.complete:
        finish_packages(args.output, args.complete, args.evidence)
    else:
        if args.evidence:
            parser.error('--evidence requires --complete')
        if args.revision:
            build_from_revision(args.output.resolve(), args.revision)
        else:
            build_packages(args.output)
