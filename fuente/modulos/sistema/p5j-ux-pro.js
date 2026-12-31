/* ===== V27.70 · Diseño UX unificado en todas las pantallas (Vincular Business) =====
   Capa de presentación: no cambia datos, cálculos ni permisos. Usa los colores del cliente (variables --gold, --ink, --line…),
   así Almacén RAVE conserva su naranja/negro y cada demo su paleta.
   · Íconos de color de cada módulo y función (los mismos del menú lateral) en el menú, las solapas y los botones de acción.
   · Encabezados, tarjetas, filtros, tablas y botones parejos; acciones de cada fila en una sola línea.
   · Inventario: miniatura del producto y barra de stock.
   · Ventanas: cruz para cerrar, pie fijo, campos con «$» y unidad, casillas agrupadas en un recuadro, botón de borrar en rojo. */
(function(){
if(typeof document==='undefined'||window.__vbUxPro)return;window.__vbUxPro=1;
const EMO=Object.assign({vender:'🛒',inicio:'📊',launch:'🚀',centro:'✨',caja:'💵',presup:'📝',eventos:'🎉',mayor:'🧾',pedidos:'🛵',reparto:'🚚',copiloto:'🗺️',stock:'📦',inventario:'📦',
 precios:'🏷️',mermas:'♻️',cambios:'🔁',proveedores:'🤝',club:'⭐',clientes:'👥',crm:'💬',botwa:'🤖',push:'🔔',finanzas:'💰',contable:'📒',personal:'🕒',rrhh:'💼',tareas:'✅',portal:'🙋',
 vales:'🎟️',seguridad:'🛡️',menuadmin:'🌐',legal:'⚖️',config:'⚙️',modulos:'🧩',roles:'🔐',auditoria:'🕵️',integ:'🔌',impex:'📤',dispositivos:'🖨️',nube:'☁️',copias:'💾',vbconsola:'🛠️',
 portalb2b:'🏪',cajasx:'🏬',arqueo:'🧮',cierres:'🗂️',fidel:'⭐',cupones:'🎟️',monedero:'👛',fidplus:'🎂',pedidosv:'🧾',preventa:'📋',acopios:'📦',carga:'🚛',torre:'🗼',equipo:'📍',
 devoluciones:'↩️',inventariof:'📋',depositos:'🏬',etiquetas:'🏷️',estudio:'🖌️',cartelera:'📺',tv:'📺',compras:'🛍️',agenda:'📅',turnos:'📅',reservas:'📅',mesas:'🍽️',cocina:'👨‍🍳',
 delivery:'🛵',balanza:'⚖️',socios:'🏋️',clases:'🗓️',historia:'🩺',pacientes:'🩺',recetas:'🧾',talleres:'🔧',ordenes:'🔧',combos:'🎁',promos:'🔥',reportes:'📈',informes:'📈'},
 typeof QS_EMO!=='undefined'?QS_EMO:{});
window.VB_EMO=EMO;
/* botones de acción: el primer verbo decide el ícono */
const BTN=[[/^exportar\s+csv/i,'📄'],[/^exportar\s+(a\s+)?excel/i,'📊'],[/^(exportar|descargar)/i,'⬇️'],[/^importar/i,'📥'],[/^imprimir|^reimprimir/i,'🖨️'],
 [/^editar|^modificar|^cambiar/i,'✏️'],[/^(eliminar|borrar|quitar|anular)/i,'🗑️'],[/^publicar/i,'🚀'],[/^ver\s+men[uú]/i,'👁️'],[/^ver\s+(c[oó]mo|vista)/i,'👁️'],
 [/^ver\s+detalle|^ver\s+ventas|^ver\b/i,'🔎'],[/^(guardar|grabar)/i,'💾'],[/^copiar/i,'📋'],[/whatsapp/i,'💬'],[/^(buscar)/i,'🔍'],
 [/^(\+|nuev[oa]|agregar|añadir|crear|alta)/i,'➕'],[/^cerrar\s+caja|^cerrar\s+y\s+sellar|^cerrar\s+todas/i,'🔒'],[/^abrir\s+caja/i,'🔓'],[/^cobrar/i,'💳'],
 [/^(actualizar|recargar|sincronizar)/i,'🔄'],[/^(enviar|mandar|compartir)/i,'📤'],[/^(configurar|ajustes)/i,'⚙️'],[/^historial/i,'🕘'],[/^(subir|cargar)\s+(foto|imagen)/i,'📷'],
 [/^escanear/i,'📷'],[/^(stock|ajustar\s+stock)$/i,'📦'],[/^productos$/i,'🛍️'],[/^(ingreso)$/i,'➕'],[/^(egreso)$/i,'➖'],[/^traspasar/i,'🔀'],[/^(corte\s+x)/i,'🧾'],[/^(llamar)/i,'📞'],
 [/^(correo|mail|email)/i,'✉️'],[/^(regularizar)/i,'🛠️'],[/^(duplicar|clonar)/i,'🧬'],[/^(archivar)/i,'🗄️'],[/^(restaurar|recuperar)/i,'♻️'],[/^(filtrar|filtros)/i,'🔎'],[/^(liquidar)/i,'🧾']];
const CSS=`
/* ---- botones ---- */
#view .btn,.dlg .btn{border-radius:11px;font-weight:600;letter-spacing:.005em;box-shadow:0 1px 0 rgba(0,0,0,.03);transition:background .12s,border-color .12s,box-shadow .12s,transform .05s}
#view .btn:hover,.dlg .btn:hover{border-color:var(--gold,#C8963E);box-shadow:0 2px 8px rgba(0,0,0,.07)}
#view .btn:active,.dlg .btn:active{transform:translateY(1px)}
#view .btn.gold,.dlg .btn.gold{box-shadow:0 2px 10px color-mix(in srgb,var(--gold,#C8963E) 35%,transparent)}
.ux-bi{display:inline-block;flex:none;font-size:1.02em;line-height:1;margin-right:.05rem;font-style:normal}
.btn.sm .ux-bi{font-size:.95em}
#view .btn.ux-del,.dlg .btn.ux-del{color:#c0392b;border-color:color-mix(in srgb,#c0392b 45%,var(--line,#ddd));background:var(--card,#fff)}
#view .btn.ux-del:hover,.dlg .btn.ux-del:hover{background:color-mix(in srgb,#c0392b 9%,var(--card,#fff));border-color:#c0392b}
#view .btn.red,#view .btn.danger,.dlg .btn.red,.dlg .btn.danger{background:var(--card,#fff);color:#c0392b;border-color:color-mix(in srgb,#c0392b 55%,var(--line,#ddd))}
#view .btn.red:hover,#view .btn.danger:hover,.dlg .btn.red:hover,.dlg .btn.danger:hover{background:#c0392b;color:#fff}
/* ---- encabezado de pantalla ---- */
#view>.row:first-of-type,#view>.ux-tabs+.row,#view .row:has(>h1){align-items:center;gap:.5rem .6rem}
#view h1{letter-spacing:-.01em}
/* ---- solapas con ícono ---- */
.ux-tabs a .ux-ti{margin-right:.35rem;font-size:1.02em;line-height:1}
.ux-tabs a{display:inline-flex;align-items:center}
/* ---- tarjetas ---- */
#view .card{border-radius:16px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 6px 18px rgba(0,0,0,.04)}
#view .card>h3:first-child,#view .card>.row:first-child>h3{letter-spacing:-.005em}
/* ---- campos ---- */
#view input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),#view select,.dlg input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),.dlg select,.dlg textarea{border-radius:11px}
#view input:focus-visible,#view select:focus-visible,.dlg input:focus-visible,.dlg select:focus-visible,.dlg textarea:focus-visible{outline:2px solid color-mix(in srgb,var(--gold,#C8963E) 70%,transparent);outline-offset:1px}
.ux-affix{display:flex;align-items:stretch;width:100%;border:1px solid var(--line,#ddd);border-radius:11px;background:var(--card,#fff);overflow:hidden}
.ux-affix:focus-within{border-color:var(--gold,#C8963E);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold,#C8963E) 22%,transparent)}
.ux-affix>input{border:0!important;border-radius:0!important;flex:1;min-width:0;box-shadow:none!important;outline:none!important;background:transparent!important}
.ux-affix>span{display:flex;align-items:center;padding:0 .75rem;color:var(--mut,#7a7468);font-weight:600;background:color-mix(in srgb,var(--line,#ddd) 35%,transparent);white-space:nowrap;font-size:.92rem}
.ux-affix>span.pre{border-right:1px solid var(--line,#ddd)}.ux-affix>span.suf{border-left:1px solid var(--line,#ddd)}
/* ---- casillas agrupadas ---- */
.ux-chkbox{border:1px solid var(--line,#ddd);border-radius:14px;padding:.55rem .8rem;margin:.6rem 0;background:color-mix(in srgb,var(--card,#fff) 92%,var(--line,#ddd))}
.ux-chkbox>label.chk{margin:.25rem 0}
/* ---- tablas ---- */
#view .tw table tbody tr{transition:background .1s}
#view .tw table tbody tr:hover{background:color-mix(in srgb,var(--gold,#C8963E) 6%,transparent)}
#view td.ux-acts{white-space:nowrap}
#view td.ux-acts>.ux-actw{display:inline-flex;align-items:center;gap:.35rem;flex-wrap:nowrap;justify-content:flex-end}
#view td.ux-acts .btn{min-height:38px;min-width:38px}
/* ---- inventario: miniatura y barra de stock ---- */
.ux-th{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:10px;border:1px solid var(--line,#ddd);background:color-mix(in srgb,var(--rc,#999) 14%,var(--card,#fff));overflow:hidden;font-weight:700;color:var(--rc,#777);font-size:.95rem;margin-right:.6rem;vertical-align:middle}
.ux-th img{width:100%;height:100%;object-fit:cover}
/* V29.0 · la celda sigue siendo celda (con «flex» quedaba más baja que la fila y la línea se cortaba) */
@media(min-width:761px){td.rb.ux-has-th{min-width:230px}td.rb.ux-has-th>.ux-tx{display:inline-block;vertical-align:middle;max-width:calc(100% - 3.6rem)}}
td.rb.ux-has-th>.ux-tx{min-width:0}
.ux-sbar{display:flex;gap:2px;margin-top:4px;justify-content:flex-end}
.ux-sbar i{width:6px;height:9px;border-radius:2px;background:color-mix(in srgb,var(--line,#ddd) 80%,transparent)}
.ux-sbar.ok i.on{background:#2ea05a}.ux-sbar.low i.on{background:#e39a1c}.ux-sbar.zero i.on,.ux-sbar.neg i.on{background:#d1443a}
/* ---- ventanas ---- */
.dlg{border-radius:20px!important}
.dlg{position:relative}.dlg>h3{padding-right:2.6rem!important}
.ux-x{position:absolute;top:.85rem;right:.85rem;z-index:2;width:36px;height:36px;border-radius:10px;border:0;background:transparent;color:var(--mut,#777);font-size:1.1rem;cursor:pointer;display:grid;place-items:center}
.ux-x:hover{background:color-mix(in srgb,var(--line,#ddd) 60%,transparent);color:var(--ink,#222)}
.dlg>.mf{border-top:1px solid var(--line,#e5e0d8)}
.dlg .mb label:not(.chk){font-weight:600}
/* ---- enlaces con forma de botón ---- */
#view a.btn,.dlg a.btn{text-decoration:none!important;color:inherit}
#view a.btn.gold{color:var(--gold-ink,inherit)}
/* ---- interruptor (secciones del menú) ---- */
.ux-sw{display:inline-flex!important;align-items:center;gap:.5rem;cursor:pointer;font-weight:600;font-size:.88rem}
.ux-sw input,label.chk.ux-sw input[type=checkbox]{appearance:none!important;-webkit-appearance:none!important;width:42px!important;height:24px!important;min-width:42px!important;padding:0!important;border:0!important;accent-color:auto;border-radius:999px;background:color-mix(in srgb,var(--line,#ccc) 90%,#888)!important;position:relative;overflow:visible;cursor:pointer;flex:none;margin:0;transition:background .15s}
.ux-sw input::before{display:none!important}.ux-sw input::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .15s}
.ux-sw input:checked,label.chk.ux-sw input[type=checkbox]:checked{background:#2ea05a!important}.ux-sw input:checked::after{left:21px}
.ux-sw input:focus-visible{outline:2px solid var(--gold,#C8963E);outline-offset:2px}
.ux-mth{display:inline-flex;gap:4px;margin-right:.2rem}
.ux-mth .ux-th{width:46px;height:46px;margin:0}
/* ---- Menú público: tarjetas de configuración + vista previa en celular ---- */
#ux-secnav.ux-mcfg{border:1px solid var(--line,#ddd);border-radius:16px;padding:1rem;background:var(--card,#fff);box-shadow:0 1px 2px rgba(0,0,0,.04),0 6px 18px rgba(0,0,0,.04);margin:0 0 1rem}
.ux-mcfg-h{display:flex;align-items:baseline;gap:.6rem;flex-wrap:wrap;margin:0 0 .75rem}.ux-mcfg-h b{font-size:1.05rem}.ux-mcfg-h .sm{color:var(--mut,#777)}
.ux-mcfg-bar{flex:1 1 120px;max-width:220px;height:7px;border-radius:99px;background:color-mix(in srgb,var(--line,#ddd) 80%,transparent);overflow:hidden;align-self:center}
.ux-mcfg-bar i{display:block;height:100%;background:var(--gold,#C8963E);border-radius:99px}
#ux-secnav.ux-mcfg .ux-chips{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.6rem;overflow:visible!important;flex-wrap:wrap!important}
#ux-secnav.ux-mcfg .ux-chip{display:flex!important;align-items:flex-start;gap:.65rem;text-align:left;white-space:normal;min-height:76px;padding:.75rem .8rem;border-radius:14px;border:1px solid var(--line,#ddd);background:var(--card,#fff);height:auto}
#ux-secnav.ux-mcfg .ux-chip.on{border-color:var(--gold,#C8963E);background:color-mix(in srgb,var(--gold,#C8963E) 10%,var(--card,#fff));box-shadow:inset 0 0 0 1px var(--gold,#C8963E)}
#ux-secnav.ux-mcfg .ux-chip:hover{border-color:var(--gold,#C8963E)}
.ux-mc-i{font-size:1.35rem;line-height:1;flex:none;width:1.8rem;text-align:center}
.ux-mc-t{display:flex;flex-direction:column;gap:.2rem;min-width:0}.ux-mc-t b{font-size:.92rem;line-height:1.2}
.ux-mc-s{overflow-wrap:anywhere;font-size:.78rem;color:var(--mut,#777);font-weight:500}.ux-mc-s.ok{color:#1f8f50;font-weight:600}.ux-mc-s.warn{color:#b8730c;font-weight:600}
@media(min-width:1280px){#view.ux-mpv{padding-right:356px;position:relative}
 .ux-mpv-side{position:absolute;top:0;right:0;bottom:0;width:336px}
 .ux-phone-w{position:sticky;top:84px;display:flex;flex-direction:column;align-items:center;gap:.5rem}
 .ux-phone-w h4{margin:0;font-size:.9rem;display:flex;align-items:center;gap:.5rem;width:100%;justify-content:center}
 .ux-phone{width:310px;height:630px;border-radius:44px;background:#111;padding:12px;box-shadow:0 18px 50px rgba(0,0,0,.28);position:relative}
 .ux-phone::before{content:'';position:absolute;top:18px;left:50%;transform:translateX(-50%);width:90px;height:22px;border-radius:14px;background:#111;z-index:2}
 .ux-phone-s{width:100%;height:100%;border-radius:33px;overflow:hidden;background:#fff;position:relative}
 .ux-phone iframe{border:0;width:375px;height:795px;transform:scale(.7627);transform-origin:0 0;background:#fff}
 .ux-phone-w .btn{min-height:34px}}
@media(max-width:1279px){.ux-mpv-side{display:none}}
@media(max-width:600px){#ux-secnav.ux-mcfg .ux-chips{grid-template-columns:1fr 1fr}#ux-secnav.ux-mcfg .ux-chip{min-height:64px;padding:.6rem .6rem;gap:.45rem}.ux-mc-i{font-size:1.15rem;width:1.4rem}.ux-mc-t b{font-size:.84rem}}
/* ---- instalar app: visible también en el celular ---- */
@media(max-width:900px){#top .app-inst:not([hidden]){display:inline-flex!important;align-items:center;justify-content:center}}
/* ==== V27.72 · diseño nuevo en todas las pantallas (mismo lenguaje que Menú público) ==== */
/* encabezado con ícono del módulo */
.ux-h1i{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:14px;margin-right:.7rem;vertical-align:middle;flex:none;
 background:color-mix(in srgb,var(--gold,#C8963E) 14%,var(--card,#fff));border:1px solid color-mix(in srgb,var(--gold,#C8963E) 30%,var(--line,#ddd));font-size:1.45rem;line-height:1}
.ux-h1i img.fe{width:28px;height:28px;vertical-align:middle}
#view h1.ux-h1{display:flex;align-items:center}
#view p.ux-desc{margin-left:calc(46px + .7rem)}
@media(max-width:700px){.ux-h1i{width:38px;height:38px;border-radius:12px;margin-right:.55rem}.ux-h1i img.fe{width:22px;height:22px}#view p.ux-desc{margin-left:0}}
/* indicadores (KPI) */
#view .card.ux-k{position:relative;padding:1rem 1rem .95rem;border-radius:16px;overflow:hidden}
#view .card.ux-k::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--gold,#C8963E);opacity:.85}
#view .card.ux-k>b{font-weight:800;letter-spacing:-.02em}
#view .card.ux-k.ux-kh>span,#view .card.ux-k.ux-kh>b{padding-right:2.6rem;display:block}
#view .card.kpi{position:relative;padding:1rem 1rem .95rem;border-radius:16px;gap:.25rem;text-align:left;transition:transform .12s,box-shadow .12s,border-color .12s;overflow:hidden}
#view .card.kpi::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--gold,#C8963E);opacity:.85}
#view button.card.kpi:hover,#view a.card.kpi:hover{transform:translateY(-1px);border-color:var(--gold,#C8963E);box-shadow:0 8px 22px rgba(0,0,0,.08)}
#view .card.kpi>b{font-family:inherit!important;font-weight:800;letter-spacing:-.02em;font-size:1.65rem;line-height:1.15}
#view .card.kpi>span{font-size:.8rem}
.ux-ki{position:absolute;top:.8rem;right:.85rem;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--gold,#C8963E) 12%,var(--card,#fff));font-size:1.15rem}
.ux-ki img.fe{width:22px;height:22px}
#view .card.kpi.ux-kh>b,#view .card.kpi.ux-kh>span{padding-right:2.6rem}
/* tarjetas con encabezado (ícono + título + línea) */
#view .card>.row:first-child>h3.ux-ch{display:flex;align-items:center;gap:.55rem}
#view .card>h3.ux-ch:first-child{display:flex;align-items:center;gap:.55rem;margin:-.15rem 0 .8rem;padding-bottom:.7rem;border-bottom:1px solid var(--line,#e5e0d8)}
.ux-ci{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;flex:none;background:color-mix(in srgb,var(--gold,#C8963E) 12%,var(--card,#fff));font-size:1rem}
.ux-ci img.fe{width:19px;height:19px}
/* solapas internas (Finanzas, Personal, RR.HH.…) como las de arriba */
#view .hr-tabs,#view .ux-seg{display:flex;flex-wrap:wrap;gap:.25rem;border-bottom:1px solid var(--line,#e5e0d8);padding-bottom:0;margin:.4rem 0 1.1rem}
#view .hr-tabs button,#view .ux-seg>.btn{min-height:42px;border:0!important;border-radius:10px 10px 0 0!important;background:transparent!important;color:var(--mut,#777)!important;box-shadow:none!important;padding:.45rem .85rem;font-weight:600;position:relative}
#view .hr-tabs button:hover,#view .ux-seg>.btn:hover{color:var(--ink,#222)!important;background:color-mix(in srgb,var(--line,#ddd) 35%,transparent)!important}
#view .hr-tabs button.on,#view .ux-seg>.btn.on{color:var(--ink,#222)!important}
#view .hr-tabs button.on::after,#view .ux-seg>.btn.on::after{content:'';position:absolute;left:.5rem;right:.5rem;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:var(--gold,#C8963E)}
@media(max-width:700px){#view .hr-tabs,#view .ux-seg{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}#view .hr-tabs::-webkit-scrollbar,#view .ux-seg::-webkit-scrollbar{display:none}#view .hr-tabs button,#view .ux-seg>.btn{white-space:nowrap;flex:none}}
/* avisos */
#view .warnbox,#view .okbox,#view .errbox,.dlg .warnbox,.dlg .okbox,.dlg .errbox{display:flex;gap:.6rem;align-items:flex-start;border-radius:14px;padding:.75rem .9rem}
.ux-ai{flex:none;font-size:1.05rem;line-height:1.3}.ux-ai img.fe{width:20px;height:20px;vertical-align:-.3em}
.ux-at{flex:1;min-width:0}
/* accesos de secciones (páginas largas) como tarjetas, igual que Menú público */
#ux-secnav.ux-gcfg{border:1px solid var(--line,#ddd);border-radius:16px;padding:1rem;background:var(--card,#fff);box-shadow:0 1px 2px rgba(0,0,0,.04),0 6px 18px rgba(0,0,0,.04);margin:0 0 1rem}
#ux-secnav.ux-gcfg .ux-chips{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:.6rem;overflow:visible!important;flex-wrap:wrap!important}
#ux-secnav.ux-gcfg .ux-chip{display:flex!important;align-items:flex-start;gap:.65rem;text-align:left;white-space:normal;min-height:68px;padding:.7rem .8rem;border-radius:14px;border:1px solid var(--line,#ddd);background:var(--card,#fff);height:auto}
#ux-secnav.ux-gcfg .ux-chip.on{border-color:var(--gold,#C8963E);background:color-mix(in srgb,var(--gold,#C8963E) 10%,var(--card,#fff));box-shadow:inset 0 0 0 1px var(--gold,#C8963E)}
#ux-secnav.ux-gcfg .ux-chip:hover{border-color:var(--gold,#C8963E)}
@media(max-width:600px){#ux-secnav.ux-gcfg .ux-chips{grid-template-columns:1fr 1fr}#ux-secnav.ux-gcfg .ux-chip{min-height:60px;padding:.55rem;gap:.45rem}}
/* V27.83 · celular (390 px): los accesos del Resumen y de las páginas largas en dos columnas que no se salen del ancho
   (antes cada capa de rubro lo parchaba con CSS propio); acciones de las filas y tarjetas de números que se acomodan */
@media(max-width:600px){#ux-secnav .ux-chips{max-width:100%}#ux-secnav.ux-gcfg .ux-chips,#ux-secnav.ux-mcfg .ux-chips{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 #ux-secnav .ux-chip{min-width:0;max-width:100%}#ux-secnav.ux-gcfg .ux-chip *,#ux-secnav.ux-mcfg .ux-chip *{overflow-wrap:anywhere;min-width:0}
 #view .ux-actw{flex-wrap:wrap;max-width:100%;row-gap:.4rem}#view .ux-actw>*{max-width:100%}#view .kpi{min-width:0}#view .kpi *{overflow-wrap:anywhere}#view .kpi.ux-kh>b{font-size:clamp(16px,5.3vw,24.75px)}#view .card.kpi.ux-kh>b.ux-m{padding-right:0;white-space:nowrap}/* V29.27: $ 2.475.385 entra en un renglón */
 /* botones con textos largos (Legal: «Registrar confirmación del asesor…») parten la línea en vez de correr la pantalla */
 #view .btn{max-width:100%;white-space:normal}
 /* tablas: un poco menos de margen interno para que entren 4 columnas sin cortarse (Arqueo, Proveedores, Presupuestos) */
 #view .tw th,#view .tw td{padding-left:.4rem;padding-right:.4rem}#view .tw th{letter-spacing:.2px}}
/* vacíos */
#view .card>p.mut:only-child,#view .card>h3+p.mut:last-child{text-align:center;padding:1.4rem .5rem;color:var(--mut,#777)}
/* ---- menú lateral: siempre del mismo ancho (la barra de desplazamiento no le roba lugar) ---- */
@media(min-width:901px){#side{width:256px!important;min-width:256px!important;max-width:256px!important;flex:0 0 256px!important;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}
 #side::-webkit-scrollbar{width:6px}#side::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:6px}#side::-webkit-scrollbar-track{background:transparent}}
/* ---- pie del menú lateral: usuario arriba, WhatsApp redondo + Mi portal, firma centrada ---- */
#side .bp-foot{gap:.6rem;padding:.75rem .7rem .6rem}
#side .bp-user{padding:.55rem .6rem;border-radius:14px;gap:.65rem;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}
#side .bp-av{position:relative;width:38px;height:38px;font-size:1rem}
#side .bp-av::after{content:'';position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:50%;background:#2ecc71;border:2px solid #1b1814}
#side .bp-nm b{font-size:.98rem}
#side .bp-out{width:38px;height:38px;border-radius:11px;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}
#side .bp-out img.fe{width:20px;height:20px}
#side .bp-acts{display:flex;align-items:center;justify-content:center;gap:.6rem}
#side .bp-acts a{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;flex:none}
#side .bp-acts a.wa{width:42px;height:42px;border-radius:50%;background:#25D366;box-shadow:0 2px 10px rgba(37,211,102,.35);transition:transform .12s,box-shadow .12s}
#side .bp-acts a.wa:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(37,211,102,.5)}
#side .bp-acts a.wa svg{width:22px;height:22px}
#side .bp-acts a.pt{flex:1;height:42px;gap:.45rem;border-radius:12px;border:1px solid rgba(232,190,110,.55);color:#e8c98d;font-weight:700;font-size:.86rem;background:rgba(232,190,110,.06);white-space:nowrap}
#side .bp-acts a.pt:hover{background:rgba(232,190,110,.14)}
#side .bp-acts a.pt img.fe{width:18px;height:18px}
#side .bp-sign{text-align:center;font-size:.72rem;color:#8d8372;letter-spacing:.01em}
#side .bp-sign b{color:#b9b09e;font-weight:600}
#pos3-acc{grid-template-columns:repeat(auto-fit,minmax(118px,1fr))!important}
#pos3-acc .btn{white-space:normal!important;line-height:1.15;font-size:.88rem!important;padding:.3rem .5rem!important;min-width:0;overflow:hidden;text-align:center}
/* ---- chips / filtros ---- */
#view .rtab{transition:background .12s,border-color .12s}
`;
function style(){let st=document.getElementById('ux-pro-css');if(!st){st=document.createElement('style');st.id='ux-pro-css';document.head.appendChild(st);}if(st.textContent!==CSS)st.textContent=CSS;}
const hasIcon=el=>!!el.querySelector('svg,img,.ux-bi,.qs-e,.ux-ti')||/^[\p{Extended_Pictographic}←-⇿☀-➿⧉✕✓⌫]/u.test((el.textContent||'').trim());
const SKIP='.vbk,#vbcalc,.pos,.pk,.keypad,.cbp,.mf,.ux-tabs,.rtabs,.pchips,.qty,.vbc-cards,[data-noico]';
function iconButtons(root){root.querySelectorAll('.btn').forEach(b=>{if(b.dataset.uxi)return;b.dataset.uxi='1';
  if(b.closest(SKIP)&&!b.closest('.dlg .mb'))return;
  const t=(b.textContent||'').replace(/\s+/g,' ').trim();if(!t||t.length>42||hasIcon(b))return;if(b.closest('td')&&/^(editar|eliminar|borrar|quitar|✕|×)$/i.test(t))return;
  for(const[re,e]of BTN){if(re.test(t)){let lbl=t;if(e==='➕'&&/^\+\s*/.test(lbl)){const tn=[...b.childNodes].find(n=>n.nodeType===3&&/\+/.test(n.textContent));if(tn)tn.textContent=tn.textContent.replace(/^\s*\+\s*/,'');}
    const s=document.createElement('i');s.className='ux-bi';s.setAttribute('aria-hidden','true');s.textContent=e;b.insertBefore(s,b.firstChild);
    if(e==='🗑️'&&!b.classList.contains('gold'))b.classList.add('ux-del');break;}}});
 /* botones con solo un ícono de papelera ya existentes: rojo suave */
 root.querySelectorAll('.btn[title*="liminar"],.btn[aria-label*="liminar"]').forEach(b=>{if(!b.classList.contains('gold'))b.classList.add('ux-del');});}
function sideIcons(){const sd=document.getElementById('side');if(!sd)return;
 sd.querySelectorAll('a[data-ux]').forEach(a=>{if(a.dataset.qe)return;const e=EMO[a.dataset.ux]||EMO[a.dataset.id];if(!e)return;a.dataset.qe='1';
  const ic=a.querySelector('svg');const s=document.createElement('span');s.className='qs-e';s.setAttribute('aria-hidden','true');s.textContent=e;if(ic)ic.replaceWith(s);else a.insertBefore(s,a.firstChild);});}
function tabIcons(root){root.querySelectorAll('.ux-tabs a[data-id]').forEach(a=>{if(a.querySelector('.ux-ti'))return;const e=EMO[a.dataset.id]||(typeof QS_EMO!=='undefined'&&QS_EMO[a.dataset.id]);if(!e)return;
  const s=document.createElement('span');s.className='ux-ti';s.setAttribute('aria-hidden','true');s.textContent=e;a.insertBefore(s,a.firstChild);});}
function rowActions(root){root.querySelectorAll('.tw table tbody td').forEach(td=>{if(td.dataset.uxa)return;const kids=[...td.children];
  if(kids.length<2||!kids.every(k=>k.matches('.btn,button,a.btn'))){td.dataset.uxa='0';return;}
  td.dataset.uxa='1';td.classList.add('ux-acts');const w=document.createElement('span');w.className='ux-actw';kids.forEach(k=>w.appendChild(k));td.appendChild(w);});}
/* columna sin datos (todas las filas dicen lo mismo de relleno): se oculta para que la tabla entre sin desplazarse */
function emptyCols(tb){const hs=[...tb.querySelectorAll('thead th')];const grouped=!!tb.querySelector('tbody [data-act="rubEdit"]')&&typeof invF!=='undefined'&&invF.group&&!invF.rub;
 hs.forEach((h,i)=>{if(h.dataset.uxe)return;const txt=h.textContent.trim().toLowerCase();
  if(grouped&&i>0&&i<=2&&typeof RW==='function'&&txt.replace(/[^a-záéíóúñ ]/g,'').trim()===String(RW(1)).toLowerCase()){h.dataset.uxe='1';h.style.display='none';tb.querySelectorAll('tbody tr').forEach(r=>{if(r.children.length===hs.length)r.children[i].style.display='none';});return;}
  if(!/presentaci/.test(txt))return;
  const rows=[...tb.querySelectorAll('tbody tr')].filter(r=>r.children.length===hs.length);if(rows.length<2)return;
  if(rows.every(r=>/^(sin presentaciones|—|-|)$/i.test((r.children[i].textContent||'').trim()))){h.dataset.uxe='1';h.style.display='none';rows.forEach(r=>r.children[i].style.display='none');}});}
function invThumbs(root){if(typeof S==='undefined'||!S.products)return;const tb=root.querySelector('table');if(!tb)return;emptyCols(tb);
 const ths=[...tb.querySelectorAll('thead th')].map(t=>t.textContent.trim().toLowerCase());const si=ths.findIndex(t=>/^stock/.test(t));
 root.querySelectorAll('tr[class*="st-"]').forEach(tr=>{const cb=tr.querySelector('.isel');const td=tr.querySelector('td.rb');if(!td||td.dataset.uxt)return;td.dataset.uxt='1';
  const id=cb&&cb.dataset.id;const name=(td.dataset.sv||td.textContent||'').trim();const p=id?S.products.find(x=>x.id===id):S.products.find(x=>x.name===name);
  let src='';try{if(p&&typeof prodImg==='function')src=prodImg(p);else if(p&&p.img)src=p.img;}catch(e){}
  const th=document.createElement('span');th.className='ux-th';th.setAttribute('aria-hidden','true');
  if(src){const im=document.createElement('img');im.src=src;im.alt='';im.loading='lazy';im.onerror=()=>{im.remove();th.textContent=(name[0]||'·').toUpperCase();};th.appendChild(im);}else th.textContent=(name[0]||'·').toUpperCase();
  const tx=document.createElement('div');tx.className='ux-tx';while(td.firstChild)tx.appendChild(td.firstChild);td.appendChild(th);td.appendChild(tx);td.classList.add('ux-has-th');
  if(si>=0){const tds=tr.children;const sc=tds[si];if(sc&&!sc.querySelector('.ux-sbar')){const st=(tr.className.match(/st-(\w+)/)||[])[1]||'ok';const v=p&&typeof stockOf==='function'?stockOf(p):0;
   const n=st==='ok'?Math.min(8,Math.max(5,Math.round(Math.log10(Math.max(v,1)+1)*4))):st==='low'?2:0;const b=document.createElement('div');b.className='ux-sbar '+st;b.setAttribute('aria-hidden','true');
   b.innerHTML=Array.from({length:8},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('');sc.appendChild(b);}}});}
/* ventanas: cruz, $ y unidades, casillas agrupadas */
function dlgEnhance(d){if(d.dataset.uxd)return;d.dataset.uxd='1';const h=d.querySelector(':scope>h3');
 if(h&&!d.querySelector(':scope>.ux-x')){const x=document.createElement('button');x.type='button';x.className='ux-x';x.setAttribute('aria-label','Cerrar');x.title='Cerrar (Esc)';x.textContent='✕';
  x.addEventListener('click',()=>{const ov=d.closest('.ov');ov&&ov.remove();});d.appendChild(x);}
 affix(d);chkGroups(d);iconButtons(d);}
function affix(root){root.querySelectorAll('label[for]').forEach(l=>{const inp=document.getElementById(l.htmlFor);if(!inp||inp.tagName!=='INPUT'||inp.closest('.ux-affix')||/checkbox|radio|range|color|file|date|time/.test(inp.type))return;
  const t=l.textContent;let pre='',suf='';if(/\(\s*\$\s*\)/.test(t)||/\$\s*$/.test(t.trim()))pre='$';const m=t.match(/\(\s*(und|unid\.?|kg|g|lt|l|ml|%|hs|horas|d[ií]as|km|cm|m)\s*\)/i);if(m)suf=m[1];
  if(!pre&&!suf)return;if(getComputedStyle(inp).display==='none')return;
  const w=document.createElement('div');w.className='ux-affix';inp.parentNode.insertBefore(w,inp);if(pre){const s=document.createElement('span');s.className='pre';s.textContent=pre;w.appendChild(s);}w.appendChild(inp);
  if(suf){const s=document.createElement('span');s.className='suf';s.textContent=suf;w.appendChild(s);}});}
function chkGroups(root){root.querySelectorAll('.mb,.card').forEach(box=>{let run=[];const flush=()=>{if(run.length>=2&&!run[0].parentElement.classList.contains('ux-chkbox')){const w=document.createElement('div');w.className='ux-chkbox';run[0].parentNode.insertBefore(w,run[0]);run.forEach(x=>w.appendChild(x));}run=[];};
  [...box.children].forEach(c=>{if(c.matches('label.chk'))run.push(c);else flush();});flush();});}
function menuSecs(root){root.querySelectorAll('.msec-item[data-sec]').forEach(it=>{if(it.dataset.uxm)return;it.dataset.uxm='1';
  const sw=it.querySelector('label.chk input[data-msecon]');if(sw){const l=sw.closest('label');l.classList.add('ux-sw');const tn=[...l.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(tn)tn.textContent=' Visible en el menú';}
  if(typeof S==='undefined'||!S.products)return;const id=it.dataset.sec;const ps=S.products.filter(p=>!p.archived&&p.menu&&(p.rubro===id||p.msec===id||(Array.isArray(p.msecs)&&p.msecs.includes(id))));
  const imgs=[];for(const p of ps){let u='';try{u=typeof prodImg==='function'?prodImg(p):(p.img||'');}catch(e){}if(u)imgs.push(u);if(imgs.length>=3)break;}
  const row=it.querySelector('.row');const ttl=row&&row.querySelector('.sp');if(!ttl||!imgs.length)return;
  const w=document.createElement('span');w.className='ux-mth';w.setAttribute('aria-hidden','true');w.innerHTML=imgs.map(u=>`<span class="ux-th"><img src="${String(u).replace(/"/g,'&quot;')}" alt="" loading="lazy"></span>`).join('');row.insertBefore(w,ttl);});}
/* Menú público: los accesos de secciones pasan a tarjetas con estado, y a la derecha la vista previa en un celular */
const MC_EMO=[[/secciones/i,'📚'],[/identidad/i,'🪪'],[/contacto|mapa/i,'📍'],[/wi-?fi/i,'📶'],[/redes/i,'🔗'],[/accesos/i,'🔑'],[/tienda|env[ií]o/i,'🚚'],[/tipo de men/i,'📱'],[/horario/i,'🕒'],[/pago/i,'💳']];
function mcStatus(c,t){const ins=[...c.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=color]),textarea')].filter(x=>!x.disabled);const fill=ins.filter(x=>String(x.value||'').trim()).length;
 if(/secciones/i.test(t)){const n=c.querySelectorAll('.msec-item').length;const pr=(typeof S!=='undefined'&&S.products)?S.products.filter(p=>p.menu&&!p.archived).length:0;return n?{t:n+' secciones · '+pr+' productos',k:'ok',done:true}:{t:'Sin secciones',k:'warn',done:false};}
 if(/redes/i.test(t))return fill?{t:fill+' red'+(fill===1?'':'es')+' cargada'+(fill===1?'':'s'),k:'ok',done:true}:{t:'Sin redes cargadas',k:'warn',done:false};
 if(/tipo de men/i.test(t)){const r=c.querySelector('input[type=radio]:checked');const l=r&&r.closest('label');const sel=c.querySelector('select');const v=l?l.textContent.replace(/\s+/g,' ').trim():(sel&&sel.selectedOptions[0]?sel.selectedOptions[0].textContent.trim():'');return{t:v?(v.length>34?v.slice(0,32)+'…':v):'Elegí el tipo',k:v?'ok':'warn',done:!!v};}
 if(!ins.length)return{t:'Ver opciones',k:'',done:true};
 if(/wi-?fi/i.test(t))return fill?{t:'Configurado ✓',k:'ok',done:true}:{t:'Sin configurar',k:'warn',done:false};
 if(fill===ins.length)return{t:'Completo ✓',k:'ok',done:true};
 return{t:fill+' de '+ins.length+' campos',k:fill/ins.length>=.5?'':'warn',done:fill/ins.length>=.5};}
function menuCfg(v){const nav=v.querySelector('#ux-secnav');if(!nav||typeof uxSecCards!=='function')return;const cards=uxSecCards(v);
 const chips=[...nav.querySelectorAll('.ux-chip[data-sec]')];let done=0,tot=0;
 chips.forEach(b=>{const sec=b.dataset.sec;if(sec==='all'){if(!b.dataset.mc){b.dataset.mc='1';b.innerHTML='<span class="ux-mc-i" aria-hidden="true">🧭</span><span class="ux-mc-t"><b>Ver todo</b><span class="ux-mc-s">Todas las opciones juntas</span></span>';}return;}
  const c=cards[+sec];if(!c)return;const t=(c.querySelector('h2,h3').textContent||'').replace(/\s+/g,' ').trim();const st=mcStatus(c,t);tot++;if(st.done)done++;
  const e=(MC_EMO.find(x=>x[0].test(t))||[0,'🧩'])[1];const html=`<span class="ux-mc-i" aria-hidden="true">${e}</span><span class="ux-mc-t"><b>${t.replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;')}</b><span class="ux-mc-s ${st.k}">${st.t.replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;')}</span></span>`;
  if(b.dataset.mch!==html){b.dataset.mch=html;b.innerHTML=html;}});
 nav.classList.add('ux-mcfg');let h=nav.querySelector('.ux-mcfg-h');if(!h){h=document.createElement('div');h.className='ux-mcfg-h';nav.insertBefore(h,nav.firstChild);}
 const hh=`<b>Configuración del menú</b><span class="sm">${done} de ${tot} secciones configuradas</span><span class="ux-mcfg-bar" aria-hidden="true"><i style="width:${tot?Math.round(done/tot*100):0}%"></i></span>`;if(h.dataset.h!==hh){h.dataset.h=hh;h.innerHTML=hh;}
 /* vista previa */
 if(!v.querySelector('.ux-mpv-side')&&matchMedia('(min-width:1280px)').matches){v.classList.add('ux-mpv');const a=document.createElement('aside');a.className='ux-mpv-side';a.setAttribute('aria-label','Vista previa del menú');
  const src=location.href.split('#')[0]+'#menu';
  a.innerHTML=`<div class="ux-phone-w"><h4>Vista previa de la web</h4><div class="ux-phone"><div class="ux-phone-s"><iframe title="Vista previa del menú público" loading="lazy" tabindex="-1" src="${src.replace(/"/g,'&quot;')}"></iframe></div></div><button type="button" class="btn sm" data-noico data-uxr>🔄 Actualizar vista previa</button></div>`;
  a.querySelector('[data-uxr]').addEventListener('click',()=>{const f=a.querySelector('iframe');try{f.contentWindow.location.reload();}catch(e){f.src=f.src;}});v.appendChild(a);}}
/* ==== V27.72 · diseño nuevo en todas las pantallas ==== */
const KW=[[/ingreso.*google/i,'🔑'],[/^equipo \(personas|^fichas del equipo/i,'🙋'],[/^permisos por rol/i,'🔐'],[/vend|venta|factur|ticket/i,'🧾'],[/cobr|entr[óo]|ingres|recaud/i,'💵'],[/sali[óo]|egres|gasto|pag(o|ar)/i,'💸'],[/ganan|margen|rentab|neto/i,'📈'],[/deud|debe|cta\.?\s*cte|cuenta corriente|fiado|cr[eé]dito/i,'💳'],
 [/iva|impuest|afip|arca|fiscal/i,'🏛️'],[/stock|producto|art[ií]culo|inventario|merca/i,'📦'],[/client|socio|miembro|contacto/i,'👥'],[/promo|campa|cup[oó]n|whatsapp|mensaje|chat/i,'💬'],
 [/empleado|personal|fich|turno|hora|asistencia/i,'🕒'],[/sueldo|liquida|recibo/i,'💰'],[/vigente|activo|abiert|ok\b|aprob|cumpl/i,'✅'],[/venci|atras|pendient|espera|demora/i,'⏳'],[/anul|rechaz|baja|cancel/i,'❌'],
 [/convert|pasad|cerrad/i,'🔁'],[/proveedor|compra|orden/i,'🚚'],[/pedido|reparto|env[ií]o|delivery/i,'🛵'],[/caja|efectivo|apertura|arqueo/i,'🧮'],[/membres|nivel|cumple|sello|punto/i,'⭐'],
 [/alert|aviso|riesgo|stock bajo|faltan/i,'⚠️'],[/d[ií]as?|fecha|calend|agenda|semana|mes\b/i,'📅'],[/seguridad|clave|permiso|usuario/i,'🔐'],[/web|men[uú]|tienda|online/i,'🌐'],[/impres|perif|etiqueta/i,'🖨️'],
 [/config|ajuste|opci[oó]n|modelo|negocio/i,'⚙️'],[/respald|copia|nube|backup/i,'☁️'],[/tarea|equipo|organigrama/i,'✅'],[/historial|registro|auditor/i,'🕘'],[/gr[aá]fic|[uú]ltimos|evoluci|tendenc|resumen|tablero/i,'📊']];
const kw=t=>{t=String(t||'');for(const[re,e]of KW)if(re.test(t))return e;return '';};
const mkI=(cls,e)=>{const s=document.createElement('span');s.className=cls;s.setAttribute('aria-hidden','true');s.textContent=e;return s;};
function newLook(v){const id=typeof curScreen!=='undefined'?curScreen:'';
 /* título con el ícono del módulo */
 const h1=v.querySelector('h1');if(h1&&!h1.querySelector('.ux-h1i')){const e=EMO[id]||(typeof UX_GROUPS!=='undefined'&&Object.values(UX_GROUPS).some(g=>g.items&&g.items.some(x=>x[0]===id))?EMO[Object.keys(UX_GROUPS).find(k=>UX_GROUPS[k].items.some(x=>x[0]===id))]:'')||kw(h1.textContent);if(e){h1.insertBefore(mkI('ux-h1i',e),h1.firstChild);h1.classList.add('ux-h1');}}
 /* indicadores */
 v.querySelectorAll('.card.kpi,.card.ux-k').forEach(k=>{if(k.dataset.uxk)return;k.dataset.uxk='1';if(k.querySelector('.ux-ki,img.fe,svg'))return;const sp=k.querySelector(':scope>span');const e=kw(sp?sp.textContent:k.textContent)||(/\$/.test((k.querySelector(':scope>b')||{}).textContent||'')?'💰':'');if(!e)return;k.appendChild(mkI('ux-ki',e));k.classList.add('ux-kh');{const m=k.querySelector(':scope>b');if(m&&/^[-−]?\$\s?[\d.,]+$/.test(m.textContent.trim()))m.classList.add('ux-m');}});
 /* encabezados de tarjeta */
 v.querySelectorAll('.card>h3:first-child,.card>.row:first-child>h3:first-child').forEach(h=>{if(h.dataset.uxc)return;h.dataset.uxc='1';if(h.querySelector('img.fe,svg,.ux-ci'))return;const t=h.textContent.trim();if(!t||/^[\p{Extended_Pictographic}]/u.test(t))return;const e=kw(t);
  h.classList.add('ux-ch');if(e)h.insertBefore(mkI('ux-ci',e),h.firstChild);});
 /* solapas internas hechas con botones */
 v.querySelectorAll('.row').forEach(r=>{if(r.dataset.uxs)return;const k=[...r.children];if(k.length<2||k.length>9||!k.every(x=>x.matches('button.btn'))||!k.some(x=>x.classList.contains('on'))||k.some(x=>x.classList.contains('gold')))return;r.dataset.uxs='1';r.classList.add('ux-seg');});
 /* avisos con ícono */
 v.querySelectorAll('.warnbox,.okbox,.errbox').forEach(b=>{if(b.dataset.uxw||b.closest('.ux-affix'))return;b.dataset.uxw='1';if(b.querySelector('input,select,textarea,table,.btn'))return;
  const e=b.classList.contains('warnbox')?'⚠️':b.classList.contains('okbox')?'✅':'⛔';const t=document.createElement('div');t.className='ux-at';while(b.firstChild)t.appendChild(b.firstChild);b.appendChild(mkI('ux-ai',e));b.appendChild(t);});
 /* accesos de secciones como tarjetas (todas las páginas largas) */
 const nav=v.querySelector('#ux-secnav');if(nav&&id!=='menuadmin'&&typeof uxSecCards==='function'){const cards=uxSecCards(v);nav.classList.add('ux-gcfg');
  nav.querySelectorAll('.ux-chip[data-sec]').forEach(b=>{if(b.dataset.mc)return;const sec=b.dataset.sec;let t,d,e;
   if(sec==='all'){t='Ver todo';d='Todas las opciones juntas';e='🧭';}else{const c=cards[+sec];if(!c)return;const hh=c.querySelector('h2,h3');t=(hh?hh.textContent:b.textContent).replace(/\s+/g,' ').trim();
    const pd=c.querySelector(':scope>p, :scope>.sm, :scope>.mut');d=pd?pd.textContent.replace(/\s+/g,' ').trim():'';if(/^(cargando|consultando)/i.test(d)||(pd&&pd.tagName!=='P'&&pd.children.length))d='';const fx=id==='roles'&&[[/^permisos por rol/i,'Qué puede hacer cada rol'],[/^fichas del equipo/i,'Los datos de cada persona'],[/^equipo/i,'Invitar, cambiar el rol o quitar el acceso'],[/s[óo]lo con google/i,'Entrar sin la clave del sistema'],[/google/i,'Conexión con Google']].find(z=>z[0].test(t));if(fx)d=fx[1];if(d.length>60)d=d.slice(0,57)+'…';e=kw(t)||'🧩';}
   b.dataset.mc='1';b.innerHTML=`<span class="ux-mc-i" aria-hidden="true">${e}</span><span class="ux-mc-t"><b>${t.replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;')}</b>${d?`<span class="ux-mc-s">${d.replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;')}</span>`:''}</span>`;});}}
/* pie del menú lateral: reordenado (usuario · WhatsApp redondo + Mi portal · firma centrada) */
function footPro(){const f=document.querySelector('#side .bp-foot');if(!f||f.dataset.uxf)return;const dv=f.querySelector('.bp-dev');if(!dv)return;
 const wa=dv.querySelector('a.wa'),pt=[...dv.querySelectorAll('a')].find(a=>a!==wa);if(!wa||!pt)return;f.dataset.uxf='1';
 pt.classList.add('pt');const acts=document.createElement('div');acts.className='bp-acts';acts.appendChild(wa);acts.appendChild(pt);
 const sg=document.createElement('div');sg.className='bp-sign';sg.innerHTML='Desarrollado por <b>Vincular Business</b>';dv.replaceWith(acts);f.appendChild(sg);}
/* Vender: después de agregar un artículo queda en limpio (buscador vacío y «Todos»), así vuelven Más vendidos y fijados */
if(typeof A!=='undefined'&&typeof A.padd==='function'&&!A.padd.__uxClean){const _pa=A.padd;A.padd=function(el){const r=_pa.apply(this,arguments);
 try{if(typeof pos!=='undefined'&&(String(pos.q||'').trim()||pos.rub)&&!document.querySelector('#modal-root .ov')){pos.q='';pos.rub='';const s=document.getElementById('psearch');if(s)s.value='';
  document.querySelectorAll('[data-act="prub"]').forEach(b=>b.classList.toggle('on',b.dataset.id===''));if(typeof posGrid==='function')posGrid();if(s&&typeof posFocusSearch==='function')posFocusSearch();}}catch(e){}return r;};A.padd.__uxClean=1;}
let q=0;
function run(){q=0;try{style();sideIcons();footPro();const v=document.getElementById('view');if(v){tabIcons(v);iconButtons(v);rowActions(v);if(typeof curScreen!=='undefined'&&curScreen==='inventario')invThumbs(v);menuSecs(v);newLook(v);if(typeof curScreen!=='undefined'&&curScreen==='menuadmin')menuCfg(v);else v.classList.remove('ux-mpv');}
 document.querySelectorAll('#modal-root .dlg').forEach(dlgEnhance);}catch(e){}}
const sched=()=>{if(!q)q=requestAnimationFrame(run);};
style();
if(typeof showPanel==='function'){const _sp=showPanel;showPanel=function(){const r=_sp.apply(this,arguments);sched();return r;};}
const mo=new MutationObserver(sched);
const start=()=>{const v=document.getElementById('view'),m=document.getElementById('modal-root'),s=document.getElementById('side');[v,m,s].forEach(n=>n&&mo.observe(n,{childList:true,subtree:true}));sched();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
