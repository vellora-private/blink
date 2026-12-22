(()=>{
let scores=[],owner='',pending=false,last=0,issue='',request=0
const local=()=>{
 const k='blink.paper.v1.'+(uid||'guest')+'.dex'
 const b=safeParse(k,null),mark=safeParse(k+'.mark',null)
 const held=Object.keys(b?.pos||{})
 const fresh=mark&&mark.count===b?.history.length&&mark.time===b?.history[0]?.time
 const total=held.length?(fresh?mark.value:b.curve.at(-1)):(b?.cash??10000)
 return {name:me?.username||'My account',paper:true,mine:true,total:Math.round(total*100)/100,holdings:[],held,when:held.length?(fresh?'As of '+new Date(mark.at).toLocaleString():'Last fill'):'Cash only'}
}
standings=()=>{
 const list=[...PROFILES,local()]
 if(owner===uid)for(const s of scores){
  if(s.owner===uid||!s.blink_profiles?.username)continue
  list.push({name:s.blink_profiles.username,total:Number(s.equity),paper:true,holdings:[],followed:subscribed(s.owner),when:new Date(s.updated_at).toLocaleString()})
 }
 return list.sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name)).map((p,i)=>({...p,rank:i+1}))
}
const visible=()=>['overview','leaderboard'].includes(state.page)
async function fetchScores(force=false){
 if(!uid||!visible())return
 if(owner!==uid){owner=uid;scores=[];pending=false;last=0;issue=''}
 if(pending||(!force&&Date.now()-last<60000))return
 const ticket=++request,user=uid
 pending=true;last=Date.now()
 const r=await table('paper_scores').select('owner,equity,updated_at,blink_profiles(username)').order('equity',{ascending:false}).limit(1000)
 if(ticket!==request||user!==uid)return
 pending=false
 issue=r.error?'Community scores unavailable. Showing local '+tradeTag+' equity.':''
 scores=r.data||[]
 if(visible()&&document.activeElement?.id!=='traderSearch')render()
}
function decorate(){
 if(!visible())return
 const p=myPaper(),main=$('#main')
 if(state.page==='overview'&&!$('#paperHome')){
  const el=document.createElement('section')
  el.id='paperHome'
  const delta=p.total-10000
  el.innerHTML=`<div><small>Memecoins · ${tradeTag} equity</small><b>${masked?'••••':money(p.total)}</b><small>${masked?'':(delta>=0?'+':'')+money(delta)+' P&L · '}${p.held.length} open · Virtual funds · ${esc(p.when)}</small></div><div><a href="#leaderboard">Rank #${p.rank} ↗</a><a class="papergo" href="#trade" data-dex>Trade</a></div>`
  const link=main.querySelector('.ptlink')
  if(link)link.replaceWith(el);else main.prepend(el)
 }
 if(state.page==='leaderboard'&&!$('#paperShare')){
  const el=document.createElement('div')
  el.id='paperShare'
  const shared=owner===uid&&scores.some(s=>s.owner===uid)
  el.innerHTML=uid&&me?`<span>${issue|| (shared?'Members see your last shared '+tradeTag+' equity.':'Only you see your '+tradeTag+' equity until you share it.')}</span><button data-score="share">${shared?'Update':'Share'} score</button>${shared?'<button data-score="remove">Unshare</button>':''}`:'<span>Personal '+tradeTag+' rank on this browser · Sign in to share a score.</span>'
  const anchor=main.querySelector('.ranknote,.stats-grid')
  if(anchor)anchor.after(el);else main.prepend(el)
 }
 fetchScores()
}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-score]')
 if(!btn||!me||!uid)return
 const remove=btn.dataset.score==='remove',user=uid,p=local()
 if(!remove&&!confirm('Share your username and '+money(p.total)+' '+tradeBadge+' equity snapshot (virtual funds) with signed-in members until you update or remove it?'))return
 btn.disabled=true
 const t=table('paper_scores')
 const r=await (remove?t.delete().eq('owner',user):t.upsert({owner:user,equity:p.total}))
 if(uid!==user)return
 btn.disabled=false
 if(r.error){toast(['PGRST205','42P01'].includes(r.error.code)?'Run paper-ranking.sql in Supabase first.':'Score could not be saved.');return}
 toast(remove?'Score removed':tradeBadge+' score shared')
 pending=false;last=0;fetchScores(true)
})
new MutationObserver(decorate).observe($('#main'),{childList:true})
window.addEventListener('storage',e=>{if(visible()&&e.key?.startsWith('blink.paper.v1.'))render()})
if(visible())render()
decorate()
})()
