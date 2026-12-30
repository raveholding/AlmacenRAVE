# Voz + sonido propio (sintetizado, sin música de terceros) de los videos por módulo. Uso: python3 mezcla-modulos.py [clave…]
# Desde el 30/12/2026 los videos van SIN voz y SIN base musical (pedido del dueño): sólo avisos y transiciones suaves. Con CON_VOZ=1 vuelve lo anterior.
import os
import numpy as np,soundfile as sf,json,sys
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;N=30*sr;t=np.arange(N)/sr;T0=json.load(open('/tmp/vd/tiempos.json'))
def T(d):return np.arange(int(d*sr))/sr
def fil(x,f,k='lp',o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
CV=os.environ.get('CON_VOZ')=='1'
for k in sys.argv[1:] or T0:
    rg=np.random.default_rng(7);voz=np.zeros(N);fx=np.zeros((N,2));W=T0[k]
    def pon(x,a,g=1,p=0):
        i=int(a*sr);x=x[:N-i];fx[i:i+len(x),0]+=x*g*(1-max(p,0));fx[i:i+len(x),1]+=x*g*(1+min(p,0))
    for f,a in W['voz'] if CV else []:
        x,q=sf.read(f'/tmp/tts/m/{f}.wav');x=resample_poly(x,sr//q,1);x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.13;i=int(a*sr);x=x[:N-i];voz[i:i+len(x)]+=x
    voz=fil(voz,80,'hp');voz=np.tanh(voz*1.5)/1.5
    ding=lambda f:(lambda q:(np.sin(2*np.pi*f*q)+.45*np.sin(2*np.pi*f*1.5*q))*np.exp(-q*5)*np.minimum(1,q/.004))(T(1.1))
    def sw(d=.45):
        q=T(d);x=rg.normal(size=len(q));return (fil(x,2600)-fil(x,500))*np.sin(np.pi*q/d)**2
    q=T(.4);golpe=np.sin(2*np.pi*(62*q+26*(1-np.exp(-q*20))/20))*np.exp(-q*11);q2=T(.05);tic=fil(rg.normal(size=len(q2)),6000,'hp')*np.exp(-q2*110)
    C=W['cortes']
    # alerta del gancho
    for d in(0,.13):pon(ding(740)*.8,.75+d,.05)
    # base: acordes largos + pulso a 100 por minuto desde el primer corte
    A=[(110,164.8,220,261.6),(87.3,130.8,174.6,220),(130.8,196,261.6,329.6),(98,146.8,196,246.9)];b=.6;fin=C[-1];n=0;a=0.
    while CV and a<30:
        d=min(4*b,30-a);q=T(d+.5);x=sum(np.sin(2*np.pi*f*q+i)+.35*np.sin(2*np.pi*f*1.004*q) for i,f in enumerate(A[n%4]))*np.minimum(1,q/.25)*np.clip((d+.5-q)/.5,0,1);pon(fil(x,900),a,.010 if a<C[0]-.1 else .016);n+=1;a+=4*b
    a=C[0];j=0
    while CV and a<29:
        if j%2==0:pon(golpe,a,.17)
        pon(tic,a+b/2,.05,.3 if j%2 else -.3);f=A[int(a/(4*b))%4];z=T(.35);pon(np.sin(2*np.pi*f[(j*3)%4]*2*z)*np.exp(-z*9)*np.minimum(1,z/.005),a,.030,.4 if j%2 else -.4);a+=b;j+=1
    for c in C:pon(sw(),max(0,c-.2),.10)
    if k=='cobros': # el aviso de la transferencia aprobada
        for d,f in((0,1047),(.15,1319),(.3,1568)):pon(ding(f),C[0]+(C[1]-C[0])*.58+.1+d,.09)
    for i,f in enumerate((523,659,784,1046)):pon(ding(f),fin+.35+i*.05,.045)
    e=np.sqrt(np.maximum(0,fil(voz**2,4,'lp',1)));du=1-.5*np.clip(e/.05,0,1)
    m=fx*du[:,None]*1.5+voz[:,None]*1.5;m*=np.minimum(1,(30-t)/.7)[:,None];m*=(.84 if CV else .4)/np.abs(m).max();sf.write(f'/tmp/tts/mz_{k}.wav',m,sr);print(k,'ok')
