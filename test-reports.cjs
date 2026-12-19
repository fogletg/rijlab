// Run with Node 24 after the website build. No production requests or data.
'use strict'
const assert=require('node:assert/strict')
const {createServer,inbox}=require('./reports.cjs')
const {once}=require('node:events')
const fs=require('node:fs'),path=require('node:path')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'report-test-'))
const file=path.join(dir,'check.db')
async function test(){
 const server=createServer(file).listen(0,'127.0.0.1')
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port+'/api/reports'
 const headers={'Content-Type':'application/json','X-Report':'1'}
 const item={question:1080,reason:'picture',token:crypto.randomUUID(),note:'Please check this.'}
 const post=(body,opts={})=>fetch(url,{method:'POST',headers,body:JSON.stringify(body),...opts}).then(r=>r.status)
 try{
  assert.equal((await fetch(url)).status,405)
  assert.equal(await post(item,{headers:{}}),403)
  assert.equal(await post(item,{headers:{...headers,'Sec-Fetch-Site':'cross-site'}}),403)
  for(const invalid of [{question:0},{question:1081},{question:'3'},{question:null},{note:3},{note:'x'.repeat(401)},{reason:'bogus'},{answer:1},{token:'x'}])assert.equal(await post({...item,...invalid}),400)
  assert.equal(await post({...item,note:'x'.repeat(5000)}),413)
  assert.equal(await post(item),201)
  assert.equal(await post(item),200)
  assert.equal(await post({...item,note:'changed'}),409)
  assert.equal(await post({...item,note:'',reason:'check',question:1,token:crypto.randomUUID()}),201)
  assert.equal(await post({...item,question:null,reason:'general',token:crypto.randomUUID()}),201)
  for(let i=0;i<120;i++)await post(item)
  assert.equal(await post(item),429)
 }finally{
  server.close()
  await once(server,'close')
 }
 const {db,purge}=inbox(file)
 try{
  const rows=db.prepare('SELECT * FROM reports ORDER BY rowid').all()
  assert.equal(rows.length,3)
  assert.equal(rows[0].question,1080)
  assert(rows[0].prompt.length>0)
  assert.equal(rows[1].reason,'check')
  assert.equal(rows[2].question,null)
  db.exec('UPDATE reports SET created=0 WHERE question=1')
  purge()
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM reports').get().n,2)
 }finally{db.close()}
 for(const page of ['site/index.html','site/about-us/index.html'])assert(!fs.readFileSync(page,'utf8').includes('github.com/fogletg/rijlab/issues/new'))
 console.log('Private reports passed validation, deduplication, persistence, limits and expiry checks.')
}
test().finally(()=>fs.rmSync(dir,{recursive:true,force:true}))
