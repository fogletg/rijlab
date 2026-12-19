// Build with node build.cjs --site && node guides.cjs first.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('site/index.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
  for(const width of [1280,375,320]){
   const page=await b.newPage({viewport:{width,height:900}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(3000)
   await page.goto(url)
   const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width)
   const click=name=>page.getByRole('button',{name,exact:true}).click()
   const state=()=>page.evaluate(()=>JSON.stringify([s,db.runs,db.seen,db.history]))
   if(width===1280){
    const checked=await page.evaluate(()=>{
     let count=0,equal=0,variants=0
     for(const q of bank.filter(q=>q.crossing)){
      const {cars,rule,order,priority}=q.crossing
      const answers=(order||priority).map(i=>roadLabel(cars[i]))
      const expected=Array.isArray(q.ans)?answers:q.opts.includes('Yes')?(q.q.includes('Must '+answers[0][0]+' (')?'No':'Yes'):answers[0]
      if(JSON.stringify(expected)!==JSON.stringify(q.ans))throw Error('answer '+q.id)
      if(rule==='equal'){
       for(const seat of [0,1]){
        const rotated=fromDriver(cars,seat)
        if(rotated[seat][1]!==0||rotated[1-seat][1]!== (seat===order[0]?90:-90))throw Error('rotation '+q.id)
       }
       equal++
      }
      if(cars.length===2){
       const alt=priorityCase(q.crossing,true)
       if((alt.order[0]!==order[0])!==['turn','equal'].includes(rule))throw Error('variation '+q.id)
       if(priorityBody(q.id,0,true).includes('goes first.'))throw Error('early answer')
       variants++
      }
      focusRule(q.id)
      if(!root.querySelector('.priorityDemo figure svg')||root.innerHTML.includes('undefined'))throw Error('Missing diagram '+q.id)
      count++
     }
     return {count,equal,variants}
    })
    assert.deepEqual(checked,{count:188,equal:24,variants:152})
    await page.goto(url)
   }
   await click('Start mock exam')
   await page.locator('.stack .primary').click()
   const answer=()=>page.evaluate(()=>{s.answers[current().id]=current().ans;check()})
   await answer()
   await click('Next question')
   await answer()
   const original=await state()
   await page.getByRole('button',{name:/Review rule/}).click()
   await fit()
   assert.match(page.url(),/#practice\/exam\/2\/rule$/)
   if(process.env.REVIEW_SHOTS)await page.screenshot({path:'review'+width+'.png'})
   await click('View from B')
   assert.equal(await page.locator('[data-seat="1"]').getAttribute('aria-pressed'),'true')
   await click('Try a change')
   assert.equal(await page.locator('.priorityPick button').count(),2)
   await fit()
   await page.locator('.priorityPick button').first().click()
   assert.match(await page.locator('.priorityWhy h3').innerText(),/Correct/)
   await click('Back to original')
   assert.equal(await state(),original)
   await page.goBack()
   await page.locator('.feedback').waitFor()
   assert.equal(await state(),original)
   await page.goForward()
   await page.locator('.priorityDemo').waitFor()
   await page.reload()
   await page.locator('.priorityDemo').waitFor()
   assert.equal(await state(),original)
   await fit()
   assert.deepEqual(errors,[])
   await page.close()
   console.log(width,'passed')
  }
 }finally{await b.close()}
})()
