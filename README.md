# Stafræna eyjan

Myndrænn kennsluleikur á íslensku: sex stöðvar, þrjú stig á stöð og þrjú verkefni á stigi. Hjálpaðu Kilju að koma vitanum í lag. Sjálfgefið er hljóðlaust; enginn tími er tekinn og mistök kosta ekki stig.

## Tungumál / Languages / Języki

Notaðu **Íslenska**, **English** eða **Polski** efst. Sama verkefni og framvinda haldast þegar skipt er. Viðmót, leiðbeiningar, sýnidæmi, vísbendingar, endurgjöf og skráaverkstæði fylgja tungumálinu. Dæmaskráarheiti haldast óbreytt. Upplestur fer aðeins fram með rödd sem er uppsett á tækinu fyrir valið tungumál.

## Að prófa leikinn

Sæktu eða klónaðu þetta safn og opnaðu **dist/index.html** í Chrome. Notaðu **Skrár → Niðurhal** á Chromebook. Staðbundin HTML-skrá gæti þurft leyfi á stýrðum skólatækjum. Leikurinn þarfnast ekki nets, reiknings eða viðbóta. Námsframvinda er vistuð í núverandi vafra ef hann leyfir. Engum upplýsingum er safnað eða miðlað af leiknum.

Skráaverkstæðið æfir endurnefningu, færslu og varðveislu tveggja útgáfa. Stillingar bjóða stærri hnappa og meiri birtuskil. Myndasmiðjan býður bæði drátt og val með hnöppum. Upplestur krefst uppsettrar raddar á völdu tungumáli. Safna má sex myndrænum varahlutum og kveikja sjálfur á vitanum. Ekkert er læst: velja má ólík stig á hverri stöð. Hægt er að slökkva á lokahreyfingunni. Nýr leikmaður getur byrjað strax á Höfninni. Einnig má velja stöð, stig, verkefni og endurspila. Sýnidæmi er valfrjáls æfing í 2–3 skrefum sem breytir ekki framvindu. Leikurinn er hugsaður fyrir stuttar 15–20 mínútna lotur, ekki langa skjásetu eða að klára allt sama dag.

## Að kenna með leiknum

- **Veikari hópar:** prófaðu Skjalageymslan → Leiðsögn → Verkefni 1. Sýndu eina aðgerð, prófið saman og láttu nemandann síðan prófa nýtt dæmi. Sýnidæmi og myndspjöld draga úr lestrarálagi.
- **Miðlungshópur:** prófaðu Myndasmiðjan → Æfing. Endurtakið í PowerPoint: settu mynd á glæru, færðu hana, breyttu stærð og lagaðu mistök. Skilið æfingaskrá í Teams í næstu lotu.
- **Kennslupakki:** keyrðu **python3 pack.py** til að útbúa ZIP með offline leik, 8 bls. handbók, tveimur útprentanlegum myndspjaldasíðum, 19 sprites og þremur hlutlausum æfingamyndum í delivery/. Handbókin býður bæði 08:30–14:30 dagskrá með hléum og sex stuttar lotur. Notaðu skólaverkefni án persónugagna og prófaðu HTML á einu stýrðu tæki áður en dreift er.

## Að þróa

- **python3 build.py** sameinar shell.html, sprites.js, engine.js, story.js, tutorial.js, workshop.js og games.js í dist/index.html.
- **python3 verify.py** sannreynir sjálfstæða HTML-skrá og keyrir prófin í check.js (Python 3 og Node).
- **python3 pack.py** þarf Python-pakkana reportlab, Pillow, PyMuPDF og pypdf, auk Node og DejaVu Sans. **guide.py** býr til handbókina, **classroom_art.py** flytur sprites og æfingamyndir út.
- Sjá [breytingaskrá](CHANGELOG.md).

Færnin á að flytjast yfir í alvöru forrit. Prófaðu að nemendur geti t.d. fundið sömu mynd í Skrám og hengt hana við æfingaverkefni í Teams eftir fyrstu lotu í Skjalageymslunni.
