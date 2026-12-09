/* Original offline pixel/vector art for Stafræna eyjan. All coordinates on a 128px grid. */
(function (root) {
  'use strict';
  const N='#102333', L='#efffff', C='#68e5e8', G='#73eda9', Y='#ffca67', V='#bdb8ff', P='#ff89b3', B='#4d6278', A='#2b4760';
  const box=(x,y,w,h,f,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>';
  const poly=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
  const circ=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
  const line=(d,c=L,w=4)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const shadow=(f='#112638')=>'<ellipse cx="64" cy="109" rx="49" ry="9" fill="'+f+'" opacity=".82"/>';
  const spark=(x,y,c=Y)=>poly('M'+x+' '+(y-10)+'l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',c);
  const card=(face,low)=>poly('M14 78 64 52 114 78v17l-50 24-50-24z',N)+poly('M19 80 64 57 109 80l-45 23z',face)+poly('M19 84 63 107v8L19 94z',low)+poly('M65 107 109 85v9l-44 21z',A);
  const bolt=(x,y)=>circ(x,y,3,N)+circ(x-1,y-1,1,L);
  const wheel=(x,y)=>circ(x,y,13,N)+circ(x,y,9,B)+circ(x,y,5,N)+line('M'+(x-3)+' '+y+'h6m-3-3v6',C,2);
  const rover=(body,top,screen)=>shadow()+wheel(36,95)+wheel(93,95)+box(24,65,81,31,N,10)+box(29,69,71,18,body,6)+poly('M37 68l8-25h34l15 25z',N)+poly('M43 66l6-19h28l11 19z',top)+box(50,49,25,12,screen,4)+box(54,52,11,3,L,1)+box(33,72,9,7,L,2)+box(88,73,7,7,Y,2)+box(53,76,23,6,N,2)+line('M76 43V28l9-7',N,5)+circ(85,21,5,top)+spark(103,35,top);
  const token=(f,g)=>shadow()+box(18,19,92,84,N,18)+box(24,25,80,72,f,15)+box(30,31,68,59,A,12)+g+bolt(26,93)+bolt(102,93);
  const d={
    partCell:token(Y,box(46,40,37,42,L,5)+box(57,35,16,7,L,2)+poly('M67 45 54 62h10l-3 15 13-19H64z',N)),
    partKey:token(G,circ(52,54,13,Y)+circ(52,53,5,A)+poly('M60 57 84 75l-5 6-6-5-6 4-5-4 4-5-12-9z',Y)),
    partLens:token(V,circ(64,60,23,N)+circ(64,60,19,C)+circ(64,60,13,'#087486')+line('M51 65q3-16 14-16',L,4)),
    partSignal:token(C,line('M65 48v28m-11 0h22',L,4)+circ(65,45,4,Y)+line('M53 42q-6 7 0 13m24-13q6 7 0 13m-29-18q-10 14 0 24m34-24q10 14 0 24',C,3)),
    partShield:token(P,poly('M64 39l18 8v16q-3 11-18 20-15-9-18-20V47z',L)+line('M54 59l7 7 12-13',N,4)),
    partSwitch:token('#ff9f73',box(42,48,44,28,'#111f30',12)+box(45,51,38,22,G,10)+circ(72,62,8,L)+spark(52,40,Y)),

    kilja:shadow()+box(49,85,31,17,N,6)+box(43,98,13,9,C,3)+box(73,98,13,9,C,3)+line('M29 65 16 70v15m83-20 14 5v15',N,8)+circ(16,88,7,V)+circ(113,88,7,V)+box(23,37,82,54,N,15)+box(28,41,72,45,'#509add',12)+box(36,45,57,32,N,10)+box(43,55,10,9,C,3)+box(76,55,10,9,C,3)+line('M57 67q7 7 14 0',G,3)+box(50,79,28,4,L,2)+line('M65 37V24l-10-7',N,6)+circ(55,17,7,Y)+circ(53,15,2,L)+spark(99,27,C),
    rover:rover('#3b99d9',C,'#146174'),
    roverAlt:rover('#f18b6d',Y,'#85424e'),
    dock:shadow()+card('#388ea8','#285a72')+poly('M25 73 66 52l31 15-42 21z','#d5a06a')+poly('M29 79 57 93l-9 5-27-15z',C)+line('M35 69l31 15m-24-20 31 15m-24-19 31 15m-24-20 31 15','#734d43',2.5)+box(45,45,9,26,N,2)+box(50,47,5,18,Y,2)+box(88,53,9,27,N,2)+box(93,55,5,18,Y,2)+poly('M57 78l24-12 22 5-6 10-23 11z',N)+poly('M62 77l20-8 16 4-4 5-20 9z',L)+poly('M70 80l16-8 5 3-15 8z','#419bd3')+box(62,22,5,34,N,2)+poly('M66 23l19 4-19 9z',P)+line('M28 95l11 5m58-9 7-3',C,3),
    studio:shadow()+card('#636aaf','#444b83')+poly('M34 43l49-17 15 12v49L51 106 34 97z',N)+poly('M39 48l13 9v44l-13-7z','#895fbd')+poly('M55 56l38-15v43l-38 15z',V)+poly('M36 43l47-15 11 10-47 17z','#d5b0ff')+poly('M61 63l24-9v22l-24 9z',N)+poly('M65 66l16-6v13l-16 6z','#5ce2e5')+poly('M65 77l5-8 3 4 3-7 5 7-16 6z','#3663a5')+circ(75,64,2,Y)+poly('M70 85l10-4v9l-10 4z',N)+spark(106,32,P)+spark(27,46,V),
    library:shadow()+card('#629591','#3b6666')+poly('M25 51l39-20 40 20v40l-39 20-40-20z',N)+poly('M30 55l32 17v31L30 87z','#46b399')+poly('M66 72l33-17v32l-33 17z','#30816f')+poly('M20 49l43-23 45 23-44 24z',N)+poly('M26 48l37-18 39 19-38 19z',G)+poly('M31 50l14-7 20 2 16-2 15 7-32 15z',L)+line('M45 46l19 13 17-13',A,3)+poly('M45 75l12 6v15l-12-6z',N)+poly('M78 74l13-6v13l-13 7z',N)+poly('M81 76l7-4v7l-7 3z',Y)+spark(109,41,G),
    media:shadow()+card('#6273ac','#434d85')+poly('M49 51h31l9 40-24 12-25-12z',N)+poly('M54 55h21l8 34-18 9-19-9z',V)+line('M58 62h13m-15 10h17m-19 10h21','#5553a7',3)+box(57,43,16,13,N,2)+circ(66,35,24,N)+circ(66,35,19,'#768aff')+line('M52 43q25-1 26-21',L,3)+line('M66 35l18-15',N,4)+circ(86,18,5,Y)+poly('M63 82l12 5-12 5z',N)+spark(101,30,V)+spark(26,67,C),
    comms:shadow()+card('#6c7fa2','#3e5579')+poly('M27 61l39-19 34 16v36l-36 18-37-18z',N)+poly('M32 65l31 15v26L32 91z','#6c9bd0')+poly('M67 79l28-15v27l-28 14z','#375473')+poly('M32 62l34-15 28 13-30 16z','#9dc9dc')+box(60,30,7,27,N,2)+circ(64,27,6,Y)+line('M51 32q-5-7 0-14m25 14q5-7 0-14',C,3.5)+line('M44 37q-10-12 0-24m40 24q10-12 0-24',C,3.5)+poly('M37 71l21 10v14L37 85z',N)+poly('M41 76l13 7v8l-13-7z',G)+line('M43 79l4 5 5 1','#24685b',1.5)+bolt(75,89)+bolt(84,85),
    workshop:shadow()+card('#a4744d','#74513f')+poly('M25 56l39-23 40 23v35l-39 21-40-21z',N)+poly('M31 59l32 17v31L31 88z','#eaa264')+poly('M67 75l31-17v30l-31 17z','#9f574e')+poly('M20 53l43-23 46 23-44 23z',N)+poly('M26 52l37-18 40 19-38 19z',Y)+line('M43 51l19 8 20-9',N,5)+line('M61 59l6-12',N,5)+poly('M37 67l22 11v19L37 86z',N)+line('M41 74l14 7m-14 0 14 7','#98b4c6',2)+bolt(87,82)+spark(104,32,Y),
    vault:shadow()+card('#526c8c','#334560')+poly('M27 53l39-22 37 20v40l-37 18-39-18z',N)+poly('M32 56l32 18v29L32 87z','#5e86a5')+poly('M67 74l31-18v32l-31 15z','#376077')+poly('M32 53l34-17 32 16-32 18z','#98bcce')+poly('M40 62l19 11v22L40 85z',N)+poly('M44 69l11 7v12l-11-6z',C)+circ(78,82,10,N)+circ(78,82,6,Y)+box(76,80,4,5,N,1)+spark(104,34,C),
    badge:shadow()+poly('M30 81l-4 36 19-9 14 12 6-36zM63 84l6 36 14-12 19 9-4-36z',N)+poly('M33 87l-3 23 14-6 12 9 5-26zM67 87l5 26 12-9 14 6-3-23z','#fb9469')+poly('M64 13l13 7 17 1 5 15 12 10-5 15 1 15-15 7-10 12-16-3-15 4-11-12-16-5 1-17-6-14 11-11 5-16 17-1z',N)+circ(65,54,34,Y)+circ(65,54,27,'#d48a54')+circ(65,54,23,'#ffd67a')+poly('M64 32l6 15 16 1-12 11 4 16-14-9-14 9 4-16-12-11 16-1z',N)+spark(106,25,G),
    beacon:shadow()+card('#4e777d','#38585c')+poly('M49 60h31l9 32-24 12-25-12z',N)+poly('M54 63h21l8 26-18 9-19-9z','#8eb9ce')+box(47,43,35,22,N,6)+box(52,46,25,14,Y,4)+circ(65,36,17,N)+circ(65,36,13,G)+circ(61,31,4,L)+line('M39 36H28m63 0h10M47 18l-7-7m43 7 7-7M65 12V5',Y,4)+spark(106,61,C),
    island:shadow()+poly('M7 75l17-25 28-7 11-17 24 5 9 15 23 9 4 16-13 24-34 18-33-4-30-15z',N)+poly('M13 73l16-19 27-8 11-16 16 5 10 15 23 8 2 11-15 17-28 11-27-2-29-10z','#508d78')+poly('M28 69l19-10 17 2 13-11 16 5 12 12-13 12-21 8-20-5-18 1z','#85bd7f')+poly('M17 86l25 10 33 5 26-9-27 16-29-4-26-11z','#376680')+line('M30 78l16-6 12 4 18-8 19 1',Y,4)+circ(30,78,4,N)+circ(57,76,4,N)+circ(77,68,4,N)+circ(95,69,4,N)+poly('M57 46l10-19 11 21z',N)+poly('M62 43l6-12 5 12z',L)+spark(100,36,C)+line('M16 108l12 4m75-5 13-7',C,3)
  };
  const names=Object.freeze({partCell:'Rafhlaða',partKey:'Aðgangslykill',partLens:'Ljósalinsa',partSignal:'Sendiloftnet',partShield:'Öryggiseining',partSwitch:'Startrofi',kilja:'Kilja',rover:'Könnunarvagn',roverAlt:'Viðgerðarvagn',dock:'Bryggjan',studio:'Myndasmiðjan',library:'Skjalasafnið',media:'Miðlunarturninn',comms:'Samskiptastöðin',workshop:'Verkstæðið',vault:'Öryggishólfið',badge:'Merki',beacon:'Viti',island:'Stafræna eyjan'});
  function svg(key) {
    const inner=Object.hasOwn(d,key) ? d[key] : d.kilja;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" aria-hidden="true" focusable="false">'+inner+'</svg>';
  }
  const url=(key)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(key));
  root.ISLAND_SPRITES=Object.freeze({svg,url,names,keys:Object.freeze(Object.keys(d))});
})(globalThis);

