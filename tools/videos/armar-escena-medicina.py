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

LM='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Reservas desde la web: con la nube conectada. El control de coberturas es un registro interno, sin conexión con obras sociales. Asistente por voz: VB Total o a medida.'
arma('medicina','#38BDF8','0369a1',[('Consulta','Obra social','Pagada'),('Endodoncia','Obra social','Presentada','Debitada'),('Radiografía','Obra social','Pagada')],
 '¿Cuánto te debitaron <i>este mes?</i>','No es un<br>sistema más.<br><i>Es el que<br>te devuelve<br>tiempo.</i>',['Funciona sin luz y sin internet','Historia clínica','ARCA con una tecla'],LM,
 " hook:{d:3.4},\n"+esc('cob',3,'Ves qué se pagó <i>y qué debitaron</i>',['Por cobertura','Por mes'],'mec0',y=(.5,.62))
 +" dic:{d:5.4,h:'Dictás <i>con las manos ocupadas</i>',vz:[[.3,1.8,'«Caries oclusal en el 16»'],[2.9,4.1,'«En el 36 va un implante»']],cam:[[0,1,.5,.3],[1.9,1.02,.5,.3],[4.2,1.05,.5,.32],[5.4,1.08,.5,.36]],sh:t=>t<1.9?'mev0':t<4.2?'mev1':'mev2'},\n"
 +" pre:{d:2.8,h:'El presupuesto <i>se arma solo</i>',vz:[[.2,1.5,'«850 mil, en 3 cuotas»']],cam:[[0,1,.5,.34],[2.8,1.05,.5,.34]],sh:t=>'mev3'},\n"
 +esc('pac',2.4,'El paciente <i>lo ve en su pantalla</i>',['Sin datos clínicos'],'mev6',y=(.3,.34))+esc('sal',2.6,'Sala de espera <i>en vivo</i>',['Llegó','Llamar','En atención'],'mes0',y=(.42,.5))
 +esc('web',2.4,'Piden turno <i>desde tu web</i>',['A cualquier hora'],'mew0','mew1',1.1,(.34,.38))+esc('liq',2.2,'Honorarios <i>de cada profesional</i>',['Particular','Coberturas'],'mel0',y=(.5,.6))+(CLU%(2.2,2.2)).replace('Y un Club para <i>que vuelvan</i>','Y un Club <i>para tus pacientes</i>')+"\n fin:{d:3.6}",
 ['hook','cob','dic','pre','pac','sal','web','liq','clu','fin'],['mec0','mev0','mev1','mev2','mev3','mev6','mes0','mew0','mew1','mel0'],'me')
