"""Build the standalone Icelandic classroom distribution."""
from pathlib import Path
from shutil import copyfile
from subprocess import run
from sys import executable
from zipfile import ZIP_DEFLATED, ZipFile
from pypdf import PdfReader, PdfWriter

root=Path(__file__).resolve().parent
dest=root/'delivery'
dest.mkdir(exist_ok=True)
for task in ('build.py','verify.py','guide.py'):
    run([executable,task],cwd=root,check=True)
copyfile(root/'dist'/'index.html',dest/'Stafraena_eyjan.html')
guide=dest/'Stafraena_eyjan_kennarahandbok.pdf'
reader=PdfReader(guide)
assert len(reader.pages)==8
writer=PdfWriter()
for i in (5,7):
    writer.add_page(reader.pages[i])
writer.add_metadata({'/Title':'Stafræna eyjan: myndspjöld fyrir nemendur'})
cards=dest/'Stafraena_eyjan_myndspjold.pdf'
with cards.open('wb') as f:
    writer.write(f)
start=dest/'Byrja-her.txt'
start.write_text("""STAFRÆNA EYJAN
1. Dragðu skrárnar út úr ZIP-safninu.
2. Opnaðu Stafraena_eyjan.html í Chrome. Net og reikningur eru ekki nauðsynleg.
3. Prófaðu fyrst á einni nemendatölvu; skólinn gæti takmarkað opnun staðbundinnar HTML-skrár.
4. Veldu Skjalageymslan → Leiðsögn → Verkefni 1 til að æfa að finna skrá.
5. Prentaðu myndspjöldin og settu myndirnar úr aefingaskrar í Niðurhal fyrir verklega lotu.
6. Handbókin er með sex klukkustunda dagskrá, stuttar kennslulotur og PowerPoint/Teams-verkefni.
""",encoding='utf-8')
names=['Stafraena_eyjan.html',guide.name,cards.name,start.name,'Stafraena_eyjan_sprites.png',
       'aefingaskrar/viti.png','aefingaskrar/hofn.png','aefingaskrar/kort.png']
zip_path=dest/'Stafraena_eyjan_kennslupakki.zip'
with ZipFile(zip_path,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for name in names:
        z.write(dest/name,arcname=name)
with ZipFile(zip_path) as z:
    assert z.testzip() is None and z.namelist()==names
for name in names+['Stafraena_eyjan_kennslupakki.zip']:
    print(f'{(dest/name).stat().st_size:7}  {name}')
