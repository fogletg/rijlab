// Original teaching diagrams. See the Dutch RVV 1990 Annex 1 for the legal models.
const SIGNCREDIT = "Original schematic drawings based on RVV 1990, Annex 1 (https://wetten.overheid.nl/BWBR0004825/#Bijlage1) and the Dutch Ministry of Infrastructure and Water Management, Road Traffic Signs and Regulations in the Netherlands (https://www.government.nl/documents/2024/02/09/road-traffic-signs-and-regulations-in-the-netherlands).";
const SIGNS = (() => {
const out=[], R='#cf112c',W='#fff',B='#0053a1',K='#101216',Y='#ffd126',GR='#696c70';
const path=(d,c=K)=>'<path d="'+d+'" fill="'+c+'"/>',
line=(d,w=4,c=K,cap='round')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="'+cap+'" stroke-linejoin="round"/>',
dot=(x,y,r,c=K)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
box=(x,y,w,h,c=K,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>',
txt=(s,y,size,c=K,x=50,width=0)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="Arial, Helvetica, sans-serif" font-size="'+size+'" font-weight="700"'+(width?' textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+s+'</text>',
g=(t,s)=>'<g transform="'+t+'">'+s+'</g>',
at=(s,x,y,scale=1,a=0)=>g('translate('+x+' '+y+') rotate('+a+') scale('+scale+') translate(-50 -50)',s),
flip=s=>g('translate(100 0) scale(-1 1)',s),
plate=(s='',w=96,h=96,c=B)=>box(50-w/2,50-h/2,w,h,c,4)+box(52-w/2,52-h/2,w-4,h-4,W,3)+box(54-w/2,54-h/2,w-8,h-8,c,2)+s,
disc=(s='',c=B)=>dot(50,50,48,c)+s,ring=(s='',c=W)=>disc(dot(50,50,37,c)+s,R),
slash=(x=15,y=15)=>line('M'+x+' '+(100-y)+'L'+(100-x)+' '+y,10,W,'butt')+line('M'+x+' '+(100-y)+'L'+(100-x)+' '+y,8,R,'butt'),
stripes=()=>[-10,-5,0,5,10].map(i=>{let h=Math.sqrt(46*46-i*i)/Math.SQRT2,k=i/Math.SQRT2;return line('M'+(50-h+k)+' '+(50+h+k)+'l'+2*h+' '+(-2*h),3.2,K,'butt')}).join(''),
end=(s='')=>disc(dot(50,50,46,W)+s+stripes(),K),
tri=(s='')=>'<path d="M50 12 L93 87 H7 Z" fill="white" stroke="'+R+'" stroke-width="9.5" stroke-linejoin="round"/>'+s,
add=(id,name,shape,note)=>out.push([id,name,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+shape+'</svg>',note]),
arrow=(c=W)=>path('M42 84V43H26L50 15L74 43H58V84Z',c),
car=(c=K,bg=W)=>path('M12 50L19 30Q21 24 28 24H72Q79 24 81 30L88 50Q92 52 92 58V70H86V78H74V70H26V78H14V70H8V58Q8 52 12 50M20 48H80L74 32H26Z',c)+dot(20,59,5,bg)+dot(80,59,5,bg),
truck=(c=K,bg=W)=>path('M5 23H63V62H5ZM66 34H83L95 51V68H5V64H66ZM71 39V51H88L80 39Z',c)+dot(23,69,9,c)+dot(80,69,9,c)+dot(23,69,3,bg)+dot(80,69,3,bg),
bus=path('M4 28H90L96 42V65H4Z')+box(9,33,76,15,W)+line('M23 32V50M39 32V50M55 32V50M71 32V50',3)+dot(23,66,8)+dot(78,66,8),
walk=(c=K)=>dot(54,16,7,c)+line('M51 30L45 51L34 71L23 86M45 51L64 62L69 85',9,c)+line('M24 50L39 33L51 29L61 43L75 48',6,c),
bike=(c=K)=>line('M37 62a16 16 0 1 1-32 0a16 16 0 1 1 32 0M94 62a16 16 0 1 1-32 0a16 16 0 1 1 32 0',4,c)+line('M21 62L42 36H68L48 62H21M48 62L38 27H30H46M78 62L65 22H76',4,c),
moto=(c=K)=>dot(20,66,14,c)+dot(80,66,14,c)+line('M20 66L30 49L52 46L67 36L80 66M67 36L61 24H54',6,c)+path('M8 44Q14 39 38 43Q54 28 67 42L53 64H26L16 50Z',c)+dot(20,66,6,W)+dot(80,66,6,W),
moped=(c=K)=>line('M36 64a15 15 0 1 1-30 0a15 15 0 1 1 30 0M94 64a15 15 0 1 1-30 0a15 15 0 1 1 30 0',5,c)+line('M21 64H48L67 37M79 64L61 21H52M44 62L34 38H24H41',5,c)+box(12,35,28,8,c,3)+path('M18 45H40L48 54H58L53 68H34L29 51H18Z',c)+dot(68,31,5,c),
round=(c=W)=>[0,120,240].map(a=>at(path('M75 26Q57 5 31 16L26 8L17 37L47 34L40 27Q54 20 67 34Z',c),50,50,1,a)).join(''),
zebra=()=>[0,1,2,3,4].map(i=>path('M'+(29+9*i)+' 69h6l'+(i-2)*2+' 8h-7Z')).join('');
add('A1','Maximum speed of 50 km/h',ring(txt('50',66,47,K,50,56)),'The red ring makes 50 a legal ceiling. Slow down further if conditions require it.');
add('A2','End of the 50 km/h limit',end(txt('50',67,48,GR)),'Check the road type and any other restrictions before increasing speed.');
add('A3','Electronic speed limit of 70 km/h',box(2,2,96,96,K,3)+txt('70',73,65,W,50,74),'The displayed limit is binding. If another speed limit also applies, observe the lower one.');
add('A4','Advisory speed of 50 km/h',plate(txt('50',70,58,W)),'This is a recommended speed. Other applicable limits remain in force.');
add('A5','End of the 50 km/h advisory speed',plate(txt('50',70,58,W))+slash(5,5),'The speed recommendation ends here. Check the legal limit separately.');
const diamond=path('M50 1L99 50L50 99L1 50Z')+path('M50 3L97 50L50 97L3 50Z',W)+path('M50 13L87 50L50 87L13 50Z')+path('M50 15L85 50L50 85L15 50Z',Y);
add('B1','Priority road',diamond,'Drivers on crossing roads must give way. Keep checking for hazards and traffic signals.');
add('B2','End of priority road',diamond+at(stripes(),50,50,.72),'Look for fresh priority signs. The previous road status has ended.');
for(let [n,a,b,desc] of [[3,31,69,'crossroads'],[4,31,50,'junction with a side road on the left'],[5,50,69,'junction with a side road on the right']])
add('B'+n,'Priority at the next '+desc,tri(box(45,34,10,42)+box(a,61,b-a,5)),'The thick line is your road. Drivers on the indicated side road'+(n===3?'s':'')+' must give way at this junction.');
add('B6','Give way to drivers on the crossing road',at(tri(),50,50,1,180),'Slow down and give priority, including to cyclists on the crossing road. Stop if necessary.');
add('B7','Stop and give way to crossing drivers',path('M30 2H70L98 30V70L70 98H30L2 70V30Z',R)+path('M31 5H69L95 31V69L69 95H31L5 69V31Z',W)+path('M32 8H68L92 32V68L68 92H32L8 68V32Z',R)+txt('STOP',63,36,W,50,76),'Come to a complete stop even when the crossing road looks empty. Stop at the stop line if there is one.');
add('C1','Closed to vehicles and riders in both directions',ring(),'Do not drive in. The closure also covers riders and people leading riding animals, draught animals or livestock.');
add('C2','No entry from this end of a one-way road',disc(box(14,42,72,16,W),R),'Do not enter from this direction. Check any exception plate.');
add('C3','One-way street ahead',plate(arrow()),'Motor traffic follows the arrow. Look for exceptions for cyclists.');
add('C4','One-way street running to the right',plate(at(arrow(),50,50,1,90),96,62),'The arrow gives the permitted direction along this street. Check for exceptions.');
add('C6','No motor vehicles with more than two wheels',ring(at(car(),50,50,.72)),'An ordinary passenger car is excluded. A two-wheeled motorcycle is outside this restriction.');
add('C7','No lorries',ring(at(truck(),50,50,.7)),'This closure targets lorries. An ordinary passenger car is outside its scope.');
add('C7a','No buses',ring(at(bus,50,50,.7)),'This sign excludes buses, including coaches.');
add('C7b','No buses or lorries',ring(at(truck(),50,35,.48)+at(bus,50,62,.5)),'Both pictured vehicle categories are excluded.');
add('C10','No motor vehicles towing a trailer',ring(box(25,36,44,23)+box(24,60,55,3)+dot(40,64,6)+dot(40,64,2,W)),'A car towing a caravan is covered too.');
add('C11','No motorcycles',ring(at(moto(),50,50,.69)),'The pictured restriction applies to motorcycles.');
add('C12','No motor vehicles',ring(at(moto(),50,34,.5)+at(car(),50,63,.51)),'Both cars and motorcycles are excluded. The Dutch legal term motor vehicle has specific exceptions, including mopeds.');
add('C13','No powered mopeds or powered disabled vehicles',ring(at(moped(),50,50,.67)),'This also covers light mopeds with the motor running.');
add('C14','No bicycles or non-motorised disabled vehicles',ring(at(bike(),50,50,.67)),'A person riding a conventional bicycle may not enter.');
add('C15','No bicycles, mopeds or disabled vehicles',ring(at(moped(),50,36,.48)+at(bike(),50,63,.48)),'Both pictured categories and disabled vehicles are excluded.');
add('C16','No pedestrians',ring(at(walk(),50,50,.78)),'People travelling on foot must find another route.');
const vertical=path('M42 14H58L50 30ZM42 86H58L50 70Z');
add('C17','Maximum overall length of 10 metres',ring(path('M26 38H47L53 44H60V51H26ZM63 40H74V51H63Z')+dot(32,52,3)+dot(52,52,3)+dot(69,52,3)+line('M22 37V57M78 37V57M22 56H78',1.8)+txt('10 m',73,17)),'Measure the entire combination, including any projecting load.');
add('C18','Maximum width of 2.3 metres',ring(at(vertical,50,50,1,90)+txt('2,3m',57,20,K,50,38)),'Include the load when checking the total width.');
add('C19','Maximum height of 3.1 metres',ring(vertical+txt('3,1m',59,26,K,50,54)),'Include roof boxes and anything else carried on the roof.');
add('C20','Maximum axle load of 4.8 tonnes',ring(txt('4,8t',47,25)+box(28,52,10,20,K,2)+box(62,52,10,20,K,2)+box(36,59,28,5)+dot(50,61,6)),'Check each axle individually. The axle symbol distinguishes this from a total mass limit.');
add('C21','Maximum total mass of 5.4 tonnes',ring(txt('5,4t',61,32,K,50,56)),'Compare the actual total mass of the vehicle or combination, including its load, with the sign.');
add('C22','Restriction on carrying certain dangerous goods',ring(at(truck(),50,50,.67)+box(22,33,35,26)+box(24,35,31,22,'#f3871e')),'The orange panel identifies a restriction concerning certain dangerous loads.');

add('D1','Follow the roundabout counterclockwise',disc(round()),'Follow the arrows. Check priority signs and shark teeth to see who gives way.');
add('D2','Pass this sign on the right',disc(at(arrow(),50,50,1,135)),'Keep to the side indicated by the downward arrow when passing the obstacle.');
add('D3','Pass this sign on either side',disc(at(arrow(),31,59,.63,-135)+at(arrow(),69,59,.63,135)),'Either indicated side is permitted. Choose a safe path and check traffic.');
add('D4','Straight ahead only',disc(arrow()),'The round blue sign requires you to follow the arrow.');
add('D5','Turn right only',disc(at(arrow(),50,50,1,90)),'Follow the mandatory direction while respecting priority rules.');
add('D6','Go straight on or turn right',disc(at(arrow(),42,47,.88)+at(arrow(),63,55,.69,90)),'Choose one of the two indicated directions. A left turn is excluded.');
add('D7','Turn left or right',disc(at(arrow(),29,44,.53,-90)+at(arrow(),71,44,.53,90)+box(44,40,12,39,W)),'The two arrows exclude going straight ahead.');
add('E1','No parking',ring('',B)+line('M20 20L80 80',9,R),'On this side of the road, immediate boarding, alighting or loading may still be allowed if stopping is otherwise legal.');
add('E2','No stopping',ring('',B)+line('M20 20L80 80M20 80L80 20',9,R),'Do not stop voluntarily on this side, even for a quick passenger pick-up.');
add('E4','Parking area',plate(txt('P',80,84,W),75,96),'Check additional plates and markings for conditions or time limits.');
add('E5','Taxi rank',plate(txt('TAXI',59,27,W,50,61),75,96),'Keep the stand free for taxis.');
add('E6','Disabled parking space',plate(dot(41,22,6,W)+line('M42 32L47 53H62L73 76L79 73M46 42H60',6,W)+line('M36 48A17 17 0 1 0 59 65',6,W),75,96),'Check disabled parking entitlement and any vehicle-specific plate before using this space.');
add('E7','Loading and unloading goods',plate(line('M22 33L29 37L43 70L82 54',4,W)+dot(40,74,6,W)+at(box(36,36,28,28,W),56,46,1,-23),75,96),'This space is for actively loading or unloading goods. Waiting for an order is parking.');
add('E12','Park and ride',plate(txt('P+R',61,32,W,50,68)),'This parking area is intended for travellers continuing by public transport.');
add('E13','Carpool parking',plate(txt('P',50,50,W)+txt('Carpool',75,17,W,50,56),76,96),'This area serves people who meet here to share a ride.');
const pair=(heavy=false,c=R,d=K)=>at(heavy?truck(c):car(c),35,50,.315)+at(car(d),66,50,.315);
add('F1','Motor vehicles may not overtake each other',ring(pair()),'In a car, do not overtake another motor vehicle here.');
add('F2','End of the general motor vehicle overtaking ban',end(pair(false,GR,GR)),'Check the road markings and visibility before deciding whether you may pass.');
add('F3','Lorries may not overtake motor vehicles',ring(pair(true)),'The red lorry shows which drivers face the overtaking restriction.');
add('F4','End of the lorry overtaking ban',end(pair(true,GR,GR)),'This ends the restriction specifically on lorries overtaking motor vehicles.');
add('F5','Wait for oncoming traffic',ring(at(arrow(K),36,50,.79,180)+at(arrow(R),64,50,.79)),'Do not continue into the narrow section when traffic approaches from the opposite direction.');
add('F6','Oncoming drivers must let you pass',plate(at(arrow(R),33,50,.9,180)+at(arrow(),67,50,.9),81,96),'The large white arrow is your direction. Make sure the way is clear before proceeding.');
add('F7','No U-turns',ring(line('M68 74V43A17 17 0 0 0 34 43V58',10,K,'butt')+path('M21 53H47L34 73Z'))+line('M21 79L79 21',8,R),'You may not turn around here. Other turns depend on the remaining signs and markings.');
add('F8','End of prohibitions imposed by road signs',end(),'General traffic rules and applicable road markings still apply.');
add('F9','End of prohibitions on electronic signals',box(2,2,96,96,K,3)+line('M16 84L84 16M28 84L84 28M16 72L72 16',5,W,'butt'),'Check permanent signs. This signal only cancels electronic prohibitions.');
add('F10','Stop for a control',ring(box(12,46,76,8)+txt('STOP',42,17)+txt('POLITIE',68,13,K,50,51)),'Stop and follow the instructions of the authority shown.');
const motorway=path('M32 17H44L41 40H26ZM56 17H68L74 40H59ZM25 50H40L36 85H16ZM60 50H75L84 85H64ZM12 42H88V48H12ZM47 48H53V59H47Z',W);
const erf=path('M52 41V28L68 16L84 28V41ZM65 41V32H72V41Z',W)+at(car(W,B),66,61,.44)+at(walk(W),33,44,.65)+at(walk(W),23,68,.32)+dot(41,76,4,W);
for(const [id,title,pic,note,after] of [
[1,'motorway',plate(motorway),'Only motor vehicles permitted and able to reach at least 60 km/h may use a motorway.','Check the next road type and its speed signs.'],
[3,'autoweg (motor road)',plate(at(car(W,B),50,50,.85)),'Only motor vehicles permitted and able to reach at least 50 km/h may use an autoweg.','Follow the rules of the road you enter next.'],
[5,'erf (shared residential area)',plate(erf),'The maximum is 15 km/h. Pedestrians may use the full width of the road.','Check for signs showing the next speed limit.'],
[7,'footpath',disc(walk(W)),'This path is intended for pedestrians. A passenger car cannot use it as a through route.','Look out for pedestrians entering or crossing the road.'],
[11,'compulsory cycle path',disc(at(bike(W),50,50,.83)),'Cyclists must use this path where applicable. Keep your car out of it.','Watch for cyclists joining the carriageway.'],
['12a','cycle and moped path',disc(at(bike(W),50,68,.57)+at(moped(W),50,34,.56)),'Expect both cyclists and moped riders on this path.','Look for cyclists and moped riders changing position.'],
[13,'optional cycle path',plate(txt('fietspad',56,19,W,50,78),96,38),'Cyclists may choose to use this path. Watch for cyclists on the road too.','Look for cyclists rejoining the road.']
]){
add('G'+id,title[0].toUpperCase()+title.slice(1),pic,note);
add('G'+(id==='12a'?'12b':id+1),'End of '+title,pic+(id===13?slash(6,35):id>=7||id==='12a'?slash(17,17):slash(5,5)),after);
}
const town=plate(txt('Vlissingen',57,18,W,50,78),96,40);
add('H1','Start of a built-up area',town,'The default car speed limit inside a built-up area is 50 km/h. Check for local limits.');
add('H2','End of a built-up area',town+slash(6,34),'The next limit depends on the road type and the signs. Do not accelerate automatically.');

const warn=(n,name,pic,note)=>add('J'+n,name,tri(pic),note);
warn(1,'Uneven road surface',path('M23 76Q33 51 46 66Q50 72 54 66Q67 51 77 76Z'),'Slow down before the rough surface and allow room for other road users.');
for(let [n,shape] of [[2,line('M41 76V60Q41 52 47 49L59 44',8,K,'butt')],[4,line('M41 76Q56 74 53 62L47 53Q42 44 55 38',7,K,'butt')]]){
for(let i=0;i<2;i++)warn(n+i,(n===2?'Bend to the ':'Series of bends, first to the ')+(i?'left':'right'),i?flip(shape):shape,'Set your speed before entering the bend and stay on your side of the road.');
}
warn(6,'Steep uphill gradient',path('M23 77L66 59L77 77Z')+at(txt('10%',56,13,K,50,24),48,56,1,-23),'Choose a suitable gear and watch for slow vehicles ahead.');
warn(7,'Steep downhill gradient',path('M77 77L34 59L23 77Z')+at(txt('10%',56,13,K,50,24),52,56,1,23),'Select a suitable lower gear before the descent to help control speed.');
warn(8,'Dangerous junction ahead',line('M36 50L64 78M64 50L36 78',7,K,'butt'),'Check both sides and determine priority from the actual junction rules.');
warn(9,'Roundabout ahead',at(round(K),50,61,.54),'Prepare to slow down and check the priority markings on approach.');
warn(10,'Level crossing with barriers',box(28,60,44,4)+box(28,70,44,4)+[33,41.5,50,58.5,67].map(x=>box(x-2,56,4,22)).join(''),'Stop at flashing red lights and wait until they are off, the barriers are raised and the crossing is clear.');
const bar=box(4,43,92,14,GR)+box(5,44,90,12,W)+box(5,44,18,12,R)+box(77,44,18,12,R),cross=at(bar,50,50,1,24)+at(bar,50,50,1,-24)+box(42,44,16,12,R);
add('J12','Single-track level crossing',cross,'Check both directions before crossing. Enter only if you can clear the tracks.');
add('J13','Level crossing with multiple tracks',cross+line('M6 80L50 60L94 80L89 91L50 73L11 91Z',2,GR)+path('M6 80L50 60L94 80L89 91L50 73L11 91Z',W)+path('M6 80L22 73L27 84L11 91ZM94 80L78 73L73 84L89 91ZM41 64L50 60L59 64V77L50 73L41 77Z',R),'Another train may follow on a different track. Wait until it is safe and permitted to cross.');
warn(14,'Tram crossing',box(35,51,30,21,K,3)+box(38,54,24,9,W)+dot(50,67,2,W)+line('M34 79L42 72M66 79L58 72M50 51L44 45L50 39L56 45Z',2.5),'Check the tracks in both directions. Trams cannot steer around you.');
warn(15,'Opening bridge',path('M25 67H35V74H25ZM65 67H75V74H65ZM31 65L51 44L56 48L36 68Z')+line('M26 78Q32 74 38 78T50 78T62 78T74 78',2),'Prepare for a stop. Never drive past a red bridge signal.');
warn(16,'Roadworks',dot(47,44,4)+line('M45 51L41 62L34 76M41 62L50 66L48 76M45 51L55 59',4)+line('M35 54L66 73',2)+path('M55 77L65 67L77 77Z'),'Reduce speed and follow temporary signs and markings. Look for workers and equipment.');
const narrowing='M33 77V65L43 54V45',straight='M43 77V45';
warn(17,'Road narrows on both sides',line(narrowing,5)+flip(line(narrowing,5)),'Check the space available for oncoming traffic and cyclists.');
warn(18,'Road narrows on the right',line(straight,5)+flip(line(narrowing,5)),'Look for road users on your right who may need extra space.');
warn(19,'Road narrows on the left',line(narrowing,5)+flip(line(straight,5)),'Check the space available and watch for traffic changing position.');
warn(20,'Slippery road',at(car(),50,51,.34,12)+line('M40 59C26 63 58 68 33 77M60 62C46 68 74 70 53 78',3),'Slow down smoothly. Avoid abrupt braking and steering.');
warn(21,'Children',at(walk(),46,58,.51)+at(walk(),63,66,.31)+line('M53 56L61 62',2.5),'Expect children to move unexpectedly, especially from behind parked cars.');
warn(22,'Pedestrian crossing ahead',at(walk(),50,54,.43)+zebra(),'Prepare to let pedestrians cross, including those clearly about to cross.');
warn(23,'Pedestrians ahead',at(walk(),50,57,.56),'Look for people walking beside or crossing the road.');
warn(24,'Cyclists and moped riders ahead',at(bike(),50,63,.45),'Check cycle paths, junctions and blind spots before turning.');
warn(26,'Quayside or riverbank',path('M24 72H48V78H24ZM30 60H55L61 69H30Z')+dot(36,70,3)+dot(55,70,3)+line('M51 78Q55 74 59 78T67 78T75 78',2.5),'Watch the edge of the road. It may lead directly into water.');
warn(29,'Two-way traffic ahead',at(arrow(K),42,60,.49,180)+at(arrow(K),58,60,.49),'Expect oncoming vehicles and keep to the right.');
warn(30,'Low-flying aircraft',path('M48 38Q50 30 52 38L53 54L71 65V69L53 62V70L59 75V78L50 75L41 78V75L47 70V62L29 69V65L47 54Z'),'Keep your attention on the road even if there is sudden aircraft noise.');
warn(31,'Crosswinds',line('M40 48V76',3)+path('M42 49L64 59V65L42 62Z')+path('M47 51L51 53V63L47 62ZM56 55L59 56V64L56 63Z',W),'Keep a steady grip and leave extra room beside cyclists and high-sided vehicles.');
warn(32,'Traffic lights ahead',box(41,40,18,39,K,4)+dot(50,48,5,R)+dot(50,60,5,Y)+dot(50,72,5,'#00a559'),'Watch for a changing signal and traffic stopping ahead.');
warn(33,'Queues likely',at(car(),50,47,.23)+at(car(),50,57,.32)+at(car(),50,69,.45),'Look well ahead, increase the gap and slow down smoothly.');
warn(36,'Risk of ice or snow',[0,60,120].map(a=>at(line('M50 29V71M44 34L50 40L56 34M44 66L50 60L56 66',2.7),50,59,.9,a)).join(''),'Watch for hidden ice, reduce speed and leave extra stopping distance.');
warn(37,'Other danger',path('M46 37H54L52 64H48Z')+dot(50,73,4),'Read the supplementary plate for the specific danger and adjust your driving.');
warn(38,'Speed hump',path('M23 77C35 77 35 62 50 62S65 77 77 77Z'),'Reduce speed before the hump. Check behind before braking.');
warn(39,'Retractable bollard',box(43,48,14,29,K,3)+box(43,52,14,4,W)+line('M26 77H74',3)+at(arrow(K),36,66,.22)+at(arrow(K),64,66,.22,180),'Do not tailgate another vehicle through the access point. The bollard may rise.');
add('L1','Underpass clearance of 4.1 metres',plate(box(15,16,70,7,W)+box(15,77,70,7,W)+at(vertical.replaceAll(K,W),50,50,.77)+txt('4,1m',59,23,W,50,51)),'Check your height including any load before entering.');
add('L2','Pedestrian crossing here',plate(path('M50 13L90 83H10Z',W)+zebra()+at(walk(),50,49,.55)),'Let pedestrians who are crossing or clearly about to cross go first.');
add('L5','Lane ends ahead',plate(at(arrow(),65,50,.92)+line('M30 81V52L49 32',6,W)+path('M34 32L53 28L49 47Z',W)),'The left arrow bends right because the left lane ends. If you change lanes, check your mirrors and blind spot, signal and let other traffic go first.');
add('L7','Number of continuing lanes',plate(at(arrow(),28,50,.78)+at(arrow(),72,50,.78)+line('M50 20V37M50 44V58M50 65V81',3,W,'butt')),'Here both lanes continue. Keep right when possible.');
add('L8','Dead end',plate(box(43,33,14,53,W)+box(24,16,52,21,W)+box(26,18,48,17,R)),'This road has no through route for cars. Access may still be possible.');
add('L9','Dead-end side road ahead',plate(box(25,18,10,64,W)+box(35,44,33,11,W)+box(63,32,14,35,W)+box(65,34,10,31,R)),'The indicated side road has no through route for cars.');
add('L13','Road tunnel',plate(box(17,18,66,61,W)+box(24,25,52,70,K,24)+box(24,50,52,29)+box(24,79,52,13,B)),'Use dipped headlights and check tunnel signs and signals.');
add('L14','Emergency lay-by',plate(box(15,11,70,78,W)+path('M27 89V11H44V89ZM44 32L70 45V63L44 76Z'),80,96),'Use this refuge only in an emergency.');
return out;
})();
