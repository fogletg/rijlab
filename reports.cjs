// Private, write-only HTTP endpoint. Only the local CLI can read reports.
'use strict'
const http=require('node:http')
const {DatabaseSync}=require('node:sqlite')
const {join}=require('node:path')
const questions=require('./data/manifest.json').parts.flatMap(name=>require('./data/'+name))
const lifetime=90*86400000
function inbox(file){
 const db=new DatabaseSync(file,{timeout:3000})
 db.exec('PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS reports(token TEXT PRIMARY KEY, created INTEGER, question INTEGER, prompt TEXT, reason TEXT, note TEXT); CREATE INDEX IF NOT EXISTS created_index ON reports(created)')
 const purge=()=>db.prepare('DELETE FROM reports WHERE created <= ?').run(Date.now()-lifetime)
 purge()
 return {db,purge}
}
function valid(body){
 if(!body||typeof body!=='object'||Object.keys(body).sort().join()!=='note,question,reason,token')return false
 const {token,question,reason,note}=body
 if(typeof token!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(token))return false
 if(typeof note!=='string'||note.length>400||/[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(note))return false
 if(question===null)return reason==='general'&&!!note.trim()
 return Number.isInteger(question)&&question>0&&questions[question-1]?.id===question&&
  ['answer','picture','unclear','explanation','check'].includes(reason)
}
function createServer(file){
 const {db,purge}=inbox(file)
 const prune=setInterval(purge,3600000)
 const lookup=db.prepare('SELECT question,reason,note FROM reports WHERE token=?')
 const insert=db.prepare('INSERT INTO reports VALUES (?,?,?,?,?,?)')
 const count=db.prepare('SELECT count(*) AS n FROM reports WHERE created>=?')
 const send=(res,status)=>{
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end(JSON.stringify({received:status===201||status===200}))
 }
 let minute=0,requests=0
 const server=http.createServer({requestTimeout:10000,headersTimeout:8000},async(req,res)=>{
  if(req.url!=='/api/reports')return send(res,404)
  if(req.method!=='POST')return send(res,405)
  // Browsers cannot set the custom header cross-origin without a successful preflight.
  if(req.headers['x-report']!=='1'||req.headers['content-type']!=='application/json'||
   (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return send(res,403)
  const now=Date.now()
  if(now-minute>=60000){minute=now;requests=0}
  if(++requests>120)return send(res,429)
  if(Number(req.headers['content-length'])>4096)return send(res,413)
  let raw='',data
  try{
   req.setEncoding('utf8')
   for await(const part of req){
    raw+=part
    if(Buffer.byteLength(raw)>4096)return send(res,413)
   }
   data=JSON.parse(raw)
  }catch{return send(res,400)}
  if(!valid(data))return send(res,400)
  const {token,question,reason,note}=data
  try{
   const prev=lookup.get(token)
   if(prev)return send(res,prev.question===question&&prev.reason===reason&&prev.note===note?200:409)
   if(count.get(now-3600000).n>=500)return send(res,429)
   const prompt=question===null?null:questions[question-1].question
   insert.run(token,now,question,prompt,reason,note)
   send(res,201)
  }catch{send(res,503)}
 })
 server.on('close',()=>{clearInterval(prune);db.close()})
 return server
}
module.exports={createServer,inbox}
if(require.main===module){
 process.umask(0o077)
 const file=join(process.env.INBOX_DIR||'/inbox','reports.db')
 if(process.argv[2]==='list'){
  const {db}=inbox(file)
  const limit=Math.min(1000,Math.max(1,parseInt(process.argv[3],10)||50))
  for(const row of db.prepare("SELECT datetime(created/1000,'unixepoch') AS utc,question,prompt,reason,note FROM reports ORDER BY created DESC LIMIT ?").iterate(limit))console.log(JSON.stringify(row))
  db.close()
 }else createServer(file).listen(3000,'0.0.0.0')
}
