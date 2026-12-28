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
arma('taller','#5AA2FF','2563eb',[('Gol Trend','Aceite: hace un año','Al día'),('Amarok','Aceite: hace un año','Al día','Se fue a otro'),('Cronos','Aceite: hace un año','Al día')],
 'Le cambiaste el aceite. <i>El próximo se lo hizo otro.</i>','No es un<br>sistema más.<br><i>Es el que hace<br>que vuelvan<br>al service.</i>',
 ['Funciona sin luz y sin internet','Taller, lubricentro y gomería','Turnos web','ARCA con una tecla'],LET,"""
 hook:{d:3.4},
 asi:{d:5,h:'Le preguntás <i>y le escribís</i>',vz:[[.5,2,'«¿A quién le toca el service?»'],[3.2,4.1,'«Escribile a Florencia»']],cam:[[0,1,.5,.6],[2.1,1,.5,.5],[4.15,1.03,.5,.5],[4.2,1,.5,.4],[5,1.03,.5,.4]],sh:t=>t<2.1?'ta0':t<4.2?'ta1':'ta2'},
 tur:{d:4.4,h:'Das el turno <i>hablando</i>',vz:[[.2,1.7,'«Agendá a Florencia el lunes a las 10»'],[2.5,2.9,'«Sí»']],cam:[[0,1,.5,.6],[1.75,1,.5,.68],[3,1.02,.5,.68],[3.05,1,.5,.45],[4.4,1.1,.3,.42]],sh:t=>t<1.75?'ta0':t<3?'tb0':'tb2'},
 apr:{d:3.8,h:'El cliente aprueba <i>desde su celular</i>',ch:[['Diagnóstico',.3],['Presupuesto',.6],['Aprobado',2.1]],cam:[[0,1,.5,.42],[1.9,1.03,.5,.56],[1.95,1,.5,.5],[3.8,1.03,.5,.56]],sh:t=>t<1.95?'tw1':'tw3'},
 his:{d:2.5,h:'Todo el historial, <i>por patente</i>',ch:[['Órdenes',.2],['Repuestos',.5],['Garantías',.8]],cam:[[0,1,.5,.3],[2.5,1.05,.5,.44]],sh:t=>'thi'},
 gar:{d:2,h:'Las garantías <i>se crean solas</i>',ch:[['Al entregar',.2]],cam:[[0,1,.5,.42],[2,1.04,.5,.46]],sh:t=>'tga'},
 equ:{d:2.4,h:'Cuánto hizo <i>cada mecánico</i>',ch:[['Mano de obra',.3],['Comisión',.6]],cam:[[0,1,.5,.5],[2.4,1.05,.5,.58]],sh:t=>'tco'},
 """+CLU%(2.9,2.9)+"\n fin:{d:3.6}",['hook','asi','tur','apr','his','gar','equ','clu','fin'],['ta0','ta1','ta2','tb0','tb2','tw1','tw3','thi','tco','tga'],'t')
arma('servicio','#C38BFF','7c3aed',[('Martín','«¿Ya está mi celular?»','9:05'),('Facundo','«¿Ya está el lavarropas?»','9:20','«¿Y ahora?»'),('Romina','«¿Y la impresora?»','9:40')],
 '¿Ya está mi celular? <i>¿Y ahora?</i>','No es un<br>sistema más.<br><i>Es el que<br>contesta<br>por vos.</i>',
 ['Funciona sin luz y sin internet','Celulares y PC','Audio, TV y consolas','Electrodomésticos','ARCA con una tecla'],LET,"""
 hook:{d:3.4},
 seg:{d:3.4,h:'El cliente mira solo <i>cómo va su equipo</i>',ch:[['Desde su celular',.3],['Paso por paso',.7]],cam:[[0,1,.5,.36],[3.4,1.05,.5,.48]],sh:t=>'sw2'},
 asi:{d:5.2,h:'Le preguntás <i>y le avisás</i>',vz:[[.5,2,'«¿Ya está el lavarropas de Facundo?»'],[3.4,4.2,'«Avisale que está listo»']],cam:[[0,1,.5,.6],[2.1,1,.5,.62],[4.25,1.03,.5,.62],[4.3,1,.5,.4],[5.2,1.03,.5,.4]],sh:t=>t<2.1?'sa0':t<4.3?'sa1':'sa2'},
 apr:{d:3.8,h:'Presupuesto aprobado <i>sin llamar</i>',ch:[['Diagnóstico',.3],['Presupuesto',.6],['Aprobado',2.1]],cam:[[0,1,.5,.42],[1.9,1.03,.5,.56],[1.95,1,.5,.5],[3.8,1.03,.5,.56]],sh:t=>t<1.95?'sw1':'sw3'},
 equ:{d:2.8,h:'Cada equipo, <i>con su historia</i>',ch:[['N.º de serie',.2],['Reparaciones',.5],['Garantías',.8]],cam:[[0,1,.5,.42],[1.35,1.03,.5,.6],[1.4,1,.5,.36],[2.8,1.04,.5,.46]],sh:t=>t<1.4?'sbi':'shi'},
 gar:{d:2,h:'Las garantías <i>se crean solas</i>',ch:[['Al entregar',.2]],cam:[[0,1,.5,.42],[2,1.04,.5,.46]],sh:t=>'sga'},
 tec:{d:2.6,h:'Cuánto hizo <i>cada técnico</i>',ch:[['Mano de obra',.3],['Comisión',.6]],cam:[[0,1,.5,.5],[2.6,1.05,.5,.58]],sh:t=>'sco'},
 """+CLU%(3.0,3.0)+"\n fin:{d:3.8}",['hook','seg','asi','apr','equ','gar','tec','clu','fin'],['sa0','sa1','sa2','sw1','sw2','sw3','sbi','shi','sco','sga'],'s')
