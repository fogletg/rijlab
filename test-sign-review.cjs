const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('site/index.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
 for(const width of [320,375,1280]){
 const p=await b.newPage({viewport:{width,height:900}})
 p.setDefaultTimeout(3000)
 await p.goto(url)
 console.log(await p.evaluate(()=>{
  const signs=bank.filter(q=>q.cat==='Road signs'&&q.group?.startsWith('read'))
  if(!signs.every(q=>quizSign(q)?.[q.type==='image'?0:1]===q.ans))throw Error('sign mismatch')
  start(signs.filter(q=>q.group==='readL5').sort((a,b)=>a.id-b.id),'Sign practice')
  return [signs.length,s.ids]
 }))
 for(let i=0;i<2;i++){
 await p.evaluate(i=>{
  const q=current()
  s.answers[q.id]=i?q.opts.find(x=>x!==q.ans):q.ans
  check()
 },i)
 await p.getByRole('button',{name:/Review rule .*L5/}).click()
 await p.locator('.laneGuide').waitFor()
 assert.equal(await p.locator('.reviewSign').count(),1+i)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.match(await p.locator('.reviewSign').first().innerText(),/left lane ends/)
 await p.getByRole('button',{name:'Back to question'}).last().click()
 await p.locator('.feedback').waitFor()
 if(!i)await p.getByRole('button',{name:'Next question'}).click()
 }
 await p.close()
 }
 }finally{await b.close()}
})()
