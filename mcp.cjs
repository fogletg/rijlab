'use strict'
// Local stdio only. No packages, network, shell, telemetry or progress files.
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {randomInt}=require('node:crypto')
const {once}=require('node:events')
const read=name=>JSON.parse(readFileSync(join(__dirname,'data',name),'utf8'))
const {count,parts,chapters}=read('manifest.json')
if(!Array.isArray(parts)||parts.length>100||parts.some((x,i)=>x!=='part-'+(i+1)+'.json'))throw Error('Invalid manifest')
const items=parts.flatMap(read)
if(count!==items.length||items.some((q,i)=>q.id!==i+1||!q.question||!Array.isArray(q.choices)||!q.explanation||!q.source.startsWith('https://')))throw Error('Invalid bank')
if(!Array.isArray(chapters)||items.some(x=>!chapters.includes(x.chapter)))throw Error('Rebuild course data with node build.cjs')
const kinds=[...new Set(items.map(x=>x.type))]
const limitation='Independent Dutch B practice. Sign codes refer to RVV Annex 1. Use the visual app for sign recognition.'
const idField={type:'integer',minimum:1,maximum:count}
const tools=[
 ['list_chapters','List available chapters and question counts.',{},[]],
 ['practice_question','Pick one question by optional ID, chapter or type. Wait for the learner before using explain_answer. Images use scene descriptions and Dutch sign codes.',{id:idField,chapter:{type:'string',enum:chapters},type:{type:'string',enum:kinds}},[]],
 ['explain_answer','Return the correct answer, explanation and reference for one question ID after an attempt.',{id:idField},['id']]
].map(([name,description,properties,required])=>({name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:name!=='practice_question',openWorldHint:false}}))
const modern='2026-07-28',old=['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const capabilities={tools:{listChanged:false}},serverInfo={name:'rijlab-practice',version:'1.0.0'}
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const err=(code,message,data)=>({error:{code,message,...data?{data}:{}}})
const invalid=()=>err(-32602,'Invalid tool name or arguments')
function invoke(name,args={}){
 const tool=tools.find(t=>t.name===name)
 if(!tool||!object(args))return invalid()
 const {properties,required}=tool.inputSchema
 if(Object.keys(args).some(k=>!Object.hasOwn(properties,k))||required.some(k=>!Object.hasOwn(args,k)))return invalid()
 for(let [key,value] of Object.entries(args)){
  let field=properties[key]
  if(field.enum?!field.enum.includes(value):!Number.isSafeInteger(value)||value<1||value>count)return invalid()
 }
 let payload
 if(name==='list_chapters')payload={notice:limitation,total:count,chapters:chapters.map(chapter=>({chapter,count:items.filter(i=>i.chapter===chapter).length}))}
 else if(name==='explain_answer'){
  let {id,answer,unit,explanation,source}=items[args.id-1]
  payload={id,answer,unit,explanation,source}
 }else{
  const pool=items.filter(q=>(!args.id||q.id===args.id)&&(!args.chapter||q.chapter===args.chapter)&&(!args.type||q.type===args.type))
  if(!pool.length)return {result:{content:[{type:'text',text:'No matching question. Try another filter.'}],isError:true}}
  let {id,chapter,type,question,scene,choices,unit}=pool[randomInt(pool.length)]
  choices=choices.slice()
  for(let n=choices.length-1;n>0;n--){const j=randomInt(n+1);[choices[n],choices[j]]=[choices[j],choices[n]]}
  payload={id,chapter,type,question,scene,choices,unit,select:type==='multi'?2:type==='order'?'all in order':1}
 }
 return {result:{content:[{type:'text',text:JSON.stringify(payload)}]}}
}
function route({method,params={}}){
 if(!object(params))return invalid()
 const v=params._meta?.['io.modelcontextprotocol/protocolVersion']
 if(v!==undefined&&v!==modern&&!old.includes(v))return err(-32022,'Unsupported protocol version',{requested:v,supported:[modern]})
 if(method==='ping')return {result:{}}
 if(method==='initialize')return {result:{protocolVersion:old.includes(params.protocolVersion)?params.protocolVersion:old[0],capabilities,serverInfo,instructions:limitation}}
 if(method==='server/discover')return {result:{resultType:'complete',supportedVersions:[modern],capabilities,_meta:{'io.modelcontextprotocol/serverInfo':serverInfo},instructions:limitation,ttlMs:300000,cacheScope:'private'}}
 if(method==='tools/list')return {result:{tools}}
 if(method==='tools/call')return invoke(params.name,params.arguments)
 return err(-32601,'Method not found')
}
function response(text){
 let r
 try{r=JSON.parse(text)}catch{return {jsonrpc:'2.0',id:null,...err(-32700,'Parse error')}}
 if(!object(r)||r.jsonrpc!=='2.0'||typeof r.method!=='string')return {jsonrpc:'2.0',id:null,...err(-32600,'Invalid request')}
 if(!Object.hasOwn(r,'id'))return
 if(!Number.isSafeInteger(r.id)&&(typeof r.id!=='string'||r.id.length>256))return {jsonrpc:'2.0',id:null,...err(-32600,'Invalid id')}
 const value=route(r)
 if(value.result&&r.params?._meta?.['io.modelcontextprotocol/protocolVersion']===modern){
  value.result.resultType='complete'
  value.result._meta={'io.modelcontextprotocol/serverInfo':serverInfo}
 }
 return {jsonrpc:'2.0',id:r.id,...value}
}
async function run(){
 const max=65536
 let pending='',overflow=false
 process.stdin.setEncoding('utf8')
 for await(const chunk of process.stdin){
  let lines=chunk.split('\n')
  for(let i=0;i<lines.length;i++){
   let part=lines[i]
   if(!overflow&&Buffer.byteLength(pending)+Buffer.byteLength(part)>max)overflow=true
   if(!overflow)pending+=part
   if(i===lines.length-1)break
   const reply=overflow?{jsonrpc:'2.0',id:null,...err(-32600,'Request too large')}:response(pending)
   pending='';overflow=false
   if(reply&&!process.stdout.write(JSON.stringify(reply)+'\n'))await once(process.stdout,'drain')
  }
 }
}
if(require.main===module)run().catch(()=>{process.exitCode=1})
module.exports={response}

