function addJunctions(){
const types=['car','cyclist','motorcyclist','van','lorry','bus']
const names={equal:['Both roads are paved and equal.','At an equal junction, give way to drivers from your right. Cyclists count as drivers.'],yieldA:['Look at the triangular road markings.','Drivers facing shark teeth must give priority to drivers on the intersecting road.'],yieldB:['Look at the triangular road markings.','The triangles on the approach point towards the driver who must give way.'],dirtA:['The north–south road is unpaved.','Drivers on an unpaved road must give way to drivers on a paved road, even those coming from the left.'],dirtB:['The east–west road is unpaved.','Traffic on the unpaved road gives way to drivers on the paved road.'],tram:['No signs or traffic lights control this crossing.','At an otherwise equal junction, drivers must give way to trams from either side.'],turn:['Both vehicles are on the same road.','A driver turning left must let oncoming traffic going straight pass first.']}
let n=0
for(let [rule,[intro,why]] of Object.entries(names)){
for(let side of [-90,90]){
let len=rule==='tram'?6:rule==='turn'?10:12
for(let k=0;k<len;k++){
let a=k%6,b=(a+1+Math.floor(k/6)*2)%6, swap=(k+Math.floor(k/3)+(side===90?1:0))%2,turn=rule==='turn'?(side===90?1:0):-1
let cars=[[types[a],0,swap],[rule==='tram'?'tram':types[b],turn>=0?180:side,1-swap]]
let first=rule==='equal'?+(side===-90):rule==='turn'?1-turn:+(['yieldA','dirtA','tram'].includes(rule))
let labels=cars.map(([t,r,id])=>'ABC'[id]+' · '+t),mode=n++%3
let correct=labels[first],subject=(k+Math.floor(k/2))%2
add({cat:'Priority',q:intro+' '+(mode===1?'Must '+labels[subject].replace(' · ',' (')+') give way to the other driver?':mode===2?'Put the two road users in crossing order.':'Who has priority?'),type:['choice','choice','order'][mode],opts:mode===1?['Yes','No']:labels.slice().sort(),ans:mode===1?(subject!==first?'Yes':'No'):mode===2?[correct,labels[1-first]]:correct,why:why+' '+correct+' goes first.',src:RVV,crossing:{cars,rule,turn,order:[first,1-first]},art:interact=>junction(cars,rule,turn,interact),clip:true,group:'junction'+rule})
}
}
}
for(let i=0;i<24;i++){
let flip=i%2, ids=[[0,1,2],[0,2,1],[1,2,0],[2,0,1],[2,1,0],[1,0,2]][i%6]
let cars=[[types[i%6],0,ids[0]],[types[(i+2+Math.floor(i/6))%6],90,ids[1]],[types[(i+3+Math.floor(i/6))%6],-90,ids[2]]]
let labels=cars.map(([t,r,id])=>'ABC'[id]+' · '+t),ans=[labels[flip?1:2],labels[flip?2:1],labels[0]]
add({cat:'Priority',q:'All three arrive together. Who goes first, second and last?',type:'order',opts:labels.slice().sort(),ans,why:'The driver facing the shark teeth waits for both crossing drivers. On the through road, the left turn must wait for oncoming traffic going straight.',src:RVV,crossing:{cars,rule:'yieldA',turn:flip?2:1,order:[flip?1:2,flip?2:1,0]},art:interact=>junction(cars,'yieldA',flip?2:1,interact),clip:true,group:'triple'})
}
}
