(()=>{
'use strict'
const api='https://api.dexscreener.com/', valid=s=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)
const usd=n=>n==null?'—':n.toLocaleString('en-US',{style:'currency',currency:'USD'})
const num=n=>Number(n.toPrecision(7)).toLocaleString('en-US',{maximumSignificantDigits:7})
const px=n=>n?'$'+num(n):'—',short=s=>s.length>15?s.slice(0,5)+'…'+s.slice(-5):s
const gain=n=>n==null?'—':'<span class="'+(n<0?'loss':'win')+'">'+(n>0?'+':'')+usd(n)+'</span>'
const blank=()=>({cash:10000,pos:{},orders:[],history:[],curve:[10000]})
const get=id=>document.getElementById('pt'+id)
let mode='dex',key,book,raw,root,markets=[],quotes={},series={},id='',side='Buy',limit=false,pane='Positions',query='',status='',notice='',epoch=0,loading=false,last=0
function commit(next){
 try{
  if(localStorage.getItem(key)!==raw)throw Error('Account changed in another tab. Reload before trading.')
  const data=JSON.stringify(next)
  localStorage.setItem(key,data);book=next;raw=data
  return true
 }catch(e){notice=e.message;return false}
}
function quote(k){const q=quotes[k];return q&&Date.now()-q.at<(mode==='dex'?35000:12000)?q:null}
function equity(b){
 let n=b.cash
 for(const [k,h] of Object.entries(b.pos)){if(!quote(k))return null;n+=h.qty*quote(k).p}
 return n
}
function free(b,k,buy){
 return (buy?b.cash:b.pos[k]?.qty||0)-b.orders.reduce((n,o)=>n+(o.buy===buy&&(buy||k===o.k)?o.size:0),0)
}
function estimate(o){
 const q=quote(o.k)
 if(!q||!(o.size>0)||!Number.isFinite(o.size))return null
 const gross=o.buy?o.size:o.size*q.p
 const slip=.001+gross/q.liq
 const price=q.p*(1+(o.buy?1:-1)*slip)
 const qty=o.buy?o.size*.997/price:o.size
 const fee=(o.buy?o.size:qty*price)*.003
 return {price,qty,fee,slip,net:o.buy?-o.size:qty*price-fee}
}
function execute(b,o){
 const f=estimate(o)
 if(!f||f.slip>.05||o.size>free(b,o.k,o.buy))return false
 if(o.target&&(o.buy?f.price>o.target:f.price<o.target))return false
 const h=b.pos[o.k]||{qty:0,cost:0,sym:o.sym}
 let pnl=0
 if(!Number.isFinite(f.qty)||!Number.isFinite(f.net)||f.qty<=0)return false
 if(o.buy){h.qty+=f.qty;h.cost+=o.size;b.pos[o.k]=h}
 else{
  const basis=h.cost*(o.size/h.qty)
  pnl=f.net-basis;h.qty-=o.size;h.cost-=basis
  if(h.qty<=0)delete b.pos[o.k]
 }
 b.cash+=f.net
 b.history.unshift({...o,...f,pnl,time:Date.now()})
 const v=equity(b);if(v!=null)b.curve.push(v)
 return true
}
function match(){
 if(!book.orders.length)return
 const b=structuredClone(book)
 for(const o of [...b.orders]){
  b.orders.splice(b.orders.indexOf(o),1)
  if(!execute(b,o))b.orders.push(o)
 }
 if(b.orders.length<book.orders.length&&commit(b))notice='Limit order filled'
}
function ingest(list){
 for(const q of list){
  quotes[q.k]=q
  const a=series[q.k]??=[]
  a.push([q.at,q.p]);if(a.length>180)a.shift()
 }
}
// Scoped styles keep the upgrade deployable as a single script.
const marketStyle=document.createElement('style')
marketStyle.textContent=`
main#main:has(#paper){max-width:1880px;padding-inline:2vw}
#paper{max-width:1800px;font-size:16px}
#paper .ptrow,#paper button,#paper #pttabs button,#paper p{font-size:15px}
#paper small{font-size:13px}
#paper #ptlist button{font-size:16px;padding:12px 10px;gap:11px;border:1px solid transparent;background:#171725;margin:5px 0}
#paper #ptlist button.sel{background:#262942;border-color:#697cff}
#paper #ptlist button:hover{background:#23253c}
#paper #ptlist strong{font-size:14px;white-space:nowrap;flex:none}
#paper #ptlist button>span{flex:1;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#paper #ptlist button>span small{overflow:hidden;text-overflow:ellipsis}
#paper #ptlist button:disabled{opacity:.66;cursor:wait}
#paper #ptlist small{font-size:12px}
#paper .ptlogo{display:grid;place-items:center;position:relative;overflow:hidden;border-radius:50%;width:44px;height:44px;flex:none;background:#3a396c;color:white;font:700 19px DM}
#paper .ptlogo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#paper #ptchart h2{display:flex;align-items:center;gap:12px;font-size:30px;min-width:0}
#paper #ptchart .ptlogo{width:52px;height:52px}
#paper #ptchart .ptrow:first-child b{font-size:21px;text-align:right}
#paper #ptchart svg{display:block;margin:12px 0 0}
#paper #ptchart svg text{font-size:12px}
#paper #ptchart>small{overflow-wrap:anywhere}
#paper .ptempty{min-height:240px}
#paper .ptbar button{padding-block:11px}
#paper #ptsubmit{font-size:18px}
#paper .ptmarkets{min-width:0}
#paper #ptlist{max-height:590px}
#paper .ptmuted{opacity:.7}
@media(min-width:1101px){
 #paper .ptgrid{grid-template-columns:minmax(296px,1fr) minmax(0,2.26fr) minmax(280px,1fr);align-items:start;grid-template-rows:auto 1fr}
 #paper .ptbook{grid-column:2/4}
 #paper .ptticket{grid-row:1}
 #paper #ptchart{align-self:stretch}
 #paper .ptmarkets{grid-row:1/3}
}
@media(max-width:1100px){
 #paper #ptlist button{min-width:278px}
 #paper #ptlist{scroll-snap-type:x proximity}
 #paper #ptlist button{scroll-snap-align:start}
}
@media(max-width:850px){
 main#main:has(#paper){padding-inline:0}
 #paper{padding-inline:10px}
 #paper #ptchart .ptlogo{width:39px;height:39px}
 #paper #ptchart h2{font-size:22px;gap:8px}
 #paper #ptchart .ptrow:first-child b{font-size:17px}
 #paper #pttabs button{font-size:12px}
 #paper #ptchart svg text{font-size:16px}
 #paper .ptrow,#paper button{font-size:14px}
 #paper .ptempty{min-height:165px}
 #paper #ptsearch{width:100%;margin:0}
 #paper #ptlist button{gap:8px}
 #paper #ptlist .ptlogo{width:38px;height:38px}
 #paper #ptchart>small{font-size:12px}
}`
document.head.append(marketStyle)
const icons=new Map(),failedIcons=new Set(),historyCache=new Map()
function imageURL(s){
 try{const u=new URL(s);return u.protocol==='https:'&&['cdn.dexscreener.com','dd.dexscreener.com'].includes(u.hostname)?u.href:''}catch{return ''}
}
function logo(t){
 const src=imageURL(t.logo)
 return `<i class="ptlogo">${esc(Array.from(t.sym)[0])}${src&&!failedIcons.has(src)?'<img alt="" referrerpolicy="no-referrer" decoding="async" src="'+esc(src)+'">':''}</i>`
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('#paper .ptlogo img')){failedIcons.add(e.target.src);e.target.remove()}
},true)
const recentKey='blink.markets.solana.preview.v1'
let warm=null,preview=[],chartTimer
function latest(){
 if(warm&&Date.now()-warm.at<14000)return warm.promise
 const promise=(async()=>{
  const profiles=await fetchTimeout(api+'token-profiles/latest/v1')
  const keys=[]
  for(const x of profiles){
   if(x.chainId!=='solana'||!valid(x.tokenAddress)||keys.includes(x.tokenAddress))continue
   keys.push(x.tokenAddress)
   if(imageURL(x.icon))icons.set(x.tokenAddress,imageURL(x.icon))
   if(keys.length===20)break
  }
  const list=normalize(await batch(keys)).filter(t=>keys.includes(t.k))
  if(list.length)save(recentKey,{at:Date.now(),list})
  return list
 })()
 warm={at:Date.now(),promise}
 promise.catch(()=>{if(warm?.promise===promise)warm=null})
 return promise
}
function prime(){
 if(!document.hidden&&state.page!=='trade'&&!navigator.connection?.saveData)latest().catch(()=>{})
}
if(state.page==='overview')setTimeout(prime,650)
document.addEventListener('pointerover',e=>{if(e.target.closest?.('a[href="#trade"]'))prime()})
function historyFor(q){
 if(!q||!valid(q.pool)||mode!=='dex')return []
 const old=historyCache.get(q.pool)
 if(!old||Date.now()-old.at>60000){
  clearTimeout(chartTimer)
  chartTimer=setTimeout(async()=>{
   if(!root?.isConnected||id!==q.k||mode!=='dex')return
   const record={at:Date.now(),data:old?.data||[]}
   historyCache.set(q.pool,record)
   try{
    const res=await fetchTimeout('https://api.geckoterminal.com/api/v2/networks/solana/pools/'+q.pool+'/ohlcv/minute?aggregate=1&limit=60&currency=usd&token='+q.k,6000)
    const rows=res.data.attributes.ohlcv_list.map(r=>[+r[1],+r[2],+r[3],+r[4],r[0]*1000]).filter(r=>r.every(n=>Number.isFinite(n)&&n>0)).sort((a,b)=>a[4]-b[4])
    if(rows.length>1&&Math.abs(Math.log(rows.at(-1)[3]/q.p))<Math.log(5))record.data=rows
   }catch{/* Session candles remain available if this pool has no history. */}
   if(root?.isConnected&&id===q.k&&quote(id)?.pool===q.pool)paint()
  },180)
 }
 return old?.data||[]
}

function normalize(rows){
 const map=new Map()
 for(const x of rows){
  const k=x.baseToken?.address,p=+x.priceUsd,liq=+x.liquidity?.usd
  if(x.chainId!=='solana'||!valid(k)||!(p>0&&p<1e12&&liq>0&&Number.isFinite(liq))||map.get(k)?.liq>=liq)continue
  map.set(k,{k,p,liq,pool:x.pairAddress,logo:icons.get(k)||imageURL(x.info?.imageUrl),sym:String(x.baseToken.symbol||'?').slice(0,14),change:Number(x.priceChange?.h24),cap:+x.marketCap,at:Date.now()})
 }
 return [...map.values()].sort((a,b)=>b.liq-a.liq)
}
const batch=ks=>ks.length?fetchTimeout(api+'tokens/v1/solana/'+ks.join(',')):Promise.resolve([])
async function refresh(search=false){
 if(!root?.isConnected||!book||loading&&!search)return
 const ticket=++epoch
 loading=true;last=Date.now()
 if(search){
  markets=[];id='';preview=[];quotes={}
  const stored=safeParse(recentKey,null)
  if(mode==='dex'&&!query&&stored&&Date.now()-stored.at<300000&&Array.isArray(stored.list)){
   preview=stored.list.filter(t=>valid(t?.k)&&typeof t.sym==='string'&&Number.isFinite(t.p)&&Number.isFinite(t.liq)&&Number.isFinite(t.cap||0))
  }
  status=preview.length?'Cached preview · refreshing prices…':'Finding markets…';paint()
 }
 try{
  if(mode==='practice'){
   preview=[];const sample=['MOCHI','BORK','FROG','PUFF','YAP'].map((sym,i)=>{
    const k='sim'+i,p=(quotes[k]?.p||[.00832,.000067,1.34,.024,.57][i])*(.98+Math.random()*.04)
    if(!series[k]){
     let v=p;series[k]=[[last,p]]
     for(let j=1;j<=90;j++){v*=.974+Math.random()*.052;series[k].unshift([last-3000*j,v])}
    }
    return {k,sym,p,liq:250000*(i+1),at:last,cap:p*1e9}
   })
   ingest(sample);markets=sample.map(x=>x.k);status='Synthetic prices · 3s'
  }else{
   let ks=markets,ready=[]
   const term=query
   if(search){
    if(valid(term))ks=[term]
    else{
     ready=term?normalize((await fetchTimeout(api+'latest/dex/search?q='+encodeURIComponent(term))).pairs||[]).slice(0,20):await latest()
     ks=ready.map(q=>q.k)
    }
   }
   if(ticket!==epoch)return
   const all=[...new Set([...ks,...Object.keys(book.pos),...book.orders.map(o=>o.k),id].filter(Boolean))]
   const missing=all.filter(k=>!ready.some(t=>t.k===k))
   const rows=await Promise.all(Array.from({length:Math.ceil(missing.length/30)},(_,i)=>batch(missing.slice(i*30,i*30+30))))
   if(ticket!==epoch)return
   const list=[...ready,...normalize(rows.flat()).filter(q=>missing.includes(q.k))]
   quotes={};ingest(list);preview=[]
   if(search)markets=list.filter(q=>ks.includes(q.k)).map(q=>q.k)
   status=markets.some(k=>quote(k))?'DEX Screener · '+new Date().toLocaleTimeString():'No liquid pairs found. Try a mint or retry.'
  }
  if(!id&&markets.length){id=markets[0];clear()}
  match()
 }catch{
  if(ticket===epoch){quotes={};status=(preview.length?'Cached preview · ':'')+'Feed unavailable. Retry or switch to Practice.'}
 }finally{if(ticket===epoch){loading=false;paint()}}
}
function chart(history){
 const a=series[id]||[]
 if(!history.length&&a.length<2)return '<div class="ptempty">Waiting for price history…</div>'
 const candles=history.map(r=>r.slice())
 if(history.length){
  for(const [time,v] of a){
   const minute=Math.floor(time/60000)*60000,tail=candles.at(-1)
   if(minute>tail[4])candles.push([v,v,v,v,minute])
   else if(minute===tail[4]&&time===a.at(-1)[0]){tail[1]=Math.max(v,tail[1]);tail[2]=Math.min(v,tail[2]);tail[3]=v}
  }
  if(candles.length>60)candles.splice(0,candles.length-60)
 }else for(let i=0;i<a.length;i+=3){
  const part=a.slice(i,i+3),v=part.map(x=>x[1]),o=a[Math.max(i-1,0)][1]
  candles.push([o,Math.max(o,...v),Math.min(o,...v),v.at(-1),part[0][0]])
 }
 const hi=Math.max(...candles.map(x=>x[1])),lo=Math.min(...candles.map(x=>x[2]))
 const y=p=>hi===lo?145:18+254*(hi-p)/(hi-lo),w=480/Math.max(20,candles.length)
 return '<svg viewBox="0 0 600 320" width="100%" role="img" aria-label="Session price candles">'+[0,.333,.667,1].map(t=>`<path d="M0 ${18+t*254}h480" stroke="#292938" stroke-dasharray="4 4"/><text x="488" y="${22+t*254}">${num(hi-t*(hi-lo))}</text>`).join('')+candles.map(([o,h,l,c,t],i)=>{
 const x=w*(i+.5),color=c>=o?'#40dfac':'#ff6485',fill=book.history.find(f=>f.k===id&&f.time>=t&&f.time<(candles[i+1]?.[4]||Infinity))
 return `<g fill="${color}"><title>${new Date(t).toLocaleTimeString()} · ${px(c)}</title><path stroke="${color}" d="M${x} ${y(h)}V${y(l)}"/><rect x="${x-w*.32}" y="${y(Math.max(o,c))}" width="${w*.64}" height="${Math.max(1,Math.abs(y(o)-y(c)))}"/>${fill?'<text x="'+(x-3)+'" y="290">'+(fill.buy?'B':'S')+'</text>':''}</g>`
 }).join('')+[0,.5,1].map(t=>'<text x="'+(4+t*468)+'" text-anchor="'+(t===0?'start':t===1?'end':'middle')+'" y="314">'+new Date(candles[Math.round(t*(candles.length-1))][4]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})+'</text>').join('')+'</svg>'
}
const row=(a,b)=>'<div class="ptrow"><span>'+a+'</span><strong>'+b+'</strong></div>'
function details(){
 const buy=side==='Buy',q=quote(id),size=+get('size').value,target=limit?+get('limit').value:0
 const o={buy,k:id,sym:q?.sym,size,target},f=estimate(o),available=free(book,id,buy)
 get('available').textContent=(buy?usd(available):num(Math.max(0,available)))+' available'
 const error=!q?'Waiting for a fresh price':!Number.isFinite(size)||size<=0||!f?'Enter an amount':size>available?'Insufficient balance':buy&&size<1?'Minimum buy is $1':limit&&!(target>0&&Number.isFinite(target))?'Enter a limit price':f.slip>.05?'Reduce size · slippage exceeds 5%':''
 get('estimate').innerHTML=row('Est. fill',px(f?.price))+row('Fee · 0.3%',usd(f?.fee))+row('Slippage',f?(f.slip*100).toFixed(2)+'%':'—')+row('You receive',f&&f.slip<=.05?(buy?num(f.qty)+' '+esc(q.sym):usd(f.net)):'—')
 get('submit').disabled=!!error
 get('submit').textContent=error||(limit?'Place limit '+side.toLowerCase():side+' '+q.sym)
 get('submit').className=buy?'buy':'sell'
 return error?null:o
}
function ledger(){
 const b=book
 if(pane==='Performance'){
 const a=b.curve.slice(-200),v=equity(b);if(v!=null)a.push(v)
 const lo=Math.min(...a),hi=Math.max(...a)
 return '<p>'+tradeTag+' equity at fills · latest '+a.length+' points</p><svg viewBox="0 0 500 90"><polyline stroke="#8495ff" fill="none" stroke-width="2" points="'+a.map((n,i)=>i*500/(a.length-1||1)+','+(80-70*(n-lo)/(hi-lo||1))).join(' ')+'"/></svg>'+row('Low / high',usd(lo)+' / '+usd(hi))
 }
 if(pane==='Orders')return b.orders.map((o,i)=>row((o.buy?'Buy ':'Sell ')+esc(o.sym)+' · '+(o.buy?usd(o.size):num(o.size))+' at '+px(o.target),'<button data-cancel="'+i+'">Cancel</button>')).join('')||'<p>No open limits. Orders run while Trade is open.</p>'
 if(pane==='History')return b.history.map(f=>row((f.buy?'Buy ':'Sell ')+esc(f.sym)+' · '+num(f.qty)+' @ '+px(f.price)+'<small>'+new Date(f.time).toLocaleString()+' · fee '+usd(f.fee)+'</small>',usd(f.net)+(f.buy?'':'<small>Realized '+gain(f.pnl)+'</small>'))).join('')||'<p>Filled trades will appear here.</p>'
 return Object.entries(b.pos).map(([k,h])=>{
 const v=quote(k)?h.qty*quote(k).p:null
 return row('<button data-pick="'+k+'">'+esc(h.sym)+' ↗</button> '+num(h.qty)+'<small>'+short(k)+' · avg '+px(h.cost/h.qty)+'</small>',usd(v)+'<small>Open '+gain(v==null?null:v-h.cost)+'</small>')
 }).join('')||'<p>No positions yet. Buy a token to track its return here.</p>'
}
function paint(){
 if(!root?.isConnected||!book)return
 const q=quote(id),v=equity(book),real=book.history.reduce((a,f)=>a+f.pnl,0)
 if(mode==='dex'&&v!=null)save(key+'.mark',{value:v,count:book.history.length,time:book.history[0]?.time,at:Date.now()})
 get('stats').innerHTML=[[tradeTag+' equity',usd(v)],['Cash',usd(book.cash)],['Total P&L',gain(v==null?null:v-10000)],['Realized',gain(real)]].map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')
 get('status').textContent=status
 const hist=historyFor(q)
 const items=preview.length?preview:markets.map(quote)
 const marketPrice=p=>p<1e-7?'$'+p.toExponential(3):'$'+Number(p.toPrecision(5)).toLocaleString('en-US',{maximumSignificantDigits:5})
 const markup=items.map(t=>{
 const k=t?.k
 return t?`<button class="${k===id?'sel':''}" data-pick="${k}" ${preview.length?'disabled':''}>${logo(t)}<span>${esc(t.sym)}<small>${k.length>15?k.slice(0,4)+"…"+k.slice(-4):short(k)}</small></span><strong>${marketPrice(t.p)}<small class="${t.change<0?'loss':'win'}">${Number.isFinite(t.change)?t.change+'% 24h':'Liq '+compact(t.liq)}</small></strong></button>`:''
 }).join('')
 if(get('list')._html!==markup){
  const list=get('list'),x=list.scrollLeft,y=list.scrollTop
  list.innerHTML=markup;list._html=markup;list.scrollLeft=x;list.scrollTop=y
 }
 get('chart').innerHTML=q?`<div class="ptrow"><h2>${logo(q)}${esc(q.sym)}</h2><b>${px(q.p)}</b></div><small>${mode==='practice'?'Synthetic market':'Solana · '+id}</small>${chart(hist)}<div class="ptrow"><span>Liquidity ${compact(q.liq)}</span><span>Cap ${q.cap?compact(q.cap):'—'}</span></div><small>${hist.length?'1m candles · GeckoTerminal + session quotes':'Session candles · 3 quotes each'} · B buy / S sell</small>`:'<div class="ptempty">Select a market with a fresh quote.</div>'
 get('tabs').innerHTML=['Positions','Orders','History','Performance'].map(t=>'<button data-tab="'+t+'" class="'+(pane===t?'sel':'')+'">'+t+(t==='Orders'&&book.orders.length?' '+book.orders.length:'')+'</button>').join('')
 get('ledger').innerHTML=ledger()
 get('notice').textContent=notice
 get('unit').textContent=side==='Buy'?'USD':q?.sym||'Tokens'
 get('limit').hidden=!limit
 root.querySelectorAll('[data-side],[data-type],[data-mode]').forEach(b=>b.classList.toggle('sel',b.dataset.side===side||b.dataset.type===(limit?'Limit':'Market')||b.dataset.mode===mode))
 details()
}
function clear(){get('size').value=get('limit').value='';notice=''}
function mount(){
 root=$('#paper');if(!root)return
 const next='blink.paper.v1.'+(uid||'guest')+'.'+mode
 if(key!==next){
  epoch++;key=next;book=null;markets=[];quotes={};series={};id='';side='Buy';limit=false;notice='';pane='Positions'
  try{raw=localStorage.getItem(key);book=raw?JSON.parse(raw):blank()}catch{root.textContent='Enable browser storage to use '+tradeName+'.';return}
 }
 root.innerHTML=`<div class="pthead"><div><small>BLINK / SOLANA · ${tradeTitle}</small><h1>Memecoins <em>${tradeTag}</em></h1></div><div class="ptbar"><button data-mode="dex">DEX prices</button><button data-mode="practice">Practice</button></div></div>
 <p>${mode==='practice'?'Synthetic tokens and prices · Separate practice balance':'Public quotes · Unverified tokens · Check the mint'} · Virtual funds only · Saved on this browser</p>
 <div id="ptstats"></div><div class="ptgrid"><section class="ptmarkets"><div class="ptrow"><b>Markets</b><a href="#launches">Pump.fun ↗</a></div>
 ${mode==='dex'?'<form id="ptsearch"><input id="ptquery" aria-label="Search token or mint" placeholder="Symbol or mint" maxlength="80" value="'+esc(query)+'"><button>Find</button></form><button data-latest>Latest</button> <button data-retry>Retry</button>':''}
 <small id="ptstatus"></small><div id="ptlist"></div></section>
 <section id="ptchart"></section>
 <section class="ptticket"><div class="ptbar"><button data-side="Buy">Buy</button><button data-side="Sell">Sell</button></div>
 <div class="pttypes"><button data-type="Market">Market</button><button data-type="Limit">Limit</button></div>
 <input id="ptlimit" hidden aria-label="Limit USD price" type="number" inputmode="decimal" placeholder="Limit price in USD">
 <div class="ptrow"><b id="ptunit"></b><small id="ptavailable"></small></div>
 <input id="ptsize" aria-label="Order amount" type="number" inputmode="decimal" placeholder="0.00">
 <div class="ptbar">${[10,25,50,100].map(n=>'<button data-pct="'+n+'">'+n+'%</button>').join('')}</div>
 <div id="ptestimate"></div><button id="ptsubmit"></button><small role="status" id="ptnotice"></small></section>
 <section class="ptbook"><div id="pttabs"></div><div id="ptledger"></div></section></div>
 <div class="ptrow"><span>Limit orders reserve funds and check quotes only while Trade is open.</span><button data-reset>Reset account</button></div>`
 root.oninput=e=>{if(e.target===get('query'))query=e.target.value.trim();else details()}
 root.onsubmit=e=>{e.preventDefault();clear();refresh(true)}
 root.onclick=click
 paint();refresh(!markets.length)
}
function click(e){
 const b=e.target.closest('button');if(!b||b.form)return
 const d=b.dataset
 if(d.mode&&mode!==d.mode){preview=[];mode=d.mode;query='';mount();return}
 if('latest'in d||'retry'in d){if('retry'in d)warm=null;if('latest'in d)query=get('query').value='';clear();refresh(true);return}
 if(d.pick){if(b.disabled)return;id=d.pick;clear();if(!quote(id))refresh();if(phone.matches)get('chart').scrollIntoView({block:'start'})}
 if(d.side){side=d.side;clear()}
 if(d.type){limit=d.type==='Limit';clear()}
 if(d.pct){const n=free(book,id,side==='Buy');get('size').value=+d.pct===100?n:n*(+d.pct/100)}
 if(d.tab)pane=d.tab
 if('cancel'in d){const next=structuredClone(book);next.orders.splice(+d.cancel,1);if(commit(next))notice='Order canceled'}
 if('reset'in d&&confirm('Erase this '+tradeName+' account’s trades and restore $10,000?')){if(commit(blank()))clear()}
 if(b.id==='ptsubmit'){
  const o=details();if(!o)return
  const next=structuredClone(book),filled=execute(next,o)
  if(!filled&&!limit)return
  if(!filled)next.orders.push(o)
  if(commit(next)){clear();notice=filled?side+' filled · '+o.sym:'Limit placed';pane=filled?'Positions':'Orders'}
 }
 paint()
}
document.addEventListener('click',e=>{if(e.target.closest('[data-dex],.paperentry a,.paperplace,a.rank-row')){mode='dex';query=''}})
window.openPaper=mint=>{
 if(!valid(mint))return
 mode='dex';query=mint;key=null;location.hash='trade';if(state.page==='trade')mount()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mint]');if(b)openPaper(b.dataset.mint)})
pages.trade=mobilePages.trade=trade
new MutationObserver(()=>{if($('#paper')&&$('#paper')!==root)mount();else if(!$('#paper')){epoch++;loading=false}}).observe($('#main'),{childList:true})
window.addEventListener('storage',e=>{if(e.key===key){key=null;mount()}})
setInterval(()=>{
 if(!root?.isConnected||!book||document.hidden)return
 if(Date.now()-last>=(mode==='dex'?15000:3000))refresh(!markets.length)
 if(id&&!quote(id))paint()
},1000)
if(state.page==='trade')render()
})()
