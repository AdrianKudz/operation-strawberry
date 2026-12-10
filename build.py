from pathlib import Path
import base64,json
root=Path(__file__).parent
art={p.stem:'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/'assets').glob('*.png')) if not p.stem.startswith('app_icon_')}
html=(root/'index.template.html').read_text().replace('/*__ART__*/','const ART='+json.dumps(art,separators=(',',':'))+';').replace('/*__LEVELS__*/',(root/'levels.js').read_text()).replace('/*__AUDIO__*/','const SCORE='+ (root/'audio_score.json').read_text()+';\n'+(root/'audio.js').read_text()).replace('/*__GAME__*/',(root/'game.js').read_text())
(root/'index.html').write_text(html)
print('Built',root/'index.html',len(html),'characters')
