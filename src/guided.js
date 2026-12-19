const resumeLabels={plan:'Resume my plan',chapter:'Resume guided learning',lesson:'Resume lesson practice',quick:'Resume quick practice',practice:'Resume practice',daily:'Resume Daily five',visual:'Resume visual practice',exam:'Resume mock exam'}
function chapterStart(i){
 if(db.runs.chapter?.chapterTest?.chapter===i)return resumeStep('chapter')
 if(db.runs.lesson&&lessonOf(db.runs.lesson)?.chapterIndex===i)return resumeStep('lesson')
 const u=courseByChapter[i].find(u=>u.index===db.lastUnit&&!db.units?.[u.index])||courseByChapter[i].find(u=>!db.units?.[u.index])
 if(!u)return {label:'Start full test',action:"chapterTest("+i+",'mastery')"}
 return {label:db.lastUnit===u.index?'Continue lesson':'Start lesson '+u.step,action:'guidedLesson('+u.index+')'}
}
// Home, lesson results and the chapter list use the same next step.
function courseStep(preferred=db.lastChapter??courseUnits[db.lastUnit]?.chapterIndex){
 const start=preferred??courseByQuestion[missed()[0]?.id]?.chapterIndex??0
 for(let k=0;k<names.length;k++){
  const i=(start+k)%names.length,units=courseByChapter[i]
  const retryUnit=courseUnits[db.retryUnit]
  if(retryUnit?.chapterIndex===i&&lessonMisses(retryUnit).length){
   return {cap:'Review · '+names[i],title:retryUnit.title,detail:'Practise the questions you missed before moving on.',label:'Retry missed',action:'retryLesson('+retryUnit.index+')'}
  }
  const u=units.find(x=>x.index===db.lastUnit&&!db.units?.[x.index])||units.find(x=>!db.units?.[x.index])
  const cap='Chapter '+(i+1)+' of '+names.length+' · '+names[i]
  if(u){
   const count=Math.min(5,u.ids.length)
   const returning=db.lastUnit===u.index&&!db.units?.[u.index]
   return {cap:cap+' · Lesson '+u.step+' of '+units.length,title:u.index===61?'What can I drive with a car licence?':u.title,
    detail:'Read one rule, then try '+count+' questions. Take your time. You’ll see an explanation after each answer.',
    label:returning?'Continue lesson':u.index===61?'Start first lesson':'Start lesson '+u.step,
    action:'guidedLesson('+u.index+')'}
  }
  const {wrong,correct,all}=chapterStats(i)
  if(wrong.length)return {cap,title:'Revisit your mistakes',detail:'Try the '+wrong.length+' '+(wrong.length===1?'question':'questions')+' you missed in this chapter. You can pause at any time.',
   label:'Retry mistakes',action:"chapterTest("+i+",'weak')"}
  if(!db.checkpoints?.[i]&&correct<all.length)return {cap,title:'Check what you remember',detail:'Try all '+all.length+' questions in any number of sessions. Pause when you like. You will retry missed questions until every answer is correct.',
   label:'Start chapter check',action:"chapterTest("+i+",'mastery')"}
 }
 return {cap:'All chapters covered',title:'Try a mock exam',detail:'Practise under exam conditions. Choose your time limit, then try two warm-up questions.',label:'Start mock exam',action:'setupExam()'}
}
function resumeStep(slot){
 const run=db.runs[slot],ids=run.chapterTest?.pending||run.ids
 const pos=ids.indexOf(run.ids[run.i])+1
 const expired=run.exam&&run.end<=Date.now()
 const message=run.exam?(expired?'Time expired':'Clock runs until '+new Date(run.end).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})):run.warm?'Your timer starts after the warm-up.':'Continue where you paused.'
 const title=run.chapterTest?.legacyTopic!=null?'Earlier course · '+run.title:lessonOf(run)?.title??run.title
 return {slot,cap:'Question '+pos+' of '+ids.length,title:run.warm?'Mock exam warm-up':title,
  detail:message,label:expired?'See exam result':resumeLabels[slot],action:resumeAction(slot)}
}
function nextStep(){
 if(db.runs.exam?.exam)return resumeStep('exam')
 if(db.lastSlot==='reading')return courseStep()
 const slot=[db.lastSlot,'lesson','chapter','exam'].find(x=>x&&db.runs[x])
 return slot?resumeStep(slot):courseStep()
}
function stepButton(step){
 return button(step.label,step.action,'primary','play',step.slot==='exam'&&db.runs.exam.exam?'id="examResume"':'')
}
function guidedLesson(n){
 const u=courseUnits[n],i=u.chapterIndex
 nav('home',{page:'guided',path:'learn/'+(n+1),title:u.title,unit:n})
 setStudyMode('reading')
 if(!restoringPage){
  db.lastChapter=i;db.lastUnit=n;db.lastSlot='reading';save()
 }
 const paused=db.runs.lesson&&lessonOf(db.runs.lesson)?.index===n
 const signs=n===61?'<ol class="ageSteps"><li><strong>16</strong>Theory exam</li><li><strong>16½</strong>Driving lessons</li><li><strong>17</strong>Practical exam</li><li><strong>18</strong>Drive solo with a licence</li></ol>':n===0?'<div class="compareSigns"><div>'+pic('A1')+'Maximum speed</div><div>'+pic('A4')+'Advisory speed</div></div>':''
 const count=Math.min(5,u.ids.length)
 root.innerHTML=`<article class="focusLesson">
  <div class="bar"><span class="cap">Chapter ${i+1} of ${names.length} · ${names[i]} · Lesson ${u.step} of ${courseByChapter[i].length}</span>${button('Pause','home()','text')}</div>
  ${track(u.step,courseByChapter[i].length)}
  <h1 tabindex="-1">${esc(n===61?'What can I drive with a car licence?':u.title)}</h1>
  ${signs}${n===8?junctionLab():''}<p>${esc(u.rule)}</p><p>${esc(u.change)}</p>
  <div class="worked"><b>Think it through</b><p>${esc(u.ask)}</p><details><summary>Show explanation</summary><p>${esc(u.answer)}</p></details></div>
  ${paused?stepButton(resumeStep('lesson')):button('Try '+count+' questions','unitPractice('+n+')','primary','play')}
  <details class="moreRule"><summary>More examples and Dutch words</summary>
   <p>${esc(u.terms)}</p><h2>${esc(u.situation[0])}</h2>${u.situation.slice(1).map(t=>'<p>'+esc(t)+'</p>').join('')}
   ${signReference(u)}
   <p>${lessonSources(u).map((src,i)=>link(src,'Source '+(i+1)+' · '+esc(src.split('/')[2]))).join('<br>')}</p>
   ${button('Open full lesson','chapter('+i+','+n+')','text','book')}
  </details>
 </article>`
 root.querySelector?.('h1')?.focus({preventScroll:true})
}
function lessonOf(run){
 if(runSlot(run)!=='lesson')return
 const u=courseByQuestion[run.ids[0]]
 if(run.ids.every(id=>u.ids.includes(id)))return u
}
function lessonMisses(u){
 return u.ids.filter(id=>db.seen[id]?.last===false).map(id=>bank[id])
}
function retryLesson(n){
 const u=courseUnits[n],items=lessonMisses(u)
 if(!items.length)return home()
 start(shuffle(items).slice(0,5),'Lesson '+u.step+' · '+names[u.chapterIndex])
}
function updateCourse(score,count){
 const u=lessonOf(s),test=s.chapterTest
 delete db.lastSlot
 if(u){
  db.lastUnit=u.index;db.lastChapter=u.chapterIndex;db.lastSlot='reading'
  if(score<count)db.retryUnit=u.index
  else if(db.retryUnit===u.index&&!lessonMisses(u).length)delete db.retryUnit
  if(count===s.ids.length&&score===count){
   if(!db.units?.[u.index])practiceRow().lessons++
   db.units??={};db.units[u.index]=true
   if(completedIn(u.chapterIndex)===courseByChapter[u.chapterIndex].length){
    db.studied??={};db.studied[u.chapterIndex]=true
   }
  }
 }
 if(test)db.lastSlot='reading'
 if(test&&test.legacyTopic==null&&test.mode==='mastery'){
  db.checkpoints??={};db.checkpoints[test.chapter]=true
 }
}
function lessonResult(u,bad,score,max){
 const step=bad.length?{title:'Try the missed '+(bad.length===1?'question':'questions')+' again',cap:u.title,
  label:'Retry missed',action:'retryLesson('+u.index+')'}:courseStep()
 const rows=s.ids.map(id=>bad.includes(id)?'<p><b>'+esc(bank[id].q)+'</b><br>'+esc(bank[id].why)+'</p>':'').join('')
 root.innerHTML=`<article class="focusLesson">
  <span class="cap">${esc(u.title)}</span><h1 tabindex="-1">${score} of ${max} correct</h1>
  ${rows}<div class="worked"><span class="cap">${bad.length?'Next step':esc(step.cap)}</span><h2>${esc(step.title)}</h2>
  ${bad.length?'':'<p>'+esc(step.detail)+'</p>'}${stepButton(step)}</div>
  ${button('Finish for now','home()','text')}
  <details class="moreRule"><summary>Review this lesson</summary>${button('Review answers','jump(0)','text')}${button('Read rule again','guidedLesson('+u.index+')','text')}</details>
 </article>`
 root.querySelector?.('h1')?.focus({preventScroll:true})
}
