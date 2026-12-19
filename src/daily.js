// Practice sessions never leave the browser. Shared prompts contain public material only.
const dayKey=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
const dayText=n=>new Date(n*86400000).toISOString().slice(0,10)
const dailyLink=n=>location.origin+'/#daily-'+dayText(n)
const dailyPool=bank.filter(q=>q.id<264&&q.type==='choice'&&!q.clip&&!q.pair&&!q.spot&&!/\b(this|shown|here|pictured|above|below|illustration|these|picture|diagram|sign shown)\b/i.test(q.q))
function dailySet(n){
 const out=[bank[536+n%152]],topics=new Set(['Priority'])
 const pool=dailyPool
 for(let k=0;k<pool.length&&out.length<5;k++){
  const item=pool[(n*17+k*37)%pool.length]
  if(!topics.has(item.cat)){out.push(item);topics.add(item.cat)}
 }
 if(out.length!==5)throw Error('Missing daily questions')
 return out
}
function dailyBegin(day){
 const title='Daily five · '+dayText(day)
 if(db.runs.daily?.title===title)return resume('daily')
 start(dailySet(day),title)
}
function dailyPrompt(day){
 const set=dailySet(day)
 let text='Coach me for 15 minutes on Dutch car theory. Ask these five questions one at a time, wait for me to answer, explain with the key, then retry mistakes. Hide the key until I answer. This is independent beta material.\n'
 for(const [i,q] of set.entries()){
  const scene=q.clip?q.art().match(/aria-label="([^"]+)"/)[1]+' · ':''
  text+='\n'+(i+1)+'. '+scene+q.q+'\n'+shuffle(q.opts).join(' / ')+'\n'
 }
 return text+'\nAnswer key for the coach\n'+set.map((q,i)=>(i+1)+'. '+[q.ans].flat().join(' → ')+'. '+q.why+' '+q.src).join('\n')+'\nFreeDrivingTheory.nl · '+dailyLink(day)
}
function saveLocal(name,type,data){
 const el=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}))
 el.href=url;el.download=name;document.body.appendChild(el);el.click();el.remove()
 setTimeout(()=>URL.revokeObjectURL(url),20000)
}
function calendarData(now,time){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Choose a time')
 const stamp=now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const first=dayKey(now)+(time<=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')?1:0)
 const escIcs=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Free Driving Theory//Daily five//EN','CALSCALE:GREGORIAN']
 for(let n=first;n<first+30;n++){
  let when=dayText(n).replaceAll('-','')+'T'+time.replace(':','')+'00'
  const note=dailyLink(n)+'\nOpen the link to see the picture, choices and explanations.\n\n'+dailySet(n).map((q,i)=>(i+1)+'. '+(q.clip?q.art().match(/aria-label="([^"]+)"/)[1]+'. ':'')+q.q).join('\n')
  lines.push('BEGIN:VEVENT','UID:daily-five-'+n+'@freedrivingtheory.nl','DTSTAMP:'+stamp,'DTSTART:'+when,'DURATION:PT15M','SUMMARY:Dutch driving theory · Daily five','TRANSP:TRANSPARENT','URL:'+dailyLink(n),'DESCRIPTION:'+escIcs(note),'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Time for five driving theory questions','END:VALARM','END:VEVENT')
 }
 lines.push('END:VCALENDAR')
 return lines.map(line=>{
  let len=0,out=''
  for(const c of line){let size=new TextEncoder().encode(c).length;if(len+size>74){out+='\r\n ';len=1}out+=c;len+=size}
  return out
 }).join('\r\n')+'\r\n'
}
function downloadPlan(){
 const el=$('practice-time')
 if(!el.reportValidity())return
 saveLocal('driving-theory-30-days.ics','text/calendar;charset=utf-8',calendarData(new Date(),el.value))
 $('plan-status').textContent='Open the downloaded file in your calendar or import it once. Check that alerts are enabled.'
}
async function copyDaily(day){
 const el=$('daily-text');el.hidden=false;el.value=dailyPrompt(day)
 el.focus();el.select()
 try{await navigator.clipboard.writeText(el.value);$('copymsg').textContent='Copied. Paste into your AI assistant.'}
 catch{$('copymsg').textContent='Copy the selected text and paste into your AI assistant.'}
}
function dailyTools(){
 const day=dayKey(new Date()),body=encodeURIComponent('Try five free Dutch driving theory questions with me. '+dailyLink(day))
 showSetup('dailySetup','daily','Daily five',`<h1>Five questions a day</h1><p>Allow ten minutes to answer and five to revisit mistakes. A new set is ready each day.</p>
 ${button('Practise today','dailyBegin('+day+')','primary')}
 <h3>Set a calendar reminder</h3><p>Import 30 daily sessions with the questions and a practice link. Alerts depend on your calendar settings. No sign-up or email list.</p>
 <label>Local time <input id="practice-time" type="time" required value="09:00"></label>
 ${button('Download calendar','downloadPlan()','outline')}<p role="status" id="plan-status"></p>
 <h3>Practise with your AI assistant</h3><p>Copy today’s questions and answer key as a tutoring prompt. Only public study material is included.</p>
 ${button('Copy AI prompt','copyDaily('+day+')','outline')}<p role="status" id="copymsg"></p><textarea id="daily-text" readonly hidden rows="4" style="width:100%" aria-label="AI practice prompt"></textarea>
 <h3>Invite a study partner</h3><p><a href="https://wa.me/?text=${body}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a> · <a href="mailto:?subject=Daily%20five&amp;body=${body}">Share by email</a></p><p>Review the draft and choose who receives it.</p>`)
}
function exportProgress(){
 saveLocal('rijlab-progress-'+dayText(dayKey(new Date()))+'.json','application/json',JSON.stringify({format:'rijlab-progress-v2',progress:db}))
}
function checkedBackup(raw){
 const check=ok=>{if(!ok)throw Error('Invalid study backup')}
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
 const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const validId=n=>integer(n,bank.length-1)
 const validTitle=t=>typeof t==='string'&&t.length<100&&!/[<>&"'\u0000-\u001f]/.test(t.replaceAll(' & ',' '))
 const pairs=(o,max,fn)=>{check(object(o));for(const [k,v] of Object.entries(o)){check(String(+k)===k&&integer(+k,max));fn(+k,v)}}
 check(raw.length<1500000)
 const pack=JSON.parse(raw)
 check(['rijlab-progress-v1','rijlab-progress-v2'].includes(pack.format)&&object(pack.progress))
 const x=pack.progress,y=empty()
 check(x.routeVersion==null||x.routeVersion===2)
 const legacy=x.routeVersion==null,limit=legacy?oldTopics.length-1:names.length-1
 if(legacy)delete y.routeVersion
 if(x.plan!=null)y.plan=validatePlan(x.plan,check,object,integer)
 pairs(x.seen,bank.length-1,(id,v)=>{check(object(v)&&typeof v.last==='boolean'&&integer(v.count,1e8));check(integer(v.misses??0,v.count));y.seen[id]={last:v.last,count:v.count,misses:v.misses??0}})
 const bools=(o,max)=>{let b={};pairs(o,max,(id,v)=>{check(typeof v==='boolean');if(v)b[id]=true});return b}
 y.units=bools(x.units||{},courseUnits.length-1)
 if(x.previousRoute){
  check(!legacy&&object(x.previousRoute))
  y.previousRoute={studied:bools(x.previousRoute.studied,12),checkpoints:bools(x.previousRoute.checkpoints,12)}
 }
 if(x.lastUnit!=null){check(integer(x.lastUnit,courseUnits.length-1));y.lastUnit=x.lastUnit}
 if(x.lastChapter!=null){check(integer(x.lastChapter,limit));y.lastChapter=x.lastChapter}
 if(x.retryUnit!=null){check(integer(x.retryUnit,courseUnits.length-1));y.retryUnit=x.retryUnit}
 if(x.checkpoints)y.checkpoints=bools(x.checkpoints,limit)
 if(['plan','chapter','lesson','exam','quick','practice','visual','daily','reading'].includes(x.lastSlot))y.lastSlot=x.lastSlot
 y.flags=bools(x.flags,bank.length-1);y.studied=bools(x.studied||{},limit)
 check(Array.isArray(x.history)&&x.history.length<=100)
 y.history=x.history.map(({title,at,score,max,exam,mastery})=>{
  check(validTitle(title)&&integer(at,8640000000000000)&&integer(max,bank.length)&&max>0&&integer(score,max)&&typeof exam==='boolean')
  const entry={title,at,score,max,exam}
  if(mastery!=null){
   check(object(mastery)&&!exam&&score===max)
   const {rounds,attempts}=mastery
   check(integer(rounds,1e8)&&rounds>0&&integer(attempts,max*rounds)&&attempts>=max+rounds-1)
   entry.mastery={rounds,attempts}
  }
  return entry
 })
 function checkedRun(run){
  const {title,exam,ids,i,answers,checked,flags,options,trial,end}=run
  check(validTitle(title)&&typeof exam==='boolean'&&Array.isArray(ids)&&ids.length>0&&ids.length<=bank.length&&ids.every(validId)&&new Set(ids).size===ids.length&&integer(i,ids.length-1))
  check(Array.isArray(trial)&&trial.length===(exam?2:0)&&new Set(trial).size===trial.length&&trial.every(k=>ids.includes(k)))
  check(exam?ids.length===52&&integer(end,8640000000000000):end===null)
  check(Array.isArray(options)&&options.length===ids.length)
  ids.forEach((id,j)=>{const a=options[j],opts=bank[id].opts||[];check(Array.isArray(a)&&a.length===opts.length&&new Set(a).size===a.length&&a.every(z=>opts.includes(z)))})
  let clean={}
  pairs(answers,bank.length-1,(id,a)=>{
   check(ids.includes(id));const q=bank[id]
   if(q.type==='number')check(typeof a==='string'&&/^\d{0,5}$/.test(a))
   else if(['multi','order'].includes(q.type))check(Array.isArray(a)&&a.length<=q.opts.length&&a.every(z=>z===null||q.opts.includes(z)))
   else check(q.opts.includes(a))
   clean[id]=a
  })
  const safe={title,exam,warm:false,ids,i,answers:clean,checked:bools(checked,bank.length-1),flags:bools(flags,bank.length-1),options,trial,end}
  if(run.warm){
   check(!exam&&!run.chapterTest&&ids.length===2&&[30,45].includes(run.minutes))
   safe.warm=true;safe.minutes=run.minutes
  }
  check(!exam||Object.keys(safe.checked).length===0)
  if(run.chapterTest!=null){
   const test=run.chapterTest
   check(object(test)&&!exam&&integer(test.chapter,limit)&&Object.hasOwn(chapterModes,test.mode))
   const {chapter,mode}=test
   const old=legacy?chapter:test.legacyTopic
   if(old!=null)check(integer(old,oldTopics.length-1)&&(legacy||defaultChapter[old]===chapter))
   const belongs=q=>old==null?q.chapter===names[chapter]:q.id<oldBankSize&&q.cat===oldTopics[old]
   const pool=bank.filter(belongs)
   const set=new Set(ids)
   check(ids.every(id=>belongs(bank[id]))&&Object.keys(safe.checked).every(id=>set.has(+id)&&completeAnswer(bank[id],clean[id])))
   check(mode==='mastery'?ids.length===pool.length:mode==='quick'?ids.length===Math.min(10,pool.length):true)
   safe.chapterTest={chapter,mode}
   if(!legacy&&old!=null)safe.chapterTest.legacyTopic=old
   if(mode==='mastery'){
    const {round,pending}=test
    check(integer(round,1e8)&&round>0&&Array.isArray(pending)&&pending.length>0&&pending.length<=ids.length&&pending.includes(ids[i]))
    const roundIds=new Set(pending),attempts={}
    check(roundIds.size===pending.length&&pending.every(id=>set.has(id)))
    pairs(test.attempts,bank.length-1,(id,n)=>{check(set.has(id)&&integer(n,round)&&n>0);attempts[id]=n})
    for(const id of ids){
     const checked=safe.checked[id]
     if(roundIds.has(id))check((attempts[id]||0)===round-(checked?0:1))
     else check(round>1&&checked&&isRight(bank[id],clean[id])&&attempts[id]>0&&attempts[id]<round)
    }
    Object.assign(safe.chapterTest,{round,pending,attempts})
   }
  }
  return safe
 }
 if(pack.format==='rijlab-progress-v1'){
  if(x.run){
   const run=checkedRun(x.run)
   y.runs[runSlot(run)]=run
  }
 }else{
  check(object(x.runs))
  for(const [slot,run] of Object.entries(x.runs)){
   const clean=checkedRun(run)
   check(runSlot(clean)===slot)
   y.runs[slot]=clean
  }
 }
 return upgradeRoute(y)
}
let pendingBackup=null
async function restorePreview(file){
 if(!file)return
 try{
  if(file.size>1500000)throw Error()
  pendingBackup=checkedBackup(await file.text())
  modal('<h2>Restore this backup?</h2><p>'+Object.keys(pendingBackup.seen).length+' questions practised · '+pendingBackup.history.length+' completed sessions.</p><p>This replaces progress in this browser, including all unfinished sets. Download your current backup first if you need it.</p>'+button('Download current backup','exportProgress()','outline')+button('Replace progress','restoreNow()','primary')+button('Cancel','pendingBackup=null;dialog.close()','text'))
 }catch{pendingBackup=null;modal('<h2>Could not open this backup</h2><p>Choose an original Free Driving Theory progress JSON file. Your progress has not changed.</p>')}
}
function restoreNow(){
 if(!pendingBackup)return
 try{localStorage.setItem(key,JSON.stringify(pendingBackup));db=pendingBackup;pendingBackup=null;storageOK=true;home()}
 catch{modal('<h2>Storage unavailable</h2><p>Allow browser storage before importing a backup.</p>')}
}
function backupTools(){
 modal('<h2>Move your progress</h2><p>Restore your learning plan, daily history, saved activities and up to 100 recent scores on this browser. Progress is local. Clearing site data or changing devices or domains starts a separate history.</p><p>Download a backup, then restore it on the other device or domain. Keep it private. There is no automatic cloud sync.</p>'+button('Download backup','exportProgress()','primary')+'<p><label>Restore a backup <input style="width:100%" type="file" accept=".json,application/json" onchange="restorePreview(this.files[0])"></label></p>')
}
