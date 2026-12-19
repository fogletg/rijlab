// The diagram is a read-only view of the same vehicles used by the question.
// Car array positions describe roads. The A/B/C/D labels are shuffled separately.
const roadLetter=car=>'ABCD'[car[2]]
const roadLabel=car=>roadLetter(car)+' · '+car[0]
function reviewCrossing(id){
 const lesson=courseByQuestion[id]
 const title='<span class="cap">Priority · Lesson '+lesson.step+'</span><h2>'+esc(lesson.title)+'</h2>'
 const more='<details class="priorityMore"><summary>Full rule, Dutch terms and examples</summary>'+unitPanel(lesson,true)+'</details>'
 panel('rule',title+priorityPanel(id)+more+button('Back to question','closePanel()','primary'))
}
function priorityPanel(id){
 return '<section class="priorityDemo" aria-label="Junction walkthrough">'+priorityBody(id)+'</section>'
}
function fromDriver(cars,seat){
 return cars.map(([kind,angle,id])=>[kind,((angle-cars[seat][1]+450)%360)-90,id])
}
function priorityCase(crossing,changed){
 if(!changed||crossing.cars.length!==2)return crossing
 const {cars,rule,turn,order}=crossing
 const reverse=rule==='turn'||rule==='equal'
 const other=rule==='turn'?cars[1]:[cars[1][0],-cars[1][1],cars[1][2]]
 return {cars:[cars[0],other],rule,turn:rule==='turn'?1-turn:turn,order:reverse?[order[1],order[0]]:order}
}
function roadReason(model,seat){
 const {cars,rule,order,priority}=model
 const labels=cars.map(roadLetter)
 if(priority)return 'The white triangles point towards '+labels[0]+'. Both '+labels[1]+' and '+labels[2]+' cross your path. '+labels[3]+' stays in the opposite lane.'
 const [a,b,c]=order.map(i=>labels[i])
 if(cars.length===3)return c+' faces the white triangles and waits for both drivers. '+b+' turns left across '+a+'’s path, so '+a+' goes first.'
 if(rule==='equal'){
  const rider=cars.some(c=>c[0]==='cyclist')?' A cyclist counts as a driver.':''
  return (seat===order[1]?a+' approaches from your right. Let '+a+' cross before you.':b+' approaches from your left. You are on '+b+'’s right, so '+b+' waits.')+rider
 }
 if(rule==='turn')return b+' turns left across '+a+'’s path. '+a+' is coming straight towards '+b+' and goes first.'
 if(rule==='tram')return a+' is a tram. At this uncontrolled junction, '+b+' gives way to the tram from either side.'
 if(rule.startsWith('dirt'))return b+' is on the brown, unpaved road. '+a+' is on the paved road and goes first, whichever side '+a+' comes from.'
 return 'The white triangles point towards '+b+'. They tell '+b+' to give way to '+a+' on the crossing road.'
}
function priorityDrawing(model,seat,reveal){
 const {rule,turn,order,priority}=model
 const cars=fromDriver(model.cars,seat)
 const {body,pins}=streetScene(cars,rule,turn,reveal)
 const approaches={0:'below',90:'the left',180:'above','-90':'the right'}
 const desc=cars.map((car,i)=>roadLabel(car)+' from '+approaches[car[1]]+(i===turn?' turning left':' going straight')).join(', ')
 const right=rule==='equal'&&reveal
 const overlay=right?'<path d="M518 404 L895 404 L895 174 L698 174 Z" fill="#ffd64c" opacity=".16"/>'+
  '<g fill="#ffda59" stroke="#463411" stroke-width="3"><path d="M636 430H789V409L847 454L789 499V478H636Z"/>'+
  '<text x="712" y="467" fill="#19283f" font-size="32" text-anchor="middle" stroke="none" font-weight="800">'+roadLetter(cars[seat])+'’s right</text></g>':''
 const labels=pins.map(({id,x,y},i)=>{
  const first=reveal&&(priority?priority.includes(i):i===order[0])
  const color=first?'#00644f':'#152b4c'
  // Keep the large readable labels within the image on tall vehicles.
  const cx=Math.max(42,Math.min(858,x)),cy=Math.max(42,Math.min(558,y))
  return '<g transform="translate('+cx+' '+cy+')"><circle r="36" fill="'+color+'" stroke="white" stroke-width="5"/><text fill="white" font-size="44" font-weight="750" text-anchor="middle" y="15">'+'ABCD'[id]+'</text></g>'
 }).join('')
 return '<svg viewBox="0 0 900 600" role="img" aria-label="'+esc(desc+(right?'. The yellow arrow points to '+roadLetter(cars[seat])+'’s right.':''))+'">'+body+overlay+labels+'</svg>'
}
function priorityBody(id,seat=0,changed=false,choice=-1){
 const model=priorityCase(bank[id].crossing,changed)
 const {cars,rule,order,priority}=model
 const equal=rule==='equal',pair=cars.length===2,show=!changed||choice>=0
 const call=(seat,changed,choice=-1)=>'changePriority(this,'+[id,seat,changed,choice].join(',')+')'
 const first=order?.[0]
 const user=roadLetter(cars[seat])
 const cue=equal?'Both roads are paved. There are no priority signs, traffic lights or give-way markings.':rule==='turn'?'Follow the two white arrows. Which paths cross?':rule==='tram'?'Look for the tram tracks. There are no signals here.':rule.startsWith('dirt')?'Compare the brown road with the grey road.':'Look for the white triangles on the road.'
 const views=equal?'<div class="priorityViews" role="group" aria-label="View from a driver’s seat">'+cars.map((car,i)=>button('View from '+roadLetter(car),call(i,changed,choice),'','','aria-pressed="'+(seat===i)+'" data-seat="'+i+'"')).join('')+'</div>':''
 const orderItems=show?(priority||order).map((idx,i)=>'<li'+(priority?' class="priorityBoth"':'')+'><span>'+(priority?'Give way to':['1st','2nd','3rd'][i])+'</span><b>'+roadLabel(cars[idx])+'</b></li>').join(''):''
 const title=priority?'A waits for both crossing drivers':roadLetter(cars[first])+' goes first'
 const response=choice<0?'':choice===first?'Correct. ':'Look again. '
 const whatChanged=rule==='turn'?'The other driver now turns left.':roadLetter(cars[1])+' now approaches from the other side.'
 const ask='<h3>Who goes first now?</h3><div class="priorityPick">'+cars.map((car,i)=>button(roadLabel(car),call(seat,true,i),'outline')).join('')+'</div>'
 const again=changed&&choice>=0&&choice!==first?button('Try again',call(seat,true),'text'):''
 const why=show?'<h3>'+response+title+'.</h3><p>'+roadReason(model,seat)+'</p><ol>'+orderItems+'</ol>':ask
 const toggle=pair?button(changed?'Back to original':'Try a change',call(0,!changed),'outline','repeat','data-change'):''
 const ruleText=equal?'Give way to drivers from your right at this equal junction.':rule==='tram'?'At this junction the tram has priority.':rule==='turn'?'Let oncoming traffic going straight pass before turning left.':rule.startsWith('dirt')?'Traffic on the unpaved road gives way here.':'The triangles show who must give way.'
 return '<div class="priorityTop"><div><strong>'+(changed?'Practice only · '+whatChanged:ruleText)+'</strong><small>'+cue+'</small></div>'+views+'</div>'+
 '<div class="priorityLayout"><figure>'+priorityDrawing(model,seat,show)+
 '<figcaption>'+(equal?'You are '+user+' ('+cars[seat][0]+'). Follow the white arrow.':'White arrows show the intended routes.')+'</figcaption></figure>'+
 '<div class="priorityWhy"><div aria-live="polite" aria-atomic="true">'+why+'</div>'+again+toggle+'</div></div>'
}
function changePriority(buttonEl,id,seat,changed,choice){
 const el=buttonEl.closest('.priorityDemo')
 const view=buttonEl.hasAttribute('data-seat')
 el.innerHTML=priorityBody(id,seat,changed,choice)
 const focus=el.querySelector(view?'[data-seat="'+seat+'"]':'h3')
 if(!view)focus.tabIndex=-1
 focus.focus({preventScroll:true})
 if(!view&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'nearest'})
}
