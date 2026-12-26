"""Býr til leikur/ord.csv, leikur/mynstur.json og leikur/runur.json.
Breyttu mörkunum hér til að gera orðalistann rýmri eða þrengri."""
import pickle,json,math,os,random,sys
from collections import defaultdict,Counter
KJARNI_MIN=5      # lágmarkstíðni orða í BÍN-kjarna
ONNUR_MIN=50      # lágmarkstíðni annarra orða í BÍN
SYNA_MIN=500      # "algeng" orð: sýnd eftir lotu og notuð til að velja runur
UT={'URE','SJALD','GAM','SKALD','FORN','VILLA','OTOK','STAD','NID','OVID'}
FELA={'negri','surtur','hóra','mella','tík','kunta','píka','typpi','nauðgun','nauðgari','barnaníð','barnaníðingur','sjálfsvíg','sjálfsmorð','morð','fáviti','kynvilla','aumingi','hommi','lesbía','barnaklám','klám','kynferðisbrot','fjöldamorð','þjóðarmorð','kynfæri','samfarir'}
# Handvirkar breytingar: nafnorð sem reglurnar fella ranglega, og orð sem eiga ekki heima í leiknum
BAETA={'pítsa','pizza','tilkoma','mennt','þága','hlít'}
FJARLAEGJA=set()
CLS={'kk':'n','kvk':'n','hk':'n','so':'s','lo':'l'}
L,F=pickle.load(open('bin.pkl','rb')); w=pickle.load(open('w.pkl','rb'))
# Eigin tíðni: tíðni þeirra orðmynda sem ekkert annað uppflettiorð á. Kemur í veg fyrir að
# fágæt orð (t.d. nafnorðið "bjóð") fái lánaða tíðni frá algengum ("bjóða").
eig=defaultdict(set)
for x in L:
    for f in x[8]: eig[f].add((x[1],CLS.get(x[2],x[2])))
MYNDIR=defaultdict(set)
for x in L: MYNDIR[(x[1],CLS.get(x[2],x[2]))]|=set(x[8])
EIGIN={}
for k,fs in MYNDIR.items():
    # Skyld orð í sama orðflokki (lag/lög, tónleikur/tónleikar) teljast ekki keppinautar
    n=Counter(j for f in fs for j in eig[f] if j!=k and j[1]==k[1])
    skyld={j for j,c in n.items() if c>=.5*len(fs)}|{k}
    EIGIN[k]={f for f in fs if eig[f]<=skyld}
EIGIN={k:sum(F[f] for f in v) for k,v in EIGIN.items()}
W={};FELLD=[]
for i,x in enumerate(L):
    _,o,ofl,hl,bir,eink,ms,_,forms=x
    c=CLS.get(ofl)
    if not c or o in FJARLAEGJA or ms in UT or (eink!=1 and o not in BAETA) or not o.isalpha() or not o.islower() or not 2<len(o)<=22: continue
    fr_=min(w[i],20*EIGIN[(o,c)]) if o not in BAETA or c!='n' else w[i]   # lánuð tíðni telur í mesta lagi 20-falt á við eigin
    if fr_<(KJARNI_MIN if bir=='K' else ONNUR_MIN):
        if w[i]>=500: FELLD.append((w[i],o,c))
        continue
    fs={f for f,m in forms.items() if any((b==1 or o in BAETA) and s not in UT and not (c=='s' and 'SP' in k) for k,_,b,s in m)}
    if o not in fs and c!='l': continue
    fs.add(o)
    e=W.setdefault((o,c),[0,False,set()])
    e[0]+=fr_; e[2]|=fs
    if bir=='K' and ms!='OFOR' and fr_>=SYNA_MIN and o not in FELA: e[1]=True
pat={};rows=[]
for (o,c),(fr,syna,fs) in sorted(W.items(),key=lambda t:-t[1][0]):
    p=os.path.commonprefix(sorted(fs))
    key='|'.join([o[len(p):]]+sorted(f[len(p):] for f in fs if f!=o))
    rows.append((p,c,1 if syna else 0,pat.setdefault(key,len(pat))))
out=sys.argv[1]
open(out+'/ord.csv','w').write('stofn,flokkur,algengt,mynstur\n'+'\n'.join(','.join(map(str,r)) for r in rows))
json.dump(list(pat),open(out+'/mynstur.json','w'),ensure_ascii=False,indent=0)
print('orð',len(rows),Counter(r[1] for r in rows),'algeng',sum(r[2] for r in rows),'mynstur',len(pat))
# --- runur, valdar út frá algengum, stuttum nafnorðum
base=[(o,fr) for (o,c),(fr,s,fs) in W.items() if c=='n' and s and len(o)<=10]
infl=[(o,f) for (o,c),(fr,s,fs) in W.items() if c=='n' and s and len(o)<=10 for f in fs]
B={'b':defaultdict(set),'i':defaultdict(set),'e':defaultdict(set)}; I={'b':defaultdict(set),'i':defaultdict(set),'e':defaultdict(set)}
def add(D,f,o):
    for n in(2,3,4):
        if len(f)>n: D['b'][f[:n]].add(o); D['e'][f[-n:]].add(o)
        for a in range(len(f)-n+1): D['i'][f[a:a+n]].add(o)
for o,_ in base: add(B,o,o)
for o,f in infl: add(I,f,o)
V=set('aáeéiíoóuúyýæö'); rnd=random.Random(1262)
res={}
RNG={'b':(2,3,22,130),'i':(3,3,30,160),'e':(3,3,18,130)}
for t,(a,b,lo,hi) in RNG.items():
    r=[]
    for s,os_ in B[t].items():
        if not a<=len(s)<=b or not lo<=len(os_)<=hi or not set(s)&V: continue
        if t!='b' and len(I[t][s])>1.35*len(os_): continue   # beygingarending, of auðvelt
        # fjölbreytni: ekki allt samsetningar á sama orðinu
        if t=='b' and Counter(o[:len(s)+1] for o in os_).most_common(1)[0][1]>.6*len(os_): continue
        if t=='i' and Counter((o[max(0,o.find(s)-1)],o[o.find(s)+3:o.find(s)+4]) for o in os_).most_common(1)[0][1]>.5*len(os_): continue
        r.append((s,len(os_)))
    rnd.shuffle(r); res[t]=[s for s,_ in r]; print(t,len(r),r[:60])
    for s in res[t][:3]: print('   ',s,sorted(B[t][s],key=lambda o:-W[(o,'n')][0])[:25])
open(out+'/runur.json','w').write('['+',\n'.join(json.dumps({'teg':t,'runur':v},ensure_ascii=False) for t,v in res.items())+']')

FELLD.sort(reverse=True); print('felld vegna lánaðrar tíðni:',len(FELLD),[o+'/'+c for _,o,c in FELLD if c=='n'][:120])
for t in ('bjóð','borð','þjóð','sjá','kaka','skúr','skúra','var','er','ná','á','ást','önd','lúða','ýsa','bók','hús','app','tal','ráð','frétt','svar','lög','samtök','tónleikar','rök','föt','gleraugu','skíði','miðaldir','þága','herra','mennt','verður','gæti','legg','kveði'): print(t,EIGIN.get((t,'n')),W.get((t,'n'),[None,None])[:2])
