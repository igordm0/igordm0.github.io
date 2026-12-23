/* Sreken: bohater i bossowie. Własne projekty w stylu dawnych shonenów: proste twarze, duże kosmyki, luźne ubrania, płaski cień. */
const L1=.46,L2=.455,FT=.082,CELL={calm:[0,.5],shout:[.5,.5],hurt:[0,0],blink:[.5,0]};

/* ================= twarz ================= */
function faceTex(f){
  const C=document.createElement('canvas');C.width=C.height=1024;const g=C.getContext('2d'),I='#1b1214';
  const line=(w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);if(p.length===4)g.lineTo(p[2],p[3]);else g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()},poly=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const eye=(s,ex)=>{const h=f.eh,sl=f.sl,W=f.ew;g.save();g.translate(256+s*f.ez,f.ey||268);g.scale(s,1);g.strokeStyle=I;g.lineCap=g.lineJoin='round';
    if(f.blind===s){line(9,-W,2,0,16,W+2,-2);line(6,-6,-46,6,44)}
    else if(ex==='hurt'){g.lineWidth=11;g.beginPath();g.moveTo(W*.8,-24);g.lineTo(-W*.55,0);g.lineTo(W*.75,20);g.stroke()}
    else if(ex==='blink'){line(9,-W,4,0,20,W+4,-2);line(4,-W*.5,-16,W*.2,-20,W*.8,-14)}
    else{const o=ex==='shout'?.82:1,path=()=>{g.beginPath();g.moveTo(-W,8);g.quadraticCurveTo(-W*.55,-h*o,W*.1,-h*o+sl*.4);g.quadraticCurveTo(W*.75,-h*o*.82+sl,W+3,sl);g.quadraticCurveTo(W*.72,h*.72,W*.05,h*.72);g.quadraticCurveTo(-W*.72,h*.66,-W,8)};path();g.fillStyle=f.white||'#fffdf8';g.fill();g.save();path();g.clip();const ix=2,iy=-h*.12;
      g.fillStyle=f.iris;g.beginPath();g.ellipse(ix,iy,f.ir,f.ir*(f.tall||1.12),0,0,TAU);g.fill();g.fillStyle=f.iris2;g.beginPath();g.ellipse(ix,iy-f.ir*.55,f.ir*1.1,f.ir*.85,0,0,TAU);g.save();g.clip();g.beginPath();g.ellipse(ix,iy,f.ir,f.ir*(f.tall||1.12),0,0,TAU);g.fill();g.restore();g.strokeStyle=I;g.lineWidth=5;g.beginPath();g.ellipse(ix,iy,f.ir,f.ir*(f.tall||1.12),0,0,TAU);g.stroke();
      if(f.pup!==0){g.fillStyle=I;g.beginPath();g.ellipse(ix,iy,f.slit?4:f.ir*.4,f.slit?f.ir*.8:f.ir*.46,0,0,TAU);g.fill()}if(!f.dull){g.fillStyle='#fff';g.beginPath();g.ellipse(ix-f.ir*.36,iy-f.ir*.45,f.ir*.27,f.ir*.31,0,0,TAU);g.fill()}g.fillStyle='#3a1d2a38';g.fillRect(-W-6,-h-10,W*2+20,h*.46);g.restore();
      g.fillStyle=I;g.beginPath();g.moveTo(-W-4,11);g.quadraticCurveTo(-W*.6,-h*o-f.lid*.9,W*.1,-h*o+sl*.4-f.lid);g.quadraticCurveTo(W*.8,-h*o*.84+sl-f.lid,W+(f.girl?16:9),sl-(f.girl?12:3));g.quadraticCurveTo(W*.95,sl+5,W+1,sl+5);g.quadraticCurveTo(W*.72,-h*o*.72+sl,W*.1,-h*o+sl*.4+2);g.quadraticCurveTo(-W*.52,-h*o+3,-W-4,11);g.fill();if(f.girl)poly(I,[W*.8,sl-10],[W+22,sl-24],[W+4,sl+4]);
      g.strokeStyle=I;line(4.5,W-2,sl+8,W*.7,h*.78,W*.1,h*.78);if(f.bag){g.globalAlpha=.55;line(4,-W*.7,h*1.05,0,h*1.35,W*.8,h*.95);g.globalAlpha=1}g.globalAlpha=.6;line(3.5,-W*.45,-h*1.18,W*.2,-h*1.42+sl*.4,W*.85,-h*1.08+sl);g.globalAlpha=1}
    const b=f.brow,up=ex==='hurt'?22:ex==='shout'?-3:0,y=-h-b.y;g.fillStyle=b.c;g.beginPath();g.moveTo(-W*.95,y+b.k+up*-.9);g.quadraticCurveTo(-W*.1,y-b.t*.5,W*1.12,y-b.k*.55+up);g.quadraticCurveTo(-W*.1,y-b.t*1.75,-W*1.02,y+b.k-b.t-up*.9);g.closePath();g.fill();if(b.line){g.strokeStyle=I;g.lineWidth=4;g.stroke()}g.restore()};
  ['calm','shout','hurt','blink'].forEach((ex,i)=>{g.save();g.translate((i%2)*512,(i>>1)*512);g.beginPath();g.rect(0,0,512,512);g.clip();g.fillStyle=f.skin;g.fillRect(0,0,512,512);
    if(f.fringe!==0){g.fillStyle=f.shade;g.beginPath();g.moveTo(0,0);g.lineTo(512,0);g.lineTo(512,196);for(let x=512,k=0;x>=0;x-=46,k++)g.lineTo(x,k%2?206:150);g.lineTo(0,0);g.fill()}
    if(f.under)f.under(g,line,poly,I);eye(-1,ex);eye(1,ex);g.strokeStyle=I;g.lineCap=g.lineJoin='round';
    g.fillStyle=f.shade;g.beginPath();g.moveTo(250,322);g.lineTo(276,350);g.lineTo(244,354);g.closePath();g.fill();line(5,256,342,268,350,254,356);if(f.nose)line(4.5,238,292,232,318,240,336);
    const my=f.my||396;if(f.maska){}
    else if(ex==='calm'||ex==='blink'){line(6.5,256-f.mw,my-2+(f.smirk||0),256,my+5,256+f.mw,my-3-(f.smirk||0));if(f.smirk)line(5,256+f.mw,my-3-f.smirk,256+f.mw+7,my-10-f.smirk,256+f.mw+5,my-15-f.smirk);g.globalAlpha=.5;line(4.5,244,my+21,256,my+24,269,my+20);g.globalAlpha=1}
    else{const w=ex==='shout'?f.mw*1.35:f.mw*1.15,h=ex==='shout'?62:26;g.beginPath();g.moveTo(256-w,my-14);g.quadraticCurveTo(256,my-24,256+w,my-16);g.quadraticCurveTo(256+w*.82,my+h*.72,256+4,my-14+h);g.quadraticCurveTo(256-w*.82,my+h*.72,256-w,my-14);g.fillStyle='#7a1f22';g.fill();g.save();g.clip();g.fillStyle='#fffdf6';g.fillRect(180,my-34,152,ex==='shout'?27:24);if(ex==='hurt')g.fillRect(180,my+1,152,40);else{g.fillStyle='#d9666a';g.beginPath();g.ellipse(258,my+h-22,w*.55,17,0,0,TAU);g.fill()}g.restore();g.lineWidth=6;g.stroke();if(ex==='hurt')line(4,256-w*.8,my-1,256+w*.8,my-2)}
    if(f.over)f.over(g,line,poly,I,ex);g.restore()});
  const t=new T3.CanvasTexture(C);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t}
function glowa(j,ch,big){const g=new T3.SphereGeometry(1,44,34),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let X=x*.124,Y=y*.15,Z=z*.111;if(y<.05){const t=(.05-y)/1.05;Z*=1-j*Math.pow(t,1.9);X*=1-.3*t*t;X+=ch*t*t*(x>-.2?1:.15)}if(x>.2){X-=.008*sm(.75,1,x)*(1-Math.abs(y));X+=.016*Math.exp(-(((y+.36)**2)/.012+(z*z)/.011));X-=.004*Math.exp(-(((y+.06)**2)/.03+((Math.abs(z)-.42)**2)/.05))}p.setXYZ(i,X*big,Y*big,Z*big);if(x>-.05)u.setXY(i,.5-Z/.24,.5+Y/.32);else u.setXY(i,.02,.03)}g.computeVertexNormals();return g}

/* ================= wspólne ciało ================= */
/* s: opis. Zwraca szkielet i pomocniki, a wygląd dokładają funkcje niżej */
function cialo(sc,s){
  const K=kit(s.line),{mat,outline}=K,B=s.B||1,root=new T3.Group(),body=new T3.Group(),cloth=[];root.add(body);body.rotation.order='ZYX';
  const J=(p,x,y,z,o)=>{const g=new T3.Group();g.position.set(x,y,z);if(o)g.rotation.order=o;p.add(g);return g};
  const P=(p,g,c,o={})=>{const m=new T3.Mesh(g,typeof c==='string'?mat(c,o):c);m.castShadow=true;p.add(m);if(!o.bare){const e=new T3.Mesh(g,outline);e.userData.line=1;m.add(e)}return m};
  const pas=(y,r,z,h,t=.012)=>loft([[y-h/2,r,z],[y-h/2+.002,r+t,z+t],[y+h/2-.002,r+t,z+t],[y+h/2,r,z]],{sub:1,cap:0,seg:20});
  const G=s.g,sk=s.skin,hw=G?.128:.122*B;
  P(body,loft([[-.12,.075*B,.09*B],[-.05,.106*B,(G?.138:.13)*B],[.03,.098*B,hw],[.09,.088*B,.104*B]]),s.pas||s.leg);
  const sp=J(body,0,.07,0,'ZYX'),c=J(sp,0,.25,0),n=J(c,0,.225+(s.szyja||0),0,'ZYX'),h=J(n,.012,.172,0);
  P(sp,loft([[-.04,.086*B,.104*B],[.05,.08*B,(G?.084:.1)*B],[.13,.088*B,(G?.096:.116)*B],[.2,.1*B,.128*B]]),s.brzuch||s.top);
  P(c,loft(G?[[-.09,.09,.108],[-.02,.108,.124],[.06,.114,.136],[.13,.096,.14],[.18,.072,.104],[.21,.05,.06]]:[[-.09,.096*B,.124*B],[-.01,.11*B,.143*B],[.08,.12*B,.164*B],[.15,.106*B,.168*B],[.2,.076*B,.122*B],[.228,.05*B,.062*B]],{seg:26}),s.klata?mat('#fff',{map:s.klata}):s.top);
  P(n,loft([[-.05,.043*B,.046*B],[.1,.038*B,.04*B]],{sub:1}),sk);
  const big=s.big||1.12,ft=faceTex({skin:sk,...s.face}),fm=mat('#fff',{map:ft,cell:new T3.Vector4(.5,.5,0,.5)});P(h,glowa(s.jaw||.5,s.chin||.026,big),fm);P(h,merge([-1,1].map(z=>ball(-.01,-.014,z*.114*big,.02,.036,.013,10,8))),sk);
  const wlosy=[],dod=[];if(!s.lysy){const g=new T3.SphereGeometry(1,34,26),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=sm(.1,.34,x)*(1-sm(.42,.62,y))+(y<-.45&&x>-.2?.6:0),q=1-f*.24;p.setXYZ(i,(x*.138-.012)*q*big,(y*.163+.013)*q*big,z*.123*q*big)}g.computeVertexNormals();wlosy.push(g)}
  const reka=z=>{const S=J(c,0,.148,z*(G?.138:.172*B),'ZXY'),E=J(S,0,-.29,0),F=J(E,0,-.235,0),am=s.arm||1,u=s.sl==='long'||s.sl==='short'?s.sleeve||s.top:sk;
    P(S,loft([[.03,.045*B*am,.045*B*am],[-.02,.057*B*am,.055*B*am],[-.1,.049*B*am,.047*B*am],[-.2,.041*B*am,.04*B*am],[-.285,.038*B*am,.037*B*am]]),u);if(s.sl==='short')P(S,loft([[-.06,.055*B,.053*B],[-.17,.07*B,.068*B]],{cap:0}),u);
    P(E,loft([[.02,.037*B*am,.037*B*am],[-.05,.045*B*am,.042*B*am],[-.13,.039*B*am,.036*B*am],[-.22,.03*B*am,.027*B*am]]),s.sl==='long'?u:sk);
    if(s.sl==='wide'){P(S,loft([[.045,.04*B,.04*B],[-.02,.072*B,.07*B],[-.16,.074*B,.072*B],[-.27,.08*B,.078*B]],{cap:0}),mat(s.sleeve||s.top,{two:1}));P(E,loft([[.05,.07*B,.068*B],[-.06,.09*B,.088*B],[-.15,.112*B,.104*B]],{cap:0}),mat(s.sleeve||s.top,{two:1}))}
    const a=[ball(0,-.03,0,.035,.038,.035,14,10)];for(let i=0;i<4;i++)a.push(ball(.006,-.056+Math.abs(i-1.3)*.004,(i-1.5)*.0195,.033,.0175,.0122,10,8));a.push(move(turn(ball(0,0,0,.013,.027,.013,8,8),0,0,1.1),.034,-.034,-z*.018));const f=merge(a),k=(s.hand||1.14)*B;f.scale(k,k,k);P(F,f,s.glove||sk);return{S,E,F}};
  const noga=z=>{const H=J(body,0,-.03,z*.084*(B>1?1+(B-1)*.6:1),'ZXY'),Kn=J(H,0,-L1,0),A=J(Kn,0,-L2,0),lg=s.lg||1,t=s.nogi||'baggy',w=t==='tight'?.92:t==='hakama'?1.34:t==='short'?1.2:1.16;
    P(H,loft([[.05,.066*w*lg,.062*w*lg],[-.05,.088*w*lg,.08*w*lg],[-.2,.076*w*lg,.072*w*lg],[-.36,(t==='short'?.082:.064*w)*lg,(t==='short'?.08:.062*w)*lg],[-L1-(t==='short'?-.04:.01),(t==='short'?.086:.055*w)*lg,(t==='short'?.084:.054*w)*lg]]),t==='bare'?sk:s.leg);if(t==='short')P(H,loft([[-.3,.05*lg,.048*lg],[-L1,.046*lg,.044*lg]]),sk);
    const shin=s.shin||'wrap',sc2=shin==='wrap'?mat('#fff',{map:BANDAZ()}):shin==='bare'?sk:s.bootC||s.leg;P(Kn,loft([[.02,.046*lg,.045*lg],[-.08,.054*lg,.05*lg,-.012],[-.17,.051*lg,.047*lg,-.014],[-.3,.037*lg,.035*lg,-.004],[-L2+.02,.033*lg,.031*lg]]),sc2);
    if(t==='baggy')P(Kn,loft([[.035,.06*lg,.058*lg],[-.07,.09*lg,.088*lg,-.008],[-.17,.092*lg,.088*lg,-.01],[-.225,.056*lg,.054*lg,-.012],[-.24,.05*lg,.048*lg,-.012]],{cap:0}),s.leg);if(t==='hakama')P(Kn,loft([[.05,.076*lg,.074*lg],[-.1,.1*lg,.1*lg,-.006],[-.26,.124*lg,.122*lg,-.01],[-.385,.142*lg,.138*lg,-.012]],{cap:0}),mat(s.leg,{two:1}));
    const st=(y,k=1)=>turn(loft([[-.072,.03,.028,y],[-.03,.045*k,.037,y-.012],[.04,.038*k,.043,y-.006],[.11,.026*k,.045,y+.012],[.16,.016*k,.032,y+.022]].map(r=>[r[0]*lg,r[1]*lg,r[2]*lg,(r[3]+.024)*lg]),{seg:14}),0,0,-PI/2);
    P(A,st(0),shin==='boot'?s.bootC:s.foot==='tabi'?'#f4efe6':sk);P(A,move(turn(loft([[-.084,.012,.032],[-.02,.013,.042],[.08,.013,.05],[.168,.011,.034]].map(r=>[r[0]*lg,r[1],r[2]*lg]),{seg:14}),0,0,-PI/2),0,-.066,0),s.sole||'#b98d54');
    if(shin!=='boot'){P(A,merge([turn(torus(.046*lg,.008,6,16),PI/2,0,0),move(turn(torus(.046*lg,.0075,6,14),0,PI/2,.5),.045*lg,-.022,0),move(turn(torus(.043*lg,.0075,6,14),0,PI/2,.15),.095*lg,-.036,0)]),s.strap||'#7d4a2c')}return{H,K:Kn,A}};
  const o={s,root,body,sp,c,n,h,L:reka(-1),R:reka(1),l:noga(-1),r:noga(1),u:K.u,ol:K.ol,mat,outline,fm,cloth,P,J,pas,B,big,wlosy,dod,tip:null};
  o.T=(at,off,cc,q,mo={})=>{const t=new Tasma(sc,typeof cc==='string'?mat(cc,mo):cc,outline,{at,off:V3(...off),...q});cloth.push(t);return t};
  o.S=(...a)=>wlosy.push(kosmyk(...a));o.H=(...a)=>dod.push(kosmyk(...a));
  o.done=(c1,c2)=>{if(wlosy.length)P(h,merge(wlosy.map(g=>{g.deleteAttribute('uv');return g})),c1);if(dod.length)P(h,merge(dod),c2||c1);o.meshes=[];root.traverse(m=>{if(m.isMesh&&!m.userData.line)o.meshes.push(m)});root.scale.setScalar(s.sz);sc.add(root);
    o.show=v=>{root.visible=v;for(const q of cloth){q.grp.visible=v&&!q.off2;if(v)q.fresh=true}};o.face=e=>{if(o.ex!==e){o.ex=e;fm.uniforms.cell.value.set(.5,.5,CELL[e][0],CELL[e][1])}};return o};return o}
let bandaz=null;const BANDAZ=()=>bandaz||(bandaz=KANWA(128,256,g=>{g.fillStyle='#efe6d2';g.fillRect(0,0,128,256);g.strokeStyle='#a8977c';g.lineWidth=4;for(let y=-40;y<280;y+=27){g.beginPath();g.moveTo(0,y);g.lineTo(128,y+20);g.stroke()}}));
/* przód kimona: zakładka, lamówka, wzór */
const kimono=(o)=>KANWA(512,512,g=>{const tri=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};g.fillStyle=o.c;g.fillRect(0,0,512,512);if(o.wzor)o.wzor(g,tri);tri(o.in||'#f3ecdc',[204,0],[308,0],[o.gap?300:262,o.v||250],[o.gap?212:250,o.v||250]);if(o.gap)tri(o.in,[212,200],[300,200],[290,512],[222,512]);const w=o.w||26;if(o.gap){tri(o.t,[204-w,0],[204,0],[222,512],[222-w,512]);tri(o.t,[308,0],[308+w,0],[290+w,512],[290,512])}else{tri(o.t,[204-w,0],[204,0],[352,512],[352-w*1.6,512]);tri(o.t,[308,0],[308+w,0],[262+w*.4,o.v||250],[258,(o.v||250)-20])}g.strokeStyle='#1b121499';g.lineWidth=4;g.beginPath();if(!o.gap){g.moveTo(204-w,0);g.lineTo(352-w*1.6,512);g.moveTo(204,0);g.lineTo(352,512)}else{g.moveTo(204,0);g.lineTo(222,512);g.moveTo(308,0);g.lineTo(290,512)}g.stroke()});

/* ================= postacie ================= */
const KTO={
haru:{n:'Haru',a:'#4fd0e8',a2:'#e9fbff',mk(sc){
  const o=cialo(sc,{sz:.94,B:.94,skin:'#f6cda4',big:1.24,jaw:.46,chin:.022,szyja:-.004,arm:.94,
    face:{shade:'#d99c74',ez:84,ew:42,eh:37,ir:21,sl:-5,lid:8,iris:'#5fb04a',iris2:'#2f7030',tall:1.18,brow:{c:'#7a2f1c',t:15,y:17,k:13},mw:26,smirk:5,over:(g,l,p,I)=>{g.save();g.translate(392,344);g.rotate(-.25);g.fillStyle='#f7e7c4';g.strokeStyle=I;g.lineWidth=4;g.beginPath();g.roundRect(-34,-13,68,26,9);g.fill();g.stroke();g.fillStyle='#d9bd8c';g.fillRect(-11,-11,22,22);g.restore()}},
    top:'#27496d',klata:kimono({c:'#27496d',in:'#f3ead6',t:'#f3ead6',gap:1,w:20,wzor:(g)=>{g.strokeStyle='#5d8fb8';g.lineWidth=6;for(let r=0;r<2;r++)for(let i=0;i<9;i++)for(const q of[30,18]){g.beginPath();g.arc(i*64+(r%2)*32,512-r*30,q,PI,TAU);g.stroke()}}}),brzuch:'#f3ead6',pas:'#3d3a45',leg:'#3d3a45',sl:'none',nogi:'baggy',shin:'wrap',sole:'#caa05e',strap:'#a3342c',hand:1.22}),{P,S,H,T,pas,mat}=o;
  for(const[z,L,w,b]of[[-.075,.15,.044,.1],[-.03,.19,.05,-.1],[.025,.2,.052,-.35],[.075,.17,.046,-.4]])S([.085,.125,z],[.78,.18,z*2+b*.5],L,w,[-.08,-.95,b],.5);
  for(const[x,y,z,dx,dy,dz,L,w]of[[.05,.165,-.06,.35,1,-.5,.2,.056],[.04,.175,.02,.1,1,.15,.25,.06],[.02,.165,.08,.1,.9,.8,.21,.056],[-.04,.17,-.08,-.4,.9,-.7,.24,.058],[-.05,.18,.0,-.55,.95,0,.28,.062],[-.04,.165,.085,-.4,.85,.7,.24,.058],[-.1,.12,-.06,-1,.55,-.4,.25,.06],[-.1,.125,.05,-1,.6,.35,.27,.06],[-.115,.05,0,-1,.15,0,.24,.062],[-.105,.04,-.08,-.9,.05,-.6,.21,.055],[-.105,.04,.08,-.9,.05,.6,.21,.055],[-.1,-.03,-.045,-.8,-.4,-.2,.17,.05],[-.1,-.03,.045,-.8,-.4,.2,.17,.05]])S([x,y,z],[dx,dy,dz],L,w,[-.12,-.35,0],.62);
  for(const s of[-1,1]){S([.045,.065,s*.122],[.35,-.9,s*.3],.13,.032,[.1,0,-s*.2],.45);S([-.02,.06,s*.13],[-.25,-.75,s*.5],.15,.04,[-.1,0,0],.45)}
  P(o.c,merge([turn(torus(.077,.034,10,24),PI/2,0,.12)].map(g=>move(g,.004,.2,0))),'#d9a531');P(o.c,merge([turn(torus(.068,.027,10,24),PI/2,0,-.1)].map(g=>move(g,.006,.238,0))),'#d9a531');for(const[z,L]of[[-.03,.4],[.03,.52]])T(o.c,[-.078,.2,z],'#d9a531',{n:9,len:L,w:t=>lerp(.036,.052,t),th:.009,rest:V3(-1,-.2,z*3).normalize(),stiff:.012,g:5,wind:3});
  P(o.sp,pas(-.02,.09,.106,.042,.012),'#a3342c');P(o.sp,merge([ball(.1,-.02,.03,.022,.026,.026,10,8)]),'#a3342c');T(o.sp,[.1,-.035,.035],'#a3342c',{n:5,len:.2,w:()=>.016,th:.007,rest:V3(.15,-1,.1).normalize(),g:8});
  for(const[x,z,r]of[[-.085,-.055,[-.35,-1,-.1]],[-.085,.055,[-.35,-1,.1]],[-.005,-.118,[-.05,-1,-.3]],[-.005,.118,[-.05,-1,.3]]])T(o.sp,[x,-.0,z],'#27496d',{n:6,len:.27,w:t=>lerp(.056,.074,t),th:.009,rest:V3(...r).normalize(),stiff:.08,g:6,wind:1.2,side:Math.abs(z)>.1?V3(1,0,z>0?.5:-.5).normalize():V3(0,0,1)});
  for(const s of[o.L,o.R]){P(s.S,loft([[.05,.04,.042],[-.0,.066,.064],[-.055,.072,.07]],{cap:0}),mat('#27496d',{two:1}))}
  P(o.R.E,loft([[.0,.044,.043],[-.06,.049,.046],[-.14,.042,.039],[-.225,.034,.031]],{cap:0}),mat('#fff',{map:BANDAZ()}));P(o.L.E,pas(-.18,.034,.031,.05,.008),'#a3342c');
  // pieczęcie na prawej ręce zapalają się po każdym bossie
  o.ring=[0,1,2,3,4].map(i=>{const gu={value:0},m=mat('#6b5b48',{gu}),q=P(o.R.E,pas(-.045-i*.037,.0465-i*.003,.0435-i*.003,.017,.006),m,{bare:1});return{gu,m,q}});
  return o.done('#a8462a')}},

boro:{n:'Boro',t:'Dzik z Bambusowej Drogi',a:'#c98a3c',a2:'#ffe2a8',mk(sc){
  const o=cialo(sc,{sz:1.24,B:1.42,skin:'#d99a6c',big:1.2,jaw:.24,chin:.02,arm:1.2,lg:1.2,szyja:-.045,hand:1.1,lysy:1,
    face:{shade:'#b06f48',fringe:0,ez:74,ew:30,eh:19,ir:12,sl:-6,lid:8,iris:'#3b2415',iris2:'#1f120a',pup:0,brow:{c:'#20160f',t:26,y:16,k:18},mw:44,my:392,nose:1,under:(g,l,p)=>{p('#5a4030',[60,512],[86,350],[150,420],[190,372],[322,372],[362,420],[426,350],[452,512])},over:(g,l,p,I)=>{g.strokeStyle='#9c4a38';l(8,330,190,350,250,338,330);l(5,322,226,352,220);l(5,326,262,356,256)}},
    top:'#d99a6c',brzuch:'#d99a6c',leg:'#5b6338',sl:'none',nogi:'baggy',shin:'wrap',sole:'#8a6238',strap:'#40302a'}),{P,T,pas,mat,S}=o;
  P(o.sp,merge([ball(.045,.07,0,.168,.155,.185,24,18)]),'#d99a6c');P(o.sp,merge([ball(.212,.055,0,.008,.012,.012,8,6)]),'#8a4f34',{bare:1});P(o.c,merge([ball(.105,.09,.1,.075,.07,.1),ball(.105,.09,-.1,.075,.07,.1)]),'#d99a6c');
  P(o.sp,pas(-.055,.15,.182,.07,.014),'#a3342c');P(o.sp,merge([-1,1].map(s=>ball(-.15,-.05,s*.03,.03,.04,.05,10,8))),'#a3342c');
  // skóra dzika na barkach, kły
  P(o.c,loft([[.27,.09,.1],[.235,.17,.24],[.14,.2,.29],[.04,.19,.27]],{cap:0,seg:26,open:.09,front:1}),mat('#4a382e',{two:1}));for(let i=0;i<22;i++){const a=(i/21-.5)*TAU*.8+PI;S([0,0,0],[1,0,0],.001,.001);const g=kosmyk([Math.cos(a)*.19,.06+.02*(i%2),Math.sin(a)*.27],[Math.cos(a)*.6,-.9,Math.sin(a)*.6],.13,.036,[0,-.1,0],.5,4);P(o.c,g,'#4a382e')}
  P(o.c,merge([-1,0,1].flatMap(i=>[kosmyk([.17,.17-Math.abs(i)*.0,i*.07],[.35,-1,i*.2],.12,.019,[.15,0,0],.9,6)])),'#f4ead2');P(o.c,move(turn(torus(.13,.012,8,26),PI/2,0,.5),.05,.19,0),'#7d4a2c');
  // kitka i broda
  P(o.h,merge([ball(-.03,.17,0,.034,.03,.034,10,8),kosmyk([-.03,.18,0],[-.35,1,0],.15,.04,[-.6,-.3,0],.9),kosmyk([-.03,.18,.015],[-.5,.9,.4],.12,.032,[-.6,-.4,0],.8)]),'#20160f');P(o.h,move(turn(torus(.03,.012,8,14),PI/2,0,.1),-.03,.185,0),'#a3342c');
  const br=[];for(let i=0;i<9;i++){const a=(i/8-.5)*2.3;br.push(kosmyk([.075*Math.cos(a)+.01,-.12,.105*Math.sin(a)],[.5*Math.cos(a),-1,.7*Math.sin(a)],.15-Math.abs(a)*.03,.04,[.05,0,0],.7,5))}P(o.h,merge(br),'#20160f');
  // młot
  const w=o.J(o.R.F,.0,-.03,0);w.rotation.z=.35;P(w,move(turn(kij(.024,.024,1.25),0,0,PI/2),.36,0,0),'#7d4a2c');P(w,move(kij(.17,.17,.46,18),.93,0,0),'#a8754a');for(const y of[-.19,.19])P(w,move(kij(.18,.18,.05,18),.93,y,0),'#4b4d58');o.tip=o.J(w,.95,-.1,0);o.wpn=w;
  for(const s of[o.L,o.R])P(s.E,loft([[-.04,.074,.07],[-.2,.058,.054]],{cap:0}),'#4a382e');return o.done('#20160f')}},

suzu:{n:'Suzu',t:'Tancerka dzwonków',a:'#7fe3b0',a2:'#effff4',mk(sc){
  const o=cialo(sc,{sz:.97,g:1,skin:'#fbdcc0',big:1.18,jaw:.52,chin:.022,arm:.86,lg:.94,hand:1,
    face:{shade:'#e0a386',ez:86,ew:42,eh:35,ir:21,sl:-9,lid:9,girl:1,iris:'#e0a02c',iris2:'#8a4a14',tall:1.2,brow:{c:'#3a2f55',t:8,y:20,k:5},mw:18,smirk:4,over:(g,l,p)=>{g.fillStyle='#c8323c';for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*124,318,11,11,0,0,TAU);g.fill()}g.beginPath();g.ellipse(256,206,8,13,0,0,TAU);g.fill()}},
    top:'#fbf3ea',klata:kimono({c:'#fbf3ea',in:'#fbdcc0',t:'#c8323c',v:170,w:24,wzor:(g)=>{g.fillStyle='#e8a0a4';for(const[x,y]of[[80,380],[150,430],[60,300],[430,360],[380,430],[460,290]]){for(let i=0;i<5;i++){const a=i/5*TAU;g.beginPath();g.ellipse(x+Math.cos(a)*15,y+Math.sin(a)*15,11,11,0,0,TAU);g.fill()}}}}),brzuch:'#fbf3ea',pas:'#c8323c',leg:'#c8323c',sl:'none',nogi:'short',shin:'bare',foot:'tabi',sole:'#8a3a2a',strap:'#c8323c'}),{P,S,T,pas,mat}=o,Hc='#4b3f72';
  for(const[z,L,b]of[[-.085,.15,.05],[-.045,.14,.1],[-.005,.135,.05],[.035,.14,0],[.08,.15,-.05]])S([.09,.13,z],[.75,.05,z*2],L,.04,[-.12,-1,b],.45);for(const s of[-1,1]){S([.05,.09,s*.118],[.25,-1,s*.25],.36,.034,[-.02,0,-s*.12],.45);S([.0,.08,s*.126],[-.05,-1,s*.2],.24,.034,[-.05,0,-s*.1],.45);P(o.h,merge([ball(-.05,.15,s*.12,.07,.066,.062,14,12)]),Hc);P(o.h,move(turn(torus(.052,.012,8,18),0,0,0),-.045,.115,s*.108),'#c8323c');
    P(o.h,merge([ball(.0,.085,s*.168,.024,.024,.024,10,8),ball(-.02,.055,s*.176,.018,.018,.018,10,8)]),'#e8b23a');T(o.h,[-.07,.12,s*.13],'#c8323c',{n:8,len:.44,w:t=>lerp(.014,.022,t),th:.005,rest:V3(-.6,-.8,s*.4).normalize(),g:4.5,wind:3})}
  for(let i=0;i<5;i++)S([-.1,.02,lerp(-.07,.07,i/4)],[-.6,-1,(i-2)*.1],.13,.042,[.2,0,0],.5);
  P(o.sp,pas(.03,.086,.092,.1,.012),'#c8323c');P(o.sp,pas(.03,.099,.105,.022,.004),'#e8b23a');P(o.sp,merge([-1,1].map(s=>ball(-.12,.045,s*.075,.03,.05,.07,12,10)).concat([ball(-.12,.045,0,.035,.035,.03,10,8)])),'#c8323c');
  for(const[x,z,r]of[[.09,0,[.15,-1,0]],[-.09,0,[-.25,-1,0]],[0,.12,[0,-1,.25]],[0,-.12,[0,-1,-.25]]])T(o.sp,[x,-.02,z],'#fbf3ea',{n:6,len:.24,w:t=>lerp(.07,.1,t),th:.008,rest:V3(...r).normalize(),stiff:.1,g:6,side:Math.abs(z)>.1?V3(1,0,0):V3(0,0,1)});for(const z of[-.05,.05])T(o.sp,[-.11,.03,z],'#c8323c',{n:9,len:.62,w:t=>lerp(.026,.044,t),th:.006,rest:V3(-.6,-.8,z*3).normalize(),g:4,wind:3});
  for(const q of[o.L,o.R]){P(q.E,loft([[.03,.045,.044],[-.06,.07,.068],[-.17,.098,.09]],{cap:0}),mat('#fbf3ea',{two:1}));P(q.E,loft([[-.15,.094,.086],[-.175,.102,.094]],{cap:0,sub:1}),mat('#c8323c',{two:1}));P(q.E,pas(.03,.04,.039,.02,.008),'#c8323c');
    // wachlarze
    const w=o.J(q.F,0,-.05,0),g=[];for(let i=0;i<7;i++){const a=(i/6-.5)*2.1;g.push(turn(move(new T3.BoxGeometry(.30,.034,.007),.17,0,0),0,0,a))}P(w,merge(g.map(x=>x.toNonIndexed())),'#dfe6ea');const c=new T3.CircleGeometry(.325,18,-1.08,2.16);P(w,c,mat('#c8323c',{two:1}));w.rotation.set(0,0,-.35);if(q===o.R){o.tip=o.J(w,.32,0,0);o.wpn=w}else o.wpn2=w}return o.done(Hc)}},

kuroki:{n:'Kuroki',t:'Ten, który stoi we mgle',a:'#7a78e0',a2:'#dcdcff',mk(sc){
  const o=cialo(sc,{sz:1.1,B:.98,skin:'#e9d8c8',big:1.1,jaw:.5,chin:.028,arm:.94,szyja:.01,
    face:{shade:'#a98f8e',ez:84,ew:40,eh:21,ir:15,sl:-3,lid:10,dull:1,bag:1,iris:'#b9b6ff',iris2:'#7a78e0',brow:{c:'#15141f',t:9,y:12,k:6},mw:26,maska:1,over:(g,l,p,I)=>{p('#2c2f45',[40,512],[60,318],[256,336],[452,318],[472,512]);g.strokeStyle=I;l(5,60,318,256,338,452,318);g.globalAlpha=.5;l(4,120,372,256,392,392,372);l(4,110,420,256,440,402,420);g.globalAlpha=1}},
    top:'#2c2f45',klata:kimono({c:'#3b4160',in:'#2c2f45',t:'#23253a',v:200}),brzuch:'#2c2f45',leg:'#2c2f45',sl:'wide',sleeve:'#3b4160',nogi:'hakama',shin:'wrap',sole:'#5b4a38',strap:'#23253a'}),{P,S,T,pas,mat}=o;
  for(let i=0;i<7;i++){const z=lerp(-.1,.1,i/6);S([-.09,.04,z],[-.35,-1,z*2],.38+.05*(i%2),.046,[.05,0,0],.5)}for(const s of[-1,1]){S([.06,.08,s*.115],[.2,-1,s*.2],.34,.03,[0,0,-s*.05],.45);S([.01,.07,s*.124],[-.05,-1,s*.2],.38,.036,[0,0,0],.45)}for(const z of[-.05,.01,.06])S([.092,.12,z],[.7,-.1,z*2],.16,.03,[-.1,-1,0],.45);
  // słomkowy kapelusz
  P(o.h,move(turn(new T3.ConeGeometry(.33,.17,30,1,true),0,0,-.1),-.005,.185,0),mat('#fff',{two:1,map:KANWA(512,128,g=>{g.fillStyle='#c9ab6d';g.fillRect(0,0,512,128);g.strokeStyle='#8a6d3c';g.lineWidth=3;for(let i=0;i<64;i++){g.beginPath();g.moveTo(i*8,0);g.lineTo(i*8,128);g.stroke()}g.lineWidth=5;for(const y of[36,76,118]){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}})}));
  P(o.c,loft([[.25,.085,.09],[.21,.13,.17],[.12,.15,.215],[.02,.165,.225]],{cap:0,seg:26,open:.07,front:1}),mat('#4d5478',{two:1}));for(const[x,z,r,L]of[[-.15,0,[-.3,-1,0],.72],[-.11,.13,[-.25,-1,.25],.68],[-.11,-.13,[-.25,-1,-.25],.68]])T(o.c,[x,.05,z],'#4d5478',{n:10,len:L,w:t=>lerp(.09,.13,t),th:.009,rest:V3(...r).normalize(),stiff:.02,g:5,wind:2.2,side:V3(z?.5:0,0,1).normalize()});
  P(o.sp,pas(-.01,.09,.108,.06,.012),'#7a78e0');
  // sierp na łańcuchu
  const w=o.J(o.R.F,0,-.04,0);P(w,move(turn(kij(.017,.017,.42),0,0,PI/2),.12,0,0),'#4a3428');const b=turn(new T3.TorusGeometry(.2,.022,4,18,2.1),0,0,-.3);b.scale(1,1,.35);P(w,move(b,.3,-.19,0),'#dfe4f2');o.tip=o.J(w,.42,-.28,0);o.wpn=w;T(w,[-.08,0,0],'#8f94ad',{n:9,len:.55,w:()=>.011,th:.011,g:9,rest:V3(-.2,-1,0).normalize()});return o.done('#15141f')}},

shiden:{n:'Shiden',t:'Ostatnie cięcie burzy',a:'#ffe14a',a2:'#fffbe0',mk(sc){
  const o=cialo(sc,{sz:1.08,B:1.04,skin:'#f0c39c',big:1.1,jaw:.44,chin:.03,arm:1.04,
    face:{shade:'#c98d6a',ez:82,ew:39,eh:21,ir:14,sl:-6,lid:9,nose:1,blind:-1,iris:'#d9b93a',iris2:'#8a6a14',brow:{c:'#cdbb82',t:12,y:12,k:9,line:1},mw:24,over:(g,l,p,I)=>{g.strokeStyle='#a8584a';l(9,140,180,160,260,150,350)}},
    top:'#e8ecf2',klata:kimono({c:'#e8ecf2',in:'#f0c39c',t:'#2f3e6b',v:330,w:30}),brzuch:'#e8ecf2',leg:'#2f3e6b',sl:'wide',sleeve:'#e8ecf2',nogi:'hakama',shin:'bare',foot:'tabi',sole:'#8a6238',strap:'#2f3e6b'}),{P,S,T,pas,mat}=o,Hc='#e9d79a';
  for(const[z,L,w,b]of[[-.08,.19,.036,.1],[-.03,.2,.038,-.05],[.03,.23,.042,-.25],[.08,.22,.038,-.2]])S([.09,.13,z],[.75,.1,z*2],L,w,[-.08,-1,b],.45);for(let i=0;i<8;i++){const z=lerp(-.09,.09,i/7);S([-.03,.165,z],[-.7,.55,z*4],.16,.05,[-.2,0,0],.6)}for(const s of[-1,1]){S([.045,.08,s*.116],[.2,-1,s*.3],.26,.032,[0,0,-s*.15],.45)}for(let i=0;i<4;i++)S([-.1,.02,lerp(-.07,.07,i/3)],[-.8,-.5,0],.13,.044,[.2,0,0],.5);
  P(o.h,merge([ball(-.13,.18,0,.036,.036,.036,10,8)]),'#2f3e6b');for(const[z,L]of[[-.02,.62],[.02,.74],[0,.5]])T(o.h,[-.14,.19,z],Hc,{n:10,len:L,w:t=>.05*Math.pow(1-t,.6)+.003,th:t=>.034*(1-t)+.003,rest:V3(-.8,.35,z*6).normalize(),stiff:.014,g:5.5,wind:2.6});
  P(o.sp,pas(-.01,.092,.112,.06,.012),'#c9a13a');for(const z of[-.14,.14])P(o.c,move(turn(torus(.1,.02,8,18),0,0,0),0,.05,z*1.25),'#2f3e6b',{bare:1});
  const sa=o.J(o.sp,-.05,-.0,-.14);sa.rotation.set(0,.1,-2.5);P(sa,move(turn(kij(.02,.018,.82),0,0,PI/2),.25,0,0),'#23253a');o.pochwa=sa;
  const w=o.J(o.R.F,0,-.035,0);P(w,move(turn(kij(.017,.017,.24),0,0,PI/2),.03,0,0),'#2f3e6b');P(w,move(turn(kij(.045,.045,.014,14),0,0,PI/2),.155,0,0),'#c9a13a');const bl=new T3.BoxGeometry(.86,.036,.009,10,1,1),q=bl.attributes.position;for(let i=0;i<q.count;i++){const u=(q.getX(i)+.43)/.86;q.setY(i,(q.getY(i))*(u>.92?(1-u)*8+.2:1)+u*u*.07);}P(w,move(bl,.59,0,0),'#eef3fa');w.rotation.z=.25;o.tip=o.J(w,1.0,.07,0);o.wpn=w;return o.done(Hc)}},

hibana:{n:'Hibana',t:'Strażniczka Pieca',a:'#ff7a2e',a2:'#ffe9a8',mk(sc){
  const o=cialo(sc,{sz:1.18,B:1.12,g:0,skin:'#c98458',big:1.12,jaw:.44,chin:.026,arm:1.16,lg:1.08,hand:1.2,
    face:{shade:'#96573c',ez:84,ew:41,eh:27,ir:16,sl:-9,lid:9,girl:1,iris:'#ff9a2e',iris2:'#b8380f',brow:{c:'#7a1f1a',t:11,y:15,k:11},mw:28,nose:1,over:(g,l,p)=>{p('#ffe9a8',[244,150],[256,120],[268,150],[256,212]);for(const s of[-1,1])p('#a3231c',[256+s*70,330],[256+s*150,352],[256+s*82,346])}},
    top:'#c98458',klata:KANWA(512,512,g=>{g.fillStyle='#c98458';g.fillRect(0,0,512,512);g.fillStyle='#f3ead6';g.fillRect(0,70,512,290);g.strokeStyle='#a8977c';g.lineWidth=5;for(let y=90;y<350;y+=34){g.beginPath();g.moveTo(0,y);g.lineTo(512,y+16);g.stroke()}}),brzuch:'#c98458',leg:'#b5482a',sl:'none',nogi:'baggy',shin:'wrap',sole:'#5b3a28',strap:'#40302a'}),{P,S,T,pas,mat}=o,Hc='#c22b20';
  P(o.sp,merge([-1,1].flatMap(s=>[0,1,2].map(i=>ball(.078,.05+i*.05,s*.03,.018,.022,.026,8,6)))),'#c98458',{bare:1});
  for(let i=0;i<9;i++){const u=i/8;S([lerp(.09,-.1,u),lerp(.12,.17,Math.sin(u*PI)),lerp(.015,-.0,u)],[lerp(.45,-.9,u),1-u*.35,(i%2-.5)*.3],lerp(.2,.27,Math.sin(u*PI)),.056,[-.4,-.1,0],.7)}for(const s of[-1,1])S([.02,.05,s*.125],[-.4,-.5,s*.5],.07,.03,[0,0,0],.4);
  T(o.h,[-.12,.08,0],Hc,{n:11,len:.86,w:t=>.05*(1-t*.55)*(1+.25*Math.sin(t*34)),th:t=>.04*(1-t*.55),rest:V3(-.7,-.6,0).normalize(),stiff:.01,g:7,wind:1.4});
  // szata przez jedno ramię
  P(o.c,loft([[.235,.085,.11],[.16,.135,.205],[.05,.145,.19],[-.1,.122,.15]],{cap:0,seg:20,open:.26}),mat('#e8932c',{two:1})).rotation.y=-1.15;P(o.sp,pas(-.03,.1,.126,.08,.014),'#40302a');for(const[x,z,r,L]of[[.1,.03,[.1,-1,0],.5],[-.1,0,[-.25,-1,0],.55],[0,.14,[0,-1,.25],.46],[0,-.14,[0,-1,-.25],.46]])T(o.sp,[x,-.05,z],'#e8932c',{n:8,len:L,w:t=>lerp(.09,.12,t),th:.009,rest:V3(...r).normalize(),stiff:.05,g:6,wind:1.4,side:Math.abs(z)>.1?V3(1,0,0):V3(0,0,1)});
  const be=[];for(let i=0;i<13;i++){const a=i/13*TAU;be.push(ball(.02+Math.cos(a)*.15,.17-Math.max(0,Math.cos(a))*.13,Math.sin(a)*.165,.036,.036,.036,12,10))}P(o.c,merge(be),'#5b2a1c');
  o.zar={value:0};for(const q of[o.L,o.R]){P(q.E,loft([[-.05,.062,.058],[-.13,.066,.062],[-.215,.055,.052]],{cap:0}),'#3b3034');P(q.E,pas(-.13,.066,.062,.03,.008),mat('#ff7a2e',{gu:o.zar}));P(q.F,merge([0,1,2,3].map(i=>ball(.0,-.072,(i-1.5)*.026,.03,.018,.014,8,6))),'#3b3034')}o.tip=o.R.F;return o.done(Hc)}},

genzo:{n:'Mistrz Genzo',t:'Strażnik Góry',a:'#ffd98a',a2:'#ffffff',mk(sc){
  const o=cialo(sc,{sz:1.0,B:.98,skin:'#e8b890',big:1.14,jaw:.46,chin:.028,arm:1,
    face:{shade:'#b9805e',fringe:0,ez:84,ew:37,eh:18,ir:13,sl:3,lid:8,bag:1,nose:1,iris:'#6a5a48',iris2:'#3a2c20',white:'#fff6e4',brow:{c:'#f2eee6',t:25,y:8,k:2,line:1},mw:24,under:(g,l,p,I)=>{g.strokeStyle='#a8684c';for(const y of[150,172,194])l(5,190,y,256,y-8,322,y);for(const s of[-1,1]){l(5,256+s*150,268,256+s*170,282);l(5,256+s*148,284,256+s*166,302);l(5,256+s*66,350,256+s*84,384,256+s*78,410)}}},
    top:'#f2eee6',klata:kimono({c:'#4a4550',in:'#e8b890',t:'#c9a13a',v:260}),brzuch:'#4a4550',leg:'#4a4550',sl:'none',nogi:'hakama',shin:'wrap',sole:'#8a6238',strap:'#40302a'}),{P,S,T,pas,mat}=o,Hc='#f2eee6';
  for(let i=0;i<9;i++){const z=lerp(-.1,.1,i/8);S([.03,.155,z],[-.9,.5,z*3],.2,.052,[-.1,-.1,0],.55)}for(const s of[-1,1]){S([.02,.08,s*.12],[-.7,-.1,s*.3],.16,.045,[0,0,0],.5);S([.0,.02,s*.122],[-.5,-.6,s*.2],.13,.04,[0,0,0],.5)}for(let i=0;i<5;i++)S([-.1,-.0,lerp(-.07,.07,i/4)],[-.8,-.6,0],.2,.046,[.1,-.2,0],.5);
  P(o.h,merge([ball(-.08,.2,0,.045,.05,.045,12,10),kosmyk([-.08,.23,0],[-.4,1,0],.1,.035,[-.5,0,0],.9)]),Hc);P(o.h,move(turn(torus(.036,.012,8,14),PI/2,0,.4),-.07,.17,0),'#c9a13a');
  // broda i wąsy
  const br=[];for(let i=0;i<7;i++){const a=(i/6-.5)*1.9;br.push(kosmyk([.085*Math.cos(a)+.012,-.135,.07*Math.sin(a)],[.35*Math.cos(a),-1,.25*Math.sin(a)],.34-Math.abs(a)*.12,.042,[-.12,0,0],.65,7))}for(const s of[-1,1])br.push(kosmyk([.142,-.062,s*.016],[.35,-.5,s*.95],.17,.02,[-.25,-.8,s*.1],.6,7));P(o.h,merge(br),Hc);
  P(o.sp,pas(-.01,.09,.108,.06,.012),'#c9a13a');
  // biały płaszcz, który zrzuca w drugiej fazie
  const pl=[P(o.c,loft([[.26,.09,.095],[.215,.13,.175],[.12,.15,.225],[.02,.16,.235]],{cap:0,seg:26,open:.06,front:1}),mat('#f7f3ea',{two:1})),P(o.c,loft([[.31,.112,.12],[.23,.086,.092]],{cap:0,seg:22,open:.1,front:1}),mat('#c9a13a',{two:1}))],pt=[[-.15,0,[-.25,-1,0],.95],[-.11,.14,[-.2,-1,.22],.92],[-.11,-.14,[-.2,-1,-.22],.92],[.02,.19,[-.05,-1,.2],.86],[.02,-.19,[-.05,-1,-.2],.86]].map(([x,z,r,L])=>T(o.c,[x,.05,z],'#f7f3ea',{n:11,len:L,w:t=>lerp(.09,.14,t),th:.009,rest:V3(...r).normalize(),stiff:.015,g:5,wind:2.4,side:V3(z?.6:0,0,1).normalize()}));
  o.plaszcz=v=>{for(const m of pl)m.visible=v;for(const t of pt){t.off2=!v;t.grp.visible=v}};
  const gu={value:0};o.znak=gu;for(const q of[o.L,o.R]){for(const y of[-.06,-.1,-.14])P(q.E,pas(y,.044,.041,.014,.005),mat('#c9a13a',{gu}),{bare:1});P(q.S,pas(-.12,.05,.048,.018,.005),mat('#c9a13a',{gu}),{bare:1})}o.tip=o.R.F;return o.done(Hc)}}};
for(const k in KTO)KTO[k].id=k;
