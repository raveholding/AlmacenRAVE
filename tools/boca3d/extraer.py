import json,numpy as np
A=json.load(open('human-atlas/public/models/atlas.json'));F={}
def num(n):
    n=n.lower()
    if 'gingiva' in n: return 'gs' if 'upper' in n else 'gi'
    r='right' in n;u='upper' in n;q={(1,1):1,(0,1):2,(0,0):3,(1,0):4}[(int(r),int(u))]
    for k,v in (('central',1),('lateral',2),('canine',3),('first secondary premolar',4),('second secondary premolar',5),('first secondary molar',6),('second secondary molar',7)):
        if k in n:return f'{q}{v}'
M={}
for p in A['parts']:
    n=p['name'].lower()
    if 'tooth' in n or 'gingiva' in n:
        b=F.setdefault(p['chunk'],open(f"human-atlas/public/models/body-{p['chunk']}.bin",'rb').read())
        v=np.frombuffer(b,'<f4',p['vertexCount']*3,p['positions']).reshape(-1,3)*1000
        i=np.frombuffer(b,'<u4',p['indexCount'],p['indices']).reshape(-1,3)
        M[num(n)]=(v.astype(float),i.copy())
import pickle;pickle.dump(M,open('m.pkl','wb'))
for k in sorted(M):
    v,i=M[k];print(k,len(v),len(i),v.min(0).round(1),v.max(0).round(1))
