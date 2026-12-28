# V29.12 · Manos libres (demo Medicina). Uso: python3 voz1.py <url> [carpeta capturas]
import sys,datetime
from playwright.sync_api import sync_playwright
U=sys.argv[1];CAP=sys.argv[2] if len(sys.argv)>2 else None;E=[];n=[0,0]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m)
FAKE="""window.speechSynthesis&&(speechSynthesis.speak=()=>{});window.__R=[];class SR{start(){if(this.run)throw new Error('ya');this.run=1;window.__R.push(this)}stop(){this.run=0;setTimeout(()=>this.onend&&this.onend(),0)}};window.SpeechRecognition=window.webkitSpeechRecognition=SR;
window.__decir=t=>{const r=window.__R[window.__R.length-1];const x=[{transcript:t}];x.isFinal=true;r.onresult({resultIndex:0,results:[x]});};"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def abrir(i,w=1366,h=900):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Argentina/Salta');c.add_init_script(FAKE);pg=c.new_page();pg.clock.install(time=datetime.datetime(2026,12,28,14,5,tzinfo=datetime.timezone.utc))
        pg.on('pageerror',lambda e:E.append(str(e)[:250]));pg.goto(U);pg.wait_for_timeout(4500);pg.locator('#vbr-ov button').nth(i).click();pg.wait_for_timeout(2500)
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1500);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(2200);pg.evaluate("go('mdvoz')");pg.wait_for_timeout(600);return pg
    pg=abrir(1);ev=pg.evaluate;D="MDVOZ.dr[MDVOZ.cust]"
    ok(ev("!!MDVOZ.cust"),'arranca con el paciente que está en el sillón')
    say=lambda t:(ev("t=>{const r=MDVOZ.oir(t);return r&&r.msg}",t),pg.wait_for_timeout(60))[0]
    pg.locator('.mv-btn').click();pg.wait_for_timeout(200);ok(ev("MDVOZ.on"),'el botón empieza a escuchar')
    pg.evaluate("__decir('caries')");pg.evaluate("__decir('caries oclusal')");pg.evaluate("__decir('caries oclusal en el dieciséis')");pg.wait_for_timeout(1500);ok(ev(D+".odo['16'].f.O")=='c','por micrófono: caries oclusal en 16')
    m=say('En el 36 le vamos a hacer un implante, así que marcalo como que falta la pieza.');ok(ev(D+".odo['36'].t")=='aus' and 'precio' in m,'36 ausente + implante, pide precio: '+m)
    m=say('ochocientos cincuenta');ok(ev(D+".items[0].precio")==85000000,m)
    m=say('El implante, en vez de 850, ponelo en 650.');ok(ev(D+".items[0].precio")==65000000,m)
    m=say('hay que hacer una resina en el veintiséis oclusal');ok(ev(D+".odo['26'].f.O")=='i' and ev(D+".items.length")==2,m)
    m=say('caries en 14 y 15 mesial');ok(ev("[%s.odo['14'].f.M,%s.odo['15'].f.M].join()"%(D,D))=='c,c',m)
    m=say('deshacer');ok(not ev("!!%s.odo['14']"%D),'deshace lo último')
    m=say('descuento del 10 por ciento');ok(ev(D+".desc")==10,m)
    m=say('en 3 cuotas');ok(ev(D+".cuotas")==3,m)
    m=say('¿Me leés las piezas, por favor?');ok(m and '16: caries oclusal' in m,'lee: '+str(m)[:90])
    m=say('¿Lo podés anotar el jueves a las 4 y cuarto? turno');ok(m and ('Turno' in m or '1: Sobreturno' in m),m)
    if '1: Sobreturno' in m: ok('1: Sobreturno' in m,'ofrece opciones');m=say('el sobreturno')
    ok(ev(D+".turno.day+' '+"+D+".turno.t")=='2026-12-31 975',m)
    m=say('receta amoxicilina 500 cada 8 horas');ok(ev(D+".docs.length")==1,m)
    m=say('anotá el paciente refiere sensibilidad al frío');ok('sensibilidad' in ev(D+".ev.join(' ')"),m)
    m=say('alérgico a la penicilina');ok(ev(D+".alerg.join()")=='Penicilina',m)
    m=say('receta penicilina 500');ok('Atención' in m,m)
    m=say('bla bla cualquier cosa');ok('No lo entendí' in m,'lo que no entiende no se aplica')
    if CAP: pg.screenshot(path=CAP+'/voz_odo.png',full_page=True)
    ant=ev("(()=>{const h=BCR.ST().h[MDVOZ.cust];return[h.ev.length,BCR.ST().planes.length,G().turnos.length,h.docs.length,JSON.stringify(h.odo)]})()")
    tv=ev("(MDVOZ.tv='pre',mdPac())");ok('Tu presupuesto' in tv and 'enicilina' not in tv and 'sensibilidad' not in tv,'la pantalla del paciente no muestra datos clínicos')
    with pg.expect_popup() as pp: pg.locator('[data-act=mvTV]').click()
    q=pp.value;q.wait_for_timeout(900);ok('Tu presupuesto' in q.locator('body').inner_text(),'pantalla del paciente en otra ventana')
    if CAP: q.set_viewport_size({'width':1280,'height':720});ev("MDVOZ.tv='odo'");q.wait_for_timeout(900);q.screenshot(path=CAP+'/voz_tv.png')
    m=say('firmar');ok(ev("BCR.ST().h[MDVOZ.cust].ev.length")==ant[0],'la voz no firma: abre la revisión')
    t=ev("document.getElementById('modal-root').innerText");ok('Revisá la receta' in t and 'Amoxicilina' in t,'avisa la receta que choca con la alergia (misma familia)')
    if CAP: pg.wait_for_timeout(300);pg.screenshot(path=CAP+'/voz_rev.png')
    cid=ev("MDVOZ.cust");pg.locator('#modal-root button:has-text("Firmar y guardar")').click();pg.wait_for_timeout(500)
    z=ev("(id=>{const h=BCR.ST().h[id],p=BCR.ST().planes.slice(-1)[0];return{ev:h.ev.length,pl:BCR.ST().planes.length,t:G().turnos.length,docs:h.docs.length,o:h.odo['36'].t,al:h.alerg.includes('Penicilina'),pac:MDV.plTot(p).pac,it:p.items.map(MDV.inom)}})",cid)
    ok(z['ev']==ant[0]+1 and z['pl']==ant[1]+1 and z['t']==ant[2]+1 and z['docs']==ant[3]+2 and z['o']=='aus' and z['al'],'al firmar entra todo: '+str(z))
    pg.locator('[data-act=plOpen]').click();pg.wait_for_timeout(500);t=ev("document.getElementById('modal-root').innerText");ok('Implante' in t and '585.000' in t,'el plan muestra el implante con su precio y el descuento');ev("document.querySelectorAll('#modal-root .ov').forEach(o=>o.remove())")
    ok(ev("MDVOZ.on"),'sigue escuchando');ev("go('mdsala')");pg.wait_for_timeout(1500);ok(not ev("MDVOZ.on"),'al salir de la pantalla se apaga el micrófono')
    pg.context.close()
    for i,(r,F) in enumerate([('medico',['motivo dolor de cabeza hace tres días','presión 120 80, peso 72','diagnóstico cefalea tensional','orden hemograma y glucemia','control en 15 días a las 5 y media']),None or ('x',[]),('clinica',['presión 13 8','orden ecocardiograma','control en un mes a las 11']),('kinesio',['dolor 7 de 10','presupuestá 10 sesiones de kinesiología','turno el jueves a las 4 y media']),('psico',['motivo ansiedad','turno en una semana a las 6 de la tarde'])]):
        if r=='x': continue
        pg=abrir(i,390 if i in(0,3) else 1366,844);ev=pg.evaluate
        for f in F:
            o=ev("t=>{const r=MDVOZ.oir(t);return[r&&r.ok,r&&r.msg]}",f);ok(o[0] or 'ocupado' in (o[1] or '') or 'domingo' in (o[1] or ''),r+' · '+f+' → '+str(o[1]))
        ej=ev("[...document.querySelectorAll('.mv-ej button')].map(b=>{const r=MDVOZ.oir(b.dataset.t);return b.dataset.t+' → '+(r?r.msg:'')}).filter(x=>/No lo entendí/.test(x))");ok(not ej,r+' · los ejemplos se entienden '+str(ej))
        ok(ev("document.documentElement.scrollWidth-innerWidth")<=1,r+' · sin desborde')
        if CAP: pg.wait_for_timeout(300);pg.screenshot(path=CAP+'/voz_%s.png'%r,full_page=i in(0,3))
        pg.context.close()
ok(not E,'sin errores '+str(E));print('%d/%d OK'%(n[1],n[0]))
