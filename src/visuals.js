// Street imagery is illustrative. All assessed signs, routes and measurements are separate elements.
const views=['Open road in the countryside','Brick-paved residential street','Motorway traffic','A ball near a parked van','Cyclist beside the road','Pedestrian near a zebra crossing','Traffic in fog','Cars beside the kerb','Following a blue car','Tyre tread','Tired driver in a parked car','Passenger wearing a seat belt','Car towing a trailer','Rain on a windscreen','Inside a tunnel','Tram in a city street','Approach to a roundabout','Bus at a stop','Level crossing with barriers','Lorry on a motorway','Cyclist in a side mirror','Slow-moving queue','Temporary road markings','Headlights at night','Drink and car keys','Medicine packaging','Phone on a seat','Boxes in a car boot','Ambulance with blue lights','Steering wheel and dashboard','Child seat','Car on the hard shoulder']
function streetPhoto(n,inside='',cl=''){
 const pos=x=>(((x+.5)*102.5-50)/3.1).toFixed(3)+'%'
 return '<div class="crop '+cl+'"><span role="img" aria-label="'+views[n]+'" class="shot sheet'+Math.floor(n/16)+'" style="--sx:'+pos(n%4)+';--sy:'+pos(Math.floor(n%16/4))+'"></span>'+inside+'</div>'
}
function compareRoads(a,b){
 return '<div class="paired">'+[a,b].map(([n,code,note],i)=>{
 const tag='AB'[i]
 return '<div class="panel">'+streetPhoto(n,'<b class="badge">'+tag+'</b>'+(code?'<div class="inset">'+pic(code)+'</div>':''))+(note?'<strong>'+note+'</strong>':'')+'</div>'
 }).join('')+'</div>'
}
const pairs=[
 [sp,[12,'H2','Ordinary road'],[12,'G3','Autoweg'],'Your trailer has a permitted maximum mass of 1,200 kg. Both roads are outside town. Without other restrictions, where is your legal maximum 90 km/h?',1,'On A the ordinary rural limit is 80. On B the road would allow 100, but the trailer limits the combination to 90 km/h.'],
 [sp,[1,'G5',''],[1,'H1',''],'You enter each area by car. In which one does a 15 km/h limit apply by default?',0,'The shared residential area (erf) in A has a 15 km/h limit. The built-up area sign in B normally means 50 km/h.'],
 [sp,[0,'A4',''],[0,'A1',''],'Which sign imposes a maximum speed of 50 km/h?',1,'The red circle in B is binding. A is an advisory speed. Adjust your speed to the conditions on either road.'],
 [sp,[0,'G3',''],[2,'G1',''],'Your car can and may drive at most 55 km/h. Which road meets the speed requirement for entry?',0,'An autoweg requires at least 50 km/h capability and legal permission. A motorway requires 60 km/h.'],
 ['Road signs',[1,'B6',''],[1,'B7',''],'Where must you come to a complete stop even if the junction is clear?',1,'B requires a full stop before giving way. At A, stop if needed to give way safely.'],
 ['Road signs',[1,'B7',''],[1,'B6',''],'Where must you give priority to drivers on the intersecting road?',2,'Both require giving way. The red octagon additionally requires you to stop.'],
 ['Road signs',[0,'F5',''],[0,'F6',''],'The narrow section is clear. You and an oncoming car approach at the same time. Which sign tells you to wait for the other car?',0,'The red arrow pointing up in A is your direction. In B, oncoming drivers must let you go first.'],
 ['Road signs',[1,'D5',''],[1,'D6',''],'You want to go straight. Which sign allows this?',1,'The single bent arrow requires a right turn. The two arrows in B allow a right turn or going straight.'],
 ['Road signs',[1,'C6',''],[1,'C12',''],'You are driving an ordinary petrol car. Which sign bars you from entering?',2,'A bars motor vehicles with more than two wheels. B bars motor vehicles, including motorcycles. Both include your car.'],
 [pk,[7,'E1',''],[7,'E2',''],'Where does the sign allow a brief stop for a passenger to get out immediately? Assume it is safe and no other restrictions apply.',0,'A bans parking. An immediate drop-off is stopping. B prohibits even that voluntary stop.'],
 [li,[13,null,'Rain · 35 m visibility'],[6,null,'Fog · 35 m visibility'],'Where may you use a rear fog light?',1,'In B fog cuts visibility below 50 metres. Rain by itself does not qualify, however poor the view.'],
 [li,[6,null,'Fog · 49 m visibility'],[6,null,'Fog · 50 m visibility'],'In which situation does fog allow you to use a rear fog light?',0,'The visibility must be less than 50 metres. Exactly 50 metres falls outside that condition.'],
 ['Road use',[0,'F1',''],[0,'F3',''],'You are driving a passenger car without a trailer. Which sign prohibits you from overtaking another car?',0,'A applies to motor vehicles overtaking each other. B is a restriction on lorries.'],
 ['Other road users',[4,'G11',''],[4,'G12a',''],'Which sign designates a path for ordinary bicycles and two-wheel bromfietsen (yellow-plate mopeds)?',1,'In B the cycle and moped symbols share the blue circle. A is the compulsory cycle path.'],
 [ld,[12,'C10',''],[12,'C11',''],'Which sign prohibits entry with your car and trailer?',0,'The trailer symbol in A applies to motor vehicles towing a trailer. B excludes motorcycles.'],
 ['Road signs',[1,'J22',''],[1,'L2',''],'Which sign indicates the zebra crossing itself?',1,'The blue sign marks the crossing. The red triangle warns that a crossing lies ahead.']
]
pairs.forEach(([cat,a,b,q,i,why],n)=>{
 let opts=['Only A','Only B','Both A and B']
 add({cat,q,ans:opts[i],opts,why,group:'pair'+n,art:()=>compareRoads(a,b),pair:true})
})
for(let i=0;i<12;i++){
 let types=['cyclist','motorcyclist','van','lorry','bus','car']
 let ids=[[1,2,3],[2,3,1],[3,1,2],[3,2,1],[1,3,2],[2,1,3]][i%6]
 let cars=[['car',0,0],...ids.map((id,j)=>[types[(i+j*(i<6?1:5))%6],[90,-90,180][j],id])]
 let opts=cars.slice(1).map(([kind,,id])=>'ABCD'[id]+' · '+kind)
 add({cat:'Priority',q:'You drive car A straight ahead. Everyone arrives together. Which two drivers must you give way to?',type:'multi',opts,ans:opts.slice(0,2),why:'The shark teeth point towards A. Give way to '+opts[0]+' from your left and '+opts[1]+' from your right. The oncoming '+cars[3][0]+' continues straight on a separate lane.',art:interact=>junction(cars,'yieldA',-1,interact),group:'crossmulti',clip:true})
}
const teaching=[
 [16,'Which clue decides priority here?','The white triangles point towards you. Give way to drivers, including cyclists, on the road you are crossing.'],
 [15,'Which road user goes first?','Cyclist C goes straight on the through road. Lorry B turns left across C and must wait. Car A faces white triangles and goes last.'],
 [12,'Your trailer has a permitted maximum mass of 1,200 kg. Can you drive at 90 km/h on both roads?','Only on B. The blue car sign marks an autoweg. Your trailer limits you to 90 km/h there. On ordinary road A outside town, the limit is 80 km/h.'],
 [3,'What could appear from behind the van?','Look at the ball beside the van. A child may follow it. Ease off, cover the brake and leave room to stop before the hidden area.'],
 [22,'Which line marks the right edge of your lane here?','<strong>Follow the dashed yellow line.</strong> It runs just to the left of the red and white barriers. Stay to its left.</p><p>When temporary markings and the usual white lines indicate different routes, follow the temporary markings.'],
 [20,'What could disappear from this mirror?','A cyclist can move into the blind spot. Before turning right, check the mirror and look over your shoulder. Let cyclists continuing straight on the same road pass.'],
 [6,'Can you switch on the rear fog light in either scene?','Only in B. Heavy rain alone never qualifies. In fog or snow, visibility must be below 50 metres for the rear fog light.'],
 [7,'Which sign allows an immediate pick-up?','A has one red slash and prohibits parking. You may stop briefly for someone to get in immediately if safe and otherwise allowed. The red cross on B also prohibits that stop.'],
 [8,'How can you measure your gap without a ruler?','Pick a roadside object. Count from the moment the car ahead passes it until you reach it. Aim for at least two seconds in good conditions and allow more in poor conditions.'],
 [9,'Can you tell from the picture whether this tyre is legal?','Measure the main grooves and check for damage. A picture alone cannot establish the remaining depth. The minimum for car tyres is 1.6 mm.'],
 [10,'Would opening a window solve this problem?','Heavy eyelids can mean you are about to fall asleep. If you feel sleepy, stop somewhere safe and rest before continuing.'],
 [30,'What must you check before setting off?','Check the shoulder straps and buckle. Use an approved seat suited to the child’s size and follow both manuals to fit it and adjust the harness.'],
 [27,'What happens to these boxes in an emergency stop?','Loose objects keep moving forward. Put heavy items low against the seat backs and secure the load before driving.']
]
// Square crop coordinates, exception, transfer question, choices, correct index and feedback.
const sceneChecks=[
 [[58,75,31,5],'The blue roundabout sign alone does not decide priority.','At another junction, the triangles face a cyclist approaching your road on a crossing cycle path. Who gives way?',['The cyclist','You'],0,'The triangle points face the cyclist. Check that they actually slow down.'],
 [null,'Even on a priority road, turning drivers must let oncoming traffic going straight pass first.','You turn left while an oncoming scooter continues straight on the same road. Who goes first?',['You','The scooter'],1,'Your turn crosses the scooter’s path. Let it pass.'],
 [null,'A lower posted limit still applies.','You tow the same trailer on a motorway with a temporary 70 km/h limit. How fast may you go?',['70 km/h','90 km/h'],0,'The temporary limit is lower than the trailer limit.'],
 [[42,79,6,6],'A parked vehicle can hide a child even when there is no ball.','A school bag appears between two parked cars. What do you do?',['Wait until you see someone','Slow down now'],1,'The cars block your view. Leave enough room to stop if a child steps out.'],
 ['arrow','Temporary markings can also be white, for example on a road awaiting resurfacing.','At the next bend, temporary yellow lines lead right while the old white lines go straight. Which route do you take?',['Follow the bend right','Continue straight'],0,'The temporary lines show the open route. Here they lead right.'],
 [[72,55,9,18],'A clear mirror alone does not mean the path is clear.','Before you turn into a driveway, a cyclist disappears from your mirror. What now?',['Turn immediately','Wait and check the blind spot'],1,'Locate the cyclist before turning. Enter the driveway only when it is safe.'],
 [null,'Exactly 50 metres is outside the permitted range.','Snow reduces visibility to 45 metres. May you use the rear fog light?',['Yes','No'],0,'Snow qualifies and 45 metres is below 50. Using it is optional.'],
 [null,'Waiting for someone still inside a building counts as parking.','Under sign A, can you wait two minutes while your friend finishes shopping?',['Yes, with the engine running','No, that counts as parking'],1,'Your friend is not boarding immediately. Running the engine makes no difference.'],
 [[60,51,20,16],'Two seconds is a guide. Always keep enough room to stop safely.','It starts raining and you are two seconds behind a van. What should you do?',['Keep the same gap','Increase the gap'],1,'Wet roads can increase stopping distance. Ease off gradually.'],
 [[29,48,8,24],'Adequate tread alone does not rule out damage such as bulges.','A main groove measures 1.4 mm at one point and 2 mm elsewhere. Is the tread legal?',['No','Yes, the average is enough'],0,'The shallowest reading is below 1.6 mm. An average cannot cancel it out.'],
 [[60,40,12,10],'Music and fresh air cannot replace sleep.','You struggle to keep your eyes open ten minutes from home. What do you do?',['Stop somewhere safe and rest','Turn up the music and continue'],0,'Even a short distance is dangerous if you are struggling to stay awake.'],
 [[51,58,14,19],'Never put a rear-facing seat in front of an active passenger airbag.','The front passenger airbag cannot be switched off. Where should a rear-facing seat go?',['On the front seat pushed back','In a compatible rear seat'],1,'Moving the front seat back still leaves the airbag active. Check the car and seat manuals.'],
 [[29,59,17,19],'Even a short trip can involve an emergency stop.','A heavy toolbox sits low in the boot but can slide sideways. Is it ready to transport?',['No, secure it first','Yes, it is low enough'],0,'Low placement helps stability. Restrain the box so it cannot slide or tip.']
]
function chapterScene(i){
 const [n,ask,answer]=teaching[i],pair={2:0,6:10,7:9}[i]
 const [spot,note,question,options]=sceneChecks[i]
 let art
 if(i===1){
  art='<div class="clueJunction">'+junction([['car',0,0],['lorry',90,1],['cyclist',-90,2]],'yieldA',1)+'<span class="clueRing" aria-hidden="true"></span></div>'
 }else if(pair!=null){
  art=compareRoads(pairs[pair][1],pairs[pair][2])
 }else{
  const shape=spot==='arrow'?'<path d="M12 84 L31 77 L29 73 L41 76 L34 86 L33 82 L14 89 Z" fill="white"/>':
   `<ellipse cx="${spot[0]}" cy="${spot[1]}" rx="${spot[2]}" ry="${spot[3]}"/>`
  art=streetPhoto(n,`<svg class="clueMark" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#102248" stroke-width="2.5" stroke-linejoin="round">${shape}<g stroke="white" stroke-width="1.1">${shape}</g></svg>`)
 }
 return `<section class="studyview"><div>${art}</div><div><span class="cap">Read the scene</span>
 <h3>${ask}</h3><details><summary>Reveal the clue</summary>
 <p>${answer}</p><p class="clueNote">${note}</p>
 <div class="clueCheck"><span class="cap">Try another situation</span>
 <fieldset><legend>${question}</legend>
 ${options.map((label,k)=>`<button type="button" aria-pressed="false" onclick="answerScene(this,${i},${k})">${label}</button>`).join('')}
 </fieldset><div role="status" aria-live="polite"></div></div></details></div></section>`
}
function answerScene(button,i,k){
 const check=button.closest('.clueCheck')
 const correct=sceneChecks[i][4]===k
 for(const option of check.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option===button))
 check.dataset.result=correct?'right':'retry'
 check.querySelector('[role=status]').textContent=(correct?'Correct. ':'Try again. ')+sceneChecks[i][5]
}
const visualKeys=[
 [/trailer|towing|caravan/,12],[/ambulance|emergency vehicle|blue flashing/,28],[/medicine|medication|drug/,25],[/alcohol|drink/,24],[/tyre|tread/,9],[/child seat|restraint|airbag|child.*tall/,30],[/belt/,11],[/mobile|phone|device/,26],[/level crossing|railway/,18],[/bus stop|bus .*stop/,17],[/zebra|pedestrian crossing/,5],[/tram/,15],[/blind spot|mirror/,20],[/cycl|bicycle/,4],[/lorry|truck/,19],[/roundabout/,16],[/tunnel/,14],[/roadworks|temporary marking/,22],[/motorway shoulder|breakdown|hard shoulder/,31],[/traffic jam|queue/,21],[/heavy rain|rain alone|aquaplan/,13],[/fog/,6],[/dark|night|beam|headlight/,23],[/tired|sleep|fatigue/,10],[/motorway|autosnelweg/,2],[/autoweg|rural|outside a built/,0],[/load|luggage|cargo/,27],[/park/,7],[/residential|built-up|erf\b/,1],[/brak|gap|follow/,8]]
function illustrative(q){
 let x=visualKeys.find(([p])=>p.test(q.q.toLowerCase()))
 return x?x[1]:({'Road signs':0,Priority:1,'Speed limits':0,Hazards:1,'Road use':0,'Other road users':1,'Lights & signals':29,'Stopping & parking':7,'Safe distance':8,Vehicle:29,'Driver fitness':29,Safety:11,'Licence & load':29})[q.cat]
}
for(let q of bank){
 if(q.clip||q.pair||q.type==='image')continue
 let old=q.art,n=illustrative(q)
 if(q.group==='licenceCalc')n=12
 if(q.cat==='Hazards')n=({readJ21:3,readJ24:20,readJ22:5,readJ10:18,readJ13:18,readJ33:21,readJ20:13,readJ14:15,readJ16:22,readJ9:16})[q.group]??n
 if(q.group?.startsWith('read')&&q.cat==='Road signs')n=({readG1:2,readG3:0,readG5:1,readH1:1,readG11:4,readJ21:3,readJ22:5,readJ10:18,readJ14:15,readJ9:16,readJ16:22,readJ24:4,readJ33:21,readL13:14,readL2:5,readC10:12})[q.group]??(q.group.startsWith('readE')?7:n)
 if(q.group==='fog'||q.group==='stopping'){
 const panel=old()
 n=panel.includes('Rain')||panel.includes('rain')?13:panel.includes('Fog')?6:panel.includes('Night')?23:panel.includes('Queue')?21:panel.includes('Snowfall')?29:0
 }
 if(q.group?.startsWith('motor'))n=old().includes('trailer')||old().includes('caravan')?12:2
 if(!old)q.art=()=>streetPhoto(n,'<span class="context">Chapter illustration</span>')
 else if(old().startsWith('<div class="sign">'))q.art=()=>streetPhoto(n,'<div class="inset">'+old()+'</div>','signed')
 else q.art=()=>'<div class="instrument">'+streetPhoto(n)+old()+'</div>'
}
const spotQuestions=[
 [3,'Hazards','Which detail suggests a child could run into your path next?','The ball beside the parked vehicle','The colour of the van','The width of the street','A moving ball can be followed by a child hidden behind the vehicle. Slow down before you reach the gap.'],
 [20,'Hazards','You intend to turn right. The road user in the mirror is continuing straight alongside you. What should you do?','Let the cyclist pass before turning','Turn as soon as the cyclist leaves the mirror','Accelerate to complete the turn first','The cyclist is continuing on the same road. Check the blind spot and wait until the entire path of your turn is clear.'],
 [5,'Hazards','The pedestrian is clearly about to cross here. No signals are operating. What is required?','Allow the pedestrian to cross','Continue until a foot touches the stripes','Flash your headlights and maintain speed','The zebra crossing protects people already crossing and those who clearly intend to cross. Slow early and stop if needed.'],
 [18,'Hazards','A train has just passed. The barrier is still down. What should you do?','Wait for the barrier to open fully and the warning to end','Go around the barrier if the first track is clear','Drive up to the nearest rail to improve your view','A second train may approach. Stay behind the barrier and cross only when the warning has ended and the exit is clear.'],
 [28,'Hazards','The vehicle shown is using blue flashing lights and a two-tone siren behind you. What should you do?','Make room predictably and let it pass safely','Stop immediately regardless of traffic behind','Follow closely in its wake','With both signals it is a priority vehicle. Give it room while avoiding sudden moves that create another danger.'],
 [31,'Safety','You have broken down here. Everyone can safely leave the car. Where should you wait for help?','Behind the barrier or well away from traffic on the verge','Between the car and the traffic lane','Directly behind the car on the hard shoulder','A stationary car can be struck by passing traffic. Get everyone away from the carriageway and behind the barrier where possible.','https://www.rijkswaterstaat.nl/wegen/ongeval-en-pech/pech-op-de-snelweg'],
 [14,'Road use','Your car develops a problem here. You can safely drive a short distance to the exit. Where should you stop?','In a safe place outside the tunnel','Immediately in the traffic lane','On the walkway inside the tunnel','If you can safely leave the tunnel, stop in a safe area beyond it. This reduces the danger to you and other traffic.','https://www.rijkswaterstaat.nl/wegen/ongeval-en-pech/pech-file-ongeval-of-brand-in-een-tunnel'],
 [27,ld,'Before carrying this load, what check helps protect the occupants in a sudden stop?','Check that the boxes cannot slide or fly forward','Check only that the boot closes','Put the heaviest box on top','Loads can shift when braking or turning. Keep heavy items low and restrain the boxes securely.'],
 [22,'Road use','The temporary markings conflict with the original lines. Which route should you follow if there are no other instructions?','The temporary route','The original route','Whichever route has the least traffic','Temporary markings take precedence over conflicting ordinary markings. Look well ahead for shifts in lane position.']
]
for(let [n,cat,q,ans,b,c,why,src] of spotQuestions)add({cat,q,opts:[ans,b,c],ans,why,src:src||RVV,art:()=>streetPhoto(n,'','spot'),group:'spot'+n,spot:true})
function roadInteraction(q,lock){
 return letter=>{
 let ix=s.options[s.i].findIndex(x=>x.startsWith(letter+' · '))
 if(ix<0)return null
 let x=s.options[s.i][ix],ans=lock?q.ans:response(q)
 let chosen=Array.isArray(ans)?ans.includes(x):ans===x
 return {action:lock?'':'choose('+ix+')',rank:chosen&&q.type==='order'?ans.indexOf(x)+1:0,selected:chosen,ok:lock&&chosen}
 }
}
function visualPractice(){
 let take=f=>pick(bank.filter(f),1)[0]
 let list=[bank.find(q=>q.group==='pair0'),take(q=>q.group==='triple'),take(q=>q.group==='crossmulti'),take(q=>q.cat==='Hazards'&&q.spot),take(q=>q.pair&&q.cat==='Road signs'),take(q=>q.group==='junctionturn'),take(q=>q.group==='pair10'||q.group==='pair11'),take(q=>q.group==='junctionequal'),take(q=>q.spot&&q.cat!=='Hazards'),take(q=>q.group==='junctiontram')]
 start(list,'Visual practice')
}
