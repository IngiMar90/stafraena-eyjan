'use strict';
const parts=[
 ['partCell','Rafhlaða','Hafnarteymið fann nýja rafhlöðu. Nú er hægt að koma straumi á vitann.'],
 ['partKey','Aðgangslykill','Skjalageymslan fann lykilinn. Nú kemst Kilja inn í stjórnstöðina.'],
 ['partLens','Ljósalinsa','Myndasmiðjan slípaði linsuna. Hún beinir ljósinu út á sjó.'],
 ['partSignal','Sendiloftnet','Miðlaturninn stillti loftnetið. Merki vitans nær nú lengra.'],
 ['partShield','Öryggiseining','Sendistöðin staðfesti að búnaðurinn væri öruggur.'],
 ['partSwitch','Startrofi','Viðgerðarskýrslan er komin. Rofinn er tilbúinn.']
];
const beaconLit=()=>badgeCount()===parts.length&&save.lit===true;
function beaconPanel(){
 const ready=badgeCount()===parts.length,lit=beaconLit();
 const cards=parts.map(([art,name],i)=>{
  const found=chapterDone(i);
  return '<button type="button" class="part-card '+(found?'part-found':'part-missing')+'" id="part'+i+'">'+sprite(found?art:chapters[i].key)+'<strong>'+name+'</strong><span>'+(found?'✓ Fundið':'○ Vantar')+'</span><span class="visually-hidden">'+(found?'Skoða hlut':'Velja stöðina '+chapters[i].name)+'</span></button>'
 }).join('');
 modal('<h2>🔧 Viðgerð vitans</h2><p><strong>'+badgeCount()+' / '+parts.length+' varahlutir</strong></p><p class="narrative">Til að finna varahlut klárarðu þrjú verkefni á einhverju stigi stöðvarinnar. Þú mátt velja ólík stig á ólíkum stöðvum.</p><div class="part-grid">'+cards+'</div><div class="actions">'+(ready?btn('beaconSwitch',lit?'🏮 Sjá vitann':'💡 Kveikja á vitanum'):'')+btn('dialogClose','Loka')+'</div>');
 parts.forEach(([art,name,description],i)=>bound('part'+i,()=>{
  if(!chapterDone(i)){dialog.close();showLevels(i);return}
  modal('<h2>'+name+'</h2><div class="part-detail">'+sprite(art)+'<p>'+description+'</p></div>'+btn('beaconBack','Til baka í viðgerð'));
  get('beaconBack').focus();
  bound('beaconBack',()=>{beaconPanel();get('part'+i).focus()});
 }));
 bound('beaconSwitch',()=>{
  if(badgeCount()!==parts.length)return;
  const first=!beaconLit();
  save.lit=true;persist();beaconFinale(first);
 });
 get(ready?'beaconSwitch':'part0')?.focus();
}
function beaconFinale(first){
 modal('<h2>Vitinn lýsir!</h2><div class="beacon-finale'+(first?' beacon-new':'')+'">'+sprite('beacon')+sprite('kilja','🤖')+'</div><p class="narrative">Ljósgeislinn nær út yfir höfnina. Bátarnir sjá aftur leiðina heim.</p><p><strong>✓ Viðgerð lokið</strong></p><p>Þú getur skoðað stöðvarnar aftur eða prófað erfiðara stig.</p>'+btn('finaleMap','🗺 Aftur á kortið'));
 bound('finaleMap',()=>dialog.close());
 dialog.addEventListener('close',()=>go('map'),{once:true});
 get('finaleMap').focus();
 if(first){ring();announce('Vitinn lýsir. Viðgerð lokið.')}
}
