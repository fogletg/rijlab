// Run from the repository root after building the site with Node 24.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('site/index.html','utf8')
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n')
const elements={}
const getElementById=id=>elements[id]??={close(){},showModal(){},insertAdjacentHTML(_,s){this.innerHTML+=s}}
const scope={assert,TextEncoder,location:{origin:'https://freedrivingtheory.nl',hash:''},setInterval(){},document:{getElementById,querySelector(){}},window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}},console}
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
// Saving a question stays separate from opening its public report link.
$('bookmark').focus=()=>{}
$('time').classList={toggle(){}}
start([bank[58]],'Practice')
assert(root.innerHTML.includes('Save for later'))
toggleBookmark()
assert(db.flags[58])
assert(root.innerHTML.includes('Saved questions'))
s.answers[58]=current().ans
check()
assert(root.innerHTML.includes('Report a mistake in question #59'))
assert(root.innerHTML.includes('question%20%2359'))
assert(root.innerHTML.includes('Reports are public'))
toggleBookmark()
assert(!db.flags[58])
start(bank.slice(0,52),'Exam',true)
assert(root.innerHTML.includes('Mark for review'))
toggleBookmark()
assert(s.flags[0]&&!db.flags[0])
assert(!root.innerHTML.includes('Report a mistake'))
finish(false)
assert(db.flags[0])
jump(0)
toggleBookmark()
overview()
assert(!dialog.innerHTML.includes('Question 1, saved'))
assert(!db.flags[0])
db=empty()
s=null
reviewing=false
last=null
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
db=empty()
for (const [i,name] of names.entries()){
 db.run=null;chapterTest(i,'quick')
 assert.equal(s.ids.length,10)
 assert.equal(new Set(s.ids).size,10)
 assert(s.ids.every(id=>bank[id].cat===name))
 roundtrip()
 db.run=null;chapterTest(i,'mastery')
 assert.equal(s.ids.length,chapterStats(i).all.length)
 assert.equal(new Set(s.ids).size,s.ids.length)
 assert(s.ids.every(id=>bank[id].cat===name))
 assert.deepEqual(s.chapterTest.pending,s.ids)
 roundtrip()
}
db=empty()
chapterTest(names.indexOf('Road use'),'mastery')
const ids=s.ids.slice()
const wrongIds=ids.filter(id=>bank[id].type==='choice').slice(0,2)
assert.equal(wrongIds.length,2)
function submit(id,wrong=false){
 jump(s.ids.indexOf(id))
 const q=current()
 s.answers[id]=wrong?q.opts.find(x=>x!==q.ans):q.type==='number'?String(q.ans):q.ans
 check()
}
const chapterIndex=s.chapterTest.chapter
ids.forEach(id=>submit(id,wrongIds.includes(id)))
assert.equal(masteryCount(s),ids.length-2)
assert.equal(chapterAttempts(s.chapterTest),ids.length)
assert.equal(chapterStats(chapterIndex).wrong.length,2)
advance()
assert(dialog.innerHTML.includes('Round 1 complete'))
db=roundtrip()
leave()
assert(root.innerHTML.includes('Resume test'))
resume()
masteryNext()
assert.equal(s.chapterTest.round,2)
assert.deepEqual([...activeIds()].sort(),[...wrongIds].sort())
assert.equal(s.i,ids.indexOf(activeIds()[0]))
const retryOrder=activeIds().slice()
submit(retryOrder[0])
submit(retryOrder[1],true)
advance();masteryNext()
assert.deepEqual(activeIds(),[retryOrder[1]])
assert.equal(s.chapterTest.round,3)
db=roundtrip();resume()
submit(retryOrder[1])
check()
advance()
assert.equal(last.score,ids.length)
assert.equal(last.mastery.attempts,ids.length+3)
assert.equal(last.mastery.rounds,3)
assert.equal(chapterStats(chapterIndex).wrong.length,0)
assert.equal(db.run,null)
assert.deepEqual(roundtrip().history[0].mastery,last.mastery)

db.seen[wrongIds[0]]={last:false,count:3}
db.seen[wrongIds[1]]={last:true,count:3}
chapterTest(chapterIndex,'weak')
assert.deepEqual(s.ids,[wrongIds[0]])
submit(wrongIds[0])
advance()
assert.equal(chapterStats(chapterIndex).wrong.length,0)
assert.equal(last.score,1)
assert.equal(roundtrip().lastChapter,chapterIndex)
console.log('Passed all 13 chapter pools, mastery retry rounds, answer attempts, resume and targeted mistakes')
`,scope,{timeout:15000})

