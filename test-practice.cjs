// Run from the repository root after building the site with Node 24.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('site/index.html','utf8')
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n')
const elem={close(){},insertAdjacentHTML(_,s){this.innerHTML+=s}}
const scope={assert,TextEncoder,location:{origin:'https://freedrivingtheory.nl',hash:''},setInterval(){},document:{getElementById(){return elem}},window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},console}
vm.runInNewContext(source+`
assert(root.innerHTML.includes('Daily five'))
assert(root.innerHTML.includes('Study guides'))
assert(root.innerHTML.includes('Beta'))
assert(dailyPool.length>100)
for(let d=20700;d<21065;d++){
 const set=dailySet(d)
 assert.equal(new Set(set.map(q=>q.cat)).size,5)
 assert(set.every(q=>q.opts&&q.opts.length))
 assert(dailyPrompt(d).includes(dailyLink(d)))
}
const calendar=calendarData(new Date(2026,11,31,20,0),'09:00')
assert(calendar.includes('DTSTART:20270101T090000'))
assert.equal(calendar.match(/BEGIN:VEVENT/g).length,30)
assert.equal(calendar.match(/DURATION:PT15M/g).length,30)
assert(calendar.split('\\r\\n').every(l=>new TextEncoder().encode(l).length<=75))
render=()=>{};result=()=>{}
function roundtrip(){
 const pack={format:'rijlab-progress-v1',progress:db}
 const restored=checkedBackup(JSON.stringify(pack))
 assert.equal(restored.history.length,db.history.length)
 assert.deepEqual(restored.run,db.run)
 return restored
}
dailyBegin(20800)
assert.equal(s.ids.length,5)
s.answers[s.ids[0]]=current().ans
s.i=1;persist();roundtrip()
assert.throws(()=>checkedBackup(JSON.stringify({format:'rijlab-progress-v1',progress:{...db,run:{...s,title:'<img>'}}})))
db=empty()
for(let n=0;n<100;n++){
 warm(30)
 assert.equal(s.ids.length,2)
 const warmIds=s.ids
 exam()
 assert.equal(s.ids.length,52)
 assert.equal(new Set(s.ids).size,52)
 assert.equal(new Set(s.trial).size,2)
 assert(!s.ids.some(id=>warmIds.includes(id)))
 assert.equal(new Set(s.ids.map(id=>bank[id].cat)).size,13)
 const target=n%2?44:43
 for(const id of s.trial.concat(s.ids.filter(id=>!s.trial.includes(id)).slice(0,target)))s.answers[id]=bank[id].ans
 persist();roundtrip();finish(false)
 assert.equal(last.score,target)
 assert.equal(last.max,50)
}
assert.equal(roundtrip().history.length,100)
console.log('Passed 365 daily sets, 30 calendar events, backup round trips and 100 scored exams')
`,scope,{timeout:15000})

