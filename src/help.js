// Only use the prompt and the task type here. Keep answers and explanations
// in the normal feedback step, including when a learner returns to a question.
const plainWords=[
 ['overtaking','passing another vehicle'],['continually','again and again'],['queues','lines of waiting vehicles'],
 ['permitted','allowed'],['prohibit','forbid'],['restriction','a limit on what you can do'],['exempt','not covered by this rule'],
 ['carriageway','the part of the road vehicles drive on'],['kerb','the raised edge of the road'],['footway','a path for people walking'],
 ['pedestrian','a person on foot'],['junction','a place where roads meet'],['lane','one strip of road for a line of vehicles'],
 ['hard shoulder','the emergency strip beside the traffic lanes'],['driveway','the way in or out of a property'],
 ['signalling','showing other people which way you plan to go'],['indicator','a flashing light that shows which way you plan to move'],
 ['dazzle','make it hard for someone to see because of bright light'],['visibility','how far you can see clearly'],
 ['rear','at the back'],['amber','yellow-orange'],['illuminated','lit up'],['stationary','not moving'],
 ['collision','a crash'],['reversing','driving backwards'],['approaching','coming closer'],['novice','new or inexperienced'],
 ['tread','the patterned part of a tyre that touches the road'],['towing','pulling another vehicle or trailer'],
 ['excluding','without counting'],['exceed','go above'],['mass','weight'],['solely','only'],['adequate','enough']
]
function wordHelp(q){
 if(q.group)return ''
 const words=plainWords.filter(([word])=>new RegExp('\\b'+word+'\\b','i').test(q.q)).slice(0,2)
 return words.map(([word,meaning])=>'<p><b>'+word+'</b> means '+meaning+'.</p>').join('')
}
function readingTip(q){
 const g=q.group||'',t=q.q
 if(q.type==='order')return 'Imagine the vehicles moving one at a time. Tap the first to cross, then the next, until every space is filled.'
 if(g==='crossmulti')return 'You are A. Which two drivers must you let go before you? Follow the arrows from your seat in A.'
 if(q.type==='multi')return 'Imagine you are driving here. What two things would help you deal with this situation safely? Choose both.'
 if(q.type==='image')return 'Find the picture that matches the words in quotation marks. Compare the shapes, colours and symbols.'
 if(q.pair)return 'Look at A and B separately. Which picture matches all the details in the question?'
 if(q.spot)return 'Look at the photo again. Which detail in the picture helps you answer the question?'
 if(g.startsWith('read'))return 'Imagine you pass this sign. Which sentence describes what it tells you?'
 if(g.startsWith('junction'))return /must .+give way/i.test(t)?'“Give way” means let the other driver go first. Does the driver named in the question have to wait?':'Follow each arrow. Which road user can go first?'
 if(g.startsWith('measure'))return '“Prohibit” means “do not allow”. Compare the measurement in the question with the number on the sign. Does the sign stop you entering?'
 if(g.startsWith('timeGap'))return 'How far does the vehicle move in the number of seconds shown? Use the speed and the time. Give the distance in whole metres.'
 if(g==='gap')return 'Imagine the vehicle ahead passes a tree. Would it take you at least two seconds to reach that tree?'
 if(g==='stopping')return 'Is there enough clear road for the car to stop? Look at the distance travelled while reacting and the distance travelled while braking.'
 if(g==='disc')return /arrival time/i.test(t)?'Which time can you put on the parking disc when you arrive? You are looking for the start time.':'When does your allowed parking time end? Look for the time you must leave.'
 if(g.startsWith('park'))return 'What do you want to do here? Look for “park” or “stop”. Then check how far you are from the place named in the question.'
 if(g==='fog')return 'Are you allowed to turn on the fog light at the back of your car? Check the weather and how far you can see.'
 if(g==='licenceCalc')return 'The two weights are the most the car and trailer are allowed to weigh when loaded. Which licence covers them together?'
 if(g.startsWith('access'))return 'Is this vehicle fast enough to be allowed on this type of road? Look at the fastest speed the vehicle can and may reach.'
 if(g.startsWith('motor'))return q.type==='number'?'How fast are you allowed to drive here, at the time shown, with this vehicle?':'“Exceed” means “go above”. Is the speed in the question higher than the limit for this vehicle at this time?'
 if(q.unit==='km/h')return 'What is the highest speed allowed for this vehicle on this type of road? Enter the speed in kilometres per hour.'
 if(t.startsWith('After overtaking,'))return 'You have passed another car. There is space on your right. Which lane should you drive in now?'
 if(t.startsWith('There are queues in all three lanes'))return 'Cars are waiting in all three lanes. Do you have to keep moving back to the lane on the far right?'
 if(t.startsWith('At night on a lit city street'))return 'It is dark but there are street lights. Which front lights do you normally use when another vehicle comes towards you?'
 if(/count as parking|is that parking/i.test(t))return 'You have stopped the car. Look at why you stopped and what the passenger is doing. Is this called parking?'
 if(/\bmust\b/i.test(t))return '“Must” asks what you have to do. Read the situation again and look for the action that is required.'
 if(/\bmay\b/i.test(t))return '“May” asks what you are allowed to do. Look at who is involved and where they are.'
 if(/\bminimum\b/i.test(t))return '“Minimum” means the smallest amount. What is the lowest value that meets the requirement?'
 if(/\bmaximum\b/i.test(t))return '“Maximum” means the highest value. Check what is being measured and which vehicle the question is about.'
 if(/\bshould\b/i.test(t))return 'Picture yourself in this situation. Which action would you choose? Read each option as if you were about to do it.'
 return 'Read the question in two parts. Who or what is it about? Then read the last sentence again to find out what you need to decide.'
}

function helpMarks(){
 // Keep timed requests inside the exam until it is submitted.
 return s.exam&&!reviewing?s.unclear:db.unclear
}
function questionHelp(q){
 const marked=helpMarks()?.[q.id]
 const timed=s.exam&&!reviewing
 if(!marked)return button('I don’t understand the question','setHelp(true)','helpToggle','','id="helpToggle"')
 const note=!storageOK?'Kept only until you reload or close this page.':
  timed?'Marked for review after the exam. The clock is still running.':'Saved in Progress under “Questions I find difficult”.'
 const canSkip=!timed&&!reviewing&&!s.checked[q.id]&&!complete(q)&&activeIds().some(id=>id!==q.id&&!s.checked[id])
 return '<div class="helpNote">'+(timed?'':'<strong>How to read this question</strong><p>'+esc(readingTip(q))+'</p>'+wordHelp(q)+aiHelp(q))+
  '<small>'+note+'</small>'+button(timed?'Undo mark':'I understand now','setHelp(false)','text','','id="helpToggle"')+
  (canSkip?button('Skip for now','skipUnclear()','text'):'')+(timed?'':countChoice(q))+'</div>'
}
function setHelp(value){
 const target=s.exam&&!reviewing?s:db
 const q=current()
 if(value)(target.unclear??={})[q.id]=true
 else if(target.unclear)delete target.unclear[q.id]
 persist()
 if(value&&!(s.exam&&!reviewing))countHelp(q.id)
 // Leave the answer controls, including partial numeric input, intact.
 $('questionHelp').innerHTML=questionHelp(q)
 $('helpToggle').focus({preventScroll:true})
 if(value&&!s.exam)$('questionHelp').scrollIntoView({block:'nearest'})
}
function skipUnclear(){
 const ids=activeIds(),i=ids.indexOf(current().id)
 const next=ids.slice(i+1).concat(ids.slice(0,i)).find(id=>!s.checked[id])
 if(next!=null)jump(s.ids.indexOf(next))
}
function difficultQuestions(){
 return bank.filter(q=>db.unclear?.[q.id])
}
function helpRow(){
 const list=difficultQuestions()
 if(!list.length)return savedRow('help','Resume question help')
 return '<section class="helpList"><h2>Questions I find difficult</h2>'+
  (db.runs.help?savedRow('help','Resume question help'):
   '<p>'+list.length+' '+(list.length===1?'question':'questions')+' marked by you. Choose “I understand now” to remove a question from this list.</p>'+
    button('Practise these questions',"start(difficultQuestions(),'Question help')",'outline'))+'</section>'
}

function questionHelpPage(){
 nav('progress',{page:'questionHelp',path:'question-help',title:'Question help'})
 root.innerHTML='<article class="card helpPage"><h1>Question help</h1><p>Stuck on a word or unsure what a question is asking? Choose <b>I don’t understand the question</b> under it. You can read a tip, try simpler wording or take the question to Gemini.</p>'+
  '<p>In a timed mock exam, mark the question and get help after you submit.</p>'+
  (helpRow()||'<p>Your difficult questions will appear here and in Progress.</p>')+
  (db.runs.quick?savedRow('quick','Resume quick practice'):button('Start 10 questions','begin(0,10)','primary','play'))+
  button('Go to Progress','progress()','text')+'</article>'
}

// Only public question wording goes into an AI request. No options, answers,
// user input or session context. Never guess what a missing illustration shows.
function tutorPrompt(q){
 return 'I am studying Dutch car theory in English. Rewrite the question below in simple English. Keep every number, unit, condition and negative. Explain up to two difficult words. Do not solve it or hint at the answer. Ask me one short question to check my understanding. '+
  (q.art?'If you need the picture, ask me to attach a cropped screenshot. Do not guess what it shows. ':'')+
  'Use my study notes if available.\n\n'+q.q
}
function aiHelp(q){
 return '<details class="helpAI" ontoggle="checkLocalAI(this)"><summary>Get help with AI</summary>'+
  '<div hidden class="localAI">'+button('Simplify on this device','simplifyHere(this)','outline')+
  '<p role="status"></p></div><p>Copy this message into your usual Gemini chat. You decide what to send. AI can make mistakes.</p>'+
  '<textarea aria-label="Message for Gemini" readonly rows="4">'+esc(tutorPrompt(q))+'</textarea>'+
  button('Copy message','copyTutor(this)','text')+link('https://gemini.google.com/app','Open Gemini')+
  '<small role="status"></small></details>'
}
async function copyTutor(btn){
 const box=btn.parentNode.querySelector('textarea'),status=btn.parentNode.querySelector('small')
 try{
  await navigator.clipboard.writeText(box.value)
  status.textContent='Copied. Open your Gemini chat, paste and send.'
 }catch{
  box.focus();box.select()
  status.textContent='Copy the selected text, then paste it in Gemini.'
 }
}
const localOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]}
async function checkLocalAI(details){
 if(!details.open||typeof LanguageModel==='undefined')return
 try{
  // Avoid a model download or permission prompt on devices without the model.
  if(await LanguageModel.availability(localOptions)==='available')details.querySelector('.localAI').hidden=false
 }catch{}
}
async function simplifyHere(btn){
 if(!s||s.exam&&!reviewing||!btn.isConnected)return
 const q=current(),output=btn.nextElementSibling
 let session
 btn.disabled=true
 output.textContent='Rewriting on this device…'
 try{
  session=await LanguageModel.create(localOptions)
  if(!btn.isConnected)return
  const text=await session.prompt('Rewrite only the wording of this English practice question in one or two short sentences. Preserve all numbers, units, negatives and conditions. Do not answer, add facts, or describe a picture.\n\n'+q.q)
  if(!text.trim()||text.length>650)throw Error()
  output.textContent='AI suggestion · '+text.trim()
 }catch{output.textContent='On-device help is unavailable. You can still copy the message below.'}
 finally{session?.destroy();btn.disabled=false}
}

function allowCounter(){
 return typeof location!=='undefined'&&location.origin==='https://freedrivingtheory.nl'&&
  typeof navigator!=='undefined'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'
}
function countChoice(q){
 if(!allowCounter())return ''
 return '<label class="countChoice"><input type="checkbox" '+(db.shareHelp?'checked ':'')+
  'onchange="changeHelpCounts(this.checked,'+q.id+')"> Allow anonymous help counts for this and future questions</label>'
}
function changeHelpCounts(allow,id){
 db.shareHelp=allow
 save()
 if(allow&&id!=null)countHelp(id)
}
const countedHelp=new Set()
function countHelp(id){
 if(!allowCounter()||db.shareHelp!==true||!Number.isInteger(id)||!bank[id])return
 const number=id+1
 if(countedHelp.has(number))return
 try{
  const marker='fdt-help-v1-'+number
  if(sessionStorage.getItem(marker))return
  sessionStorage.setItem(marker,'1')
  countedHelp.add(number)
  fetch('https://irsdzfyfuvlxmlxtwxbi.supabase.co/functions/v1/rijlab-help',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
   headers:{'content-type':'application/json','x-site-key':'fdt-help-v1'},body:JSON.stringify(number)
  }).catch(()=>{})
 }catch{} // Storage restrictions and network failures must never block practice.
}
