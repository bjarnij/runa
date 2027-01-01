// Stigagjöf og gildisreglur. Reglurnar þurfa að vera þær sömu og í leikur/index.html, prof.mjs ber þetta saman.
const BONUS=5,RARE=3,THRAD=3,STEP=5,ALL=50,TEG=['b','i','e'],MAX_ORD=40,MAX_STAFIR=400; // meira en nokkur nær að slá inn á 60 sekúndum
const OFMIKID={villa:'Of mörg orð miðað við tímann'};
export const GEYMA_DAGA=30;

export function dagnumer(dagur){
  if(!/^\d{4}-\d\d-\d\d$/.test(dagur))return null;
  const t=Date.parse(dagur+'T00:00:00Z');
  if(Number.isNaN(t)||new Date(t).toISOString().slice(0,10)!==dagur)return null;
  return Math.round((t-Date.UTC(2026,11,26))/864e5);
}
// Dagurinn í dag einhvers staðar á jörðinni
export function dagurIBodi(dagur,nu=Date.now()){
  const n=dagnumer(dagur),i=Math.floor((nu-Date.UTC(2026,11,26))/864e5);
  return n!==null&&n>=0&&Math.abs(n-i)<=1;
}
function lina(gildi,lykill){
  const a=gildi.indexOf('\n'+lykill+' ');if(a<0)return null;
  return gildi.slice(a+1,gildi.indexOf('\n',a+1)).split(' ').slice(2);
}
// lotur: þrír listar af grunnmyndum. Orð sem gilda ekki eru hunsuð, svo listinn hér ræður alltaf
export function reikna(gildi,dagur,lotur){
  const n=dagnumer(dagur),fjoldi=JSON.parse(gildi.slice(0,gildi.indexOf('\n')));
  if(n===null||!Array.isArray(lotur)||lotur.length!==3)return null;
  let stig=0,ord=0;
  for(let k=0;k<3;k++){
    const l=lotur[k],t=TEG[k],m=fjoldi[t];
    if(!Array.isArray(l)||l.some(w=>typeof w!=='string'||w.length>40))return null;
    if(l.length>MAX_ORD)return OFMIKID;
    const runa=t+((n%m)+m)%m,r=gildi.split('\n'+runa+' ',2)[1].split(' ',1)[0];
    if(l.reduce((a,w)=>a+Math.max(0,w.length-r.length),0)>MAX_STAFIR)return OFMIKID;
    const gild=new Map;let algeng=0;
    for(const x of lina(gildi,runa)){const e=x.at(-1),f=e==='*'||e==='+'?e:'';gild.set(f?x.slice(0,-1):x,f);if(f==='*')algeng++}
    const fundin=[...new Set(l)].filter(w=>gild.has(w)),hitt=fundin.filter(w=>gild.get(w)==='*').length;
    const p=algeng?Math.floor(100*hitt/algeng/10+1e-9)*10:0;
    // Nýir þræðir: orð með nýjum staf við hlið rununnar, mest einn á orð og fyrsta orðið telst ekki með
    const s=new Set;let thr=0;
    for(const w of fundin){
      const i=t==='b'?(w.startsWith(r)?0:-1):t==='e'?(w.endsWith(r)?w.length-r.length:-1):w.indexOf(r,1);
      if(i<0||w.length===r.length||(t==='i'&&i+r.length===w.length))continue;
      const a=[t!=='b'&&'<'+w[i-1],t!=='e'&&'>'+w[i+r.length]].filter(x=>x&&!s.has(x));
      if(a.length)thr++;for(const x of a)s.add(x);
    }
    stig+=THRAD*Math.max(0,thr-1)+fundin.reduce((a,w)=>a+w.length+(gild.get(w)==='+'?RARE:0),0)
      +STEP*Math.min(9,p/10)+(p>=100?ALL:0)
      +Math.round(BONUS*Math.min(100,100*fundin.length/Math.max(1,gild.size)));
    ord+=fundin.length;
  }
  return{stig,ord};
}

// Orð dagsins: ein tveggja mínútna lota með samsettum orðum. Hvorki þræðir né lokabónus
export function reiknaOrd(gildi,dagur,lotur){
  const n=dagnumer(dagur),m=JSON.parse(gildi.slice(0,gildi.indexOf('\n'))).o;
  if(n===null||!Array.isArray(lotur)||lotur.length!==1)return null;
  const l=lotur[0];
  if(!Array.isArray(l)||l.some(w=>typeof w!=='string'||w.length>40))return null;
  if(l.length>2*MAX_ORD||l.reduce((a,w)=>a+w.length,0)>3*MAX_STAFIR)return OFMIKID;
  const gild=new Map;let algeng=0;
  for(const x of lina(gildi,'o'+((n%m)+m)%m)){const e=x.at(-1),f=e==='*'||e==='+'?e:'';gild.set(f?x.slice(0,-1):x,f);if(f==='*')algeng++}
  const fundin=[...new Set(l)].filter(w=>gild.has(w)),hitt=fundin.filter(w=>gild.get(w)==='*').length;
  const p=algeng?Math.floor(100*hitt/algeng/10+1e-9)*10:0;
  return{stig:fundin.reduce((a,w)=>a+w.length+(gild.get(w)==='+'?RARE:0),0)+STEP*Math.min(9,p/10)+(p>=100?ALL:0),ord:fundin.length};
}

/* ---------- gælunöfn ---------- */
// Einföld sía. Bútar gilda hvar sem er í nafninu, heil orð bara ein og sér svo t.d. „Þóra“ sleppi
const BUTAR=['fokk','fuck','fukk','shit','helvit','andskot','rassgat','drullus','faviti','halfvit','nigger','nigga','negri','hitler','nasist','cunt','faggot','klam','porn','naudg','barnanid','pussy','whore','typpi','typpal','bitch','negrar','negra','kynvill','hommatit','sjalfsmord','kuntan','kuntur','tussan','horuung','mellan','mellur','drepum','drepa','titling','skitur','aumingi'];
const HEIL=['hora','horur','pik','pikan','dick','cock','kunta','tussa','nazi','rape','sex','rass','tik','mella','rida','ss','kkk','porr','homo'];
export function hreinsaNafn(nafn){
  if(typeof nafn!=='string'||nafn.length>80)return{villa:'Vantar gælunafn'};
  const n=nafn.normalize('NFC').replace(/\s+/g,' ').trim(),l=[...n].length;
  if(l<2||l>16)return{villa:'Gælunafnið þarf að vera 2 til 16 stafir'};
  if(!/^[\p{Script=Latin}\d _.-]+$/u.test(n)||!/\p{L}/u.test(n))return{villa:'Notaðu bara bókstafi og tölustafi'};
  const e=n.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ð/g,'d').replace(/þ/g,'t').replace(/æ/g,'ae').replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s');
  const s=e.replace(/[^a-z]/g,'');
  if(BUTAR.some(x=>s.includes(x))||HEIL.includes(s)||e.split(/[^a-z]+/).some(x=>HEIL.includes(x)))return{villa:'Veldu annað gælunafn'};
  return{nafn:n,lykill:n.toLowerCase()};
}
