# Cierre de la serie: «Un sistema, todos los rubros» (guion aprobado, 30/12/2026). Deja /tmp/vd/stage-m-cierre.html y suma sus tiempos a /tmp/vd/tiempos.json
# Capturas: capturar-cierre.py. Después: mezcla-modulos.py cierre y filmar-modulos.sh cierre (sin voz ni música).
import re,json,os
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/escena-funcion-voz.html').read()
TAR=[('Una carnicería','Pesa, corta y cobra','Balanza'),('Un consultorio','Da turnos y atiende','Agenda','¿El mismo?'),('Un gimnasio','Abre a las seis','Cuotas')]
# rubro, título, captura, zoom, y desde, y hasta
ES=[('Almacén','Avisa cuando <i>entra la plata</i>','zalm',1.05,.3,.33),('Restaurante','Muestra <i>cada mesa</i>','zgas',1,.36,.42),('Ropa','Vende <i>mientras dormís</i>','zrop2',1,.44,.5),
 ('Carnicería','Dice el costo real, <i>por kilo</i>','zcar',1,.44,.5),('Gimnasio','Avisa quién <i>dejó de venir</i>','zgim',1,.62,.66),('Odontología','Muestra la boca <i>en 3D</i>','zmed',1.04,.38,.42),
 ('Taller','Recuerda <i>cada service</i>','ztal2',1,.42,.48),('Distribuidora','Ve el reparto <i>en el mapa</i>','zdis',1.03,.42,.46),('Corralón','Calcula <i>los ladrillos</i>','zcor',1,.44,.5),
 ('Barbería','Ordena <i>los turnos</i>','zsal',1,.44,.5),('Camping','Sabe qué <i>está libre</i>','zcmp',1,.5,.56)]
HK,FI=3.6,4.9;d=round((30-HK-FI)/len(ES),3)
f=lambda t:f'<div class="tu {"no" if len(t)>3 else ""}"><div><strong>{t[0]}</strong><span>{t[1]}</span></div><em class="e1">{t[2]}</em>'+(f'<em class="e2">{t[3]}</em>' if len(t)>3 else '')+'</div>'
i=s.index('<div id="hk">');j=s.index('<div id="wa">');s=s[:i]+'<div id="hk"><div id="ta">'+''.join(map(f,TAR))+'</div><div id="hq">Negocios distintos. <i>¿Un solo sistema?</i></div></div>'+s[j:]
s=re.sub(r'<h1>.*?</h1>','<h1>Un sistema.<br><i>Todos los<br>rubros.</i></h1>',s,flags=re.S)
s=re.sub(r'(<div style="margin-top:56px">).*?</div>',lambda m:m.group(1)+''.join(f'<span class="c">{x}</span>' for x in('Caja','ARCA','Stock','Club','Turnos','Tienda online','Sin luz y sin internet'))+'</div>',s,count=1,flags=re.S)
s=re.sub(r'<div id="ej">.*?</div>','<div id="ej">Pantallas reales de las demos, con datos de ejemplo. Las funciones cambian según el rubro y el plan. Sin luz: en celular, tablet o notebook con batería.</div>',s,flags=re.S)
s=re.sub(r'(id="cta">)[^<]*<',r'\1Entrá a la demo de tu rubro<',s)
E=' hook:{d:%s},\n'%HK;O=['hook'];C=[HK]
for n,(r,t,im,z,a,b) in enumerate(ES):
    k='s%d'%n;O.append(k);C.append(round(C[-1]+d,2));E+=" %s:{d:%s,h:'%s',ch:[['%s',0]],cam:[[0,%s,.5,%s],[%s,%s,.5,%s]],sh:t=>'%s'},\n"%(k,d,t,r,z,a,d,round(z*1.02,3),b,im)
O.append('fin');E+=' fin:{d:%s}'%round(30-HK-d*len(ES),3)
i=s.index('const E={');j=s.index('let IM={}',i);s=s[:i]+'const E={'+E+'};\nconst O='+repr(O)+",V={v20:O,v30:O},CORTE={v30:Object.fromEntries(O.map(e=>[e,E[e].d]))};CORTE.v20=CORTE.v30;\n"+s[j:]
s=re.sub(r"const F=\[.*?\];","const F="+repr([e[2] for e in ES])+";",s,count=1);s=re.sub(r"const GR=.*?;","const GR=[];",s,count=1)
s=s.replace('</style>','.t{text-wrap:balance}#ta{width:920px}.tu .e1,.tu .e2{white-space:nowrap}</style>',1)
open('/tmp/vd/stage-m-cierre.html','w').write(s)
P='/tmp/vd/tiempos.json';T=json.load(open(P)) if os.path.exists(P) else {};T['cierre']={'voz':[],'cortes':C};json.dump(T,open(P,'w'));print(d,C)
