// Write only. The client label is public. Counts are signals, not verified people.
const origin='https://freedrivingtheory.nl'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'x-site-key,content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Max-Age':'3600','Cache-Control':'no-store'}
const reply=(status:number)=>new Response(null,{status,headers})
let since=0,requests=0
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return reply(403)
 if(req.method==='OPTIONS')return reply(204)
 if(req.method!=='POST'||req.headers.get('x-site-key')!=='fdt-help-v1'||req.headers.get('content-type')!=='application/json')return reply(403)
 const length=Number(req.headers.get('content-length'))
 if(!length||length>4)return reply(413)
 if(Date.now()-since>=60000){since=Date.now();requests=0}
 if(++requests>240)return reply(429)
 try{
  const raw=await req.text()
  if(!/^[1-9][0-9]{0,3}$/.test(raw)||Number(raw)>1080)return reply(400)
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/rijlab_count_help',{
   method:'POST',headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},
   body:JSON.stringify({p_question:Number(raw)})
  })
  await response.body?.cancel()
  return reply(response.ok?204:503)
 }catch{return reply(503)}
})
