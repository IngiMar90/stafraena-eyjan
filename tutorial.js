// Optional action previews. The sandbox never updates mission marks or drafts.
const tutorialSteps=[
 [
  {kind:'choice',icon:'▤',action:'Skiptu um flipa.',show:'🧭',options:[['⚓','Flipi með akkeri'],['🧭','Flipi með áttavita']],ok:1,done:'Ný síða birtist þegar þú skiptir um flipa.'},
  {kind:'scroll',icon:'↕',action:'Flettu niður að stjörnunni.',show:'⭐',done:'Þú sást efni sem var neðar á síðunni.'},
  {kind:'choice',icon:'↶',action:'Farðu til baka á yfirlitið.',show:'▤',options:[['↶','Til baka'],['✕','Loka öllu']],ok:0,done:'Þú komst aftur á yfirlitið.'}
 ],
 [
  {kind:'choice',icon:'📁',action:'Opnaðu möppuna með kortinu.',show:'🗺',options:[['📁 🐟','Fiskamappa'],['📁 🗺','Kortamappa'],['📁 ⭐','Stjörnumappa']],ok:1,done:'Mappan opnaðist.'},
  {kind:'choice',icon:'⬇',action:'Opnaðu Niðurhal.',show:'⬇',options:[['📤','Senda'],['⬇','Niðurhal']],ok:1,done:'Opnaðir listann yfir sóttar skrár.'},
  {kind:'choice',icon:'📎',action:'Hengdu skrána við.',show:'📄',options:[['🗑','Eyða'],['📎','Hengja við']],ok:1,done:'Skráin fylgir með.'}
 ],
 [
  {kind:'place',icon:'✥',action:'Veldu fiskinn. Veldu svo auða reitinn.',show:'🐟',done:'Fiskurinn fór í reitinn.'},
  {kind:'choice',icon:'⤢',action:'Veldu stærstu myndina.',show:'🐟',options:[['🐟','Lítil'],['🐟','Miðlungs'],['🐟','Stór']],ok:2,scale:true,done:'Myndin stækkaði.'},
  {kind:'choice',icon:'↶',action:'Afturkallaðu breytinguna.',show:'🐟',options:[['↶','Afturkalla'],['🗑','Eyða']],ok:0,shortcut:'z',done:'Myndin fór aftur í fyrri stærð.'}
 ],
 [
  {kind:'range',icon:'🎞',action:'Færðu sleðann þar til stjarnan birtist.',show:'⭐',done:'Þú fannst rammann.'},
  {kind:'choice',icon:'⏸',action:'Settu á hlé.',show:'⏸',options:[['▶','Spila'],['⏸','Hlé']],ok:1,done:'Ramminn er kyrr.'},
  {kind:'choice',icon:'📷',action:'Fangaðu rammann.',show:'⭐',options:[['📷','Fanga ramma'],['⏩','Fara áfram']],ok:0,done:'Þú tókst mynd af rammanum.'}
 ],
 [
  {kind:'choice',icon:'🛡',action:'Ókunnugur biður um lykilorð. Stöðvaðu og spurðu.',show:'👤 ❔ 🔑',options:[['📤','Senda'],['🛑','Stöðva og spyrja']],ok:1,done:'Þú sendir ekki lykilorð til ókunnugra.'},
  {kind:'choice',icon:'🔍',action:'Athugaðu stöðuna í töflunni, ekki í spjallinu.',show:'🌉 ❔',options:[['📋','Stöðutafla'],['💬','Spjallboð']],ok:0,done:'Taflan er heimildin í þessu dæmi.'}
 ],
 [
  {kind:'choice',icon:'⧉',action:'Afritaðu merkið.',show:'⭐',options:[['✂','Klippa'],['⧉','Afrita']],ok:1,shortcut:'c',done:'Stjarnan er í æfingaklemmuspjaldinu.'},
  {kind:'choice',icon:'▣',action:'Límdu merkið í skýrsluna.',show:'⭐ □',options:[['▣','Líma'],['🗑','Eyða']],ok:0,shortcut:'v',done:'Stjarnan er komin í skýrsluna.'},
  {kind:'choice',icon:'📎',action:'Hengdu skýrsluna við.',show:'📄 ⭐',options:[['📁','Opna möppu'],['📎','Hengja við']],ok:1,done:'Skýrslan er tilbúin til skila.'}
 ]
];
const lessonAccept=(spec,value)=>spec.kind==='choice'?value===spec.ok:spec.kind==='range'?value===3:value===true;
const tutorialStation=r=>r.c===5?({dock:0,files:1,art:2,media:3,safe:4,copy:5}[scenario(r)]??5):r.c;
let tutorialActive=null;
function tutorial(c){
 if(!tutorialSteps[c])return;
 haltMedia();clearTimeout(advanceTimer);stopAudio();
 tutorialActive={c,i:0,done:false,selected:false};
 tutorialDraw();
}
function tutorialDraw(focus=true){
 const t=tutorialActive;if(!t)return;
 const ch=chapters[t.c],steps=tutorialSteps[t.c],s=steps[t.i];
 if(!s){
  modal('<div class="demo-top">'+sprite('kilja')+'<div><p class="eyebrow">Æfing án stiga</p><h2 id="demoTitle">Sýnidæmi lokið</h2><p>Þú getur skoðað það aftur eða haldið áfram í leikinn.</p></div></div><div class="actions">'+btn('demoRestart','↶ Sýna aftur')+btn('dialogClose','✓ Til baka')+'</div>');
  bound('demoRestart',()=>tutorial(t.c));get('demoTitle').tabIndex=-1;get('demoTitle').focus();return;
 }
 const id=n=>'demoOpt'+n;
 const choice=s.kind==='choice'?'<div class="demo-choices">'+s.options.map(([g,n],i)=>btn(id(i),'<span aria-hidden="true" class="'+(s.scale?'size'+i:'bigicon')+'">'+g+'</span><span>'+n+'</span>',false,'aria-label="'+esc(n)+'"'+(t.done?' disabled':''))).join('')+'</div>':'';
 const extra=s.kind==='place'?'<div class="demo-choices">'+btn('demoFish','🐟 Velja mynd',false,'aria-pressed="'+t.selected+'"'+(t.done?' disabled':''))+btn('demoSlot',t.done?'🐟 Mynd í reit':'□ Setja í reit',false,t.done?'disabled':'')+'</div>':
 s.kind==='scroll'?'<div class="demo-scroll" id="demoScroll" tabindex="0" aria-label="Skruna til að finna stjörnu"><span aria-hidden="true">⚓</span><span aria-hidden="true">🧭</span><span aria-hidden="true">🧰</span><span aria-hidden="true">🐟</span>'+btn('demoStar','⭐ Stjarna',false,t.done?'disabled':'')+'</div>':
 s.kind==='range'?'<div class="demo-range"><output id="demoFrame" class="demo-picture" aria-live="polite">⚓</output><label for="demoSeek">Tímalína</label><input id="demoSeek" type="range" min="0" max="4" value="0" aria-valuetext="Akkeri"><div class="actions">'+btn('demoCapture','✓ Þetta er ramminn',false,t.done?'disabled':'')+'</div></div>':'';
 modal('<div class="demo-top">'+sprite('kilja')+'<div><p class="eyebrow">Sýnidæmi · '+ch.name+' · '+(t.i+1)+' / '+steps.length+'</p><h2 id="demoTitle">'+s.icon+' '+esc(s.action)+'</h2><p class="small">Æfing án stiga. Þú mátt hætta hvenær sem er.</p></div></div><div class="demo-goal"><span>Fyrirmynd</span><strong aria-hidden="true">'+s.show+'</strong></div>'+choice+extra+
 '<p class="demo-msg" id="demoMsg" role="status">'+(t.done?'✓ '+esc(s.done):'')+'</p><div class="actions demo-nav">'+btn('demoTalk','🔊 Hlusta')+(t.i?btn('demoPrev','↶ Fyrra skref'):'')+btn('dialogClose','Loka')+btn('demoNext','✓ Næsta skref',false,t.done?'':'disabled')+'</div>');
 const update=(value)=>{
  if(t.done)return;
  if(!lessonAccept(s,value)){get('demoMsg').textContent='Prófaðu aftur. Skoðaðu fyrirmyndina og fyrirmælin.';return;}
  t.done=true;get('demoMsg').textContent='✓ '+s.done;const n=get('demoNext');n.disabled=false;n.focus();
 };
 if(s.options)s.options.forEach((_,i)=>bound(id(i),()=>update(i)));
 bound('demoFish',()=>{t.selected=true;get('demoFish').setAttribute('aria-pressed','true');get('demoSlot').focus();get('demoMsg').textContent='Mynd valin.'});
 bound('demoSlot',()=>{if(!t.selected){update(false);return}get('demoSlot').textContent='🐟 Mynd í reit';update(true)});
 bound('demoStar',()=>update(true));
 if(get('demoSeek')){
  const f=get('demoFrame'),seek=get('demoSeek'),frames=['⚓','🐟','🌙','⭐','💡'];
  seek.oninput=()=>{f.textContent=frames[+seek.value];seek.setAttribute('aria-valuetext',label(frames[+seek.value]))};
  bound('demoCapture',()=>update(+seek.value));
 }
 bound('demoTalk',()=>{const v=window.speechSynthesis?.getVoices().some(v=>/^is([-_]|$)/i.test(v.lang));if(v)say(s.action);else get('demoMsg').textContent='Íslensk rödd fannst ekki í tækinu.'});
 const step=(delta)=>{stopAudio();t.i+=delta;t.done=false;t.selected=false;tutorialDraw()};
 bound('demoPrev',()=>step(-1));bound('demoNext',()=>{if(t.done)step(1)});
 const title=get('demoTitle');title.tabIndex=-1;if(focus)title.focus();
}
dialog.addEventListener('close',()=>{if(tutorialActive){tutorialActive=null;stopAudio()}});
dialog.addEventListener('keydown',e=>{const p=tutorialActive;if(!p||p.done||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey)return;const spec=tutorialSteps[p.c]?.[p.i];if(spec?.shortcut===e.key.toLowerCase()){e.preventDefault();get('demoOpt'+spec.ok)?.click()}});
