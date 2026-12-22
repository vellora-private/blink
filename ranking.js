(()=>{
'use strict'
const cfg=window.BLINK_TRADING
let scores=[],owner='',pending=false,last=0,issue='',request=0,following=false,query='',revision=0
const visible=()=>['overview','leaderboard','portfolio'].includes(state.page)
const mine=()=>uid&&owner===uid?scores.find(s=>s.mine):null
const account=id=>uid&&owner===uid?scores.find(s=>s.owner===id):null
standings=()=>!uid||owner!==uid?[]:scores.filter(s=>s.active).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name)).map((p,i)=>({...p,rank:i+1}))
const style=document.createElement('style')
style.textContent=`
.brwrap{max-width:980px;padding:18px 12px 105px;margin:auto;color:#fafafa;font:15px DM}
.brwrap h1{font-size:clamp(25px,4vw,36px);letter-spacing:-1px;margin:8px 0}
.brwrap small,.brbox small,.brrow small,.brhint{color:#aaaabd;font:13px DM;display:block;line-height:1.5}
.brwrap .brlabel,.brbox .brlabel{color:#abb6ff;font:600 13px DM}
.brbox,.brrow,.brtools,.brstat,.brcoin,.brtop{box-sizing:border-box}
.brbox{padding:18px;background:#141421;border:1px solid #292939;border-radius:18px;margin:14px 0;color:#fff;text-align:left;overflow-wrap:anywhere}
.brbox h3{margin:6px 0 12px;font:700 20px DM}
.brtop,.brcoin,.brtools,.brrow,.brsummary{display:flex;align-items:center;gap:12px;justify-content:space-between}
.brsummary{margin:20px 0;background:linear-gradient(112deg,#272956,#161829);padding:20px;border-radius:19px;flex-wrap:wrap}
.brsummary b{font:700 clamp(17px,3vw,25px) DM}
.brwrap a,.brbox a,.brbox button,.brtools button,.brtop a{background:#3849c9;padding:9px 14px;border-radius:11px;color:white;font:600 14px DM;white-space:nowrap}
.brtools{margin:16px 0;gap:6px}
.brtools input{min-width:0;flex:1;background:#10111d;border:1px solid #303040;border-radius:12px;padding:11px;color:white;font:16px DM}
.brtools button[aria-pressed=false],.brbox button{background:#28293c}
.brrow{border-bottom:1px solid #262636;color:white;text-align:left;width:100%;padding:15px 5px;background:transparent;font:600 15px DM;cursor:pointer}
.brrow:hover{background:#1a1c2b}.brrow>span:first-child{width:32px;color:#a1a1bc}
.brrow .avatar{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:none}
.brrow .brname{min-width:0;flex:1;overflow-wrap:anywhere}
.brrow strong{white-space:nowrap;text-align:right}
.brrow.brme{background:#1d2040;border-radius:12px}
.brcoin{border-top:1px solid #272739;padding:12px 0;flex-wrap:wrap}
.brcoin strong{color:#fff;font-size:15px}.brcoin>span:last-child{text-align:right}
.brcoin a{display:inline-block;background:transparent;padding:0;color:#acbaff;font-size:12px}
.brholder{padding:0 18px 10px}.brbox .brtoggle{margin:10px 0;white-space:normal}
@media(max-width:550px){.brrow{gap:6px;font-size:14px}.brrow .avatar{width:28px;height:28px}.brrow small,.brwrap small{font-size:11px}.brrow>span:first-child{width:23px}.brtools button{padding:10px 8px;font-size:12px}.brsummary{padding:14px;gap:10px}.brbox{padding:14px}.brrow strong{max-width:38%;white-space:normal;overflow-wrap:anywhere}}
`
document.head.append(style)
const fmt=n=>Number(n).toLocaleString('en-US',{maximumSignificantDigits:8})
const coinText=p=>!p.coins?'Coins private':p.coins.length?p.coins.slice(0,3).map(c=>esc(c.sym)).join(' · ')+(p.coins.length>3?' +'+(p.coins.length-3):''):'Cash only'
const note=()=>!uid?'Sign in to see ranked traders.':issue||(pending&&!scores.length?'Syncing rankings…':'Complete a trade while signed in to join. Rankings pause if prices are missing.')
function entries(list){
 return list.map(p=>`<button type="button" class="brrow paperentry ${p.mine?'brme':''}" data-ranked="${esc(p.owner)}"><span>#${p.rank}</span>${photo(byId(p.owner)||{username:p.name})}<span class="brname">@${esc(p.name)}${p.mine?' · You':''}<small>${coinText(p)}</small></span><strong>${money(p.total)}<small style="color:${p.total>=10000?'#55dfb0':'#ff7996'}">${p.total>=10000?'+':''}${((p.total-10000)/100).toFixed(2)}%</small></strong></button>`).join('')
}
function results(){
 const list=standings(),q=query.trim().toLowerCase().replace(/^@/,'')
 const rows=list.filter(p=>(!following||subscribed(p.owner))&&(!q||p.name.toLowerCase().includes(q)||p.coins?.some(c=>c.sym.toLowerCase().includes(q)||c.mint.toLowerCase()===q)))
 return entries(rows)||'<div class="brhint">'+esc(list.length?'No matching traders.':note())+'</div>'
}
function board(){
 const p=myPaper()
 return `<section class="brwrap"><span class="brlabel">${tradeTitle} · ${esc(cfg.funds)}</span><h1>${esc(cfg.board)}</h1><small>Ranked by synced equity. No real money moves.</small>
 <div class="brsummary"><span><small>Your rank</small><b>${p?'#'+p.rank:'—'}</b></span><span><small>${tradeTag} equity</small><b>${money(p?.total??null)}</b></span><span><small>Traders</small><b>${standings().length}</b></span>${uid?'<a href="#trade" data-dex>Trade ↗</a>':'<button class="primary" onclick="accountBox()">Sign in</button>'}</div>
 <div class="brtools"><input type="search" id="brfind" aria-label="Search traders or shared coins" placeholder="Trader or coin" value="${esc(query)}"><button data-brfilter="all" aria-pressed="${!following}">All</button><button data-brfilter="following" aria-pressed="${following}">Following</button></div>
 <div id="brresults">${results()}</div>${standings().length?'<small>'+esc(note())+'</small>':''}</section>`
}
pages.leaderboard=mobilePages.leaderboard=board
function positions(p,isMine){
 const coins=p?.coins
 return `<section class="brbox"><span class="brlabel">${tradeTitle} · ${esc(cfg.funds)}</span><h3>${esc(cfg.holdings)}${coins?' ('+coins.length+')':''}</h3>
 ${!p?'<small>'+esc(issue||'No synced positions yet.')+'</small>':!coins?'<small>Coin names are private.</small>':!coins.length?'<small>No open positions.</small>':coins.map(c=>`<div class="brcoin"><span><strong>${esc(c.sym)}</strong><small><a target="_blank" rel="noopener noreferrer" href="https://dexscreener.com/solana/${encodeURIComponent(c.mint)}" title="${esc(c.mint)}">${esc(c.mint.slice(0,5))}…${esc(c.mint.slice(-5))} ↗</a></small></span>${isMine?'<span><strong>'+fmt(c.qty)+'</strong><small>Avg. cost $'+fmt(c.cost/c.qty)+'</small></span>':''}</div>`).join('')}
 ${isMine&&coins?`<button class="brtoggle" data-brshare="${!p.sharing}">${p.sharing?'Hide coins from members':'Share coin names with members'}</button><small>${p.sharing?'Members can see open coin names and mint addresses.':'Only you can see your open coins.'} Quantities, cost and order history stay private.</small>`:''}
 ${isMine&&!coins?'<br><a href="#trade" data-dex>Open Trade ↗</a>':''}</section>`
}
function decorate(){
 if(!visible())return
 const main=$('#main'),p=myPaper(),a=mine()
 if(state.page==='portfolio'&&uid&&me){
  const actions=main.querySelector('.person + .buttons')
  if(actions&&!main.querySelector('#brmine'))actions.insertAdjacentHTML('afterend','<div id="brmine">'+positions(a,true)+'</div>')
  const old=main.querySelector('.snapshot p')
  if(old)old.textContent='Imported portfolio · Excluded from rankings'
 }
 if(state.page==='overview'&&!$('#paperHome')){
  const el=document.createElement('section');el.id='paperHome'
  const guest=!uid?safeParse('blink.paper.v1.guest.dex',null):null,mark=!uid?safeParse('blink.paper.v1.guest.dex.mark',null):null
  const value=uid?a?.total:(mark?.value??guest?.curve?.at(-1)??10000)
  el.innerHTML=`<div><small>Memecoins · ${tradeTag} equity</small><b>${masked?'••••':money(value??null)}</b><small>${esc(cfg.funds)} · ${!uid?'Guest · Unranked':a?(a.held+' open · '+esc(a.when)):esc(issue||'Open Trade to start')}</small></div><div><a href="#leaderboard">${p?'Rank #'+p.rank:'Leaderboard'} ↗</a><a class="papergo" href="#trade" data-dex>Trade</a></div>`
  const link=main.querySelector('.ptlink')
  if(link)link.replaceWith(el);else main.prepend(el)
  const rail=main.querySelector('.rail')
  if(rail){rail.previousElementSibling?.remove();rail.remove()}
  const side=main.querySelector('.sideboard')
  if(side)side.innerHTML='<div class="brbox"><div class="brtop"><b>'+esc(cfg.board)+'</b><a href="#leaderboard">View all ↗</a></div><small>'+esc(note())+'</small></div>'
  const top=entries(standings().slice(0,5))
  if(uid&&!side)el.insertAdjacentHTML('afterend','<div class="brbox"><div class="brtop"><b>'+esc(cfg.board)+'</b><a href="#leaderboard">View all ↗</a></div>'+(top||'<small>'+esc(note())+'</small>')+'</div>')
  const oldRank=main.querySelector('.eyebrow a[href="#leaderboard"]')
  if(oldRank)oldRank.textContent='Leaderboard'
 }
 load()
}
async function load(){
 if(!uid||!visible())return
 if(owner!==uid){owner=uid;scores=[];last=0;issue='';pending=false}
 if(pending||Date.now()-last<15000)return
 const ticket=++request,user=uid,version=revision
 pending=true;last=Date.now()
 try{
  const {data,error}=await db.rpc('blink_sim_board')
  if(ticket!==request||uid!==user)return
  if(error||!Array.isArray(data))throw Error()
  issue=''
  scores=data.map(s=>({...s,paper:true,mine:s.owner===user,holdings:[],when:'As of '+new Date(s.at).toLocaleTimeString()}))
 }catch{if(ticket===request){scores=[];issue='Could not sync rankings. Check the connection and blink-sync.sql.'}}
 finally{
  if(ticket===request){
   pending=false
   if(version!==revision){last=0;load();return}
   if(visible()&&uid===user){
    if(document.activeElement?.id==='brfind')$('#brresults').innerHTML=results()
    else if(state.page==='portfolio'&&$('#brmine'))$('#brmine').innerHTML=positions(mine(),true)
    else if(!mainEditing())render()
   }
  }
 }
}
function mainEditing(){return document.activeElement?.matches('#main input,#main textarea')}
document.addEventListener('input',e=>{if(e.target.id==='brfind'){query=e.target.value;$('#brresults').innerHTML=results()}})
function reload(){revision++;last=0;load()}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-ranked],[data-brfilter],[data-brshare]')
 if(!btn)return
 const d=btn.dataset
 if(d.brfilter){following=d.brfilter==='following';render();return}
 if(d.ranked){
  const a=standings().find(p=>p.owner===d.ranked)
  if(!a)return
  if(a.mine){location.hash='portfolio';return}
  const u=byId(a.owner)
  dialog('@'+a.name,'#'+a.rank+' · '+money(a.total)+' · '+cfg.funds,'<div class="brholder"><p>'+esc(u?.bio||'')+'</p><small>'+esc(a.when)+'</small>'+positions(a,false)+'</div>')
  return
 }
 btn.disabled=true
 const {error}=await db.rpc('blink_coin_visibility',{visible:d.brshare==='true'})
 if(error){btn.disabled=false;toast('Unable to change visibility. Check blink-sync.sql.');return}
 reload()
})
window.addEventListener('blink-score',reload)
window.addEventListener('hashchange',()=>{if(visible()){last=0;load()}})
new MutationObserver(decorate).observe($('#main'),{childList:true})
setInterval(()=>{if(!document.hidden)load()},3000)
if(visible())render()
decorate()
})()
