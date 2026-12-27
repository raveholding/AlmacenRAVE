import sys;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
def academia(b,tema='dark',sc=2.25):
    p=abrir(b,'vb-demo-gim.club',400,820,sc,tema=tema,movil=True)
    p.evaluate("(()=>{const d=document.createElement('div');d.id='gpcfg';d.innerHTML='<select id=gp-v><option value=academia selected></select>';document.body.appendChild(d);d.firstChild.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>d.remove(),50);S.tenant.name='Academia Demo';save();go('inicio')})()");p.wait_for_timeout(1200)
    p.evaluate(f"document.documentElement.dataset.theme='{tema}'");return p
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--no-proxy-server','--lang=es-AR'],env={**__import__('os').environ,'LANG':'es_AR.UTF-8','LANGUAGE':'es_AR'});p=academia(b)
        sh=lambda n:(p.wait_for_timeout(600),p.evaluate("document.activeElement&&document.activeElement.blur()"),p.add_style_tag(content='*:focus,*:focus-visible{outline:0!important}'),p.wait_for_timeout(120),p.screenshot(path=f'/tmp/vd/s/ac{n}.jpg',**J))
        p.evaluate("go('ginicio')");sh('01ini')
        Y="(re)=>{const e=[...document.querySelectorAll('#view *')].find(e=>new RegExp(re).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy(0,e.getBoundingClientRect().top-90);return !!e}"
        T=lambda t:(p.evaluate("go('gacad')"),p.evaluate(f"A.acTab({{dataset:{{t:'{t}'}}}})"),p.wait_for_timeout(500))
        T('hoy');sh('02hoy');print(p.evaluate(Y,'^Avisos'));sh('03av');print(p.evaluate(Y,'Todos'));sh('03b')
        T('grupos');p.evaluate(Y,'Danza|Teatro');sh('04gr');p.evaluate("document.querySelector('#view [data-act=acAsis]').click()");sh('05as');p.keyboard.press('Escape');p.wait_for_timeout(200)
        T('leg');p.evaluate("document.querySelector('#view [data-act=acLeg]').click()");sh('06leg');p.evaluate("(()=>{const m=document.querySelector('#modal-root');const e=[...m.querySelectorAll('*')].find(e=>/Emergencia|Autorizaci/i.test(e.textContent)&&e.children.length===0);e&&e.scrollIntoView({block:'start'})})()");sh('07leg2');p.keyboard.press('Escape');p.wait_for_timeout(200)
        T('cuenta');p.evaluate(Y,'Familia|Pérez|Gómez');sh('08cta')
        T('ev');p.evaluate("document.querySelector('#view [data-act=acEvOpen]').click()");sh('09ev');p.keyboard.press('Escape');p.wait_for_timeout(200)
        T('doc');p.evaluate(Y,'^Prof');sh('10doc')
        # texto real del aviso
        print(p.evaluate("(()=>{A.acTab({dataset:{t:'hoy'}});window.__u=[];const o=window.open;window.open=(u)=>{__u.push(decodeURIComponent(u));return null};const B=[...document.querySelectorAll('#view [data-act=acWa]')].slice(0,12);B.forEach(x=>{try{A.acWa(x)}catch(e){__u.push('ERR '+e.message)}});window.open=o;return __u.slice(0,12).join('\\n')||B[0]?.outerHTML.slice(0,500)})()"))
        b.close()
