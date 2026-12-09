from pathlib import Path
p=Path(__file__).resolve().parent
shell=(p/'shell.html').read_text()
assert shell.count('/*SPRITES*/')==1 and shell.count('/*GAME*/')==1
html=shell.replace('/*SPRITES*/',(p/'sprites.js').read_text()).replace('/*GAME*/',(p/'engine.js').read_text()+'\n'+(p/'games.js').read_text())
assert '</script' not in (p/'sprites.js').read_text().lower() and '</script' not in (p/'games.js').read_text().lower()
(p/'dist/index.html').write_text(html)
