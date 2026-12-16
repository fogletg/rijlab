'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'rijlab-'))
const read=f=>fs.readFileSync(path.join(cwd,f),'utf8')
function run(script,env={},fail=false){
 const r=spawnSync(process.execPath,script.split(' '),{cwd,encoding:'utf8',
  env:{...process.env,PUBLIC_ORIGIN:'',ADS_PUBLISHER_ID:'',REPORT_REPO:'',...env}})
 assert.equal(r.status===0,!fail,r.stderr.slice(0,500))
}
const leaks=/freedrivingtheory\.nl|pub-\d{16}|hostinger\.com|github\.com\/fogletg\/rijlab\/issues/i
const creditLink='<a href="https://freedrivingtheory.nl/" rel="noreferrer">Free Driving Theory</a>'
function checkCredit(html){
 assert.equal(html.split('id="project-credit"').length,2)
 assert(html.includes('Powered by '+creditLink+' · Independently operated · '))
 assert(html.includes('href="https://github.com/fogletg/rijlab" rel="noreferrer">Get your own free copy</a>'))
 assert(html.includes('href="https://github.com/fogletg/rijlab/blob/main/LICENSE"'))
}
try{
 for(const f of ['src','index.html','ads.txt','Caddyfile','build.cjs','headers.cjs','guides.cjs','guides.css','draft-emails.cjs','test-guides.cjs','Dockerfile'])
  fs.cpSync(f,path.join(cwd,f),{recursive:true})
 assert.doesNotMatch(read('Dockerfile'),/COPY ads\.txt|freedrivingtheory\.nl/)
 for(const f of ['ads.txt','index.html'])assert(!leaks.test(read(f).replace(creditLink,'')),f)
 run('build.cjs --site')
 checkCredit(read('index.html'))
 function preview(){
  run('guides.cjs')
  assert(!fs.existsSync(path.join(cwd,'site/sitemap.xml')))
  for(const f of fs.readdirSync(path.join(cwd,'site'),{recursive:true})){
   if(!fs.statSync(path.join(cwd,'site',f)).isFile())continue
   const body=read('site/'+f)
   if(f.endsWith('.html'))checkCredit(body)
   assert(!leaks.test(body.replace(creditLink,'')),f)
   if(f.endsWith('.html'))assert(body.includes('noindex')&&!body.includes('rel="canonical"'),f)
  }
  run('draft-emails.cjs 2027-01-01',{},true)
 }
 preview()
 for(const PUBLIC_ORIGIN of ['https://freedrivingtheory.nl','https://www.freedrivingtheory.nl','https://freedrivingtheory.nl.example']){
  run('guides.cjs',{PUBLIC_ORIGIN})
  const files=fs.readdirSync(path.join(cwd,'site'),{recursive:true}).filter(f=>f.endsWith('.html'))
  assert(files.length>=6)
  for(const f of files){
   const html=read('site/'+f)
   if(PUBLIC_ORIGIN.endsWith('.example'))checkCredit(html)
   else assert(!html.includes('Independently operated'),f)
  }
 }
 const origin='https://school.example'
 run('guides.cjs',{PUBLIC_ORIGIN:origin})
 assert(!read('site/ads.txt').includes('pub-'))
 assert.equal(read('site/sitemap.xml').split(origin).length,7)
 assert(read('site/robots.txt').includes(origin+'/sitemap.xml'))
 run('draft-emails.cjs 2027-01-01')
 const drafts=read('email-drafts-2027-01-01.json')
 assert(drafts.includes(origin+'/#daily-')&&!leaks.test(drafts))
 const publisher='pub-1234567890123456'
 run('guides.cjs',{PUBLIC_ORIGIN:origin,ADS_PUBLISHER_ID:publisher,REPORT_REPO:'school/course'})
 assert(read('site/ads.txt').includes(publisher))
 const html=read('site/index.html')
 checkCredit(html)
 assert(html.includes('github.com/school/course/issues/new')&&!html.includes(publisher))
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])
 preview()
 for(const env of [{PUBLIC_ORIGIN:'https://school.example/path'},{ADS_PUBLISHER_ID:publisher},{PUBLIC_ORIGIN:origin,ADS_PUBLISHER_ID:'wrong'},{REPORT_REPO:'../bad'}])
  run('guides.cjs',env,true)
 console.log('Self-hosting checks passed.')
}finally{fs.rmSync(cwd,{recursive:true,force:true})}
