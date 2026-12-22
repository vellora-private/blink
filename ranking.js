(()=>{
let scores=[],owner='',pending=false,last=0,issue='',request=0,dirty=false
const visible=()=>['overview','leaderboard'].includes(state.page)
function mine(){
 if(uid)return owner===uid?scores.find(s=>s.mine):null
 const k='blink.paper.v1.guest.dex',b=safeParse(k,null),mark=safeParse(k+'.mark',null)
 const held=Object.keys(b?.pos||{}).length
 return {total:held?(mark?.value??b.curve.at(-1)):(b?.cash??10000),held,when:'Guest · This browser'}
}
standings=()=>{
 const list=PROFILES.slice()
 if(uid&&owner===uid)for(const s of scores)if(s.active)list.push({...s,followed:subscribed(s.owner)})
 return list.sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name)).map((p,i)=>({...p,rank:i+1}))
}
async function load(){
 if(!uid||!visible())return
 if(owner!==uid){owner=uid;scores=[];last=0;issue='';pending=false}
 if(pending||Date.now()-last<15000)return
 const ticket=++request,user=uid
 pending=true;last=Date.now()
 const {data,error}=await db.rpc('blink_sim_board')
 if(ticket!==request||uid!==user)return
 pending=false
 issue=error?'Leaderboard sync unavailable. Check blink-sync.sql and your connection.':''
 if(!error)scores=data.map(s=>({...s,paper:true,mine:s.owner===user,holdings:[],when:'As of '+new Date(s.at).toLocaleString()}))
 if(visible()){
  if(document.activeElement?.id==='traderSearch'){dirty=true;return}
  render()
 }
}
function decorate(){
 if(!visible())return
 const main=$('#main'),p=myPaper(),a=mine()
 if(state.page==='overview'&&!$('#paperHome')){
  const el=document.createElement('section')
  el.id='paperHome'
  const delta=a?a.total-10000:0
  el.innerHTML=`<div><small>Memecoins · ${tradeTag} equity</small><b>${masked?'••••':money(a?.total??null)}</b><small>${a&&!masked?(delta>=0?'+':'')+money(delta)+' P&L · '+a.held+' open · ':''}Virtual funds · ${esc(issue||a?.when||(pending?'Syncing…':'Open Trade to start'))}</small></div><div><a href="#leaderboard">${p?'Rank #'+p.rank:'Leaderboard'} ↗</a><a class="papergo" href="#trade" data-dex>Trade</a></div>`
  const link=main.querySelector('.ptlink')
  if(link)link.replaceWith(el);else main.prepend(el)
 }
 if(state.page==='leaderboard'&&!$('#paperShare')){
  const el=document.createElement('div');el.id='paperShare'
  el.textContent=!uid?'Sign in to see member rankings. Guest trades stay on this device.':issue||(p?'Virtual equity updates automatically. Times show the last server valuation.':'Your first filled trade adds you to the rankings. Missing prices pause your rank.')
  for(const node of main.querySelectorAll('.ranknote,.panel-head p'))if(node.textContent.includes('self-reported'))node.textContent='Imported snapshots and synced virtual equity'
  const anchor=main.querySelector('.ranknote,.stats-grid')
  if(anchor)anchor.after(el);else main.prepend(el)
 }
 load()
}
document.addEventListener('focusout',e=>{if(dirty&&e.target.id==='traderSearch'){dirty=false;setTimeout(()=>{if(visible())render()},150)}})
new MutationObserver(decorate).observe($('#main'),{childList:true})
window.addEventListener('blink-score',()=>{last=0;load()})
setInterval(()=>{if(!document.hidden)load()},3000)
if(visible())render()
decorate()
})()
