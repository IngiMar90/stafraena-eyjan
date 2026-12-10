// File workshop: fictional files, no browser filesystem or clipboard access.
const fileLabs=[
 {title:'Endurnefna skrá',skill:'Veldu rétta skrá og gefðu henni nýtt heiti.',img:'🧭',goal:'kort',icon:'✎',folder:'Skólaverkefni',items:[['🗺','mynd-02.jpg'],['🧭','mynd-07.png'],['⚓','mynd-11.png']],id:1},
 {title:'Færa í möppu',skill:'Klipptu rétta skrá og límdu hana í rétta möppu.',img:'🌉',goal:'bru',icon:'📁',folder:'Myndir',items:[['🌉','bru.png'],['🌄','fjall.png'],['🌉','bru-gomul.png'],['🌉','bru.txt']],id:0},
 {title:'Geyma báðar útgáfur',skill:'Færðu réttu útgáfuna án þess að skrifa yfir hina.',img:'🔦',goal:'viti',icon:'🛡',folder:'Myndir',items:[['🏝','eyja.png'],['🔦','viti.png'],['🏮','viti-uppkast.png'],['🔦','viti.txt'],['🧭','leid.png']],id:1}
];
const workshopFolders=[['🏞','Myndir'],['📘','Skólaverkefni'],['🎞','Myndbönd']];
const labFilename=(input)=>String(input).trim().toLowerCase().replace(/\.png$/,'');
const labNameOK=(input,spec)=>labFilename(input)===spec.goal;
let lab=null;
function workshop(level=-1){
 haltMedia();stopAudio();clearTimeout(advanceTimer);lab={level,folder:'Niðurhal',selected:-1,clip:-1,phase:'files',msg:'',done:false};labDraw();
}
function labDraw(focus){
 if(!lab)return;
 const x=lab,d=fileLabs[x.level],title=d?d.title:'Skráaverkstæðið',labelId='labTitle';
 const heading='<div class="demo-top">'+sprite('workshop','📁')+'<div><p class="eyebrow">Aukaæfing án stiga</p><h2 id="'+labelId+'">'+title+'</h2><p class="small">'+(d?d.skill:'Æfðu að nefna, færa og varðveita skrár.')+'</p></div></div>';
 if(!d){modal(heading+'<div class="file-lab-levels">'+fileLabs.map((s,i)=>btn('labLevel'+i,'<span class="bigicon" aria-hidden="true">'+s.icon+'</span> '+levels[i][1]+': '+s.title)).join('')+'</div><div class="actions">'+btn('dialogClose','Til baka')+'</div>');fileLabs.forEach((_,i)=>bound('labLevel'+i,()=>workshop(i)));get(labelId).tabIndex=-1;get(labelId).focus();return}
 const done=()=>{x.done=true;x.msg='';labDraw(labelId)};
 const warn=t=>{x.msg=t;const el=get('labMessage');if(el)el.textContent=tr(t)};
 const requireSelected=()=>{
  if(x.selected===d.id)return true;
  warn(x.selected<0?'Veldu fyrst skrána sem passar við fyrirmyndina.':'Athugaðu mynd, skráarheiti og endinguna .png.');return false;
 };
 const choose=(id)=>{x.selected=id;x.msg='✓ Skrá valin.';labDraw('labFile'+id)};
 const cut=()=>{if(x.folder!=='Niðurhal'||!requireSelected())return;x.clip=x.selected;x.msg='✓ Klippt. Veldu möppuna sem er í fyrirmyndinni.';labDraw('labFolder0')};
 const paste=()=>{if(x.clip!==d.id){warn('Klipptu réttu skrána úr Niðurhali fyrst.');return}
  if(x.folder!==d.folder){warn('Þetta er ekki rétta mappan. Skoðaðu fyrirmyndina.');return}
  if(x.level===2){x.phase='collision';x.msg='';labDraw(labelId)}else done();
 };
 const rename=()=>{if(x.folder==='Niðurhal'&&requireSelected()){x.phase='rename';x.msg='';labDraw('labName')}};
 let html=heading;
 if(x.done){
  const file=x.level===0?'kort.png':x.level===2?'viti-2.png':'bru.png';
  html+='<div class="success lab-complete"><strong>✓ Verkefni lokið</strong><p>'+d.img+' <b>'+file+'</b>'+(x.level>0?' í '+d.folder:'')+'</p>'+(x.level===2?'<p>Upprunalega viti.png er enn í möppunni.</p>':'')+'</div>';
 } else {
  html+='<div class="demo-goal"><span>Fyrirmynd</span><strong aria-hidden="true">'+d.img+'</strong><span><b>'+d.goal+'.png</b>'+(x.level>0?'<br>📁 '+d.folder:'')+'</span></div>';
  if(x.phase==='rename'){
   html+='<form id="labRenameForm"><label for="labName">Nýtt nafn (án endingar)</label><div class="actions"><input id="labName" type="text" size="13" maxlength="24" autocomplete="off" spellcheck="false" value="mynd-07"><b>.png</b></div><p class="small">Notaðu heitið kort. Endingunni .png er haldið.</p><div class="actions"><button type="submit" id="labNameSave">✓ Vista nafn</button>'+btn('labBack','↶ Hætta við')+'</div></form>';
  }else if(x.phase==='collision'){
   html+='<section class="safety-card"><h3>Tvær skrár heita viti.png</h3><p>Þú mátt ekki skrifa yfir skjalið sem er þegar í möppunni. Hvað heldur báðum?</p><div class="choice-row">'+btn('labReplace','⚠ Skipta út')+btn('labKeep','＋ Geyma báðar')+btn('labBack','↶ Fara til baka')+'</div></section>';
  }else{
   if(x.level>0)html+='<div class="tabs tab-row file-lab-tabs" role="group" aria-label="Möppur">'+btn('labDownloads','⬇ Niðurhal',false,'aria-pressed="'+(x.folder==='Niðurhal')+'"')+workshopFolders.map(([g,n],i)=>btn('labFolder'+i,g+' '+n,false,'aria-pressed="'+(x.folder===n)+'"')).join('')+'</div>';
   html+='<div class="mock-file"><b>📁 '+x.folder+'</b></div>';
   if(x.folder==='Niðurhal'){
    html+='<div class="file-lab-list" role="group" aria-label="Æfingaskrár">'+d.items.map(([g,n],i)=>btn('labFile'+i,'<span class="bigicon" aria-hidden="true">'+g+'</span> <span>'+n+'</span>'+(x.clip===i?' <small>Klippt</small>':''),false,'aria-pressed="'+(x.selected===i)+'"')).join('')+'</div><div class="actions foot">'+(x.level===0?btn('labRename','✎ Endurnefna'):btn('labCut','✂ Klippa'))+'</div>';
   }else{
    html+='<p class="mock-file">'+(x.level===2&&x.folder===d.folder?'🏮 viti.png · upprunalega skráin':'Mappan er tóm.')+'</p>'+btn('labPaste','▣ Líma');
   }
  }
 }
 html+='<p id="labMessage" class="demo-msg" role="status">'+esc(x.msg)+'</p><div class="actions">'+btn('labLevels','▤ Velja aukaæfingu')+btn('dialogClose','Loka')+'</div><p class="small muted">'+(x.level===0?'Flýtilykill: F2. ':'Flýtilyklar: Ctrl+X og Ctrl+V. ')+'Allar skrár eru tilbúnar í leiknum. Ekkert er lesið úr tækinu eða vistað í skrár þess.</p>';
 modal(html);bound('labLevels',()=>workshop());
 if(!x.done&&x.phase==='files'){
  const folder=(n,id)=>{x.folder=n;x.selected=-1;x.msg='';labDraw(id)};
  workshopFolders.forEach(([,n],i)=>bound('labFolder'+i,()=>folder(n,'labFolder'+i)));
  bound('labDownloads',()=>folder('Niðurhal','labDownloads'));
  d.items.forEach((_,i)=>bound('labFile'+i,()=>choose(i)));
  bound('labRename',rename);bound('labCut',cut);bound('labPaste',paste);
 }else if(x.phase==='rename'&&!x.done){
  get('labRenameForm').onsubmit=e=>{e.preventDefault();if(labNameOK(get('labName').value,d))done();else{warn('Notaðu heitið kort. Endingunni .png er haldið.');get('labName').focus()}};
 }else if(x.phase==='collision'&&!x.done){
  bound('labReplace',()=>warn('Skipta út myndi fjarlægja eldri útgáfuna hér. Veldu leið sem geymir báðar.'));
  bound('labKeep',done);
 }
 bound('labBack',()=>{x.phase='files';x.msg='';labDraw(x.level===0?'labRename':'labPaste')});
 x.actions={cut,paste,rename};
 if(focus){const e=get(focus);if(focus===labelId)e.tabIndex=-1;e?.focus();if(focus==='labName')e?.select?.()}
}
dialog.addEventListener('close',()=>{lab=null});
dialog.addEventListener('keydown',e=>{
 if(!lab||lab.done||lab.phase!=='files')return;
 const k=e.key.toLowerCase();
 if(lab.level===0&&k==='f2'){e.preventDefault();lab.actions.rename()}
 else if((e.ctrlKey||e.metaKey)&&lab.level>0&&(k==='x'||k==='v')){e.preventDefault();if(k==='x')lab.actions.cut();else lab.actions.paste()}
});
