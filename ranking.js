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
#closedFormBox{max-width:710px;margin:12px auto;padding:0 12px}
#closedFormBox form input:not([type=radio]){display:block;width:100%;min-width:0;padding:13px;margin:8px 0 16px;border-radius:12px;background:#0b0b15;border:1px solid #383b52;color:white;font:16px DM;box-sizing:border-box}
#closedFormBox fieldset{border:0;margin:0;padding:0 0 6px;display:flex;gap:18px}
#closedFormBox legend{margin-bottom:10px}
#closedFormBox input[type=radio]{accent-color:#7d88ff;width:17px;height:17px;vertical-align:middle}
#closedFormBox button[type=submit]{background:#5064ea;margin:14px 0;padding:12px}
#closedFormBox [role=status]{color:#c7ceff}
.brnotes{margin-top:12px;font-size:14px;overflow-wrap:anywhere}
.brnotes .brcoin span{min-width:0}
.brnotes .brcoin button{font-size:12px}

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
const coinText=p=>p.closedCoin?'$'+esc(p.closedCoin)+' · Closed':!p.coins?'Coins private':p.coins.length?p.coins.slice(0,3).map(c=>esc(c.sym)).join(' · ')+(p.coins.length>3?' +'+(p.coins.length-3):''):'Cash only'
const note=()=>!uid?'Sign in to see ranked traders.':issue||(pending&&!scores.length?'Syncing rankings…':'Trade or log a closed position to join. Rankings pause if prices are missing.')
function entries(list){
 return list.map(p=>`<button type="button" class="brrow paperentry ${p.mine?'brme':''}" data-ranked="${esc(p.owner)}"><span>#${p.rank}</span>${photo(byId(p.owner)||{username:p.name})}<span class="brname">@${esc(p.name)}${p.mine?' · You':''}<small>${coinText(p)}</small></span><strong>${money(p.total)}<small style="color:${p.total>=1000?'#55dfb0':'#ff7996'}">${p.total>=1000?'+':''}${((p.total-1000)/10).toFixed(2)}%</small></strong></button>`).join('')
}
function results(){
 const list=standings(),q=query.trim().toLowerCase().replace(/^@/,'')
 const rows=list.filter(p=>(!following||subscribed(p.owner))&&(!q||p.name.toLowerCase().includes(q)||p.closedCoin?.toLowerCase().includes(q.replace(/^\$/,''))||p.coins?.some(c=>c.sym.toLowerCase().includes(q)||c.mint.toLowerCase()===q)))
 return entries(rows)||'<div class="brhint">'+esc(list.length?'No matching traders.':note())+'</div>'
}
function board(){
 const p=myPaper()
 return `<section class="brwrap"><span class="brlabel">${tradeTitle} · ${esc(cfg.funds)}</span><h1>${esc(cfg.board)}</h1><small>Rank includes trading equity and self-reported closed P&amp;L.</small>
 <div class="brsummary"><span><small>Your rank</small><b>${p?'#'+p.rank:'—'}</b></span><span><small>Ranked total</small><b>${money(p?.total??null)}</b></span><span><small>Traders</small><b>${standings().length}</b></span>${uid?'<a href="#trade" data-dex>Trade ↗</a>':'<button class="primary" onclick="accountBox()">Sign in</button>'}</div>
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
function readClosed(coin,amount,loss){
 const label=coin.trim().replace(/^\$+\s*/,'').trim()
 if(!label||Array.from(label).length>50||/[\x00-\x1f\x7f]/.test(label))throw Error('Enter a coin name or ticker up to 50 characters.')
 const text=amount.trim().replace(/^\$\s*/,'')
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(text))throw Error('Enter the amount without a sign, for example 2,345.34.')
 const n=Number(text.replace(/,/g,''))
 if(n>9999999999999.99)throw Error('Amount is too large.')
 return {p_coin:label,p_pnl:loss?-n:n}
}
function closedList(user){
 return '<section class="brbox" data-closed-owner="'+esc(user)+'"><h3>Closed positions</h3><small>Included in the leaderboard total</small><div class="brnotes">Loading…</div></section>'
}
function showClosed(user,rows){
 document.querySelectorAll('[data-closed-owner]').forEach(el=>{
  if(el.dataset.closedOwner!==user)return
  const body=el.querySelector('.brnotes')
  body.innerHTML=rows.length?rows.map(r=>`<div class="brcoin"><span><strong>$${esc(r.coin)}</strong><small>Added ${new Date(r.added).toLocaleDateString()}</small></span><span><strong style="color:${r.pnl<0?'#ff809a':'#60e6b1'}">${r.pnl>0?'+':''}${money(r.pnl)}</strong><small>Self-reported P&amp;L</small></span>${user===uid?'<button type="button" data-erase-note="'+esc(r.id)+'">Remove</button>':''}</div>`).join(''):'<small>No closed positions logged yet.</small>'
 })
}
let noteSeq=0
async function updateNotes(user,params={}){
 const seq=++noteSeq
 const r=await db.rpc('blink_closed',{p_user:user,...params})
 if(r.error||!Array.isArray(r.data))throw Error('Could not sync closed positions. Check your connection and the new SQL update.')
 if(seq===noteSeq)showClosed(user,r.data)
 if(params.p_action)reload()
}
function mountNotes(target,user){
 if(!target||!user||target.querySelector('[data-closed-owner]'))return
 target.insertAdjacentHTML('beforeend',closedList(user))
 const body=target.querySelector('.brnotes')
 updateNotes(user).catch(e=>{body.textContent=e.message})
}
function closedSettings(){
 if(state.page!=='settings'||$('#closedFormBox'))return
 const host=document.createElement('div'),user=uid
 host.id='closedFormBox'
 $('#main').prepend(host)
 if(!uid||!me){
  host.innerHTML='<section class="brbox"><h3>Add closed position</h3>'+(uid?'Finish setting up your profile.':'<button onclick="accountBox()">Sign in</button>')+'</section>'
  return
 }
 host.innerHTML=`<form class="brbox"><span class="brlabel">${tradeTitle} · Journal</span><h3>Add closed position</h3>
 <label>Coin name or ticker<input name="coin" maxlength="50" placeholder="$POOP" autocomplete="off" required></label>
 <fieldset><legend>Realized P&amp;L (USD)</legend><label><input type="radio" name="direction" value="profit" checked> Profit</label><label><input type="radio" name="direction" value="loss"> Loss</label></fieldset>
 <input name="amount" inputmode="decimal" placeholder="2,345.34" aria-label="Realized amount in USD" required>
 <small>Any coin name works. Profit adds to your rank total. Loss subtracts from it.</small>
 <button type="submit">Save closed position</button> <a href="#portfolio">View profile ↗</a> <a href="#leaderboard">Leaderboard ↗</a><small role="status"></small></form>`
 const form=host.querySelector('form'),msg=form.querySelector('[role=status]'),btn=form.querySelector('button')
 let ref=null
 form.oninput=()=>{ref=null;msg.textContent=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(btn.disabled||uid!==user)return
  try{
   const fields=form.elements
   const data=readClosed(fields.coin.value,fields.amount.value,fields.direction.value==='loss')
   ref=ref||crypto.randomUUID()
   for(const field of fields)field.disabled=true
   msg.textContent='Saving…'
   await updateNotes(user,{p_action:'add',p_id:ref,...data})
   ref=null;form.reset();msg.textContent='Saved to your profile and leaderboard.'
  }catch(err){msg.textContent=err.message}
  finally{for(const field of form.elements)field.disabled=false}
 }
 mountNotes(host,user)
}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-erase-note]')
 if(!btn||btn.disabled||!confirm('Remove this closed position from your profile?'))return
 btn.disabled=true
 try{await updateNotes(uid,{p_action:'delete',p_id:btn.dataset.eraseNote})}
 catch(err){toast(err.message);btn.disabled=false}
})

function decorate(){
 closedSettings()
 if(!visible())return
 const main=$('#main'),p=myPaper(),a=mine()
 if(state.page==='portfolio'&&uid&&me){
  const actions=main.querySelector('.person + .buttons')
  if(actions&&!main.querySelector('#brmine'))actions.insertAdjacentHTML('afterend','<div id="brmine">'+positions(a,true)+'</div>')
  const ownPanel=main.querySelector('#brmine')
  if(ownPanel&&!main.querySelector('#closedMine'))ownPanel.insertAdjacentHTML('afterend','<div id="closedMine"></div>')
  mountNotes(main.querySelector('#closedMine'),uid)
  if(actions&&!actions.querySelector('a[href="#settings"]'))actions.insertAdjacentHTML('beforeend','<a href="#settings">Settings</a>')
  const old=main.querySelector('.snapshot p')
  if(old)old.textContent='Imported portfolio · Excluded from rankings'
 }
 if(state.page==='overview'&&!$('#paperHome')){
  const el=document.createElement('section');el.id='paperHome'
  const guest=!uid?safeParse('blink.paper.1k.guest.dex',null):null,mark=!uid?safeParse('blink.paper.1k.guest.dex.mark',null):null
  const value=uid?(a?.equity??a?.total):(mark?.value??guest?.curve?.at(-1)??1000)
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
  dialog('@'+a.name,'#'+a.rank+' · '+money(a.total)+' ranked total · '+cfg.funds,'<div class="brholder"><p>'+esc(u?.bio||'')+'</p><small>'+esc(a.when)+'</small>'+positions(a,false)+'</div>')
  mountNotes($('#dialogBody .brholder'),a.owner)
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
