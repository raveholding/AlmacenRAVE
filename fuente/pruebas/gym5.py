# V28 · Mapa del local (2D/3D + QR/NFC) del gimnasio: plano de ejemplo por rubro, editor (imán, girar, tamaño, deshacer/rehacer,
# superposición, guardar con versiones, exportar/importar), estado leído de Máquinas, permisos (ADMIN edita, Entrenador marca
# mantenimiento, Mostrador sólo mira), etiquetas A4, módulo que se apaga, enlace del socio con el plano, socio.html con ?estacion=,
# panel inferior, «Ir a entrenar» con temporizador, salón con clase (reserva con cupo) y celular 390×844 sin tapar la barra.
# Armar antes: sh tools/demos/build-demos.sh /tmp/gym-out gimnasio  y servir /tmp/gym-out/gimnasio por http
# Uso: python3 fuente/pruebas/gym5.py [http://127.0.0.1:8765/index.html]
import sys, json
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
BASE=URL.rsplit('/',1)[0]+'/'
errs=[];res=[]
def chk(c,m):
    print(('OK   ' if c else 'FALLA ')+m);res.append(bool(c))
def entrar(pg,rubro,quien='ADMIN'):
    pg.goto(URL);pg.wait_for_timeout(2300)
    pg.locator('#vbr-ov .vbr-it[data-k=%s]'%rubro).click();pg.wait_for_timeout(1300)
    pg.evaluate("$$('#vbg-ov').forEach(o=>o.remove())")
    fr=pg.frame_locator('#pubframe');fr.locator('#logo').dblclick();pg.wait_for_timeout(1200)
    pg.locator('.lg-qs button',has_text=quien).first.click();pg.wait_for_timeout(1500)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    ctx=b.new_context(viewport={'width':1280,'height':900});pg=ctx.new_page();ev=pg.evaluate
    pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    entrar(pg,'todo')
    chk(ev("scrOk('gmapa')") and ev("[...document.querySelectorAll('#side [data-id]')].some(x=>/mapa/i.test(x.textContent))") or ev("UX_GROUPS.ginst.items.some(i=>i[0]==='gmapa')"),'«Mapa del local» en la barra del gimnasio')
    ev("go('gmapa')");pg.wait_for_timeout(900)
    chk(ev("curScreen")=='gmapa' and pg.locator('#gmp-cv').is_visible(),'la pantalla abre con el plano dibujado')
    pl=ev("(()=>{const L=gMapa.plano();return{n:L.elementos.length,kb:L.elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03'),mus:L.elementos.filter(e=>e.tipo==='maquina'&&e.maquina_id&&e.zona_id==='z-mus').length,ej:L.ejemplo,ov:gMapa.overlaps().length}})()")
    chk(pl['kb'] and pl['kb']['nombre']=='Sector Kettlebells' and pl['kb']['tag']['nfc_id']=='NFC-PRUEBA-KB03' and len(pl['kb']['ejercicios'])>=3,'ejemplo: Sector Kettlebells con QR VB-GYM-KB03, NFC de prueba y ejercicios')
    chk(pl['mus']>=1 and pl['ej'] and pl['ov']==0,'ejemplo: máquinas de musculación vinculadas al catálogo, rotulado «ejemplo», sin superposiciones (%d elementos)'%pl['n'])
    chk('ejemplo' in pg.locator('.gmp-ej').inner_text(),'aviso «Plano de ejemplo» visible')
    # 3D y vuelta
    pg.locator('[data-act=gmpModo][data-m="3d"]').click();pg.wait_for_timeout(500)
    px=ev("(()=>{const c=document.getElementById('gmp-cv'),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<x.length;i+=40)if(x[i]>60||x[i+1]>60)n++;return n})()")
    chk(ev("gMapa.visor().view().modo")=='3d' and px>200,'visor 3D isométrico (mismo JSON) dibuja el plano')
    pg.locator('[data-act=gmpModo][data-m="2d"]').click();pg.wait_for_timeout(400)
    # estado leído de Máquinas
    st=ev("(()=>{const e=gMapa.plano().elementos.find(x=>x.tipo==='maquina'&&x.maquina_id);const q=gMq(e.maquina_id);const a=gMapa.estOf(e);q.state='rep';const b=gMapa.estOf(e);q.state='ok';return[a,b]})()")
    chk(st==['operativa','mantenimiento'],'el estado de la máquina sale de «Máquinas y mantenimiento»')
    # editor: seleccionar, arrastrar con imán, deshacer, rehacer
    ev("gMapa.sel(gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03').id)");pg.wait_for_timeout(300)
    kb0=ev("(()=>{const e=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03');return[e.x,e.y]})()")
    xy=ev("(()=>{const id=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03').id;return gMapa.visor().pantalla(id)})()")
    s=ev("gMapa.visor().view().s")
    pg.mouse.move(xy[0],xy[1]);pg.mouse.down();pg.mouse.move(xy[0]-s*2.3,xy[1]+s*3.2,steps=6);pg.mouse.up();pg.wait_for_timeout(300)
    kb1=ev("(()=>{const e=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03');return[e.x,e.y]})()")
    chk(kb1!=kb0 and all((v*2)%1==0 for v in kb1),'arrastrar mueve el sector y se acomoda a la grilla de 0,5 m (%s → %s)'%(kb0,kb1))
    chk('•' in pg.locator('#gmp-save').inner_text(),'«Guardar plano •» avisa cambios sin guardar')
    pg.locator('[data-act=gmpUndo]').click();pg.wait_for_timeout(200)
    chk(ev("(()=>{const e=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03');return[e.x,e.y]})()")==kb0,'deshacer vuelve a la posición anterior')
    pg.locator('[data-act=gmpRedo]').click();pg.wait_for_timeout(200)
    chk(ev("(()=>{const e=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03');return[e.x,e.y]})()")==kb1,'rehacer')
    # girar y tamaño desde el panel
    pg.locator('[data-act=gmpRot][data-d="90"]').click();pg.wait_for_timeout(150)
    pg.locator('#gmf-w').fill('5');pg.locator('#gmf-w').dispatch_event('change');pg.wait_for_timeout(150)
    r=ev("(()=>{const e=gMapa.draft().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03');return[e.rot,e.w*gMapa.draft().grid.cell_meters]})()")
    chk(r==[90,5],'girar 90° y ancho de 5 m desde el panel (%s)'%r)
    # superposición
    ev("(()=>{const L=gMapa.draft(),a=L.elementos.find(e=>e.tipo==='maquina'),b=L.elementos.filter(e=>e.tipo==='maquina')[1];b.x=a.x;b.y=a.y;gMapa.visor().redraw();})()")
    pg.locator('[data-act=gmpRot][data-d="45"]').click();pg.wait_for_timeout(200)
    chk('Se superponen' in pg.locator('#gmp-ov').inner_text(),'aviso de superposición entre equipos')
    pg.locator('[data-act=gmpSave]').click();pg.wait_for_timeout(300)
    chk(pg.locator('#modal-root .dlg',has_text='superpuestos').count()==1,'al guardar con superposición pide confirmar')
    pg.locator('#modal-root .mf [data-m=ok]').click();pg.wait_for_timeout(600)
    sv=ev("(()=>{const m=S.gym.mapa;return{v:m.plano.version,pr:m.plano.propio,vs:m.versiones.length,a:allAudit().some(a=>a.action==='GYM_MAPA_GUARDAR')}})()")
    chk(sv['v']==2 and sv['pr'] and sv['vs']==1 and sv['a'],'Guardar plano: versión 2, versión anterior guardada y auditoría')
    # versiones: restaurar la 1 al borrador
    pg.locator('[data-act=gmpVers]').click();pg.wait_for_timeout(300)
    pg.locator('[data-act=gmpRest]').first.click();pg.wait_for_timeout(500)
    chk(ev("gMapa.draft().version")==1 and ev("S.gym.mapa.plano.version")==2,'Versiones › Restaurar lleva la versión 1 al editor sin pisar la guardada')
    # importar / exportar
    js=ev("JSON.stringify(gMapa.plano())")
    o=json.loads(js);o['elementos'].append({'id':'x9','tipo':'cancha','nombre':'<b>Cancha</b> importada','zona_id':'z-acc','x':2,'y':26,'w':10,'h':5,'rot':0,'tag':{'codigo_qr':'vb-gym-cn9'},'ejercicios':[]})
    ev("t=>gMapaImportar(t)",json.dumps(o));pg.wait_for_timeout(500)
    im=ev("gMapa.draft().elementos.find(e=>e.id==='x9')")
    chk(im and '<' not in im['nombre'] and im['tag']['codigo_qr']=='VB-GYM-CN9','Importar JSON: valida y limpia (sin HTML) y queda en el borrador')
    ev("gMapaImportar('{no es json')");pg.wait_for_timeout(200)
    chk(ev("gMapa.draft().elementos.some(e=>e.id==='x9')"),'un archivo inválido no rompe el plano')
    # etiquetas A4
    h=ev("gMapaEtiquetasHTML()")
    chk('size:A4' in h and 'VB-GYM-KB03' in h and 'estacion=VB-GYM-KB03' in h and '<svg' in h,'etiquetas QR/NFC imprimibles en A4 con el enlace ?estacion=')
    # mantenimiento desde el mapa → Máquinas
    pg.locator('#modal-root .ov').evaluate_all("x=>x.forEach(o=>o.remove())")
    ev("gMapa.sel(gMapa.draft().elementos.find(e=>e.tipo==='maquina'&&e.maquina_id).id)");pg.wait_for_timeout(200)
    mid=ev("gMapa.draft().elementos.find(e=>e.tipo==='maquina'&&e.maquina_id).maquina_id")
    pg.locator('#gmp-side [data-act=gmpMant]').first.click();pg.wait_for_timeout(300)
    chk(ev("id=>gMq(id).state",mid)=='rep' and 'Mientras tanto' in pg.locator('#gmp-side').inner_text(),'marcar mantenimiento cambia la máquina en Máquinas y sugiere una alternativa')
    ev("id=>{gMq(id).state='ok';save()}",mid)
    # enlace del socio con el plano
    link=ev("(()=>{const s=gActives().find(x=>gDiff(gm(x.id).due,gT())<=0);return gAppLink(s)})()")
    chk(ev("(()=>{const s=gActives()[0];const p=gAppPayload(s);return !!(p.mp&&p.mp.e.some(r=>r[10]==='VB-GYM-KB03'))})()"),'el enlace de la app del socio lleva el plano compacto')
    # módulo que se apaga en Configuración › Rubro y módulos
    ev("go('config')");pg.wait_for_timeout(700)
    cb=pg.locator('#gp-mapa')
    chk(cb.count()==1,'Configuración › Rubro y módulos: casilla «Mapa del local»')
    if cb.count():
        cb.uncheck();pg.wait_for_timeout(500)
        chk(not ev("scrOk('gmapa')") and ev("allAudit().some(a=>a.action==='GYM_MAPA_MODULO')"),'apagado: la pantalla desaparece del menú (con auditoría)')
        pg.locator('#gp-mapa').check();pg.wait_for_timeout(400)
    # ---- app del socio ----
    sp=ctx.new_page();sp.on('pageerror',lambda e:errs.append('socio: '+str(e)[:200]))
    sp.set_viewport_size({'width':390,'height':844})
    sp.goto(link.replace('https://raveholding.github.io/VB-Demo-Gim.Club/',BASE));sp.wait_for_timeout(1200)
    sp.goto(BASE+'socio.html?estacion=VB-GYM-KB03');sp.wait_for_timeout(1500)
    chk(sp.locator('#mp-sheet').is_visible() and 'Sector Kettlebells' in sp.locator('#mp-sheet').inner_text(),'socio: ?estacion=VB-GYM-KB03 abre el mapa y el panel del Sector Kettlebells')
    chk(sp.evaluate("VB_SOCIO_MAPA.visor()&&VB_SOCIO_MAPA.visor().sel()")==sp.evaluate("VB_SOCIO_MAPA.find('VB-GYM-KB03').id"),'socio: la estación queda centrada y resaltada')
    sh=sp.evaluate("(()=>{const s=document.getElementById('mp-sheet').getBoundingClientRect(),t=document.getElementById('tabs').getBoundingClientRect();return{sb:s.bottom,tt:t.top,w:document.documentElement.scrollWidth}})()")
    chk(sh['sb']<=sh['tt']+1 and sh['w']<=391,'celular 390×844: el panel inferior no tapa la barra de abajo y nada se sale del ancho')
    chk(sp.locator('#mp-sheet [data-a=vid]').count()>=3,'socio: ejercicios sugeridos con su técnica')
    sp.locator('#mp-sheet [data-a=mpGo]').click();sp.wait_for_timeout(700)
    chk(sp.evaluate("VB_SOCIO.ui.tab")=='rutina' and sp.locator('article.ex.mp-hl').count()==1 and sp.locator('#timer-host .timer').count()==1,'«Ir a entrenar»: rutina activa con el ejercicio marcado y temporizador')
    sp.evaluate("VB_SOCIO.A.restStop()")
    sp.locator('[data-a=tab][data-t=inicio]').click();sp.wait_for_timeout(300)
    chk(sp.locator('[data-a=mpOpen]').count()==1,'socio: «Ver mapa» en Inicio')
    sp.locator('[data-a=mpOpen]').click();sp.wait_for_timeout(500)
    sp.select_option('#mp-sel',label='Prensa 45°');sp.wait_for_timeout(400)
    chk('Prensa' in sp.locator('#mp-sheet').inner_text(),'socio: selector manual')
    chk(sp.evaluate("VB_SOCIO_MAPA.focus('NFC-PRUEBA-KB03')"),'socio: el NFC de prueba (número de la etiqueta) encuentra el Sector Kettlebells')
    sp.wait_for_timeout(300)
    sp.locator('[data-a=mpModo][data-m="3d"]').click();sp.wait_for_timeout(300)
    chk(sp.evaluate("VB_SOCIO_MAPA.visor().view().modo")=='3d','socio: botón 2D | 3D')
    sp.close()
    # ---- Entrenador: ve y marca mantenimiento, no edita ----
    p2=ctx.new_page();p2.on('pageerror',lambda e:errs.append('entrenador: '+str(e)[:200]))
    p2.goto(URL);p2.wait_for_timeout(2000);p2.evaluate("$$('#vbr-ov,#vbg-ov').forEach(o=>o.remove())")
    p2.evaluate("(()=>{const u=S.users.find(x=>x.role==='entrenador');user=u;})()");p2.evaluate("go('gmapa')");p2.wait_for_timeout(800)
    chk(p2.locator('[data-act=gmpSave]').count()==0 and p2.locator('#gmp-cv').is_visible(),'Entrenador: ve el plano sin «Guardar plano»')
    p2.evaluate("gMapa.sel(gMapa.plano().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03').id)");p2.wait_for_timeout(200)
    chk(p2.locator('#gmp-side [data-act=gmpMant]').count()==1,'Entrenador: puede marcar mantenimiento')
    p2.evaluate("(()=>{const u=S.users.find(x=>x.role==='mostrador')||{id:'m',name:'M',role:'mostrador'};user=u;})()");p2.evaluate("rerender()");p2.wait_for_timeout(400)
    p2.evaluate("gMapa.sel(gMapa.plano().elementos.find(e=>e.tag.codigo_qr==='VB-GYM-KB03').id)");p2.wait_for_timeout(200)
    chk(p2.locator('#gmp-side [data-act=gmpMant]').count()==0 and p2.locator('[data-act=gmpAdd]').count()==0,'Mostrador: sólo mira')
    p2.close()
    # ---- rubros: club (cancha con reservas) y academia / estudio (salón con clase) ----
    for rub,tipo in (('club','cancha'),('academia','salon'),('danza','salon'),('box','sector')):
        q=ctx.new_page();q.on('pageerror',lambda e:errs.append(rub+': '+str(e)[:200]))
        q.goto(URL);q.wait_for_timeout(2000)
        q.evaluate("localStorage.clear()") if False else None
        q.evaluate("k=>{S.gym.pro.vert=k;S.gym.pro.mods=null;try{gRubroApply(true)}catch(e){}}",rub);q.wait_for_timeout(300)
        q.evaluate("$$('#vbr-ov,#vbg-ov').forEach(o=>o.remove());user=S.users.find(u=>u.role==='admin')||{id:'u1',name:'ADMIN',role:'admin'}");q.evaluate("S.gym.mapa=null;go('gmapa')");q.wait_for_timeout(800)
        r=q.evaluate("t=>{const L=gMapa.plano(),e=L.elementos.find(x=>x.tipo===t);if(!e)return null;gMapa.sel(e.id);return{rub:L.rubro,n:e.nombre,v:e.vinculo,cl:(e.clases||[]).length,kb:L.elementos.some(x=>x.tag.codigo_qr==='VB-GYM-KB03'),side:document.getElementById('gmp-side').innerText,ov:gMapa.overlaps().length}}",tipo)
        if rub=='club':
            chk(r and r['v'] and 'Próxima reserva' in r['side'] and 'Reservar' in r['side'] and r['kb'] and r['ov']==0,'Club: cancha «%s» unida a sus reservas, con Reservar; gimnasio del club con Sector Kettlebells'%(r and r['n']))
            sc=q.evaluate("(()=>{const s=gActives()[0];const p=gAppPayload(s);return p.mp.e.filter(r=>r[1]==='cancha').map(r=>r[13])})()")
            chk(sc and all('nx' in x and 'lb' in x for x in sc),'Club: el enlace del socio lleva la próxima reserva y los horarios libres de cada cancha')
        elif rub=='box':
            chk(r and r['kb'] and r['ov']==0 and any('WOD' in z for z in q.evaluate("gMapa.plano().zonas.map(z=>z.nombre)")),'Box: zona WOD / Funcional y Sector Kettlebells')
        else:
            chk(r and r['cl']>=1 and 'Próxima clase' in r['side'] and 'lugares' in r['side'] and r['ov']==0,'%s: salón «%s» unido a sus clases con la próxima clase y el cupo'%(rub.capitalize(),r and r['n']))
        q.close()
    # ---- celular 390 en el sistema ----
    m=ctx.new_page();m.set_viewport_size({'width':390,'height':844});m.on('pageerror',lambda e:errs.append('390: '+str(e)[:200]))
    m.goto(URL);m.wait_for_timeout(2000);m.evaluate("$$('#vbr-ov,#vbg-ov').forEach(o=>o.remove());user=S.users.find(u=>u.role==='admin')||{id:'u1',name:'ADMIN',role:'admin'}");m.evaluate("go('gmapa')");m.wait_for_timeout(900)
    w=m.evaluate("(()=>{const v=document.getElementById('gmp-cvw').getBoundingClientRect();return{sw:document.documentElement.scrollWidth,cw:v.width,r:v.right}})()")
    chk(w['sw']<=391 and w['r']<=391,'sistema en el celular (390): el mapa entra en el ancho (%s)'%w)
    m.close()
    chk(not errs,'sin errores de JavaScript '+str(errs[:4]))
    b.close()
print('\n%d/%d OK'%(sum(res),len(res)))
