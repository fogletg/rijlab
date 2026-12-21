const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
 for(const width of [375,1280]){
  const p=await b.newPage({viewport:{width,height:900}})
  p.setDefaultTimeout(2500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('site/index.html')).href)
  for(let i=0;i<13;i++){
   await p.evaluate(i=>chapter(i),i)
   const card=p.locator('.studyview'),summary=card.locator('summary'),buttons=card.locator('button')
   const marker=card.locator('.clueMark,.clueRing,.inset,.panel:last-child strong').first()
   const marked=()=>marker.evaluate(el=>el.matches('.clueMark,.clueRing')?getComputedStyle(el).display!=='none':getComputedStyle(el).outlineStyle==='solid')
   assert(!await marked())
   await summary.click()
   assert(await marked())
   const key=await p.evaluate(i=>sceneChecks[i][4],i)
   for(const k of [1-key,key]){
    await buttons.nth(k).click()
    assert((await card.locator('[role=status]').innerText()).startsWith(k===key?'Correct.':'Try again.'))
   }
   assert(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(i===4)await card.screenshot({path:'road'+width+'.png'})
   await summary.click()
   assert(!await marked())
  }
  assert.deepEqual(errors,[])
  console.log('13 scenes passed',width)
 }
 }finally{await b.close()}
})()
