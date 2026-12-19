const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const source=fs.readFileSync('src/startmetric.js','utf8')
function sample({ms,click,hide,origin='https://freedrivingtheory.nl',hash='',optOut=false,compact=true,hidden=false}){
 const requests=[],events={}
 let changed,now=0,timeout
 const dom={addEventListener:(k,fn)=>events[k]=fn,removeEventListener:k=>delete events[k]}
 const c={location:{origin,hash},navigator:{globalPrivacyControl:optOut},document:{...dom,hidden,querySelector:()=>true},
 window:{...dom,requestAnimationFrame:fn=>fn()},matchMedia:()=>({matches:compact}),
 MutationObserver:class {constructor(cb){changed=cb} observe(){} disconnect(){}},
 setTimeout:fn=>timeout=fn,clearTimeout(){},performance:{now:()=>now},
 fetch:(url,opts)=>{requests.push([url,opts]);return Promise.resolve()}}
 vm.runInNewContext(source+'\nwatchStart(sendStart)',c)
 if(click)events.click?.({target:{closest:()=>({textContent:click,getAttribute:()=>'',closest:k=>k===(click==='More'?'#morePractice':'.nextLesson')})}})
 now=ms
 if(hide)events.pagehide?.()
 if(ms<=30000)changed?.()
 timeout?.()
 events.pagehide?.()
 if(!requests.length)return null
 assert.equal(requests.length,1)
 const [url,o]=requests[0]
 assert(url.endsWith('/functions/v1/rijlab-start'))
 assert.equal(o.credentials,'omit')
 assert.equal(o.referrerPolicy,'no-referrer')
 return JSON.parse(o.body)
}
assert.deepEqual(sample({ms:5000,click:'Start first lesson'}),['compact','first_lesson','within_5s'])
assert.deepEqual(sample({ms:5001,click:'Resume lesson',compact:false}),['wide','continue','within_30s'])
assert.deepEqual(sample({ms:30001,click:'More'}),['compact','options','no_start'])
assert.deepEqual(sample({ms:200,hide:true}),['compact','none','left_early'])
for(const settings of [{origin:'file:'},{origin:'https://example.com'},{hash:'#exam'},{optOut:true},{hidden:true}]){
 assert.equal(sample({ms:100,...settings}),null)
}
console.log('Passed first action, 5-second threshold, exits, timeout, privacy and host exclusions')
