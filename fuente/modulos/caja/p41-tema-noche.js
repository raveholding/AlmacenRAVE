/* ===== V27.60 · Tema «RAVE Noche» (negro + naranja) como tema por defecto de Almacén RAVE =====
   Paleta: fondo #0B0B0D · tarjetas #141417 · naranja #FF841A (texto sobre naranja #0B0B0D) · títulos #FFFFFF ·
   texto secundario #A1A1AA · bordes #27272A.
   - Es el tema «Oscuro» del selector con la paleta nueva: usa las 130+ reglas de contraste que ya tiene el modo oscuro.
   - Sin preferencia guardada en el equipo, Almacén RAVE abre en «Oscuro» (RAVE Noche). «Claro» sigue siendo el diseño crema/dorado.
   - Los dorados escritos a mano en los módulos se pasan a naranja en el modo oscuro (se recorren las hojas de estilo una vez).
   Sólo cambia colores, bordes y sombras: no toca ninguna función. */
const RN={bg:'#0B0B0D',card:'#141417',card2:'#1B1B1F',or:'#FF841A',or2:'#E86F05',onOr:'#0B0B0D',ink:'#FFFFFF',mut:'#A1A1AA',line:'#27272A'};
/* una sola vez por equipo: pasar a RAVE Noche aunque antes hubiera elegido Claro o Sistema; después se respeta lo que elija */
try{if(!localStorage.getItem('rave.theme.rn60')){localStorage.setItem('rave.theme','dark');localStorage.setItem('rave.theme.rn60','1');}}catch(e){}
{const _tp=themePref;const _TK=['rave.theme.gym','rave.theme.vbgastro','rave.theme.bacano','rave.theme.salud','rave.theme.minc','rave.theme'];themePref=function(){for(const k of _TK){let v=null;try{v=localStorage.getItem(k);}catch(e){}if(v&&THEMES[v])return v;}return 'dark';};}
function rnGoldToOrange(){if(document.getElementById('rn-or'))return;
 /* dorados del diseño claro → naranja (CSSOM los da como rgb()/rgba()) */
 const MAP={'201,150,62':'255,132,26','201,151,59':'255,132,26','168,122,40':'232,111,5','184,134,47':'255,132,26','224,184,106':'255,159,77','212,169,90':'255,159,77','160,120,40':'232,111,5'};
 const GOLD=/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)\s*(?:,\s*([\d.]+))?\)/gi;const isG=(r,g,b)=>MAP[r+','+g+','+b];
 const fix=v=>v.replace(GOLD,(m,r,g,b,al)=>{const t=isG(r,g,b);if(!t)return m;return al!=null?'rgba('+t+', '+al+')':'rgb('+t+')';});
 const has=v=>{let f=false;v.replace(GOLD,(m,r,g,b)=>{if(isG(r,g,b))f=true;return m;});return f;};
 const out=[];
 const walk=(rules,pre,post)=>{for(const r of rules){try{
   if(r.cssRules&&r.media){walk(r.cssRules,pre+'@media '+r.media.mediaText+'{',post+'}');continue;}
   if(!r.selectorText||!r.style)continue;if(/data-theme=light/.test(r.selectorText))continue;const decl=[];
   for(let i=0;i<r.style.length;i++){const p=r.style[i],val=r.style.getPropertyValue(p);if(val&&has(val))decl.push(p+':'+fix(val)+(r.style.getPropertyPriority(p)?' !important':''));}
   if(decl.length){const sel=r.selectorText.split(',').map(s=>{s=s.trim();return /^html\[data-theme=dark\]/.test(s)?s:(/^html\b/.test(s)?s.replace(/^html/,'html[data-theme=dark]'):'html[data-theme=dark] '+s);}).join(',');out.push(pre+sel+'{'+decl.join(';')+'}'+post);}
  }catch(e){}}};
 for(const sh of document.styleSheets){if(sh.ownerNode&&(sh.ownerNode.id==='rn-or'||sh.ownerNode.id==='rn-base'))continue;try{walk(sh.cssRules,'','');}catch(e){}}
 const st=document.createElement('style');st.id='rn-or';st.textContent=out.join('\n');
 const base=document.getElementById('rn-base');if(base)document.head.insertBefore(st,base);else document.head.appendChild(st);}
(function(){const st=document.createElement('style');st.id='rn-base';st.textContent=`
html[data-theme=dark]{--bg:${RN.bg};--card:${RN.card};--card-bg:${RN.card};--ink:${RN.ink};--mut:${RN.mut};--line:${RN.line};--gold:${RN.or};--gold2:${RN.or2};--gold-ink:${RN.or};
 --selbg:#1F1A14;--warnbg:#2A1F10;--okbg:#0F2418;--redbg:#2A1414;--raise:${RN.card2};color-scheme:dark}
html[data-theme=dark] body{background:${RN.bg};color:${RN.ink}}
/* tarjetas: más redondas, borde sutil, sin sombras marrones */
html[data-theme=dark] .card{background:${RN.card};border:1px solid ${RN.line};border-radius:18px;box-shadow:none}
html[data-theme=dark] .vb-pro .card{box-shadow:none}
html[data-theme=dark] h1,html[data-theme=dark] h2,html[data-theme=dark] h3{color:${RN.ink}}
html[data-theme=dark] .mut,html[data-theme=dark] .sm.mut,html[data-theme=dark] small{color:${RN.mut}}
/* botones */
html[data-theme=dark] .btn{background:${RN.card2};border:1px solid ${RN.line};color:${RN.ink};border-radius:12px}
html[data-theme=dark] .btn:hover{border-color:#3A3A40;background:#202024}
html[data-theme=dark] .btn.gold,html[data-theme=dark] .btn.primary,html[data-theme=dark] .btn.gold:hover{background:${RN.or};border-color:${RN.or};color:${RN.onOr};font-weight:700;box-shadow:0 6px 20px rgba(255,132,26,.22)}
html[data-theme=dark] .btn.gold:hover{background:#FF9433}
html[data-theme=dark] .btn.ghost{background:transparent}
html[data-theme=dark] .btn.danger{color:#FF6B5E;border-color:#4A2020;background:#1E1212}
html[data-theme=dark] .btn:focus-visible,html[data-theme=dark] input:focus-visible,html[data-theme=dark] select:focus-visible,html[data-theme=dark] textarea:focus-visible{outline:2px solid ${RN.or};outline-offset:2px}
/* campos */
html[data-theme=dark] input:not([type=checkbox]):not([type=radio]):not([type=range]),html[data-theme=dark] select,html[data-theme=dark] textarea{background:#0F0F12;border:1px solid ${RN.line};color:${RN.ink};border-radius:12px}
html[data-theme=dark] input::placeholder,html[data-theme=dark] textarea::placeholder{color:#71717A}
html[data-theme=dark] input[type=checkbox],html[data-theme=dark] input[type=radio]{accent-color:${RN.or}}
/* tablas */
html[data-theme=dark] table th{color:${RN.mut}}
html[data-theme=dark] .vb-pro table:not(.vbc) thead th{background:${RN.card}}
html[data-theme=dark] table td,html[data-theme=dark] table th{border-color:${RN.line}}
html[data-theme=dark] .vb-pro table:not(.vbc) tbody tr:hover>td{background:rgba(255,132,26,.06)}
/* barra superior y lateral */
html[data-theme=dark] #top{background:rgba(11,11,13,.92);backdrop-filter:blur(10px);border-bottom:1px solid ${RN.line}}
html[data-theme=dark] #side,html[data-theme=dark] aside.side,html[data-theme=dark] nav.side{background:${RN.bg};border-right:1px solid ${RN.line}}
/* chips / pestañas / etiquetas */
html[data-theme=dark] .rtab,html[data-theme=dark] .chip{background:${RN.card2};border-color:${RN.line};color:${RN.ink}}
html[data-theme=dark] .rtab.on,html[data-theme=dark] .chip.on,html[data-theme=dark] #ux-secnav [data-sec].on{background:${RN.or};border-color:${RN.or};color:${RN.onOr}}
html[data-theme=dark] .tag{border-radius:999px}
/* avisos */
html[data-theme=dark] .warnbox{background:#221A0E;border:1px solid #4A3512;color:#F5D9A8;border-radius:14px}
html[data-theme=dark] .okbox{background:#0F2418;border:1px solid #1E4A30;color:#A7E3BF;border-radius:14px}
html[data-theme=dark] details.vbf[data-k^="ayuda"][open],html[data-theme=dark] details.vbf[data-k^="tech"][open]{background:${RN.card2}}
/* tarjetas de números */
html[data-theme=dark] .kpi b{color:${RN.ink}}
/* acción principal del inicio */
html[data-theme=dark] #qa-grid button.pri{background:linear-gradient(135deg,${RN.or},#FF9F4D);color:${RN.onOr};box-shadow:0 10px 26px rgba(255,132,26,.3)}
html[data-theme=dark] #qa-grid button.pri small{color:#3A1E05}
/* barra de desplazamiento */
html[data-theme=dark]{scrollbar-color:#2E2E34 ${RN.bg}}
`;document.head.appendChild(st);})();
try{themeApply();}catch(e){}
try{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',rnGoldToOrange);else rnGoldToOrange();}catch(e){}
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(!document.getElementById('rn-or'))rnGoldToOrange();const m=document.querySelector('meta[name=theme-color]');if(m&&themeEff()==='dark')m.setAttribute('content',RN.bg);}catch(e){}return r;};}
