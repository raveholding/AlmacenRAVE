# Escenas de los videos por módulo (guiones aprobados 30/12/2026). Sale una escena por video en /tmp/vd/stage-m-<clave>.html
# Los tiempos siguen a la voz (/tmp/tts/d.json) y se estiran parejo hasta 30 s. Uso: python3 armar-escenas-modulos.py
import re,glob,json,os
H=os.path.dirname(os.path.abspath(__file__));B=open(H+'/escena-funcion-voz.html').read();D=json.load(open('/tmp/tts/d.json'))
P0='Pantallas reales de la demo, con datos de ejemplo. '
def c(*k):return [[t,z,.5,y] for t,z,y in k]
# clave: (tarjetas, gancho, cierre, etiquetas, letra chica, [(título, chips, [(desde 0-1, captura, zoom, y0, y1)])])
M={
'caja':([('Turno mañana','Caja 1','Sin problemas'),('Turno tarde','Caja 1','Cerrada','Faltan $ 18.000'),('Turno noche','Caja 1','Sin problemas')],'¿De quién <i>fue el turno?</i>','Es el que<br>cuida tu plata.',['Cierre a ciegas','Auditoría completa'],P0,
 [('Cuenta <i>sin ver</i> cuánto debería haber',[],[(0,'caC0',1,.42,.42),(.42,'caC1',1.12,.42,.56)]),('La diferencia, <i>con nombre y turno</i>',[],[(0,'caD0',1,.36,.36),(.3,'caD0',1.5,.29,.3,.8)]),
  ('Un ticket borrado <i>deja su rastro</i>',['Quién','A qué hora','Por qué'],[(0,'caM0',1.05,.42,.42),(.38,'caV0',1.15,.3,.42)]),('Quién anuló y <i>quién descontó</i>',[],[(0,'caR0',1.05,.36,.4),(.4,'caA0',1.3,.36,.44)])]),
'precios':([('Aceite de oliva','Costo en dólares','$ 9.800','¿Y ahora?'),('Café molido','Costo en dólares','$ 6.500','¿Y ahora?'),('Chocolate','Costo en dólares','$ 3.200','¿Y ahora?')],'Subió el dólar. <i>¿Cuántos precios cambiás?</i>','Es el que<br>cambia todo junto.',['Costos en dólares','Listas de precios'],P0+'Dólares y listas: desde VB Crecer. Cartelera TV: desde VB Pro.',
 [('Ves el precio nuevo <i>antes de aplicar</i>',[],[(0,'prD0',1,.36,.36),(.36,'prD4',1.18,.4,.62)]),('En la caja <i>y en tu tienda online</i>',[],[(0,'prC0',1,.45,.46),(.42,'prW0',1.02,.52,.58)]),('TV',[],[]),
  ('Las etiquetas, <i>listas para imprimir</i>',[],[(0,'prE1',1.08,.36,.5)]),('Al revendedor <i>le sale su precio</i>',['Precio normal $ 2.900','Con su lista $ 2.610'],[(0,'prV1',1,.46,.46),(.45,'prV2',1,.46,.465)])]),
'cobros':([('Mirá, ya te transferí','Te muestra una captura','$ 11.200'),('¿Entró la plata?','Hay gente esperando','Buscando','¿Entró?'),('Abrís tu cuenta','Con las manos ocupadas','Cargando…')],'Te mostró el comprobante. <i>¿Entró la plata?</i>','Es el que te avisa<br>cuando entra<br>la plata.',['Transferencias','Factura con ARCA','Notas de crédito'],P0+'El aviso, con tu cuenta de Mercado Pago conectada. ARCA, con el certificado del comercio.',
 [('Te avisa <i>cuando está aprobada</i>',[],[(0,'coT0',1,.42,.42),(.3,'coT1',1.05,.36,.36),(.58,'coT2',1.1,.3,.3)]),('Factura ARCA <i>con una tecla</i>',['F8'],[(0,'coF0',1.05,.56,.58),(.34,'coF1',1.1,.58,.58),(.62,'coF2',1.1,.46,.46)]),
  ('Escribís el CUIT <i>y se completa</i>',['Nombre','Condición de IVA','Domicilio'],[(0,'coU0',1.05,.5,.5),(.32,'coU1',1.1,.5,.54)]),('Devuelve uno. <i>Nota sólo por esa parte</i>',[],[(0,'coN1',1.05,.42,.5),(.52,'coN2',1.1,.46,.46)])]),
'stock':([('Yerba mate 1 kg','En el mayorista hay oferta','¿Compro?'),('Stock del local','Llamás y nadie contesta','Llamando','¿Cuánto queda?'),('Gaseosa cola 2,25 lt','En el mayorista hay oferta','¿Compro?')],'Estás en el mayorista. <i>¿Cuánto te queda?</i>','Es el que<br>compra con vos.',['Comprás con el celular','Costo real'],P0+'Producción: desde VB Crecer. Lectura de facturas con IA: VB Total; los datos se revisan antes de guardar.',
 [('Apuntás al código <i>y lo sabés todo</i>',['Stock','Días que dura','Último costo'],[(0,'stS1',1,.42,.42),(.35,'stS1',1.25,.62,.66)]),('La orden se arma <i>con lo que falta</i>',[],[(0,'stS2',1.1,.66,.66),(.35,'stR1',1.12,.36,.44)]),
  ('Una foto a la factura <i>y se carga</i>',[],[(0,'stF0',1.1,.34,.36),(.42,'stF0',1.15,.56,.6),(.72,'stF1',1.15,.42,.5)]),('¿Hacés chorizos? <i>El costo real, por kilo</i>',[],[(0,'stP0',1.05,.4,.42),(.35,'stP1',1.3,.42,.48)])]),
'club':([('Vino el lunes','Compró y se fue','Primera vez'),('¿Volvió?','Pasaron 45 días','Sin noticias','No volvió'),('Compró en otro lado','A la vuelta','Otra vez')],'Vino una vez. <i>¿Qué lo trae de nuevo?</i>','Es el que hace<br>que vuelvan.',['Ruleta','Sellos','Cashback','Sorteos'],P0+'Sellos y cupones en todos los planes. Club completo y sorteos: desde VB Crecer. Cada comercio publica las bases de su sorteo. WhatsApp se manda con un toque.',
 [('Paga <i>y gira la ruleta</i>',[],'RUL'),('Sellos y crédito <i>en su celular</i>',[],[(0,'clA1',1,.34,.36)]),('El ticket trae <i>sus chances</i>',[],[(0,'clT0',1.1,.5,.62),(.5,'clS0',1.15,.36,.38)]),('¿Dejó de venir? <i>Le escribís</i>',['Con un toque'],[(0,'clM0',1.05,.5,.6)])]),
'online':([('02:07','Remera oversize negra · M','Nuevo pedido'),('02:07','Pagado con Mercado Pago','Aprobado','Pagado'),('02:08','Vos, durmiendo','Descansando')],'Son las 2 AM. <i>Entró un pedido.</i>','Es el que vende<br>mientras dormís.',['Tienda online','Bandeja única','Turnos solos'],P0+'Pagos, envíos y redes: con tus cuentas conectadas. Turnos automáticos: desde VB Pro.',
 [('Tu tienda, <i>con el stock del local</i>',[],[(0,'onW0',1,.42,.46),(.45,'onW1',1.05,.5,.56)]),('El pedido <i>entra al tablero</i>',['Pagado','Preparando','Enviado'],[(0,'onO1',1.08,.38,.52),(.5,'onO2',1.08,.36,.5)]),('Todos los chats, <i>en un lugar</i>',['WhatsApp','Instagram','Web'],[(0,'onB2',1.15,.32,.46)]),('Saca su turno <i>sin que contestes</i>',[],[(0,'onT0',1.05,.38,.38),(.34,'onT2',1.05,.38,.38),(.62,'onT9',1.2,.38,.4)])]),
'finanzas':([('Cheque recibido','Kiosco El Paso · viernes','$ 485.000'),('Cheque propio','Vence el lunes','$ 540.000','¿Hay fondos?'),('Factura del proveedor','Esta semana','$ 625.200')],'El viernes entra un cheque. <i>¿Hay fondos?</i>','Es el que te avisa<br>antes de que venza.',['Cheques','Calendario','Informes'],P0+'Cheques y finanzas: desde VB Pro.',
 [('Qué cubrir <i>y qué depositar</i>',[],[(0,'fiC0',1,.36,.44),(.5,'fiC1',1.15,.42,.5)]),('Rebotó. <i>La deuda vuelve sola</i>',[],[(0,'fiR0',1.3,.38,.44)]),('Pagos y cobros <i>en un calendario</i>',['A pagar','A cobrar','Vence'],[(0,'fiK0',1.05,.5,.58)]),('Qué se vendió <i>y cuánto dejó</i>',[],[(0,'fiI0',1.1,.4,.48),(.45,'fiI1',1.15,.4,.52)])]),
'reparto':([('Camioneta de Martín','Salió 9:15','En la calle'),('¿Por dónde anda?','No atiende el teléfono','Llamando','Sin respuesta'),('Plata cobrada','¿Cuánto trae?','¿?')],'¿Por dónde anda <i>el camión?</i>','Es el que sabe<br>por dónde va.',['Preventa','Hoja de ruta','Rendición'],P0+'Ubicación: con el permiso del empleado y conexión. El mapa muestra recorridos simulados.',
 [('El pedido <i>se toma en la calle</i>',[],[(0,'rpP2',1.05,.4,.56)]),('La hoja de ruta, <i>parada por parada</i>',[],[(0,'rpH1',1.2,.52,.6)]),('Tu equipo, <i>en el mapa</i>',[],[(0,'rpT1',1.1,.4,.42)]),('Entrega, cobra <i>y rinde</i>',['Firma','Vuelto','Sin diferencia'],[(0,'rpK1',1,.5,.56),(.24,'rpE1',1.1,.45,.52),(.5,'rpE3',1.15,.55,.6),(.74,'rpN2',1.2,.42,.46)])]),
'equipo':([('Apertura','8:00','A tiempo'),('Turno mañana','Nadie lo anotó','Sin dato','¿8:00 u 8:40?'),('Relevo','14:00','A tiempo')],'¿A qué hora <i>entró hoy?</i>','Es el que<br>ordena tu equipo.',['Fichaje','Horarios y tareas','Vales'],P0+'La huella se muestra simulada: necesita lector. El recibo de sueldo legal lo hace el contador.',
 [('Cada uno ficha <i>entrada y salida</i>',[],[(0,'eqK1',1.05,.38,.38),(.5,'eqK2',1.2,.33,.33)]),('Horarios <i>y tareas del día</i>',[],[(0,'eqH0',1.08,.54,.6),(.48,'eqT1',1.15,.36,.42)]),('El adelanto <i>se descuenta solo</i>',[],[(0,'eqV0',1.05,.4,.42),(.45,'eqV2',1.25,.45,.47)]),('Cada puesto ve <i>sólo lo suyo</i>',[],[(0,'eqP1',1.1,.42,.5),(.5,'eqP3',1.15,.36,.4)])]),
'salon':([('Lucas','Bife y cerveza','$ 21.900'),('Mesa 10','Ocho personas','$ 152.800','¿Cómo la dividen?'),('En la puerta','Hay fila','Esperando')],'Son ocho. <i>Cada uno paga lo suyo.</i>','Es el que<br>da vuelta la mesa.',['Plano del salón','Cuenta por QR','Propinas'],P0+'Paquete de Gastronomía. El cobro lo confirma el local.',
 [('El salón, <i>mesa por mesa</i>',[],[(0,'saS0',1.05,.44,.44),(.5,'saS1',1.25,.46,.5)]),('Piden la cuenta <i>desde el QR</i>',[],[(0,'saQ1',1.1,.6,.64),(.45,'saQ2',1.1,.6,.64)]),('Se cobra <i>por partes</i>',[],[(0,'saD1',1.12,.42,.46),(.5,'saC2',1.2,.5,.54)]),('La propina, <i>para cada mozo</i>',[],[(0,'saP0',1.1,.38,.6)])]),
}
MOD={'coT1','coT2','coF0','coF1','coF2','coU0','coU1','coN1','coN2','caM0','caV0','fiR0','stP1','eqV2','saD1','saC2','rpE1','rpE3','rpN2','stF0','stF1','prD5'}  # ventanas con margen: aguantan más acercamiento
T={}
for k,(tar,gancho,cierre,chips,letra,ES) in M.items():
    v=D[k];n=[max(3.5,v[0]+.7)]+[0]*4+[max(5.6,v[5]+.8)];n[1:5]=[max(4,v[i]+1) for i in range(1,5)];r=(30-n[0]-n[5])/sum(n[1:5]);n[1:5]=[round(x*r,2) for x in n[1:5]];n[5]=round(30-sum(n[:5]),2)
    s=B;f=lambda i,t:f'<div class="tu {"no" if len(t)>3 else ""}"><div><strong>{t[0]}</strong><span>{t[1]}</span></div><em class="e1">{t[2]}</em>'+(f'<em class="e2">{t[3]}</em>' if len(t)>3 else '')+'</div>'
    i=s.index('<div id="hk">');j=s.index('<div id="wa">');s=s[:i]+'<div id="hk"><div id="ta">'+''.join(f(i,t) for i,t in enumerate(tar))+f'</div><div id="hq">{gancho}</div></div>'+s[j:]
    s=re.sub(r'<h1>.*?</h1>',f'<h1>No es un<br>sistema más.<br><i>{cierre}</i></h1>',s,flags=re.S)
    s=re.sub(r'(<div style="margin-top:56px">).*?</div>',lambda m:m.group(1)+''.join(f'<span class="c">{x}</span>' for x in chips)+'</div>',s,count=1,flags=re.S)
    s=re.sub(r'<div id="ej">.*?</div>',f'<div id="ej">{letra}</div>',s,flags=re.S)
    s=re.sub(r'(id="cta">)[^<]*<',r'\1Entrá a la demo de tu rubro<',s)
    E=' hook:{d:%s},\n'%n[0];O=['hook'];F=set();voz=[(k+'0',.3)];t0=n[0];z=0
    rul=sorted(glob.glob('/tmp/vd/s/clrul*.jpg')) if k=='club' else []
    # la escena de TV comparte tiempo y voz con la de la tienda (video de precios)
    L=[];
    for e in ES:
        if e[0]=='TV':d=L[-1][1];L[-1][1]=round(d*.45,2);L.append([e,round(d-L[-1][1],2),None]);continue
        z+=1;L.append([e,n[z],z])
    for q,(e,d,vz) in enumerate(L):
        if vz:voz.append((k+str(vz),round(t0+.45,2)))
        t0+=d;K='s%d'%q;O.append(K)
        if e[0]=='TV':E+=" %s:{d:%s,h:'Y en el cartel <i>del televisor</i>',tv:1,cam:[[0,1,.5,.42],[1,1,.5,.42]],sh:t=>'prW0'},\n"%(K,d);continue
        if e[2]=='RUL':E+=" %s:{d:%s,h:'%s',cam:[[0,1,.5,.42],[%s,1.03,.5,.42]],sh:t=>GR[Math.min(GR.length-1,Math.floor(t/%s*GR.length))]},\n"%(K,d,e[0],d,round(d*.8,2));continue
        S=e[2];cam=[];sh=''
        for i,(a,im,zo,y0,y1,*x) in enumerate(S):
            x=x[0] if x else .5;zo=zo if x!=.5 else min(zo,1.1 if im in MOD else 1.03)
            F.add(im);ini=round(a*d,2);fi=round((S[i+1][0] if i+1<len(S) else 1)*d,2);mism=i and S[i-1][1]==im
            cam+=[[round(ini+(.55 if mism else 0),2),zo,x,y0],[round(fi-(.01 if i+1<len(S) else 0),2),round(zo*(1.03 if x!=.5 or im in MOD else 1.015),3),x,y1]]
            sh+=("t<%s?'%s':"%(fi,im) if i+1<len(S) else "'%s'"%im)
        ch='['+','.join("['%s',%s]"%(x,round(.35+.4*i,2)) for i,x in enumerate(e[1]))+']' if e[1] else 'null'
        E+=" %s:{d:%s,h:'%s',ch:%s,cam:%s,sh:t=>%s},\n"%(K,d,e[0],ch,json.dumps(cam),sh)
    voz.append((k+'5',round(t0+.35,2)));E+=' fin:{d:%s}'%round(30-t0,2);O.append('fin')
    i=s.index('const E={');j=s.index('let IM={}',i);s=s[:i]+'const E={'+E+'};\nconst O='+repr(O)+",V={v20:O,v30:O},CORTE={v30:Object.fromEntries(O.map(e=>[e,E[e].d]))};CORTE.v20=CORTE.v30;\n"+s[j:]
    s=re.sub(r"const F=\[.*?\];","const F=[...GR"+''.join(','+repr(x) for x in sorted(F))+"];",s,count=1)
    s=re.sub(r"const GR=.*?;",f"const GR=Array.from({{length:{len(rul)}}},(_,i)=>'clrul'+String(i).padStart(2,'0'));",s,count=1)
    s=s.replace('</style>','#lu img{width:2380px;left:var(--lx,-1753px)!important;top:var(--ly,-704px)!important}#ta{width:920px}.tu .e1,.tu .e2{white-space:nowrap}</style>',1)
    open(f'/tmp/vd/stage-m-{k}.html','w').write(s);T[k]={'voz':voz,'cortes':[round(sum([n0 for _,n0,_ in L[:i]])+n[0],2) for i in range(len(L)+1)]};print(k,n,T[k]['cortes'])
json.dump(T,open('/tmp/vd/tiempos.json','w'))
