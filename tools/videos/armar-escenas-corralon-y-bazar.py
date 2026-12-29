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

LF='Pantallas reales de la demo, con datos de ejemplo. El cálculo de materiales es orientativo. Sin luz: en equipos con batería. Pedidos desde la web: con la nube conectada. Asistente por voz: VB Total o a medida.'
arma('corralon','#FBBF24','a16207',[('160 ladrillos','A ojo','¿Alcanza?'),('180 ladrillos','A ojo','¿Alcanza?','Faltaron 22'),('250 ladrillos','A ojo','¿Sobra?')],
 '¿Cuántos ladrillos para una pared <i>de 4 por 3?</i>','No es un<br>sistema más.<br><i>Es el que<br>hace la cuenta<br>por vos.</i>',['Funciona sin luz y sin internet','ARCA con una tecla'],LF,
 " hook:{d:3.4},\n"+voz('cal',4,'Preguntás <i>y te hace la cuenta</i>',[(.2,1.5,'¿Cuántos ladrillos para una pared de 4 por 3?')],"t<1.7?'fec0':'fec1'","[[0,1,.5,.4],[1.65,1,.5,.4],[1.7,1,.5,.5],[4,1.06,.5,.52]]")
 +voz('pas',3.6,'Y arma <i>el presupuesto</i>',[(.2,1.4,'Hacele el presupuesto a Mariana Torres')],"t<1.6?'fec1':'fev1'","[[0,1.02,.5,.52],[1.55,1.02,.5,.52],[1.6,1,.5,.44],[3.6,1.05,.5,.5]]")
 +esc('aco',2.4,'Paga hoy, <i>retira en partes</i>',['Precio congelado','Remito'],'fea2',y=(.4,.46))+esc('ent',2.6,'Entregas <i>con hoja de ruta</i>',['Flete por zona','Camión'],'fee0','fee1',1.3,(.4,.44))
 +esc('sto',2.2,'Stock <i>por depósito y patio</i>',['Salón','Patio','Depósito'],'fes0',y=(.46,.54))
 +voz('pre',3.6,'¿Aumentó un proveedor? <i>Se lo decís</i>',[(.2,1.3,'Subí 8 por ciento Aceros del Valle')],"t<1.5?'fes0':t<2.6?'fep0':'fep1'","[[0,1,.5,.5],[1.45,1,.5,.5],[1.5,1,.5,.46],[2.55,1.02,.5,.48],[2.6,1,.5,.42],[3.6,1.04,.5,.46]]")
 +esc('fer',2.6,'Y toda <i>la ferretería</i>',['Con tu web'],'few0','few1',1.1,(.42,.5))+(CLU%(2.2,2.2)).replace('para <i>que vuelvan</i>','para <i>el constructor</i>')+"\n fin:{d:3.4}",
 ['hook','cal','pas','aco','ent','sto','pre','fer','clu','fin'],['fec0','fec1','fev1','fea2','fee0','fee1','fes0','fep0','fep1','few0','few1'],'fe')
LZ='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Tienda online y pagos: con tus cuentas conectadas. Los mensajes de WhatsApp se mandan con un toque. Asistente por voz: VB Total o a medida.'
arma('bazar','#F472B6','9c1450',[('Compró un regalo','Marzo','Vendido'),('Su hermana','Un año después','¿Vuelve?','En otro lado'),('Llega Navidad','Diciembre','¿Vuelve?')],
 'Vendiste un regalo. <i>¿Y el del año que viene?</i>','No es un<br>sistema más.<br><i>Es el que<br>vende el<br>próximo regalo.</i>',['Funciona sin luz y sin internet','ARCA con una tecla'],LZ,
 " hook:{d:3.4},\n"+voz('reg',3.6,'¿Un regalo por 20 mil? <i>Preguntale</i>',[(.2,1.3,'¿Qué regalo hay por 20 mil?')],"t<1.5?'bzi0':'bzr0'","[[0,1,.5,.4],[1.45,1,.5,.4],[1.5,1,.5,.5],[3.6,1.05,.5,.52]]")
 +voz('cum',4.6,'Sabe <i>quién cumple años</i>',[(.2,1.3,'¿Quién cumple años esta semana?'),(2.4,3,'Escribile a Camila')],"t<1.5?'bzi0':t<3.1?'bzc0':'bzc1'","[[0,1,.5,.4],[1.45,1,.5,.4],[1.5,1,.5,.5],[3.05,1.03,.5,.52],[3.1,1,.5,.44],[4.6,1.05,.5,.46]]")
 +esc('web',3.2,'Vendés también <i>desde tu tienda</i>',['Carrito','Envíos'],'bzw0','bzw1',1.4,(.42,.5))+esc('ped',2.4,'Cada pedido, <i>en su paso</i>',['Pagado','Preparando','Enviado'],'bzo0',y=(.5,.6))
 +voz('hay',3.2,'¿Hay en negro? <i>Te dice dónde</i>',[(.2,1.1,'¿Hay termos negros?')],"t<1.3?'bzo0':'bzh0'","[[0,1,.5,.5],[1.25,1,.5,.5],[1.3,1,.5,.6],[3.2,1.04,.5,.64]]")
 +voz('pre',3.8,'Cambiás el precio <i>de todos los colores</i>',[(.2,1.3,'Subí las tazas un 10 por ciento')],"t<1.5?'bzh0':'bzp0'","[[0,1,.5,.6],[1.45,1,.5,.6],[1.5,1,.5,.44],[3.8,1.06,.5,.46]]")
 +CLU%(2.4,2.4)+"\n fin:{d:3.4}",
 ['hook','reg','cum','web','ped','hay','pre','clu','fin'],['bzi0','bzr0','bzc0','bzc1','bzw0','bzw1','bzo0','bzh0','bzp0'],'bz')
