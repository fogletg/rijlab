// Private network sidecar. Only expose /progress via the HTTPS application proxy.
const {createServer}=require('node:http')
const {DatabaseSync}=require('node:sqlite')
const {createHash,randomUUID}=require('node:crypto')
function service(file,origin){
 if(!origin || new URL(origin).origin!==origin || !origin.startsWith('https://'))throw Error('Set PROGRESS_ORIGIN to an HTTPS origin')
 const db=new DatabaseSync(file)
 db.exec('PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS copies(id TEXT PRIMARY KEY, rev TEXT, updated INTEGER, body BLOB)')
 const expire=()=>db.prepare('DELETE FROM copies WHERE updated<=?').run(Date.now()-90*86400000)
 expire()
 const timer=setInterval(expire,3600000).unref()
 let budget=120
 const refill=setInterval(()=>budget=120,60000).unref()
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/octet-stream')
  const end=(status,body)=>{res.statusCode=status;res.end(body)}
  if(req.url!=='/progress'||req.method!=='POST'||req.headers.origin!==origin)return end(403)
  const {authorization,action,revision}=req.headers
  if(!/^Bearer [a-f0-9]{64}$/.test(authorization)||!['read','save','delete'].includes(action))return end(400)
  if(budget--<=0)return end(429)
  const id=createHash('sha256').update(authorization).digest('hex')
  try{
   const chunks=[]
   let size=0
   for await(const part of req){
    if((size+=part.length)>1500000)return end(413)
    chunks.push(part)
   }
   const row=db.prepare('SELECT * FROM copies WHERE id=?').get(id)
   if(action==='read'){
    if(!row)return end(404)
    res.setHeader('revision',row.rev)
    return end(200,row.body)
   }
   if(revision!==(row?.rev??'new'))return end(409)
   if(action==='delete'){
    db.prepare('DELETE FROM copies WHERE id=?').run(id)
    return end(204)
   }
   if(size<29)return end(400)
   if(!row && db.prepare('SELECT count(*) n FROM copies').get().n>=2000)return end(503)
   const used=db.prepare('SELECT sum(length(body)) n FROM copies').get().n||0
   if(used+size>256*1024*1024)return end(503)
   db.prepare('INSERT OR REPLACE INTO copies VALUES(?,?,?,?)').run(id,randomUUID(),Date.now(),Buffer.concat(chunks))
   end(204)
  }catch{end(500)}
 })
 server.maxConnections=32
 server.requestTimeout=15000
 server.once('close',()=>{clearInterval(timer);clearInterval(refill);db.close()})
 return server
}
module.exports=service
if(require.main===module)service('/data/progress.sqlite',process.env.PROGRESS_ORIGIN).listen(3090)
