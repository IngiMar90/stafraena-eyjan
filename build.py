import json
from pathlib import Path
p=Path(__file__).resolve().parent
shell=(p/'shell.html').read_text()
assert shell.count('/*SPRITES*/')==1 and shell.count('/*GAME*/')==1
translations=[line.split('\t') for line in (p/'i18n.tsv').read_text().splitlines() if line and not line.startswith('#')]
assert all(len(row)==3 and all(row) for row in translations), 'Each row must contain IS, EN, PL'
assert len({row[0] for row in translations})==len(translations), 'Duplicate translation key'
localizer=(p/'i18n.js').read_text().replace('/*TRANSLATIONS*/[]',json.dumps(translations,ensure_ascii=False))
game=localizer+'\n'+'\n'.join((p/n).read_text() for n in ('engine.js','story.js','tutorial.js','workshop.js','games.js'))
html=shell.replace('/*SPRITES*/',(p/'sprites.js').read_text()).replace('/*GAME*/',game)
assert '</script' not in (p/'sprites.js').read_text().lower() and '</script' not in game.lower()
(p/'dist/index.html').write_text(html)
