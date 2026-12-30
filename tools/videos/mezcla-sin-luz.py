# Voz + sonido propio (sintetizado) del video «Sin luz y sin internet»
# Desde el 30/12/2026 va SIN voz (pedido del dueño); CON_VOZ=1 la vuelve a poner.
import os
import numpy as np,soundfile as sf,re,json,sys
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;N=30*sr;rg=np.random.default_rng(4);t=np.arange(N)/sr
voz=np.zeros(N);fx=np.zeros((N,2))
src=open(sys.argv[1]).read();V=re.findall(r"\[([\d.]+),([\d.]+),'[^']*','(l\d_\d)'\]",src);assert len(V)==9
CV=os.environ.get('CON_VOZ')=='1'
for a,d,f in V if CV else []:
    x,q=sf.read(f'/tmp/tts/{f}.wav');x=resample_poly(x,sr//q,1);x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.13;i=int(float(a)*sr);voz[i:i+len(x)]+=x
voz=sosfilt(butter(2,80,'hp',fs=sr,output='sos'),voz);voz=np.tanh(voz*1.5)/1.5
def pon(x,a,g=1,p=0):
    i=int(a*sr);x=x[:N-i];fx[i:i+len(x),0]+=x*g*(1-max(p,0));fx[i:i+len(x),1]+=x*g*(1+min(p,0))
def T(d):return np.arange(int(d*sr))/sr
def lp(x,f):return sosfilt(butter(2,f,'lp',fs=sr,output='sos'),x)
def clac(g=1):
    q=T(.35);return g*(lp(rg.normal(size=len(q)),1800)*np.exp(-q*60)+.9*np.sin(2*np.pi*(70*q+30*(1-np.exp(-q*18))/18))*np.exp(-q*13))
def ding(f=1318):
    q=T(1.1);return (np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*1.5*q)+.2*np.sin(2*np.pi*f*2.76*q)*np.exp(-q*9))*np.exp(-q*5)*np.minimum(1,q/.004)
def tap():
    q=T(.06);return np.sin(2*np.pi*900*q)*np.exp(-q*90)
def sw(d=.6,up=1):
    q=T(d);x=rg.normal(size=len(q));x=lp(x,2600)-lp(x,500);e=np.sin(np.pi*q/d)**2;return x*e*(q/d if up else 1)
# ciudad encendida, zumbido que se corta
amb=lp(rg.normal(size=N),500)*.05+.012*np.sin(2*np.pi*100*t)+.006*np.sin(2*np.pi*200*t)
env=np.interp(t,[0,.05,1.0,2.6,2.7,22.0,22.6,25.4,27,30],[0,1,1,.35,.03,.03,.5,.5,.2,0]);fx+=(amb*env)[:,None]
for a,p in((.95,.5),(1.15,-.6),(1.45,.4),(1.75,-.3),(2.3,0)):pon(clac(),a,.55 if a==2.3 else .32,p)
# colchón grave
def pad(fs,a,b,g):
    if not CV:return
    q=T(b-a);x=sum(np.sin(2*np.pi*f*q+i)+.4*np.sin(2*np.pi*f*1.004*q) for i,f in enumerate(fs));e=np.minimum(1,q/1.2)*np.minimum(1,(b-a-q)/1.2);pon(x*np.clip(e,0,1),a,g)
pad([55,82.4],2.6,8.6,.035);pad([110,164.8,220],7.0,16.8,.016);pad([98,146.8,247],16.2,22.4,.016);pad([130.8,196,329.6,392],21.9,30,.018)
pon(ding(659),6.8,.05);pon(sw(1.4),7.2,.10);pon(sw(.7,0),8.3,.10)
for a in(10.75,11.35,11.95,13.95):pon(tap(),a,.22)
pon(ding(1046),14.3,.09);pon(ding(1568),14.42,.07)
for a,f in((17.2,1046),(18.4,1174),(19.65,1318)):pon(sw(.25,0),a-.05,.12);pon(ding(f),a+.05,.075,.2)
for a in(22.0,22.25,22.35,22.5,22.6):pon(clac(.5),a,.28,rg.uniform(-.5,.5))
for i in range(3):pon(sw(.55),22.75+i*.28,.09)
for i,f in enumerate((1046,1318,1568)):pon(ding(f),23.9+i*.09,.06)
for i,f in enumerate((523,659,784,1046)):pon(ding(f),27.45+i*.04,.045)
# bajar fondo cuando habla
e=np.sqrt(np.maximum(0,sosfilt(butter(1,4,'lp',fs=sr,output='sos'),voz**2)));du=1-.55*np.clip(e/.05,0,1)
m=fx*du[:,None]*1.5+voz[:,None]*1.5;m*=np.minimum(1,(30-t)/.5)[:,None];m*=(.84 if CV else .4)/np.abs(m).max();sf.write('/tmp/tts/mezcla.wav',m,sr)
if CV:
  sys.path.insert(0,'/tmp/tts');from voz import oye
  for a,b in((0,8.4),(8.4,17),(17,30)):print('|',oye(resample_poly(m[int(a*sr):int(b*sr)].mean(1),1,2).astype('float32'),24000))
