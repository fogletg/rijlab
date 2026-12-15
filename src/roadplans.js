// Original teaching schematics. View numbers correspond to the descriptions in visuals.js.
// Coordinates are in diagram units, never measurements for a question.
function roadPlan(n){
 const ink='#203e40',ivory='#fffcef',mint='#b3decb',orange='#ff8750',gold='#ffd56a',blue='#469ddd'
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const line=(d,c=ink,w=4,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="${dash||'none'}" stroke-linejoin="round"/>`
 const label=(x,y,t,c=ink,size=16)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" font-family="Arial" font-weight="bold">${t}</text>`
 const at=(x,y,parts,k=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${parts}</g>`
 const car=(x,y,c=gold,k=1,angle=0)=>at(x,y,
  rect(-19,-34,40,74,'#18303966',11)+rect(-19,-35,38,70,c,10)+rect(-17,-22,34,41,ink,8)+
  rect(-13,-12,26,23,c,4)+rect(-17,-31,10,5,ivory,2)+rect(7,-31,10,5,ivory,2)+
  rect(-17,27,10,5,'#c33b28',2)+rect(7,27,10,5,'#c33b28',2)+line('M-23 -13H-16M16 -13H23',c,5),k,angle)
 const van=(x,y,c=ivory)=>at(x,y,rect(-22,-45,44,90,c,6)+rect(-19,-36,38,18,ink,4)+rect(-17,-12,34,48,'#24404a24',3)+line('M-18 41h10M8 41h10','#b12b34',4))
 const tree=(x,y,k=1)=>at(x,y,dot(4,6,18,'#17463730')+dot(0,0,18,'#258668')+dot(-5,-5,11,'#67b68a'),k)
 const cycle=(x,y,k=1)=>at(x,y,line('M-23 0L-10 -22H6L-8 0H-23M-8 0L-15 -28M-22 -28H-9M23 0L5 -32H14',ink,4)+
  line('M-23 -13a13 13 0 1 1 -0.1 0M23 -13a13 13 0 1 1 -0.1 0',ink,4)+line('M-9 -23L-6 -45L12 -29',orange,8)+dot(-6,-56,8,ink),k)
 const base=rect(0,0,300,240,mint)
 const road=base+rect(48,0,204,240,'#e3dfce')+rect(66,0,168,240,'#4d6265')+line('M150 0V240',ivory,3,'15 18')+line('M73 0V240M227 0V240',ivory,3)+tree(22,51)+tree(270,15,.8)+tree(267,208,1.35)+tree(20,170,.7)
 const drive=road+car(188,201,orange,.89)
 const seat=base+rect(52,30,196,200,ink,42)+rect(70,42,160,169,'#6c8988',34)+rect(100,8,100,55,ink,20)
 const person=dot(146,98,33,'#fbb489')+rect(94,134,106,82,gold,28)+line('M115 96Q130 48 177 88',ink,14)
 const cab=seat+person
 const scene=(()=>{
 switch(n){
 case 0:return drive+tree(23,110,1.4)+tree(271,78,1.2)
 case 1:return road+many(11,i=>line('M76 '+(i*22)+'h148','#c58166',20,'23 2'))+car(188,179,orange)
 case 2:return drive+car(107,83,blue)+car(188,38,ivory,.82)
 case 3:return drive+van(213,101)+dot(186,40,12,ivory)+dot(186,40,6,orange)+line('M178 32l16 16M194 32l-16 16',orange,3)
 case 4:return drive+rect(234,0,66,240,'#e0ad91')+cycle(267,118,.77)
 case 5:return drive+many(8,i=>rect(71+i*20,71,12,50,ivory))+line('M245 77L245 111M245 110l-10 18M245 110l10 18M234 96h24',ink,6)+dot(245,68,9,orange)
 case 6:return drive+car(188,71,blue)+rect(0,0,300,148,'#e4f0eaca')+many(5,i=>rect(25+(i%2)*53,24+i*24,190,7,'#ffffffaa',4))
 case 7:return drive+rect(230,0,66,240,'#859693')+car(262,108,ivory)+car(262,24,gold)
 case 8:return drive+car(188,54,blue,.86)+rect(229,105,14,30,ivory,3)+rect(229,111,14,9,ink)
 case 9:return base+rect(77,-5,146,250,ink,15)+many(8,i=>line('M87 '+i*34+'l31 20h64l31 -20','#668181',9))+line('M121 0v240M179 0v240','#11282a',9)
 case 10:return cab+line('M123 99h13M155 99h13',ink,3)+dot(147,114,6,ink)+label(215,64,'Z',ivory,21)+label(241,40,'Z',ink,29)
 case 11:return cab+line('M74 61L212 202H91',ink,16)+rect(198,188,23,22,orange,3)
 case 12:return road+car(191,55,ivory)+line('M191 90v24',ivory)+rect(158,112,66,92,gold,5)+line('M159 157v20M223 157v20',ink,7)
 case 13:return drive+many(32,i=>line('M'+(i*47%300)+' '+(i*73%240)+'l-9 22','#caedff',3))+line('M12 173Q141 27 289 158',ink,8)
 case 14:return drive+rect(0,0,62,240,ink)+rect(238,0,62,240,ink)+many(4,i=>rect(36,i*65+6,10,30,gold,4)+rect(254,i*65+6,10,30,gold,4))
 case 15:return drive+line('M88 0v240M130 0v240',ink,5)+rect(79,24,61,163,ivory,9)+rect(84,150,51,26,ink,4)+line('M109 45l18 37-18 35-18-35Z',ink)
 case 16:return road+dot(150,39,112,'#4d6265')+dot(150,39,55,mint)+tree(150,39,2)+many(4,i=>line('M'+(157+i*17)+' 151h12l-6 10Z',ivory,3))+car(191,207,orange,.83)
 case 17:return road+rect(175,46,48,143,gold,6)+rect(180,56,38,22,ink,3)+rect(236,57,51,30,ink,3)+label(261,78,'BUS',ivory)
 case 18:return drive+rect(0,28,300,69,'#b7b1a3')+many(13,i=>rect(23*i,33,12,58,'#81634a'))+line('M0 43H300M0 81H300',ink,6)+line('M88 132H242',ivory,12)+line('M88 132H242','#c82922',12,'17 16')+dot(245,132,15,ink)+dot(245,132,9,'#ff5534')
 case 19:return drive+van(188,54,ivory)+car(109,132,blue,.94)
 case 20:return base+line('M300 202H208L188 160',ink,27)+rect(15,35,267,163,ink,44)+rect(27,46,243,139,'#e1f3ed',35)+line('M65 177L109 64M259 170L202 64','#9bb9b4',5)+cycle(153,155,1.45)
 case 21:return drive+car(188,116,blue)+car(188,35,ivory)+car(109,79,orange)+car(109,160,ivory)
 case 22:return drive+line('M137 240v-69L76 50V0M226 240v-69L165 50V0','#ffdc38',6)+many(4,i=>dot(185+i*11,18+i*24,7,orange)+dot(185+i*11,18+i*24,3,ivory))
 case 23:return road+rect(0,0,300,240,'#071728b5')+'<path d="M170 178L99 39H260L207 178Z" fill="#ffef9866"/>'+car(189,201,orange)
 case 24:return base+line('M64 46H143L128 124Q103 146 79 124ZM103 137V190M70 191H137',ink,7)+rect(83,84,41,38,'#b5443d',7)+dot(209,91,31,ink)+dot(209,91,15,mint)+line('M209 120v67h22M209 165h16',ink,12)
 case 25:return base+at(150,120,rect(-92,-66,184,132,ivory,10)+many(6,i=>rect(-72+i%3*51,-42+Math.floor(i/3)*51,38,25,ink,13)+dot(-60+i%3*51,-30+Math.floor(i/3)*51,11,orange)),1,-14)
 case 26:return seat+at(150,125,rect(-36,-67,72,134,ink,10)+rect(-30,-58,60,105,blue,7)+dot(0,56,5,ivory),1,19)
 case 27:return base+rect(29,25,242,195,ink,36)+rect(43,38,214,162,'#658182',24)+[ [54,51,79,91],[143,51,97,68],[148,130,82,57] ].map(([x,y,w,h])=>rect(x,y,w,h,'#e9ad61',3)+rect(x+w*.4,y,w*.2,h,'#ffe6b0')).join('')
 case 28:return road+van(188,163,gold)+rect(168,124,40,10,'#0061db')+line('M158 125l-22 -10M218 125l22 -10M188 110V88',blue,7)+line('M173 176l30 -20M173 188l30 -20',ink,5)
 case 29:return base+dot(150,118,107,ink)+dot(150,118,89,mint)+line('M60 100L150 129L240 100M150 128V216',ink,17)+dot(150,125,36,ink)+dot(150,125,12,gold)
 case 30:return seat+rect(87,50,126,150,orange,45)+rect(105,65,90,116,ivory,28)+line('M114 87l36 64 36-64M150 151v37',ink,10)+rect(139,141,22,22,orange,4)
 case 31:return road+rect(218,0,63,240,'#849998')+line('M218 0V240M282 0V240',ivory,5)+car(249,125,orange,.88)+line('M287 0v240',ink,5)
 default:throw Error('Missing road diagram '+n)
 }
 })()
 return svg('0 0 300 240',scene,views[n])
}
