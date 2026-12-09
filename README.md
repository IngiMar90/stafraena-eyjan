# Stafræna eyjan

Myndrænn kennsluleikur á íslensku: sex stöðvar, þrjú stig á stöð og þrjú verkefni á stigi. Hjálpaðu Kilju að koma vitanum í lag. Sjálfgefið er hljóðlaust; enginn tími er tekinn og mistök kosta ekki stig.

## Að prófa leikinn

Sæktu eða klónaðu þetta safn og opnaðu **dist/index.html** í Chrome. Notaðu **Skrár → Niðurhal** á Chromebook. Staðbundin HTML-skrá gæti þurft leyfi á stýrðum skólatækjum. Leikurinn þarfnast ekki nets, reiknings eða viðbóta. Námsframvinda er vistuð í núverandi vafra ef hann leyfir. Engum upplýsingum er safnað eða miðlað af leiknum.

Skráaverkstæðið æfir endurnefningu, færslu og varðveislu tveggja útgáfa. Stillingar bjóða stærri hnappa og meiri birtuskil. Safna má sex myndrænum varahlutum og kveikja svo sjálf á vitanum. Ekkert er læst: velja má ólík stig á hverri stöð. Hægt er að slökkva á lokahreyfingunni. Nýr leikmaður getur byrjað strax á Höfninni. Einnig má velja stöð, stig, verkefni og endurspila. Sýnidæmi er valfrjáls æfing í 2–3 skrefum sem breytir ekki framvindu. Leikurinn er hugsaður fyrir stuttar 15–20 mínútna lotur, ekki langa skjásetu eða að klára allt sama dag.

## Að þróa

- **python3 build.py** sameinar shell.html, sprites.js, engine.js, story.js, tutorial.js, workshop.js og games.js í dist/index.html.
- **python3 verify.py** sannreynir sjálfstæða HTML-skrá og keyrir prófin í check.js (Python 3 og Node).
- **guide.py** býr til kennarahandbók og myndspjöld (ReportLab, Pillow og DejaVu Sans).
- Sjá [breytingaskrá](CHANGELOG.md).

Færnin á að flytjast yfir í alvöru forrit. Prófaðu að nemendur geti t.d. fundið sömu mynd í Skrám og hengt hana við æfingaverkefni í Teams eftir fyrstu lotu í Skjalageymslunni.
