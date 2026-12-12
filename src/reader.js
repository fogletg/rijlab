// Every exercise has a single teaching destination. IDs are one-based in courseText.
const courseUnits=[],courseByQuestion=[],courseByChapter=[]
for(const line of courseText.trim().split('\n')){
 if(line.startsWith('#')){courseByChapter.push([]);continue}
 const [spec,title,terms,rule,change,ask,answer]=line.split('|')
 const chapterIndex=courseByChapter.length-1
 const ids=spec.split(',').flatMap(range=>{
  const [a,b=a]=range.split('-').map(Number)
  return Array.from({length:b-a+1},(_,i)=>a+i-1)
 })
 const index=courseUnits.length
 const item={index,chapterIndex,step:courseByChapter[chapterIndex].length+1,title,terms,rule,change,ask,answer,ids}
 courseUnits.push(item)
 courseByChapter[chapterIndex].push(item)
 ids.forEach(id=>{courseByQuestion[id]=item})
}
const completedIn=i=>courseByChapter[i].filter(u=>db.units?.[u.index]).length
const unitProgress=i=>completedIn(i)+' of '+courseByChapter[i].length+' lessons read'
function lookupUnits(){
 const q=$('lessonSearch').value.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const matches=q?courseUnits.filter(u=>[names[u.chapterIndex],u.title,u.terms,u.rule,u.change,u.ask,u.answer].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q)):[]
 $('lessonHits').innerHTML=q?(matches.length?matches.map(u=>button(esc(names[u.chapterIndex])+' · '+esc(u.title),'chapter('+u.chapterIndex+','+u.index+')','text')).join(''):'No matching lesson. Try a shorter word.'):''
}
function unitPanel(u,modalMode=false){
 const ids=u.ids,first=ids.findIndex(id=>bank[id].art||bank[id].type==='image')
 const sources=[...new Set(ids.map(id=>bank[id].src))]
 const already=db.units?.[u.index],n=u.index
 const tried=ids.filter(id=>db.seen[id]).length,wrong=ids.filter(id=>db.seen[id]?.last===false).length
 const sourcesText=sources.map(h=>link(h,esc(h.split('/')[2].replace(/^www\./,''))+' · '+esc(decodeURIComponent(h.split('/').filter(Boolean).at(-1)).replace(/-/g,' ').replace('2026 07 01.html','RVV 1990').replace('BWBR0004825','RVV 1990')))).join('<br>')
 return `<div class="unitbody">
 <p class="terms"><b>Dutch on the road</b> ${esc(u.terms)}</p>
 <p>${esc(u.rule)}</p><p>${esc(u.change)}</p>
 <div class="worked"><span class="cap">What would you do?</span><p>${esc(u.ask)}</p><details><summary>Reveal the reasoning</summary><p>${esc(u.answer)}</p></details></div>
 ${modalMode?'':`<details class="examples" ontoggle="if(this.open)loadCase(${n},${Math.max(first,0)})"><summary>Explore all ${ids.length} practice examples</summary><div id="case${n}"></div></details>`}
 <details class="sources"><summary>Sources for this lesson</summary><div>${sourcesText}</div></details>
 ${modalMode?'':`<small>${tried} of ${ids.length} tried · ${wrong} to review</small>
 <div class="unitactions">${button('Practise '+Math.min(ids.length,5)+' questions','unitPractice('+n+')','primary')}${button(already?'Read · Next':'Mark read &amp; continue','finishUnit('+n+')','outline','check')}</div>`}
 </div>`
}
function loadCase(n,j){
 const u=courseUnits[n],id=u.ids[j],q=bank[id]
 const diagram=q.type==='image'?'<div class="caseSigns">'+q.opts.map(x=>'<div>'+pic(x)+'<small>'+esc(x)+'</small></div>').join(''):(q.art?q.art():'')
 const options=q.type==='image'||!q.opts?'':'<ul>'+q.opts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
 const answer=q.type==='image'?q.ans+' · '+format(q,q.ans):format(q,q.ans)
 $('case'+n).innerHTML=`<div class="casecontrols">${button('Previous','loadCase('+n+','+(j-1)+')','text','',j===0?'disabled':'')}
 <label>Example <select aria-label="Example in this lesson" onchange="loadCase(${n},+this.value)">${u.ids.map((id,k)=>'<option value="'+k+'" '+(j===k?'selected':'')+'>'+(k+1)+' / '+u.ids.length+'</option>').join('')}</select></label>
 ${button('Next','loadCase('+n+','+(j+1)+')','text','',j===u.ids.length-1?'disabled':'')}</div>
 ${diagram?'<div class="scene caseart">'+diagram+'</div>':''}
 <p><b>#${id+1} · ${esc(q.q)}</b></p>${options}
 <details><summary>Check the answer</summary><p><strong>${esc(answer)}</strong></p><p>${esc(q.why)}</p>${link(q.src,'Check the source')}</details>`
}
function unitPractice(n){
 if(replaceRun('unitPractice('+n+')'))return
 const u=courseUnits[n]
 start(pick(u.ids.map(id=>bank[id]),Math.min(5,u.ids.length)),'Lesson '+(n+1)+' · '+names[u.chapterIndex])
}
function finishUnit(n){
 const u=courseUnits[n],i=u.chapterIndex
 db.units||={};db.units[n]=true
 if(completedIn(i)===courseByChapter[i].length){db.studied||={};db.studied[i]=true}
 const next=courseByChapter[i].find(t=>t.index>n&&!db.units[t.index])||courseByChapter[i].find(t=>!db.units[t.index])
 db.lastUnit=next?.index??(courseUnits[n+1]?.index??0)
 save()
 if(next)chapter(i,next.index)
 else chapter(i,-1)
}
function rememberUnit(n,open){
 if(!open||!document.querySelector)return
 db.lastUnit=n;save()
}
function unitReader(i,selected){
 const units=courseByChapter[i]
 const current=selected??(courseUnits[db.lastUnit]?.chapterIndex===i?db.lastUnit:units.find(u=>!db.units?.[u.index])?.index)
 return `<section class="reader" id="reader"><h2>Step-by-step lessons</h2><p>${unitProgress(i)} · Read, try a case and practise the rule.</p>
 ${units.map(u=>'<details class="unit" id="unit'+u.index+'" ontoggle="rememberUnit('+u.index+',this.open)" '+(current===u.index?'open':'')+'><summary><span class="step '+(db.units?.[u.index]?'read':'')+'">'+(db.units?.[u.index]?'✓':u.step)+'</span>'+esc(u.title)+'</summary>'+unitPanel(u)+'</details>').join('')}
 ${completedIn(i)===units.length?'<div class="worked"><b>All lessons read</b><p>Try a mixed set from this chapter and review any mistakes.</p>'+button('Check this chapter','begin('+(i+4)+',10)','primary')+'</div>':''}
 </section>`
}
function focusRule(id){
 const u=courseByQuestion[id]
 modal('<span class="cap">'+names[u.chapterIndex]+' · Lesson '+u.step+'</span><h2>'+esc(u.title)+'</h2>'+unitPanel(u,true)+button('Back to question','dialog.close()','primary'))
}
function courseReturn(){
 const u=courseByQuestion[s.ids[0]]
 if(!u||!s.title.startsWith('Lesson '))return ''
 return '<p>'+button('Return to '+esc(u.title),'chapter('+u.chapterIndex+','+u.index+')','text','book')+'</p>'
}

