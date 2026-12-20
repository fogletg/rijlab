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
 const step=db.runs.lesson?resumeStep('lesson'):courseStep()
 root.innerHTML=`<div class="intro"><h1>Study by chapter</h1><span class="tag">${Object.keys(db.studied||{}).length} / 13 read</span></div>
 ${chapterResume()||`<div class="resume"><div><b>${esc(step.cap)}</b><small>${esc(step.title)}</small></div>${stepButton(step)}</div>`}
 <section class="card lessonfind"><label for="lessonSearch">Find a lesson in English or Dutch</label><input id="lessonSearch" type="search" placeholder="Try #537, fog, trailer or voorrang" oninput="lookupUnits()"><small>${courseUnits.length} lessons · ${Object.values(db.units||{}).filter(Boolean).length} read</small><div id="lessonHits" aria-live="polite"></div></section>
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
 setStudyMode('reading')
 save()
 const stats=chapterStats(i)
 root.innerHTML=`<div class="intro"><div><span class="cap">Chapter ${i+1} of 13</span><h1>${names[i]}</h1></div>${button('All chapters','topicsView()','text','grid')}</div>
 <div class="studygrid">${chapterTestPanel(i,stats)}<article class="card lesson"><div class="courseContinue"><strong>${unitProgress(i)}</strong>${button('My plan','learningPlan()','text','clock')}${button('Go to lessons','document.getElementById(&quot;reader&quot;).scrollIntoView()','text','book')}</div>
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
 if(q.group?.startsWith('read')&&q.cat==='Road signs'){
 const other=SIGNS.find(x=>x[1]===a)
 if(other)return 'Your answer describes '+other[0]+'. '+other[3]
 }
 return ''
}
function explain(q){
 const ok=right(q),a=response(q),hint=ok?'':targetedHint(q,a),i=names.indexOf(q.cat)
 return `<aside class="feedback ${ok?'good':'correction'}" aria-live="polite"><b>${ok?'Correct':complete(q)?'Not quite':'Unanswered'}</b>
 ${ok?'':`<dl><dt>Your answer</dt><dd>${complete(q)?esc(format(q,a)):'Incomplete or unanswered'}</dd><dt>Correct answer</dt><dd>${esc(format(q,q.ans))}</dd></dl>`}
 ${reportLink(q,true)}
 ${!ok?'<strong>Why this answer?</strong>':''}<p>${esc(q.why)}</p>${hint?'<p class="cue">'+esc(hint)+'</p>':''}
 ${!ok&&!s.warm&&!s.trial.includes(q.id)&&db.seen[q.id]?.misses?coachCard(trouble(courseByQuestion[q.id]),!reviewing):''}<div class="refs">${button('Review rule · '+esc(courseByQuestion[q.id].title),'focusRule('+q.id+')','text','book')}${button('Chapter summary','studyInPlace('+i+')','text')}${link(q.src,'Check the source')}</div></aside>`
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
 modal('<h2>Privacy & free access</h2><p>All lessons, practice sets and mock exams are free. Free Driving Theory does not require an account.</p><h3>Study data</h3><p>Answers, saved questions, lesson progress, goals, reading time, practice time and results stay in this browser. You can erase them under Progress, then Storage & reset. Changing browsers or domains starts a separate record.</p><h3>Question help</h3><p>Your difficult questions stay on this device. If you opt in, we send only the question number to Supabase, once per question per browser tab session. The counter keeps daily totals. Hosting services receive ordinary network information such as IP addresses. Turn sharing off here at any time.</p>'+(allowCounter()?'<label class="countChoice"><input type="checkbox" '+(db.shareHelp?'checked ':'')+'onchange="changeHelpCounts(this.checked)"> Allow anonymous help counts</label>':'')+'<p>On-device rewriting uses your browser when available. Copying a prompt does not send it to Google. If you paste and send it in Gemini, Google processes it under its own terms.</p><h3>Private reports</h3><p>We store the question number, reason, optional note, time and a random report ID for up to 90 days. You can choose to include your answer to that question. Your scores and study history stay on this device. Leave out personal details.</p>'+(officialReports?'<p>Supabase receives the report. Our team uses ChatGPT to check feedback against official sources. Reports are private.</p>':'')+'<h3>Hosting and advertising</h3><p>When you visit online, the hosting provider receives ordinary web requests, including your IP address. This version does not request ads or send quiz answers to Google. External websites have their own privacy policies.</p>'+link('https://www.hostinger.com/legal/privacy-policy','Hostinger privacy policy'))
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
