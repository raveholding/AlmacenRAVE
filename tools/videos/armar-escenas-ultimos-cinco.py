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
arma('box','#BEF264','4d7c0f',[('Lunes 20:00','14 lugares','Vinieron 13'),('Miércoles 20:00','14 lugares','Todo reservado','Vinieron 9'),('Viernes 20:00','14 lugares','Vinieron 12')],
 'Tu clase tenía 14 lugares. <i>Vinieron 9.</i>',fin('Es el que<br>llena<br>la clase.'),CH,P0+'Ingreso con huella: equipo aparte. '+W1+V1,
 " hook:{d:3.6},\n"+esc('cla',2.6,'Reservan solos, <i>con lista de espera</i>',['Cupos','Reservas'],'bxc0',y=(.42,.5))
 +una('wod',4.4,'El WOD, <i>con ranking</i>','Santiago hizo 4 y 35 en el WOD',('bxw0','bxw1'),.42,1.7)+dos('fal',4.8,'Sabés <i>quién se está yendo</i>','¿Quién no viene hace 10 días?','Escribile a Santiago',('bxd0','bxi0','bxi1'),.62)
 +esc('pac',2.7,'Cada clase <i>descuenta del pack</i>',['Avisa cuando se termina'],'bxp0',y=(.44,.52))+esc('ing',2.7,'Entra <i>sólo si está al día</i>',['QR','NFC','Huella'],'bxa0',y=(.46,.54))
 +esc('app',3.2,'Y su app <i>en el celular</i>',['Su QR','Su rutina'],'bxs0','bxs1',1.4,(.4,.46))+(CLU%(2.4,2.4)).replace('<i>que vuelvan</i>','<i>que no aflojen</i>')+"\n fin:{d:3.6}",
 ['hook','cla','wod','fal','pac','ing','app','clu','fin'],['bxc0','bxw0','bxw1','bxd0','bxi0','bxi1','bxp0','bxa0','bxs0','bxs1'],'bx')
arma('cafeteria','#E0A96D','7c4a1e',[('Flat white','Lunes 8:10','Vendido'),('Flat white','Martes 8:12','Vendido','¿Cómo se llama?'),('Flat white','Miércoles 8:09','Vendido')],
 'Le vendés café todos los días. <i>¿Sabés cómo se llama?</i>',fin('Es el que<br>los trae<br>mañana.'),CH,P0+'Pedidos desde el QR: con la nube conectada. '+W1+V1,
 " hook:{d:3.6},\n"+esc('qr',3.2,'Piden <i>desde el QR de la mesa</i>',['Sin fila'],'cfq0','cfq1',1.6,(.5,.56))+una('voz',4.2,'O lo dictás <i>y va a la barra</i>','Un café con leche y dos medialunas para la mesa 4',('cfs0','cfc0'),.62,1.9)
 +esc('coc',2.8,'La barra <i>ve qué sale y cuándo</i>',['Cuenta regresiva'],'cfc1',y=(.4,.44))+esc('sel',3.2,'Ocho sellos <i>y uno va de regalo</i>',['En su celular'],'cfq2',y=(.56,.62))
 +una('cum',3.4,'Sabe <i>quién cumple años</i>','¿Quién cumple años esta semana?',('cff0','cfb0'),.66)+una('cos',3.8,'Y cuánto <i>te deja cada café</i>','¿Cuánto me cuesta un flat white?',('cfk1','cfk0'),.6)
 +CLU%(2.4,2.4)+"\n fin:{d:3.4}",['hook','qr','voz','coc','sel','cum','cos','clu','fin'],['cfq0','cfq1','cfq2','cfs0','cfc0','cfc1','cff0','cfb0','cfk0','cfk1'],'cf')
arma('optica','#7DB7FF','1e40af',[('Rectangular negro','Se lo probó','Le gustó'),('Ojo de gato','Se lo probó','«Lo pienso»','No volvió'),('Hexagonal','Se lo probó','Le gustó')],
 'Se probó seis armazones. <i>Dijo «lo pienso».</i>',fin('Es el que<br>convierte el<br>«lo pienso».'),CH,P0+'Tienda y probador online: con la nube conectada. '+W1+V1,
 " hook:{d:3.6},\n"+esc('pro',3.6,'Se los prueba <i>desde su casa</i>',['Con cámara o foto','A escala real'],'opt0','opt1',1.8,(.3,.36))+esc('pre',2.6,'El «lo pienso» <i>queda guardado</i>',['Presupuesto','Con vencimiento'],'opp0',y=(.6,.68))
 +una('est',3.8,'¿Ya están listos? <i>Preguntale</i>','¿Ya están los lentes de Ana?',('opl0','ope0'),.66)+esc('lab',2.6,'El laboratorio, <i>paso a paso</i>',['Tallado','Montaje','Control'],'opl0',y=(.5,.62))
 +dos('avi',4.8,'Avisás <i>apenas están</i>','¿Qué anteojos están listos?','Avisale a Sofía',('opl0','opi0','opi1'),.62)+esc('web',3.2,'Tu óptica <i>abierta siempre</i>',['Tienda online'],'opw0',y=(.4,.5))
 +(CLU%(2.4,2.4)).replace('<i>que vuelvan</i>','<i>el par de sol</i>')+"\n fin:{d:3.4}",['hook','pro','pre','est','lab','avi','web','clu','fin'],['opt0','opt1','opp0','opl0','ope0','opi0','opi1','opw0'],'op')
arma('mayorista','#FDBA74','9a3412',[('Cerveza rubia','Lista vieja','$ 1.500'),('Cerveza negra','Lista vieja','$ 1.700','Vendida sin aumentar'),('Retornable 1 lt','Lista vieja','$ 2.600')],
 'Subió la lista del proveedor. <i>Tenés 800 precios para cambiar.</i>',fin('Es el que<br>compra y vende<br>mejor.'),CH,P0+'Lectura de facturas con IA: no viene en el plan Base. Pedidos desde la web: con la nube conectada. '+W1+V1,
 " hook:{d:3.8},\n"+una('pre',4,'Cambiás todo un rubro <i>con una frase</i>','Subí 8 por ciento las cervezas',('myi0','myp0'),.44)+esc('eti',2.4,'Las etiquetas <i>ya quedan en cola</i>',['Salen todas juntas'],'mye0',y=(.42,.5))
 +una('ped',3.4,'Te dice <i>qué comprar y cuánto</i>','¿Qué hay que pedir?',('mye0','myr0'),.66,1.3)+esc('com',2.6,'En el mayorista, <i>escaneás y listo</i>',['Desde el celular'],'myc0',y=(.42,.48))
 +esc('fac',2.4,'La factura <i>entra con una foto</i>',['Foto o PDF'],'myf1',y=(.4,.46))+dos('deb',5,'Sabés <i>quién te debe</i>','¿Quién me debe?','Escribile a Kiosco El Paso',('myf0','myd0','myd1'),.62)
 +(CLU%(2.6,2.6)).replace('<i>que vuelvan</i>','<i>el que te compra</i>')+"\n fin:{d:3.8}",['hook','pre','eti','ped','com','fac','deb','clu','fin'],['myi0','myp0','mye0','myr0','myc0','myf0','myf1','myd0','myd1'],'my')
arma('distribuidora','#5EEAD4','0f766e',[('Zona Centro','Camioneta','En la calle'),('Zona Norte','Camioneta','¿Cobró?','Faltan $ 96.360'),('Zona Sur','Moto','En la calle')],
 '¿Por dónde anda el camión? <i>¿Y la plata?</i>',fin('Es el que<br>sabe dónde<br>está todo.'),CH,P0+'Recorrido del equipo: con conexión y permiso de ubicación. '+V1,
 " hook:{d:3.6},\n"+esc('prv',2.8,'El preventista, <i>con su recorrido</i>',['Visitó','Compró'],'dsp0',y=(.46,.58))+una('arm',3.4,'Depósito: <i>qué hay que armar</i>','¿Qué pedidos hay para armar?',('dsb0','dsa0'),.62)
 +una('rut',4,'¿Por dónde anda? <i>Preguntale</i>','¿Por dónde anda el camión?',('dsh0','dsr0'),.62)+esc('cop',3,'Su hoja de ruta, <i>en el celular</i>',['Navegar','Cobrar','Entregado'],'dsk0','dsk1',1.7,(.6,.62))
 +una('cob',3.6,'Y cuánto <i>tiene que traer</i>','¿Cuánto falta cobrar en la calle?',('dsh0','dsc0'),.64)+esc('val',2.6,'Vales y adelantos <i>del equipo</i>',['Se descuentan solos'],'dsv0',y=(.42,.5))
 +(CLU%(2.8,2.8)).replace('<i>que vuelvan</i>','<i>tus comercios</i>')+"\n fin:{d:4.2}",['hook','prv','arm','rut','cop','cob','val','clu','fin'],['dsp0','dsa0','dsb0','dsh0','dsr0','dsk0','dsk1','dsc0','dsv0'],'ds')
