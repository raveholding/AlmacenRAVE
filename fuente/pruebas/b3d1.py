"""Boca 3D (Odontología): asistente, voz, escaneo del paciente, historia clínica y pantalla del paciente. Uso: python3 b3d1.py <url> [carpeta de capturas]"""
import sys,datetime
from playwright.sync_api import sync_playwright
U=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else '';n=[0,0];E=[]
def ok(c,m,x=''):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+m+('' if c else ' · '+str(x)[:300]))
STL="""()=>{const S=BOCA3D.escaneo,_=S._,ej=S.ejemplo(),c=Math.cos(1.1),s=Math.sin(1.1),M=[[c,-s,0],[0,0,1],[-s,-c,0]],F={};for(const k of['sup','inf']){const x=_.ubicar(_.leerMalla(ej.m[k]),{e:M,o:[30,-12,55]}),n=x.i.length/3,b=new Uint8Array(84+50*n),d=new DataView(b.buffer);d.setUint32(80,n,true);for(let t=0;t<n;t++)for(let q=0;q<3;q++)for(let a=0;a<3;a++)d.setFloat32(84+50*t+12+q*12+a*4,x.p[x.i[t*3+q]*3+a],true);F[k]=btoa(Array.from(b,v=>String.fromCharCode(v)).join(''));}return F;}"""
import base64
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def entrar(pg):
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1500);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(1500);pg.evaluate("go('mdvoz')");pg.wait_for_timeout(900)
    def abrir(r,w=1366,h=900):
        cx=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Argentina/Salta');cx.on('page',lambda q:q.on('pageerror',lambda e:E.append(str(e))));pg=cx.new_page();pg.on('console',lambda m:E.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and '404' not in m.text else 0);pg.goto(U+'?rubro='+r);pg.wait_for_timeout(5000);entrar(pg);return pg
    pg=abrir('odonto');ev=pg.evaluate
    ok(ev("!window.BOCA3D"),'el motor no se baja hasta abrirlo');ok(pg.get_by_text('Ver la boca en 3D').count()==1,'el asistente ofrece la boca en 3D')
    say=lambda t,w=250:(ev("t=>{const r=MDVOZ.oir(t);return r&&r.msg}",t),pg.wait_for_timeout(w))[0]
    m=say('mostrame la boca en 3D',4000);ok('3D' in str(m) and ev("!!MDB3.eng"),'voz: «mostrame la boca en 3D»',m)
    if OUT:pg.locator('#mv-b3').screenshot(path=OUT+'/b3_a.png')
    m=say('caries oclusal en el 46');ok(ev("MDB3.eng.estado.odo['46'].f.O")=='c' and ev("MDB3.eng.estado.sel")=='46','lo dictado se pinta y se enfoca',m)
    m=say('en el 36 falta la pieza, le vamos a hacer un implante a 850 mil');ok(ev("MDB3.eng.estado.odo['36'].t")=='imp','el implante del presupuesto aparece en la boca',m)
    for f,e,c in[('mostrame el 11','Pieza 11',"MDB3.eng.estado.sel==='11'"),('mostrame las raíces','raíces',"MDB3.eng.estado.encO<.5"),('con encía','encía',"MDB3.eng.estado.encO===1"),('abrí la boca','abierta',"MDB3.eng.estado.abO>.7"),('cerrá la boca','cerrada',"MDB3.eng.estado.abO===0"),('mostrame la arcada superior','superior',"MDB3.eng.estado.vista==='arriba'"),('más cerca','cerca',"MDB3.eng.estado.zoom>1.2"),('mostrame cómo se coloca el implante','implante',"MDB3.modo()==='implante'&&MDB3.eng.estado.imId==='36'"),('pausa','pausa',"!MDB3.eng.estado.jug"),('seguí','va',"MDB3.eng.estado.jug"),('volvé a la boca','boca',"MDB3.modo()==='boca'"),('mostrame el odontograma','odontograma',"MDVOZ.tv==='odo'"),('mostrame el escaneo','no tiene',"MDB3.modo()==='paciente'")]:
        m=say(f);ok(e.lower() in str(m).lower() and ev(c),f'voz: «{f}»',m)
    m=say('presupuestá una corona en el 24 a 380 mil');ok(ev("MDVOZ.dr[MDVOZ.cust].items.length")==2 and 'orona' in str(m),'presupuestar sigue andando con el 3D abierto',m)
    F=ev(STL);fs=[{'name':'Paciente_UpperJawScan.stl','mimeType':'model/stl','buffer':base64.b64decode(F['sup'])},{'name':'Paciente_LowerJawScan.stl','mimeType':'model/stl','buffer':base64.b64decode(F['inf'])}]
    say('mostrame el escaneo');pg.set_input_files('[data-b3f=""]',fs);pg.wait_for_timeout(3000)
    ok(ev("!!MDB3.esc&&Object.keys(MDB3.esc.m).length===2&&MDB3.eng.hayEscaneo()"),'sube las dos arcadas (STL)');ok(ev("(()=>{const h=MDV.hc(MDVOZ.cust).b3;return h.sup.n.includes('Upper')&&h.inf.n.includes('Lower')})()"),'reconoce superior e inferior por el nombre')
    ok(ev("(()=>{const t=MDB3.esc.t,M=[[Math.cos(1.1),-Math.sin(1.1),0],[0,0,1],[-Math.sin(1.1),-Math.cos(1.1),0]];return [0,1,2].every(a=>t.e[a].reduce((s,v,k)=>s+v*M[k][a],0)>.93)})()"),'la acomoda sola')
    if OUT:pg.locator('#mv-b3').screenshot(path=OUT+'/b3_b.png')
    with pg.expect_popup() as q:pg.locator('[data-act=mvTV]').click()
    tv=q.value;tv.set_viewport_size({'width':1000,'height':640});tv.wait_for_timeout(5000);ok(tv.evaluate("!!g&&g.hayEscaneo()&&g.estado.modo==='paciente'"),'pantalla del paciente: muestra el escaneo')
    if OUT:tv.screenshot(path=OUT+'/b3_tv1.png')
    say('mostrame cómo se coloca el implante',4000);ok(tv.evaluate("g.estado.modo==='implante'&&g.estado.t>0"),'pantalla del paciente: sigue la animación')
    say('mostrame el 36');tv.wait_for_timeout(2500);ok(tv.evaluate("g.estado.modo==='boca'&&g.estado.sel==='36'"),'pantalla del paciente: sigue la pieza')
    if OUT:tv.screenshot(path=OUT+'/b3_tv2.png')
    say('mostrame el presupuesto',1500);ok(tv.evaluate("!g&&/Total/.test(document.body.innerText)"),'pantalla del paciente: pasa al presupuesto');tv.close()
    c=ev("MDVOZ.cust");ev("save()");pg.wait_for_timeout(1200);pg.reload();pg.wait_for_timeout(5000);entrar(pg);ev("c=>{const s=document.getElementById('mv-c');s.value=c;s.dispatchEvent(new Event('change'))}",c);pg.wait_for_timeout(500);say('mostrame el escaneo',3500);ok(ev("!!MDB3.esc"),'el escaneo queda guardado en el equipo')
    ev("(()=>{const s=document.getElementById('mv-c');s.value=[...s.options].map(o=>o.value).find(v=>v&&v!==MDVOZ.cust);s.dispatchEvent(new Event('change'))})()");pg.wait_for_timeout(1800);ok(ev("!MDB3.esc&&MDB3.cid===MDVOZ.cust&&!MDB3.eng.hayEscaneo()"),'otro paciente no ve el escaneo ajeno')
    ev("hceOpen(MDVOZ.cust,'odo')");pg.wait_for_timeout(500);pg.locator('[data-hc=b3]').click();pg.wait_for_timeout(2000);ok(pg.locator('.b3-m canvas').count()==1,'historia clínica: «Ver en 3D»')
    pg.locator('.b3-m [data-b3=paciente]').click();pg.locator('.b3-m [data-b3=ejemplo]').click();pg.wait_for_timeout(2500);ok(ev("!!MDB3.esc"),'escaneo de ejemplo de la demo')
    if OUT:pg.screenshot(path=OUT+'/b3_hc.png')
    pg.locator('.b3-m [data-b3=borrar]').click();pg.wait_for_timeout(200);ok(ev("!!MDB3.esc"),'quitar pide confirmar');pg.locator('.b3-m [data-b3=borrar]').click();pg.wait_for_timeout(500);ok(ev("!MDB3.esc"),'quitar el escaneo');pg.context.close()
    pg=abrir('odonto',390,844);pg.get_by_text('Ver la boca en 3D').click();pg.wait_for_timeout(4500);ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'celular: no se corre de costado')
    if OUT:pg.locator('#mv-b3').screenshot(path=OUT+'/b3_cel.png')
    pg.context.close();pg=abrir('medico');ok(pg.get_by_text('Ver la boca en 3D').count()==0,'en médico no aparece');pg.context.close()
ok(not E,'sin errores',E[:3]);print(f'{n[1]}/{n[0]} OK');sys.exit(n[0]!=n[1])
