/* Sreken: historia, bossowie i ich ataki, techniki, ulepszenia. Tu się dopisuje treść, silnik jest w gra.js. */
/* ================= pozy: h biodra, l/r stopy, sp pochył, tw skręt, a/e lewa ręka, b/er prawa, dir kierunek broni ================= */
const ST={h:.845,lx:.26,ly:0,rx:-.28,ry:0,sp:-.1,tw:-.5,hd:.02,hy:-.55,al:.9,ax:.15,el:1.7,ar:.45,bx:.18,er:1.95,yw:-.28,rz:0,dir:1.6},KEYS=Object.keys(ST),po=o=>({...ST,...o});
const STY={haru:{h:.82,sp:-.14,al:.85,el:1.6,ar:.35,er:1.75,lx:.28,rx:-.3},boro:{h:.83,lx:.32,rx:-.32,sp:-.02,al:.4,ax:.45,el:1.2,ar:-.35,bx:.25,er:2.5,dir:2.5,tw:-.35},suzu:{h:.86,sp:.02,tw:-.55,al:1.15,ax:.35,el:1.2,ar:.3,bx:.5,er:1.5,dir:1.3,lx:.16,rx:-.2},kuroki:{h:.86,sp:-.16,tw:-.4,al:.25,ax:.2,el:.5,ar:.1,bx:.25,er:.7,dir:.5,lx:.2,rx:-.24,hd:.12},shiden:{h:.82,sp:-.12,tw:-.75,al:.9,ax:-.1,el:.9,ar:.7,bx:-.1,er:.7,dir:.55,lx:.34,rx:-.34},hibana:{h:.82,sp:-.1,tw:-.4,al:.95,ax:.35,el:1.7,ar:.6,bx:.4,er:1.95,lx:.32,rx:-.32},genzo:{h:.88,sp:.0,tw:-.7,al:.85,ax:.05,el:.75,ar:.1,bx:.25,er:.35,lx:.12,rx:-.14}};
const PZ={
 kuc:po({h:.47,lx:.32,rx:-.26,sp:-.5,al:1.1,el:1.9,ar:.8,er:2.1,hd:.38}),blok:po({h:.79,sp:-.02,tw:-.2,al:1.25,ax:-.1,el:2.05,ar:1.2,bx:-.1,er:2.1,hd:-.1}),
 par:po({h:.78,lx:.4,rx:-.36,sp:.1,tw:-1.1,al:1.7,ax:.1,el:.5,ar:.2,bx:.5,er:1.4,hd:-.1}),
 s0:po({h:.8,lx:.16,rx:-.42,sp:.42,hd:.34,hy:-.75,tw:.35,al:.1,ax:.5,el:.6,ar:-.3,bx:.5,er:.6}),s1:po({h:.8,lx:.2,rx:-.4,sp:.32,hd:.26,hy:-1.25,tw:-1.05,al:-.2,ax:.5,el:.7,ar:.4,bx:.3,er:.7}),sM:po({h:.7,lx:.2,rx:-.42,sp:-.85,hd:-.35,tw:-.1,al:.8,el:1.2,ar:.7,er:1.3}),
 air:po({rz:1.25,lx:.42,ly:.34,rx:.12,ry:.14,sp:.36,hd:.5,al:2.3,ax:.4,el:.35,ar:1.7,bx:.5,er:.3,tw:0,yw:0}),leci:po({rz:1.45,lx:.5,ly:.4,rx:.34,ry:.3,sp:-.55,hd:-.3,al:1.9,ax:.3,el:.1,ar:1.7,bx:.3,er:.1,tw:0,yw:0}),lezy:po({rz:1.52,lx:.1,ly:.1,rx:-.08,ry:.03,sp:.03,hd:0,al:1.2,ax:.9,el:.3,ar:.5,bx:.9,er:.2,tw:0,yw:0,hy:-.7}),wst:po({h:.46,rz:.15,lx:.3,rx:-.2,sp:-.6,al:.6,el:.6}),
 skok:po({h:.8,lx:.16,ly:.36,rx:-.14,ry:.2,sp:-.22,al:1.7,ax:.5,el:.8,ar:-.5,bx:.5,er:.7}),spad:po({h:.85,lx:.2,ly:.2,rx:-.12,ry:.3,al:1.9,ax:.5,el:.6,ar:1.5,bx:.6,er:.6}),
 slizg:po({h:.34,lx:.62,ly:.04,rx:-.12,ry:.02,sp:.55,tw:.2,al:-.3,ax:.7,el:.4,ar:.9,bx:.5,er:.8,hd:-.5}),odsk:po({h:.72,lx:.5,rx:-.2,sp:.1,al:1.2,el:1.1,ar:.6,er:1.2}),
 zryw:po({h:.68,lx:.55,rx:-.6,sp:-.7,al:-.7,ax:.35,el:.25,ar:-.9,bx:.35,er:.25}),je:po({h:.62,lx:.24,rx:-.2,sp:-.12,tw:-.6,al:1.0,ax:-.2,el:2.35,ar:.95,bx:-.2,er:2.35,hd:-.15}),
 kleczy:po({h:.44,lx:.34,rx:-.12,ry:.0,sp:-.55,hd:-.32,tw:-.3,al:.45,ax:.2,el:.15,ar:.35,bx:.2,er:.15,dir:-1.1}),zmecz:po({h:.68,lx:.34,rx:-.32,sp:-.62,hd:-.1,al:.5,el:.3,ar:.45,er:.35,dir:-1}),
 ryk:po({h:.72,lx:.4,rx:-.4,sp:.38,hd:-.42,tw:-.3,al:.35,ax:1.05,el:.8,ar:.25,bx:1.05,er:.8,dir:.4}),siad:po({h:.24,lx:.5,rx:.42,sp:-.12,tw:-.4,al:.75,ax:.05,el:.8,ar:.7,bx:.05,er:.8,hy:-.7}),
 lad:po({h:.7,lx:.3,rx:-.34,sp:-.34,tw:.5,al:.7,ax:.7,el:1.3,ar:-.75,bx:.5,er:1.5,hd:.25,hy:-.75}),dumny:po({h:.88,lx:.12,rx:-.13,sp:.06,tw:-.5,al:.3,el:.35,ar:2.85,bx:.1,er:.2,hd:-.08,hy:-.8}),
 /* bossowie: zamach i uderzenie */
 wSz:po({h:.78,tw:-1.2,sp:-.1,ar:1.3,bx:.1,er:.25,dir:-.05,al:1.1,el:.9,lx:.36,rx:-.38}),sSz:po({h:.76,tw:.4,sp:-.15,ar:1.45,bx:.05,er:.1,dir:-.05,al:.7,ax:.6,el:.5,lx:.4,rx:-.4}),
 wGo:po({h:.86,lx:.3,rx:-.34,sp:.32,tw:-.2,al:2.5,ax:0,el:.7,ar:2.7,bx:0,er:.5,dir:2.7,hd:-.2}),sGo:po({h:.58,lx:.56,rx:-.52,sp:-.78,tw:.3,al:.7,el:.4,ar:.85,bx:0,er:.2,dir:-.35,hd:.3}),
 wNi:po({h:.54,tw:-1.1,sp:-.5,ar:.6,er:.3,dir:-.12,al:.9,el:.9,lx:.4,rx:-.4}),sNi:po({h:.5,tw:.5,sp:-.45,ar:.75,er:.15,dir:-.12,al:.5,ax:.7,el:.5,lx:.44,rx:-.44}),
 wPc:po({h:.72,lx:.28,rx:-.48,tw:-1.2,sp:-.1,ar:-.9,er:1.9,dir:.05,al:1.35,el:.4}),sPc:po({h:.66,lx:.68,rx:-.6,tw:1.1,sp:-.36,ar:1.52,bx:0,er:.04,dir:0,al:-.6,ax:.4,el:.6}),
 wCi:po({h:.8,lx:.24,rx:-.4,tw:-.9,sp:.1,ar:2.2,er:.7,dir:2.4,al:1,el:.8}),sCi:po({h:.7,lx:.54,rx:-.46,tw:.8,sp:-.4,ar:1,er:.1,dir:-.45,al:-.2,ax:.6,el:.6}),
 wIa:po({h:.62,lx:.46,rx:-.5,sp:-.62,tw:-1.3,ar:.25,bx:-.3,er:1.2,dir:3.35,al:.1,ax:.05,el:1.3,hd:.35}),sIa:po({h:.6,lx:.8,rx:-.72,sp:-.52,tw:1.15,ar:1.5,er:.05,dir:.1,al:-.8,ax:.4,el:.3,hd:.3}),
 taran:po({h:.66,lx:.5,rx:-.5,sp:-.85,tw:.7,al:.9,ax:.2,el:1.9,ar:-.35,bx:.4,er:1,dir:2.9,hd:.4}),wSk:po({h:.5,lx:.3,rx:-.3,sp:-.5,al:-.5,el:.4,ar:-.4,er:.4,dir:2.6}),wGr:po({h:.8,lx:.3,rx:-.28,ly:.0,sp:-.2,al:1.9,ax:.2,el:.4,ar:2.6,bx:.1,er:.6,dir:2.8}),
 wRz:po({h:.8,tw:-1.2,ar:2.1,er:1.3,dir:2.2,al:1.4,el:.3,sp:.1}),sRz:po({h:.74,tw:.9,ar:1.45,er:.05,dir:.1,al:-.3,ax:.5,el:.7,sp:-.3,lx:.45}),
 wDl:po({h:.7,lx:.4,rx:-.4,tw:-.9,sp:-.1,al:.6,el:1.9,ar:.5,er:2,ax:-.1,bx:-.1}),sDl:po({h:.68,lx:.55,rx:-.5,tw:-.1,sp:-.32,al:1.55,ax:-.05,el:.1,ar:1.5,bx:-.05,er:.1}),
 pie:[po({h:.72,lx:.32,rx:-.32,tw:-.5,sp:-.1,al:.95,ax:-.42,el:1.75,ar:.95,bx:-.42,er:1.75}),po({h:.74,lx:.32,rx:-.32,tw:-.5,sp:0,al:1.35,ax:-.4,el:1.6,ar:1.35,bx:-.4,er:1.6}),po({h:.68,lx:.34,rx:-.34,tw:-.4,sp:-.2,al:.6,ax:-.4,el:1.75,ar:.6,bx:-.4,er:1.75}),po({h:.72,lx:.32,rx:-.32,tw:-.75,sp:-.05,al:1.2,ax:-.45,el:1.95,ar:.7,bx:-.35,er:1.6})]};

/* ================= bohater: ciosy. d czas, a okno trafienia, r zasięg, eq ile zabiera równowagi ================= */
const M={
 c1:{d:.25,a:[.04,.1],r:1.4,dmg:7,eq:3,f:'L',z:[[0,.14,po({h:.78,lx:.48,rx:-.42,sp:-.22,tw:-1.15,al:1.56,ax:0,el:.02,ar:.2,er:2.2})]]},
 c2:{d:.25,a:[.045,.1],r:1.45,dmg:7,eq:3,f:'R',z:[[0,.14,po({h:.77,lx:.5,rx:-.38,sp:-.26,tw:.85,ar:1.57,bx:0,er:.02,al:.5,el:2.1,yw:.25,hy:-.35})]]},
 c3:{d:.29,a:[.065,.125],r:1.4,dmg:9,eq:4,f:'r',big:1,z:[[0,.05,po({h:.84,rx:.25,ry:.6,sp:.1,tw:.35})],[.05,.2,po({h:.87,lx:.0,rx:.84,ry:1.05,sp:.45,tw:.5,al:.2,ax:.8,el:.7,ar:-.7,bx:.4,er:.4,yw:.35,hd:-.3})]]},
 c4:{d:.44,a:[.13,.2],r:1.65,dmg:17,eq:9,f:'R',big:2,kon:1,z:[[0,.1,po({h:.68,lx:.2,rx:-.5,sp:.05,tw:-1.35,ar:-1.1,bx:.4,er:1.4,al:1.4,el:.4})],[.1,.32,po({h:.66,lx:.72,rx:-.62,sp:-.42,tw:1.15,ar:1.55,bx:0,er:0,al:-.7,ax:.4,el:.7,yw:.3,hd:.2})]]},
 kop:{d:.4,a:[.07,.16],r:1.55,dmg:13,eq:6,f:'r',big:1,pow:1,z:[[0,.4,po({h:.86,lx:-.05,ly:.5,rx:.9,ry:.75,sp:.3,tw:.5,al:.4,ax:.8,el:.6,ar:-.7,bx:.6,er:.4})]]},
 pion:{d:.6,a:[.03,.6],r:.95,dmg:15,eq:8,f:'r',big:1,pow:1,pion:1,z:[[0,.6,po({h:.88,lx:.02,ly:.02,rx:.0,ry:.5,sp:-.1,al:2.4,ax:.5,ar:2.3,bx:.5,el:.3,er:.3})]]},
 hak:{d:.46,a:[.08,.18],r:1.35,dmg:14,eq:9,f:'R',big:1,hop:5.6,spin:[.1,.36,-1],z:[[0,.06,po({h:.5,lx:.3,sp:-.5,ar:-.4,er:1.6,tw:-.7})],[.06,.4,po({h:.92,lx:.16,rx:-.1,ry:.15,sp:.2,tw:1,ar:2.85,bx:0,er:.25,al:.1,ax:.5,el:1.2,hd:-.35})]]},
 slizg:{d:.36,a:[.05,.28],r:.9,dmg:6,eq:5,f:'l',przez:1,z:[[0,.32,PZ.slizg]]},
 kontra:{d:.42,a:[.07,.16],r:2.2,dmg:24,eq:16,f:'R',big:2,mag:20,z:[[0,.05,PZ.lad],[.05,.3,po({h:.66,lx:.74,rx:-.64,sp:-.45,tw:1.2,ar:1.56,bx:0,er:0,al:-.8,ax:.4,el:.6,yw:.3,hd:.2})]]}};
for(const k in M)M[k].id=k;

/* ================= techniki: pieczęcie składasz strzałkami ================= */
const TECH=[
 {n:'Pięść Fali',el:'Woda',s:['r','u','r'],dmg:95,c:'#4fb8e8',c2:'#f0fbff',tx:'kropla'},
 {n:'Szczęki Skały',el:'Ziemia',s:['d','r','d'],dmg:105,c:'#c98a3c',c2:'#ffe9b8',tx:'glaz'},
 {n:'Tysiąc Piór',el:'Wiatr',s:['l','u','r','l'],dmg:120,c:'#6fdcaa',c2:'#f0fff6',tx:'pioro'},
 {n:'Paszcza Nocy',el:'Cień',s:['u','d','l','r'],dmg:135,c:'#7a78e0',c2:'#e4e2ff',tx:'cien'},
 {n:'Młot Burzy',el:'Piorun',s:['u','u','r','d','d'],dmg:155,c:'#ffd92e',c2:'#fffbe0',tx:'piorun'},
 {n:'Oddech Pieca',el:'Ogień',s:['r','r','d','l','u'],dmg:170,c:'#ff7a2e',c2:'#ffe9a8',tx:'plomien'}];

/* ================= ataki bossów ================= */
/* w zamach, s cios, z zryw, j skok, p pociski, f fala po ziemi, i słupy z ziemi, n znikanie, o odpoczynek (wtedy bij), r ryk, u pojedynek pieczęci */
const BOSS=(()=>{const w=(t,p,o={})=>({k:'w',t,p,...o}),s=(p,o)=>({k:'s',p,d:.3,a:[.05,.14],r:2,dmg:12,l:'m',kb:3,big:1,...o}),z=(o)=>({k:'z',v:13,t:.5,...o}),j=o=>({k:'j',t:.62,r:1.3,dmg:16,...o}),p=o=>({k:'p',n:1,gap:.2,v:9,h:[1.3],dmg:7,tx:'igla',...o}),f=o=>({k:'f',v:7.5,dmg:12,...o}),i=o=>({k:'i',n:1,gap:.3,delay:.7,dmg:14,...o}),n=(t,at)=>({k:'n',t,at}),o=(t,q='zmecz')=>({k:'o',t,p:q});
/* min/max: z jakiej odległości, fz: od której fazy, wg: jak często */
return{
boro:{hp:1950,eq:100,dist:2.2,v:2,myśl:[.75,1.2],slab:0,muz:{bpm:132,b:-5,r:0},cry:['Hrrra!','Zgniotę cię na placek!'],
 a:[{id:'Szeroki zamach',max:3.2,wg:3,k:[w(.7,'wSz',{l:'h'}),s('sSz',{l:'h',r:2.5,dmg:15,spin:-1,go:4,big:2,d:.34,a:[.06,.2]}),o(.95)]},
  {id:'Młot z góry',max:3.4,wg:3,k:[w(.85,'wGo',{l:'x'}),s('sGo',{l:'x',r:2.5,dmg:20,go:5,big:3,ziem:1,a:[.05,.12]}),o(1.25)]},
  {id:'Szarża dzika',min:2.4,wg:3,k:[w(.65,'taran',{l:'l',cof:1.5}),z({p:'taran',v:12.5,t:.75,przez:1,hit:{l:'l',r:.95,dmg:14,big:2,y:.45}}),o(.95)]},
  {id:'Łokieć',max:2.1,wg:2,k:[w(.42,'wPc',{l:'m'}),s('sDl',{l:'m',r:1.7,dmg:9,go:5}),o(.6)]},
  {id:'Góra i dół',fz:1,max:3.2,wg:4,k:[w(.6,'wSz',{l:'h'}),s('sSz',{l:'h',r:2.5,dmg:13,spin:-1,go:3.5,big:2,d:.3,a:[.06,.2]}),w(.42,'wNi',{l:'l'}),s('sNi',{l:'l',r:2.5,dmg:13,spin:-1,go:3.5,big:2,a:[.06,.2]}),o(1.05)]},
  {id:'Trzęsienie',fz:1,wg:3,k:[w(.45,'wSk',{l:'x'}),j({p:'wGr',lp:'sGo',r:1.25,dmg:18,big:3}),f({dirs:2,l:'l'}),o(1.15)]}]},
suzu:{hp:2300,eq:108,dist:3.6,v:3.4,myśl:[.6,1.05],slab:1,muz:{bpm:148,b:0,r:1},cry:['Ding!','Nie nadążasz?'],
 a:[{id:'Igły wysoko',min:2,wg:3,k:[w(.45,'wRz',{l:'h'}),p({n:3,gap:.24,h:[1.28,1.34,1.3],v:10}),o(.6,null)]},
  {id:'Igły nisko',min:2,wg:3,k:[w(.45,'wNi',{l:'l'}),p({n:2,gap:.34,h:[.32],v:9.5}),o(.6,null)]},
  {id:'Taniec wachlarzy',wg:4,k:[z({p:'zryw',v:14,t:.4,stop:1.5}),w(.3,'wCi',{l:'m'}),s('sCi',{r:1.8,dmg:8,go:4}),w(.24,'wPc',{l:'m'}),s('sPc',{r:1.9,dmg:8,go:5}),w(.34,'wSz',{l:'m'}),s('sSz',{r:1.9,dmg:11,spin:-1,go:4,big:2,a:[.05,.18]}),o(1.05)]},
  {id:'Spadający liść',wg:3,k:[w(.34,'wSk',{l:'x'}),j({p:'wGr',lp:'sCi',t:.72,h:3.1,r:1.1,dmg:15,big:2}),o(.95)]},
  {id:'Podmuch',fz:1,min:1.8,wg:3,k:[w(.5,'wSz',{l:'l'}),f({v:8,l:'l',tx:'pioro'}),w(.36,'wSz',{l:'l'}),f({v:8,l:'l',tx:'pioro'}),o(.7)]},
  {id:'Burza igieł',fz:1,min:2,wg:4,k:[w(.5,'wRz',{l:'h'}),p({n:5,gap:.42,h:[1.3,.32,1.3,.32,1.3],v:9.5}),o(.95)]}]},
kuroki:{hp:2600,eq:115,dist:3,v:2.6,myśl:[.6,1],slab:2,muz:{bpm:126,b:-7,r:2},cry:['…','Mgła pamięta twój oddech.'],
 a:[{id:'Zza pleców',wg:4,k:[n(.75,'tyl'),w(.46,'wCi',{l:'m'}),s('sCi',{r:1.9,dmg:13,go:4,big:2}),o(1)]},
  {id:'Łańcuch',min:1.6,wg:3,k:[w(.62,'wNi',{l:'l'}),s('sNi',{l:'l',r:4.6,dmg:12,big:1,lan:1,a:[.06,.16]}),o(.85)]},
  {id:'Żniwo',max:3.2,wg:3,k:[w(.55,'wSz',{l:'h'}),s('sSz',{l:'h',r:2.4,dmg:13,spin:-1,go:4,big:2,a:[.05,.18]}),w(.55,'wGo',{l:'x'}),s('sGo',{l:'x',r:2,dmg:18,go:4,big:2}),o(1.1)]},
  {id:'Krótkie cięcie',max:2.4,wg:2,k:[w(.36,'wPc',{l:'m'}),s('sPc',{r:2,dmg:9,go:5}),o(.6)]},
  {id:'Trzy cienie',fz:1,wg:5,k:[n(.6,'tyl'),w(.42,'wCi',{l:'m'}),s('sCi',{r:1.9,dmg:10,go:4}),n(.5,'przod'),w(.4,'wNi',{l:'l'}),s('sNi',{l:'l',r:2.3,dmg:10,spin:-1,a:[.05,.18]}),n(.55,'gora'),j({p:'wGr',lp:'sGo',t:.5,r:1.1,dmg:16,big:2,l:'x'}),o(1.15)]}]},
shiden:{hp:3000,eq:124,dist:3.2,v:3,myśl:[.6,1],slab:3,muz:{bpm:160,b:-2,r:3},cry:['Jedno cięcie wystarczy.','Burza nie pyta o zgodę.'],
 a:[{id:'Iai',min:1.6,wg:4,k:[w(.95,'wIa',{l:'m',cicho:1}),z({p:'sIa',v:34,t:.3,przez:1,cut:1,hit:{l:'m',r:1.1,dmg:18,big:3}}),o(1.1)]},
  {id:'Trzy cięcia',max:3.4,wg:3,k:[w(.42,'wCi',{l:'m'}),s('sCi',{r:2.2,dmg:9,go:4}),w(.52,'wPc',{l:'m'}),s('sPc',{r:2.5,dmg:9,go:5}),w(.4,'wSz',{l:'h'}),s('sSz',{l:'h',r:2.3,dmg:13,spin:-1,big:2,a:[.05,.18]}),o(1)]},
  {id:'Gromy',wg:3,k:[w(.45,'wGo',{l:'x',nic:1}),i({n:3,gap:.42,delay:.62,dmg:13,tx:'piorun'}),o(1.5,null)]},
  {id:'Kolec',wg:2,k:[w(.38,'wPc',{l:'m'}),s('sPc',{r:3,dmg:11,go:9}),o(.7)]},
  {id:'Podwójne iai',fz:1,wg:4,k:[w(.8,'wIa',{l:'m',cicho:1}),z({p:'sIa',v:34,t:.3,przez:1,cut:1,hit:{l:'m',r:1.1,dmg:14,big:2}}),w(.55,'wIa',{l:'m'}),z({p:'sIa',v:34,t:.3,przez:1,cut:1,hit:{l:'m',r:1.1,dmg:14,big:3}}),o(1.15)]},
  {id:'Serce burzy',fz:1,wg:3,k:[w(.5,'wGo',{l:'x',nic:1}),i({n:4,gap:.3,delay:.6,dmg:12,tx:'piorun'}),w(.8,'wNi',{l:'l'}),s('sNi',{l:'l',r:2.6,dmg:13,go:9,spin:-1,a:[.05,.18]}),o(1.05)]}]},
hibana:{hp:3400,eq:132,dist:2.6,v:2.8,myśl:[.55,.95],slab:4,muz:{bpm:154,b:-4,r:0},cry:['Rozpal się albo zgaś!','Piec nie lubi czekać!'],
 a:[{id:'Trzy młoty',max:3,wg:4,k:[w(.42,'wPc',{l:'m'}),s('sPc',{r:1.9,dmg:9,go:6}),w(.3,'wPc',{l:'m'}),s('sDl',{r:1.9,dmg:9,go:5}),w(.62,'wGo',{l:'x'}),s('sGo',{l:'x',r:1.8,dmg:18,go:5,big:3,ziem:1}),o(1.1)]},
  {id:'Kule żaru',min:2.2,wg:3,k:[w(.45,'wRz',{l:'m'}),p({n:3,gap:.46,h:[.95],v:8.5,tx:'kula',dmg:10,sz:.62}),o(.75,null)]},
  {id:'Dywan ognia',wg:3,k:[w(.5,'wGr',{l:'l'}),f({v:7.5,l:'l',tx:'plomien'}),w(.4,'wGr',{l:'l'}),f({v:7.5,l:'l',tx:'plomien'}),o(.8)]},
  {id:'Chwyt',max:3.2,wg:2,k:[w(.6,'wDl',{l:'x'}),s('sDl',{l:'x',r:1.75,dmg:22,go:8,big:2}),o(1)]},
  {id:'Słupy ognia',fz:1,wg:3,k:[w(.4,'wSk',{l:'x',nic:1}),i({n:5,siatka:1,delay:.85,dmg:14,tx:'plomien'}),o(1.35,null)]},
  {id:'Supernowa',fz:1,wg:3,k:[w(1.05,'lad',{l:'x',zar:1}),s('ryk',{l:'x',r:3.3,oba:1,dmg:24,big:3,nova:1,a:[.02,.12]}),o(1.3)]}]},
genzo:{hp:4700,eq:145,dist:2.6,v:3.1,myśl:[.5,.9],slab:-1,fazy:3,muz:{bpm:150,b:-3,r:1},cry:['Jeszcze raz, chłopcze.','Dobrze. Teraz naprawdę.','Ostatnia lekcja.'],
 a:[{id:'Miękka dłoń',max:3.2,wg:4,k:[w(.42,'wPc',{l:'m'}),s('sPc',{r:1.9,dmg:9,go:6}),w(.5,'wDl',{l:'m'}),s('sDl',{r:1.9,dmg:9,go:5}),w(.28,'wPc',{l:'m'}),s('sPc',{r:1.9,dmg:12,go:6,big:2}),o(.95)]},
  {id:'Kosa i dach',max:3,wg:3,k:[w(.42,'wNi',{l:'l'}),s('sNi',{l:'l',r:1.9,dmg:11,go:5,spin:-1,a:[.05,.18]}),w(.42,'wSz',{l:'h'}),s('sSz',{l:'h',r:1.9,dmg:12,spin:-1,go:4,big:2,a:[.05,.18]}),o(.95)]},
  {id:'Pojedynek pieczęci',min:1.5,wg:3,k:[{k:'u',n:4,t:4.2,dmg:24},o(.6)]},
  {id:'Lekcja ziemi',fz:1,wg:3,k:[w(.42,'wSk',{l:'x'}),j({p:'wGr',lp:'sGo',r:1.25,dmg:17,big:3}),f({dirs:2,l:'l'}),o(1)]},
  {id:'Lekcja wiatru',fz:1,min:2,wg:3,k:[w(.42,'wRz',{l:'h'}),p({n:4,gap:.4,h:[1.3,.32,.32,1.3],v:10}),o(.8,null)]},
  {id:'Lekcja mgły',fz:1,wg:3,k:[n(.6,'tyl'),w(.42,'wCi',{l:'m'}),s('sCi',{r:1.9,dmg:12,go:4,big:2}),o(.95)]},
  {id:'Lekcja burzy',fz:2,wg:4,k:[w(.4,'wGo',{l:'x',nic:1}),i({n:3,gap:.36,delay:.6,dmg:13,tx:'piorun'}),w(.5,'wIa',{l:'m'}),z({p:'sIa',v:32,t:.3,przez:1,cut:1,hit:{l:'m',r:1.1,dmg:16,big:3}}),o(1.05)]},
  {id:'Lekcja ognia',fz:2,wg:4,k:[w(.95,'lad',{l:'x',zar:1}),s('ryk',{l:'x',r:3.2,oba:1,dmg:22,big:3,nova:1,a:[.02,.12]}),o(1.2)]}]}}})();
const KOL=['boro','suzu','kuroki','shiden','hibana','genzo'];

/* ================= ulepszenia przy ognisku ================= */
const ULEP={
 zycie:{n:'Twardy łeb',o:'+25 do życia.',max:3},sila:{n:'Ciężka ręka',o:'Ciosy mocniejsze o 15%.',max:3},rytm:{n:'Słuch bębniarza',o:'Szersze okno idealnego rytmu.',max:2},par:{n:'Zimna krew',o:'Więcej czasu na parowanie.',max:2},
 ryz:{n:'Dodatkowe onigiri',o:'+1 ryżowa kulka na każdą walkę.',max:3},ki:{n:'Głęboki oddech',o:'Ki rośnie o 25% szybciej.',max:2},piecz:{n:'Zwinne palce',o:'Więcej czasu na pieczęcie, a techniki mocniejsze o 12%.',max:2},krew:{n:'Krew wojownika',o:'Każde idealne parowanie leczy 5 życia.',max:2},rown:{n:'Łamacz postawy',o:'Szybciej wybijasz bossa z równowagi.',max:2}};

/* ================= historia ================= */
/* [kto, tekst, mina] */
const HIS={
 prolog:[['genzo','Znowu patrzysz na moje ręce, a nie na mnie.'],['haru','Bo to ręce biją, mistrzu.','shout'],['genzo','Ręce tylko kończą zdanie. Zaczyna je całe ciało. Pokaż, czego się nauczyłeś.']],
 poLekcji:[['genzo','Dobrze. Jutro nauczę cię reszty.'],['haru','Zawsze mówisz „jutro”.'],['genzo','I zawsze dotrzymuję słowa. Idź spać, chłopcze.']],
 noc:'Rano na szczycie nie było nikogo. Zniknął mistrz, a z nim pięć pieczęci, które od stu lat trzymały górę w spokoju. Została kartka: „Znajdź mnie. Nie spiesz się.”',
 r:[
  {tyt:'Rozdział 1',przed:[['sadza','Kra! Ten wielki pilnuje drogi. I ma na szyi coś, co świeci.'],['haru','Pieczęć ziemi. Ej, ty! Skąd to masz?','shout'],['boro','Staruszek dał. Powiedział: przepuść tylko tego, kto się nie cofnie.'],['haru','Staruszek w białym płaszczu?'],['boro','Mniej gadania. Więcej placka z ciebie!','shout']],
   po:[['boro','Hehe… Nie cofnąłeś się ani razu.','hurt'],['haru','Cofnąłem się ze dwadzieścia.'],['boro','Ale zawsze wracałeś. Bierz pieczęć, mały.']],og:[['sadza','Czyli mistrz sam rozdaje pieczęcie. Kradzież to nie była.'],['haru','To po co kartka? Po co to wszystko?'],['sadza','Jestem krukiem, nie wróżką. Jedz ryż.']]},
  {tyt:'Rozdział 2',przed:[['suzu','Dzwonki zadzwoniły jedenaście razy. Spóźniłeś się.'],['haru','Na co?'],['suzu','Na taniec. Twój mistrz tańczył tu przez całą noc, wiesz? A kaszlał przy tym okropnie.'],['haru','Mistrz… kaszlał?'],['suzu','Złap mnie, to opowiem.','shout']],
   po:[['suzu','Stop, stop! Dzwonek mi pękł.','hurt'],['haru','Obiecałaś, że opowiesz.'],['suzu','Śmiał się, kiedy o tobie mówił. „Bije jak młotek, ale słucha jak liść”. Weź wiatr. Przyda ci się lekkość.']],og:[['haru','Kaszlał całą noc i nic mi nie powiedział.'],['sadza','Bo byś nie poszedł w drogę. Siedziałbyś przy nim z herbatą.'],['haru','No pewnie, że tak!','shout']]},
  {tyt:'Rozdział 3',przed:[['narr','Mgła gęstnieje. Kroki słychać raz z lewej, raz z prawej.'],['haru','Wyłaź. Wiem, że tu jesteś.'],['kuroki','Nie wiesz. Zgadujesz. To cię kiedyś zabije.'],['haru','Też spotkałeś mojego mistrza?'],['kuroki','Uczył mnie, zanim się urodziłeś. Nie zostałem wybrany.']],
   po:[['kuroki','Trzydzieści lat stałem we mgle i myślałem, że mnie odrzucił.','hurt'],['haru','A teraz?'],['kuroki','Teraz widzę, że czekał, aż przestanę się chować. Weź cień. Ja już go nie potrzebuję.']],og:[['sadza','Góra wybiera następcę raz na pokolenie. Stary strażnik musi wtedy odejść.'],['haru','Odejść dokąd?'],['sadza','…Śpij, Haru.']]},
  {tyt:'Rozdział 4',przed:[['shiden','Dalej jest tylko góra. Zawróć.'],['haru','Mój mistrz tam jest.'],['shiden','Twój mistrz umiera, chłopcze. A ty idziesz po to, żeby zająć jego miejsce.'],['haru','Kłamiesz!','shout'],['shiden','Miecz nie kłamie. Sprawdź.']],
   po:[['shiden','Biłeś się ze złości. A na końcu przestałeś. Kiedy?','hurt'],['haru','Jak zobaczyłem, że pan też płacze.'],['shiden','To deszcz.'],['haru','Jasne.']],og:[['haru','Nie chcę jego miejsca. Chcę jego.'],['sadza','Wiem, młody. On też wie.']]},
  {tyt:'Rozdział 5',przed:[['hibana','Ostatnia brama! Kto wchodzi ze strachem, ten się tu spali.','shout'],['haru','Boję się jak nigdy.'],['hibana','Ha! Pierwszy, który to przyznał. Reszta była odważna i chrupiąca.'],['haru','I co teraz?'],['hibana','Teraz zobaczymy, czy umiesz się bać i iść dalej!','shout']],
   po:[['hibana','No i proszę. Boi się i stoi.','hurt'],['haru','Ledwo.'],['hibana','Ledwo wystarczy. Weź ogień i leć na górę. On nie doczeka następnego świtu.']],og:[['sadza','To ostatnie ognisko. Dalej nie lecę, tam jest wasza sprawa.'],['haru','Dzięki, Sadza. Za ryż i za gadanie.'],['sadza','Kra. Dołóż mu ode mnie.']]},
  {tyt:'Ostatni rozdział',przed:[['genzo','Nie spieszyłeś się. Dobrze.'],['haru','Dlaczego mi nie powiedziałeś?!','shout'],['genzo','Bo niosłbyś mnie. A miałeś nieść pieczęcie.'],['haru','Wracaj do domu. Zaparzę herbatę.'],['genzo','Góra potrzebuje strażnika. Zabierz mi to miejsce, Haru. Naprawdę mi je zabierz.']],
   po:[['genzo','Patrzyłeś na mnie. Nie na ręce.','hurt'],['haru','Mistrzu…'],['genzo','To była ostatnia lekcja. Pamiętasz pierwszą?'],['haru','Ręce tylko kończą zdanie.'],['genzo','No. To teraz ty zaczynasz następne.']]}],
 koniec:'Wiosną na szczyt weszła mała dziewczynka z za dużym plecakiem. Patrzyła na ręce strażnika. „Naucz mnie bić” – powiedziała. Haru się uśmiechnął. „Jutro”.'};
