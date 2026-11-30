/* ===== V27.47 · Datos fiscales en el pie de la tienda (sólo Almacén RAVE) =====
   Legal y cumplimiento → «Datos fiscales del sitio»: razón social, CUIT, condición de IVA, teléfono, correo y el enlace del
   QR de Data Fiscal que da ARCA (Formulario 960/D, «Data Fiscal»). Se publican con el menú (pubSite().fiscal) y el pie muestra
   razón social, CUIT, contacto, el QR de Data Fiscal y el botón de arrepentimiento (10 días corridos). */
const DF_HOSTS=/^https:\/\/([a-z0-9-]+\.)*(afip\.gob\.ar|arca\.gob\.ar)\//i;
function fiscalCfg(){return S.cfg.fiscal||(S.cfg.fiscal={df:'',email:''});}
function pubFiscal(){const f=fiscalCfg(),t=S.tenant||{};const cuit=String(t.cuit||'').replace(/\D/g,'');
 const df=DF_HOSTS.test(f.df||'')?String(f.df).slice(0,300):'';let qr='';
 try{if(df&&typeof QR!=='undefined'){const m=QR.encode(df);if(m&&m.length){const n=m.length,q=4,sz=n+q*2;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])d+=`M${x+q} ${y+q}h1v1h-1z`;qr=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sz} ${sz}" shape-rendering="crispEdges" role="img" aria-label="QR Data Fiscal"><rect width="${sz}" height="${sz}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;}}}catch(e){qr='';}
 return{razon:String(t.legal||t.name||'').slice(0,120),cuit:cuit.length===11?cuit.slice(0,2)+'-'+cuit.slice(2,10)+'-'+cuit.slice(10):'',iva:String(t.iva||'').slice(0,60),
  tel:String(t.phone||'').slice(0,40),email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email||'')?String(f.email).slice(0,80):'',df,qr};}
function fiscalCardHTML(){const f=fiscalCfg(),t=S.tenant||{};
 return `<div class="card" id="fis-card" style="margin-top:1rem"><h3>Datos fiscales del sitio</h3><p class="sm mut" style="margin-top:0">Se muestran en el pie de la tienda junto al QR de Data Fiscal de ARCA y el botón de arrepentimiento. Para que la web los muestre, tocá <b>Publicar</b> en el menú.</p>
 <div class="grid g2"><div><label for="fis-rs">Razón social</label><input id="fis-rs" maxlength="120" value="${esc(t.legal||'')}"></div><div><label for="fis-cuit">CUIT</label><input id="fis-cuit" inputmode="numeric" maxlength="13" value="${esc(t.cuit||'')}" placeholder="20-12345678-9"></div>
 <div><label for="fis-iva">Condición frente al IVA</label><input id="fis-iva" maxlength="60" value="${esc(t.iva||'')}" placeholder="Responsable Inscripto / Monotributo"></div><div><label for="fis-tel">Teléfono de contacto</label><input id="fis-tel" maxlength="40" value="${esc(t.phone||'')}"></div>
 <div><label for="fis-mail">Correo de contacto</label><input id="fis-mail" type="email" maxlength="80" value="${esc(f.email||'')}"></div>
 <div><label for="fis-df">Enlace del QR de Data Fiscal (ARCA)</label><input id="fis-df" maxlength="300" value="${esc(f.df||'')}" placeholder="https://servicios1.afip.gob.ar/clavefiscal/qr/response.aspx?qr=…"></div></div>
 <p class="sm mut">El enlace lo da ARCA en el servicio <b>«Data Fiscal»</b> (con clave fiscal): al dar de alta el sitio web te entrega el código QR; copiá su dirección (empieza con https://…afip.gob.ar o arca.gob.ar). [VERIFICAR] con tu contador.</p>
 <div class="row" style="gap:.5rem"><button class="btn gold" data-act="fisSave">Guardar datos fiscales</button></div></div>`;}
A.fisSave=()=>{if(!can('config'))return toast('Sin permiso',1);const rs=val('fis-rs').trim(),cuit=val('fis-cuit').replace(/\D/g,''),df=val('fis-df').trim(),mail=val('fis-mail').trim();
 if(cuit&&(cuit.length!==11||(typeof arcaCuitOk==='function'&&!arcaCuitOk(cuit))))return toast('El CUIT no es válido (11 números con su dígito verificador).',1);
 if(df&&!DF_HOSTS.test(df))return toast('El enlace de Data Fiscal tiene que ser de ARCA (afip.gob.ar o arca.gob.ar).',1);
 if(mail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))return toast('El correo no es válido.',1);
 S.tenant.legal=rs;S.tenant.cuit=cuit;S.tenant.iva=val('fis-iva').trim();S.tenant.phone=val('fis-tel').trim();const f=fiscalCfg();f.df=df;f.email=mail;
 audit('DATOS_FISCALES_SITIO',(rs||'—')+' · CUIT '+(cuit||'—')+(df?' · con QR Data Fiscal':''));save();if(typeof pubRefresh==='function')pubRefresh();toast('Guardado. Tocá «Publicar» en el menú para que se vea en la web.');rerender();};
{const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);try{if(curScreen==='legal'&&!$('#fis-card')){const v=$('#view');const c=v&&v.querySelector('.card');const box=document.createElement('div');box.innerHTML=fiscalCardHTML();if(c)c.parentNode.insertBefore(box.firstChild,c);else if(v)v.appendChild(box.firstChild);}}catch(e){}return r;};}
