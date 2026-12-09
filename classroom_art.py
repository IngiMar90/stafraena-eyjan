"""Export original game artwork for the classroom pack (requires Node, Pillow and PyMuPDF)."""
from io import BytesIO
from json import loads
from pathlib import Path
from subprocess import check_output
from PIL import Image
import fitz

ROOT=Path(__file__).resolve().parent
PARTS=('partCell','partKey','partLens','partSignal','partShield','partSwitch')

def sprites():
    js="require('./sprites.js'); const a=ISLAND_SPRITES; console.log(JSON.stringify(Object.fromEntries(a.keys.map(k=>[k,a.svg(k)]))));"
    return loads(check_output(['node','-e',js],cwd=ROOT,text=True))

def raster(svg,scale=1):
    with fitz.open(stream=svg.encode(),filetype='svg') as doc:
        png=doc[0].get_pixmap(matrix=fitz.Matrix(scale,scale),alpha=True).tobytes('png')
    return Image.open(BytesIO(png)).convert('RGBA')

def export():
    files=ROOT/'delivery'/'aefingaskrar'
    files.mkdir(parents=True,exist_ok=True)
    arts=sprites()
    for filename,key in [('viti.png','beacon'),('hofn.png','dock'),('kort.png','island')]:
        raster(arts[key],2).save(files/filename,optimize=True)
    sheet=Image.new('RGBA',(128*len(arts),128))
    for i,(key,svg) in enumerate(arts.items()):
        sheet.alpha_composite(raster(svg),(i*128,0))
    sheet.save(ROOT/'delivery'/'Stafraena_eyjan_sprites.png',optimize=True)

if __name__=='__main__':
    export()
