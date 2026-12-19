// Oblique projection. The local y axis runs towards each approaching driver.
function streetScene(cars,rule,turn,highlight=false){
 const P=(x,y,z=0)=>{let k=1.28/(1-y/1000-z/1250);return [450+k*x,304+k*(.8*y-.72*z)]}
 const pt=p=>p.map(x=>+x.toFixed(1)).join(',')
 const shape=(list,fill,stroke='none',w=1)=>'<polygon points="'+list.map(pt).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
 const line=(list,c,w)=>'<polyline points="'+list.map(pt).join(' ')+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
 const oval=([x,y],rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>'
 const floor=(a,c)=>shape(a.map(v=>P(...v)),c)
 const rect=(x,y,w,h,c)=>floor([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c)
 const rot=(r,x,y)=>r===90?[-y,x]:r===-90?[y,-x]:r===180?[-x,-y]:[x,y]
 const ramp=(id,a,b)=>'<linearGradient id="'+id+'" x1="0%" y1="0%" x2="95%" y2="65%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
 let body='<defs>'+ramp('tarmac','#82868b','#525865')+ramp('glass','#688ba0','#172837')+ramp('grass','#759c48','#9cbd65')+ramp('stone','#e0dfd6','#b7b9b6')+'</defs><rect width="900" height="600" fill="url(#tarmac)"/>'
 const tram=cars.some(c=>c[0]==='tram')
 let dirt=rule==='dirtA'||rule==='dirtB'
 if(dirt){
 const flip=rule==='dirtB'
 for(let k of [-1,1]){
 const to=(x,y)=>flip?[y*k,x]:[x,y*k]
 body+=floor([to(-90,88),to(90,88),to(90,530),to(-90,530)],'#bc996e')
 for(let j=0;j<175;j++)body+=oval(P(...to(((j*83)%173)-86,95+(j*47)%310)),1+(j%3),1.2,['#90754c','#ceb48b','#d3ac7f'][j%3])
 }}
 for(let u of [-1,1])for(let v of [-1,1]){
 const C=(x,y)=>P(u*x,v*y)
 const corner=(pad)=>[C(90+pad,432),...Array.from({length:15},(_,j)=>C(141-(51-pad)*Math.cos(j*Math.PI/28),141-(51-pad)*Math.sin(j*Math.PI/28))),C(530,90+pad),C(530,432)]
 body+=shape(corner(0),'#989c9b','#494e55',2)+shape(corner(4),'url(#stone)','#f0f0eb',2)
 for(let j=0;j<18;j++){
 let n=145+j*18
 body+=line([C(n,94),C(n,143)],'#b1b2ae',.85)+line([C(94,n),C(143,n)],'#aaaead',.85)
 }
 for(let n of [108,124])body+=line([C(142,n),C(518,n)],'#b0b3b0',.7)+line([C(n,142),C(n,415)],'#b0b3b0',.7)
 body+=shape([C(142,435),C(142,163),C(145,150),C(163,141),C(525,141),C(525,435)],'url(#grass)','#e3e1cb',3)
 for(let j=0;j<100;j++)body+=oval(C(154+j*53%271,151+j*31%185),1.5,1.1,j%2?'#9cbe65':'#83a454')
 for(let j=0;j<7;j++){
 let x=214+j*30,y=v===1?184+j%2*17:240+j%2*26
 body+=oval(C(x+u*19,y+v*15),50,34,'#1b372e44')
 for(let l=0;l<14;l++)body+=oval(C(x+Math.cos(l*4)*l*2.7,y+Math.sin(l*4)*l*2),28-l*.55,24-l*.5,['#264d36','#375d35','#527841','#688946','#80a656'][Math.floor(l/3)])
 }
 }
 for(let r of [0,90,180,-90]){
 const M=(x,y)=>rot(r,x,y)
 const isCross=r===90||r===-90
 let give=rule===(isCross?'yieldB':'yieldA')
 if(rule!==(isCross?'dirtB':'dirtA'))for(let j=0;j<8;j++){
 let y=107+j*59
 body+=floor([M(-1.6,y),M(1.6,y),M(1.6,y+32),M(-1.6,y+32)],'#eeeee9')
 }
 if(give){
 if(highlight&&cars.some(c=>c[1]===r))body+=shape([[0,89],[89,89],[89,110],[0,110]].map(([x,y])=>P(...M(x,y))),"#ffca3420","#ffce43",5)
 for(let j=0;j<5;j++)body+=floor([M(3+17*j,92),M(17+17*j,92),M(10+17*j,105)],'#fff')
 if(r===0||r===90||r===-90){
 let [x,y]=M(107,136),base=P(x,y),[a,b]=P(x,y,64)
 body+=line([base,[a,b]],'#343e48',5)+line([base,[a,b]],'#e4e6e3',2.2)
 let sc=r===0?1:.76
 body+='<g transform="translate('+a+' '+b+') scale('+sc+')">'+shape([[-21,-13],[21,-13],[0,23]],'#d11e32','white',2)+shape([[-12,-8],[12,-8],[0,13]],'white')+'</g>'
 }
 }
 }
 if(tram)for(let y of [26,64,-26,-64])body+=rect(-510,y-2,1020,4,'#3b4347')+rect(-510,y,1020,1.5,'#c7c7c3')
 // Texture is fixed in road coordinates and cannot obscure a marking.
 for(let j=0;j<620;j++)body+=oval([(163*j+19*j*j)%904,(331*j+47*j*j)%607],j%4+.4,.85,j%2?'#2129320e':'#ffffff13')
 let pins=[],vehicles=[]
 cars.forEach(([kind,r,id],i)=>{
 const sid=Math.abs(r)===90, left=turn===i
 const d=kind==='tram'?80:kind==='bus'?74:kind==='lorry'?66:kind==='van'?52:kind==='car'?46:25
 const distance=(sid?132:r===180?130:119)+d
 const M=(x,y,z=0)=>P(...rot(r,x,y),z)
 const local=(x,y,z=0)=>M(x+45,y+distance,z)
 const Q=(a,c,stroke='none',w=1)=>shape(a.map(p=>local(...p)),c,stroke,w)
 const L=(a,c,w)=>line(a.map(p=>local(...p)),c,w)
 const isBike=kind==='cyclist'||kind==='motorcyclist'
 const palette=[['#eef3f6','#b6c3ce','#737f88'],['#e74b42','#ae231e','#741b17'],['#4a98df','#26609a','#1a416a']]
 let [light,mid,dark]=palette[id]||['#f5b62a','#ee9f2d','#99631b']
 const path=left?[[45,84],[45,45],[44,23],[39,1],[29,-18],[11,-33],[-14,-42],[-41,-45],[-78,-45]]:[[45,85],[45,-74]]
 const head=left?[[-57,-54],[-84,-45],[-57,-36]]:[[36,-56],[45,-82],[54,-56]]
 body+=line(path.map(v=>M(...v)),'#37404c55',7)+line(path.map(v=>M(...v)),'#fff',4)+shape(head.map(v=>M(...v)),'#fff')
 let a=local(0,0),b=M(45,115),shift=a.map((n,k)=>(n-b[k])*.85)
 let car='<g class="approach" style="--dx:'+shift[0]+'px;--dy:'+shift[1]+'px">'
 car+=isBike?Q([[-4,-d],[9,-d],[18,d],[-4,d]],'#18233044'):Q([[-20,-d],[25,-d],[34,-d+13],[37,d+12],[-18,d+8]],'#18233044')
 if(isBike){
 let motor=kind==='motorcyclist'
 for(let v of [-16,16]){
 let wheel=Array.from({length:23},(_,j)=>local(0,v+9*Math.cos(j*Math.PI/11),9+9*Math.sin(j*Math.PI/11)))
 car+=line(wheel,'#18222b',motor?8:4)
 if(!sid)car+=L([[0,v-7,7],[0,v+7,9]],'#21272e',4)
 }
 car+=L([[0,16,10],[0,-9,16],[0,-16,10]],'#263b47',5)+L([[-9,-10,20],[9,-10,20]],'#2a343a',4)
 if(motor)car+=oval(local(0,3,14),14,17,'#162a45')+oval(local(0,-14,19),11,9,'#444a53')
 for(let k of [-1,1])car+=L([[k*5,3,18],[k*6,-4,13],[k*5,4,6+k*2]],'#263b53',6)
 let jersey=['#fcbe27','#e04439','#40c683','#29acfe'][id]
 car+=L([[0,6,16],[0,0,31]],jersey,15)
 for(let k of [-1,1])car+=L([[k*5,1,29],[k*9,-3,25],[k*9,-10,20]],jersey,5)
 car+=oval(local(0,-3,37),9,9,motor?'#eef0f4':'#54382d')+oval(local(0,-5,40),6,5,motor?'#929ca2':'#866247')
 }else{
 let bus=kind==='bus'||kind==='tram',truck=kind==='lorry',tall=bus||truck, w=tall?26:21,h=tall?47:kind==='van'?39:31
 const ring=(sx,y1,y2,z)=>[[-sx+5,y1,z],[sx-5,y1,z],[sx,y1+4,z],[sx,y2-4,z],[sx-5,y2,z],[-sx+5,y2,z],[-sx,y2-4,z],[-sx,y1+4,z]]
 let base=ring(w,-d,d,5),belt=ring(w,-d,d,18),glass=ring(w-1,-d+(tall?2:23),d-(tall?2:12),19),roof=ring(w-4,-d+(tall?6:34),d-(tall?6:21),h)
 function shell(lo,hi,fill){
 let result=''
 for(let j of [0,1,2,3,4,5,6,7]){
 let k=(j+1)%8,p=[lo[j],lo[k],hi[k],hi[j]].map(t=>local(...t))
 let area=p.reduce((a,[x,y],i)=>a+x*p[(i+1)%4][1]-y*p[(i+1)%4][0],0)
 if(area>0)result+=shape(p,fill||[mid,dark,dark,mid,mid,mid,mid,mid][j],'#25314255',.8)
 }
 return result
 }
 car+=Q(base,'#151c24')
 for(let k of [-1,1])for(let v of [-1,1]){
 let center=local(k*(w-1),v*(d-14),7)
 car+=oval(center,sid?10:6,sid?10:7,'#16212a')+oval(center,sid?5:3,5,'#8796a2')
 }
 car+=shell(base,belt)+Q(belt,light,'#24394d66',1)+shell(glass,roof,'url(#glass)')
 if(sid){
 let k=r===90?1:-1
 for(let j=0;j<(tall?6:1);j++){
 let y=tall?-d+20+j*((d*2-30)/6):5
 car+=L([[k*(w-1),y,18],[k*(w-4),y,h]],mid,3.8)
 }
 car+=L([[k*w,-d+5,16],[k*w,d-5,16]],light,2.1)
 }
 car+=Q(roof,light,'#25314288',1)
 if(truck){
 let bottom=ring(w,-d+42,d,15),top=ring(w,-d+42,d,58)
 car+=shell(bottom,top,'#98a5b0')+Q(top,'#edf0f1','#70828d',1)
 }else if(bus)for(let z of [-25,25])car+=Q([[-12,z-10,h+1],[12,z-10,h+1],[12,z+11,h+1],[-12,z+11,h+1]],'#9baab1')
 else car+=L([[-w+7,-d+39,h+.2],[-w+7,d-27,h+.2]],'#ffffff88',2)
 if(!sid){
 let k=r===0?1:-1
 for(let j of [-1,1])car+=L([[j*(w-5),k*d,15],[j*(w-13),k*d,14]],k===1?'#c6221b':'#fcf5c5',5)
 car+=L([[-6,k*d,9],[6,k*d,9]],'#ffc934',4)+L([[-w+6,k*d,5],[w-6,k*d,5]],'#1b2a34',3)
 }
 }
 let pin=M(sid?45:45,distance,isBike?38:29)
 pins.push({id,kind,x:pin[0]+(sid?0:56),y:pin[1]+(sid?-50:0)})
 vehicles.push({y:a[1],html:car+'</g>'})
 })
 body+=vehicles.sort((a,b)=>a.y-b.y).map(c=>c.html).join('')
 return {body,pins}
}
function junction(cars,rule,turn,interact){
 const {body,pins}=streetScene(cars,rule,turn)
 const desc=cars.map(([t,r,id],i)=>'ABCD'[id]+' '+t+' from '+({'0':'below','90':'the left','-90':'the right','180':'above'}[r])+(i===turn?' turning left':' going straight')).join(', ')
 let tags=pins.map(({id,x,y,kind})=>{
 let letter='ABCDEF'[id],state=interact?.(letter,kind)
 let fill=state?.ok?'#087658':state?.selected?'#bf620b':'#133b5e'
 let label=state?.rank||letter
 return '<g transform="translate('+x+' '+y+')" '+(state?.action?'class="roadpick" tabindex="0" role="button" aria-label="'+letter+' '+kind+'" onclick="'+state.action+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();'+state.action+'}"':'')+'><circle r="44" fill="transparent"/><circle r="25" fill="'+fill+'" stroke="white" stroke-width="4"/><text font-family="Arial" font-weight="bold" font-size="31" fill="white" text-anchor="middle" y="11">'+label+'</text>'+(state?.rank?'<text x="34" y="9" stroke="#1c3548" stroke-width="4" paint-order="stroke" fill="white" font-size="24" font-weight="bold" font-family="Arial">'+letter+'</text>':'')+'</g>'
 }).join('')
 return '<svg class="junction" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="group" aria-label="'+desc+(rule==='yieldA'?'. Triangular yield markings on upper and lower approaches.':rule==='yieldB'?'. Triangular yield markings on left and right approaches.':'')+'">'+body+tags+'</svg>'
}
