// Run from the repository root with Node 24. Build only reviewed sources.
// Keep the two image sheets in the standalone file so the repo needs just one copy.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n?/g,'\n')
const original=read('index.html')
const sheets=original.match(/<style>(\.sheet0\{background-image:[\s\S]*?)<\/style>/)?.[1]
assert(sheets && sheets.includes('.sheet1{'))
const online=process.argv.includes('--progress')
const ui=read('src/index.html').replace('<script src="app.js">',(online?'<script src="sync.js"></script>':'')+'<script src="app.js">')
const js=[]
const web=ui.replace(/<link rel="stylesheet" href="([a-z]+\.css)">/g,(_,n)=>'<style>'+(n==='photos.css'?sheets:read('src/'+n))+'</style>')
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,n)=>{
  const src=read('src/'+n)
  if(n!=='app.js')js.push(src)
  return '<script>'+src+'</script>'
 })
assert(!web.includes('<script src=') && !/ca-pub-[0-9]{10}/.test(web))
// The build evaluates local source modules only. The MCP runtime reads plain JSON.
const {bank,pairs}=vm.runInNewContext(js.join('\n;\n')+'\n;({bank,pairs})',{}, {timeout:3000})
function context(q){
 const h=q.art?.()||''
 if(q.clip)return h.match(/aria-label="([^"]+)"/)[1]+(q.group==='junctiondirtA'?'. Vertical road unpaved.':q.group==='junctiondirtB'?'. Horizontal road unpaved.':'')
 if(q.pair)return pairs[Number(q.group.slice(4))].slice(1,3).map(([,code,note],i)=>'AB'[i]+' — '+[code,note].filter(Boolean).join(', ')).join('. ')
 if(q.group?.startsWith('read')&&q.type!=='image')return 'Dutch road sign '+q.group.slice(4)
 if(q.spot)return h.match(/aria-label="([^"]+)"/)[1]
 if(q.group?.startsWith('measure'))return q.group.slice(7)+' restriction sign. Displayed value '+h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
 if(h.includes('class="instrument"'))return h.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
 return ''
}
const items=bank.map(q=>{
 const scene=context(q), choices=q.opts?Array.from(q.opts):[]
 if(q.clip||q.spot||q.pair||q.group?.startsWith('measure'))assert(scene)
 if(q.type!=='number')for(const a of [q.ans].flat())assert(choices.includes(a))
 assert(q.src.startsWith('https://') && q.why && q.q)
 return {id:q.id+1,chapter:q.cat,type:q.type,question:q.q,scene,choices,unit:q.unit||'',answer:q.ans,explanation:q.why,source:q.src}
})
assert(items.length>0)
fs.mkdirSync('data',{recursive:true})
const parts=[]
for(let n=0;n<items.length;n+=80){
 let name='part-'+(n/80+1)+'.json'
 fs.writeFileSync('data/'+name,JSON.stringify(items.slice(n,n+80),null,1)+'\n')
 parts.push(name)
}
fs.writeFileSync('data/manifest.json',JSON.stringify({count:items.length,parts},null,2)+'\n')
if(process.argv.includes('--site')){
 fs.writeFileSync('index.html',web)
 fs.writeFileSync('ads.txt','# No ads configured for this build.\n')
 if(online)fs.writeFileSync('Caddyfile',read('Caddyfile').replace("connect-src 'none'","connect-src 'self'").replace('    @site path','    handle /progress {\n        reverse_proxy progress:3090\n    }\n    @site path'))
 require('./headers.cjs')
}
console.log('Exported',items.length,'practice questions.')

