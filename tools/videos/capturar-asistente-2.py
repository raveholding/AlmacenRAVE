import sys;sys.path.insert(0,'/tmp')
exec(open('/tmp/as3.py').read().split("    p=ini('gimnasio'")[0].replace("with sync_playwright() as pw:","pw=sync_playwright().start()\nif 1:"))
def term(p,q):
    r=di(p,q);print(r);L=[x.split(' ·')[0] for x in r.split('• ')[1:]];
    m=p.evaluate("""L=>L.map(n=>{const c=asTareas.quien(n.toLowerCase())[0],l=(window.acDebug&&acDebug().leg[c.id])||{},b=l.nac||c.birth;return [n,b,((l.t||[])[0]||{}).n]})""",L);print(m);return m
p=ini('gimnasio','gsocios');p.evaluate("document.documentElement.dataset.theme='dark'");sh(p,'gya0');m=term(p,'¿Quién no viene hace 10 días?');sh(p,'gya1');A=[x[0] for x in m if x[1]<'2008-12-26'];print(di(p,'Escribile a '+A[0]));sh(p,'gya2');open('/tmp/gyn','w').write(A[0]);p.context.close()
p=ini('carniceria','precios');sh(p,'caa0');print(di(p,'Subí el asado de tira un 10 por ciento'));sh(p,'caa1');print(di(p,'Sí'));sh(p,'caa2');p.context.close()
p=abrir(b,'../../tmp/d2/gimnasio',400,820,2.25,tema='dark',movil=True)
p.evaluate("(()=>{const d=document.createElement('div');d.id='gpcfg';d.innerHTML='<select id=gp-v><option value=academia selected></select>';document.body.appendChild(d);d.firstChild.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>d.remove(),50);S.tenant.name='Academia Demo';save();go('gsocios')})()");p.wait_for_timeout(1200);p.evaluate("document.documentElement.dataset.theme='dark'");p.evaluate("A.asToggle();ASIS.tab='hablar';asPaint()");p.wait_for_timeout(500)
sh(p,'aca0');m=term(p,'¿Qué alumnos deben la cuota?');sh(p,'aca1');A=[x[0] for x in m if x[1]>'2008-12-26' and x[2]] or [m[0][0]];print(di(p,'Escribile a '+A[0]));sh(p,'aca2');open('/tmp/acn','w').write(A[0]);p.context.close();b.close();pw.stop()
