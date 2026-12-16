// Offline campaign copy. No account, list IDs, recipient addresses, API or send operation.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const iso=process.argv[2]||new Date(Date.now()+86400000).toISOString().slice(0,10)
assert(/^20\d\d-\d\d-\d\d$/.test(iso)&&new Date(iso).toISOString().startsWith(iso),'Expected YYYY-MM-DD')
const start=Date.parse(iso+'T00:00:00Z')/86400000
assert(start>=20000)
const code=fs.readFileSync('site/index.html','utf8')
const origin=code.match(/<link rel="canonical" href="(https:\/\/[a-z0-9.:-]+)\/">/)?.[1]
assert(origin,'Build guides with PUBLIC_ORIGIN before drafting email')
const lib=Array.from(code.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]).slice(0,-1).join('\n;\n')
const {dailySet,dayText}=vm.runInNewContext(lib+'\n;({dailySet,dayText})',{}, {timeout:3000})
const data=require('./data/manifest.json').parts.flatMap(f=>require('./data/'+f))
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('{','&#123;')
const drafts=[]
for(let day=start;day<start+30;day++){
 const date=dayText(day), questions=dailySet(day).map(q=>data[q.id])
 const url=origin+'/#daily-'+date
 const subject='Daily five · '+questions[1].chapter+' and 4 more Dutch driving questions · '+date
 const item=(q,i)=>{
  const choices=q.choices.slice()
  // Rotate the choices for the email without changing the app's shuffling.
  choices.push(...choices.splice(0,(day+i)%choices.length))
  const options=q.type==='order'?'Put the drivers in order.':choices.join(' / ')
  return '<li style="margin-bottom:18px"><strong>'+escape(q.question)+'</strong><br>'+(q.scene?escape(q.scene)+'.<br>':'')+escape(options)+'</li>'
 }
 const body='<div style="font:16px/1.5 Arial,sans-serif;color:#172644;max-width:560px;margin:auto">'+
 '<p style="color:#284fd9"><strong>FREE DRIVING THEORY &nbsp; / &nbsp; '+date+'</strong></p><h1>Who goes first today?</h1>'+
 '<p>Take ten minutes for the five questions and five minutes to review your mistakes. Open the quiz for the junction drawing and explanations.</p>'+
 '<p><a style="display:inline-block;background:#284fd9;color:white;padding:12px 20px;border-radius:8px" href="'+url+'">Start today’s five questions →</a></p>'+
 '<ol>'+questions.map(item).join('')+'</ol><p>Choose by meaning. Answer order can change when you open the quiz.</p>'+
 '<p style="font-size:13px">Independent beta by Guido van de Graaf with AI assistance. Errors are possible. <a href="'+origin+'/about-us/#contact">Report a mistake</a>.</p>'+
 '<p style="font-size:13px">You signed up for Daily five at '+origin+'. <a href="{{ UnsubscribeURL }}">Unsubscribe or change preferences</a>.</p></div>'
 assert.equal((body.match(/<li /g)||[]).length,5)
 assert(body.includes('{{ UnsubscribeURL }}')&&!body.includes('<script'))
 drafts.push({date,subject,questionIds:questions.map(q=>q.id),body})
}
assert.equal(new Set(drafts.map(d=>d.date)).size,30)
const out='email-drafts-'+iso+'.json'
fs.writeFileSync(out,JSON.stringify(drafts,null,1)+'\n')
console.log('Created 30 local drafts in '+out+'. No messages were sent.')

