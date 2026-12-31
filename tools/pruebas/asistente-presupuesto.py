#!/usr/bin/env python3
"""Presupuestos hablados y comprensión del asistente, en todos los rubros. Uso: asistente-presupuesto.py carpeta [carpeta…] (cada una con index.html)"""
import sys,os
from playwright.sync_api import sync_playwright
JS="""()=>{const X=[],ok=(n,c,d)=>X.push([n,!!c,c?'':String(d||'').slice(0,260)]);const di=(f,o)=>{asRun(f,o||'text');const m=AS.log[AS.log.length-1];const w=[...document.querySelectorAll('#modal-root .ov')];m.v=w.length;w.forEach(x=>x.remove());return m;};
 const nada=()=>{AS.pending=null;pos.lines=[];pos.cust='';};const L=S.products.filter(p=>!/kilo|litro/i.test(p.name)&&!p.archived&&p.active!==false&&p.price>0&&p.id!=='p_envio');
 /* productos con nombre propio: los que se encuentran solos con sus primeras palabras */
 const cor=p=>pfull(p).replace(/\\([^)]*\\)/g,' ').replace(/[^\\wáéíóúñüÁÉÍÓÚÑ. ]/g,' ').split(/\\s+/).filter(Boolean).slice(0,5).join(' ');
 let U=L.filter(p=>!/\\d| y | e | con | para | por | de /i.test(' '+cor(p)+' ')&&cor(p).length>4&&ASPR.busca(cor(p)).length===1);if(U.length<2)U=L.filter(p=>!/ y | e /i.test(' '+cor(p)+' ')&&!/^\\d/.test(cor(p))&&ASPR.busca(cor(p)).length===1);if(U.length<2)return{X:[['hay productos para probar',false,L.length+' / '+U.length]]};const[a,b]=U,A0=cor(a).toLowerCase(),B0=cor(b).toLowerCase(),n0=quotes().length,st=a.stock;
 const lin=q=>q.lines.map(l=>l.pid+':'+l.qty).join(',');let m;
 nada();m=di('haceme un presupuesto para Zulema Quipildor de 3 '+A0+' y 2 '+B0);ok('arma dos productos con cliente nuevo',m.state==='confirmar'&&/Zulema Quipildor/.test(m.t),m.t);
 m=di('agregá 4 más');m=di('sacá '+A0);ok('agrega y saca hablando',m.state==='confirmar'&&!m.t.includes(pfull(a)),m.t);m=di('que sean 5');ok('cambia la cantidad',/• 5 ×/.test(m.t),m.t);m=di('y 1 '+A0);
 const T0=quotes().length;ok('sin confirmar no guarda',T0===n0,T0);m=di('sí');const q=quotes()[quotes().length-1];ok('guarda al confirmar',m.state==='ejecutado'&&quotes().length===n0+1&&q.custName==='Zulema Quipildor'&&q.lines.length===2&&q.lines.some(l=>l.pid===b.id&&l.qty===5),m.t+lin(q));ok('no toca el stock',a.stock===st,a.stock);
 ok('total correcto',q.total===q.lines.reduce((s,l)=>s+Math.round(l.qty*l.price),0)&&q.total>0,q.total);m=di('mandalo por whatsapp');ok('deja listo el WhatsApp',m.v===1,m.t);
 nada();m=di('armame un presupuesto');ok('pregunta qué lleva',m.state==='pregunta',m.t);m=di('2 '+B0);ok('sigue la conversación',m.state==='confirmar',m.t);m=di('cuánto stock hay de '+A0);ok('una pregunta en el medio no lo pierde',/Seguimos/.test(m.t),m.t);m=di('cancelar');ok('cancela sin guardar',quotes().length===n0+1&&!AS.pending,m.t);
 nada();const e=A0.split(' ').map(w=>w.length>6?w.slice(0,3)+w.slice(4):w).join(' ');if(e!==A0){m=di('presupuesto de 2 '+e);ok('tolera errores de dictado',m.state==='confirmar'&&m.t.includes(pfull(a))||m.state==='pregunta'&&/Cuál/.test(m.t),e+' → '+m.t);}
 nada();m=di('agregá 2 '+A0+' y 3 '+B0);ok('carga varios al ticket',pos.lines.length===2||m.state==='rechazado'&&/stock/i.test(m.t),m.t);nada();
 [['cuánta plata hay en la caja',/caja/i],['cuántos presupuestos tengo',/presupuesto/i],['quién es el mejor cliente',/compr|cliente/i],['cuál es el producto más vendido',/vendido|ventas/i],['cuánto gané este mes',/vendiste/i],['abrí presupuestos',/Presupuestos/],['abrir la caja',/Caja/],['qué día es hoy',/Hoy es/],['cuánto vendimos hoy',/Ventas hoy/i],['imprimí el último presupuesto',/imprimir/i]].forEach(([f,r])=>{nada();const m=di(f);ok('entiende «'+f+'»',r.test(m.t)&&!/No te entendí|No encontré/.test(m.t),m.t);});
 nada();m=di('cargá un gasto de 5000 en nafta');ok('gasto: abre la carga',m.v===1||/caja/i.test(m.t),m.t);nada();m=di('agregá un cliente que se llama Pedro Gómez');ok('cliente nuevo: abre la ficha',m.v===1,m.t);
 nada();m=di('blablá xqzw');ok('si no entiende, no hace nada y sugiere',/No te entendí/.test(m.t)&&/•/.test(m.t),m.t);
 ok('entre varias versiones del dictado elige la que entiende',asElige(['armame un pues puesto','armame un presupuesto','arma un puesto'])==='armame un presupuesto','');nada();return{X};}"""
tot=mal=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for d in sys.argv[1:]:
        g=b.new_context(viewport={'width':1366,'height':850}).new_page();E=[];g.on('pageerror',lambda x:E.append(str(x)[:200]));g.goto(f'file://{os.path.abspath(d)}/index.html#acceso');g.wait_for_timeout(2600)
        try:
            g.evaluate("(document.querySelector('button[data-lgu]')||document.querySelector('.lg-qs button')||document.querySelector('[data-act=login]')).click()");g.wait_for_timeout(2600);g.evaluate("document.querySelectorAll('#vbr-ov,#vbg-ov').forEach(x=>x.remove())")
            if not g.evaluate("asisOn()&&!!window.ASPR"):print('–',os.path.basename(d),'asistente apagado');continue
            X=g.evaluate(JS)['X']
        except Exception as e:
            if 'null' in str(e):print('–',os.path.basename(d),'sin entrada de prueba');continue
            X=[['corre',False,str(e)[:300]]]
        X.append(['sin errores',not E,E[:2]]);f=[x for x in X if not x[1]];tot+=len(X);mal+=len(f);print('✔' if not f else '✘',os.path.basename(d),f'{len(X)-len(f)}/{len(X)}');[print('    ✘',x[0],'→',str(x[2]).replace('\n',' / ')) for x in f];g.close()
print(f'{tot-mal}/{tot}');sys.exit(1 if mal else 0)
