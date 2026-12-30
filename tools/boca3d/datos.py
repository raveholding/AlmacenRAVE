# Arma src/datos.js: mitad derecha de la boca (la izquierda es su espejo) con su sombra propia · BodyParts3D 4.0 (CC BY 4.0, The Database Center for Life Science)
import pickle,numpy as np,base64,json,subprocess
M=pickle.load(open('/tmp/b3/m.pkl','rb'));C=np.array([-.6,1534.,50.])
def weld(v,i):
    u,inv=np.unique(np.round(v,3),axis=0,return_inverse=True);i=inv.reshape(-1)[i];return u,i[(i[:,0]!=i[:,1])&(i[:,1]!=i[:,2])&(i[:,0]!=i[:,2])]
G={}
for k in [f'{q}{n}' for q in '14' for n in range(1,8)]+['gs','gi']:
    v,i=weld(*M[k]);G[k]=(v-C,i)
# muelas de juicio: la segunda, más chica, siguiendo la curva de la arcada
for q in '14':
    a,b=G[q+'6'][0].mean(0),G[q+'7'][0].mean(0);v,i=G[q+'7'];G[q+'8']=((v-b)*.9+b+(b-a)*[.45,.75,.93],i)
def neck(k,al):
    v=G[k][0];return (v[:,1].min()+al) if k[0]=='1' else (v[:,1].max()-al)
# encías: alcanzan a las muelas de juicio
v,i=G['gs'];v=v.copy();z0=G['16'][0][:,2].mean();m=v[:,2]<z0;zf=G['18'][0][:,2].min()-2.5;f=(zf-z0)/(v[:,2].min()-z0);print('sup f',f);w=np.where(m,(z0-v[:,2])/(z0-v[:,2].min()),0);v[m,2]=z0+(v[m,2]-z0)*f
low=neck('18',5.6);v[:,1]=v[:,1]-w**1.5*np.clip((v[:,1]-low)*.0+3.2,0,4);G['gs']=(v,i)
v,i=G['gi'];v=v.copy();z0=G['46'][0][:,2].mean()-3;t=neck('48',5.2)+.6;m=v[:,2]<z0;w=np.clip((z0-v[:,2])/9,0,1);top=v[:,1]>t;v[:,1]=np.where(m&top,v[:,1]*(1-w)+w*(t+(v[:,1]-t)*.12),v[:,1]);zb=v[:,2]<z0;zf=G['48'][0][:,2].min()-2;v[zb,2]=z0+(v[zb,2]-z0)*(zf-z0)/(v[:,2].min()-z0);G['gi']=(v,i)
for k in('gs','gi'):print(k,G[k][0].min(0).round(1),G[k][0].max(0).round(1))
def norm(v,i):
    n=np.zeros_like(v);f=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]])
    for k in range(3):np.add.at(n,i[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
AO={}
for q,g in(('1','gs'),('4','gi')):
    P=[];ks=[f'{q}{n}' for n in range(1,9)]
    for k in ks:P.append((k,)+G[k])
    for k in ks:v,i=G[k];P.append((None,v*[-1,1,1],i[:,[1,0,2]]))
    P.append((g,)+G[g]);V=np.concatenate([p[1] for p in P]);N=np.concatenate([norm(p[1],p[2]) for p in P]);o=0;T=[]
    for p in P:T.append(p[2]+o);o+=len(p[1])
    T=np.concatenate(T);open('/tmp/b3/ao.bin','wb').write(np.array([len(V),len(T)],'<i4').tobytes()+V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+T.astype('<i4').tobytes())
    r=np.frombuffer(subprocess.run(['/tmp/b3/ao','/tmp/b3/ao.bin'],capture_output=True).stdout,'<f4').copy();r[~np.isfinite(r)]=.7;o=0
    for p in P:
        if p[0]:AO[p[0]]=r[o:o+len(p[1])]
        o+=len(p[1])
b=b'';I={}
for k,(v,i) in G.items():
    lo=v.min(0);s=(v.max(0)-lo)/65535;q=np.round((v-lo)/s);a=np.round(np.clip(AO[k],0,1)*65535)
    I[k]=[len(b),len(v),len(i),[round(float(x),4) for x in lo],[float(f'{x:.6g}') for x in s]];b+=np.c_[q,a].astype('<u2').tobytes()+i.astype('<u2').tobytes()
open('src/datos.js','w').write('export const IDX='+json.dumps(I,separators=(',',':'))+';\nexport const BIN="'+base64.b64encode(b).decode()+'";\n');print(len(b),{k:round(float(AO[k].mean()),2) for k in('11','16','46','gs')})
