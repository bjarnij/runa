import pickle
from collections import defaultdict
L,F=pickle.load(open('bin.pkl','rb'))
own=defaultdict(list)
for j,x in enumerate(L):
    for f in x[8]: own[f].append(j)
nf=[len(x[8]) for x in L]
w=[(3.0 if x[4]=='K' else 1.0) for x in L]
for it in range(12):
    nw=[0.0]*len(L)
    for f,js in own.items():
        c=F[f]
        if not c: continue
        if len(js)==1: nw[js[0]]+=c; continue
        t=sum((w[j]+.5)/nf[j] for j in js)
        for j in js: nw[j]+=c*(w[j]+.5)/nf[j]/t
    w=nw
pickle.dump(w,open('w.pkl','wb'))
