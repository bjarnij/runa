// Býr til leikur/runur-lengd.json: runur með 2 til 5 stöfum fyrir frjálsan leik þar sem spilarinn velur lengdina.
// Keyra úr rót: node gagnavinnsla/5_runur_eftir_lengd.mjs (alltaf þegar ord.csv eða mynstur.json breytist)
// Leikur dagsins notar runur.json og breytist ekki við þetta.
import fs from 'node:fs';
const LENGDIR=[2,3,4,5];
const LO={2:25,3:20,4:15,5:12},HI={2:600,3:300,4:300,5:300}; // fjöldi algengra nafnorða sem runan þarf að eiga
const BEYGING={2:2.5,3:1.35,4:1.35,5:1.35}; // fleiri orð en þetta í beygðum myndum: runan er beygingarending og of auðveld
// „inniheldur“ þarf staf báðum megin, svo fáar langar runur ná almennu mörkunum
const lagmark=(t,n)=>t==='i'&&n===5?8:LO[n],beyging=(t,n)=>t==='i'&&n>3?2.2:BEYGING[n];
const EINSLEIT=.6;  // stærsta hlutfall orða sem má eiga sama staf næst rununni, annars er hún bútur úr lengri runu
const les=f=>fs.readFileSync('leikur/'+f,'utf8'),mynstur=JSON.parse(les('mynstur.json')).map(x=>x.split('|'));
const FORLIDIR=['af','út','um','inn','upp','sam','við','með','fram','yfir','undir','fyrir','undan','eftir','aðal'];
const V=/[aáeéiíoóuúyýæö]/,utan=/[cqwz]/; // runur eiga ekki að innihalda c, q, w eða z
const ord=new Map,myndir=new Set(FORLIDIR);
for(const l of les('ord.csv').trimEnd().split('\n').slice(1)){
  const[p,c,s,m]=l.split(',');for(const e of mynstur[+m])myndir.add(p+e);if(c!=='n'||s!=='1')continue;
  const b=p+mynstur[+m][0];if(utan.test(b))continue;
  const f=ord.get(b)??ord.set(b,new Set).get(b);for(const e of mynstur[+m])f.add(p+e);
}
const nyr=()=>({b:new Map,i:new Map,e:new Map}),B=nyr(),I=nyr();
const add=(m,r,o,g)=>{(m.get(r)??m.set(r,new Map).get(r)).set(o,g)}; // g: stafirnir sitt hvorum megin við rununa
for(const[o,beygt]of ord)for(const f of beygt)for(const D of f===o?[B,I]:[I])for(const n of LENGDIR){
  if(f.length<=n)continue;
  add(D.b,f.slice(0,n),o,['',f[n]]);add(D.e,f.slice(-n),o,[f.at(-n-1),'']);
  for(let a=1;a+n<f.length;a++)add(D.i,f.slice(a,a+n),o,[f[a-1]??'',f[a+n]??'']);
}
const mest=(a,k)=>{const n={};let m=0;for(const g of a)if(g[k])m=Math.max(m,n[g[k]]=(n[g[k]]??0)+1);return m/a.length};
// Orð með einum aukastaf, t.d. „asaga“ eða „verkf“, er bútur úr samsetningu en ekki góð runa
const butur=(r,t)=>!myndir.has(r)&&r.length>2&&((t!=='b'&&myndir.has(r.slice(1))&&(r.length>3))||(t!=='e'&&myndir.has(r.slice(0,-1))&&(r.length>3||FORLIDIR.includes(r.slice(0,-1)))));
// Löng runa inni í orði þarf líka að vera til fremst eða aftast í orðum, annars liggur hún oft yfir samskeyti („unarb“)
const stofn=r=>Math.max(B.b.get(r)?.size??0,B.e.get(r)?.size??0)>=3;
const ut={};
for(const n of LENGDIR){
  ut[n]={};
  for(const t of['b','i','e'])ut[n][t]=[...B[t]].filter(([r,o])=>r.length===n&&V.test(r)&&o.size>=lagmark(t,n)&&o.size<=HI[n]&&!butur(r,t)&&!(t==='i'&&n>3&&!stofn(r))
    &&(t==='b'||I[t].get(r).size<=beyging(t,n)*o.size)&&mest([...o.values()],0)<=EINSLEIT&&mest([...o.values()],1)<=EINSLEIT).map(x=>x[0]).sort((a,b)=>a.localeCompare(b,'is'));
}
fs.writeFileSync('leikur/runur-lengd.json','{\n'+LENGDIR.map(n=>`"${n}":${JSON.stringify(ut[n])}`).join(',\n')+'\n}\n');
for(const n of LENGDIR)console.log(n,Object.entries(ut[n]).map(([t,a])=>t+' '+a.length).join(', '));
