'use strict'
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const {response}=require('./mcp.cjs')
const ask=(method,params={})=>response(JSON.stringify({jsonrpc:'2.0',id:1,method,params}))
const call=(name,args)=>ask('tools/call',{name,arguments:args})
const data=(name,args)=>JSON.parse(call(name,args).result.content[0].text)
const summary=data('list_chapters',{})
assert.equal(summary.chapters.length,13)
assert.equal(ask('tools/list').result.tools.length,3)
assert.equal(ask('server/discover').result.supportedVersions[0],'2026-07-28')
assert.equal(ask('initialize',{protocolVersion:'2025-11-25'}).result.protocolVersion,'2025-11-25')
assert.equal(ask('tools/list',{_meta:{'io.modelcontextprotocol/protocolVersion':'no'}}).error.code,-32022)
for(let id=1;id<=summary.total;id++){
 const q=data('practice_question',{id}),e=data('explain_answer',{id})
 assert(!('answer' in q)&&!('explanation' in q))
 assert(q.id===id&&id===e.id&&e.source.startsWith('https://'))
 if(q.type!=='number')for(const x of [e.answer].flat())assert(q.choices.includes(x))
 if(q.type==='order')assert(q.scene)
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

