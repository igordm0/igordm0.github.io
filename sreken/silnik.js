/* Sreken: silnik. Niska rozdzielczosc, modele ze skora i koscmi, ruch z nagran, wlosy z fizyka, iskry. */
window.THREE.ColorManagement.enabled=false;
const T3=window.THREE,PI=Math.PI,TAU=PI*2,$=i=>document.getElementById(i);
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)},R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const KOL=h=>new T3.Color(h);
let gl,W=2,Hh=2,LR=360;const kamera=new T3.PerspectiveCamera(34,1,.1,90);
const scT=new T3.Scene,scP=new T3.Scene,scF=new T3.Scene,scX=new T3.Scene;
const KANWA=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.NoColorSpace;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(...rep)}return t};

/* ================= postacie ================= */
const SW={sun:{value:V3(.5,.7,.6).normalize()},sunC:{value:KOL('#ffffff')},amb:{value:KOL('#666a78')},dol:{value:KOL('#332a30')},rim:{value:KOL('#88aaff')},rimD:{value:V3(-.6,.35,-.7).normalize()},res:{value:new T3.Vector2(640,360)},mgla:{value:KOL('#101018')}};
const VSH=`#include <common>
#include <skinning_pars_vertex>
uniform float tryb;uniform vec3 sun,sunC,amb,dol,rim,rimD;uniform vec2 res;varying vec2 U;varying vec3 L;varying float RM;
void main(){U=uv;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);
if(tryb>1.5){w.x-=(w.y)*.55;w.z-=(w.y)*.42;w.y=.006;}
vec3 v=normalize(cameraPosition-w.xyz);if(dot(n,v)<-.2)n=-n;float d=dot(n,sun);L=mix(dol,amb,n.y*.5+.5)+sunC*(max(d,0.)*.86+pow(max(d*.5+.5,0.),2.)*.24);
float f=pow(1.-max(dot(n,v),0.),2.6);RM=f*max(dot(n,rimD)+.4,0.)*1.15;float sp=pow(max(dot(n,normalize(sun+v)),0.),22.)*.32;L+=sunC*sp;
if(tryb>.5&&tryb<1.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.xy=floor(gl_Position.xy/gl_Position.w*res*1.0+.5)/res*gl_Position.w;}`;
const FSH=`uniform sampler2D map,swi;uniform float tryb,blysk,zar,moc;uniform vec3 blyskC,rim,zarC;varying vec2 U;varying vec3 L;varying float RM;
void main(){vec4 t=texture2D(map,U);if(t.a<.5)discard;if(tryb>1.5){gl_FragColor=vec4(0.,0.,0.,.5);return;}
vec3 c=t.rgb*L+rim*RM*(.3+t.rgb*.6);c+=zarC*texture2D(swi,U).r*zar;c=mix(c,blyskC,blysk);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const CZARNA=KANWA(4,4,(g)=>{g.fillStyle='#000';g.fillRect(0,0,4,4)});
const KO=RUCHY.kosci,RO=RUCHY.rodz,NK=KO.length,Kn=Object.fromEntries(KO.map((k,i)=>[k,i])),RQ=b64(RUCHY.q,Int16Array),RP=b64(RUCHY.p,Int16Array),KLIP=Object.fromEntries(RUCHY.k.map(k=>[k.n,k]));
const NOGA0=(()=>{const j=MODEL.rei.J;return j[0][1]-j[Kn.LeftFoot][1]})();
/* probka klipu: zapis do out.q, out.p */
function probka(k,t,out){const x=cl(t,0,(k.T-1)/k.fps)*k.fps,a=Math.min(x|0,k.T-1),b=Math.min(a+1,k.T-1),u=x-a,A=(k.o+a)*NK*4,B=(k.o+b)*NK*4,q=out.q;for(let i=0;i<NK*4;i+=4){let x0=RQ[A+i],y0=RQ[A+i+1],z0=RQ[A+i+2],w0=RQ[A+i+3],x1=RQ[B+i],y1=RQ[B+i+1],z1=RQ[B+i+2],w1=RQ[B+i+3];const s=x0*x1+y0*y1+z0*z1+w0*w1<0?-1:1;x0+=(x1*s-x0)*u;y0+=(y1*s-y0)*u;z0+=(z1*s-z0)*u;w0+=(w1*s-w0)*u;const l=1/(Math.hypot(x0,y0,z0,w0)||1);q[i]=x0*l;q[i+1]=y0*l;q[i+2]=z0*l;q[i+3]=w0*l}const P=(k.o+a)*3,Q=(k.o+b)*3;for(let i=0;i<3;i++)out.p[i]=lerp(RP[P+i],RP[Q+i],u)/4096;return out}
const PZ=()=>({q:new Float32Array(NK*4),p:new Float32Array(3)});
function mieszaj(a,b,u,o){const x=a.q,y=b.q,z=o.q;for(let i=0;i<NK*4;i+=4){const s=x[i]*y[i]+x[i+1]*y[i+1]+x[i+2]*y[i+2]+x[i+3]*y[i+3]<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=x[i+j]+(y[i+j]*s-x[i+j])*u;z[i+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)z[i+j]*=l}for(let i=0;i<3;i++)o.p[i]=lerp(a.p[i],b.p[i],u)}
const PROF={ogon:x=>(.55+.6*Math.min(1,x*3.5))*(1-Math.max(0,(x-.45)/.55)**1.8),dred:x=>1-.35*x,poly:x=>.8+.5*x};
const _v=V3(),_a=V3(),_b=V3(),_c=V3(),_d=V3(),_n=V3(),_q=new T3.Quaternion,_e=new T3.Euler,_m=new T3.Matrix4;
class Model{
  constructor(id){const D=this.D=MODEL[id];this.id=id;const g=this.geo=new T3.BufferGeometry,p=b64(D.pos,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*D.sk;const n=b64(D.nor,Int8Array),uv=b64(D.uv,Uint16Array),sw=b64(D.sw,Uint8Array);
    g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(n,3,true));g.setAttribute('uv',new T3.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(b64(D.si,Uint8Array),4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4,true));g.setIndex(new T3.BufferAttribute(b64(D.ix,Uint16Array),1));
    const tex=t=>{const q=new T3.Texture;q.colorSpace=T3.NoColorSpace;q.flipY=true;q.minFilter=T3.LinearMipmapLinearFilter;q.anisotropy=2;return q};this.map=tex(1);this.swi=D.swi?tex(0):CZARNA;const lad=(q,src)=>new Promise(ok=>{const im=new Image;im.onload=()=>{q.image=im;q.needsUpdate=true;ok()};im.onerror=()=>ok();im.src=src});this.gotowy=Promise.all([lad(this.map,D.tex),D.swi&&lad(this.swi,D.swi)]);
    const u=this.u={map:{value:this.map},swi:{value:this.swi},tryb:{value:0},blysk:{value:0},blyskC:{value:KOL('#fff')},zar:{value:0},zarC:{value:KOL('#ff2a18')},moc:{value:0},...SW};
    const mk=c=>new T3.ShaderMaterial({uniforms:u,vertexShader:VSH,fragmentShader:FSH,side:T3.DoubleSide,transparent:!!c,depthWrite:!c,depthFunc:c?T3.LessDepth:T3.LessEqualDepth,polygonOffset:!!c,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.mat=mk();this.cien=mk(1);
    this.root=new T3.Group;this.kosci=KO.map((k,i)=>{const b=new T3.Bone,j=D.J[i],r=RO[i];b.name=k;if(r<0)b.position.set(0,0,0);else b.position.set(j[0]-D.J[r][0],j[1]-D.J[r][1],j[2]-D.J[r][2]);return b});this.kosci.forEach((b,i)=>RO[i]<0?this.root.add(b):this.kosci[RO[i]].add(b));
    const inv=D.J.map(j=>new T3.Matrix4().makeTranslation(-j[0],-j[1],-j[2]));this.sk=new T3.Skeleton(this.kosci,inv);const m=this.mesh=new T3.SkinnedMesh(g,this.mat);m.frustumCulled=false;this.root.add(m);m.bind(this.sk,new T3.Matrix4);
    this.noga=D.J[0][1]-D.J[Kn.LeftFoot][1];this.podn=(D.J[Kn.LeftFoot][1]-D.dol)-.75*this.noga/NOGA0;this.wys=(D.gora-D.dol)*.1;this.a=PZ();this.b=PZ();this.c=PZ();this.of=new Float32Array(NK*3);this.ov=new Float32Array(NK*3);
    this.lan=D.lan.map(l=>({...l,p:V3(...l.p).sub(V3(...D.J[l.b])),d:V3(...l.d).normalize(),nor:V3(...l.nor),P:[],Q:[]}));this.swieze=1;if(this.lan.length)this.tasmy();this.pokaz(false)}
  tasmy(){const S=5;let v=0,ix=[];for(const l of this.lan){l.o=v;for(let i=0;i<l.n;i++){l.P.push(V3());l.Q.push(V3())}for(let i=1;i<l.n;i++)for(let j=0;j<S;j++){const a=v+(i-1)*S+j,b=v+(i-1)*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}v+=l.n*S}const g=this.tg=new T3.BufferGeometry,uv=new Float32Array(v*2);for(const l of this.lan)for(let i=0;i<l.n;i++)for(let j=0;j<S;j++){const k=(l.o+i*S+j)*2,a=j/S*TAU;uv[k]=(l.uv[0]+l.uv[2]*(.5+.5*Math.cos(a)*.96))/2;uv[k+1]=1-(l.uv[1]+l.uv[3]*i/(l.n-1))}
    g.setAttribute('position',new T3.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('uv',new T3.BufferAttribute(uv,2));g.setIndex(ix);const mk=m=>{const q=m.clone();q.uniforms=this.u;return q};this.tmat=mk(this.mat);this.tcien=mk(this.cien);this.tm=new T3.Mesh(g,this.tmat);this.tm.frustumCulled=false;scF.add(this.tm)}
  pokaz(v){this.wid=v;this.root.visible=v;if(this.tm)this.tm.visible=v;v?scF.add(this.root):scF.remove(this.root)}
  tryb(t){this.u.tryb.value=t;this.mesh.material=t===2?this.cien:this.mat;if(this.tm)this.tm.material=t===2?this.tcien:this.tmat}
  /* ustaw kosci z pozy w this.a; x,y,z w metrach, zw: 1 w prawo, -1 w lewo, obr: dodatkowy obrot */
  poloz(x,y,z,zw,obr=0){const A=this.a,D=this.D;for(let i=0;i<NK;i++){const b=this.kosci[i],k=i*4;b.quaternion.set(A.q[k],A.q[k+1],A.q[k+2],A.q[k+3]);const o=i*3;if(this.of[o]||this.of[o+1]||this.of[o+2]){_q.setFromEuler(_e.set(this.of[o],this.of[o+1],this.of[o+2]));b.quaternion.premultiply(_q)}}
    const l=this.noga;this.kosci[0].position.set(A.p[0]*l,A.p[1]*l+this.podn,A.p[2]*l);const r=this.root;r.scale.set(.1*zw,.1,.1);r.position.set(x,y,z);r.rotation.y=obr;r.updateMatrixWorld(true);this.sk.update()}
  /* sprezyny dodawane do pozy: glowa, kregoslup, rece */
  szarp(k,x,y,z){const o=Kn[k]*3;this.ov[o]+=x;this.ov[o+1]+=y;this.ov[o+2]+=z}
  spr(dt){for(let i=0;i<NK*3;i++){if(!this.of[i]&&!this.ov[i])continue;this.ov[i]+=(-this.of[i]*190-this.ov[i]*17)*dt;this.of[i]+=this.ov[i]*dt;if(Math.abs(this.of[i])<1e-4&&Math.abs(this.ov[i])<1e-3)this.of[i]=this.ov[i]=0}}
  kosc(k,o=_v,dx=0,dy=0,dz=0){return o.set(dx,dy,dz).applyMatrix4(this.kosci[typeof k==='string'?Kn[k]:k].matrixWorld)}
  wlosy(dt,t){if(!this.tm||!this.wid)return;const S=5,g=this.tg,PA=g.attributes.position.array,NA=g.attributes.normal.array,gl_=this.kosc('Head',V3(),0,.9,.1),tu=this.kosc('Spine1',V3(),0,.6,0),bi=this.kosc('Hips',V3(),0,0,0),h=Math.min(dt,1/60);
    for(const l of this.lan){const M=this.kosci[l.b].matrixWorld,a=_a.copy(l.p).applyMatrix4(M),r=_b.copy(l.d).transformDirection(M),nn=_n.copy(l.nor).transformDirection(M),L=l.l*.1/(l.n-1),P=l.P,Q=l.Q;if(this.swieze||a.distanceTo(P[0])>.9)for(let i=0;i<l.n;i++){P[i].copy(a).addScaledVector(r,L*i);P[i].y-=L*i*.3;Q[i].copy(P[i])}
      if(h>0){const k=Math.max(0,1-2.4*h)*(this.pd?Math.min(2,h/this.pd):1);for(let i=1;i<l.n;i++){const p=P[i],q=Q[i];_v.subVectors(p,q).multiplyScalar(k);const m=_v.length();if(m>.12)_v.multiplyScalar(.12/m);q.copy(p);p.add(_v);p.y-=9*h*h;p.x+=Math.sin(t*2.2+l.o+i*.6)*.35*h*h;const st=(l.pr==='poly'?.02:.09)*(1-i/l.n)*Math.min(1,h*60);p.x+=(a.x+r.x*L*i-p.x)*st;p.y+=(a.y+r.y*L*i-p.y)*st;p.z+=(a.z+r.z*L*i-p.z)*st;if(p.y<.03)p.y=.03;
          if(l.pr!=='poly'){for(const[c,R_]of[[gl_,.115],[tu,.15]]){const d=p.distanceTo(c);if(d<R_)p.sub(c).multiplyScalar(R_/(d||.01)).add(c)}}}}
      P[0].copy(a);for(let c=0;c<4;c++)for(let i=1;i<l.n;i++){const p=P[i-1],q=P[i],d=_v.subVectors(q,p).length()||1e-4,e=L/d-1;if(i===1)q.addScaledVector(_v,e);else{q.addScaledVector(_v,e*.6);p.addScaledVector(_v,-e*.4)}P[0].copy(a)}
      const pf=PROF[l.pr];for(let i=0;i<l.n;i++){const T=_c.subVectors(P[Math.min(l.n-1,i+1)],P[Math.max(0,i-1)]).normalize(),B=_d.crossVectors(T,nn).normalize(),N=_v.crossVectors(B,T),f=pf(i/(l.n-1))*.1;for(let j=0;j<S;j++){const e=j/S*TAU,c=Math.cos(e),s=Math.sin(e),o=(l.o+i*S+j)*3;PA[o]=P[i].x+B.x*c*l.w*f+N.x*s*l.g*f;PA[o+1]=P[i].y+B.y*c*l.w*f+N.y*s*l.g*f;PA[o+2]=P[i].z+B.z*c*l.w*f+N.z*s*l.g*f;const c2=c*l.g/l.w,m=1/Math.hypot(c2,s);NA[o]=(B.x*c2+N.x*s)*m;NA[o+1]=(B.y*c2+N.y*s)*m;NA[o+2]=(B.z*c2+N.z*s)*m}}}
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
const PO={blur:{value:0},rgbs:{value:0},flesz:{value:0},fleszC:{value:KOL('#fff')},szar:{value:0},ciem:{value:0},srod:{value:new T3.Vector2(.5,.5)},t:{value:0},map:{value:null},res:{value:new T3.Vector2(640,360)},ink:{value:0},barwa:{value:KOL('#fff')}};
const scO=new T3.Scene,kO=new T3.OrthographicCamera(-1,1,1,-1,0,1);scO.add(new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({uniforms:PO,depthTest:false,vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D map;uniform float blur,rgbs,flesz,szar,ciem,t,ink;uniform vec3 fleszC,barwa;uniform vec2 srod,res;varying vec2 U;
float bay(vec2 p){vec2 q=floor(mod(p,4.));float a=mod(q.x+q.y*2.,4.),b=mod(floor(q.x/2.)+floor(q.y/2.)*2.,4.);return(a*4.+b+.5)/16.-.5;}
vec3 s(vec2 u){vec2 p=u*res,f=fract(p-.5),i=floor(p-.5)+.5;f=smoothstep(.22,.78,f);return texture2D(map,(i+f)/res).rgb;}
void main(){vec2 d=U-srod;vec3 c;if(blur>.002){c=vec3(0.);for(int i=0;i<7;i++){float k=float(i)/6.;c+=s(U-d*blur*k);}c/=7.;}else c=s(U);
if(rgbs>.0005){c.r=s(U-d*rgbs).r;c.b=s(U+d*rgbs).b;}
float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.92,.96,1.1),szar);c*=barwa;c=mix(c,c*c*(3.-2.*c),.35);vec2 v=U-.5;c*=1.-dot(v,v)*.75;c*=1.-ciem;
if(ink>.01){float q=step(.34,l);c=mix(c,mix(vec3(.02),fleszC,q),ink);}
c=mix(c,fleszC,flesz);c+=bay(U*res)/31.;c=floor(c*31.+.5)/31.;c*=.965+.035*sin(U.y*res.y*6.2831);gl_FragColor=vec4(c,1.);}`})));
let RT;function rozmiar(){const w=innerWidth,h=innerHeight;W=w;Hh=h;const pr=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(pr);gl.setSize(w,h,false);const s=h<w?LR/h:Math.min(1,LR*1.45/h),a=Math.max(200,Math.round(w*s)),b=Math.max(200,Math.round(h*s));RT?.dispose();RT=new T3.WebGLRenderTarget(a,b,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,type:T3.UnsignedByteType});RT.texture.colorSpace=T3.NoColorSpace;PO.map.value=RT.texture;PO.res.value.set(a,b);SW.res.value.set(a/2,b/2);kamera.aspect=w/h;kamera.updateProjectionMatrix()}
let lustro=true;const WID=[];
function rysuj(cel=RT){const F=WID.filter(m=>m.wid);gl.autoClear=false;gl.setRenderTarget(cel);gl.setClearColor(SW.mgla.value,1);gl.clear();gl.render(scT,kamera);if(lustro){for(const m of F)m.tryb(1);gl.render(scF,kamera)}gl.render(scP,kamera);for(const m of F)m.tryb(2);gl.render(scF,kamera);for(const m of F)m.tryb(0);gl.render(scF,kamera);gl.render(scX,kamera);if(cel===RT){gl.setRenderTarget(null);gl.render(scO,kO)}}
/* bez zarzadzania kolorem: swiatlo liczone wprost na barwach ekranu, jak w dawnych konsolach */
function start3d(){gl=new T3.WebGLRenderer({canvas:$('gra'),antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=T3.LinearSRGBColorSpace;rozmiar()}
