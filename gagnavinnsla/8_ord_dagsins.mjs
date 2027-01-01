// Býr til thjonn/src/gildi-ord.txt: allar samsetningar fyrir hvert orð í leikur/ord-dagsins.json, svo þjónninn reikni stigin sjálfur.
// Keyra úr rót: node gagnavinnsla/8_ord_dagsins.mjs (alltaf þegar ord.csv, samsetningar.json eða ord-dagsins.json breytist)
// Röðin í ord-dagsins.json ræður deginum. Ný orð fara aftast, og ekki má eyða orði heldur setja annað í staðinn.
import fs from 'node:fs';
const les=f=>fs.readFileSync('leikur/'+f,'utf8');
const mynstur=JSON.parse(les('mynstur.json')).map(x=>x.split('|')),sam=JSON.parse(les('samsetningar.json')),dagar=JSON.parse(les('ord-dagsins.json'));
if(new Set(dagar).size!==dagar.length)throw Error('Sama orðið er tvisvar');
// * = algengt orð sem telur í áfanga, + = óalgengt orð sem gefur aukastig, ekkert merki = algengt með orðið í miðjunni
const algeng=new Set;
for(const l of les('ord.csv').trimEnd().split('\n').slice(1)){const[p,c,s,m]=l.split(',');if(c==='n'&&s==='1')algeng.add(p+mynstur[+m][0])}
const ut=[JSON.stringify({o:dagar.length})];
dagar.forEach((r,i)=>{
  if(!sam[r])throw Error(`„${r}“ á engar samsetningar`);
  ut.push(['o'+i,r,...new Set(sam[r].split(' ').map(x=>{const w=x.replace(/[-=]/,'');return w+(!algeng.has(w)?'+':x.includes('=')?'':'*')}))].join(' '));
});
fs.writeFileSync('thjonn/src/gildi-ord.txt',ut.join('\n')+'\n');
console.log(dagar.length,'orð');
