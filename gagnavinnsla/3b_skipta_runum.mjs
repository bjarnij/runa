// Skiptir út runum í leikur/runur.json sem eiga alltaf sama stafinn við hliðina í algengum nafnorðum,
// og runum í „inniheldur“ sem eiga færri en 30 algeng orð með staf báðum megin við rununa.
// „ókn“ er t.d. í raun „sókn“, og þá eru svörin nær eingöngu samsetningar á sama orðinu.
// Keyra úr rót: node gagnavinnsla/3b_skipta_runum.mjs (á eftir 3_byggja_lista.py og á undan 4_gild_ord_fyrir_thjon.mjs)
// Nýja runan fer í sæti þeirrar gömlu, svo aðrir dagar fá sömu runur og áður. Breytir engu ef skriftan er keyrð aftur.
import fs from 'node:fs';
const SKIPTI={
  i:{'sók':'flu','rét':'bre','bré':'akr','fél':'sli','fól':'óst','æti':'agr','lán':'isl','kyn':'ará','met':'amm','pla':'arr','bók':'tam','mót':'rvi','olí':'sma',
    'net':'arv','vél':'atr','bak':'rað','lyf':'ism','dýr':'ugl','sjá':'isa','ská':'ard','nám':'sne','hel':'afu','sér':'isr','skí':'arþ','hóp':'are','kot':'tab'},
  e:{'réf':'stur','erk':'indi','oma':'jör','við':'ttur','pti':'semi','óri':'ting','ókn':'rsla','jöf':'yrði','krá':'king','ona':'rkur','tig':'fun','æki':'ðja','töð':'ggur','kip':'ekt'},
};
const les=f=>fs.readFileSync('leikur/'+f,'utf8');
const mynstur=JSON.parse(les('mynstur.json')).map(x=>x.split('|')),runur=JSON.parse(les('runur.json')),algeng=new Set,myndir=new Set;
for(const l of les('ord.csv').trimEnd().split('\n').slice(1)){const[p,c,s,m]=l.split(',');if(c!=='n')continue;for(const e of mynstur[+m])myndir.add(p+e);if(s==='1')algeng.add(p+mynstur[+m][0])}
const onnur=new Set(Object.values(JSON.parse(les('onnur-ord.json'))).flatMap(x=>x.split(' ')));
const inni=(w,r)=>{const i=w.indexOf(r,1);return i>0&&i+r.length<w.length};
const passa=(t,r)=>[...algeng].filter(w=>w.length>r.length&&(t==='b'?w.startsWith(r):t==='e'?w.endsWith(r):inni(w,r)));
// Stafirnir sem eru við hlið rununnar í orðunum: -1 fyrir framan, 1 fyrir aftan
function stafir(t,r,hlid){
  const s=new Set;
  for(const w of passa(t,r))for(let i=w.indexOf(r);i>=0;i=w.indexOf(r,i+1)){
    if(t==='i'&&(!i||i+r.length===w.length))continue;
    if((t==='b'&&i)||(t==='e'&&i+r.length!==w.length))continue;
    s.add((hlid<0?w[i-1]:w[i+r.length])??'');
  }
  return s;
}
for(const x of runur){
  const t=x.teg;
  x.runur=x.runur.map(r=>{
    const n=SKIPTI[t]?.[r];if(!n)return r;
    if(x.runur.includes(n))throw Error(`${n} er þegar í listanum`);
    if(myndir.has(n)||onnur.has(n))throw Error(`${n} er orð`);
    const w=passa(t,n).sort((a,b)=>a.length-b.length);console.log(t,r,'→',n,'|',w.length,'algeng orð,',stafir(t,n,t==='b'?1:-1).size,'stafir við hliðina |',w.slice(0,7).join(' '));return n;
  });
  for(const r of x.runur)for(const h of t==='b'?[1]:t==='e'?[-1]:[-1,1])if(stafir(t,r,h).size<2)console.log('ATH:',t,r,'á alltaf sama staf við hliðina');
  for(const r of x.runur){const n=passa(t,r).length;if(t==='i'&&n<30)console.log('ATH:',t,r,'á bara',n,'algeng orð')}
  const tvi=x.runur.filter((r,i)=>x.runur.indexOf(r)!==i);if(tvi.length)throw Error('tvítekið: '+tvi);
}
fs.writeFileSync('leikur/runur.json','['+runur.map(x=>`{"teg": "${x.teg}", "runur": [${x.runur.map(r=>JSON.stringify(r)).join(', ')}]}`).join(',\n')+']');
