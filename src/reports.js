// Only attach the displayed response when the learner opts in after grading.
const officialReports=typeof location!=='undefined'&&location.origin==='https://freedrivingtheory.nl'
const reportEndpoint=officialReports?'https://irsdzfyfuvlxmlxtwxbi.supabase.co/functions/v1/rijlab-feedback':'/api/reports'
const sentReports=new Set()
function reportLink(q,graded=false){
 if(sentReports.has(q.id))return '<div class="reportThanks" role="status">'+icon('check')+'Report sent. Thank you!</div>'
 return button(graded?'Report wrong answer':'Report a mistake','openReport('+q.id+(graded?',true':'')+')','text reportLink','flag','id="reportQuestion"')
}

function openReport(id,graded=false){
 const q=id===null?null:bank[id]
 const afterCheck=!!(graded&&q&&s&&current()===q&&(reviewing||s.checked[id]))
 const answer=afterCheck&&complete(q)?format(q,response(q)):''
 const title=q?'Report a mistake':'Send feedback'
 if(location.protocol==='file:'){
  modal('<h2>'+title+'</h2><p>This copy is offline. Open the online version of your course to send feedback.'+(q?' Include question #'+(id+1)+'.':'')+'</p>')
  return
 }
 const options=[['answer','The answer looks wrong'],['picture','The picture looks wrong'],['unclear','The question is confusing'],['explanation','The explanation is unclear']]
 modal(`<div class="reportForm">
  <h2 id="reportTitle">${title}</h2>
  ${q?`<p class="reportContext"><b>Question #${id+1} included</b><span> · ${esc(q.chapter)}</span></p>
  ${s.exam&&!reviewing?'<p class="danger">The exam clock is still running.</p>':''}
  <fieldset><legend>What’s wrong? <span>(optional)</span></legend>
   ${options.map(([value,label])=>`<label><input type="radio" name="reason" value="${value}" ${afterCheck&&value==='answer'?'checked':''}>${label}</label>`).join('')}
  </fieldset>
  ${answer?`<label class="shareAnswer"><input id="includeAnswer" type="checkbox">Include my answer (${esc(answer)})</label>`:''}`:''}
  <label for="reportNote">${q?'Add a note <span>(optional)</span>':'What would you like us to know?'}</label>
  <textarea id="reportNote" rows="2" maxlength="400" aria-describedby="reportHint"></textarea>
  <p id="reportHint">${officialReports?'Private report. Our team uses AI to check it.':'Private report.'} Leave out personal details.</p>
  <p id="reportStatus" role="status"></p>
  <div class="reportActions">${button(q?'Send report':'Send feedback','','primary','','id="reportSend"')}${button('Cancel','dialog.close()','text')}</div>
 </div>`)
 dialog.setAttribute('aria-labelledby','reportTitle')
 dialog.addEventListener('close',()=>dialog.removeAttribute('aria-labelledby'),{once:true})
 const send=$('reportSend'),status=$('reportStatus'),note=$('reportNote')
 // Reuse the token if delivery succeeded but the browser missed the response.
 let previous,token
 send.onclick=async()=>{
  if(send.disabled)return
  const reason=q?dialog.querySelector('input[name="reason"]:checked')?.value||'check':'general'
  const attach=answer&&$('includeAnswer').checked
  const message=(attach?'My answer: '+answer+'\n':'')+note.value.trim()
  if(message.length>400){status.textContent='Please shorten your note by '+(message.length-400)+' characters to include your answer.';note.focus();return}
  if(!q&&!message){status.textContent='Write a short note first.';note.focus();return}
  const key=JSON.stringify([reason,message])
  if(previous!==key){token=typeof crypto.randomUUID==='function'?crypto.randomUUID():crypto.getRandomValues(new Uint8Array(16)).reduce((str,n,i)=>str+([4,6,8,10].includes(i)?'-':'')+n.toString(16).padStart(2,'0'),'');previous=key}
  const controls=dialog.querySelectorAll('input,textarea,button')
  controls.forEach(el=>el.disabled=true)
  dialog.oncancel=e=>e.preventDefault()
  status.textContent='Sending…'
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000)
  try{
   const response=await fetch(reportEndpoint,{method:'POST',credentials:'omit',redirect:'error',
    headers:{'Content-Type':'application/json','X-Report':'1'},signal:controller.signal,
    body:JSON.stringify({token,question:q?id+1:null,reason,note:message})})
   if(response.status===429){status.textContent='Too many reports. Try again later.';return}
   if(!response.ok||(await response.json()).received!==true)throw Error()
   if(q)sentReports.add(id)
   if(!send.isConnected||!dialog.open)return
   if(q){
    dialog.close()
    const el=$('reportQuestion')
    if(el&&current()?.id===id){el.outerHTML=reportLink(q);const thanks=document.querySelector('.reportThanks');thanks.tabIndex=-1;thanks.focus({preventScroll:true})}
   }else{
    dialog.removeAttribute('aria-labelledby')
    modal('<h2>Feedback sent</h2><p>Thank you for helping us improve.</p>'+button('Done','dialog.close()','primary'))
   }
  }catch{
   status.textContent='We couldn’t confirm delivery. Check your connection and try again.'
   send.textContent='Try again'
  }finally{
   clearTimeout(timeout)
   controls.forEach(el=>el.disabled=false)
   dialog.oncancel=null
  }
 }
}
