'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'dist/index.html'),'utf8');
const app=html.split('<script>')[2].split('</script>')[0];
const local=new Map();
const rootData={};
const all={};
const el=id=>all[id]??=new E(id);
class E{
 constructor(id){this.id=id;this.value=0;this.dataset={};this.attrs={};this.classList={add(){},remove(){},toggle(){}};this.listeners={};this.open=false;this.scrollTop=0}
 set innerHTML(x){this.h=x;if(this.id==='root'||this.id==='dialog'){const set=this.id==='root'?'live':'modal';rootData[set]={};for(const m of x.matchAll(/<(?:a|button|div|form|input|output|h2|p|span)\b[^>]*\bid="([^"]+)"[^>]*>/g)){const tag=m[0],i=m[1];rootData[set][i]=new E(i);rootData[set][i].disabled=/(?:\s)disabled(?:[\s=>])/.test(tag);for(const p of tag.matchAll(/data-([\w-]+)="([^"]*)"/g))rootData[set][i].dataset[p[1].replace(/-([a-z])/g,(_,l)=>l.toUpperCase())]=p[2];}}}
 get innerHTML(){return this.h||''}
 addEventListener(t,f,opt){(this.listeners[t]??=[]).push(f);if(opt?.once)(this.once??=new Set()).add(f)}
 click(){if(!this.disabled)for(const x of this.listeners.click||[])x({target:this})}
 focus(){} scrollIntoView(){} setAttribute(k,v){this.attrs[k]=v}
 querySelector(q){return q==='h1,h2'?el('head'):null}
 querySelectorAll(q){const m=q.match(/^\[data-([\w-]+)\]$/);return m?Object.values(rootData.live||{}).filter(e=>m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase()) in e.dataset):[]}
 showModal(){this.open=true}close(){this.open=false;for(const f of this.listeners.close||[]){if(this.once?.delete(f))this.listeners.close=this.listeners.close.filter(g=>g!==f);f()}}
}
const document={querySelector:q=>el(q.slice(1)),getElementById:id=>rootData.modal?.[id]||rootData.live?.[id]||el(id),addEventListener(){},body:el('body'),documentElement:el('html')};
const sb={document,window:{scrollTo(){}},localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},clearInterval(){},clearTimeout(){},setTimeout(){return 1},assert,console};
const test = function(){
const click=id=>{const e=rootData.live[id];assert(e,'missing '+id);e.click()};
let steps=0;
const perform=g=>{
 const r=save.current,s=r.state;
 if(g==='dock'){
  const d=dockData(r);
  for(const [i,e] of d.rec.entries()){
   assert.equal(d.cards[e.tab][e.idx],e,'unique target');
   click('tab'+e.tab);
   if(i===0){const w=(e.idx+1)%d.cards[e.tab].length;click('dockCard'+w);click('collect');assert(r.bad);click('dockBack')}
   click('dockCard'+e.idx);click('collect');
  }
  if(s.returning)click('dockReturn');
 }else if(g==='files'){
  const d=fileData(r);
  click('folder'+((d.folder+1)%d.count));
  if(r.l)click('sub'+d.sub);
  const f=d.cells[(d.folder+1)%d.count][d.sub][0];
  click('pick'+f.uid);click('download');assert(r.bad);click('previewBack');click('parentList');if(r.l)click('parentFolder');
  click('folder'+d.folder);if(r.l)click('sub'+d.sub);
  click('pick'+d.wanted.uid);click('download');click('downloads');
  const wrong=d.tray.find(x=>x.when!=='Nýtt');click('tray'+wrong.uid);click('attach');assert(r.bad);click('trayBack');
  if(r.l)click('filter');
  click('tray'+d.wanted.uid);click('attach');if(r.l===2){click('box'+((d.box+1)%3));assert(r.bad);click('box'+d.box)}
 }else if(g==='art'){
  const d=artData(r);click('artCheck');assert(r.bad);
  if(d.repair){click('glitch');click('artCheck');assert(r.bad);click('undo');if(r.l===2)click('undo')}
  else for(let i=0;i<d.n;i++){click('art'+d.target[i]);click('slot'+i);click('sz'+d.targetSizes[i])}
  click('artCheck');
 }else if(g==='media'){
  const d=mediaData(r);
  assert.equal(new Set(d.targets.map(x=>x.idx)).size,d.targets.length);
  for(const p of d.targets){
   assert.equal(d.frames[p.idx],p);
   assert(d.frames.every((f,j)=>j===p.idx||f.g!==p.g||f.b!==p.b));
   get('seek').oninput({target:{value:p.idx-1}});click('capture');assert(r.bad);get('seek').oninput({target:{value:p.idx}});click('capture');
  }
 }else if(g==='safe'){
  const d=safeData(r);
  if(d.kind==='source'){click('source'+((d.correct+1)%3));assert(!s.verified);click('source'+d.correct);assert(s.verified)}
  click('answer'+d.answer);click('safeNext');
 }else if(g==='copy'){
  const d=copyData(r);click('copyCheck');assert(r.bad);
  for(const [i,x] of d.targets.entries()){click('copySlot'+i);click('copyItem'+x);click('copyTake');click('paste')}
  click('copyCheck');
 }
 steps++;
};
for(let c=0;c<6;c++)for(let l=0;l<3;l++)for(let m=0;m<3;m++){
 startMission(c,l,m);
 assert.equal(save.view,'play');
 const r=save.current;let n=0;while(!r.finished&&n++<8)perform(scenario(r));
 assert.equal(save.view,'success','not finished '+[c,l,m]);
 assert(save.marks[mkey(c,l,m)]);
}
assert.equal(Object.keys(save.marks).length,54);
assert.equal(badgeCount(),6);
assert(!beaconLit());
save=fresh();go('map');click('repair');
assert(dialog.innerHTML.includes('0 / 6 varahlutir'));assert(!rootData.modal.beaconSwitch);
rootData.modal.part1.click();assert.equal(save.view,'levels');assert.equal(save.last,1);
const oldMarks={[mkey(0,0,0)]:true,[mkey(0,1,1)]:true,[mkey(0,2,2)]:true};
save={...fresh(),marks:oldMarks};assert.equal(badgeCount(),0);
for(let c=0;c<6;c++)for(let m=0;m<3;m++)save.marks[mkey(c,c%3,m)]=true;
go('map');click('repair');
assert(dialog.innerHTML.includes('6 / 6 varahlutir'));assert(!beaconLit());
rootData.modal.part2.click();assert(dialog.innerHTML.includes('Ljósalinsa'));
rootData.modal.beaconBack.click();rootData.modal.beaconSwitch.click();
assert(beaconLit());assert(JSON.parse(localStorage.getItem(key)).lit);assert(dialog.innerHTML.includes('beacon-new'));
rootData.modal.finaleMap.click();assert.equal(save.view,'map');
click('repair');rootData.modal.beaconSwitch.click();assert(!dialog.innerHTML.includes('beacon-new'));dialog.close();
assert.equal(new Set(parts.map(([art])=>art)).size,6);
console.log('PASS: mixed-level story rewards, missing-part routing, finale, persistence and no repeat animation');
save=fresh();startMission(0,1,0);
save.current.state.tab=2;showLevels(1);rootData.live['fake']=null;
const old=save.current;save.drafts['0-1']=old;
startMission(1,0,0);startMission(0,1,0);
assert.equal(save.current.state.tab,2);
assert.equal(JSON.parse(localStorage.getItem(key)).current.state.tab,2);
save=fresh();
showLevels(0);
assert(root.innerHTML.includes('Veldu stig'));
save.level=0;go('missions');
assert(root.innerHTML.includes('Verkefni 3'));
startMission(0,0,0);
save.current.state.tab=1;
startMission(0,0,1);
save.current.state.scroll=138;
startMission(0,0,0);
assert.equal(save.current.state.tab,1);
startMission(0,0,1);
assert.equal(save.current.state.scroll,138);
save.marks[mkey(0,0,2)]=true;
go('missions');
assert(root.innerHTML.includes('Klárað · spila aftur'));
startMission(0,0,2);
assert.equal(save.current.m,2);
assert.equal(save.current.finished,false);
startMission(2,1,0);
const a=save.current.state;
click('art0');click('slot0');click('sz2');
click('moveToken');assert.equal(a.from,0);click('slot0');assert.equal(a.from,-1);assert.equal(a.sizes[0],2);
click('moveToken');click('cancelMove');assert.equal(a.from,-1);
click('moveToken');click('slot1');assert.equal(a.slots[0],null);assert.equal(a.slots[1],0);assert.equal(a.sizes[1],2);
click('undo');assert.equal(a.slots[0],0);assert.equal(a.sizes[0],2);
startMission(0,0,2);
console.log('PASS: button-based image move, preserve size, cancel and undo');
const pristine=JSON.stringify(save);
assert.equal(tutorialStation({c:5,l:0,step:2}),1);
assert.equal(tutorialStation({c:5,l:0,step:1}),5);
const dc=id=>{assert(rootData.modal[id],id);rootData.modal[id].click()};
let demoCount=0;
for(let c=0;c<6;c++){
 tutorial(c);
 assert(dialog.open);
 for(const spec of tutorialSteps[c]){
  assert(get('demoNext').disabled);
  if(spec.kind==='choice'){
    dc('demoOpt'+((spec.ok+1)%spec.options.length));
    assert(get('demoNext').disabled);
    dc('demoOpt'+spec.ok);
  }else if(spec.kind==='place'){
    dc('demoSlot');assert(get('demoNext').disabled);
    dc('demoFish');dc('demoSlot');
    assert(get('demoSlot').textContent.includes('Mynd í reit'));
  }else if(spec.kind==='scroll')dc('demoStar');
  else if(spec.kind==='range'){
    dc('demoCapture');assert(get('demoNext').disabled);
    get('demoSeek').value=3;get('demoSeek').oninput();
    assert.equal(get('demoFrame').textContent,'⭐');
    dc('demoCapture');
  }
  assert(!get('demoNext').disabled);
  dc('demoNext');
  demoCount++;
 }
 assert(dialog.innerHTML.includes('Sýnidæmi lokið'));
 dc('dialogClose');assert(!dialog.open);assert.equal(tutorialActive,null);
}
assert.equal(demoCount,17);
assert.equal(JSON.stringify(save),pristine);
// Language switches repaint presentation but keep mission state and marks unchanged.
const beforeLanguage=JSON.stringify(save);
const oldView=save.view;
chooseLanguage('en');
assert.equal(document.documentElement.attrs.lang,'en');
assert.equal(get('language-en').attrs['aria-pressed'],'true');
assert.equal(tr('✓ Mynd valin. Veldu reit.'),'✓ Picture selected. Choose a slot.');
assert.equal(tr('kort.png'),'kort.png');
assert.equal(tr('Verkefni 1, núverandi'),'Mission 1, current');
chooseLanguage('pl');
assert.equal(localStorage.getItem(languageStorage),'pl');
assert.equal(document.documentElement.attrs.lang,'pl');
assert.equal(tr('Hengdu réttu skrána við'),'Dołącz właściwy plik');
const text={nodeType:3,nodeValue:'✓ Prófaðu aftur. Skoðaðu fyrirmyndina og fyrirmælin.'};
localize({childNodes:[text]});assert.equal(text.nodeValue,'✓ Spróbuj ponownie. Spójrz na wzór i instrukcje.');
assert.equal(tr('Notaðu heitið kort. Endingunni .png er haldið.'),'Użyj nazwy kort. Rozszerzenie .png pozostaje bez zmian.');
assert.equal(JSON.stringify(save),beforeLanguage);assert.equal(save.view,oldView);
chooseLanguage('invalid');assert.equal(language,'pl');
chooseLanguage('is');assert.equal(tr('Verkefni 1'),'Verkefni 1');
console.log('PASS: switching all three languages, local persistence, unchanged progress and filenames');
const untouched=JSON.stringify(save);
workshop();
assert(dialog.innerHTML.includes('Skráaverkstæðið'));
dc('labLevel0');
dc('labFile0');dc('labRename');assert.equal(lab.phase,'files');
dc('labFile1');dc('labRename');assert.equal(lab.phase,'rename');
get('labName').value='private example name';
get('labRenameForm').onsubmit({preventDefault(){}});assert(!lab.done);
get('labName').value=' Kort.PNG ';
get('labRenameForm').onsubmit({preventDefault(){}});assert(lab.done);assert(dialog.innerHTML.includes('kort.png'));
dc('labLevels');dc('labLevel1');
dc('labFile3');dc('labCut');assert.equal(lab.clip,-1);
dc('labFile0');dc('labCut');dc('labFolder1');dc('labPaste');assert(!lab.done);
dc('labFolder0');dc('labPaste');assert(lab.done);
dc('labLevels');dc('labLevel2');
dc('labFile1');dc('labCut');dc('labFolder0');dc('labPaste');
assert.equal(lab.phase,'collision');dc('labReplace');assert(!lab.done);
dc('labBack');assert.equal(lab.phase,'files');dc('labPaste');dc('labKeep');
assert(lab.done);assert(dialog.innerHTML.includes('viti-2.png'));assert(dialog.innerHTML.includes('Upprunalega viti.png'));
dc('dialogClose');assert.equal(lab,null);
assert.equal(JSON.stringify(save),untouched);
console.log('PASS: 3 file workshops with wrong selection, wrong folder, collision, cancel and no save mutation');
console.log('PASS: all 17 tutorial steps, wrong choices, and no changes to save data');
console.log('PASS: 54 missions / '+steps+' scenes, correct and wrong paths, badges, individual drafts and mission replay');
};
vm.runInNewContext(app+'\n('+test.toString()+')();',{...sb,rootData});
