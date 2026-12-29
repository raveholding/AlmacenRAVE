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
arma('tatuajes','#A98BFF','7c3aed',[('Nahuel','Piercing · 15:00','Vino'),('Ciro','Tatuaje de 3 horas · 16:00','Confirmado','No vino'),('Abril','Retoque · 19:00','Vino')],
 'Le guardaste 3 horas. <i>No vino.</i>','No es un<br>sistema más.<br><i>Es el que<br>cuida<br>tu agenda.</i>',['Funciona sin luz y sin internet','Insumos por lote','ARCA con una tecla'],LB,
 " hook:{d:3.4},\n"+asi(5.2,'Pedís las señas <i>hablando</i>','¿Qué señas faltan?','Escribile a Ciro','qt')+age(3.2,'Agendá a Iván el lunes a las 10, piercing','qt')
 +esc('fir',3.4,'El consentimiento <i>se firma en pantalla</i>',['Menores: firma un adulto'],'qtf1','qtf2',1.4,(.52,.55))+esc('fic',2.6,'Diseño, tintas y agujas <i>con su lote</i>',['Zona','Sesiones','Lote'],'qtf0',y=(.42,.6))
 +esc('web',2.4,'Reservan solos <i>desde tu web</i>',['A cualquier hora'],'qtw0','qtw1',1.1,(.34,.38))+esc('cui',2,'Le recordás <i>los cuidados</i>',['WhatsApp con un toque'],'qtg0')
 +esc('liq',2.2,'Cuánto le toca <i>a cada tatuador</i>',['Comisión','Alquiler de camilla'],'qtl0',y=(.62,.7))+CLU%(2.2,2.2)+FIN,
 ['hook','asi','age','fir','fic','web','cui','liq','clu','fin'],['qta0','qta1','qta2','qtb0','qtf0','qtf1','qtf2','qtw0','qtw1','qtg0','qtl0'],'qt')
arma('unas','#FF6B93','e11d48',[('Agustina','Kapping en gel','Volvió'),('Celeste','Uñas esculpidas','Volvió','Hace 35 días'),('Natalia','Lifting de pestañas','Volvió')],
 'Se fue feliz. <i>¿Por qué no volvió?</i>','No es un<br>sistema más.<br><i>Es el que<br>las trae<br>de vuelta.</i>',['Funciona sin luz y sin internet','Uñas, pestañas y cejas','Reseñas en Google','ARCA con una tecla'],LB,
 " hook:{d:3.4},\n"+asi(5.2,'Le preguntás <i>y le escribís</i>','¿A quién le toca el service?','Escribile a Agustina','qu')+age(3.4,'Agendá a Belén Tolaba el martes a las 10, lifting','qu')
 +esc('web',2.6,'Reservan solas <i>desde tu web</i>',['A cualquier hora'],'quw0','quw1',1.2,(.34,.38))+esc('fic',2.6,'Su forma, su largo <i>y su color</i>',['Alergias','Fotos antes y después'],'quf0',y=(.4,.52))
 +esc('pac',2.6,'Paquetes: sabés <i>cuántas le quedan</i>',['Un toque por sesión'],'qup0','qup1',1.3,(.5,.55))+esc('gif',2.4,'Gift cards <i>con QR</i>',['Se usan en partes'],'qux1',y=(.5,.5))
 +esc('liq',2.2,'Cuánto le toca <i>a cada una</i>',['Comisión','Alquiler de mesa'],'qul0',y=(.62,.7))+CLU%(2.2,2.2)+FIN,
 ['hook','asi','age','web','fic','pac','gif','liq','clu','fin'],['qua0','qua1','qua2','qub0','quw0','quw1','quf0','qup0','qup1','qux1','qul0'],'qu')
arma('spa','#2DD4BF','0d9488',[('Micaela','Masajes','5 sesiones'),('Agustina','Depilación láser','6 sesiones','¿Le quedan 3 o 4?'),('Josefina','Limpieza facial','4 sesiones')],
 'Compró 6 sesiones. <i>¿Cuántas le quedan?</i>','No es un<br>sistema más.<br><i>Es el que<br>lleva la cuenta<br>por vos.</i>',['Funciona sin luz y sin internet','Señas y recordatorios','Cabinas y equipos','ARCA con una tecla'],LB,
 " hook:{d:3.4},\n"+asi(5.0,'Le preguntás <i>y le avisás</i>','¿A quién se le vence el paquete?','Escribile a Micaela','qs')+esc('pac',2.8,'Cada visita <i>descuenta una sesión</i>',['Un toque','Vencimiento a la vista'],'qsp0','qsp1',1.4,(.5,.55))
 +age(3.4,'Agendá a Carla el lunes a las 16, masaje','qs')+esc('fir',3.0,'El consentimiento <i>se firma en pantalla</i>',['Antes de empezar'],'qsf1','qsf2',1.3,(.55,.6))+esc('gif',2.4,'Gift cards <i>con QR</i>',['Se usan en partes'],'qsx1',y=(.5,.5))
 +esc('web',2.4,'Reservan solos <i>desde tu web</i>',['A cualquier hora'],'qsw0','qsw1',1.1,(.34,.38))+esc('liq',2,'Cuánto le toca <i>a cada terapeuta</i>',['Comisión','Alquiler de cabina'],'qsl0',y=(.62,.7))+CLU%(2.2,2.2)+FIN,
 ['hook','asi','pac','age','fir','gif','web','liq','clu','fin'],['qsa0','qsa1','qsa2','qsb0','qsp0','qsp1','qsf1','qsf2','qsx1','qsw0','qsw1','qsl0'],'qs')
