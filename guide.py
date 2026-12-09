from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color, white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.lib.utils import ImageReader
from PIL import Image
from html import escape
from classroom_art import sprites, raster, PARTS, export
p=Path(__file__).resolve().parent
f='/usr/share/fonts/truetype/dejavu/'
for name,path in [('Sans','DejaVuSans.ttf'),('SansB','DejaVuSans-Bold.ttf')]: pdfmetrics.registerFont(TTFont(name,f+path))
pdfmetrics.registerFontFamily('Sans',normal='Sans',bold='SansB',italic='Sans',boldItalic='SansB')
pdfmetrics.registerFontFamily('SansB',normal='SansB',bold='SansB',italic='SansB',boldItalic='SansB')
ink=HexColor('#102f35'); green=HexColor('#0e595a'); shade=HexColor('#e8f0eb'); sand=HexColor('#fcf3d8'); gray=HexColor('#62736d'); line=HexColor('#a0b4ad'); faded=HexColor('#f6f8f6')
w,h=A4; l=46; rw=w-2*l
export()
arts=sprites()
file=p/'delivery'/'Stafraena_eyjan_kennarahandbok.pdf'
c=canvas.Canvas(str(file),pagesize=A4)
c.setTitle('Stafræna eyjan | Kennarahandbók')
c.setAuthor('Stafræna eyjan')
sheet=Image.open(p/'assets'/'Stafraena_eyjan_sprite_sheet.png')
asset_pos={'kilja':(0,0),'dock':(3,0),'studio':(4,0),'vault':(4,1),'media':(1,1),'comms':(2,1),'beacon':(1,2),'island':(2,2),'badge':(0,2)}
def img(k,x,y,d):
 col,row=asset_pos[k]; cx,cy=120+col*200,195+row*190
 art=sheet.crop((cx-62,cy-58,cx+62,cy+66)).convert('RGB')
 c.drawImage(ImageReader(art),x,y,width=d,height=d)
def para(t,x,y,width=rw,sz=10.6,leading=None,font='Sans',color=ink):
 q=Paragraph(t,ParagraphStyle('a',fontName=font,fontSize=sz,leading=leading or sz*1.37,textColor=color,spaceAfter=0))
 _,hei=q.wrap(width,900)
 assert y-hei>43,(t,y,hei)
 q.drawOn(c,x,y-hei)
 return y-hei
def head(n,k,title,subtitle):
 c.setFillColor(green);c.rect(0,h-13,w,13,stroke=0,fill=1)
 c.setFont('SansB',9);c.setFillColor(green);c.drawString(l,h-40,'STAFRÆNA EYJAN  /  '+k.upper())
 y=para(title,l,h-52,sz=26,leading=31,font='SansB')
 y=para(subtitle,l,y-8,sz=11.3,leading=15)
 c.setStrokeColor(line);c.line(l,38,w-l,38)
 c.setFont('Sans',8);c.setFillColor(gray);c.drawString(l,25,'Kennsluefni  •  Upplýsingatækni í sérdeild');c.drawRightString(w-l,25,str(n)+' / 8')
 return y-19
def section(t,y): return para(t,l,y,sz=15,leading=19,font='SansB',color=green)-5
def card(t,body,y,bg=shade):
 q=Paragraph(body,ParagraphStyle('h',fontName='Sans',fontSize=10.4,leading=14.2))
 ht=q.wrap(rw-25,650)[1]; hh=ht+38
 c.setFillColor(bg);c.roundRect(l,y-hh,rw,hh,8,fill=1,stroke=0)
 para(t,l+12,y-9,rw-24,11.4,14,'SansB',green)
 q.drawOn(c,l+12,y-30-ht)
 assert y-hh>41
 return y-hh-11
def table(heading,rows,widths,y,rowh,minfont=9.2):
 for j,row in enumerate([heading]+rows):
  rh=rowh(j) if callable(rowh) else rowh
  c.setFillColor(green if j==0 else shade if j%2 else faded)
  c.rect(l,y-rh,rw,rh,fill=1,stroke=0)
  x=l
  for i,(txt,col) in enumerate(zip(row,widths)):
   a=para(txt,x+7,y-7,col-13,minfont,minfont*1.29,'SansB' if j==0 or i==0 else 'Sans',white if j==0 else ink)
   assert a>y-rh+1,(row,j,i,a,y-rh)
   x+=col
  y-=rh
 return y-13
def link(u,t):return '<link href="'+u+'" color="#0e595a"><u>'+escape(t)+'</u></link>'
def end():c.showPage()
y=head(1,'Byrja hér','Skóladagur á Stafrænu eyjunni','Leikur og verklegar lotur fyrir nemendur með ólíka tölvufærni. Sömu verkefni má dreifa yfir sex kennslustundir.')
img('island',w-l-92,y-92,92)
y=para('<b>Verkefni dagsins:</b> Hjálpaðu Kilju að kveikja aftur á vitanum. Finndu, opnaðu, breyttu, leiðréttu og skilaðu. Veldu eitt sjáanlegt námsmarkmið fyrir hvern nemanda í hverri lotu. Enginn þarf að klára allt.',l,y-8,rw-108,10.8,15)-16
y=min(y,h-229)
y=section('Sex stöðvar og næsta skref í raunforriti',y)
y=table(['Stöð','Færni í leik','Sama færni utan leiks'],[
 ('1  Höfnin','Finnur mynd á milli flipa. Skoðar, skrunar og fer til baka.','Tveir opnir Chrome-flipar: finndu myndina og farðu aftur.'),
 ('2  Skjalageymslan','Finnur og forskoðar skrá. Sækir og hengir rétta skrá við í hermi.','Skrár → Niðurhal → æfingaverkefni í Teams.'),
 ('3  Myndasmiðjan','Raðar myndum, stillir stærð og lagar breytingar með Ctrl+Z.','Færðu mynd á PowerPoint-glæru, breyttu stærð og afturkallaðu.'),
 ('4  Miðlaturninn','Færir tímalínu, setur á hlé og fangar réttan ramma.','Finndu gefið augnablik á stuttu myndbandi; settu á hlé.'),
 ('5  Sendistöðin','Velur öruggt svar, viðtakanda eða athugar fullyrðingu.','Ræðið tilbúin boð: stoppa, skoða, spyrja.'),
 ('6  Vitinn','Sameinar færni, afritar og límir í skýrslu og skilar.','Finndu æfingamynd, settu á glæru og skilaðu eða sýndu kennara.')
 ],[120,192,rw-312],y,lambda j:30 if j==0 else 52)
y=card('Af hverju þessar stöðvar?','Leikurinn tekur við af Músaleikjum og Tölvuleikjum: leit, nákvæmni og fleiri aðgerðir í röð eru viðmiðið. Stöðvarnar tengjast upplýsinga- og miðlalæsi, sköpun og miðlun, stafrænni borgaravitund og lausnaleit í Aðalnámskrá. Heimildir á bls. 5.',y)
end()
y=head(2,'Dagskrá','Heill skóladagur, stuttar lotur','08:30–14:30. Sex klukkustundir alls með pásum, hádegi og verkefnum án skjás.')
rows=[
 ('08:30–08:45','Byrjun og val','Sýnið leiðangurinn. Prófið eina þekkta aðgerð og veljið stig.'),
 ('08:45–09:05','Höfnin','Finnið hlut á milli flipa og farið til baka.'),
 ('09:05–09:35','Án skjás','Raðið spjöldum: opna, leita, til baka (bls. 6).'),
 ('09:35–09:55','Hlé','Hreyfing, drykkur eða rólegt rými.'),
 ('09:55–10:15','Skjalageymslan','Finnið og forskoðið rétta skrá eftir fyrirmynd.'),
 ('10:15–10:35','Sama færni í Teams','Finnið hlutlausa æfingamynd í Niðurhali og hengið við.'),
 ('10:35–10:55','Hlé','Hvíld og val.'),
 ('10:55–11:15','Myndasmiðjan','Færið eða stækkið mynd. Leiðréttið eina breytingu.'),
 ('11:15–11:40','Án skjás','Raðið pappírsmyndum á glæru og látið félaga laga eina.'),
 ('11:40–12:30','Hádegi','Matur og útivera eða hvíld eftir venju.'),
 ('12:30–12:50','Miðlaturninn','Finnið ramma, setjið á hlé og berið saman við fyrirmynd.'),
 ('12:50–13:15','Hreyfing eða ró','Nemandi velur hlé sem hentar.'),
 ('13:15–13:35','Sendistöðin','Æfið öruggt val eða kannið fullyrðingu með heimild.'),
 ('13:35–13:55','Vitinn','Veljið lokaverk við hæfi; stoppið milli skrefa ef þarf.'),
 ('13:55–14:30','Sýning og upprifjun','Sýnið eina færni. Prófið nýtt dæmi í pari; hafið hvíld og skjálaust val.')
]
y=table(['Tími','Lota','Verk'],rows,[105,143,rw-248],y,32,9)
y=card('Ef tíminn er 15–20 mínútur','Skiptið deginum upp í sex sjálfstæðar kennslulotur. Takið eina stöð í senn og byrjið næst á upprifjun. Veljið fá verkefni eftir þörfum; enginn þarf að ná öllum varahlutunum á einum degi.',y,sand)
end()
y=head(3,'Kennsluaðferð','Kenndu eitt skref í einu','Stutt fyrirmæli þýða ekki að verkefnið þurfi að vera einfalt frá upphafi til enda.')
y=table(['Mín.','Kennari og nemandi'],[
 ('2','<b>Sýnið markmiðið.</b> Byrjið á mynd af útkomunni og einni setningu.'),
 ('3','<b>Sýnið eina nýja aðgerð.</b> „Sjáðu: ég opna Niðurhal.“ Sýnið hægt.'),
 ('4','<b>Prófið saman.</b> Nemandi framkvæmir. Bjóðið aðeins þá hjálp sem þarf.'),
 ('8','<b>Prófaðu sjálf/ur.</b> Nemandinn fær eitt nýtt dæmi, ekki sama stað á skjánum.'),
 ('3','<b>Sýnið hvað þið kunnið.</b> Nemandi bendir, framkvæmir eða útskýrir. Skráið næsta skref.')
 ],[63,rw-63],y,lambda j:28 if j==0 else 44)
y=card('Stuðningur: byrjaðu á minnstu hjálp','Gefið nemandanum nægan biðtíma. Ef þarf: bendið á mynd/takka, segið eina vísbendingu, sýnið síðan aðeins skrefið sem vantar. Prófið aftur með minni aðstoð. Ekki fjarlægja hjálpartæki sem nemandinn notar annars sjálfstætt.',y)
y=card('Veikari hóparnir','Byrjið á leiðsögn fyrir óþekkta aðgerð. Sýnið eitt tákn og merkingu þess. Byrjið t.d. á að finna mynd eða opna Niðurhal, ekki öllu ferlinu í einu. Opnið valfrjálst <b>Sýnidæmi</b> eða notið myndræna röð á bls. 8. Í Sendistöðinni getur fullorðinn lesið valkostina upp.',y)
y=card('Þrjár byrjunarleiðir fyrir veikari hópana','<b>Mynd og bending:</b> Skjalageymslan L1. Nemandi finnur mynd með spjaldi; fullorðinn opnar möppuna. <b>Leit og röð:</b> Höfnin L1. Nemandi finnur réttan flipa og fer til baka. <b>Leiðrétting:</b> Myndasmiðjan L1. Flytjið mynd á réttan stað og afturkallið eina breytingu. Veljið eftir færni, ekki eftir aldri.',y)
y=card('Miðlungshópurinn','Byrjið á Æfingu eða Sjálfstætt í þekktri færni. Færið hana í Teams eða PowerPoint á sama tíma. Látið nemendur finna ranga skrá eða ranga stærð og laga sjálfir áður en þeir skila.',y,sand)
end()
y=head(4,'Útfærsla','Frá leik yfir í raunforrit','Spilamerki sýna hvað var klárað í leiknum. Þau sýna ekki ein og sér hvaða stuðningur þurfti eða hvort færni flyst yfir.')
y=section('Prófaðu á einni nemendatölvu fyrirfram',y)
y=para('Sæktu HTML-skrána og opnaðu hana í Chrome. Notaðu sömu leið í eitt skipti til að kanna hvort skólinn leyfir staðbundna HTML-skrá. Vefhlekkurinn er einkaaðgangur kennara. Athugaðu staðbundna vistun, valfrjálsan upplestur og hvort mús, snertiflötur eða lyklaborð hentar. Prófaðu heilskjá, hljóðlausan leik, stærri hnappa, meiri birtuskil eða slökktu á lokahreyfingu. <b>Halda áfram</b> opnar síðasta verkefni.',l,y)-17
y=section('Tilbúið yfirfærsluverkefni: ein mynd í Teams',y)
y=para('<b>Undirbúningur:</b> Settu meðfylgjandi æfingamyndir (viti.png, hofn.png og kort.png) í <b>Niðurhal</b> fyrirfram. Opnaðu Teams-æfingaverkefni svo leiðin inn í Teams verði ekki annað próf. Sýndu nemandanum viðmiðunarmynd.<br/><br/><b>Nemandi:</b> Opnaðu <b>Bæta við vinnu</b> eða sambærilegan hnapp. Opnaðu <b>Niðurhal</b>. Veldu réttu myndina. Athugaðu viðhengið og veldu <b>Skila</b> ef þetta er æfingaverkefni sem má skila. Heiti hnappa geta verið öðruvísi í ykkar viðmóti.',l,y)-17
y=section('Athugunarblað',y)
y=para('<b>S</b> sjálfstætt með venjulegum hjálpartækjum · <b>V</b> sjálfvalin vísbending · <b>B</b> bending eða orð frá fullorðnum · <b>F</b> eftir fyrirmynd · <b>–</b> ekki reynt',l,y)-11
y=table(['Kóði','Markmið','Fyrst','Nýtt dæmi','Raunforrit','Næsta skref'],[
 ('Dæmi','Finnur og hengir við mynd','F','B','B','Önnur æfingamynd.'),
 (' ',' ',' ',' ',' ',' '),(' ',' ',' ',' ',' ',' '),(' ',' ',' ',' ',' ',' '),(' ',' ',' ',' ',' ',' ')
 ],[55,119,51,70,71,rw-366],y,lambda j:31 if j==0 else 43,8.6)
y=para('Endurtaktu með annarri skrá næsta kennsludag. Tvær til þrjár stöðugar tilraunir geta stutt ákvörðun um erfiðleikastig, en eru ekki tímalás. Geymið einstaklingsathuganir aðeins samkvæmt reglum skólans.',l,y,sz=9.6)
end()
y=head(5,'Heimildir','Hvað styður vinnulagið?','Heimildirnar benda á gagnlegar leiðir í kennslu og hönnun. Þær eru ekki prófun á Stafrænu eyjunni.')
y=card('Fyrirmynd + biðtími','Zisimopoulos, Sigafoos og Koutromanos (2011) kenndu þremur grunnskólanemendum með þroskahömlun að leita að myndum og sækja þær. Notuð voru stutt mynddæmi og biðtími. Einhver yfirfærsla mældist, en niðurstöðurnar sýndu líka þörf fyrir endurtekningu. '+link('https://doi.org/10.1177/215416471104600208','Frumrannsókn'),y)
y=card('Færni sem nýtist í alvöru','Cihak o.fl. (2015) kenndu þremur eldri nemendum að nota tölvupóst, bókamerki og skýjaskrár. Þeir tileinkuðu sér og héldu færninni. Það styður að velja raunhæfar aðgerðir, en lítið úrtak réttlætir ekki að alhæfa árangurinn yfir á alla nemendur. '+link('https://doi.org/10.1177/215416471505000204','Frumrannsókn'),y)
y=card('Aðgengi er hluti af verkefninu','Bjóðið val um stuðning, notið kunnugleg tákn með stuttu heiti, hafið ekki tímamörk og sýnið villu þannig að nemandi geti lagað hana. Prófið líka hvað nemendur skilja sjálfir. '+link('https://udlguidelines.cast.org/','CAST UDL')+' · '+link('https://www.w3.org/TR/coga-usable/','W3C: hugrænt aðgengi'),y)
y=card('Prófa aftur og í öðru umhverfi','Sun, Brock og Parikh tóku saman 25 rannsóknir á myndbandskennslu í skólastarfi með 76 nemendum. Varðveisla og yfirfærsla voru sjaldnar mæld en tileinkun. Þess vegna er prófun með nýju dæmi og í raunforriti sérstakur hluti dagskrárinnar. '+link('https://doi.org/10.1177/21541647261494636','Kerfisbundið yfirlit'),y,sand)
y=section('Viðmið og verklegar leiðbeiningar',y)
y=para(link('https://www.adalnamskra.is/grunnskoli/kafli-26-upplysinga-og-taeknimennt-2024','Aðalnámskrá: upplýsinga- og tæknimennt')+'<br/>'+link('https://support.google.com/chromebook/answer/1700055','Google: Skrár á Chromebook')+'<br/>'+link('https://support.microsoft.com/en-us/education/assignments/turn-in-an-assignment-in-microsoft-teams','Microsoft: Skila verkefni í Teams'),l,y,sz=10.3)
end()
y=head(6,'Til útprentunar','Myndspjöld fyrir daginn','Klipptu út. Raðaðu tveimur eða þremur spjöldum í einu svo nemandinn sjái hvað kemur næst.')
cards=[('dock','Höfnin'),('vault','Skjalageymslan'),('studio','Myndasmiðjan'),('media','Miðlaturninn'),('comms','Sendistöðin'),('beacon','Vitinn'),('signpause','Pása'),('signback','Til baka'),('signhelp','Hjálp'),('signopen','Opna'),('signsearch','Leita'),('badge','Búið')]
cw=(rw-20)/3
for j,(name,cap) in enumerate(cards):
 x=l+(j%3)*(cw+10);top=y-(j//3)*139
 c.setDash(3,3);c.setStrokeColor(gray);c.roundRect(x,top-127,cw,127,8,stroke=1,fill=0);c.setDash()
 if name in asset_pos:img(name,x+(cw-79)/2,top-88,79)
 else:
  c.setFillColor(shade);c.roundRect(x+(cw-79)/2,top-88,79,79,7,stroke=0,fill=1)
  c.setFont('SansB',37);c.setFillColor(ink)
  if name=='signsearch':
   c.setStrokeColor(ink);c.setLineWidth(4)
   c.circle(x+cw/2-5,top-43,12,stroke=1,fill=0)
   c.line(x+cw/2+4,top-52,x+cw/2+18,top-66)
   c.setLineWidth(1)
  elif name=='signopen':
   c.setStrokeColor(ink);c.setLineWidth(3)
   path=c.beginPath()
   xb=x+cw/2-22;yb=top-63
   path.moveTo(xb,yb);path.lineTo(xb,yb+30);path.lineTo(xb+17,yb+30);path.lineTo(xb+22,yb+24);path.lineTo(xb+42,yb+24);path.lineTo(xb+42,yb);path.close()
   c.drawPath(path,stroke=1,fill=0);c.setLineWidth(1)
  else:
   c.drawCentredString(x+cw/2,top-63,{'signpause':'Ⅱ','signback':'↶','signhelp':'?'}[name])
 c.setFillColor(ink);c.setFont('SansB',11);c.drawCentredString(x+cw/2,top-110,cap)
c.setFillColor(gray);c.setFont('Sans',8.5);c.drawString(l,93,'Dæmi án skjás: opna → leita → til baka. Félagi bendir á merkin í réttri röð.')
end()
y=head(7,'Miðlungshópur','Viðgerðarskýrsla í PowerPoint','Tvær 15–20 mínútna lotur. Námsmarkmið: setja inn mynd, leiðrétta breytingu og skila réttri skrá.')
y=card('Fyrir tímann','Settu viti.png, hofn.png og kort.png í Niðurhal. Útbúðu tóma PowerPoint-kynningu ef tíminn er stuttur og notaðu hlutlaust æfingaverkefni í Teams. Sýndu útkomuna: tvær glærur og rétt viðhengi.',y)
y=table(['Hvenær','Nemandi gerir','Merki um færni'],[
 ('Lota 1','Spilaðu Myndasmiðjuna á Æfingu. Opnaðu kynningu. Skrifaðu „Viðgerð vitans“ á fyrstu glæru. Settu viti.png á aðra glæru.','Velur rétta mynd úr þremur skrám.'),
 ('Lota 1','Færðu myndina á miðja glæruna. Breyttu stærð með horni. Prófaðu eina ranga breytingu og lagaðu hana með Ctrl+Z.','Færir, stækkar og afturkallar án þess að eyða mynd.'),
 ('Lota 2','Skrifaðu eina setningu um viðgerðina. Gefðu kynningunni nafnið Vitinn. Sæktu afrit eða finndu skrána í OneDrive, eftir uppsetningu skólans.','Getur fundið skrána aftur eftir heiti.'),
 ('Lota 2','Hengdu kynninguna við æfingaverkefnið. Berðu heiti við fyrirmynd áður en þú skilar.','Athugar heiti; lagar rangt viðhengi áður en skilað er.')
 ],[69,263,rw-332],y,lambda j:29 if j==0 else 90,9.5)
y=card('Auðveldara / erfiðara','<b>Auðveldara:</b> Notið eina tilbúna glæru. Nemandi finnur mynd og færir hana. <b>Erfiðara:</b> Látið nemanda finna rangt vistuð afrit, halda báðum útgáfum og velja rétta skrá. Í Word má þjálfa sömu færni með fyrirsögn, mynd og einni setningu.',y,sand)
end()
y=head(8,'Nemandaspjald','Finndu mynd · hengdu við','Sýndu eina mynd í einu ef þarf. Hyljið næstu reiti þar til skrefið er búið.')
def tile(n,heading,x,top,art,shape):
 tw=(rw-12)/2; ht=150
 c.setStrokeColor(ink);c.setLineWidth(1.1);c.roundRect(x,top-ht,tw,ht,9,stroke=1,fill=0)
 c.setFillColor(green);c.circle(x+23,top-23,14,fill=1,stroke=0)
 c.setFont('SansB',13);c.setFillColor(white);c.drawCentredString(x+23,top-28,str(n))
 mid=x+tw/2; cy=top-70
 if art:
  c.drawImage(ImageReader(raster(arts[art])),mid-47,cy-47,94,94,mask='auto')
 else:
  c.setStrokeColor(ink);c.setLineWidth(5);c.setLineCap(1)
  if shape=='clip':
   q=c.beginPath();q.moveTo(mid+23,cy+14);q.lineTo(mid-3,cy-22)
   q.curveTo(mid-15,cy-39,mid-40,cy-23,mid-26,cy-4)
   q.lineTo(mid+2,cy+29);q.curveTo(mid+16,cy+46,mid+39,cy+29,mid+25,cy+13)
   q.lineTo(mid-1,cy-17);q.curveTo(mid-10,cy-29,mid-23,cy-21,mid-16,cy-11)
   q.lineTo(mid+6,cy+13);c.drawPath(q,stroke=1,fill=0)
  elif shape=='folder':
   q=c.beginPath();q.moveTo(mid-33,cy-24);q.lineTo(mid-33,cy+25)
   q.lineTo(mid-7,cy+25);q.lineTo(mid+1,cy+17);q.lineTo(mid+33,cy+17)
   q.lineTo(mid+33,cy-24);q.close();c.setFillColor(sand);c.drawPath(q,stroke=1,fill=1)
   c.line(mid,cy+6,mid,cy-12);c.line(mid,cy-12,mid-7,cy-5);c.line(mid,cy-12,mid+7,cy-5)
  else:
   c.roundRect(mid-33,cy-28,66,57,7,fill=0,stroke=1)
   c.line(mid-19,cy-3,mid-4,cy-15);c.line(mid-4,cy-15,mid+20,cy+12)
  c.setLineWidth(1);c.setLineCap(0)
 c.setFillColor(ink);c.setFont('SansB',13);c.drawCentredString(mid,top-131,heading)
tw=(rw-12)/2
tile(1,'Bættu við skrá',l,y,None,'clip')
tile(2,'Opnaðu Niðurhal',l+tw+12,y,None,'folder')
tile(3,'Veldu myndina',l,y-163,'beacon',None)
tile(4,'Athugaðu viðhengið',l+tw+12,y-163,None,'check')
yy=y-342
yy=section('Varahlutir vitans',yy)
for i,k in enumerate(PARTS):
 d=70;x=l+i*rw/6+(rw/6-d)/2
 c.drawImage(ImageReader(raster(arts[k])),x,yy-73,d,d,mask='auto')
yy=para('Kennari: Byrjið með viti.png og eitt rangt svar. Kannaðu fyrst hvort nemandinn finnur og velur myndina. Bættu við „Skila“ í Teams síðar þegar það er námsmarkmiðið.',l,yy-86,sz=9.6)
end()
c.save()
