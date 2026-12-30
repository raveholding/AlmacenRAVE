/* Funciones nuevas de Vincular Business 1.0 · conexión con el sistema de la ONG.
   Se activan en las copias armadas con build_cliente.py (Medicinal Terps). En Cannabismática quedan apagadas hasta que el dueño lo pida
   (para encenderlas ahí: CM.db.cfg.vbx = {} o quitar la condición de abajo).
   Los recordatorios son TAREAS con fecha (colección «tareas», la de siempre): sin SQL nuevo. No cambia ningún dato anterior. */
(function (g) {
'use strict';
var CM = g.CM, d = document; if (!CM || !g.VBExtra || !CM.dispensaST || !(g.VB_CLIENTE || CM.vbxPrueba)) return;
var VBV = '1.0', esc = CM.esc, can = function (m, n) { return !CM.can || CM.can(m, n); }, ap = function (m) { return !!(CM.modApagado && CM.modApagado(m)); }, ve = function (m, n) { return !ap(m) && can(m, n || 'ver'); };
var on = function (k) { var c = CM.db && CM.db.cfg && CM.db.cfg.vbx; return !(c && c[k] === false); };
var nom = function (dni) { var p = CM.paciente(dni); return p ? String(p.nombre).replace(/\s*\((ficticio|ficticia|ejemplo)\)/i, '') : 'Paciente'; }, un = function (u) { return u === 'g' ? 'Gr.' : u === 'u' ? 'Und.' : u || ''; }, hh = function (ts) { var x = new Date(ts); return isNaN(x) ? '' : String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
var sug = function (l) { return (CM.sugLote ? CM.sugLote(l) : l.sug) || 0; }, tarea = function (id) { return (CM.db.tareas || []).filter(function (t) { return t.id === id; })[0]; };
function pub() { return d.body.classList.contains('pub') || /^#\/(acceso|menu-publico-ver)/.test(g.location.hash); }
function gente() { var v = {}, o = []; (CM.db.staff || []).forEach(function (e) { if (e.activo) { var n = String(e.nombre || '').trim(); if (n && !v[CM.norm(n)]) { v[CM.norm(n)] = 1; o.push([e.id, n]); } } }); return o.sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); }); }
function soyYo() { var n = CM.norm(CM.db.cfg.operador || ''), x = gente().filter(function (q) { return CM.norm(q[1]) === n; })[0]; return x ? x[0] : ''; }
var VX = g.VBExtra.crear({
  clave: 'ong', btn: 'btn sm', pri: 'btn pri', inp: 'in', clsTop: 'vb-tb', toastSel: '#toastRoot .toast', z: 96,
  vars: '--xF:var(--s1);--xT:var(--tx);--xM:var(--mu);--xL:var(--bd2);--xS:var(--s3);--xA:var(--lima,var(--ac));--xK:var(--ink,#111);--xR:var(--bad);--xV:var(--ok)',
  ok: function () { return !!CM.db && !pub() && !(CM.sesionOk && !CM.sesionOk()); }, modal: function () { return !!(CM.modal && CM.modal.isOpen()); }, on: on,
  hoy: CM.hoy, plata: function (c) { return CM.fmtMoney(c).replace(/\u00a0/g, ' ').replace(/,00$/, ''); }, toast: function (m) { CM.toast(m); }, ir: function (k) { g.location.hash = '#/' + k; }, log: function (a, t) { CM.audit(a, t); CM.save(); },
  barra: function () { return d.querySelector('header.top #uxBell'); }, calc: CM.calcToggle ? function () { CM.calcToggle(); } : null,
  tipos: { nota: ['Tareas', '📝', '#C8963E'], turno: ['Turnos', '🕐', '#7c3aed'], rep: ['REPROCANN', '🛡️', '#c0392b'], cuota: ['Cuotas', '⭐', '#2563eb'], equipo: ['Equipo', '👔', '#1a8f5a'] },
  fechas: function (a, b, p) {
    if (ve('tareas')) { var G = {}; gente().forEach(function (x) { G[x[0]] = x[1]; }); (CM.db.tareas || []).forEach(function (t) { p(t.vence, 'nota', t.t, G[t.resp] || '', { h: t.hora || '', rec: t.id, done: t.col === 'hecha', tarde: 1 }); }); }
    if (ve('pacientes')) ((CM.db.menu && CM.db.menu.turnos) || []).forEach(function (t) { if (t.estado !== 'rechazado') p(t.fecha, 'turno', t.pac ? nom(t.pac) : (t.ident || 'Turno'), [t.franja, t.motivo, t.estado === 'solicitado' ? 'sin confirmar' : ''].filter(Boolean).join(' · '), { go: 'solicitudes' }); });
    if (ve('reprocann')) { var o = CM.db.ong && CM.db.ong.reprocann; if (o && o.vence) p(o.vence, 'rep', 'Vence el REPROCANN de la ONG', '', { go: 'reprocann' }); if (ve('pacientes')) Object.keys(CM.db.pacientes || {}).forEach(function (k) { var x = CM.db.pacientes[k], r = x && !x.baja && x.reprocann; if (r && r.vence && r.estado === 'valido') p(r.vence, 'rep', 'Vence el REPROCANN de ' + nom(k), x.leg ? 'Legajo ' + x.leg : '', { go: 'paciente/' + encodeURIComponent(k) }); }); }
    if (ve('fidelizacion') && ve('pacientes')) (CM.db.membresias || []).forEach(function (m) { if (m.pagadoHasta && m.estado !== 'baja') p(m.pagadoHasta, 'cuota', 'Vence la cuota de ' + nom(m.dni), '', { go: 'fidelizacion' }); });
    if (ve('personal', 'edit')) { var E = {}; (CM.db.staff || []).forEach(function (e) { E[e.id] = e.nombre; }); (CM.db.rhsol || []).forEach(function (v) { if (v.estado === 'aprobado' || /^pendiente/.test(v.estado)) p(v.desde, 'equipo', (E[v.emp] || 'Empleado') + ' · ' + v.tipo, (v.estado === 'aprobado' ? 'aprobado' : 'pendiente') + (v.hasta && v.hasta !== v.desde ? ' · hasta el ' + CM.fmtFecha(v.hasta) : ''), { go: 'personal' }); }); }
  },
  recs: {
    puede: function () { return !ap('tareas') && can('tareas', 'oper'); }, yo: soyYo, quienes: gente,
    leer: function (id) { var t = tarea(id); return t ? { id: t.id, t: t.t, k: t.vence, h: t.hora || '', q: t.resp || '' } : null; },
    guardar: function (f) {
      var t = f.id && tarea(f.id);
      if (t) { t.t = f.t; t.vence = f.k; t.resp = f.q; if (f.h) t.hora = f.h; else delete t.hora; CM.audit('Tarea editada', t.id); }
      else { t = { id: CM.nextId('T').replace('T-0000', 'T-'), t: f.t, d: '', resp: f.q, pri: 'media', vence: f.k, col: 'pend' }; if (f.h) t.hora = f.h; CM.db.tareas.push(t); CM.audit('Tarea creada', t.id + ' · ' + f.t); }
      CM.save(); if (/^#\/tareas/.test(g.location.hash)) CM.render();
    },
    hecho: function (id, v) { var t = tarea(id); if (!t) return; t.col = v ? 'hecha' : 'pend'; CM.audit('Tarea editada', t.id + (v ? ' · hecha' : ' · pendiente')); CM.save(); if (/^#\/tareas/.test(g.location.hash)) CM.render(); }
  },
  consulta: {
    puede: function () { return !ap('dispensaciones') && can('dispensaciones', 'oper'); }, anota: function (x) { CM.audit('Consulta de aporte', x.n + ' · ' + CM.fmtMoney(x.p)); CM.save(); },
    lista: function () {
      var L = CM.lotesVivos().map(function (l) { var s = CM.stockLote(l.id); return { id: 'L:' + l.id, n: l.nombre, s: 'Lote ' + l.id + (l.quim && l.quim !== '—' ? ' · ' + l.quim : ''), p: sug(l), por: l.unidad === 'g' ? 'el gramo' : 'la unidad', st: CM.fmtNum(s) + ' ' + un(l.unidad), hay: s > 0, cods: [l.id, l.codigo] }; }).filter(function (x) { return x.hay; });
      if (CM.VTA) CM.VTA.prods().forEach(function (x) { if (x.activo === false) return; var s = CM.VTA.stock(x.id), r = CM.VTA.rubro(x.rubro) || {}; L.push({ id: 'V:' + x.id, n: x.n, s: (r.n || '') + ' · sin paciente', p: x.precio || 0, por: 'la unidad', st: CM.fmtNum(s) + ' ' + un(x.unidad || 'u'), hay: s > 0, cods: [x.id, x.codigo] }); });
      return L;
    },
    agregar: function (id) { var f = function () { CM.acts[id[0] === 'V' ? 'dz-add-v' : 'dz-add']({ getAttribute: function () { return id.slice(2); } }); }; if (!/^#\/dispensa\b/.test(g.location.hash)) { g.location.hash = '#/dispensa'; g.setTimeout(f, 220); } else f(); }
  },
  inf: {
    pacientes: function () { return ve('pacientes'); }, csv: function () { return can('importexport', 'oper') || can('dashboard', 'admin'); }, nota: 'Suma lo aportado en dispensas y las ventas de mostrador. No cuenta lo anulado ni las donaciones sueltas. Si una donación fue por varios productos, se reparte según el aporte sugerido de cada uno.',
    ops: function (a, b) {
      var A = {}, G = {}, o = []; (CM.db.aportes || []).forEach(function (x) { if (x.estado !== 'anulado' && x.estado !== 'quitada') A[x.id] = x; });
      (CM.db.disp || []).forEach(function (x) { if (x.anulada || x.fecha < a || x.fecha > b) return; var k = x.grupo || x.id; (G[k] = G[k] || []).push(x); });
      Object.keys(G).forEach(function (k) {
        var L = G[k], x = L[0], don = A[(L.filter(function (y) { return y.aporte; })[0] || {}).aporte], v = don ? don.cent || 0 : 0, w = L.map(function (y) { var l = CM.lote(y.lote); return Math.max(0, (l ? sug(l) : 0) * y.cant); }), t = w.reduce(function (p, q) { return p + q; }, 0), queda = v;
        o.push({ f: x.fecha, h: hh(x.ts), id: k, pk: x.dni, pn: nom(x.dni), us: x.user || '', me: don ? (CM.medioTxt ? CM.medioTxt({ medio: don.medio }) : don.medio) : 'Sin aporte', v: v, items: L.map(function (y, i) { var c = i === L.length - 1 ? queda : Math.round(t ? v * w[i] / t : v / L.length); queda -= c; return { k: 'L' + CM.norm(y.nombre || ''), n: y.nombre || y.lote, q: +y.cant || 0, u: y.unidad, v: c }; }) });
      });
      if (CM.ventas) CM.ventas(function (v) { return !v.anulada && v.fecha >= a && v.fecha <= b; }).forEach(function (v) { o.push({ f: v.fecha, h: hh(v.ts), id: v.id, us: v.user || '', me: CM.medioTxt ? CM.medioTxt({ medio: v.medio }) : v.medio, v: v.total || 0, items: v.items.map(function (i) { return { k: 'V' + i.ins, n: i.n, s: i.rubN, q: +i.cant || 0, u: i.u || 'u', v: i.sub || 0 }; }) }); });
      return o;
    }
  },
  descargar: function (n, t) { CM.audit('Informe descargado', n); CM.save(); CM.descargar(n, t); }
});
CM.vbx = VX;
/* cuánto duran los carteles, según este equipo */
var tT = 0; CM.toast = function (m, mal) { var r = d.getElementById('toastRoot'); if (!r) return; r.innerHTML = '<div class="toast' + (mal ? ' bad' : '') + '">' + esc(m) + '</div>'; clearTimeout(tT); tT = setTimeout(function () { r.innerHTML = ''; }, Math.max(mal ? 3600 : 0, VX.seg() * 1000)); };
/* Informes: con los permisos de Dashboard y Donaciones */
if (CM.VB_EMO) CM.VB_EMO.informes = '📈'; if (CM.TITULOS) CM.TITULOS.informes = 'Informes';
if (CM.NAV && !CM.NAV.some(function (n) { return n[0] === 'informes'; })) { var i0 = -1; CM.NAV.forEach(function (n, i) { if (n[0] === 'dashboard') i0 = i; }); CM.NAV.splice(i0 >= 0 ? i0 + 1 : CM.NAV.length, 0, ['informes', 'Informes', 'chart', 'dashboard']); }
/* quien cuenta la caja a ciegas no ve los totales */
var ciega = function () { return !!(CM.cajaCiega && CM.cajaCiega()); };
var vis = CM.visible; CM.visible = function (n) { if (n && n[0] === 'informes' && (!on('informes') || !ve('aportes') || ciega())) return false; return vis.apply(this, arguments); };
CM.VIEWS.informes = function () { if (!on('informes') || !ve('dashboard') || !ve('aportes') || ciega()) return '<section class="card"><h1>Informes</h1><p>No tenés permiso para esta pantalla.</p></section>'; return '<div class="page-h"><div><h1>Informes</h1><p>Qué se entrega, a quién y quién lo entrega. Tocá una fila para ver el detalle.</p></div></div>' + VX.informes(); };
/* Módulos: prender y apagar las funciones · Configuración: versión y avisos */
var vm = CM.VIEWS.modulos; if (vm) CM.VIEWS.modulos = function () { var e = can('ajustes', 'admin'); return vm.apply(this, arguments) + '<section class="card" style="margin-top:14px"><h2>Funciones de Vincular Business</h2><div class="vb-mods">' + VX.FN.map(function (f) { return '<label class="vb-mod"><span class="vb-mi" aria-hidden="true">' + { calendario: '📅', consulta: '🔎', motivo: '📝', informes: '📈' }[f[0]] + '</span><span class="vb-mt"><b>' + esc(f[1]) + '</b><small>' + esc(f[2]) + '</small></span><span class="vb-sw"><input type="checkbox" data-vbx="' + f[0] + '"' + (on(f[0]) ? ' checked' : '') + (e ? '' : ' disabled') + '><i></i></span></label>'; }).join('') + '</div></section>'; };
d.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-vbx'); if (!k || !can('ajustes', 'admin')) return; var c = CM.db.cfg.vbx = CM.db.cfg.vbx || {}; c[k] = e.target.checked; CM.audit('Función ' + (c[k] ? 'activada' : 'apagada'), k); CM.save(); CM.render(); });
var va = CM.VIEWS.ajustes; if (va) CM.VIEWS.ajustes = function () { return va.apply(this, arguments) + '<section class="card" id="vbxAv" style="margin-top:14px"><h2>Avisos y sonidos</h2><p class="hint">Vale sólo para este equipo.</p>' + '<div class="vbx-i">' + VX.avCuerpo() + '</div></section><section class="card" style="margin-top:14px"><div class="row sp"><div><h2 style="margin:0">Vincular Business ' + VBV + '</h2><p class="hint" style="margin:4px 0 0">Sistema de gestión para ONG</p></div></div></section>'; };
/* Dispensa: consultar sin cargar, y motivo si la dispensa entera queda sin entregar */
CM.acts['vbx-consulta'] = function () { VX.consulta(); };
function lin(L) { return (L || []).filter(Boolean).map(function (r) { if (r.ins) { var x = CM.VTA && CM.VTA.prod(r.ins); return { n: x ? x.n : r.ins, q: +r.cant || 0, u: un((x && x.unidad) || 'u'), v: Math.round(((x && x.precio) || 0) * (+r.cant || 0)) }; } var l = CM.lote(r.lote) || {}; return { n: l.nombre || r.lote, q: +r.cant || 0, u: un(l.unidad), v: Math.round(sug(l) * (+r.cant || 0)) }; }); }
var vac = CM.acts['dz-vaciar'], del = CM.acts['dz-del'], des = CM.acts['dz-descartar'], ST = CM.dispensaST;
if (vac) CM.acts['dz-vaciar'] = function (t) { if (!ST.lines.length) return vac.call(CM, t); if (VX.abierta()) return; VX.motivo('Borrar la operación', lin(ST.lines), 'Borrar sin entregar', function () { vac.call(CM, t); }); };
if (del) CM.acts['dz-del'] = function (t) { if (ST.lines.length !== 1) return del.call(CM, t); var x = { getAttribute: function () { return '0'; } }; VX.motivo('Quitar el único producto', lin(ST.lines), 'Quitar', function () { if (ST.lines.length === 1) del.call(CM, x); }); };
if (des) CM.acts['dz-descartar'] = function (t) { var id = t.getAttribute('data-id'), h = CM.dzPausas().filter(function (x) { return x.id === id; })[0], x = { getAttribute: function () { return id; } }; if (!h) return; VX.motivo('Descartar la pausa', lin(h.lines), 'Descartar', function () { des.call(CM, x); }); };
function pone() {
  try {
    VX.boton(); var q = d.getElementById('dzQ'), b = d.getElementById('vbxC');
    if (q && on('consulta') && !b) { b = d.createElement('button'); b.type = 'button'; b.id = 'vbxC'; b.className = 'btn sm'; b.style.cssText = 'margin-top:8px'; b.setAttribute('data-act', 'vbx-consulta'); b.title = 'Ver un aporte sin cargarlo (Alt + P)'; b.textContent = '🔎 Consultar aporte y stock'; q.after(b); } else if (b && !on('consulta')) b.remove();
  } catch (e) { /* la capa nunca frena al sistema */ }
}
CM.afterRender = (function (p) { return function (r) { if (p) p(r); pone(); }; })(CM.afterRender);
new MutationObserver(function () { if (d.getElementById('dzQ') && !d.getElementById('vbxC') && on('consulta')) pone(); }).observe(d.getElementById('main') || d.body, { childList: true, subtree: true });
g.setInterval(pone, 3000); pone();
})(window);
