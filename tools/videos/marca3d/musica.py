import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;D=20;N=D*sr;rg=np.random.default_rng(5);X=np.zeros((N,2));SE=np.zeros((N,2))
T=lambda d:np.arange(int(d*sr))/sr
fil=lambda x,f,k='lp',o=2:sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
def pon(x,t,g=1,p=0,env=0):
    i=int(t*sr)
    if i>=N:return
    x=x[:N-i];L=x*g*np.cos((p+1)*np.pi/4)*1.3;R=x*g*np.sin((p+1)*np.pi/4)*1.3;X[i:i+len(x),0]+=L;X[i:i+len(x),1]+=R
    if env:SE[i:i+len(x),0]+=L*env;SE[i:i+len(x),1]+=R*env
f=lambda m:440*2**((m-69)/12)
def pad(ns,d,c0,c1,at=.6,re=.8):
    t=T(d);y=0
    for m in ns:
        for de in(-.07,.05,.1):y=y+sum(np.sin(2*np.pi*f(m+de)*k*t+rg.uniform(0,6))/k**1.15 for k in range(1,9))
    a=fil(y,c0);b=fil(y,c1);m=np.linspace(0,1,len(t));e=np.minimum(1,t/at)*np.minimum(1,(d-t)/re);return (a*(1-m)+b*m)*e/len(ns)/3
def bombo(g=1):t=T(.42);return np.tanh(1.8*np.sin(2*np.pi*(47*t+ (150-47)*.03*(1-np.exp(-t/.03))))*np.exp(-t/.16))+.25*rg.normal(size=len(t))*np.exp(-t/.004)
def golpe(d=3):t=T(d);return np.tanh(2*np.sin(2*np.pi*(38*t+60*.07*(1-np.exp(-t/.07))))*np.exp(-t/.75))*.9+fil(rg.normal(size=len(t)),900)*np.exp(-t/.25)*.7+.35*np.sin(2*np.pi*110*t)*np.exp(-t/.5)
def campana(m,d=1.6):t=T(d);return sum(a*np.sin(2*np.pi*f(m)*r*t)*np.exp(-t/q) for a,r,q in((1,1,.5),(.5,2.01,.3),(.3,3.02,.16),(.12,5.4,.07)))
def punteo(m,d=.35,br=2600):t=T(d);y=sum(np.sin(2*np.pi*f(m)*k*t)/k for k in range(1,10));return fil(y,br)*np.exp(-t/.11)*np.minimum(1,t/.003)
def subida(d,a=300,b=7000):
    n=rg.normal(size=int(d*sr));t=T(d);k=t/d;y=fil(n,a,'hp')*(1-k)+fil(n,1800,'hp')*k;return y*k**2.6+.3*np.sin(2*np.pi*(180*t+ 420*t**2/(2*d)))*k**3
def soplo(d=.9):n=rg.normal(size=int(d*sr));t=T(d);return fil(fil(n,500,'hp'),5000)*np.sin(np.pi*t/d)**2
hat=lambda:fil(rg.normal(size=int(.07*sr)),7500,'hp')*np.exp(-T(.07)/.017)
clic=lambda:fil(rg.normal(size=int(.03*sr)),2500,'hp')*np.exp(-T(.03)/.004)+np.sin(2*np.pi*1900*T(.03))*np.exp(-T(.03)/.006)
# 1 · suelto: tensión, sin pulso
pon(pad((33,40,45,48),6.3,260,1300,1.2,.25),0,.55);pon(pad((57,60,64),6.2,500,1900,2,.2),0,.2,env=.5)
for i,x in enumerate((.35,.75,1.15,1.55,2.45,3.1,3.8)):pon(campana((81,76,84,79,72,77,71)[i],1.2),x,.12,(-.7,.6,-.3,.8,-.6,.4,0)[i],.9)
for x in np.arange(.2,5.5,.37):pon(clic(),x+rg.uniform(-.06,.06),.09,rg.uniform(-.9,.9),.6)
pon(subida(1.85),4.05,.28,env=.4);pon(soplo(1.1),4.9,.14,.5)
# 2 · el toque
pon(clic(),6,.6);pon(golpe(3.2),6.02,.95,env=.25);pon(campana(88,1.4),6.02,.3,-.15,.9);pon(campana(93,2),6.13,.34,.15,.9);pon(soplo(1.3),6.1,.3,0,.3)
# 3 · se ordena: cada objeto encaja
AR=(57,64,69,72,76,72,69,64)
for i in range(20):pon(clic(),6.75+i*.062+rg.uniform(-.01,.01),.26,rg.uniform(-.8,.8),.4);pon(punteo((69,72,76,81,84)[i%5]),6.75+i*.062,.06,rg.uniform(-.7,.7),.7)
def compas(t0,t1,ac,n=.5):
    for j,t in enumerate(np.arange(t0,t1-1e-6,.5)):pon(bombo(),t,.62);pon(hat(),t+.25,.15,.3)
    for j,t in enumerate(np.arange(t0,t1-1e-6,.125)):
        c=ac[int((t-t0)//2)%len(ac)];pon(punteo(c[(j*3)%len(c)]+12*(j%4==3),br=1500+2200*(t-t0)/(t1-t0)),t,.17*n*2,(-.5,.5)[j%2],.55)
        if j%4:pon(hat(),t,.045,-.3)
    for t in np.arange(t0,t1-1e-6,.5):
        c=ac[int((t-t0)//2)%len(ac)];pon(punteo(c[0]-24,.24,900),t+.25,.42)
Am=(57,60,64,69);Fa=(53,57,60,65);Do=(48,55,60,64);So=(55,59,62,67)
compas(8,10,[Am],.36);pon(pad((45,57,60,64,69),4.2,500,2600,.4,.3),6.9,.42,env=.4)
pon(subida(.95),10.05,.34,env=.3)
# 4 · nace la V
pon(golpe(2.6),11.02,.8,env=.25);pon(soplo(.7),11.35,.22,.5);compas(11,13,[Fa],.5);compas(13,15,[So],.55)
pon(pad((41,53,57,60,65),2.2,900,2600,.1,.3),11,.5,env=.4);pon(pad((43,55,59,62,67),2.9,1100,3800,.2,.4),13,.5,env=.4)
for x in(12.9,14.2):pon(campana(88,1.2),x,.2,-.3,.9);pon(campana(91,1.4),x+.11,.2,.3,.9)
pon(subida(.95),15.03,.36,env=.3)
# 5 · la marca
pon(golpe(3.6),16,.95,env=.3);pon(pad((36,48,55,60,64,67,72),4,2600,700,.03,1.8),16,.75,env=.5)
for i,m in enumerate((72,76,79,84)):pon(campana(m,2.4),16.05+i*.125,.2,(-.5,.5,-.2,.3)[i],.9)
for x,g in((17.3,.3),(18.9,.16)):pon(campana(88,1.5),x,g,-.15,.9);pon(campana(93,2),x+.11,g*1.1,.15,.9)
# sala
M=int(2.4*sr);ir=np.stack([fil(rg.normal(size=M),4200)*np.exp(-np.arange(M)/sr/.55) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
Y=X+.5*np.stack([fftconvolve(SE[:,c],ir[:,c])[:N] for c in(0,1)],1)
for c in(0,1):Y[:,c]=fil(Y[:,c],28,'hp')
Y=np.tanh(Y*1.15)/1.05;t=np.arange(N)/sr;Y*=np.minimum(1,(D-t)/1.3)[:,None]*np.minimum(1,t/.05)[:,None];Y*=.89/np.abs(Y).max();sf.write('musica.wav',Y,sr)
for a in range(0,20,2):print(a,round(20*np.log10(np.sqrt((Y[a*sr:(a+2)*sr]**2).mean())+1e-9),1),end=' | ')
