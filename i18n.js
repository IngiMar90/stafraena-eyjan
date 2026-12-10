'use strict';
const translationRows=/*TRANSLATIONS*/[];
const localeHints={is:'is-IS',en:'en-GB',pl:'pl-PL'};
const languageStorage='stafraena-eyjan-language';
let language='is';
try{const stored=localStorage.getItem(languageStorage);if(Object.hasOwn(localeHints,stored))language=stored}catch{}
const translationTable=new Map(translationRows.map(([is,en,pl])=>[is,{en,pl}]));
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const translationPattern=translationRows.length?new RegExp('(?<![\\p{L}\\p{N}_])(?:'+[...translationTable.keys()].sort((a,b)=>b.length-a.length).map(escapeRegex).join('|')+')(?![\\p{L}\\p{N}_]|\\.[\\p{L}\\p{N}])','gu'):null;
function tr(value,lang=language){
 return typeof value!=='string'||lang==='is'||!translationPattern?value:value.replace(translationPattern,s=>translationTable.get(s)[lang]??s);
}
function localize(el){
 if(language==='is'||!el?.childNodes)return;
 for(const attr of ['aria-label','aria-valuetext','title','placeholder']){
  if(el.hasAttribute?.(attr))el.setAttribute(attr,tr(el.getAttribute(attr)));
 }
 for(const n of el.childNodes){
  if(n.nodeType===3)n.nodeValue=tr(n.nodeValue);
  else if(n.nodeType===1&&!['SCRIPT','STYLE','SVG'].includes(n.tagName))localize(n);
 }
}
function drawLanguage(){
 document.documentElement.setAttribute('lang',language);
 document.title=tr('Stafræna eyjan');
 const nav=document.getElementById('languages');
 if(nav)nav.setAttribute('aria-label',tr('Tungumál'));
 for(const [id,label,caption] of [
  ['home','🏝 Stafræna eyjan',null],['pause','⏸ Pása','Taka pásu'],
  ['full',document.fullscreenElement?'⛶ Hætta í heilskjá':'⛶ Heilskjár',document.fullscreenElement?'Hætta í heilskjá':'Heilskjár'],
  ['settings','⚙ Stillingar',null]]){
  const el=document.getElementById(id);if(!el)continue;
  el.textContent=tr(label);if(caption)el.setAttribute('aria-label',tr(caption));
 }
 dialog.setAttribute('aria-label',tr('Stillingar og upplýsingar'));
 for(const code of Object.keys(localeHints))get('language-'+code)?.setAttribute('aria-pressed',String(code===language));
}
function chooseLanguage(code){
 if(!Object.hasOwn(localeHints,code)||code===language)return;
 haltMedia();clearTimeout(advanceTimer);stopAudio();language=code;
 try{localStorage.setItem(languageStorage,code)}catch{}
 announce('');drawLanguage();paint(false);
}
function activeVoice(){
 return window.speechSynthesis?.getVoices().find(v=>v.localService===true&&v.lang.toLowerCase().split(/[-_]/)[0]===language);
}
