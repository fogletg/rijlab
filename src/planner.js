// Daily totals use the same local calendar as Daily five. Earlier scores have no timing data.
const planToday=()=>dayKey(new Date())
const planDate=d=>new Date(d*86400000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
const planDays=n=>fmt(n)+(n===1?' day':' days')
function planTime(ms){
 if(!ms)return '0 min'
 if(ms<60000)return '<1 min'
 const minutes=Math.ceil(ms/60000),hours=Math.floor(minutes/60),rest=minutes%60
 return hours?fmt(hours)+' h'+(rest?' '+rest+' min':''):minutes+' min'
}
function validatePlan(plan,check,object,integer){
 check(object(plan)&&object(plan.days)&&Object.keys(plan.days).length<=5000)
 const goal=g=>integer(g,200)&&g>0
 check(plan.goal===undefined||goal(plan.goal))
 const clean={days:{}}
 if(plan.lessonGoal!=null){
  check(integer(plan.lessonGoal,5)&&plan.lessonGoal>0)
  clean.lessonGoal=plan.lessonGoal
 }
 if(plan.goal)clean.goal=plan.goal
 for(const [d,row] of Object.entries(plan.days)){
  check(String(+d)===d&&integer(+d,1000000)&&object(row))
  const {n,correct,ms,target,gain}=row
  check(integer(n,1e6)&&integer(correct,n)&&integer(ms,172800000)&&integer(Math.abs(gain),n)&&Number.isSafeInteger(gain))
  check(target===0||goal(target))
  const {reading=0,lessons=0}=row
  check(integer(reading,172800000)&&integer(lessons,courseUnits.length))
  clean.days[d]={n,correct,ms,target,gain,reading,lessons}
 }
 return clean
}
function practiceRow(day=planToday()){
 const plan=db.plan??={days:{}}
 return plan.days[day]??={n:0,correct:0,ms:0,reading:0,lessons:0,target:plan.goal||0,gain:0}
}
function logPractice(correct,wasCorrect){
 const row=practiceRow()
 row.n++
 row.correct+=Number(correct)
 // A repeat of a known answer earns daily credit but cannot advance coverage twice.
 row.gain+=Number(correct)-Number(wasCorrect)
}

// Only one clock can run. Chapter pages include walkthroughs and examples.
// Lesson quizzes use the practice clock. Exam and warm-up time stay separate.
let studyMode=null,practiceSince=null
function setStudyMode(mode){
 stopPracticeClock()
 studyMode=mode
 startPracticeClock()
}
function stopPracticeClock(now=Date.now()){
 if(practiceSince===null)return
 const from=practiceSince,to=Math.min(now,from+120000)
 practiceSince=null
 if(to<=from)return
 const midnight=new Date(from)
 midnight.setHours(24,0,0,0)
 practiceRow(dayKey(new Date(from)))[studyMode]+=Math.min(to,+midnight)-from
 if(to>+midnight)practiceRow(dayKey(midnight))[studyMode]+=to-midnight.getTime()
 save()
}
function startPracticeClock(){
 stopPracticeClock()
 if(studyMode&&!document.hidden)practiceSince=Date.now()
}
function installPracticeClock(){
 if(!document.addEventListener)return
 document.addEventListener('visibilitychange',()=>startPracticeClock())
 window.addEventListener('pagehide',()=>stopPracticeClock())
 window.addEventListener('pageshow',()=>startPracticeClock())
 for(const evt of ['pointerdown','keydown','scroll']){
  document.addEventListener(evt,()=>{
   if(practiceSince!==null&&Date.now()-practiceSince>15000)startPracticeClock()
  },{passive:true})
 }
}

function planStats(today=planToday()){
 const days=db.plan?.days||{},dates=Object.keys(days).map(Number).filter(d=>d<=today).sort((a,b)=>b-a)
 const goal=db.plan?.goal||5,answered=days[today]?.n||0
 const unseen=total-done(),wrong=missed().length,left=unseen+wrong
 const recent=dates.filter(d=>d>today-28)
 const sum=(keys,field)=>keys.reduce((a,d)=>a+(days[d][field]||0),0)
 const n=sum(recent,'n'),correct=sum(recent,'correct'),ms=sum(recent,'ms')
 const measured=n>=10&&ms>0,accuracy=n>=10&&correct>0?correct/n:null
 const perQuestion=measured?ms/n:180000
 const attempts=accuracy?Math.ceil(left*n/correct):left
 const pending=orderedUnits.filter(u=>!db.units?.[u.index])
 const next=pending.find(u=>u.index===db.lastUnit&&u.chapterIndex===(db.lastChapter??u.chapterIndex))||pending.find(u=>u.chapterIndex===db.lastChapter)||pending[0]
 const read=sum(recent,'lessons'),reading=sum(recent,'reading')
 const timedLessons=read>=3&&reading>0
 const perLesson=timedLessons?reading/read:600000
 const lessonGoal=db.plan?.lessonGoal||1,lessonsToday=days[today]?.lessons||0
 const span=dates.length?Math.min(14,today-dates.at(-1)+1):0
 const gain=sum(dates.filter(d=>d>today-span),'gain')
 const exams=db.history.filter(h=>h.exam&&h.max===50).slice(0,2)
 const passes=exams[0]?.score>=44?(exams[1]?.score>=44?2:1):0
 return {today,goal,answered,unseen,wrong,left,n,measured,accuracy,perQuestion,attempts,span,gain,passes,exams,
  next,unread:pending.length,lessonGoal,lessonsToday,timedLessons,perLesson,readTime:sum(dates,'reading'),
  days,dates,invested:sum(dates,'ms'),count:sum(dates,'n')}
}
// Today is usable only up to the remaining target. Surplus work never reduces tomorrow's goal.
function planForecast(stats,goal){
 const {today,answered,attempts,perQuestion}=stats
 const available=Math.max(0,goal-answered)
 const {unread,lessonGoal,lessonsToday,perLesson,passes}=stats
 const due=Math.min(unread,Math.max(0,lessonGoal-lessonsToday))
 const questionOffset=Math.ceil(Math.max(0,attempts-available)/goal)
 const lessonOffset=Math.ceil((unread-due)/lessonGoal)
 const offset=Math.max(questionOffset,lessonOffset)
 const studyDays=offset+Number(due>0||available>0&&attempts>0)
 const quiz=perQuestion*attempts,course=unread*perLesson,mocks=2-passes
 const time=quiz+course
 return {available,due,studyDays,quiz,course,time,date:today+offset,lessonDate:today+lessonOffset,
  daily:perQuestion*Math.min(goal,attempts)+perLesson*Math.min(lessonGoal,unread),
  todayTime:perQuestion*Math.min(available,attempts)+perLesson*due,
  totalTime:time+mocks*1800000,target:today+offset+Math.max(0,mocks-(time?0:1))}
}
function planCard(){
 const stats=planStats(),{goal,answered}=stats
 const f=planForecast(stats,goal)
 const title=db.plan?.goal?'Your plan · '+fmt(answered)+' / '+goal+' questions today':'How long will it take?'
 const copy=!f.time?'Lessons and practice complete. Check your mock exam results.':
  db.plan?.goal?planTime(f.todayTime)+' left today · Study finish around '+planDate(f.date):
  'Plan time for reading, practice and mock exams. Try '+goal+' questions and one lesson a day.'
 return `<section class="planTeaser"><span class="planIcon">${icon('clock',24)}</span><div><h3>${title}</h3><small>${copy}</small></div>
 ${button(db.plan?.goal?'View my plan':'Plan my study','learningPlan()','outline')}</section>`
}
function learningPlan(){
 nav('progress',{page:'plan',path:'plan',title:'Your learning plan'})
 const stats=planStats()
 root.innerHTML=`<div class="intro"><h1>Your learning plan</h1>${button('Progress','progress()','text','stats')}</div>
 <div class="planner">
 <section class="card planMain">
  <div class="planChoices">
   <label for="planGoal">Questions per day</label>
   <div class="goalInputs">${[5,10,20,30].map(g=>button(g,'setPlanGoal('+g+')','goalPick','','data-goal="'+g+'" aria-pressed="'+(stats.goal===g)+'"')).join('')}
   <input id="planGoal" type="number" min="1" max="200" step="1" value="${[5,10,20,30].includes(stats.goal)?'':stats.goal}" placeholder="Other" inputmode="numeric" oninput="setPlanGoal()" aria-describedby="planSave"></div>
   <div class="lessonGoal"><label for="lessonGoal">Lessons per day</label>
   <select id="lessonGoal" onchange="setLessonGoal(+this.value)">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===stats.lessonGoal?'selected':''}>${n}</option>`).join('')}</select></div>
   <small id="planSave" role="status">${planSaveMessage()}</small>
   <div id="planToday"></div>
  </div>
  <div class="planOutlook" id="planOutlook" aria-live="polite"></div>
 </section>
 <div class="planSplit">
 <section class="card"><h2>Compare daily goals</h2><div id="planCompare"></div></section>
 <section class="card"><h2>Check exam readiness</h2><div id="planExams"></div></section>
 </div>
 ${planHistory(stats)}
 </div>`
 drawPlan(stats)
}
function planSaveMessage(){
 if(!storageOK)return 'Storage unavailable. This plan lasts until reload.'
 return db.plan?.goal?'Saved in this browser. Change your goal any time.':'Choose 1 to 200 questions. Changes save automatically.'
}
function setLessonGoal(goal){
 if(!Number.isInteger(goal)||goal<1||goal>5)return
 practiceRow()
 db.plan.lessonGoal=goal
 setPlanGoal(db.plan.goal||5)
}
function setPlanGoal(preset){
 const input=$('planGoal')
 if(preset)input.value=[5,10,20,30].includes(preset)?'':preset
 if(!preset&&(!input.validity.valid||!input.value)){
  $('planSave').textContent='Enter a whole number from 1 to 200. The previous goal still applies.'
  return
 }
 const row=practiceRow()
 row.target=db.plan.goal=preset||input.valueAsNumber
 save()
 $('planSave').textContent=planSaveMessage()
 drawPlan(planStats())
}
function drawPlan(stats){
 const {goal,answered,unseen,wrong,left,attempts,n,measured,accuracy,today,span,gain}=stats
 const forecast=planForecast(stats,goal)
 for(const el of document.querySelectorAll('[data-goal]'))el.setAttribute('aria-pressed',String(+el.dataset.goal===goal))
 const remaining=Math.min(forecast.available,left)
 const {next,unread,lessonGoal,lessonsToday,timedLessons,perLesson}=stats
 const resumePlan=db.runs.plan
 const action=resumePlan?'Resume my set':!left?'Try a mock exam':remaining?'Practise '+remaining+' now':'Practise extra'
 const lessonAction=next?button(forecast.due?'Read next lesson':'Read ahead','guidedLesson('+next.index+')','outline','book'):''
 $('planToday').innerHTML=`<div class="bar"><b>Today</b><span>${planTime(forecast.todayTime)} left</span></div>
 <div class="planTasks">
 <div><span>${next?lessonsToday+' / '+lessonGoal+' lessons':'All lessons read'}</span>${track(Math.min(lessonGoal,lessonsToday),lessonGoal)}
 ${next?`<small>Chapter ${next.chapterIndex+1} · ${esc(next.title)}</small>`:''}</div>
 <div><span>${left?answered+' / '+goal+' questions':'Practice complete'}</span>${track(left?Math.min(answered,goal):goal,goal)}
 <small>${!left?'Ready to check your scores.':remaining?remaining+' left. Mistakes come first.':'Question goal reached. Well done!'}</small></div>
 ${lessonAction}${button(action,'beginPlan()','primary','play')}</div>`
 const pace=!left?'':span>=3&&gain>0?
  'At your actual question pace over '+planDays(span)+', including breaks, and your planned reading pace, you could finish studying around '+planDate(Math.max(forecast.lessonDate,today+Math.ceil(left*span/gain)))+'.':
  span>=3?'Try missed questions and new ones to move forward.':
  'After three days you can compare this goal with your actual question pace.'
 $('planOutlook').innerHTML=`<div class="cap">${forecast.time?accuracy?'Estimated study finish':'Earliest study finish':'Study complete'}</div>
 <h2>${forecast.time?planDate(forecast.date):'All caught up'}</h2>
 <div>${forecast.time?planDays(forecast.studyDays)+' of study · '+unread+' lessons · '+fmt(attempts)+' answers left':'All lessons read and latest answers correct.'}</div>
 <div class="planMetrics"><div><b>${planTime(forecast.daily)}</b><span>Full study day</span></div><div><b>${planTime(forecast.totalTime)}</b><span>Left including mocks</span></div></div>
 <div class="planBreakdown"><div>Chapter lessons <b>${planTime(forecast.course)}</b></div><div>Questions and feedback <b>${planTime(forecast.quiz)}</b></div><div>Mock exams <b>${planTime((2-stats.passes)*1800000)}</b></div></div>
 <div class="paceNote">${pace}</div>`
 const choices=[...new Set([5,10,20,30,goal])].sort((a,b)=>a-b)
 $('planCompare').innerHTML=`<p>${unread?'At '+lessonGoal+(lessonGoal===1?' lesson':' lessons')+' a day, you could finish reading on <b>'+planDate(forecast.lessonDate)+'</b>. Study ends when both lessons and questions are done.':'You have read every lesson. The times below cover your remaining questions.'}</p><div class="planTable"><table><thead><tr><th>Questions</th><th>Time</th><th>Days</th><th>Finish</th></tr></thead><tbody>${choices.map(g=>{
  const f=planForecast(stats,g)
  return `<tr class="${goal===g?'picked':''}"><td>${button(g,'setPlanGoal('+g+')','text','','aria-label="Choose '+g+' a day" aria-pressed="'+(g===goal)+'"')}</td><td>${planTime(f.daily)}</td><td>${fmt(f.studyDays)}</td><td>${f.time?planDate(f.date):'Done'}</td></tr>`
 }).join('')}</tbody></table></div>
 <small>${fmt(unseen)} unseen · ${fmt(wrong)} to retry · ${fmt(attempts-left)} estimated extra attempts</small>
 <p>${timedLessons?'You average '+planTime(perLesson)+' per lesson over the last 28 days.':'Allow 10 minutes per lesson for reading, examples and chapter activities. After three lessons, we use your recorded pace.'}</p>
 <p>${measured?'Time follows your average over '+fmt(n)+' answers in the last 28 days.':'Allow 3 minutes per question with feedback until you have 10 timed answers.'}
 ${accuracy?'At '+Math.round(accuracy*100)+'% correct, we allow for repeat attempts.':'These dates assume every remaining answer is correct. Extra retries take longer.'}</p>
 <details><summary>How the estimate works</summary><p>We count questions you have never tried and those you last got wrong. After 10 practice answers in 28 days, we divide that count by your accuracy if you have at least one correct answer. The daily plan assumes you practise every day, starting with what is left today. Your actual pace uses the net increase in correct questions per calendar day over up to 14 days. Lessons and questions run alongside each other. The later finish sets your study date. Use “Mark read &amp; continue” for each lesson. Chapter quizzes count as question time. The mock exams follow separately.</p></details>`
 $('planExams').innerHTML=planReadiness(stats,forecast)
 const todayCell=$('planLogToday')
 if(todayCell)todayCell.textContent=goal
}
function beginPlan(){
 const stats=planStats()
 if(db.runs.plan)return resume('plan')
 if(!stats.left)return setupExam()
 if(!db.plan?.goal)setPlanGoal(stats.goal)
 const count=Math.min(stats.left,Math.max(0,stats.goal-stats.answered)||stats.goal)
 const review=shuffle(missed()).slice(0,count)
 const fresh=bank.filter(q=>!db.seen[q.id])
 const list=review.length===count?review:review.concat(pick(fresh,count-review.length))
 start(list,'My learning plan')
}
function planReadiness({passes,exams,left,unread},forecast){
 const mocks=2-passes
 const target=forecast.target
 return `<p><b>${!left&&!unread&&!mocks?'Practice goals met':'Target date · '+planDate(target)}</b><br>Try to pass two mock exams in a row. This is a practice goal, not a guarantee of passing the real exam.</p>
 <div class="planChecks"><b>${courseUnits.length-unread} / ${courseUnits.length}</b> lessons read in ${names.length} chapters
 ${track(courseUnits.length-unread,courseUnits.length)}
 <b>${fmt(total-left)} / ${fmt(total)}</b> latest answers correct
 ${track(total-left,total)}
 <b>${passes} / 2</b> consecutive mock passes
 ${track(passes,2)}</div>
 <small>${exams.length?'Latest scores, newest first · '+exams.map(e=>e.score+' / 50').join(' · '):'No mock exams yet. Aim for 44 out of 50.'}</small>
 <p>${mocks?'Allow '+(mocks*30)+' extra minutes for '+(mocks===1?'one standard mock':'two standard mocks')+'. Your target assumes one pass per day '+(forecast.time?'after study':'starting today')+', for <b>'+planTime(forecast.totalTime)+'</b> of study and exams left.':'Mock goal reached. Review any mistakes before your exam.'}</p>
 ${button(db.runs.exam?'Resume mock exam':'Take a mock exam','setupExam()','outline','clock')}`
}
function planHistory(stats){
 const {days,dates,today,count,invested,readTime}=stats
 const rows=dates.filter(d=>days[d].n||days[d].ms||days[d].reading||days[d].lessons)
 const table=keys=>`<div class="planTable"><table><thead><tr><th>Date</th><th>Goal</th><th>Right / tried</th><th>Quiz time</th><th>Lessons</th><th>Reading</th></tr></thead><tbody>${keys.map(d=>{
  const row=days[d]
  return `<tr><td>${d===today?'Today':planDate(d)}</td><td ${d===today?'id="planLogToday"':''}>${row.target||'–'}</td><td>${fmt(row.correct)} / ${fmt(row.n)}</td><td>${planTime(row.ms)}</td><td>${row.lessons||0}</td><td>${planTime(row.reading||0)}</td></tr>`
 }).join('')}</tbody></table></div>`
 return `<section class="card planLog"><div class="bar"><h2>Study history</h2>${button('Backup &amp; restore','backupTools()','text')}</div>
 <p>${rows.length?planTime(invested+readTime)+' studied across '+planDays(rows.length)+' · '+planTime(readTime)+' reading · '+planTime(invested)+' on '+fmt(count)+' answers':'Your daily record starts when you study. Earlier lessons and answers count towards coverage. Earlier sessions have no recorded time.'}</p>
 ${rows.length?table(rows.slice(0,7)):''}${rows.length>7?'<details><summary>Show earlier days</summary>'+table(rows.slice(7))+'</details>':''}
 <small>The goal column counts questions. Answers include retries and Daily five. Reading includes chapter activities. The timer pauses after two minutes of inactivity or when the tab is hidden. Mock exams update coverage and scores separately. This history stays in this browser.</small></section>`
}
