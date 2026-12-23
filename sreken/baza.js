/* Sreken: podstawy. Matematyka, płaskie cieniowanie jak w anime z telewizji, bryły i tkaniny. */
const T3=window.THREE,PI=Math.PI,TAU=PI*2,$=i=>document.getElementById(i);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* światło areny: wspólne dla wszystkich materiałów postaci */
const LI={sun:{value:V3(.45,.75,.6).normalize()},amb:{value:new T3.Color('#ffffff')},cie:{value:new T3.Color('#c9a5a0')},rimC:{value:new T3.Color('#ffffff')},rimK:{value:.22}};
const VS=`varying vec3 N;varying vec3 P;varying vec2 U;void main(){U=uv;vec4 m=modelViewMatrix*vec4(position,1.);P=-m.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*m;}`;
const FS=`uniform vec3 c,fc,sun,amb,cie,rimC;uniform float flash,ink,glow,rimK;varying vec3 N;varying vec3 P;varying vec2 U;
#ifdef MAP
uniform sampler2D map;uniform vec4 cell;
#endif
void main(){vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(P),l=normalize((viewMatrix*vec4(sun,0.)).xyz);vec3 a=c;
#ifdef MAP
a=texture2D(map,U*cell.xy+cell.zw).rgb;
#endif
vec3 b=a*cie;float d=dot(n,l),k=smoothstep(.02,.055,d-.06);vec3 o=mix(b,a,k)*amb;float f=1.-max(dot(n,v),0.);o+=rimC*rimK*smoothstep(.60,.66,f)*smoothstep(.1,.3,d+.35)*step(0.,n.y+.6);o+=a*glow;o=mix(o,fc,flash);
float w=smoothstep(.60,.66,f)*step(-.3,d);o=mix(o,vec3(w),ink);gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;
const OVS=`uniform float w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);m.xyz+=normalize(normalMatrix*normal)*w*clamp(-m.z*.17,.5,1.9);gl_Position=projectionMatrix*m;}`;
function kit(w=.0085){const u={fc:{value:new T3.Color('#ffffff')},flash:{value:0},ink:{value:0},sun:LI.sun,amb:LI.amb,cie:LI.cie,rimC:LI.rimC,rimK:LI.rimK},ol={w:{value:w},lc:{value:new T3.Color('#1b1214')}},bag={};
  const outline=new T3.ShaderMaterial({side:T3.BackSide,uniforms:ol,vertexShader:OVS,fragmentShader:`uniform vec3 lc;void main(){gl_FragColor=vec4(lc,1.);
#include <colorspace_fragment>
}`});
  const mat=(c,o={})=>{const key=c+(o.glow||0)+(o.two||0);if(!o.map&&bag[key])return bag[key];const m=new T3.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:o.two?T3.DoubleSide:T3.FrontSide,defines:o.map?{MAP:1}:{},uniforms:{...u,c:{value:new T3.Color(c)},glow:o.gu||{value:o.glow||0},map:{value:o.map||null},cell:{value:o.cell||new T3.Vector4(1,1,0,0)}}});if(!o.map&&!o.gu)bag[key]=m;return m};return{u,ol,outline,mat}}
const KANWA=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(...rep)}return t};

/* ================= geometria ================= */
const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function loft(rings,{seg=18,sub=3,open=0,cap=1,front=0}={}){ // pierścień [y,rx,rz,x,z]; open: rozcięcie z tyłu, a z front:1 z przodu
  const L=[],g=(i,k)=>rings[cl(i,0,rings.length-1)][k]||0;for(let i=0;i<rings.length-1;i++)for(let s=0;s<sub;s++)L.push([0,1,2,3,4].map(k=>cat(g(i-1,k),g(i,k),g(i+1,k),g(i+2,k),s/sub)));L.push([0,1,2,3,4].map(k=>g(rings.length-1,k)));
  if(cap){const a=L[0],b=L[L.length-1],s=Math.sign(b[0]-a[0]),e=(r,q)=>[[.55,.82],[.9,.42],[1,.02]].map(([h,w])=>[r[0]+q*Math.min(r[1],r[2])*h*.55,r[1]*w,r[2]*w,r[3],r[4]]);L.unshift(...e(a,-s).reverse());L.push(...e(b,s))}
  const n=seg+1,pos=[],uv=[],ix=[],up=L[L.length-1][0]>L[0][0];L.forEach((r,i)=>{for(let j=0;j<n;j++){const a=(open+(1-2*open)*(j/seg))*TAU-PI+(front?PI:0);pos.push(r[3]+Math.cos(a)*r[1],r[0],r[4]+Math.sin(a)*r[2]);uv.push(j/seg,(r[0]-rings[0][0])/((rings[rings.length-1][0]-rings[0][0])||1))}if(i)for(let j=0;j<seg;j++){const A=(i-1)*n+j,B=i*n+j;ix.push(...(up?[A,B,A+1,B,B+1,A+1]:[A,A+1,B,B,A+1,B+1]))}});
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
  if(!open){const N=G.attributes.normal;for(let i=0;i<L.length;i++){const a=i*n,b=a+seg,v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}return G}
const ball=(x,y,z,rx,ry,rz,w=16,h=12)=>{const g=new T3.SphereGeometry(1,w,h);g.scale(rx,ry,rz);g.translate(x,y,z);return g},turn=(g,x=0,y=0,z=0)=>{if(x)g.rotateX(x);if(y)g.rotateY(y);if(z)g.rotateZ(z);return g},move=(g,x,y,z)=>{g.translate(x,y,z);return g},torus=(r,t,a=10,b=22)=>new T3.TorusGeometry(r,t,a,b),kij=(a,b,h,s=12)=>new T3.CylinderGeometry(a,b,h,s);
function merge(list){let n=0,m=0;list=list.map(g=>{if(!g.index){const c=g.attributes.position.count;g.setIndex([...Array(c).keys()])}n+=g.attributes.position.count;m+=g.index.count;return g});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint32Array(m);let a=0,b=0;for(const g of list){P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.uv)U.set(g.attributes.uv.array,a*2);for(let i=0;i<g.index.count;i++)I[b+i]=g.index.array[i]+a;a+=g.attributes.position.count;b+=g.index.count}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('normal',new T3.BufferAttribute(N,3));G.setAttribute('uv',new T3.BufferAttribute(U,2));G.setIndex(new T3.BufferAttribute(I,1));return G}
function kosmyk(p,d,len,w,bend=[0,-.25,0],flat=.6,n=7){ // duży, prosty kosmyk: ostry trójkąt jak w mandze
  const S=6,o=V3(...p),D=V3(...d).normalize(),B=V3(...bend),out=V3(p[0]+.02,p[1]*.6,p[2]).normalize(),pos=[],ix=[],q=V3(),t0=V3(),s=V3(),u=V3();
  for(let i=0;i<=n;i++){const t=i/n;q.copy(o).addScaledVector(D,len*t).addScaledVector(B,len*t*t);t0.copy(D).addScaledVector(B,2*t).normalize();s.crossVectors(t0,out).normalize();if(!s.lengthSq())s.set(0,0,1);u.crossVectors(s,t0);const r=w*(t<.18?lerp(.86,1,t/.18):Math.pow(Math.max(0,1-(t-.18)/.82),.92))+.0006;for(let j=0;j<S;j++){const a=j/S*TAU,c=Math.cos(a)*r,e=Math.sin(a)*r*flat;pos.push(q.x+s.x*c+u.x*e,q.y+s.y*c+u.y*e,q.z+s.z*c+u.z*e)}if(i)for(let j=0;j<S;j++){const A=(i-1)*S+j,A2=(i-1)*S+(j+1)%S;ix.push(A,A+S,A2,A2,A+S,A2+S)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g}

/* ================= tkanina ================= */
class Tasma{
  constructor(sc,mat,out,o){Object.assign(this,{n:8,len:.5,w:()=>.05,th:.006,g:7,air:2.2,stiff:0,wind:.5,rest:V3(0,-1,0),side:V3(0,0,1)},o);const S=this.S=8,n=this.n;this.p=[];this.q=[];for(let i=0;i<n;i++){this.p.push(V3());this.q.push(V3())}
    const g=this.geo=new T3.BufferGeometry(),ix=[];for(const[k,c]of[['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T3.BufferAttribute(new Float32Array(n*S*c),c));for(let i=1;i<n;i++)for(let j=0;j<S;j++){const a=(i-1)*S+j,b=(i-1)*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}for(let j=1;j<S-1;j++){ix.push(0,j+1,j);const e=(n-1)*S;ix.push(e,e+j,e+j+1)}g.setIndex(ix);
    this.m=new T3.Mesh(g,mat);this.o=new T3.Mesh(g,out);this.m.frustumCulled=this.o.frustumCulled=false;this.m.castShadow=true;this.grp=new T3.Group();this.grp.add(this.m,this.o);sc.add(this.grp);this.fresh=true;this.ph=R(9)}
  step(dt,t){const A=this.at,M=A.matrixWorld,a=Tasma.a.copy(this.off).applyMatrix4(M),n=this.n,sz=Tasma.k.setFromMatrixScale(M).y,l=this.len*sz/(n-1),r=Tasma.r.copy(this.rest).transformDirection(M),sd=Tasma.s.copy(this.side).transformDirection(M);
    if(this.fresh||a.distanceTo(this.p[0])>1.4){for(let i=0;i<n;i++){this.p[i].copy(a).addScaledVector(r,l*i);this.q[i].copy(this.p[i])}this.fresh=false}
    const k=Math.max(0,1-this.air*dt)*(this.pd?Math.min(2.5,dt/this.pd):1),v=Tasma.v;this.pd=dt;for(let i=1;i<n;i++){const p=this.p[i],o=this.q[i],u=i/n;v.subVectors(p,o).multiplyScalar(k);o.copy(p);p.add(v);p.y-=this.g*dt*dt;p.x+=Math.sin(t*3.1+i*.7+this.ph)*this.wind*u*dt*dt*3-this.wind*.8*dt*dt*Tasma.wiatr;p.z+=Math.cos(t*2.3+i*.9+this.ph)*this.wind*u*dt*dt*1.5;if(this.stiff){v.copy(a).addScaledVector(r,l*i).sub(p);p.addScaledVector(v,this.stiff*(1-u*.75)*Math.min(1,dt*60))}if(p.y<.03)p.y=.03}
    for(let c=0;c<4;c++)for(let i=1;i<n;i++){this.p[0].copy(a);const p=this.p[i-1],e=this.p[i];v.subVectors(e,p);const d=v.length()||1e-4;if(i===1||c===3)e.addScaledVector(v,l/d-1);else{const h=(l/d-1)*.5;e.addScaledVector(v,h);p.addScaledVector(v,-h)}}this.p[0].copy(a);
    const P=this.geo.attributes.position.array,N=this.geo.attributes.normal.array,T=Tasma.t,B=Tasma.b,W=Tasma.w,S=this.S;
    for(let i=0;i<n;i++){T.subVectors(this.p[Math.min(n-1,i+1)],this.p[Math.max(0,i-1)]).normalize();B.crossVectors(T,sd).normalize();if(B.lengthSq()<.1)B.set(1,0,0);W.crossVectors(B,T);const w=this.w(i/(n-1))*sz,h=(typeof this.th==='function'?this.th(i/(n-1)):this.th)*sz;for(let j=0;j<S;j++){const e=j/S*TAU,c=Math.cos(e),s=Math.sin(e),x=(i*S+j)*3,p=this.p[i];P[x]=p.x+W.x*c*w+B.x*s*h;P[x+1]=p.y+W.y*c*w+B.y*s*h;P[x+2]=p.z+W.z*c*w+B.z*s*h;const a1=c/(w+.004)*h,L=Math.hypot(a1,s)||1;N[x]=(W.x*a1+B.x*s)/L;N[x+1]=(W.y*a1+B.y*s)/L;N[x+2]=(W.z*a1+B.z*s)/L}}
    this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true}
}
Object.assign(Tasma,{a:V3(),r:V3(),s:V3(),v:V3(),t:V3(),b:V3(),w:V3(),k:V3(),wiatr:1});
