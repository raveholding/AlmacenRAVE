from voz_motores import *
T=kok('es-419')
C={'l1':['Se cortó la luz. Y se fue internet.'],'l2':['Toda la cuadra dejó de vender.'],'l3':['Todos, menos uno.'],'l4':['Tu local sigue cobrando.'],'l5':['Desde el celular, como si nada.'],'l6':['Cada venta queda guardada en tu equipo.'],'l7':['Una venta. Otra venta. Y otra más.'],'l8':['Y cuando vuelve la conexión, se sincroniza todo solo.'],'l9':['Es Vincular Bisnes. El que no se apaga.','Vincular Bísnes. El que no se apaga.','Es Vincular Business. El que no se apaga.']}
for k,V in C.items():
    for j,t in enumerate(V):
        a=T.generate(t,sid=29,speed=.95);x=recorta(np.array(a.samples),a.sample_rate);sf.write(f'/tmp/tts/{k}_{j}.wav',x,a.sample_rate)
        e=np.abs(x);w=int(.02*a.sample_rate);m=[e[i:i+w].max() for i in range(0,len(e)-w,w)];on=[];s0=True
        for i,v in enumerate(m):
            if v>.03 and s0:on.append(round(i*.02,2));s0=False
            if all(z<.02 for z in m[i:i+5]):s0=True
        print(k,j,round(len(x)/a.sample_rate,2),a.sample_rate,on,'|',oye(x,a.sample_rate))
