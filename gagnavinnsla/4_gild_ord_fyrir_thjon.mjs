// Býr til thjonn/src/gildi.txt: öll gild nafnorð fyrir hverja runu, svo stigaþjónninn geti reiknað stigin sjálfur.
// Keyra úr rót: node gagnavinnsla/4_gild_ord_fyrir_thjon.mjs (alltaf þegar ord.csv, mynstur.json eða runur.json breytist)
// Reglurnar þurfa að vera þær sömu og í count(), common() og isRare() í leikur/index.html.
import fs from 'node:fs';
const les=f=>fs.readFileSync('leikur/'+f,'utf8');
const mynstur=JSON.parse(les('mynstur.json')).map(x=>x.split('|'));
const runur=JSON.parse(les('runur.json'));
const fits=(w,t,r)=>w.length>r.length&&(t==='b'?w.startsWith(r):t==='e'?w.endsWith(r):w.indexOf(r,1)>0&&w.indexOf(r,1)+r.length<w.length);
const gild=new Map,lengdir=new Set;
for(const{teg,runur:a}of runur)for(const r of a){gild.set(teg+r,new Set);lengdir.add(r.length)}
const algeng=new Set,nafnord=[];
for(const l of les('ord.csv').trimEnd().split('\n').slice(1)){
  const[p,c,s,m]=l.split(',');if(c!=='n')continue;
  const b=p+mynstur[+m][0];if(s==='1')algeng.add(b);nafnord.push([b,p,mynstur[+m]]);
}
for(const[b,p,endingar]of nafnord)for(const e of endingar){
  const w=p+e;
  for(const n of lengdir){
    if(w.length<=n)continue;
    gild.get('b'+w.slice(0,n))?.add(b);gild.get('e'+w.slice(-n))?.add(b);
    for(let i=1;i+n<w.length;i++)gild.get('i'+w.slice(i,i+n))?.add(b);
  }
}
// Fyrsta línan: fjöldi runa af hverri tegund. Svo „tegund+númer runa orð orð …“.
// * = algengt orð sem telur í áfanga, + = óalgengt orð sem gefur aukastig, annars ekkert merki
const ut=[JSON.stringify(Object.fromEntries(runur.map(x=>[x.teg,x.runur.length])))];
for(const{teg,runur:a}of runur)a.forEach((r,i)=>ut.push([teg+i,r,...[...gild.get(teg+r)].map(w=>w+(!algeng.has(w)?'+':fits(w,teg,r)?'*':''))].join(' ')));
fs.writeFileSync('thjonn/src/gildi.txt',ut.join('\n')+'\n');
console.log(ut.length-1,'runur');
