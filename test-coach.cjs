const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('site/index.html','utf8')
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n')
const nodes={}
const getElementById=id=>nodes[id]??={classList:{toggle(){}},innerHTML:'',close(){},showModal(){},insertAdjacentHTML(_,s){this.innerHTML+=s}}
const scope={assert,TextEncoder,location:{origin:'https://freedrivingtheory.nl',hash:''},setInterval(){},document:{getElementById,querySelector(){}},window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},console}
vm.runInNewContext(source+`
chapter(3)
assert(root.innerHTML.includes('Interactive junction'))
for(const side of [true,false])for(const rider of [true,false]){
 const winners=side?'BBABABBA':'ABABABBA'
 for(let i=0;i<8;i++){
  const m=crossingModel(i,side,rider)
  assert.equal(m.first,winners[i])
  assert(labRoad(m).includes('<svg'))
 }
}
for(const u of courseUnits){
 db.seen[u.ids[0]]={count:2,last:false,misses:2}
 coachPractice(u.index)
 assert(s.ids.length>=3&&s.ids.length<=5&&s.ids.every(id=>u.ids.includes(id)))
 assert.equal(s.ids.at(-1),u.ids[0])
 db=empty()
}
const q=bank[0],u=courseByQuestion[0]
function mistake(){
 start([q],'Test')
 s.answers[q.id]=q.opts.find(x=>x!==q.ans)
 check()
 check()
}
mistake()
assert(!trouble(u))
finish(false)
mistake()
assert(root.innerHTML.includes('Personal practice'))
assert.equal(trouble(u).count,2)
assert(!root.innerHTML.includes('coachPractice('))
finish(false)
assert(root.innerHTML.includes('coachPractice('))
let copy=checkedBackup(JSON.stringify({format:'rijlab-progress-v1',progress:db}))
assert.equal(copy.seen[0].misses,2)
coachPractice(u.index)
assert.equal(s.ids.at(-1),q.id)
assert.equal(new Set(s.ids).size,5)
assert(s.ids.every(id=>u.ids.includes(id)))
jump(4)
s.answers[q.id]=q.ans
check()
assert(!trouble(u))
finish(false)
start([q],'Test',true)
s.trial=[]
record(q)
assert.equal(db.seen[0].misses,0)
s.answers[0]=q.opts.find(x=>x!==q.ans)
s.trial=[0]
record(q)
assert.equal(db.seen[0].misses,0)
s.trial=[]
db.seen[0].misses=2
render()
assert(!root.innerHTML.includes('Personal practice'))
assert(!coachSummary())
finish(false)
assert(root.innerHTML.includes('Personal practice'))
console.log('Passed junction permutations, feedback, restore, related set, recovery and exam isolation')
`,scope)
