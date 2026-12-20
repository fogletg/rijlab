'use strict'
const $=s=>document.getElementById(s), root=$('main'),dialog=$('modal'),key='rijlab-en-v1'
const topics={'Road signs':'sign','Priority':'cross','Speed limits':'speed','Hazards':'eye','Road use':'car','Other road users':'person','Lights & signals':'sun','Stopping & parking':'park','Safe distance':'clock','Vehicle':'car','Driver fitness':'person','Safety':'shield','Licence & load':'load'}
const names=Object.keys(topics),total=bank.length,fmt=n=>n.toLocaleString('en-GB'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(txt,fn,cls='',ic='',extra='')=>`<button type="button" class="${cls}" onclick="${fn}" ${extra}>${ic?icon(ic):''}${txt}</button>`
const link=(url,txt)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${txt}</a>`
const empty=()=>({seen:{},history:[],flags:{},runs:{}})
let db=empty(),storageOK=true,s=null,last=null,reviewing=false,view='home',filter='',size=10,drag=null
function runSlot(run){
 if(run.title==='Question help'&&!run.exam&&!run.warm&&!run.chapterTest)return 'help'
 if(run.exam||run.warm)return 'exam'
 if(run.chapterTest)return 'chapter'
 if(run.title.startsWith('Lesson '))return 'lesson'
 if(run.title.startsWith('Daily five'))return 'daily'
 if(run.title==='My learning plan')return 'plan'
 if(run.title==='Quick practice')return 'quick'
 if(run.title==='Visual practice')return 'visual'
 return 'practice'
}
function migrateProgress(data){
 data.runs??={}
 if(data.run)data.runs[runSlot(data.run)]??=data.run
 delete data.run
 return data
}
try{db=migrateProgress(JSON.parse(localStorage.getItem(key))||db)}catch{storageOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}}
const missed=()=>bank.filter(q=>db.seen[q.id]?.last===false),marked=()=>bank.filter(q=>db.flags[q.id])
function nav(v,route){
 setStudyMode(null)
 const {page,path,title,...data}=route||{page:v,path:v==='home'?'':v==='topicsView'?'chapters':v,title:({topicsView:'Chapters',guide:'Sign guide',progress:'Progress'})[v]}
 visit(page,path,title,data,page==='results'&&browserNav&&history.state?.page==='practice')
 root.className=''
view=v;s=null;reviewing=false;dialog.close();window.scrollTo(0,0)
$('head').innerHTML=`<div class="wrap bar"><button class="logo" onclick="home()" aria-label="Free Driving Theory home"><span><svg width="26" height="26" viewBox="0 0 32 32"><path d="M4 28 11 4H21L28 28Z" fill="white"/><path d="M16 4V28" stroke="#3158e6" stroke-dasharray="4 4" stroke-width="2.6"/></svg></span>Free Driving Theory</button><nav>${[['Practice','home','home'],['Chapters','topicsView','book'],['Progress','progress','stats'],['Sign guide','guide','sign']].map(([t,id,ic])=>button(t,id+'()',v===id?'active':'',ic)).join('')}</nav><div class="lang"><i></i> English</div></div>`
$('foot').innerHTML=`<div class="wrap bar"><span>Beta · Guido van de Graaf with AI · Errors possible</span><a href="https://freedrivingtheory.nl/about-us/">About us</a><a href="https://freedrivingtheory.nl/about-us/#contact">Contact Free Driving Theory</a>${button('Question help','questionHelpPage()','text')}${button('Privacy','privacy()','text')}${button('Sources & exam format','about()','text','info')}</div>`
}
function about(){modal(`<h2>About Free Driving Theory</h2><p>English practice for the Dutch category B car theory exam. The ${fmt(total)} original questions include variations of similar scenarios. The road photographs are AI-generated illustrations. Use the stated conditions, sign insets and measurements for each problem. Junction diagrams show the intended routes in white. There is no affiliation with CBR or instructor certification.</p><h3>Exam simulation</h3><p>Two warm-ups, then 52 questions, including two randomly placed trial questions. Pass with 44 out of 50. Here the countdown starts after the warm-ups. Topic distribution, illustrations and controls are for practice.</p><p>${link(CBR,'CBR exam rules')} · ${link('https://www.cbr.nl/nl/service/nl/nl/testvragen-in-het-theorie-examen-1','Trial questions')}</p><h3>Check the rules</h3><p>Each explanation links to a source. The current Dutch rules take precedence over translations. Some questions test safe choices or calculation skills rather than a legal requirement.</p><p>${link(RVV,'RVV 1990 and official signs')} · ${link(EN,'English government handbook (2024)')} · ${link(SPEED,'Motorway limits')} · ${link(TOW,'Trailer licences')}</p><p>Progress is stored in this browser on this device. Clearing site data removes it.</p>`)}
function modal(html){dialog.innerHTML=button('','dialog.close()','x','close','aria-label="Close dialog"')+html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
const track=(n,max)=>`<div class="track"><div style="width:${100*n/max}%"></div></div>`
const tile=(ic,title,line,fn,cl='')=>button(`<span class="tileicon ${cl}">${icon(ic,25)}</span><span><b>${title}</b><small>${line}</small></span>`,fn,'tile')
const done=()=>Object.keys(db.seen).length
function resumeAction(slot){return "resume('"+slot+"')"}
function savedRow(slot,label){
 const run=db.runs[slot]
 if(!run)return ''
 const test=run.chapterTest
 const ids=test?.pending||run.ids
 const pos=ids.indexOf(run.ids[run.i])+1
 let detail='Question '+pos+' of '+ids.length
 if(run.exam){
  const answered=run.ids.filter(id=>completeAnswer(bank[id],run.answers[id])).length
  detail+=' · '+answered+' answered'
  if(run.end<=Date.now()){detail+=' · Time expired';label='See exam result'}
  else detail+=' · <span id="examDeadline">Clock runs until '+new Date(run.end).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'</span>'
 }else if(run.warm)detail+=' · '+run.minutes+' minutes after warm-up'
 else if(test?.mode==='mastery')detail='Round '+test.round+' · '+detail+' · '+masteryCount(run)+' of '+run.ids.length+' correct'
 else detail+=' · '+Object.keys(run.checked).length+' checked'
 let title=esc(run.title)
 if(test)title='Guided learning · '+title
 if(run.warm)title='Mock exam · Warm-up'
 if(slot==='lesson')title='Guided learning · '+title
 if(slot==='quick')title+=' · '+run.ids.length+' random questions'
 return '<div class="resume"><div><b>'+title+'</b><small>'+detail+'</small></div>'+button(label,resumeAction(slot),'primary','',run.exam?'id="examResume"':'')+'</div>'
}
function guidedRow(){
 if(db.runs.chapter)return savedRow('chapter','Resume guided learning')
 if(db.runs.lesson)return savedRow('lesson','Resume guided learning')
 const i=db.lastChapter??courseUnits[db.lastUnit]?.chapterIndex??0
 const {correct,all}=chapterStats(i)
 const u=courseUnits[db.lastUnit]
 const active=db.lastChapter!=null||!!u
 const detail=active?'Chapter '+(i+1)+' of '+names.length+' · '+names[i]+' · '+unitProgress(i)+' · '+correct+' of '+all.length+' correct':'Learn one chapter at a time and test your progress across all '+names.length+' chapters.'
 const action=courseStep(i).action
 return '<div class="resume"><div><b>Guided learning</b><small>'+detail+'</small></div>'+button(active?'Resume guided learning':'Start guided learning',action,'primary','book')+'</div>'
}
function studyActions(){
 const quick=savedRow('quick','Resume quick practice')||'<div class="resume"><div><b>Quick practice</b><small>10 random questions from across the course. No timer.</small></div>'+button('Start 10 questions','begin(0,10)','outline','bolt')+'</div>'
 return '<section aria-label="Study options">'+savedRow('exam','Resume mock exam')+savedRow('plan','Resume my plan')+guidedRow()+quick+
  (db.runs.chapter?savedRow('lesson','Resume lesson practice'):'')+savedRow('visual','Resume visual practice')+savedRow('practice','Resume practice')+'</section>'
}
function home(){
 nav('home')
 const step=nextStep(),remaining=total-done()
 const saved=Object.keys(db.runs).filter(k=>k!==step.slot&&db.runs[k])
 const exam=step.slot==='exam'&&db.runs.exam.exam
 root.innerHTML=`<div class="intro"><h1>Dutch driving theory</h1><span class="tag">${icon('car',18)} Category B</span></div>
 ${!storageOK?'<p>Browser storage is off. Progress lasts only until you close or reload this page.</p>':''}
 <section class="hero nextLesson" aria-label="Your next step">
  <div class="art" aria-hidden="true">${landscape()}</div>
  <div class="heroCopy"><span class="cap">${esc(step.cap)}</span><h2>${esc(step.title)}</h2>
  <p ${exam?'id="examDeadline"':''}>${esc(step.detail)}</p>${stepButton(step)}</div>
 </section>
 ${db.plan?.goal?planCard():''}<div class="saveHint">${storageOK?exam?'The exam clock keeps running while you’re away.':'You can pause at any time. Your progress is saved in this browser.':''}</div>
 ${saved.length?'<details class="otherWays"><summary>Other saved sessions ('+saved.length+')</summary>'+saved.map(k=>savedRow(k,resumeLabels[k])).join('')+'</details>':''}
 <details class="otherWays" id="morePractice"><summary>More ways to practise</summary>
 ${db.plan?.goal?'':planCard()}<div class="tiles">
 ${!db.runs.exam&&step.action!=='setupExam()'?tile('clock','Start mock exam','Practise with a timer when you feel ready','setupExam()'):''}
 ${step.slot&&!db.runs.lesson?tile('book','Guided lessons','Read one rule and try a few questions',courseStep().action,'green'):''}
 ${!db.runs.quick?tile('bolt','Start 10 questions','Mix topics without a timer','begin(0,10)'):''}
 ${missed().length?tile('repeat','Review mistakes',missed().length+' questions to retry','startPool(1)','orange'):''}
 ${tile('clock','Daily five','A short daily challenge and reminders','dailyTools()')}
 ${tile('eye','Visual practice','Compare roads and work out crossing order','visualPractice()','green')}
 ${tile('book','All chapters','Find a specific topic or take a chapter test','topicsView()')}
 </div>
 <div class="coverage"><div class="bar"><h3>Question bank</h3><span><strong>${fmt(done())}</strong> / ${fmt(total)} practised</span></div>${track(done(),total)}<div class="bar"><small>${remaining?fmt(remaining)+' questions still to try':'You’ve practised every question.'}</small>${button(remaining?'Practise unseen':'Practise again',remaining?'startPool(3)':'begin(0,10)','text')}</div></div>
 </details>
 <div class="beta-note"><b>Beta</b> Independent of CBR. Questions and illustrations may contain mistakes.</div>`
 showAd()
 // Public website study links
}
function guide(){
nav('guide');root.innerHTML=`<div class="intro"><h1>Sign guide</h1>${button('Practise signs','chapter(0,-2)','primary')}</div><input id="search" type="search" placeholder="Search ${SIGNS.length} signs by code or meaning" aria-label="Search signs" oninput="showSigns(this.value)"><section class="signs" id="signs"></section>`;showSigns('')
}
function showSigns(q){$('signs').innerHTML=SIGNS.filter(([c,n,,w])=>[c,n,w].join(' ').toLowerCase().includes(q.trim().toLowerCase())).map(([c,n,,w])=>`<article>${pic(c)}<small>${c}</small><b>${n}</b><p>${w}</p></article>`).join('')||'<p>No matching signs. Try a different word.</p>'}
function progress(){
nav('progress');let hist=db.history.filter(h=>h.exam),passed=hist.filter(h=>h.score>=44).length
root.innerHTML=`<div class="intro"><h1>Your progress</h1><button class="outline" onclick="backupTools()">Backup &amp; restore</button>${button('Storage & reset','settings()','text')}</div>${planCard()}${studyActions()}${savedRow('daily','Resume Daily five')}${coachSummary()}<div class="tiles">${tile('stats','Mock exams',passed+' of '+hist.length+' passed','setupExam()')}${tile('repeat','Review mistakes',missed().length+' questions','startPool(1)','orange')}${tile('bookmark','Saved questions',marked().length+' bookmarked','startPool(2)','green')}</div>
${helpRow()}<div class="heading"><h2>By chapter</h2><small>Based on your latest answer</small></div><section class="card rows">${names.map((t,i)=>{const {all,tried,wrong,correct}=chapterStats(i);return `<button onclick="chapter(${i})"><b>${t}</b>${track(correct,all.length)}<span>${correct} / ${all.length} correct</span><span>${wrong.length?wrong.length+' to retry':all.length-tried.length+' unseen'}</span></button>`}).join('')}</section>
<div class="heading"><h2>Recent sessions</h2><small>Last 100 on this browser</small></div><section class="card">${db.history.slice(0,100).map(h=>`<div class="bar hist"><span>${esc(h.title)}<small>${new Date(h.at).toLocaleString('en-GB')}${h.mastery?' · '+attemptSummary(h.mastery.rounds,h.mastery.attempts):''}</small></span><b>${h.score} / ${h.max} ${h.exam?h.score>=44?' · Passed':' · Below pass mark':''}</b></div>`).join('')||'Complete your first set to see your scores here.'}</section>`
}
function settings(){modal('<h2>Browser storage</h2><p>Progress is saved on this browser only. Resetting removes all answers, saved questions, scores, your plan, daily log and unfinished sessions. This cannot be undone.</p>'+button('Keep progress','dialog.close()','primary')+button('Delete all progress','db=empty();save();home()','text danger'))}
function setupExam(){
 if(db.runs.exam)return resume('exam')
 showSetup('examSetup','exam','Mock exam',`<h1>Mock theory exam</h1><p>Try two warm-up questions before the clock starts. Then answer 52 questions. Two hidden trial questions are excluded from your score.</p><p>You can skip questions and change answers. Choose <b>Mark for review</b> to find a question in Overview. Marked questions are saved when you submit. You need <b>44 out of 50</b> to pass. Answers appear after submission.</p><div class="stack">${button('Standard · 30 minutes','warm(30)','primary','clock')}${button('Extra time · 45 minutes','warm(45)','outline')}</div>`)}
let pendingStart=null
function replaceRun(slot,next){
 const run=db.runs[slot]
 if(!run)return false
 pendingStart=next
 modal('<h2>Replace '+esc(run.title)+'?</h2><p>Only this unfinished set will be replaced. Checked answers still count towards your progress.</p>'+button('Continue '+esc(run.title),resumeAction(slot),'primary')+button('Start new set','pendingStart()','text'))
 return true
}
let minutes=30
function warm(m){
if(db.runs.exam)return resume('exam')
minutes=m
let a=bank.find(q=>q.type==='image'&&q.ans==='B7'),b=bank.find(q=>q.type==='order'&&q.opts.length===2)
start([a,b],'Warm-up',false,true)
}
function startPool(n){let a=[bank,missed(),marked(),bank.filter(q=>!db.seen[q.id])][n];if(!a.length)return modal('<h2>'+['','No mistakes left','No saved questions','All questions practised'][n]+'</h2><p>'+['','Incorrect answers appear here until you answer them correctly.','Choose <b>Save for later</b> on a practice question to find it here.','You can still retry a mixed set.'][n]+'</p>'+button('Quick practice','begin(0,10)','primary'));begin(n,Math.min(20,a.length))}
function pick(pool,n){
 const fresh=shuffle(pool.filter(q=>!db.seen[q.id]))
 const seen=shuffle(pool.filter(q=>db.seen[q.id])).sort((a,b)=>db.seen[a.id].count-db.seen[b.id].count)
 let groups=new Set(),picked=[]
 for(let cohort of [fresh,seen]){
 let rest=[]
 for(let q of cohort){
 if(q.group&&groups.has(q.group)){rest.push(q);continue}
 groups.add(q.group);picked.push(q)
 if(picked.length===n)return picked
 }
 picked.push(...rest.slice(0,n-picked.length))
 if(picked.length===n)return picked
 }
 return picked
}
function begin(n,len){
if(n===0&&db.runs.quick)return resume('quick')
let pool=[bank,missed(),marked(),bank.filter(q=>!db.seen[q.id])][n]||bank.filter(q=>q.cat===names[n-4])
let a=pick(pool,len)
if(!a.length)return home()
start(a,['Quick practice','Review mistakes','Saved questions','Unseen questions'][n]||names[n-4])
}
function exam(){
let sizes=[7,6,4,3,5,4,4,4,3,3,3,3,3],out=[],except=s?.warm?s.ids:[]
names.forEach((t,i)=>{let pool=bank.filter(o=>o.cat===t&&!except.includes(o.id))
let need=t==='Road signs'?['image','choice']:t==='Priority'?[]:t==='Speed limits'?['number']:[]
let force=need.map(k=>pick(pool.filter(o=>o.type===k),1)[0])
if(t==='Priority')for(let g of ['triple','crossmulti'])force.push(pick(pool.filter(o=>o.group===g),1)[0])
if(t==='Speed limits')force.push(pick(pool.filter(o=>o.pair),1)[0])
if(t==='Hazards')force.push(pick(pool.filter(o=>o.spot),1)[0],pick(pool.filter(o=>o.type==='multi'),1)[0])
out.push(...force,...pick(pool.filter(o=>!force.some(f=>f.group===o.group)),sizes[i]-force.length))})
start(shuffle(out),'Mock exam',true)
}
function start(list,title,exam=false,warm=false,chapterTest){
const next={title,exam,warm,ids:list.map(q=>q.id),i:0,answers:{},checked:{},flags:{},options:list.map(q=>q.type==='number'?[]:q.type==='order'?q.opts:q.opts.includes('Yes')&&q.opts.includes('No')?['Yes','No']:shuffle(q.opts)),trial:exam?shuffle(list.map(q=>q.id)).slice(0,2):[],end:exam?Date.now()+minutes*60000:null}
if(chapterTest)next.chapterTest=chapterTest
if(warm)next.minutes=minutes
const slot=runSlot(next)
function activate(){
 pendingStart=null
 s=next
 if(chapterTest)db.lastChapter=chapterTest.chapter
 reviewing=false;persist();render()
}
if(slot!=='exam'&&replaceRun(slot,activate))return
activate()
}
function persist(){if(s&&!reviewing){db.lastSlot=runSlot(s);db.runs[db.lastSlot]=s}save()}
function resume(slot){
 const run=db.runs[slot]
 if(!run)return home()
 pendingStart=null
 s=run;reviewing=false;persist()
 if(s.warm)minutes=s.minutes
 if(s.exam&&s.end<=Date.now())return finish(true)
 render()
}
const current=()=>bank[s.ids[s.i]],response=q=>s.answers[q.id]
const completeAnswer=(q,a)=>q.type==='order'?a?.filter(Boolean).length===q.opts.length:q.type==='multi'?a?.length===2:a!=null&&a!==''
const complete=q=>completeAnswer(q,response(q)),right=q=>isRight(q,response(q))
function isRight(q,a){if(!completeAnswer(q,a))return false
if(q.type==='multi')return a.length===q.ans.length&&q.ans.every(x=>a.includes(x))
if(q.type==='order')return a.every((x,i)=>x===q.ans[i])
return q.type==='number'?+a===+q.ans:a===q.ans}
const format=(q,a)=>!a||!a.length?'Unanswered':q.type==='image'?signMap[a][1]:Array.isArray(a)?a.join(q.type==='order'?' → ':' + '):a+(q.unit?' '+q.unit:'')
const activeMastery=()=>!reviewing&&s.chapterTest?.mode==='mastery'?s.chapterTest:null
const activeIds=()=>activeMastery()?.pending??s.ids
const attemptSummary=(rounds,attempts)=>`${rounds} ${rounds===1?'round':'rounds'} · ${attempts} answer ${attempts===1?'attempt':'attempts'}`
function record(q){if(!complete(q)&&!s.exam)return;const prev=db.seen[q.id],last=right(q)
 const misses=s.trial.includes(q.id)||!complete(q)?prev?.misses||0:last?0:(prev?.misses||0)+1
 if(!s.exam)logPractice(last,prev?.last===true)
 db.seen[q.id]={last,count:(prev?.count||0)+1,misses}}
function tick(){
 if(!s){
  const run=db.runs.exam
  if(run?.exam&&run.end<=Date.now()&&$('examDeadline')&&$('examResume')){
   $('examResume').textContent='See exam result'
   $('examResume').removeAttribute('id')
   $('examDeadline').textContent='Time expired'
  }
  return
 }
 if(!s.exam||reviewing)return
let n=Math.ceil((s.end-Date.now())/1000);if(n<=0)return finish(true)
if($('time')){$('time').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');$('time').classList.toggle('danger',n<180)}
}
setInterval(tick,400)
function render(keep=false){
 setStudyMode(!reviewing&&!s.exam&&!s.warm?'ms':null)
if(!keep)visitSet()
 root.className='session'
 dialog.close();let q=current(),ids=activeIds(),position=ids.indexOf(q.id),lastQ=position===ids.length-1,lock=reviewing||s.checked[q.id],examReview=s.exam&&!reviewing,selected=!!questionMarks()[q.id]
const mastery=activeMastery(),correct=mastery?masteryCount(s):0,attempts=mastery?chapterAttempts(mastery):0
const lastLabel=reviewing?'Results':s.warm?'Begin timed exam':s.exam?'Review & submit':ids.some(id=>!s.checked[id])?'Check overview':mastery&&correct<s.ids.length?'Repeat missed questions':'View results'
$('foot').innerHTML=''
$('head').innerHTML=`<div class="wrap bar testtop">${button(reviewing?'Results':s.exam?'Exit exam':'Pause',reviewing?'leaveReview()':'leave()','text','back')}<b>${reviewing?'Review':esc(s.title)}</b>${s.exam&&!reviewing?'<strong class="timer">'+icon('clock',18)+'<span id="time"></span></strong>':'<small>'+ (s.warm?'Practice only':'Untimed')+'</small>'}</div>`
let a=response(q),hint={image:'Select one sign',order:'Tap each in order or drag each to a numbered slot',choice:'Choose one answer',number:'Enter a number',multi:'Select both correct answers'}[q.type]
if(q.clip&&q.opts[0].includes(' · '))hint=lock?(q.type==='order'?'Green numbers show the correct order.':'Green letters show the correct answer.'):(q.type==='order'?'Tap the letters in order, or drag each driver to a slot.':q.type==='multi'?'Choose two drivers. Tap the letters or the answers.':'Tap a letter in the picture or select an answer.')
root.innerHTML=`<div class="quiz">
<div class="bar status"><b>Question ${position+1} <span>of ${ids.length}</span></b><div>${button(examReview?(selected?'Marked for review':'Mark for review'):(selected?'Saved':'Save for later'),'toggleBookmark()','text bookmark','bookmark','id="bookmark" aria-pressed="'+selected+'"')}${button('Overview','overview()','text','grid')}</div></div>
${selected?'<p class="bookmarkHint">'+(examReview?'Find this question in Overview. It will be saved when you submit.':'Find it in Progress &rsaquo; Saved questions. Select Saved again to remove it.')+'</p>':''}
${mastery?`<p class="masteryStatus" role="status">Round ${mastery.round} · ${correct} of ${s.ids.length} correct · ${attempts} answer ${attempts===1?'attempt':'attempts'}</p>${track(correct,s.ids.length)}`:track(position+1,ids.length)}
<div class="question ${q.art?'hasart':''}">${q.art?`<div class="figure"><div class="scene" id="scene">${q.art(roadInteraction(q,lock))}</div>${q.clip?button('Play approach','play()','clip','play'):''}</div>`:''}
<section><div class="cap">${s.exam&&!reviewing?'Car theory':q.cat}${reviewing&&s.trial.includes(q.id)?' · Unscored trial':''}</div>
<h1 tabindex="-1">${esc(q.q)}</h1><div id="questionHelp" aria-live="polite">${questionHelp(q)}</div><p class="hint">${hint}</p>
${q.type==='order'?`<div class="slots">${many(q.opts.length,i=>button((i+1)+'. '+(a?.[i]||'…'),'unplace('+i+')','','',`ondragover="event.preventDefault()" ondrop="dropChoice(event,${i})" ${lock?'disabled':''}`))}</div>`:''}
<div class="options ${q.type}">${q.type==='number'?`<label><input id="number" type="text" inputmode="decimal" aria-describedby="numberNote" autocomplete="off" aria-label="Answer in ${q.unit}" value="${esc(a||'')}" oninput="numberChange(this)" ${lock?'disabled':''}> ${q.unit}</label><small id="numberNote" role="status"></small>`:s.options[s.i].map((x,i)=>{
let sel=Array.isArray(a)?a.includes(x):a===x,correct=Array.isArray(q.ans)?q.ans.includes(x):q.ans===x
let state=lock&&q.type!=='order'?(correct?'good':sel?'bad':''):sel?'chosen':''
return button(`<span class="letter">${q.type==='order'&&sel?a.indexOf(x)+1:q.type==='order'?'○':q.type==='image'?'ABCDEF'[i]:sel?'✓':''}</span>${q.type==='image'?pic(x):esc(x)}`,'choose('+i+')',state,'',`${lock?'disabled':''} aria-pressed="${sel}" ${q.type==='order'&&!lock?'draggable="true" ondragstart="drag='+i+'"':''}`) }).join('')}</div>
${lock?explain(q):reportLink(q)}</section></div>
<div class="bar controls">${button('Previous','move(-1)','outline','',position===0?'disabled':'')}
${s.exam&&!reviewing?button('Finish exam','overview()','text'):''}
${!s.exam&&!lock?button('Check answer','check()','primary','','id="check" '+(complete(q)?'':'disabled')):button(lastQ?lastLabel:'Next question','advance()','primary')}</div></div>`
if(!keep){window.scrollTo(0,0);root.querySelector?.('h1')?.focus({preventScroll:true})}
tick()
}
function play(){let el=$('scene');el.classList.remove('animate');void el.offsetWidth;el.classList.add('animate')}
function numberChange(input){
 const q=current(),raw=input.value.trim()
 // Preserve the typed value. Save only whole numbers, including equivalents such as 14,0.
 const match=/^(\d{1,5})(?:[.,]0+)?$/.exec(raw)
 const invalid=!!raw&&!match
 s.answers[q.id]=match?match[1]:''
 input.setAttribute('aria-invalid',String(invalid))
 $('numberNote').textContent=invalid?(q.unit==='m'&&/^\d+[.,]\d+$/.test(raw)
  ?'Round to the nearest whole metre, then enter that number.'
  :'Enter a whole number using up to five digits. Leave out the unit.'):''
 if($('check'))$('check').disabled=!complete(q)
 persist()
}
function choose(i){
let q=current(),x=s.options[s.i][i],a=response(q)||[]
if(reviewing||s.checked[q.id])return
if(q.type==='order'){
let slots=[...a],j=slots.indexOf(x)
if(j>=0)slots[j]=null
else {let hole=slots.findIndex(v=>!v);slots[hole<0?slots.length:hole]=x}
s.answers[q.id]=slots
}else if(q.type==='multi'){
if(a.length===2&&!a.includes(x))return
s.answers[q.id]=a.includes(x)?a.filter(y=>y!==x):[...a,x]
}else s.answers[q.id]=x
persist();render(true)
}
function dropChoice(e,i){e.preventDefault();if(drag==null||reviewing||s.checked[current().id])return
let q=current(),x=s.options[s.i][drag],a=q.opts.map((_,j)=>response(q)?.[j]||null),old=a.indexOf(x);if(old>=0)a[old]=a[i];a[i]=x;s.answers[q.id]=a;drag=null;persist();render(true)}
function unplace(i){let q=current(),a=response(q)||[];if(!reviewing&&!s.checked[q.id]&&a[i]){a[i]=null;persist();render(true)}}
function check(){
 const q=current()
 if(!complete(q)||s.checked[q.id])return
 s.checked[q.id]=true
 const mastery=activeMastery()
 if(mastery)mastery.attempts[q.id]=(mastery.attempts[q.id]||0)+1
 if(!s.warm)record(q)
 persist();render(true);document.querySelector('.feedback')?.scrollIntoView({block:'nearest'})
}
function move(n){
 const ids=activeIds(),id=ids[ids.indexOf(current().id)+n]
 if(id!=null)jump(s.ids.indexOf(id))
}
function advance(){
 const ids=activeIds()
 if(ids.indexOf(current().id)+1<ids.length)return move(1)
if(reviewing)return leaveReview()
if(s.warm){let j=s.ids.findIndex(id=>!s.checked[id]);if(j>=0){s.i=j;return render()}return exam()}
if(s.exam||ids.some(id=>!s.checked[id]))return overview()
if(activeMastery()&&ids.some(id=>!right(bank[id])))return roundComplete()
finish(false)}
function roundComplete(){
 const incorrect=activeIds().filter(id=>!right(bank[id]))
 panel('round',`<h1>Round ${s.chapterTest.round} complete</h1><p>${masteryCount(s)} of ${s.ids.length} correct. Repeat ${incorrect.length} missed ${incorrect.length===1?'question':'questions'} in the next round.</p>${button('Start next round','masteryNext()','primary')}${button('Pause test','leave()','text')}`)
}
function masteryNext(){
 const mastery=activeMastery()
 if(!mastery||mastery.pending.some(id=>!s.checked[id]))return
 const incorrect=mastery.pending.filter(id=>!right(bank[id]))
 if(!incorrect.length)return finish(false)
 mastery.pending=shuffle(incorrect)
 mastery.round++
 for(const id of incorrect){delete s.answers[id];delete s.checked[id]}
 jump(s.ids.indexOf(mastery.pending[0]))
}
function questionMarks(){return s.exam&&!reviewing?s.flags:db.flags}
function toggleBookmark(){
 const marks=questionMarks(),id=current().id
 if(marks[id])delete marks[id]
 else marks[id]=true
 persist()
 render(true)
 $('bookmark')?.focus({preventScroll:true})
}
function overview(){
const ids=activeIds(),mastery=activeMastery()
let open=ids.filter(id=>s.exam?!complete(bank[id]):!s.checked[id]).length
const flag=questionMarks(),label=s.exam&&!reviewing?'marked for review':'saved'
panel('overview',`<h1>${mastery?'Round '+mastery.round+' overview':'Question overview'}</h1><p>${reviewing?'Green is correct. Red is incorrect or unanswered.':s.exam?open+' unanswered · '+Object.keys(flag).length+' marked for review':open+' still to check'}</p>${ids.some(id=>flag[id])?'<p>Orange markers show questions you '+label+'.</p>':''}${ids.some(id=>helpMarks()?.[id])?'<p>? means you asked for help.</p>':''}<div class="grid">${ids.map((id,i)=>button((i+1)+(helpMarks()?.[id]?' ?':''),'jump('+s.ids.indexOf(id)+')',(reviewing||s.checked[id]?right(bank[id])?'good':'bad':complete(bank[id])?'chosen':'')+(flag[id]?' marked':'')+(current().id===id?' here':''),'','aria-label="Question '+(i+1)+(helpMarks()?.[id]?', help requested':'')+(flag[id]?', '+label:'')+'"')).join('')}</div>${reviewing?button('Results','leaveReview()','primary'):s.exam?button('Submit exam','confirmFinish('+open+')','primary'):lessonOf(s)?button('Pause lesson','leave()','outline'):s.chapterTest?button('Pause test','leave()','outline'):!s.warm?button('End practice','confirmFinish('+open+')','outline'):''}<section id="submitPrompt"></section>`)
}
function jump(i){
 s.i=i;persist()
 if(fromPanel())return backOne(()=>render())
 render()
}
function confirmFinish(n){$('submitPrompt').innerHTML='<h2>Finish '+(s.exam?'exam':'practice')+'?</h2><p>'+(n?n+' '+(s.exam?'unanswered. Unanswered scored questions count as incorrect.':'unchecked. Only checked questions count.'):'You have answered all questions.')+'</p>'+button('Go back','closePanel()','outline')+' '+button('Submit now','finish(false)','primary');$('submitPrompt').scrollIntoView({block:'nearest'})}
function leaveReview(){
 if(fromPanel())return backOne(leaveReview)
 if(browserNav&&history.state?.page==='review')return backOne()
 result()
}
function leave(){
 persist()
 if(fromPanel())return backOne(leave)
 if(browserNav&&history.state?.page==='practice')return backOne()
 if(s.chapterTest)return chapter(s.chapterTest.chapter,-2);home()}
function finish(expired){
if(fromPanel())return backOne(()=>finish(expired))
dialog.close();if(!s||reviewing)return
const mastery=activeMastery()
if(mastery&&masteryCount(s)!==s.ids.length)return
if((s.chapterTest||lessonOf(s))&&s.ids.some(id=>!s.checked[id]))return
setStudyMode(null)
let qs=s.ids.map(id=>bank[id]).filter(q=>s.exam||s.checked[q.id])
if(!qs.length){delete db.runs[runSlot(s)];save();return home()}
if(s.exam&&s.unclear){
 Object.assign(db.unclear??={},s.unclear)
 for(const id of s.ids)if(s.unclear[id])countHelp(id)
}
if(s.exam)for(let q of qs){record(q);if(s.flags[q.id])db.flags[q.id]=true}
let scored=qs.filter(q=>!s.trial.includes(q.id)),score=scored.filter(right).length
let summary={title:s.title,exam:s.exam,score,max:scored.length,at:Date.now()}
if(mastery&&s.chapterTest.chapter<names.length-1){
 db.lastChapter=s.chapterTest.chapter+1
 db.lastUnit=courseByChapter[db.lastChapter][0].index
}
updateCourse(score,scored.length)
if(mastery)summary.mastery={rounds:mastery.round,attempts:chapterAttempts(mastery)}
db.history.unshift(summary);db.history.length=Math.min(100,db.history.length);delete db.runs[runSlot(s)];save()
last={...summary,expired,run:{...s,ids:qs.map(q=>q.id),options:qs.map(q=>s.options[s.ids.indexOf(q.id)])}};result()
}
function result(){
nav('progress',{page:'results',path:'results',title:'Results',at:last.at});s=last.run;reviewing=true
let {score,max,exam,expired,mastery}=last,bad=s.ids.filter(id=>!right(bank[id])),pct=Math.round(score*100/max)
const test=s.chapterTest
const unit=lessonOf(s)
if(unit)return lessonResult(unit,bad,score,max)
const follow=bad.length?{label:'Retry missed',action:'retry()'}:courseStep()
const nextInfo=!bad.length?'<p>Next up · '+esc(follow.title)+'</p>':''
const firstPass=mastery?Object.values(test.attempts).filter(n=>n===1).length:0
root.innerHTML=`<div class="intro"><h1>${exam?(score>=44?'Mock exam passed':'Below the pass mark'):mastery?'Chapter test complete':test?'Chapter test results':'Practice complete'}</h1></div><section class="card report"><div class="ring" style="--pct:${pct}%"><strong>${score} / ${max}</strong></div><div><h2>${mastery?'Every question correct':pct+'% correct'}</h2><p>${expired?'Time expired. ':''}${exam?'Pass mark 44 / 50. Two trial questions excluded.':mastery?attemptSummary(mastery.rounds,mastery.attempts)+'. '+firstPass+' of '+max+' correct on the first attempt.':test?esc(s.title):'Only checked questions count.'}</p>${nextInfo}${stepButton(follow)}${button('Review answers','jump(0)','text')}</div></section>
${planCard()}
${test?`<div class="chapterResultActions">${button('Back to '+names[test.chapter],'chapter('+test.chapter+',-2)','outline')}</div>`:courseReturn()}${coachSummary(bad.filter(id=>!s.trial.includes(id)))}${recap()}<div class="heading"><h2>Answer review</h2>${test?'':button('Back to practice','home()','text')}</div><div class="card reviewlist">${s.ids.map((id,i)=>{let q=bank[id],attempts=mastery?test.attempts[id]:0;return `<button onclick="jump(${i})"><span class="${right(q)?'good':'bad'}">${i+1}</span><div><small>${q.cat}${db.unclear?.[id]?' · Help requested':''}${s.trial.includes(id)?' · Unscored trial':''}${db.flags[id]?' · Saved':''}${attempts>1?' · '+attempts+' attempts':''}</small>${esc(q.q)}</div>${icon(right(q)?'check':'close')}</button>`}).join('')}</div>`
}
function retry(){
 const a=shuffle(s.ids.map(id=>bank[id]).filter(q=>!right(q)))
 const test=s.chapterTest
 if(test)return start(a,names[test.chapter]+' · '+chapterModes.weak,false,false,{chapter:test.chapter,mode:'weak'})
 start(a,'Retry missed')
}
installPracticeClock()
startNavigation()
