'use strict'
// Opt-in stateless HTTP adapter for private clients. No browser origins or session storage.
const http=require('node:http')
const {timingSafeEqual}=require('node:crypto')
const {response}=require('./mcp.cjs')
function createServer(secret){
 if(!/^[A-Za-z0-9._~-]{32,256}$/.test(secret||''))throw Error('Provide a random MCP_TOKEN of at least 32 characters')
 const expected=Buffer.from('Bearer '+secret)
 const server=http.createServer({maxHeaderSize:8192,requestTimeout:12000,headersTimeout:8000},async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  function end(status,data){res.writeHead(status);res.end(data)}
  try{
   if(req.url!=='/mcp')return end(404)
   if(req.headers.origin!==undefined)return end(403)
   const got=Buffer.from(req.headers.authorization||'')
   if(got.length!==expected.length||!timingSafeEqual(got,expected)){
    res.setHeader('WWW-Authenticate','Bearer')
    return end(401)
   }
   if(req.method!=='POST'){res.setHeader('Allow','POST');return end(405)}
   if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json')return end(415)
   const v=req.headers['mcp-protocol-version']
   if(v&&!['2025-11-25','2025-06-18','2025-03-26','2024-11-05','2026-07-28'].includes(v))return end(400)
   const chunks=[]
   let size=0
   for await(const part of req){
    if((size+=part.length)>65536)return end(413)
    chunks.push(part)
   }
   const result=response(Buffer.concat(chunks).toString('utf8'))
   if(!result)return end(202)
   res.setHeader('Content-Type','application/json; charset=utf-8')
   end(result.id===null?400:200,JSON.stringify(result))
  }catch{if(!res.headersSent)end(500)}
 })
 server.maxConnections=16
 server.maxRequestsPerSocket=100
 server.setTimeout(15000)
 return server
}
if(require.main===module)createServer(process.env.MCP_TOKEN).listen(18743,'127.0.0.1')
module.exports={createServer}
