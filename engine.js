'use strict';
const chapters=[
 ['dock','Höfnin','Flipar, fletting og til baka','Pramminn kom með varahluti. Finndu réttu sendinguna á hafnarskjánum.','Opnið tvo örugga flipa í Chrome. Finnið réttan flipa, flettið niður og farið til baka.','⚓','dock'],
 ['vault','Skjalageymslan','Möppur, skrár og viðhengi','Finndu rétta skrá og festu hana við á réttum stað.','Finnið hlutlausa æfingamynd í Niðurhali og hengið við æfingaverkefni í Teams.','📁','files'],
 ['studio','Myndasmiðjan','Færa, breyta stærð og afturkalla','Vegvísarnir skemmdust í storminum. Settu myndirnar aftur í rétta röð og stærð.','Færið mynd á PowerPoint-glæru, breytið stærð frá horni og prófið Ctrl+Z.','🖼','art'],
 ['media','Miðlaturninn','Spila, stöðva og færa til á tímalínu','Finndu myndirnar úr upptökunni til að sjá hvað bilaði.','Á stuttu, skólavænu myndbandi: færið tímalínu og stöðvið á viðmiðunarmynd.','🎞','media'],
 ['comms','Sendistöðin','Öruggt val og að athuga heimild','Ekki eru öll boð áreiðanleg. Skoðaðu þau áður en þú sendir áfram.','Notið uppspunnin dæmi. Æfið að stoppa, skoða og spyrja, án raunverulegra persónugagna.','🛡','safe'],
 ['beacon','Vitinn','Lokaverkefni: sameinuð tölvufærni','Gerðu við vitann. Notaðu það sem þú hefur lært og skilaðu viðgerðarskýrslu.','Finnið hlutlausa mynd, setjið hana á glæru og skilið tilbúnu æfingaverkefni í Teams.','🏮','final']
].map(([key,name,skill,story,transfer,icon,game])=>({key,name,skill,story,transfer,icon,game}));
const levels=[['●','Leiðsögn','Færri valkostir, skýr fyrirmynd.'],['●●','Æfing','Fleiri valkostir og lengri verkraðir.'],['●●●','Sjálfstætt','Svipuð svör og fleiri skref.']];
const iconNames={'⚓':'akkeri','🧭':'áttaviti','🔧':'skiptilykill','🧰':'verkfærakista','💡':'pera','⛵':'seglbátur','📡':'loftnet','🔋':'rafhlaða','🌊':'alda','🏔':'fjall','🐟':'fiskur','🗺':'kort','🛟':'björgunarhringur','⚙':'tannhjól','🔦':'vasaljós','🔑':'lykill','⭐':'stjarna','🌙':'tungl','📷':'myndavél','🌿':'lauf','🏝':'eyja','🛰':'gervitungl','🌈':'regnbogi','☁':'ský','🔺':'þríhyrningur','■':'ferningur','●':'hringur','◆':'tígull','⬢':'sexhyrningur','▤':'kort','📁':'mappa','📄':'skrá','📎':'viðhengi','🌉':'brú'};
const symbols=Object.keys(iconNames).slice(0,23);
const letters='ABCDEFGHKMNP';
const root=document.querySelector('#root'),dialog=document.querySelector('#dialog'),announcer=document.querySelector('#announcer');
const key='stafraena-eyjan-1', fresh=()=>({marks:{},lit:false,current:null,view:'map',settings:{silent:true,narrative:true,motion:true,coach:true,contrast:false,big:false,auto:false,rover:'rover'},used:{},drafts:{},last:0});
let save=fresh(),storageOk=true,mediaTimer=0,advanceTimer=0,speaking=false;
try{localStorage.setItem(key+'-test','1');localStorage.removeItem(key+'-test');const o=JSON.parse(localStorage.getItem(key)||'null');if(o&&typeof o==='object') save={...fresh(),...o,settings:{...fresh().settings,...o.settings}}}catch{storageOk=false}
if(!save.marks||Array.isArray(save.marks))save.marks={};
if(!save.used)save.used={};
if(!save.drafts)save.drafts={};
if(!Number.isInteger(save.last)||save.last<0||save.last>5)save.last=0;
if(!['map','levels','missions','play','success'].includes(save.view))save.view='map';
if(!save.current||!Number.isInteger(save.current.c)||save.current.c<0||save.current.c>5||!Number.isInteger(save.current.l)||save.current.l<0||save.current.l>2||!Number.isInteger(save.current.m)||save.current.m<0||save.current.m>2||!Number.isInteger(save.current.step)||save.current.step<0||!save.current.state){save.current=null;if(['play','success'].includes(save.view))save.view='map'}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=id=>document.getElementById(id);
const bound=(id,f)=>get(id)?.addEventListener('click',f);
const on=(sel,f)=>root.querySelectorAll(sel).forEach(e=>e.addEventListener('click',()=>f(e)));
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{storageOk=false}}
const sprite=(n,f='🏝')=>globalThis.ISLAND_SPRITES?.svg(n)||'<span class="bigicon" aria-hidden="true">'+f+'</span>';
const label=s=>iconNames[s]||s;
const mkey=(c,l,m)=>[c,l,m].join('-'),count=(c,l)=>[0,1,2].filter(m=>save.marks[mkey(c,l,m)]).length,chapterDone=c=>[0,1,2].some(l=>count(c,l)===3),badgeCount=()=>chapters.filter((_,i)=>chapterDone(i)).length,nextMission=(c,l)=>[0,1,2].find(m=>!save.marks[mkey(c,l,m)])??0;
function announce(s){announcer.textContent=tr(s)}
function stopAudio(){if('speechSynthesis'in window)speechSynthesis.cancel();speaking=false}
function say(t){const v=activeVoice();if(!v){const msg='Rödd á þessu tungumáli fannst ekki í tækinu.';if(dialog.open&&get('demoMsg'))get('demoMsg').textContent=tr(msg);else flash(msg);return}if(speaking){stopAudio();return}const utter=new SpeechSynthesisUtterance(tr(t));utter.lang=v.lang||localeHints[language];utter.voice=v;utter.rate=.87;utter.onend=utter.onerror=()=>{speaking=false};speaking=true;speechSynthesis.speak(utter)}
function ring(){if(save.settings.silent)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC(),o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=480;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.045,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.23);o.start();o.stop(ctx.currentTime+.23);o.onended=()=>ctx.close()}catch{}}
function haltMedia(){clearInterval(mediaTimer);mediaTimer=0}
function go(v,focus=true){haltMedia();clearTimeout(advanceTimer);stopAudio();save.view=v;paint(focus)}
const btn=(id,t,h=false,x='')=>'<button type="button" id="'+id+'"'+(h?' data-hint':'')+' '+x+'>'+t+'</button>';
const tag=(s,b)=>'<span class="tile"><span aria-hidden="true">'+s+'</span><span class="visually-hidden">'+esc(label(s))+'</span>'+(b?'<small>'+esc(b)+'</small>':'')+'</span>';
const goals=g=>'<div class="goal"><strong>🎯 Fyrirmynd</strong><span class="goal-icons">'+g.map(x=>Array.isArray(x)?tag(x[0],x[1]):tag(x)).join('')+'</span></div>';
function rand(s){return ()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296}
function shuffle(a,s){const r=rand(s),b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const seed=r=>99173+r.c*1199+r.l*913+r.m*347+r.step*89;
const finals=[['dock','copy','files'],['art','media','copy','files'],['dock','art','media','safe','copy','files']];
const scenario=r=>r.c<5?chapters[r.c].game:finals[r.l][r.step];
function setup(r){r.message='';r.bad=false;r.state=initial[scenario(r)](r)}
function stash(){const r=save.current;if(r&&!r.finished)save.drafts[mkey(r.c,r.l,r.m)]=r;}
function startMission(c,l,m=nextMission(c,l)){
 stash();const k=mkey(c,l,m),legacy=c+'-'+l,d=save.drafts[k]??(save.drafts[legacy]?.m===m?save.drafts[legacy]:null);
 if(d&&!d.finished){save.current=d;delete save.drafts[legacy]}else{save.current={c,l,m,step:0,state:{},finished:false};setup(save.current)}
 save.last=c;save.level=l;go('play')
}
function flash(t='',bad=false){const f=get('flash');if(f){f.textContent=tr(t);f.dataset.bad=String(bad)}if(save.view==='play'&&save.current){save.current.message=t;save.current.bad=bad;persist()}if(t)announce(t)}
const again=t=>flash(t||'Reyndu aftur. Berðu saman við fyrirmyndina.',true);
function completed(){haltMedia();const r=save.current;if(!r||r.finished)return;if(r.c===5&&r.step+1<finals[r.l].length){r.step++;setup(r);go('play');announce('Skref lokið. Næsta skref í vitanum.');ring();return}r.finished=true;delete save.drafts[mkey(r.c,r.l,r.m)];save.marks[mkey(r.c,r.l,r.m)]=true;go('success');announce('Verkefni lokið.');ring();if(save.settings.auto&&count(r.c,r.l)<3)advanceTimer=setTimeout(()=>{if(save.view==='success'&&!dialog.open&&save.current===r)startMission(r.c,r.l)},1900)}
function rerender(id){paint(false);if(id)get(id)?.focus({preventScroll:true})}
function mapView(){
 root.innerHTML='<section class="hero"><div class="hero-copy"><p class="eyebrow">Leiðangur · 6 stöðvar</p><h1>Stafræna eyjan</h1><p class="narrative">Stormurinn slökkti á vitanum. Farðu með Kilju milli stöðva, finndu varahlutina og komdu ljósinu aftur af stað.</p>'+
 (save.current?btn('resume','⏵ Halda áfram'):btn('start','⏵ Byrja á höfninni'))+
 btn('repair','🔧 '+(beaconLit()?'Vitinn lýsir!':'Viðgerð vitans'))+'<p class="full-progress first" style="margin-top:.65rem">🏅 '+badgeCount()+' / 6 stöðvar · ✓ '+Object.keys(save.marks).length+' / 54 verkefni</p></div><div class="hero-art">'+sprite('island')+'<div class="hero-rover" aria-hidden="true">'+sprite(save.settings.rover,'🤖')+'</div></div></section>'+
 '<div class="map-head"><h2>Kort eyjunnar</h2><span class="muted">Veldu stöð og stig</span></div><nav class="map" aria-label="Stöðvar eyjunnar">'+chapters.map((c,i)=>'<button type="button" class="mapbtn '+(chapterDone(i)?'done ':'')+(i===5?'final':'')+'" data-chapter="'+i+'">'+sprite(c.key,c.icon)+'<span><span class="number">'+(chapterDone(i)?'✓ Lokið · ':'Stöð ')+(i+1)+'</span><strong>'+c.name+'</strong><span class="desc">'+c.skill+'</span></span></button>').join('')+'</nav>'+
 '<div class="foot">'+btn('teacher','📋 Kennarahorn')+btn('passport','🏅 Leiðangursbók')+btn('workshopOpen','📁 Skráaverkstæði')+(storageOk?'':'<strong>Framvinda vistast ekki þegar þú lokar glugganum.</strong>')+'</div>';
 bound('resume',()=>go(save.current.finished?'success':'play'));bound('start',()=>{const c=chapters.findIndex((_,i)=>!chapterDone(i));startMission(Math.max(c,0),0)});
 bound('repair',beaconPanel);bound('teacher',teacher);bound('passport',passport);bound('workshopOpen',()=>workshop());on('[data-chapter]',b=>showLevels(+b.dataset.chapter));
}
function showLevels(i){save.last=i;go('levels')}
function levelsView(){
 const c=chapters[save.last];root.innerHTML='<div class="panel success-hero">'+sprite(c.key,c.icon)+'<div><p class="eyebrow">Stöð '+(save.last+1)+'</p><h2>'+c.name+'</h2><p><strong>'+c.skill+'</strong></p><p class="narrative">'+c.story+'</p></div></div>'+
 '<section class="panel"><h3>Veldu stig</h3><div class="levels">'+levels.map(([s,n,d],i)=>'<button type="button" class="level-card" data-level="'+i+'"><span class="lvl">'+s+' '+n+'</span><span>'+d+'</span><span>'+count(save.last,i)+'/3 verkefni</span></button>').join('')+'</div><div class="foot">'+btn('demoOpen','▷ Sýnidæmi')+(save.last===1?btn('fileWorkshop','📁 Skráaverkstæði'):'')+btn('mapback','🗺 Kort')+'</div></section>';
 bound('mapback',()=>go('map'));bound('demoOpen',()=>tutorial(save.last));bound('fileWorkshop',()=>workshop());
 on('[data-level]',b=>{save.level=+b.dataset.level;go('missions')});
}
const missionIcons=['●','◆','★'];
function missionsView(){
 const c=save.last,l=Number.isInteger(save.level)&&save.level>=0&&save.level<3?save.level:0;
 const ch=chapters[c],now=save.current;
 root.innerHTML='<div class="panel success-hero">'+sprite(ch.key,ch.icon)+'<div><p class="eyebrow">Stöð '+(c+1)+' · '+levels[l][1]+'</p><h2>'+ch.name+'</h2><p>'+ch.skill+'</p></div></div><section class="panel"><h3>Veldu verkefni</h3><div class="mission-picker">'+missionIcons.map((ico,m)=>{
  const k=mkey(c,l,m),ready=save.marks[k],started=!!(save.drafts[k]||(now&&!now.finished&&now.c===c&&now.l===l&&now.m===m)),msg=ready?'✓ Klárað · spila aftur':started?'⏵ Halda áfram':'Byrja';
  return '<button type="button" class="mission-card '+(ready?'mission-done':'')+'" data-mission="'+m+'"><span class="mission-icon" aria-hidden="true">'+ico+'</span><strong>Verkefni '+(m+1)+'</strong><span>'+msg+'</span></button>';
 }).join('')+'</div><div class="foot">'+btn('levelback','▤ Velja stig')+btn('mapback','🗺 Kort')+'</div></section>';
 bound('levelback',()=>go('levels'));bound('mapback',()=>go('map'));on('[data-mission]',b=>startMission(c,l,+b.dataset.mission));
}
function playView(){
 const r=save.current;if(!r){go('map');return}if(r.finished){go('success');return}
 const c=chapters[r.c],t=games[scenario(r)](r);
 const dots=[0,1,2].map(i=>'<span class="dot '+(i===r.m?'current ':'')+(save.marks[mkey(r.c,r.l,i)]?'done':'')+'" aria-label="Verkefni '+(i+1)+(i===r.m?', núverandi':'')+'">'+(save.marks[mkey(r.c,r.l,i)]?'✓':i+1)+'</span>').join('');
 root.innerHTML='<section class="panel mission-head"><div class="breadcrumb">'+sprite(c.key,c.icon)+'<div><p class="eyebrow first">'+levels[r.l][1]+' · Verkefni '+(r.m+1)+' / 3'+(r.c===5?' · Skref '+(r.step+1)+' / '+finals[r.l].length:'')+'</p><h2>'+c.name+'</h2></div></div><div class="progress">'+dots+btn('mapback','🗺 Kort')+'</div></section>'+
 '<section class="panel guide" aria-label="Verkefnaleiðbeiningar">'+sprite('kilja','🤖')+'<div><div class="steps">'+t.path+'</div><h3>'+t.title+'</h3><p>'+t.instruction+'</p></div><div class="actions">'+(save.settings.coach?btn('hint','💡 Vísbending'):'')+btn('speak','🔊 Hlusta')+btn('missionDemo','▷ Sýnidæmi')+'</div>'+(save.settings.coach?'<div class="hint" id="hintbox" hidden style="grid-column:1/-1"></div>':'')+'</section>'+
 '<section class="panel task" aria-label="Vinnusvæði">'+t.html+'<p id="flash" class="flash" aria-hidden="true" data-bad="'+r.bad+'">'+esc(r.message)+'</p></section>';
 bound('mapback',()=>go('map'));bound('missionDemo',()=>{if(mediaTimer){haltMedia();rerender('missionDemo')}tutorial(tutorialStation(r))});bound('speak',()=>say(t.title+'. '+t.instruction));bound('hint',()=>{save.used[mkey(r.c,r.l,r.m)]=true;const h=get('hintbox');h.hidden=false;h.textContent=tr(t.hint);const el=root.querySelector('[data-hint]');if(el){el.classList.add('cue');el.scrollIntoView({block:'nearest',behavior:'instant'});}persist();announce(t.hint)});t.bind?.();
}
function successView(){
 const r=save.current;if(!r){go('map');return}
 const c=chapters[r.c],done=count(r.c,r.l)===3,full=badgeCount()===parts.length;
 root.innerHTML='<section class="panel success success-hero">'+sprite(beaconLit()?'beacon':done?parts[r.c][0]:'badge','🏅')+'<div><p class="eyebrow">'+c.name+' · '+count(r.c,r.l)+'/3</p><h2>'+(beaconLit()?'Vitinn lýsir!':full?'Tilbúið að kveikja!':done?'Stigi lokið!':'Verkefni lokið!')+'</h2><p>'+(beaconLit()?'Viðgerð lokið. Þú getur leikið áfram.':full?'Allir varahlutir fundnir. Farðu í viðgerð til að kveikja.':done?'Varahlutur í viðgerðinni: '+parts[r.c][1]+'.':'Einu skrefi nær næsta varahlut.')+'</p></div></section>'+
 '<section class="panel"><div class="actions">'+(done?btn('repair','🔧 Viðgerð vitans'):'')+(!done?btn('nextMission','⏵ Næsta verkefni'):r.c<5?btn('nextChapter','⏵ Næsta stöð'):'')+btn('otherMission','▤ Velja verkefni')+btn('picker','Velja stig')+btn('mapback','🗺 Kort')+'</div><details><summary>Prófaðu í alvöru forriti</summary><p>'+c.transfer+'</p></details></section>';
 bound('repair',beaconPanel);bound('nextMission',()=>startMission(r.c,r.l));bound('nextChapter',()=>showLevels(r.c+1));bound('otherMission',()=>{save.last=r.c;save.level=r.l;go('missions')});bound('picker',()=>showLevels(r.c));bound('mapback',()=>go('map'));
}
function paint(focus=false){document.body.classList.toggle('hide-narrative',!save.settings.narrative);document.body.classList.toggle('no-motion',!save.settings.motion);document.body.classList.toggle('high-contrast',!!save.settings.contrast);document.body.classList.toggle('large-controls',!!save.settings.big);if(save.view==='play')playView();else if(save.view==='levels')levelsView();else if(save.view==='missions')missionsView();else if(save.view==='success')successView();else mapView();localize(root);persist();if(focus){window.scrollTo(0,0);const t=root.querySelector('h1,h2');if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}}
function modal(html){dialog.innerHTML=html;localize(dialog);const heading=dialog.querySelector('h2');if(heading){if(!heading.id)heading.id='dialogHeading';dialog.setAttribute('aria-labelledby',heading.id)}if(!dialog.open)dialog.showModal();bound('dialogClose',()=>dialog.close())}
function passport(){modal('<h2>Leiðangursbók</h2><p>Lokið á hverju stigi. Vistað aðeins hér í vafranum, ef hann leyfir.</p>'+chapters.map((c,i)=>'<details><summary>'+(chapterDone(i)?'🏅 ':'')+c.name+'</summary><ul>'+levels.map((l,j)=>'<li>'+l[1]+': '+count(i,j)+'/3; vísbending valin í '+[0,1,2].filter(m=>save.used[mkey(i,j,m)]).length+' verkefnum</li>').join('')+'</ul></details>').join('')+btn('dialogClose','Loka'))}
function settings(){
 modal('<h2>Stillingar</h2><label><input id="sounds" type="checkbox" '+(!save.settings.silent?'checked':'')+'> Hljóðmerki við lok verkefnis</label><label><input id="stories" type="checkbox" '+(save.settings.narrative?'checked':'')+'> Sýna sögu</label><label><input id="motion" type="checkbox" '+(save.settings.motion?'checked':'')+'> Hreyfing þegar kviknar á vitanum</label><label><input id="hints" type="checkbox" '+(save.settings.coach?'checked':'')+'> Sýna hnapp fyrir vísbendingar</label><label><input id="contrast" type="checkbox" '+(save.settings.contrast?'checked':'')+'> Meiri birtuskil</label><label><input id="big" type="checkbox" '+(save.settings.big?'checked':'')+'> Stærri hnappar og texti</label><label><input id="auto" type="checkbox" '+(save.settings.auto?'checked':'')+'> Fara sjálfkrafa í næsta verkefni á sama stigi</label><p class="muted">Upplestur krefst uppsettrar raddar fyrir valið tungumál.</p><h3>Veldu farartæki</h3><div class="actions rover-options">'+['rover','roverAlt'].map((n,i)=>btn('rover'+i,sprite(n)+'<span>Farartæki '+(i+1)+'</span>',false,'aria-pressed="'+(save.settings.rover===n)+'"')).join('')+'</div><p></p><div class="actions">'+btn('dialogClose','Til baka')+btn('resetProgress','Hreinsa framvindu')+'</div>');
 for(const [id,k,not] of [['sounds','silent',true],['stories','narrative',false],['motion','motion',false],['hints','coach',false],['contrast','contrast',false],['big','big',false],['auto','auto',false]])get(id).onchange=e=>{save.settings[k]=not?!e.target.checked:e.target.checked;paint(false)};
 for(const [i,n] of ['rover','roverAlt'].entries())bound('rover'+i,()=>{save.settings.rover=n;persist();paint(false);settings();get('rover'+i)?.focus()});
 bound('resetProgress',()=>{modal('<h2>Hreinsa framvindu?</h2><p>Öll merki á þessu tæki verða fjarlægð. Þetta hefur ekki áhrif á aðra vafra eða tæki.</p><div class="actions">'+btn('confirmedReset','Já, hreinsa')+btn('dialogClose','Nei')+'</div>');bound('confirmedReset',()=>{save={...fresh(),settings:save.settings};dialog.close();go('map')})});
}
function teacher(){modal('<h2>Kennarahorn</h2><p><strong>Miðið við 15–20 mínútur í senn.</strong> Sýnið eina aðgerð. Prófið saman. Látið nemandann leysa nýtt dæmi og gefið tíma áður en þið hjálpið.</p><p>Merki sýna framvindu í leiknum, ekki sjálfstæða færni í raunforriti. Prófið þar líka.</p>'+chapters.map(c=>'<details><summary>'+c.name+' · '+c.skill+'</summary><p>'+c.transfer+'</p></details>').join('')+'<p>Enginn innsláttur nemendanafna. Framvinda helst í vafranum, ef hann leyfir.</p>'+btn('dialogClose','Loka'))}
bound('home',()=>go('map'));bound('settings',()=>{haltMedia();if(save.view==='play')rerender();settings()});
bound('pause',()=>{haltMedia();stopAudio();if(save.view==='play')rerender();modal('<h2>⏸ Pása</h2><p>Hvíldu augun, réttu úr þér eða fáðu þér vatn. Haltu áfram þegar þú vilt.</p>'+btn('dialogClose','⏵ Halda áfram'));persist()});
bound('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}catch{modal('<h2>Heilskjár er ekki tiltækur</h2><p>Notaðu heilskjáhnappinn á Chromebook eða í vafranum.</p>'+btn('dialogClose','Loka'))}});
document.addEventListener('fullscreenchange',drawLanguage);
for(const code of Object.keys(localeHints))bound('language-'+code,()=>chooseLanguage(code));
document.addEventListener('visibilitychange',()=>{if(document.hidden){const wasPlaying=!!mediaTimer;haltMedia();stopAudio();if(wasPlaying&&save.view==='play'&&save.current&&scenario(save.current)==='media')rerender();persist()}});
