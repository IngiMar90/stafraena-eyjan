const initial={
 dock:()=>({tab:0,seq:0,detail:-1,scroll:0,returning:false}),
 files:()=>({view:'folders',folder:-1,sub:-1,selected:-1,downloaded:false,chosen:-1,filter:false}),
 art:r=>{const d=artData(r);return {selected:-1,slots:d.repair?d.target.slice():[null,null,null],sizes:d.repair?d.targetSizes.slice():[0,0,0],history:[],fixed:false,repair:d.repair,resize:false,from:-1}},
 media:()=>({pos:0,captured:0}),
 safe:()=>({phase:0,open:-1,verified:false}),
 copy:()=>({selected:-1,clip:-1,pasted:[],active:0})
};
function dockData(r){
 const l=r.l,m=r.m,seed0=seed(r),tabs=[2,3,4][l],n=[12,22,32][l],num=l===0?1:l===1?2:3;
 const rec=shuffle(symbols,seed0).slice(0,num).map((g,i)=>({g,b:letters[(i*3+m+3)%letters.length],tab:(m+1+i*(l===2?2:1))%tabs,idx:n-1-(i+m*3)%Math.floor(n/3)}));
 const cards=Array.from({length:tabs},(_,j)=>Array.from({length:n},(_,i)=>({g:symbols[(i*17+j*9+m*11)%symbols.length],b:String(i%9+1)})));
 for(const [i,e] of rec.entries()){cards[e.tab][e.idx]=e;cards[e.tab][(e.idx+7)%n]={g:e.g,b:letters[(letters.indexOf(e.b)+1)%letters.length]};if(l>0)cards[(e.tab+1)%tabs][(i*5+7)%n]={g:e.g,b:e.b==='K'?'A':'K'}}
 return{rec,cards,tabs};
}
function dock(r){
 const s=r.state,d=dockData(r),e=d.rec[Math.min(s.seq,d.rec.length-1)],list=d.cards[s.tab],selected=list[s.detail];
 const tabIcons=['⚓','🧭','⛵','🛟'];
 const hint=s.returning?'Notaðu Til baka til að fara aftur á yfirlitið.':selected?'Smelltu á Safna ef báðir hlutar passa; annars á Til baka.':s.tab!==e.tab?'Prófaðu flipann með '+label(tabIcons[e.tab])+'.':'Skrunaðu neðar. Leitaðu að '+label(e.g)+' með '+e.b+'.';
 return{path:'▤ Flipar  ·  ↕ Fletting  ·  ↶ Til baka',title:s.returning?'Farðu aftur á yfirlitið':selected?'Berðu saman gripinn við fyrirmynd':'Finndu næsta grip á höfninni',
 instruction:s.returning?'Veldu Til baka.':selected?'Ef mynd og merki passa skaltu safna. Annars, farðu til baka.':'Skiptu um flipa og flettu niður. Veldu sams konar grip og merki.',
 hint,
 html:goals([[e.g,e.b]])+'<div class="record" aria-label="Gripir fundnir">✓ '+s.seq+' / '+d.rec.length+'</div>'+
 (s.returning?'<div class="mock-file"><p>✅ Allir gripir fundnir.</p>'+btn('dockReturn','↶ Til baka',true)+'</div>':
 selected?'<div class="mock-file"><h3>Forskoðun</h3>'+tag(selected.g,selected.b)+'<div class="foot">'+btn('dockBack','↶ Til baka',selected!==e)+btn('collect','＋ Safna',selected===e)+'</div></div>':
 '<div class="tabs tab-row" role="group" aria-label="Hafnarflipar">'+d.cards.map((_,j)=>btn('tab'+j,tabIcons[j]+' '+(j+1),j===e.tab&&s.tab!==e.tab,'data-tab="'+j+'" aria-pressed="'+(s.tab===j)+'" aria-label="Flipi '+(j+1)+', '+label(tabIcons[j])+'"')).join('')+'</div><div class="scrollbox" id="scrollList" tabindex="0" aria-label="Sendingar, flettu niður" '+(s.tab===e.tab?'data-hint':'')+'><div class="results" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+list.map((f,i)=>btn('dockCard'+i,'<span aria-hidden="true">'+f.g+'</span><small>'+f.b+'</small>',false,'class="tile" data-dock="'+i+'" aria-label="'+label(f.g)+' '+f.b+'"')).join('')+'</div></div>'),
 bind(){
  if(get('scrollList')){get('scrollList').scrollTop=s.scroll;get('scrollList').addEventListener('scroll',()=>{s.scroll=get('scrollList').scrollTop;persist()})}
  on('[data-tab]',b=>{s.tab=+b.dataset.tab;s.scroll=0;r.message='';rerender(b.id)});
  on('[data-dock]',b=>{s.detail=+b.dataset.dock;r.message='';rerender('collect')});
  bound('dockBack',()=>{const i=s.detail;s.detail=-1;r.message='';rerender('dockCard'+i)});
  bound('collect',()=>{if(selected!==e){again('Mynd eða merki passar ekki. Farðu til baka.');return}if(++s.seq===d.rec.length){if(r.l===0&&r.m===0){completed();return}s.returning=true;}const prev=s.detail;s.detail=-1;r.message='';rerender(s.returning?'dockReturn':'dockCard'+prev);flash('✓ Grip bætt í safnið.')});
  bound('dockReturn',completed);
 }};
}
const folderTokens=['⚓','🧰','🏝','🧭','🌊'];
const fileTokens=['⭐','🔑','🔦','📷','🔋','🗺','🌙','🛟','🛰','⚙','🧭','🏔'];
function fileData(r){
 const {l,m}=r,base=seed(r),count=[2,3,5][l],subCount=l?2:1,n=[5,8,12][l],folder=(m+l+1)%count,sub=l?(m+l)%2:0,target=(m*3+l+2)%n;
 const cells=Array.from({length:count},(_,a)=>Array.from({length:subCount},(_,b)=>shuffle(fileTokens,base+a*31+b*11).slice(0,n).map((g,i)=>({g,v:'0'+(i%3+1),token:folderTokens[a],sub:b,uid:a+'-'+b+'-'+i}))));
 const wanted=cells[folder][sub][target];wanted.v=l===2?'03':l===1?'02':'01';
 if(l>0){const s=cells[folder][sub][(target+2)%n];s.g=wanted.g;s.v=l===2?'02':'01';}
 if(l===2){const s=cells[folder][sub][(target+4)%n];s.g=wanted.g;s.v='01'}
 const fake=Array.from({length:[2,4,7][l]},(_,i)=>({g:i%2===0?wanted.g:fileTokens[(i+m+2)%fileTokens.length],v:i===0?wanted.v:'0'+((+wanted.v+i)%3+1),uid:'old'+i,when:i===0?'Í gær':'Eldri '+i}));
 const tray=shuffle([...fake,{...wanted,when:'Nýtt'}],base+37);
 const box=(m+l+1)%3;
 return{count,subCount,n,folder,sub,target,wanted,cells,tray,box};
}
function files(r){
 const s=r.state,d=fileData(r),list=d.cells[s.folder]?.[s.sub],sel=list?.[s.selected],tray=s.filter?d.tray.filter(f=>f.when==='Nýtt'):d.tray,chosen=d.tray[s.chosen],target=d.wanted;
 const filename=f=>label(f.g)+'-'+f.v+'.png';
 let hint='',tit='',instruction='',content='';
 const folder=s.folder>=0?folderTokens[s.folder]:'';
 const mainGoal=goals([[folderTokens[d.folder],r.l?'➊ '+(d.sub+1):''],[target.g,target.v],...(r.l===2?[[['🏝','📡','⚓'][d.box],'']]:[])]);
 const fileList=(arr,type)=>'<div class="table-buttons">'+arr.map(f=>btn(type+f.uid,'<span class="bigicon" aria-hidden="true">'+f.g+'</span> <strong>'+f.v+'</strong>'+(f.when?'<br><small>'+(f.when==='Nýtt'?'⬇ ': '◷ ')+f.when+'</small>':''),f.uid===target.uid,'data-'+type+'="'+f.uid+'" aria-label="'+esc(filename(f)+(f.when?', '+f.when:''))+'"')).join('')+'</div>';
 if(s.view==='folders'){
  tit='Opnaðu rétta möppu';instruction='Berðu möpputáknið saman við fyrsta táknið í fyrirmyndinni.';hint='Veldu möppuna með '+label(folderTokens[d.folder])+'.';
  content='<div class="table-buttons">'+folderTokens.slice(0,d.count).map((g,i)=>btn('folder'+i,'📁 <span class="bigicon">'+g+'</span>',i===d.folder,'data-folder="'+i+'" aria-label="Mappa: '+label(g)+'"')).join('')+'</div>';
 }else if(s.view==='sub'){
  tit='Opnaðu undirmöppu';instruction='Veldu númerið sem fylgir möppunni í fyrirmyndinni.';hint='Leitaðu að undirmöppu '+(d.sub+1)+' í réttu möppunni.';
  content='<p class="small">📁 '+folder+'</p><div class="options">'+btn('parentFolder','↶ Möppur',s.folder!==d.folder)+['1','2'].map((n,i)=>btn('sub'+i,'📁 '+n,s.folder===d.folder&&i===d.sub,'data-sub="'+i+'"')).join('')+'</div>';
 }else if(s.view==='list'){
  tit='Veldu skrá til að forskoða';instruction='Leitaðu að réttri mynd og útgáfunúmeri.';hint=s.folder!==d.folder||s.sub!==d.sub?'Farðu til baka í rétta möppu.':'Leitaðu að '+label(target.g)+' með númeri '+target.v+'.';
  content='<p class="small">📁 '+folder+(r.l?' / '+(s.sub+1):'')+'</p>'+btn('parentList','↶ Til baka',s.folder!==d.folder||s.sub!==d.sub)+'<div class="foot" style="display:block">'+fileList(list,'pick')+'</div>';
 }else if(s.view==='preview'){
  tit='Athugaðu skrána';instruction='Sæktu skrána ef myndin, númerið og mappan passa.';hint=sel?.uid===target.uid?'Smelltu á Sækja.':'Farðu til baka og leitaðu aftur.';
  content='<div class="mock-file"><div class="previewimg" aria-hidden="true">'+sel.g+'</div><strong>'+esc(filename(sel))+'</strong></div><div class="options">'+btn('previewBack','↶ Til baka',sel.uid!==target.uid)+btn('download','⬇ Sækja',sel.uid===target.uid)+'</div>';
 }else if(s.view==='downloaded'){
  tit='Finndu niðurhalið';instruction='Opnaðu niðurhal til að finna skrána sem þú sóttir.';hint='Smelltu á Niðurhal, örina niður.';
  content='<div class="mock-file">✓ <span aria-hidden="true">'+target.g+'</span> '+esc(filename(target))+'</div>'+btn('downloads','⬇ Niðurhal',true);
 }else if(s.view==='tray'){
  tit='Veldu nýju skrána í Niðurhali';instruction='Berðu saman mynd og númer. Veldu skrána sem er merkt Nýtt.';hint=r.l>0?'Þú getur síað eftir nýjum skrám. Veldu síðan skrá með réttri mynd og númeri.':'Veldu réttu myndina með niðurhalsör.';
  content=(r.l>0?btn('filter',s.filter?'⬇ Sýni nýjar · Sýna allar':'⊞ Sía: Nýtt',!s.filter,'aria-pressed="'+s.filter+'"'):'')+'<div class="foot" style="display:block">'+fileList(tray,'tray')+'</div>';
 }else if(s.view==='attach'){
  tit='Hengdu réttu skrána við';instruction='Athugaðu skrána aftur áður en þú hengir hana við.';hint=chosen?.uid===target.uid?'Veldu Hengja við.':'Farðu aftur í Niðurhal og veldu nýju skrána.';
  content='<div class="mock-file"><div class="previewimg" aria-hidden="true">'+chosen.g+'</div><strong>'+esc(filename(chosen))+'</strong> · '+chosen.when+'</div><div class="options">'+btn('trayBack','↶ Niðurhal',chosen.uid!==target.uid)+btn('attach','📎 Hengja við',chosen.uid===target.uid)+'</div>';
 }else{
  tit='Skilaðu í rétt hólf';instruction='Veldu hólfið með síðasta tákninu á fyrirmyndinni.';hint='Veldu skilahólfið með '+label(['🏝','📡','⚓'][d.box])+'.';
  content='<div class="mock-file">✓ 📎 '+esc(filename(target))+'</div><div class="table-buttons">'+['🏝','📡','⚓'].map((g,i)=>btn('box'+i,'<span class="bigicon" aria-hidden="true">'+g+'</span> Skila',i===d.box,'data-box="'+i+'" aria-label="Skila í hólf: '+label(g)+'"')).join('')+'</div>';
 }
 return{path:'📁 Möppur  ·  ⬇ Niðurhal  ·  📎 Skil',title:tit,instruction,hint,html:mainGoal+content+'<p class="small muted">Æfing: engar skrár eru sóttar eða sendar úr tækinu.</p>',
 bind(){
  const set=(v,id)=>{s.view=v;r.message='';rerender(id)};
  on('[data-folder]',b=>{s.folder=+b.dataset.folder;s.sub=r.l?-1:0;set(r.l?'sub':'list',r.l?'sub0':'parentList')});
  on('[data-sub]',b=>{s.sub=+b.dataset.sub;set('list','parentList')});
  bound('parentFolder',()=>set('folders','folder'+s.folder));bound('parentList',()=>set(r.l?'sub':'folders',r.l?'sub'+s.sub:'folder'+s.folder));
  on('[data-pick]',b=>{s.selected=list.findIndex(f=>f.uid===b.dataset.pick);set('preview','download')});
  bound('previewBack',()=>set('list','pick'+sel.uid));
  bound('download',()=>{if(sel?.uid!==target.uid){again('Þetta er ekki rétta skráin. Farðu til baka og athugaðu möppu, mynd og númer.');return} s.downloaded=true;set('downloaded','downloads')});
  bound('downloads',()=>set('tray',r.l?'filter':'tray'+target.uid));
  bound('filter',()=>{s.filter=!s.filter;rerender('filter')});
  on('[data-tray]',b=>{s.chosen=d.tray.findIndex(f=>f.uid===b.dataset.tray);set('attach','attach')});
  bound('trayBack',()=>set('tray','tray'+chosen.uid));
  bound('attach',()=>{if(chosen?.uid!==target.uid){again('Þetta er eldri eða röng skrá. Farðu aftur í Niðurhal.');return}if(r.l===2)set('box','box0');else completed()});
  on('[data-box]',b=>{if(+b.dataset.box===d.box)completed();else again('Prófaðu hólfið með sama tákni og fyrirmyndin.')});
 }};
}
function artData(r){
 const n=[2,3,3][r.l],pool=shuffle(symbols,seed(r)),target=Array.from({length:3},(_,i)=>i<n?i:null);
 if(r.m>0||r.l>0){const a=shuffle(target.slice(0,n),seed(r)+793);a.forEach((v,i)=>target[i]=v)}
 const targetSizes=[0,1,2].map(i=>i<n?(r.l===0&&r.m===0?0:(i+r.m+r.l)%3):0);
 return {n,pool:pool.slice(0,n+(r.l?2:0)),target,targetSizes,repair:r.m===2&&(r.l>0||r.c===5)};
}
const sizeLabel=['Lítil','Miðlungs','Stór'];
const iconSize=(g,z)=>'<span class="size'+z+'" aria-hidden="true">'+g+'</span><span class="visually-hidden">'+label(g)+' '+sizeLabel[z]+'</span>';
function art(r){
 const s=r.state,d=artData(r),match=i=>s.slots[i]===d.target[i]&&s.sizes[i]===d.targetSizes[i],next=d.target.findIndex((_,i)=>i<d.n&&!match(i));
 const moving=Number.isInteger(s.from)&&s.from>=0&&s.from<d.n&&s.slots[s.from]!==null;
 const needUndo=s.repair&&s.fixed&&s.history.length>0;
 const hint=s.repair&&!s.fixed?'Smelltu á Prófa breytingu. Svo skaltu afturkalla hana.':needUndo?'Veldu Afturkalla eða ýttu á Ctrl+Z.':next<0?'Berðu saman við sýnidæmið og ýttu á Athuga.':s.slots[next]!==d.target[next]?'Veldu '+label(d.pool[d.target[next]])+' og færðu í reit '+(next+1)+'.':'Veldu reit '+(next+1)+' og stilltu stærð: '+sizeLabel[d.targetSizes[next]]+'.';
 const drawings=(arr,sz)=>arr.slice(0,d.n).map((v,i)=>'<span class="slot '+(arr===s.slots?(match(i)?'matches ':'')+(moving&&s.from===i?'move-source':''):'')+'" '+(arr===s.slots?'data-zone="'+i+'"':'')+'><small>'+ (i+1)+'</small>'+
  (arr===s.slots?btn('slot'+i,v===null?'＋':iconSize(d.pool[v],sz[i]),next===i,'data-slot="'+i+'" aria-label="Reitur '+(i+1)+(v===null?', auður':', '+label(d.pool[v])+' '+sizeLabel[sz[i]])+'"'):(v===null?'＋':iconSize(d.pool[v],sz[i])))+'</span>').join('');
 const workspace='<div class="layout-grid"><div><h3>🎯 Fyrirmynd</h3><div class="board" style="grid-template-columns:repeat('+d.n+',minmax(0,1fr))">'+drawings(d.target,d.targetSizes)+'</div></div><div><h3>🖼 Þín mynd</h3><div class="board" style="grid-template-columns:repeat('+d.n+',minmax(0,1fr))">'+drawings(s.slots,s.sizes)+'</div></div></div>';
 const palette=s.repair?'':'<div class="foot"><div class="options" aria-label="Myndir">'+d.pool.map((g,i)=>btn('art'+i,'<span class="bigicon" aria-hidden="true">'+g+'</span>',next>=0&&d.target[next]===i&&s.slots[next]!==i,'data-art="'+i+'" aria-label="Velja '+label(g)+'" aria-pressed="'+(s.selected===i)+'" class="'+(s.selected===i?'selected':'')+'"')).join('')+'</div></div>';
 const resize=!moving&&Number.isInteger(s.resize)&&s.resize>=0&&s.resize<d.n&&!needUndo&&s.slots[s.resize]!==null?'<div class="mock-file" style="margin-top:.65rem"><strong>Reitur '+(s.resize+1)+' · Stærð</strong><div class="options">'+sizeLabel.map((n,i)=>btn('sz'+i,'<span aria-hidden="true" class="size'+i+'">■</span> '+n,next===s.resize&&i===d.targetSizes[next],'data-size="'+i+'" aria-pressed="'+(s.sizes[s.resize]===i)+'"')).join('')+btn('moveToken','✥ Færa úr reit')+'</div></div>':'';
 return{path:'✥ Færa  ·  ⤢ Stækka  ·  ↶ Afturkalla',title:s.repair?'Lagaðu skemmd með Afturkalla':'Settu myndirnar upp eins og á fyrirmyndinni',
 instruction:s.repair?'Prófaðu breytingu. Notaðu svo Afturkalla (Ctrl+Z) þar til myndin er eins og áður.':'Dragðu myndir í reiti, eða veldu mynd og veldu reit. Smelltu aftur á mynd í reit til að breyta stærð.',
 hint,html:workspace+palette+resize+(moving?'<div class="actions move-prompt"><strong>✥ Veldu nýjan reit</strong>'+btn('cancelMove','Hætta við')+'</div>':'')+'<div class="foot">'+(s.repair?btn('glitch','⚠ Prófa breytingu',!s.fixed,s.fixed?'disabled':''):'')+
 btn('undo','↶ Afturkalla',needUndo,s.history.length?'':'disabled')+btn('artCheck','✓ Athuga',next<0&&(!s.repair||s.fixed&&!s.history.length))+'</div>',
 bind(){
  const before=()=>{s.history.push({slots:s.slots.slice(),sizes:s.sizes.slice()});if(s.history.length>30)s.history.shift()};
  const place=(i,v,from=-1)=>{if(from===i||s.repair||(!Number.isInteger(v))||v<0||v>=d.pool.length)return;before();if(from>=0&&from!==i){[s.slots[from],s.slots[i]]=[s.slots[i],s.slots[from]];[s.sizes[from],s.sizes[i]]=[s.sizes[i],s.sizes[from]]}else{s.slots[i]=v;s.sizes[i]=0}s.selected=-1;s.from=-1;s.resize=i;r.message='';rerender('slot'+i)};
  on('[data-art]',b=>{s.selected=+b.dataset.art;s.from=-1;s.resize=false;r.message='';rerender(b.id);flash('✓ Mynd valin. Veldu reit.')});
  on('[data-slot]',b=>{const i=+b.dataset.slot;if(moving){if(s.from===i){s.from=-1;rerender('slot'+i)}else place(i,s.slots[s.from],s.from);return}if(s.selected>=0){place(i,s.selected);return}if(s.slots[i]!==null&&!s.repair){s.resize=i;r.message='';rerender('sz'+s.sizes[i])}});
  bound('moveToken',()=>{s.from=s.resize;s.selected=-1;r.message='';rerender('slot'+s.from);announce('Veldu nýjan reit.')});
  bound('cancelMove',()=>{const from=s.from;s.from=-1;rerender('slot'+from)});
  on('[data-size]',b=>{const i=+b.dataset.size;if(s.sizes[s.resize]!==i){before();s.sizes[s.resize]=i;r.message='';rerender('sz'+i)}});
  if(!s.repair){
   root.querySelectorAll('[data-art],[data-slot]').forEach(b=>{
    b.classList.add('drag-token');
    b.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return;
     const from=b.dataset.slot===undefined?-1:+b.dataset.slot,v=from<0?+b.dataset.art:s.slots[from];
     if(v===null)return;
     const x=e.clientX,y=e.clientY,pid=e.pointerId;let token=null,over=null;
     b.setPointerCapture(pid);
     const clear=()=>{token?.remove();over?.classList.remove('over');b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',clear);b.removeEventListener('lostpointercapture',clear)};
     const zone=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-zone]');
     const move=ev=>{
      if(ev.pointerId!==pid)return;
      if(!token){if(Math.hypot(ev.clientX-x,ev.clientY-y)<8)return;token=document.createElement('div');token.className='drag-ghost';token.setAttribute('aria-hidden','true');token.textContent=d.pool[v];document.body.append(token)}
      token.style.left=ev.clientX+'px';token.style.top=ev.clientY+'px';
      const z=zone(ev);if(z!==over){over?.classList.remove('over');over=z;over?.classList.add('over')}
     };
     const up=ev=>{if(ev.pointerId!==pid)return;const z=token?zone(ev):null,moved=!!token;clear();if(!moved)return;ev.preventDefault();b.addEventListener('click',q=>q.stopImmediatePropagation(),{capture:true,once:true});if(z)place(+z.dataset.zone,v,from);else setTimeout(()=>{if(document.contains(b))rerender(b.id)},0)};
     b.addEventListener('pointermove',move);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',clear);b.addEventListener('lostpointercapture',clear);
    });
   });
  }
  bound('glitch',()=>{if(s.fixed)return;before();[s.slots[0],s.slots[1]]=[s.slots[1],s.slots[0]];if(r.l===2){before();s.sizes[d.n-1]=(s.sizes[d.n-1]+1)%3;}s.fixed=true;rerender('undo');flash('Myndin breyttist. Prófaðu að afturkalla.')});
  bound('undo',()=>{const prev=s.history.pop();if(!prev)return;s.slots=prev.slots;s.sizes=prev.sizes;s.from=-1;r.message='';rerender(s.history.length?'undo':'artCheck');flash('✓ Ein breyting afturkölluð.')});
  bound('artCheck',()=>{if(s.repair&&!s.fixed){again('Prófaðu breytingu fyrst.');return}if(next>=0||needUndo){again('Einn eða fleiri reitir passa ekki enn. Athugaðu líka stærð.');return}completed()});
 }};
}
document.addEventListener('keydown',e=>{if(save.view==='play'&&save.current&&scenario(save.current)==='art'&&!dialog.open&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'){e.preventDefault();get('undo')?.click()}});
function mediaData(r){
 const l=r.l,m=r.m,n=[12,18,26][l],num=l+1,seed0=seed(r),palette=shuffle(symbols,seed0),pool=palette.slice(0,l+6);
 const frames=Array.from({length:n},(_,i)=>({g:pool[(i*5+m*2)%pool.length],b:String((i+m)%4+1)}));
 const targets=Array.from({length:num},(_,i)=>({idx:3+Math.floor((n-6)*i/Math.max(1,num-1))+m,g:palette[pool.length+i],b:String((i+2*m)%4+1)}));
 targets.forEach((p,i)=>{frames[p.idx]=p;if(l)frames[p.idx-1]={g:p.g,b:p.b==='4'?'1':'4'};if(l===2)frames[(p.idx+1)%n]={g:p.g,b:p.b==='3'?'1':'3'}});
 return{frames,targets,n}
}
function media(r){
 const s=r.state,d=mediaData(r),wanted=d.targets[Math.min(s.captured,d.targets.length-1)];
 const stamp=i=>String(Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
 const ini=d.frames[s.pos];
 return{path:'▶ Spila  ·  ⏸ Hlé  ·  🎞 Fanga ramma',title:'Finndu rammann á tímalínunni',
 instruction:'Færðu sleðann eða spilaðu. Stöðvaðu á sömu mynd og merki og ýttu á myndavélina.',
 hint:'Leitaðu að '+label(wanted.g)+' og merki '+wanted.b+'. '+(r.l===0?'Prófaðu að færa sleðann að '+stamp(wanted.idx)+'.':'Svipaður rammi getur verið rétt hjá.'),
 html:goals([[wanted.g,wanted.b]])+'<div class="record">✓ '+s.captured+' / '+d.targets.length+'</div>'+
 '<div class="frame"><div id="frameNow" class="bigicon" role="img" aria-label="'+label(ini.g)+'">'+ini.g+'</div><span class="frame-badge" id="frameBadge">'+ini.b+'</span></div>'+
 '<div class="slider"><label class="visually-hidden" for="seek">Tímalína</label><span id="timeNow">'+stamp(s.pos)+'</span><input id="seek" type="range" min="0" max="'+(d.n-1)+'" value="'+s.pos+'" data-hint aria-valuetext="'+stamp(s.pos)+'"><span>'+stamp(d.n-1)+'</span></div>'+
 '<div class="options">'+btn('playMedia','▶ Spila',false,'aria-pressed="false"')+btn('pauseMedia','⏸ Hlé',false,'aria-pressed="true"')+btn('prevFrame','−1',false,'aria-label="Fara einn ramma aftur"')+btn('nextFrame','+1',false,'aria-label="Fara einn ramma áfram"')+btn('capture','📷 Fanga ramma')+'</div>',
 bind(){
  const indicator=playing=>{get('playMedia').setAttribute('aria-pressed',String(playing));get('pauseMedia').setAttribute('aria-pressed',String(!playing));get('playMedia').classList.toggle('selected',playing);get('pauseMedia').classList.toggle('selected',!playing)};
  const set=i=>{s.pos=Math.max(0,Math.min(d.n-1,i));const f=d.frames[s.pos];get('frameNow').textContent=f.g;get('frameNow').setAttribute('aria-label',tr(label(f.g)));get('frameBadge').textContent=f.b;get('timeNow').textContent=stamp(s.pos);get('seek').value=s.pos;get('seek').setAttribute('aria-valuetext',stamp(s.pos)+', '+label(f.g)+' '+f.b);persist()};
  const pause=()=>{haltMedia();indicator(false)};
  get('seek').oninput=e=>{pause();set(+e.target.value)};
  bound('prevFrame',()=>{pause();set(s.pos-1)});bound('nextFrame',()=>{pause();set(s.pos+1)});
  bound('pauseMedia',()=>{pause();flash('⏸ Hlé')});
  bound('playMedia',()=>{if(mediaTimer)return;if(s.pos===d.n-1)set(0);indicator(true);flash('▶ Spilun');mediaTimer=setInterval(()=>{if(s.pos>=d.n-1){pause();return}set(s.pos+1);if(s.pos===d.n-1)pause()},1050)});
  bound('capture',()=>{if(mediaTimer){again('Settu fyrst á hlé.');return}if(s.pos!==wanted.idx){again('Berðu mynd og merki saman við fyrirmyndina.');return}if(++s.captured===d.targets.length){completed();return}r.message='';rerender('seek');flash('✓ Rammi vistaður. Finndu næsta.')});
 }};
}
const safety=[
 [
  {kind:'secret',icons:'👤 ❔   💬 🔑',text:'Óþekktur sendandi biður um lykilorð.',answer:'help',why:'Lykilorð eru einkamál. Stoppaðu og spurðu traustan fullorðinn.'},
  {kind:'normal',icons:'👩‍🏫 ✓   💬 🖼',text:'Kennarinn biður um æfingamynd sem inniheldur engar upplýsingar um þig.',answer:'send',why:'Þú þekkir viðtakandann og myndin er ætluð í verkefnið.'},
  {kind:'secret',icons:'👤 ❔   💬 🪪',text:'Ókunnugur biður um fullt nafn og kennitölu til að sækja verðlaun.',answer:'help',why:'Sendu ekki einkaupplýsingar til óþekkts aðila.'}
 ],
 [
  {kind:'secret',icons:'🎁 ❔   🔗',text:'Óvænt gjöf birtist og þú átt að opna óþekktan hlekk.',answer:'help',why:'Ekki opna hlekkinn. Spurðu fullorðinn sem þú treystir.'},
  {kind:'recipient',icons:'🖼   📎   👩‍🏫',text:'Kennarinn biður þig um að senda verkefnismynd. Athugaðu fyrst viðtakandann.',answer:'teacher',why:'Sendu verkefnið til ætlaðs viðtakanda, ekki í hópspjall.'},
  {kind:'source',icons:'🌉   ✅ ❔',text:'Spjallboð segir að brúin sé opin. Kannaðu kort eyjunnar.',answer:'no',target:'🌉',claim:'✅',truth:'⛔',why:'Á kortinu er brúin merkt lokuð.'}
 ],
 [
  {kind:'source',icons:'⚓   ✅ ❔',text:'Spjallboð segir að höfnin sé opin. Athugaðu opinberu stöðutöfluna.',answer:'yes',target:'⚓',claim:'✅',truth:'✅',why:'Taflan sýnir höfnina opna.'},
  {kind:'source',icons:'🔋   ✅ ❔',text:'Boð segir að rafhlaða vitans sé tilbúin. Athugaðu viðgerðarskýrsluna.',answer:'no',target:'🔋',claim:'✅',truth:'⛔',why:'Viðgerðarskýrslan segir að rafhlaðan sé ekki tilbúin.'},
  {kind:'source',icons:'🛟   ✅ ❔',text:'Boð segir að björgunarstöðin sé opin. Athugaðu hvort það kemur fram í stöðutöflunni.',answer:'unknown',target:'🛟',claim:'✅',truth:'—',why:'Björgunarstöðin er ekki á töflunni. Það þýðir ekki að hún sé lokuð.'}
 ]
];
function safeData(r){
 const a=safety[r.l][r.m], correct=(r.m+r.l+1)%3;
 const records=shuffle(['⚓','🔋','🌉','🛟'].filter(g=>g!==a.target).map((g,i)=>[g,i%2?'✅':'⛔']).concat(a.truth&&a.truth!=='—'?[[a.target,a.truth]]:[]),seed(r));
 return {...a,correct,records};
}
const safeChoices={help:['🛑','Stöðva og spyrja'],send:['📤','Senda'],teacher:['👩‍🏫','Kennarinn'],group:['👥','Allur hópurinn'],stranger:['👤','Óþekktur viðtakandi'],yes:['✅','Staðfest'],no:['⛔','Stangast á'],unknown:['❔','Finnst ekki'],open:['🔗','Opna hlekk']};
function safe(r){
 const s=r.state,d=safeData(r),choice=(k)=>btn('answer'+k,'<span class="bigicon" aria-hidden="true">'+safeChoices[k][0]+'</span> '+safeChoices[k][1],k===d.answer,'data-answer="'+k+'"');
 const msg='<div class="safety-card"><div class="bigicon" aria-hidden="true">'+d.icons+'</div><p class="first">'+esc(d.text)+'</p></div>';
 let html='',title='',instruction='',hint='';
 if(s.phase===2){title='Rétt val';instruction=d.why;hint='Veldu Staðfesta til að halda áfram.';html=msg+'<div class="safety-card">✓ '+esc(d.why)+'</div>'+btn('safeNext','✓ Staðfesta',true)}
 else if(d.kind==='source'){
  title=s.verified?'Berðu fullyrðinguna saman við heimildina':'Skoðaðu heimild áður en þú svarar';
  instruction=s.verified?'Passar merkið við það sem stendur í heimildinni?':'Veldu staðinn þar sem staðan er skráð, ekki spjall eða auglýsingu.';
  hint=s.verified?'Finndu sama tákn og er á skilaboðunum. Ef táknið er ekki í töflunni, veldu Finnst ekki.':'Leitaðu að heimild með skjali eða stöðutöflu.';
  const candidates=['📣 Auglýsing','💬 Spjall','📋 Stöðutafla'];[candidates[2],candidates[d.correct]]=[candidates[d.correct],candidates[2]];
  const read=s.open<0?'':s.verified?'<div class="safety-card"><h3>📋 Stöðutafla eyjunnar</h3><div class="options">'+d.records.map(([g,v])=>tag(g,v)).join('')+'</div></div>':'<p class="safety-card">ℹ Hér er ekki skráð staða. Prófaðu aðra heimild.</p>';
  html=msg+goals([[d.target,d.claim]])+'<div class="choice-row">'+candidates.map((v,i)=>btn('source'+i,v,i===d.correct&&!s.verified,'data-source="'+i+'" aria-pressed="'+(i===s.open)+'"')).join('')+'</div>'+read+(s.verified?'<div class="choice-row">'+['yes','no','unknown'].map(choice).join('')+'</div>':'')
 }else{
  title=d.kind==='recipient'?'Athugaðu viðtakandann':'Veldu öruggt næsta skref';instruction='Skoðaðu táknin í skilaboðunum áður en þú velur.';
  hint=d.kind==='recipient'?'Veldu þann eina sem á að fá verkefnið.':d.answer==='help'?'Stoppaðu ef boðin biðja um leyndarmál eða koma frá ókunnum.':'Þekktur kennari og ópersónuleg æfingamynd.';
  const choices=d.kind==='recipient'?['teacher','group','stranger']:r.l===0?['help','send']:['open','help','send'];
  html=msg+'<div class="choice-row">'+shuffle(choices,seed(r)).map(choice).join('')+'</div>';
 }
 return{path:'🛑 Stoppa  ·  🔍 Skoða  ·  🛡 Velja',title,instruction:instruction+(s.phase!==2?' '+d.text:''),hint,html,bind(){
  on('[data-source]',b=>{s.open=+b.dataset.source;s.verified=s.open===d.correct;r.message='';rerender(s.verified?'answeryes':b.id)});
  on('[data-answer]',b=>{if(b.dataset.answer!==d.answer){again('Skoðaðu merkin aftur. Þú mátt nota vísbendingu.');return}s.phase=2;r.message='';rerender('safeNext')});
  bound('safeNext',completed);
 }};
}
function copyData(r){
 const g=shuffle(symbols,seed(r)+71),n=[4,6,8][r.l],required=[1,2,3][r.l];
 const items=Array.from({length:n},(_,i)=>({g:g[i%(n-1)],b:letters[(i+r.m+2)%letters.length]}));
 const targets=shuffle(Array.from({length:n},(_,i)=>i),seed(r)+271).slice(0,required);
 if(r.l>0){
  const i=items.findIndex((_,j)=>!targets.includes(j));
  items[i].g=items[targets[0]].g;
 }
 return {items,targets};
}
function copy(r){
 const s=r.state,d=copyData(r),wanted=d.targets[s.active],cur=d.items[wanted];
 const isMatch=d.targets.every((n,i)=>s.pasted[i]===n);
 const paste=()=>{if(s.clip<0){again('Afritaðu merki fyrst.');return}s.pasted[s.active]=s.clip;if(s.clip===wanted){const i=d.targets.findIndex((t,j)=>s.pasted[j]!==t);if(i>=0)s.active=i}r.message='';rerender('paste');flash('✓ Merki límt við skýrsluna.')};
 const take=()=>{if(s.selected<0){again('Veldu merki til að afrita.');return}s.clip=s.selected;r.message='';rerender('paste');flash('✓ Afrit tilbúið. Nú má líma.')};
 return {path:'▤ Velja  ·  ⧉ Afrita  ·  ▣ Líma',title:'Afritaðu merki á viðgerðarskýrsluna',instruction:'Veldu merkið. Afritaðu og límdu í réttan reit. Þú mátt nota hnappana eða Ctrl+C og Ctrl+V.',hint:isMatch?'Veldu Athuga skýrslu.':s.selected!==wanted?'Veldu '+label(cur.g)+' og '+cur.b+'.':s.clip!==wanted?'Veldu Afrita.':'Veldu Líma í valinn reit.',
 html:goals(d.targets.map(i=>[d.items[i].g,d.items[i].b]))+'<div id="copyArea" tabindex="-1"><p class="small">Æfing: Afritið geymist í leiknum, ekki í öðrum forritum.</p><div class="table-buttons">'+d.items.map((v,i)=>btn('copyItem'+i,v.g+' <strong>'+v.b+'</strong>',i===wanted&&s.selected!==wanted,'data-copy="'+i+'" aria-pressed="'+(s.selected===i)+'" aria-label="'+label(v.g)+' '+v.b+'"')).join('')+'</div><div class="foot">'+btn('copyTake','⧉ Afrita',s.selected===wanted&&s.clip!==wanted)+btn('paste','▣ Líma',s.selected===wanted&&s.clip===wanted)+'</div><h3 style="margin-top:.8rem">📋 Skýrsla</h3><div class="options">'+d.targets.map((_,i)=>{const p=d.items[s.pasted[i]];return btn('copySlot'+i,(i+1)+' · '+(p?p.g+' '+p.b:'□'),false,'aria-pressed="'+(s.active===i)+'" data-copy-slot="'+i+'"')}).join('')+'</div><div class="foot">'+btn('copyCheck','✓ Athuga skýrslu',isMatch)+'</div></div>',
 bind(){
  on('[data-copy]',b=>{s.selected=+b.dataset.copy;r.message='';rerender(b.id)});
  on('[data-copy-slot]',b=>{s.active=+b.dataset.copySlot;r.message='';rerender(b.id)});
  bound('copyTake',take);bound('paste',paste);bound('copyCheck',()=>isMatch?completed():again('Athugaðu tákn, merki og röð í skýrslunni.'));
  get('copyArea').addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey)return;if(e.code==='KeyC'||e.key.toLowerCase()==='c'){e.preventDefault();take()}else if(e.code==='KeyV'||e.key.toLowerCase()==='v'){e.preventDefault();paste()}},true);
  get('copyArea').addEventListener('copy',e=>{e.preventDefault();take()});
  get('copyArea').addEventListener('paste',e=>{e.preventDefault();paste()})
 }};
}
const games={dock,files,art,media,safe,copy};
drawLanguage();paint();
