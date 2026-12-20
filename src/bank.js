const RVV='https://wetten.overheid.nl/BWBR0004825/',EN='https://www.government.nl/documents/2024/02/09/road-traffic-signs-and-regulations-in-the-netherlands',GOV='https://www.rijksoverheid.nl/themas/verkeer-en-vervoer/',SPEED=GOV+'verkeersveiligheid/vraag-en-antwoord/verkeersveiligheid/wat-is-de-maximumsnelheid-voor-auto-s-op-de-snelweg',TOW=GOV+'rijbewijs/vraag-en-antwoord/rijbewijs/met-welk-rijbewijs-mag-ik-een-motorvoertuig-met-aanhangwagen-besturen',GAP='https://www.anwb.nl/auto/rijden/bumperkleven',CBR='https://www.cbr.nl/nl/veelgestelde-vragen/hoe-gaat-het-theorie-examen-voor-de-auto'
const bank=[], add=o=>bank.push({id:bank.length,type:'choice',src:RVV,...o}),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const signMap=Object.fromEntries(SIGNS.map(s=>[s[0],s]))
const pic=code=>'<div class="sign">'+signMap[code][2]+'</div>'
const meter=(a,b,c,d,ico='car')=>`<div class="meter">${icon(ico,42)}<div><small>${a}</small><strong>${b}</strong></div><div><small>${c}</small><strong>${d}</strong></div></div>`
const limit=(v,e=false)=>`<div class="limit ${e?'led':''}"><b>${v}</b></div>`
const yn=(cat,q,correct,why,art,group,src=RVV)=>add({cat,q,opts:['Yes','No'],ans:correct?'Yes':'No',why,art,group,src})
const num=(cat,q,answer,unit,why,art,group,src=RVV)=>add({cat,q,type:'number',ans:String(answer),unit,why,art,group,src})
for(let [cat,q,ans,b,c,why,src] of [...RULES,...KNOW])add({cat,q,opts:[ans,b,c].filter(Boolean),ans,why,src})
SIGNS.forEach(([code,name,art,why],i)=>{
let peers=SIGNS.filter(s=>s[0]!==code&&s[0][0]===code[0]&&s[1]!==name)
if(peers.length<2)peers=SIGNS.filter(s=>s[0]!==code&&s[1]!==name)
let others=[peers[i%peers.length],peers[(i+1)%peers.length]]
add({cat:'Road signs',q:'What does this sign mean?',art:()=>pic(code),opts:[name,...others.map(s=>s[1])],ans:name,why:code+' · '+why,src:EN,group:'read'+code})
add({cat:'Road signs',q:'Select the sign that means “'+name+'”.',type:'image',opts:[code,...others.map(s=>s[0])],ans:code,why:code+' · '+why,src:EN,group:'read'+code})
})
addJunctions()
const sp='Speed limits',ld='Licence & load',pk='Stopping & parking',li='Lights & signals',ds='Safe distance'
for(let [road,v,code] of [['on an ordinary street inside a built-up area',50,'H1'],['on an ordinary rural road outside a built-up area',80,'H2'],['on an autoweg outside a built-up area',100,'G3'],['in an erf (residential zone)',15,'G5']]){
for(let [vehicle,cap] of [['a car',130],['a car towing a 1,200 kg caravan',90],['a car with a bike rack',130],['a motorcycle',130]]){
let max=Math.min(v,cap)
num(sp,'You are driving '+vehicle+' '+road+'. No separate speed signs apply. What is the legal maximum?',max,'km/h',code+' identifies the road setting. The default '+road+' is '+v+' km/h.'+(cap===90?' Compare that with the 90 km/h trailer cap. Use the lower value, '+max+' km/h.':vehicle.includes('rack')?' A bike rack does not count as a trailer.':''),signMap[code]?()=>pic(code):null,'road'+code)
}}
for(let [vehicle,cap] of [['Car',130],['Car + bike rack',130],['Car + 750 kg trailer',90],['Car + 1,400 kg caravan',90]]){
for(let [i,[day,night,time,matrix]] of [[100,130,'06:15',0],[100,120,'21:00',0],[100,130,'18:45',70],[100,100,'23:30',90],[100,120,'05:50',0],[100,130,'19:15',0],[100,130,'11:00',50],[100,120,'13:00',0],[100,130,'22:20',100],[80,80,'14:20',0],[130,130,'12:10',0],[100,100,'20:30',70]].entries()){
let base=+time.slice(0,2)>=6&&+time.slice(0,2)<19?day:night,max=Math.min(base,cap,matrix||130)
let art=()=>`<div class="speedpanel"><div class="vehicle">${icon(cap===90?'load':'car',26)} ${vehicle} · ${time}</div><div class="limits">${limit(day)}<small>${day===night?'All day':'06–19 h'}</small>${day===night?'':limit(night)+'<small>19–06 h</small>'}${matrix?limit(matrix,true)+'<small>Overhead</small>':''}</div></div>`
let why=(day===night?'The sign applies all day. ':base===day?'Read the 06:00 to 19:00 panel. ':'Use the overnight panel, from 19:00 until 06:00. ')+'At '+time+' the roadside limit is '+base+' km/h.'+(matrix?' The lower overhead limit of '+matrix+' km/h replaces the roadside limit for this lane.':'')+(cap===90?' The towing limit of 90 km/h also applies. Use the lowest applicable limit.':vehicle.includes('rack')?' A bike rack does not change the limit.':'')
if(i%3===0){let speed=[100,110,60,90][i/3];yn(sp,'On this motorway, would driving at '+speed+' km/h exceed your limit?',speed>max,why,art,'motor'+i,SPEED)}
else num(sp,'What is your maximum legal speed on this motorway?',max,'km/h',why,art,'motor'+i,SPEED)
}}
for(let [road,req] of [['autoweg',50],['autosnelweg (motorway)',60]])for(let v of [45,49,50,55,59,60,65]){
yn(sp,'A motor vehicle can and may drive at most '+v+' km/h. Does it meet the speed requirement to enter an '+road+'?',v>=req,'The access threshold is '+req+' km/h. It concerns capability and legal permission, not a compulsory driving speed.',()=>pic(road==='autoweg'?'G3':'G1'),'access'+road,GOV+'wegen/vraag-en-antwoord/wegen/wat-is-de-minimumsnelheid-voor-het-wegverkeer')
}
for(let [i,car] of [1600,1850,2100,2350,2600,2850,3100].entries())for(let tr of [750,3500-car>750?3500-car:800,3600-car>750?3600-car:950,4250-car,4350-car,1250]){
let total=car+tr, b=tr<=750||total<=3500, plus=total<=4250
let art=()=>meter('Car',car+' kg','Trailer',tr+' kg','load'),why='The permitted maximum masses add up to '+total+' kg. '+(tr<=750?'A trailer of up to 750 kg is allowed with B even if the combination exceeds 3,500 kg.':'Above 750 kg for the trailer, B allows a combined 3,500 kg and B with code 96 allows 4,250 kg.')
if((tr===1250&&[3500-car,3600-car,4250-car,4350-car].includes(tr)))continue
if(i%3===0)add({cat:ld,q:'These are permitted maximum masses. Which is the lowest sufficient licence for this combination? Assume towing capacity is adequate.',ans:b?'B':plus?'B with code 96':'BE',opts:['B','B with code 96','BE'],why,art,group:'licenceCalc',src:TOW})
else yn(ld,'These are permitted maximum masses. Does '+(i%3===1?'an ordinary B licence':'B with code 96')+' cover this combination? Assume adequate towing capacity.',i%3===1?b:plus,why,art,'licenceCalc',TOW)
}
for(let [kind,unit,limits] of [['width','m',[1.9,2.1,2.3]],['height','m',[2.2,2.5,3.2]],['length','m',[5,7,9]],['actual mass','t',[1.8,2.2,3.5]]]){
for(let v of limits)for(let offset of [-.1,0,.2]){
let m=+(v+offset).toFixed(1),value=v.toFixed(1).replace('.',',')+' '+unit
let [base,old]={width:['C18','2,3m'],height:['C19','3,1m'],length:['C17','10 m'],'actual mass':['C21','5,4t']}[kind]
let art=()=>pic(base).replace(old,kind==='length'?v+' m':value.replace(' ',''))
yn('Road signs','The '+kind+' of your '+(kind==='length'?'car and trailer':'vehicle')+' including its load is '+m+' '+unit+'. Does this particular sign prohibit you from entering?',m>v,'This restriction applies when the '+kind+' including the load exceeds '+v+' '+unit+'. '+(offset===0?'Equality does not exceed the limit. Check actual clearance separately.':'The displayed comma is a decimal separator.'),art,'measure'+kind)
}}
for(let [item,d,act] of [['zebra crossing',5,'stop to let a passenger out'],['junction',5,'park'],['bus stop sign without any block markings',12,'park'],['zebra crossing',5,'park'],['bus stop sign without any block markings',12,'stop just long enough for a passenger to board immediately']]){
for(let m of [d-4,d-2,d-1,d+1,d+2,d+5]){
let except=act.includes('board'),ok=m>=d||except
yn(pk,'You are '+m+' m '+(m%2?'before':'past')+' a '+item+'. May you '+act+' here? Assume a safe location with no other restrictions.',ok,except?'The bus-stop rule allows an immediate pick-up or drop-off. Do not wait there.':'The exclusion distance for this action is '+d+' metres '+(item==='junction'?'from the junction.':'on either side.'),()=>meter('Distance',m+' m','Position',m%2?'Before':'After','park'),'park'+item)
}}
const timeText=n=>[Math.floor(n/60),n%60].map(v=>('0'+v).slice(-2)).join(':')
for(let [i,m] of [481,497,509,515,539,552,560,584,602,629,634,659,678,703,728,746,761,786,801,832,843,861,887,912].entries()){
let rounded=Math.ceil(m/30)*30, allowed=[1,2,3][i%3],end=rounded+allowed*60,ask=i%2===0,ans=ask?rounded:end
add({cat:pk,q:ask?'In this active blue zone you park by a blue line. What arrival time may you display if you round up?':'Your disc is rounded up to the next half hour. When does your parking time expire?',opts:[ans,ans-30,ans+30].map(timeText),ans:timeText(ans),why:'Arrival at '+timeText(m)+' can be rounded up to '+timeText(rounded)+'. The '+allowed+' h period then ends at '+timeText(end)+'.',art:()=>meter('Arrival',timeText(m),'Blue zone',allowed+' h','park'),group:'disc'})
}
for(let weather of ['Fog','Snowfall','Heavy rain'])for(let m of [20,35,45,49,50,55,80]){
yn(li,'May you use your rear fog light in these conditions?',weather!=='Heavy rain'&&m<50,'Rear fog lights are permitted only in fog or snowfall with visibility below 50 metres. Rain alone never qualifies.',()=>meter('Weather',weather,'Visibility',m+' m','eye'),'fog',GOV+'verkeersveiligheid/vraag-en-antwoord/verkeersveiligheid/wanneer-moet-ik-mijn-autoverlichting-gebruiken')
}
for(let v of [30,40,50,60,70,80,90,100,120,130]){
for(let t of [1,2,3]){
let metres=v*t/3.6,d=Math.round(metres)
let working=v+' km/h ÷ 3.6 × '+t+' s'+(Number.isInteger(metres)?' = '+d+' m.':' ≈ '+metres.toFixed(2)+' m. Round only the final distance to get '+d+' m.')
num(ds,t===1?'At a constant speed, how far do you travel during this reaction time? Round to the nearest metre.':'How many metres correspond to this time gap at constant speed? Round to the nearest metre.',d,'m',working+' This is distance travelled before any braking.',()=>meter('Speed',v+' km/h',t===1?'Reaction':'Time gap',t+' s','speed'),'timeGap'+t,GAP)
}
for(let delta of [-6,4]){
let threshold=v*2/3.6,d=Math.round(threshold)+delta
let why='At '+v+' km/h, in two seconds you cover '+(Number.isInteger(threshold)?threshold:'about '+threshold.toFixed(2))+' m. Your '+d+' m gap '+(d>=threshold?'meets':'falls short of')+' the two-second guideline. Allow more space in poor conditions.'
yn(ds,'Does this gap meet the two-second guideline at a steady speed in good conditions?',d>=threshold,why,()=>meter('Speed',v+' km/h','Distance',d+' m','speed'),'gap',GAP)
}}
for(let [label,dist] of [['Bend',35],['Crest',55],['Fog',45],['Queue',70],['Night',60],['Heavy rain',50]])for(let delta of [-10,-3,5,15]){
let stop=dist+delta, reaction=Math.floor(stop*.38),braking=stop-reaction
let why='Reaction distance + braking distance = '+reaction+' m + '+braking+' m = '+stop+' m. With '+dist+' m clear, '+(stop<=dist?'you have '+(dist-stop)+' m left.':'you need '+(stop-dist)+' m more.')
yn(ds,'You can see '+dist+' m of clear road. Can you stop within that distance at your present speed?',stop<=dist,why,()=>'<div class="speedpanel"><b>'+label+' · '+dist+' m clear</b>'+meter('Reaction',reaction+' m','Braking',braking+' m','eye')+'</div>','stopping')
}
