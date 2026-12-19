// One history entry per set. Previous/Next update the current entry.
// The saved run owns answers and deadlines, never a browser history snapshot.
const browserNav=typeof history!=='undefined'&&typeof history.pushState==='function'
let restoringPage=false, afterBack=null
const siteTitle=typeof document==='undefined'?'':document.title
function rememberPage(){
 const state=history.state
 if(!state?.page)return
 const search=$('lessonSearch')||$('search')
 const units=Array.from(root.querySelectorAll('details.unit[open]'),el=>el.id)
 history.replaceState({...state,y:window.scrollY,testsOpen:$('chapterTests')?.open,query:search?.value,units,all:$('bookToggle')?.getAttribute('aria-pressed')==='true'},'')
}
function visit(page,path,title,data={},replace=false){
 if(!browserNav)return
 document.title=title?title+' | Free Driving Theory':siteTitle
 if(restoringPage)return
 const state={page,path,...data}
 const url=location.pathname+location.search+(path?'#'+path:'')
 if(!history.state?.page||replace||history.state.path===path)history.replaceState(state,'',url)
 else{
  rememberPage()
  history.pushState(state,'',url)
 }
}
function visitSet(){
 if(!browserNav)return
 const slot=runSlot(s),position=activeIds().indexOf(current().id)+1
 const page=reviewing?'review':'practice'
 const path=page+'/'+slot+'/'+position
 const replace=history.state?.page===page||['examSetup','dailySetup'].includes(history.state?.page)
 visit(page,path,'Question '+position+' · '+s.title,{slot,at:reviewing?last.at:null,index:s.i,id:current().id,round:activeMastery()?.round},replace)
}
function backOne(action){
 if(afterBack)return
 afterBack=action
 history.back()
}
function fromPanel(){
 return browserNav&&history.state?.page==='panel'
}
function closePanel(){
 if(fromPanel())backOne()
 else if(reviewing&&!root.querySelector?.('.quiz'))result()
 else render()
}
function panel(kind,html,n){
 const parent=fromPanel()?history.state.parent:browserNav&&history.state
 const label=parent?.page==='results'?'Back to results':'Back to question'
 visit('panel',parent?.path+'/'+kind,kind==='overview'?'Question overview':'Study',{parent,kind,n},fromPanel())
 dialog.close()
 const back=button(label,'closePanel()','text','back')
 root.innerHTML='<article class="studyPage">'+back+html+'</article>'
 window.scrollTo(0,0)
 const heading=root.querySelector?.('h1,h2')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function showSetup(page,path,title,html){
 nav('home',{page,path,title})
 root.innerHTML='<section class="studyPage setup">'+button('Back','history.back()','text','back')+html+'</section>'
}
function restorePage(state){
 restoringPage=true
 let fallback=false
 try{
  const route=state?.parent||state||{}
  const {page,slot,at,index}=route
  const ch=route.routeVersion===2?route.chapter:previousChapter(route.chapter,route.unit)
  if(page==='chapter'&&courseByChapter[ch]){
   chapter(ch,route.unit)
   if(route.testsOpen!=null)$('chapterTests').open=route.testsOpen
   if(route.all)flipBook($('bookToggle'))
   if(route.units)for(const el of root.querySelectorAll('details.unit'))el.open=route.units.includes(el.id)
  }else if(page==='guided'&&courseUnits[route.unit])guidedLesson(route.unit)
  else if(page==='topicsView')topicsView()
  else if(page==='guide')guide()
  else if(page==='plan')learningPlan()
  else if(page==='progress')progress()
  else if(page==='examSetup'&&!db.runs.exam)setupExam()
  else if(page==='dailySetup')dailyTools()
  else if(page==='practice'&&db.runs[slot]){
   s=db.runs[slot];reviewing=false
   if(s.warm)minutes=s.minutes
   if(s.exam&&s.end<=Date.now()){
    restoringPage=false
    return finish(true)
   }
   render()
  }else if((page==='results'||page==='review')&&last?.at===at&&db.history.some(h=>h.at===at)){
   if(page==='results')result()
   else{s=last.run;reviewing=true;s.i=index;render()}
  }else if(page==='home')home()
  else fallback=true
  if(!fallback&&state.page==='panel'&&page==='practice'&&(route.id!==current().id||route.round!==activeMastery()?.round)){
   // A previous overview or explanation may still be in the Forward list.
   // Rebuild only the current overview. Never reveal a rule for a new question.
   overview()
  }else if(!fallback&&state.page==='panel'){
   if(state.kind==='overview')overview()
   if(state.kind==='rule')focusRule(current().id)
   if(state.kind==='summary')studyInPlace(names.indexOf(current().chapter))
   if(state.kind==='lesson')reviewLesson(state.n)
   if(state.kind==='round')roundComplete()
  }
  if(state?.query){
   if($('lessonSearch')){$('lessonSearch').value=state.query;lookupUnits()}
   if($('search')){$('search').value=state.query;showSigns(state.query)}
  }
  if(state?.y!=null&&(!s||index===s.i))window.scrollTo(0,state.y)
 }finally{restoringPage=false}
 if(fallback){
  history.replaceState(null,'')
  if(['results','review'].includes(state?.parent?.page||state?.page))progress()
  else home()
 }else if(state.page==='practice'&&s.i!==state.index)visitSet()
}
function startNavigation(){
 if(!browserNav)return home()
 history.scrollRestoration='manual'
 window.addEventListener('popstate',event=>{
  const action=afterBack
  afterBack=null
  if(action)action()
  else if(event.state?.page)restorePage(event.state)
  else openEntryPage()
 })
 if(history.state?.page)return restorePage(history.state)
 openEntryPage()
}
function openEntryPage(){
 const entryHash=location.hash
 home()
 if(entryHash==='#chapters')return topicsView()
 const chapterLink=entryHash.match(/^#chapters\/([1-8])(?:\/(tests|lesson\/(\d+)))?$/)
 if(chapterLink){
  const n=Number(chapterLink[3])-1
  return chapter(Number(chapterLink[1])-1,chapterLink[2]==='tests'?-2:courseUnits[n]?n:undefined)
 }
 const lessonLink=entryHash.match(/^#learn\/(\d+)$/)
 if(lessonLink&&courseUnits[Number(lessonLink[1])-1])return guidedLesson(Number(lessonLink[1])-1)
 if(entryHash==='#plan')return learningPlan()
 // Public website entry points
}
