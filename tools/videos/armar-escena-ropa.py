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
    open(f'/tmp/vd/stage-{sal}.html','w').write(s)
    print(sal,round(sum(map(float,re.findall(r':\{d:([\d.]+)',E))),2))
LET='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Seguimiento y aprobación online: con la nube conectada. Los mensajes de WhatsApp se mandan con un toque. Asistente por voz: VB Total o a medida.'
CLU="clu:{d:%s,h:'Y un Club para <i>que vuelvan</i>',ch:[['Ruleta',.2],['Sellos',.5],['Cashback',.8]],cam:[[0,1,.5,.42],[%s,1.03,.5,.42]],sh:t=>GR[Math.min(GR.length-1,Math.floor(t/2*GR.length))]},"
LR='Pantallas reales de la demo, con datos de ejemplo. Sin luz: en equipos con batería. Impresora de etiquetas o común, aparte. Tienda online: con la nube conectada. Asistente por voz: VB Total o a medida.'
arma('ropa','#FF9A3D','ff841a',[('Vestido floreado','Talle S','$ 16.000'),('Campera','Talle M','$ 12.000','Sin etiqueta'),('Jean oxford','Talle 38','$ 15.500')],
 '¿Cuánto sale esta? <i>No tiene etiqueta.</i>','No es un<br>sistema más.<br><i>Es el que<br>etiqueta<br>con vos.</i>',
 ['Funciona sin luz y sin internet','Ropa nueva y feria','ARCA con una tecla'],LR,"""
 hook:{d:3.4},
 asi:{d:5,h:'La cargás <i>hablando</i>',vz:[[.4,2.1,'«Cargá una campera talle M a 12 mil»'],[3.1,3.6,'«Sí»']],cam:[[0,1,.5,.6],[2.2,1,.5,.6],[2.25,1,.5,.72],[3.7,1.02,.5,.72],[3.75,1,.5,.5],[5,1.03,.5,.5]],sh:t=>t<2.2?'roa0':t<3.75?'roa1':'roa2'},
 eti:{d:3.6,h:'Sale con código <i>y etiqueta</i>',ch:[['Talle en grande',.3],['En hoja A4 o etiquetera',1.9]],cam:[[0,1.02,.5,.62],[1.75,1.12,.5,.66],[1.8,1.02,.5,.3],[3.6,1.05,.5,.5]],sh:t=>t<1.8?'roe0':'roe2'},
 ven:{d:2.4,h:'La escaneás <i>y se cobra</i>',ch:[['Sin buscar el precio',.3]],cam:[[0,1,.5,.36],[2.4,1.05,.5,.42]],sh:t=>'rov1'},
 fer:{d:2.8,h:'Feria: <i>cada prenda es única</i>',ch:[['No se vende dos veces',.3],['Días sin vender',.7]],cam:[[0,1,.5,.44],[2.8,1.04,.5,.62]],sh:t=>'rou0'},
 con:{d:3,h:'Y sabés cuánto <i>le toca a cada una</i>',ch:[['Consignación',.3],['Resumen por WhatsApp',.7]],cam:[[0,1,.5,.44],[3,1.04,.5,.5]],sh:t=>'roc0'},
 tal:{d:2.2,h:'Talle y color, <i>local y depósito</i>',cam:[[0,1,.5,.36],[2.2,1.04,.5,.4]],sh:t=>'rot1'},
 tie:{d:2,h:'Tu tienda online, <i>el mismo stock</i>',cam:[[0,1,.5,.3],[2,1.04,.5,.42]],sh:t=>'row0'},
 """+CLU%(2.2,2.2)+"\n fin:{d:3.4}",['hook','asi','eti','ven','fer','con','tal','tie','clu','fin'],['roa0','roa1','roa2','roe0','roe2','rov1','rou0','roc0','rot1','row0'],'ro')
