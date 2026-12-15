// The two observations are unscored and don't create or replace a practice run.
function signScene(stop){
 const trees=[[32,19],[71,33],[102,13],[285,23],[344,16],[359,44],[31,191],[73,224],[37,268],[349,254]]
 return `<div class="fieldMap" role="img" aria-label="You are in the orange car at an empty junction. A ${stop?'red octagonal STOP sign':'red and white downward-pointing triangle'} faces you.">
 <svg viewBox="0 0 380 300" aria-hidden="true">
 <rect width="380" height="300" fill="#c6e4cc"/>
 <path d="M0 50H380V167H0ZM122 0H253V300H122Z" fill="#ede5d4"/>
 <path d="M0 64H380V153H0ZM136 0H239V300H136Z" fill="#41585a"/>
 <path d="M0 108H130M245 108H380M187 0V61M187 159V300" stroke="#fff9e7" stroke-width="3" stroke-dasharray="17 12"/>
 ${trees.map(([x,y])=>`<circle cx="${x+4}" cy="${y+6}" r="16" fill="#9ecbad"/><circle cx="${x}" cy="${y}" r="16" fill="#31876c"/><circle cx="${x-4}" cy="${y-4}" r="10" fill="#63af82"/>`).join('')}
 <path d="M213 201V174m-9 10 9-10 9 10" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
 <g transform="translate(193 211)">
 <rect x="3" y="5" rx="12" width="40" height="74" fill="#17353577"/>
 <rect rx="12" width="40" height="74" fill="#ff8043"/>
 <rect x="3" y="12" width="34" height="44" rx="7" fill="#173535"/>
 <rect x="7" y="23" width="26" height="24" rx="4" fill="#ff9e56"/>
 <path d="M5 6h9M26 6h9" stroke="#fffadf" stroke-width="5"/>
 <path d="M-7 14H4M36 14H47" stroke="#ff8043" stroke-width="6"/>
 </g>
 <path d="M248 161L277 189" stroke="#163d38" stroke-width="3"/><circle cx="248" cy="161" r="5" fill="#163d38"/>
 </svg><div class="signZoom" aria-hidden="true">${pic(stop?'B7':'B6')}</div></div>`
}
function signChallenge(stop=false,answer=null){
 const checked=answer!==null
 const choice=(value,label)=>button(label,'changeScene('+stop+','+value+')','outline','','aria-pressed="'+(answer===value)+'"')
 return signScene(stop)+`<div class="fieldTask">
 <span class="eyebrow">Road experiment &nbsp; ${stop?'02':'01'} / 02</span>
 <h2 tabindex="-1">${stop?'Same road. New sign.':'Would you stop?'}</h2>
 <p>You’re driving the orange car. You can see the whole junction and it’s clear. Does this sign require a full stop?</p>
 <div class="fieldChoices">${choice(true,'Yes')}${choice(false,'No')}</div>
 <div role="status">${checked?`<p class="reason"><b>${answer===stop?'Correct.':'Look at the shape.'}</b> ${stop?'The octagon (B7) requires a full stop. Then give way to drivers on the crossing road.':'The triangle (B6) means give way to drivers on the crossing road. Stop if needed to do that safely.'} ${link(RVV+'#Bijlage1','RVV Annex 1')}</p>`:''}</div>
 ${checked?(stop?button('Practise priority signs','unitPractice(1)','primary')+button('Try again','changeScene(false)','text'):button('Change the sign','changeScene(true)','primary','repeat')):'<small>Try both signs. This won’t change your score.</small>'}
 </div>`
}
function changeScene(stop,answer=null){
 const block=$('experiment')
 block.innerHTML=signChallenge(stop,answer)
 block.querySelector(answer===null?'h2':'.fieldChoices [aria-pressed="true"]').focus({preventScroll:true})
}
function routeHome(){
 const wrong=missed(), remaining=total-done()
 const byUnit=courseUnits.map(u=>({u,count:u.ids.filter(id=>db.seen[id]?.last===false).length})).sort((a,b)=>b.count-a.count)[0]
 const {u,count}=byUnit
 const review=count?`<div class="reviewNote"><span class="eyebrow">Worth another look</span><h3>${esc(u.title)}</h3><p>${count} ${count===1?'question':'questions'} missed in this lesson.</p>${button('Review this lesson','chapter('+u.chapterIndex+','+u.index+')','text','book')}</div>`:''
 const first=!(db.runs.lesson||db.runs.chapter||db.lastChapter!=null||courseUnits[db.lastUnit])
 const guideStep=first?`<div class="resume"><div><b>Start with road signs</b><small>Learn how a sign’s shape changes its meaning. Then try the lesson questions.</small></div>${button('Start guided learning','chapter(0,0)','primary','book')}</div>`:guidedRow()
 const tool=(ic,title,line,fn)=>button(icon(ic,24)+'<span><b>'+title+'</b><small>'+line+'</small></span><span aria-hidden="true">↗</span>',fn,'routeTool','','aria-label="'+title+'"')
 const runs=(db.runs.chapter?savedRow('lesson','Resume lesson practice'):'')+savedRow('quick','Resume quick practice')+savedRow('daily','Resume Daily five')+savedRow('visual','Resume visual practice')+savedRow('practice','Resume practice')
 return `<div class="routeHome">
 ${!storageOK?'<p role="alert">Browser storage is off. Progress lasts until you close or reload this page.</p>':''}
 ${savedRow('exam','Resume mock exam')}
 <div class="routeTitle"><div><span class="eyebrow">Dutch driving theory &nbsp; / &nbsp; Category B</span><h1>Read the road.</h1></div><p>Free practice in English. No sign-up or time limit on access.</p></div>
 <div class="workbench"><section id="experiment" aria-label="Compare two road signs">${signChallenge()}</section>
 <aside class="nextRoute"><div><span class="eyebrow">Your next step</span>${guideStep}</div>
 ${review||`<div class="log"><span class="eyebrow">Your practice log</span><strong>${fmt(done())} <small>of ${fmt(total)} tried</small></strong>${track(done(),total)}${button('View progress','progress()','text','stats')}</div>`}</aside></div>
 ${runs?'<section class="unfinished"><h2>Pick up where you left off</h2>'+runs+'</section>':''}
 <div class="heading"><h2>More ways to practise</h2>${button('All chapters','topicsView()','text','book')}</div>
 <section class="routeTools">
 ${db.runs.quick?'':tool('bolt','Start 10 questions','Random mix · Untimed','begin(0,10)')}
 ${tool('repeat','Review mistakes',wrong.length?wrong.length+' to try again':'No mistakes saved','startPool(1)')}
 ${db.runs.exam?'':tool('clock','Start mock exam','2 warm-ups · 30 or 45 min','setupExam()')}
 ${tool('eye','Visual practice','Compare roads and crossing orders','visualPractice()')}
 ${tool('sun','Daily five','Daily challenge and reminders','dailyTools()')}
 ${tool('target',remaining?'Practise unseen':'Practise again',remaining?fmt(remaining)+' questions left':'You’ve tried every question',remaining?'startPool(3)':'begin(0,10)')}
 </section>
 <p class="beta-note"><b>Beta</b> Created by Guido van de Graaf with AI assistance. Errors are possible. Independent of CBR.</p></div>`
}
function examBrief(){
 return `<div class="brief"><section><span class="eyebrow">Mock theory exam</span><h1>Before you start</h1>
 <ol><li><b>Try two warm-ups</b><small>Check how the controls work. The timer waits for you.</small></li>
 <li><b>Answer 52 questions</b><small>Skip or flag questions and come back before submitting. Two hidden trials don’t count.</small></li>
 <li><b>Review your answers</b><small>You need 44 out of 50 to pass. Each explanation links to the rule.</small></li></ol></section>
 <section class="clockChoice"><h2>Choose your time</h2><p>Once you begin the timed part, the clock keeps running even if you leave.</p>
 <div class="stack">${button('Standard · 30 minutes','warm(30)','primary','clock')}${button('Extra time · 45 minutes','warm(45)','outline')}</div></section></div>`
}
