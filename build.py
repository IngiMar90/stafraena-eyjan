from pathlib import Path
p=Path(__file__).resolve().parent
shell=(p/'shell.html').read_text()
assert shell.count('/*SPRITES*/')==1 and shell.count('/*GAME*/')==1
game='\n'.join((p/n).read_text() for n in ('engine.js','story.js','tutorial.js','workshop.js','games.js'))
html=shell.replace('/*SPRITES*/',(p/'sprites.js').read_text()).replace('/*GAME*/',game)
assert '</script' not in (p/'sprites.js').read_text().lower() and '</script' not in game.lower()
(p/'dist/index.html').write_text(html)
