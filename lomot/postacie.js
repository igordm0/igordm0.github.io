/* Łomot: postacie. Bryły, twarze rysowane na canvasie, włosy z kosmyków i tkaniny z prostą fizyką. */
const T3=window.THREE,PI=Math.PI,TAU=PI*2;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z);

/* p pięści, q nogi, v tempo, hp życie, sz skala, ele żywioł, a kolor aury */
const KTO=[
 {id:'ren',n:'Ren',o:'Piorun w płaszczu. Zanim usłyszysz grzmot, już leżysz.',ele:'piorun',a:'#3fe0ff',a2:'#d8fbff',p:1.05,q:1,v:1.08,hp:1,sz:1,sup:'Sto gromów'},
 {id:'hana',n:'Hana',o:'Ogień w nogach. Kopie tak szybko, że dymi podeszwa.',ele:'ogień',a:'#ff7a1f',a2:'#ffe08a',p:.9,q:1.2,v:1.2,hp:.92,sz:.95,sup:'Taniec płomieni'},
 {id:'kuro',n:'Kuro',o:'Cień z szalikiem. Najpierw znika, potem Ty.',ele:'cień',a:'#b45cff',a2:'#f0d8ff',p:1,q:1.08,v:1.14,hp:.95,sz:.99,sup:'Tysiąc cięć nocy'},
 {id:'tetsu',n:'Tetsu',o:'Oni z gór. Jeden cios, jedna dziura w dachu.',ele:'ziemia',a:'#ffb42e',a2:'#fff0b8',p:1.25,q:1.1,v:.88,hp:1.14,sz:1.13,sup:'Pięść góry'}];

/* ================= materiały ================= */
const LIGHT={sun:{value:V3(.5,.72,.62).normalize()},rim:{value:V3(-.65,.35,-.7).normalize()}};
const VS=`varying vec3 N;varying vec3 P;varying vec2 U;void main(){U=uv;vec4 m=modelViewMatrix*vec4(position,1.);P=-m.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*m;}`;
const FS=`uniform vec3 c;uniform vec3 sh;uniform vec3 rimC;uniform vec3 fc;uniform vec3 sun;uniform vec3 rim;uniform float flash;uniform float ink;uniform float spec;uniform float glow;varying vec3 N;varying vec3 P;varying vec2 U;
#ifdef MAP
uniform sampler2D map;uniform vec4 cell;
#endif
void main(){vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(P),l=normalize((viewMatrix*vec4(sun,0.)).xyz),q=normalize((viewMatrix*vec4(rim,0.)).xyz);vec3 a=c,b=sh;
#ifdef MAP
vec4 t=texture2D(map,U*cell.xy+cell.zw);a=t.rgb;b=t.rgb*vec3(.60,.47,.66);
#endif
float d=dot(n,l),k=smoothstep(.10,.15,d);vec3 o=mix(b,a,k);o+=a*.16*smoothstep(.84,.88,d);float h=max(dot(n,normalize(l+v)),0.);o=mix(o,vec3(1.),spec*smoothstep(.955,.97,h)*.8);
float f=1.-max(dot(n,v),0.);o+=rimC*smoothstep(.56,.64,f)*smoothstep(-.05,.25,dot(n,q))*.85;o+=a*glow;o=mix(o,fc,flash);
float w=smoothstep(.60,.66,f)*step(0.,dot(n,q)+.35);o=mix(o,vec3(w),ink);gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;
const OVS=`uniform float w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);m.xyz+=normalize(normalMatrix*normal)*w*clamp(-m.z*.19,.55,1.7);gl_Position=projectionMatrix*m;}`;
const shade=c=>{const k=new T3.Color(c),h={};k.getHSL(h);return new T3.Color().setHSL((h.h+(h.h>.1&&h.h<.62?.035:h.h>=.62?-.01:.965))%1,cl(h.s*1.02+(h.s>.05?.06:.12),0,1),h.l*(h.l>.8?.70:.56))};
function kit(k){ // wspólne uniformy jednej postaci, żeby błysk i kadr uderzenia działały na całość
  const u={rimC:{value:new T3.Color(k.a).lerp(new T3.Color('#ff9a66'),.45)},fc:{value:new T3.Color('#ffffff')},flash:{value:0},ink:{value:0},sun:LIGHT.sun,rim:LIGHT.rim},ol={w:{value:.0125},lc:{value:new T3.Color('#170b26')}},bag={};
  const outline=new T3.ShaderMaterial({side:T3.BackSide,uniforms:ol,vertexShader:OVS,fragmentShader:`uniform vec3 lc;void main(){gl_FragColor=vec4(lc,1.);
#include <colorspace_fragment>
}`});
  const mat=(c,o={})=>{const key=c+JSON.stringify([o.spec,o.glow,!!o.map,o.two]);if(!o.map&&bag[key])return bag[key];const m=new T3.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:o.two?T3.DoubleSide:T3.FrontSide,defines:o.map?{MAP:1}:{},uniforms:{...u,c:{value:new T3.Color(c)},sh:{value:shade(c)},spec:{value:o.spec||0},glow:{value:o.glow||0},map:{value:o.map||null},cell:{value:o.cell||new T3.Vector4(1,1,0,0)}}});if(!o.map)bag[key]=m;return m};
  return{u,ol,outline,mat};
}

/* ================= geometria ================= */
const cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function loft(rings,{seg=18,sub=3,box=1,open=0,cap=1}={}){ // pierścień: [y,rx,rz,x,z]
  const L=[],g=(i,k)=>rings[cl(i,0,rings.length-1)][k]||0;
  for(let i=0;i<rings.length-1;i++)for(let s=0;s<sub;s++)L.push([0,1,2,3,4].map(k=>cat(g(i-1,k),g(i,k),g(i+1,k),g(i+2,k),s/sub)));L.push([0,1,2,3,4].map(k=>g(rings.length-1,k)));
  if(cap){const a=L[0],b=L[L.length-1],s=Math.sign(b[0]-a[0]),e=(r,q)=>[[.55,.82],[.9,.42],[1,.02]].map(([h,w])=>[r[0]+q*Math.min(r[1],r[2])*h*.55,r[1]*w,r[2]*w,r[3],r[4]]);L.unshift(...e(a,-s).reverse());L.push(...e(b,s))}
  const n=seg+1,pos=[],uv=[],ix=[],p=(v)=>Math.sign(v)*Math.abs(v)**box;
  L.forEach((r,i)=>{for(let j=0;j<n;j++){const a=(open+(1-2*open)*(j/seg))*TAU-PI;pos.push(r[3]+p(Math.cos(a))*r[1],r[0],r[4]+p(Math.sin(a))*r[2]);uv.push(j/seg,(r[0]-rings[0][0])/((rings[rings.length-1][0]-rings[0][0])||1))}if(i)for(let j=0;j<seg;j++){const A=(i-1)*n+j,B=i*n+j;ix.push(...(L[L.length-1][0]>L[0][0]?[A,B,A+1,B,B+1,A+1]:[A,A+1,B,B,A+1,B+1]))}});
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
  if(!open){const N=G.attributes.normal;for(let i=0;i<L.length;i++){const a=i*n,b=a+seg,v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}
  return G}
const ball=(x,y,z,rx,ry,rz,w=16,h=12)=>{const g=new T3.SphereGeometry(1,w,h);g.scale(rx,ry,rz);g.translate(x,y,z);return g};
const turn=(g,x=0,y=0,z=0)=>{if(x)g.rotateX(x);if(y)g.rotateY(y);if(z)g.rotateZ(z);return g},move=(g,x,y,z)=>{g.translate(x,y,z);return g};
function merge(list){let n=0,m=0;for(const g of list){n+=g.attributes.position.count;m+=g.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint32Array(m);let a=0,b=0;for(const g of list){P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);if(g.attributes.uv)U.set(g.attributes.uv.array,a*2);for(let i=0;i<g.index.count;i++)I[b+i]=g.index.array[i]+a;a+=g.attributes.position.count;b+=g.index.count}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('normal',new T3.BufferAttribute(N,3));G.setAttribute('uv',new T3.BufferAttribute(U,2));G.setIndex(new T3.BufferAttribute(I,1));return G}
function spike(p,d,len,w,bend=[0,-.25,0],flat=.5,n=8){ // jeden kosmyk włosów
  const S=8,o=V3(...p),D=V3(...d).normalize(),B=V3(...bend),out=V3(p[0]+.02,p[1]*.6,p[2]).normalize(),pos=[],ix=[],q=V3(),t0=V3(),s=V3(),u=V3();
  for(let i=0;i<=n;i++){const t=i/n;q.copy(o).addScaledVector(D,len*t).addScaledVector(B,len*t*t);t0.copy(D).addScaledVector(B,2*t).normalize();s.crossVectors(t0,out).normalize();if(!s.lengthSq())s.set(0,0,1);u.crossVectors(s,t0);const r=w*(t<.25?lerp(.8,1,t*4):Math.pow(1-(t-.25)/.75,.78))+.0008;for(let j=0;j<S;j++){const a=j/S*TAU,c=Math.cos(a)*r,e=Math.sin(a)*r*flat;pos.push(q.x+s.x*c+u.x*e,q.y+s.y*c+u.y*e,q.z+s.z*c+u.z*e)}if(i)for(let j=0;j<S;j++){const A=(i-1)*S+j,A2=(i-1)*S+(j+1)%S;ix.push(A,A+S,A2,A2,A+S,A2+S)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g}

/* ================= twarz ================= */
function faceTex(f){
  const C=document.createElement('canvas');C.width=C.height=1024;const g=C.getContext('2d');
  const eye=(s,ex)=>{g.save();g.translate(256+s*f.ez,262);g.scale(s*f.es,f.es);const lash=f.lash;
    if(ex==='hurt'){g.strokeStyle=lash;g.lineWidth=11;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(40,-20);g.lineTo(-24,2);g.lineTo(38,22);g.stroke()}
    else if(ex==='blink'){g.strokeStyle=lash;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(-44,8);g.quadraticCurveTo(0,26,50,2);g.stroke()}
    else{const op=ex==='shout'?.86:1,path=()=>{g.beginPath();g.moveTo(-46,9);g.quadraticCurveTo(-22,-40*op*f.open,18,-34*op*f.open);g.quadraticCurveTo(44,-28*op*f.open,52,-9);g.quadraticCurveTo(40,27*f.open,6,29*f.open);g.quadraticCurveTo(-30,27*f.open,-46,9)};
      path();g.fillStyle=f.sclera||'#fffafc';g.fill();g.save();path();g.clip();g.fillStyle='#8f7bb055';g.fillRect(-60,-60,130,34);
      const G=g.createLinearGradient(0,-34,0,30);G.addColorStop(0,f.iris[0]);G.addColorStop(.5,f.iris[1]);G.addColorStop(1,f.iris[2]);g.fillStyle=G;g.beginPath();g.ellipse(-2,-3,22,32*f.open,0,0,TAU);g.fill();g.strokeStyle=f.iris[0];g.lineWidth=4;g.stroke();
      g.fillStyle='#120a1c';g.beginPath();g.ellipse(-2,-4,f.slit?4.5:9.5,f.slit?22:15,0,0,TAU);g.fill();g.fillStyle='#ffffff';g.beginPath();g.ellipse(-10,-17,8,9.5,.3,0,TAU);g.fill();g.beginPath();g.ellipse(9,13,4.5,5.5,0,0,TAU);g.fill();g.restore();
      g.fillStyle=lash;g.beginPath();g.moveTo(-50,13);g.quadraticCurveTo(-24,-47*op*f.open,18,-43*op*f.open);g.quadraticCurveTo(50,-38*op*f.open,f.girl?72:62,f.girl?-30:-20);g.quadraticCurveTo(57,-12,51,-3);g.quadraticCurveTo(40,-24*op*f.open,17,-27*op*f.open);g.quadraticCurveTo(-18,-30*op*f.open,-50,13);g.fill();
      if(f.girl){g.beginPath();g.moveTo(44,-26);g.lineTo(78,-15);g.lineTo(52,-6);g.fill()}g.strokeStyle=lash;g.lineCap='round';g.lineWidth=4;g.beginPath();g.moveTo(46,7);g.quadraticCurveTo(36,28*f.open,14,33*f.open);g.stroke();g.globalAlpha=.4;g.lineWidth=3.5;g.beginPath();g.moveTo(-30,-42*f.open);g.quadraticCurveTo(12,-58*f.open,46,-40*f.open);g.stroke();g.globalAlpha=1}
    const up=ex==='hurt'?-16:0;g.fillStyle=f.brow;g.beginPath();g.moveTo(-52,-34+f.bb-up*.9);g.quadraticCurveTo(-6,-66+f.bb,62,-74+f.bb+up);g.quadraticCurveTo(0,-76-f.bt+f.bb,-54,-48-f.bt*.5+f.bb-up*.9);g.closePath();g.fill();g.restore()};
  ['calm','shout','hurt','blink'].forEach((ex,i)=>{g.save();g.translate((i%2)*512,(i>>1)*512);g.beginPath();g.rect(0,0,512,512);g.clip();g.fillStyle=f.skin;g.fillRect(0,0,512,512);
    let G=g.createLinearGradient(0,40,0,210);G.addColorStop(0,f.shade);G.addColorStop(.72,f.shade);G.addColorStop(1,f.shade+'00');g.fillStyle=G;g.globalAlpha=.75;g.fillRect(0,0,512,210);g.globalAlpha=1;
    if(f.paint)f.paint(g);if(f.blush){g.fillStyle=f.blush;for(const s of[-1,1]){g.beginPath();g.ellipse(256+s*122,326,34,15,0,0,TAU);g.fill()}}
    eye(-1,ex);eye(1,ex);g.fillStyle=f.shade;g.beginPath();g.moveTo(252,322);g.lineTo(270,344);g.lineTo(246,346);g.fill();g.strokeStyle='#4a1d2c';g.lineCap=g.lineJoin='round';
    if(ex==='calm'||ex==='blink'){g.lineWidth=6;g.beginPath();g.moveTo(228,388);g.quadraticCurveTo(256,392,288,380);g.stroke();g.lineWidth=4;g.strokeStyle=f.shade;g.beginPath();g.moveTo(246,408);g.lineTo(268,407);g.stroke()}
    else{const w=ex==='shout'?40:32,h=ex==='shout'?44:20;g.beginPath();g.moveTo(256-w,376);g.quadraticCurveTo(256,366,256+w,374);g.quadraticCurveTo(256+w*.7,376+h*1.5,256,378+h*1.5);g.quadraticCurveTo(256-w*.75,376+h*1.5,256-w,376);g.fillStyle='#6b1426';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(200,360,120,ex==='shout'?24:19);if(ex==='hurt')g.fillRect(200,394,120,30);else{g.fillStyle='#e0566a';g.beginPath();g.ellipse(256,436,26,16,0,0,TAU);g.fill()}g.restore();g.lineWidth=5;g.stroke();if(f.fang){g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*30,376);g.lineTo(256+s*22,402);g.lineTo(256+s*13,376);g.fill()}}}
    g.restore()});
  const t=new T3.CanvasTexture(C);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t}
const CELL={calm:[0,.5],shout:[.5,.5],hurt:[0,0],blink:[.5,0]};
function headGeo(j=1,big=1){const g=new T3.SphereGeometry(1,44,34),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let X=x*.122,Y=y*.152,Z=z*.107;if(y<.1){const t=(.1-y)/1.1;Z*=1-.60*Math.pow(t,1.75)*j;X*=1-.30*t*t;X+=.036*t*t*(x>-.2?1:.2)}if(x>.2){X-=.006*sm(.75,1,x)*(1-Math.abs(y));X+=.0135*Math.exp(-(((y+.36)**2)/.012+(z*z)/.012));X-=.005*Math.exp(-(((y+.05)**2)/.03+((Math.abs(z)-.42)**2)/.05))}
    p.setXYZ(i,X*big,Y*big,Z*big);if(x>-.05)u.setXY(i,.5-Z/.24,.5+Y/.32);else u.setXY(i,.02,.03)}g.computeVertexNormals();return g}

/* ================= tkanina: pasek punktów w świecie ================= */
class Tasma{
  constructor(sc,mat,out,o){Object.assign(this,{n:8,len:.5,w:()=>.05,th:.006,g:7,air:2.2,stiff:.0,wind:.5,rest:V3(0,-1,0),side:V3(0,0,1)},o);const S=this.S=8,n=this.n;this.p=[];this.q=[];for(let i=0;i<n;i++){this.p.push(V3());this.q.push(V3())}
    const g=this.geo=new T3.BufferGeometry(),ix=[];g.setAttribute('position',new T3.BufferAttribute(new Float32Array(n*S*3),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(n*S*3),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(n*S*2),2));
    for(let i=1;i<n;i++)for(let j=0;j<S;j++){const a=(i-1)*S+j,b=(i-1)*S+(j+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}for(let j=1;j<S-1;j++){ix.push(0,j+1,j);const e=(n-1)*S;ix.push(e,e+j,e+j+1)}g.setIndex(ix);this.m=new T3.Mesh(g,mat);this.m.frustumCulled=false;this.m.castShadow=true;this.o=new T3.Mesh(g,out);this.o.frustumCulled=false;this.grp=new T3.Group();this.grp.add(this.m,this.o);sc.add(this.grp);this.fresh=true;this.ph=R(9)}
  step(dt,t){const A=this.at,M=A.matrixWorld,a=Tasma.a.copy(this.off).applyMatrix4(M),q=Tasma.q.setFromMatrix3(Tasma.m.setFromMatrix4(M)),n=this.n,l=this.len/(n-1),r=Tasma.r.copy(this.rest).transformDirection(M),sd=Tasma.s.copy(this.side).transformDirection(M);
    if(this.fresh||a.distanceTo(this.p[0])>1.4){for(let i=0;i<n;i++){this.p[i].copy(a).addScaledVector(r,l*i);this.q[i].copy(this.p[i])}this.fresh=false}
    const k=Math.max(0,1-this.air*dt),v=Tasma.v;for(let i=1;i<n;i++){const p=this.p[i],o=this.q[i],u=i/n;v.subVectors(p,o).multiplyScalar(k);o.copy(p);p.add(v);p.y-=this.g*dt*dt;p.x+=Math.sin(t*3.1+i*.7+this.ph)*this.wind*u*dt*dt*3-this.wind*.8*dt*dt;p.z+=Math.cos(t*2.3+i*.9+this.ph)*this.wind*u*dt*dt*1.5;if(this.stiff){v.copy(a).addScaledVector(r,l*i).sub(p);p.addScaledVector(v,this.stiff*(1-u*.75)*Math.min(1,dt*60))}if(p.y<.03)p.y=.03}
    this.p[0].copy(a);for(let c=0;c<4;c++)for(let i=1;i<n;i++){const p=this.p[i-1],e=this.p[i];v.subVectors(e,p);const d=v.length()||1e-4;if(i===1||c===3)e.addScaledVector(v,l/d-1);else{const h=(l/d-1)*.5;e.addScaledVector(v,h);p.addScaledVector(v,i===1?0:-h)}}this.p[0].copy(a);
    const P=this.geo.attributes.position.array,N=this.geo.attributes.normal.array,T=Tasma.t,B=Tasma.b,W=Tasma.w,S=this.S,sz=Tasma.k.setFromMatrixScale(M).y,flip=M.determinant()<0?-1:1;
    for(let i=0;i<n;i++){T.subVectors(this.p[Math.min(n-1,i+1)],this.p[Math.max(0,i-1)]).normalize();B.crossVectors(T,sd).normalize();if(B.lengthSq()<.1)B.set(1,0,0);W.crossVectors(B,T);const w=this.w(i/(n-1))*sz,h=(typeof this.th==='function'?this.th(i/(n-1)):this.th)*sz;for(let j=0;j<S;j++){const e=j/S*TAU,c=Math.cos(e),s=Math.sin(e),x=(i*S+j)*3,p=this.p[i];P[x]=p.x+W.x*c*w+B.x*s*h;P[x+1]=p.y+W.y*c*w+B.y*s*h;P[x+2]=p.z+W.z*c*w+B.z*s*h;const a1=c/(w+.004)*h,b1=s;const L=Math.hypot(a1,b1)||1;N[x]=(W.x*a1+B.x*b1)/L;N[x+1]=(W.y*a1+B.y*b1)/L;N[x+2]=(W.z*a1+B.z*b1)/L}}
    this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true}
}
Object.assign(Tasma,{a:V3(),r:V3(),s:V3(),v:V3(),t:V3(),b:V3(),w:V3(),k:V3(),q:new T3.Quaternion(),m:new T3.Matrix3()});Tasma.q.setFromMatrix3=function(){return this};

/* ================= szkielet i wygląd ================= */
const L1=.46,L2=.455,FT=.082;
const LOOK={
 ren:{skin:'#ffdcc2',face:{ez:88,es:1.02,open:.92,bb:4,bt:3,lash:'#141a33',brow:'#1b2445',iris:['#0b4f8f','#18b7f0','#a8f6ff'],shade:'#e59f8d'},hair:'#222d58',hi:'#3fe0ff',top:'#24348a',trim:'#3fe0ff',in:'#f6f8ff',leg:'#eef1fb',boot:'#24348a',glove:'#1a2147'},
 hana:{skin:'#ffd8c0',face:{ez:90,es:1.12,open:1.12,bb:0,bt:-2,girl:1,lash:'#3a0f1e',brow:'#c4253c',iris:['#a84a00','#ffa51f','#fff0a0'],shade:'#e8957f',blush:'#ff7a6a40'},hair:'#f5324f',hi:'#ff9a4a',top:'#2c2136',trim:'#ff7a1f',in:'#fff4e8',leg:'#2c2136',boot:'#fff4ea',glove:'#ff7a1f'},
 kuro:{skin:'#f6dccf',face:{ez:88,es:1.0,open:.78,bb:8,bt:1,slit:1,lash:'#1b1230',brow:'#2c2050',iris:['#5a12a8','#b45cff','#f3dcff'],shade:'#cf98a4'},hair:'#35275f',hi:'#7a4fd0',top:'#4a3a86',trim:'#b45cff',in:'#d8d2ee',leg:'#2b2148',boot:'#d8d2ee',glove:'#d8d2ee'},
 tetsu:{skin:'#e88466',face:{ez:88,es:.94,open:.76,bb:12,bt:9,slit:1,fang:1,sclera:'#fff3c8',lash:'#3a0f12',brow:'#fff1dc',iris:['#8f2a00','#ffb42e','#fff3a8'],shade:'#b84f45',paint:g=>{g.fillStyle='#7c1d2c';for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*70,300);g.lineTo(256+s*170,332);g.lineTo(256+s*92,322);g.fill();g.beginPath();g.moveTo(256+s*82,334);g.lineTo(256+s*156,372);g.lineTo(256+s*100,356);g.fill()}g.beginPath();g.moveTo(238,120);g.lineTo(256,214);g.lineTo(274,120);g.fill()}},hair:'#fff4e4',hi:'#ffd98a',top:'#e88466',trim:'#ffb42e',in:'#fff4e4',leg:'#322752',boot:'#fff4e4',glove:'#322752'}};
function chestTex(k,l){const C=document.createElement('canvas');C.width=C.height=512;const g=C.getContext('2d'),X=a=>256+a*512; // środek = przód
  const tri=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};g.fillStyle=l.top;g.fillRect(0,0,512,512);
  if(k.id==='ren'){tri(l.in,[212,0],[300,0],[300,512],[212,512]);tri('#c5cdea',[250,140],[262,140],[262,512],[250,512]);for(const s of[-1,1]){tri(l.trim,[256+s*42,0],[256+s*54,0],[256+s*54,512],[256+s*42,512]);tri(l.trim,[256+s*96,250],[256+s*140,232],[256+s*140,248],[256+s*96,266])}tri(l.trim,[0,60],[80,60],[80,76],[0,76]);tri(l.trim,[432,60],[512,60],[512,76],[432,76])}
  if(k.id==='hana'){tri(l.in,[222,0],[290,0],[276,512],[236,512]);for(const s of[-1,1])tri(l.trim,[256+s*32,0],[256+s*48,0],[256+s*34,512],[256+s*18,512]);tri(l.trim,[0,440],[512,440],[512,512],[0,512]);g.fillStyle=l.trim;g.beginPath();g.moveTo(0,150);g.quadraticCurveTo(40,260,0,330);g.fill();g.beginPath();g.moveTo(512,150);g.quadraticCurveTo(472,260,512,330);g.fill()}
  if(k.id==='kuro'){tri(l.trim,[190,0],[206,0],[330,512],[314,512]);tri('#3a2c6c',[206,0],[512,0],[512,512],[330,512]);tri(l.in,[120,300],[180,300],[180,312],[120,312])}
  if(k.id==='tetsu'){const s1='#b9553f',s2='#7c1d2c';g.fillStyle=l.skin;g.fillRect(0,0,512,512);g.strokeStyle=s1;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(256,120);g.lineTo(256,500);g.stroke();for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*6,268);g.quadraticCurveTo(256+s*60,310,256+s*108,230);g.stroke();g.lineWidth=6;for(const y of[330,395,460]){g.beginPath();g.moveTo(256+s*12,y);g.lineTo(256+s*48,y-6);g.stroke()}g.lineWidth=11;g.fillStyle=s2;g.beginPath();g.moveTo(256+s*150,40);g.quadraticCurveTo(256+s*70,130,256+s*96,250);g.quadraticCurveTo(256+s*112,160,256+s*176,120);g.fill()}}
  const t=new T3.CanvasTexture(C);t.colorSpace=T3.SRGBColorSpace;t.wrapS=T3.RepeatWrapping;return t}

function rig(k,scene){
  const l=LOOK[k.id],K=kit(k),{mat,outline}=K,girl=k.id==='hana',oni=k.id==='tetsu',ren=k.id==='ren',kuro=k.id==='kuro',B=oni?1.26:girl?.86:1;
  const root=new T3.Group(),body=new T3.Group(),cloth=[];root.add(body);body.rotation.order='ZYX';
  const J=(p,x,y,z,o)=>{const g=new T3.Group();g.position.set(x,y,z);if(o)g.rotation.order=o;p.add(g);return g};
  const P=(p,g,c,o={})=>{const m=new T3.Mesh(g,typeof c==='string'?mat(c,o):c);m.castShadow=true;p.add(m);if(!o.bare){const e=new T3.Mesh(g,outline);e.userData.line=1;m.add(e)}return m};
  const band=(y,r,z,h,t=.012)=>loft([[y-h/2,r,z],[y-h/2+.002,r+t,z+t],[y+h/2-.002,r+t,z+t],[y+h/2,r,z]],{sub:1,cap:0,seg:22});
  /* tułów */
  const legC=l.leg,wide=kuro||oni;
  P(body,loft([[-.12,.075,.09],[-.05,.108,.142],[.03,.1,girl?.136:.128*B],[.09,.088,.108*B]]),legC);
  const s=J(body,0,.07,0,'ZYX');P(s,loft([[-.04,.086*B,.106*B],[.05,.08*B,(girl?.088:.104)*B],[.13,.09*B,(girl?.1:.12)*B],[.2,.1*B,.13*B]]),oni||girl?l.skin:ren?l.in:l.top);
  if(girl){P(s,merge([loft([[.0,.004,.004],[.12,.004,.004]],{seg:6,sub:1})]),'#e39a80',{bare:1}).position.x=.083}
  P(s,band(-.015,.09*B,.112*B,.05),oni?'#fff1dc':ren?'#161c3d':girl?l.trim:l.in);if(ren||kuro)P(s,move(new T3.BoxGeometry(.022,.044,.05).toNonIndexed&&ball(0,0,0,.014,.026,.03,12,8),.108,-.015,0),l.trim,{glow:.35});
  const c=J(s,0,.25,0),cg=loft(girl?[[-.09,.09,.108],[-.02,.112,.128],[.06,.122,.142],[.13,.1,.146],[.18,.074,.11],[.21,.05,.062]]:[[-.09,.098*B,.13*B],[-.01,.115*B,.152*B],[.08,.128*B,.178*B],[.15,.112*B,.182*B],[.2,.078*B,.13*B],[.232,.052*B,.066*B]],{seg:26});P(c,cg,mat('#fff',{map:chestTex(k,l)}));
  if(oni){P(c,merge([ball(.085,.1,.075,.05,.058,.082),ball(.085,.1,-.075,.05,.058,.082)]),l.skin,{bare:1});const be=[];for(let i=0;i<14;i++){const a=i/14*TAU;be.push(ball(.02+Math.cos(a)*.142,.185-Math.max(0,Math.cos(a))*.075,Math.sin(a)*.14,.027,.027,.027,12,10))}P(c,merge(be),l.trim,{spec:1})}
  const n=J(c,0,.235,0,'ZYX');P(n,loft([[-.05,.046*B,.05*B],[.09,.042*B,.044*B]],{sub:1}),l.skin);
  const col=(h,r,a,cc,o={})=>P(c,loft([[.17,r*.98,r*1.18],[.17+h*.55,r*1.02,r*1.12,-.006],[.17+h,r*1.16,r*1.22,-.012]],{open:a,cap:0,seg:22}),mat(cc,{two:1}),o);
  if(ren){col(.13,.076,.13,l.top);col(.022,.084,.12,l.trim)}if(girl)col(.07,.07,.12,l.trim);if(kuro){P(c,merge([turn(new T3.TorusGeometry(.078,.036,12,26),PI/2,0,.14)].map(g=>move(g,.004,.215,0))),l.trim);P(c,merge([turn(new T3.TorusGeometry(.07,.03,12,26),PI/2,0,-.1)].map(g=>move(g,.004,.255,0))),l.trim)}
  /* głowa */
  const h=J(n,.012,.185,0),ft=faceTex({...l.face,skin:l.skin}),fm=mat('#fff',{map:ft,cell:new T3.Vector4(.5,.5,0,.5)}),big=oni?1.04:1.08;P(h,headGeo(girl?1.06:oni?.72:.95,big),fm);
  P(h,merge([-1,1].map(z=>ball(-.012,-.012,z*.112*big,.018,.034,.012,10,8))),l.skin);
  const hair=[],hi=[],S=(...a)=>hair.push(spike(...a)),H=(...a)=>hi.push(spike(...a));
  {const g=new T3.SphereGeometry(1,34,26),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=sm(.1,.34,x)*(1-sm(.42,.62,y))+(y<-.5&&x>-.2?.6:0);const q=1-f*.24;p.setXYZ(i,(x*.137-.012)*q*big,(y*.166+.014)*q*big,z*.122*q*big)}g.computeVertexNormals();hair.push(g)}
  if(ren){for(const[z,L,w,b]of[[-.07,.15,.032,.25],[-.035,.17,.034,.2],[.005,.2,.036,.12],[.045,.165,.034,-.2],[.08,.15,.03,-.3]])S([.085,.13,z],[.72,.25,z*2+b*.4],L,w,[-.05,-1.0,b],.42);
    for(let i=0;i<9;i++){const a=i/8,z=lerp(-.09,.09,a);S([.03-.02*Math.sin(a*PI),.15,z],[.15,1,z*5],R(.17,.23),.042,[-.75,-.05,z*3],.55)}
    for(let i=0;i<9;i++){const a=i/8,z=lerp(-.105,.105,a);S([-.06,.12-.02*(i%2),z],[-.75,.75,z*5],R(.19,.26),.045,[-.35,-.35,z*2],.55)}
    for(let i=0;i<8;i++){const a=i/7,z=lerp(-.1,.1,a);S([-.1,.02,z],[-1,.12,z*5],R(.15,.2),.042,[.05,-.55,0],.55)}for(let i=0;i<6;i++)S([-.08,-.08,lerp(-.08,.08,i/5)],[-.6,-.8,(i-2.5)*.12],.12,.034,[.2,-.2,0],.5);
    for(const s of[-1,1]){S([.045,.06,s*.112],[.25,-.9,s*.35],.16,.027,[.12,0,-s*.3],.4);S([-.01,.07,s*.118],[-.1,-.9,s*.4],.14,.03,[-.2,0,-s*.2],.4)}
    H([.07,.155,.03],[.5,.8,.3],.22,.03,[.1,-1.0,.5],.45);H([-.02,.165,-.03],[-.1,1,-.1],.25,.034,[-.8,-.1,0],.5);H([-.075,.12,.06],[-.8,.7,.5],.26,.034,[-.2,-.4,.2],.5);H([.05,.08,.108],[.3,-.8,.4],.17,.02,[.1,0,-.3],.4)}
  if(girl){for(const[z,L,w,b]of[[-.085,.17,.03,.05],[-.05,.15,.034,.25],[-.01,.14,.032,.3],[.035,.17,.036,.35],[.075,.19,.034,.2]])S([.08,.135,z],[.8,.1,z*2],L,w,[-.12,-.95,b],.4);for(const s of[-1,1]){S([.05,.09,s*.108],[.35,-.9,s*.35],.27,.03,[-.05,-.05,-s*.35],.42);S([.01,.08,s*.116],[.05,-1,s*.3],.21,.028,[-.15,0,-s*.2],.42)}for(let i=0;i<9;i++){const a=(i/8-.5)*2.6;S([-.02,.16*Math.cos(a)+.01,.13*Math.sin(a)],[-1,.45-Math.abs(a)*.12,-.5*Math.sin(a)],.16,.045,[0,.1,0],.4)}H([.075,.145,.055],[.75,.2,.3],.2,.026,[-.1,-.95,.3],.45);
    P(h,move(turn(new T3.TorusGeometry(.036,.016,10,18),0,PI/2,.5),-.15,.115,0),l.trim)}
  if(kuro){for(const[z,L,w,b]of[[-.08,.16,.03,.1],[-.04,.14,.034,.1],[.0,.17,.034,.4],[.035,.23,.036,.5],[.07,.25,.036,.25]])S([.082,.135,z],[.78,.12,z*2.4],L,w,[-.1,-.98,b*.6],.4);for(const s of[-1,1]){S([.05,.09,s*.108],[.3,-.95,s*.35],.34,.034,[-.05,0,-s*.4],.42);S([.0,.09,s*.118],[-.05,-1,s*.32],.36,.04,[-.12,0,-s*.25],.42)}for(let i=0;i<8;i++){const a=i/7,z=lerp(-.09,.09,a);S([-.04,.155,z],[-.6,.6,z*6],.15,.04,[-.5,-.7,0],.5)}H([.07,.15,.045],[.7,.2,.3],.3,.022,[-.1,-.95,.3],.45);H([-.03,.1,.118],[-.1,-1,.35],.36,.02,[-.1,0,-.2],.4)}
  if(oni){for(const[z,L]of[[-.07,.12],[-.03,.14],[.03,.14],[.07,.12]])S([.075,.14,z],[.5,.75,z*4],L,.034,[-.5,-.8,z*4],.5);for(let i=0;i<9;i++){const z=lerp(-.09,.09,i/8);S([-.02,.16,z],[-.25,1,z*6],R(.17,.23),.048,[-.8,-.35,z*2],.6)}for(let r=0;r<3;r++)for(let i=0;i<8;i++){const z=lerp(-.11,.11,i/7);S([-.08-.01*r,.1-.075*r,z],[-.95,.35-.35*r,z*6],R(.24,.33),.05,[-.1,-.6,z],.6)}for(const s of[-1,1]){S([.03,.02,s*.115],[-.1,-.9,s*.5],.24,.04,[-.3,0,0],.5);S([.05,-.03,s*.1],[.1,-1,s*.25],.17,.03,[.1,0,-s*.3],.5)}S([.085,-.135,0],[.4,-1,0],.13,.026,[-.4,0,0],.8);
    const ho=[],bd=[];for(const z of[-1,1]){ho.push(spike([.065,.12,z*.06],[.45,.75,z*.6],.185,.03,[-.35,.55,-z*.3],1,12));bd.push(move(turn(new T3.TorusGeometry(.029,.009,8,16),PI/2,0,-.5),.085,.155,z*.082))}P(h,merge(ho),'#5a2230',{spec:.6});P(h,merge(bd),l.trim,{glow:.3})}
  P(h,merge(hair.map(g=>g.attributes.uv?(g.deleteAttribute('uv'),g):g)),l.hair,{spec:.55});if(hi.length)P(h,merge(hi),l.hi,{glow:ren?.5:.1});
  /* ręce */
  const fist=(z,cc)=>{const a=[ball(0,-.03,0,.036,.04,.036,14,10)];for(let i=0;i<4;i++)a.push(ball(.006,-.058+Math.abs(i-1.3)*.004,(i-1.5)*.0195,.034,.018,.0125,10,8));a.push(turn(ball(0,0,0,.013,.027,.013,8,8),0,0,1.1));const t=a.pop();a.push(move(t,.034,-.034,-z*.018));const g=merge(a);g.scale(B*1.12,B*1.12,B*1.12);return g};
  const arm=z=>{const S0=J(c,0,.148,z*(girl?.142:.185*B),'ZXY'),sl=ren;P(S0,loft([[.03,.05*B,.05*B],[-.02,.064*B,.062*B],[-.1,.056*B,.054*B],[-.2,.047*B,.046*B],[-.285,.043*B,.042*B]]),sl?l.top:girl?l.top:l.skin);if(ren)P(S0,band(-.03,.062,.06,.02,.006),l.trim,{glow:.2});if(girl)P(S0,band(-.19,.044,.042,.025,.01),l.trim);if(oni)P(S0,band(-.17,.063,.061,.03,.004),'#7c1d2c',{bare:1});
    const E=J(S0,0,-.29,0);P(E,loft([[.02,.042*B,.042*B],[-.05,.05*B,.047*B],[-.13,.043*B,.04*B],[-.22,.033*B,.03*B]]),ren&&z>0?l.top:kuro||girl||ren?(ren?'#f3ead8':l.skin):l.skin);
    if(ren&&z<0)for(const y of[-.05,-.09,-.13,-.17])P(E,band(y,.048+y*.06,.045+y*.06,.012,.004),'#cfc3a8',{bare:1});if(ren&&z>0)P(E,band(-.18,.044,.041,.05,.01),l.trim,{glow:.25});if(kuro)P(E,loft([[-.03,.056,.053],[-.11,.054,.05],[-.21,.042,.038]],{cap:0}),l.in,{spec:.8});if(girl)P(E,loft([[-.12,.045,.042],[-.21,.05,.046]],{cap:0}),l.glove);if(oni)P(E,loft([[-.06,.066,.063],[-.21,.05,.047]],{cap:0}),l.glove);
    const F=J(E,0,-.235,0);P(F,fist(z),ren||oni?(ren?l.glove:l.skin):girl?l.glove:l.skin);return{S:S0,E,F}};
  /* nogi */
  const leg=z=>{const Hh=J(body,0,-.03,z*.088*(oni?1.12:1),'ZXY'),w=wide?1.24:1;P(Hh,loft([[.05,.07*w,.066*w],[-.05,.094*w*(girl?.98:1),.086*w],[-.2,.08*w,.076*w],[-.36,.062*w,.06*w],[-L1-.01,.053*w,.052*w]]),legC);if(girl)P(Hh,loft([[-.27,.082,.079],[-.29,.086,.083],[-.3,.082,.079]],{cap:0,sub:1}),l.trim);
    const Kn=J(Hh,0,-L1,0);if(wide)P(Kn,loft([[.03,.066,.064],[-.1,.1,.098,-.01],[-.24,.112,.108,-.012],[-.335,.09,.088,-.006],[-.36,.05,.05]],{cap:0}),legC);else P(Kn,loft([[.02,.052,.05],[-.08,.06,.056,-.012],[-.17,.057,.053,-.014],[-.3,.041,.039,-.004],[-L2+.02,.036,.034]]),ren?legC:l.boot);
    if(ren)P(Kn,loft([[-.17,.066,.062,-.012],[-.2,.066,.062,-.01],[-.33,.05,.048],[-L2+.01,.048,.046]],{cap:0}),l.boot),P(Kn,band(-.185,.068,.064,.022,.007),l.trim,{glow:.25});if(girl)P(Kn,band(.02,.058,.056,.03,.01),l.trim);if(wide)P(Kn,loft([[-.35,.05,.048],[-L2,.04,.038]],{cap:0}),l.in);
    const A=J(Kn,0,-L2,0),sh=turn(loft([[-.075,.034,.03,.03],[-.03,.05,.04,.012],[.04,.044,.044,.022],[.11,.032,.046,.036],[.165,.02,.034,.046]],{seg:16}),0,0,-PI/2);P(A,merge([sh]),l.boot);P(A,move(turn(loft([[-.085,.011,.034],[-.02,.012,.042],[.08,.012,.05],[.172,.01,.034]],{seg:14}),0,0,-PI/2),0,-.068,0),ren?'#ffffff':girl?l.trim:oni?'#6b4a34':'#1b1230');return{H:Hh,K:Kn,A}};
  const o={k,root,body,s,c,n,h,L:arm(-1),R:arm(1),l:leg(-1),r:leg(1),u:K.u,ol:K.ol,fm,cloth};
  /* tkaniny */
  const T=(at,off,cc,opt,mo={})=>cloth.push(new Tasma(scene,mat(cc,{two:0,...mo}),outline,{at,off:V3(...off),...opt}));
  if(ren){for(const[x,z,r]of[[-.085,-.06,[-.5,-1,-.08]],[-.085,.06,[-.5,-1,.08]],[-.01,-.128,[-.16,-1,-.3]],[-.01,.128,[-.16,-1,.3]]])T(s,[x,-.02,z],l.top,{n:9,len:.66,w:t=>lerp(.062,.098,t),th:.009,rest:V3(...r).normalize(),stiff:.045,g:6,wind:1.6,side:Math.abs(z)>.1?V3(1,0,z>0?.6:-.6).normalize():V3(0,0,1)})}
  if(girl){T(h,[-.17,.12,0],l.hair,{n:11,len:.72,w:t=>.075*Math.pow(Math.sin(cl(t*.93+.07,0,1)*PI),.62)+.004,th:t=>.05*Math.pow(Math.sin(cl(t*.93+.07,0,1)*PI),.62)+.003,rest:V3(-.9,.25,0).normalize(),stiff:.02,g:5.5,wind:2.2},{spec:.5});T(h,[-.17,.12,.02],l.hi,{n:9,len:.52,w:t=>.03*(1-t)+.004,th:t=>.03*(1-t)+.004,rest:V3(-.8,.3,.3).normalize(),stiff:.02,g:5.5,wind:2.6});for(const z of[-.05,.03])T(s,[-.085,-.015,z],l.trim,{n:9,len:.5,w:t=>lerp(.022,.04,t),th:.006,rest:V3(-.7,-.8,z*3).normalize(),stiff:.01,g:5,wind:3})}
  if(kuro){for(const[z,L]of[[-.035,1.0],[.04,.86]])T(c,[-.075,.22,z],l.trim,{n:13,len:L,w:t=>t>.94?.05:lerp(.045,.066,t),th:.009,rest:V3(-1,.05,z*2).normalize(),stiff:.008,g:3.6,wind:4.5,air:2.6});for(const z of[-.055,0,.055])T(h,[-.1,.0,z],l.hair,{n:9,len:.58,w:t=>.05*Math.pow(1-t,.55)+.003,th:t=>.03*(1-t)+.003,rest:V3(-.35,-1,z*2).normalize(),stiff:.02,g:7,wind:1.5},{spec:.4});for(const[z,x]of[[0,.09],[0,-.09]])T(s,[x,-.03,z],l.top,{n:7,len:.42,w:t=>lerp(.085,.1,t),th:.009,rest:V3(x*2.5,-1,0).normalize(),stiff:.05,g:7,wind:1})}
  if(oni){for(const[x,z]of[[.1,.075],[.1,-.07],[.0,.15]])T(s,[x,-.03,z],'#fffaf0',{n:6,len:.3,w:t=>.03,th:.005,rest:V3(.1,-1,z).normalize(),stiff:.02,g:7,wind:2});for(const z of[-.08,0,.08])T(h,[-.11,-.06,z],l.hair,{n:8,len:.52,w:t=>.07*Math.pow(1-t,.6)+.004,th:t=>.045*(1-t)+.004,rest:V3(-.6,-.9,z*2).normalize(),stiff:.03,g:6,wind:1.4},{spec:.3});T(s,[.095,-.03,0],l.leg,{n:7,len:.5,w:t=>.085,th:.009,rest:V3(.12,-1,0).normalize(),stiff:.05,g:7,wind:1})}
  o.show=v=>{root.visible=v;for(const q of cloth){q.grp.visible=v;if(v)q.fresh=true}};
  o.face=e=>{if(o.ex!==e){o.ex=e;fm.uniforms.cell.value.set(.5,.5,CELL[e][0],CELL[e][1])}};
  o.meshes=[];root.traverse(m=>{if(m.isMesh&&!m.userData.line)o.meshes.push(m)});
  root.scale.setScalar(k.sz);scene.add(root);return o}
