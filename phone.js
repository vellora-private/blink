const phone=matchMedia('(max-width:850px)')
const view={home:1,filter:0,rank:0,period:3,feed:0,profile:0,span:0,reverse:false,only:false}
const likes=new Set(safeParse('blink.likes',[]))
const coin=t=>t.symbol==='HYPE'?'<span class="hyp">∿</span>':'<img class="coin" src="coins/'+t.symbol.toLowerCase()+'.png" alt="">'
TOKENS.push({id:'hyperliquid',symbol:'HYPE',name:'Hyperliquid',color:'#67f9df',glyph:'∿'})
Object.assign(ICONS,{filter:'<path d="M3 5h18M7 12h10m-7 7h4"/>',share:'<path d="M12 15V2m-5 5 5-5 5 5M4 12v8h16v-8"/>',heart:'<path d="M12 21C-7 10 6-2 12 6c6-8 19 4 0 15Z"/>',home:'<path d="M3 11Q3 9 5 7L10 3Q12 1 14 3L19 7Q21 9 21 11V19Q21 21 19 21H15V15Q12 11 9 15V21H5Q3 21 3 19Z"/>',trophy:'<path fill="currentColor" d="m12 3 2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3L10 7z"/><path d="M2 10q0 9 9 10M22 10q0 9-9 10M6 17l-1-4m13 4 1-4M7 19l-4-1m14 1 4-1"/>',idea:'<path d="M9 18h6m-5 3h4M8 15C-2 1 26 1 16 15m-4 0v-4"/>',tag:'<path d="M3 4h9l10 10-8 8L3 11Z" fill="currentColor"/><circle cx="8" cy="8" r="1" stroke="#10101a"/>'})
const mark='<b class="blinkmark">b</b>'
const dock=$('#mobileNav')
dock.innerHTML='<div class="glass">'+['overview','leaderboard','feed','alerts','portfolio'].map((p,i)=>`<a href="#${p}" aria-label="${['Home','Leaderboard','Feed','Notifications','Profile'][i]}" data-page="${p}">${[icon('home'),icon('trophy'),mark,icon('bell'),avatar(own)][i]}</a>`).join('')+'</div><button class="glass" aria-label="Search" onclick="openSearch()">'+icon('search')+'</button>'
const tabs=(k,items,cls='switches')=>`<div class="${cls}">${items.map((v,i)=>`<button class="${view[k]===i?'on':''}" onclick="view.${k}=${i};render()">${v}</button>`).join('')}</div>`
const amount=n=>money(n).replace(/(\.\d\d)$/,'<em>$1</em>')
const info=(title,body)=>dialog(title,'','<div class="dialog-content">'+body+'</div>')
const stack=p=>'<span class="stack">'+p.holdings.map(coin).join('')+'</span>'
function homePhone(){
 let rows=['BTC','ETH','XRP','HYPE','BNB','SOL','USDC','DOGE','ADA','LINK','AVAX'].map(s=>marketRows().find(t=>t.symbol===s))
 if(!view.home)rows=rows.filter(t=>state.watch.has(t.id))
 if(view.filter===1)rows.sort((a,b)=>(b.price_change_percentage_24h??-Infinity)-(a.price_change_percentage_24h??-Infinity))
 if(view.filter===2)rows=rows.filter(t=>own.holdings.some(h=>h.id===t.id))
 if(view.reverse)rows.reverse()
 return `<div class="padded"><div class="wordmark">blink</div><div class="cash"><div>${amount(own.total)}<small>— 24h</small></div><button class="blue" onclick="showWallet()">Deposit</button></div>
 <a class="ptlink" href="#trade">Trade memecoins <span>${tradeTag} ↗</span></a><h3>${icon('idea')}Top portfolios</h3><div class="rail">${PROFILES.slice(1,11).map(p=>`<button data-profile="${p.name}"><div>${avatar(p)} ${p.name}</div><div>${coin(p.holdings[0])}<span>BTC<strong>${money(p.holdings[0].value)}</strong></span></div></button>`).join('')}</div></div>
 ${tabs('home',[icon('star')+' Watchlist','Tokens','Perps <sup>New</sup>'])}
 ${view.home===2?empty('lock','Perps unavailable','Perpetual contracts are not enabled.'):
 `<div class="padded"><div class="chips"><button aria-label="Reverse order" onclick="view.reverse=!view.reverse;render()">${icon('filter')}</button>${tabs('filter',['Crypto','Trending','Most held'],'filters')}<button onclick="location.hash='launches'">Pump.fun</button><button onclick="state.marketTab='solana'; location.hash='markets'">Solana DEX</button></div>
 <button class="strip" onclick="info('Market data','CoinGecko provides USD prices, market caps and 24-hour changes. Trending sorts by 24-hour change. Most held shows assets in the imported portfolios.')">${icon('tag')}<span><b>${dataLabel()}</b> · Market cap and 24h change</span>${icon('info')}</button>
 ${rows.map(t=>`<button class="coinrow" data-token="${t.id}">${coin(t)}<span>${t.symbol}<small>${compact(t.market_cap)} MC</small></span><span>${money(t.current_price,t.current_price<1?4:2)}<small class="${changeClass(t.price_change_percentage_24h)}">${pct(t.price_change_percentage_24h).replace('-','▼ ').replace('+','▲ ')}</small></span></button>`).join('')||empty('star','No saved assets','Open a token and tap the star.')}</div>`}`
}
function rankPhone(){
 const list=standings().filter(p=>!view.only||(p.paper?p.followed:state.following.has(p.name)))
 const pos=list.flatMap(p=>p.holdings.map(t=>({p,t}))).sort((a,b)=>b.t.value-a.t.value)
 return `<div class="sky">Leaderboard${[4,8,15,9,26,17].map(i=>avatar(PROFILES[i])).join('')}</div>${tabs('rank',['Traders','Positions','Clans'])}
 <div class="padded"><div class="line">${tabs('period',['24h','7d','30d','All'],'periods')}<button aria-label="Following filter" onclick="view.only=!view.only;render()">${view.only?'Following ✓':icon('filter')}</button></div>
 <a class="paperplace" href="#trade"><span>Your ${tradeTag} rank <b>#${myPaper()?.rank??'—'}</b></span><strong>${money(myPaper()?.total??null)} ↗</strong></a><small class="ranknote">Imported snapshots and self-reported ${tradeTag} equity (virtual funds)</small>
 ${view.rank===2?empty('users','No clans yet','Clan rankings are unavailable.'):view.period!==3?empty('clock','No return history','Choose All to see the supplied portfolio values.'):!list.length?empty('users','No follows yet','Tap the filter to see all traders.'):
 (view.rank?pos:list.map(p=>({p}))).map(({p,t},i)=>p.paper?`<div class="trader paperentry"><span>${p.rank}.</span>${avatar(p)}<div>${paperLabel(p)}<small>${esc(p.when)}</small></div><b>${money(p.total)}</b></div>`:`<div class="trader"><span>${view.rank?i+1:p.rank}.</span><button data-profile="${p.name}">${avatar(p)}</button><div><button data-profile="${p.name}">${p.name}</button>${p.name==='zaso'?'<small>Imported</small>':followButton(p)}</div><button data-profile="${p.name}">${money(t?t.value:p.total)}${t?'<small>'+t.symbol+'</small>':stack(p)}</button></div>`).join('')}</div>`
}
function shareUser(n){const p=PROFILES.find(x=>x.name===n);const str='@'+n+' · BLINK · #'+rankOf(p.name)+' · '+money(p.total)+' imported portfolio';if(navigator.share)navigator.share({text:str}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(str).then(()=>toast('Profile copied')).catch(()=>info('Profile',str));else info('Profile',str)}
function feedPhone(){
 const arr=PROFILES.slice(1).filter(p=>!view.feed||state.following.has(p.name))
 return `${tabs('feed',['For You','Following'])}
 ${!view.feed&&!safeParse('unpin',false)?`<article>${mark}<div><b>blink</b><button class="unpin" onclick="save('unpin',true);render()">⌖ Unpin</button><details open class="recap"><summary>Portfolio recap</summary>31 imported portfolios hold ${compact(totalCommunity)} across BTC, ETH, SOL and USDC. <a href="#leaderboard">View rankings</a></details></div></article>`:''}
 ${arr.map(p=>{const t=p.holdings[p.rank%4];return `<article>${avatar(p)}<div><button data-profile="${p.name}"><b>${p.name}</b></button> <small>Portfolio snapshot</small><p>${t.name} makes up ${(t.value/p.total*100).toFixed(1)}% of this portfolio.</p><button class="position" data-token="${t.id}">${coin(t)}<span><small>Position</small>${t.symbol}</span><span>${money(t.value)}<small>${t.qty} ${t.symbol}</small></span></button><div class="reactions"><button aria-label="Like snapshot" class="${likes.has(p.name)?'liked':''}" onclick="likePost('${p.name}')">${icon('heart')} ${+likes.has(p.name)}</button>${followButton(p)}<button aria-label="Share profile" onclick="shareUser('${p.name}')">${icon('share')}</button></div></div></article>`}).join('')||empty('users','Follow a trader','Their portfolio snapshots will appear here.','<a href="#leaderboard">Find traders</a>')}`
}
function likePost(n){if(likes.has(n))likes.delete(n);else likes.add(n);save('blink.likes',[...likes]);render()}
function alertsPhone(){return `<div class="padded"><div class="line"><h1>Notifications</h1><a href="#settings" aria-label="Settings">${icon('settings')}</a></div><h4>On this device</h4></div>${[...state.following].map(n=>`<article>${avatar(PROFILES.find(p=>p.name===n))}<div>You’re following <button data-profile="${n}"><b>@${n}</b></button><p class="position">Portfolio added to your Following feed.</p></div></article>`).join('')}<article>${mark}<div><b>blink</b> · Watchlist<p class="position">${state.watch.size} assets saved on this device.</p></div></article>`}
function editBio(){info('Edit bio','<textarea class="field" maxlength="160" id="biotext">'+esc(safeParse('bio',''))+'</textarea><button class="primary" onclick="saveBio()">Save</button>')}
function saveBio(){save('bio',$('#biotext').value.trim());$('#dialog').close();render()}
function profilePhone(){return `<div class="cover"><button aria-label="Share" onclick="shareUser('zaso')">${icon('share')}</button><button aria-label="History" onclick="view.profile=2;render()">${icon('clock')}</button><a href="#settings" aria-label="Settings">${icon('settings')}</a></div><div class="padded"><div class="identity">${avatar(own)}<button onclick="info('Allocation',allocation(own))" aria-label="Allocation">${icon('market')}</button><button class="blue" onclick="info('Rewards','No rewards are available yet.')">♧ Rewards</button></div>
 <h2>zaso</h2><small>@zaso</small><button class="bio" onclick="editBio()">${esc(safeParse('bio',''))||'⊕　Add a bio'}</button>
 <button onclick="view.feed=1;location.hash='feed'">${state.following.size} <small>Following</small></button>　<small>— Followers</small>
 <p class="stats">◷　No hold time　　 ⇄　— trades　　 #${rankOf('zaso')}　Rank</p></div>
 <div class="divider"></div><div class="padded"><div class="line"><div class="worth">${amount(own.total)}</div>${tabs('span',['24h','7d','30d','All'],'periods')}</div>
 <div class="wave"><svg viewBox="0 0 240 60"><path d="M0 30 Q30 -15 60 30 T120 30 T180 30 T240 30" fill="none" stroke="#34343e" stroke-width="2"/></svg>No ${['24h','7d','30d','all-time'][view.span]} history yet</div>
 ${tabs('profile',['Positions (4)','Thesis','Activity'])}
 ${view.profile===0?own.holdings.map(t=>`<button class="coinrow" data-token="${t.id}">${coin(t)}<span>${t.symbol}<small>${t.qty} ${t.symbol}</small></span><span>${money(t.value)}</span></button>`).join(''):view.profile===1?empty('info','No thesis yet',''):empty('clock','No transaction history','Wallet integration is disabled.')}<button class="blue full" onclick="showWallet()">Deposit</button></div>`}
function assetPhone(){return `<div class="padded"><div class="line"><a href="#overview">‹ Tokens</a>${star(getToken(state.token))}</div>${chartPanel()}<div class="line"><a href="#markets">Discover</a><a href="#trade">${tradeTitle}</a></div></div>`}
const mobilePages={overview:homePhone,portfolio:profilePhone,leaderboard:rankPhone,feed:feedPhone,alerts:alertsPhone,asset:assetPhone}
Object.assign(pages,{feed:feedPhone,alerts:alertsPhone,asset:assetPhone})
function mobileRender(p){document.body.classList.add('native');$('#main').innerHTML=mobilePages[p]();$$('[data-page]').forEach(el=>el.classList.toggle('active',el.dataset.page===(p==='asset'?'overview':p)));updateStatus();if($('#chart')){drawChart();ensureChart()}}
phone.addEventListener('change',render)
hydrate();go();loadMarket();setInterval(loadMarket,120000)
