/* ===== V27.83 · Provincia y localidad de los clientes (distribuidoras y mayoristas que venden a todo el país) =====
   · campos Provincia (las 24 jurisdicciones) y Localidad (texto con sugerencias de las ya cargadas) en el alta y la ficha;
   · columnas Provincia / Localidad en la lista de Clientes, con «Filtrar» (localidad según la provincia elegida) y «Columnas»;
   · «Campaña WhatsApp» y «Exportar» de la pantalla Clientes trabajan sólo con los clientes del filtro de provincia/localidad;
   · importación de clientes desde Excel/CSV (Sistema → Importar / Exportar) con columnas provincia y localidad.
   Los clientes que no tienen esos datos se ven como «Sin dato». La dirección y la zona de reparto/cobranza no se tocan. */
const PROV_AR=['Buenos Aires','Catamarca','Chaco','Chubut','Ciudad Autónoma de Buenos Aires','Córdoba','Corrientes','Entre Ríos','Formosa','Jujuy','La Pampa','La Rioja','Mendoza','Misiones','Neuquén','Río Negro','Salta','San Juan','San Luis','Santa Cruz','Santa Fe','Santiago del Estero','Tierra del Fuego','Tucumán'];
const GEO_SD='Sin dato';
const geoN=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PROV_ALIAS={'caba':4,'capital federal':4,'cap fed':4,'ciudad de buenos aires':4,'ciudad autonoma de buenos aires':4,'c a b a':4,'bs as':0,'bsas':0,'pba':0,'buenos aires provincia':0,'provincia de buenos aires':0,'pcia de buenos aires':0,'gba':0,
 'tierra del fuego antartida e islas del atlantico sur':22,'tdf':22,'sgo del estero':21,'santiago':21,'stgo del estero':21,'cordoba':5,'tucuman':23,'entre rios':7,'rio negro':15,'neuquen':14};
/* devuelve la provincia con su nombre oficial, '' si viene vacía o null si no se reconoce */
function provCanon(s){const n=geoN(s).replace(/^(provincia|pcia|prov) (de )?/,'');if(!n)return '';const i=PROV_AR.findIndex(p=>geoN(p)===n);if(i>=0)return PROV_AR[i];
 if(PROV_ALIAS[n]!=null)return PROV_AR[PROV_ALIAS[n]];if(PROV_ALIAS[geoN(s)]!=null)return PROV_AR[PROV_ALIAS[geoN(s)]];return null;}
const geoTxt=v=>v?String(v):GEO_SD;
/* localidades ya cargadas (de una provincia, o todas): sugerencias del campo y para no duplicar «Oran» y «Orán» */
function geoLocs(prov){const m=new Map();(S.customers||[]).forEach(c=>{if(c.elim||!c.loc)return;if(prov&&c.prov!==prov)return;const k=geoN(c.loc);if(!m.has(k))m.set(k,c.loc);});return [...m.values()].sort((a,b)=>a.localeCompare(b,'es'));}
function locCanon(s,prov){const t=String(s??'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);if(!t)return '';const k=geoN(t);const tc=t===t.toLowerCase()?t.replace(/(^|\s)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):t;const ex=geoLocs(prov).find(x=>geoN(x)===k)||geoLocs('').find(x=>geoN(x)===k);return ex||tc;}
function geoFieldsHTML(c){const pv=c?(c.prov||''):((typeof S==='object'&&S&&S.cfg&&S.cfg.provDef)||''),lc=c&&c.loc||'';
 return `<div class="grid g2"><div><label for="cu-pv">Provincia</label><select id="cu-pv"><option value="">${GEO_SD}</option>${PROV_AR.map(p=>`<option ${p===pv?'selected':''}>${esc(p)}</option>`).join('')}</select></div>
 <div><label for="cu-lc">Localidad</label><input id="cu-lc" list="cu-lcl" maxlength="40" autocomplete="off" placeholder="Ej.: San Ramón de la Nueva Orán" value="${esc(lc)}"><datalist id="cu-lcl">${geoLocs(pv).map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div></div>
 ${c&&(c.addr||c.zone)?`<p class="sm mut" style="margin:.1rem 0 .4rem">${c.addr?'Dirección: '+esc(c.addr):''}${c.addr&&c.zone?' · ':''}${c.zone?'Zona: '+esc(c.zone):''} (se conservan)</p>`:''}`;}
function geoRead(w){const q=id=>w&&w.querySelector?w.querySelector('#'+id):$('#'+id);const s=q('cu-pv'),l=q('cu-lc');if(!s&&!l)return null;
 const prov=s?(provCanon(s.value)||''):'';return{prov,loc:l?locCanon(l.value,prov):''};}
function geoApply(c,g){if(!c||!g)return [];const chg=[];if((c.prov||'')!==g.prov)chg.push('provincia '+(g.prov||'borrada'));if((c.loc||'')!==g.loc)chg.push('localidad '+(g.loc||'borrada'));
 if(g.prov)c.prov=g.prov;else delete c.prov;if(g.loc)c.loc=g.loc;else delete c.loc;return chg;}
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='cu-pv')return;const dl=document.getElementById('cu-lcl');if(dl)dl.innerHTML=geoLocs(t.value).map(x=>`<option value="${esc(x)}">`).join('');});
/* filtro de provincia/localidad que está activo en la lista de Clientes */
function custGeoF(){const f=typeof window.vbtFilters==='function'?window.vbtFilters('clientes'):{};const o={};if(f.Provincia)o.prov=f.Provincia;if(f.Localidad)o.loc=f.Localidad;return o;}
function custGeoPass(c,f){f=f||custGeoF();if(f.prov&&geoTxt(c.prov)!==f.prov)return false;if(f.loc&&geoTxt(c.loc).slice(0,40)!==f.loc)return false;return true;}
const custGeoLbl=f=>[f.prov,f.loc].filter(Boolean).join(' · ');
/* exportación de clientes: + provincia, localidad y dirección; desde la pantalla Clientes, sólo los del filtro */
(function(){const E=typeof EXPORTS!=='undefined'&&EXPORTS.clientes;if(!E||E._geo)return;E._geo=1;const h0=E.h,r0=E.rows;
 E.h=()=>h0().concat(['provincia','localidad','direccion']);
 E.rows=()=>{const rows=r0(),L=S.customers.filter(c=>!c.elim);const f=custGeoF();const by=rows.length===L.length;
  return rows.map((r,i)=>[r,by?L[i]:null]).filter(([r,c])=>!c||custGeoPass(c,f)).map(([r,c])=>r.concat(c?[c.prov||'',c.loc||'',c.addr||'']:['','','']));};})();
/* importación de clientes (Excel/CSV): la usa Sistema → Importar / Exportar */
const IMP_CLI={t:'Clientes (con provincia y localidad)',fields:{name:{l:'Nombre o razón social',req:1,syn:['nombre','cliente','razon social','nombre o razon social','name','comercio','nombre fantasia']},last:{l:'Apellido o contacto',syn:['apellido','contacto','persona de contacto']},
 wa:{l:'WhatsApp / teléfono',req:1,syn:['whatsapp','celular','telefono','tel','movil','wa','phone']},dni:{l:'DNI',syn:['dni','documento']},taxid:{l:'CUIT',syn:['cuit','cuil','cuit cuil']},email:{l:'Correo',syn:['correo','email','mail','e mail']},
 prov:{l:'Provincia',syn:['provincia','prov','pcia','jurisdiccion','estado']},loc:{l:'Localidad',syn:['localidad','ciudad','municipio','departamento','pueblo','loc']},addr:{l:'Dirección',syn:['direccion','domicilio','calle','address']},zone:{l:'Zona',syn:['zona','zona de reparto','zona de cobranza','ruta']}},
 tpl:['nombre','apellido','whatsapp','dni','cuit','correo','provincia','localidad','direccion','zona'],ej:['Membranas del Norte (ejemplo)','','387 4111222','','','','Salta','San Ramón de la Nueva Orán','Av. Ejemplo 123','Norte'],
 eval(I,g,res,seen){const nm=g('name').replace(/[<>]/g,'').slice(0,40);const w=normWA(g('wa'));if(nm.length<2)res.errors.push('falta nombre');if(!w)res.errors.push('WhatsApp/teléfono inválido');
  const pv=provCanon(g('prov'));if(pv===null)res.errors.push('provincia «'+g('prov')+'» no reconocida (usá una de las 24)');
  const dn=normDni(g('dni'));if(g('dni')&&!dniOk(dn))res.errors.push('DNI inválido');const em=g('email');if(em&&!mailOk(em))res.errors.push('correo inválido');
  res.d={name:nm,last:g('last').replace(/[<>]/g,'').slice(0,40),wa:g('wa'),dni:dniOk(dn)?dn:'',taxid:g('taxid').replace(/\D/g,''),email:em,prov:pv||'',loc:locCanon(g('loc'),pv||''),addr:g('addr').replace(/[<>]/g,'').slice(0,120),zone:g('zone').slice(0,30)};
  const key=w||geoN(nm);if(seen.has(key))res.errors.push('duplicado dentro del archivo');seen.add(key);
  const ex=w&&S.customers.find(c=>!c.elim&&c.status!=='baja'&&normWA(c.wa)===w);if(ex){res.ex=ex;res.st=I.dup==='update'?'actualizar':'omitir';}},
 create(d){const n=custCreate({name:d.name,last:d.last,wa:d.wa,dni:d.dni,club:false,comm:false},'importacion');
  ['taxid','email','prov','loc','addr','zone'].forEach(k=>{if(d[k])n[k]=d[k];});if(typeof wsOn==='function'&&wsOn())n.channel=(typeof wsOnly==='function'&&wsOnly())||d.taxid?'mayorista':(n.channel||'minorista');return n;},
 update(ex,d){['last','taxid','email','prov','loc','addr','zone'].forEach(k=>{if(d[k])ex[k]=d[k];});if(d.dni&&!ex.dni)ex.dni=d.dni;},
 coll:()=>S.customers};
if(typeof IMP!=='undefined'&&!IMP.clientes)IMP.clientes=IMP_CLI;
