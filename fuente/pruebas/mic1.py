# V29.18 · micrófono en teléfonos: motores de voz simulados como iPhone, Android y con fallas. Uso: python3 mic1.py <url medicina>
import sys
from playwright.sync_api import sync_playwright
U=sys.argv[1];n=[0,0];E=[]
def ok(c,m):n[0]+=1;n[1]+=bool(c);print(('OK    ' if c else 'FALLA ')+str(m)[:200])
SR="""window.speechSynthesis&&(speechSynthesis.speak=()=>{});window.__R=[];window.__ini=0;window.SpeechRecognition=undefined;
class S{start(){if(this.run)throw 1;this.run=1;__R.push(this);__ini++;const m=window.__modo||'';setTimeout(()=>{if(m==='muerto')return;if(m){this.onerror&&this.onerror({error:m});this.fin();return}this.onstart&&this.onstart();this.onaudiostart&&this.onaudiostart()},20)}fin(){if(!this.run)return;this.run=0;setTimeout(()=>this.onend&&this.onend(),5)}stop(){this.fin()}abort(){this.fin()}};window.webkitSpeechRecognition=S;
window.__d=(t,f)=>{const r=__R[__R.length-1];const x=[{transcript:t,confidence:0}];x.isFinal=!!f;r.onresult({resultIndex:0,results:[x]})};
window.__gum='ok';navigator.mediaDevices.getUserMedia=async()=>{if(__gum!=='ok'){const e=new Error();e.name=__gum;throw e}return{getTracks:()=>[{stop(){}}]}};"""
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
AND='Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    def abrir(ua):
        c=b.new_context(viewport={'width':390,'height':844},user_agent=ua,has_touch=True);c.add_init_script(SR);pg=c.new_page();pg.on('pageerror',lambda e:E.append(str(e)[:200]));pg.goto(U);pg.wait_for_timeout(4500);pg.locator('#vbr-ov button').nth(1).click();pg.wait_for_timeout(2000)
        pg.evaluate("document.getElementById('vbg-ov')&&document.getElementById('vbg-ov').remove();location.hash='#acceso'");pg.wait_for_timeout(1200);pg.locator('#login .lg-qs button').first.click();pg.wait_for_timeout(1500);pg.evaluate("go('mdvoz');MDVOZ.cust||document.querySelector('#mv-c')");pg.wait_for_timeout(600)
        if not pg.evaluate("!!MDVOZ.cust"):pg.locator('#mv-c').select_option(index=1);pg.wait_for_timeout(300)
        return pg
    ult=lambda:pg.evaluate("MDVOZ.log[0]&&MDVOZ.log[0].raw")
    pg=abrir(IOS);pg.locator('.mv-btn').click();pg.wait_for_timeout(200);ok('Te escucho' in pg.locator('#mv-oyo').inner_text(),'iPhone: avisa cuando el micrófono abrió de verdad')
    for t in('caries','caries oclusal','caries oclusal en el 16'):pg.evaluate("t=>__d(t,0)",t);pg.wait_for_timeout(150)
    pg.wait_for_timeout(2000);ok(ult()=='caries oclusal en el 16','iPhone: frase sólo provisoria → '+str(ult()))
    k=pg.evaluate("MDVOZ.log.length");pg.evaluate("__d('caries oclusal en el 16',1)");pg.wait_for_timeout(1700);ok(pg.evaluate("MDVOZ.log.length")==k,'si después llega la definitiva no la repite')
    pg.evaluate("__d('implante en el 46 a 850',0)");pg.wait_for_timeout(100);pg.evaluate("__R[__R.length-1].fin()");pg.wait_for_timeout(1700);ok('implante' in str(ult()),'si el micrófono se corta no pierde la frase → '+str(ult()));ok(pg.evaluate("MDVOZ.on&&__R[__R.length-1].run==1"),'y vuelve a escuchar solo')
    ok(not pg.evaluate("MDVOZ.say"),'en el teléfono arranca sin contestar en voz alta')
    pg=abrir(AND)
    for modo,gum,txt in(('not-allowed','ok','Google'),('not-allowed','NotAllowedError','bloqueado'),('audio-capture','ok','Otra aplicación'),('network','ok','internet'),('aborted','ok','Google')):
        pg.evaluate("([m,g])=>{window.__modo=m;window.__gum=g}",[modo,gum]);pg.locator('.mv-btn').click();pg.wait_for_timeout(4200 if modo=='aborted' else 700);t=pg.locator('.mv-mic').inner_text();ok(txt in t and not pg.evaluate("MDVOZ.on"),f'Android {modo}/{gum}: '+t.split('micrófono.')[-1][:110].replace('\n',' '))
    pg.evaluate("window.__modo='muerto'");pg.locator('.mv-btn').click();pg.wait_for_timeout(7800);ok('Google' in pg.locator('.mv-mic').inner_text(),'si nunca abre, avisa y no queda en «Escuchando»')
    pg.screenshot(path='/tmp/mic.png')
    pg.evaluate("window.__modo=''");pg.locator('.mv-btn').click();pg.wait_for_timeout(200)
    for t in('extracción','extracción del','extracción del 38'):pg.evaluate("t=>__d(t,1)",t);pg.wait_for_timeout(80)
    pg.wait_for_timeout(1500);ok(ult()=='extracción del 38','Android: finales repetidos → '+str(ult()))
    pg.locator('[data-act=mvTec]').click();pg.wait_for_timeout(300);ok(pg.evaluate("document.activeElement.id")=='mv-tx','dictado del teclado: abre el cuadro');pg.keyboard.type('caries en el 26');pg.wait_for_timeout(2600);ok(ult()=='caries en el 26','se envía solo al dejar de hablar')
    ok(pg.evaluate("document.documentElement.scrollWidth")<=391,'sin desborde');pg=abrir(IOS+' Instagram 300.0');pg.evaluate("window.__modo='service-not-allowed'");pg.locator('.mv-btn').click();pg.wait_for_timeout(600);ok('Safari' in pg.locator('.mv-mic').inner_text(),'dentro de Instagram o WhatsApp: pide abrir en el navegador')
    ok(not E,'sin errores '+str(E))
print('%d/%d OK'%(n[1],n[0]))
