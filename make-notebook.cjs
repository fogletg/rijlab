// Optional maintainer export. Install Playwright and Chromium separately.
'use strict'
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {createHash}=require('node:crypto')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 try{
  const page=await browser.newPage({viewport:{width:1080,height:1000}})
  await page.route(/^https?:/,r=>r.abort())
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  const dest='notebook-output'
  fs.mkdirSync(dest,{recursive:true})
  const chapters=await page.evaluate(()=>names)
  async function pdf(index,file){
   await page.evaluate(i=>{
    document.getElementById('tutorPrint')?.remove()
    const out=document.createElement('div')
    out.id='tutorPrint'
    out.innerHTML=notebookPages(i===null?courseUnits:courseByChapter[i])
    document.body.append(out)
   },index)
   await page.emulateMedia({media:'print'})
   await page.evaluate(()=>{for(const e of [...document.querySelectorAll('.sheetLesson')].filter(e=>e.offsetHeight>1122))e.classList.add('dense')})
   const overflow=await page.evaluate(()=>[...document.querySelectorAll('.sheetLesson')].filter(e=>e.offsetHeight>1122||e.scrollWidth>e.offsetWidth+1).map(e=>[e.querySelector('h1').innerText,e.offsetHeight,e.scrollWidth]))
   if(overflow.length)throw Error('Sheet overflow '+JSON.stringify(overflow))
   await page.pdf({path:path.join(dest,file+'.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true})
  }
  if(!process.argv.includes('--images-only')){
   await pdf(null,'Driving-Theory-Visual-Notebook')
   if(!process.argv.includes('--single'))for(const [i,title] of chapters.entries())await pdf(i,String(i+1).padStart(2,'0')+'-'+title.replace(/[^A-Za-z]+/g,'-'))
  }
  if(process.argv.includes('--single'))return
  await page.emulateMedia({media:'screen'})
  await page.evaluate(()=>{ document.body.innerHTML='<div class="scene tutorArt" style="width:640px;margin:0;background:white;padding:8px"></div>' })
  const folder='data/coach-images'
  fs.mkdirSync(folder,{recursive:true})
  const total=await page.evaluate(()=>bank.length)
  const map={},seen=new Map()
  for(let i=0;i<total;i++){
   const markup=await page.evaluate(i=>{const q=bank[i];return tutorVisual(q,true,q.opts?.slice().sort())},i)
   const key=createHash('sha256').update(markup).digest('hex')
   if(!seen.has(key)){
    await page.evaluate(h=>{document.querySelector('.tutorArt').innerHTML=h},markup)
    await page.locator('.tutorArt').screenshot({path:path.join(folder,key+'.png'),animations:'disabled'})
    seen.set(key,true)
   }
   map[i+1]=key
  }
  const bankHash=createHash('sha256').update(fs.readFileSync('data/coach.json')).digest('hex')
  fs.writeFileSync(path.join(folder,'index.json'),JSON.stringify({bankHash,map}))
  console.log(total,'exercises linked to',seen.size,'distinct illustrations')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
