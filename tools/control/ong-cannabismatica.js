/* Control de caja · conexión con el sistema de la ONG (Cannabismática y Medicinal Terps). No cambia datos: sólo agrega a la auditoría. */
(function (g) {
'use strict';
var CM = g.CM, d = document; if (!CM || !g.VBControl || !CM.dispensaST) return;
/*TAPA*/
var cobr = 0, paus = 0, au = CM.audit;
CM.audit = function (a) { if (/^(Dispensación|Donación voluntaria|Venta de mostrador)$/.test(a)) cobr++; else if (a === 'Dispensa en pausa') paus++; return au.apply(this, arguments); };
function lin(L) {
  return (L || CM.dispensaST.lines).filter(Boolean).map(function (r) {
    if (r.ins) { var x = CM.VTA && CM.VTA.prod(r.ins); return { k: 'V' + r.ins, n: x ? x.n : r.ins, q: +r.cant || 0, u: 'u.', v: Math.round((x ? x.precio || 0 : 0) * (+r.cant || 0)) }; }
    var l = CM.lote(r.lote) || {}; return { k: 'L' + r.lote, n: l.nombre || r.lote, q: +r.cant || 0, u: { g: 'Gr.', u: 'u.' }[l.unidad] || l.unidad || '', v: Math.round(((CM.sugLote ? CM.sugLote(l) : l.sug) || 0) * (+r.cant || 0)) };
  });
}
function pub() { return !d.getElementById('main') && !d.querySelector('main') || /^#\/(acceso|menu-publico-ver)/.test(g.location.hash); }
function ok() { return !!CM.db && !(CM.sesionOk && !CM.sesionOk()) && !pub(); }
function gest() { return CM.can('cierre', 'admin'); }
function ciego() { return !gest() && !(CM.db.cfg && CM.db.cfg.ctlVe) && CM.can('caja', 'ver'); }
CM.cajaCiega = ciego;
var T = function (x) { return Date.parse(x) || 0; };
var C = g.VBControl.crear({
  clave: 'ong', que: 'Dispensas y ventas', btn: 'btn sm', pri: 'btn pri', inp: 'in num', vars: '--cF:var(--s1);--cT:var(--tx);--cL:var(--bd2);--cS:var(--s2);--cA:var(--ac)',
  ok: ok, gest: gest, quien: function () { return CM.db.cfg.operador || ''; }, lineas: function () { return lin(); }, hechas: function () { return cobr; }, pausadas: function () { return paus; },
  log: function (a, t) { CM.audit(a, t); CM.save(); }, plata: function (c) { return CM.fmtMoney(c).replace(/\u00a0/g, ' ').replace(/,00$/, ''); }, centavos: CM.parseMonto,
  leer: function () { return (CM.db.audit || []).map(function (e) { return { ts: T(e.ts), user: e.user, a: e.accion, d: e.detalle || '' }; }); },
  caja: function () { var c = CM.cajaAbierta(); return c ? { id: c.id, n: CM.cajaNombre ? CM.cajaNombre(c) : c.id } : null; },
  esperado: function (id, ts) {
    var c = (CM.db.cajas || []).filter(function (x) { return x.id === id; })[0]; if (!c) return null;
    var t = CM.totCaja({ inicial: c.inicial }, CM.cajaMovs(c).filter(function (m) { return T(m.ts) <= ts; })), p = t.porMedio;
    return { ef: t.esperadoEf, tj: (p.debito || 0) + (p.credito || 0), tr: (p.transferencia || 0) + (p.mercadopago || 0) };
  },
  perdidas: function (a, b) {
    var f = [0, 0], G = {};
    (CM.db.cajas || []).forEach(function (c) { var x = c.cierre; if (x && x.dif < 0 && T(x.ts) >= a && T(x.ts) < b) { f[0]++; f[1] -= x.dif; } });
    (CM.db.movs || []).forEach(function (m) {
      if (m.tipo !== 'ajuste' || !(m.cant < 0) || T(m.ts) < a || T(m.ts) >= b) return;
      var v = /^VTA:/.test(m.lote), x = v ? CM.VTA && CM.VTA.prod(m.lote.slice(4)) : CM.lote(m.lote), p = !x ? 0 : v ? x.precio || 0 : (CM.sugLote ? CM.sugLote(x) : x.sug) || 0, k = m.motivo || 'Ajuste de stock', o = G[k] = G[k] || [0, 0];
      o[0]++; o[1] += Math.round(-m.cant * p);
    });
    return [['Faltantes de caja', f[0], f[1]]].concat(Object.keys(G).map(function (k) { return ['Stock: ' + k, G[k][0], G[k][1]]; }).sort(function (x, y) { return y[2] - x[2]; }));
  },
  notaP: 'Lo que salió del stock por ajuste se valúa al aporte sugerido o al precio de venta.', toast: function (m, x) { CM.toast(m, !!x); }
});
CM.control = C; CM.acts['ctl-abrir'] = function () { C.abre('res'); }; CM.acts['ctl-contar'] = function () { C.contar(); };
CM.acts['ctl-ciego'] = function () { if (!CM.need('ajustes', 'edit')) return; CM.db.cfg.ctlVe = !CM.db.cfg.ctlVe; CM.audit('Control: conteo a ciegas', CM.db.cfg.ctlVe ? 'desactivado' : 'activado'); CM.save(); CM.render(); };
var bot = function () {
  if (gest()) return '<div class="row" style="margin-top:8px"><button class="btn" data-act="ctl-abrir">🔎 Control de caja</button>' + (CM.can('ajustes', 'edit') ? '<button class="btn" data-act="ctl-ciego" aria-pressed="' + !CM.db.cfg.ctlVe + '">' + (CM.db.cfg.ctlVe ? 'Conteo a ciegas: apagado' : 'Conteo a ciegas: activado') + '</button>' : '') + '</div>';
  return CM.can('caja', 'oper') && CM.cajaAbierta() ? '<div class="row" style="margin-top:8px"><button class="btn pri" data-act="ctl-contar">🧮 Contar la caja</button></div>' : '';
};
['caja', 'cierre'].forEach(function (k) {
  var v = CM.VIEWS[k]; if (!v) return;
  CM.VIEWS[k] = function () {
    var h = v.apply(this, arguments), i = h.indexOf('</h1>');
    if (k === 'cierre' && ciego() && CM.cajaAbierta()) return h.slice(0, i > 0 ? i + 5 : 0) + '</div></div><section class="card" style="max-width:560px;margin-top:14px"><h2>Contá la caja</h2><p>Contá los billetes y entregá el conteo. El cierre lo hace quien tiene ese permiso.</p>' + bot() + '</section>';
    return i > 0 ? h.slice(0, i + 5) + bot() + h.slice(i + 5) : h;
  };
});
function tapa() { try { if (ok() && ciego()) { tapaEsperado(d.getElementById('main') || d.querySelector('main')); tapaEsperado(d.getElementById('modalRoot')); } } catch (e) { /* nada */ } }
CM.afterRender = (function (p) { return function (r) { if (p) p(r); tapa(); }; })(CM.afterRender);
var mr = d.getElementById('modalRoot'); if (mr) new MutationObserver(tapa).observe(mr, { childList: true, subtree: true });
var cx = CM.acts['cx-corte']; if (cx) CM.acts['cx-corte'] = function () { return ciego() ? C.contar() : cx.apply(this, arguments); };
var ds = CM.acts['dz-descartar']; if (ds) CM.acts['dz-descartar'] = function (t) { var id = t.getAttribute('data-id'), h = CM.dzPausas().filter(function (x) { return x.id === id; })[0]; ds.apply(this, arguments); if (h && !CM.dzPausas().some(function (x) { return x.id === id; })) C.descartada(lin(h.lines)); };
/* avisos en la campana, para quien dirige */
var ua = CM.uxAvisos; if (ua) CM.uxAvisos = function () { var a = ua.apply(this, arguments); try { if (ok() && gest()) { var n = C.avisos().length; if (n) a.push({ k: 'ctl', c: 'warn', n: n, t: 'Control de caja', h: '#/caja' }); } } catch (e) { /* nada */ } return a; };
})(window);
