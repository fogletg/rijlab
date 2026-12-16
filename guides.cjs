// Run after build.cjs --site. Build plain HTML using the same artwork as the question bank.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n?/g,'\n')
const base=process.env.PUBLIC_ORIGIN||''
const publisher=process.env.ADS_PUBLISHER_ID||''
const repo=process.env.REPORT_REPO||''
if(base){
 assert(/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(base)&&new URL(base).origin===base,'Use a lowercase HTTPS origin without a trailing slash')
 assert(new URL(base).hostname.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)),'Invalid hostname')
}
assert(!publisher||(base&&/^pub-\d{16}$/.test(publisher)),'Publisher requires HTTPS origin and pub- followed by 16 digits')
assert(!repo||/^[\w-]+\/[\w-][\w.-]*$/.test(repo),'Use owner/repository for REPORT_REPO')
const source=read('index.html')
const modules=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const {bank,signMap,landscape,CBR,EN}=vm.runInNewContext(modules.slice(0,-1).join('\n;\n')+'\n;({bank,signMap,landscape,CBR,EN})',{}, {timeout:3000})
const byId=id=>bank[id-1]
const diagram=id=>byId(id).art()
const signs=(...ids)=>'<div class="signs">'+ids.map((k,i)=>'<div>'+signMap[k][2]+'<strong>'+('ABC'[i])+' · '+k+'</strong></div>').join('')+'</div>'
const pages=[
 {
 slug:'english-driving-theory',short:'English practice',title:'Free Dutch driving theory practice in English',button:'Start 10 mixed questions',go:'mixed',
 description:'Study for your Dutch car driving licence in English. Try a sample question, learn Dutch road terms and practise 13 chapters with explanations.',
 intro:'Start with a junction you might meet on your first driving lesson. Try it here, then practise ten questions at your own pace.',
 visual:diagram(537),caption:'Equal junction · No signs or traffic lights',
 question:'You drive car A. A cyclist approaches from your right. Who goes first?',
 choices:['A · The car','B · The cyclist'],correct:1,
 why:'The cyclist goes first. On these equal paved roads the cyclist is a driver approaching from your right. The size of the vehicle makes no difference.',
 heading:'Three words to recognise on Dutch roads',
 tips:[['Voorrang','Priority. At an equal junction, look both ways. A cyclist from the right counts just like a car. Watch for trams and unpaved approaches.'],['Haaientanden','The white triangles painted across a lane are called shark teeth. If their points face you, give priority to drivers on the crossing road.'],['Autoweg','A motor road, marked by a white car on a blue sign. An autosnelweg is a motorway. Check the signs before choosing your speed.']],
 more:'Choose a chapter to learn one rule at a time. In practice, check your answer straight away and read why it works. Return to Review mistakes on the same browser to try missed questions again.',
 refs:[[EN,'Dutch traffic rules in English · Articles 15 and 80, signs G1 and G3'],[CBR,'CBR car theory exam guide']]
 },
 {
 slug:'dutch-road-signs',short:'Road signs',title:'Dutch road signs practice in English',go:'signs',button:'Practise 10 road signs',
 description:'Compare Dutch give-way, priority and stop signs side by side. Learn what B1, B6 and B7 require, then practise with a free signs quiz.',
 intro:'A clear junction can still require a full stop. Compare the three signs and choose the one that changes what you must do.',
 visual:signs('B6','B1','B7'),caption:'Dutch priority signs · RVV Annex 1',
 question:'No traffic is approaching. Which sign still requires a complete stop?',
 choices:['A · B6','B · B1','C · B7'],correct:2,
 why:'C is the stop sign. Stop completely at the stop line if there is one, then give way to drivers on the crossing road. A slow roll does not count.',
 heading:'What each sign asks you to do',
 tips:[['B6 · Give way','The triangle points down. Approach slowly enough to give way to crossing drivers, including cyclists. Stop if you need to.'],['B1 · Priority road','The yellow diamond marks a priority road. Check for traffic lights and watch for people continuing straight beside you when you turn.'],['B7 · Stop','The eight-sided red sign requires a stop even with a clear view. After stopping, look again before entering the junction.']],
 more:'Cover the codes and describe the action in your own words. Then open the sign guide and search by code or meaning to check the signs you mixed up.',
 refs:[[EN,'Dutch sign catalogue · Section B'],['https://wetten.overheid.nl/BWBR0004825/#Bijlage1','Official RVV sign models in Dutch']]
 },
 {
 slug:'dutch-priority-rules',short:'Priority rules',title:'Dutch priority rules and right of way',go:'priority',button:'Practise 10 junctions',
 description:'Who goes first at a Dutch intersection? Solve a three-vehicle crossing, read the shark teeth and learn how an oncoming turn changes the order.',
 intro:'Read the markings first. Then follow each arrow to see which paths cross. Try to name the whole order before you select an answer.',
 visual:diagram(689),caption:'Three drivers · All arrive together',
 question:'A faces shark teeth. B turns left and C continues straight. In which order do they go?',
 choices:['B → C → A','C → B → A','A → C → B'],correct:1,
 why:'C, then B, then A. The triangles tell A to wait for both drivers on the crossing road. B turns across C’s path, so C goes straight first.',
 heading:'How to read a junction',
 tips:[['Look at the approaches','Check for directions from an authorised officer, lights, signs and markings. Look at which drivers face the shark teeth.'],['Compare the roads','At an uncontrolled junction drivers on an unpaved road yield to drivers on a paved road. On equal paved roads, give way to drivers from your right. Trams have a special rule.'],['Trace the turn','When you turn, check for traffic continuing along the same road, including people walking or cycling beside you. A driver turning left also waits for an oncoming driver turning right at the same junction.']],
 more:'Change one detail. Imagine B goes straight too. The two drivers on the through road can now pass each other without crossing paths. A still waits for both.',
 refs:[[EN,'Dutch traffic rules · Articles 15, 18 and 80'],['https://www.youtube.com/watch?v=yCa7SS83nFU&t=290s','Extra practice on YouTube · 123-theorie NL, questions from 4:50']]
 },
 {
 slug:'dutch-theory-mock-exam',short:'Mock exam',title:'Free Dutch car theory mock exam in English',go:'exam',button:'Choose exam time',
 description:'Try a timed Dutch car theory mock exam with 52 questions, two warm-ups and a full review. See how the 44 out of 50 pass mark works.',
 intro:'Try two warm-ups before the timer starts. Answer 52 questions in 30 minutes, then review your choices and explanations. A 45-minute practice option is also available.',
 visual:landscape(),caption:'Category B · Independent mock exam',
 question:'You got 45 of 52 right, including both unscored trial questions. Did you pass?',
 choices:['Yes, I got 45 right','No, only 43 count'],correct:1,
 why:'Only 43 scored answers were correct. You need 44 out of 50. You cannot see which two are trial questions during the exam, so answer every question.',
 heading:'What to expect in the mock exam',
 tips:[['Start with two warm-ups','Try the controls without using exam time. The two warm-up questions are separate from the 52 questions that follow.'],['Flag difficult questions','Use Overview to return to a question before time runs out. Aim to finish a first pass in about 25 minutes so you have time to check your answers.'],['Review your score','Two hidden trial questions are excluded. Review the explanation for each mistake, practise the chapter and try another exam when you can explain the rule yourself.']],
 more:'The practice format follows CBR’s public guidance. These are original exercises with variations. The topic mix, controls and drawings can differ from the official exam. A practice pass cannot guarantee an exam result.',
 refs:[[CBR,'CBR · Timing, scored questions and pass mark'],['https://www.cbr.nl/nl/rijbewijs-halen/auto/theorie-examen-auto/soort-vragen-tijdens-theorie','CBR · Examples of question types']]
 }
]
require('./test-guides.cjs')(bank,pages)
const links=skip=>pages.filter(p=>p!==skip).map(p=>'<a href="/'+p.slug+'/">'+p.short+'</a>').join('')
// Keep the project credit outside the app's replaceable navigation footer.
const credit=source.match(/<div id="project-credit"[^]*?<\/div>/)?.[0]
assert(credit,'Run node build.cjs --site before generating guides')
const official=['https://freedrivingtheory.nl','https://www.freedrivingtheory.nl'].includes(base)
function write(path,data){
 if(path.endsWith('.html')){
  if(official)data=data.replace(credit,'')
  else if(!data.includes(credit))data=data.replace('</body>',()=>credit+'</body>')
 }
 if(!base && path.endsWith('.html'))data=data
  .replace(/<link rel="canonical" href="[^"]*">|<meta property="og:url" content="[^"]*">/g,'')
  .replace('</head>','<meta name="robots" content="noindex"></head>')
 fs.writeFileSync('site/'+path,data)
}
fs.mkdirSync('site',{recursive:true})
write('ads.txt',publisher?'google.com, '+publisher+', DIRECT, f08c47fec0942fa0\n':'# No ads configured for this build.\n')
const css=read('guides.css')
for(const p of pages){
 const url=base+'/'+p.slug+'/'
 const link='/#'+p.go
 const quiz=p.choices.map((a,i)=>'<label><input type="radio" name="choice" value="'+i+'" class="'+(i===p.correct?'right':'miss')+'"><span>'+a+'</span></label>').join('')
 const cta='<a class="start" href="'+link+'">'+p.button+' <span aria-hidden="true">→</span></a>'
 const page=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title} | Free Driving Theory</title><meta name="description" content="${p.description}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${p.title} | Free Driving Theory"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:description" content="${p.description}">
<style>${css}</style></head>
<body><header><nav><a class="logo" href="/"><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#284fd9"/><path d="M5 26 12 6H20L27 26Z" fill="white"/><path d="M16 6V26" stroke="#284fd9" stroke-dasharray="4 4" stroke-width="2.6"/></svg>Free Driving Theory</a><a href="/about-us/">About us</a><a href="/">All practice ↗</a></nav></header>
<main><div class="hero"><section><small>Netherlands &nbsp; / &nbsp; Car licence B</small><h1>${p.title}</h1><p>${p.intro}</p>${cta}<p class="note">Free · No account required</p><p style="font-size:14px;margin-top:14px"><b>Beta</b> · Created by Guido van de Graaf with AI assistance. Questions and pictures may contain mistakes. <a href="/about-us/#contact">Report an error</a></p></section>
<article><figure>${p.visual}<figcaption>${p.caption}</figcaption></figure>
<fieldset><legend>${p.question}</legend><div class="choices">${quiz}</div><div aria-live="polite"><p class="explain"><b class="yes">Correct. </b><b class="no">Try again. </b>${p.why}</p></div></fieldset></article></div>
<section class="study"><h2>${p.heading}</h2><div class="tips">${p.tips.map(([title,line],i)=>'<section><small>0'+(i+1)+'</small><h3>'+title+'</h3><p>'+line+'</p></section>').join('')}</div>
<p class="more">${p.more}</p>${cta} ${p.go==='signs'?'<a class="extra" href="/#guide">Open the sign guide</a>':''}</section>
<aside><h2>Check the sources</h2>${p.refs.map(([href,t])=>'<a rel="noreferrer" href="'+href+'">'+t+' ↗</a>').join('')}</aside>
<footer><nav aria-label="Related practice"><a href="/about-us/">About us</a>${links(p)}</nav><p>Free Driving Theory is independent of CBR. Progress stays in this browser. <a href="/about-us/#contact">Feedback</a></p></footer></main></body></html>`
 fs.mkdirSync('site/'+p.slug,{recursive:true})
 write(p.slug+'/index.html',page)
}
const nav='<nav aria-label="Study guides" style="display:flex;gap:12px 24px;flex-wrap:wrap;margin:26px auto;font-weight:600">'+links()+'</nav>'
const aboutPage=read('src/about.html')
 .replace('{{origin}}',base).replace('{{origin}}',base)
 .replace('{{report}}',repo?'<a class="start" href="https://github.com/'+repo+'/issues/new">Open a public GitHub report</a>':'<p>Share your feedback with the person or school that provided this copy.</p>')
 .replace('{{css}}',()=>css)
 .replace('{{diagram}}',()=>pages[0].visual)
 .replace('{{answer}}',()=>pages[0].why)
 .replace('{{links}}',()=>links())
assert(!aboutPage.includes('{{')&&aboutPage.includes('id="contact"'))
fs.mkdirSync('site/about-us',{recursive:true})
write('about-us/index.html',aboutPage)
const app=source.replace('<a href="/about-us/#contact">Report a mistake',repo?
 '<a href="https://github.com/'+repo+'/issues/new?title=Question%20%23${q.id+1}">Report publicly on GitHub':
 '<a href="/about-us/#contact">Report a mistake').replace('</head>','<link rel="canonical" href="'+base+'/"></head>').replace('</main>',nav+'</main>')
 .replace('// Public website study links',"root.insertAdjacentHTML('beforeend',"+JSON.stringify(nav)+")")
 .replace(/home\(\)\s*<\/script>\s*<\/body>/,`home()
const entryPoints={'#daily':dailyTools,'#mixed':()=>begin(0,10),'#signs':()=>chapterTest(0,'quick'),'#priority':()=>chapterTest(1,'quick'),'#exam':setupExam,'#guide':guide}
const dayRoute=location.hash.match(/^#daily-([0-9]{4}-[0-9]{2}-[0-9]{2})$/)
if(dayRoute){
 const n=Date.parse(dayRoute[1]+'T00:00:00Z')/86400000
 if(Number.isSafeInteger(n)&&n>=20000&&n<50000)entryPoints[location.hash]=()=>dailyBegin(n)
}
if(Object.hasOwn(entryPoints,location.hash)){
 const openEntry=entryPoints[location.hash]
 history.replaceState(null,'',location.pathname+location.search)
 openEntry()
}
</script></body>`)
assert(app.includes('const entryPoints=')&&app.includes('root.insertAdjacentHTML'))
write('index.html',app)
if(base)write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/about-us/',...pages.map(p=>'/'+p.slug+'/')].map(path=>'<url><loc>'+base+path+'</loc></url>').join('\n')+'</urlset>\n')
else fs.rmSync('site/sitemap.xml',{force:true})
write('robots.txt',!base?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
fs.copyFileSync('Caddyfile','site/Caddyfile')
process.chdir('site')
delete require.cache[require.resolve('./headers.cjs')]
require('./headers.cjs')
console.log('Built six pages for '+(base||'private preview'))

