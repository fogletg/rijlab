// Run after node build.cjs --site && node guides.cjs.
// Use only the question and displayed scene as inputs, never the explanation.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const items=require('./data/manifest.json').parts.flatMap(p=>require('./data/'+p))
const yes=ok=>ok?'Yes':'No'
function expected({id,question:q,scene:s}){
 if(id<=728){
  const road=q.includes('in an erf')?15:q.includes('autoweg')?100:q.includes('rural')?80:50
  return String(q.includes('towing')&&road>90?90:road)
 }
 if(id<=776){
  const [,hour,day,night]=s.match(/(\d\d):\d\d (\d+) (?:All day|06.19 h (\d+) 19.06 h)/)
  const overhead=s.match(/(\d+) Overhead/)?.[1]
  const road=night&&(+hour<6||+hour>=19)?+night:+day
  const limit=Math.min(road,overhead??Infinity,/trailer|caravan/.test(s)?90:Infinity)
  return q.includes('exceed')?yes(+q.match(/\d+/)[0]>limit):String(limit)
 }
 if(id<=790)return yes(+q.match(/\d+/)[0]>=(q.includes('autoweg')?50:60))
 if(id<=828){
  const [car,trailer]=s.match(/\d+/g).map(Number)
  const licence=trailer<=Math.max(750,3500-car)?'B':trailer<=4250-car?'B with code 96':'BE'
  return q.includes('lowest')?licence:yes(q.includes('ordinary')?licence==='B':licence!=='BE')
 }
 if(id<=864)return yes(+q.match(/is ([\d.]+) /)[1]>+s.match(/[\d,]+/)[0].replace(',','.'))
 if(id<=894)return yes(q.includes('board immediately')||+q.match(/\d+/)[0]>=(q.includes('bus stop')?12:5))
 if(id<=918){
  const [h,m,duration]=s.match(/\d+/g).map(Number)
  const date=new Date(Date.UTC(2026,0,1,h,m))
  while(date.getUTCMinutes()%30)date.setUTCMinutes(date.getUTCMinutes()+1)
  if(q.includes('expire'))date.setUTCHours(date.getUTCHours()+duration)
  return date.toISOString().slice(11,16)
 }
 if(id<=939)return yes(/Fog|Snowfall/.test(s)&&Number(s.match(/\d+/)[0])<50)
 if(id<=989){
  const [speed,value]=s.match(/\d+/g).map(Number)
  if(s.includes('Distance'))return yes(value*3600>=speed*1000*2)
  // Integer arithmetic in metres per hour with half a denominator added before truncation.
  return String(Math.floor((speed*1000*value+1800)/3600))
 }
 const [visible,reaction,braking]=s.match(/\d+/g).map(Number)
 assert.equal(visible,+q.match(/\d+/)[0])
 return yes(visible-reaction>=braking)
}
const extra={286:(240+510)+' kg',287:yes(750<=750),288:yes(2250+1250<=3500),289:yes(2400+1200<=3500),
 290:(3500-2100).toLocaleString('en-US')+' kg',292:'B with code 96',294:yes(1350<=1200)}
const checked=items.filter(q=>q.id>=713&&q.id<=1013||q.id in extra)
assert.equal(checked.length,308)
for(const q of checked)assert.equal(q.answer,extra[q.id]??expected(q),'#'+q.id+' '+q.scene)
console.log('Verified 308 calculation and threshold answers, including 74 distance questions.')
const html=fs.readFileSync('site/index.html','utf8')
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n;\n')
const elements={}
function getElementById(id){return elements[id]??={close(){},showModal(){},classList:{toggle(){}},setAttribute(){},insertAdjacentHTML(){}}}
const scope={assert,checked,console,location:{origin:'https://freedrivingtheory.nl',hash:''},setInterval(){},
 document:{getElementById,querySelector(){}},window:{scrollTo(){}},localStorage:{getItem(){},setItem(){}}}
vm.runInNewContext(source+'\n;('+verifyUI.toString()+')()',scope,{timeout:5000})
function verifyUI(){
 for(const item of checked){
  const q=bank[item.id-1]
  assert.equal(q.q,item.question)
  assert.equal(q.why,item.explanation)
  assert(isRight(q,item.answer),'#'+item.id)
  if(q.type==='number'){
   assert(!isRight(q,String(+item.answer+1)))
   assert(!isRight(q,String(+item.answer-1)))
  }else for(const other of q.opts)assert.equal(isRight(q,other),other===item.answer)
 }
 const q=bank[949]
 start([q],'Quick practice')
 const input=$('number')
 function enter(value){input.value=value;numberChange(input)}
 enter('14')
 assert(right(q))
 for(const value of ['13,9','13.9','-14','1e4','14.2.0','14 m']){
  enter(value)
  assert.equal(input.value,value)
  assert(!complete(q))
  assert($('numberNote').textContent)
  assert($('check').disabled)
  check()
  assert(!db.seen[q.id])
 }
 for(const value of ['14,0','14.0','14']){
  enter(value)
  assert(right(q))
  assert.equal($('numberNote').textContent,'')
  assert(!$('check').disabled)
  const saved=checkedBackup(JSON.stringify({format:'rijlab-progress-v2',progress:db}))
  assert(isRight(q,saved.runs.quick.answers[q.id]))
 }
 check()
 assert(db.seen[q.id].last)
 start([q,bank[950],bank[951]],'Mock exam',true)
 enter('14,0')
 assert(right(q))
 enter('13.9')
 assert(!complete(q))
 enter('14')
 advance()
 assert.equal(current().id,950)
 enter('28')
 assert(right(current()))
 assert(right(q))
 console.log('Verified grading, input handling, attempts and saved progress.')
}

// Exercise the real submission handler against a fake transport. No learner data or network.
const posts=[]
Object.assign(scope,{posts,crypto,AbortController,setTimeout,clearTimeout,fetch:async(url,options)=>{
 posts.push(JSON.parse(options.body))
 return {ok:true,json:async()=>({received:true})}
}})
vm.runInNewContext(source+'\n;('+verifyReporting.toString()+')()',{...scope},{timeout:5000})
 .catch(error=>{console.error(error);process.exitCode=1})
async function verifyReporting(){
 Object.assign(dialog,{addEventListener(){},querySelectorAll(){return []},
  querySelector(selector){
   assert.equal(selector,'input[name="reason"]:checked')
   return this.innerHTML.includes('value="answer" checked')?{value:'answer'}:null
  }})
 start([bank[949],bank[950]],'Quick practice')
 for(const [index,attach] of [false,true].entries()){
  const q=current()
  assert(root.innerHTML.includes('Report a mistake'))
  openReport(q.id)
  assert(!dialog.innerHTML.includes('id="includeAnswer"'))
  assert(!dialog.innerHTML.includes('value="answer" checked'))
  const input=$('number')
  input.value=index?'27':'13'
  numberChange(input)
  check()
  assert(root.innerHTML.includes('Report wrong answer'))
  const before=JSON.stringify([s,db])
  openReport(q.id,true)
  assert(dialog.innerHTML.includes('Question #'+(q.id+1)+' included'))
  assert(dialog.innerHTML.includes('type="checkbox">Include my answer ('+input.value+' m)'))
  assert(dialog.innerHTML.includes('value="answer" checked'))
  $('includeAnswer').checked=attach
  $('reportNote').value=''
  await $('reportSend').onclick()
  assert.equal(posts.length,index+1)
  const post=posts[index]
  assert.equal(post.question,q.id+1)
  assert.equal(post.reason,'answer')
  assert.equal(post.note.trim(),attach?'My answer: 27 m':'')
  assert.equal(Object.keys(post).sort().join(','),'note,question,reason,token')
  assert.equal(JSON.stringify([s,db]),before)
  assert(reportLink(q,true).includes('Report sent'))
  if(!index)advance()
 }
 console.log('Checked question ID, answer consent, private reporting and unchanged progress.')
}
