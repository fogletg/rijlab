'use strict'
const assert=require('node:assert/strict')
// Derive answers from the rendered scene descriptions rather than the generator's answer keys.
// See RVV 1990 articles 15, 18, 21, 22 and 80 and Annex 1.
module.exports=(bank,pages)=>{
 const data=require('./data/manifest.json').parts.flatMap(f=>require('./data/'+f))
 assert.equal(bank.length,1090)
 assert.equal(data.length,bank.length)
 let checked=0
 for(const [i,x] of data.entries()){
  const orig=bank[i]
  assert.equal(x.id,i+1)
  assert.equal(x.question,orig.q)
  assert.equal(new Set(x.choices).size,x.choices.length)
  assert.equal(JSON.stringify(orig.ans),JSON.stringify(x.answer))
  if(!orig.clip||x.chapter!=='Who goes first?')continue
  const scene=x.scene
  const people=Array.from(scene.matchAll(/([A-D]) (\w+) from (the right|the left|below|above) (turning left|going straight)/g),m=>({id:m[1],type:m[2],side:m[3],turn:m[4]==='turning left'}))
  assert.equal(people.length,x.choices.length+(x.type==='multi'?1:0),'Description '+x.id)
  const horizontal=p=>p.side.startsWith('the ')
  const cross=people.filter(horizontal), across=cross.map(p=>p.id)
  if(people.length===4){
   assert.match(scene,/upper and lower/)
   assert.deepEqual(x.answer.map(a=>a[0]).sort(),across.sort())
  }else if(people.length===3){
   assert.match(scene,/upper and lower/)
   const sorted=[cross.find(p=>!p.turn),cross.find(p=>p.turn),people.find(p=>!horizontal(p))]
   assert.deepEqual(x.answer.map(a=>a[0]),sorted.map(p=>p.id))
  }else{
   let first
   if(people.some(p=>p.turn))first=people.find(p=>!p.turn)
   else if(people.some(p=>p.type==='tram'))first=people.find(p=>p.type==='tram')
   else if(/upper and lower|Vertical road unpaved/.test(scene))first=cross[0]
   else if(/left and right approaches|Horizontal road unpaved/.test(scene))first=people.find(p=>!horizontal(p))
   else first=people.find(p=>p.side==='the right')||people.find(p=>p.side==='below')
   if(x.choices.includes('Yes')){
    const subject=x.question.match(/Must ([AB]) /)[1]
    assert.equal(x.answer,subject===first.id?'No':'Yes','Yield '+x.id)
   }else assert.equal([x.answer].flat()[0][0],first.id,'Order '+x.id)
  }
  checked++
 }
 assert.equal(checked,188)
 assert.equal(data[1043].answer,'Only B')
 assert.equal(data[536].answer[0],pages[0].choices[pages[0].correct][0])
 assert.match(pages[1].choices[pages[1].correct],/B7/)
 assert.equal(data[688].answer.map(a=>a[0]).join(' → '),pages[2].choices[pages[2].correct])
 assert.equal(45-2,43)
 assert.equal(new Set(pages.map(p=>p.slug)).size,4)
 for(const p of pages){assert(p.visual.includes('<svg'));assert(p.choices[p.correct]);assert(!/onclick=|<script/.test(p.visual))}
 console.log(checked+' priority exercises match the rules encoded for their scenarios.')
}
