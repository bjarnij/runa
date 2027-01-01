"""Býr til leikur/samsetningar.json fyrir samsetningaleikinn: orð í boði og allar samsetningar í BÍN þar sem það er fremst eða aftast.
Keyra úr gagnavinnsla/gogn (þar sem bin.pkl og w.pkl eru): venv/bin/python ../7_samsetningar.py ../../leikur"""
import pickle,json,sys
from collections import defaultdict
LO,HI=12,400      # fjöldi algengra samsetninga sem orð í boði þarf að eiga
UT={'URE','SJALD','GAM','SKALD','FORN','VILLA','OTOK','STAD','NID','OVID'}
FELA={'negri','surtur','hóra','mella','tík','kunta','píka','typpi','nauðgun','nauðgari','barnaníð','barnaníðingur','sjálfsvíg','sjálfsmorð','morð','fáviti','kynvilla','aumingi','hommi','lesbía','barnaklám','klám','kynferðisbrot','fjöldamorð','þjóðarmorð','kynfæri','samfarir'}
# Nafnorð sem eru oftast viðskeyti í lok orðs: „ritari“ er ekki rit + ari
VIDSKEYTI={'ari','una','ung','ill','all','ull','ingur','ang','ani','ald','and','inn','uður','ugi','iði','ind','ing','aldi','andi','ungur','ling','ur','un','in','an','ni','leiki','ning','ningur','lingur','ull','ía','ist','isti','ismi','erni','indi','sla','sli','ill','ell','ali','ili','ull','ega','era','ern','und','undi','ska','iska','ætti','ðir','átta','öld'}
# Orð sem eru frekar forliðir, eru óljós ein og sér eða eru nær eingöngu til í samsetningum
SLEPPA=set('alur andi aðal aðall auki eiga fjöl for frum grunn mar megin meðal mið mennska rannur raf sjálf var vari ver hjörtur dráttur tón lok loka lýður reið met tak herra lág burður gagn samtök far lögur laug mennt geð gengi færi mæli form rétt afli aðili ákvæði ferli vinnsla nýting vör skil bar merki '
  'krá ker öld eining áll ári landi stigi auður fat hita síma orða hóp samning læti hyggja geta vera veita æði mælir sögn eldi sendir fang grund bið mein ber síða jöfnuður skyn'.split())
# Fyrri liður sem er oftast annað orð: viðburður er ekki af viður, listamaður ekki af listi, varaformaður ekki af vara
EKKI={('viður','við'),('verkur','verk'),('listi','lista'),('bráð','bráða'),('vara','vara'),('heimur','heima')}
L,F=pickle.load(open('bin.pkl','rb'))
ALG,LEIK=set(),set();P=[x.split('|') for x in json.load(open(sys.argv[1]+'/mynstur.json'))]
for l in open(sys.argv[1]+'/ord.csv').read().strip().split('\n')[1:]:
    p,c,s,m=l.split(',')
    if c=='n':
        LEIK.add(p+P[int(m)][0])
        if s=='1': ALG.add(p+P[int(m)][0])
N=set();FYRRI=defaultdict(set) # FYRRI: mynd sem getur verið fyrri liður -> grunnmyndir
for x in L:
    o=x[1]
    if x[2] not in('kk','kvk','hk') or x[5]!=1 or x[6] in UT or not o.isalpha() or not o.islower() or len(o)<3: continue
    N.add(o)
    for f,ms in x[8].items():
        if len(f)>=2 and any(m[0] in('ÞFET','EFET','EFFT') for m in ms) and (o,f) not in EKKI: FYRRI[f].add(o)
N-=FELA
SEINNI={o for o in N if o not in VIDSKEYTI}
# Aðrir fyrri liðir (norður-, teikni-, stór-): koma fyrir framan minnst fimm löng nafnorð
fj=defaultdict(int)
for w in N:
    for i in range(2,len(w)-3):
        if w[i:] in SEINNI: fj[w[:i]]+=1
HAUS=lambda h: h in FYRRI or fj.get(h,0)>=5
def seinni(t): # nafnorð, eða samsetning sem er ekki skráð ein og sér
    return t in SEINNI or any(t[:i] in FYRRI and t[i:] in SEINNI for i in range(3,len(t)-2))
def einfalt(w): return not any(w[i:] in SEINNI and HAUS(w[:i]) for i in range(2,len(w)-2))
BOD=[o for o in ALG if 3<=len(o)<=8 and o in N and o not in SLEPPA and einfalt(o)]
bod=set(BOD);fremst,aftast=defaultdict(dict),defaultdict(dict)
for w in N:
    for i in range(2,len(w)-2):
        h,t=w[:i],w[i:]
        if h in FYRRI and seinni(t):
            for o in FYRRI[h]&bod: fremst[o][w]=i
        if t in bod and HAUS(h): aftast[t][w]=i
# Orðið í miðjunni: grunn+skóla+kennari. Annar helmingurinn þarf sjálfur að vera skráð samsetning (grunnskóli eða
# skólakennari), annars slæðast tilviljanir með eins og diskó+lag. Þessi orð gefa stig en teljast ekki í áfanga
midja=defaultdict(dict);MYNDIR={f:os&bod for f,os in FYRRI.items() if len(f)>=3 and os&bod}
for w in N:
    for i in range(2,len(w)-4):
        if not HAUS(w[:i]): continue
        for j in range(i+3,len(w)-1):
            f=w[i:j]
            if f in MYNDIR and seinni(w[j:]):
                for o in MYNDIR[f]:
                    if w[:i]+o in N or w[i:] in fremst[o]: midja[o][w]=j
ut={}
for o in sorted(BOD):
    a={**fremst[o],**aftast[o]};a.pop(o,None);n=sum(w in ALG for w in a)
    if LO<=n<=HI: ut[o]=a
# Snið: orð -> samsetningar með - á samskeytum, eða = ef orðið er í miðjunni, svo beygðar myndir finnist út frá seinni liðnum
json.dump({o:' '.join([w[:i]+'-'+w[i:] for w,i in sorted(a.items())]+[w[:i]+'='+w[i:] for w,i in sorted(midja[o].items()) if w not in a]) for o,a in ut.items()},open(sys.argv[1]+'/samsetningar.json','w'),ensure_ascii=False,indent=0)
print(len(ut),'orð í boði af',len(BOD),'| samsetningar',sum(map(len,ut.values())),'| þar af ekki í leiknum',sum(w not in LEIK for a in ut.values() for w in a))
if len(sys.argv)>2:
    import random;random.seed(2)
    for o in ['bók','ljós','hús','borð','dagur','barn']+random.sample(sorted(ut),14):
        a=ut.get(o)
        if a is None: print(o,'ekki í boði',len(fremst[o]),len(aftast[o]));continue
        g=[w for w in a if w in ALG];print(f'{o}: algeng {len(g)}, öll {len(a)} |',*random.sample(g,min(14,len(g))),'|| sjaldgæf:',*random.sample(sorted(set(a)-LEIK),min(6,len(set(a)-LEIK))))
    st=defaultdict(int)
    for o,a in ut.items():
        for w in a:
            if w in ALG and len(w)-a[w]<=4: st[w[a[w]:]]+=1
    print('stuttir seinni liðir:',sorted(st.items(),key=lambda x:-x[1])[:90])
    print('öll í boði:',*sorted(ut))
