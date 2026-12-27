// Runa, stigatafla dagsins. © 2026 Bjarni Þór Jónsson. SPDX-License-Identifier: AGPL-3.0-only
//   GET    /tafla?dagur=2026-12-27   efstu sætin
//   POST   /stig   {dagur,nafn,lotur}  þjónninn reiknar stigin sjálfur úr orðunum og geymir þau ekki
//   DELETE /stig   {id,lykill}         spilari eyðir eigin færslu
import gildi from './gildi.txt';
import{reikna,dagurIBodi,dagnumer,hreinsaNafn,GEYMA_DAGA}from'./stig.js';
const EFSTU=10,MAX_A_DAG=2000,MAX_BODY=8000;
const hakka=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');

async function tafla(env,dagur){
  const[a,b]=await env.DB.batch([
    env.DB.prepare('SELECT id,nafn,stig,ord FROM stig WHERE dagur=? ORDER BY stig DESC,id LIMIT ?').bind(dagur,EFSTU),
    env.DB.prepare('SELECT COUNT(*) n FROM stig WHERE dagur=?').bind(dagur)]);
  return{dagur,efstu:a.results,fjoldi:b.results[0].n};
}
async function lesa(req){
  const t=await req.text();if(t.length>MAX_BODY)return null;
  try{const d=JSON.parse(t);return d&&typeof d==='object'?d:null}catch{return null}
}
async function svara(req,env){
  const u=new URL(req.url),leid=req.method+' '+u.pathname;
  if(leid==='GET /tafla'){
    const dagur=u.searchParams.get('dagur')||'';
    return dagnumer(dagur)===null?[400,{villa:'Rangur dagur'}]:[200,await tafla(env,dagur)];
  }
  if(leid!=='POST /stig'&&leid!=='DELETE /stig')return[404,{villa:'Fannst ekki'}];
  const{success}=await env.HAMLA.limit({key:req.headers.get('CF-Connecting-IP')||'?'});
  if(!success)return[429,{villa:'Of margar tilraunir. Reyndu aftur eftir mínútu'}];
  const d=await lesa(req);if(!d)return[400,{villa:'Ógild gögn'}];

  if(req.method==='DELETE'){
    if(!Number.isInteger(d.id)||typeof d.lykill!=='string')return[400,{villa:'Ógild gögn'}];
    const r=await env.DB.prepare('DELETE FROM stig WHERE id=? AND eydilykill=?').bind(d.id,await hakka(d.lykill)).run();
    return r.meta.changes?[200,{eytt:true}]:[404,{villa:'Færslan fannst ekki'}];
  }
  if(typeof d.dagur!=='string'||!dagurIBodi(d.dagur))return[400,{villa:'Leikur þessa dags er liðinn'}];
  const n=hreinsaNafn(d.nafn);if(n.villa)return[400,n];
  const r=reikna(gildi,d.dagur,d.lotur);if(!r)return[400,{villa:'Ógild gögn'}];
  if(!r.stig)return[400,{villa:'Engin stig til að skrá'}];
  const lykill=crypto.randomUUID();
  // Skilyrðið er í sömu skipun svo tvær beiðnir í einu komist ekki fram hjá því
  const i=await env.DB.prepare('INSERT INTO stig (dagur,nafn,nafn_lykill,stig,ord,eydilykill) SELECT ?1,?2,?3,?4,?5,?6 WHERE (SELECT COUNT(*) FROM stig WHERE dagur=?1)<?7 ON CONFLICT DO NOTHING')
    .bind(d.dagur,n.nafn,n.lykill,r.stig,r.ord,await hakka(lykill),MAX_A_DAG).run();
  if(!i.meta.changes){
    const til=await env.DB.prepare('SELECT 1 FROM stig WHERE dagur=? AND nafn_lykill=?').bind(d.dagur,n.lykill).first();
    return til?[409,{villa:'Þetta gælunafn er frátekið í dag'}]:[503,{villa:'Taflan er full í dag'}];
  }
  const id=i.meta.last_row_id;
  const s=await env.DB.prepare('SELECT COUNT(*) n FROM stig WHERE dagur=?1 AND (stig>?2 OR (stig=?2 AND id<?3))').bind(d.dagur,r.stig,id).first();
  return[201,{id,lykill,stig:r.stig,ord:r.ord,saeti:s.n+1,...await tafla(env,d.dagur)}];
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
    await env.DB.prepare('DELETE FROM stig WHERE dagur<?').bind(mork).run();
  }
};
