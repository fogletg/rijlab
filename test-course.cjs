const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=path=>fs.readFileSync('site/'+path,'utf8')
const html=read('index.html')
for(const slug of ['', 'about-us/','english-driving-theory/','dutch-priority-rules/','dutch-theory-mock-exam/','dutch-road-signs/']){
 const page=read(slug+'index.html')
 assert.match(page,/<title>[^<]*Free Driving Theory/)
 assert(!page.match(/thesmartsafari|contact@freedrivingtheory|>Rijlab|\{\{diagram\}\}/i),slug)
 assert(page.includes('/about-us/'))
}
assert(read('sitemap.xml').includes('/about-us/'))
assert(read('Caddyfile').includes('/about-us/'))
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n')
const nodes={}
const getElementById=id=>nodes[id]??={innerHTML:'',close(){},showModal(){},insertAdjacentHTML(_,s){this.innerHTML+=s}}
const scope={assert,TextEncoder,location:{origin:'https://freedrivingtheory.nl',hash:''},setInterval(){},document:{getElementById},window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},console}
vm.runInNewContext(source+`
assert.equal(courseUnits.length,66)
assert.equal(courseByChapter.length,13)
assert.equal(chapterTrips.length,13)
for(const [i,t] of chapterTrips.entries()){
 chapter(i)
 assert(root.innerHTML.includes(esc(t.scene)))
 assert.equal(t.steps.length,3)
 for(const step of t.steps){
  assert.equal(courseUnits[step.unit].chapterIndex,i)
  assert(step.why.length>75&&root.innerHTML.includes(esc(step.why)))
  assert(root.innerHTML.includes(esc(step.ask)))
 }
}
const covered=new Set()
for(const u of courseUnits){
 assert(u.ids.length>=3)
 for(const field of ['title','terms','rule','change','ask','answer'])assert(u[field]?.length>5,field)
 assert.equal(u.situation.length,4)
 assert(u.situation.every(Boolean))
 chapter(u.chapterIndex,u.index)
 for(const line of u.situation)assert(root.innerHTML.includes(esc(line)))
 if(u.chapterIndex===0)assert(signReference(u).includes('<svg'))
 for(let start=0;start<u.ids.length;start+=5){
  casePage(u.index,start)
  const group=$('case'+u.index).innerHTML
  for(const id of u.ids.slice(start,start+5))assert(group.includes(esc(bank[id].why)),id)
 }
 assert(root.innerHTML.includes(esc(u.title)))
 for(const [j,id] of u.ids.entries()){
  assert(!covered.has(id));covered.add(id)
  assert.equal(bank[id].cat,names[u.chapterIndex],id)
  assert.equal(courseByQuestion[id],u)
  loadCase(u.index,j)
  const out=$('case'+u.index).innerHTML
  assert(out.includes(esc(bank[id].why))&&!out.includes('undefined'),id)
  const beforeAnswer=out.split('<details>')[0]
  assert.equal(beforeAnswer.split('<div').length,beforeAnswer.split('</div>').length,'Artwork must close before answer '+id)
  focusRule(id);assert(dialog.innerHTML.includes(esc(u.rule)))
 }
 delete db.runs.lesson;unitPractice(u.index)
 assert(s.ids.length&&s.ids.every(id=>u.ids.includes(id)))
 assert(courseReturn().includes(esc(u.title)))
 finishUnit(u.index)
 assert(db.units[u.index])
}
assert.equal(covered.size,bank.length)
assert.equal(Object.keys(db.studied).length,13)
const copy=checkedBackup(JSON.stringify({format:'rijlab-progress-v1',progress:db}))
assert.equal(Object.keys(copy.units).length,66)
assert.equal(copy.lastUnit,db.lastUnit)
$('lessonSearch').value='#537';lookupUnits()
assert($('lessonHits').innerHTML.includes('studyExample(536)'))
studyExample(536)
assert($('case'+courseByQuestion[536].index).innerHTML.includes('#537 ·'))
topicsView()
assert(root.innerHTML.includes('>Find a lesson</label>'))
assert(root.innerHTML.includes('Try fog, priority or #537'))
for(const term of ['voorrang','kogeldruk','haaientanden']){
 $('lessonSearch').value=term;lookupUnits()
 assert($('lessonHits').innerHTML.includes('No matching lesson'),term)
}
for(const term of ['fog','priority']){
 $('lessonSearch').value=term;lookupUnits()
 assert($('lessonHits').innerHTML.includes('chapter('),term)
}
$('lessonSearch').value=' Nose Weight ';lookupUnits()
assert($('lessonHits').innerHTML.includes('trailer stability'))
console.log('Verified six site pages, 66 lesson checks and '+covered.size+' worked examples with practice, topic lookup and restore.')
`,scope,{timeout:15000})
