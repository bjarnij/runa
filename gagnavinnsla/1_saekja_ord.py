import sys,pickle,time
from multiprocessing import Pool
def work(r):
    from islenska import Bin
    from icegrams import Ngrams
    b=Bin(); n=Ngrams(); out=[]; fr={}
    for i in range(*r):
        try: ks=b.lookup_id(i)
        except Exception: continue
        if not ks: continue
        k0=b.lookup_ksnid  # noqa
        forms={}
        for k in ks:
            f=k.bmynd
            if not f.isalpha() or not f.islower(): continue
            forms.setdefault(f,[]).append((k.mark,getattr(k,'birting',None),getattr(k,'beinkunn',None),getattr(k,'bmalsnid','')))
            if f not in fr: fr[f]=n.freq(f)
        if forms:
            k=ks[0]; out.append((i,k.ord,k.ofl,k.hluti,getattr(k,'birting',None),getattr(k,'einkunn',None),getattr(k,'malsnid',''),getattr(k,'malfraedi',''),forms))
    return out,fr
if __name__=='__main__':
    t=time.time(); S=5000; N=700000
    L=[];F={}
    with Pool(8) as p:
        for o,f in p.imap(work,[(a,a+S) for a in range(0,N,S)]):
            L+=o;F.update(f)
    pickle.dump((L,F),open('bin.pkl','wb'))
    print(len(L),len(F),max(x[0] for x in L),time.time()-t); 
    from collections import Counter
    print(Counter((x[2],x[4]) for x in L).most_common(20)); print(Counter(x[3] for x in L).most_common(15)); print(Counter(x[6] for x in L).most_common(15)); print(Counter(x[5] for x in L)); print(L[5000][:8],list(L[5000][8].items())[:4])
