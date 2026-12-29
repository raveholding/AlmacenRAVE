# arma las escenas de Taller y Servicio técnico a partir de la de la ONG (gancho de tres tarjetas)
import re,glob
B=open('/tmp/vd/stage-ong.html').read()
def arma(sal,ac,osc,tar,gancho,cierre,chips,letra,E,O,F,pre):
    s=B.replace('#A98BFF',ac).replace('8a63ff',osc).replace('#12082e','#06101f')
    f=lambda i,t:f'<div class="tu {"no" if i==1 else ""}"><div><strong>{t[0]}</strong><span>{t[1]}</span></div><em class="e1">{t[2]}</em>'+(f'<em class="e2">{t[3]}</em>' if i==1 else '')+'</div>'
    i=s.index('<div id="hk">');j=s.index('<div id="wa">');s=s[:i]+'<div id="hk"><div id="ta">'+''.join(f(i,t) for i,t in enumerate(tar))+f'</div><div id="hq">{gancho}</div></div>'+s[j:]
    s=re.sub(r'<h1>.*?</h1>',f'<h1>{cierre}</h1>',s,flags=re.S)
    s=re.sub(r'(<div style="margin-top:56px">).*?</div>',lambda m:m.group(1)+''.join(f'<span class="c">{x}</span>' for x in chips)+'</div>',s,count=1,flags=re.S)
    s=re.sub(r'<div id="ej">.*?</div>',f'<div id="ej">{letra}</div>',s,flags=re.S)
    i=s.index('const E={');j=s.index('let IM={}',i)
    s=s[:i]+'const E={'+E+'};\nconst O='+repr(O)+",V={v20:O,v30:O},CORTE={v30:Object.fromEntries(O.map(e=>[e,E[e].d]))};CORTE.v20=CORTE.v30;\n"+s[j:]
    s=re.sub(r"const F=\[.*?\];","const F=[...GR,"+','.join(repr(x) for x in F)+"];",s,count=1)
    s=re.sub(r"const GR=.*?;",f"const GR=Array.from({{length:{len(glob.glob('/tmp/vd/s/'+pre+'rul*.jpg'))}}},(_,i)=>'{pre}rul'+String(i).padStart(2,'0'));",s,count=1)
    s=s.replace('</style>','#vz,#vz *{letter-spacing:-.02em}#vz b,#vz span,#vz p,#vz div{font-size:33px!important}</style>',1) if sal in('tatuajes','unas','spa') else s
    open(f'/tmp/vd/stage-{sal}.html','w').write(s)
    print(sal,round(sum(map(float,re.findall(r':\{d:([\d.]+)',E))),2))
LET='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Seguimiento y aprobación online: con la nube conectada. Los mensajes de WhatsApp se mandan con un toque. Asistente por voz: VB Total o a medida.'
CLU="clu:{d:%s,h:'Y un Club para <i>que vuelvan</i>',ch:[['Ruleta',.2],['Sellos',.5],['Cashback',.8]],cam:[[0,1,.5,.42],[%s,1.03,.5,.42]],sh:t=>GR[Math.min(GR.length-1,Math.floor(t/2*GR.length))]},"

LB='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Reservas desde la web: con la nube conectada. Los mensajes de WhatsApp se mandan con un toque. Asistente por voz: VB Total o a medida.'
def asi(d,h,a,b,k,y1=.6):return " asi:{d:%s,h:'%s',vz:[[.4,1.9,'«%s»'],[3.2,4.0,'«%s»']],cam:[[0,1,.5,.6],[2,1,.5,.6],[2.05,1,.5,%s],[4.1,1.03,.5,%s],[4.15,1,.5,.34],[%s,1.03,.5,.36]],sh:t=>t<2.05?'%sa0':t<4.15?'%sa1':'%sa2'},\n"%(d,h,a,b,y1,y1,d,k,k,k)
def age(d,f,k):return " age:{d:%s,h:'Y das turnos <i>hablando</i>',vz:[[.2,1.9,'«%s»']],cam:[[0,1,.5,.6],[1.95,1,.5,.6],[2,1,.5,.66],[%s,1.03,.5,.7]],sh:t=>t<2?'%sa0':'%sb0'},\n"%(d,f,d,k,k)
def esc(n,d,h,ch,a,b=None,t1=0,y=(.4,.48)):
    c="[%s]"%','.join("['%s',%s]"%(x,.3+.35*i) for i,x in enumerate(ch));sh="'%s'"%a if not b else "t<%s?'%s':'%s'"%(t1,a,b)
    return " %s:{d:%s,h:'%s',ch:%s,cam:[[0,1,.5,%s],[%s,1.04,.5,%s]],sh:t=>%s},\n"%(n,d,h,c,y[0],d,y[1],sh)
FIN="\n fin:{d:3.4}"


def voz(n,d,h,vz,sh,cam):return " %s:{d:%s,h:'%s',vz:[%s],cam:%s,sh:t=>%s},\n"%(n,d,h,','.join("[%s,%s,'«%s»']"%v for v in vz),cam,sh)
C=lambda d,a,b:"[[0,1,.5,%s],[%s,1.04,.5,%s]]"%(a,d,b)


P0='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. '
W1='Los mensajes de WhatsApp se mandan con un toque. ';V1='Asistente por voz: VB Total o a medida.'
CH=['Funciona sin luz y sin internet','ARCA con una tecla']
def fin(x):return 'No es un<br>sistema más.<br><i>'+x+'</i>'
def dos(n,d,h,a,b,f,y0=.5,t2=None):
    "una frase → pantalla → segunda frase → pantalla"
    q=d-1.6;return voz(n,d,h,[(.2,1.2,a),(q-.75,q-.1,b)],"t<1.4?'%s':t<%.2f?'%s':'%s'"%(f[0],q,f[1],f[2]),"[[0,1,.5,.42],[1.35,1,.5,.42],[1.4,1,.5,%s],[%.2f,1.03,.5,%s],[%.2f,1,.5,.42],[%s,1.04,.5,.44]]"%(y0,q-.05,y0,q,d))
def una(n,d,h,a,f,y=.6,t=1.5):return voz(n,d,h,[(.2,t-.2,a)],"t<%s?'%s':'%s'"%(t,f[0],f[1]),"[[0,1,.5,.42],[%s,1,.5,.42],[%s,1,.5,%s],[%s,1.05,.5,%s]]"%(t-.05,t,y,d,y+.02))

def u(n,d,h,a,f,y=.5,t=1.7):return una(n,d,h,a,f,y,t)
arma('voz','#FF9A4D','c2410c',[('Con los guantes puestos','Consultorio','Ocupado'),('Con la fila esperando','Mostrador','Ocupado','¿Quién anota?'),('Con las manos sucias','Taller','Ocupado')],
 'Tenés las manos ocupadas. <i>Hablale.</i>',fin('Es el que<br>te entiende.'),['Asistente por voz','Funciona en tu rubro'],P0.replace('Sin luz: en equipos con batería. ','')+'Precios, reservas e ingresos se confirman antes de guardar. Asistente por voz: VB Total o a medida; el dictado necesita micrófono y puede necesitar internet.',
 " hook:{d:3.6},\n"+u('med',4.2,'En el consultorio, <i>dictás</i>','Caries oclusal en el 16',('mev0','mev1'),.32)+u('cor',4.4,'En el corralón, <i>hace la cuenta</i>','¿Cuántos ladrillos para una pared de 4 por 3?',('fec0','fec1'),.52)
 +u('cam',4.4,'En el camping, <i>cuida la reserva</i>','Reservá la cabaña 1 para Laura el jueves por 2 noches',('cam1','caa0'),.68,1.9)+u('pla',4,'En la playa, <i>registra el ingreso</i>','Entra una camioneta AG 345 BC',('esm0','esa0'),.42)
 +u('baz',4,'En el bazar, <i>elige el regalo</i>','¿Qué regalo hay por 20 mil?',('bzi0','bzr0'),.52)+esc('con',2,'Y la última palabra <i>la tenés vos</i>',['Ves antes de guardar'],'myp0',y=(.44,.5))+"\n fin:{d:3.4}",
 ['hook','med','cor','cam','pla','baz','con','fin'],['mev0','mev1','fec0','fec1','cam1','caa0','esm0','esa0','bzi0','bzr0','myp0'],'bz')
