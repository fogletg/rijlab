// Flags changes that need review. This is not legal clearance.
const assert=require('node:assert/strict')
const hosts=new Set(['wetten.overheid.nl','www.government.nl','www.rijksoverheid.nl','www.rijkswaterstaat.nl','www.rdw.nl','www.politie.nl','www.milieucentraal.nl','www.anwb.nl','www.alcoholinfo.nl','openwet.nl'])
module.exports=function checkSources(items,html){
 assert(items.length>0)
 for(const q of items){
  const u=new URL(q.source)
  assert(u.protocol==='https:'&&hosts.has(u.hostname)&&!u.username&&!u.password,'Review reference for exercise '+q.id)
 }
 assert.doesNotMatch(html,/theorie-rijbewijs\.nl|data:(?:image\/(?:png|webp|jpeg|gif)|video|audio)|<\s*(?:img|video|audio|iframe|object|embed|image)\b|@import\b|url\(\s*['"]?(?:https?:|\/\/)|<script[^>]+\bsrc\s*=/i,'Review external or embedded content before bundling')
 console.log('Checked '+items.length+' references across '+new Set(items.map(q=>new URL(q.source).hostname)).size+' hosts and scanned the app bundle.')
}
