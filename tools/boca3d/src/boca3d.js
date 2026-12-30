/* BOCA 3D · Vincular Business. Dientes y encías: BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (adaptados).
   Muelas de juicio, implante y hueso: hechos por nosotros. Es un modelo general para explicar: no es la boca del paciente ni sirve para diagnosticar. */
import * as T from 'three';
import {IDX,BIN} from './datos.js';
import * as SC from './escaneo.js';
const COL={c:0xb50d14,r:0x1d4fd8,i:0xf59e0b,h:0x16a34a},CARAS=['O','V','L','M','D'];
const ALTO={1:[0,10.2,8.8,9.8,8.4,8,7.4,7,6.6],0:[0,8.6,9,10.4,8.6,8.2,7.6,7.2,6.8]};
const lerp=(a,b,t)=>a+(b-a)*t,sat=x=>Math.max(0,Math.min(1,x)),suave=x=>{x=sat(x);return x*x*(3-2*x);},tramo=(t,a,b)=>suave((t-a)/(b-a));

/* ---------- geometría ---------- */
function leer(){const s=atob(BIN),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const G={};
 for(const k in IDX){const[o,nv,nt,lo,es]=IDX[k],q=new Uint16Array(u.buffer.slice(o,o+nv*8)),i=new Uint16Array(u.buffer.slice(o+nv*8,o+nv*8+nt*6)),p=new Float32Array(nv*4);for(let j=0;j<nv;j++){for(let c=0;c<3;c++)p[j*4+c]=q[j*4+c]*es[c]+lo[c];p[j*4+3]=q[j*4+3]/65535;}G[k]={p,i:Uint32Array.from(i)};}return G;}
/* una pasada de subdivisión de Loop: redondea el modelo sin agrandar el archivo */
function loop({p,i}){const nv=p.length/4,E=new Map(),ne=[],op=[];const ar=(a,b,c)=>{const k=a<b?a*65536+b:b*65536+a;let e=E.get(k);if(e===undefined){e=ne.length;E.set(k,e);ne.push([a,b]);op.push([]);}op[e].push(c);return e;};
 const T3=[];for(let t=0;t<i.length;t+=3){const a=i[t],b=i[t+1],c=i[t+2];T3.push([a,b,c,ar(a,b,c),ar(b,c,a),ar(c,a,b)]);}
 const o=new Float32Array((nv+ne.length)*4),V=Array.from({length:nv},()=>new Set()),B=Array.from({length:nv},()=>[]);
 ne.forEach(([a,b],e)=>{V[a].add(b);V[b].add(a);const w=op[e];for(let k=0;k<4;k++)o[(nv+e)*4+k]=w.length===2?.375*(p[a*4+k]+p[b*4+k])+.125*(p[w[0]*4+k]+p[w[1]*4+k]):.5*(p[a*4+k]+p[b*4+k]);if(w.length!==2){B[a].push(b);B[b].push(a);}});
 for(let v=0;v<nv;v++){if(B[v].length===2){for(let k=0;k<4;k++)o[v*4+k]=.75*p[v*4+k]+.125*(p[B[v][0]*4+k]+p[B[v][1]*4+k]);continue;}const n=V[v].size,b=n===3?3/16:3/(8*n);for(let k=0;k<4;k++){let s=0;V[v].forEach(q=>s+=p[q*4+k]);o[v*4+k]=(1-n*b)*p[v*4+k]+b*s;}}
 const x=[];for(const[a,b,c,d,e,f]of T3)x.push(a,nv+d,nv+f,b,nv+e,nv+d,c,nv+f,nv+e,nv+d,nv+e,nv+f);return{p:o,i:Uint32Array.from(x)};}
function espejo({p,i}){const q=p.slice(),x=i.slice();for(let j=0;j<q.length;j+=4)q[j]=-q[j];for(let j=0;j<x.length;j+=3){const t=x[j];x[j]=x[j+1];x[j+1]=t;}return{p:q,i:x};}
function geo({p:q,i}){const n=q.length/4,p=new Float32Array(n*3),a=new Float32Array(n);for(let j=0;j<n;j++){p[j*3]=q[j*4];p[j*3+1]=q[j*4+1];p[j*3+2]=q[j*4+2];a[j]=q[j*4+3];}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aS',new T.BufferAttribute(a,1));g.setIndex(new T.BufferAttribute(i,1));g.computeVertexNormals();g.computeBoundingBox();return g;}
/* centro de cada cara (oclusal, vestibular, lingual, mesial, distal) sobre la superficie de la corona */
function caras(p,sup,n,[ox,oz]){const tip=sup?-1:1;let y1=-1e9;for(let j=1;j<p.length;j+=3)y1=Math.max(y1,p[j]*tip);const al=ALTO[sup?1:0][n];let cx=0,cz=0,c=0;for(let j=0;j<p.length;j+=3)if(y1-p[j+1]*tip<al){cx+=p[j];cz+=p[j+2];c++;}cx/=c;cz/=c;
 const s=Math.sign(cx)||-1,mx=-s*Math.abs(oz),mz=Math.abs(ox);const D={V:[ox,oz],L:[-ox,-oz],M:[mx,mz],D:[-mx,-mz]},F={};
 for(const k in D){let b=-1e9,q=0;for(let j=0;j<p.length;j+=3){const h=y1-p[j+1]*tip;if(h<al*.25||h>al*.75)continue;const u=p[j]-cx,w=p[j+2]-cz,v=u*D[k][0]+w*D[k][1]-1.1*Math.abs(-u*D[k][1]+w*D[k][0])-.35*Math.abs(h-al*.48);if(v>b){b=v;q=j;}}F[k]=[p[q],p[q+1],p[q+2]];}
 let b=-1e9,q=0;for(let j=0;j<p.length;j+=3){const v=p[j+1]*tip*(n>3?.5:2)-Math.hypot(p[j]-cx,p[j+2]-cz);if(p[j+1]*tip>y1-al*.6&&v>b){b=v;q=j;}}F.O=[p[q],p[q+1],p[q+2]];return{F,borde:(y1-al)*tip,cx,cz,punta:y1*tip,al,fuera:[ox,oz]};}

/* ---------- materiales ---------- */
function matDiente(info,sup){const u={uC:{value:CARAS.map(k=>new T.Vector3(...info.F[k]))},uK:{value:CARAS.map(()=>new T.Vector4(0,0,0,0))},uB:{value:info.borde},uT:{value:sup?-1:1},uS:{value:0},uR:{value:1},uH:{value:new T.Vector4(0,0,0,0)}};
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.3,clearcoat:.55,clearcoatRoughness:.22,sheen:.15,envMapIntensity:.85});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;attribute float aS;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vS=aS;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying float vS;uniform float uR;uniform vec3 uC[5];uniform vec4 uK[5];uniform vec4 uH;uniform float uB,uT,uS;').replace('#include <color_fragment>',`#include <color_fragment>
  float h=(vP.y-uB)*uT;if(uR>.6&&h<-4.5)discard;vec3 esm=mix(vec3(.86,.79,.63),vec3(.93,.895,.81),smoothstep(0.,6.,h));vec3 col=mix(vec3(.74,.6,.38),esm,smoothstep(-.8,.5,h));
  col=mix(col,vec3(1.,.78,.22),uS*.38);float ond=.35*sin(vP.x*2.3+vP.y*1.7)+.3*sin(vP.z*2.9-vP.y*2.1);
  for(int k=0;k<5;k++){if(uK[k].w>0.){float d=distance(vP,uC[k])+ond*.5;col=mix(col,uK[k].rgb,smoothstep(uK[k].w,uK[k].w-.5,d)*.92);}}
  col=mix(col,uH.rgb,uH.a);col*=mix(vec3(.5,.36,.31),vec3(1.),smoothstep(.12,.8,vS));diffuseColor.rgb*=col;`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.07,.045,0.)*uS;');};
 m.customProgramCacheKey=()=>'vbdiente';return m;}
const metal=(c,r=.32)=>new T.MeshStandardMaterial({color:c,metalness:.92,roughness:r,side:T.DoubleSide,envMapIntensity:1.25});
/* corte: lo que se ve por dentro queda de color liso, como un corte real */
function conCorte(m,col,hueso){m.side=T.DoubleSide;m.onBeforeCompile=s=>{s.uniforms.uIn={value:new T.Color(col)};if(hueso)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCorte;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCorte=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uIn;'+(hueso?'varying vec3 vCorte;float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}':'')).replace('#include <opaque_fragment>','if(!gl_FrontFacing&&NUM_CLIPPING_PLANES>0){outgoingLight=uIn;'+(hueso?'vec3 cc=cameraPosition;vec2 q=(cc+(vCorte-cc)*(cc.z/(cc.z-vCorte.z))).xy*2.2;float n=rui(q)*.6+rui(q*2.3+7.)*.4;outgoingLight*=mix(.72,1.05,smoothstep(.3,.56,n));':'')+'}\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'corte'+col+(hueso?'h':'');return m;}

function entorno(r){const s=new T.Scene();s.background=new T.Color(0x9aa7b4);const caja=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
 caja(9,5,0,9,3,5.5);caja(4,8,-10,2,4,2.6);caja(4,8,10,2,4,2.2);caja(12,3,0,-2,11,1.3);caja(20,20,0,-10,0,.42);const p=new T.PMREMGenerator(r),t=p.fromScene(s,.03).texture;p.dispose();return t;}

/* ---------- implante (cerámica y titanio genéricos). Eje Y, hombro en 0, hacia abajo entra en el hueso ---------- */
const RI=y=>y>-1.4?2.05:lerp(2.05,1.15,Math.pow((-1.4-y)/9.6,1.25));/* radio del cuerpo */
function rosca(){const N=64,v=[],x=[],P=.86,y0=-1.5,y1=-10.9,paso=(y0-y1)/P,S=[[0,-.36],[.02,-.2],[.42,-.035],[.42,.035],[.02,.2],[0,.36]],K=Math.round(paso*N);
 for(let j=0;j<=K;j++){const a=j/N*Math.PI*2,y=y0-j/N*P,f=Math.min(1,j/N*1.2,(K-j)/N*1.2);S.forEach(([r,d])=>{const R=RI(y+d*P)-.03+r*f;v.push(Math.cos(a)*R,y+d*P*.98,Math.sin(a)*R);});}
 for(let j=0;j<K;j++)for(let k=0;k<S.length-1;k++){const a=j*S.length+k,b=a+S.length;x.push(a,a+1,b,b,a+1,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(x);g.computeVertexNormals();return g;}
const torno=(P,n=56)=>new T.LatheGeometry(P.map(([r,y])=>new T.Vector2(r,y)),n);
function hexa(r,al){const g=new T.CylinderGeometry(r,r,al,6,1,true);return g;}
function implante(geoCorona,info,sup){const G=new T.Group(),R={};
 const cu=new T.Group();const cuerpo=[[0,-11.4],[.7,-11.3],[1.1,-10.9]];for(let y=-10.6;y<-1.3;y+=.4)cuerpo.push([RI(y),y]);cuerpo.push([2.05,-1.3],[2.12,-.9],[2.12,-.12],[2,0],[1.62,0],[1.35,-2.2],[.92,-2.35],[.92,-7.2],[0,-7.6]);
 const mt=conCorte(metal(0x9aa6b5,.36),0x5d6b7c);cu.add(new T.Mesh(torno(cuerpo),mt),new T.Mesh(rosca(),mt));R.implante=cu;
 const pi=new T.Group(),mp=conCorte(metal(0xc9b27a,.28),0x8d7840);pi.add(new T.Mesh(torno([[.98,-2.15],[1.3,-2.1],[1.57,-.02],[1.95,.05],[2.5,1.3],[2.45,1.55],[1.75,1.7],[1.45,5],[1.3,5.2],[1.08,5.2],[1.05,1.2],[.72,.95],[.72,-2.15],[.98,-2.15]]),mp));R.pilar=pi;
 const to=new T.Group(),mv=conCorte(new T.MeshStandardMaterial({color:0x1d6fe0,metalness:.75,roughness:.28,envMapIntensity:1.3}),0x123f86);to.add(new T.Mesh(torno([[0,-6.8],[.5,-6.7],[.66,-6.3],[.66,.75],[.98,1.05],[1,2.5],[.92,2.6],[.55,2.6],[.55,1.75],[0,1.7]],40),mv));
 {const N=28,P=.5,v=[],x=[],K=N*8;for(let j=0;j<=K;j++){const a=j/N*Math.PI*2,y=-2.5-j/N*P,f=Math.min(1,j/N,(K-j)/N);[[.64,-.2],[.64+.24*f,0],[.64,.2]].forEach(([r,d])=>v.push(Math.cos(a)*r,y+d,Math.sin(a)*r));}for(let j=0;j<K;j++)for(let k=0;k<2;k++){const a=j*3+k,b=a+3;x.push(a,a+1,b,b,a+1,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(x);g.computeVertexNormals();to.add(new T.Mesh(g,mv));}
 {const h=new T.Mesh(hexa(.55,.9),new T.MeshStandardMaterial({color:0x0b2c63,metalness:.6,roughness:.45,side:T.BackSide}));h.position.y=2.17;to.add(h);const tp=new T.Mesh(new T.RingGeometry(.5,.96,6,1),mv);tp.rotation.x=-Math.PI/2;tp.position.y=2.615;to.add(tp);}R.tornillo=to;
 /* corona: la del propio diente, apoyada sobre el pilar */
 const co=new T.Group(),mc=conCorte(new T.MeshPhysicalMaterial({color:0xf3ecdc,roughness:.24,clearcoat:.7,clearcoatRoughness:.15,envMapIntensity:.9}),0xdcc08a),g=geoCorona.clone();g.translate(-info.cx,-info.borde,-info.cz);if(sup)g.rotateX(Math.PI);g.computeVertexNormals();mc.clippingPlanes=[];
 const gc=recorte(g,.3);co.add(new T.Mesh(gc,mc));const hueco=new T.Mesh(torno([[2.35,.3],[1.85,1.75],[1.55,5.05],[1.35,5.3],[0,5.35]],40),conCorte(new T.MeshStandardMaterial({color:0xd9c79f,roughness:.8}),0xc7ab74));co.add(hueco);R.corona=co;
 G.add(cu,pi,to,co);G.userData.R=R;return G;}
/* deja sólo la corona (y>=lim), aplanando el cuello para que quede cerrada */
function recorte(g,lim){const s=g.toNonIndexed(),p=s.attributes.position,o=[];const t=[];for(let j=0;j<p.count;j+=3){t.length=0;for(let k=0;k<3;k++)t.push([p.getX(j+k),p.getY(j+k),p.getZ(j+k)]);if(t.every(v=>v[1]<lim))continue;t.forEach(v=>{o.push(v[0],Math.max(lim,v[1]),v[2]);});}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o,3));/* suaviza normales juntando vértices iguales */const m=new Map(),ix=[],vv=[];for(let j=0;j<o.length;j+=3){const k=o[j].toFixed(3)+o[j+1].toFixed(3)+o[j+2].toFixed(3);let n=m.get(k);if(n===undefined){n=vv.length/3;vv.push(o[j],o[j+1],o[j+2]);m.set(k,n);}ix.push(n);}/* tapa de abajo: cierra el cuello */
 const bo=new Map();for(let j=0;j<ix.length;j+=3){const w=[ix[j],ix[j+1],ix[j+2]];if(w[0]===w[1]||w[1]===w[2]||w[0]===w[2])continue;for(let k=0;k<3;k++){const a=w[k],b=w[(k+1)%3],i=b+'_'+a;if(bo.has(i))bo.delete(i);else bo.set(a+'_'+b,[a,b]);}}
 const ce=vv.length/3;let sx=0,sz=0,c=0;bo.forEach(([a])=>{sx+=vv[a*3];sz+=vv[a*3+2];c++;});if(c){vv.push(sx/c,lim,sz/c);bo.forEach(([a,b])=>{const q=vv.length/3;vv.push(vv[a*3],lim,vv[a*3+2],vv[b*3],lim,vv[b*3+2]);ix.push(q+1,q,ce);});}
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(vv,3));r.setIndex(ix);r.computeVertexNormals();return r;}

/* bloque de hueso y encía para la vista de cerca */
function bloque(){const G=new T.Group(),f=(r0,r1,y0,y1,c,ci,a)=>{const m=conCorte(new T.MeshStandardMaterial({color:c,roughness:a||.75}),ci,!a);const P=[[0,y0]];P.push([r0-.6,y0],[r0,y0+.6],[r1,y1-.6],[r1-.6,y1],[0,y1]);const g=torno(P,72);g.scale(1.12,1,1.3);return new T.Mesh(g,m);};
 const hu=f(8.2,7.8,-14.5,-.05,0xe9d3ac,0xdcb98a);const en=f(8.0,7.1,0,2.4,0xd9777f,0xb9525d,.4);G.add(hu,en);return G;}

/* escaneo de ejemplo para la demo: sale del modelo, con un diente que falta y otros corridos (no es de una persona) */
function escaneoEjemplo(){const L=leer(),o={};for(const[a,q,e]of[['sup','1','gs'],['inf','4','gi']]){const P=[],C=[],I=[];const suma=(g,fn,col,id)=>{const n=P.length/3,pr=fn(g);for(let j=0;j<g.p.length/4;j++){const v=[g.p[j*4],g.p[j*4+1],g.p[j*4+2]];pr(v);const s=.55+.45*Math.min(1,g.p[j*4+3]*1.3),z=.03*Math.sin(v[0]*7.1+v[2]*5.3);P.push(v[0]+z,v[1],v[2]+z);col.forEach(x=>C.push(x*s));}for(let j=0;j<g.i.length;j+=3){const t=[g.i[j],g.i[j+1],g.i[j+2]];if(id&&t.every(k=>P[(n+k)*3+1]*(a==='sup'?1:-1)>9.5))continue;if(!id&&t.every(k=>Math.abs(P[(n+k)*3+1]-lim)<.06))continue;I.push(n+t[0],n+t[1],n+t[2]);}};
  const lim=a==='sup'?17:-14;suma(L[e],()=>v=>{v[1]=a==='sup'?Math.min(lim,v[1]):Math.max(lim,v[1]);},[.62,.2,.2]);for(let n=1;n<=7;n++)for(const d of[0,1]){const pz=(q==='1'?(d?2:1):(d?3:4))*10+n;if(pz===36)continue;const g=d?espejo(L[q+n]):L[q+n];let cx=0,cz=0,m=g.p.length/4;for(let j=0;j<g.p.length;j+=4){cx+=g.p[j]/m;cz+=g.p[j+2]/m;}const w={11:.22,21:-.1,12:-.3,41:.5,42:-.35,31:-.28,43:.2}[pz]||0,dz={12:-1.1,41:.9,31:-.7}[pz]||0,co=Math.cos(w),se=Math.sin(w);suma(g,()=>v=>{const x=v[0]-cx,z=v[2]-cz;v[0]=cx+co*x+se*z;v[2]=cz-se*x+co*z+dz;v[1]=Math.max(-10.5,Math.min(10.5,v[1]));},[.82,.74,.56],1);}
  o[a]=SC.guardar({p:Float32Array.from(P),i:Uint32Array.from(I),c:Uint8Array.from(C,x=>Math.min(255,x*255))});}
 return{m:o,t:{e:[[1,0,0],[0,1,0],[0,0,1]],o:[0,0,0]}};}
/* archivos del escáner → mallas livianas y su acomodo. prev: lo que ya estaba cargado (la otra arcada usa las mismas coordenadas) */
async function importar(files,arc,prev){const N={},L=[...files];for(const f of L){let a=(L.length>1&&SC.arcada(f.name))||arc||SC.arcada(f.name)||'sup';if(N[a])a=a==='sup'?'inf':'sup';const b=await SC.abrir(f);await new Promise(r=>setTimeout(r,20));N[a]=SC.guardar(SC.alivianar(b,110000));N[a].n=f.name;}
 const m=Object.assign({},prev&&prev.m,N),dos=N.sup&&N.inf,t=prev&&prev.t&&!dos&&Object.keys(prev.m).some(k=>!N[k])?prev.t:SC.acomodar(Object.fromEntries(Object.entries(m).map(([k,x])=>[k,SC.leerMalla(x)])));return{m,t};}
export const escaneo={importar,ejemplo:escaneoEjemplo,girar:SC.girar,arcada:SC.arcada,_:SC};

/* ---------- escena ---------- */
export function crear(el,op={}){
 const lento=(navigator.hardwareConcurrency||8)<=4&&/Android/i.test(navigator.userAgent);
 const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio||1,lento?1.5:2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.localClippingEnabled=true;el.appendChild(r.domElement);Object.assign(r.domElement.style,{display:'block',width:'100%',height:'100%',touchAction:'none',outline:'none'});
 const E=new T.Scene(),cam=new T.PerspectiveCamera(26,1,5,900);E.environment=entorno(r);const luz=new T.DirectionalLight(0xfff4e6,1.5);E.add(cam);cam.add(luz);luz.position.set(-40,70,60);luz.target.position.set(0,0,-100);cam.add(luz.target);
 const boca=new T.Group(),sup=new T.Group(),inf=new T.Group();boca.add(sup,inf);E.add(boca);const cerca=new T.Group();cerca.visible=false;E.add(cerca);
 /* piezas */
 const L=leer(),P={},S={};for(const k in L)S[k]=k[0]==='g'?loop(loop(L[k])):lento?L[k]:loop(L[k]);
 /* hacia afuera de la arcada: perpendicular a la línea que une los vecinos */
 const CT={};for(const k in S)if(k[0]!=='g'){let x=0,z=0,p=S[k].p;for(let j=0;j<p.length;j+=4){x+=p[j];z+=p[j+2];}CT[k]=[x*4/p.length,z*4/p.length];}
 const fuera=(q,n)=>{const a=n>1?CT[q+(n-1)]:[-CT[q+1][0],CT[q+1][1]],b=n<8?CT[q+(n+1)]:CT[q+8],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return[dz/l,-dx/l];};
 for(const q of[1,2,3,4])for(let n=1;n<=8;n++){const id=''+q+n,s=q<3,base=S[(s?'1':'4')+n],d=q===2||q===3?espejo(base):base,g=geo(d),fu=fuera(s?'1':'4',n),info=caras(g.attributes.position.array,s,n,d===base?fu:[-fu[0],fu[1]]),m=new T.Mesh(g,matDiente(info,s));m.userData={id,info,sup:s};(s?sup:inf).add(m);P[id]=m;}
 const mE=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.38,clearcoat:.45,clearcoatRoughness:.3,envMapIntensity:.7,side:T.DoubleSide,transparent:true});
 mE.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;attribute float aS;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vS=aS;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying float vS;').replace('#include <color_fragment>',`#include <color_fragment>
  float o=sin(vP.x*.9+sin(vP.z*.7))*sin(vP.y*1.1+vP.z*.5);vec3 c=mix(vec3(.66,.20,.22),vec3(.56,.13,.155),.5+.5*o*.6);diffuseColor.rgb*=c*mix(vec3(.5,.32,.32),vec3(1.),smoothstep(.1,.75,vS));`);};
 const gS=new T.Mesh(geo(S.gs),mE),gI=new T.Mesh(geo(S.gi),mE);gS.renderOrder=gI.renderOrder=2;sup.add(gS);inf.add(gI);
 /* la mandíbula gira en la articulación */
 const EJE=new T.Vector3(0,34,-58);inf.position.copy(EJE);inf.children.forEach(c=>c.position.sub(EJE));
 const st={ab:0,abO:op.abierta??.35,enc:1,encO:1,sel:'',modo:'boca',az:0,azO:0,el:.06,elO:.06,di:190,diO:190,c:new T.Vector3(0,-1,0),cO:new T.Vector3(0,-1,0),t:0,tO:0,jug:false,vel:1,gira:op.gira!==false,odo:{},imp:{},vivo:true,sucio:true,zoom:1};
 const VISTA={frente:[0,.06,190],derecha:[-1.25,.05,185],izquierda:[1.25,.05,185],arriba:[0,-1.25,172],abajo:[0,1.3,165]};

 /* boca del paciente (escaneo) */
 const pac=new T.Group(),pS=new T.Group(),pI=new T.Group();pac.add(pS,pI);pac.visible=false;E.add(pac);pI.position.copy(EJE);let hayE=false;
 function escan(d){for(const g of[pS,pI])while(g.children.length){const c=g.children[0];c.geometry.dispose();c.material.dispose();g.remove(c);}hayE=!!(d&&d.m&&(d.m.sup||d.m.inf));if(hayE)for(const[k,g]of[['sup',pS],['inf',pI]])if(d.m[k]){const m=new T.Mesh(SC.geoMalla(d.m[k],d.t),new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.48,clearcoat:.3,clearcoatRoughness:.35,side:T.DoubleSide,envMapIntensity:.62}));if(g===pI)m.position.sub(EJE);g.add(m);}st.sucio=true;}

 /* implante de cerca */
 let IM=null,BL=bloque(),plano=new T.Plane(new T.Vector3(0,0,-1),.02);
 function armarCerca(id){while(cerca.children.length)cerca.remove(cerca.children[0]);const m=P[id];IM=implante(m.geometry,m.userData.info,m.userData.sup);cerca.add(IM,BL);corte(st.corte!==false);}
 function corte(on){st.corte=on;const pl=on?[plano]:[];cerca.traverse(o=>{if(o.material)o.material.clippingPlanes=pl;});if(IM)IM.userData.R.tornillo.traverse(o=>{if(o.material)o.material.clippingPlanes=[];});st.sucio=true;}
 function pose(t,R,suelto){/* 0 separado · 1 terminado */const a=tramo(t,0,.36),b=tramo(t,.38,.52),c=tramo(t,.54,.8),d=tramo(t,.84,1);const e=suelto;R.implante.position.y=(1-a)*12*e;R.implante.rotation.y=-(1-a)*Math.PI*2*7;R.pilar.position.y=(1-b)*9*e+(1-a)*6.5*e;R.tornillo.position.y=(1-c)*17*e+(1-a)*11*e;R.tornillo.rotation.y=-(1-c)*Math.PI*2*5;R.corona.position.y=(1-d)*20*e+(1-a)*12*e;return[a,b,c,d];}

 /* implante puesto en la boca */
 function impBoca(id,on){const m=P[id];if(on&&!st.imp[id]){const G=implante(m.geometry,m.userData.info,m.userData.sup),f=m.userData.info;G.position.set(f.cx,f.borde,f.cz);if(m.userData.sup)G.rotation.x=Math.PI;const p=m.parent===inf?EJE:new T.Vector3();G.position.sub(p);m.parent.add(G);G.traverse(o=>{o.userData.id=id;if(o.material)o.material.clippingPlanes=[];});st.imp[id]=G;}if(!on&&st.imp[id]){st.imp[id].parent.remove(st.imp[id]);delete st.imp[id];}}

 function pintar(odo){st.odo=odo||{};for(const id in P){const o=st.odo[id]||{},u=P[id].material.userData.u,n=+id[1],f=o.f||{};CARAS.forEach((k,j)=>{const c=f[k]&&new T.Color(COL[f[k]]),R=k==='O'?(n>5?2.7:n>3?2:1.7):n>5?2.4:1.9;u.uK.value[j].set(c?c.r:0,c?c.g:0,c?c.b:0,c?R:0);});
   const h=o.t==='ext'?[.55,.01,.015,.66]:o.t==='cor'?[1,.86,.55,.38]:[0,0,0,0];u.uH.value.set(...h);const im=o.t==='imp';impBoca(id,im);P[id].visible=!(o.t==='aus'||im);}st.sucio=true;}

 function mundo(id){const m=P[id],f=m.userData.info;return m.localToWorld(new T.Vector3(f.cx,(f.punta+f.borde)/2,f.cz));}
 function foco(id){st.sel=id||'';if(id){sup.visible=inf.visible=true;st.vista='';}for(const k in P)P[k].material.userData.u.uS.value=k===id?1:0;if(id){boca.updateMatrixWorld(true);const f=P[id].userData.info,n=+id[1];st.cO.copy(mundo(id)).multiplyScalar(.82);st.azO=Math.atan2(f.fuera[0],f.fuera[1])*(n>5?.86:.95);st.elO=P[id].userData.sup?-.16:.36;st.diO=92;st.gira=false;}st.sucio=true;}
 function vista(k){const v=VISTA[k]||VISTA.frente;[st.azO,st.elO,st.diO]=v;st.cO.set(0,k==='arriba'?8:k==='abajo'?-10:-1,k==='arriba'||k==='abajo'?-4:0);sup.visible=pS.visible=k!=='abajo';inf.visible=pI.visible=k!=='arriba';st.vista=k;st.zoom=1;st.gira=false;for(const q in P)P[q].material.userData.u.uS.value=0;st.sel='';st.sucio=true;}
 function modo(k,id){st.modo=k;pac.visible=k==='paciente';if(k==='paciente'){cerca.visible=boca.visible=false;st.jug=false;foco('');vista('frente');return;}if(k==='implante'){st.imId=id||st.sel||'36';armarCerca(st.imId);cerca.visible=true;boca.visible=false;st.azO=.3;st.az=.9;st.elO=.1;st.el=.32;st.zoom=1;st.t=st.tO=0;}else{cerca.visible=false;boca.visible=true;st.jug=false;}st.sucio=true;}

 /* control propio: arrastrar gira, pellizco o rueda acerca, toque elige */
 const pt=new Map();let mov=0,pz=0;const cv=r.domElement;
 cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId);}catch(x){}mov=0;st.gira=false;pz=0;});
 cv.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];if(pt.size===1){mov+=Math.abs(dx)+Math.abs(dy);if(mov>6){st.azO-=dx*.0085;{const m=st.modo==='implante'?.42:1.35;st.elO=Math.max(-m,Math.min(m,st.elO+dy*.007));if(st.modo==='implante'&&st.corte)st.azO=Math.max(-1,Math.min(1,st.azO));}}}pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[q,w]=[...pt.values()],d=Math.hypot(q[0]-w[0],q[1]-w[1]);if(pz)acercar(d/pz);pz=d;mov=99;}});
 const fin=e=>{if(pt.size===1&&mov<7&&e.type==='pointerup')toque(e);pt.delete(e.pointerId);pz=0;};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
 cv.addEventListener('wheel',e=>{e.preventDefault();acercar(Math.exp(-e.deltaY*.0012));},{passive:false});
 const acercar=f=>{st.zoom=Math.max(.7,Math.min(3.2,st.zoom*f));st.sucio=true;};
 const ray=new T.Raycaster();function toque(e){if(st.modo!=='boca')return;const b=cv.getBoundingClientRect(),L=Object.values(P).filter(m=>m.visible).concat(Object.values(st.imp)); const ve=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;},V=L.filter(ve),en=st.enc>.6?[gS,gI].filter(ve):[];let id;for(const[x,y]of[[0,0],[0,-9],[0,9],[-9,0],[9,0],[-14,-14],[14,-14],[-14,14],[14,14]]){ray.setFromCamera(new T.Vector2((e.clientX+x-b.left)/b.width*2-1,1-(e.clientY+y-b.top)/b.height*2),cam);const h=ray.intersectObjects(V.concat(en),true)[0];id=h&&h.object.userData.id;if(id)break;}if(id){foco(id);op.alElegir&&op.alElegir(id);}}

 const tam=()=>{const w=el.clientWidth||300,h=el.clientHeight||300;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();st.sucio=true;};const ro=new ResizeObserver(tam);ro.observe(el);tam();
 const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let t0=performance.now(),ult=0;
 function cuadro(t){if(!st.vivo)return;requestAnimationFrame(cuadro);const dt=Math.min(.05,(t-t0)/1000);t0=t;if(document.hidden||!el.isConnected||!el.clientWidth)return;const k=quieto?1:1-Math.exp(-dt*6);
  if(st.gira&&!quieto)st.azO=Math.sin(t/2600)*.55;
  if(st.jug){st.t=Math.min(1,st.t+dt/9*st.vel);if(st.t>=1){st.jug=false;}op.alAvanzar&&op.alAvanzar(st.t,st.jug);}
  const d=[st.ab-st.abO,st.enc-st.encO,st.az-st.azO,st.el-st.elO,(st.di-st.diO)/100,st.c.distanceTo(st.cO)/50];const quieta=!st.sucio&&!st.jug&&d.every(x=>Math.abs(x)<.0008);if(quieta&&t-ult<400)return;ult=t;st.sucio=false;
  st.ab=lerp(st.ab,st.abO,k);st.enc=lerp(st.enc,st.encO,k);st.az=lerp(st.az,st.azO,k);st.el=lerp(st.el,st.elO,k);st.di=lerp(st.di,st.diO,k);st.c.lerp(st.cO,k);
  inf.rotation.x=.02+st.ab*.42;pI.rotation.x=st.ab*.42;mE.opacity=st.enc;if(st.rz!==st.enc){st.rz=st.enc;for(const k in P)P[k].material.userData.u.uR.value=st.enc;}mE.depthWrite=st.enc>.9;const fw=Math.max(1,1.2/cam.aspect);let D=st.di*fw/st.zoom,C=st.c;
  if(st.modo==='implante'&&IM){const R=IM.userData.R,pr=pose(st.t,R,1);const z=tramo(st.t,.02,.62),y=lerp(12.5,-2.4,z)-tramo(st.t,.8,1)*.6;C=new T.Vector3(0,y,0);D=lerp(134,66,z)*Math.max(1,.8/cam.aspect)/st.zoom;st.paso=st.t<.37?0:st.t<.53?1:st.t<.82?2:3;st.vueltas=pr[2]*5;}
  cam.position.set(C.x+Math.sin(st.az)*Math.cos(st.el)*D,C.y+Math.sin(st.el)*D,C.z+Math.cos(st.az)*Math.cos(st.el)*D);cam.lookAt(C);r.render(E,cam);}
 requestAnimationFrame(cuadro);pintar(op.odo||{});
 /* pantalla del paciente: copia lo que muestra la del profesional */
 const resumen=()=>({modo:st.modo,sel:st.sel,vista:st.vista||'',az:st.azO,el:st.elO,di:st.diO,c:st.cO.toArray(),ab:st.abO,enc:st.encO,zoom:st.zoom,odo:JSON.stringify(st.odo),im:st.imId||'',corte:st.corte!==false,t:st.t,jug:st.jug});let sg={};
 function seguir(o){st.gira=false;if(o.odo!==sg.odo)pintar(JSON.parse(o.odo));if(o.modo!==sg.modo||(o.modo==='implante'&&o.im!==sg.im))modo(o.modo,o.im);if(o.corte!==sg.corte&&o.modo==='implante')corte(o.corte);if(o.sel!==st.sel)for(const k in P)P[k].material.userData.u.uS.value=k===o.sel?1:0;st.sel=o.sel;sup.visible=pS.visible=o.vista!=='abajo';inf.visible=pI.visible=o.vista!=='arriba';st.azO=o.az;st.elO=o.el;st.diO=o.di;st.cO.fromArray(o.c);st.abO=o.ab;st.encO=o.enc;st.zoom=o.zoom;st.jug=o.jug;if(Math.abs(o.t-st.t)>(o.jug?.06:.0005))st.t=o.t;st.sucio=true;sg=o;}
 return{resumen,seguir,escaneo:escan,hayEscaneo:()=>hayE,pintar,foco,vista,modo,corte,acercar,abrir:v=>{st.abO=v;st.sucio=true;},encia:v=>{st.encO=v;st.sucio=true;},jugar:on=>{if(on&&st.t>=1)st.t=0;st.jug=on;st.sucio=true;},ir:t=>{st.t=t;st.jug=false;st.sucio=true;},estado:st,piezas:P,foto:()=>{r.render(E,cam);return cv.toDataURL('image/jpeg',.9);},
  cerrar(){st.vivo=false;ro.disconnect();E.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose&&o.material.dispose();});r.dispose();r.forceContextLoss&&r.forceContextLoss();cv.remove();}};
}
