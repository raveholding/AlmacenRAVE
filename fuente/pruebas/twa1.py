# V29.13 · Turnos por WhatsApp en la agenda real de cada rubro. Uso: python3 twa1.py <url base> <prof|med|box|clase|gral> [capturas]
import sys,datetime
from playwright.sync_api import sync_playwright
U,K=sys.argv[1],sys.argv[2];CAP=sys.argv[3] if len(sys.argv)>3 else None;E=[];n=[0,0]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+str(m).replace('\n',' / ')[:230])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def abrir(w,h):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='America/Argentina/Salta');pg=c.new_page();pg.clock.install(time=datetime.datetime(2026,12,28,14,5,tzinfo=datetime.timezone.utc))
        pg.on('pageerror',lambda e:E.append(str(e)[:250]));pg.goto(U);pg.wait_for_timeout(4500)
        if pg.locator('#vbr-ov button').count():
            s=pg.locator('#vbr-ov .vbr-it[data-k=%s]'%{'box':'mix','clase':'todo'}.get(K,'x'));(s if s.count() else pg.locator('#vbr-ov button').nth(1 if K=='med' else 0)).click();pg.wait_for_timeout(2500)
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1500);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(1500);pg.evaluate("window.open=()=>null;openExternal=()=>{};"+("SCREENS.crm.show=()=>true;" if K=='gral' else '')+"A.twIr()");pg.wait_for_timeout(900);return pg
    pg=abrir(1366,900);ev=pg.evaluate
    ok(ev("twAg()===TW_AG[%r]"%{'med':'prof'}.get(K,K)),'usa la agenda del rubro')
    ok(pg.locator('.tw-g').is_visible() and ev("twOn()"),'pestaña Turnos visible y encendida en la demo')
    f=ev("twFoto()");s=str(f);ok(len(f['svcs'])>0 and (len(f['rec'])>0 or len(f.get('clases',[]))>0),'servicios: %d · %s'%(len(f['svcs']),[x['n'] for x in f['svcs']][:9]))
    tels=ev("S.customers.slice(0,300).map(c=>String(c.wa||'').replace(/\\D/g,'').slice(-8)).filter(x=>x.length==8)");noms=ev("S.customers.slice(0,300).map(c=>(c.name+' '+(c.last||'')).trim()).filter(x=>x.length>6)")
    ok(not any(t in s for t in tels) and not any(x in s for x in noms),'la foto para el servidor no lleva nombres ni teléfonos')
    soc=K=='clase';tel=ev("(S.customers.find(c=>c.wa&&c.status!=='baja'&&!G().res.some(r=>r.cust===c.id))||{}).wa") if soc else '5493874449988'
    pg.locator('#tw-tel').fill(tel);T=[]
    def di(t):
        pg.locator('#tw-t').fill(t);pg.locator('#tw-t').press('Enter');pg.wait_for_timeout(120);m=pg.locator('.tw-b').last.inner_text();T.append((t,m));return m
    cnt={'prof':"G().turnos.filter(t=>t.origin==='whatsapp'&&t.st!=='cancel'&&/^tw/.test(t.id))",'box':"SRVT.D().turnos.filter(t=>/^tw/.test(t.id)&&t.st!=='cancel')",'clase':"G().res.filter(r=>/^tw/.test(r.id))",'gral':"convs().flatMap(c=>c.appts||[]).filter(a=>/^tw/.test(a.id)&&a.st!=='cancelado')"}[{'med':'prof'}.get(K,K)]
    N=lambda:ev(cnt+'.length')
    if soc:
        pg.locator('#tw-tel').fill('5493870001112');m=di('quiero reservar una clase');ok('socios' in m,'quien no es socio pasa a una persona');pg.locator('#tw-tel').fill(tel)
    m=di('hola, qué tal');ok('No es de turnos' in m,'un saludo no lo toma')
    m=di('Quiero un turno');ok('1.' in m,m)
    for _ in range(9):
        m=T[-1][1]
        if 'confirmado' in m or 'Anotado' in m:break
        if 'A nombre de quién' in m:di('ana prueba')
        elif 'patente' in m:di('ae456fg fiat cronos 2021')
        else:di('5' if 'lugares' in m or 'Horarios' in m and '5.' in m else '1')
    ok('Turno confirmado' in T[-1][1],T[-1][1]);ok(N()==1,'quedó en la agenda real');
    if not soc and K!='gral':ok(ev(cnt+"[0].name").lower().startswith('ana'),'con el nombre')
    if K=='box':ok(ev("SRVT.D().bienes.some(b=>b.pat==='AE456FG'&&b.modelo==='cronos')"),'creó el vehículo con su patente')
    m=di('¿cuándo tengo turno?');ok('próximo turno' in m,m)
    # choque: otro teléfono no puede tomar el mismo lugar
    if K in('prof','med','box'):
        ok(ev("(()=>{const f=twFoto(),t=f.tur.find(x=>/^tw/.test(x.id));return !TWN.libres(f,{svc:t.svc,rec:t.rec},t.day,TWN.reloj(now())).some(x=>x.t===t.t)})()"),'ese lugar ya no se ofrece')
    m=di('cambiar turno');
    if 'falta muy poco' in m:ok(True,'cambio con poco margen: persona');ev("twS().ses={}");
    else:
        ok('1.' in m,m);m=di('3');ok('Cambio tu turno' in m,m);m=di('sí');ok('cambié' in m and N()==1,m)
        m=di('no voy a poder ir al turno');ok('Cancelo' in m,m);m=di('1');ok('cancelé' in m and N()==0,m)
    if CAP:pg.screenshot(path=f'{CAP}/tw_{K}_pc.png')
    ok(ev("twS().log.length")>=1,'queda en Últimos movimientos')
    # lo que tomó el servidor con la PC apagada
    r=ev("""()=>{const f=twFoto(),w=TWN.reloj(now()),sv=f.clases?f.clases.find(c=>c.n<c.cap&&c.day>w.day).svc:f.svcs[0].id;let L=[];for(let i=1;i<9&&!L.length;i++)L=TWN.libres(f,{svc:sv},addDays(w.day,i),w);const x=L[0],a={id:'twsrv1',tid:'twsrv1',k:'alta',c:'wwa-AAAAAAAAAAAAAAAAAAAAAAAA',nom:'Remota Prueba',ext:'AB123CD Gol',day:x.day,t:x.t,rec:x.rec,svc:sv,suc:'',dur:30};if(typeof TW_AG.prof.ok==='function'&&TW_AG.prof.ok())a.suc=bcEmp(x.rec).bc.br;if(TW_AG.box.ok())a.dur=60;
     const P={conv:a.c,chan:'wa',ext:'%s',name:'R',text:'dale',mid:'m1',ts:now(),bot:'✅ listo',acc:a};const r1=crmInbound(P,'901'),n1=twAg().lista().filter(t=>t.id==='twsrv1').length;const r2=crmInbound(Object.assign({},P,{mid:'m2'}),'902'),n2=twAg().lista().filter(t=>t.id==='twsrv1').length;
     const P2=Object.assign({},P,{conv:'wwa-BBBBBBBBBBBBBBBBBBBBBBBB',acc:Object.assign({},a,{id:'twsrv2',tid:'twsrv2',c:'wwa-BBBBBBBBBBBBBBBBBBBBBBBB'})});const r3=crmInbound(P2,'903');return[r1,n1,r2,n2,r3,twS().log[0],convById(P2.conv).unread]}"""%tel)
    ok(r[0] is True and r[1]==1 and r[3]==1,'turno tomado por el servidor: entra una sola vez aunque llegue repetido')
    if K in('prof','med','box'):ok(r[5].get('rev')==1,'si se superpone con uno del local, avisa para revisar')
    # chat web real: crmBot
    r=ev("""async()=>{const c=crmNew({id:'wweb-CCCCCCCCCCCCCCCCCCCCCC',chan:'web',name:'Web'});const s=crmSend;crmSend=async(c,t,e)=>crmAdd(c,'out',t,e);crmAdd(c,'in','quiero un turno',{});await crmBot(c,'quiero un turno');const m=convMsgs(c.id).find(z=>z.dir==='out')||{};const c2=crmNew({chan:'web',name:'W2',asg:'Alguien'});crmAdd(c2,'in','quiero un turno',{});await crmBot(c2,'quiero un turno');const m2=convMsgs(c2.id).find(z=>z.dir==='out')||{dir:'in'};crmSend=s;return[m.dir,m.text,m2.dir]}""")
    ok(r[0]=='out','chat web: contesta · '+r[1][:80]);ok(r[2]=='in','si ya lo atiende una persona no se mete')
    pg.locator('#tw-ant').fill('');pg.locator('[data-act=twSave]').click();ok('números' in pg.locator('body').inner_text(),'ajuste vacío: avisa')
    pg.locator('#tw-ant').fill('30');pg.locator('#tw-cerr').fill('29/12');pg.locator('[data-act=twSave]').click();pg.wait_for_timeout(200);ok(ev("twFoto().cerr.join()")=='2026-12-29','día cerrado guardado')
    pg.locator('[data-act=twToggle]').click();pg.wait_for_timeout(200);ok(ev("twFoto().on")is False and 'queda para el equipo' in di('quiero un turno'),'apagado no contesta')
    pg=abrir(390,844);ev=pg.evaluate;ok(ev("document.documentElement.scrollWidth")<=391,'celular sin desborde')
    pg.locator('#tw-tel').fill(tel);pg.locator('.tw-ej button').first.click();pg.wait_for_timeout(300)
    if CAP:pg.locator('.tw-g').scroll_into_view_if_needed();pg.screenshot(path=f'{CAP}/tw_{K}_cel.png')
    ok(not E,'sin errores: '+' | '.join(E[:3]));b.close()
print(f'{K}: {n[1]}/{n[0]}')
