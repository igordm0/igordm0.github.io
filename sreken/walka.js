/* Sreken: walka. Kazdy cios to nagrany ruch, dociagniety tak, zeby trafial tam, gdzie widac. */
const DT=1/120,GR=6.2;/* pol szerokosci areny */
const KK={u:'#ffc61a',r:'#f3332d',d:'#54c424',l:'#1f8bff'},ZNAK={u:'↑',r:'→',d:'↓',l:'←'},KIER=['u','r','d','l'];
const OBR={h:'d',m:'l',l:'u',x:'l'};/* poziom ciosu -> obrona */
/* start: czas do trafienia, rec: po trafieniu, mc: sila uderzenia 0-3 */
const CIOS={prostyL:{s:.105,rec:.15,mc:0},jab:{s:.10,rec:.15,mc:0},prostyR:{s:.11,rec:.16,mc:0},cross:{s:.125,rec:.19,mc:1},sierp:{s:.14,rec:.22,mc:1},over:{s:.16,rec:.26,mc:2},hak:{s:.17,rec:.28,mc:2},oizuki:{s:.17,rec:.24,mc:2},nisko:{s:.17,rec:.24,mc:1},kopL:{s:.135,rec:.20,mc:1},kopR:{s:.14,rec:.20,mc:1},kopB:{s:.14,rec:.2,mc:1},pilka:{s:.17,rec:.24,mc:1},przedni:{s:.17,rec:.28,mc:2},boczny:{s:.18,rec:.30,mc:2},okrezny:{s:.19,rec:.32,mc:3},okreznyL:{s:.19,rec:.32,mc:3},lot:{s:.32,rec:.32,mc:3},motyl:{s:.40,rec:.42,mc:3},wir:{s:.48,rec:.34,mc:3},flash:{s:.26,rec:1.1,mc:3},gwiazda:{s:.42,rec:.4,mc:3},capo:{s:.5,rec:.5,mc:3}};
/* style: seria, zonglerka, wejscie z daleka, dol, wybicie, kolejne ciosy zrywu */
const STYL={
 nika:{id:'idB',c:['prostyL','cross','kopL','okrezny'],j:['prostyL','kopR','okreznyL'],z:['jab','cross','kopL','kopR','okreznyL','boczny','przedni'],fin:'motyl',win:'flak',we:'salto'},
 rei:{id:'idA',c:['jab','cross','sierp','boczny'],j:['jab','cross','okrezny'],z:['jab','cross','sierp','hak','przedni','boczny','okrezny'],fin:'lot',win:'triumf',we:'bieg'},
 byk:{id:'ready',c:['jab','over','sierp','oizuki'],j:['cross','over','hak'],z:['over','sierp','hak','oizuki','over','przedni','sierp'],fin:'over',win:'triumf',we:'macho'},
 mira:{id:'idC',c:['prostyL','prostyR','kopR','okreznyL'],j:['prostyR','kopL','okrezny'],z:['prostyL','prostyR','kopL','kopR','okrezny','pilka','okreznyL'],fin:'wir',win:'taniec',we:'flak'},
 kobra:{id:'gard',c:['jab','kopL','kopR','okrezny'],j:['kopR','kopL','okrezny'],z:['kopL','kopR','okrezny','boczny','okreznyL','przedni','kopB'],fin:'capo',win:'poza1',we:'gwiazda'},
 viktor:{id:'kata',c:['jab','cross','przedni','oizuki'],j:['cross','hak','boczny'],z:['cross','oizuki','przedni','boczny','hak','okrezny','over'],fin:'boczny',win:'poza1',we:'macho'},
 kain:{id:'reka',c:['cross','hak','boczny','okrezny'],j:['hak','cross','motyl'],z:['cross','hak','boczny','okreznyL','oizuki','okrezny','motyl'],fin:'flash',win:'triumf',we:'macho'}};
const IMIE={nika:['Nika','Złota pięść','#ffd23a'],rei:['Rei','Ulica Czerwona','#ff3a3a'],byk:['Byk','Bramkarz z poziomu −3','#e8803a'],mira:['Mira','Ostatnie metro','#ff4aa8'],kobra:['Kobra','Ogień z huty','#ffb820'],viktor:['Viktor','Właściciel miasta','#e8e0d0'],kain:['Kain','Ten spod miasta','#ff2030']};
/* bossowie: a = ataki [ciosy: ruch, poziom, zapowiedz, obrazenia], d = zasieg, w = waga, f = od fazy */
const BOSS={
 byk:{hp:760,eq:104,ws:0.45,lim:5,si:1,my:[.75,1.25],v:1.25,mus:0,a:[{s:[['over','m',.78,9]],d:[0,2],w:3},{s:[['sierp','h',.80,9]],d:[0,2],w:2},{s:[['pilka','l',.82,7]],d:[0,2],w:2},{s:[['oizuki','m',.76,10]],d:[1.3,3.4],w:2},{s:[['lot','x',1.05,14]],d:[2.1,9],w:2},{s:[['cross','m',.62,7],['over','m',.52,9]],d:[0,2],w:2,f:1}]},
 mira:{hp:880,eq:118,ws:0.55,lim:5,si:1.05,my:[.5,.95],v:2,mus:1,a:[{s:[['prostyL','m',.56,5],['prostyR','m',.34,5],['kopL','m',.40,7]],d:[0,2],w:3},{s:[['okreznyL','h',.62,9]],d:[0,2.2],w:2},{s:[['pilka','l',.62,6],['okrezny','h',.52,9]],d:[0,2],w:2},{s:[['wir','x',.98,13]],d:[1.4,9],w:2},{s:[['kopR','m',.5,6],['pilka','l',.48,6],['okreznyL','h',.5,9]],d:[0,2],w:2,f:1}]},
 rywal:{hp:1000,eq:128,ws:0.65,lim:4,si:1.15,my:[.45,.9],v:2.1,mus:2,a:[{s:[['jab','m',.50,5],['cross','m',.32,6],['okrezny','h',.48,9]],d:[0,2],w:3},{s:[['boczny','m',.54,9]],d:[.8,2.6],w:2},{s:[['nisko','l',.58,7],['hak','m',.44,9]],d:[0,2],w:2},{s:[['lot','x',.88,14]],d:[1.8,9],w:2},{s:[['kopL','m',.48,6],['kopR','m',.34,6],['pilka','l',.44,6],['okrezny','h',.46,10]],d:[0,2],w:2,f:1}]},
 kobra:{hp:1100,eq:136,ws:0.75,lim:4,si:1.25,my:[.42,.85],v:2.1,mus:3,a:[{s:[['okrezny','h',.54,9],['okreznyL','h',.46,9]],d:[0,2.2],w:3},{s:[['kopL','m',.46,7],['pilka','l',.44,7]],d:[0,2],w:2},{s:[['gwiazda','x',.86,13]],d:[.9,3],w:2},{s:[['capo','x',.92,15]],d:[0,2.4],w:2,f:1},{s:[['przedni','m',.48,8],['boczny','m',.42,9]],d:[.6,2.6],w:2},{s:[['pilka','l',.46,7],['pilka','l',.4,7],['okrezny','h',.44,10]],d:[0,2],w:2,f:1}]},
 viktor:{hp:1220,eq:146,ws:0.8,lim:4,si:1.3,my:[.4,.8],v:1.8,mus:4,a:[{s:[['oizuki','m',.50,9],['przedni','m',.40,9]],d:[0,2.6],w:3},{s:[['cross','m',1.02,11]],d:[0,2],w:2},{s:[['boczny','m',.46,9],['okrezny','h',.44,10]],d:[.5,2.6],w:2},{s:[['nisko','l',.48,8],['nisko','l',.72,8]],d:[0,2],w:2},{s:[['oizuki','x',.80,15]],d:[1,3.6],w:2},{s:[['jab','m',.4,6],['cross','m',.3,7],['pilka','l',.40,7],['boczny','m',.42,11]],d:[0,2],w:2,f:1}]},
 kain:{hp:1420,eq:160,ws:0.85,lim:3,si:1.35,my:[.34,.72],v:2.2,mus:5,a:[{s:[['cross','m',.44,8],['hak','m',.36,9],['okrezny','h',.44,11]],d:[0,2.2],w:3},{s:[['boczny','m',.46,10],['pilka','l',.42,8]],d:[.5,2.6],w:2},{s:[['fala','l',.66,11]],d:[1.8,9],w:3},{s:[['lot','x',.76,15]],d:[1.6,9],w:2},{s:[['fala','l',.56,9],['fala','l',.5,9],['lot','x',.72,15]],d:[1.4,9],w:2,f:1},{s:[['motyl','x',.80,15],['okreznyL','h',.5,11]],d:[0,2.6],w:2,f:1},{s:[['jab','m',.36,6],['cross','m',.28,7],['pilka','l',.36,8],['okrezny','h',.4,10],['hak','m',.4,11]],d:[0,2.2],w:2,f:1}]}};
let now=0,rt=0,ph='tytul',stop=0,slow=1,slowT=0,wstrz=0,H=null,B=null,M={},kam=null,hint=null,qte=null,stat={},paused=false,uiH=null,combo={n:0,t:0,d:0},P,pocs=[],kbx=0;
const U=k=>P.ulep[k]||0,zbl=(v,c,d)=>v<c?Math.min(c,v+d):Math.max(c,v-d);
function mk(id,x,face,boss){const m=M[id],f={id,m,x,y:0,z:0,vx:0,vy:0,face,st:'free',t:0,boss,held:{l:0,r:0,u:0,d:0},last:{},buf:null,c:0,cT:0,inv:0,blysk:0,S:STYL[id],bt:9,bl:.1,px:0,w:m.noga/9,sm:M[id].smuga,lim:0};m.of.fill(0);m.ov.fill(0);m.swieze=1;m.u.zar.value=0;m.u.blysk.value=0;m.pokaz(true);ruch(f,f.S.id,{loop:1,bl:0});krokAnim(f,0);return f}
/* ================= ruch ================= */
function ruch(f,n,o={}){const k=KLIP[n],m=f.m;m.c.q.set(m.a.q);m.c.p.set(m.a.p);f.bt=0;f.bl=o.bl??.09;f.an={k,n,t:o.od||0,rate:o.rate??1,loop:o.loop,pp:o.pp??o.loop,hit:o.hit,h0:0,do:o.do??(k.T-1)/k.fps,rm:o.rm??!o.loop,z:o.z??1,py:o.py};if(o.hit){const h=k.h/k.fps;f.an.h=h;f.an.h0=Math.max(0,h-Math.max(o.hit*1.5,.22));f.an.tau=0}probka(k,f.an.hit?f.an.h0:f.an.t,m.b);f.px=m.b.p[0];f.pz=m.b.p[2]}
function krokAnim(f,dt){const a=f.an,m=f.m;let t;if(a.hit){a.tau+=dt*a.rate;t=a.tau<a.hit?a.h0+(a.h-a.h0)*Math.pow(a.tau/a.hit,1.45):a.h+(a.tau-a.hit)*1.05}else{a.t+=dt*a.rate;t=a.t;if(a.loop){const D=(a.k.T-1)/a.k.fps;if(a.pp){const q=t%(2*D);t=q<D?q:2*D-q}else t=t%D}}a.ct=t=Math.min(t,a.do);probka(a.k,t,m.b);
  const x=m.b.p[0];if(a.rm){let d=(x-f.px)*m.noga*.1;if(Math.abs(d)<.3)f.x+=d*f.face}f.px=x;m.b.p[0]=0;m.b.p[2]=(m.b.p[2]-f.pz)*a.z*.6;if(a.py!=null)m.b.p[1]=a.py;
  f.bt+=dt;const u=f.bl>0?cl(f.bt/f.bl):1;if(u<1)mieszaj(m.c,m.b,u*u*(3-2*u),m.a);else{m.a.q.set(m.b.q);m.a.p.set(m.b.p)}m.spr(dt)}
const dist=()=>Math.abs(B.x-H.x);
const wolny=f=>f.st==='free'||f.st==='chod';
function idle(f,bl=.14){f.st='free';f.t=0;ruch(f,f.S.id,{loop:1,bl})}
/* cios: dociagniecie do celu przez faze rozbiegu */
function uderz(f,g,n,o={}){const c=CIOS[n],k=KLIP[n],s=o.s||c.s;f.st='cios';f.t=0;f.mv={n,...c,s,dm:o.dm,lv:o.lv||'m',i:o.i,ef:o.ef,ost:o.ost};f.tr=0;f.face=g.x>f.x?1:-1;ruch(f,n,{hit:s,bl:Math.min(.09,s*.6)});const a=f.an;probka(k,a.h0,f.m.b);const x0=f.m.b.p[0];probka(k,a.h,f.m.b);const ruszy=(f.m.b.p[0]-x0)*f.m.noga*.1,z=k.z*.1*f.w;f.px=x0;const d=Math.abs(g.x-f.x),cel=z+.10,br=d-cel-ruszy;f.mag=cl(br,-1.2,o.zas??1.1)/s*f.face;f.sm.start(o.kol||f.kol||'#ffe0a0');if(!o.cicho)dz.swist(c.mc);if(o.g)f.m.u.zarC.value.set(o.g)}
const LK={LeftHand:'LeftForeArm',RightHand:'RightForeArm',LeftFoot:'LeftLeg',RightFoot:'RightLeg'};
function smuga(f){const s=f.sm;if(!s.on)return;const k=f.an.k;if(k.l==null){s.on=0;return}const n=KO[k.l],n2=LK[n],r=n.includes('Foot');f.m.kosc(n,_a,0,r?-.3:0,r?.9:0);f.m.kosc(n2,_b,0,0,0);_b.lerp(_a,.45);s.punkt(_a,_b)}
/* ================= gracz: strzalki ================= */
function wcis(d){const f=H;if(!f)return;if(qte)return qteWcis(d);if(ph!=='walka')return;const a=d==='u'?'U':d==='d'?'D':(d==='r')===(f.face>0)?'F':'B',pr=f.last[a]??-9;f.last[a]=rt;
  if(a==='D'&&gotowyZryw()){startZryw();return}
  if(a==='F'){f.buf={a:f.held.d?'DF':f.y>.05?'UF':'F',t:rt+.32}}
  else if(a==='B'){if(rt-pr<.26)f.buf={a:'BB',t:rt+.22};else f.pch=rt}
  else if(a==='U'){f.buf={a:rt-(f.last.D??-9)<.28?'DU':'U',t:rt+.18}}
  else f.dt=rt}
function dzialaj(f){const b=f.buf;if(!b||rt>b.t){f.buf=null;return}const w=wolny(f)||f.st==='kuc'||f.st==='blok',lancuch=f.st==='cios'&&f.tr&&f.t>f.mv.s+.045,g=B,d=dist();const ok=()=>{f.buf=null;return true};
  if(b.a==='BB'&&(w||f.st==='cios'&&f.t<f.mv.s*.5||f.st==='cios'&&f.tr)){ok();f.st='salto';f.t=0;f.c=0;ruch(f,'salto',{rate:1.75,bl:.05});f.inv=.36;f.uni=rt+.30;dz.unik();kurz(f.x,3);return}
  if(b.a==='U'&&(w||lancuch)){ok();f.st='skok';f.t=0;f.y=.01;f.vy=5.4;f.vx=0;ruch(f,'skok',{rate:1.1,bl:.05,rm:0,py:null});dz.unik();kurz(f.x,2);return}
  if(b.a==='DU'&&(w||lancuch)){ok();uderz(f,g,'hak',{dm:20,ef:'wybij'});f.c=0;return}
  if(b.a==='DF'&&(w||lancuch)){ok();uderz(f,g,'pilka',{dm:14,lv:'l',ef:'podetnij'});f.c=0;return}
  if(b.a==='UF'&&f.st==='skok'){ok();f.y=0;uderz(f,g,'lot',{s:.17,dm:24,ef:'odrzuc'});f.an.t=0;f.zpow=1;return}
  if(b.a==='F'||b.a==='UF'){if(w&&(g.st==='air')){ok();const j=f.S.j,i=Math.min(g.zo||0,j.length-1);uderz(f,g,j[i],{dm:11+i*5,ef:i===j.length-1?'wbij':'podbij',zas:2});return}
    if(lancuch&&g.st==='air'){ok();const j=f.S.j,i=Math.min(g.zo||0,j.length-1);uderz(f,g,j[i],{dm:11+i*5,ef:i===j.length-1?'wbij':'podbij',zas:2});return}
    if(w){ok();if(d>2.35){uderz(f,g,'lot',{dm:20,ef:'odrzuc',s:.30,zas:2.2});f.c=0}else{f.c=1;uderz(f,g,f.S.c[0],{dm:9})}return}
    if(lancuch&&f.c>0&&f.c<4){ok();const i=f.c++;uderz(f,g,f.S.c[i],{dm:[9,10,13,22][i],ef:i===3?'odrzuc':0,ost:i===3})}}}
/* ================= trafienia ================= */
const mocno=(s,sl,st)=>{stop=Math.max(stop,s);if(sl){slow=Math.min(slow,sl);slowT=Math.max(slowT,st||.2)}};
function iskry(x,y,z,mc,k,kr){const n=8+mc*7;fx('gwiazda',{x,y,z:z+.12,T:.13+mc*.03,s0:.34+mc*.17,s1:.6+mc*.28,c:'#fff',szyb:1});fx('gwiazda',{x,y,z:z+.1,T:.2+mc*.04,s0:.3+mc*.2,s1:.8+mc*.36,c:k,szyb:1,a:.9});fx('krag',{x,y,z:z+.05,T:.24+mc*.06,s0:.2,s1:1.4+mc*.8,c:k,szyb:1,asp:.8,a:.8});fx('plama',{x,y,z,T:.22,s0:1.1+mc*.5,s1:.4,c:k,a:.45});for(let i=0;i<n;i++){const a=R(TAU),v=R(2,6+mc*2.4);fx('kreska',{x,y,z,vx:Math.cos(a)*v+kr*3,vy:Math.sin(a)*v+1.4,vz:R(-1,2),g:11,op:1.8,T:R(.2,.5),s0:R(.2,.42),s1:.04,c:i%3?k:'#fff8d8',wzdl:1,asp:.5})}if(mc>1)for(let i=0;i<4;i++)fx('prad',{x:x+R(-.2,.2),y:y+R(-.2,.2),z:z+.1,T:R(.1,.22),s0:R(.5,.9),s1:R(.6,1.1),c:'#bfe0ff',w:i*.03})}
function kurz(x,n=4,s=1,y=0){for(let i=0;i<n;i++){const k=i%2?1:-1;fx('dym',{x:x+k*R(.05,.2),y:y+.08,z:R(-.2,.3),vx:k*R(.5,1.7)*s,vy:R(.1,.6)*s,op:2.4,T:R(.4,.8),s0:.25*s,s1:R(.7,1.2)*s,c:'#8a8a90',a:.4,dym:1})}}
function gruz(x,n,y=.1){for(let i=0;i<n;i++)fx('gruz',{x:x+R(-.3,.3),y,z:R(-.3,.4),vx:R(-3,3),vy:R(2,6),vz:R(-1,1),g:14,T:R(.6,1.1),s0:R(.05,.15),s1:.05,c:pick(['#6a6a70','#8a8a90','#4a4a50']),vr:R(-9,9),dym:1,odb:1,zn:.3})}
function krater(x,s=1){fx('krag',{x,y:.05,z:.1,T:.4,s0:.4,s1:4.4*s,c:'#ffe0b0',asp:3.4,szyb:1,a:.8});kurz(x,12,1.6*s);gruz(x,Math.round(12*s));wstrz=Math.max(wstrz,.09*s);dz.huk()}
function reakcja(g,mc,kr,wys){const m=g.m,s=(1+mc*.55)*(calm?.6:1),z=kr*g.face;/* kr*face<0: cios z przodu */const q=z<0?1:-1;if(wys>1.25){m.szarp('Head',-q*13*s,R(-7,7)*s,R(-5,5));m.szarp('Neck',-q*9*s,R(-4,4),0);m.szarp('Spine1',-q*6*s,R(-6,6)*s,0)}else{m.szarp('Spine',q*11*s,R(-4,4),0);m.szarp('Spine1',q*8*s,0,0);m.szarp('Head',q*7*s,0,0)}m.szarp('LeftArm',-6*s,0,7*s);m.szarp('RightArm',-6*s,0,-7*s);m.szarp('Hips',0,R(-3,3),0)}
/* f uderza g */
function trafienie(f,g){const v=f.mv;f.tr=1;const k=KO[f.an.k.l],r=k.includes('Foot');f.m.kosc(k,_c,0,0,r?.8:.3);const x=lerp(_c.x,g.x,.35),y=Math.max(.25,_c.y),z=_c.z;if(f.boss)return obronaGracza(v,x,y,z);bijBossa(v.dm*(1+.12*U('sila')),{mc:v.mc,x,y,z,ef:v.ef,kr:f.face,ost:v.ost})}
function bijBossa(d,o){const b=B,f=H;if(b.st==='ko')return;if(b.inv>0&&!o.qte)return;const opor=b.odp&&!o.qte;if(opor)d*=.35;if(H.kontra>rt){d*=1.5;H.kontra=0}
  b.hp-=d;if(o.qte&&!o.fin)b.hp=Math.max(1,b.hp);b.blysk=.09;combo.n++;combo.t=1.6;combo.d+=d;stat.max=Math.max(stat.max||0,combo.n);uiCombo();if(!o.qte){f.szal=Math.min(100,f.szal+(3.2+d*.17)*(1+.18*U('szal')))}iskry(o.x,o.y,o.z,o.mc,o.kol||(o.mc>1?'#ff9a2a':'#ffd23a'),o.kr);dz.cios(o.mc);reakcja(b,o.mc,o.kr,o.y);mocno([.045,.06,.085,.12][o.mc]);wstrz=Math.max(wstrz,[.012,.022,.04,.07][o.mc]);if(o.mc>1){PO.rgbs.value=.018;kbx=.07}dz.tlum(o.mc*.25);
  if(!b.osz)b.eq=Math.min(b.eqM,b.eq+(o.qte?0:5+d*.32));
  if(b.hp<=0){if(!qte)startKO();return}
  if(o.qte)return;
  const zapow=b.st==='zam'&&!o.ef;if(zapow&&!opor){/* pancerz w czasie zamachu: cios wchodzi, ale go nie przerywa */b.lim++;return}
  if(opor){fx('krag',{x:b.x,y:1,T:.2,s0:.4,s1:1.5,c:IMIE[b.id][2]});return}
  if(b.faza<1&&b.hp<b.max*.5){faza();return}
  if(b.eq>=b.eqM&&!b.osz){oszolom();return}
  hint=null;b.pl=null;b.lim++;
  if(o.ef==='wybij'){b.st='air';b.t=0;b.zo=0;b.vy=6.1;b.y=.05;b.vx=o.kr*.9;ruch(b,'padB',{od:.30,rate:.55,do:.62,bl:.08,rm:0,py:.55});dz.wybij();return}
  if(b.st==='air'){b.zo=(b.zo||0)+1;if(o.ef==='wbij'){b.vy=-9;b.vx=o.kr*3.4;b.wbity=1;mocno(.13,.3,.22)}else{b.vy=Math.max(3.9-b.zo*.35,1.6);b.vx=o.kr*1.5}return}
  if(o.ef==='podetnij'){b.st='pada';b.t=0;b.vx=o.kr*1.2;ruch(b,'padT',{rate:1.9,bl:.06,rm:0});return}
  if(o.ef==='odrzuc'){b.st='air';b.t=0;b.zo=9;b.vy=3.6;b.y=.05;b.vx=o.kr*6.2;ruch(b,'padB',{od:.36,rate:.8,do:.85,bl:.06,rm:0,py:.5});mocno(.13,.35,.25);return}
  b.st='hit';b.t=0;b.vx=o.kr*(1.2+o.mc*.9);if(b.lim>=(b.limM||b.D.lim))b.odp=1}
const DL=[[1,'Dobrze'],[4,'Ostro!'],[8,'Brutalnie!'],[13,'Masakra!'],[20,'Legenda!']];
function oszolom(){const b=B;b.osz=1;b.eq=b.eqM;b.st='osz';b.t=0;b.pl=null;hint=null;b.vx=0;b.y=0;b.odp=0;stat.osz++;ruch(b,b.S.id,{loop:1,bl:.2,rate:.6});dz.ogluszenie();napis('Oszołomiony!','#ffd23a');mocno(.12,.25,.5)}
function faza(){const b=B;b.faza=1;b.st='ryk';b.t=0;b.pl=null;hint=null;b.inv=9;b.eq=0;b.osz=0;b.y=0;b.odp=0;b.lim=0;b.nap=1;for(let i=0;i<26;i++){const a=R(TAU);fx('kreska',{x:b.x,y:1,vx:Math.cos(a)*7,vy:Math.sin(a)*7,op:2,T:.5,s0:.5,s1:.05,c:IMIE[b.id][2],wzdl:1})}krater(b.x,.8);ruch(b,'hak',{hit:.3,bl:.08,rm:0});dz.ryk();if(Math.abs(H.x-b.x)<2.2){H.vx=(H.x<b.x?-1:1)*7;if(H.st!=='down')H.st='hit',H.t=0}if(b.id==='kain'){b.moc=1;b.skrz=1}PO.flesz.value=.4;PO.fleszC.value.set(IMIE[b.id][2]);ujecie('twarz',b,H,.9)}
function obronaGracza(v,x,y,z){const f=H,b=B;hint=null;if(f.st==='ko'||ph!=='walka')return;
  const unik=t=>{stat.unik++;f.szal=Math.min(100,f.szal+9);f.kontra=rt+1.2;napis(t,KK.d);mocno(.02,.28,.32);dz.wUnik();b.eq=Math.min(b.eqM,b.eq+4)};
  if(f.inv>0||f.st==='salto'){if(f.uni>rt)unik('Unik!');return}
  if(v.lv==='h'&&(f.st==='kuc'||f.held.d&&wolny(f)))return unik('Pod spodem!');
  if(v.lv==='l'&&f.y>.14)return unik('Nad nim!');
  const prz=f.held[f.face>0?'l':'r'],dobry=rt-(f.pch??-9)<.19+.03*U('kontra');
  if(v.lv!=='x'&&(wolny(f)||f.st==='blok')&&dobry){stat.par++;f.szal=Math.min(100,f.szal+14);f.kontra=rt+1.4;f.st='par';f.t=0;ruch(f,'parowanie',{rate:2.2,bl:.04,rm:0});fx('krag',{x,y,z:z+.2,T:.3,s0:.2,s1:2.4,c:KK.l,szyb:1});fx('gwiazda',{x,y,z:z+.2,T:.18,s0:.8,s1:1.6,c:'#dff0ff'});for(let i=0;i<12;i++){const a=R(TAU);fx('kreska',{x,y,z,vx:Math.cos(a)*6,vy:Math.sin(a)*6,g:9,T:.35,s0:.3,s1:.04,c:'#a8d8ff',wzdl:1})}dz.paruj();napis('Odbite!',KK.l);mocno(.12,.22,.32);wstrz=Math.max(wstrz,.03);b.pl=null;b.st='hit';b.t=0;b.vx=-b.face*3.2;b.odp=0;b.lim=0;b.limM=6;reakcja(b,1,f.face,1.4);b.eq=Math.min(b.eqM,b.eq+16);if(b.eq>=b.eqM&&!b.osz)oszolom();return}
  if(v.lv!=='x'&&prz&&(wolny(f)||f.st==='blok')){const d=v.dm*.18*b.sila;f.hp=Math.max(1,f.hp-d);f.vx=b.face*2.6;f.st='blok';f.t=0;dz.blok();iskry(x,y,z,0,'#7ab8ff',b.face);mocno(.05);return}
  /* oberwal */
  let d=v.dm*b.sila*b.D.si*(1-.08*U('obrona'))*(P.poz===0?.72:P.poz===2?1.3:1);const sm_=P.smierci[b.id]||0;if(sm_>2)d*=1-Math.min(.3,(sm_-2)*.1);f.hp-=d;f.blysk=.1;stat.boli++;stat.kto=v.lv;combo.n=0;uiCombo();f.szal=Math.min(100,f.szal+d*.5);iskry(x,y,z,v.mc,'#ff4a3a',b.face);dz.cios(v.mc);dz.boli();reakcja(f,v.mc,b.face,y);mocno([.05,.07,.09,.12][v.mc]);wstrz=Math.max(wstrz,.04+.02*v.mc);bol();f.c=0;f.buf=null;
  if(f.hp<=0){f.hp=0;smierc();return}
  if(v.mc>=3||v.lv==='l'||v.lv==='x'){f.st='down';f.t=0;f.vy=v.lv==='l'?0:3.2;f.y=v.lv==='l'?0:.05;f.vx=b.face*(v.lv==='l'?1.6:5.4);f.inv=1.3;ruch(f,v.lv==='l'?'padT':'padB',v.lv==='l'?{rate:2,bl:.06,rm:0}:{od:.36,rate:1.1,bl:.06,rm:0,py:null});}else{f.st='hit';f.t=0;f.vx=b.face*(2+v.mc)}}
function smierc(){ph='smierc';hint=null;qte=null;qteUI(null);const f=H;f.st='ko';f.t=0;f.vy=3.6;f.y=.05;f.vx=B.face*4;ruch(f,'padB',{od:.30,rate:.7,bl:.06,rm:0});mocno(.16,.22,1);dz.ko();ujecie('ko',B,H,2)}
/* ================= kamera ================= */
const KM={p:V3(0,1.2,5),c:V3(0,1,0),f:34,n:0};
function ujecie(typ,A,B_,T=.6){const s=A.x<B_.x?1:-1,mx=(A.x+B_.x)/2,U_={bok:[[mx,1.15,2.5],[mx,1.12,0],36],skos:[[A.x-s*.75,1.5,1.55],[B_.x,1.2,0],40],niski:[[mx-s*.9,.22,1.9],[mx+s*.15,1.3,0],44],front:[[B_.x+s*1.15,1.35,1.5],[A.x,1.25,0],38],gora:[[mx+s*.4,2.9,1.7],[mx,.9,0],40],twarz:[[A.x+s*.52,A.m.wys*.93,.92],[A.x+s*.06,A.m.wys*.885,0],33],plecy:[[A.x-s*1.5,1.25,.9],[B_.x,1.15,0],42],ko:[[mx-s*.3,.42,2.7],[mx+s*.5,.8,0],42],daleko:[[mx-s*1.2,.5,3.6],[mx+s*.9,1,0],44]}[typ];kam={p:V3(...U_[0]),c:V3(...U_[1]),f:U_[2],T,dx:s*.22,typ}}
function krokKam(dt){const c=KM;let P_,C_,F;const por=W<Hh;if(kam){kam.T-=dt;kam.p.x+=kam.dx*dt;if(ph==='ko'&&B){const u=1-Math.exp(-dt*2.6);kam.c.x=lerp(kam.c.x,B.x*.8+H.x*.2,u);kam.c.y=lerp(kam.c.y,.8+B.y*.5,u);kam.p.x=lerp(kam.p.x,B.x-H.face*1.6,u*.6)}if(por){_a.subVectors(kam.p,kam.c).multiplyScalar(1.32).add(kam.c)}else _a.copy(kam.p);P_=_a;C_=kam.c;F=kam.f;if(!kam.byl){c.p.copy(P_);c.c.copy(C_);c.f=F;kam.byl=1}if(kam.T<=0&&!kam.trzyma)kam=null}
  else{const a=H?H.x:0,b=B?B.x:a+1.2,mx=cl((a+b)/2,-GR+1.6,GR-1.6),d=Math.abs(a-b),my=Math.max(H?H.y:0,B?B.y:0)*.42;const wy=B?Math.max(0,B.m.wys-1.84):0;P_=_a.set(mx,1.14+my+wy*.3,(por?5.3:3.2)+wy*1.4+Math.max(0,d-1)*(por?1.35:.66)+my*.6);C_=_b.set(mx,1.03+my+wy*.35,0);F=36}
  const k=1-Math.exp(-dt*(kam?9:7));c.p.lerp(P_,k);c.c.lerp(C_,k);c.f=lerp(c.f,F,k);kbx=Math.max(0,kbx-dt*.5);const w=(calm?.3:1)*wstrz+(AR?AR.wstrz:0);kamera.position.set(c.p.x+R(-w,w),Math.max(.12,c.p.y+R(-w,w)),c.p.z*(1-kbx));kamera.lookAt(c.c.x+R(-w,w)*.4,c.c.y+R(-w,w)*.4,c.c.z);kamera.fov=c.f*(1-kbx);kamera.updateProjectionMatrix();wstrz*=Math.exp(-dt*9)}
/* ================= boss ================= */
function mysl(b,dt){const g=H,d=dist(),D=b.D;if(b.st==='free'||b.st==='chod'){b.face=g.x>b.x?1:-1;b.my-=dt;
    if(b.odp||b.my<=0&&g.st!=='down'){const L=D.a.filter(a=>(!a.f||b.faza)&&d>=a.d[0]&&d<=a.d[1]&&a!==b.ost);if(L.length&&(b.odp||g.st!=='hit')){let s=0;for(const a of L)s+=a.w;let r=R(s),a=L[0];for(const q of L){r-=q.w;if(r<=0){a=q;break}}b.ost=a;b.pl={a,i:-1};b.odp=0;b.lim=0;b.limM=6;nast(b);return}}
    const cel=1.35;let v=0;if(d>cel+.25)v=b.face;else if(d<.8)v=-b.face*.7;else if(b.my>.4&&Math.sin(now*1.3+b.ks)>.86)v=-b.face*.5;const sp=D.v*(b.faza?1.15:1)*v*(d>3?1.7:1);if(Math.abs(sp)>.1){if(b.st!=='chod'||b.dz_!==(v>0)){b.st='chod';b.dz_=v>0;ruch(b,v*b.face>0?(d>3?'bieg':'chod'):'tyl',{loop:1,pp:0,rate:d>3?1.1:1.5,bl:.14})}b.x+=sp*dt}else if(b.st==='chod')idle(b)}}
/* kolejny cios ataku: zapowiedz (zamach w zwolnieniu), potem trafienie */
function nast(b){const p=b.pl;p.i++;const s=p.a.s[p.i];if(!s){b.pl=null;b.st='odp';b.t=0;b.tO=p.a.s.length>2?.75:.6;b.limM=b.D.lim+3;b.lim=0;ruch(b,b.S.id,{loop:1,bl:.22});return}const[n,lv,t,dm]=s,sp=b.faza?.9:1,T=t*sp;b.st='zam';b.t=0;b.tr=0;b.s=s;b.T=T;hint={d:OBR[lv],x2:lv==='x',lv,t:T,T,b};
  if(n==='fala'){b.mv={n:'over',...CIOS.over,s:T,dm,lv,fala:1};ruch(b,'over',{hit:T,bl:.1,rm:0});b.mag=0;return}
  const zas=lv==='x'?3.4:1.7;uderz(b,H,n,{s:T,dm,lv,zas,kol:lv==='x'?'#ff3020':KK[OBR[lv]],cicho:1});b.st='zam';b.mv.lv=lv;b.magT=1}
function krokBoss(b,dt){b.t+=dt;const g=H;b.inv=Math.max(0,b.inv-dt);if(b.st!=='osz'&&!b.osz)b.eq=Math.max(0,b.eq-dt*3.2);
  if(b.st==='zam'){const u=b.t/b.T;/* ostatnie 40% zamachu: skok do celu, na biezaco poprawiany */if(!b.mv.fala){const k=b.an.k,z=k.z*.1*b.w+.08;if(u>.55){const zost=Math.max(.02,b.T-b.t);probka(b.an.k,b.an.h,b.m.c);const rusz=0;const cel=g.x-b.face*z,potrz=(cel-b.x);b.x+=cl(potrz/zost*.75,-6,b.mv.lv==='x'?11:7)*dt*(Math.sign(potrz)===b.face||Math.abs(potrz)<.6?1:0)}else if(u<.5)b.face=g.x>b.x?1:-1}
    if(b.t>=b.T){b.st='cios';if(b.mv.fala){dz.huk();krater(b.x+b.face*.5,.6);pocs.push({x:b.x+b.face*.7,v:b.face*7.2,dm:b.mv.dm,t:0});b.tr=1}else{const d=Math.abs(g.x-b.x),zas=b.an.k.z*.1*b.w+.42;dz.swist(b.mv.mc);if(d<zas&&(g.x-b.x)*b.face>0)trafienie(b,g);else b.tr=1}if(hint&&hint.b===b)hint=null}}
  else if(b.st==='cios'){if(b.t>b.T+(b.pl&&b.pl.a.s[b.pl.i+1]?.10:b.mv.rec*.8)){if(b.pl)nast(b);else idle(b)}}
  else if(b.st==='odp'){if(b.t>b.tO){b.my=R(...b.D.my)*(b.faza?.7:1)*.6;b.limM=b.D.lim;b.lim=0;idle(b,.1)}}
  else if(b.st==='hit'){if(b.t>.36){if(b.odp){b.inv=.2;b.my=0;fx('krag',{x:b.x,y:1,T:.3,s0:2.4,s1:.5,c:IMIE[b.id][2]});dz.gniew()}else b.my=Math.min(b.my,.28);idle(b,.1)}}
  else if(b.st==='air'){b.vy-=15*dt;b.y+=b.vy*dt;if(b.y<=0&&b.vy<0){b.y=0;if(b.wbity){krater(b.x,1);b.wbity=0;mocno(.06)}else kurz(b.x,8,1.2);b.st='lezy';b.t=0;b.vx*=.4;dz.upadek();ruch(b,'padB',{od:.78,rate:1.6,bl:.07,rm:0})}}
  else if(b.st==='pada'){if(b.t>.45){b.st='lezy';b.t=0;dz.upadek();kurz(b.x,6)}}
  else if(b.st==='lezy'){if(b.t>.30){b.st='wst';b.t=0;b.inv=.6;ruch(b,'wst',{rate:5.6,bl:.16,rm:0})}}
  else if(b.st==='wst'){if(b.t>.46){b.lim=0;b.limM=b.D.lim;/* wstaje i od razu odpowiada ciosem nie do przerwania */b.odp=R()<b.D.ws?1:0;b.my=b.odp?0:.12;idle(b,.14);if(b.odp)fx('krag',{x:b.x,y:1,T:.3,s0:2.4,s1:.5,c:IMIE[b.id][2]})}}
  else if(b.st==='osz'){b.m.of[Kn.Head*3]=.35+.12*Math.sin(now*5);b.m.of[Kn.Head*3+2]=.25*Math.sin(now*3.4);b.m.of[Kn.Spine*3]=.28+.05*Math.sin(now*4);b.m.of[Kn.Spine1*3+2]=.14*Math.sin(now*3.4+.6);b.m.of[Kn.LeftArm*3]=.5;b.m.of[Kn.RightArm*3]=.5;if(R()<dt*9){const a=now*6;fx('gwiazda',{x:b.x+Math.cos(a)*.24,y:b.m.wys+.06,z:Math.sin(a)*.24,T:.35,s0:.16,s1:.05,c:'#ffe04a'})}if(b.t>4.2){b.osz=0;b.eq=0;b.my=.2;idle(b)}}
  else if(b.st==='ryk'){if(b.t>1.05){b.inv=.2;if(b.nap){b.nap=0;startObrona();}else{b.my=.3;idle(b)}}}
  else mysl(b,dt)}
/* ================= gracz: krok ================= */
function krokGracz(f,dt){f.t+=dt;const g=B;f.inv=Math.max(0,f.inv-dt);f.pch=f.pch??-9;if(ph==='walka')dzialaj(f);const F=f.face>0?'r':'l',Bk=f.face>0?'l':'r';
  if(wolny(f)||f.st==='kuc'||f.st==='blok'){if(g)f.face=g.x>f.x?1:-1;const d=g?dist():3;
    if(f.held.d&&f.st!=='kuc'&&rt-(f.dt||0)>.03){f.st='kuc';ruch(f,'kuc',{rate:3.4,bl:.07,rm:0})}else if(f.st==='kuc'&&!f.held.d)idle(f,.1);
    if(f.st!=='kuc'){const v=f.held[F]&&!f.held[Bk]?1:f.held[Bk]&&!f.held[F]?-1:0;const zagr=hint&&hint.t<.5||f.st==='blok'&&f.t<.18;
      if(v<0&&zagr){if(f.st!=='blok'){f.st='blok';f.t=0;ruch(f,'blok',{rate:3,bl:.05,rm:0})}}
      else if(v>0&&d>1.02||v<0){const s=v>0?(d>2.6?4.4:2.7):-2.3,kl=v>0?(d>2.6?'bieg':'chod'):'tyl';if(f.st!=='chod'||f.kl!==kl){f.st='chod';f.kl=kl;ruch(f,kl,{loop:1,pp:0,rate:kl==='bieg'?1.15:2,bl:.1})}f.x+=s*f.face*dt}
      else if(f.st==='chod'||f.st==='blok'&&f.t>.15)idle(f,.12)}}
  else if(f.st==='cios'){const v=f.mv;if(f.t<v.s)f.x+=f.mag*dt;else if(!f.tr){const d=g?Math.abs(g.x-f.x):9,zas=f.an.k.z*.1*f.w+.5,wys=g&&g.st==='air';if(g&&d<zas&&(g.st!=='lezy'&&g.st!=='wst'||v.lv==='l')&&(!wys||g.y<2.2))trafienie(f,g);else f.tr=2}if(f.t>v.s+v.rec+(f.tr===2?.05:0)){f.sm.on=0;f.c=0;idle(f,.13)}else if(f.t>v.s+.07)f.sm.on=0}
  else if(f.st==='salto'){if(f.t>.44)idle(f,.1)}
  else if(f.st==='skok'){f.vy-=15.5*dt;f.y+=f.vy*dt;f.x+=(f.held[F]?1.6:f.held[Bk]?-1.6:0)*f.face*dt;if(f.y<=0){f.y=0;kurz(f.x,3);idle(f,.1)}}
  else if(f.st==='par'){if(f.t>.2)idle(f,.1)}
  else if(f.st==='hit'){if(f.t>.30)idle(f,.12)}
  else if(f.st==='down'){if(f.y>0||f.vy>0){f.vy-=15*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0){f.vy=0;dz.upadek();kurz(f.x,7,1.2);f.vx*=.4}}if(f.t>.62&&!f.wsta){f.wsta=1;ruch(f,'wst',{rate:4.4,bl:.14,rm:0})}if(f.t>1.2){f.wsta=0;f.inv=.45;idle(f,.14)}}
  else if(f.st==='ko'){if(f.y>0||f.vy>0){f.vy-=13*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0){f.vy=0;dz.upadek();krater(f.x,.7)}}}}
/* ================= QTE ================= */
const gotowyZryw=()=>ph==='walka'&&!qte&&H&&B&&(H.szal>=100||B.st==='osz')&&['free','chod','kuc','blok','cios'].includes(H.st)&&H.y<=.02&&!['ko','ryk','air'].includes(B.st)&&dist()<3.4;
const okno=()=>[1.28,1.0,.80][P.poz]*[1,.95,.90,.85,.80,.76][Math.min(5,B.nr||0)]*(1+.12*U('czas'));
const losuj=(n,po)=>{const L=[];for(let i=0;i<n;i++){let d;do d=pick(KIER);while(d===(L[i-1]??po)&&R()<.8);L.push(d)}return L};
/* kroki: [{d,cb(ideal),zle()}], pokaz jedna strzalke na raz; nast. pojawia sie zaraz po trafieniu */
function startQTE(q){qte=q;q.i=0;q.t=0;q.st='czek';q.ok=0;q.ide=0;hint=null;ph='qte';pokazStrz()}
function pokazStrz(){const q=qte,k=q.L[q.i];q.T=q.okno*(k.f||1);q.t=0;q.st='czek';qteUI(q);dz.qteNowa(q.i)}
function qteWcis(d){const q=qte;if(q.st!=='czek'||q.t<.04)return;const k=q.L[q.i];if(d===k.d){const u=q.t/q.T,id=u>.62&&u<=1;q.st='traf';q.ok++;if(id)q.ide++;stat.qte++;qteTraf(k.d,id);dz.qte(q.i,id);PO.flesz.value=.22;PO.fleszC.value.set(KK[k.d]);k.cb(id,q.i)}else qteBlad()}
function qteBlad(){const q=qte;q.st='zle';qteZle();dz.qteZle();q.L[q.i].zle?.(q.i)}
function krokQTE(rd){const q=qte;if(q.st==='czek'){q.t+=rd;if(q.t>q.T*1.08)qteBlad()}q.krok?.(rd)}
const dalej=()=>{const q=qte;q.i++;if(q.i<q.L.length)pokazStrz();else{const k=q.koniec;qteUI(null);qte=null;k&&k(q)}};
const UJ=['niski','front','skos','bok','plecy','gora'];
/* ZRYW: kazda strzalka to cios, ostatnia to wielki final */
function startZryw(){const f=H,b=B,zO=b.st==='osz';f.szal=zO?f.szal*.6:0;combo.t=9;f.sm.on=0;const n=4+Math.min(3,b.nr>1?b.nr>3?2:1:0),D=losuj(n),Z=[...f.S.z].sort(()=>R()-.5);b.st='bity';b.pl=null;b.y=0;b.vx=0;b.osz=0;b.eq=0;b.odp=0;b.inv=0;f.face=b.x>f.x?1:-1;b.face=-f.face;ruch(b,b.S.id,{loop:1,bl:.12,rate:.7});idle(f,.05);
  f.x=cl(f.x,-GR+1.5,GR-1.5);b.x=cl(b.x,-GR+1.2,GR-1.2);dz.zryw();cut(f.id);let raz=1+.10*U('sila');const fin=FIN(f);
  const L=D.map((d,i)=>({d,f:i===n-1?1.12:1-.03*i,cb(id){const ost=i===n-1,c=ost?fin:Z[i%Z.length];slow=1;slowT=0;uderz(f,b,c,{s:ost?.30:.13,dm:0,zas:2.4,kol:KK[d]});f.st='qcios';ujecie(ost?'daleko':UJ[(i*2+(q0.r|0))%6],f,b,9);kam.trzyma=1;q0.cios={ost,id,d,dm:(ost?64:17)*(id?1.35:1)*raz,tr:0}},zle(){q0.pad=.42;f.st='hit';idle(f,.1);kam=null;b.st='hit';b.t=0;b.odp=1}}));
  const q0={typ:'zryw',L,okno:okno(),r:R(6),krok(rd){const c=q0.cios;if(c){if(!c.tr&&f.t>=f.mv.s){c.tr=1;const k=KO[f.an.k.l];f.m.kosc(k,_c,0,0,.4);const x=lerp(_c.x,b.x,.4),y=Math.max(.5,_c.y),z=_c.z;bijBossa(c.dm,{mc:c.ost?3:2,x,y,z,kr:f.face,qte:1,fin:c.ost,kol:KK[c.d]});fala(x,y,KK[c.d],c.ost?1.7:1);b.blysk=.1;PO.blur.value=c.ost?.16:.11;b.vx=f.face*(c.ost?0:1.1);if(c.ost){b.st='air';b.t=0;b.zo=9;b.vy=5.4;b.y=.05;b.vx=f.face*7.4;b.wbity=1;ruch(b,c.id?'padW':'padB',{od:.36,rate:.6,do:.95,bl:.05,rm:0,py:.55});mocno(.22,.18,.75);wstrz=.14;PO.ink.value=1;q0.pad=.95;napis(q0.ide>=n-1?'Perfekcja!':'Rozwałka!',KK[c.d]);if(U('krew'))H.hp=Math.min(H.max,H.hp+7*U('krew'))}else{mocno(.10,.3,.3);PO.ink.value=.75;dalej()}q0.cios=null}}
      if(q0.pad!=null&&(q0.pad-=rd)<=0){qteUI(null);const kk=qte===q0;qte=null;ph='walka';kam=null;f.sm.on=0;idle(f,.2);if(b.hp<=0){startKO(1);return}if(kk&&b.st==='bity')idle(b)}}};
  startQTE(q0);ujecie('twarz',f,b,9);kam.trzyma=1}
const FIN=f=>{const L=[f.S.fin,...P.fin.filter(x=>x!==f.S.fin)];return pick(L.slice(0,4))};
function fala(x,y,c,s=1){fx('krag',{x,y,z:.2,T:.5,s0:.3,s1:5*s,c,szyb:1,a:1});fx('krag',{x,y,z:.2,T:.7,s0:.2,s1:7.5*s,c,szyb:1,a:.6,w:.05});for(let i=0;i<16*s;i++){const a=i/16/s*TAU;fx('kreska',{x,y,z:.1,vx:Math.cos(a)*9*s,vy:Math.sin(a)*9*s,op:2.5,T:.45,s0:.7*s,s1:.05,c,wzdl:1})}}
/* OBRONA: boss rusza z seria, kazda strzalka to odbicie, unik, skok albo cios w zeby */
function startObrona(){const f=H,b=B;if(ph!=='walka')return;const n=3+Math.min(2,b.nr>>1),D=losuj(n),Z=[...b.S.z].sort(()=>R()-.5);f.st='bity';f.y=0;f.vx=0;f.inv=0;f.buf=null;f.face=b.x>f.x?1:-1;b.face=-f.face;idle(f,.1);f.st='bity';b.st='qboss';b.inv=0;cut(b.id);dz.zryw();let wpadki=0;
  const OB={l:'parowanie',d:'kuc',u:'skok',r:'cross'};
  const L=D.map((d,i)=>({d,f:i===n-1?1.1:1,cb(id){q0.tr={ok:1,id,d}},zle(){q0.tr={ok:0,d};wpadki++}}));
  const start=i=>{uderz(b,f,Z[i%Z.length],{s:q0.okno*1.08+.10,dm:0,zas:3,kol:'#ff3020',cicho:1});b.st='qboss';ujecie(['skos','front','niski','bok','plecy'][(i+(q0.r|0))%5],b,f,9);kam.trzyma=1};
  const q0={typ:'obrona',L,okno:okno()*1.02,r:R(5),i0:-1,krok(rd){if(q0.st==='czek'&&q0.i0!==q0.i){q0.i0=q0.i;start(q0.i)}const r=q0.tr;if(r){q0.tr=null;b.an.rate=0;const bx=b.x;b.an.tau=Math.max(b.an.tau,b.an.hit-.02);b.an.rate=1;b.x=f.x-b.face*(b.an.k.z*.1*b.w+.15);
        const o=q0.i===n-1;if(r.ok){stat.unik++;ruch(f,OB[r.d],r.d==='r'?{hit:.09,bl:.04,rm:0}:{rate:r.d==='d'?4:2.4,bl:.04,rm:0});if(r.d==='u'){f.vy=4.2;f.y=.02}const x=(f.x+b.x)/2,y=r.d==='d'?1.5:r.d==='u'?.5:1.35;fala(x,y,KK[r.d],.7);iskry(x,y,.1,1,KK[r.d],f.face);if(r.d==='l')dz.paruj();else dz.wUnik();mocno(.06,.3,.28);q0.w=.30;if(r.d==='r'){b.hp=Math.max(b.max*.02,b.hp-12);reakcja(b,2,f.face,1.5)}}
        else{const d=(7+2*b.nr)*(P.poz===0?.7:P.poz===2?1.25:1)*(1-.08*U('obrona'));f.hp=Math.max(1,f.hp-d);stat.boli++;f.blysk=.1;iskry(f.x-f.face*.1,1.35,.1,2,'#ff4a3a',b.face);dz.cios(2);dz.boli();reakcja(f,2,b.face,1.4);bol();mocno(.09,.4,.2);wstrz=.06;q0.w=.42}q0.o=o}
      if(q0.w!=null&&(q0.w-=rd)<=0){q0.w=null;if(q0.i<n-1)dalej();else{qteUI(null);qte=null;ph='walka';b.sm.on=0;f.y=0;if(wpadki===0){f.kontra=0;napis('Kontra!','#ffd23a');uderz(f,b,'okrezny',{s:.15,dm:0,zas:3});f.st='cios';f.mv.dm=70;f.mv.ef='odrzuc';b.st='hit';b.t=0;b.odp=0;b.lim=0;b.eq=Math.min(b.eqM-1,b.eq+40);ujecie('niski',f,b,.8);f.szal=Math.min(100,f.szal+40)}else{kam=null;idle(f,.15);b.my=.5;idle(b,.15)}}}}};
  startQTE(q0)}
/* DOBIJ: ostatni cios */
function startKO(zZrywu){const f=H,b=B;if(b.st==='ko')return;hint=null;b.pl=null;b.hp=0;b.osz=0;b.st='bity';b.vx=0;b.y=0;b.t=0;pocs.length=0;mocno(.18,.2,.4);f.sm.on=0;f.y=0;f.face=b.x>f.x?1:-1;b.face=-f.face;f.x=cl(f.x,-GR+2,GR-2);b.x=cl(b.x,-GR+1.4,GR-1.4);if(Math.abs(b.x-f.x)<.9)f.x=b.x-f.face*1;dz.muzyka(null);ruch(b,b.S.id,{loop:1,rate:.35,bl:.2});idle(f,.1);const d=pick(KIER);b.zlam=1;
  const q0={typ:'ko',okno:1.7,L:[{d,cb(id){const n=FIN(f);uderz(f,b,n,{s:.34,dm:0,zas:3,kol:KK[d]});f.st='qcios';ujecie('daleko',f,b,9);kam.trzyma=1;q0.c={id}},zle(){q0.p=.35}}],krok(rd){if(q0.c&&f.t>=f.mv.s){q0.c=null;const k=KO[f.an.k.l];f.m.kosc(k,_c);iskry(lerp(_c.x,b.x,.4),Math.max(.6,_c.y),.1,3,KK[d],f.face);fala(b.x,1.2,KK[d],2.2);dz.cios(3);combo.n++;uiCombo();koBoss(1)}if(q0.p!=null&&(q0.p-=rd)<=0)koBoss(0)}};
  startQTE(q0);ujecie('niski',f,b,9);kam.trzyma=1;b.m.of[Kn.Spine*3]=.3}
function koBoss(ladnie){const b=B,f=H;qteUI(null);qte=null;ph='ko';b.st='ko';b.t=0;b.vy=ladnie?6.4:1.2;b.y=.05;b.vx=f.face*(ladnie?6.6:1.6);stat.ladnie=ladnie;stat.czas=rt-stat.t0;ruch(b,ladnie?pick(['padB','padW']):'padT',{od:ladnie?.34:0,rate:ladnie?.55:1.1,bl:.05,rm:0,py:null});mocno(.26,.14,1.5);wstrz=.18;PO.ink.value=1;PO.blur.value=.16;PO.flesz.value=.8;PO.fleszC.value.set('#fff');dz.ko();dz.tlum(1);if(kam)kam.T=2.4,kam.trzyma=0;TLU.ek.value=1}
/* ================= symulacja ================= */
function sim(dt){now+=dt;if(!H)return;krokGracz(H,dt);if(B){if(B.st==='bity'||B.st==='qboss'){B.t+=dt}else if(B.st==='ko'){B.t+=dt;if(B.y>0||B.vy>0){B.vy-=12*dt;B.y=Math.max(0,B.y+B.vy*dt);if(B.y<=0){B.vy=0;B.vx*=.35;krater(B.x,1);dz.upadek()}}}else if(ph==='walka'||ph==='smierc')krokBoss(B,dt)}
  if(H.st==='qcios'){H.t+=dt;if(H.t<H.mv.s)H.x+=H.mag*dt;else if(H.t>H.mv.s+.08)H.sm.on=0}if(B&&B.st==='qboss'&&B.mv&&B.t<B.mv.s)B.x+=B.mag*dt*.9;if(H.st==='bity'&&(H.y>0||H.vy>0)){H.vy-=15*dt;H.y=Math.max(0,H.y+H.vy*dt);if(H.y<=0)H.vy=0}
  for(const f of[H,B])if(f){f.x+=f.vx*dt;f.vx*=Math.exp(-dt*(f.st==='air'||f.st==='ko'&&f.y>0?.4:6));const gr=f===H?GR:GR;if(Math.abs(f.x)>gr){if(f.st==='air'&&Math.abs(f.vx)>3){f.vx*=-.35;dz.huk();wstrz=.06;kurz(f.x,6,1,f.y+.6)}f.x=cl(f.x,-gr,gr)}krokAnim(f,dt)}
  if(B&&!['lezy','ko','pada','wst'].includes(B.st)&&!['down','ko','salto'].includes(H.st)&&Math.abs(H.y-B.y)<1){const d=B.x-H.x,m=.62*(H.w+B.w)/2,s=Math.sign(d)||1;if(Math.abs(d)<m){const u=(m-Math.abs(d))/2;H.x-=s*u;B.x+=s*u}}
  for(const p of pocs){p.t+=dt;p.x+=p.v*dt;if(R()<dt*90)fx('plomien',{x:p.x+R(-.1,.1),y:.2,z:R(-.2,.2),vy:R(1,2.4),r:0,T:.3,s0:.5,s1:.2,c:pick(['#ff2030','#ff7040','#a01030'])});if(R()<dt*30)gruz(p.x,1);if(!p.hit&&Math.abs(p.x-H.x)<.32&&ph==='walka'){p.hit=1;B.mv.lv='l';obronaGracza({dm:p.dm,lv:'l',mc:2},H.x,.4,0)}}pocs=pocs.filter(p=>p.t<1.6&&Math.abs(p.x)<GR+1);
  if(hint){hint.t-=dt;if(hint.t<-.05)hint=null}for(const f of[H,B])if(f&&f.sm.on)f.mokre=1}
function klatka(rd){if(paused){return}rt+=rd;if(slowT>0){slowT-=rd;if(slowT<=0)slow=1}const Q=qte&&qte.st==='czek'&&qte.typ==='zryw'?Math.min(slow,.34):slow;let d=rd;if(stop>0){const u=Math.min(stop,d);stop-=u;d-=u}acc=Math.min(acc+d*Q,.1);let n=0;while(acc>=DT){sim(DT);acc-=DT;n+=DT;if(stop>0){acc=0;break}}if(qte)krokQTE(rd);if(combo.n&&(combo.t-=rd)<0){combo.n=0;combo.d=0;uiCombo()}
  for(const f of[H,B])if(f){const m=f.m,j=stop>0&&f.blysk>0?R(-.03,.03):0;f.blysk=Math.max(0,f.blysk-rd);m.u.blysk.value=f.blysk>.045?.85:f.blysk*8;if(f.boss){const z=hint&&hint.b===f&&hint.lv==='x'?.22+.2*Math.sin(rt*26):0;m.u.blyskC.value.set(z>0&&f.blysk<=0?'#ff1808':'#fff');if(z>0&&f.blysk<=0)m.u.blysk.value=z;m.u.zar.value=f.moc?.9+.35*Math.sin(rt*5):0}m.poloz(f.x+j,f.y,f.z,f.face,f.obr||0);if(n>0)smuga(f);f.sm.krok(rd);m.wlosy(n,now)}
  skrzydla(rd);AR?.krok(rd*(slow<1?.5:1),rt);SW_.krok(rd*Math.max(.25,Q));DYM.krok(rd*Math.max(.25,Q));TLU.t.value+=rd*(1+TLU.ek.value);TLU.ek.value=Math.max(0,TLU.ek.value-rd*.35);krokKam(rd);PO.t.value=rt;const o=(u,v)=>PO[u].value=Math.max(0,PO[u].value-rd*v);o('flesz',4.5);o('rgbs',.09);o('ink',9);PO.blur.value*=Math.exp(-rd*7);if(PO.blur.value<.004)PO.blur.value=0;if(calm){PO.flesz.value=Math.min(PO.flesz.value,.12);PO.ink.value=0;PO.rgbs.value=0;PO.blur.value=0}}
let acc=0;
/* skrzydla Kaina w drugiej fazie: ostre piora z ognia */
let SKR=null;function skrzydla(rd){const b=B&&B.id==='kain'&&B.skrz?B:H&&H.id==='kain'&&H.szal>=100?H:null;if(!b){if(SKR)SKR.visible=false;return}if(!SKR){SKR=new T3.Group;const mat=new T3.MeshBasicMaterial({color:KOL('#1a0408'),side:T3.DoubleSide}),kr=new T3.MeshBasicMaterial({color:KOL('#ff2838'),side:T3.DoubleSide,transparent:true,blending:T3.AdditiveBlending,depthWrite:false});for(const s of[-1,1]){const g=new T3.Group;g.s=s;for(let i=0;i<7;i++){const L=1.35-.13*i,p=new T3.BufferGeometry;const f=(w,l)=>{const q=new T3.BufferGeometry;q.setAttribute('position',new T3.Float32BufferAttribute([0,-w*.4,0,l*.55,w*.6,0,l,-w*.25,0,l*.5,-w*.9,0],3));q.setIndex([0,1,3,1,2,3]);return q};const a=new T3.Mesh(f(.15,L),mat),c=new T3.Mesh(f(.19,L*1.05),kr);c.position.z=-.012;const h=new T3.Group;h.add(a,c);h.i=i;g.add(h)}SKR.add(g)}scF.add(SKR)}SKR.visible=true;b.m.kosc('Spine1',_a,0,.4,-1);const t=rt;SKR.position.set(_a.x-b.face*.08,_a.y,-.10);for(const g of SKR.children)for(const h of g.children){const m=.5+.5*Math.sin(t*3.2);h.rotation.z=1.35-h.i*.30-m*.28+(g.s<0?.28:0);h.position.z=g.s*.10;h.rotation.y=g.s*.38;h.scale.x=-b.face}if(R()<rd*20)fx('plama',{x:_a.x+R(-.8,.3)*b.face,y:_a.y+R(-.2,.9),z:-.1,vy:R(.3,1),T:.8,s0:.12,s1:.02,c:'#ff3040'})}
