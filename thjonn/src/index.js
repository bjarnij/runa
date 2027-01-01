// Runa, stigatafla dagsins. © 2026 Bjarni Þór Jónsson. SPDX-License-Identifier: AGPL-3.0-only
//   GET    /tafla?dagur=2026-12-27   efstu sætin
//   GET    /saeti?id=12,15           sæti og fjöldi á töflunni fyrir hverja færslu
//   POST   /stig   {dagur,nafn,lotur}  þjónninn reiknar stigin sjálfur úr orðunum og geymir þau ekki
//   DELETE /stig   {id,lykill}         spilari eyðir eigin færslu
// Orð dagsins er með eigin töflu: leikur=ord í slóðinni eða {leikur:'ord'} í gögnunum
import gildi from './gildi.txt';
import gildiOrd from './gildi-ord.txt';
import{reikna,reiknaOrd,dagurIBodi,dagnumer,hreinsaNafn,GEYMA_DAGA}from'./stig.js';
const EFSTU=10,MAX_A_DAG=500,MAX_BODY=8000,MAX_ID=10;
// Töfluheitin koma bara héðan, aldrei beint úr beiðninni
const LEIKIR=new Map([['runa',{t:'stig',reikna:(d,l)=>reikna(gildi,d,l)}],['ord',{t:'stig_ord',reikna:(d,l)=>reiknaOrd(gildiOrd,d,l)}]]);
const hakka=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');

async function tafla(env,t,dagur){
  const{results}=await env.DB.prepare(`SELECT id,nafn,stig,ord FROM ${t} WHERE dagur=? ORDER BY stig DESC,id LIMIT ?`).bind(dagur,EFSTU).all();
  return{dagur,efstu:results};
}
async function saeti(env,t,id){
  const{results}=await env.DB.prepare(`SELECT id,dagur,(SELECT COUNT(*) FROM ${t} WHERE dagur=s.dagur AND (stig>s.stig OR (stig=s.stig AND id<s.id)))+1 saeti,
    (SELECT COUNT(*) FROM ${t} WHERE dagur=s.dagur) fjoldi FROM ${t} s WHERE id IN (${id.map(()=>'?')})`).bind(...id).all();
  return{saeti:results};
}
// IPv6: heimili fær heilt /64 net, svo fyrri helmingur tölunnar er lykillinn. Annars dugar að skipta um tölu
export function netlykill(ip){
  if(!ip?.includes(':'))return ip||'?';
  const[a,b]=ip.split('::'),h=a?a.split(':'):[],s=b?b.split(':'):[];
  if(b!==undefined)while(h.length+s.length<8)h.push('0');
  return[...h,...s].slice(0,4).map(x=>parseInt(x,16)||0).map(x=>x.toString(16)).join(':');
}
async function lesa(req){
  if(!(+req.headers.get('Content-Length')<=MAX_BODY))return null;
  const t=await req.text();if(t.length>MAX_BODY)return null;
  try{const d=JSON.parse(t);return d&&typeof d==='object'?d:null}catch{return null}
}
async function svara(req,env){
  const u=new URL(req.url),leid=req.method+' '+u.pathname;
  const lykillIp=netlykill(req.headers.get('CF-Connecting-IP')),hamla=async b=>(await b.limit({key:lykillIp})).success;
  const OF=[429,{villa:'Of margar tilraunir. Reyndu aftur eftir mínútu'}];
  const RANGT=[400,{villa:'Ógild gögn'}],lq=LEIKIR.get(u.searchParams.get('leikur')??'runa');
  if(leid==='GET /tafla'){
    if(!await hamla(env.LESTUR))return OF;
    if(!lq)return RANGT;
    const dagur=u.searchParams.get('dagur')||'';
    return dagnumer(dagur)===null?[400,{villa:'Rangur dagur'}]:[200,await tafla(env,lq.t,dagur)];
  }
  if(leid==='GET /saeti'){
    if(!await hamla(env.LESTUR))return OF;
    const t=u.searchParams.get('id')||'';
    if(!lq||!/^\d{1,12}(,\d{1,12})*$/.test(t)||t.split(',').length>MAX_ID)return[400,{villa:'Ógild gögn'}];
    return[200,await saeti(env,lq.t,t.split(',').map(Number))];
  }
  if(leid!=='POST /stig'&&leid!=='DELETE /stig')return[404,{villa:'Fannst ekki'}];
  if(!await hamla(env.HAMLA))return OF;
  const d=await lesa(req),lk=LEIKIR.get(d?.leikur??'runa');if(!d||!lk)return RANGT;

  if(req.method==='DELETE'){
    if(!Number.isInteger(d.id)||typeof d.lykill!=='string')return[400,{villa:'Ógild gögn'}];
    const r=await env.DB.prepare(`DELETE FROM ${lk.t} WHERE id=? AND eydilykill=?`).bind(d.id,await hakka(d.lykill)).run();
    return r.meta.changes?[200,{eytt:true}]:[404,{villa:'Færslan fannst ekki'}];
  }
  if(typeof d.dagur!=='string'||!dagurIBodi(d.dagur))return[400,{villa:'Leikur þessa dags er liðinn'}];
  const n=hreinsaNafn(d.nafn);if(n.villa)return[400,n];
  const r=lk.reikna(d.dagur,d.lotur);if(!r)return[400,{villa:'Ógild gögn'}];
  if(r.villa)return[400,r];
  if(!r.stig)return[400,{villa:'Engin stig til að skrá'}];
  const lykill=crypto.randomUUID();
  const i=await env.DB.prepare(`INSERT INTO ${lk.t} (dagur,nafn,nafn_lykill,stig,ord,eydilykill) VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING`)
    .bind(d.dagur,n.nafn,n.lykill,r.stig,r.ord,await hakka(lykill)).run();
  if(!i.meta.changes)return[409,{villa:'Þetta gælunafn er frátekið í dag'}];
  const id=i.meta.last_row_id;
  // Full tafla lokar engan úti, lægstu færslurnar víkja
  await env.DB.prepare(`DELETE FROM ${lk.t} WHERE id IN (SELECT id FROM ${lk.t} WHERE dagur=? ORDER BY stig DESC,id LIMIT -1 OFFSET ?)`).bind(d.dagur,MAX_A_DAG).run();
  const s=await env.DB.prepare(`SELECT COUNT(*) fjoldi,COALESCE(SUM(stig>?2 OR (stig=?2 AND id<?3)),0) n FROM ${lk.t} WHERE dagur=?1`).bind(d.dagur,r.stig,id).first();
  if(s.n>=MAX_A_DAG)return[400,{villa:'Stigin duga ekki á töfluna í dag'}];
  return[201,{id,lykill,stig:r.stig,ord:r.ord,saeti:s.n+1,fjoldi:s.fjoldi,...await tafla(env,lk.t,d.dagur)}];
}
export default{
  async fetch(req,env){
    const o=req.headers.get('Origin'),leyft=env.UPPRUNI.split(' '),h={'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    if(o&&leyft.includes(o))h['Access-Control-Allow-Origin']=o;
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...h,'Access-Control-Allow-Methods':'GET, POST, DELETE','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
    if(req.method!=='GET'&&!leyft.includes(o))return Response.json({villa:'Óleyft'},{status:403,headers:h});
    try{const[status,d]=await svara(req,env);return Response.json(d,{status,headers:h})}
    catch(e){console.error(e.message);return Response.json({villa:'Villa á þjóni'},{status:500,headers:h})}
  },
  async scheduled(_,env){
    const mork=new Date(Date.now()-GEYMA_DAGA*864e5).toISOString().slice(0,10);
    for(const{t}of LEIKIR.values())await env.DB.prepare(`DELETE FROM ${t} WHERE dagur<?`).bind(mork).run();
  }
};
