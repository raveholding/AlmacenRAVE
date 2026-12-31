# Sucursales para todo Vincular Business (p103): demos y, si está la réplica local, Almacén RAVE con dos equipos. Uso: suc2.py <carpeta de demos> [nube]
import sys,subprocess
from playwright.sync_api import sync_playwright
res=[];errs=[]
def chk(c,m):res.append(bool(c));print(('OK   ' if c else 'FALLA ')+m)
VEN="""([id,q])=>{const p=prod(id);pos.lines=[];pos.lines.push({pid:p.id,name:p.name,rubro:p.rubro,qty:q,price:p.price,cost:p.cost,list:p.price,disc:0,unit:'u'});const r=commitSale('efectivo',false,'local',pos.lines,{recv:0});pos.lines=[];document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove());return r&&(r.err||r.n||'ok')}"""
ABRE="(reg)=>{const r=regOf(reg);S.sessions.filter(s=>!s.closedAt&&s.caja===S.tenant.caja).forEach(s=>s.closedAt=now());S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0,regId:r.id,regName:r.name,branchId:r.branchId});S.tenant.regId=reg;cjSet(S.sessions[S.sessions.length-1].id);save();return dpCur()}"
NUEVA="""async n=>{go('cajasx');await new Promise(r=>setTimeout(r,300));document.querySelector('#suc-card [data-act=brEdit]').click();document.querySelector('#br-n').value=n;document.querySelector('#br-c').value=n.slice(0,2);document.querySelector('#modal-root [data-m=ok]').click();await new Promise(r=>setTimeout(r,300));const b=S.branches.find(x=>x.name===n);return{b:b.id,d:b.dep,r:(S.registers.find(x=>x.branchId===b.id)||{}).id}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for d in ('mayorista','mostrador','ropa'):
        g=b.new_context(viewport={'width':1366,'height':900}).new_page();g.on('pageerror',lambda e:errs.append(d+str(e)[:200]));g.goto(f'file://{sys.argv[1]}/{d}/index.html#acceso');g.wait_for_timeout(2200);g.evaluate("document.querySelector('.lg-qs button').click()");g.wait_for_timeout(1500);g.add_style_tag(content='#vbr-ov,#vbg-ov{display:none!important}');e=g.evaluate
        chk(not e("uxVis('cajasx')") and not e("VB_SUC()"),f'{d}: nace sin sucursales')
        r=e("giSetMod('sucursales',true)")
        if d=='mostrador' and r:chk('no está incluido' in r,'mostrador (Base): viene con Crecer');e("S.cfg.plan='mayorista';save()");r=e("giSetMod('sucursales',true)")
        chk(r=='' and e("VB_SUC()&&uxVis('cajasx')&&uxVis('depositos')"),f'{d}: se prende y aparece en Gestión de caja {r}')
        P=e("S.products.filter(p=>p.active&&p.stock>20&&p.id!=='p_envio')[0].id");s0=e("i=>prod(i).stock",P);dn=e("dpList().length")
        n=e(NUEVA,'Sucursal Norte');chk(n['d'] and n['r'] and e("dpList().length")==dn+1,f'{d}: la sucursal nueva nace con su caja y su depósito')
        c0=e("(()=>{const b=S.branches[0];return b.dep||b.id})()");h=e("([i,k])=>dpQty(i,k)",[P,c0])
        t=e("([a,b,i])=>{const r=dpSend(a,b,[{pid:i,qty:10}],'');if(r.err)return r.err;const q=dpReceive(r.t.id,{},'');return q.err||'ok'}",[c0,n['d'],P]);chk(t=='ok' and e("([i,k])=>dpQty(i,k)",[P,n['d']])==10 and e("i=>prod(i).stock",P)==s0,f'{d}: el administrador mueve stock {t}')
        chk(e(ABRE,n['r'])==n['d'],f'{d}: al abrir la caja del Norte descuenta de su depósito');v=e(VEN,[P,3]);chk(e("([i,k])=>dpQty(i,k)",[P,n['d']])==7 and e("([i,k])=>dpQty(i,k)",[P,c0])==h-10,f'{d}: la venta sale del Norte {v}')
        e("go('cajasx')");g.wait_for_timeout(300);t=g.inner_text('#suc-card');chk('Sucursal Norte' in t and 'Mover plata' in t and 'Mover stock' in t,f'{d}: tarjeta de sucursales');g.screenshot(path=f'/tmp/suc2_{d}.png')
        g.click('#suc-card [data-act=xfer]');g.wait_for_timeout(300);chk('Caja Sucursal Norte' in g.inner_text('#modal-root'),f'{d}: mover plata ofrece la caja nueva');e("document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())")
        g.click('[data-act=sucStock]');g.wait_for_timeout(400);chk(e("curScreen")=='depositos' and 'Nueva transferencia' in g.inner_text('#view'),f'{d}: mover stock abre el envío')
        chk(e("(()=>{const u=user;user=Object.assign({},u,{role:'supervisor'});const r=dpSend(dpList()[0].id,dpList().slice(-1)[0].id,[{pid:S.products[0].id,qty:1}],'');user=u;return r.err||''})()")!='',f'{d}: un supervisor no mueve stock')
        chk('Primero apagá' in e("giSetMod('depots',false)"),f'{d}: no se puede dejar la sucursal sin depósito')
        x=e("[S.branches.length,S.registers.length,S.products.length].join()");chk(e("giSetMod('sucursales',false)")=='' and not e("VB_SUC()") and e("[S.branches.length,S.registers.length,S.products.length].join()")==x,f'{d}: apagar no borra nada')
        chk(e("giSetMod('sucursales',true)")=='' and e("S.branches.length")==int(x.split(',')[0]),f'{d}: vuelve igual')
        g.context.close()
    if 'nube' in sys.argv:
        B='https://localhost:3443';sql=lambda q:subprocess.run(['curl','-sk','--noproxy','localhost',B+'/__sql','--data-binary',q],capture_output=True,text=True).stdout.strip()
        sql("delete from public.comercios");sql("select public.rave_invitar_comercio('d@prueba.test','Almacen RAVE','RAVE-2026-XX')")
        def eq(n):
            g=b.new_context(ignore_https_errors=True,viewport={'width':1366,'height':900}).new_page();g.on('pageerror',lambda e:errs.append(n+str(e)[:200]));g.goto(B+'/#acceso');g.wait_for_timeout(2500);return g
        def cola(*G):
            for g in G:g.evaluate("async()=>{for(let i=0;i<60&&cl.busy;i++)await new Promise(r=>setTimeout(r,100));await cloudSync(true)}");g.wait_for_timeout(250)
        def fin(g):g.wait_for_selector('#sec-ok',timeout=15000);g.check('#sec-ok');g.click('#modal-root [data-m=ok]')
        a=eq('a');a.click('[data-mode=crear]')
        for k,v in(('fn','Juan'),('fa','Prueba'),('nm','Almacen RAVE'),('em','d@prueba.test'),('pw','Clave-Larga-Dueno'),('co','RAVE-2026-XX')):a.fill('#cl-'+k,v)
        a.click('#cl-go');fin(a);a.wait_for_selector('#panel:not([hidden])',timeout=20000);a.wait_for_timeout(3000)
        a.evaluate("()=>{const r=S.rubros.find(r=>r.kind==='rubro').id;[['z1','Yerba',100],['z2','Azucar',50]].forEach(([id,nm,st])=>S.products.push({id,name:nm,sub:'',grupo:'',rubro:r,price:100000,cost:60000,stock:st,unit:'u',barcode:'779'+id,plu:'',menu:true,active:true,desc:'',featured:false,pres:[]}));save()}")
        a.evaluate("go('nube')");a.wait_for_timeout(1500)
        if not a.is_visible('#nb-em'):a.locator('#view button',has_text='personas con acceso').first.click();a.wait_for_timeout(500)
        a.fill('#nb-em','v@prueba.test');a.fill('#nb-nm','Marta');a.select_option('#nb-rl','mostrador');a.click('[data-act=nbInvite]');a.wait_for_selector('#sec-ok');cod=a.inner_text('#modal-root p[style*=monospace]').strip();a.check('#sec-ok');a.click('#modal-root [data-m=ok]');a.wait_for_timeout(800);cola(a)
        v=eq('v');v.click('[data-mode=unirme]');v.wait_for_timeout(300)
        for k,x in(('fn','Marta'),('fa','Prueba'),('em','v@prueba.test'),('pw','Clave-Larga-Marta'),('co',cod)):v.fill('#cl-'+k,x)
        v.click('#cl-go');v.wait_for_selector('#panel:not([hidden])',timeout=25000);v.wait_for_timeout(1800);cola(v,a)
        T="[prod('z1').stock,prod('z2').stock].join()";chk(v.evaluate(T)=='100,50','RAVE: los dos equipos con el stock de siempre')
        print('  venta antes:',v.evaluate("()=>{S.sessions.push({id:uid(),caja:S.tenant.caja,openedBy:user.name,openedAt:now(),opening:0,closedAt:0});save();return 1}"),v.evaluate(VEN,['z1',5]));cola(v,a,v)
        chk(a.evaluate(T)=='95,50' and not a.evaluate("(S.dstkD||[]).length"),'RAVE: con sucursales apagadas todo sigue igual y no se escribe nada de depósitos')
        r=a.evaluate("giSetMod('sucursales',true)");chk(r=='','RAVE: se prende '+r);n=a.evaluate(NUEVA,'Norte');cola(a,v,a,v)
        Q=lambda g:g.evaluate("([a,b])=>[prod('z1').stock,dpQty('z1',a),dpQty('z1',b),prod('z2').stock,dpQty('z2',a),dpQty('z2',b)].join()",[c0,n['d']])
        c0=a.evaluate("S.branches[0].dep");chk(Q(a)==Q(v)=='95,95,0,50,50,0',f'RAVE: el stock que había queda una sola vez en Casa central {Q(a)} | {Q(v)}')
        t=a.evaluate("([a,b])=>{const r=dpSend(a,b,[{pid:'z1',qty:40},{pid:'z2',qty:20}],'');if(r.err)return r.err;return dpReceive(r.t.id,{},'').err||r.t.n}",[c0,n['d']]);cola(a,v);chk(Q(v)=='95,55,40,50,30,20',f'RAVE: el stock movido llega al otro equipo {t} {Q(v)}')
        chk(v.evaluate(ABRE,n['r'])==n['d'],'RAVE: Marta abre la caja del Norte');rc=a.evaluate("S.registers.find(r=>r.branchId===S.branches[0].id).id");a.evaluate(ABRE,rc)
        print('  ',v.evaluate(VEN,['z1',4]),a.evaluate(VEN,['z1',6]),v.evaluate(VEN,['z2',2]));cola(v,a,v,a)
        chk(Q(a)==Q(v)=='85,49,36,48,30,18',f'RAVE: venden a la vez y cada una descuenta lo suyo {Q(a)} | {Q(v)}')
        chk(v.evaluate("!!dpSend(dpList()[0].id,dpList()[1].id,[{pid:'z1',qty:1}],'').err"),'RAVE: Marta no puede mover stock')
        chk(a.evaluate("giSetMod('sucursales',false)||giSetMod('depots',false)")=='','RAVE: se apaga');cola(a,v);v.evaluate(VEN,['z1',5]);cola(v,a);a.evaluate("giSetMod('sucursales',true)");cola(a,v,a,v)
        q=Q(a);w=list(map(int,q.split(',')));chk(q==Q(v) and w[0]==80 and w[1]+w[2]==80,f'RAVE: al volver a prender, el total y el reparto coinciden {q} | {Q(v)}')
        chk(a.evaluate("S.sync&&S.sync.err||''")=='' ,'RAVE: sin rechazos del servidor')
    b.close()
chk(not errs,f'sin errores {errs[:3]}');print(f'{sum(res)}/{len(res)}');sys.exit(0 if all(res) else 1)
