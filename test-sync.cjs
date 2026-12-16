const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const origin='https://example.org'
const server=require('./sync.cjs')(':memory:',origin)
server.listen(0,'127.0.0.1',async()=>{
 try{
  const url='http://127.0.0.1:'+server.address().port+'/progress'
  const ctx={crypto,TextEncoder,TextDecoder,Blob,bank:[{}],names:['test'],courseUnits:[],empty:()=>({seen:{},runs:{}}),fetch:(_,opts)=>fetch(url,{...opts,headers:{...opts.headers,origin}})}
  vm.runInNewContext(fs.readFileSync('src/daily.js','utf8')+'\n;'+fs.readFileSync('src/sync.js','utf8'),ctx)
  const code=ctx.crypto.getRandomValues(new Uint8Array(16))
  const a=await ctx.progressKeys(Buffer.from(code).toString('hex'))
  const b=await ctx.progressKeys(Buffer.from(code).toString('hex').toUpperCase())
  const data={seen:{0:{last:true,count:3}},flags:{},history:[],runs:{}}
  const encrypted=await ctx.sealProgress(a,data)
  assert(!(await encrypted.text()).includes('seen'))
  await ctx.progressRequest(a,'save','new',encrypted)
  const r=await ctx.progressRequest(b,'read'),rev=r.headers.get('revision')
  const bytes=await r.arrayBuffer()
  assert.equal((await ctx.openProgress(b,bytes)).seen[0].count,3)
  new Uint8Array(bytes)[14]^=1
  await assert.rejects(ctx.openProgress(b,bytes))
  await assert.rejects(ctx.progressRequest(await ctx.progressKeys('f'.repeat(32)),'read'),/404/)
  await ctx.progressRequest(b,'save',rev,encrypted)
  await assert.rejects(ctx.progressRequest(a,'save',rev,encrypted),/409/)
  await assert.rejects(ctx.progressRequest(a,'delete',rev),/409/)
  const fresh=await ctx.progressRequest(a,'read')
  await ctx.progressRequest(a,'delete',fresh.headers.get('revision'))
  await assert.rejects(ctx.progressRequest(b,'read'),/404/)
  assert.equal((await fetch(url,{method:'POST',headers:{origin:'https://other.example'}})).status,403)
  console.log('Private progress tests passed')
 }finally{server.close()}
})
