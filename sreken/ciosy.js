/* Sreken: ciosy gracza. Zasada: to, co trzymasz + to, co klikasz = inny cios. Strzalki ruszaja, Z reka, X noga, C z calej sily. */
Object.assign(CIOS,{sruba:{s:.30,rec:.36,mc:3},mlyn:{s:.28,rec:.30,mc:2},dwojka:{s:.32,rec:.32,mc:3},nozyce:{s:.18,rec:.32,mc:2},smok:{s:.16,rec:.36,mc:3},kopLw:{s:.13,rec:.19,mc:1},bokL:{s:.14,rec:.21,mc:2},obuch:{s:.14,rec:.21,mc:2},hak2:{s:.11,rec:.18,mc:1},trzon:{s:.15,rec:.21,mc:2},zlot:{s:.25,rec:.34,mc:3},ciecie:{s:.14,rec:.2,mc:1},zamach:{s:.12,rec:.18,mc:1},kolano:{s:.11,rec:.18,mc:2},lokiec:{s:.10,rec:.17,mc:1},podciecie:{s:.18,rec:.26,mc:2},dlonie:{s:.15,rec:.26,mc:3},barkiem:{s:.16,rec:.26,mc:3},glowka:{s:.13,rec:.19,mc:2},depcze:{s:.14,rec:.19,mc:2},pieta:{s:.21,rec:.26,mc:3}});
/* odbicia lustrzane: ~nazwa to ten sam ruch druga strona */
const PARA=KO.map(k=>Kn[k.startsWith('Left')?'Right'+k.slice(4):k.startsWith('Right')?'Left'+k.slice(5):k]);
for(const n of Object.keys(KLIP)){const k=KLIP[n];KLIP['~'+n]={...k,n:'~'+n,lu:1,l:k.l==null?k.l:PARA[k.l]};if(CIOS[n])CIOS['~'+n]=CIOS[n]}
/* seria bez kierunku: cztery ciosy, kazdy moze byc z innego guzika. [obrazenia, efekt] */
const SER={a:[[4],[5],[6],[12,'odrzuc']],b:[[5],[6],[7],[13,'odrzuc']],c:[[9,'cofnij'],[10],[15,'odrzuc']]};
/* [ruch, obrazenia, efekt, poziom, obroty, 0, dodatkowe trafienia, pokaz] */
const RG={
 '>a':0,
 'r>a':['Prosta',['oizuki',13,'cofnij']],
 'l>a':['Z obrotu',['lokiec',6,0,0,1],['~hak2',7,'cofnij']],
 'u>a':['Podbródkowy',['hak2',5],['hak',10,'wybij']],
 'd>a':['Winda',['hak',12,'wybij']],
 'r>b':['Boczny',['boczny',13,'odrzuc']],
 'l>b':['Z półobrotu',['okreznyL',14,'odrzuc',0,1]],
 'u>b':['Z wyskoku',['zlot',14,'odrzuc']],
 'd>b':['Podcięcie',['podciecie',10,'podetnij','l',1]],
 'r>c':['Buldożer',['barkiem',17,'odrzuc',0,0,0,0,'fala']],
 'l>c':['Młot',['sierp',7,0,0,1],['over',13,'wbij']],
 'u>c':['Topór',['pieta',18,'wbij',0,0,0,0,'krater']],
 'd>c':['Tąpnięcie',['depcze',16,'wybij','l',0,0,0,'wstrzas']],
 'a>b':['Raz, dwa, but',['jab',4],['cross',5],['okrezny',11,'odrzuc']],
 'a>c':['Dwie dłonie',['hak2',5],['dlonie',15,'odrzuc',0,0,0,0,'kula']],
 'b>a':['Kolano i hak',['kolano',6],['hak',10,'wybij']],
 'b>c':['Wiatrak',['okrezny',7,0,0,1],['wir',8,'podbij',0,1,0,2,'wir']],
 'c>a':['Grad',['over',7],['~sierp',7],['glowka',12,'odrzuc']],
 'c>b':['Kosiarka',['podciecie',7,0,'l',1],['gwiazda',11,'wybij']],
 'abc':['Burza pięści',['jab',5],['cross',5],['~zamach',5],['sierp',5],['lokiec',5],['hak2',5],['jab',5],['cross',5],['kolano',6],['dlonie',26,'odrzuc',0,0,0,0,'kula']],
 'r>u':['Smok',['smok',14,'wybij',0,0,0,0,'slup']],
 'r>d':['Kosa',['podciecie',7,0,'l',1],['~podciecie',8,'podetnij','l',1]],
 'r>l':['Obrotówka',['okrezny',14,'odrzuc',0,1,0,0,'wir']],
 'l>r':['Taran',['barkiem',15,'odrzuc',0,0,0,0,'fala']],
 'l>u':['Śruba',['sruba',7,'podbij',0,0,0,2,'wir']],
 'l>d':['Ogon',['podciecie',6,0,'l',1,0,1],['~okreznyL',9,'odrzuc']],
 'u>r':['Lot',['zlot',14,'odrzuc']],
 'u>l':['Nożyce',['nozyce',6,0,0,0,0,1],['~okrezny',8,'wbij']],
 'u>d':['Pięta',['pieta',15,'wbij',0,0,0,0,'krater']],
 'd>r':['Kolano',['kolano',6],['glowka',6],['~hak',6,'wybij']],
 'd>u':['Salto',['flash',14,'wybij',0,0,0,0,'wir']],
 'd>l':['Młyn',['mlyn',7,'podbij',0,0,0,2]],
 'ur>d':['Meteor',['dwojka',24,'wbij',0,0,0,0,'krater']],
 'ur>l':['Tornado',['wir',8,'podbij',0,1,0,3,'wir']],
 'rd>u':['Erupcja',['hak',9,'wybij',0,0,0,0,'slup'],['smok',12,'podbij',0,1,0,1,'slup']],
 'rd>l':['Karuzela',['capo',6,'podbij',0,0,0,4,'wir']],
 'rl>u':['Gwiazda',['gwiazda',9,'wybij',0,0,0,2,'slup']],
 'rl>d':['Trzęsienie',['depcze',18,'wybij','l',0,0,0,'wstrzas']],
 'ud>r':['Fala',['dlonie',20,'odrzuc',0,0,0,0,'kula']],
 'ud>l':['Motyl',['motyl',12,'podbij',0,0,0,2,'wir']],
 'ul>r':['Rakieta',['oizuki',9],['barkiem',16,'odrzuc',0,1,0,0,'fala']],
 'ul>d':['Gilotyna',['pieta',9],['~pieta',14,'wbij',0,1,0,0,'krater']],
 'dl>r':['Karabin',['jab',4],['cross',4],['jab',4],['cross',4],['jab',4],['cross',4],['over',12,'odrzuc']],
 'dl>u':['Smoczy wir',['smok',8,'wybij',0,1,0,3,'slup']],
 'udl>r':['Lawina',['jab',5],['cross',5],['~zamach',5],['sierp',5],['kolano',6],['~hak2',5],['kopL',6],['kopR',6],['dlonie',26,'odrzuc',0,0,0,0,'kula']],
 'rdl>u':['Słup ognia',['hak',8,'wybij'],['~hak',8,'podbij',0,1,0,0,'slup'],['smok',26,'podbij',0,1,0,3,'slup']],
 'url>d':['Koniec świata',['zlot',8,'wybij'],['pieta',9,'podbij',0,1],['dwojka',32,'wbij',0,0,0,0,'wstrzas']],
 'urd>l':['Huragan',['okrezny',7,0,0,1],['~okrezny',7,0,0,1],['okreznyL',7,'wybij',0,1],['wir',10,'podbij',0,1,0,3,'wir'],['motyl',16,'odrzuc',0,1,0,1,'fala']]};
delete RG['>a'];
const NAZ=Object.fromEntries(Object.entries(RG).map(([k,v])=>[k,v[0]])),RAZEM=Object.keys(RG).length;
const maska=(h,d)=>KIER.filter(k=>k!==d&&h[k]).join('');
/* strona: strzalka w strone bossa liczy sie zawsze jak w prawo */
const str=(f,d)=>f.face>0||d!=='r'&&d!=='l'?d:d==='r'?'l':'r',strE=str;
const wzgl=f=>({u:f.held.u,d:f.held.d,r:f.face>0?f.held.r:f.held.l,l:f.face>0?f.held.l:f.held.r});
const oknoO=()=>hint?Math.min(hint.T*.86,([.62,.50,.42][P.poz]+.05*U('kontra'))):0;
const wOknie=()=>hint&&hint.b===B&&(B.st==='zam')&&hint.t<=oknoO();
/* ---------------- wcisniecie ---------------- */
function wcis(d0){const f=H;if(!f)return;f.wcT=rt;ui4(d0,1);if(qte)return qte.wal?walWcis(d0):KIER.includes(d0)&&qteWcis(d0);if(ph!=='walka')return;const g3=GUZ.includes(d0),d=str(f,d0);stat.wc=(stat.wc||0)+1;
  /* szybkie wstanie po upadku */
  if(f.st==='lezy'||f.st==='lot'&&f.y<.3)f.tech=rt;
  if(!g3&&wOknie()&&!lezacy(f)){const D=str(f,hint.d);if(d===D){if(hint.x2&&!hint.raz){hint.raz=1;dz.klik();ui4(d0,2);return}return obronTeraz(d,true)}}
  if(d0==='c'&&gotowyZryw()){startZryw();return}
  const m=maska(wzgl(f),d);let id='';
  if(g3){const in_=GUZ.filter(k=>k!==d0&&f.held[k]);if(in_.length===2)id='abc';else if(m)id=(RG[m+'>'+d0]?m:m.includes('d')?'d':m.includes('u')?'u':m[0])+'>'+d0;else if(in_.length)id=in_[0]+'>'+d0}
  else if(m&&RG[m+'>'+d])id=m+'>'+d;
  else{ruszaj(f,d);return}
  f.kol=f.kol||[];if(f.kol.length>1){f.nad=Math.min(3,(f.nad||0)+1);return}f.kol.push({d,id,t:rt+.40})}
/* ---------------- ruch ze strzalek: doskok, odskok, skok ---------------- */
function ruszaj(f,d){const o=f.dbl;f.dbl={d,t:rt};if(!(wolny(f)||f.st==='kuc'||f.st==='blok'))return;if(d==='u'){skacz(f);return}if(o&&o.d===d&&rt-o.t<.26){f.dbl=null;if(d==='r')doskok(f);else if(d==='l')odskocz(f)}}
function skacz(f){const h=wzgl(f);f.st='skok';f.t=0;f.vy=4.7;f.y=.01;f.vx=0;f.skV=h.r?2.6:h.l?-2.4:0;f.kl='';ruch(f,'skok',{od:.07,rate:0,bl:.07,rm:0});kurz(f.x,3);dz.swist(0)}
function doskok(f){f.st='dosk';f.t=0;f.kl='';ruch(f,'bieg',{loop:1,pp:0,rate:1.7,bl:.05,rm:0});f.duch=.22;kurz(f.x,5,1.2);dz.swist(1)}
function odskocz(f){f.st='unik';f.t=0;f.kl='';ruch(f,'odskok',{od:0,rate:1.9,bl:.05,rm:0});f.duch=.2;kurz(f.x,4,1);dz.swist(1)}
/* ---------------- wybor i start ciosu ---------------- */
function dzialaj(f){const K=f.kol;while(K.length&&rt>K[0].t)K.shift();if(!K.length)return;const g=B;if(g.st==='ryk'||g.st==='bity')return;const c=f.st==='cios';if(!(wolny(f)||['kuc','blok','skok','par','dosk','unik'].includes(f.st)||c&&f.M&&f.kr>=f.M.length&&!f.wiele.length&&f.t>f.mv.s+(f.tr===1?(f.mv.mc>2?.105:.055):.13)/f.tp))return;
  const q=K.shift(),gu=GUZ.includes(q.d);let id=q.id,M,r=RG[id];f.tp=1+Math.min(.35,combo.n*.009);
  if(r&&id.length>=3&&(id==='abc'||id.length===5)){if(rt-(f.ult??-99)<5){id=id==='abc'?'a>c':id.slice(1);r=RG[id]}else{f.ult=rt;PO.flesz.value=.2;PO.fleszC.value.set(KK[q.d]);f.duch=1.4}}
  if(r){M=r.slice(1);f.c=0;f.lu=f.ostId===id?!f.lu:false;f.ostId=id;f.naz=r[0];nazwa(r[0],KK[strE(f,q.d)],id);if(id.length>3)f.duch=Math.max(f.duch||0,.5)}
  else if(gu){if(f.y>.05){/* z powietrza */M=[{a:['~zamach',9,'wbij'],b:['zlot',13,'odrzuc'],c:['pieta',15,'wbij',0,0,0,0,'krater']}[q.d]];f.naz='';f.c=0}else{const S=SER[q.d],n=S.length,i=Math.min(f.c,n-1),L=f.S[q.d];let k=L[i%L.length];if(g.st==='lot'&&g.y<.34&&q.d!=='c')k=q.d==='a'?(f.c%2?'~hak2':'hak2'):(f.c%2?'~kopLw':'kopLw');M=[[k,...S[i]]];f.c=i>=n-1?0:f.c+1;f.lu=false;f.ostId='';f.naz=''}}
  else return;
  f.M=M;f.kr=0;f.dk=q.d;f.wiele=[];f.st='free';krokCiosu(f)}
/* przeciwnik moze zaslonic sie przed poczatkiem serii; ciezki cios (C) przelamuje garde */
function moze(b,f){if(!b||b.osz||!(b.st==='free'||b.st==='chod')||b.odp||f.y>.05||dist()>2.6)return false;const g=(b.D.gd||0)*[.5,1,1.3][P.poz]*(b.faza?1.2:1)*(P.nauka?1:.3);return R()<g}
function krokCiosu(f){const g=B,s=f.M[f.kr++],lz=g.st==='lezy';let[k,dm,ef,lv,ob,,n,fx_]=s;if(f.lu)k=k[0]==='~'?k.slice(1):'~'+k;if(lz&&f.M.length===1&&!f.naz){k=f.dk==='a'?'nisko':f.c%2?'depcze':'~depcze';lv='l'}
  if(f.kr===1&&moze(g,f)){g.st='gard';g.t=0;g.gT=.3;g.kl='';g.vx=0;ruch(g,'blok',{rate:3,bl:.06,rm:0})}
  const da=Math.max(0,dist()-1.3),S=CIOS[k].s/f.tp,cz=da>.3?Math.max(S,.13+.05*da):S;uderz(f,g,k,{s:cz,dm,ef:ef||0,lv:lv||'m',zas:2.7,kol:KK[strE(f,f.dk)],ost:f.naz&&f.kr>=f.M.length});f.mv.fx=fx_;f.mv.n=n||0;f.mv.kk=KK[strE(f,f.dk)];f.obT=ob?cz:0;f.obN=ob||0;if(da>.8||ob||fx_)f.duch=Math.max(f.duch||0,cz+.10);if(da>.4)kurz(f.x,3,1)}
/* trafienie gracza: glowny cios, potem dogrywki */
function trafGracz(f,g,cz=1){const v=f.mv,k=KO[f.an.k.l],r=/Foot|Leg/.test(k);f.m.kosc(k,_c,0,0,r?.6:.3);const lt=g.st==='lot',x=lerp(_c.x,g.x,.45),y=lt?cl(_c.y,g.y-.15,g.y+.55):cl(_c.y,.15,1.75),z=_c.z;
  if(cz===1&&g.st==='gard'&&!lt){if(f.dk==='c'||v.mc>2&&v.ef){g.st='free';napis('Garda pękła!','#ff8a1f');dz.huk();v.ef=v.ef||'cofnij';g.eq=Math.min(g.eqM,g.eq+12)}else{g.gT=.34;g.vx=f.face*(1.2+v.mc);reaguj(g,'o',1,1,.2);iskry(x,y,z,0,'#9fd0ff',f.face,1);dz.blok();g.hp=Math.max(1,g.hp-v.dm*.1);f.szal=Math.min(100,f.szal+.8);mocno(.022);f.nad=0;return}}
  bijBossa(v.dm*cz*(1+.12*U('sila')),{mc:cz<1?1:v.mc,x,y,z,ef:cz<1&&v.ef!=='podbij'?0:v.ef,kr:f.face,ost:v.ost,kol:v.kk,n:v.k,fx:v.fx,cz});dz.bit(GUZ.includes(f.dk)?{a:'l',b:'d',c:'r'}[f.dk]:strE(f,f.dk),combo.n);
  if(cz===1){const X=v.fx;if(X)pokaz_(X,f,g,x,y,v.kk);for(let i=0;i<v.n;i++)f.wiele.push({t:f.t+.06*(i+1),c:.55});for(let i=0;i<(f.nad||0);i++)f.wiele.push({t:f.t+.035*(i+1)+.06*v.n,c:.35});f.nad=0}}
function pokaz_(X,f,g,x,y,c){if(X==='slup'){for(let i=0;i<26;i++)fx('plomien',{x:x+R(-.28,.28),y:R(0,.4),z:R(-.2,.2),vy:R(4,10),r:0,T:R(.3,.6),s0:R(.5,1.1),s1:.1,c:pick([c,'#fff','#ff8a2a'])});fx('krag',{x,y:.06,z:.1,T:.4,s0:.4,s1:3.6,c,asp:3.2,szyb:1});krater(x,.5)}
  else if(X==='wir'){for(let i=0;i<22;i++){const a=i/22*TAU;fx('kreska',{x:f.x+Math.cos(a)*.6,y:f.y+R(.4,1.7),z:Math.sin(a)*.6,vx:-Math.sin(a)*8,vy:R(-1,2),vz:Math.cos(a)*8,op:3,T:.35,s0:R(.5,.9),s1:.05,c:i%3?c:'#fff',wzdl:1,asp:.6})}fx('krag',{x:f.x,y:f.y+1,T:.3,s0:.6,s1:3.4,c,szyb:1,asp:2.2})}
  else if(X==='krater'){g.lot||krater(g.x,.8);wstrz=Math.max(wstrz,.05)}
  else if(X==='wstrzas'){krater(g.x,1.5);for(const s of[-1,1])for(let i=1;i<6;i++)fx('plomien',{x:g.x+s*i*.55,y:.2,z:0,vy:R(4,7),r:0,w:i*.045,T:.45,s0:1.3,s1:.2,c:pick([c,'#ffb040'])});wstrz=.13;PO.linie.value=.7}
  else if(X==='fala'){fala(x,y,c,.8);PO.blur.value=Math.max(PO.blur.value,.08)}
  else if(X==='kula'){fala(x,y,c,1.2);for(let i=0;i<30;i++)fx('kreska',{x:x+R(-.1,.4)*f.face,y:y+R(-.3,.3),vx:f.face*R(8,20),vy:R(-1.4,1.4),op:2,T:R(.25,.5),s0:R(.6,1.4),s1:.05,c:i%3?c:'#fff',wzdl:1,asp:.7});PO.blur.value=Math.max(PO.blur.value,.1);PO.ink.value=.5}}
/* ---------------- obrona w dobrym momencie ---------------- */
const KONTRA={d:['~podciecie',22,'podetnij','l',1],u:['zlot',24,'odrzuc'],l:['okrezny',24,'odrzuc',0,1,0,0,'wir'],r:['barkiem',22,'odrzuc']};
function obronTeraz(d,czysto){const f=H,b=B,h=hint,v=b.mv;hint=null;f.kol=[];f.wiele=[];f.sm.on=0;f.vy=f.y>0?Math.min(f.vy,-2.5):0;ui4(strE(f,d),4);const x=(f.x+b.x)/2,y=d==='d'?1.55:d==='u'?.5:1.35,c=KK[strE(f,d)];
  if(v.fala)pocs=pocs.filter(p=>p.x*b.face<b.x*b.face);
  stat.par++;f.szal=Math.min(100,f.szal+16);combo.t=2.4;b.pl=null;b.st='hit';b.t=0;b.hs=.62;b.odp=0;b.lim=0;b.limM=b.D.lim+6;b.eq=Math.min(b.eqM,b.eq+b.eqM*.16);b.vx=0;b.sm.on=0;ruch(b,b.S.id,{loop:1,bl:.10});reaguj(b,'s',.9,1,.6);fala(x,y,c,1);iskry(x,y,.1,2,c,f.face);dz.paruj();napis('Idealnie!',c);PO.ink.value=.7;PO.fleszC.value.set(c);PO.rgbs.value=.02;wstrz=Math.max(wstrz,.04);mocno(.07,.30,.26);f.inv=.5;f.face=b.x>f.x?1:-1;const D=Math.abs(b.x-f.x);if(D<.8)f.x=b.x-f.face*.8;f.M=[KONTRA[h.x2?'r':d]];f.kr=0;f.dk=d;f.tp=1;f.lu=false;f.naz='Kontra';f.duch=.6;f.st='free';krokCiosu(f);ujecie(pick(['niski','skos','bok']),f,b,.5)}
/* ---------------- krok gracza ---------------- */
function krokGracz(f,dt){f.t+=dt;const g=B;f.inv=Math.max(0,f.inv-dt);if(ph==='walka')dzialaj(f);const h=wzgl(f),ile=(h.u|0)+(h.d|0)+(h.l|0)+(h.r|0);
  if(f.lot){krokLotu(f,dt);if(f.st==='lezy'&&f.t===0&&rt-(f.tech??-9)<.35){f.t=.2}}
  else if(f.st==='skok'){/* poza skoku idzie za faza lotu, nigdy nie staje */f.vy-=16*dt;f.y+=f.vy*dt;f.x+=f.skV*f.face*dt;const u=cl((4.7-f.vy)/9.4);f.an.t=lerp(.09,.44,u);if(f.y<=0){f.y=0;f.vy=0;kurz(f.x,3);idle(f,.12);reaguj(f,'o',.8,1,.16)}}
  else if(f.st==='dosk'){f.x+=7.6*f.face*dt*(f.t<.16?1:.6);f.face=g&&g.x<f.x?-1:1;if(f.t>.24||g&&dist()<.95)idle(f,.10)}
  else if(f.st==='unik'){f.x-=6.4*f.face*dt*Math.max(0,1-f.t/.30);if(f.t>.26)idle(f,.12)}
  else if(wolny(f)||f.st==='kuc'||f.st==='blok'){if(g)f.face=g.x>f.x?1:-1;const d=g?dist():3,dl=f.t>.02;
    if(h.d&&ile===1&&dl){if(f.st!=='kuc'){f.st='kuc';f.t=0;f.kl='';ruch(f,'kuc',{rate:3.0,bl:.07,rm:0})}}else if(f.st==='kuc')idle(f,.12);
    else{const v=h.r&&!h.l?1:h.l&&!h.r?-1:0;
      if(v<0&&(hint||f.st==='blok'&&f.t<.24)){if(f.st!=='blok'){f.st='blok';f.t=0;f.kl='';ruch(f,'blok',{rate:3,bl:.06,rm:0})}else if(hint)f.t=Math.min(f.t,.1)}
      else if(v>0&&d>1.0||v<0){const s=v>0?(d>2.4?4.6:2.7):-2.3;idz(f,v>0?(d>2.4?'bieg':'chod'):'tyl',s);f.x+=s*f.face*dt}
      else if(f.st==='chod'||f.st==='blok'&&f.t>.15)idle(f,.14)}}
  else if(f.st==='cios'){const v=f.mv;f.kl='';if(f.y>0||f.vy>0){f.vy-=16*dt;f.y=Math.max(0,f.y+f.vy*dt);if(f.y<=0)f.vy=0}
    if(f.t<v.s){if(g)dobieg(f,g,dt)}else if(!f.tr){const d=g?Math.abs(g.x-f.x):9;if(g&&d<zasieg(f)+.55&&g.st!=='wst'&&!(g.st==='lezy'&&(g.otg|0)>(g.nr>2?0:1))){f.tr=1;trafGracz(f,g)}else f.tr=2}
    if(f.st!=='cios')return;
    if(f.tr===1&&f.wiele.length){for(const w of f.wiele)if(f.t>=w.t){w.ok=1;if(Math.abs(g.x-f.x)<2.2&&g.st!=='ko'&&g.st!=='wst'&&f.st==='cios')trafGracz(f,g,w.c)}f.wiele=f.wiele.filter(w=>!w.ok)}
    if(f.st!=='cios')return;if(f.M&&f.tr&&f.kr<f.M.length&&!f.wiele.length&&f.t>v.s+(v.mc>2?.115:.07)/f.tp){if(f.tr===1||dist()<2.2)krokCiosu(f);else f.kr=f.M.length;return}
    if(f.t>v.s+v.rec/f.tp+(f.tr===2?.05:0)&&!f.wiele.length){f.sm.on=0;f.pust=rt;if(f.y>.05){f.st='skok';f.skV=0;ruch(f,'skok',{od:.3,rate:0,bl:.1,rm:0})}else idle(f,.17)}else if(f.t>v.s+.09)f.sm.on=0}
  else if(f.st==='salto'){if(f.t>.40)idle(f,.12)}
  else if(f.st==='par'){if(f.t>.17)idle(f,.12)}
  else if(f.st==='hit'){if(f.t>(f.hs||.3)){f.st='free';f.t=0}}
  else if(f.st==='lezy'){if(f.t>.24&&ph==='walka'){f.st='wst';f.t=0;ruch(f,'wst',{od:f.siedzi?1.0:.95,rate:3.1,bl:.16,rm:0})}}
  else if(f.st==='wst'){if(f.t>.50){f.inv=.55;f.kol=[];idle(f,.20)}}
  else if(f.st==='ko'){if(f.t>.9)f.m.bezwl=1}
  if(f.st!=='cios'&&rt-(f.pust??-9)>.55)f.c=0;if(f.obT){const u=cl(f.t/f.obT);f.obr=-(1-u*u*(3-2*u))*f.obN*TAU*f.face;if(u>=1||f.st!=='cios'){f.obT=0;f.obr=0}}}
/* ---------------- WAL WE WSZYSTKO: kazde wcisniecie to cios ---------------- */
const WALC=['jab','cross','~zamach','sierp','lokiec','hak2','kopLw','kolano','~sierp','kopR','kopL','~hak2'];
function walStart(q,T,fin){q.wal={t:T,T,n:0,a:0,fin};q.st='wal';ui4wal(1);dz.zryw();ujecie('skos',H,B,99);kam.trzyma=1;H.st='qcios'}
function walWcis(d){const q=qte,w=q.wal,f=H,b=B;if(w.t<=0)return;w.n++;stat.qte++;const c=KK[d],kd=KIER.includes(d)?d:{a:'l',b:'d',c:'r'}[d];if(rt-w.a>.055){w.a=rt;const k=WALC[(w.n*5+'urdlabc'.indexOf(d)*3)%WALC.length];uderz(f,b,k,{s:.045,dm:0,zas:2.4,kol:c,cicho:1});f.st='qcios'}
  const x=b.x-f.face*R(.0,.22),y=b.y+R(.8,1.65);bijBossa(4.2*(1+.10*U('sila')),{mc:w.n%4===0?1:0,x,y,z:R(-.1,.15),kr:f.face,qte:1,kol:c,mal:1});dz.bit(kd,w.n+8);if(w.n%6===0){ujecie(UJ[(w.n/6|0)%6],f,b,99);kam.trzyma=1;fala(x,y,c,.6)}wstrz=Math.max(wstrz,.03);PO.linie.value=Math.min(1,.35+w.n*.02);b.st='bity';ui4sila(Math.min(1,w.n/24))}
function walKrok(q,rd){const w=q.wal;if(!w||w.t<=0)return;w.t-=rd;ui4czas(Math.max(0,w.t/w.T));if(w.t<=0){ui4wal(0);w.fin(w.n)}}
