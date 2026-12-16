const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})})
 try{
 const p=await b.newPage({viewport:{width:375,height:812}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href)
 await p.click('[onclick="startCheck()"]',{timeout:3000})
 assert.deepEqual(await p.evaluate(()=>[s.ids.length,new Set(s.ids.map(id=>bank[id].cat)).size,current().cat,current().ans]),[16,13,'Priority','B · cyclist'])
 await p.evaluate(()=>{leave();visualPractice();leave()})
 await p.reload()
 await p.evaluate(()=>resume('placement'))
 for(const perfect of [false,true]){
 const result=await p.evaluate(perfect=>{
 if(perfect)startCheck()
 for(let i=0;i<16;i++){
 const q=current()
 const miss=!perfect&&['Priority','Hazards','Vehicle','Safety'].includes(q.cat)
 choose(s.options[s.i].findIndex(x=>(x===q.ans)!==miss))
 check()
 advance()
 }
 return [db.startingPlan.score,db.startingPlan.focus.map(r=>r.topic),db.runs.visual.ids.length,document.documentElement.scrollWidth]
 },perfect)
 console.log(result,errors)
 assert.deepEqual(result,[perfect?16:10,perfect?[]:['Priority','Hazards','Vehicle'],10,375])
 if(!perfect){
 await p.click('text=Start here',{timeout:3000})
 assert.equal(await p.locator('h1').first().innerText(),'Priority')
 await p.reload()
 await p.evaluate(()=>showPlan())
 }
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
