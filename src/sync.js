// The sign-in code stays in the dialog. No credentials in URLs or browser storage.
const progressHex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
async function progressKeys(code){
 const value=code.toLowerCase().replace(/[\s-]/g,'')
 if(!/^[a-f0-9]{32}$/.test(value))throw Error()
 const digest=purpose=>crypto.subtle.digest('SHA-256',new TextEncoder().encode('rijlab:v1:'+purpose+':'+value))
 return {token:progressHex(await digest('login')),key:await crypto.subtle.importKey('raw',await digest('backup'),'AES-GCM',false,['encrypt','decrypt'])}
}
async function progressRequest(keys,action,revision='',body){
 const res=await fetch('/progress',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
  headers:{Authorization:'Bearer '+keys.token,action,revision},body})
 if(!res.ok)throw Error(String(res.status))
 return res
}
async function sealProgress(keys,data){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const raw=JSON.stringify({format:'rijlab-progress-v2',progress:data})
 checkedBackup(raw)
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},keys.key,new TextEncoder().encode(raw))
 return new Blob([iv,bytes])
}
async function openProgress(keys,bytes){
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},keys.key,bytes.slice(12))
 return checkedBackup(new TextDecoder().decode(data))
}
function progressLogin(create=false){
 const code=create?progressHex(crypto.getRandomValues(new Uint8Array(16))).match(/..../g).join('-'):''
 modal('<h2>Study on another device</h2><p>Practise free without signing in. Save one encrypted copy of your scores, answers, saved questions and unfinished sessions for 90 days after each save. No name or email. Save again before switching devices.</p>'+
 (create?'<p>Keep this code in your password manager. Anyone with it can read, replace or delete your copy. We cannot recover it.</p>':'')+
 '<label>Private sign-in code<input id="loginCode" style="display:block;width:100%;font:16px monospace" autocomplete="off" spellcheck="false" '+(create?'readonly value="'+code+'"':'type="password" maxlength="60"')+'></label><p role="status" id="loginStatus"></p>'+
 (create?button('I saved my code. Save progress',"progressAction('create')",'primary')+button('Select code',"$('loginCode').select()",'outline'):
 button('Sign in',"progressAction('read')",'primary')+button('Create a private code','progressLogin(true)','outline'))+
 button('Continue without signing in','dialog.close()','text'))
 dialog.addEventListener('close',()=>{if($('loginCode'))$('loginCode').value='';if($('copyActions'))$('copyActions').replaceChildren()},{once:true})
}
async function progressAction(action,keys,rev){
 const status=$('loginStatus')
 if(!status||status.dataset.busy)return
 status.dataset.busy='1'
 status.textContent='Working…'
 const active=()=>dialog.open&&$('loginStatus')===status
 try{
  keys=keys||await progressKeys($('loginCode').value)
  if(action==='read'){
   const response=await progressRequest(keys,'read')
   const copy=await openProgress(keys,await response.arrayBuffer())
   if(!active())return
   rev=response.headers.get('revision')
   modal('<h2>Choose which progress to keep</h2><p>Online copy · '+Object.keys(copy.seen).length+' questions practised</p><p>This browser · '+Object.keys(db.seen).length+' questions practised</p><p>Copies are separate. Restoring replaces this browser’s progress. Saving replaces the online copy. Signing out leaves local progress here.</p>'+button('Download local backup','exportProgress()','text')+'<p role="status" id="loginStatus"></p><div id="copyActions"></div>'+button('Sign out','dialog.close()','text'))
   function add(label,fn){
    const b=document.createElement('button')
    b.className='outline'
    b.textContent=label
    b.onclick=()=>{if(!$('loginStatus').dataset.busy&&confirm(label+'? This cannot be undone.'))fn()}
    $('copyActions').append(b)
   }
   add('Replace local progress with online copy',()=>{pendingBackup=copy;restoreNow()})
   add('Replace online copy with local progress',()=>progressAction('save',keys,rev))
   add('Delete online copy',()=>progressAction('delete',keys,rev))
   return
  }
  const body=action==='delete'?undefined:await sealProgress(keys,db)
  if(!active())return
  await progressRequest(keys,action==='create'?'save':action,rev||'new',body)
  if(active())modal('<h2>'+(action==='delete'?'Online copy deleted':'Progress saved online')+'</h2><p>You are signed out. Local progress stays in this browser. Use Storage &amp; reset to erase it on a shared device.</p>'+button('Done','dialog.close()','primary'))
 }catch(e){
  if(active())status.textContent=e.message==='409'?'Online progress changed. Sign in again.':e.message==='404'?'No copy found. Check the code or the 90-day expiry.':'Could not complete this action. Check the code and connection, then try again.'
 }finally{delete status.dataset.busy}
}
