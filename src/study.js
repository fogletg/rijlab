function chapterStats(i) {
 const all=bank.filter(q=>q.cat===names[i]), tried=all.filter(q=>db.seen[q.id]), wrong=tried.filter(q=>!db.seen[q.id].last), correct=tried.length-wrong.length
 return {all,tried,wrong,correct}
}
const chapterModes={mastery:'Full chapter test',quick:'Random test',weak:'Weak spots'}
const chapterAttempts=test=>Object.values(test.attempts).reduce((sum,n)=>sum+n,0)
function masteryCount(run){
 return run.ids.filter(id=>run.checked[id]&&isRight(bank[id],run.answers[id])).length
}
function chapterResume(){return savedRow('chapter','Resume test')}
function chapterTest(i,mode){
 const {all,wrong}=chapterStats(i)
 if(mode==='weak'&&!wrong.length)return chapter(i)
 const pool=shuffle(mode==='weak'?wrong:all)
 const list=mode==='quick'?pool.slice(0,10):pool
 const test={chapter:i,mode}
 if(mode==='mastery')Object.assign(test,{round:1,pending:list.map(q=>q.id),attempts:{}})
 start(list,names[i]+' · '+chapterModes[mode],false,false,test)
}
function chapterTestPanel(i,stats){
 const {all,tried,wrong,correct}=stats
 const resume=db.runs.chapter?.chapterTest?.chapter===i?chapterResume():''
 const weakUnits=courseByChapter[i].map(u=>({u,count:u.ids.filter(id=>db.seen[id]?.last===false).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count)
 const testButton=(mode,label,cls='outline')=>button(label,`chapterTest(${i},&quot;${mode}&quot;)`,cls)
 return `<aside class="card studytools" id="chapterTests" aria-labelledby="chapterTestsTitle">
 <h2 id="chapterTestsTitle">Chapter tests</h2>
 <p>${correct} of ${all.length} correct on your latest answers</p>${track(correct,all.length)}
 <small>${all.length-tried.length} unseen · ${wrong.length} to retry</small>
 ${resume}
 <div class="chapterModes">
 <div>${testButton('mastery','Full chapter test','primary')}<small>All ${all.length} questions in random order. Repeat missed questions until every answer is correct.</small></div>
 <div>${testButton('quick','10 random questions')}<small>A short test with 10 different questions from this chapter.</small></div>
 <div>${wrong.length?testButton('weak','Test weak spots ('+wrong.length+')'):button('Test weak spots','','outline','','disabled')}<small>${wrong.length?'Practise questions you last answered incorrectly.':'Missed questions will appear here after you practise.'}</small></div>
 </div>
 ${weakUnits.length?`<details class="chapterWeak"><summary>Weak spots by lesson</summary><ul>${weakUnits.map(({u,count})=>`<li>${button(esc(u.title)+' · '+count+' to retry',`chapter(${i},${u.index})`,'text')}</li>`).join('')}</ul></details>`:''}
 ${i===0?button('Open sign guide','guide()','text','book'):''}</aside>`
}
function chapterCard(i) {
 const {all,tried,wrong,correct}=chapterStats(i)
 const active=db.runs.chapter?.chapterTest?.chapter===i
 return `<button class="chaptercard" onclick="chapter(${i})">${streetPhoto(teaching[i][0])}<span class="cap">Chapter ${i+1}</span><b>${names[i]}</b><span class="artmark">${pic(lessons[i][1])}</span>${track(correct,all.length)}<small>${correct} of ${all.length} correct · ${all.length-tried.length} unseen</small><small>${unitProgress(i)}</small><small class="retryline">${active?'Test in progress':correct===all.length?'All questions correct':wrong.length?wrong.length+' to review':db.lastChapter===i?'Last opened':''}</small></button>`
}
function topicsView(){
 nav('topicsView')
 const next=names.map((_,i)=>i).sort((a,b)=>chapterStats(b).wrong.length-chapterStats(a).wrong.length)[0]
 const focus=db.lastChapter??(chapterStats(next).wrong.length?next:names.findIndex((t,i)=>!db.studied?.[i]))
 root.innerHTML=`<div class="intro"><h1>Study by chapter</h1><span class="tag">${Object.keys(db.studied||{}).length} / 13 read</span></div>
 ${chapterResume()||(focus>=0?`<div class="resume"><div><b>${db.lastChapter===focus?'Last opened':chapterStats(focus).wrong.length?'Focus on':'Up next'} · ${names[focus]}</b><small>${unitProgress(focus)}</small></div>${button('Open chapter','chapter('+focus+')','primary','book')}</div>`:'')}
 <section class="card lessonfind"><label for="lessonSearch">Find a lesson in English or Dutch</label><input id="lessonSearch" type="search" placeholder="Try #537, fog, trailer or voorrang" oninput="lookupUnits()"><small>${courseUnits.length} lessons · ${Object.values(db.units||{}).filter(Boolean).length} read</small><div id="lessonHits" aria-live="polite"></div></section>
 ${courseUnits[db.lastUnit]?button('Continue · '+esc(courseUnits[db.lastUnit].title),'chapter('+courseUnits[db.lastUnit].chapterIndex+','+db.lastUnit+')','outline','book'):''}
 <section class="tiles chapters">${names.map((_,i)=>chapterCard(i)).join('')}</section>`
}
function lessonBody(i){
 const [title,code,caption,parts,ask,answer,source]=lessons[i]
 return `<div class="lessonintro"><div>${pic(code)}<small>${code} · ${caption}</small></div><h2>${title}</h2></div>
 ${chapterScene(i)}<div class="teach">${parts.map(([head,line])=>`<section><h3>${head}</h3><p>${line}</p></section>`).join('')}</div>
 <div class="worked"><span class="cap">Test yourself</span><p>${ask}</p><details><summary>Show explanation</summary><p>${answer}</p></details></div>
 <p class="references">${link(source,'Read the source')} · ${link(EN,'English traffic guide')}</p>`
}
function chapter(i,selected){
 nav('topicsView',{page:'chapter',path:'chapters/'+(i+1)+(selected>=0?'/lesson/'+(selected+1):selected===-2?'/tests':''),title:names[i],chapter:i,unit:selected})
 db.lastChapter=i
 save()
 const stats=chapterStats(i)
 root.innerHTML=`<div class="intro"><div><span class="cap">Chapter ${i+1} of 13</span><h1>${names[i]}</h1></div>${button('All chapters','topicsView()','text','grid')}</div>
 <div class="studygrid">${chapterTestPanel(i,stats)}<article class="card lesson"><div class="courseContinue"><strong>${unitProgress(i)}</strong>${button('Go to lessons','document.getElementById(&quot;reader&quot;).scrollIntoView()','text','book')}</div>
  <nav class="chapterMap" aria-label="Lessons in this chapter">${courseByChapter[i].map(u=>button(u.step+'. '+esc(u.title),'chapter('+i+','+u.index+')','text')).join('')}</nav>
 ${i===1?junctionLab():''}${lessonBody(i)}${unitReader(i,selected)}
 <div class="bar lessonend">${button(db.studied?.[i]?'Lesson read':'Mark as read','readLesson('+i+')',db.studied?.[i]?'outline good':'outline','check','id="readBtn"')}${button(i<12?'Next chapter':'All chapters',i<12?'chapter('+(i+1)+')':'topicsView()','text')}</div></article></div>`
 showAd()
 if(selected!=null)$(selected===-2?'chapterTests':selected<0?'reader':'unit'+selected)?.scrollIntoView?.({block:'start'})
}
function readLesson(i){
 db.studied ||= {};db.studied[i]=true;save()
 const el=$('readBtn');el.innerHTML=icon('check')+'Lesson read';el.className='outline good'
}
function studyInPlace(i){
 panel('summary','<span class="cap">Chapter '+(i+1)+'</span><h1>'+names[i]+'</h1>'+lessonBody(i)+button('Back to question','closePanel()','primary'))
}
function targetedHint(q,a){
 if(!complete(q))return 'No complete answer was submitted. Read the rule and try the question again.'
 if(q.type==='image')return 'You chose '+a+'. '+signMap[a][3]+' Look for '+q.ans+' here.'
 if(q.type==='order'){
 const j=q.ans.findIndex((x,k)=>x!==a[k])
 return 'At position '+(j+1)+', '+q.ans[j]+' goes before '+a[j]+'.'
 }
 if(q.type==='multi')return 'Replace “'+a.find(x=>!q.ans.includes(x))+'” with “'+q.ans.find(x=>!a.includes(x))+'”.'
 if(q.type==='number'){
 const diff=Math.abs(+a-Number(q.ans))
 return 'Your answer is '+diff+' '+q.unit+' too '+(+a>+q.ans?'high.':'low.')+(q.cat==='Safe distance'?' Convert km/h to metres per second before multiplying.':' Check both the road type and any vehicle restrictions.')
 }
 if(q.group==='fog')return 'Both conditions must hold. Check the weather first, then whether visibility is strictly below 50 metres.'
 if(q.group==='disc')return 'Check whether the question asks for the arrival time or the end of the allowed stay.'
 if(q.group==='licenceCalc')return 'Check the trailer’s rated mass first. Only then decide whether you need to add the two masses.'
 if(q.group?.startsWith('junction'))return 'Trace the paths from the drivers’ own seats. Check priority markings before applying the right-hand rule.'

 return ''
}
// Keep cues out of question markup until the normal answer reveal.
const signClues={
 A1:"Black digits inside a red circle.",
 A2:"Diagonal black lines cross the grey number.",
 A3:"White digits on a black display.",
 A4:"White digits on a blue square.",
 A5:"A red slash crosses the blue speed panel.",
 B1:"A yellow diamond marks the priority road.",
 B2:"Black stripes cross the yellow diamond.",
 B3:"A thin line crosses both sides of the thick line.",
 B4:"The short branch joins from the left.",
 B5:"The short branch joins from the right.",
 J8:"The two strokes of the black X are equally thick.",
 B6:"The triangle points down.",
 B7:"Look for eight sides and the word STOP.",
 F10:"A black bar separates STOP from the type of control.",
 C1:"The white centre is empty.",
 C2:"A white bar crosses a solid red disc.",
 C3:"A straight arrow sits on a blue square.",
 C4:"A horizontal arrow fills a blue rectangle.",
 C6:"Only a car appears inside the ring.",
 C12:"Look for both a motorcycle and a car.",
 C11:"Only a motorcycle appears inside the ring.",
 C10:"Look for the trailer and its tow bar.",
 C7:"Look for a lorry with a separate cab.",
 C7a:"Look for a bus with passenger windows.",
 C7b:"A lorry and a bus share one circle.",
 C22:"Look for the orange panel on the lorry.",
 C13:"Look for a moped inside a red ring.",
 C14:"Only a bicycle appears inside the red ring.",
 C15:"A moped and a bicycle share the red ring.",
 C16:"The walking person is inside a red ring.",
 C17:"The vehicle and trailer show which length to measure.",
 C18:"The arrows point in from the sides.",
 C19:"The arrows point in from above and below inside a red ring.",
 L1:"The clearance is shown between two bars on a blue panel.",
 C20:"Look for an axle with a wheel at each end.",
 C21:"Only the weight appears inside the circle.",
 D1:"White arrows form a circle on a blue disc.",
 J9:"Circular arrows inside a triangle warn of a roundabout ahead.",
 D2:"One arrow points diagonally down to the right.",
 D3:"Two arrows point down on opposite sides.",
 D4:"The straight arrow sits inside a circle.",
 D5:"A single arrow points right inside a circle.",
 D6:"One arrow goes straight and one goes right.",
 D7:"The arrows point left and right. Neither points straight ahead.",
 E1:"One diagonal red line crosses the blue disc.",
 E2:"Two red lines form an X.",
 E4:"Look for a single white P.",
 E5:"The word TAXI identifies the reserved space.",
 E6:"Look for the wheelchair symbol.",
 E7:"Look for the hand trolley carrying goods.",
 E12:"The plus sign links P and R.",
 E13:"Look for Carpool below the P.",
 F1:"The red vehicle on the left is a car.",
 F2:"Black stripes cross two grey cars.",
 F3:"The red vehicle on the left is a lorry.",
 F4:"Black stripes cross a grey lorry and car.",
 F5:"Your upward arrow is red inside a red ring.",
 F6:"Your upward arrow is white on a blue square.",
 J29:"Two black arrows point in opposite directions inside a triangle.",
 F7:"A red slash crosses an arrow that doubles back.",
 F8:"Black stripes cross a blank white circle.",
 F9:"White stripes cross a black display.",
 G1:"Look for two carriageways under a bridge.",
 G2:"A red slash crosses the motorway symbol.",
 G3:"A white car appears on a blue panel.",
 G4:"A red slash crosses the white car.",
 G5:"Look for people and a house in the street scene.",
 G6:"A red slash crosses the street scene.",
 H1:"A place name appears on a blue panel.",
 H2:"A red slash crosses the place name.",
 G7:"A white pedestrian appears on a blue disc.",
 G8:"A red slash crosses the blue footpath sign.",
 G11:"A bicycle appears alone on a blue disc.",
 G12:"A red slash crosses the bicycle on the disc.",
 G12a:"A moped and bicycle share a blue disc.",
 G12b:"A red slash crosses both symbols.",
 G13:"Look for the word fietspad on a rectangle.",
 G14:"A red slash crosses the word fietspad.",
 J24:"A bicycle appears inside a warning triangle.",
 J1:"Two bumps form a wavy surface.",
 J38:"Look for one rounded hump.",
 J39:"A vertical post rises out of the road.",
 J2:"Trace the line from the bottom. It bends once to the right.",
 J3:"Trace the line from the bottom. It bends once to the left.",
 J4:"The line bends right first and then changes direction.",
 J5:"The line bends left first and then changes direction.",
 J6:"Read from left to right. The slope rises.",
 J7:"Read from left to right. The slope falls.",
 J10:"Look for a fence inside the triangle.",
 J12:"Look for one red and white cross.",
 J13:"Extra arms appear below the cross.",
 J14:"Look for the front of a tram.",
 J15:"A raised bridge deck points up over water.",
 J26:"A car approaches the edge of the water.",
 J16:"Look for a worker with a shovel.",
 J21:"Two figures of different heights appear together.",
 J23:"A person walks without crossing stripes.",
 J17:"Both edges bend inward.",
 J18:"Only the right edge bends inward.",
 J19:"Only the left edge bends inward.",
 J20:"Skid marks trail behind the car.",
 J36:"Look for a snowflake.",
 J22:"A triangle warns of a zebra crossing ahead.",
 L2:"A blue square marks the crossing here. Look for the person on the stripes.",
 J30:"Look for the wings of an aircraft.",
 J31:"A windsock extends from a pole.",
 J32:"Three lights are stacked vertically.",
 J33:"Several cars form a queue.",
 J37:"An exclamation mark warns of a danger. Check for an extra plate.",
 L5:"Follow the left arrow. It bends towards the straight arrow because the left lane ends.",
 L7:"Both arrows continue straight on either side of the dashed line.",
 L8:"The red bar crosses the top of the white line. You can enter this road, but you cannot drive through it.",
 L9:"The red bar ends the branch on the right. You can enter that side road, but you cannot drive through it. The road straight ahead continues.",
 L13:"Look for the dark arch of the tunnel entrance.",
 L14:"The white line widens into a bay and then narrows again."
}
const signFamilies=[
 ["A1","A4","A3","A2","A5"],
 ["B1","B2","B3","B4","B5","J8"],
 ["B6","B7","F10"],
 ["C1","C2","C3","C4"],
 ["C6","C12","C11","C10"],
 ["C7","C7a","C7b","C22"],
 ["C13","C14","C15","C11"],
 ["C16","G7","G8","J23"],
 ["C17","C18","C19","L1"],
 ["C20","C21"],
 ["D1","J9"],
 ["D2","D3","D5"],
 ["D4","C3","D5","C4","D6","D7"],
 ["E1","E2"],
 ["E4","E6","E5","E7","E12","E13"],
 ["F1","F3","F2","F4"],
 ["F5","F6","J29"],
 ["F7","D5"],
 ["F8","F9","A2"],
 ["G1","G3","G2","G4"],
 ["G5","G6","H1","H2"],
 ["G11","G12a","G13","G12","G12b","G14","C14","C15","J24"],
 ["J1","J38","J39"],
 ["J2","J3","J4","J5"],
 ["J6","J7"],
 ["J10","J12","J13","J14"],
 ["J15","J26"],
 ["J16","J21","J23"],
 ["J17","J18","J19","L5"],
 ["J20","J36"],
 ["J22","L2","J23"],
 ["J30","J31"],
 ["J32","J33","J37"],
 ["L5","L7","L9"],
 ["L8","L9"],
 ["L13","L1"],
 ["L14","L9"]
]
const closestSign={L9:'L8',L5:'L7',L2:'J22',J23:'J22',G7:'G8',D5:'C4',C3:'D4',C4:'D5',C19:'C18',G12:'G11',G12b:'G12a',G14:'G13',G4:'G3',G6:'G5',H2:'H1',F4:'F3',A5:'A4',J18:'J19',J19:'J18',B4:'B5',B5:'B4',J13:'J12',J12:'J13',J4:'J5',J5:'J4',C15:'C14',C7b:'C7a',E13:'E12',E12:'E13'}
function signFeedback(q,a,ok){
 if(q.cat!=='Road signs'||!q.group?.startsWith('read'))return ''
 const code=q.group.slice(4)
 if(!signClues[code])return ''
 const chosen=ok||!complete(q)?null:q.type==='image'?signMap[a]:SIGNS.find(x=>x[1]===a)
 const related=new Set([closestSign[code],...signFamilies.filter(g=>g.includes(code)).flat()])
 const peers=[...related].filter(id=>id&&id!==code&&id!==chosen?.[0])
 function row(id,label,main=false){
  const [,name,,rule]=signMap[id]
  return `<div class="signReview">
   <div>${quizSign(id)}</div>
   <div><small>${label}</small><br><strong>${esc(name)}</strong>
   <p>${esc(signClues[id])}</p>${main&&!['L8','L9'].includes(id)?'<p>'+esc(rule)+'</p>':''}</div></div>`
 }
 const first=chosen&&related.has(chosen[0])?null:peers.shift()
 return row(code,'Sign name',true)+
  (chosen?row(chosen[0],'Your answer matches'):'')+
  (first?row(first,'Compare'):'')+
  (peers.length?'<details><summary>Compare more signs ('+peers.length+')</summary>'+peers.map(id=>row(id,'Compare')).join('')+'</details>':'')
}
function explain(q){
 const ok=right(q),a=response(q),signReview=signFeedback(q,a,ok),hint=ok||signReview?'':targetedHint(q,a),i=names.indexOf(q.cat)
 return `<aside class="feedback ${ok?'good':'correction'}" aria-live="polite"><b>${ok?'Correct':complete(q)?'Not quite':'Unanswered'}</b>
 ${signReview||` ${ok?'':`<dl><dt>Your answer</dt><dd>${complete(q)?esc(format(q,a)):'Incomplete or unanswered'}</dd><dt>Correct answer</dt><dd>${esc(format(q,q.ans))}</dd></dl>`}
 ${!ok?'<strong>Why this answer?</strong>':''}<p>${esc(q.why)}</p>${hint?'<p class="cue">'+esc(hint)+'</p>':''}`}
 ${!ok&&!s.warm&&!s.trial.includes(q.id)&&db.seen[q.id]?.misses?coachCard(trouble(courseByQuestion[q.id]),!reviewing):''}<div class="refs">${button('Review rule · '+esc(courseByQuestion[q.id].title),'focusRule('+q.id+')','text','book')}${button('Chapter summary','studyInPlace('+i+')','text')}${link(q.src,'Check the source')} <a href="https://github.com/fogletg/rijlab/issues/new?title=Free%20Driving%20Theory%20question%20%23${q.id+1}">Report publicly on GitHub · #${q.id+1}</a></div></aside>`
}
function recap(){
 const ids=s.ids.filter(id=>!s.trial.includes(id))
 const missedHere=names.map((t,i)=>({i,t,n:ids.filter(id=>bank[id].cat===t&&!right(bank[id])).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n)
 return missedHere.length?`<div class="heading"><h2>What to study next</h2><small>Missed scored questions</small></div><div class="card redo">${missedHere.map(({i,t,n})=>`<div class="bar"><span><b>${t}</b> · ${n} missed</span>${button('Read lesson','reviewLesson('+i+')','text','book')}</div>`).join('')}</div>`:''
}
function reviewLesson(i){
 panel('lesson','<span class="cap">Chapter '+(i+1)+'</span><h2>'+names[i]+'</h2>'+lessonBody(i)+button('Retry this chapter’s mistakes','retryHere('+i+')','primary')+button('Back to results','closePanel()','text'),i)
}
function retryHere(i){if(fromPanel())return backOne(()=>{restorePage(history.state);retryHere(i)});let pool=s.ids.map(id=>bank[id]).filter(q=>q.cat===names[i]&&!right(q));if(pool.length)start(pool,names[i]+' · Retry')}
function privacy(){
 modal('<h2>Privacy & free access</h2><p>All lessons, practice sets and mock exams are free. Free Driving Theory does not require an account.</p><h3>Study data</h3><p>Answers, saved questions, lesson progress and results stay in this browser. You can erase them under Progress, then Storage & reset. Changing browsers or domains starts a separate record.</p><h3>Hosting and advertising</h3><p>When you visit online, the hosting provider receives ordinary web requests, including your IP address. This version does not request ads or send quiz answers to Google. External websites have their own privacy policies.</p>'+link('https://www.hostinger.com/legal/privacy-policy','Hostinger privacy policy'))
}
function showAd(){
 if(typeof adConfig==='undefined'||!adConfig.enabled||!adConfig.slot||!adConfig.domain||!adConfig.consentReady||!['home','topicsView'].includes(view)||location.protocol!=='https:'||location.hostname!==adConfig.domain)return
 const publisher=document.querySelector('meta[name="google-adsense-account"]')?.content
 if(!/^ca-pub-\d{16}$/.test(publisher)||!/^\d+$/.test(adConfig.slot))return
 const zone=document.createElement('aside')
 zone.className='adzone'
 zone.innerHTML='<small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="'+publisher+'" data-ad-slot="'+adConfig.slot+'" data-ad-format="auto" data-full-width-responsive="true"></ins>'
 root.appendChild(zone)
 if(!$('googleAds')){
 const js=document.createElement('script');js.id='googleAds';js.async=true;js.crossOrigin='anonymous';js.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher;document.head.appendChild(js)
 }
 ;(window.adsbygoogle=window.adsbygoogle||[]).push({})
}
