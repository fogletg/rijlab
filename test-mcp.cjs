'use strict'
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const {response}=require('./mcp.cjs')
const ask=(method,params={})=>response(JSON.stringify({jsonrpc:'2.0',id:1,method,params}))
const call=(name,args)=>ask('tools/call',{name,arguments:args})
const data=(name,args)=>JSON.parse(call(name,args).result.content[0].text)
const summary=data('list_chapters',{})
assert.equal(summary.chapters.length,13)
assert.equal(ask('tools/list').result.tools.length,7)
assert.equal(ask('server/discover').result.supportedVersions[0],'2026-07-28')
assert.equal(ask('initialize',{protocolVersion:'2025-11-25'}).result.protocolVersion,'2025-11-25')
assert.equal(ask('tools/list',{_meta:{'io.modelcontextprotocol/protocolVersion':'no'}}).error.code,-32022)
for(let id=1;id<=summary.total;id++){
 const q=data('practice_question',{id}),e=data('explain_answer',{id})
 assert(!('answer' in q)&&!('explanation' in q))
 assert(q.id===id&&id===e.id&&e.source.startsWith('https://'))
 if(q.type!=='number')for(const x of [e.answer].flat())assert(q.choices.includes(x))
 if(q.type==='order')assert(q.scene)
 const h=data('visual_hint',{id}),lesson=data('review_lesson',{id})
 assert(h.cue&&!h.answer&&!h.explanation&&lesson.title&&lesson.source===e.source)
 assert(data('notebook_note',{id}).note.includes(e.source))
 if(lesson.next)assert.notEqual(lesson.next,id)
 if(process.argv.includes('--images')){
  const img=call('visual_hint',{id}).result.content[1]
  assert.equal(img.mimeType,'image/png')
  assert.equal(Buffer.from(img.data,'base64').toString('hex',0,8),'89504e470d0a1a0a')
 }
}
for(const bad of [{id:0},{id:1.9},{id:summary.total+1},{id:'3'},{chapter:'random'},{file:'no'},null,[]])assert(call('practice_question',bad).error)
assert(call('explain_answer',{}).error)
assert(call('missing',{}).error)
assert(ask('resources/read',{}).error)
const notify={jsonrpc:'2.0',method:'notifications/initialized'}
const input=[JSON.stringify(notify),'x'.repeat(70000),'bad',JSON.stringify({jsonrpc:'2.0',id:23,method:'tools/list'})].join('\n')+'\n'
const actual=spawnSync(process.execPath,[require.resolve('./mcp.cjs')],{input,encoding:'utf8',timeout:5000})
assert.equal(actual.status,0)
const out=actual.stdout.trim().split('\n').map(JSON.parse)
assert.equal(out.length,3);assert.equal(out[0].error.code,-32600);assert.equal(out[1].error.code,-32700);assert.equal(out[2].id,23)
console.log(summary.total,'question/answer pairs, invalid input checks and stdio framing passed')


const review=data('review_mistakes',{ids:[1,561,561,562]})
assert.equal(review.review[0].misses,3)
for(const ids of [[0],[1.5],[],['2'],Array(51).fill(1),[1081],null])assert(call('review_mistakes',{ids}).error)
const {createServer}=require('./mcp-http.cjs')
assert.throws(()=>createServer('short'))
const secret=require('node:crypto').randomBytes(32).toString('hex')
const server=createServer(secret)
server.listen(0,'127.0.0.1',async()=>{
 try{
  const request=(body,headers={},method='POST')=>fetch('http://127.0.0.1:'+server.address().port+'/mcp',{method,headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream',Authorization:'Bearer '+secret,...headers},body})
  assert.equal((await request('{}',{Authorization:''})).status,401)
  assert.equal((await request('{}',{Origin:'https://example.com'})).status,403)
  assert.equal((await request(undefined,{},'GET')).status,405)
  assert.equal((await request('x'.repeat(70000))).status,413)
  assert.equal((await request(JSON.stringify(notify))).status,202)
  const result=await request(JSON.stringify({jsonrpc:'2.0',id:7,method:'tools/list'}))
  assert.equal((await result.json()).result.tools.length,7)
  console.log('Tutor, mistakes, transport and access checks passed')
 }finally{server.close()}
})
