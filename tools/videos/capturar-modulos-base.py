import sys,glob,os,time;sys.path.insert(0,'/tmp')
from lib import *
from playwright.sync_api import sync_playwright
J=dict(type='jpeg',quality=93)
SX="(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.nodeValue.includes('(ejemplo)'))n.nodeValue=n.nodeValue.replace(/ ?\\(ejemplo\\)/g,'')})()"
FE="document.querySelectorAll('input[type=date]').forEach(i=>{const v=i.value;i.type='text';i.value=v?v.split('-').reverse().join('/'):''})"
XX="document.querySelectorAll('#modal-root .ov').forEach(x=>x.remove())"
class P:
    def __init__(s,b,d,**q):
        s.p=abrir(b,'../../tmp/d2/'+d,400,820,2.25,movil=True,**q);s.er=[];s.p.on('pageerror',lambda e:s.er.append(str(e)[:120]));s.p.add_style_tag(content=':has(>.vb2-go),.vb2-go,.vb2-x{visibility:hidden!important}');s.p.evaluate("window.open=()=>({document:{write(){},close(){}}});window.__noPrint=1")
    def e(s,x,*a):return s.p.evaluate(x,*a)
    def w(s,t=400):s.p.wait_for_timeout(t)
    def sh(s,n,blur=True):
        s.e(FE);blur and s.e("document.activeElement&&document.activeElement.blur()");s.e(SX);s.w(350);s.p.screenshot(path=f'/tmp/vd/s/{n}.jpg',**J)
    def cl(s):s.e(XX)
    def go(s,x,n='',dy=0):
        s.cl();s.e("x=>go(x)",x);s.w(700);c=s.e("curScreen")
        if c!=x:print('!! no abrió',x,c)
        if dy:s.e("d=>window.scrollBy({top:d,behavior:'instant'})",dy)
        if n:s.sh(n)
    def rol(s,r):return s.e("r=>{const u=S.users.find(x=>x.role===r);user=u;showPanel(curScreen);return u.name}",r)
    def bt(s,t,i=0,r='#view'):s.e("([t,i,r])=>{const L=[...document.querySelectorAll(r+' button,'+r+' a')].filter(e=>e.offsetParent&&e.innerText.trim().includes(t));L[i].click()}",[t,i,r]);s.w(600)
    def top(s,re,off=110,r='#view'):return s.e("([re,o,r])=>{const e=[...document.querySelectorAll(r+' *')].find(e=>new RegExp(re).test(e.textContent.trim())&&e.children.length===0&&e.offsetParent);if(e)window.scrollBy({top:e.getBoundingClientRect().top-o,behavior:'instant'});return !!e}",[re,off,r])
    def fin(s):print('errores',s.er[:3]);s.p.context.close()
