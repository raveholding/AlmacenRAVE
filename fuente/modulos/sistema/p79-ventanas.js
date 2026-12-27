/* ===== V29.8 · Ventanas del sistema: título y botones siempre a la vista y, en computadora, dos columnas =====
   Sólo acomoda lo que ya está: no cambia campos, id ni botones. Agrupa etiqueta + campo cuando hay 4 o más seguidos o sueltos. */
(function(){
if(typeof document==='undefined')return;
const CTL='input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),select,textarea';
function pares(mb){const G=[];let run=[];const cierra=()=>{if(run.length>1)G.push(run);run=[];};const K=[...mb.children];
 for(let i=0;i<K.length;i++){const l=K[i];if(l.tagName==='LABEL'&&l.htmlFor&&!l.classList.contains('chk')&&!l.classList.contains('btn')&&!l.querySelector('input,select,textarea,button')){const c=K[i+1];let e=null;try{e=c&&(c.id===l.htmlFor?c:c.querySelector('#'+CSS.escape(l.htmlFor)));}catch(x){}
   if(e&&e.matches(CTL)&&!c.classList.contains('row')&&(c===e||c.children.length<4)){const n=K[i+2],ay=n&&n.tagName==='P'&&/\b(sm|mut|hint)\b/.test(n.className)&&n.textContent.length<130&&!n.querySelector('button,input')?n:null;run.push({l,c,ay,ancho:e.tagName==='TEXTAREA'||+e.maxLength>90});i+=ay?2:1;continue;}}
  cierra();}cierra();return G;}
function ordena(ov){const d=ov.querySelector(':scope>.dlg'),mb=d&&d.querySelector(':scope>.mb');if(!mb||d.dataset.vt)return;d.dataset.vt='1';if(d.classList.contains('np')||matchMedia('(max-width:759px)').matches)return;
 const G=pares(mb),n=G.reduce((a,r)=>a+r.length,0),campos=mb.querySelectorAll(CTL).length;if(!d.classList.contains('wide')&&(n>=4||campos>=6))d.classList.add('vt-a');if(n<4)return;const foco=document.activeElement;
 for(const r of G){const g=document.createElement('div');g.className='vt-g';r[0].l.before(g);r.forEach(x=>{const f=document.createElement('div');f.className='vt-f'+(x.ancho?' vt-w':'');f.append(x.l,x.c);if(x.ay)f.append(x.ay);g.append(f);});}
 if(foco&&mb.contains(foco)&&document.activeElement!==foco)foco.focus();}
const r=document.getElementById('modal-root');if(r)new MutationObserver(L=>{for(const m of L)for(const x of m.addedNodes)if(x.nodeType===1&&x.classList.contains('ov'))setTimeout(()=>{try{if(document.body.contains(x))ordena(x);}catch(e){}},0);}).observe(r,{childList:true});
const s=document.createElement('style');s.id='vt-css';s.textContent=`@media screen{#modal-root .dlg:has(>.mb):has(>.mf){display:flex;flex-direction:column;overflow:hidden;padding-bottom:0!important}#modal-root .dlg:has(>.mf)>.mb{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 4px 1rem;margin:0 -4px}#modal-root .dlg:has(>.mb)>h3{flex:none;margin:0 0 .8rem}#modal-root .dlg:has(>.mb)>.mf{flex:none;position:static;margin-top:0;padding:.8rem 0 1rem;background:var(--card)}#modal-root .dlg:has(>.mb)>.merr{flex:none}#modal-root .dlg:has(>.mb)>.merr:not(:empty){padding:.5rem 0}}
.vt-g{display:grid;grid-template-columns:1fr 1fr;gap:.1rem 1rem;align-items:start}.vt-f{min-width:0}.vt-w{grid-column:1/-1}.vt-f:not(:has(>:not([hidden]))){display:none}.vt-g>.vt-f:last-child:nth-child(odd):not(.vt-w){grid-column:1/-1}@media(min-width:760px){.dlg.vt-a{width:min(720px,100%)}}@media(max-width:759px){.vt-g{grid-template-columns:minmax(0,1fr)}}`;document.head.appendChild(s);
})();
