const crossingCases=[
 ['Equal roads','equal','Both roads are paved. There are no signs or signals.'],
 ['A faces shark teeth','yieldA','The triangles point towards A.'],
 ['B faces shark teeth','yieldB','The triangles point towards B.'],
 ['A on an unpaved road','dirtA','Only the road used by A is unpaved.'],
 ['B on an unpaved road','dirtB','Only the road used by B is unpaved.'],
 ['Tram crossing','tram','A tram approaches on an otherwise equal crossing.'],
 ['A turns left','turn','A and B approach each other on the same road. A turns left.'],
 ['B turns left','turn','A and B approach each other on the same road. B turns left.']
]
function crossingModel(index,rightSide,rider){
 const [,rule,caption]=crossingCases[index]
 const turning=rule==='turn',tram=rule==='tram'
 const cars=[['car',0,0],[tram?'tram':rider?'cyclist':'car',turning?180:rightSide?-90:90,1]]
 const winner=[rightSide?1:0,1,0,1,0,1,1,0][index]
 const first='AB'[winner],second='BA'[winner]
 const why=[
  first+' approaches from the right of '+second+'. A cyclist counts as a driver too.',
  'A must yield to crossing drivers from either side. The markings decide this before the right-hand rule.',
  'B must yield even if B comes from the right of A. Follow the points of the triangles back to B.',
  'A enters from the unpaved road. B is on the paved road, so the usual right-hand rule does not decide this.',
  'B enters from the unpaved road and gives way to A on the paved road, even if B comes from the right.',
  'At this uncontrolled junction A gives way to the tram from either side. Do not extend this to a tram facing a red signal.',
  'A turns across the path of B. B continues straight on the same road.',
  'B turns across the path of A. A continues straight on the same road.'
 ][index]
 return {cars,rule,caption,turn:turning?index-6:-1,first,why}
}
function junctionLab(){
 return '<section class="lab"><span class="cap">Interactive junction</span><h2>Who goes first?</h2><p>Both arrive together. Change one detail and predict what happens.</p>'+
 '<div class="labTools"><label>Situation<select onchange="drawLab(this.closest(\'.lab\'))">'+crossingCases.map(([name])=>'<option>'+name+'</option>').join('')+'</select></label>'+
 '<label>B approaches from<select onchange="drawLab(this.closest(\'.lab\'))"><option>Right</option><option>Left</option><option disabled>Opposite</option></select></label>'+
 '<label>Road user B<select onchange="drawLab(this.closest(\'.lab\'))"><option>Car</option><option>Cyclist</option><option disabled>Tram</option></select></label></div>'+
 '<div class="labRoad">'+labRoad(crossingModel(0,true,false))+'</div><div class="labTools">'+
 ['A','B'].map((x,i)=>button(x+' first','drawLab(this.closest(\'.lab\'),'+i+')','outline')).join('')+
 '</div><div class="labAnswer" aria-live="polite"></div><small>'+link(EN,'Traffic rules, articles 15, 18 and 80')+'</small></section>'
}
function labRoad(m){
 return junction(m.cars,m.rule,m.turn)+'<p>'+m.caption+'</p>'
}
function drawLab(el,choice){
 const [scene,side,user]=el.querySelectorAll('select'),i=scene.selectedIndex
 for(const [control,fixed] of [[side,i>=6],[user,i===5]]){
  if(fixed&&!control.disabled){control.dataset.last=control.selectedIndex;control.selectedIndex=2}
  if(!fixed&&control.disabled)control.selectedIndex=Number(control.dataset.last)
  control.disabled=fixed
 }
 const m=crossingModel(i,!side.selectedIndex,!!user.selectedIndex)
 el.querySelector('.labRoad').innerHTML=labRoad(m)
 el.querySelector('.labAnswer').innerHTML=choice==null?'':'<p><b>'+('AB'[choice]===m.first?'Correct. ':'Look again. ')+m.first+' goes first.</b> '+m.why+'</p>'
}
function trouble(u){
 const missed=u.ids.filter(id=>db.seen[id]?.misses>0)
 const count=missed.reduce((n,id)=>n+db.seen[id].misses,0)
 return count>=2?{u,missed,count}:null
}
function coachCard(topic,inline=false){
 if(!topic||db.run?.exam)return ''
 const {u,missed,count}=topic
 return `<section class="coach"><span class="cap">Personal practice</span><h3>${esc(u.title)}</h3>
 <small>${count} mistakes across ${missed.length} ${missed.length===1?'question':'questions'} still to review</small>
 <p>${esc(u.rule)}</p><p>${esc(u.change)}</p>
 <details><summary>${esc(u.ask)}</summary><p>${esc(u.answer)}</p></details>
 ${inline?'':button('Practise '+Math.min(5,u.ids.length)+' related questions','coachPractice('+u.index+')','primary')}
 </section>`
}
function coachSummary(ids){
 if(db.run?.exam)return ''
 const topics=courseUnits.filter(u=>!ids||u.ids.some(id=>ids.includes(id)&&db.seen[id]?.misses)).map(trouble).filter(Boolean).sort((a,b)=>b.count-a.count)
 return topics.map((topic,i)=>i?'<details><summary>'+esc(topic.u.title)+' ('+topic.count+')</summary>'+coachCard(topic)+'</details>':coachCard(topic)).join('')
}
function coachPractice(n){
 if(replaceRun('coachPractice('+n+')'))return
 const u=courseUnits[n],topic=trouble(u)
 if(!topic)return progress()
 const ids=shuffle(topic.missed).sort((a,b)=>db.seen[b].misses-db.seen[a].misses)
 const target=ids.shift(),related=shuffle(u.ids.filter(id=>id!==target&&!ids.includes(id)))
 related.sort((a,b)=>Number(bank[b].group===bank[target].group)-Number(bank[a].group===bank[target].group)||(db.seen[a]?.count||0)-(db.seen[b]?.count||0))
 const set=[...related.slice(0,2),...ids,...related.slice(2)].slice(0,4)
 start([...set,target].map(id=>bank[id]),'Lesson '+(n+1)+' · Personal practice')
}
