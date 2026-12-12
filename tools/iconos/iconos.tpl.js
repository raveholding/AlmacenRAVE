/* ===== V27.71 · Íconos de color en alta calidad, iguales en todos los equipos (Almacén RAVE) =====
   Cada emoji del sistema (menú lateral, barra superior, solapas, botones, tarjetas, menú del cliente…) se muestra con el mismo
   dibujo Fluent Emoji (Microsoft, licencia MIT), embebido acá: no depende de internet ni de los emojis del celular o de Windows.
   Archivo generado por tools/iconos/gen.py — no editar a mano. No cambia textos guardados: sólo cómo se ven en pantalla. */
(function(){
if(typeof document==='undefined'||window.__vbFe)return;window.__vbFe=1;
const M=/*__MAPA__*/{};
const RX=/(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[←-⇿⌀-⏿①-⓿■-➿⤀-⥿⬀-⯿\u{1F000}-\u{1FAFF}]️?[\u{1F3FB}-\u{1F3FF}]?(?:‍[☀-➿\u{1F000}-\u{1FAFF}]️?)*)/gu;
const uri=k=>M[k];
const NO=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','OPTGROUP','NOSCRIPT','CODE','PRE','TITLE','SVG','svg','CANVAS','IFRAME']);
const st=document.createElement('style');st.id='vbfe-css';
st.textContent=`img.fe{width:1.22em;height:1.22em;vertical-align:-.24em;display:inline-block;object-fit:contain;flex:none;pointer-events:none;-webkit-user-drag:none;user-select:none}
#top .btn img.fe,#top a img.fe{width:20px;height:20px;vertical-align:middle}
#top .app-inst{font-size:inherit!important}#top .app-inst::before{content:none!important;display:none!important}
.qs-e img.fe,.ux-ti img.fe,.ux-bi img.fe,.ux-mc-i img.fe{vertical-align:middle}
.ux-mc-i img.fe{width:1.5rem;height:1.5rem}
.bp-out img.fe{width:20px;height:20px}.bp-dev a img.fe{width:16px;height:16px;vertical-align:middle}.bp-dev a.wa{background:#25D366!important;border-color:#25D366!important}.bp-dev a.wa img.fe{width:17px;height:17px}`;
(document.head||document.documentElement).appendChild(st);
function skip(n){for(let e=n.parentNode;e&&e.nodeType===1;e=e.parentNode){if(NO.has(e.tagName)||e.isContentEditable||(e.dataset&&e.dataset.nofe!==undefined))return true;if(e===document.body)break;}return false;}
function doText(t){const s=t.nodeValue;if(!s||s.length>4000)return;RX.lastIndex=0;if(!RX.test(s))return;if(skip(t))return;
 RX.lastIndex=0;let m,last=0,frag=null;
 while((m=RX.exec(s))){const k=m[0].replace(/️/g,'');if(!M[k])continue;frag=frag||document.createDocumentFragment();
  if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));
  const im=document.createElement('img');im.className='fe';im.alt=m[0];im.draggable=false;im.src=uri(k);im.setAttribute('aria-hidden','true');frag.appendChild(im);last=m.index+m[0].length;}
 if(!frag)return;if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(frag,t);}
function walk(root){if(!root)return;if(root.nodeType===3)return doText(root);if(root.nodeType!==1||NO.has(root.tagName))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);const L=[];let n;while((n=w.nextNode()))L.push(n);L.forEach(doText);}
/* íconos puestos por CSS (::before / ::after con un emoji): se cambian por el mismo dibujo */
function cssIcons(){for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules;}catch(e){continue;}if(!rs)continue;scanRules(rs);}}
function scanRules(rs){for(const r of rs){if(r.cssRules&&!r.selectorText){scanRules(r.cssRules);continue;}if(!r.style||!/::?(before|after)/.test(r.selectorText||''))continue;
  const c=r.style.getPropertyValue('content');const m=/^["'](.+)["']$/.exec(c||'');if(!m)continue;const k=m[1].replace(/\uFE0F/g,'');if(!M[k])continue;
  const px=Math.round((parseFloat(r.style.fontSize)||18)*1.15)+'px',pr=r.style.getPropertyPriority('content');
  r.style.setProperty('content','""',pr);[['display','inline-block'],['width',px],['height',px],['background','url("'+M[k]+'") center/contain no-repeat'],['vertical-align','middle']].forEach(([a,b])=>r.style.setProperty(a,b,pr));}}
let cq=0;const cssSched=()=>{clearTimeout(cq);cq=setTimeout(()=>{try{cssIcons();}catch(e){}},50);};
new MutationObserver(cssSched).observe(document.head||document.documentElement,{childList:true,subtree:true,characterData:true});cssSched();
/* el texto copiado conserva el emoji (el ícono lleva el emoji como texto alternativo) */
document.addEventListener('copy',e=>{try{const sel=getSelection();if(!sel||sel.isCollapsed)return;const fr=sel.getRangeAt(0).cloneContents();if(!fr.querySelector||!fr.querySelector('img.fe'))return;
 fr.querySelectorAll('img.fe').forEach(i=>i.replaceWith(document.createTextNode(i.alt)));const d=document.createElement('div');d.appendChild(fr);e.clipboardData.setData('text/plain',d.innerText||d.textContent);e.preventDefault();}catch(x){}});
let pend=new Set(),raf=0;
const flush=()=>{raf=0;const L=[...pend];pend.clear();L.forEach(n=>{if(n.isConnected)walk(n);});};
const mo=new MutationObserver(rs=>{for(const r of rs){if(r.type==='characterData'){pend.add(r.target);}else r.addedNodes.forEach(n=>{if(!(n.nodeType===1&&n.tagName==='IMG'))pend.add(n);});}if(!raf)raf=requestAnimationFrame(flush);});
const start=()=>{walk(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true});};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.vbFeHtml=s=>String(s).replace(RX,g=>{const k=g.replace(/️/g,'');return M[k]?`<img class="fe" alt="${g}" aria-hidden="true" src="${uri(k)}">`:g;});
})();
