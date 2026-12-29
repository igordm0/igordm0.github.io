/* Sreken: walka. Kazdy cios to nagrany ruch, dociagniety tak, zeby trafial tam, gdzie widac.
   Gracz bije z ziemi. Przeciwnik wybity w gore leci caly czas: ma predkosc, obrot i bezwladne konczyny, nic nie zastyga. */
const DT=1/120,GR=6.2;/* pol szerokosci areny */
const KK={u:'#ffc61a',r:'#f3332d',d:'#54c424',l:'#1f8bff',a:'#f2e6c8',b:'#b57bff',c:'#ff8a1f'},KIER=['u','r','d','l'],GUZ=['a','b','c'],LIT={a:'Z',b:'X',c:'C'};
const OBR={h:'d',m:'l',l:'u',x:'l'};/* poziom ciosu -> obrona */
/* start: czas do trafienia, rec: po trafieniu, mc: sila uderzenia 0-3 */
const CIOS={prostyL:{s:.105,rec:.15,mc:0},jab:{s:.10,rec:.15,mc:0},prostyR:{s:.11,rec:.16,mc:0},cross:{s:.125,rec:.19,mc:1},sierp:{s:.14,rec:.22,mc:1},over:{s:.16,rec:.26,mc:2},hak:{s:.17,rec:.28,mc:2},oizuki:{s:.17,rec:.24,mc:2},nisko:{s:.17,rec:.24,mc:1},kopL:{s:.135,rec:.20,mc:1},kopR:{s:.14,rec:.20,mc:1},kopB:{s:.14,rec:.2,mc:1},pilka:{s:.17,rec:.24,mc:1},przedni:{s:.17,rec:.28,mc:2},boczny:{s:.18,rec:.30,mc:2},okrezny:{s:.19,rec:.32,mc:3},okreznyL:{s:.19,rec:.32,mc:3},lot:{s:.32,rec:.32,mc:3},motyl:{s:.40,rec:.42,mc:3},wir:{s:.48,rec:.34,mc:3},flash:{s:.26,rec:1.1,mc:3},gwiazda:{s:.42,rec:.4,mc:3},capo:{s:.5,rec:.5,mc:3}};
/* style: postawa, serie na reke (a), noge (b) i ciezkie (c), kolejne ciosy zrywu */
const STYL={
 nika:{id:'idB',a:['prostyL','cross','~hak2','sierp'],b:['kopL','~boczny','okrezny','zlot'],c:['bokL','dwojka','~okreznyL'],z:['jab','cross','kopL','kopR','okreznyL','boczny','przedni'],fin:'motyl',win:'flak',we:'salto'},
 rei:{id:'idA',a:['jab','cross','sierp','hak'],b:['kopLw','boczny','okreznyL','lot'],c:['przedni','over','okrezny'],z:['jab','cross','sierp','hak','przedni','boczny','okrezny'],fin:'lot',win:'triumf',we:'bieg'},
 byk:{id:'ready',a:['jab','over','sierp','oizuki'],b:['kolano','przedni','depcze','boczny'],c:['obuch','glowka','barkiem'],z:['over','sierp','hak','oizuki','over','przedni','sierp'],fin:'over',win:'triumf',we:'macho'},
 mira:{id:'idC',a:['prostyL','prostyR','~zamach','lokiec'],b:['kopL','kopR','okreznyL','~okrezny'],c:['bokL','nozyce','okrezny'],z:['prostyL','prostyR','kopL','kopR','okrezny','pilka','okreznyL'],fin:'wir',win:'taniec',we:'flak'},
 kobra:{id:'gard',a:['jab','cross','lokiec','hak2'],b:['kopL','kopR','boczny','okrezny'],c:['przedni','mlyn','okreznyL'],z:['kopL','kopR','okrezny','boczny','okreznyL','przedni','kopB'],fin:'capo',win:'poza1',we:'gwiazda'},
 viktor:{id:'kata',a:['jab','cross','ciecie','oizuki'],b:['przedni','trzon','boczny','okrezny'],c:['dlonie','over','boczny'],z:['cross','oizuki','przedni','boczny','hak','okrezny','over'],fin:'boczny',win:'poza1',we:'macho'},
 kain:{id:'reka',a:['cross','hak','~cross','over'],b:['boczny','~okrezny','okreznyL','pieta'],c:['dlonie','hak','motyl'],z:['cross','hak','boczny','okreznyL','oizuki','okrezny','motyl'],fin:'flash',win:'triumf',we:'macho'}};
const IMIE={nika:['Nika','Złota pięść','#ffd23a'],rei:['Rei','Ulica Czerwona','#ff3a3a'],byk:['Byk','Bramkarz z poziomu −3','#e8803a'],mira:['Mira','Ostatnie metro','#ff4aa8'],kobra:['Kobra','Ogień z huty','#ffb820'],viktor:['Viktor','Właściciel miasta','#e8e0d0'],kain:['Kain','Ten spod miasta','#ff2030']};
/* bossowie: a = ataki [ciosy: ruch, poziom, zapowiedz, obrazenia], d = zasieg, w = waga, f = od fazy */
const BOSS={
 byk:{gd:.06,pan:.15,zo:11,hp:900,eq:120,ws:0.55,lim:26,si:1,my:[.75,1.25],v:1.25,mus:0,a:[{s:[['over','m',.78,9]],d:[0,2],w:3},{s:[['sierp','h',.80,9]],d:[0,2],w:2},{s:[['pilka','l',.82,7]],d:[0,2],w:2},{s:[['oizuki','m',.76,10]],d:[1.3,3.4],w:2},{s:[['lot','x',1.05,14]],d:[2.1,9],w:2},{s:[['cross','m',.62,7],['over','m',.52,9]],d:[0,2],w:2,f:1}]},
 mira:{gd:.16,pan:.35,zo:10,hp:1080,eq:130,ws:0.7,lim:23,si:1.05,my:[.5,.95],v:2,mus:1,a:[{s:[['prostyL','m',.56,5],['prostyR','m',.34,5],['kopL','m',.40,7]],d:[0,2],w:3},{s:[['okreznyL','h',.62,9]],d:[0,2.2],w:2},{s:[['pilka','l',.62,6],['okrezny','h',.52,9]],d:[0,2],w:2},{s:[['wir','x',.98,13]],d:[1.4,9],w:2},{s:[['kopR','m',.5,6],['pilka','l',.48,6],['okreznyL','h',.5,9]],d:[0,2],w:2,f:1}]},
 rywal:{gd:.20,pan:.45,zo:9,hp:1260,eq:140,ws:0.8,lim:21,si:1.15,my:[.45,.9],v:2.1,mus:2,a:[{s:[['jab','m',.50,5],['cross','m',.32,6],['okrezny','h',.48,9]],d:[0,2],w:3},{s:[['boczny','m',.54,9]],d:[.8,2.6],w:2},{s:[['nisko','l',.58,7],['hak','m',.44,9]],d:[0,2],w:2},{s:[['lot','x',.88,14]],d:[1.8,9],w:2},{s:[['kopL','m',.48,6],['kopR','m',.34,6],['pilka','l',.44,6],['okrezny','h',.46,10]],d:[0,2],w:2,f:1}]},
 kobra:{gd:.24,pan:.55,zo:9,hp:1420,eq:150,ws:0.85,lim:19,si:1.25,my:[.42,.85],v:2.1,mus:3,a:[{s:[['okrezny','h',.54,9],['okreznyL','h',.46,9]],d:[0,2.2],w:3},{s:[['kopL','m',.46,7],['pilka','l',.44,7]],d:[0,2],w:2},{s:[['gwiazda','x',.86,13]],d:[.9,3],w:2},{s:[['capo','x',.92,15]],d:[0,2.4],w:2,f:1},{s:[['przedni','m',.48,8],['boczny','m',.42,9]],d:[.6,2.6],w:2},{s:[['pilka','l',.46,7],['pilka','l',.4,7],['okrezny','h',.44,10]],d:[0,2],w:2,f:1}]},
 viktor:{gd:.32,pan:.60,zo:8,hp:1600,eq:160,ws:0.9,lim:18,si:1.3,my:[.4,.8],v:1.8,mus:4,a:[{s:[['oizuki','m',.50,9],['przedni','m',.40,9]],d:[0,2.6],w:3},{s:[['cross','m',1.02,11]],d:[0,2],w:2},{s:[['boczny','m',.46,9],['okrezny','h',.44,10]],d:[.5,2.6],w:2},{s:[['nisko','l',.48,8],['nisko','l',.72,8]],d:[0,2],w:2},{s:[['oizuki','x',.80,15]],d:[1,3.6],w:2},{s:[['jab','m',.4,6],['cross','m',.3,7],['pilka','l',.40,7],['boczny','m',.42,11]],d:[0,2],w:2,f:1}]},
 kain:{gd:.34,pan:.70,zo:8,hp:1900,eq:170,ws:1,lim:16,si:1.35,my:[.34,.72],v:2.2,mus:5,a:[{s:[['cross','m',.44,8],['hak','m',.36,9],['okrezny','h',.44,11]],d:[0,2.2],w:3},{s:[['boczny','m',.46,10],['pilka','l',.42,8]],d:[.5,2.6],w:2},{s:[['fala','l',.66,11]],d:[1.8,9],w:3},{s:[['lot','x',.76,15]],d:[1.6,9],w:2},{s:[['fala','l',.56,9],['fala','l',.5,9],['lot','x',.72,15]],d:[1.4,9],w:2,f:1},{s:[['motyl','x',.80,15],['okreznyL','h',.5,11]],d:[0,2.6],w:2,f:1},{s:[['jab','m',.36,6],['cross','m',.28,7],['pilka','l',.36,8],['okrezny','h',.4,10],['hak','m',.4,11]],d:[0,2.2],w:2,f:1}]}};
let now=0,rt=0,ph='tytul',stop=0,slow=1,slowT=0,wstrz=0,H=null,B=null,M={},kam=null,hint=null,qte=null,stat={},paused=false,uiH=null,combo={n:0,t:0,d:0},P,pocs=[],kbx=0;
const U=k=>P.ulep[k]||0;
const PUSTE=()=>({l:0,r:0,u:0,d:0,a:0,b:0,c:0});
function mk(id,x,face,boss){const m=M[id],f={id,m,x,y:0,z:0,vx:0,vy:0,face,st:'free',t:0,boss,held:PUSTE(),c:0,inv:0,blysk:0,S:STYL[id],bt:9,bl:.1,w:m.noga/9.3,sm:M[id].smuga,lim:0,lot:null,re:null,wiele:[],kol:[],zo:0};m.of.fill(0);m.ov.fill(0);m.ad.fill(0);m.adc.fill(0);m.swieze=1;m.bezwl=0;m.u.zar.value=0;m.u.blysk.value=0;m.pokaz(true);ruch(f,f.S.id,{loop:1,bl:0});krokAnim(f,0);return f}
/* ================= ruch ================= */
const TK=(k)=>(k.T-1)/k.fps;
/* n: ruch; od/do: wycinek, rate, loop, pp: tam i z powrotem, hit: sekundy do trafienia, zam: zamach (dlugi, z zatrzymanym w napieciu cialem, a sam cios w normalnym tempie) */
function ruch(f,n,o={}){const k=KLIP[n],m=f.m;m.c.q.set(m.a.q);m.c.p.set(m.a.p);f.bt=0;f.bl=o.bl??.09;f.an={k,n,t:o.od||0,rate:o.rate??1,loop:o.loop,pp:o.pp??o.loop,hit:o.hit,zam:o.zam,do:o.do??TK(k),rm:o.rm??!o.loop,z:o.z??1};const a=f.an;if(o.hit){a.h=k.h/k.fps;a.tau=0;if(o.zam){a.s0=Math.min(.21,o.hit*.6);a.hA=Math.max(0,a.h-a.s0*1.25);a.h0=Math.max(0,a.hA-.34);a.ti=R(3)}else a.h0=Math.max(0,a.h-Math.max(o.hit*1.5,.22))}probka(k,a.hit?a.h0:a.t,m.b);f.px=m.b.p[0];f.pz=m.b.p[2]}
function czasKlipu(a,dt){if(a.hit){a.tau+=dt*a.rate;const T=a.hit,s=a.tau;if(s>=T)return a.h+(s-T)*1.05;if(a.zam){const w=T-a.s0;if(s<w){const u=1-s/w;return a.hA-(a.hA-a.h0)*u*u*u}return a.hA+(a.h-a.hA)*Math.pow((s-w)/a.s0,1.3)}return a.h0+(a.h-a.h0)*Math.pow(s/T,1.4)}a.t+=dt*a.rate;let t=a.t;if(a.loop){const D=TK(a.k);if(a.pp){const q=t%(2*D);t=q<D?q:2*D-q}else t%=D}return t}
const PL={};for(const n in POZY)PL[n]={q:new Float32Array(POZY[n]),p:new Float32Array(3)};
const LEZ=.145;/* wysokosc bioder nad ziemia, gdy cialo lezy */
const TRZYMA={blok:1,gard:1,kuc:1},STATYKA={lezy:1,ko:1,wst:1,skok:1,lot:1,cios:1,zam:1};
function krokAnim(f,dt){const m=f.m;if(f.lot)pozaLotu(f,dt);else{const a=f.an;let t=czasKlipu(a,dt);if(!a.loop&&t>=a.do){const e=t-a.do;if(TRZYMA[f.st])/* garda i przysiad oddychaja */t=a.do-.075*(.5-.5*Math.cos(e*5.2));else{t=a.do;if(a.rate>0&&!STATYKA[f.st]&&e>.02){ruch(f,f.S.id,{loop:1,bl:.22});return krokAnim(f,dt)}}}a.ct=t;probka(a.k,t,m.b);if(a.zam&&a.tau<a.hit-a.s0){const w=sm(.12,.80,a.tau/(a.hit-a.s0)),ki=KLIP[f.S.id],D=TK(ki),q=(a.ti+a.tau)%(2*D);probka(ki,q<D?q:2*D-q,m.d);m.d.p[0]=m.b.p[0];if(w<1)mieszaj(m.d,m.b,w,m.b);const dr=w*.012;m.of[Kn.Spine1*3]=Math.sin(now*47)*dr;m.of[Kn.Spine1*3+1]=Math.sin(now*39)*dr}const x=m.b.p[0];if(a.rm&&!(a.hit&&a.tau<a.hit)){const d=(x-f.px)*m.noga*.1;if(Math.abs(d)<.3)f.x+=d*f.face}f.px=x;m.b.p[0]=0;/* zejscie w bok jest ograniczone, inaczej nastepny cios szarpalby postac z powrotem do osi walki */m.b.p[2]=.20*Math.tanh((m.b.p[2]-f.pz)*a.z*3)}
  f.bt+=dt;const u=f.bl>0?cl(f.bt/f.bl):1;if(u<1)mieszaj(m.c,m.b,u*u*(3-2*u),m.a);else{m.a.q.set(m.b.q);m.a.p.set(m.b.p)}m.spr(dt);krokRe(f,dt)}
/* ---------- lot: predkosc, obrot calego ciala i bezwladne konczyny ---------- */
const _q1=new T3.Quaternion,_q2=new T3.Quaternion;
function pozaLotu(f,dt){const L=f.lot,m=f.m;L.vs+=(-L.s*88-L.vs*6.5)*dt;L.s=cl(L.s+L.vs*dt,-1.3,1.3);L.vp+=((L.cel-L.prz)*L.kp-L.vp*L.dp)*dt;L.prz+=L.vp*dt;L.vw+=((L.cew-L.wir)*26-L.vw*7)*dt;L.wir+=L.vw*dt;const s=L.s+.16*Math.sin(now*8+L.fz);mieszaj(PL.lotB,s>0?PL.lotA:PL.lotC,Math.min(1,Math.abs(s)),m.b);m.b.p[0]=0;m.b.p[2]=0;m.b.p[1]=(LEZ*10-m.podn)/m.noga;_q1.setFromAxisAngle(_n.set(0,0,1),L.prz);_q2.setFromAxisAngle(_n.set(0,1,0),L.wir);_q1.multiply(_q2).multiply(_q2.set(m.b.q[0],m.b.q[1],m.b.q[2],m.b.q[3]));m.b.q[0]=_q1.x;m.b.q[1]=_q1.y;m.b.q[2]=_q1.z;m.b.q[3]=_q1.w}
/* wyrzuc w powietrze: y liczone od pozycji lezacej, wiec start jest dokladnie tam, gdzie teraz sa biodra */
function lec(f,o){const m=f.m,byl=f.lot,y=byl?f.y:Math.max(.02,(m.a.p[1]*m.noga+m.podn)*.1+f.y-LEZ);if(!byl){m.c.q.set(m.a.q);m.c.p.set(m.a.p);m.c.p[1]-=(y-f.y)*10/m.noga;m.a.p[1]=m.c.p[1];f.bt=0;f.bl=.085;f.zo=0;f.lot={g:15,prz:0,vp:0,s:0,vs:0,wir:0,vw:0,cel:1.45,cew:0,kp:34,dp:7.5,odb:0,fz:R(6),t:0}}const L=f.lot;f.y=o.miny!=null?Math.max(y,o.miny):y;f.vy=o.vy??f.vy;if(o.vx!=null)f.vx=o.vx;L.vs+=o.vs||0;L.vp+=o.vp||0;if(o.cel!=null)L.cel=o.cel;if(o.cew)L.cew+=o.cew;if(o.kp)L.kp=o.kp;L.sc=0;L.odb=0;if(o.bound!=null)L.bound=o.bound;if(f.st!=='ko')f.st='lot';f.t=0;f.re=null;f.sm.on=0;return L}
function krokLotu(f,dt){const L=f.lot;L.t+=dt;if(L.sc>0){/* przyklejony do sciany, zsuwa sie */L.sc-=dt;f.vx=0;if(L.scT==null)L.scT=Math.max(f.y,.62);L.scT=Math.max(.28,L.scT-dt*.55);f.y+=(L.scT-f.y)*Math.min(1,dt*22);if(L.sc<=0){L.sc=0;L.poSc=1;f.vy=-.4;L.cel=.35;L.kp=30}return}
  f.vy-=L.g*dt;f.y+=f.vy*dt;if(Math.abs(f.x)>=GR-.02&&Math.abs(f.vx)>3&&!L.bylSc&&f.y>.12&&f.vx*f.x>0){sciana(f);return}
  if(L.poSc&&f.y<=.02){f.y=0;f.vy=0;f.lot=null;f.vx=0;if(f.st!=='ko')f.st='lezy';f.t=0;f.siedzi=1;f.bl=.12;ruch(f,'wst',{od:0,rate:0,bl:.14,rm:0});kurz(f.x,6);dz.upadek();return}
  if(f.y<=0&&f.vy<0){f.y=0;const v=-f.vy;if(L.bound){/* odbicie od ziemi: seria trwa dalej */L.bound=0;f.vy=4.9;f.vx=f.face*-.6;L.vs+=9;L.cel=1.35;krater(f.x,.8);dz.upadek();mocno(.05);return}
    if(!L.odb&&v>3.4){L.odb=1;f.vy=v*.27;f.vx*=.6;L.vs+=5;L.cel=1.5;kurz(f.x,8,1.2);dz.upadek();wstrz=Math.max(wstrz,.02);if(f.st==='ko'&&v>4)krater(f.x,.9);return}
    f.vy=0;f.lot=null;f.siedzi=0;if(f.st!=='ko')f.st='lezy';f.t=0;ruch(f,'padT',{od:TK(KLIP.padT)-.16,rate:1,bl:.13,rm:0});kurz(f.x,5);if(!L.odb)dz.upadek()}}
function sciana(f){const L=f.lot;L.bylSc=1;L.sc=.46;L.cel=.10;L.kp=160;L.dp=20;L.vs+=7;L.cew=Math.round(L.wir/TAU)*TAU;f.x=Math.sign(f.x)*(GR-.02);L.scT=null;f.vy=0;f.vx=0;dz.huk();gruz(f.x,12,f.y+.6);kurz(f.x,8,1.3,f.y+.4);fx('krag',{x:f.x,y:f.y+.4,z:.1,T:.4,s0:.3,s1:3.2,c:'#ffd0a0',szyb:1});wstrz=Math.max(wstrz,.08);mocno(.07,.5,.16);if(f===B&&ph==='walka'){f.hp=Math.max(1,f.hp-14);f.zo=Math.max(0,f.zo-3);napis('O ścianę!','#ff9a2a');combo.n++;combo.t=2.4;uiCombo()}}
/* ---------- reakcje na cios: cialo oddaje, stopy zostaja na ziemi ---------- */
const RE={
 g:{H:[0,0,.12],p:[-.10,-.05],Lo:[-.10],Sp:[-.16],S1:[-.24],N1:[-.32],N2:[-.28],He:[-.36],LA:[-.5,0,.40],RA:[-.4,0,-.5]},
 h:{H:[0,-.10,.05],p:[-.07,-.05],Lo:[.04,.12],Sp:[.02,.24,.10],S1:[.04,.38,.16],N1:[.05,.36,.10],N2:[0,.36,.08],He:[.06,.50,.14],LA:[-.2,0,.45],RA:[-.3,0,-.25]},
 b:{H:[0,0,-.16],p:[-.17,-.11],Lo:[.26],Sp:[.34],S1:[.30],N1:[-.05],N2:[.05],He:[.16],LA:[-.45,0,-.10],RA:[-.45,0,.10]},
 n:{H:[.12,.12,-.12],p:[-.05,-.15],Lo:[.18],Sp:[.12,0,.12],S1:[.10,0,.10],N1:[-.1],He:[.12],LA:[-.3,0,.5],RA:[-.2,0,-.5]},
 s:{H:[0,0,.20],p:[-.24,-.12],Lo:[-.14],Sp:[-.22],S1:[-.30],N1:[-.34],N2:[-.30],He:[-.40],LA:[-.8,0,.55],RA:[-.7,0,-.6]},
 o:{H:[0,0,-.05],p:[-.05,-.05],Lo:[.06],Sp:[.10],S1:[.08],N1:[.10],He:[.10],LA:[-.25,0,-.1],RA:[-.25,0,.1]}};
const REK={Lo:'LowerBack',Sp:'Spine',S1:'Spine1',N1:'Neck',N2:'Neck1',He:'Head',LA:'LeftArm',RA:'RightArm'};
function reaguj(f,typ,sila=1,str=1,T=.34){f.re={d:RE[typ],w:sila*(calm?.7:1),s:str,t:0,T}}
function krokRe(f,dt){const m=f.m,r=f.re,C=m.ad;C.fill(0);let k=11;if(r&&!f.lot){r.t+=dt;const T=r.T;const e=(r.t<T*.42?1:1-sm(T*.42,T*1.05,r.t))*r.w;if(e<=0)f.re=null;else{k=r.t<.07?46:16;const d=r.d;C[0]=d.H[0]*e*r.s;C[1]=d.H[1]*e*r.s;C[2]=d.H[2]*e;C[NK*3]=d.p[0]*e;C[NK*3+1]=d.p[1]*e;for(const q in REK){const v=d[q];if(!v)continue;const i=Kn[REK[q]]*3;C[i]=v[0]*e;C[i+1]=(v[1]||0)*e*r.s;C[i+2]=(v[2]||0)*e*(q[1]==='A'?1:r.s)}}}const u=1-Math.exp(-dt*k),A=m.adc;let s=0;for(let i=0;i<A.length;i++){A[i]+=(C[i]-A[i])*u;s+=Math.abs(A[i])}m.adj=s>.003&&!f.lot}
const dist=()=>Math.abs(B.x-H.x);
const wolny=f=>f.st==='free'||f.st==='chod';
const lezacy=f=>['lot','lezy','wst','ko'].includes(f.st);
function idle(f,bl=.14){f.st='free';f.t=0;f.kl='';ruch(f,f.S.id,{loop:1,bl})}
/* krok dopasowany do predkosci, zeby stopy sie nie slizgaly */
const PRED={};const tempo=(f,n,v)=>{const q=PRED[n]??(PRED[n]=Math.abs(KLIP[n].dx||0)*.1/TK(KLIP[n])||1.2);return cl(Math.abs(v)/(q*f.w),.6,2.6)};
function idz(f,kl,v,bl=.12){if(f.st!=='chod'||f.kl!==kl){f.st='chod';f.kl=kl;ruch(f,kl,{loop:1,pp:0,rate:tempo(f,kl,v),bl,rm:0})}else f.an.rate=tempo(f,kl,v)}
/* cios: cialo jest dociagane dokladnie do odleglosci, z ktorej konczyna trafia */
function uderz(f,g,n,o={}){const c=CIOS[n],k=KLIP[n],s=o.s||c.s;f.st='cios';f.t=0;f.re=null;f.mv={...c,n:0,k:n,s,dm:o.dm,lv:o.lv||'m',ef:o.ef,ost:o.ost};f.tr=0;f.face=g.x>f.x?1:-1;ruch(f,n,{hit:s,zam:o.zam,bl:o.zam?.12:Math.min(.08,s*.6)});f.zas=o.zas??1.1;f.sm.start(o.kol||f.kol||'#ffe0a0');if(!o.cicho)dz.swist(c.mc);f.m.krzyk=Math.max(f.m.krzyk,c.mc>1?s+.16:0)}
const zasieg=f=>Math.max(.56,f.an.k.z*.1*f.w+.12);
/* dociagniecie w trakcie rozbiegu */
function dobieg(f,g,dt,od=0,vmx=15){const s=f.mv.s,zo=s-f.t;if(zo<=0||f.t<od*s)return;const cel=g.x-f.face*(zasieg(f)+(g.lot?.20:0)),d=cl(cel-f.x,-1.0,f.zas),u=Math.min(1,dt/Math.max(zo,dt));let v=(d*f.face>0||Math.abs(d)<.75?d*u:0);if(d*f.face<0)v*=.8;f.x+=cl(v,-vmx*dt,vmx*dt)}
const LK={LeftHand:'LeftForeArm',RightHand:'RightForeArm',LeftFoot:'LeftLeg',RightFoot:'RightLeg'};
function smuga(f){const s=f.sm;if(!s.on)return;const k=f.an.k;if(k.l==null){s.on=0;return}const n=KO[k.l],n2=LK[n]||KO[RO[Kn[n]]],r=n.includes('Foot');f.m.kosc(n,_a,0,r?-.3:0,r?.9:0);f.m.kosc(n2,_b,0,0,0);_b.lerp(_a,.45);s.punkt(_a,_b)}
/* ================= trafienia ================= */
const mocno=(s,sl,st)=>{stop=Math.max(stop,s);if(sl){slow=Math.min(slow,sl);slowT=Math.max(slowT,st||.2)}};
function iskry(x,y,z,mc,k,kr,mal){const n=8+mc*7;if(mal){fx('gwiazda',{x,y,z:z+.1,T:.10,s0:.16,s1:.40+mc*.12,c:k,szyb:1,a:.7});for(let i=0;i<6;i++){const a=R(TAU);fx('kreska',{x,y,z,vx:Math.cos(a)*6+kr*4,vy:Math.sin(a)*6+1.4,g:11,op:1.8,T:R(.2,.4),s0:R(.2,.4),s1:.04,c:i%2?k:'#fff8d8',wzdl:1,asp:.5})}return}fx('gwiazda',{x,y,z:z+.12,T:.07+mc*.02,s0:.14+mc*.08,s1:.26+mc*.14,c:'#fff',szyb:1,a:.8});fx('gwiazda',{x,y,z:z+.1,T:.13+mc*.03,s0:.18+mc*.11,s1:.42+mc*.20,c:k,szyb:1,a:.7});fx('krag',{x,y,z:z+.05,T:.20+mc*.06,s0:.2,s1:.7+mc*.5,c:k,szyb:1,asp:.8,a:.34+.06*mc});fx('plama',{x,y,z,T:.18,s0:.8+mc*.35,s1:.3,c:k,a:.28});for(let i=0;i<n;i++){const a=R(TAU),v=R(2,6+mc*2.4);fx('kreska',{x,y,z,vx:Math.cos(a)*v+kr*3,vy:Math.sin(a)*v+1.4,vz:R(-1,2),g:11,op:1.8,T:R(.2,.5),s0:R(.2,.42),s1:.04,c:i%3?k:'#fff8d8',wzdl:1,asp:.5})}if(mc>1)for(let i=0;i<4;i++)fx('prad',{x:x+R(-.2,.2),y:y+R(-.2,.2),z:z+.1,T:R(.1,.22),s0:R(.5,.9),s1:R(.6,1.1),c:'#bfe0ff',w:i*.03})}
function kurz(x,n=4,s=1,y=0){for(let i=0;i<n;i++){const k=i%2?1:-1;fx('dym',{x:x+k*R(.05,.2),y:y+.08,z:R(-.2,.3),vx:k*R(.5,1.7)*s,vy:R(.1,.6)*s,op:2.4,T:R(.4,.8),s0:.25*s,s1:R(.7,1.2)*s,c:'#8a8a90',a:.4,dym:1})}}
function gruz(x,n,y=.1){for(let i=0;i<n;i++)fx('gruz',{x:x+R(-.3,.3),y,z:R(-.3,.4),vx:R(-3,3),vy:R(2,6),vz:R(-1,1),g:14,T:R(.6,1.1),s0:R(.05,.15),s1:.05,c:pick(['#6a6a70','#8a8a90','#4a4a50']),vr:R(-9,9),dym:1,odb:1,zn:.3})}
function krater(x,s=1){fx('krag',{x,y:.05,z:.1,T:.4,s0:.4,s1:4.4*s,c:'#ffe0b0',asp:3.4,szyb:1,a:.8});kurz(x,12,1.6*s);gruz(x,Math.round(12*s));wstrz=Math.max(wstrz,.09*s);dz.huk()}
/* rodzaj reakcji: wysokosc trafienia i to, czy cios jest prosty, czy z boku */
const BOKIEM=/sierp|hak$|okrezny|zamach|lokiec|ciecie|obuch/;
function reakcja(g,mc,kr,wys,n='',T){const y=wys-(g.lot?g.y-.6:0),typ=mc>2?'s':y>1.28?(BOKIEM.test(n)?'h':'g'):y>.7?'b':'n';reaguj(g,typ,[.62,.85,1.1,1.25][mc],n[0]==='~'?-1:1,T||[.26,.30,.38,.5][mc]);const q=[2,3,5,7][mc];g.m.szarp('Head',R(-q,q),R(-q,q),R(-q,q)*.6);g.m.szarp('LeftForeArm',0,R(-q,q),R(-q,q));g.m.szarp('RightForeArm',0,R(-q,q),R(-q,q));g.m.krzyk=Math.max(g.m.krzyk,.12+mc*.06);g.m.bol=1}
const HS=[.30,.34,.42,.56];
function trafBossa(v,x,y,z,cz=1){}
function bijBossa(d,o){const b=B,f=H;if(b.st==='ko')return;if(b.inv>0&&!o.qte)return;const lot=b.st==='lot',lez=b.st==='lezy'||b.st==='wst';let opor=(b.odp||b.panc&&(b.st==='zam'||b.st==='cios'))&&!o.qte&&!lot,kontra=0;
  if(b.st==='zam'&&!o.qte&&!opor){if(b.mv&&b.mv.lv!=='x'&&b.t<b.T*.42)kontra=1;else opor=1}
  if(opor)d*=.4;if(kontra)d*=1.35;if(lot)d*=Math.max(.5,1-.045*b.zo);if(H.kontra>rt){d*=1.5;H.kontra=0}
  b.hp-=d;if(o.qte&&!o.fin)b.hp=Math.max(1,b.hp);b.blysk=o.mal?.03:.08;combo.n++;combo.t=2.3;combo.d+=d;stat.max=Math.max(stat.max||0,combo.n);uiCombo();if(!o.qte){f.szal=Math.min(100,f.szal+(.45+d*.07)*(1+.18*U('szal')))}iskry(o.x,o.y,o.z,o.mc,o.kol||(o.mc>1?'#ff9a2a':'#ffd23a'),o.kr,o.mal);dz.cios(o.mc);
  /* w dlugiej serii stop-klatki sa krotsze, zeby ruch plynal */
  if(rt-(b.oStop||0)>.11){b.oStop=rt;mocno([.006,.014,.030,.052][o.mc]/(1+combo.n*.02)*(lot?.6:1))};prog_();rol+=(R()<.5?-1:1)*[.002,.005,.012,.022][o.mc];wstrz=Math.max(wstrz,[.010,.018,.034,.06][o.mc]);if(o.mc>1){PO.rgbs.value=.014;kbx=.05}dz.tlum(o.mc*.25);
  if(!b.osz)b.eq=Math.min(b.eqM,b.eq+(o.qte?0:2.1+d*.2));else if(!o.qte)b.hp-=d*.4;
  if(!lot&&!lez)reakcja(b,o.mc,o.kr,o.y,o.n||'',opor?.2:undefined);
  if(b.hp<=0){if(!qte)startKO();return}
  if(o.qte)return;
  if(opor){b.lim+=.5;fx('krag',{x:b.x,y:1,T:.2,s0:.4,s1:1.5,c:IMIE[b.id][2]});if(b.re)b.re.w*=.45;return}
  if(b.faza<1&&b.hp<b.max*.5){/* druga faza rusza dopiero, gdy stoi na nogach */if(lot||lez){b.czekF=1;b.hp=Math.max(b.hp,b.max*.30)}else{faza();return}}
  if(b.eq>=b.eqM&&!b.osz&&!lot&&!lez){oszolom();return}
  if(hint&&hint.b===b)hint=null;b.pl=null;b.panc=0;
  const kr=o.kr;let ef=o.ef;if(kontra){if(rt-(b.przT||-9)>5){b.przT=rt;napis('Przerwane!','#ffd23a')};if(o.mc>1&&!ef)ef='cofnij'}
  if(lez){b.otg=(b.otg|0)+1;b.lot=null;lec(b,{vy:ef==='wybij'||ef==='podbij'?4.6:2.7,vx:kr*(ef==='odrzuc'?4.5:.8),vs:8});b.lot.prz=1.45;b.zo=ef==='wybij'?4:7;kurz(b.x,5);return}
  if(lot){b.zo+=o.cz<1?.4:1;const L=b.lot,mx=b.D.zo;if(b.zo>=mx&&ef!=='wbij'||b.zo>=mx+2)ef='odrzuc';L.g=15*(1+.06*b.zo);
    if(ef==='wbij'){const bo=!b.bylBo;b.bylBo=1;lec(b,{vy:-13,vx:kr*1.2,vs:-11,cel:1.5,kp:120,bound:bo?1:0});L.dp=16;return}
    if(L.odr||L.t>2.9){L.odr=1;L.vs+=R(-6,6);b.vx+=kr*.5;b.vy=Math.min(b.vy,.6);return}
    if(ef==='odrzuc'){L.odr=1;lec(b,{vy:Math.min(3.1,4.4-2.2*b.y),vx:kr*7.6,vs:-12,vp:3,cel:1.45+(R()<.45?TAU:0),kp:26});return}
    const y=b.y;lec(b,{vy:cl((ef?5.2:4.3)-3.3*y,-1.2,4.8)*Math.max(.62,1-.035*b.zo),vx:kr*(ef?.5:1.0),vs:(o.y>b.y+.35?-1:1)*R(7,11),vp:R(-2.2,1.6)});if(ef==='podbij'||o.fx==='wir')L.cew+=TAU;return}
  b.lim++;b.bylBo=0;
  if(!b.osz&&b.lim>=(b.limM||b.D.lim)){wyrwij();return}
  if(ef==='wybij'){lec(b,{vy:5.3,vx:kr*.9,vs:9,vp:3});dz.wybij();mocno(.045);return}
  if(ef==='podbij'){lec(b,{vy:4.2,vx:kr*.9,vs:8,vp:3});dz.wybij();return}
  if(ef==='podetnij'){lec(b,{vy:1.9,vx:kr*.6,vs:6,vp:7,cel:1.45,kp:60});b.zo=5;return}
  if(ef==='odrzuc'){lec(b,{vy:2.7,vx:kr*7.2,vs:-13,vp:1,cel:1.45,kp:20});b.zo=5;return}
  if(ef==='wbij'){b.bylBo=1;lec(b,{vy:-3,vx:kr*.8,vs:-9,vp:6,cel:1.5,kp:110,bound:1});b.zo=2;return}
  b.st='hit';b.t=0;b.hs=(ef==='cofnij'?.62:HS[o.mc]);b.vx=kr*(ef==='cofnij'?5.2:.75+o.mc*.8);if(b.an.n!==b.S.id)ruch(b,b.S.id,{loop:1,bl:.07});if(ef==='cofnij')reaguj(b,'s',1.2,1,.6)}
/* boss wyrywa sie z serii i od razu oddaje */
function wyrwij(){const b=B,f=H;b.lim=0;b.odp=1;b.st='hit';b.t=0;b.hs=.10;b.vx=0;b.re=null;ruch(b,'hak',{hit:.12,bl:.05,rm:0});b.m.krzyk=.35;fala(b.x,1,IMIE[b.id][2],.9);kurz(b.x,8,1.4);dz.gniew();dz.huk();wstrz=Math.max(wstrz,.04);if(!lezacy(f)){f.vx=(f.x<b.x?-1:1)*5.2;f.kol=[];f.wiele=[];if(f.st==='cios')idle(f,.1);reaguj(f,'g',.7,1,.3)}}
const PROGI=[[8,'Ostro!'],[20,'Brutalnie!'],[40,'Masakra!'],[70,'Rzeź!'],[110,'Legenda!']];let rol=0;
const prog=()=>{let i=0;for(const[n]of PROGI)if(combo.n>=n)i++;return i};
function prog_(){for(const[n,t]of PROGI)if(combo.n===n){const i=prog();PO.linie.value=.8;PO.flesz.value=Math.max(PO.flesz.value,.12);dz.tlum(.5+i*.1);dz.prog(i);TLU.ek.value=1;H.szal=Math.min(100,H.szal+4)}}
function oszolom(){const b=B;b.osz=1;b.eq=b.eqM;b.st='osz';b.t=0;b.pl=null;hint=null;b.vx=0;b.y=0;b.lim=0;b.odp=0;stat.osz++;ruch(b,b.S.id,{loop:1,bl:.2,rate:.6});dz.ogluszenie();napis('Oszołomiony!','#ffd23a');mocno(.08,.4,.3)}
function faza(){const b=B;b.faza=1;b.st='ryk';b.t=0;b.pl=null;hint=null;b.inv=9;b.eq=0;b.osz=0;b.y=0;b.lot=null;b.odp=0;b.lim=0;b.nap=1;for(let i=0;i<26;i++){const a=R(TAU);fx('kreska',{x:b.x,y:1,vx:Math.cos(a)*7,vy:Math.sin(a)*7,op:2,T:.5,s0:.5,s1:.05,c:IMIE[b.id][2],wzdl:1})}krater(b.x,.8);ruch(b,'hak',{hit:.3,bl:.08,rm:0});dz.ryk();if(Math.abs(H.x-b.x)<2.2){H.vx=(H.x<b.x?-1:1)*7;if(!lezacy(H)){idle(H,.1);H.st='hit';H.t=0;reaguj(H,'g',1,1,.4)}}if(b.id==='kain'){b.moc=1;b.skrz=1}PO.flesz.value=.4;PO.fleszC.value.set(IMIE[b.id][2]);ujecie('twarz',b,H,.9)}
/* przeciwnik trafia gracza */
function trafienie(f,g){const v=f.mv,k=KO[f.an.k.l],r=k.includes('Foot');f.tr=1;f.m.kosc(k,_c,0,0,r?.8:.3);obronaGracza(v,lerp(_c.x,g.x,.35),Math.max(.25,_c.y),_c.z)}
function obronaGracza(v,x,y,z){const f=H,b=B,h=f.held;hint=null;if(f.st==='ko'||ph!=='walka')return;if(f.inv>0||f.st==='salto'||f.st==='unik')return;const lv=v.lv;
  /* skok nad niskim, kucniecie pod wysokim, garda (w tyl) na wysokie i srednie */
  if(lv==='l'&&f.y>.22&&!f.lot){stat.unik++;napis('Przeskok','#ffc61a');return}
  if(lv==='h'&&f.st==='kuc'){stat.unik++;f.szal=Math.min(100,f.szal+3);napis('Pod ciosem','#54c424');return}
  const tyl=f.face>0?h.l:h.r;if(!lezacy(f)&&(lv==='m'||lv==='h')&&tyl&&!f.lot&&f.st!=='cios'||lv==='l'&&f.st==='kuc'){const d=v.dm*.22*b.sila;f.hp=Math.max(1,f.hp-d);f.vx=b.face*3;if(f.st!=='kuc'){f.st='blok';f.t=0;f.kol=[];f.kl='';if(f.an.n!=='blok')ruch(f,'blok',{rate:3,bl:.05,rm:0})}reaguj(f,'o',1,1,.22);dz.blok();iskry(x,y,z,0,'#7ab8ff',b.face);mocno(.03);stat.unik++;return}
  let d=v.dm*b.sila*b.D.si*(1-.08*U('obrona'))*(P.poz===0?.72:P.poz===2?1.3:1);const sm_=P.smierci[b.id]||0;if(sm_>2)d*=1-Math.min(.3,(sm_-2)*.1);f.hp-=d;f.blysk=.1;stat.boli++;stat.kto=lv;combo.n=0;uiCombo();f.szal=Math.min(100,f.szal+d*.5);iskry(x,y,z,v.mc,'#ff4a3a',b.face);dz.cios(v.mc);dz.boli();mocno([.03,.04,.055,.07][v.mc]);wstrz=Math.max(wstrz,.03+.015*v.mc);bol();f.c=0;f.kol=[];f.wiele=[];f.nad=0;f.sm.on=0;f.M=null;
  if(f.hp<=0){f.hp=0;smierc();return}
  const leci=!!f.lot||f.y>.05;f.kl='';
  if(v.mc>=3||lv==='x'||leci){lec(f,{vy:3,vx:b.face*(lv==='x'?6.2:4.6),vs:-11,vp:1,cel:1.45,kp:24});f.inv=9}
  else if(lv==='l'){lec(f,{vy:1.7,vx:b.face*.8,vs:6,vp:7,cel:1.45,kp:60});f.inv=9}
  else{f.st='hit';f.t=0;f.hs=.30+.04*v.mc;f.vx=b.face*(2+v.mc);ruch(f,f.S.id,{loop:1,bl:.07});reakcja(f,v.mc,b.face,y,v.k)}}
function smierc(){ph='smierc';hint=null;qte=null;qteUI(null);const f=H;f.lot&&(f.lot=null);lec(f,{vy:3.6,vx:B.face*4.6,vs:-12,vp:2,cel:1.45,kp:22});f.st='ko';f.m.bezwl=0;mocno(.10,.25,.8);dz.ko();ujecie('ko',B,H,2)}
/* ================= kamera ================= */
const KM={p:V3(0,1.2,5),c:V3(0,1,0),f:34,n:0};
function ujecie(typ,A,B_,T=.6){const s=A.x<B_.x?1:-1,mx=(A.x+B_.x)/2,U_={bok:[[mx,1.15,2.5],[mx,1.12,0],36],skos:[[A.x-s*.75,1.5,1.55],[B_.x,1.2,0],40],niski:[[mx-s*.9,.22,1.9],[mx+s*.15,1.3,0],44],front:[[B_.x+s*1.15,1.35,1.5],[A.x,1.25,0],38],gora:[[mx+s*.4,2.9,1.7],[mx,.9,0],40],twarz:[[A.x+s*.52,A.m.wys*.93,.92],[A.x+s*.06,A.m.wys*.885,0],33],plecy:[[A.x-s*1.5,1.25,.9],[B_.x,1.15,0],42],ko:[[mx-s*.3,.42,2.7],[mx+s*.5,.8,0],42],daleko:[[mx-s*1.2,.5,3.6],[mx+s*.9,1,0],44]}[typ];kam={p:V3(...U_[0]),c:V3(...U_[1]),f:U_[2],T,dx:s*.22,typ}}
function krokKam(dt){const c=KM;let P_,C_,F;const por=W<Hh;if(kam){kam.T-=dt;kam.p.x+=kam.dx*dt;if(ph==='ko'&&B){const u=1-Math.exp(-dt*2.6);kam.c.x=lerp(kam.c.x,B.x*.8+H.x*.2,u);kam.c.y=lerp(kam.c.y,.8+B.y*.5,u);kam.p.x=lerp(kam.p.x,B.x-H.face*1.6,u*.6)}if(por){_a.subVectors(kam.p,kam.c).multiplyScalar(1.32).add(kam.c)}else _a.copy(kam.p);P_=_a;C_=kam.c;F=kam.f;if(!kam.byl){c.p.copy(P_);c.c.copy(C_);c.f=F;kam.byl=1}if(kam.T<=0&&!kam.trzyma)kam=null}
  else{const a=H?H.x:0,b=B?B.x:a+1.2,mx=cl((a+b)/2,-GR+1.6,GR-1.6),d=Math.abs(a-b),my=Math.max(0,H&&!H.lot?H.y:0,B&&B.lot?B.y-.55:0)*.40;const wy=B?Math.max(0,B.m.wys-1.84):0;const bl_=ph==='walka'?prog()*.09:0;P_=_a.set(mx+Math.sin(rt*.5)*.12,1.02+my+wy*.3,(por?5.4:3.15)-bl_+wy*1.2+Math.max(0,d-1)*(por?1.35:.80)+my*.8);C_=_b.set(mx,1.0+my+wy*.35,0);F=36}
  const k=1-Math.exp(-dt*(kam?9:7));c.p.lerp(P_,k);c.c.lerp(C_,k);c.f=lerp(c.f,F,k);kbx=Math.max(0,kbx-dt*.5);const w=(calm?.3:1)*wstrz+(AR?AR.wstrz:0);kamera.position.set(c.p.x+R(-w,w),Math.max(.12,c.p.y+R(-w,w)),c.p.z*(1-kbx));kamera.lookAt(c.c.x+R(-w,w)*.4,c.c.y+R(-w,w)*.4,c.c.z);kamera.rotateZ(calm?0:cl(rol,-.06,.06));rol*=Math.exp(-dt*7);kamera.fov=c.f*(1-kbx);kamera.updateProjectionMatrix();wstrz*=Math.exp(-dt*9)}
/* ================= boss ================= */
function mysl(b,dt){const g=H,d=dist(),D=b.D;b.face=g.x>b.x?1:-1;b.my-=dt;
  if(b.odp||b.my<=0&&!lezacy(g)){const L=D.a.filter(a=>(!a.f||b.faza)&&d>=a.d[0]&&d<=a.d[1]&&a!==b.ost);if(L.length&&(b.odp||g.st!=='hit')){let s=0;for(const a of L)s+=a.w;let r=R(s),a=L[0];for(const q of L){r-=q.w;if(r<=0){a=q;break}}b.ost=a;b.pl={a,i:-1};b.panc=b.odp||R()<D.pan*[.6,1,1.2][P.poz]*(P.nauka<2&&b.nr===0?0:1)?1:0;if(b.panc)fx('krag',{x:b.x,y:1,T:.3,s0:2.2,s1:.5,c:IMIE[b.id][2]});b.odp=0;b.lim=0;b.limM=b.D.lim;b.otg=0;nast(b);return}}
  const cel=1.35;let v=0;if(d>cel+.25)v=1;else if(d<.8)v=-.7;else if(b.my>.4&&Math.sin(now*1.3+b.ks)>.80)v=-.5;const sp=D.v*(b.faza?1.15:1)*v*(d>3?1.7:1);if(Math.abs(sp)>.1){idz(b,v>0?(d>3?'bieg':'chod'):'tyl',sp,.16);b.x+=sp*b.face*dt}else if(b.st==='chod')idle(b,.18)}
/* kolejny cios ataku: zamach (napiecie), a na koncu normalny, szybki cios */
function nast(b){const p=b.pl;p.i++;const s=p.a.s[p.i];if(!s){b.pl=null;b.st='odp';b.t=0;b.tO=p.a.s.length>2?.75:.6;b.limM=b.D.lim+3;b.lim=0;ruch(b,b.S.id,{loop:1,bl:.22});return}const[n,lv,t,dm]=s,sp=b.faza?.9:1,T=t*sp;hint={d:OBR[lv],x2:lv==='x',lv,t:T,T,b};
  if(n==='fala'){uderz(b,H,'over',{s:T,dm,lv,zas:0,zam:1,kol:KK.u,cicho:1});b.mv.fala=1}else uderz(b,H,n,{s:T,dm,lv,zas:lv==='x'?3.6:1.8,zam:1,kol:lv==='x'?'#ff3020':KK[OBR[lv]],cicho:1});b.st='zam';b.tr=0;b.s=s;b.T=T}
function krokBoss(b,dt){b.t+=dt;const g=H;b.inv=Math.max(0,b.inv-dt);if(b.st!=='osz'&&!b.osz)b.eq=Math.max(0,b.eq-dt*3.2);const S=b.st;
  if(b.czekF&&(S==='wst'&&b.t>.56||S==='free'||S==='hit')){b.czekF=0;faza();return}
  if(S==='zam'){if(b.t<b.T*.5)b.face=g.x>b.x?1:-1;else if(!b.mv.fala)dobieg(b,g,dt,.5,b.mv.lv==='x'?13:9);
    if(b.t>=b.T){b.st='cios';dz.swist(b.mv.mc);if(b.mv.fala){dz.huk();krater(b.x+b.face*.5,.6);pocs.push({x:b.x+b.face*.7,v:b.face*7.2,dm:b.mv.dm,t:0});b.tr=1}else{const d=Math.abs(g.x-b.x);if(d<zasieg(b)+.42&&(g.x-b.x)*b.face>-.1)trafienie(b,g);else b.tr=1}if(hint&&hint.b===b)hint=null}}
  else if(S==='cios'){if(b.t>b.T+.09)b.sm.on=0;if(b.t>b.T+(b.pl&&b.pl.a.s[b.pl.i+1]?.12:b.mv.rec*.9)){if(b.pl)nast(b);else idle(b,.16)}}
  else if(S==='odp'){if(b.t>b.tO){b.my=R(...b.D.my)*(b.faza?.7:1)*.6;b.limM=b.D.lim;b.lim=0;idle(b,.1)}}
  else if(S==='gard'){b.face=g.x>b.x?1:-1;b.my-=dt*.5;if(g.st==='cios'&&dist()<2.4)b.gT=.22;else b.gT-=dt;if(b.gT<=0||b.t>1.7){b.my=0;if(R()<.7)b.odp=0;idle(b,.12)}}
  else if(S==='hit'){if(b.t>b.hs){if(b.odp){b.inv=.12;b.my=0;fx('krag',{x:b.x,y:1,T:.3,s0:2.4,s1:.5,c:IMIE[b.id][2]});dz.gniew()}else b.my=Math.min(b.my,.24);if(b.an.n===b.S.id){b.st='free';b.t=0}else idle(b,.12)}}
  else if(S==='lot')krokLotu(b,dt);
  else if(S==='lezy'){if(b.t>(b.siedzi?.30:.36)){b.st='wst';b.t=0;b.inv=.7;b.bylBo=0;ruch(b,'wst',{od:b.siedzi?1.0:.95,rate:2.75,bl:.18,rm:0})}}
  else if(S==='wst'){if(b.t>.58){b.lim=0;b.limM=b.D.lim;b.otg=0;/* wstaje i od razu odpowiada ciosem nie do przerwania */b.odp=R()<b.D.ws?1:0;b.my=b.odp?0:.12;idle(b,.20);if(b.odp)fx('krag',{x:b.x,y:1,T:.3,s0:2.4,s1:.5,c:IMIE[b.id][2]})}}
  else if(S==='osz'){const o=b.m.of;o[Kn.Head*3]=.35+.12*Math.sin(now*5);o[Kn.Head*3+2]=.25*Math.sin(now*3.4);o[Kn.Spine*3]=.28+.05*Math.sin(now*4);o[Kn.Spine1*3+2]=.14*Math.sin(now*3.4+.6);o[Kn.LeftArm*3]=.5;o[Kn.RightArm*3]=.5;if(R()<dt*9){const a=now*6;fx('gwiazda',{x:b.x+Math.cos(a)*.24,y:b.m.wys+.06,z:Math.sin(a)*.24,T:.35,s0:.16,s1:.05,c:'#ffe04a'})}if(b.t>4.2){b.osz=0;b.eq=0;b.my=.2;idle(b)}}
  else if(S==='ryk'){if(b.t>1.05){b.inv=.2;if(b.nap){b.nap=0;startObrona()}else{b.my=.3;idle(b)}}}
  else mysl(b,dt)}
/* ================= QTE ================= */
const gotowyZryw=()=>ph==='walka'&&!qte&&H&&B&&H.szal>=100&&!lezacy(H)&&H.st!=='hit'&&!['ko','ryk','wst'].includes(B.st)&&dist()<4;
const okno=()=>[1.28,1.0,.80][P.poz]*[1,.95,.90,.85,.80,.76][Math.min(5,B.nr||0)]*(1+.12*U('czas'));
const losuj=(n,po)=>{const L=[];for(let i=0;i<n;i++){let d;do d=pick(KIER);while(d===(L[i-1]??po)&&R()<.8);L.push(d)}return L};
/* kroki: [{d,cb(ideal),zle()}], pokaz jedna strzalke na raz; nast. pojawia sie zaraz po trafieniu */
function startQTE(q){qte=q;q.i=0;q.t=0;q.st='czek';q.ok=0;q.ide=0;hint=null;ph='qte';pokazStrz()}
function pokazStrz(){const q=qte,k=q.L[q.i];q.T=q.okno*(k.f||1);q.t=0;q.st='czek';qteUI(q);dz.qteNowa(q.i)}
function qteWcis(d){const q=qte;if(q.st!=='czek'||q.t<.04)return;const k=q.L[q.i];if(d===k.d){const u=q.t/q.T,id=u>.62&&u<=1;q.st='traf';q.ok++;if(id)q.ide++;stat.qte++;qteTraf(k.d,id);dz.qte(q.i,id);PO.flesz.value=.22;PO.fleszC.value.set(KK[k.d]);k.cb(id,q.i)}else qteBlad()}
function qteBlad(){const q=qte;q.st='zle';qteZle();dz.qteZle();q.L[q.i].zle?.(q.i)}
function krokQTE(rd){const q=qte;if(q.wal){q.krok?.(rd);return}if(q.st==='czek'){q.t+=rd;if(q.t>q.T*1.08)qteBlad()}q.krok?.(rd)}
const dalej=()=>{const q=qte;q.i++;if(q.i<q.L.length)pokazStrz();else{const k=q.koniec;qteUI(null);qte=null;k&&k(q)}};
const UJ=['niski','front','skos','bok','plecy','gora'];
/* ZRYW: kazda strzalka to cios, ostatnia to wielki final */
function startZryw(){const f=H,b=B;f.szal=0;f.y=0;f.vy=0;f.lot=null;b.lot=null;b.re=null;f.kol=[];f.wiele=[];f.obr=0;f.obT=0;combo.t=9;f.sm.on=0;const n=3+Math.min(2,b.nr>1?b.nr>3?2:1:0),D=losuj(n),Z=[...f.S.z].sort(()=>R()-.5);b.st='bity';b.pl=null;b.y=0;b.vx=0;b.osz=0;b.eq=0;b.odp=0;b.inv=0;f.face=b.x>f.x?1:-1;b.face=-f.face;ruch(b,b.S.id,{loop:1,bl:.12,rate:.7});idle(f,.05);
  f.x=cl(f.x,-GR+1.5,GR-1.5);b.x=cl(b.x,-GR+1.2,GR-1.2);dz.zryw();cut(f.id);let raz=1+.10*U('sila');const fin=FIN(f);
  const L=D.map((d,i)=>({d,f:1-.03*i,cb(id){const ost=0,c=Z[i%Z.length];slow=1;slowT=0;uderz(f,b,c,{s:ost?.30:.13,dm:0,zas:2.4,kol:KK[d]});f.st='qcios';ujecie(ost?'daleko':UJ[(i*2+(q0.r|0))%6],f,b,9);kam.trzyma=1;q0.cios={ost,id,d,dm:(ost?64:17)*(id?1.35:1)*raz,tr:0}},zle(){q0.pad=.42;f.st='hit';idle(f,.1);kam=null;b.st='hit';b.t=0;b.hs=.3;b.odp=1}}));
  const q0={typ:'zryw',L,okno:okno(),r:R(6),krok(rd){const c=q0.cios;if(c){if(!c.tr&&f.t>=f.mv.s){c.tr=1;const k=KO[f.an.k.l];f.m.kosc(k,_c,0,0,.4);const x=lerp(_c.x,b.x,.4),y=Math.max(.5,_c.y),z=_c.z;bijBossa(c.dm,{mc:c.ost?3:2,x,y,z,kr:f.face,qte:1,fin:c.ost,kol:KK[c.d]});fala(x,y,KK[c.d],c.ost?1.7:1);b.blysk=.1;PO.blur.value=c.ost?.16:.11;b.vx=f.face*(c.ost?0:1.1);if(c.ost){b.st='free';lec(b,{vy:4.6,vx:f.face*7.4,vs:-13,vp:3,cel:1.45+(c.id?TAU:0),kp:24});b.zo=9;mocno(.10,.30,.55);wstrz=.14;PO.ink.value=1;q0.pad=.95;napis(c.id?'Zmiażdżony!':'Rozwałka!',KK[c.d]);if(U('krew'))H.hp=Math.min(H.max,H.hp+7*U('krew'))}else{mocno(.06,.45,.18);PO.ink.value=.75;if(q0.i<n-1)dalej();else{qteUI(null,1);walStart(q0,2.3,ile=>{b.hp=Math.max(1,b.hp);slow=1;slowT=0;uderz(f,b,fin,{s:.30,dm:0,zas:2.6,kol:'#ffffff'});f.st='qcios';ujecie('daleko',f,b,9);kam.trzyma=1;q0.cios={ost:1,id:ile>=24,d:D[n-1],dm:(34+Math.min(40,ile*1.6))*raz,tr:0}})}}q0.cios=null}}walKrok(q0,rd);
      if(q0.pad!=null&&(q0.pad-=rd)<=0){qteUI(null);const kk=qte===q0;qte=null;ph='walka';kam=null;f.sm.on=0;idle(f,.2);if(b.hp<=0){startKO(1);return}if(kk&&b.st==='bity')idle(b)}}};
  startQTE(q0);ujecie('twarz',f,b,9);kam.trzyma=1}
const FIN=f=>{const L=[f.S.fin,...P.fin.filter(x=>x!==f.S.fin)];return pick(L.slice(0,4))};
function fala(x,y,c,s=1){fx('krag',{x,y,z:.2,T:.36,s0:.3,s1:3.2*s,c,szyb:1,a:.7});if(s>.9)fx('krag',{x,y,z:.2,T:.5,s0:.2,s1:5*s,c,szyb:1,a:.35,w:.05});for(let i=0;i<16*s;i++){const a=i/16/s*TAU;fx('kreska',{x,y,z:.1,vx:Math.cos(a)*9*s,vy:Math.sin(a)*9*s,op:2.5,T:.4,s0:.6*s,s1:.05,c,wzdl:1})}}
/* OBRONA: boss rusza z seria, kazda strzalka to odbicie, unik, skok albo cios w zeby */
function startObrona(){const f=H,b=B;if(ph!=='walka')return;const n=3+Math.min(2,b.nr>>1),D=losuj(n),Z=[...b.S.z].sort(()=>R()-.5);f.lot=null;b.lot=null;f.re=null;f.st='bity';f.y=0;f.vx=0;f.inv=0;f.face=b.x>f.x?1:-1;b.face=-f.face;idle(f,.1);f.st='bity';b.st='qboss';b.inv=0;cut(b.id);dz.zryw();let wpadki=0;
  const OB={l:'parowanie',d:'kuc',u:'skok',r:'cross'};
  const L=D.map((d,i)=>({d,f:i===n-1?1.1:1,cb(id){q0.tr={ok:1,id,d}},zle(){q0.tr={ok:0,d};wpadki++}}));
  const start=i=>{uderz(b,f,Z[i%Z.length],{s:q0.okno*1.08+.10,dm:0,zas:3,zam:1,kol:'#ff3020',cicho:1});b.st='qboss';ujecie(['skos','front','niski','bok','plecy'][(i+(q0.r|0))%5],b,f,9);kam.trzyma=1};
  const q0={typ:'obrona',L,okno:okno()*1.02,r:R(5),i0:-1,krok(rd){if(q0.st==='czek'&&q0.i0!==q0.i){q0.i0=q0.i;start(q0.i)}const r=q0.tr;if(r){q0.tr=null;b.an.rate=0;const bx=b.x;b.an.tau=Math.max(b.an.tau,b.an.hit-.02);b.an.rate=1;b.x=f.x-b.face*zasieg(b);
        const o=q0.i===n-1;if(r.ok){stat.unik++;ruch(f,OB[r.d],r.d==='r'?{hit:.09,bl:.04,rm:0}:{rate:r.d==='d'?4:2.4,bl:.04,rm:0});if(r.d==='u'){f.vy=4.2;f.y=.02}const x=(f.x+b.x)/2,y=r.d==='d'?1.5:r.d==='u'?.5:1.35;fala(x,y,KK[r.d],.7);iskry(x,y,.1,1,KK[r.d],f.face);if(r.d==='l')dz.paruj();else dz.wUnik();mocno(.06,.3,.28);q0.w=.30;if(r.d==='r'){b.hp=Math.max(b.max*.02,b.hp-12);reakcja(b,2,f.face,1.5)}}
        else{const d=(7+2*b.nr)*(P.poz===0?.7:P.poz===2?1.25:1)*(1-.08*U('obrona'));f.hp=Math.max(1,f.hp-d);stat.boli++;f.blysk=.1;iskry(f.x-f.face*.1,1.35,.1,2,'#ff4a3a',b.face);dz.cios(2);dz.boli();reakcja(f,2,b.face,1.4);bol();mocno(.09,.4,.2);wstrz=.06;q0.w=.42}q0.o=o}
      if(q0.w!=null&&(q0.w-=rd)<=0){q0.w=null;if(q0.i<n-1)dalej();else{qteUI(null);qte=null;ph='walka';b.sm.on=0;f.y=0;if(wpadki===0){f.kontra=0;napis('Kontra!','#ffd23a');uderz(f,b,'okrezny',{s:.15,dm:0,zas:3});f.st='cios';f.M=[0];f.kr=1;f.wiele=[];f.mv.dm=70;f.mv.ef='odrzuc';b.st='hit';b.t=0;b.hs=.6;b.odp=0;b.lim=0;b.eq=Math.min(b.eqM-1,b.eq+40);ujecie('niski',f,b,.8);f.szal=Math.min(100,f.szal+40)}else{kam=null;idle(f,.15);b.my=.5;idle(b,.15)}}}}};
  startQTE(q0)}
/* DOBIJ: ostatni cios */
function startKO(zZrywu){const f=H,b=B;if(b.st==='ko')return;hint=null;b.pl=null;b.hp=0;b.osz=0;b.st='bity';b.lot=null;f.lot=null;b.vx=0;b.y=0;b.t=0;pocs.length=0;mocno(.08,.35,.3);f.sm.on=0;f.y=0;f.face=b.x>f.x?1:-1;b.face=-f.face;f.x=cl(f.x,-GR+2,GR-2);b.x=cl(b.x,-GR+1.4,GR-1.4);if(Math.abs(b.x-f.x)<.9)f.x=b.x-f.face*1;dz.muzyka(null);ruch(b,b.S.id,{loop:1,rate:.35,bl:.2});idle(f,.1);const d=pick(KIER);b.zlam=1;
  const q0={typ:'ko',okno:9,i:0,ide:0,ok:0,L:[{d,cb(){}}],krok(rd){walKrok(q0,rd);if(q0.c&&f.t>=f.mv.s){q0.c=null;const k=KO[f.an.k.l];f.m.kosc(k,_c);iskry(lerp(_c.x,b.x,.4),Math.max(.6,_c.y),.1,3,KK[d],f.face);fala(b.x,1.2,KK[d],2.2);dz.cios(3);combo.n++;uiCombo();koBoss(1)}if(q0.p!=null&&(q0.p-=rd)<=0)koBoss(0)}};
  qte=q0;ph='qte';f.kol=[];f.wiele=[];f.obr=0;f.obT=0;b.zlam=1;const wh=b.max;b.hp=1;walStart(q0,1.7,ile=>{b.hp=0;if(ile<3){q0.p=.1;return}const n=FIN(f);uderz(f,b,n,{s:.34,dm:0,zas:3,kol:KK[d]});f.st='qcios';ujecie('daleko',f,b,9);kam.trzyma=1;q0.c={id:1}});ujecie('niski',f,b,9);kam.trzyma=1;b.m.of[Kn.Spine*3]=.3}
function koBoss(ladnie){const b=B,f=H;qteUI(null);qte=null;ph='ko';b.lot=null;lec(b,ladnie?{vy:5.4,vx:f.face*6.4,vs:-13,vp:2,cel:1.45+(R()<.5?TAU:0),kp:16}:{vy:1.6,vx:f.face*1.4,vs:6,vp:4,cel:1.45,kp:40});b.st='ko';b.t=0;b.m.krzyk=.7;stat.ladnie=ladnie;stat.czas=rt-stat.t0;mocno(.14,.2,1.2);wstrz=.18;PO.ink.value=1;PO.blur.value=.16;PO.flesz.value=.8;PO.fleszC.value.set('#fff');dz.ko();dz.tlum(1);if(kam)kam.T=2.4,kam.trzyma=0;TLU.ek.value=1}
/* ================= symulacja ================= */
function sim(dt){now+=dt;if(!H)return;const g=B;krokGracz(H,dt);
  if(g){if(g.st==='ko'){g.t+=dt;if(g.lot)krokLotu(g,dt);else if(g.t>.8)g.m.bezwl=1}else if(g.lot&&ph!=='walka')krokLotu(g,dt);else if(g.st==='bity'||g.st==='qboss')g.t+=dt;else if(ph==='walka'||ph==='smierc')krokBoss(g,dt);else if(g.st==='lezy'||g.st==='wst')krokBoss(g,dt)}
  if(H.st==='qcios'&&g){H.t+=dt;if(H.mv&&H.t>H.mv.s+H.mv.rec+.30&&H.an.hit){H.sm.on=0;ruch(H,H.S.id,{loop:1,bl:.22})}if(H.mv&&H.t<H.mv.s)dobieg(H,g,dt,0,26);else if(H.mv&&H.t>H.mv.s+.08)H.sm.on=0}if(g&&g.st==='qboss'&&g.mv&&g.t<g.mv.s)dobieg(g,H,dt,.35,12);if(H.st==='bity'&&!H.lot&&(H.y>0||H.vy>0)){H.vy-=15*dt;H.y=Math.max(0,H.y+H.vy*dt);if(H.y<=0)H.vy=0}
  for(const f of[H,B])if(f){f.x+=f.vx*dt;f.vx*=Math.exp(-dt*(f.lot&&f.y>.02?.35:f.lot||f.st==='lezy'||f.st==='ko'?5:7));f.x=cl(f.x,-GR,GR);krokAnim(f,dt)}
  /* ciala sie nie przenikaja */
  if(g&&!lezacy(g)&&!lezacy(H)&&H.st!=='salto'&&Math.abs(H.y-g.y)<1){const d=g.x-H.x,cz=H.st==='cios'||H.st==='qcios'||g.st==='zam'||g.st==='cios'||g.st==='qboss',m=(cz?.50:.64)*(H.w+g.w)/2,s=Math.sign(d)||H.face;if(Math.abs(d)<m){const u=(m-Math.abs(d))*Math.min(1,dt*22)/2,ws=Math.abs(g.x)>GR-.05?1:0;H.x-=s*u*(1+ws);g.x+=s*u*(1-ws)}}
  for(const p of pocs){p.t+=dt;p.x+=p.v*dt;if(R()<dt*90)fx('plomien',{x:p.x+R(-.1,.1),y:.2,z:R(-.2,.2),vy:R(1,2.4),r:0,T:.3,s0:.5,s1:.2,c:pick(['#ff2030','#ff7040','#a01030'])});if(R()<dt*30)gruz(p.x,1);if(!p.hit&&Math.abs(p.x-H.x)<.32&&ph==='walka'){p.hit=1;obronaGracza({dm:p.dm,lv:'l',mc:2,k:'over'},H.x,.4,0)}}pocs=pocs.filter(p=>p.t<1.6&&Math.abs(p.x)<GR+1);
  if(hint){hint.t-=dt;if(hint.t<-.05)hint=null}}
function klatka(rd){if(paused){return}rt+=rd;if(slowT>0){slowT-=rd;if(slowT<=0)slow=1}const Q=qte&&qte.st==='czek'&&qte.typ==='zryw'?Math.min(slow,.34):slow;let d=rd;if(stop>0){const u=Math.min(stop,d);stop-=u;d-=u}acc=Math.min(acc+d*Q,.1);let n=0;while(acc>=DT){sim(DT);acc-=DT;n+=DT;if(stop>0){acc=0;break}}if(qte)krokQTE(rd);if(combo.n&&(combo.t-=rd)<0){combo.n=0;combo.d=0;uiCombo()}
  for(const f of[H,B])if(f){const m=f.m,j=stop>0&&f.blysk>0?R(-.03,.03):0;f.blysk=Math.max(0,f.blysk-rd);m.u.blysk.value=f.blysk>.055?.42:f.blysk*5;if(f.boss){const z=hint&&hint.b===f&&hint.lv==='x'?.22+.2*Math.sin(rt*26):0;m.u.blyskC.value.set(z>0&&f.blysk<=0?'#ff1808':'#fff');if(z>0&&f.blysk<=0)m.u.blysk.value=z;}m.u.zar.value=f.id==='kain'?(f.moc?1.1+.4*Math.sin(rt*5):.5):0;m.poloz(f.x+j,f.y,f.z,f.face,f.obr||0,!lezacy(f));if(n>0)smuga(f);f.sm.krok(rd);m.wlosy(n,now)}duchy_(rd);
  skrzydla(rd);AR?.krok(rd*(slow<1?.5:1),rt);SW_.krok(rd*Math.max(.25,Q));DYM.krok(rd*Math.max(.25,Q));TLU.t.value+=rd*(1+TLU.ek.value);TLU.ek.value=Math.max(0,TLU.ek.value-rd*.35);krokKam(rd);PO.t.value=rt;const o=(u,v)=>PO[u].value=Math.max(0,PO[u].value-rd*v);o('flesz',4.5);o('rgbs',.09);o('ink',9);const pg=ph==='walka'||ph==='qte'?prog():0,tl_=qte?(qte.wal?.55:.35):[0,.08,.20,.32,.42,.5][pg];PRZ.k.value+=(tl_-PRZ.k.value)*Math.min(1,rd*5);const li=qte&&qte.wal?PO.linie.value:pg>2?.10+.05*pg:0;PO.linie.value+=(li-PO.linie.value)*Math.min(1,rd*6);PO.linC.value.set(pg>3?'#ffb0d0':'#ffffff');PO.blur.value*=Math.exp(-rd*7);if(PO.blur.value<.004)PO.blur.value=0;if(calm){PO.flesz.value=Math.min(PO.flesz.value,.12);PO.ink.value=0;PO.rgbs.value=0;PO.blur.value=0}}
let acc=0;
/* skrzydla Kaina w drugiej fazie: ostre piora z ognia */
let SKR=null;function skrzydla(rd){const b=B&&B.id==='kain'&&B.skrz?B:H&&H.id==='kain'&&H.szal>=100?H:null;if(!b){if(SKR)SKR.visible=false;return}if(!SKR){SKR=new T3.Group;const mat=new T3.MeshBasicMaterial({color:KOL('#1a0408'),side:T3.DoubleSide}),kr=new T3.MeshBasicMaterial({color:KOL('#ff2838'),side:T3.DoubleSide,transparent:true,blending:T3.AdditiveBlending,depthWrite:false});for(const s of[-1,1]){const g=new T3.Group;g.s=s;for(let i=0;i<7;i++){const L=1.35-.13*i,p=new T3.BufferGeometry;const f=(w,l)=>{const q=new T3.BufferGeometry;q.setAttribute('position',new T3.Float32BufferAttribute([0,-w*.4,0,l*.55,w*.6,0,l,-w*.25,0,l*.5,-w*.9,0],3));q.setIndex([0,1,3,1,2,3]);return q};const a=new T3.Mesh(f(.15,L),mat),c=new T3.Mesh(f(.19,L*1.05),kr);c.position.z=-.012;const h=new T3.Group;h.add(a,c);h.i=i;g.add(h)}SKR.add(g)}scF.add(SKR)}SKR.visible=true;b.m.kosc('Spine1',_a,0,.4,-1);const t=rt;SKR.position.set(_a.x-b.face*.08,_a.y,-.10);for(const g of SKR.children)for(const h of g.children){const m=.5+.5*Math.sin(t*3.2);h.rotation.z=1.35-h.i*.30-m*.28+(g.s<0?.28:0);h.position.z=g.s*.10;h.rotation.y=g.s*.38;h.scale.x=-b.face}if(R()<rd*20)fx('plama',{x:_a.x+R(-.8,.3)*b.face,y:_a.y+R(-.2,.9),z:-.1,vy:R(.3,1),T:.8,s0:.12,s1:.02,c:'#ff3040'})}

/* powidoki: trzy ostatnie pozy w kolorze ciosu */
const HIS=[];let hisT=0;function duchy_(rd){DUCHY.length=0;const f=H;if(!f||calm)return;f.duch=Math.max(0,(f.duch||0)-rd);hisT-=rd;if(hisT<=0&&(f.duch>0||HIS.length)){hisT=.035;HIS.unshift(f.duch>0?{m:f.m,a:{q:f.m.a.q.slice(),p:f.m.a.p.slice()},of:f.m.of.slice(),x:f.x,y:f.y,z:f.z-.02,zw:f.face,obr:f.obr||0,c:f.mv&&f.mv.kk||'#ffffff'}:null);if(HIS.length>4)HIS.length=4;if(HIS.every(q=>!q))HIS.length=0}for(let i=1;i<HIS.length;i+=1){const q=HIS[i];if(q&&q.m===f.m)DUCHY.push({...q,k:.17-.035*i})}}
