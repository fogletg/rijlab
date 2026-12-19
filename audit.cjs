const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const scripts=[...read('src/index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(x=>x!=='app.js')
const {bank,courseUnits,courseByQuestion,atlas,courseByChapter,names,lessonSources}=vm.runInNewContext(scripts.map(p=>read('src/'+p)).join('\n;\n')+
 '\n;({bank,courseUnits,courseByQuestion,courseByChapter,names,lessonSources,atlas:SIGNS.map(([code,name,,note])=>[code,name,note])})')
assert.equal(names.length,8)
assert.equal(courseByChapter.length,names.length)
assert.equal(new Set(courseByChapter.flat()).size,courseUnits.length)
assert.equal(courseByChapter.flat().length,courseUnits.length)
for(const [i,units] of courseByChapter.entries()){
 assert(units.length>0)
 for(const [j,u] of units.entries()){
  assert(u.step===j+1&&u.chapterIndex===i&&courseUnits[u.index]===u)
  assert(u.ids.length&&u.ids.every(id=>bank[id].chapter===names[i]))
  assert(lessonSources(u).every(url=>url.startsWith('https://')))
 }
}
const owners=bank.map(()=>[])
for(const u of courseUnits)for(const id of u.ids)owners[id].push(u)
const tokens=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)?.filter(x=>!('this that must from with have when your they into then here there than before after only first goes also what should'.split(' ').includes(x)))||[])
// Regression checks for distinctions that can disappear while generic words still match.
const distinctions=[
 [[18],/turning around.*autoweg.*autosnelweg/i,'Turning around on both fast roads'],
 [[29],/painted gore/i,'Striped separation area'],
 [[129],/light moped/i,'Two abreast exception'],
 [[137,138],/another cyclist.*left/i,'Passing another cyclist'],
 [[177],/volume.*warnings/i,'Hearing warnings'],
 [[181],/20 minutes/i,'Fatigue and rest'],
 [[260,261],/eco mode.*air resistance/i,'Economy and drag'],
 [[290,292,294],/4,250.*towing limit/i,'Licence versus technical limit'],
 [[713,714,715,716,717,718,719,720,725,726,727,728],/50 km.h.*80 km.h.*15 km.h/i,'Town, rural and erf limits'],
 [[721,722,723,724],/autoweg.*100.*90 km.h/i,'Autoweg and towing ceiling'],
 [[732,735,738,744,747,750],/overhead.*gantry/i,'Overhead and roadside limits'],
 [[1033],/cane.*zebra/i,'White cane away from a crossing'],
 [[1036],/cyclist continuing/i,'Turning across a cyclist'],
 [[1037],/tram.*left/i,'Tram from the left'],
 [[1039],/boarding.*loading.*parking/i,'Passenger transfer versus waiting'],
 [[1040],/autoweg.*convenience stop/i,'Stopping on an autoweg'],
 [[1041],/two-way traffic/i,'Oncoming traffic warning'],
 [[1043],/cyclists from either side/i,'Yielding to crossing cyclists'],
 [[919,939],/less than 50 m.*rain.*exactly 50/i,'Rear fog lamp boundary']
]
const rows=bank.map((q,id)=>{
 const u=courseByQuestion[id]
 assert(owners[id].length===1&&owners[id][0]===u&&q.id===id,'Missing or duplicate lesson for #'+(id+1))
 assert(q.why?.trim()&&q.src.startsWith('https://')&&u.situation?.length===4&&[u.rule,u.change,u.ask,u.answer,...u.situation].every(x=>x?.trim()),'Incomplete #'+(id+1))
 const sign=atlas.find(([c])=>q.why.startsWith(c+' · '))?.join(' ')||''
 const lesson=[u.title,u.terms,u.rule,u.change,u.ask,u.answer,...u.situation,sign].join(' ')
 const words=tokens(lesson),evidence=[...tokens(q.why)].filter(t=>words.has(t))
 const flags=[]
 const checks=distinctions.filter(([ids])=>ids.includes(id+1))
 for(const [,test,label] of checks)if(!test.test(lesson))flags.push('Missing distinction: '+label)
 if(!evidence.length)flags.push('Check topic match')
 if(q.why.length<42&&!sign)flags.push('Brief feedback')
 for(const match of q.why.matchAll(/\b(\d+(?:[.,]\d+)?) (km\/h|metres?|kg|minutes?|seconds?)\b/g)){
  if(!lesson.includes(match[1])&&q.type!=='number'&&!q.group?.match(/disc|measure|gap|speed|licenceCalc/i))flags.push('Check value '+match[0])
 }
 if(/\b(except|unless|exempt|exception)\w*/i.test(q.why)&&!/\b(except|unless|exempt|instead|however|only|but|different|other|even|does not)\w*/i.test(lesson))flags.push('Check exception')
 return [id+1,q.chapter,u.title,flags.join(' / ')||'No automatic flag',checks.map(c=>c[2]).join(', '),q.q,q.why,evidence.join(', '),lesson,q.src,lessonSources(u).join(' ')]
})
const fields=['Question','Chapter','Lesson','Review signal','Specific check','Prompt','Feedback','Shared words','Teaching text','Source','Lesson references']
fs.writeFileSync('Coverage.csv',[fields,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
const flagged=rows.filter(r=>r[3]!=='No automatic flag')
console.log(rows.length,'checked.',flagged.length,'review candidates (wording, numbers or short feedback, not verified errors).')
for(const key of new Set(flagged.map(r=>r[3])))console.log(key,flagged.filter(r=>r[3]===key).map(r=>r[0]).join(','))
