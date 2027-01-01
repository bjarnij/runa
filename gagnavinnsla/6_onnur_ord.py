"""Býr til leikur/onnur-ord.json: atviksorð, fornöfn, forsetningar og önnur orð sem gilda aldrei í leiknum,
svo hann geti sagt „„alltaf“ er atviksorð“ í stað þess að orðið sé ekki á listanum. Þarf bara islenska, ekki icegrams.
Keyra úr rót: venv/bin/python gagnavinnsla/6_onnur_ord.py"""
import json,re
from collections import Counter
from multiprocessing import Pool
# Fyrsti flokkurinn ræður ef orð er í mörgum, t.d. „undan“ (forsetning og atviksorð)
ROD=['fornafn','forsetning','töluorð','samtenging','atviksorð','upphrópun']
# Orð sem BÍN telur líka samtengingar en flestir þekkja sem atviksorð
ATVIK={'síðan','heldur','fyrst','nær'}
FL={'fn':'fornafn','pfn':'fornafn','to':'töluorð','rt':'töluorð','st':'samtenging','fs':'forsetning','ao':'atviksorð','uh':'upphrópun'}
def work(r):
    from islenska import Bin
    b=Bin(); ut=[]; flokkar=Counter()
    for i in range(*r):
        for k in b.lookup_id(i) or []:
            if k.ofl in('kk','kvk','hk','so','lo'): break
            flokkar[k.ofl]+=1
            # þrír stafir eða fleiri, því runan er minnst tveir; c, q, w og z eru ekki á skjályklaborðinu
            if k.ofl in FL and re.fullmatch(r'[aábdðeéfghiíjklmnoóprstuúvxyýþæö]{3,24}',k.bmynd): ut.append((k.bmynd,FL[k.ofl],k.birting,k.ord))
    return ut,flokkar
if __name__=='__main__':
    best={}; alls=Counter(); S=5000
    with Pool(6) as p:
        for ut,fl in p.imap(work,[(a,a+S) for a in range(0,700000,S)]):
            alls+=fl
            for w,f,bir,o in ut:
                if w in ATVIK and f!='atviksorð': continue
                n=(bir!='K',o!=w,ROD.index(f)) # orð í BÍN-kjarna ganga fyrir, svo grunnmyndir („saman“ er atviksorð, ekki mynd af „samur“)
                if w not in best or n<best[w]: best[w]=n
    res={f:' '.join(sorted(w for w,n in best.items() if ROD[n[2]]==f)) for f in ROD}
    with open('leikur/onnur-ord.json','w') as f: f.write('{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False) for k,v in res.items())+'\n}\n')
    print(alls); print({k:len(v.split()) for k,v in res.items()})
