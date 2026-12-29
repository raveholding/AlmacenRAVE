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
LE='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. No incluye barrera ni lectura de patentes con cámara. Los mensajes de WhatsApp se mandan con un toque. Asistente por voz: VB Total o a medida.'
arma('playa','#22D3EE','0e7490',[('AD 303 EF','Cochera A7','Cobrada'),('AG 345 BC','Cochera C5','Adentro','Salió sin pagar'),('AB 707 JK','Cochera A11','Cobrada')],
 '42 cocheras. ¿Cuántas <i>te pagaron hoy?</i>','No es un<br>sistema más.<br><i>Es el que<br>cuenta<br>cada auto.</i>',['Funciona sin luz y sin internet','ARCA con una tecla'],LE,
 " hook:{d:3.4},\n"+esc('map',2.8,'Cada cochera, <i>en vivo</i>',['Libre','Ocupada','Mensual'],'esm0',y=(.4,.5))
 +voz('ing',4.4,'Entra un auto <i>y lo decís</i>',[(.3,1.9,'Entra una camioneta AG 345 BC')],"t<2.1?'esm0':t<3.4?'esa0':'esa1'","[[0,1,.5,.4],[2.05,1,.5,.4],[2.1,1,.5,.42],[3.35,1.03,.5,.42],[3.4,1.02,.5,.5],[4.4,1.06,.5,.5]]")
 +voz('sal',3.4,'La tarifa y el lavado, <i>en una sola cuenta</i>',[(.2,1.3,'Cobrale la salida al 303')],"t<1.4?'esa1':'ess0'","[[0,1,.5,.5],[1.35,1,.5,.5],[1.4,1,.5,.44],[3.4,1.05,.5,.48]]")
 +voz('men',4.2,'Sabés <i>quién te debe</i>',[(.2,1.3,'¿Quién me debe la cuota?'),(2,2.7,'Escribile a Raúl')],"t<1.4?'esn0':t<2.8?'esn2':'esn1'","[[0,1,.5,.42],[1.35,1,.5,.42],[1.4,1,.5,.66],[2.75,1.03,.5,.68],[2.8,1,.5,.42],[4.2,1.04,.5,.44]]")
 +esc('hot',2.2,'Los hoteles, <i>en una sola factura</i>',['Convenio','Cuenta corriente'],'esh0',y=(.36,.42))+esc('lav',2.0,'Lavadero <i>con su rendición</i>',['Comisión'],'esl0',y=(.42,.48))
 +esc('aud',2.2,'¿Anularon un ticket? <i>Queda registrado</i>',['Quién','Cuándo'],'es_auditoria',y=(.36,.42))+(CLU%(2.2,2.2)).replace('para <i>que vuelvan</i>','para <i>el que vuelve</i>')+"\n fin:{d:3.2}",
 ['hook','map','ing','sal','men','hot','lav','aud','clu','fin'],['esm0','esa0','esa1','ess0','esn0','esn1','esn2','esh0','esl0','es_auditoria'],'es')
LC='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Cotización desde la web: con la nube conectada. Asistente por voz: VB Total o a medida.'
arma('camping','#4ADE80','15803d',[('Familia Gil','Cabaña 2 · 30 al 2','Confirmada'),('Familia Paz','Cabaña 1 · 31 al 2','Confirmada','Ya estaba tomada'),('Familia Ortiz','Cabaña 1 · 31 al 4','Confirmada')],
 'Reservaste la misma cabaña <i>dos veces.</i>','No es un<br>sistema más.<br><i>Es el que<br>recibe<br>por vos.</i>',['Funciona sin luz y sin internet','ARCA con una tecla'],LC,
 " hook:{d:3.4},\n"+esc('map',2.4,'Todo el predio, <i>en vivo</i>',['Parcelas','Cabañas','Domos'],'cam0',y=(.5,.6))
 +voz('res',6,'Las reservas <i>no se pisan</i>',[(.3,1.8,'Reservá la cabaña 1 para Laura el jueves por 2 noches'),(3.6,4.2,'Entonces la 3')],"t<2?'cam1':t<4.4?'caa0':'caa1'","[[0,1,.5,.5],[1.95,1,.5,.5],[2,1,.5,.68],[4.35,1.04,.5,.7],[4.4,1,.5,.6],[6,1.05,.5,.72]]")
 +voz('con',4.2,'Los consumos, <i>a la cabaña</i>',[(.2,1.5,'Cargale dos cervezas a la cabaña 4')],"t<1.7?'cam1':t<2.9?'cac0':'cac1'","[[0,1,.5,.5],[1.65,1,.5,.5],[1.7,1,.5,.5],[2.85,1.03,.5,.5],[2.9,1,.5,.44],[4.2,1.04,.5,.46]]")
 +esc('pil',2.4,'Pileta y canchas, <i>con seña</i>',['Aforo','Turnos'],'cap0','cap1',1.2,(.4,.44))+esc('soc',2.0,'Socios y cuotas, <i>al día</i>',['Precio de socio'],'cas0',y=(.36,.42))
 +esc('web',2.4,'Cotizan <i>desde tu web</i>',['Temporada alta'],'caw0','caw1',1.0,(.42,.5))+esc('pro',2.0,'A cada dueño, <i>su parte</i>',['Liquidación'],'cal0',y=(.4,.46))+CLU%(2.0,2.0)+"\n fin:{d:3.2}",
 ['hook','map','res','con','pil','soc','web','pro','clu','fin'],['cam0','cam1','caa0','caa1','cac0','cac1','cap0','cap1','cas0','caw0','caw1','cal0'],'ca')
