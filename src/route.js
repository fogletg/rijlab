// Append only. Existing question and lesson IDs are stored on learners' devices.
const cbrSubjects='https://www.cbr.nl/nl/rijbewijs-halen/auto/theorie-examen-auto/onderwerpen-in-het-theorie-examen'
const bRequirements='https://wetten.overheid.nl/BWBR0015601/'
const adasSource='https://zoek.officielebekendmakingen.nl/stcrt-2025-40398.html'
const inspectionSource='https://www.rdw.nl/apk/over-de-apk'
const extraSources={
 28:'https://www.rijksoverheid.nl/themas/verkeer-en-vervoer/voertuigen-op-de-weg/bromfiets/brommobiel',
 54:bRequirements,
 57:'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/verkeersveiligheid/wat-moet-ik-verplicht-in-mijn-auto-hebben',
 58:'https://www.bovag.nl/techneutentaal/actieve-hoofdsteun',
 67:bRequirements
}
function lessonSources(u){
 return [...new Set([...u.ids.map(id=>bank[id].src),extraSources[u.index]].filter(Boolean))]
}
const oldBankSize=bank.length
function extendCourse(lesson,source,items){
 const index=courseUnits.length,ids=[]
 for(const [q,ans,b,c,why] of items){
  ids.push(bank.length)
  add({cat:'Vehicle',q,ans,opts:[ans,b,c],why,src:source})
 }
 const unit={...lesson,index,ids}
 courseUnits.push(unit)
 for(const id of ids)courseByQuestion[id]=unit
}
extendCourse({
 title:'What can your driving aids actually see?',
 terms:'rijhulpsysteem · driver assistance system (ADAS) / dode hoek · blind spot',
 rule:'Cameras, radar and other sensors help the car detect traffic or lane markings. A warning asks you to act. Some systems can also steer or brake briefly. Keep watching the road, keep your hands on the wheel and be ready to intervene.',
 change:'Adaptive cruise control (ACC) adjusts speed to follow a vehicle at a selected gap. Lane departure warning alerts you if you drift. Lane keeping assistance may also steer. Automatic emergency braking (AEB) can brake when a collision threatens. None guarantees a clear path.',
 ask:'You want to change lanes. The blind spot warning light is off. Is that enough?',
 answer:'No. Check the mirrors and your blind spot yourself. A dark light only means you have no warning. Wait if you cannot see enough.',
 situation:['Reversing out of a drive','A reversing camera shows empty paving. A child is walking towards the drive from the side.','What does the picture leave out?','The camera shows only part of the surroundings. Check all around the car and wait until you can reverse safely.']
},adasSource,[
 ['Traffic ahead slows. Which aid can adjust speed to keep a selected gap?','Adaptive cruise control','Lane departure warning','Blind spot warning','Adaptive cruise control can reduce speed to follow a detected vehicle. Check the actual gap and brake yourself when needed.'],
 ['Your car gives a lane departure warning. What can you assume?','You have been alerted to possible drift','The car has steered back','The next lane is clear','A lane departure warning alerts you. Check your position and steer safely yourself.'],
 ['Which aid can make a steering correction if you drift towards a lane line?','Lane keeping assistance','A reversing camera','Adaptive cruise control alone','Lane keeping assistance can correct steering. Stay in control even when assistance is active.'],
 ['You see a queue ahead. Should you wait for automatic emergency braking?','No, respond and brake as needed','Yes, the car always stops in time','Yes, if cruise control is on','Automatic emergency braking can help when a collision threatens. It cannot guarantee a timely stop.'],
 ['No blind spot warning appears before you move left. What should you do?','Check mirrors and blind spot yourself','Move as soon as you signal','Check only the rear-view mirror','The absence of a warning does not prove that the blind spot is empty. Check before moving.'],
 ['Your reversing camera shows an empty path. What still needs checking?','The area around the car, including the sides','Only the parking lines','Only the dashboard','A camera has a limited view. Someone may be approaching from outside the picture.']
])
extendCourse({
 title:'Spot a defect before setting off',
 terms:'stuurinrichting · steering / remmen · brakes / wielophanging · suspension',
 rule:'Check that the steering responds, the brakes work normally and the car sits level. A steering wheel that turns without a prompt response, an unusually soft brake pedal or one low corner can signal a serious defect. Leave the car parked and arrange a check.',
 change:'Walk around the car. Look for damaged lights, indicators, reflectors and mirrors. Check the horn, washers, wipers and seat belts. A loose exhaust or an unexpected loud noise needs attention. A recent APK inspection cannot rule out a new fault.',
 ask:'A wiper moves but leaves the windscreen smeared. Is the check complete?',
 answer:'No. Check the glass, washer fluid and blades. Restore a clear view before driving.',
 situation:['A borrowed car','You adjust the seat and mirrors. The belt clicks in, but comes loose when you pull it.','Can a short trip make that safe?','No. The buckle must hold. Do not use the seat until the belt works correctly.']
},inspectionSource,[
 ['Before departure the steering wheel turns a long way before the wheels respond. What now?','Leave the car parked and arrange a check','Drive slowly to test it in traffic','Wait for the next APK','The wheels should respond to the steering. Excessive free movement needs investigation before driving.'],
 ['The brake pedal feels unusually soft before you set off. What should you do?','Have the brakes checked before driving','Rely on the parking brake during the trip','Drive with a slightly larger gap','An unusually soft pedal can indicate a brake fault. Keep the vehicle parked and get qualified help.'],
 ['With no load on level ground one corner of the car sits much lower. What needs checking?','Tyres and suspension','The radio settings','The rear fog lamp switch','A low corner can indicate a tyre or suspension problem. Check the cause before using the car.'],
 ['A brake light has failed since your recent APK inspection. What should you do?','Have the defective light fixed before the trip','Wait for the next APK','Turn on the rear fog lamp instead','An APK inspection checks the car at one point in time. A new light defect still needs attention.']
])

// Lesson numbers here are stable zero-based IDs. Display order is independent.
const route=[
 {name:'Driving laws and responsibilities',units:[61,62,51,52,63],topics:[10,12],trips:[10,12],goal:'Check who may drive, which documents you need and when to leave the car parked.'},
 {name:'Know your vehicle',units:[46,47,67,48,50,64,65],topics:[9],trips:[9],goal:'Check your car, recognise warning lights and secure your load before leaving.'},
 {name:'Using the road',units:[28,24,23,14,15,16,17,37,38,39,40,41],topics:[2,7],trips:[2,7],goal:'Choose your position and speed, pass safely and decide where you can stop.'},
 {name:'Who goes first?',units:[8,9,10,11,12,29,13],topics:[1,5],trips:[1,5],goal:'Follow each road user through a junction and decide whose path must stay clear.'},
 {name:'Special roads and manoeuvres',units:[26,27,25,30,31,21],topics:[4],trips:[4],goal:'Join a motorway, handle roadworks and make space for unusual traffic.'},
 {name:'Driving safely and emergencies',units:[58,53,32,33,34,55,56,57],topics:[11,6],trips:[11,6],goal:'Protect passengers, use lights correctly and decide what to do when something goes wrong.'},
 {name:'Signs, signals and road markings',units:[0,1,2,3,4,5,6,7,35,36],topics:[0],trips:[0],goal:'Read the sign, check the markings and decide which instruction applies.'},
 {name:'Recognising risks and responsible driving',units:[18,19,20,22,42,43,44,45,59,60,54,66,49],topics:[3,8],trips:[3,8],goal:'Spot hidden hazards, allow room to stop, understand driver assistance and save fuel.'}
]
const names=route.map(c=>c.name)
const oldTopics=['Road signs','Priority','Speed limits','Hazards','Road use','Other road users','Lights & signals','Stopping & parking','Safe distance','Vehicle','Driver fitness','Safety','Licence & load']
const oldGroups=courseByChapter.slice()
const defaultChapter=oldTopics.map((_,i)=>route.findIndex(c=>c.topics.includes(i)))
courseByChapter.splice(0,courseByChapter.length,...route.map((c,i)=>c.units.map((index,j)=>{
 const u=courseUnits[index]
 u.chapterIndex=i
 u.step=j+1
 for(const id of u.ids)bank[id].chapter=c.name
 return u
})))
const orderedUnits=courseByChapter.flat()
function previousChapter(i,n){
 return oldGroups[i]?.includes(courseUnits[n])?courseUnits[n].chapterIndex:defaultChapter[i]
}
function upgradeRoute(data){
 if(data.routeVersion===2)return data
 const test=data.runs.chapter?.chapterTest
 if(test){
  test.legacyTopic=test.chapter
  test.chapter=defaultChapter[test.legacyTopic]
 }
 if(data.lastChapter!=null)data.lastChapter=previousChapter(data.lastChapter,data.lastUnit)
 // Keep the original chapter-level evidence. A partial overlap cannot certify a new chapter.
 data.previousRoute={studied:data.studied||{},checkpoints:data.checkpoints||{}}
 data.studied={}
 data.checkpoints={}
 courseByChapter.forEach((units,i)=>{
  if(units.every(u=>data.units?.[u.index]))data.studied[i]=true
 })
 data.routeVersion=2
 return data
}
