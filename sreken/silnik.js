/* Sreken: silnik. Niska rozdzielczosc, modele ze skora i koscmi, ruch z nagran, wlosy z fizyka, iskry. */
window.THREE.ColorManagement.enabled=false;
const T3=window.THREE,PI=Math.PI,TAU=PI*2,$=i=>document.getElementById(i);
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const KOL=h=>new T3.Color(h);
let gl,W=2,Hh=2;const kamera=new T3.PerspectiveCamera(34,1,.1,90);
const scT=new T3.Scene,scP=new T3.Scene,scF=new T3.Scene,scX=new T3.Scene;
const KANWA=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.NoColorSpace;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(...rep)}return t};

/* ================= postacie ================= */
const SW={sun:{value:V3(.5,.7,.6).normalize()},sunC:{value:KOL('#ffffff')},amb:{value:KOL('#666a78')},dol:{value:KOL('#332a30')},rim:{value:KOL('#88aaff')},rimD:{value:V3(-.6,.35,-.7).normalize()},res:{value:new T3.Vector2(640,360)},mgla:{value:KOL('#101018')}};
const CIE={map:{value:null},m:{value:new T3.Matrix4},on:{value:1}};
const VSH=`#include <common>
#include <skinning_pars_vertex>
uniform float tryb;uniform mat4 cienM;varying vec2 U;varying vec3 N_,P_;varying vec4 C_;
void main(){U=uv;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);N_=mat3(modelMatrix)*objectNormal;P_=w.xyz;C_=cienM*vec4(w.xyz+normalize(N_)*.020,1.);
if(tryb>1.5&&tryb<2.5){w.x-=(w.y)*.55;w.z-=(w.y)*.42;w.y=.006;}if(tryb>.5&&tryb<1.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FSH=`uniform sampler2D map,swi,cienT;uniform float tryb,blysk,zar,moc,cienOn,duch;uniform vec3 blyskC,rim,zarC,sun,sunC,amb,dol,rimD,duchC;varying vec2 U;varying vec3 N_,P_;varying vec4 C_;
float cien(vec3 n){if(cienOn<.5)return 1.;vec3 c=C_.xyz/C_.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float s=0.;vec2 e=vec2(1./1400.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(c.z-.0030,texture2D(cienT,c.xy+vec2(float(i),float(j))*e).r);return s/9.;}
void main(){vec4 t=texture2D(map,U);if(tryb>.5||duch>.5){if(t.a<.5)discard;}else{t.a=clamp((t.a-.5)/max(fwidth(t.a),.0001)+.5,0.,1.);if(t.a<.02)discard;}
if(tryb>2.5){gl_FragColor=vec4(1.);return;}if(tryb>1.5){gl_FragColor=vec4(0.,0.,0.,.58);return;}
vec3 v=normalize(cameraPosition-P_),n=normalize(N_);if(dot(n,v)<-.05)n=-n;if(duch>.5){float f=pow(1.-abs(dot(n,v)),1.3);gl_FragColor=vec4(duchC*(.25+f),duch-1.);return;}
vec2 g=texture2D(swi,U).gb;float gls=g.x,l0=dot(t.rgb,vec3(.3,.59,.11));vec3 dx=dFdx(P_),dy=dFdy(P_),r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(l0)*r1+dFdy(l0)*r2);n=normalize(abs(dt)*n-.0042*gr);
float d=dot(n,sun),c0=tryb>.5?1.:cien(n);vec3 L=mix(dol,amb,n.y*.5+.5)*(.80+.20*c0)+sunC*(max(d,0.)*1.02*c0+pow(max(d*.5+.5,0.),2.)*.20);
float nv=max(dot(n,v),0.),f=pow(1.-nv,3.);L+=(amb*.42+vec3(.07))*nv;float RM=f*max(dot(n,rimD)+.5,0.)*1.5;vec3 h=normalize(sun+v);float sp=pow(max(dot(n,h),0.),mix(10.,70.,gls))*gls*(.35+gls*1.1)*c0;vec3 h2=normalize(vec3(-sun.x,.5,sun.z)+v);sp+=pow(max(dot(n,h2),0.),mix(8.,50.,gls))*gls*.28;
vec3 c=t.rgb*L;c+=t.rgb*vec3(.30,.07,.03)*smoothstep(-.35,.1,d)*(1.-smoothstep(.1,.5,d))*step(gls,.46)*step(.15,gls)*.6;c+=sunC*sp*mix(vec3(1.),t.rgb*1.6,.45)+rim*RM*(.35+t.rgb*.7);c+=zarC*g.y*zar;c=mix(c,blyskC,blysk);gl_FragColor=vec4(c,t.a);
#include <colorspace_fragment>
}`;
const CZARNA=KANWA(4,4,(g)=>{g.fillStyle='#000';g.fillRect(0,0,4,4)});
const KO=RUCHY.kosci,RO=RUCHY.rodz,NK=KO.length,Kn=Object.fromEntries(KO.map((k,i)=>[k,i])),RQ=b64(RUCHY.q,Int16Array),RP=b64(RUCHY.p,Int16Array),KLIP=Object.fromEntries(RUCHY.k.map(k=>[k.n,k]));
const NOGA0=(()=>{const j=MODEL.rei.J;return j[0][1]-j[Kn.LeftFoot][1]})();
/* probka klipu: zapis do out.q, out.p */
function probka(k,t,out){const x=cl(t,0,(k.T-1)/k.fps)*k.fps,a=Math.min(x|0,k.T-1),b=Math.min(a+1,k.T-1),u=x-a,A=(k.o+a)*NK*4,B=(k.o+b)*NK*4,q=out.q;for(let i=0;i<NK*4;i+=4){let x0=RQ[A+i],y0=RQ[A+i+1],z0=RQ[A+i+2],w0=RQ[A+i+3],x1=RQ[B+i],y1=RQ[B+i+1],z1=RQ[B+i+2],w1=RQ[B+i+3];const s=x0*x1+y0*y1+z0*z1+w0*w1<0?-1:1;x0+=(x1*s-x0)*u;y0+=(y1*s-y0)*u;z0+=(z1*s-z0)*u;w0+=(w1*s-w0)*u;const l=1/(Math.hypot(x0,y0,z0,w0)||1);q[i]=x0*l;q[i+1]=y0*l;q[i+2]=z0*l;q[i+3]=w0*l}const P=(k.o+a)*3,Q=(k.o+b)*3;for(let i=0;i<3;i++)out.p[i]=lerp(RP[P+i],RP[Q+i],u)/4096;if(k.lu)lustrz(out);return out}
/* ten sam ruch druga strona ciala */
const PR_=KO.map(k=>KO.indexOf(k.startsWith('Left')?'Right'+k.slice(4):k.startsWith('Right')?'Left'+k.slice(5):k)),TQ=new Float32Array(NK*4),S2=Math.SQRT1_2;
function lustrz(o){const q=o.q;TQ.set(q);for(let i=0;i<NK;i++){const a=i*4,b=PR_[i]*4;q[a]=TQ[b];q[a+1]=-TQ[b+1];q[a+2]=-TQ[b+2];q[a+3]=TQ[b+3]}/* miednica: obrocona o 90 stopni wzgledem reszty */const x=TQ[0],y=TQ[1],z=TQ[2],w=TQ[3],gx=S2*(x-z),gy=S2*(y-w),gz=S2*(z+x),gw=S2*(w+y),mx=gx,my=-gy,mz=-gz;q[0]=S2*(mx+mz);q[1]=S2*(my+gw);q[2]=S2*(mz-mx);q[3]=S2*(gw-my);o.p[2]*=-1}
const PZ=()=>({q:new Float32Array(NK*4),p:new Float32Array(3)});
function mieszaj(a,b,u,o){const x=a.q,y=b.q,z=o.q;for(let i=0;i<NK*4;i+=4){const s=x[i]*y[i]+x[i+1]*y[i+1]+x[i+2]*y[i+2]+x[i+3]*y[i+3]<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=x[i+j]+(y[i+j]*s-x[i+j])*u;z[i+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)z[i+j]*=l}for(let i=0;i<3;i++)o.p[i]=lerp(a.p[i],b.p[i],u)}
const PROF={tafla:x=>.62+.50*Math.min(1,x*3.2)-.28*Math.max(0,x-.5)/.5,ogon:x=>(.55+.6*Math.min(1,x*3.5))*(1-Math.max(0,(x-.45)/.55)**1.8),dred:x=>1-.35*x,poly:x=>.8+.5*x};
const _v=V3(),_a=V3(),_b=V3(),_c=V3(),_d=V3(),_n=V3(),_q=new T3.Quaternion,_e=new T3.Euler,_m=new T3.Matrix4;
class Model{
  constructor(id){const D=this.D=MODEL[id];this.id=id;const g=this.geo=new T3.BufferGeometry,p=b64(D.pos,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*D.sk;const n=b64(D.nor,Int8Array),uv=b64(D.uv,Uint16Array),sw=b64(D.sw,Uint8Array);
    g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(n,3,true));g.setAttribute('uv',new T3.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(b64(D.si,Uint8Array),4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4,true));g.setIndex(new T3.BufferAttribute(b64(D.ix,Uint16Array),1));
    const tex=t=>{const q=new T3.Texture;q.colorSpace=T3.NoColorSpace;q.flipY=true;q.minFilter=T3.LinearMipmapLinearFilter;q.anisotropy=8;return q};this.map=tex(1);this.swi=D.swi?tex(0):CZARNA;const lad=(q,src)=>new Promise(ok=>{const im=new Image;im.onload=()=>{q.image=im;q.needsUpdate=true;ok()};im.onerror=()=>ok();im.src=src});this.gotowy=Promise.all([lad(this.map,D.tex),D.swi&&lad(this.swi,D.swi)]);
    const u=this.u={map:{value:this.map},swi:{value:this.swi},tryb:{value:0},blysk:{value:0},blyskC:{value:KOL('#fff')},zar:{value:0},zarC:{value:KOL('#ff2a18')},moc:{value:0},duch:{value:0},duchC:{value:KOL('#fff')},cienT:CIE.map,cienM:CIE.m,cienOn:CIE.on,...SW};
    const mk=c=>new T3.ShaderMaterial({uniforms:u,vertexShader:VSH,fragmentShader:FSH,side:T3.DoubleSide,alphaToCoverage:!c,transparent:!!c,depthWrite:!c,depthFunc:c?T3.LessDepth:T3.LessEqualDepth,polygonOffset:!!c,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.mat=mk();this.cien=mk(1);this.dmat=mk();this.dmat.alphaToCoverage=false;this.dmat.transparent=true;this.dmat.depthWrite=false;this.dmat.blending=T3.AdditiveBlending;
    this.root=new T3.Group;this.kosci=KO.map((k,i)=>{const b=new T3.Bone,j=D.J[i],r=RO[i];b.name=k;if(r<0)b.position.set(0,0,0);else b.position.set(j[0]-D.J[r][0],j[1]-D.J[r][1],j[2]-D.J[r][2]);return b});this.kosci.forEach((b,i)=>RO[i]<0?this.root.add(b):this.kosci[RO[i]].add(b));
    const inv=D.J.map(j=>new T3.Matrix4().makeTranslation(-j[0],-j[1],-j[2]));this.sk=new T3.Skeleton(this.kosci,inv);const m=this.mesh=new T3.SkinnedMesh(g,this.mat);m.frustumCulled=false;this.root.add(m);m.bind(this.sk,new T3.Matrix4);
    this.noga=D.J[0][1]-D.J[Kn.LeftFoot][1];this.podn=(D.J[Kn.LeftFoot][1]-D.dol)-.75*this.noga/NOGA0;this.wys=(D.gora-D.dol)*.1;this.a=PZ();this.b=PZ();this.c=PZ();this.of=new Float32Array(NK*3);this.ov=new Float32Array(NK*3);
    this.lan=D.lan.map(l=>({...l,m:l.st?l.st.length-1:0,nd:l.n,n:l.n+(l.st?l.st.length-1:0),S:l.pr==='tafla'?3:5,st:(l.st||[l.p]).map(q=>V3(...q).sub(V3(...D.J[l.b]))),p:V3(...l.p).sub(V3(...D.J[l.b])),d:V3(...l.d).normalize(),nor:V3(...l.nor),P:[],Q:[]}));this.swieze=1;if(this.lan.length)this.tasmy();this.pokaz(false)}
  tasmy(){let v=0;const ix=[];for(const l of this.lan){const S=l.S,otw=S===3;l.o=v;for(let i=0;i<l.n;i++){l.P.push(V3());l.Q.push(V3())}const dl=[0];for(let i=1;i<l.n;i++)dl.push(dl[i-1]+(i<=l.m?l.st[i].distanceTo(l.st[i-1]):l.l/(l.nd-1)));l.u=dl.map(x=>x/dl[l.n-1]);for(let i=1;i<l.n;i++)for(let j=0;j<(otw?S-1:S);j++){const a=v+(i-1)*S+j,b=v+(i-1)*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}v+=l.n*S}
    const g=this.tg=new T3.BufferGeometry,uv=new Float32Array(v*2);for(const l of this.lan)for(let i=0;i<l.n;i++)for(let j=0;j<l.S;j++){const k=(l.o+i*l.S+j)*2,a=j/l.S*TAU;uv[k]=(l.uv[0]+l.uv[2]*(l.S===3?.02+.96*j/2:.5+.5*Math.cos(a)*.96))/2.5;uv[k+1]=1-(l.uv[1]+l.uv[3]*l.u[i])}
    g.setAttribute('position',new T3.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setIndex(ix);const mk=m=>{const q=m.clone();q.uniforms=this.u;return q};this.tmat=mk(this.mat);this.tcien=mk(this.cien);this.tdmat=mk(this.dmat);this.tm=new T3.Mesh(g,this.tmat);this.tm.frustumCulled=false;scF.add(this.tm)}
  pokaz(v){this.wid=v;this.root.visible=v;if(this.tm)this.tm.visible=v;v?scF.add(this.root):scF.remove(this.root)}
  tryb(t){this.u.tryb.value=t;this.mesh.material=t===2?this.cien:this.mat;if(this.tm)this.tm.material=t===2?this.tcien:this.tmat}
  duch(on,c,a){this.u.duch.value=on?1+a:0;if(on)this.u.duchC.value.set(c);this.mesh.material=on?this.dmat:this.mat;if(this.tm)this.tm.visible=on?false:this.wid}
  /* ustaw kosci z pozy w this.a; x,y,z w metrach, zw: 1 w prawo, -1 w lewo, obr: dodatkowy obrot */
  poloz(x,y,z,zw,obr=0){const A=this.a,D=this.D;for(let i=0;i<NK;i++){const b=this.kosci[i],k=i*4;b.quaternion.set(A.q[k],A.q[k+1],A.q[k+2],A.q[k+3]);const o=i*3;if(this.of[o]||this.of[o+1]||this.of[o+2]){_q.setFromEuler(_e.set(this.of[o],this.of[o+1],this.of[o+2]));b.quaternion.premultiply(_q)}}
    const l=this.noga;this.kosci[0].position.set(A.p[0]*l,A.p[1]*l+this.podn,A.p[2]*l);const r=this.root;r.scale.set(.1*zw,.1,.1);r.position.set(x,y,z);r.rotation.y=obr;r.updateMatrixWorld(true);this.sk.update()}
  /* sprezyny dodawane do pozy: glowa, kregoslup, rece */
  szarp(k,x,y,z){const o=Kn[k]*3;this.ov[o]+=x;this.ov[o+1]+=y;this.ov[o+2]+=z}
  spr(dt){for(let i=0;i<NK*3;i++){if(!this.of[i]&&!this.ov[i])continue;this.ov[i]+=(-this.of[i]*190-this.ov[i]*17)*dt;this.of[i]+=this.ov[i]*dt;if(Math.abs(this.of[i])<1e-4&&Math.abs(this.ov[i])<1e-3)this.of[i]=this.ov[i]=0}}
  kosc(k,o=_v,dx=0,dy=0,dz=0){return o.set(dx,dy,dz).applyMatrix4(this.kosci[typeof k==='string'?Kn[k]:k].matrixWorld)}
  wlosy(dt,t){if(!this.tm||!this.wid)return;const g=this.tg,PA=g.attributes.position.array,NA=g.attributes.normal.array,gl_=this.kosc('Head',V3(),0,.75,.05),tu=this.kosc('Spine1',V3(),0,.5,-.05),bi=this.kosc('Hips',V3(),0,.2,0),ba=this.kosc('LeftArm',V3(),0,0,0),bb=this.kosc('RightArm',V3(),0,0,0),h=Math.min(dt,1/60);
    for(const l of this.lan){const M=this.kosci[l.b].matrixWorld,P=l.P,Q=l.Q,m=l.m,S=l.S,taf=S===3;for(let i=0;i<=m;i++)P[i].copy(l.st[i]).applyMatrix4(M);const a=_a.copy(P[m]),r=_b.copy(l.d).transformDirection(M),nn=_n.copy(l.nor).transformDirection(M),L=l.l*.1/(l.nd-1);
      if(this.swieze||Q[m].distanceToSquared(a)>.8&&Q[m].lengthSq()>0){for(let i=m+1;i<l.n;i++){P[i].copy(a).addScaledVector(r,L*(i-m));if(!taf)P[i].y-=L*(i-m)*.3;Q[i].copy(P[i])}}Q[m].copy(a);
      if(h>0){const k=Math.max(0,1-(taf?3.4:2.4)*h)*(this.pd?Math.min(2,h/this.pd):1);for(let i=m+1;i<l.n;i++){const p=P[i],q=Q[i],c=i-m;_v.subVectors(p,q).multiplyScalar(k);const d_=_v.length();if(d_>.10)_v.multiplyScalar(.10/d_);q.copy(p);p.add(_v);p.y-=9.8*h*h;p.x+=Math.sin(t*2.2+l.o+c*.6)*.30*h*h;const st=(l.pr==='poly'?.02:taf?.035:.09)*(1-c/l.nd)*Math.min(1,h*60);p.x+=(a.x+r.x*L*c-p.x)*st;p.y+=(a.y+r.y*L*c-p.y)*st;p.z+=(a.z+r.z*L*c-p.z)*st;if(p.y<.03)p.y=.03;
          if(l.pr!=='poly')for(const[c_,R_]of taf?[[gl_,.128],[tu,.185],[ba,.095],[bb,.095],[bi,.17]]:[[gl_,.115],[tu,.15]]){const d=p.distanceTo(c_);if(d<R_)p.sub(c_).multiplyScalar(R_/(d||.01)).add(c_)}}}
      for(let c=0;c<4;c++)for(let i=m+1;i<l.n;i++){const p=P[i-1],q=P[i],d=_v.subVectors(q,p).length()||1e-4,e=L/d-1;if(i===m+1)q.addScaledVector(_v,e);else{q.addScaledVector(_v,e*.6);p.addScaledVector(_v,-e*.4)}P[m].copy(a)}
      const pf=PROF[l.pr];for(let i=0;i<l.n;i++){const T=_c.subVectors(P[Math.min(l.n-1,i+1)],P[Math.max(0,i-1)]).normalize();if(taf){/* na zewnatrz od glowy, a nizej od tulowia */const u=cl((gl_.y-P[i].y)/.45),ox=lerp(gl_.x,tu.x,u),oz=lerp(gl_.z,tu.z,u);nn.set(P[i].x-ox,(P[i].y-gl_.y)*(1-u),P[i].z-oz).normalize()}const B=_d.crossVectors(T,nn).normalize(),N=_v.crossVectors(B,T),f=pf(l.u[i])*.1;
        for(let j=0;j<S;j++){const o=(l.o+i*S+j)*3;let c,s;if(taf){c=j-1;s=j===1?.5:-.5}else{const e=j/S*TAU;c=Math.cos(e);s=Math.sin(e)}PA[o]=P[i].x+B.x*c*l.w*f+N.x*s*l.g*f;PA[o+1]=P[i].y+B.y*c*l.w*f+N.y*s*l.g*f;PA[o+2]=P[i].z+B.z*c*l.w*f+N.z*s*l.g*f;if(taf){const bx=nn.x+B.x*c*.22,by=nn.y+B.y*c*.22+.12,bz=nn.z+B.z*c*.22,m_=1/Math.hypot(bx,by,bz);NA[o]=bx*m_;NA[o+1]=by*m_;NA[o+2]=bz*m_}else{const c2=c*l.g/l.w,m_=1/Math.hypot(c2,s);NA[o]=(B.x*c2+N.x*s)*m_;NA[o+1]=(B.y*c2+N.y*s)*m_;NA[o+2]=(B.z*c2+N.z*s)*m_}}}}
    if(h>0)this.pd=h;this.swieze=0;g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}}

/* ================= iskry i dym: dwa zbiory kwadratow ================= */
const ATL=KANWA(512,256,(g)=>{const C=(i,j,f)=>{g.save();g.translate(i*128+64,j*128+64);f();g.restore()},rad=(r,s)=>{const q=g.createRadialGradient(0,0,0,0,0,r);s.forEach(([a,c])=>q.addColorStop(a,c));return q};
  C(0,0,()=>{g.fillStyle=rad(62,[[0,'#fff'],[.25,'rgba(255,255,255,.75)'],[.6,'rgba(255,255,255,.18)'],[1,'rgba(255,255,255,0)']]);g.fillRect(-64,-64,128,128)});
  C(1,0,()=>{g.fillStyle='#fff';g.beginPath();for(let i=0;i<28;i++){const a=i/28*TAU,r=i%2?16+R(6):R(34,62);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.globalCompositeOperation='source-atop';g.fillStyle=rad(62,[[0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,.35)']]);g.fillRect(-64,-64,128,128)});
  C(2,0,()=>{g.lineWidth=9;g.strokeStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(0,0,52,0,TAU);g.stroke();g.lineWidth=20;g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(0,0,46,0,TAU);g.stroke()});
  C(3,0,()=>{const q=g.createLinearGradient(0,-60,0,60);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.75,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-62);g.lineTo(9,30);g.lineTo(0,60);g.lineTo(-9,30);g.fill()});
  C(0,1,()=>{for(let i=0;i<26;i++){const a=R(TAU),r=R(30);g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.fillStyle=rad(30,[[0,'rgba(255,255,255,.22)'],[1,'rgba(255,255,255,0)']]);g.fillRect(-32,-32,64,64);g.restore()}});
  C(1,1,()=>{g.fillStyle='#fff';g.beginPath();for(let i=0;i<7;i++){const a=i/7*TAU,r=R(26,50);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(-10,0);g.lineTo(40,20);g.lineTo(0,46);g.fill()});
  C(2,1,()=>{g.strokeStyle='#fff';g.lineCap='round';for(let k=0;k<5;k++){let x=0,y=0,a=k/5*TAU+R(1);g.lineWidth=6;g.beginPath();g.moveTo(0,0);for(let i=0;i<5;i++){a+=R(-.9,.9);x+=Math.cos(a)*12;y+=Math.sin(a)*12;g.lineTo(x,y)}g.stroke()}});
  C(3,1,()=>{g.fillStyle='#fff';g.beginPath();g.moveTo(0,-60);g.quadraticCurveTo(26,-10,14,30);g.quadraticCurveTo(0,60,-16,30);g.quadraticCurveTo(-26,0,0,-60);g.fill()})});ATL.generateMipmaps=false;ATL.minFilter=T3.LinearFilter;
const KSZ={plama:[0,1],gwiazda:[1,1],krag:[2,1],kreska:[3,1],dym:[0,0],gruz:[1,0],prad:[2,0],plomien:[3,0]};
class Chmura{constructor(add,n=420){this.n=n;this.L=[];const g=this.g=new T3.InstancedBufferGeometry;g.setAttribute('position',new T3.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);const A=(k,s)=>{const a=new T3.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T3.DynamicDrawUsage);g.setAttribute(k,a);return a.array};this.P=A('iP',4);this.C=A('iC',4);this.D=A('iD',4);
    this.m=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:{map:{value:ATL}},transparent:true,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NormalBlending,vertexShader:`attribute vec4 iP,iC,iD;varying vec2 U;varying vec4 C;void main(){U=vec2((iD.x+position.x*.98+.5)/4.,(iD.y+position.y*.98+.5)/2.);C=iC;vec4 m;vec2 p=position.xy*vec2(iP.w*iD.w,iP.w);float c=cos(iD.z),s=sin(iD.z);p=mat2(c,s,-s,c)*p;m=viewMatrix*vec4(iP.xyz,1.);m.xy+=p;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform sampler2D map;varying vec2 U;varying vec4 C;void main(){vec4 t=texture2D(map,U);float a=t.a*C.a;if(a<.01)discard;gl_FragColor=vec4(C.rgb*t.rgb,a);
#include <colorspace_fragment>
}`}));this.m.frustumCulled=false;this.m.renderOrder=add?3:2;scX.add(this.m)}
  dodaj(o){if(this.L.length<this.n)this.L.push(o)}
  krok(dt){let n=0;const P=this.P,C=this.C,D=this.D;this.L=this.L.filter(o=>{if(o.w>0){o.w-=dt;return true}o.t+=dt;return o.t<o.T});for(const o of this.L){if(o.w>0)continue;const u=o.t/o.T;o.vy-=o.g*dt;const k=Math.exp(-o.op*dt);o.vx*=k;o.vy*=k;o.vz*=k;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.y<.02&&o.odb){o.y=.02;o.vy*=-.35;o.vx*=.6}o.r+=o.vr*dt;const i=n*4,s=lerp(o.s0,o.s1,o.szyb?1-(1-u)**3:u);P[i]=o.x;P[i+1]=o.y;P[i+2]=o.z;P[i+3]=s;C[i]=o.c.r;C[i+1]=o.c.g;C[i+2]=o.c.b;C[i+3]=o.a*(o.stale?1:u<.1&&o.wej?u*10:(1-u)**o.zn);D[i]=o.k[0];D[i+1]=o.k[1];D[i+2]=o.wzdl?Math.atan2(o.vy,o.vx)-PI/2:o.r;D[i+3]=o.asp;n++}this.g.instanceCount=n;for(const k of['iP','iC','iD'])this.g.attributes[k].needsUpdate=true}}
const SW_=new Chmura(true),DYM=new Chmura(false,260);
function fx(k,o){const c=o.c&&o.c.isColor?o.c:KOL(o.c||'#fff');(o.dym?DYM:SW_).dodaj({t:0,T:.4,w:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,vr:0,r:R(TAU),g:0,op:0,s0:.3,s1:.3,a:1,zn:1,asp:1,...o,c,k:KSZ[k]})}

/* ================= smugi za piescia i stopa ================= */
class Smuga{constructor(){const n=this.n=14,g=this.g=new T3.BufferGeometry;g.setAttribute('position',new T3.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('a',new T3.BufferAttribute(new Float32Array(n*2),1));const ix=[];for(let i=1;i<n;i++){const a=i*2-2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);this.u={c:{value:KOL('#fff')},m:{value:0}};this.m=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,vertexShader:'attribute float a;varying float A;void main(){A=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 c;uniform float m;varying float A;void main(){gl_FragColor=vec4(mix(c,vec3(1.),A*A*.7),A*m);
#include <colorspace_fragment>
}`}));this.m.frustumCulled=false;this.m.renderOrder=4;scX.add(this.m);this.L=[];this.on=0;this.m.visible=false}
  start(c){this.u.c.value.set(c);this.L.length=0;this.on=1;this.u.m.value=1;this.m.visible=true}
  punkt(a,b){this.L.unshift([a.clone(),b.clone()]);if(this.L.length>this.n)this.L.pop()}
  krok(dt){if(!this.m.visible)return;if(!this.on){this.u.m.value-=dt*6;if(this.L.length>1)this.L.pop();if(this.u.m.value<=0){this.m.visible=false;return}}const P=this.g.attributes.position.array,A=this.g.attributes.a.array,N=this.L.length;for(let i=0;i<this.n;i++){const q=this.L[Math.min(i,N-1)];if(!q)continue;P.set([q[0].x,q[0].y,q[0].z,q[1].x,q[1].y,q[1].z],i*6);const f=i<N?1-i/N:0;A[i*2]=f*.95;A[i*2+1]=f*.15}this.g.attributes.position.needsUpdate=this.g.attributes.a.needsUpdate=true}}

/* ================= obraz: mala rozdzielczosc, 15 bitow, drgnienia ================= */
const PO={blur:{value:0},rgbs:{value:0},flesz:{value:0},fleszC:{value:KOL('#fff')},szar:{value:0},ciem:{value:0},srod:{value:new T3.Vector2(.5,.5)},t:{value:0},map:{value:null},blo:{value:null},res:{value:new T3.Vector2(640,360)},ink:{value:0},barwa:{value:KOL('#fff')},linie:{value:0},linC:{value:KOL('#fff')},przech:{value:0}};
const kO=new T3.OrthographicCamera(-1,1,1,-1,0,1),PELNY='varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}',ekr=(u,f)=>{const s=new T3.Scene;s.add(new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:PELNY,fragmentShader:f})));return s};
const scO=ekr(PO,`uniform sampler2D map,blo;uniform float blur,rgbs,flesz,szar,ciem,t,ink,linie;uniform vec3 fleszC,barwa,linC;uniform vec2 srod,res;varying vec2 U;
float ha(float x){return fract(sin(x*127.1)*43758.5453);}
vec3 s(vec2 u){return texture2D(map,u).rgb;}
void main(){vec2 d=U-srod;vec3 c;if(blur>.002){c=vec3(0.);for(int i=0;i<9;i++){float k=float(i)/8.;c+=s(U-d*blur*k);}c/=9.;}else c=s(U);
if(rgbs>.0005){c.r=s(U-d*rgbs).r;c.b=s(U+d*rgbs).b;}c+=texture2D(blo,U).rgb*.42;
if(linie>.01){vec2 q=d*vec2(res.x/res.y,1.);float a=atan(q.y,q.x)*22.,k=floor(a),h=ha(k+floor(t*22.)*7.),r=length(q),w=smoothstep(.5,.0,abs(fract(a)-.5)*2.-.0)*step(.55,h);c=mix(c,linC,w*smoothstep(.30+.30*h,.95,r)*linie);}
float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.92,.96,1.1),szar);c=mix(vec3(l),c,1.10);c*=barwa;c=mix(c,c*c*(3.-2.*c),.45);vec2 v=U-.5;c*=1.-dot(v,v)*.70;c*=1.-ciem;
if(ink>.01){float q=step(.34,l);c=mix(c,mix(vec3(.02),fleszC,q),ink);}
c=mix(c,fleszC,flesz);c+=(ha(dot(U*res,vec2(1.,57.))+t)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
const BL={map:{value:null},k:{value:new T3.Vector2},prog:{value:0}},scB=ekr(BL,`uniform sampler2D map;uniform vec2 k;uniform float prog;varying vec2 U;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)/8.);vec3 q=texture2D(map,U+k*float(i)).rgb;if(prog>.5){float l=max(q.r,max(q.g,q.b));q*=smoothstep(.82,1.12,l);}c+=q*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`);
const PRZ={k:{value:0},c:{value:KOL('#05040a')}},scD=ekr(PRZ,'uniform float k;uniform vec3 c;varying vec2 U;void main(){gl_FragColor=vec4(c,k);}');scD.children[0].material.transparent=true;
let RT,RB1,RB2,RC,JAK=1;const kC=new T3.OrthographicCamera(-2.6,2.6,1.7,-1.7,.5,16);
/* rozdzielczosc jak ekran (do 1080 linii), a gdy komputer nie nadaza, JAK ja zmniejsza */
function rozmiar(){const w=innerWidth,h=innerHeight;W=w;Hh=h;const pr=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(pr);gl.setSize(w,h,false);const s=Math.min(pr,1080/Math.min(w,h))*JAK*(window.srekenTest?.75:1),a=Math.max(200,Math.round(w*s)),b=Math.max(200,Math.round(h*s)),O={minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,type:T3.UnsignedByteType};for(const q of[RT,RB1,RB2])q?.dispose();RT=new T3.WebGLRenderTarget(a,b,{...O,samples:JAK<.6?0:4});RB1=new T3.WebGLRenderTarget(a>>2,b>>2,{...O,depthBuffer:false});RB2=new T3.WebGLRenderTarget(a>>2,b>>2,{...O,depthBuffer:false});for(const q of[RT,RB1,RB2])q.texture.colorSpace=T3.NoColorSpace;if(!RC){RC=new T3.WebGLRenderTarget(1400,916,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});RC.depthTexture=new T3.DepthTexture(1400,916,T3.UnsignedIntType);RC.depthTexture.minFilter=RC.depthTexture.magFilter=T3.NearestFilter;CIE.map.value=RC.depthTexture}PO.map.value=RT.texture;PO.blo.value=RB1.texture;PO.res.value.set(a,b);kamera.aspect=w/h;kamera.updateProjectionMatrix()}
let lustro=true;const WID=[],_l=V3(),MB4=new T3.Matrix4;
function cienie(F){let x=0;for(const m of F)x+=m.root.position.x/F.length;_l.copy(SW.sun.value);if(_l.y<.45)_l.y=.45;_l.normalize();kC.position.set(x,.95,0).addScaledVector(_l,8);kC.up.set(0,1,0);kC.lookAt(x,.95,0);kC.updateMatrixWorld();CIE.m.value.multiplyMatrices(kC.projectionMatrix,kC.matrixWorldInverse);CIE.map.value=null;for(const m of F)m.tryb(3);gl.setRenderTarget(RC);gl.setClearColor('#fff',1);gl.clear();gl.render(scF,kC);CIE.map.value=RC.depthTexture}
/* duchy: powidoki postaci z poprzednich chwil */
const DUCHY=[];
function rysuj(cel=RT){const F=WID.filter(m=>m.wid);gl.autoClear=false;CIE.on.value=0;if(F.length&&cel===RT){cienie(F);CIE.on.value=1}gl.setRenderTarget(cel);gl.setClearColor(SW.mgla.value,1);gl.clear();gl.render(scT,kamera);if(lustro){for(const m of F)m.tryb(1);gl.render(scF,kamera)}gl.render(scP,kamera);if(PRZ.k.value>.01&&cel===RT)gl.render(scD,kO);for(const m of F)m.tryb(2);gl.render(scF,kamera);for(const m of F)m.tryb(0);if(cel===RT)for(const D of DUCHY){const m=D.m;if(!m.wid)continue;const q=m.a,p=m.root.position,x=p.x,y=p.y,z=p.z,sx=m.root.scale.x>0?1:-1,ry=m.root.rotation.y,of=m.of;for(const o of F)if(o!==m)o.root.visible=false;m.a=D.a;m.of=D.of;m.poloz(D.x,D.y,D.z,D.zw,D.obr);m.duch(1,D.c,D.k);gl.render(scF,kamera);m.duch(0);m.a=q;m.of=of;m.poloz(x,y,z,sx,ry);for(const o of F)o.root.visible=true}
  gl.render(scF,kamera);gl.render(scX,kamera);if(cel===RT){const w=RB1.width,h=RB1.height;gl.setRenderTarget(RB2);BL.map.value=RT.texture;BL.prog.value=1;BL.k.value.set(1/w,0);gl.render(scB,kO);gl.setRenderTarget(RB1);BL.map.value=RB2.texture;BL.prog.value=0;BL.k.value.set(0,1/h);gl.render(scB,kO);gl.setRenderTarget(RB2);BL.map.value=RB1.texture;BL.k.value.set(2.4/w,0);gl.render(scB,kO);gl.setRenderTarget(RB1);BL.map.value=RB2.texture;BL.k.value.set(0,2.4/h);gl.render(scB,kO);gl.setRenderTarget(null);gl.render(scO,kO)}}
/* bez zarzadzania kolorem: swiatlo liczone wprost na barwach ekranu */
function start3d(){gl=new T3.WebGLRenderer({canvas:$('gra'),antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=T3.LinearSRGBColorSpace;rozmiar()}
