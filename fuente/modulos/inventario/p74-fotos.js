/* ===== V29.0 · Productos → «📷 Recuperar fotos» (con la nube conectada) =====
   Compara las fotos de este equipo con las de la nube y completa lo que falte de los dos lados:
   · la nube la tiene y este equipo no → la baja;  · este equipo la tiene y la nube no → la sube (queda para todos).
   No pisa ninguna foto, no vuelve a poner las que se quitaron a propósito (imgOff) y no toca precio, stock ni nada más.
   Después muestra a qué productos se les había cargado foto y no está en ningún lado: ésos hay que volver a sacarlos. */
const ftHay=x=>!!(x&&String(x.img||x||'').length>20);
async function ftTodo(q){const o=[];for(let i=0;i<20;i++){const L=await sel(q+'&limit=1000&offset='+i*1000);if(!Array.isArray(L))break;o.push(...L);if(L.length<1000)break;}return o;}
async function ftRecupera(paso){const cid=cl.comercio.id,b='registros?comercio_id=eq.'+cid;
 await cloudSync(true);if(cl.lastErr)throw new Error(cl.lastErr);
 paso('Comparando con la nube…');
 const nube=await ftTodo(b+'&coleccion=eq.prod&borrado=eq.false&datos->>img=like.data*&select=id&order=id');const tiene=new Set(nube.map(x=>x.id));
 const off=new Set((await ftTodo(b+'&coleccion=eq.prod&borrado=eq.false&datos->>imgOff=eq.true&select=id&order=id')).map(x=>x.id));
 const P=new Map(S.products.map(p=>[p.id,p]));
 const bajar=[...tiene].filter(id=>{const p=P.get(id);return p&&!ftHay(p)&&!p.imgOff&&!off.has(id);});let nb=0,ns=0;
 for(let i=0;i<bajar.length;i+=30){paso('Bajando fotos: '+Math.min(i+30,bajar.length)+' de '+bajar.length+'…');
  const L=await sel(b+'&coleccion=eq.prod&id=in.('+bajar.slice(i,i+30).map(x=>'"'+encodeURIComponent(x)+'"').join(',')+')&select=id,img:datos->>img,ts:datos->>imgTs');
  for(const r of L||[]){const p=S.products.find(x=>x.id===r.id);if(p&&!ftHay(p)&&!p.imgOff&&safeImg(r.img)){p.img=r.img;if(+r.ts)p.imgTs=+r.ts;nb++;}}}
 /* al revés: fotos que sólo están en este equipo */
 for(const p of S.products)if(ftHay(p)&&!p.imgOff&&String(p.img).startsWith('data:')&&!tiene.has(p.id)&&!off.has(p.id)){p.imgTs=Date.now();ns++;}
 if(nb||ns){audit('FOTOS_RECUPERADAS',nb+' bajadas de la nube · '+ns+' subidas desde este equipo');save();await cloudSync(true);}
 paso('Buscando fotos que falten…');
 const A=await ftTodo(b+'&coleccion=eq.audit&datos->>action=eq.FOTO_PRODUCTO&select=ts:datos->>ts,d:datos->>detail,u:datos->>user&order=id'),ult={};
 A.concat(S.audit.filter(a=>a.action==='FOTO_PRODUCTO').map(a=>({ts:a.ts,d:a.detail,u:a.user}))).forEach(a=>{const m=/^(.*) · foto (.*)$/.exec(a.d||'');if(m&&!(ult[m[1]]&&ult[m[1]].ts>=+a.ts))ult[m[1]]={ts:+a.ts,q:/quitada/.test(m[2]),u:a.u};});
 const faltan=[];for(const p of S.products){if(p.archived||p.imgOff)continue;const u=ult[p.name];if(u&&!u.q&&!prodImg(p))faltan.push({p,u});}
 return{nb,ns,faltan:faltan.sort((a,b)=>a.p.name.localeCompare(b.p.name,'es')),con:S.products.filter(p=>!p.archived&&prodImg(p)).length,sin:S.products.filter(p=>!p.archived&&!prodImg(p)).length};}
let ftBusy=false;
A.ftAbrir=()=>{if(!can('edit_products'))return toast('Sin permiso',1);if(ftBusy)return;
 const w=modal('Recuperar fotos','<p id="ft-e" role="status" aria-live="polite">Buscando…</p><div id="ft-r"></div>',{noCancel:true,okText:'Cerrar'});const e=w.querySelector('#ft-e'),r=w.querySelector('#ft-r');
 if(!cl.ready||!cl.online){e.textContent='Hace falta internet para comparar las fotos con la nube.';return;}
 ftBusy=true;ftRecupera(t=>{e.textContent=t;}).then(x=>{e.innerHTML=x.nb||x.ns?`<b>Listo.</b> ${x.nb?x.nb+(x.nb===1?' foto recuperada':' fotos recuperadas')+' de la nube. ':''}${x.ns?x.ns+' que sólo estaban en este equipo ya se guardan en la nube.':''}`:'<b>Este equipo ya tiene todas las fotos guardadas en la nube.</b>';
  r.innerHTML=`<p class="sm mut">${x.con.toLocaleString('es-AR')} productos con foto · ${x.sin.toLocaleString('es-AR')} sin foto.</p>${x.faltan.length?`<h4 style="margin:.8rem 0 .3rem">${x.faltan.length===1?'A éste se le cargó foto y ya no está':'A estos '+x.faltan.length+' se les cargó foto y ya no está'}</h4><p class="sm mut" style="margin:0 0 .4rem">No hay copia en la nube. Tocá «Recuperar fotos» también en el equipo donde se sacaron; si ahí tampoco están, hay que volver a sacarlas.</p><div style="max-height:40vh;overflow:auto">${x.faltan.map(({p,u})=>`<div class="row" style="gap:.6rem;padding:.35rem 0;border-bottom:1px solid var(--line)"><span class="sp"><b>${esc(p.name)}</b><br><span class="sm mut">${esc(fmtDT(u.ts))} · ${esc(u.u||'')}</span></span><button class="btn sm" data-act="ftEdit" data-id="${esc(p.id)}">Cargar foto</button></div>`).join('')}</div>`:''}`;
  if(curScreen==='inventario'&&(x.nb||x.ns)){const y=scrollY;rerender();scrollTo(0,y);}}).catch(x=>{e.textContent='No se pudo completar: '+String(x&&x.message||x).slice(0,140)+'. No se borró nada; probá de nuevo.';}).finally(()=>{ftBusy=false;});};
A.ftEdit=el=>{$$('#modal-root .ov').forEach(w=>w.querySelector('#ft-r')&&w.remove());A.pedit(el);};
if(SCREENS.inventario){const _r=SCREENS.inventario.render;SCREENS.inventario.render=function(){const h=_r.apply(this,arguments);if(typeof h!=='string'||typeof cl==='undefined'||!cl.ready)return h;const k='<button class="btn gold" data-act="pedit" data-id="">';return h.includes(k)?h.replace(k,'<button class="btn" data-act="ftAbrir">📷 Recuperar fotos</button>'+k):h;};}
