// Public, write-only counter. The site key is public and grants no read access.
// The key and Origin check filter other browser clients, not forged events.
const origin='https://freedrivingtheory.nl'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'x-site-key,content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Max-Age':'3600','Cache-Control':'no-store'}
const reply=(status:number)=>new Response(null,{status,headers})
let since=0,requests=0
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return reply(403)
 if(req.method==='OPTIONS')return reply(204)
 if(req.method!=='POST'||req.headers.get('x-site-key')!=='fdt-starts-v1'||req.headers.get('content-type')!=='application/json')return reply(403)
 const length=Number(req.headers.get('content-length'))
 if(!length||length>128)return reply(413)
 if(Date.now()-since>=60000){since=Date.now();requests=0}
 if(++requests>240)return reply(429)
 try{
  const data=await req.json()
  if(!Array.isArray(data)||data.length!==3)return reply(400)
  const [p_layout,p_first,p_outcome]=data
  if(!['compact','wide'].includes(p_layout)||
    !['first_lesson','continue','other_primary','chapters','progress','signs','options','saved','plan','other','none'].includes(p_first)||
    !['within_5s','within_30s','no_start','left_early'].includes(p_outcome))return reply(400)
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/rijlab_count_start',{
   method:'POST',headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},
   body:JSON.stringify({p_layout,p_first,p_outcome})
  })
  await response.body?.cancel()
  return reply(response.ok?204:503)
 }catch{return reply(400)}
})
