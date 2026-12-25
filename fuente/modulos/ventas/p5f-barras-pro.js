/* ===== V27.67 · Barra superior y menú lateral más limpios =====
   Barra: estado único (Caja · Operativo), un solo botón de tema, Asistente / Instalar app / Ver menú público sólo con ícono.
   Menú: usuario conectado con «Salir» al pie y «Desarrollado por Vincular Business» en una línea (WhatsApp + Mi portal).
   Sólo reordena lo que ya se dibuja: no cambia permisos, rutas ni acciones. */
(function(){
if(typeof showPanel!=='function'||typeof A==='undefined')return;
const PORTAL_URL='https://raveholding.github.io/PortalSVB/';
const CSS=`
#top .bp-ic{width:40px;height:40px;padding:0!important;display:inline-flex;align-items:center;justify-content:center;border-radius:11px;font-size:17px;line-height:1}
#top .app-inst span{display:none}#top .app-inst{font-size:0}#top .app-inst::before{content:"📲";font-size:17px}
#top a.bp-ic{color:inherit;text-decoration:none}#top a.bp-ic svg,#top a.bp-ic svg *{fill:none!important;stroke:currentColor}
#top .bp-st{font-weight:600;white-space:nowrap}
#side .bp-foot{position:sticky;bottom:-1rem;margin:1rem -.7rem -1rem;padding:.7rem;background:inherit;border-top:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:.55rem;z-index:2}
#side .bp-user{display:flex;align-items:center;gap:.6rem;padding:.45rem;border-radius:12px;background:rgba(255,255,255,.06)}
#side .bp-av{width:34px;height:34px;border-radius:50%;background:#c9963e;color:#1b1814;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}
#side .bp-nm{flex:1;min-width:0;line-height:1.25}#side .bp-nm b{display:block;color:#fff;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#side .bp-nm span{font-size:.75rem;color:#a99f8f;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#side .bp-out{width:36px;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:transparent;color:#e9e4da;cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;padding:0}
#side .bp-out:hover{background:rgba(255,255,255,.1)}
#side .bp-dev{display:flex;align-items:center;justify-content:space-between;gap:.4rem;font-size:.66rem;color:#8d8372;padding:0 .2rem}
#side .bp-dev>span:first-child{flex:1;min-width:0;line-height:1.3}#side .bp-dev b{color:#b9b09e;font-weight:600}
#side .bp-dev a{height:28px;border:1px solid rgba(255,255,255,.18);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;padding:0 .55rem;color:#e9e4da;font-weight:600;font-size:.7rem;text-decoration:none;gap:.3rem;background:transparent;white-space:nowrap}
#side .bp-dev a.wa{color:#4cd48a;width:28px;padding:0;font-size:.9rem}#side .bp-dev a:hover{background:rgba(255,255,255,.1)}
`;
function ensureCss(){if(document.getElementById('bp-css'))return;const s=document.createElement('style');s.id='bp-css';s.textContent=CSS;document.head.appendChild(s);}
const eff=()=>{try{return typeof themeEff==='function'?themeEff():(document.documentElement.dataset.theme||'dark');}catch(e){return 'dark';}};
const esc2=t=>typeof esc==='function'?esc(t):String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function fixTop(){const t=document.getElementById('top');if(!t||t.querySelector('.bp-th')||typeof user==='undefined'||!user)return;
 const tags=[...t.querySelectorAll(':scope>.tag')];const cj=tags.find(x=>/^caja/i.test(x.textContent.trim()));const op=tags.find(x=>/operativo|apis externas/i.test(x.textContent));
 if(cj&&op&&cj!==op){const bad=op.classList.contains('bad');const p=document.createElement('span');p.className='tag bp-st '+(bad?'bad':cj.classList.contains('ok')?'ok':'warn');p.textContent=cj.textContent.trim()+' · '+op.textContent.trim();cj.replaceWith(p);op.remove();}
 t.querySelectorAll('.ux-av,[data-act=logout]').forEach(x=>x.remove());
 const seg=t.querySelector('.th-seg');if(seg){const d=eff()==='dark';const b=document.createElement('button');b.type='button';b.className='btn sm bp-ic bp-th';b.dataset.act='bpTheme';b.setAttribute('aria-label','Cambiar tema claro u oscuro');b.title=d?'Pasar a tema claro':'Pasar a tema oscuro';b.textContent=d?'☀️':'🌙';seg.replaceWith(b);}
 const as=t.querySelector('#as-open');if(as){as.classList.add('bp-ic');as.textContent='✨';as.setAttribute('aria-label','Asistente');as.title='Asistente';}
 const ai=t.querySelector('.app-inst');if(ai){ai.classList.add('bp-ic');ai.setAttribute('aria-label','Instalar app');}
 const mn=t.querySelector('a[href="#menu"]');if(mn){mn.classList.add('bp-ic');mn.textContent='🌐';mn.setAttribute('aria-label','Ver menú público');mn.title='Ver menú público';}
 const sr=t.querySelector('.ux-search');if(sr)sr.style.order='';}
function fixSide(){const s=document.getElementById('side');if(!s||s.querySelector('.bp-foot')||typeof user==='undefined'||!user)return;
 const secs=[...s.querySelectorAll('.sec')];const dv=secs.find(x=>/desarrollado por/i.test(x.textContent));
 if(dv){let n=dv.nextElementSibling;dv.remove();if(n&&n.tagName==='DIV'&&/VINCULAR|Celular/i.test(n.textContent))n.remove();}
 const cj=(typeof S!=='undefined'&&S.tenant&&S.tenant.caja)?' · Caja '+S.tenant.caja:'';
 const wa=typeof vbWa==='function'?vbWa():'https://wa.me/5493874484132';
 const nm=String(user.name||'?').trim();const cap=t=>{t=String(t||'').trim();if(!t)return t;if(t===t.toUpperCase())t=t.toLowerCase();return t.replace(/(^|\s)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());};
 const f=document.createElement('div');f.className='bp-foot';
 f.innerHTML=`<div class="bp-user"><span class="bp-av" aria-hidden="true">${esc2(nm.charAt(0).toUpperCase())}</span><span class="bp-nm"><b>${esc2(cap(nm))}</b><span>${esc2(cap(user.role||''))}${esc2(cj)}</span></span><button type="button" class="bp-out" data-act="logout" aria-label="Cerrar sesión" title="Cerrar sesión">🚪</button></div>
 <div class="bp-dev"><span>Desarrollado por <b>Vincular Business</b></span><span style="display:flex;gap:.3rem"><a class="wa" href="${wa}" target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" width="16" height="16" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a><a href="${PORTAL_URL}" target="_blank" rel="noopener noreferrer" title="Portal del cliente de Vincular Business">🙋 Mi portal</a></span></div>`;
 s.appendChild(f);}
function pro(){try{ensureCss();fixTop();fixSide();}catch(e){}}
A.bpTheme=()=>{const n=eff()==='dark'?'light':'dark';if(A.themeSet)A.themeSet({dataset:{t:n}});setTimeout(()=>{const t=document.getElementById('top');const b=t&&t.querySelector('.bp-th');if(b){const d=eff()==='dark';b.textContent=d?'☀️':'🌙';b.title=d?'Pasar a tema claro':'Pasar a tema oscuro';}},30);};
const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);pro();return r;};
const mo=new MutationObserver(()=>pro());
function arm(){['top','side'].forEach(i=>{const e=document.getElementById(i);if(e)mo.observe(e,{childList:true});});pro();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm);else arm();
})();
