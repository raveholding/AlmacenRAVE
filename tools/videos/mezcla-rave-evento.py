# Efectos suaves del video «Armá tu evento» (sin voz ni música: la pone el dueño)
import numpy as np,soundfile as sf
sr=48000;N=30*sr;x=np.zeros((N,2));rg=np.random.default_rng(3)
def pon(s,a,g):
    i=int(a*sr);s=s[:N-i];x[i:i+len(s)]+=(s*g)[:,None]
def T(d):return np.arange(int(d*sr))/sr
def tap():
    q=T(.09);return np.sin(2*np.pi*760*q)*np.exp(-q*60)
def ding(f):
    q=T(1.1);return (np.sin(2*np.pi*f*q)+.4*np.sin(4*np.pi*f*q))*np.exp(-q*5)*np.minimum(1,q/.004)
def pop():
    q=T(.14);return np.sin(2*np.pi*(380*q+900*q*q))*np.exp(-q*26)
for a in(.05,.75,1.5,7,18):pon(pop(),a,.5)
for a in(6,10.4,14.6,16.7,22.8):pon(tap(),a,.6)
for i in range(4):pon(tap(),6.2+i*.12,.3)
for i,f in enumerate((784,1046)):pon(ding(f),17.2+i*.12,.2)
for i,f in enumerate((523,659,784,1046)):pon(ding(f),24.8+i*.06,.18)
x*=.4/np.abs(x).max();sf.write('/tmp/tts/mz_rave.wav',x,sr)
