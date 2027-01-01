// node --test prof.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import{reikna,dagurIBodi,dagnumer,hreinsaNafn}from'./src/stig.js';
import{register}from'node:module';
register('data:text/javascript,'+encodeURIComponent('export async function load(u,c,n){return u.endsWith(".txt")?{format:"module",source:"export default 0",shortCircuit:true}:n(u,c)}'));
const{netlykill}=await import('./src/index.js');
const gildi=fs.readFileSync('src/gildi.txt','utf8');

// Sjálfur stigakóði leiksins, tekinn beint úr index.html
const html=fs.readFileSync('../leikur/index.html','utf8');
const buti=html.slice(html.indexOf('/* ---------- orðalisti'),html.indexOf('/* ---------- prjón'));
const saekja=async f=>{const t=fs.readFileSync('../leikur/'+f,'utf8');return{ok:true,text:async()=>t,json:async()=>JSON.parse(t)}};
const L=new Function('fetch',buti+';return{load,count,common,cshare,gamePts,isRare,runs}')(saekja);
await L.load();
const dagar=n=>new Date(Date.UTC(2026,11,26)+n*864e5).toISOString().slice(0,10);

test('þjónn og leikur reikna sömu stig',()=>{
  let x=7;const rnd=()=>(x=(x*16807)%2147483647)/2147483647;
  for(let n=0;n<750;n+=5){ // 750 dagar ná yfir allar runur
    const hlutfall=[0,.05,.2,.5,1][n/5%5],g={cls:'n',thr:true,rounds:[]};
    for(const t of['b','i','e']){
      const a=L.runs[t],r=a[n%a.length],i=t+(n%a.length),l=gildi.slice(gildi.indexOf('\n'+i+' ')+1).split('\n',1)[0].split(' ');
      assert.equal(l[1],r);
      const c={t,r,found:[],n:l.length-2};
      if(n%25===0)assert.equal(L.count(t,r,'n').n,c.n,r);
      const ord=l.slice(2).map(w=>w.replace(/[*+]$/,'')),alg=L.common(c,g).map(o=>o.w);
      const valin=hlutfall===1&&alg.length<=40?alg:ord.filter(()=>rnd()<hlutfall);
      let s=0;c.found=[...new Set(valin)].slice(0,40).filter(w=>(s+=w.length-r.length)<=400);
      c.step=Math.floor(L.cshare(c,g)/10+1e-9)*10;g.rounds.push(c);
    }
    assert.equal(reikna(gildi,dagar(n),g.rounds.map(c=>c.found)).stig,L.gamePts(g),dagar(n));
  }
});
test('uppspuni og tvítekning gefa ekkert',()=>{
  const a=reikna(gildi,'2026-12-27',[['dagur'],[],[]]);
  assert.deepEqual(reikna(gildi,'2026-12-27',[['dagur','dagur','daxxx','eldur'],['x'],['']]),a);
  assert.equal(reikna(gildi,'2026-12-27',[['a'],[]]),null);
  assert.ok(reikna(gildi,'2026-12-27',[Array(41).fill('dagur'),[],[]]).villa);
  assert.ok(reikna(gildi,'2026-12-27',[Array(20).fill('dagsetningarvandamálin'+'n'.repeat(6)),[],[]]).villa);
  assert.equal(reikna(gildi,'2026-12-27',[[1],[],[]]),null);
});
test('IPv6 talið eftir /64 neti',()=>{
  assert.equal(netlykill('2001:db8:1:1::5'),netlykill('2001:0db8:1:1:aaaa:b:c:d'));
  assert.notEqual(netlykill('2001:db8:1:1::5'),netlykill('2001:db8:1:2::5'));
  assert.equal(netlykill('1.2.3.4'),'1.2.3.4');assert.equal(netlykill('::1'),'0:0:0:0');assert.equal(netlykill(null),'?');
});
test('dagar',()=>{
  assert.equal(dagnumer('2026-12-27'),1);assert.equal(dagnumer('2027-02-30'),null);assert.equal(dagnumer("' OR 1"),null);
  const nu=Date.parse('2026-12-28T10:00:00Z');
  assert.deepEqual(['2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30'].map(d=>dagurIBodi(d,nu)),[false,true,true,true,false]);
});
test('gælunöfn',()=>{
  for(const n of['Bjarni','Þóra','Sigga 7','Ævar_Örn','Víkingur','Tóta','Ásta-Lóa','Hórun','Skúli','Porri','Melkorka','Tinna','Hrafntinna','Assa','Friða','Kári','Ísis Lóa'])assert.ok(hreinsaNafn(n).nafn,n);
  for(const n of['a','','123','<b>x</b>','x@y.is','þetta er allt of langt nafn','F u c k','fokk 1','h0ra','Hóra','Hitler','negrar','Hóruungi','typpalingur','F.O.K.K','SS 88',null,'аbв'])assert.ok(hreinsaNafn(n).villa,String(n));
  assert.equal(hreinsaNafn('  JÓN   J ').lykill,'jón j');
});
