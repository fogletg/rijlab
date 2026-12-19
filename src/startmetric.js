// One coarse outcome per visible landing, measured from the first usable homepage.
// No identifiers, event stream, raw coordinates, URLs or study content.
function watchStart(send){
 if(typeof window==='undefined'||!window.requestAnimationFrame||location.origin!=='https://freedrivingtheory.nl'||
   location.hash||document.hidden||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!document.querySelector('.nextLesson'))return
 const layout=matchMedia('(max-width:760px)').matches?'compact':'wide'
 let first='none',done=false
 const start=performance.now()
 const timeout=setTimeout(()=>finish('no_start'),30000)
 function finish(outcome){
  if(done)return
  done=true
  clearTimeout(timeout)
  document.removeEventListener('click',click,true)
  document.removeEventListener('visibilitychange',hidden)
  window.removeEventListener('pagehide',leave)
  observer.disconnect()
  try{send([layout,first,outcome])}catch{}
 }
 function leave(){finish(performance.now()-start<5000?'left_early':'no_start')}
 function hidden(){if(document.hidden)leave()}
 function click(e){
  if(first!=='none')return
  const el=e.target.closest('button,a,summary')
  if(!el)return
  const action=el.getAttribute('onclick')||''
  if(el.closest('.nextLesson'))first=el.textContent.trim()==='Start first lesson'?'first_lesson':
   /^(Resume|Continue)/.test(el.textContent.trim())?'continue':'other_primary'
  else if(el.closest('.planTeaser'))first='plan'
  else if(el.closest('#morePractice'))first='options'
  else if(el.closest('.otherWays'))first='saved'
  else first=({'topicsView()':'chapters','guide()':'signs','progress()':'progress'})[action]||'other'
 }
 const content='main .focusLesson > p,main .question,main .lesson .unit[open]'
 const observer=new MutationObserver(()=>{
  if(!document.querySelector(content))return
  window.requestAnimationFrame(()=>{
   const ms=performance.now()-start
   if(!document.hidden&&document.querySelector(content))
    finish(ms<=5000?'within_5s':ms<=30000?'within_30s':'no_start')
  })
 })
 observer.observe(document.querySelector('main'),{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
 document.addEventListener('click',click,true)
 document.addEventListener('visibilitychange',hidden)
 window.addEventListener('pagehide',leave)
}
function sendStart(summary){
 fetch('https://irsdzfyfuvlxmlxtwxbi.supabase.co/functions/v1/rijlab-start',{
  method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
  headers:{'content-type':'application/json','x-site-key':'fdt-starts-v1'},
  body:JSON.stringify(summary)
 }).catch(()=>{})
}
