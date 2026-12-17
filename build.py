"""Build the standalone Canvas game. Test output is opt-in and separate."""
from argparse import ArgumentParser
import base64
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
VISUAL_MODULES = (
    'scenery.js', 'visuals.js', 'finale.js', 'chapters.js', 'interactions.js',
    'interaction-art.js', 'terrain.js', 'actor-actions.js',
)
RUNTIME_FILES = (
    'index.template.html', 'game.js', 'levels.js', 'dialogue-art.js',
    'trophies.js', 'trophy-cabinet.js', 'trophy-cabinet.css',
    'audio_score.json', 'audio.js', *VISUAL_MODULES,
)
CAST_MANIFEST = ROOT / 'assets' / 'approved_cast' / 'runtime.json'


def image_uri(image):
    return 'data:image/' + image.suffix[1:] + ';base64,' + base64.b64encode(image.read_bytes()).decode()


def runtime_assets(cast):
    assets = {
        image.stem: image
        for image in (sorted((ROOT / 'assets').glob('*.png'))
                      + sorted((ROOT / 'assets' / 'polish').glob('*.png')))
        if not image.stem.startswith(('app_icon_', 'portrait_', 'expression_', 'emote',
                                      'pose_', 'npc_', 'ralph_', 'scenery_', 'gull_king_', 'set_gull_'))
    }
    definitive = ROOT / 'assets' / 'definitive'
    assets.update({image.stem: image
                   for image in sorted(definitive.iterdir())
                   if image.suffix in ('.png', '.webp')})
    for character in cast.values():
        for key in (character['portrait'], *character['expressions'].values(),
                    *character['poses'].values(), *character.get('movement', ())):
            if key not in assets:
                assets[key] = CAST_MANIFEST.parent / (key + '.png')
    return assets


def build(output, *, test=False):
    cast = json.loads(CAST_MANIFEST.read_text(encoding='utf-8'))
    assets = {key: image_uri(path) for key, path in sorted(runtime_assets(cast).items())}
    game = (ROOT / 'game.js').read_text(encoding='utf-8')
    hook = (ROOT / 'tests/game_hook.js').read_text(encoding='utf-8') if test else ''
    parts = {
        'ICON': image_uri(ROOT / 'assets' / 'app_icon_192.png'),
        'ART': 'const ART=' + json.dumps(assets, separators=(',', ':')) + ';',
        'LEVELS': (ROOT / 'levels.js').read_text(encoding='utf-8') + ';\n'
        + 'const APPROVED_CAST=' + json.dumps(cast, separators=(',', ':')) + ';\n'
        + (ROOT / 'dialogue-art.js').read_text(encoding='utf-8'),
        'AUDIO': 'const SCORE=' + (ROOT / 'audio_score.json').read_text(encoding='utf-8')
        + ';\n' + (ROOT / 'audio.js').read_text(encoding='utf-8'),
        'VISUALS': '\n'.join((ROOT / name).read_text(encoding='utf-8') for name in VISUAL_MODULES),
        'TROPHIES': '\n'.join((ROOT / name).read_text(encoding='utf-8')
                              for name in ('trophies.js', 'trophy-cabinet.js')),
        'TROPHY_STYLE': (ROOT / 'trophy-cabinet.css').read_text(encoding='utf-8'),
        'GAME': game.replace('/*__TEST__*/', hook),
    }
    html = (ROOT / 'index.template.html').read_text(encoding='utf-8')
    for name, source in parts.items():
        html = html.replace(f'/*__{name}__*/', source)
    output.write_text(html, encoding='utf-8')
    print(f'Built {output} ({output.stat().st_size:,} bytes)')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    output_options = parser.add_mutually_exclusive_group()
    output_options.add_argument('--output', type=Path, help='Write the playable HTML to this path')
    output_options.add_argument('--test-output', type=Path, help='Build with test tools in a separate HTML file')
    args = parser.parse_args()
    output = args.test_output or args.output or ROOT / 'index.html'
    if args.test_output and output.resolve().name == 'index.html':
        parser.error('Give test output a filename other than index.html')
    build(output, test=bool(args.test_output))
