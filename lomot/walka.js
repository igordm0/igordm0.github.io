/* Łomot: walka. Ciosy, trafienia, komputer, kamera, dźwięk, menu. Całe sterowanie to cztery kierunki. */
/* ================= pozy: h biodra, l/r stopy, sp pochył, tw skręt, a/e lewa ręka, b/er prawa, hy twarz do kamery ================= */
const ST={h:.845,lx:.27,ly:0,rx:-.29,ry:0,sp:-.1,tw:-.5,hd:.02,hy:-.52,al:.85,ax:.18,el:1.75,ar:.45,bx:.2,er:2.05,yw:-.28,rz:0},KEYS=Object.keys(ST);
const STY={ren:{h:.825,sp:-.16,al:.8,ax:.25,el:1.35,ar:-.3,bx:.4,er:.95,lx:.31,rx:-.33},hana:{h:.865,sp:-.04,al:1,el:2,ar:.75,er:2.2,lx:.22,rx:-.26},kuro:{h:.79,sp:-.26,tw:-.8,al:1.3,ax:.08,el:.7,ar:.05,bx:.35,er:1.9,lx:.38,rx:-.36},tetsu:{h:.82,sp:-.2,tw:-.3,al:.5,ax:.62,el:1.25,ar:.3,bx:.66,er:1.35,lx:.36,rx:-.38}};
const po=o=>({...ST,...o});
const PZ={
 cr:po({h:.5,lx:.32,rx:-.26,sp:-.42,al:1.2,el:1.9,ar:.9,er:2.2,hd:.32}),bl:po({h:.8,sp:-.02,tw:-.15,al:1.25,ax:-.1,el:2.05,ar:1.2,bx:-.1,er:2.1,hd:-.12}),cb:po({h:.5,lx:.32,rx:-.26,sp:-.34,tw:-.15,al:1.35,ax:-.1,el:2,ar:1.3,bx:-.1,er:2.05,hd:.2}),
 s0:po({h:.81,lx:.16,rx:-.42,sp:.5,hd:.6,hy:.2,tw:.35,al:.1,ax:.5,el:.6,ar:-.3,bx:.5,er:.6}),s1:po({h:.81,lx:.2,rx:-.4,sp:.34,hd:.35,hy:-1.4,tw:-1.05,al:-.2,ax:.5,el:.7,ar:.4,bx:.3,er:.7}),sM:po({h:.7,lx:.2,rx:-.42,sp:-.85,hd:-.35,tw:-.1,al:.8,el:1.2,ar:.7,er:1.3}),sL:po({h:.76,lx:.05,ly:.24,sp:-.55,hd:.1,al:.5,ax:.7,el:.7,ar:.1,bx:.7,er:.7}),
 rz:po({h:.8,lx:.1,rx:-.44,sp:.3,hd:.4,tw:0,al:2.2,ax:.6,el:.5,ar:1.6,bx:.7,er:.5}),
 air:po({rz:1.25,lx:.42,ly:.34,rx:.12,ry:.14,sp:.36,hd:.5,al:2.3,ax:.4,el:.35,ar:1.7,bx:.5,er:.3,tw:0,yw:0}),fly:po({rz:1.45,lx:.5,ly:.4,rx:.34,ry:.3,sp:-.55,hd:-.3,al:1.9,ax:.3,el:.1,ar:1.7,bx:.3,er:.1,tw:0,yw:0}),drop:po({rz:-2.5,lx:.2,ly:.3,rx:-.1,ry:.2,sp:.4,hd:.5,al:2.6,el:.2,ar:2.4,er:.2,tw:0,yw:0}),
 dn:po({rz:1.52,lx:.1,ly:.1,rx:-.08,ry:.03,sp:.03,hd:0,al:1.2,ax:.9,el:.3,ar:.5,bx:.9,er:.2,tw:0,yw:0,hy:-.7}),ri:po({h:.46,rz:.15,lx:.3,rx:-.2,sp:-.6,al:.6,el:.6}),
 flo:po({h:.85,lx:.12,ly:.34,rx:-.18,ry:.16,sp:-.1}),fall:po({h:.85,lx:.2,ly:.2,rx:-.12,ry:.3,al:1.9,ax:.5,el:.6,ar:1.5,bx:.6,er:.6}),
 ch:po({h:.7,lx:.3,rx:-.34,sp:-.34,tw:.5,al:.7,ax:.7,el:1.3,ar:-.75,bx:.5,er:1.5,hd:.25,hy:-.75})};
const WIN={ren:po({h:.89,lx:.13,rx:-.13,sp:.04,tw:-.5,al:.3,el:.35,ar:2.9,bx:.1,er:.15,hd:-.05,hy:-.8}),hana:po({h:.89,lx:.1,rx:-.14,sp:.06,tw:-.7,al:1.15,ax:.9,el:2.35,ar:.5,bx:.95,er:1.9,hd:.05,hy:-.9}),kuro:po({h:.89,lx:.1,rx:-.12,sp:-.02,tw:-1.1,al:.75,ax:-.35,el:1.9,ar:.75,bx:-.35,er:1.9,hd:.12,hy:-.7}),tetsu:po({h:.86,lx:.26,rx:-.26,sp:.12,tw:-.4,al:2.5,ax:.55,el:.9,ar:2.5,bx:.55,er:.9,hd:-.2,hy:-.6})};

/* ================= ciosy. d czas, a okno trafienia, l: h górny m środkowy l dolny ================= */
const M={
 p1:{d:.2,a:[.035,.085],r:1.25,dmg:4,l:'h',kb:1.3,s:.36,k:'p',f:'L',z:[[0,.13,po({h:.8,lx:.46,rx:-.4,sp:-.22,tw:-1.15,al:1.56,ax:0,el:.02,ar:.2,er:2.2})]]},
 p2:{d:.21,a:[.04,.09],r:1.3,dmg:5,l:'h',kb:1.5,s:.36,k:'p',f:'R',z:[[0,.14,po({h:.79,lx:.48,rx:-.36,sp:-.26,tw:.85,ar:1.57,bx:0,er:.02,al:.5,el:2.1,yw:.25,hy:-.35})]]},
 p3:{d:.25,a:[.06,.115],r:1.2,dmg:6,l:'m',kb:1.5,s:.4,k:'p',f:'L',big:1,z:[[0,.045,po({h:.74,tw:.9,al:.3,ax:1.1,el:1.4,sp:-.2})],[.045,.19,po({h:.76,lx:.5,rx:-.42,tw:-1.4,al:1.35,ax:.2,el:.85,sp:-.3,yw:-.5})]]},
 p4:{d:.36,a:[.12,.185],r:1.5,dmg:8,l:'m',kb:2.4,s:.46,k:'q',f:'r',big:1,spin:[.0,.19,-1],z:[[0,.1,po({h:.84,rx:.1,ry:.55,sp:.1,tw:-.3})],[.1,.28,po({h:.87,lx:.02,rx:.9,ry:1.12,sp:.42,tw:.5,al:.6,ax:.8,el:.6,ar:-.7,bx:.5,er:.4,yw:.2})]]},
 p5:{d:.48,a:[.12,.2],r:1.7,dmg:13,l:'m',kb:12,s:.6,down:1,wall:1,k:'p',f:'R',big:2,z:[[0,.1,po({h:.7,lx:.2,rx:-.5,sp:.05,tw:-1.35,ar:-1.1,bx:.4,er:1.4,al:1.4,el:.4})],[.1,.34,po({h:.68,lx:.72,rx:-.62,sp:-.42,tw:1.15,ar:1.55,bx:0,er:0,al:-.7,ax:.4,el:.7,yw:.3,hd:.2})]]},
 k1:{d:.38,a:[.09,.155],r:1.5,dmg:10,l:'h',kb:2.6,s:.5,k:'q',f:'r',big:1,z:[[0,.07,po({h:.85,rx:.25,ry:.6,sp:.1,tw:.35})],[.07,.27,po({h:.89,lx:.0,rx:.86,ry:1.5,sp:.62,tw:.6,al:.2,ax:.8,el:.7,ar:-.8,bx:.4,er:.4,yw:.4,hd:-.4})]]},
 k2:{d:.46,a:[.17,.25],r:1.45,dmg:13,l:'m',kb:1.2,s:.5,pop:5.2,k:'q',f:'l',big:2,z:[[0,.13,po({h:.9,lx:.4,ly:1.72,rx:-.05,sp:.35,tw:-.2,al:1.4,ax:.9,el:.4,ar:1,bx:.9,er:.4})],[.13,.34,po({h:.72,lx:.8,ly:.12,rx:-.32,sp:-.55,tw:-.6,al:.2,ax:.7,el:.4,ar:-.5,bx:.6,er:.3})]]},
 sweep:{d:.37,a:[.09,.17],r:1.5,dmg:7,l:'l',kb:.7,s:.4,pop:3.4,k:'q',f:'r',spin:[0,.17,-1],z:[[0,.08,po({h:.48,rx:.3,ry:.1,sp:-.35})],[.08,.28,po({h:.42,lx:.02,rx:.89,ry:.02,sp:-.3,tw:.6,al:1,ax:.8,el:.5,ar:-.8,bx:.5,er:.2,yw:.2})]]},
 upper:{d:.44,a:[.07,.16],r:1.3,dmg:8,l:'m',kb:.7,up:8.3,s:.5,k:'p',f:'R',big:1,spin:[.1,.36,-1],z:[[0,.055,po({h:.52,lx:.3,sp:-.5,ar:-.4,er:1.6,tw:-.7})],[.055,.3,po({h:.93,lx:.16,rx:-.1,ry:.1,sp:.2,tw:1,ar:2.85,bx:0,er:.25,al:.1,ax:.5,el:1.2,hd:-.35})]]},
 heavy:{d:.6,a:[.24,.33],r:1.85,dmg:19,l:'m',kb:14,s:.7,down:1,wall:1,brk:1,k:'p',f:'R',big:3,mag:18,z:[[0,.21,PZ.ch],[.21,.46,po({h:.64,lx:.74,rx:-.66,sp:-.48,tw:1.25,ar:1.56,bx:0,er:0,al:-.9,ax:.5,el:.5,yw:.35,hd:.25})]]},
 fly:{d:.62,a:[.06,.48],r:1.35,dmg:10,l:'m',kb:4.5,s:.5,k:'q',f:'r',big:1,jump:[8.6,4.6],z:[[0,.62,po({h:.86,lx:-.05,ly:.55,rx:.88,ry:.62,sp:.3,tw:.45,al:.4,ax:.8,el:.6,ar:-.8,bx:.6,er:.5})]]},
 a1:{d:.17,a:[.035,.085],r:1.35,dmg:5,l:'m',s:.4,air:1,k:'p',f:'L',z:[[0,.12,po({h:.8,lx:.2,ly:.4,rx:-.3,ry:.3,sp:-.2,tw:-1.1,al:1.55,ax:0,el:.02,ar:.2})]]},
 a2:{d:.18,a:[.035,.085],r:1.4,dmg:5,l:'m',s:.4,air:1,k:'p',f:'R',z:[[0,.13,po({h:.8,lx:.25,ly:.45,rx:-.25,ry:.25,sp:-.25,tw:.9,ar:1.57,bx:0,er:.02,al:.4})]]},
 a3:{d:.25,a:[.08,.135],r:1.5,dmg:7,l:'m',s:.4,air:1,k:'q',f:'r',big:1,spin:[0,.13,-1],z:[[0,.25,po({h:.86,lx:-.05,ly:.5,rx:.9,ry:.85,sp:.3,tw:.5,al:.4,ax:.8,ar:-.7,bx:.6,er:.4})]]},
 slam:{d:.42,a:[.11,.2],r:1.6,dmg:12,l:'m',s:.4,air:1,slam:1,k:'q',f:'r',big:3,flip:[.0,.17,-1],z:[[0,.09,po({h:.88,rx:.1,ry:1.5,sp:.3,al:2.4,ar:2.2})],[.09,.32,po({h:.7,lx:-.2,ly:.4,rx:.8,ry:.02,sp:-.7,al:-.4,ax:.8,ar:-.6,bx:.8})]]},
 chase:{d:.13,a:[9,9],air:1,z:[[0,.2,po({h:.8,lx:.1,ly:.3,rx:-.4,ry:.1,sp:-.5,al:1.9,el:.4,ar:-.5,er:.4})]]},
 back:{d:.46,a:[9,9],jump:[-5.2,4.6],inv:.2,flip:[.02,.4,1],z:[[0,.46,po({h:.7,lx:.3,ly:.35,rx:.1,ry:.3,sp:-.5})]]},
 dash:{d:.15,a:[9,9],go:12.5,z:[[0,.15,po({h:.7,lx:.55,rx:-.6,sp:-.62,al:-.6,ax:.3,el:.3,ar:-.8,bx:.3,er:.3})]]},bdash:{d:.18,a:[9,9],go:-11,inv:.1,z:[[0,.18,po({h:.76,lx:.55,rx:-.2,sp:.12,al:1.2,el:1.2})]]}};
for(const n in M)M[n].id=n;
const NEXT={p1:'p2',p2:'p3',p3:'p4',p4:'p5',a1:'a2',a2:'a3',a3:'slam'},HP=205;

/* ================= dźwięk ================= */
let ac=null,out=null,mus=null,noise=null,loud=true,beat=0,nextT=0;
function wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;out=ac.createGain();out.gain.value=loud?.9:0;mus=ac.createGain();mus.connect(out);out.connect(lim).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume()}catch{ac=null}}
function tone(f,to,d,v,ty='sine',t=0,o2=out){if(!ac)return;t=t||ac.currentTime;const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(o2);o.start(t);o.stop(t+d)}
function hiss(f,q,d,v,ty='bandpass',t=0,to=0,o2=out){if(!ac)return;t=t||ac.currentTime;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=ty;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(o2);s.start(t,R(.4),d)}
const duck=(v,d)=>{if(ac&&mus){const t=ac.currentTime;mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(v,t);mus.gain.linearRampToValueAtTime(1,t+d)}};
const snd={whoosh:b=>hiss(b?500:1300,1.4,b?.2:.11,b?.22:.13,'bandpass',0,b?1600:3200),
 hit(b,ele){const p=R(.92,1.1);hiss(2600*p,.6,.05,.55,'highpass');hiss(900*p,.8,.1+b*.05,.6+b*.1);tone((190-b*22)*p,38,.12+b*.09,.75+b*.12);tone(420*p,90,.06,.25,'square');if(b>1){hiss(260,.6,.4,.55,'lowpass');tone(70,24,.5,.7);duck(.25,.5)}if(ele==='piorun'){hiss(5200,2,.14,.2);tone(1900,240,.09,.08,'sawtooth')}if(ele==='ogień')hiss(700,.4,.28,.2,'bandpass',0,200);if(ele==='cień')tone(900,1900,.1,.07,'triangle');if(ele==='ziemia')tone(95,40,.22,.45,'triangle')},
 block(){tone(900,340,.06,.16,'square');hiss(3400,3,.07,.3);tone(180,90,.07,.3)},parry(){[1320,1980,2640].forEach((f,i)=>tone(f,f*.99,.45-i*.08,.13,'triangle'));hiss(6000,2,.2,.3)},fall(){tone(100,32,.24,.7);hiss(300,.7,.18,.4)},
 boom(){tone(120,20,1,1);hiss(400,.5,.8,.7,'lowpass');hiss(2400,.5,.2,.4);duck(.1,1.2)},rise(){hiss(300,1,.7,.25,'bandpass',0,5200);tone(90,900,.7,.14,'sawtooth')},flash(){tone(1500,3000,.18,.1,'triangle');hiss(7000,1,.12,.2)},dash:()=>hiss(700,1,.14,.2,'bandpass',0,2600),
 gong(){[147,220,294,440].forEach(f=>tone(f,f*.995,1.2,.12,'triangle'))},tick:()=>tone(620,500,.06,.1,'square'),ok(){tone(440,440,.08,.12,'square');if(ac)tone(880,880,.14,.12,'square',ac.currentTime+.07)}};
const BS=[0,0,-4,-2,0,0,3,-2],LD=[12,15,19,15,22,19,15,12,10,15,19,22,24,22,19,15];
setInterval(()=>{if(!ac||!loud||ph==='menu'||paused||document.hidden){nextT=0;return}const st=60/168/4;if(nextT<ac.currentTime)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.14){const i=beat%16,b=(beat>>4)%8,rt=55*2**(BS[b]/12),t=nextT;if([0,3,10].includes(i)||i===14&&b%2)tone(150,38,.13,.34,'sine',t,mus);if(i===4||i===12){hiss(1900,.6,.12,.2,'bandpass',t,0,mus);tone(230,140,.07,.12,'triangle',t,mus)}hiss(8000,1,.025,i%4===2?.07:.03,'highpass',t,0,mus);if(i%2===0||i===3||i===11){tone(rt*(i%8===6?2:1),rt*(i%8===6?2:1),.1,.1,'sawtooth',t,mus);tone(rt*1.5,rt*1.5,.09,.035,'square',t,mus)}if((beat>>7)%2&&i%2===0){const f=110*2**((LD[(i>>1)+(b%2)*8]+BS[b])/12);tone(f*2,f*2,.11,.035,'square',t,mus)}beat++;nextT+=st}},40);

/* ================= stan ================= */
let now=0,ph='menu',pt=0,paused=false,two=false,sel=[0,1],lad=0,wins=[0,0],rnd=1,clock=60,stop=0,slow=1,slowT=0,F=[],winner=null,uid=0,cine=null,punch=0,shake=0,roll=0,said={};
const rigs={},luk=[new Luk(),new Luk()],FP=V3(),FQ=V3(),PIC=[];
function mk(i,ki){const k=KTO[ki],id=i+k.id;for(const n in rigs)if(+n[0]===i&&n!==id)rigs[n].show(false);if(!rigs[id])rigs[id]=rig(k,sc);rigs[id].show(true);const p={...ST,...STY[k.id]},v={};for(const q of KEYS)v[q]=0;
  return{i,k,rig:rigs[id],x:i?1.25:-1.25,y:0,vx:0,vy:0,face:i?-1:1,max:HP*k.hp,hp:HP*k.hp,met:0,st:'free',t:0,mv:null,hit:false,id:0,in:{f:0,b:0,d:0},held:{l:0,r:0,u:0,d:0},last:{F:-9,B:-9,U:-9,D:-9},buf:null,p,v,w:R(9),combo:0,cd:0,ct:-9,jug:0,inv:0,flash:0,fl:0,ai:null,at:0,gt:0,seen:0,guard:null,sx:1,sy:1,svx:0,svy:0,cork:0,spin:0,flip:0,ex:0,bk:R(1,4),bc:0}}
const other=f=>F[1-f.i],gap=()=>Math.abs(F[0].x-F[1].x),isLow=f=>f.st==='free'||f.st==='guard'?!!f.in.d&&f.y<=0:f.mv?.id==='sweep',cmd=(f,m,t=.26)=>{f.buf={m,till:now+t}};
/* jedyne miejsce, gdzie kierunek zamienia się w cios */
function press(f,dir){if(ph!=='fight')return;const o=other(f),d=gap(),L=f.last,a=dir==='u'?'U':dir==='d'?'D':(dir==='r')===(f.face>0)?'F':'B',fw=f.face>0?f.held.r:f.held.l,bk=f.face>0?f.held.l:f.held.r;
  if(a==='F'){if(f.y>.1)cmd(f,'punch');else if(f.held.d)cmd(f,'sweep');else if(now-L.B<.26)cmd(f,'heavy');else if(d<1.85||NEXT[f.mv?.id])cmd(f,'punch');else if(now-L.F<.25)cmd(f,'dash')}
  else if(a==='U'){if(o.st==='air'&&d<2.6)cmd(f,'chase',.4);else if(f.held.d||now-L.D<.22)cmd(f,'upper');else if(fw&&d>2.1)cmd(f,'fly');else if(bk&&d>.9&&!f.mv)cmd(f,'back');else cmd(f,'kick')}
  else if(a==='D'){if(now-L.D<.3&&f.met>=100)cmd(f,'super',.35);else if(f.y>.25)cmd(f,'slam')}
  else if(now-L.B<.25)cmd(f,'bdash');
  L[a]=now}
function go(f,id){const m=M[id],o=other(f);f.mv=m;f.st='move';f.t=0;f.hit=false;f.id=++uid;f.buf=null;f.inv=Math.max(f.inv,m.inv||0);if(f.y<=0||m.air)f.face=o.x>=f.x?1:-1;
  if(m.jump){f.vx=m.jump[0]*f.face;f.vy=m.jump[1];f.y=.02;dust(f.x,5,2.5)}
  else if(id==='chase'){f.sx0=f.x;f.sy0=f.y;ghost(f);snd.dash();dust(f.x,6,3);f.fl=.6;f.vy=0}
  else if(m.go){f.vx=m.go*f.face;ghost(f);snd.dash();dust(f.x,6,-Math.sign(m.go)*2)}
  else if(m.air){f.vx*=.2;f.vy=0;f.fl=Math.max(f.fl,.32)}
  else{const g=(o.x-f.x)*f.face,want=m.r*.72;f.vx=(g>0?cl((g-want)/Math.max(m.a[0],.05),-1,m.mag||13):2)*f.face;if(Math.abs(f.vx)>6)ghost(f,.2,.4)}
  luk[f.i].p.length=0;if(m.dmg)snd.whoosh(m.big);if(id==='heavy'){snd.flash();const c=f.k;for(let i=0;i<12;i++){const a=R(TAU),r=R(.5,.9);fx('dot',{x:f.x+Math.cos(a)*r,y:.95+Math.sin(a)*r,vx:-Math.cos(a)*r*4.5,vy:-Math.sin(a)*r*4.5,t:.2,s0:.09,s1:.03,c:c.a,mul:3})}}}
function act(f){const b=f.buf;if(!b||b.till<now)return;const m=f.mv,n=b.m,o=other(f);
  if(n==='super'){if((f.st==='free'||f.st==='move'&&f.hit)&&f.y<=.05&&f.met>=100)superGo(f);return}
  if(n==='chase'){if(o.st==='air'&&f.y<1&&(f.st==='free'||f.st==='move'&&(f.hit||f.t>m.a[1])))go(f,'chase');return}
  if(f.st==='free'){if(f.y>.1){if(f.fl>0||f.y>.5)go(f,n==='slam'?'slam':'a1');return}go(f,n==='punch'?'p1':n==='kick'?'k1':n==='slam'?'sweep':n);return}
  if(f.st!=='move')return;const open=f.hit?m.a[0]+.03:m.a[1]+.035;if(f.t<open)return;
  if(m.id==='chase'){if(f.t>.11)go(f,n==='slam'?'slam':'a1');return}
  if(m.air&&NEXT[m.id]){if(n==='slam'||n==='punch'||n==='kick')go(f,n==='slam'?'slam':NEXT[m.id]);return}
  if(n==='punch'&&NEXT[m.id])go(f,NEXT[m.id]);else if(f.hit&&!m.air&&m.big!==3&&m.id!=='p5'){if(n==='kick')go(f,m.id==='k1'?'k2':m.id[0]==='p'?'upper':'k1');else if(n!=='punch'&&n!==m.id&&n!=='slam'&&n!=='back')go(f,n)}}

/* ================= trafienie ================= */
const freeze=(s,z=0,sh=0)=>{stop=Math.max(stop,s);punch=Math.max(punch,calm?0:z);shake=Math.max(shake,calm?0:sh)};
const meter=(f,v)=>{const a=f.met;f.met=cl(f.met+v,0,100);if(a<100&&f.met>=100){snd.flash();tip(f,'↓ ↓','superatak')}};
function strike(a,b){const m=a.mv;if(!m||a.st!=='move'||a.hit||a.t<m.a[0]||a.t>m.a[1]||cine)return;const d=(b.x-a.x)*a.face;if(d<-.25||d>m.r+(b.st==='air'?.35:0)||['down','rise','held'].includes(b.st)||b.inv>0||b.dead)return;
  const lo=isLow(b);if(m.l==='h'&&lo||m.l==='l'&&b.y>.3||Math.abs(b.y-a.y)>(m.air?1.1:1.5))return;a.hit=true;
  const tipJ=m.f==='L'?a.rig.L.F:m.f==='R'?a.rig.R.F:m.f==='l'?a.rig.l.A:a.rig.r.A;tipJ.getWorldPosition(FP);const hx=b.x-a.face*.14,hy=b.st==='air'?b.y+.62:cl(FP.y,.2,1.6),big=m.big||0;
  const guard=(b.st==='free'&&b.in.b||b.st==='guard')&&b.y<=0&&(m.l==='l'?lo:!lo);
  if(b.st==='free'&&b.y<=0&&b.in.b&&now-b.last.B<.14||b.par){b.par=0;a.st='stun';a.how='rz';a.t=.62;a.mv=null;a.vx=-a.face*3;b.st='free';b.t=0;b.buf=null;b.last.B=-9;slow=.25;slowT=.3;freeze(.12,.5);post.f.flash.value=calm?0:.55;fx('cross',{x:hx,y:hy,c:'#fff',mul:4,r:.2,t:.3,s0:.5,s1:3});fx('ring',{x:hx,y:hy,c:b.k.a,t:.35,s0:.2,s1:3});snd.parry();meter(b,16);note(b,'Idealny blok');return}
  if(guard&&!m.brk){b.st='guard';b.t=.16+m.s*.12;b.vx=a.face*(1.5+m.kb*.35);a.vx=-a.face*1.2;b.svx=-3;b.bc++;freeze(.05,.1,.02);fx('ring',{x:hx,y:hy,c:'#bfe8ff',t:.18,s0:.2,s1:1.1});fx('burst',{x:hx,y:hy,c:'#8fdcff',t:.12,s0:.2,s1:.8});for(let i=0;i<5;i++)fx('streak',{x:hx,y:hy,vx:-a.face*R(2,6),vy:R(-2,4),dir:1,g:9,t:.25,s0:.2,s1:.05,ax:1.5,ay:.25,c:'#cfeeff'});snd.block();meter(a,2);if(b.bc>2){b.bc=0;tip(a,'← →','przełam blok')}return}
  hurt(a,b,m,hx,hy,big,guard)}
function hurt(a,b,m,hx,hy,big,guard){
  const cnt=b.st==='move'&&b.mv.dmg&&b.t<b.mv.a[0],rage=a.hp<a.max*.25;let dm=m.dmg*(a.k[m.k]||1)*(rage?1.25:1)*(cnt?1.25:1)*(guard?.4:1);
  if(!['stun','air','held'].includes(b.st)){a.combo=0;a.cd=0;a.fin=0}a.combo++;dm*=Math.max(.22,.9**(a.combo-1));dm=Math.max(1,Math.round(dm));a.cd+=dm;a.ct=now;b.hp=Math.max(0,b.hp-dm);const dead=b.hp<=0;meter(a,dm*1.15);meter(b,dm*.65);
  b.flash=.03+big*.01;b.face=-a.face;b.mv=null;b.buf=null;b.t=0;b.svx=-(7+big*3);b.svy=4+big*2;b.fl=0;note(a,cnt?'Kontra':guard?'Blok przełamany':'');
  freeze([.05,.075,.12,.17][big]+(dead?.08:0),[.12,.28,.6,1][big],[.018,.035,.07,.12][big]);roll=(calm?0:1)*a.face*[.004,.012,.03,.05][big];impact(hx,hy,a.face,big,a.k);snd.hit(big,a.k.ele);
  if(big>1){inkHit(a.k.a,big>2||dead?4:2);post.f.c.value.copy(scr(hx,hy));post.f.lines.value=calm?0:big>2?1:.7;scare();if(!m.slam){slow=.3;slowT=.1+big*.03}}
  if(m.slam){b.st='air';b.vy=-21;b.vx=a.face*2.2;b.sl=a.k;b.jug+=2;b.pose='drop';a.vy=1.4;a.fl=.25}
  else if(m.up||m.pop&&b.st!=='air'){b.st='air';b.y=Math.max(b.y,.03);b.vy=m.up||m.pop;b.vx=a.face*m.kb;b.jug=m.up?0:b.jug+1;b.pose='air';b.ck=m.up?0:3;if(m.up){dust(b.x,8,3);tip(a,'↑','leć za nim')}}
  else if(b.st==='air'||b.y>.05){b.st='air';b.jug++;b.pose='air';if(m.air){b.vy=1.5;b.vx=a.face*.5;a.vy=1.1;a.fl=.34;b.fl2=.3;tip(a,'→ → →','dobijaj w powietrzu')}else{b.vy=b.jug>7?0:Math.max(4.6-b.jug*.4,2);b.vx=a.face*(m.kb>8?m.kb*.8:1+m.kb*.4);if(m.wall){b.pose='fly';b.wall=1;b.ck=9;b.vy=2.6}}}
  else if(dead||m.down){b.st='air';b.y=.03;b.vy=2.7;b.vx=a.face*Math.max(m.kb,3);b.jug++;b.pose=m.wall?'fly':'air';b.wall=m.wall;b.ck=m.wall?9:0}
  else{b.st='stun';b.t=guard?.6:m.s;b.how=guard?'rz':m.l==='l'?'sL':m.id==='p3'?'sM':'s'+(b.alt^=1);b.vx=a.face*m.kb*1.5}
  if(a.combo>=(a.fin?22:13)&&!m.slam&&!dead&&m.id!=='x'){b.st='air';b.y=Math.max(b.y,.03);b.vy=4;b.vx=a.face*8;b.pose='fly';b.wall=0;b.ck=7;b.inv=1.3} // koniec serii, rywal łapie oddech
  {const q=b.st==='air'?PZ[b.pose]:PZ[b.how],w=b.st==='air'?.42:.8;for(const n of KEYS){b.p[n]=lerp(b.p[n],q[n],w);b.v[n]=0}if(m.z&&a.st==='move'){const e=m.z[m.z.length-1][2];for(const n of KEYS)a.p[n]=lerp(a.p[n],e[n],.8)}}
  if(Math.abs(b.x)>WALL-.4&&!m.air)a.vx-=a.face*2.5;if(dead)over(a)}
function over(w){if(ph!=='fight')return;ph='ko';pt=0;winner=w;slow=.14;slowT=.75;if(w){const l=other(w);l.dead=1;wins[w.i]++;snd.boom();post.f.lines.value=1}hud();setTimeout(()=>ph==='ko'&&shout(!w?'Remis!':w.hp===w.max?'Bez draśnięcia!':'Nokaut!',1.3),420)}

/* ================= superatak ================= */
function superGo(f){f.met=0;f.buf=null;f.mv=null;f.st='sup';f.t=0;f.vx=0;f.inv=9;const o=other(f);f.face=o.x>=f.x?1:-1;cine={f,o,n:-1,t:0,ph:'cut'};snd.rise();duck(.2,1.6);const e=$('ciecie');e.style.setProperty('--a',f.k.a);e.querySelector('i').style.backgroundImage=`url(${PIC[KTO.indexOf(f.k)]})`;e.querySelector('b').textContent=f.k.sup;e.className=f.i?'on prawy':'on';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',980)}
const SP=['p1','p2','p4','p3','k1','p2','a3','p1','k1','p4'];
function cineStep(dt){const c=cine,f=c.f,o=c.o;c.t+=dt;
  if(c.ph==='cut'){f.tgt=PZ.ch;f.sw=30;if(R()<dt*60){const a=R(TAU),r=R(.7,1.4);fx(ELE[f.k.ele],{x:f.x+Math.cos(a)*r,y:.9+Math.sin(a)*r,vx:-Math.cos(a)*r*4,vy:-Math.sin(a)*r*4,t:.25,s0:.22,s1:.05,c:f.k.a,vr:5})}if(c.t>.72){c.ph='rush';c.t=0;crack(f.x,1.6);dust(f.x,12,6);snd.dash();freeze(0,.5,.06)}return}
  if(c.ph==='rush'){f.tgt=M.dash.z[0][2];f.sw=70;f.x+=f.face*21*dt;if((c.g=(c.g||0)-dt)<=0){c.g=.03;ghost(f,.3,.6)}const d=(o.x-f.x)*f.face;
    if(d<1&&d>-.4&&o.y<1.8&&o.st!=='down'&&o.inv<=0){if(o.y<=0&&o.st==='free'&&o.in.b&&!o.in.d){hurt(f,o,{dmg:9,kb:9,s:.5,k:'p',big:2,l:'m',id:'x'},o.x,1,2,true);endCine(.4);return}c.ph='hits';c.t=0;o.st='held';o.mv=null;o.vx=o.vy=0;o.y=Math.min(o.y,.5);post.f.dark.value=1;f.combo=0;f.cd=0;return}
    if(c.t>.34||Math.abs(f.x)>WALL){f.x=cl(f.x,-WALL,WALL);endCine(.5)}return}
  if(c.ph==='hits'){const n=Math.floor(c.t/.085);o.y=lerp(o.y,.42+Math.sin(c.t*9)*.05,dt*14);if(n!==c.n&&n<10){c.n=n;const m=M[SP[n]];if(n%2===0){ghost(f,.32,.7);f.face*=-1;f.x=cl(o.x-f.face*.95,-WALL,WALL);f.y=n%4===2?.55:.1;for(const q of KEYS)f.p[q]=m.z[0][2][q]}f.tgt=m.z[m.z.length-1][2];f.sw=95;luk[f.i].p.length=0;f.mvF=m.f;
      const hy=o.y+R(.55,1.15),hx=o.x+R(-.15,.15);o.how=pick(['s0','s1','sM']);o.flash=.05;o.svx=-9;o.svy=6;o.hp=Math.max(1,o.hp-Math.round(2.6*f.k.p));f.combo++;f.cd+=Math.round(2.6*f.k.p);note(f,'');impact(hx,hy,f.face,n%3===2?1:0,f.k);fx('slash',{x:hx,y:hy,r:R(-1.3,1.3),t:.2,s0:1.6,s1:3.4,ay:.2,c:f.k.a,mul:3});snd.hit(n%3===2?1:0,f.k.ele);freeze(.022,.12,.03);roll=R(-.02,.02)*(calm?0:1)}
    if(c.t>.95){c.ph='wind';c.t=0;ghost(f,.4,.8);f.face=o.x>0&&o.x>WALL-3?-1:f.face;f.x=cl(o.x-f.face*1.5,-WALL,WALL);f.y=0;f.tgt=PZ.ch;f.sw=60;snd.flash();for(const q of KEYS)f.p[q]=PZ.ch[q]}return}
  if(c.ph==='wind'){f.tgt=PZ.ch;punch=Math.max(punch,calm?0:c.t*1.6);if(c.t>.3){c.ph='fin';c.t=0;f.tgt=M.p5.z[1][2];f.sw=110;f.x=cl(o.x-f.face*.95,-WALL,WALL);const k=f.k,x=o.x;o.y=Math.max(o.y,.2);o.st='stun';post.f.dark.value=0;f.combo=Math.max(f.combo,1);const keep=f.combo;f.combo=0;hurt(f,o,{dmg:24,kb:13,s:1,k:'p',big:3,l:'m',down:1,wall:1,id:'x'},x,1.1,3,false);f.combo=keep+1;f.fin=1;note(f,'');freeze(.26,1.3,.16);snd.boom();crater(x,k,3.8);
      if(k.ele==='piorun')for(let i=0;i<9;i++)bolt(x+R(-1.6,1.6),7.5,x+R(-.8,.8)*(i>2?2:.3),0,i<3?.11:.05,.42,i%2?k.a:'#ffffff',i*.03);else if(k.ele==='cień')for(let i=0;i<14;i++)fx('slash',{x:x+R(-.9,.9),y:R(.3,2.2),r:R(TAU),t:.42,s0:2,s1:7,ay:.13,c:i%3?k.a:'#fff',mul:3.4,wait:i*.022});
      pillar(x,k.ele==='cień'?2.2:3.4,9,.75,k.a,k.a2);for(let i=0;i<34;i++)fx(ELE[k.ele],{x:x+R(-1,1),y:R(0,.6),vx:R(-3,3),vy:R(3,11),g:k.ele==='ziemia'?14:0,dr:1,vr:R(-7,7),t:R(.5,1.1),s0:R(.2,.5),s1:.05,c:i%3?k.a:k.a2})}return}
  if(c.t>.3)endCine(.22)}
function endCine(rec){const f=cine.f;cine=null;post.f.dark.value=0;f.st='move';f.mv={d:rec,a:[9,9],z:[[0,rec,f.tgt||PZ.ch]],id:'rec'};f.t=0;f.inv=.1;f.y=Math.max(0,f.y);f.vx=0;f.hit=true;const o=other(f);if(o.st==='held'){o.st='air';o.pose='air';o.vy=2}}

/* ================= komputer ================= */
function think(f,o,dt){const v=f.ai,h=f.in,d=gap(),r=Math.random();f.at-=dt;f.gt-=dt;
  if(o.st==='move'&&o.mv.dmg&&o.id!==f.seen&&d<o.mv.r+.6&&f.st==='free'){f.seen=o.id;f.guard=r<.1+v*.5?(o.mv.l==='l'?'l':o.mv.l==='h'&&R()<v*.3?'duck':'s'):null;f.gt=f.guard?.3:0;if(f.guard==='s'&&R()<v*.13)f.par=1}
  if(f.gt>0&&f.guard){h.f=0;h.b=f.guard==='duck'?0:1;h.d=f.guard==='s'?0:1;if(f.guard==='duck'&&f.gt<.12&&R()<.4*v){cmd(f,'upper');f.gt=0}return}
  if(f.st==='move'&&f.hit&&f.mv.id!=='rec'){if(f.id!==f.dec){f.dec=f.id;f.cont=R()<.32+v*.6}if(f.cont&&!f.buf){const id=f.mv.id;if(f.met>=100&&f.y<=0&&R()<.25+v*.4)cmd(f,'super');else if(id==='upper'||id==='k2')cmd(f,R()<.35+v*.6?'chase':'punch',.4);else if(id==='p3'&&R()<v*.7)cmd(f,'kick');else if(id==='k1')cmd(f,'kick');else cmd(f,'punch')}return}
  if(f.y>.2&&f.st==='free'){if(o.st==='air')cmd(f,'punch');return}
  if(f.at>0)return;h.f=h.b=h.d=0;f.at=R(.06,.24)*(1.9-v*1.1);
  if(o.st==='air'){if(d<1.5&&o.y<1.2&&r<.2+v*.6)cmd(f,'punch');h.f=d>1.1?1:0;return}
  if(o.st==='down'||o.st==='rise'){h.b=d<1.3?1:0;h.f=d>2.2?1:0;return}
  if(o.st==='stun'&&d<1.6){cmd(f,o.how==='rz'&&r<.6?'upper':'punch');return}
  if(f.met>=100&&d<3.2&&r<.06+v*.1){cmd(f,'super');return}
  if(d>2.4){h.f=1;if(r<.24+v*.24)cmd(f,r<.1?'fly':'dash')}
  else if(d>1.5){if(r<.5)h.f=1;else if(r<.62+v*.12)cmd(f,pick(['kick','sweep','heavy','dash','punch']));else if(r<.84)h.b=1}
  else if(r<.26+v*.48){const u=R();cmd(f,u<.5?'punch':u<.64?'sweep':u<.8?'kick':u<.84+v*.1?'upper':'heavy')}else if(r<.8){h.b=1;h.d=R()<.25?1:0}else cmd(f,R()<.6?'bdash':'back')}

/* ================= krok ================= */
const ease=u=>1-(1-u)**2;
function step(f,dt){const o=other(f);f.t+=f.st==='stun'||f.st==='guard'?-dt:dt;f.inv-=dt;f.flash-=dt;f.fl-=dt;
  if(ph==='fight'&&!cine){if(f.ai!=null)think(f,o,dt);else{f.in.f=f.face>0?f.held.r:f.held.l;f.in.b=f.face>0?f.held.l:f.held.r;f.in.d=f.held.d}act(f)}else f.in.f=f.in.b=f.in.d=0;
  let tg=PZ.fall,w=17,z=.85;f.spin=f.flip=0;
  if(f.st==='free'){const base={...ST,...STY[f.k.id]};
    if(f.y>0){tg=f.fl>0?PZ.flo:PZ.fall;w=20}
    else{f.face=o.x>=f.x?1:-1;const v=f.in.d?0:f.in.f?3.5*f.k.v:f.in.b?-2.5*f.k.v:0;f.vx+=(v*f.face-f.vx)*Math.min(1,dt*20);f.w+=f.vx*f.face*dt*4.4;const mv=cl(Math.abs(f.vx)/2,0,1),gd=f.in.b&&(o.st==='move'||o.st==='sup')&&gap()<2.8;
      if(ph==='end'&&winner===f){tg=WIN[f.k.id];w=9}else if(f.in.d){tg=gd?PZ.cb:PZ.cr;w=34}else{const b=gd?PZ.bl:base,s=Math.sin(f.w),c=Math.cos(f.w),br=Math.sin(now*6.4+f.i*2),hop=f.k.id==='hana'?Math.abs(Math.sin(now*6.6))*.045*(1-mv):0;tg={...b,h:b.h+br*.012+Math.abs(c)*.025*mv+hop*.4,lx:b.lx+s*.24*mv,ly:Math.max(0,c)*.15*mv+hop,rx:b.rx-s*.24*mv,ry:Math.max(0,-c)*.15*mv+hop,al:b.al+br*.06,ar:b.ar-br*.07,sp:b.sp+br*.018-(f.in.f?.14*mv:0)};w=mv>.2?34:gd?44:15}}}
  else if(f.st==='move'){const m=f.mv;for(const q of m.z)if(f.t>=q[0]&&f.t<q[1]){tg=q[2];w=q[0]||m.z.length<2?78:46;z=.62}if(tg===PZ.fall&&f.y<=0){tg={...ST,...STY[f.k.id]};w=26}
    if(m.spin&&f.t<m.spin[1])f.spin=ease(cl((f.t-m.spin[0])/(m.spin[1]-m.spin[0]),0,1))*TAU*m.spin[2];if(m.flip&&f.t<m.flip[1])f.flip=cl((f.t-m.flip[0])/(m.flip[1]-m.flip[0]),0,1)*TAU*m.flip[2];
    if(m.id==='chase'){const u=ease(cl(f.t/.11,0,1));f.x=lerp(f.sx0,o.x-f.face*.92,u);f.y=Math.max(.02,lerp(f.sy0,o.y+.05,u));o.vy=Math.max(o.vy,.4);o.vx*=.9;if((f.g=(f.g||0)-dt)<0){f.g=.03;ghost(f,.24,.5)}}
    else if(!m.jump&&!(m.dmg&&f.t<m.a[0]))f.vx*=1-Math.min(1,dt*(m.go?5:16));
    if(m.go&&(f.g=(f.g||0)-dt)<0){f.g=.045;ghost(f,.2,.4)}
    strike(f,o);if(f.st==='move'&&f.t>=m.d&&(f.y<=0||m.air)){f.st='free';f.mv=null}}
  else if(f.st==='sup'){tg=f.tgt||PZ.ch;w=f.sw||40;z=.66}
  else if(f.st==='held'){tg=PZ[f.how||'s0'];w=60;z=.6}
  else if(f.st==='guard'){tg=f.in.d?PZ.cb:PZ.bl;w=60;z=.6;f.vx*=1-Math.min(1,dt*10);if(f.t<=0)f.st='free'}
  else if(f.st==='stun'){tg=PZ[f.how];w=58;z=.55;f.vx*=1-Math.min(1,dt*8);if(Math.abs(f.vx)>2.5&&R()<dt*30)dust(f.x,1,1.5);if(f.t<=0){f.st='free';f.jug=0}}
  else if(f.st==='air'){tg=PZ[f.pose||'air'];w=26;f.cork+=(f.ck||0)*dt;if(f.wall&&R()<dt*70)fx('puff',{x:f.x,y:f.y+R(.2,.9),vx:0,t:.35,s0:.2,s1:.55,solid:1,al:.6,c:'#d9c3e6'})}
  else if(f.st==='down'){tg=PZ.dn;w=30;f.vx*=1-Math.min(1,dt*7);f.cork=0;if(f.t>.34&&!f.dead){f.st='rise';f.t=0;f.inv=.55}}
  else if(f.st==='rise'){tg=f.t<.13?PZ.ri:{...ST,...STY[f.k.id]};w=26;f.vx=0;if(f.t>.27){f.st='free';f.jug=0}}
  if((f.y>0||f.vy>0)&&f.st!=='sup'&&f.st!=='held'){const g=f.st==='air'?(f.fl2>0?5:13.5+Math.min(f.jug,8)*.9):f.fl>0?4:17;f.fl2=(f.fl2||0)-dt;f.vy-=g*dt;f.y+=f.vy*dt;if(f.y<=0)land(f)}
  if(f.st!=='sup')f.x+=f.vx*dt;if(Math.abs(f.x)>WALL){f.x=cl(f.x,-WALL,WALL);if(f.st==='air'&&f.wall&&Math.abs(f.vx)>4){const s=Math.sign(f.x);f.wall=0;f.vx*=-.28;f.vy=4.6;f.pose='air';f.ck=0;f.jug++;f.svx=-14;f.svy=8;freeze(.09,.5,.09);snd.boom();fx('burst',{x:f.x+s*.2,y:f.y+.7,c:other(f).k.a,t:.25,s0:.8,s1:3});fx('ring',{x:f.x+s*.2,y:f.y+.7,c:'#fff',t:.3,s0:.4,s1:3.4,ax:.4});rocks(f.x,12,5);if(!f.dead)shoutS('Od ściany!')}else f.vx=f.st==='air'?f.vx*-.3:0}
  const n=2,h=dt/n;for(let i=0;i<n;i++)for(const q of KEYS){f.v[q]+=((tg[q]-f.p[q])*w*w-f.v[q]*2*z*w)*h;f.p[q]+=f.v[q]*h}
  f.svx+=((1-f.sx)*620-f.svx*20)*dt;f.sx=cl(f.sx+f.svx*dt,.72,1.35);f.svy+=((1-f.sy)*620-f.svy*20)*dt;f.sy=cl(f.sy+f.svy*dt,.72,1.35)}
function land(f){f.y=0;if(f.st==='air'){if(f.sl){const k=f.sl;f.sl=null;crater(f.x,k);snd.boom();freeze(.1,.8,.13);f.vy=4.4;f.y=.02;f.vx*=.4;f.pose='air';f.bn=1;f.svy=-12;f.svx=9;post.f.c.value.copy(scr(f.x,.1));post.f.lines.value=calm?0:.7;return}if(f.vy<-3.4&&!f.bn){f.bn=1;f.vy*=-.32;f.y=.01;snd.fall();dust(f.x,8,3);shake=Math.max(shake,calm?0:.035)}else{f.bn=0;f.vy=0;f.st='down';f.t=0;f.wall=0;snd.fall();dust(f.x,8,3)}}
  else{f.vy=0;f.vx*=.35;dust(f.x,4,2);f.svy=-5;f.fl=0;if(f.st==='move'){f.st='free';f.mv=null}}}
function bump(){const a=F[0],b=F[1],d=b.x-a.x,m=.66;if(cine||Math.abs(a.y-b.y)>.9||[a.st,b.st].includes('down')||Math.abs(d)>=m)return;const s=(m-Math.abs(d))/2*(d>=0?1:-1);a.x-=s;b.x+=s;for(const f of F)if(Math.abs(f.x)>WALL){const e=f.x-cl(f.x,-WALL,WALL);f.x-=e;other(f).x-=e}}
function sim(dt){if(stop>0){stop-=dt;for(const f of F){f.jx=f.flash>-.1&&f.st!=='move'&&f.st!=='sup'?R(-.034,.034):0;f.flash-=dt}return 0}
  now+=dt;pt+=dt;if(cine)cineStep(dt);const cut=cine?.ph==='cut';for(const f of F){f.jx=0;if(!(cut&&f!==cine.f))step(f,dt)}bump();
  if(ph==='intro'){if(pt>.1&&!sim.a){sim.a=1;shout(rnd>2?'Ostatnia runda':'Runda '+rnd,.95);snd.gong()}if(pt>1.05){ph='fight';pt=0;shout('Walcz!',.55);snd.ok();for(const f of F)f.buf=null}}
  if(ph==='fight'&&!cine){const c0=Math.ceil(clock);clock-=dt;const c=Math.ceil(clock);if(c!==c0){$('czas').textContent=Math.max(0,c);if(c<=10&&c>0)snd.tick()}if(clock<=0){const[a,b]=F.map(f=>f.hp/f.max);over(a===b?null:F[a>b?0:1])}}
  if(ph==='ko'&&pt>1.5){ph='end';pt=0;if(winner){winner.st='free';winner.mv=null;winner.y=Math.max(0,winner.y)}}
  if(ph==='end'&&pt>1.9&&!sim.e){sim.e=1;if(Math.max(...wins)<2)round(rnd+1);else finish()}return dt}

/* ================= poza na szkielet ================= */
function ik(q,x,y,h){const d=cl(Math.hypot(x,h-y),.16,L1+L2-.004),f=Math.atan2(x,h-y),a=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),b=Math.acos(cl((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));q.H.rotation.z=f+a;q.K.rotation.z=b-PI;return f+a+b-PI}
function setPose(f){const g=f.rig,p=f.p,z=f.k.sz,sn=Math.min(1,Math.abs(Math.sin(p.rz))*(Math.abs(p.rz)>PI/2?1.4:1));g.root.position.set(f.x+(f.jx||0),((p.h+.015)*(1-sn)+.17*sn)*z*(f.st==='air'?1:f.sy)+f.y,0);g.root.scale.set(f.face*z*f.sx,z*f.sy,z);g.body.rotation.set(0,p.yw+f.spin+f.cork,p.rz+f.flip);
  const tw=cl(p.tw,-1.6,1.6);g.s.rotation.set(0,tw*.6-p.yw,p.sp*.6);g.c.rotation.set(0,tw*.4,p.sp*.4);g.n.rotation.set(0,cl(p.hy-tw,-1.5,1.5),-p.sp*.55+p.hd);
  g.L.S.rotation.set(p.ax,0,p.al-p.sp*.3);g.L.E.rotation.z=Math.max(0,p.el);g.R.S.rotation.set(-p.bx,0,p.ar-p.sp*.3);g.R.E.rotation.z=Math.max(0,p.er);
  for(const[q,x,y,s]of[[g.l,p.lx,p.ly,-1],[g.r,p.rx,p.ry,1]]){q.H.rotation.x=-s*.07;const a=ik(q,x,y+FT,p.h);q.A.rotation.z=y>.34?-.5:-a-(y>.03?.5:0)}
  f.bk-=f.dt||0;if(f.bk<-.1)f.bk=R(1.5,4);g.face(f.st==='move'&&f.mv.dmg||f.st==='sup'?'shout':['stun','air','held','down'].includes(f.st)?'hurt':f.bk<0?'blink':'calm');g.root.updateMatrixWorld(true)}

/* ================= napisy i ekrany ================= */
function shout(t,s=1.15){const e=$('krzyk');e.replaceChildren();const a=document.createElement('span');a.textContent=t;e.append(a);clearTimeout(shout.t);shout.t=setTimeout(()=>e.replaceChildren(),s*1000)}
const shoutS=t=>{const e=$('maly');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'};
function tip(f,k,t){if(two||f.i||f.ai!=null||(said[t]=(said[t]||0)+1)>4)return;const e=$('rada');e.innerHTML=k.split(' ').map(c=>`<kbd>${c}</kbd>`).join('')+t;e.className='';void e.offsetWidth;e.className='on'}
function note(a,extra){const e=document.querySelector(`#h${a.i} .combo`);if(a.combo<2&&!extra)return;e.replaceChildren();if(a.combo>1){const b=document.createElement('b');b.textContent=a.combo;e.append(b,a.combo<5?' trafienia':' trafień')}const s=document.createElement('small');s.textContent=[extra,a.combo>1?a.cd+' obrażeń':''].filter(Boolean).join(', ');e.append(s);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),1300)}
function hud(){for(const f of F){const e=$('h'+f.i),v=`scaleX(${f.hp/f.max})`;e.querySelector('.now').style.transform=v;e.querySelector('.lag').style.transform=v;e.querySelector('.met i').style.transform=`scaleX(${f.met/100})`;e.querySelector('.met').classList.toggle('full',f.met>=100);e.style.setProperty('--a',f.k.a);e.classList.toggle('niski',f.hp<f.max*.25);const k=e.querySelector('.kto');if(k.textContent!==f.k.n){k.textContent=f.k.n;e.querySelector('.pic').style.backgroundImage=`url(${PIC[KTO.indexOf(f.k)]})`}[...e.querySelectorAll('.rundy b')].forEach((b,i)=>b.classList.toggle('ok',i<wins[f.i]))}}
const foes=()=>KTO.map((_,i)=>i).filter(i=>i!==sel[0]);
function round(n){rnd=n;clock=60;$('czas').textContent=60;const old=F;F=[mk(0,sel[0]),mk(1,two?sel[1]:foes()[lad]??3)];F.forEach((f,i)=>{if(old[i]){f.held=old[i].held;if(n>1)f.met=old[i].met}f.x*=1.25});if(!two)F[1].ai=[.25,.55,.9][lad]??.9;ph='intro';pt=0;winner=null;slow=1;slowT=0;cine=null;ink.seq=[];post.f.dark.value=0;sim.a=sim.e=0;hud()}
function fight(){wake();wins=[0,0];$('menu').hidden=$('panel').hidden=true;$('hud').hidden=$('rog').hidden=$('pad').hidden=false;paused=false;document.activeElement?.blur();round(1)}
function menu(){ph='menu';paused=false;slow=1;cine=null;$('menu').hidden=false;$('panel').hidden=$('hud').hidden=$('rog').hidden=$('pad').hidden=true;$('krzyk').replaceChildren();card()}
function panel(h,p,b,fn,list){const e=$('panel');e.hidden=false;e.querySelector('h2').textContent=h;e.querySelector('p').textContent=p;e.querySelector('.ciosy').hidden=!list;$('dalej').textContent=b;panel.fn=fn;panel.at=performance.now()}
function finish(){const w=F[wins[0]>wins[1]?0:1];if(two)panel(`Wygrywa ${w.k.n}`,`Rundy ${wins[0]}:${wins[1]}. Góra, żeby zagrać jeszcze raz.`,'Rewanż',fight);
  else if(w.i===0){lad++;if(lad>2){panel('Dach jest Twój',`${w.k.n} pokonuje wszystkich. Spróbuj innym zawodnikiem.`,'Od nowa',()=>{lad=0;fight()})}else panel('Wygrana!',`Następny czeka ${KTO[foes()[lad]].n}. Będzie trudniej.`,'Dalej',fight)}else panel('Leżysz',`${w.k.n} był lepszy. Góra, żeby wstać i spróbować znowu.`.replace('Hana był lepszy','Hana była lepsza'),'Rewanż',fight)}
function pauza(on=!paused){if(ph==='menu'||!$('panel').hidden&&!paused)return;paused=on;if(on)panel('Pauza','Kierunki są dla zawodnika po lewej. Po prawej lewo i prawo działają odwrotnie.','Wróć do walki',()=>{paused=false;$('panel').hidden=true},true);else $('panel').hidden=true}
const CI=[['→ → → → →','Seria 5 ciosów'],['↑ ↑','Kopnięcie i topór'],['↓ + →','Podcięcie'],['↓ ↑','Wybicie, potem ↑ i dobijaj'],['← →','Cios łamiący blok'],['→ + ↑','Kopniak z lotu'],['←','Blok. W ostatniej chwili: idealny'],['→ →','Doskok, a ← ← odskok'],['↓ ↓','Superatak przy pełnym pasku']];
document.querySelectorAll('.ciosy').forEach(u=>u.innerHTML=CI.map(([k,t])=>`<li><span>${k.split(' ').map(c=>c==='+'?'+':`<kbd>${c}</kbd>`).join('')}</span>${t}</li>`).join(''));
function card(fl){F=[mk(0,sel[0]),mk(1,two?sel[1]:foes()[lad]??3)];[0,1].forEach(i=>{const k=F[i].k,own=!i||two,e=$('z'+i);e.style.setProperty('--a',k.a);e.innerHTML=`${own?`<div class="wyb" role="group" aria-label="Zawodnik">${KTO.map((q,j)=>`<button id="w${i}${j}" aria-label="${q.n}" aria-pressed="${q===k}" style="--a:${q.a};background-image:url(${PIC[j]})"></button>`).join('')}</div>`:''}<h2>${k.n}<small>${k.ele}</small></h2><div class="st">${[['Pięści',k.p/1.3],['Nogi',k.q/1.3],['Tempo',k.v/1.3],['Życie',k.hp/1.2]].map(([n,v])=>`${n}<i style="--v:${Math.round((v-.45)/.55*100)}%"></i>`).join('')}</div><p>${k.o}</p>`;if(own)KTO.forEach((_,j)=>$('w'+i+j).onclick=()=>choose(i,j-sel[i]))});
  if(fl!==undefined){const f=F[fl];impact(f.x,1,f.face,1,f.k);f.st='move';f.mv=M.k1;f.t=0;f.hit=true;f.id=++uid}
  $('solo').setAttribute('aria-pressed',!two);$('duo').setAttribute('aria-pressed',two);$('nota').textContent=two?'Lewy: WASD. Prawy: strzałki. Góra zaczyna walkę.':`Strzałki albo WASD. W menu: boki wybierają, dół zmienia tryb, góra zaczyna. Walka ${Math.min(lad,2)+1} z 3. Nie reaguje? Kliknij w grę.`;try{localStorage.setItem('lomot.v2',JSON.stringify({sel,two}))}catch{}}
function choose(i,d){wake();snd.whoosh(1);sel[i]=(sel[i]+d+4)%4;if(!i)lad=0;card(i)}
function mode(v){wake();snd.tick();two=v;lad=0;card()}

/* ================= klawisze ================= */
const KEY={KeyA:[0,'l'],KeyD:[0,'r'],KeyW:[0,'u'],KeyS:[0,'d'],ArrowLeft:[1,'l'],ArrowRight:[1,'r'],ArrowUp:[1,'u'],ArrowDown:[1,'d']};
function dirDown(p,k){if(!two)p=0;if(!$('panel').hidden){if(k==='u'&&performance.now()-panel.at>450){snd.ok();$('panel').hidden=true;panel.fn()}return}
  if(ph==='menu'){if(k==='l'||k==='r')choose(p,k==='l'?-1:1);else if(k==='d')mode(!two);else{wake();snd.ok();fight()}return}const f=F[p];press(f,k);f.held[k]=1}
addEventListener('keydown',e=>{const k=KEY[e.code];if(k){e.preventDefault();if(!e.repeat){wake();dirDown(...k)}return}if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();pauza()}if((e.code==='Enter'||e.code==='Space')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)if(ph==='menu')fight();else if(!$('panel').hidden)dirDown(0,'u')}});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k&&F[0])F[two?k[0]:0].held[k[1]]=0});
addEventListener('blur',()=>{for(const f of F)f.held={l:0,r:0,u:0,d:0};if(ph==='fight')pauza(true)});
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k,off=()=>{b.classList.remove('on');if(F[0])F[0].held[k]=0};b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');wake();dirDown(0,k)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,off)});
$('start').onclick=()=>{wake();snd.ok();fight()};$('solo').onclick=()=>mode(false);$('duo').onclick=()=>mode(true);$('dalej').onclick=()=>{$('panel').hidden=true;panel.fn()};$('domenu').onclick=menu;$('pauza').onclick=()=>pauza(true);
$('dzwiek').onclick=e=>{loud=!loud;if(out)out.gain.value=loud?.9:0;e.currentTarget.textContent='Dźwięk: '+(loud?'tak':'nie');e.currentTarget.setAttribute('aria-pressed',loud);e.currentTarget.blur()};

/* ================= kamera i obraz ================= */
const cp={x:0,y:1.6,z:7,tx:0,ty:1};let vw=0,vh=0,dpr=Math.min(devicePixelRatio||1,2),lagN=0,lagT=0;
const scr=(x,y)=>{FQ.set(x,y,0).project(cam);return{x:cl(FQ.x*.5+.5,0,1),y:cl(FQ.y*.5+.5,0,1)}};
function size(force){const w=innerWidth,h=innerHeight;if(w===vw&&h===vh&&!force)return;vw=w;vh=h;ren.setPixelRatio(dpr);ren.setSize(w,h,false);post.size(Math.round(w*dpr),Math.round(h*dpr));cam.aspect=w/h;post.f.as.value=w/h}
function view(dt){size();const a=F[0],b=F[1],mid=(a.x+b.x)/2,g=gap(),as=cam.aspect,ty0=(a.y+b.y)/2,fit=w=>w/2/Math.tan(36*PI/360)/as;let x=mid,y=1.35+ty0*.7,z=cl(fit(g+2.3),4.1,13),tx=mid,ty=1.02+ty0*.85,k=7;
  if(ph==='menu'){z=Math.max(fit(4.2),as<.8?7.6:6.4);x=Math.sin(now*.35)*.5;y=1.2;tx=0;const q=$('dol').offsetHeight/vh;ty=.98-q*z*Math.tan(36*PI/360)*.92}
  if(ph==='intro'){const u=cl(pt/1,0,1),e=1-(1-u)**3;x+=(1-e)*3.6;z+=(1-e)*2.2;y-=(1-e)*.7}
  if(cine){const f=cine.f,o=cine.o;if(cine.ph==='cut'){x=f.x+f.face*1.4;tx=f.x+f.face*.3;z=Math.max(fit(1.9),2.9);y=1;ty=1.05;k=11}else if(cine.ph==='hits'||cine.ph==='wind'){x=o.x+Math.sin(cine.t*3)*.8;tx=o.x;z=Math.max(fit(2.9),3.7);y=.9;ty=1+o.y*.5;k=10}else{z*=1.12;k=9}}
  if(ph==='ko'&&winner){const l=other(winner);x=l.x-winner.face*1.6;tx=(l.x+mid)/2;z=Math.max(fit(3),4.4);y=.75;ty=.85+l.y*.6;k=5}
  if(ph==='end'&&winner){x=winner.x+winner.face*1.1;tx=winner.x;z=Math.max(fit(2),3.4);y=1.05;ty=1.12;k=5}
  const e=1-Math.exp(-dt*k);for(const[n,v]of[['x',x],['y',y],['z',z],['tx',tx],['ty',ty]])cp[n]+=(v-cp[n])*e;const d=q=>Math.exp(-dt*q);shake*=d(9);punch*=d(8);roll*=d(9);const s=shake;
  cam.fov=36-punch*7;cam.updateProjectionMatrix();cam.position.set(cp.x+R(-s,s),cp.y+R(-s,s),cp.z);cam.lookAt(cp.tx+R(-s,s)*.6,cp.ty,0);cam.rotateZ(roll);key.position.x=mid+3.5;key.target.position.x=mid;
  const u=post.f;u.lines.value*=d(9);u.flash.value*=d(14);u.ab.value=calm?0:Math.min(ink.seq.length?.05:.1,punch*.07+u.lines.value*.025);if(cine?.ph==='cut'&&!calm){u.lines.value=.85;u.c.value.copy(scr(cine.f.x,1.1))}if(cine?.ph==='rush'&&!calm)u.lines.value=.6;u.seed.value=Math.floor(now*24+pt)%97+1}
function paint(dt,real){for(const f of F){f.dt=dt;setPose(f);const u=f.rig.u;u.flash.value=f.flash>0?.85:0;u.fc.value.set(f.flash>0?'#ffffff':f.k.a);f.rig.ol.lc.value.set('#170b26');
    for(const c of f.rig.cloth)c.step(Math.min(1/60,Math.max(dt,.0012)),now);
    const au=auras[f.i].material.uniforms,rage=f.hp<f.max*.25&&f.hp>0,want=f.st==='sup'?1.15:ph==='fight'?(rage?.5:f.met>=100?.36:0):0;au.k.value+=(want-au.k.value)*Math.min(1,real*9);au.t.value=now;au.c.value.set(rage&&f.st!=='sup'?'#ff2a3a':f.k.a);au.c2.value.set(f.k.a2);auras[f.i].position.set(f.x,f.y+1.28,-.3);auras[f.i].visible=au.k.value>.01&&env.visible;
    const m=f.mv,on=f.st==='sup'&&cine?.ph!=='cut'?f.mvF:m&&m.dmg&&f.st==='move'&&f.t>m.a[0]-.05&&f.t<m.a[1]+.07?m.f:null;if(on&&stop<=0){const g=f.rig,[i,o]=on==='L'?[g.L.S,g.L.F]:on==='R'?[g.R.S,g.R.F]:on==='l'?[g.l.H,g.l.A]:[g.r.H,g.r.A];i.getWorldPosition(FP);o.getWorldPosition(FQ);const e=FQ.clone().sub(FP);FQ.addScaledVector(e,on==='L'||on==='R'?.16:.12);FP.addScaledVector(e,.45);luk[f.i].add(FP,FQ)}luk[f.i].draw(!!on||stop>0,f.k.a,on||luk[f.i].p.length?1:0)}
  const inked=inkStep(real,F);envStep(stop>0?dt*.25:dt,now);if(inked)for(const a of auras)a.visible=false;
  if(ph!=='menu')for(const f of F)if(f.shown!==f.hp||f.shm!==(f.met|0)){f.shown=f.hp;f.shm=f.met|0;hud()}}
let last=0,acc=0;const DT=1/120;
function frame(dt){if(!paused){if(slowT>0){slowT-=dt}else slow+=(1-slow)*Math.min(1,dt*9);acc=Math.min(acc+dt*slow,.1);let adv=0;while(acc>=DT){adv+=sim(DT);acc-=DT}view(dt);paint(adv,dt);post.draw()}}
function tick(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;frame(dt);
  if(!paused&&dt>0&&!document.hidden){lagT+=dt;if(++lagN>=70){const f=lagN/lagT;if(f<48&&dpr>.75){dpr=Math.max(.75,dpr*.82);size(true);if(f<34&&key.shadow.mapSize.x>1024){key.shadow.mapSize.set(1024,1024);key.shadow.map?.dispose();key.shadow.map=null}}lagN=lagT=0}}
  if(!window.lomotTest)requestAnimationFrame(tick)}
function portrety(){const n=960,m=480,c=document.createElement('canvas');c.width=c.height=m;const g=c.getContext('2d'),pc=new T3.PerspectiveCamera(21,1,.1,40);ren.setPixelRatio(1);ren.setSize(n,n,false);env.visible=false;KTO.forEach((k,i)=>{const f=mk(0,i);f.x=0;Object.assign(f.p,{hy:-.75,tw:-.5});setPose(f);for(let q=0;q<40;q++)for(const t of f.rig.cloth)t.step(1/60,q/60);const p=f.rig.h.getWorldPosition(V3());pc.position.set(p.x+.95,p.y+.02,p.z+1.55);pc.lookAt(p.x-.01,p.y-.0,p.z);sc.background=new T3.Color(k.a).multiplyScalar(.42);ren.setRenderTarget(null);ren.render(sc,pc);g.imageSmoothingQuality='high';g.drawImage(ren.domElement,0,0,m,m);PIC[i]=c.toDataURL('image/jpeg',.9);f.rig.show(false)});env.visible=true;vw=0}
function start(d){let s=d&&d.sel?d:null;if(!s)try{s=JSON.parse(localStorage.getItem('lomot.v2')||'null')}catch{s=null}if(s&&Array.isArray(s.sel)){sel=s.sel.map(v=>cl(v|0,0,3));two=!!s.two;lad=cl(s.lad|0,0,2)}
  window.claude?.hot?.snapshot?.(()=>({sel,two,lad}));portrety();for(const f of F)f.rig?.show(false);menu();size(true);view(9);$('czekaj').hidden=true;try{window.focus()}catch{}requestAnimationFrame(tick)}
setTimeout(()=>window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{}),30);
