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
const SW={sun:{value:V3(.5,.7,.6).normalize()},sunC:{value:KOL('#ffffff')},amb:{value:KOL('#666a78')},dol:{value:KOL('#332a30')},rim:{value:KOL('#88aaff')},rimD:{value:V3(-.6,.35,-.7).normalize()},res:{value:new T3.Vector2(640,360)},mgla:{value:KOL('#101018')},eksp:{value:1.22}};
const CIE={map:{value:null},m:{value:new T3.Matrix4},on:{value:1}};
const VSH=`#include <common>
#include <skinning_pars_vertex>
uniform float tryb;uniform mat4 cienM;varying vec2 U;varying vec3 N_,P_;varying vec4 C_;
void main(){U=uv;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);N_=mat3(modelMatrix)*objectNormal;P_=w.xyz;C_=cienM*vec4(w.xyz+normalize(N_)*.034,1.);
if(tryb>1.5&&tryb<2.5){w.x-=(w.y)*.55;w.z-=(w.y)*.42;w.y=.006;}if(tryb>.5&&tryb<1.5)w.y=-w.y;gl_Position=projectionMatrix*viewMatrix*w;}`;
/* swiatlo liczone liniowo: skora z rozproszeniem, wlosy z polyskiem wzdluz pasma, metal, mapa wypuklosci i zacienienia */
const FSH=`uniform sampler2D map,dan,cienT;uniform float tryb,blysk,zar,moc,cienOn,duch,eksp;uniform vec3 blyskC,rim,zarC,sun,sunC,amb,dol,rimD,duchC;varying vec2 U;varying vec3 N_,P_;varying vec4 C_;
float TL(float i,float j){return texture2D(dan,(clamp(U,.002,.998)+vec2(i,j))/vec2(3.,2.)).r;}
vec3 li(vec3 c){return pow(c,vec3(2.2));}
float cien(){if(cienOn<.5)return 1.;vec3 c=C_.xyz/C_.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float s=0.;vec2 e=vec2(1./1400.,1./916.)*1.25;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(c.z-.0032,texture2D(cienT,c.xy+vec2(float(i),float(j))*e).r);return s/9.;}
void main(){vec4 t=texture2D(map,U);if(tryb>.5||duch>.5){if(t.a<.5)discard;}else{t.a=clamp((t.a-.42)/max(fwidth(t.a),.0001)+.5,0.,1.);if(t.a<.02)discard;}
if(tryb>2.5){gl_FragColor=vec4(1.);return;}if(tryb>1.5){gl_FragColor=vec4(0.,0.,0.,.58);return;}
vec3 v=normalize(cameraPosition-P_),n=normalize(N_);float fr=1.;if(dot(n,v)<-.10){n=-n;fr=-1.;}if(duch>.5){float f=pow(1.-abs(dot(n,v)),1.3);gl_FragColor=vec4(duchC*(.25+f),duch-1.);return;}
float gls=TL(2.,0.),zr=TL(0.,1.),s0=TL(1.,1.),ao=TL(2.,1.),sk=smoothstep(.66,.92,s0),ha=smoothstep(.25,.42,s0)*(1.-smoothstep(.58,.75,s0));
if(tryb<.5){vec2 nm=(vec2(TL(0.,0.),TL(1.,0.))*2.-1.)*mix(1.25,.9,sk);vec3 q0=dFdx(P_),q1=dFdy(P_);vec2 a0=dFdx(U),a1=dFdy(U);vec3 p1=cross(q1,n),p0=cross(n,q0),T=p1*a0.x+p0*a1.x,B=p1*a0.y+p0*a1.y;float de=max(dot(T,T),dot(B,B)),sc=de>0.?fr*inversesqrt(de):0.;n=normalize(T*nm.x*sc-B*nm.y*sc+n*sqrt(max(1.-dot(nm,nm),.05)));}
float met=smoothstep(.80,.90,gls)*(1.-sk),c0=tryb>.5?1.:cien(),nl=dot(n,sun),nv=max(dot(n,v),.001);vec3 a=li(t.rgb),S=li(sunC)*1.75,A=li(amb),D=li(dol),K=li(rim);
vec3 w=mix(vec3(.10),vec3(.46,.22,.16),sk)+ha*.22,df=max((nl+w)/(1.+w),0.);df*=mix(vec3(1.),df*.35+.65,sk);
vec3 L=S*df*mix(vec3(c0),vec3(min(1.,c0+.10),c0,c0),sk)*(.55+.45*ao)+(mix(D,A,n.y*.5+.5)*1.75+A*nv*.75+vec3(.022))*ao;
vec3 kr=max(dot(n,rimD)+.35,0.)*K*pow(1.-nv,2.2)*(.5+.5*ao);
vec3 h=normalize(sun+v);float nh=max(dot(n,h),0.),lh=max(dot(sun,h),0.),r=mix(.80,.30,gls),r2=r*r*r*r,d=nh*nh*(r2-1.)+1.;float sp=r2/(d*d*max(.1,lh*lh)*(r*4.+2.))*max(nl,0.)*c0;
vec3 h2=normalize(rimD+v);float nh2=max(dot(n,h2),0.),d2=nh2*nh2*(r2-1.)+1.;float sp2=r2/(d2*d2*(r*4.+2.))*max(dot(n,rimD),0.);
vec3 F=mix(vec3(.045+.05*gls),a*1.25,met);if(ha>.05){float l=dot(t.rgb,vec3(.3,.59,.11));vec3 Tn=normalize(vec3(0.,1.,0.)-n*n.y+vec3(1e-4)),T1=normalize(Tn+n*(l*.55-.10)),T2=normalize(Tn+n*(l*.7-.42));float x1=dot(T1,h),x2=dot(T2,h),k1=pow(max(1.-x1*x1,0.),70.),k2=pow(max(1.-x2*x2,0.),22.);float m=smoothstep(-.25,.35,nl)*(.35+.65*c0);sp=mix(sp,0.,ha);L+=S*ha*(k1*.34*mix(vec3(1.),1./max(a+.25,.3),.3)+k2*.42)*m;}
vec3 e=reflect(-v,n);vec3 en=mix(D*.8,A*2.6+S*.35,smoothstep(-.25,.75,e.y))*(.4+.6*smoothstep(.15,.0,abs(e.y-.32)));
vec3 c=a*L*(1.-met*.75)+S*sp*F*2.1+K*sp2*F*1.7+en*F*mix(.35*gls,1.7,met)*ao+kr*(.30+a*1.2);
c+=li(zarC)*zr*zar*3.2;c*=eksp;c=min(c*(1.+c*.14)/(1.+c)*1.30,vec3(1.));c=pow(c,vec3(1./2.2));c=mix(c,blyskC,blysk);gl_FragColor=vec4(c,t.a);
#include <colorspace_fragment>
}`;
const CZARNA=KANWA(4,4,(g)=>{g.fillStyle='#000';g.fillRect(0,0,4,4)});
const KO=RUCHY.kosci,RO=RUCHY.rodz,NK=KO.length,Kn=Object.fromEntries(KO.map((k,i)=>[k,i])),RQ=b64(RUCHY.q,Int16Array),RP=b64(RUCHY.p,Int16Array),KLIP=Object.fromEntries(RUCHY.k.map(k=>[k.n,k]));
const NOGA0=9.9323;/* dlugosc nogi szkieletu, na ktory przeniesiono nagrania */
/* probka klipu: zapis do out.q, out.p */
function probka(k,t,out){const x=cl(t,0,(k.T-1)/k.fps)*k.fps,a=Math.min(x|0,k.T-1),b=Math.min(a+1,k.T-1),u=x-a,A=(k.o+a)*NK*4,B=(k.o+b)*NK*4,q=out.q;for(let i=0;i<NK*4;i+=4){let x0=RQ[A+i],y0=RQ[A+i+1],z0=RQ[A+i+2],w0=RQ[A+i+3],x1=RQ[B+i],y1=RQ[B+i+1],z1=RQ[B+i+2],w1=RQ[B+i+3];const s=x0*x1+y0*y1+z0*z1+w0*w1<0?-1:1;x0+=(x1*s-x0)*u;y0+=(y1*s-y0)*u;z0+=(z1*s-z0)*u;w0+=(w1*s-w0)*u;const l=1/(Math.hypot(x0,y0,z0,w0)||1);q[i]=x0*l;q[i+1]=y0*l;q[i+2]=z0*l;q[i+3]=w0*l}const P=(k.o+a)*3,Q=(k.o+b)*3;for(let i=0;i<3;i++)out.p[i]=lerp(RP[P+i],RP[Q+i],u)/4096;if(k.lu)lustrz(out);return out}
/* ten sam ruch druga strona ciala */
const PR_=KO.map(k=>KO.indexOf(k.startsWith('Left')?'Right'+k.slice(4):k.startsWith('Right')?'Left'+k.slice(5):k)),TQ=new Float32Array(NK*4),S2=Math.SQRT1_2;
function lustrz(o){const q=o.q;TQ.set(q);for(let i=0;i<NK;i++){const a=i*4,b=PR_[i]*4;q[a]=TQ[b];q[a+1]=-TQ[b+1];q[a+2]=-TQ[b+2];q[a+3]=TQ[b+3]}/* miednica: obrocona o 90 stopni wzgledem reszty */const x=TQ[0],y=TQ[1],z=TQ[2],w=TQ[3],gx=S2*(x-z),gy=S2*(y-w),gz=S2*(z+x),gw=S2*(w+y),mx=gx,my=-gy,mz=-gz;q[0]=S2*(mx+mz);q[1]=S2*(my+gw);q[2]=S2*(mz-mx);q[3]=S2*(gw-my);o.p[2]*=-1}
const PZ=()=>({q:new Float32Array(NK*4),p:new Float32Array(3)});
function mieszaj(a,b,u,o){const x=a.q,y=b.q,z=o.q;for(let i=0;i<NK*4;i+=4){const s=x[i]*y[i]+x[i+1]*y[i+1]+x[i+2]*y[i+2]+x[i+3]*y[i+3]<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=x[i+j]+(y[i+j]*s-x[i+j])*u;z[i+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)z[i+j]*=l}for(let i=0;i<3;i++)o.p[i]=lerp(a.p[i],b.p[i],u)}
const _v=V3(),_a=V3(),_b=V3(),_c=V3(),_d=V3(),_n=V3(),_q=new T3.Quaternion,_e=new T3.Euler,_m=new T3.Matrix4;
/* kapsuly ciala: wlosy i poly plaszcza nie wchodza w srodek */
const KAPS={w:[['Head','Head',.098,.72,.02],['Neck','Head',.058,0,0],['LeftArm','RightArm',.082,-.2,-.1],['Spine','Spine1',.128,.4,0],['LeftArm','LeftForeArm',.050,0,0],['RightArm','RightForeArm',.050,0,0]],p:[['LeftUpLeg','LeftLeg',.105,0,0],['LeftLeg','LeftFoot',.075,0,0],['RightUpLeg','RightLeg',.105,0,0],['RightLeg','RightFoot',.075,0,0],['Hips','LowerBack',.150,0,0]]};
class Model{
  constructor(id){const D=this.D=MODEL[id];this.id=id;const g=this.geo=new T3.BufferGeometry,p=b64(D.pos,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]*D.sk;const n=b64(D.nor,Int8Array),uv=b64(D.uv,Uint16Array),sw=b64(D.sw,Uint8Array);
    g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(n,3,true));g.setAttribute('uv',new T3.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(b64(D.si,Uint8Array),4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4,true));g.setIndex(new T3.BufferAttribute(b64(D.ix,Uint16Array),1));
    const tex=(f)=>{const q=new T3.Texture;q.colorSpace=T3.NoColorSpace;q.flipY=false;q.minFilter=T3.LinearMipmapLinearFilter;q.anisotropy=8;if(f){q.format=T3.RedFormat}return q};this.map=tex();this.dan=tex(1);const lad=(q,src)=>new Promise(ok=>{const im=new Image;im.onload=()=>{const f=()=>{q.image=im;q.needsUpdate=true;ok()};im.decode?im.decode().then(f,f):f()};im.onerror=()=>ok();im.src=src});this.gotowy=Promise.all([lad(this.map,D.tex),lad(this.dan,D.dan)]);
    const u=this.u={map:{value:this.map},dan:{value:this.dan},tryb:{value:0},blysk:{value:0},blyskC:{value:KOL('#fff')},zar:{value:0},zarC:{value:KOL('#ff2a18')},moc:{value:0},duch:{value:0},duchC:{value:KOL('#fff')},cienT:CIE.map,cienM:CIE.m,cienOn:CIE.on,...SW};
    const mk=c=>new T3.ShaderMaterial({uniforms:u,vertexShader:VSH,fragmentShader:FSH,side:T3.DoubleSide,alphaToCoverage:!c,transparent:!!c,depthWrite:!c,depthFunc:c?T3.LessDepth:T3.LessEqualDepth,polygonOffset:!!c,polygonOffsetFactor:-1,polygonOffsetUnits:-1});this.mat=mk();this.cien=mk(1);this.dmat=mk();this.dmat.alphaToCoverage=false;this.dmat.transparent=true;this.dmat.depthWrite=false;this.dmat.blending=T3.AdditiveBlending;
    /* 23 kosci z nagran + szczeka, powieki, brwi */
    this.root=new T3.Group;const J=D.J,NB=J.length,R_=i=>i<NK?RO[i]:Kn.Head;this.kosci=J.map((j,i)=>{const b=new T3.Bone,r=R_(i);if(r>=0)b.position.set(j[0]-J[r][0],j[1]-J[r][1],j[2]-J[r][2]);return b});this.kosci.forEach((b,i)=>R_(i)<0?this.root.add(b):this.kosci[R_(i)].add(b));this.tw=this.kosci.slice(NK).map(b=>b.position.clone());
    const inv=D.B.map((b,i)=>new T3.Matrix4().makeRotationFromQuaternion(_q.set(...D.Q[i])).multiply(_m.makeTranslation(-b[0],-b[1],-b[2])));this.inv=inv.slice();
    /* lancuchy: kosci liczone fizyka, w ukladzie swiata */
    this.lan=(D.lan||[]).map(l=>{const n=l.p.length,o={b:l.b,t:l.t,r:l.r,s:l.s,n,p0:l.p.map(q=>V3(...q)),P:l.p.map(()=>V3()),Q:l.p.map(()=>V3()),C:l.p.map(()=>V3()),L:[],k:[]};for(let i=0;i<n-1;i++){o.L.push(o.p0[i].distanceTo(o.p0[i+1])*.1);const b=new T3.Bone;b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;o.k.push(b);inv.push(new T3.Matrix4().makeTranslation(-l.p[i][0],-l.p[i][1],-l.p[i][2]))}return o});
    this.sk=new T3.Skeleton([...this.kosci,...this.lan.flatMap(l=>l.k)],inv);const m=this.mesh=new T3.SkinnedMesh(g,this.mat);m.frustumCulled=false;this.root.add(m);m.bind(this.sk,new T3.Matrix4);
    this.noga=J[0][1]-J[Kn.LeftFoot][1];this.podn=(J[Kn.LeftFoot][1]-D.dol+D.J[0][1]-D.B[0][1])-.75*this.noga/NOGA0;this.wys=(D.gora-D.dol)*.1;this.a=PZ();this.b=PZ();this.c=PZ();this.d=PZ();this.of=new Float32Array(NK*3);this.ov=new Float32Array(NK*3);this.ad=new Float32Array(NK*3+3);this.adc=new Float32Array(NK*3+3);this.adj=false;this.nogi=['Left','Right'].map(q=>{const i=[Kn[q+'UpLeg'],Kn[q+'Leg'],Kn[q+'Foot']],w=(a,b)=>V3(D.J[a][0]-D.J[b][0],D.J[a][1]-D.J[b][1],D.J[a][2]-D.J[b][2]);return{i,u:w(i[0],0),l:w(i[1],i[0]),f:w(i[2],i[1])}});
    this.spod=['LeftFoot','RightFoot','LeftToeBase','RightToeBase'].map(q=>[Kn[q],Math.min(q.includes('Toe')?.5:9,J[Kn[q]][1]-D.dol-(D.J[0][1]-D.B[0][1]))*.1*(q.includes('Toe')?.6:.72)]);this.unies=0;this.krzyk=0;this.usta=0;this.mrug=R(1,4);this.pow=0;this.gniew=0;this.swieze=1;this.pokaz(false)}
  pokaz(v){this.wid=v;this.root.visible=v;v?scF.add(this.root):scF.remove(this.root)}
  tryb(t){this.u.tryb.value=t;this.mesh.material=t===2?this.cien:this.mat}
  duch(on,c,a){this.u.duch.value=on?1+a:0;if(on)this.u.duchC.value.set(c);this.mesh.material=on?this.dmat:this.mat}
  /* ustaw kosci z pozy w this.a; x,y,z w metrach, zw: 1 w prawo, -1 w lewo, obr: obrot wokol pionu, prz: przechyl calego ciala (rad) wokol srodka */
  poloz(x,y,z,zw,obr=0,ziem=0){const A=this.a,T=this.tw,D=this.adj?this.adc:null;for(let i=0;i<NK;i++){const b=this.kosci[i],k=i*4;b.quaternion.set(A.q[k],A.q[k+1],A.q[k+2],A.q[k+3]);const o=i*3;if(this.of[o]||this.of[o+1]||this.of[o+2]){_q.setFromEuler(_e.set(this.of[o],this.of[o+1],this.of[o+2]));b.quaternion.premultiply(_q)}if(D&&(D[o]||D[o+1]||D[o+2])){_q.setFromEuler(_e.set(D[o],D[o+1],D[o+2]));b.quaternion.premultiply(_q)}}
    const s=this.kosci[NK],p=this.kosci[NK+1],w=this.kosci[NK+2];s.rotation.x=this.usta*.36;p.position.set(T[1].x,T[1].y-this.pow*.118,T[1].z+this.pow*.02);w.position.set(T[2].x,T[2].y-this.gniew*.045,T[2].z);
    const l=this.noga,h=this.kosci[0];h.position.set(A.p[0]*l,A.p[1]*l+this.podn,A.p[2]*l);if(D)this.stopy(D,l);const r=this.root;r.scale.set(.1*zw,.1,.1);r.position.set(x,y,z);r.rotation.y=obr;r.updateMatrixWorld(true);if(ziem){/* zadna stopa nie wchodzi w podloge */let mn=9;for(const[i,o]of this.spod)mn=Math.min(mn,this.kosci[i].matrixWorld.elements[13]-o);const w=mn<-.012?-mn-.008:0;this.unies+=(w-this.unies)*(w>this.unies?.55:.22);if(this.unies>.002){r.position.y+=this.unies;r.updateMatrixWorld(true)}}else if(!this.zam)this.unies=0;this.lancuch();this.sk.update()}
  /* reakcja na cios przesuwa biodra, a stopy zostaja tam, gdzie byly: kolana doliczane odwrotna kinematyka */
  stopy(D,l){const A=this.a,h=this.kosci[0],I=IKT,q0=I.q[0].set(A.q[0],A.q[1],A.q[2],A.q[3]);const p0=I.v[0].copy(h.position);h.position.x+=D[NK*3]*l;h.position.y+=D[NK*3+1]*l;h.position.z+=D[NK*3+2]*l;const q1=h.quaternion;
    for(const n of this.nogi){const g=j=>j*4,[iu,il,jf]=n.i,U=I.q[1].copy(q0).multiply(I.q[7].set(A.q[g(iu)],A.q[g(iu)+1],A.q[g(iu)+2],A.q[g(iu)+3])),L=I.q[2].copy(U).multiply(I.q[7].set(A.q[g(il)],A.q[g(il)+1],A.q[g(il)+2],A.q[g(il)+3])),F=I.q[3].copy(L).multiply(I.q[7].set(A.q[g(jf)],A.q[g(jf)+1],A.q[g(jf)+2],A.q[g(jf)+3]));
      const S0=I.v[1].copy(n.u).applyQuaternion(q0).add(p0),vu=I.v[2].copy(n.l).applyQuaternion(U),vl=I.v[3].copy(n.f).applyQuaternion(L),A0=I.v[4].copy(S0).add(vu).add(vl),S1=I.v[5].copy(n.u).applyQuaternion(q1).add(h.position),d=I.v[6].subVectors(A0,S1),a=n.l.length(),b=n.f.length();let D_=d.length();d.multiplyScalar(1/(D_||1));D_=Math.min(D_,(a+b)*.9985);const ca=cl((a*a+D_*D_-b*b)/(2*a*D_),-1,1),sa=Math.sqrt(1-ca*ca),pe=I.v[7].copy(vu).addScaledVector(d,-vu.dot(d));if(pe.lengthSq()<.02)pe.set(1,0,0).addScaledVector(d,-d.x);pe.normalize();
      const K1=I.v[8].copy(d).multiplyScalar(a*ca).addScaledVector(pe,a*sa),L1=I.v[9].copy(d).multiplyScalar(D_).sub(K1);vu.normalize();vl.normalize();K1.normalize();L1.normalize();const U1=I.q[4].setFromUnitVectors(vu,K1).multiply(U),L2=I.q[5].setFromUnitVectors(vl,L1).multiply(L);
      this.kosci[iu].quaternion.copy(q1).invert().multiply(U1);this.kosci[il].quaternion.copy(U1).invert().multiply(L2);this.kosci[jf].quaternion.copy(L2).invert().multiply(F)}}
  /* sprezyny dodawane do pozy: glowa, kregoslup, rece */
  szarp(k,x,y,z){const o=Kn[k]*3;this.ov[o]+=x;this.ov[o+1]+=y;this.ov[o+2]+=z}
  spr(dt){for(let i=0;i<NK*3;i++){if(!this.of[i]&&!this.ov[i])continue;this.ov[i]+=(-this.of[i]*190-this.ov[i]*17)*dt;this.of[i]+=this.ov[i]*dt;if(Math.abs(this.of[i])<1e-4&&Math.abs(this.ov[i])<1e-3)this.of[i]=this.ov[i]=0}}
  kosc(k,o=_v,dx=0,dy=0,dz=0){return o.set(dx,dy,dz).applyMatrix4(this.kosci[typeof k==='string'?Kn[k]:k].matrixWorld)}
  mimika(dt){this.krzyk=Math.max(0,this.krzyk-dt);this.usta+=((this.krzyk>0?1:0)-this.usta)*Math.min(1,dt*(this.krzyk>0?26:11));this.mrug-=dt;if(this.mrug<0)this.mrug=R(1.6,4.6);const c=this.mrug<.13?1-Math.abs(this.mrug-.065)/.065:0;this.pow=this.bezwl?1:Math.max(c,this.usta>.6&&this.bol?.55:0);this.gniew+=((this.krzyk>0?1:0)-this.gniew)*Math.min(1,dt*14)}
  /* macierze kosci lancuchow z punktow symulacji */
  lancuch(){if(this.zam)return;for(const l of this.lan){const M=_m.multiplyMatrices(this.kosci[l.b].matrixWorld,this.inv[l.b]);for(let i=0;i<l.n;i++)l.C[i].copy(l.p0[i]).applyMatrix4(M);if(this.swieze){for(let i=0;i<l.n;i++){l.P[i].copy(l.C[i]);l.Q[i].copy(l.C[i])}}/* przesuniecie calej postaci od ostatniej klatki nie rozrywa wlosow */_v.subVectors(l.C[0],l.P[0]);l.P[0].copy(l.C[0]);
      for(let i=0;i<l.n-1;i++){const a=_a.subVectors(l.C[i+1],l.C[i]).normalize(),b=_b.subVectors(l.P[i+1],l.P[i]).normalize();_q.setFromUnitVectors(a,b);const W_=l.k[i].matrixWorld;W_.makeRotationFromQuaternion(_q);const e=W_.elements,m=M.elements;/* obrot * czesc liniowa M */for(let c=0;c<3;c++){const x=m[c*4],y=m[c*4+1],z=m[c*4+2];LB[c*3]=e[0]*x+e[4]*y+e[8]*z;LB[c*3+1]=e[1]*x+e[5]*y+e[9]*z;LB[c*3+2]=e[2]*x+e[6]*y+e[10]*z}for(let c=0;c<3;c++){e[c*4]=LB[c*3];e[c*4+1]=LB[c*3+1];e[c*4+2]=LB[c*3+2];e[c*4+3]=0}e[12]=l.P[i].x;e[13]=l.P[i].y;e[14]=l.P[i].z;e[15]=1}}}
  /* fizyka wlosow i plaszcza: liczona po ustawieniu kosci */
  wlosy(dt,t){this.mimika(dt);if(!this.wid||!this.lan.length)return;const N=Math.min(4,Math.ceil(dt*60-.01)),h=N?dt/N:0;if(!h)return;const K={};for(const k in KAPS)K[k]=KAPS[k].map(([a,b,r,dy,dz])=>[this.kosc(a,V3(),0,dy,dz),this.kosc(b,V3(),0,dy,dz),r]);
    for(let q=0;q<N;q++)for(const l of this.lan){const P=l.P,Q=l.Q,C=l.C,kd=Math.exp(-h*(l.t==='p'?2.2:2.8)),st=1-Math.pow(1-l.s,h*60);
      if(P[1].distanceToSquared(C[1])>1){for(let i=0;i<l.n;i++){P[i].copy(C[i]);Q[i].copy(C[i])}continue}
      for(let i=1;i<l.n;i++){const p=P[i],o=Q[i];_v.subVectors(p,o).multiplyScalar(kd);const d=_v.length();if(d>.09)_v.multiplyScalar(.09/d);o.copy(p);p.add(_v);p.y-=9.8*h*h*.9;p.x+=Math.sin(t*1.9+i*.7+l.p0[0].x*3)*.35*h*h;p.lerp(C[i],st*(1-.55*(i-1)/(l.n-1)))}
      for(let c=0;c<3;c++){for(let i=1;i<l.n;i++){const a=P[i-1],b=P[i],d=_v.subVectors(b,a),e=l.L[i-1]/(d.length()||1e-4)-1;if(i===1)b.addScaledVector(d,e);else{b.addScaledVector(d,e*.62);a.addScaledVector(d,-e*.38)}}P[0].copy(C[0]);
        for(let i=1;i<l.n;i++){const p=P[i];for(const[a,b,r]of K[l.t]){_a.subVectors(b,a);const u=cl(_c.subVectors(p,a).dot(_a)/(_a.lengthSq()||1e-6));_c.copy(a).addScaledVector(_a,u);const d=p.distanceTo(_c),R_=r+l.r*.18;if(d<R_)p.sub(_c).multiplyScalar(R_/(d||.01)).add(_c)}if(p.y<.03)p.y=.03}}}
    this.lancuch();this.sk.update();this.swieze=0}}
const LB=new Float32Array(9),IKT={q:Array.from({length:8},()=>new T3.Quaternion),v:Array.from({length:10},()=>new T3.Vector3)};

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
function rysuj(cel=RT){const F=WID.filter(m=>m.wid);gl.autoClear=false;CIE.on.value=0;if(F.length&&cel===RT){cienie(F);CIE.on.value=1}gl.setRenderTarget(cel);gl.setClearColor(SW.mgla.value,1);gl.clear();gl.render(scT,kamera);if(lustro){for(const m of F)m.tryb(1);gl.render(scF,kamera)}gl.render(scP,kamera);if(PRZ.k.value>.01&&cel===RT)gl.render(scD,kO);for(const m of F)m.tryb(2);gl.render(scF,kamera);for(const m of F)m.tryb(0);if(cel===RT)for(const D of DUCHY){const m=D.m;if(!m.wid)continue;const q=m.a,p=m.root.position,x=p.x,y=p.y,z=p.z,sx=m.root.scale.x>0?1:-1,ry=m.root.rotation.y,of=m.of;for(const o of F)if(o!==m)o.root.visible=false;m.a=D.a;m.of=D.of;const aj=m.adj;m.adj=false;m.zam=1;m.poloz(D.x,D.y,D.z,D.zw,D.obr);m.duch(1,D.c,D.k);gl.render(scF,kamera);m.duch(0);m.a=q;m.of=of;m.adj=aj;m.poloz(x,y,z,sx,ry);m.zam=0;m.lancuch();m.sk.update();for(const o of F)o.root.visible=true}
  gl.render(scF,kamera);gl.render(scX,kamera);if(cel===RT){const w=RB1.width,h=RB1.height;gl.setRenderTarget(RB2);BL.map.value=RT.texture;BL.prog.value=1;BL.k.value.set(1/w,0);gl.render(scB,kO);gl.setRenderTarget(RB1);BL.map.value=RB2.texture;BL.prog.value=0;BL.k.value.set(0,1/h);gl.render(scB,kO);gl.setRenderTarget(RB2);BL.map.value=RB1.texture;BL.k.value.set(2.4/w,0);gl.render(scB,kO);gl.setRenderTarget(RB1);BL.map.value=RB2.texture;BL.k.value.set(0,2.4/h);gl.render(scB,kO);gl.setRenderTarget(null);gl.render(scO,kO)}}
/* bez zarzadzania kolorem: swiatlo liczone wprost na barwach ekranu */
function start3d(){gl=new T3.WebGLRenderer({canvas:$('gra'),antialias:false,powerPreference:'high-performance'});gl.outputColorSpace=T3.LinearSRGBColorSpace;rozmiar()}
