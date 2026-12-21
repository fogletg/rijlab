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
// Saving and reporting are separate, including after exam submission.
$('bookmark').focus=()=>{}
$('time').classList={toggle(){}}
start([bank[58]],'Practice')
assert(root.innerHTML.includes('Save for later'))
toggleBookmark()
assert(db.flags[58])
assert(root.innerHTML.includes('Saved questions'))
s.answers[58]=current().ans
check()
assert(root.innerHTML.includes('Report wrong answer'))
assert(root.innerHTML.includes('openReport(58,true)'))
assert.equal(root.innerHTML.split('id="reportQuestion"').length,2)
assert(!root.innerHTML.includes('issues/new'))
toggleBookmark()
assert(!db.flags[58])
start(bank.slice(0,52),'Exam',true)
assert(root.innerHTML.includes('Mark for review'))
toggleBookmark()
assert(s.flags[0]&&!db.flags[0])
assert(root.innerHTML.includes('Report a mistake'))
finish(false)
assert(db.flags[0])
jump(0)
toggleBookmark()
overview()
assert(!root.innerHTML.includes('Question 1, saved'))
assert(!db.flags[0])
db=empty()
s=null
reviewing=false
last=null
render=()=>{};result=()=>{}
function roundtrip(){
 const pack={format:'rijlab-progress-v2',progress:db}
 const restored=checkedBackup(JSON.stringify(pack))
 assert.equal(restored.history.length,db.history.length)
 assert.deepEqual(restored.runs,db.runs)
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
 delete db.runs.chapter;chapterTest(i,'quick')
 assert.equal(s.ids.length,10)
 assert.equal(new Set(s.ids).size,10)
 assert(s.ids.every(id=>bank[id].chapter===name))
 roundtrip()
 delete db.runs.chapter;chapterTest(i,'mastery')
 assert.equal(s.ids.length,chapterStats(i).all.length)
 assert.equal(new Set(s.ids).size,s.ids.length)
 assert(s.ids.every(id=>bank[id].chapter===name))
 assert.deepEqual(s.chapterTest.pending,s.ids)
 roundtrip()
}
db=empty()
chapterTest(names.indexOf('Using the road'),'mastery')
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
assert(root.innerHTML.includes('Round 1 complete'))
db=roundtrip()
leave()
assert(root.innerHTML.includes('Resume test'))
resume('chapter')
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
db=roundtrip();resume('chapter')
submit(retryOrder[1])
check()
advance()
assert.equal(last.score,ids.length)
assert.equal(last.mastery.attempts,ids.length+3)
assert.equal(last.mastery.rounds,3)
assert.equal(db.lastChapter,chapterIndex+1)
assert.equal(chapterStats(chapterIndex).wrong.length,0)
assert.deepEqual(db.runs,{})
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
console.log('Passed all 8 chapter pools, mastery retry rounds, answer attempts, resume and targeted mistakes')

db=empty()
dailyBegin(20800)
jump(1)
const legacy={seen:{},history:[],flags:{},run:s}
assert.deepEqual(checkedBackup(JSON.stringify({format:'rijlab-progress-v1',progress:legacy})).runs.daily,s)
db=migrateProgress(legacy)
home()
assert(!root.innerHTML.includes('Resume mock exam'))
warm(45)
jump(1)
db=roundtrip()
minutes=30
resume('exam')
assert.equal(minutes,45)
assert.equal(s.i,1)
exam()
jump(7)
s.flags[s.ids[7]]=true
persist()
const deadline=s.end
chapterTest(1,'quick')
jump(4)
begin(0,10)
assert.equal(new Set(s.ids).size,10)
jump(3)
unitPractice(0)
db=roundtrip()
home()
for(const label of ['Resume mock exam','Resume guided learning','Resume quick practice','Resume Daily five','Resume lesson practice'])assert(root.innerHTML.includes(label))
for(const [slot,i] of [['chapter',4],['quick',3],['daily',1],['exam',7]]){
 resume(slot)
 assert.equal(s.i,i)
 assert.equal(runSlot(s),slot)
}
assert.equal(s.end,deadline)
assert(s.flags[s.ids[7]])
assert.throws(()=>checkedBackup(JSON.stringify({format:'rijlab-progress-v2',progress:{...db,runs:{exam:db.runs.daily}}})))
chapterTest(2,'mastery')
assert(dialog.innerHTML.includes('Replace '))
assert.equal(db.runs.chapter.chapterTest.chapter,1)
pendingStart()
assert.equal(db.runs.chapter.chapterTest.chapter,2)
assert.equal(db.runs.exam.end,deadline)
db.runs.exam.end=1
resume('exam')
assert(last.expired)
assert.equal(last.max,50)
assert(!db.runs.exam)
assert.deepEqual(Object.keys(db.runs).sort(),['chapter','daily','lesson','quick'])
console.log('Passed independent resume, legacy migration, backup validation, warm-up, replacement and exam expiry')
db=empty()
assert.equal(nextStep().action,'guidedLesson(61)')
assert(root.innerHTML.includes('More ways to practise'))
assert.equal(planStats().next.index,61)
assert.deepEqual(names,['Driving laws and responsibilities','Know your vehicle','Using the road','Who goes first?','Special roads and manoeuvres','Driving safely and emergencies','Signs, signals and road markings','Recognising risks and responsible driving'])
assert.equal(orderedUnits.length,courseUnits.length)
assert.equal(new Set(orderedUnits).size,courseUnits.length)
assert.equal(new Set(orderedUnits.flatMap(u=>u.ids)).size,bank.length)
for(const [i,t] of oldTopics.entries()){
 const pool=bank.filter(q=>q.cat===t&&q.id<oldBankSize),ids=pool.map(q=>q.id)
 db=empty()
 start(pool,t+' · Full chapter test',false,false,{chapter:i,mode:'mastery',round:1,pending:ids,attempts:{}})
 s.i=2
 db.units={0:true};db.studied={[i]:true};db.checkpoints={[i]:true};db.flags={11:true}
 db.lastUnit=oldGroups[i].at(-1).index
 delete db.routeVersion
 const original=JSON.stringify(db)
 db=checkedBackup(JSON.stringify({format:'rijlab-progress-v2',progress:db}))
 assert.deepEqual(db,migrateProgress(JSON.parse(original)))
 assert.equal(db.lastChapter,oldGroups[i].at(-1).chapterIndex)
 assert.deepEqual(db.checkpoints,{})
 assert(db.previousRoute.checkpoints[i]&&db.flags[11]&&db.units[0])
 db=roundtrip()
 resume('chapter')
 assert.equal(s.i,2)
 assert.equal(s.chapterTest.legacyTopic,i)
 assert.deepEqual(s.ids,ids)
 assert.equal(upgradeRoute(db).runs.chapter.chapterTest.legacyTopic,i)
}
db=empty()
for(const [chapterNo,units] of courseByChapter.entries()){
 for(const u of units){
  assert.equal(nextStep().action,'guidedLesson('+u.index+')')
  guidedLesson(u.index)
  db=roundtrip()
  assert.equal(nextStep().label,'Continue lesson')
  unitPractice(u.index)
  const first=s.ids[0]
  db=roundtrip()
  assert.equal(nextStep().slot,'lesson')
  resume('lesson')
  for(const id of s.ids)submit(id,!u.index&&id===first)
  finish(false)
  if(!u.index){
   db=roundtrip()
   assert.equal(nextStep().action,'retryLesson(0)')
   assert(!db.units[0])
   retryLesson(0)
   assert.deepEqual(s.ids,[first])
   submit(first)
   finish(false)
  }
  assert(db.units[u.index])
 }
 assert(db.studied[chapterNo])
 assert.equal(practiceRow().lessons,orderedUnits.indexOf(units.at(-1))+1)
 if(chapterStats(chapterNo).correct<chapterStats(chapterNo).all.length){
  assert.equal(nextStep().label,'Start chapter check')
  assert.equal(nextStep().action,"chapterTest("+chapterNo+",'mastery')")
  chapterTest(chapterNo,'mastery')
  for(const id of s.ids)submit(id)
  finish(false)
  db=roundtrip()
  assert(db.checkpoints[chapterNo])
 }
}
assert.equal(nextStep().action,'setupExam()')
console.log('Passed guided reading, pause, backup, retry and progression through all lessons and chapters')
`,scope,{timeout:15000})
require('./test-planner.cjs')
require('./test-calculations.cjs')

