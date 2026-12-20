// Run with Node 24. No network calls.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const origin='https://freedrivingtheory.nl',read=path=>fs.readFileSync(path,'utf8')
function client(overrides={}){
 const calls=[],storage=new Map()
 const context={location:{origin},navigator:{},db:{},bank:[{},{}],save(){},
  sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  fetch:(...args)=>{calls.push(args);return Promise.resolve()},...overrides}
 vm.runInNewContext(read('src/help.js'),context)
 return {calls,context}
}
async function test(){
 const {calls,context:c}=client()
 c.countHelp(0)
 assert.equal(calls.length,0)
 c.changeHelpCounts(true,0)
 c.countHelp(0)
 c.countHelp(-1)
 c.changeHelpCounts(false)
 c.countHelp(1)
 assert.equal(calls.length,1)
 const [url,o]=calls[0]
 assert(url.endsWith('/functions/v1/rijlab-help'))
 assert.equal(o.body,'1')
 assert.equal(o.credentials,'omit')
 assert.equal(o.referrerPolicy,'no-referrer')
 for(const opts of [{location:{origin:'file:'}},{location:{origin:'https://example.org'}},{navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:'1'}},{sessionStorage:null},{sessionStorage:c.sessionStorage}]){
  const sample=client(opts)
  sample.context.changeHelpCounts(true,0)
  assert.equal(sample.calls.length,0)
 }
 const q={id:0,q:'Which lane?',ans:'secret',art:true}
 assert(!c.tutorPrompt(q).includes(q.ans))
 let destroyed=false
 Object.assign(c,{current:()=>q,s:{exam:false},LanguageModel:{create:async()=>({
  prompt:async text=>{assert(!text.includes(q.ans));return 'simpler words'},destroy:()=>{destroyed=true}
 })}})
 const btn={isConnected:true,nextElementSibling:{}}
 await c.simplifyHere(btn)
 assert(destroyed&&btn.nextElementSibling.textContent.includes('simpler words'))
 let handler
 const writes=[]
 vm.runInNewContext(require('node:module').stripTypeScriptTypes(read('ops/question-help.ts')),{
  Deno:{serve:fn=>handler=fn,env:{get:()=>''}},Response,
  fetch:async(_,opts)=>{writes.push(JSON.parse(opts.body));return new Response(null,{status:204})}
 })
 const send=(raw,site=origin,method='POST')=>handler(new Request(url,{method,headers:{...o.headers,origin:site,'content-length':String(raw.length)},body:method==='POST'?raw:undefined}))
 assert.equal((await send('1',origin,'OPTIONS')).status,204)
 assert.equal((await send('1',origin,'GET')).status,403)
 assert.equal((await send('1','https://example.org')).status,403)
 for(const bad of ['0','00','1.2','-1','1081','[]','{}','null','"2"','1e2','12345','{"name":"test"}'])assert((await send(bad)).status>=400)
 for(const good of [1,1080])assert.equal((await send(String(good))).status,204)
 assert.deepEqual(writes,[{p_question:1},{p_question:1080}])
 console.log('Passed opt-in, duplicate suppression, private prompts, mock local model and write-only counter checks')
}
test().catch(error=>{console.error(error);process.exitCode=1})
