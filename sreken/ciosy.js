/* Sreken: ciosy gracza. Zasada: to, co trzymasz + to, co klikasz = inny cios. */
Object.assign(CIOS,{sruba:{s:.32,rec:.36,mc:3},mlyn:{s:.28,rec:.30,mc:2},dwojka:{s:.34,rec:.32,mc:3},nozyce:{s:.18,rec:.32,mc:2},smok:{s:.16,rec:.34,mc:3},kopLw:{s:.13,rec:.19,mc:1},bokL:{s:.14,rec:.21,mc:2},obuch:{s:.14,rec:.21,mc:2},hak2:{s:.11,rec:.18,mc:1},trzon:{s:.15,rec:.21,mc:2},zlot:{s:.25,rec:.32,mc:3},ciecie:{s:.14,rec:.2,mc:1},zamach:{s:.12,rec:.18,mc:1},kolano:{s:.11,rec:.18,mc:2},lokiec:{s:.10,rec:.17,mc:1},podciecie:{s:.19,rec:.26,mc:2},dlonie:{s:.15,rec:.25,mc:3},barkiem:{s:.16,rec:.25,mc:3},glowka:{s:.13,rec:.19,mc:2},depcze:{s:.14,rec:.19,mc:2},pieta:{s:.21,rec:.25,mc:3}});
/* odbicia lustrzane: ~nazwa to ten sam ruch druga strona */
const PARA=KO.map(k=>Kn[k.startsWith('Left')?'Right'+k.slice(4):k.startsWith('Right')?'Left'+k.slice(5):k]);
for(const n of Object.keys(KLIP)){const k=KLIP[n];KLIP['~'+n]={...k,n:'~'+n,lu:1,l:k.l==null?k.l:PARA[k.l]};if(CIOS[n])CIOS['~'+n]=CIOS[n]}
/* cztery serie bez trzymania: liczy sie, ktory to cios z rzedu (1-4) i ktora strzalka */
const SER={u:[['hak2',4],['kopLw',5],['kolano',6],['hak',11,'wybij']],d:[['nisko',4,0,'l'],['~pilka',5,0,'l'],['depcze',6,0,'l'],['podciecie',11,'podetnij','l']],l:[['~zamach',4],['lokiec',5],['bokL',6],['okrezny',12,'odrzuc',0,1]]};
/* [ruch, obrazenia, efekt, poziom, obroty, skok, dodatkowe trafienia, pokaz] */
const RG={
 'r>u':['Smok',['smok',14,'wybij',0,0,4.6,0,'slup']],
 'r>d':['Kosa',['podciecie',7,0,'l',1],['~podciecie',8,'podetnij','l',1]],
 'r>l':['Obrotówka',['okrezny',14,'odrzuc',0,1,0,0,'wir']],
 'l>r':['Taran',['barkiem',15,'odrzuc',0,0,0,0,'fala']],
 'l>u':['Śruba',['sruba',7,'podbij',0,0,0,2,'wir']],
 'l>d':['Ogon',['podciecie',6,0,'l',2,0,1],['~okreznyL',9,'odrzuc']],
 'u>r':['Lot',['zlot',14,'odrzuc',0,0,2.4]],
 'u>l':['Nożyce',['nozyce',6,0,0,0,2.6,1],['~okrezny',8,'wbij']],
 'u>d':['Pięta',['pieta',15,'wbij',0,0,1.6,0,'krater']],
 'd>r':['Kolano',['kolano',6],['glowka',6],['~hak',6,'wybij']],
 'd>u':['Salto',['flash',14,'wybij',0,0,2.2,0,'wir']],
 'd>l':['Młyn',['mlyn',7,'podbij',0,0,0,2]],
 'ur>d':['Meteor',['dwojka',24,'wbij',0,0,2.8,0,'krater']],
 'ur>l':['Tornado',['wir',8,'podbij',0,1,1.8,3,'wir']],
 'rd>u':['Erupcja',['hak',9,'wybij',0,0,0,0,'slup'],['smok',12,'podbij',0,1,4.8,1,'slup']],
 'rd>l':['Karuzela',['capo',6,'podbij',0,0,0,4,'wir']],
 'rl>u':['Gwiazda',['gwiazda',9,'wybij',0,0,0,2,'slup']],
 'rl>d':['Trzęsienie',['depcze',18,'wybij','l',0,1.6,0,'wstrzas']],
 'ud>r':['Fala',['dlonie',20,'odrzuc',0,0,0,0,'kula']],
 'ud>l':['Motyl',['motyl',12,'podbij',0,0,0,2,'wir']],
 'ul>r':['Rakieta',['oizuki',9],['barkiem',16,'odrzuc',0,1,0,0,'fala']],
 'ul>d':['Gilotyna',['pieta',9,0,0,0,2.2],['~pieta',14,'wbij',0,1,1.2,0,'krater']],
 'dl>r':['Karabin',['jab',4],['cross',4],['jab',4],['cross',4],['jab',4],['cross',4],['over',12,'odrzuc']],
 'dl>u':['Smoczy wir',['smok',8,'wybij',0,2,5.2,3,'slup']],
 'udl>r':['Burza pięści',['jab',5],['cross',5],['~zamach',5],['sierp',5],['lokiec',5],['hak2',5],['jab',5],['cross',5],['kolano',6],['dlonie',26,'odrzuc',0,0,0,0,'kula']],
 'rdl>u':['Słup ognia',['hak',8,'wybij'],['~hak',8,'podbij',0,1,3,0,'slup'],['smok',26,'podbij',0,3,5.4,3,'slup']],
 'url>d':['Koniec świata',['zlot',8,'wybij',0,0,3],['pieta',9,'podbij',0,1,2],['dwojka',32,'wbij',0,0,3,0,'wstrzas']],
 'urd>l':['Huragan',['okrezny',7,0,0,1],['~okrezny',7,0,0,1],['okreznyL',7,'wybij',0,1],['wir',10,'podbij',0,1,2,3,'wir'],['motyl',16,'odrzuc',0,1,0,1,'fala']]};
const NAZ=Object.fromEntries(Object.entries(RG).map(([k,v])=>[k,v[0]])),RAZEM=Object.keys(RG).length;
const maska=(h,d)=>KIER.filter(k=>k!==d&&h[k]).join('');
/* strona: strzalka w strone bossa liczy sie zawsze jak w prawo */
const str=(f,d)=>f.face>0||d==='u'||d==='d'?d:d==='r'?'l':'r';
const oknoO=()=>hint?Math.min(hint.T*.86,([.60,.48,.40][P.poz]+.05*U('kontra'))):0;
const wOknie=()=>hint&&hint.b===B&&(B.st==='zam')&&hint.t<=oknoO();
/* ---------------- wcisniecie ---------------- */
function wcis(d0){const f=H;if(!f)return;f.wcT=rt;ui4(d0,1);if(qte)return qte.wal?walWcis(d0):qteWcis(d0);if(ph!=='walka')return;const d=str(f,d0),m=maska({u:f.held.u,d:f.held.d,r:f.face>0?f.held.r:f.held.l,l:f.face>0?f.held.l:f.held.r},d),obcy=rt-(f.inne?.[d]??-9)<.24||m;f.inne=f.inne||{};for(const k of KIER)if(k!==d)f.inne[k]=rt;stat.wc=(stat.wc||0)+1;
  if(wOknie()&&!['down','ko'].includes(f.st)){const D=str(f,hint.d);if(d===D){if(hint.x2&&!hint.raz){hint.raz=1;hint.czy=!obcy;dz.klik();ui4(d0,2);return}return obronTeraz(d,!obcy&&(!hint.x2||hint.czy))}if(hint)hint.brud=1;return}
  if(gotowyZryw()){startZryw();return}
  f.kol=f.kol||[];if(f.kol.length>1){f.nad=Math.min(4,(f.nad||0)+1);return}f.kol.push({d,m,t:rt+.42})}
/* ---------------- wybor i start ciosu ---------------- */
function dzialaj(f){const K=f.kol||(f.kol=[]);while(K.length&&rt>K[0].t)K.shift();if(!K.length)return;const g=B;if(g.st==='ryk'||g.st==='bity')return;const c=f.st==='cios';if(!(wolny(f)||['kuc','blok','skok','par'].includes(f.st)||c&&f.tr&&f.kr>=f.M.length&&!f.wiele.length&&f.t>f.mv.s+(f.mv.mc>2?.085:.032)/f.tp))return;
  const q=K.shift();let id=q.m+'>'+q.d,M;f.tp=(1+Math.min(.5,combo.n*.012))*(K.length?1.12:1);
  if(q.m&&RG[id]){const r=RG[id],moc=q.m.length;if(moc===3&&rt-(f.ult??-99)<5){id=q.m.slice(1)+'>'+q.d;if(!RG[id])id=q.m[0]+q.m[2]+'>'+q.d}M=RG[id]||r;const nm=M[0];M=M.slice(1);if(moc===3&&M===r)0;if(q.m.length===3&&nm===r[0]){f.ult=rt;PO.flesz.value=.25;PO.fleszC.value.set(KK[q.d]);f.duch=1.6;mocno(.05,.4,.25)}f.c=0;f.lu=f.ostId===id?!f.lu:false;f.ostId=id;f.naz=nm;nazwa(nm,KK[strE(f,q.d)],id);if(q.m.length>1)f.duch=Math.max(f.duch||0,.55)}
  else{const i=f.c%4,S=q.d==='r'?[f.S.c[i],[4,5,6,12][i],i===3?'odrzuc':0]:SER[q.d][i];M=[S];f.c=i===3?0:f.c+1;f.lu=false;f.ostId='';f.naz=''}
  f.M=M;f.kr=0;f.dk=q.d;f.wiele=[];f.st='free';krokCiosu(f)}
const strE=(f,d)=>f.face>0||d==='u'||d==='d'?d:d==='r'?'l':'r';
function krokCiosu(f){const g=B,s=f.M[f.kr++],lz=g.st==='lezy';let[k,dm,ef,lv,ob,vy,n,fx_]=s;if(f.lu)k=k[0]==='~'?k.slice(1):'~'+k;if(lz&&f.M.length===1&&!f.naz){k=f.dk==='u'?'hak2':f.c%2?'depcze':'~depcze';lv='l'}
  const d=dist(),da=Math.max(0,d-1.35),S=CIOS[k].s/f.tp,cz=da>.3?Math.max(S,.13+.055*da):S;uderz(f,g,k,{s:cz,dm,ef:ef||0,lv:lv||'m',zas:3.6,kol:KK[strE(f,f.dk)],ost:f.naz&&f.kr>=f.M.length});f.mv.fx=fx_;f.mv.n=n||0;f.mv.kk=KK[strE(f,f.dk)];f.obT=ob?cz:0;f.obN=ob||0;if(vy&&f.y<.6){f.vy=Math.max(f.vy,vy);f.y=Math.max(f.y,.02)}if(da>.6||ob||fx_){f.duch=Math.max(f.duch||0,cz+.12)}if(da>.3)kurz(f.x,3,1)}
/* trafienie gracza: glowny cios, potem dogrywki */
function trafGracz(f,g,cz=1){const v=f.mv,k=KO[f.an.k.l],r=/Foot|Leg/.test(k);f.m.kosc(k,_c,0,0,r?.6:.3);const x=lerp(_c.x,g.x,.45),y=cl(_c.y,g.y+.15,g.y+1.75),z=_c.z,o={mc:cz<1?1:v.mc,x,y,z,ef:cz<1&&v.ef!=='podbij'?0:v.ef,kr:f.face,ost:v.ost,kol:v.kk};bijBossa(v.dm*cz*(1+.12*U('sila')),o);dz.bit(strE(f,f.dk),combo.n);
  if(cz===1){const X=v.fx;if(X)pokaz_(X,f,g,x,y,v.kk);for(let i=0;i<v.n;i++)f.wiele.push({t:f.t+.055*(i+1),c:.55});for(let i=0;i<(f.nad||0);i++)f.wiele.push({t:f.t+.03*(i+1)+.055*v.n,c:.35});f.nad=0}}
function pokaz_(X,f,g,x,y,c){if(X==='slup'){for(let i=0;i<26;i++)fx('plomien',{x:x+R(-.28,.28),y:R(0,.4),z:R(-.2,.2),vy:R(4,10),r:0,T:R(.3,.6),s0:R(.5,1.1),s1:.1,c:pick([c,'#fff','#ff8a2a'])});fx('krag',{x,y:.06,z:.1,T:.4,s0:.4,s1:3.6,c,asp:3.2,szyb:1});krater(x,.5)}
  else if(X==='wir'){for(let i=0;i<22;i++){const a=i/22*TAU;fx('kreska',{x:f.x+Math.cos(a)*.6,y:f.y+R(.4,1.7),z:Math.sin(a)*.6,vx:-Math.sin(a)*8,vy:R(-1,2),vz:Math.cos(a)*8,op:3,T:.35,s0:R(.5,.9),s1:.05,c:i%3?c:'#fff',wzdl:1,asp:.6})}fx('krag',{x:f.x,y:f.y+1,T:.3,s0:.6,s1:3.4,c,szyb:1,asp:2.2})}
  else if(X==='krater'){krater(g.x,1);wstrz=Math.max(wstrz,.09)}
  else if(X==='wstrzas'){krater(g.x,1.5);for(const s of[-1,1])for(let i=1;i<6;i++)fx('plomien',{x:g.x+s*i*.55,y:.2,z:0,vy:R(4,7),r:0,w:i*.045,T:.45,s0:1.3,s1:.2,c:pick([c,'#ffb040'])});wstrz=.13;PO.linie.value=.7}
  else if(X==='fala'){fala(x,y,c,.8);PO.blur.value=Math.max(PO.blur.value,.08)}
  else if(X==='kula'){fala(x,y,c,1.2);for(let i=0;i<30;i++)fx('kreska',{x:x+R(-.1,.4)*f.face,y:y+R(-.3,.3),vx:f.face*R(8,20),vy:R(-1.4,1.4),op:2,T:R(.25,.5),s0:R(.6,1.4),s1:.05,c:i%3?c:'#fff',wzdl:1,asp:.7});PO.blur.value=Math.max(PO.blur.value,.1);PO.ink.value=.5}}
/* ---------------- obrona w dobrym momencie ---------------- */
const KONTRA={d:['~podciecie',22,'podetnij','l',1],u:['zlot',24,'odrzuc',0,0,2.6],l:['okrezny',24,'odrzuc',0,1,0,0,'wir'],r:['barkiem',22,'odrzuc']};
function obronTeraz(d,czysto){const f=H,b=B,h=hint,lv=h.lv,v=b.mv;hint=null;f.kol=[];f.wiele=[];f.sm.on=0;ui4(strE(f,d),czysto?4:3);const x=(f.x+b.x)/2,y=d==='d'?1.55:d==='u'?.5:1.35,c=KK[strE(f,d)];
  if(v.fala)pocs=pocs.filter(p=>p.x*b.face<b.x*b.face);
  if(czysto){stat.par++;f.szal=Math.min(100,f.szal+16);combo.t=2.4;b.pl=null;b.st='hit';b.t=-.25;b.odp=0;b.lim=0;b.limM=b.D.lim+6;b.eq=Math.min(b.eqM,b.eq+b.eqM*.16);b.vx=0;b.sm.on=0;fala(x,y,c,1);iskry(x,y,.1,2,c,f.face);dz.paruj();napis('Idealnie!',c);PO.ink.value=.8;PO.fleszC.value.set(c);PO.rgbs.value=.02;wstrz=Math.max(wstrz,.05);mocno(.10,.22,.34);f.inv=.5;f.x=b.x-(f.face=b.x>f.x?1:-1)*Math.max(.8,Math.min(1.5,Math.abs(b.x-f.x)));f.M=[KONTRA[h.x2?'r':d]];f.kr=0;f.dk=d;f.tp=1;f.lu=false;f.naz='Kontra';f.duch=.7;f.st='free';krokCiosu(f);ujecie(pick(['niski','skos','bok']),f,b,.55);if(b.eq>=b.eqM&&!b.osz)f.poOsz=1;return}
  stat.unik++;f.szal=Math.min(100,f.szal+4);const dz_=v.dm*.22*b.sila*b.D.si*(P.poz===0?.6:P.poz===2?1.3:1);f.hp=Math.max(1,f.hp-dz_);f.st='par';f.t=0;ruch(f,d==='d'?'kuc':d==='u'?'skok':'parowanie',{rate:d==='d'?4:2.4,bl:.04,rm:0});if(d==='u'){f.vy=3.6;f.y=.02}if(h.x2){f.st='salto';ruch(f,'salto',{rate:1.9,bl:.05});f.inv=.3;kurz(f.x,3)}
  b.tr=1;b.t=Math.max(b.t,b.T);b.st='cios';if(b.an.hit)b.an.tau=Math.max(b.an.tau,b.an.hit-.02);fala(x,y,c,.45);iskry(x,y,.1,0,c,f.face);dz.blok();napis('Odbite',c);mocno(.045,.5,.12);if(combo.n)combo.t=Math.max(combo.t,1.2)}
/* ---------------- krok gracza ---------------- */
function krokGracz(f,dt){f.t+=dt;const g=B;f.inv=Math.max(0,f.inv-dt);f.wiele=f.wiele||[];if(ph==='walka')dzialaj(f);const F=f.face>0?'r':'l',Bk=f.face>0?'l':'r',h=f.held,ile=(h.u|0)+(h.d|0)+(h.l|0)+(h.r|0);
  if(f.y>0||f.vy>0){if(!['down','ko','cios'].includes(f.st)){f.vy-=16*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0){f.vy=0;kurz(f.x,3);if(f.st==='skok')idle(f,.1)}}}
  if(wolny(f)||f.st==='kuc'||f.st==='blok'){if(g)f.face=g.x>f.x?1:-1;const d=g?dist():3,dl=f.t>.02&&rt-(f.wcT??0)>.12;
    if(f.y>.05){if(f.st!=='skok'){f.st='skok';ruch(f,'skok',{od:.25,rate:1,bl:.1,rm:0,py:null})}}
    else if(h.d&&ile===1&&dl){if(f.st!=='kuc'){f.st='kuc';ruch(f,'kuc',{rate:3.4,bl:.07,rm:0})}}else if(f.st==='kuc')idle(f,.1);
    else if(h.u&&ile===1&&dl){if(f.kl!=='lad'){f.kl='lad';f.st='chod';ruch(f,'kata',{loop:1,bl:.12,rate:1.6})}f.szal=Math.min(100,f.szal+9*dt);if(R()<dt*26)fx('plomien',{x:f.x+R(-.4,.4),y:R(0,.5),z:R(-.3,.3),vy:R(2,5),r:0,T:.4,s0:.5,s1:.05,c:pick(['#ffc61a','#fff','#ff8a2a'])})}
    else{const v=h[F]&&!h[Bk]?1:h[Bk]&&!h[F]?-1:0,zagr=hint||f.st==='blok'&&f.t<.18;
      if(v<0&&zagr){if(f.st!=='blok'){f.st='blok';f.t=0;f.kl='';ruch(f,'blok',{rate:3,bl:.05,rm:0})}}
      else if(v>0&&d>1.02||v<0){const s=v>0?(d>2.2?5.4:3.2):-2.6,kl=v>0?(d>2.2?'bieg':'chod'):'tyl';if(f.st!=='chod'||f.kl!==kl){f.st='chod';f.kl=kl;ruch(f,kl,{loop:1,pp:0,rate:kl==='bieg'?1.3:2.2,bl:.1})}f.x+=s*f.face*dt}
      else if(f.st==='chod'||f.st==='blok'&&f.t>.15){f.kl='';idle(f,.12)}}}
  else if(f.st==='cios'){const v=f.mv;f.kl='';const wPow=g&&g.st==='air'&&g.y>.35;if(wPow&&f.t<v.s+.1){f.y+=(cl(g.y-.35,0,1.7)-f.y)*Math.min(1,dt*16);f.vy=0}else if(f.y>0||f.vy>0){f.vy-=(f.t<v.s?9:17)*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0)f.vy=0}
    if(f.t<v.s)f.x+=f.mag*dt;else if(!f.tr){const d=g?Math.abs(g.x-f.x):9,zas=f.an.k.z*.1*f.w+.75;if(g&&d<zas+.35&&g.st!=='wst'&&!(g.st==='lezy'&&(g.otg|0)>2)){f.tr=1;trafGracz(f,g)}else f.tr=2}
    if(f.tr===1&&f.wiele.length){for(const w of f.wiele)if(f.t>=w.t){w.ok=1;if(Math.abs(g.x-f.x)<2.2&&g.st!=='ko'&&g.st!=='wst')trafGracz(f,g,w.c)}f.wiele=f.wiele.filter(w=>!w.ok)}
    if(f.st!=='cios')return;if(f.tr&&f.kr<f.M.length&&!f.wiele.length&&f.t>v.s+(v.mc>2?.10:.045)/f.tp){if(dist()<3.2)krokCiosu(f);else f.kr=f.M.length;return}
    if(f.t>v.s+v.rec/f.tp+(f.tr===2?.04:0)&&!f.wiele.length){f.sm.on=0;if(f.cT!==0&&rt-(f.cR||0)>9)f.c=0;f.cR=rt;f.pust=rt;idle(f,.13);if(f.y>.05){f.st='skok';ruch(f,'skok',{od:.25,rate:1,bl:.1,rm:0,py:null})}}else if(f.t>v.s+.09)f.sm.on=0}
  else if(f.st==='salto'){if(f.t>.40)idle(f,.1)}
  else if(f.st==='par'){if(f.t>.17)idle(f,.1)}
  else if(f.st==='hit'){if(f.t>.26)idle(f,.12)}
  else if(f.st==='down'){if(f.y>0||f.vy>0){f.vy-=15*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0){f.vy=0;dz.upadek();kurz(f.x,7,1.2);f.vx*=.4}}if(f.t>.50&&!f.wsta){f.wsta=1;ruch(f,'wst',{rate:5.2,bl:.14,rm:0})}if(f.t>.95){f.wsta=0;f.inv=.5;idle(f,.14)}}
  else if(f.st==='ko'){if(f.y>0||f.vy>0){f.vy-=13*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0){f.vy=0;dz.upadek();krater(f.x,.7)}}}
  if(f.st!=='cios'&&rt-(f.pust??-9)>.55)f.c=0;if(f.obT){const u=cl(f.t/f.obT);f.obr=-(1-u*u*(3-2*u))*f.obN*TAU*f.face;if(u>=1||f.st!=='cios'){f.obT=0;f.obr=0}}}
/* ---------------- WAL WE WSZYSTKO: kazde wcisniecie to cios ---------------- */
const WALC=['jab','cross','~zamach','sierp','lokiec','hak2','kopLw','kolano','~sierp','kopR','kopL','~hak2'];
function walStart(q,T,fin){q.wal={t:T,T,n:0,a:0,fin};q.st='wal';ui4wal(1);dz.zryw();ujecie('skos',H,B,99);kam.trzyma=1;H.st='qcios'}
function walWcis(d){const q=qte,w=q.wal,f=H,b=B;if(w.t<=0)return;w.n++;stat.qte++;const c=KK[d];if(rt-w.a>.055){w.a=rt;const k=WALC[(w.n*5+KIER.indexOf(d)*3)%WALC.length];uderz(f,b,k,{s:.045,dm:0,zas:2.4,kol:c,cicho:1});f.st='qcios'}
  const x=b.x-f.face*R(.0,.22),y=b.y+R(.8,1.65);bijBossa(4.2*(1+.10*U('sila')),{mc:w.n%4===0?1:0,x,y,z:R(-.1,.15),kr:f.face,qte:1,kol:c,mal:1});dz.bit(d,w.n+8);if(w.n%6===0){ujecie(UJ[(w.n/6|0)%6],f,b,99);kam.trzyma=1;fala(x,y,c,.6)}wstrz=Math.max(wstrz,.03);PO.linie.value=Math.min(1,.35+w.n*.02);b.st='bity';ui4sila(Math.min(1,w.n/24))}
function walKrok(q,rd){const w=q.wal;if(!w||w.t<=0)return;w.t-=rd;ui4czas(Math.max(0,w.t/w.T));if(w.t<=0){ui4wal(0);w.fin(w.n)}}
