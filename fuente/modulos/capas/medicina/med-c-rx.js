/* ===== med-c · RADIOGRAFÍA CON PIEZAS (V29.14) · Manos libres y pantalla del paciente =====
   · detectar(): ubica la línea de mordida y los espacios entre dientes de una panorámica y propone el número FDI de cada pieza. Corre en el
     navegador, sin costo y sin mandar la imagen a ningún lado. SÓLO numera y ubica: no busca caries ni diagnostica. El profesional corrige.
   · html(): la imagen con zoom, números y el color de lo marcado en el odontograma. La usan la pantalla de trabajo y la del paciente.
   Cada adjunto guarda sus piezas en a.pz = {'36':[x,y,ancho,alto]} (0 a 1) y sus medidas a.w, a.h. */
(function(){if(!window.MDV)return;const{hc}=window.MDV;
const UP=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],LO=[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
/* ancho relativo desde la línea media: central, lateral, canino, premolares, molares */
const WU=[1.02,.84,.92,.86,.88,1.3,1.28,1.12],WL=[.68,.72,.86,.9,.94,1.42,1.4,1.3];
const carga=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('No se pudo leer la imagen.'));i.src=u;});
function suave(a,r){const n=a.length,o=new Float32Array(n);let s=0,c=0;for(let i=-r;i<n;i++){if(i+r<n){s+=a[i+r];c++;}if(i-r-1>=0){s-=a[i-r-1];c--;}if(i>=0)o[i]=s/c;}return o;}
function piezas(im){const W=700,H=Math.round(W*im.height/im.width),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);
 const D=g.getImageData(0,0,W,H).data,G=new Float32Array(W*H);for(let i=0;i<W*H;i++)G[i]=(D[i*4]+D[i*4+1]+D[i*4+2])/3;
 /* 1 · línea de mordida: camino oscuro de izquierda a derecha, con hueso y dientes claros arriba y abajo */
 const X0=Math.round(W*.14),X1=Math.round(W*.86),Y0=Math.round(H*.3),Y1=Math.round(H*.75),k=Math.round(H*.085),R=Y1-Y0;const I=new Float64Array(W*(H+1));for(let x=0;x<W;x++)for(let y=0;y<H;y++)I[(y+1)*W+x]=I[y*W+x]+G[y*W+x];const col=(x,a,b)=>{a=Math.max(0,a|0);b=Math.min(H,b|0);return(I[b*W+x]-I[a*W+x])/Math.max(1,b-a);};
 const P=[],Q=[];for(let x=X0;x<=X1;x+=2){const c=new Float32Array(R),q=new Int16Array(R);for(let r=0;r<R;r++){const y=Y0+r,u=Math.abs(x/W-.5)*2,esp=H*(.54-.1*u*u);c[r]=(G[y*W+x]+G[(y-1)*W+x]+G[(y+1)*W+x])/3-.55*(col(x,y-k,y-4)+col(x,y+4,y+k))+Math.abs(y-esp)/H*150;}
  if(P.length){const p=P[P.length-1];for(let r=0;r<R;r++){let b=1e9,bi=r;for(let d=-3;d<=3;d++){const j=r+d;if(j>=0&&j<R){const v=p[j]+Math.abs(d)*2.2;if(v<b){b=v;bi=j;}}}c[r]+=b;q[r]=bi;}}P.push(c);Q.push(q);}
 let r=0;const L=P[P.length-1];for(let i=1;i<R;i++)if(L[i]<L[r])r=i;const cur=new Float32Array(P.length);for(let i=P.length-1;i>=0;i--){cur[i]=Y0+r;r=Q[i][r];}
 /* curva suave: parábola por mínimos cuadrados sobre el camino, para no seguir un hueco suelto */
 const cs=suave(cur,14),yc=x=>cs[Math.max(0,Math.min(cs.length-1,Math.round((x-X0)/2)))];
 /* 2 · espacios entre dientes: perfil de brillo a lo largo de la curva, contra su propio promedio */
 const perfil=(a,b)=>{const s=new Float32Array(W);for(let x=0;x<W;x++){const y=yc(x);s[x]=a<0?col(x,y+a*H,y+b*H):col(x,y+a*H,y+b*H);}const f=suave(s,2),m=suave(s,22),o=new Float32Array(W);let v=0;for(let x=0;x<W;x++){o[x]=f[x]-m[x];v+=o[x]*o[x];}v=Math.sqrt(v/W)||1;for(let x=0;x<W;x++)o[x]/=v;return o;};
 const arcada=(S,A,U)=>{let B=null;for(let md=U?U.md-.015:-.045;md<=(U?U.md+.0151:.0451);md+=.005)for(let e=U?U.e*.96:.031;e<=(U?U.e*1.13:.047);e+=.001){const mx=W*(.5+md),u=W*e;let t=0,E=[];for(const s of[-1,1]){let x=mx;const br=[];for(let i=0;i<8;i++){const w=A[i]*u*(1-.012*i);let bx=x+s*w,bv=1e9;const t0=Math.round(w*.2);for(let d=-t0;d<=t0;d++){const z=Math.round(x+s*w+d);if(z<2||z>W-3)continue;const v=S[z]+Math.abs(d)/t0*.35;if(v<bv){bv=v;bx=z;}}t+=Math.min(1.5,bv===1e9?1.5:bv)*(i>6?.4:1);br.push([Math.min(x,bx),Math.max(x,bx)]);x=bx;}E.push(br);}
   t+=S[Math.round(mx)]*1.2+Math.abs(md)*22+Math.abs(e-(U?U.e*1.04:.039))*60;if(!B||t<B.t)B={t,E,md,e};}return B;};
 const out={},pon=(E,N,sup)=>{for(const[j,s]of[[0,-1],[1,1]])E[j].forEach(([a,b],i)=>{const pz=s<0?N[7-i]:N[8+i],y=yc((a+b)/2),al=(i>4?.2:i===2?.27:.235)*H;out[pz]=[a/W,(sup?y-al:y+2)/H,(b-a)/W,al/H].map(v=>Math.round(v*1e4)/1e4);});};
 const A1=arcada(perfil(-.085,-.02),WU);pon(A1.E,UP,true);pon(arcada(perfil(.02,.085),WL,A1).E,LO,false);return out;}
/* una panorámica es apaisada; en una periapical hay que decir qué piezas se ven */
async function detectar(a){const im=await carga(src(a.u));a.w=im.width;a.h=im.height;if(im.width/im.height<1.45)return false;a.pz=piezas(im);a.pzr=0;return true;}
/* «se ven 35, 36 y 37»: reparte la imagen en partes iguales */
async function repartir(a,L){if(!a.w){const im=await carga(src(a.u));a.w=im.width;a.h=im.height;}const o=L.slice().sort((x,y)=>{const p=n=>(UP.includes(+n)?UP:LO).indexOf(+n);return p(x)-p(y);});a.pz={};o.forEach((p,i)=>a.pz[p]=[.04+i*.92/o.length,.08,.92/o.length,.84]);a.pzr=1;}

const COL={c:'#ef4444',r:'#3b82f6',i:'#f59e0b',h:'#22c55e'};
const colDe=o=>!o?'':o.t==='aus'?'#94a3b8':o.t==='ext'?'#ef4444':COL[['c','i','h','r'].find(k=>Object.values(o.f||{}).includes(k))]||'';
/* v: {z,fx,fy,num,sel,aj} */
function html(a,odo,v){const w=1000,h=Math.round(1000*(a.h||600)/(a.w||1000)),z=v.z||1,cl=(c)=>Math.max(0,Math.min(1-1/z,c-.5/z)),fs=Math.round(24/Math.pow(z,.55)),lw=2.4/Math.pow(z,.6);
 const P=Object.keys(a.pz||{}).map(p=>{const[x,y,aw,ah]=a.pz[p],c=colDe((odo||{})[p]),s=v.sel===p,zo=!/^\d\d$/.test(p),up=+p<30,X=x*w,Y=y*h,A=aw*w,B=ah*h,ft=Math.round(Math.max(10,zo?fs*1.1:Math.min(fs,A*.62)));if(!v.num&&!c&&!s&&!v.aj)return'';const aus=((odo||{})[p]||{}).t==='aus'||((odo||{})[p]||{}).t==='ext';
  return`<g data-rxp="${p}"><rect x="${X+1}" y="${Y}" width="${Math.max(4,A-2)}" height="${B}" rx="${zo?14:A*.28}" fill="${s?'rgba(250,204,21,.16)':c?c+'2e':'transparent'}" stroke="${s?'#facc15':c||(v.num||v.aj?'rgba(255,255,255,.38)':'none')}" stroke-width="${s||c?lw*1.5:lw*.6}"/>${aus?`<path d="M${X+3} ${Y+3}L${X+A-3} ${Y+B-3}M${X+A-3} ${Y+3}L${X+3} ${Y+B-3}" stroke="${c}" stroke-width="${lw*1.4}"/>`:''}${v.num||s||c?`<text x="${X+A/2}" y="${zo?Y+ft*1.15:up?Y-ft*.35:Y+B+ft}" font-size="${ft}" text-anchor="middle" font-weight="700" fill="${s?'#facc15':c||'#fff'}" stroke="#000" stroke-width="${ft*.16}" paint-order="stroke">${/^\d\d$/.test(p)?p[0]+'.'+p[1]:esc(p[0].toUpperCase()+p.slice(1))}</text>`:''}</g>`;}).join('');
 return`<div class="rx" data-k="${esc(a.d+a.n+String(a.u).length)}" style="aspect-ratio:${w}/${h};--rx:${(w/h).toFixed(3)}"><div class="rxz" style="transform:scale(${z}) translate(${(-cl(v.fx==null?.5:v.fx)*100).toFixed(2)}%,${(-cl(v.fy==null?.5:v.fy)*100).toFixed(2)}%)"><img src="${src(a.u)}" alt="${esc(a.n)}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${P}</svg></div>${z>1?`<span class="rxt">× ${z.toFixed(1).replace('.',',')}</span>`:''}</div>`;}
const CSS='.rx{position:relative;overflow:hidden;background:#000;border-radius:12px;width:100%;max-width:calc(68vh*var(--rx,1.9));margin:0 auto}.rxz{position:absolute;inset:0;transform-origin:0 0;transition:transform .6s ease}.rxz img,.rxz svg{position:absolute;inset:0;width:100%;height:100%;display:block}.rxt{position:absolute;right:12px;top:10px;background:rgba(15,23,42,.8);color:#fff;border-radius:99px;padding:.2em .7em;font-weight:700}';
/* demo: panorámica real de dominio público (Wikimedia Commons, «PAN TEETH», autor Timpo, que cedió su propia imagen) */
/* los adjuntos de ejemplo guardan una clave corta (ej:pan) y no la imagen: 90 pacientes con 77 KB cada uno no entran en el navegador */
const EJS={
 per:{n:'Periapical 35-37 (ejemplo)',w:640,h:765,pz:{"35": [0.036, 0.2, 0.171, 0.731], "36": [0.207, 0.154, 0.374, 0.622], "37": [0.58, 0.06, 0.384, 0.622]}},
 pan:{n:'Panorámica (imagen de ejemplo)',w:1255,h:626},
 tor:{n:'Rx de tórax frente (ejemplo)',w:863,h:988,pz:{'pulmón derecho':[.09,.12,.34,.67],'pulmón izquierdo':[.57,.12,.34,.7],'corazón':[.35,.5,.41,.33],'columna':[.43,.01,.14,.97],'diafragma':[.09,.78,.82,.13]}},
 hom:{n:'Rx de hombro derecho (ejemplo)',w:654,h:988,pz:{'acromion':[.36,.02,.48,.14],'espacio subacromial':[.34,.13,.36,.08],'cabeza del húmero':[.26,.19,.43,.22],'glenoides':[.65,.17,.11,.23],'escápula':[.72,.08,.27,.26],'húmero':[.27,.4,.27,.58]}}};
const DE={odonto:['per','pan'],medico:['hom','tor'],clinica:['hom','tor'],kinesio:['hom']};
const src=u=>{const k=/^ej:(\w+)$/.exec(u||'');return k?(k[1]==='pan'?MD_RX_EJ:MD_RX_MAS[k[1]]||''):u;};
const ejemplo=(k,d)=>Object.assign(JSON.parse(JSON.stringify(EJS[k||'pan'])),{d:d||MDV.td(),u:'ej:'+(k||'pan')});
/* demo: todos los pacientes con sus imágenes, también en una demo que ya estaba abierta. Nunca en el sistema de un cliente. */
function sembrar(cid,rk){if(IS_CLIENT||rk==='psico')return false;const h=hc(cid);let ca=false;h.adj.forEach(a=>{if(a.u===MD_RX_EJ){a.u='ej:pan';ca=true;}});
 const L=(DE[rk]||[]).filter(k=>!h.adj.some(a=>a.u==='ej:'+k));if(!L.length||h.adj.some(a=>!/^ej:/.test(a.u))||h.ejr===rk)return ca;
 const t0=MDV.td();h.adj=L.map((k,i)=>ejemplo(k,addDays(t0,-(L.length-1-i)*120-14))).concat(h.adj);h.ejr=rk;return true;}
{const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);}
window.MDRX={ejemplo,src,sembrar,detectar,repartir,html,CSS,carga,colDe,UP,LO,piezas};
})();
