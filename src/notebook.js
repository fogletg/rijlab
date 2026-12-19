// The same original artwork is used on the question, printed sheet and MCP card.
function tutorCue(q){
 if(q.type==='image')return 'Compare the shapes, borders and symbols. Which tiny detail differs?'
 if(q.clip){
  if(q.group.startsWith('junctionyield'))return 'Find the white triangles in the highlighted rows. Which approach do their tips face?'
  if(q.group.startsWith('junctiondirt'))return 'Compare the road surfaces. Which road has a loose brown surface?'
  if(q.group==='junctionturn')return 'Trace the two arrows. Who continues straight on the same road?'
  if(q.group==='junctiontram')return 'Follow the rails. Which road user is on them?'
  return 'Trace each arrow from the driver’s seat. Check the road surface and markings before comparing directions.'
 }
 if(q.pair)return 'Compare A and B. What changes between the two pictures?'
 if(q.spot)return 'Describe the hazard or marking in the picture before choosing an action.'
 if(q.group?.startsWith('read'))return 'Look at the sign itself. Describe its shape, colour and symbol.'
 if(q.type==='number')return 'Name the quantity and unit you need. Which numbers in the question affect it?'
 if(q.type==='multi')return 'Test each choice separately. Which two fit every detail in the question?'
 return 'Which words describe the situation? Use the question and any signs or measurements. Background photos are for context.'
}
function tutorVisual(q,highlight=false,choices=q.opts){
 if(q.type==='image')return '<div class="tutorSigns">'+choices.map(x=>'<div>'+pic(x)+'<b>'+esc(x)+'</b></div>').join('')+'</div>'
 let html=q.art?.()||''
 if(highlight&&q.clip&&q.group.startsWith('junctionyield')){
  const marks=q.group.endsWith('A')?[[514,416,69,18],[398,212,56,14]]:[[318,350,28,51],[570,261,21,42]]
  html=html.replace('</svg>',marks.map(([cx,cy,rx,ry])=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffe443" stroke-width="6"/>`).join('')+'</svg>')
 }
 return html
}
function tutorScene(q){
 const h=q.art?.()||''
 if(q.clip)return (h.match(/aria-label="([^"]+)"/)?.[1]||'')+(q.group==='junctiondirtA'?' Vertical road unpaved.':q.group==='junctiondirtB'?' Horizontal road unpaved.':'')
 if(q.pair)return pairs[Number(q.group.slice(4))].slice(1,3).map(([,code,note],i)=>'AB'[i]+' '+[code,note].filter(Boolean).join(', ')).join('. ')
 if(q.type==='image')return 'Compare the sign codes in the picture.'
 if(q.group?.startsWith('read'))return 'Dutch sign '+q.group.slice(4)
 if(q.spot)return h.match(/aria-label="([^"]+)"/)?.[1]||''
 return h.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
}
const notebookGuide='Use this example alongside my existing notebook sources. In simple English, ask one question at a time and wait. First ask what I notice. Give a hint only if I need it. After I answer, explain the key detail, cite the source and try a different example from my notes. If sources disagree, show both and ask me to check the original rule. Do not invent details or redraw the scene.'
function tutorPrompt(q,checked,options){
 const u=courseByQuestion[q.id]
 return [notebookGuide,`Free Driving Theory | Lesson ${u.index+1} | ${u.title} | #${q.id+1}`,q.q,tutorScene(q),options?.join(' / ')||q.unit,
 'If the picture is missing, ask me for the question sheet before interpreting it.',
 ...(checked?['My answer: '+format(q,response(q)),'Course answer: '+format(q,q.ans),q.why,q.src]:[])].filter(Boolean).join('\n')
}
function notebookCopy(text,label){
 return `<details class="tutorCopy" ontoggle="if(this.open)this.querySelector('textarea').value=this.querySelector('textarea').defaultValue"><summary>${label}</summary><p>Review the text, then paste it into your existing notebook chat. Nothing is sent automatically.</p>
 <textarea readonly aria-label="Text for my notebook" rows="6">${esc(text)}</textarea>
 ${button('Copy text','copyTutorText(this)','outline')}<small role="status"></small></details>`
}
async function copyTutorText(el){
 const area=el.parentElement.querySelector('textarea'),status=el.nextElementSibling
 try{await navigator.clipboard.writeText(area.value);status.textContent='Copied. Paste into your notebook chat.'}
 catch{area.focus();area.select();status.textContent='Text selected. Use your device’s Copy command.'}
}
let tutorVoice=null
function stopTutorVoice(){
 if(tutorVoice){window.speechSynthesis.cancel();tutorVoice=null}
}
function speakTutor(el){
 if(tutorVoice){stopTutorVoice();el.textContent='Read aloud';return}
 const speech=new SpeechSynthesisUtterance(el.closest('.tutor').querySelector('.spoken').textContent)
 speech.lang='en-GB';speech.rate=.88;tutorVoice=speech
 speech.onend=speech.onerror=()=>{if(tutorVoice===speech)tutorVoice=null;el.textContent='Read aloud'}
 el.textContent='Stop reading';window.speechSynthesis.speak(speech)
}
function tutorPanel(q,checked){
 const u=courseByQuestion[q.id],opts=s.options[s.i]
 return `<details class="tutor" ontoggle="if(!this.open)stopTutorVoice()"><summary>Help me understand</summary>
 <p class="spoken">${esc(q.q)} ${esc(tutorCue(q))}${checked?' '+esc(q.why):''}</p>
 <div class="scene tutorArt">${tutorVisual(q,true,opts)}</div>
 ${checked?`<details><summary>Try a different situation</summary><p>${esc(u.ask)}</p><details><summary>Check my reasoning</summary><p>${esc(u.answer)}</p></details></details>`:''}
 ${typeof window!=='undefined'&&window.speechSynthesis?button('Read aloud','speakTutor(this)','outline'):''}
 ${button('Print or save picture as PDF',"printTutor('question')",'outline')}
 ${notebookCopy(tutorPrompt(q,checked,opts),checked?'Review my answer in Gemini':'Ask Gemini for a hint')}
 </details>`
}
function notebookProgress(){
 const ids=bank.filter(q=>db.seen[q.id]?.misses>0).sort((a,b)=>db.seen[b.id].misses-db.seen[a.id].misses).slice(0,5)
 if(!ids.length)return ''
 return notebookCopy([notebookGuide,'Practise these topics, starting with the first. The numbers are question IDs and recent mistakes.',
 ...ids.map(q=>`#${q.id+1} | Lesson ${courseByQuestion[q.id].index+1} | ${courseByQuestion[q.id].title} | missed ${db.seen[q.id].misses}`)].join('\n'),'Review my weak spots in Gemini')
}
function notebookLesson(u){
 return `<details class="tutor"><summary>Study this chapter in Gemini</summary>
 <p>Save the chapter as a PDF. Open your current notebook and choose <b>Add sources</b> to upload it. Keep your other sources selected.</p>
 ${button('Print or save chapter as PDF',"printTutor('chapter',"+u.chapterIndex+")",'outline')}
 ${notebookCopy(notebookGuide+'\nStart with lesson '+(u.index+1)+', '+u.title+'.','Copy a study prompt')}</details>`
}
function tutorSheet(u,q,checked=true,opts=q.opts?.slice().sort(),lesson=true){
 const choiceText=q.type==='image'?'':opts?.length?opts.join('   /   '):q.unit
 const solution=(q.type==='image'?q.ans+' · ':'')+format(q,q.ans)
 const dense=lesson&&(u.rule+u.change+u.ask+u.answer+q.q+q.why+choiceText).length>1020
 return `<article class="sheetLesson${dense?' dense':''}"><header>FREE DRIVING THEORY &nbsp; / &nbsp; ${esc(names[u.chapterIndex])} <span>Lesson ${u.index+1} &nbsp; · &nbsp; #${q.id+1}</span></header>
 <h1>${esc(lesson||checked?u.title:'Look at the situation')}</h1>
 ${lesson?'<div class="terms">'+esc(u.terms)+'</div>':''}
 <h2>${esc(q.q)}</h2>
 <div class="scene tutorArt">${tutorVisual(q,true,opts)}</div>
 <div class="sheetOptions">${esc(choiceText||'')}</div>
 <p><b>Look first</b> &nbsp; ${esc(tutorCue(q))}</p>
 ${checked?`<div class="key"><b>Check your answer &nbsp; · &nbsp; ${esc(solution)}</b><p>${esc(q.why)}</p></div>`:''}
 ${lesson?`<p>${esc(u.rule)}</p><p>${esc(u.change)}</p><h3>Change one detail</h3><p>${esc(u.ask)}</p><p><b>Why</b> &nbsp; ${esc(u.answer)}</p>`:''}
 <footer>${checked?`<a href="${esc(q.src)}">Practice source · ${esc(q.src.split('/')[2])}</a>`:'Try the question before checking the answer.'} <span>Independent practice · Illustrations may be AI generated</span></footer></article>`
}
function notebookPages(units){
 return units.map(u=>{
  const pool=u.ids.map(i=>bank[i]),q=pool.find(x=>x.clip||x.pair||x.spot||x.type==='image')||pool[0]
  return tutorSheet(u,q)
 }).join('')
}
function printTutor(mode,n){
 if(s?.exam&&!reviewing&&mode==='question')return
 const q=mode==='question'?current():null
 const html=q?tutorSheet(courseByQuestion[q.id],q,reviewing||!!s.checked[q.id],s.options[s.i],false):notebookPages(courseByChapter[n])
 document.getElementById('tutorPrint')?.remove()
 const box=document.createElement('div')
 box.id='tutorPrint';box.innerHTML=html;document.body.appendChild(box)
 window.addEventListener('afterprint',()=>box.remove(),{once:true})
 window.print()
}
