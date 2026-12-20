const db=BlinkSDK.createClient('https://hdjtomdhyptnvjjwcmlj.supabase.co','sb_publishable_Eu0pHY4t69332qvBQFcQsQ_pFnehCpl',{auth:{flowType:'pkce',detectSessionInUrl:false}})
let uid='',me=null,people=[],posts=[],replies=[],hearts=[],edges=[],syncIssue='',generation=0
const table=n=>db.from('blink_'+n)
const check=r=>{if(r.error)throw r.error;return r.data}
const byId=id=>people.find(u=>u.id===id)
const subscribed=id=>edges.some(e=>e.owner===uid&&e.target===id)
const linked=u=>u?.is_zaso===true && u.username==='zaso'
function localBio(){
 const bio=safeParse('bio','')
 return linked(me)&&!me.bio&&typeof bio==='string'?bio.trim().slice(0,160):''
}
function snapshotPanel(){
 return `<section class="snapshot"><small>Imported portfolio · Unverified</small><h2>${money(own.total)}</h2><p>Rank #${own.rank} among imported portfolios</p>
 ${own.holdings.map(t=>`<div class="buttons"><span>${t.qty} ${t.symbol}</span><strong>${money(t.value)}</strong></div>`).join('')}
 <button onclick="openProfile('zaso')">View allocation</button></section>`
}
const photo=u=>linked(u)&&!u.photo?avatar(own):u?.photo?'<img class="avatar" alt="" src="'+esc(u.photo)+'">':'<span class="avatar">'+esc((u?.username||'b')[0].toUpperCase())+'</span>'
const message=e=>['PGRST205','42P01'].includes(e.code)?'Run blink.sql in the Supabase SQL Editor, then retry.':e.code==='23505'?'That name or entry already exists.':e.message||'Unable to connect. Try again.'
function accountBox(signup=false){
 dialog(signup?'Create your BLINK account':'Sign in to BLINK','Email and password',`<form id="credentials" class="dialog-content socialform"><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Password<input type="password" name="password" required minlength="8" autocomplete="${signup?'new-password':'current-password'}"></label><p role="status"></p><button class="primary">${signup?'Create account':'Sign in'}</button><button type="button" onclick="accountBox(${!signup})">${signup?'Already registered? Sign in':'Create account'}</button></form>`)
 const form=$('#credentials')
 form.onsubmit=async e=>{
 e.preventDefault();const btn=form.querySelector('.primary');btn.disabled=true
 try{let data=Object.fromEntries(new FormData(form))
 let result=check(await (signup?db.auth.signUp({...data,options:{emailRedirectTo:location.origin+location.pathname}}):db.auth.signInWithPassword(data)))
 if(!result.session){form.reset();form.querySelector('p').textContent='Check your inbox. Open the confirmation link in this browser, then sign in.';return}
 $('#dialog').close();location.hash='portfolio'
 }catch(err){form.querySelector('p').textContent=message(err)}finally{btn.disabled=false}
 }
}
async function logout(){await db.auth.signOut({scope:'local'});location.reload()}
async function refreshAccount(){
 const n=++generation,id=uid;if(!id)return
 try{
 const [profile,watch]=await Promise.all([table('profiles').select('*').eq('id',id).maybeSingle(),table('watchlist').select('token')])
 const user=check(profile),saved=check(watch)
 if(n!==generation)return
 syncIssue='';me=user;state.watch=new Set(saved.map(x=>x.token))
 if(me){
 const values=await Promise.all(['profiles','posts','likes','comments','follows'].map(t=>{let q=table(t).select('*');if(t==='posts'||t==='comments')q=q.order('created_at',{ascending:false});return q.limit(t==='posts'?100:1000)}))
 if(n!==generation)return
 ;[people,posts,hearts,replies,edges]=values.map(check)
 if(!byId(id))people.push(me)
 if(!people.some(linked)){
  const owner=check(await table('profiles').select('*').eq('username','zaso').maybeSingle())
  if(n!==generation)return
  if(linked(owner)&&!byId(owner.id))people.push(owner)
 }
 }
 }catch(err){if(n!==generation)return;syncIssue=message(err)}
 render()
}
function authBar(){
 const name=uid?(me?'@'+esc(me.username):'My account'):'Sign in'
 return `<button class="access" onclick="${uid?"location.hash='portfolio'":"accountBox()"}">${name}</button>`
}
function panelUser(){
 let body=syncIssue?`<p>${esc(syncIssue)}</p><button onclick="refreshAccount()">Retry</button>`:!me?`<form class="socialform" onsubmit="newProfile(event)"><h2>Choose your username</h2><input name="username" required maxlength="24" pattern="[a-z0-9_]{3,24}" placeholder="3–24 lowercase letters, digits or _"><button class="primary">Save username</button></form>`:
 `<div class="person">${photo(me)}<div><h2>@${esc(me.username)}</h2>${esc(me.bio)}<p>${edges.filter(x=>x.owner===uid).length} following · ${edges.filter(x=>x.target===uid).length} followers</p></div></div>
 <div class="buttons"><button onclick="editAccount()">Edit profile</button><a href="#watchlist">Watchlist</a><a href="#alerts">Activity</a></div>
 <div class="position">No wallet linked</div>${linked(me)?snapshotPanel():''}<h3>Your posts</h3>${posts.filter(p=>p.owner===uid).map(postCard).join('')||'<a href="#feed">Write your first post →</a>'}`
 return `<section class="community"><div class="buttons"><a href="#overview">‹ Home</a><button onclick="logout()">Sign out</button></div>${body}</section>`
}
async function newProfile(e){e.preventDefault();try{check(await table('profiles').insert({id:uid,username:e.target.username.value}));await refreshAccount()}catch(err){toast(message(err))}}
function editAccount(){
 const draft=localBio()
 dialog('Edit profile','Visible to signed-in members',`<form class="dialog-content socialform" id="profileform"><label>Username<input name="username" pattern="[a-z0-9_]{3,24}" required ${linked(me)?'readonly':''} value="${esc(me.username)}" ></label><label>Bio<textarea name="bio" maxlength="160">${esc(me.bio||draft)}</textarea></label>${draft?'<small>Recovered from this browser. Review before saving to your profile.</small>':''}<label>Photo<input type="file" accept="image/png,image/jpeg,image/webp" name="picture"></label><p></p><button class="primary">Save</button></form>`)
 $('#profileform').onsubmit=async e=>{
 e.preventDefault();const f=e.target,changes={username:f.username.value,bio:f.bio.value.trim()}
 try{const file=f.picture.files[0]
 if(file){if(file.size>8000000)throw Error('Choose an image under 8 MB.')
 const img=await createImageBitmap(file),s=Math.min(img.width,img.height),canvas=document.createElement('canvas');canvas.width=canvas.height=160;canvas.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,160,160);img.close();changes.photo=canvas.toDataURL('image/jpeg',.82)}
 check(await table('profiles').update(changes).eq('id',uid));$('#dialog').close();await refreshAccount()
 }catch(err){f.querySelector('p').textContent=message(err)}}
}
async function mutate(kind,fields,remove=false){
 try{const obj={owner:uid,...fields};check(await (remove?table(kind).delete().match(obj):table(kind).insert(obj)));await refreshAccount()}catch(err){toast(message(err))}
}
function userRow(id){
 const u=byId(id)
 return `<div class="member">${photo(u)}<span>@${esc(u?.username||'member')}<small>${esc(u?.bio||'')}</small></span>${id===uid?'':`<button onclick="mutate('follows',{target:'${id}'},${subscribed(id)})">${subscribed(id)?'Following':'Follow'}</button>`}</div>`
}
function postCard(p){
 const ls=hearts.filter(h=>h.post_id===p.id),liked=ls.some(h=>h.owner===uid)
 return `<section class="post">${userRow(p.owner)}<small>${new Date(p.created_at).toLocaleString()}</small><p>${esc(p.body)}</p><div class="buttons"><button onclick="mutate('likes',{post_id:'${p.id}'},${liked})">${liked?'♥':'♡'} ${ls.length}</button>${uid===p.owner?`<button onclick="if(confirm('Delete this post?'))mutate('posts',{id:'${p.id}'},true)">Delete</button>`:''}</div>
 ${replies.filter(c=>c.post_id===p.id).reverse().map(c=>`<p><b>@${esc(byId(c.owner)?.username||'member')}</b> ${esc(c.body)}</p>`).join('')}
 <form class="reply" onsubmit="publishText(event,'${p.id}')"><input name="body" required maxlength="500" placeholder="Add a comment"><button>Reply</button></form></section>`
}
function publishText(e,id){e.preventDefault();const body=e.target.elements.body.value.trim();if(body)mutate(id?'comments':'posts',id?{body,post_id:id}:{body})}
let feedMode=0
function community(){
 const list=posts.filter(p=>!feedMode||subscribed(p.owner))
 return `<section class="community"><div class="buttons">${['For you','Following','People'].map((s,i)=>`<button class="${i===feedMode?'chosen':''}" onclick="feedMode=${i};render()">${s}</button>`).join('')}<button onclick="refreshAccount()" aria-label="Refresh">↻</button></div>
 ${feedMode===2?people.map(u=>userRow(u.id)).join(''):`<form class="reply" onsubmit="publishText(event)"><textarea required maxlength="1500" name="body" placeholder="Share a market update"></textarea><button>Post</button></form>${list.map(postCard).join('')||'<p>No posts here yet.</p>'}`}</section>`
}
function activity(){
 const mine=id=>posts.some(p=>p.id===id&&p.owner===uid)
 const rows=[...edges.filter(f=>f.target===uid).map(f=>[f.owner,'followed you']),...hearts.filter(l=>mine(l.post_id)&&l.owner!==uid).map(l=>[l.owner,'liked your post']),...replies.filter(c=>mine(c.post_id)&&c.owner!==uid).map(c=>[c.owner,'commented on your post'])]
 return '<section class="community"><h1>Notifications</h1><button onclick="refreshAccount()">Refresh</button>'+ (rows.map(([id,s])=>'<div class="post">'+userRow(id)+s+'</div>').join('')||'<p>No activity yet.</p>')+'</section>'
}
const snapshotAvatar=avatar
avatar=function(p){
 const member=p===own&&people.find(linked)
 return member?.photo?photo(member):snapshotAvatar(p)
}
const showSnapshot=openProfile
openProfile=function(name){
 showSnapshot(name)
 if(name!=='zaso')return
 $('#dialogSubtitle').textContent='Imported portfolio · Unverified'
 const member=people.find(linked)
 if(!member)return
 const hero=$('#dialogBody .profile-hero')
 if(!hero)return
 hero.querySelector('h2').textContent='@zaso'
 if(member.bio){
  const bio=document.createElement('p')
  bio.textContent=member.bio
  hero.querySelector('div').append(bio)
 }
 if(member.id===uid){
  const link=document.createElement('button')
  link.textContent='My profile'
  link.onclick=()=>{$('#dialog').close();location.hash='portfolio'}
  hero.append(link)
 }
}
const originalRender=render
render=function(){
 const signed=!!uid,p=state.page
 if(signed&&['portfolio','settings','feed','alerts','overview'].includes(p)){
 document.body.classList.toggle('native',phone.matches)
 $('#main').innerHTML=(!me||syncIssue||['settings','portfolio'].includes(p))?panelUser():p==='feed'?community():p==='alerts'?activity():phone.matches?homePhone().replace(amount(own.total),'$0.00').replace('— 24h','No wallet linked').replace('Top portfolios','Imported portfolios'):'<div class="dashboard-grid">'+chartPanel()+'<section class="panel">'+panelHead('Watchlist','',link('Explore','markets'))+tokenTable(marketRows().filter(t=>state.watch.has(t.id)))+'</section></div>'
 if($('#chart')){drawChart();ensureChart()}
 $$('[data-page]').forEach(el=>el.classList.toggle('active',el.dataset.page===p));updateStatus()
 }else originalRender()
 const word=$('.wordmark');if(word)word.insertAdjacentHTML('beforeend',authBar())
 $('#walletButton').outerHTML='<button id="walletButton" class="wallet-button" aria-label="Account">'+(signed?'Account':'Sign in')+'</button>'
 $('.me').style.display='none'
 if(!signed&&['portfolio','feed','alerts'].includes(p))$('#main').insertAdjacentHTML('afterbegin','<div class="guest">Preview · Local data '+authBar()+'</div>')
 if(!signed&&p==='overview')$('.cash small,.balance small')?.prepend('Preview · ')
 if(signed){
 const account=$('#accountButton')
 if(account)account.innerHTML=me?photo(me)+'<span>@'+esc(me.username)+'</span>':'My account'
 if(p==='overview'&&phone.matches&&linked(me)){
  const cash=$('.cash')
  if(cash)cash.innerHTML='<div>'+amount(own.total)+'<small>Imported · Unverified</small></div><a class="blue" href="#portfolio">Profile</a>'
 }
 $$('.follow-button[data-follow]').forEach(b=>b.remove())
 $$('#main .chip').forEach(b=>{if(b.textContent==='You')b.remove()})
 if(p==='leaderboard'){$('.myrank')?.remove();$('.stats-grid')?.remove();$$('.trader small').forEach(s=>{if(s.textContent==='You')s.remove()});$('#main').insertAdjacentHTML('afterbegin','<div class="guest">Imported portfolios · Unverified</div>')}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='walletButton'||(uid&&b.id==='accountButton')){e.stopImmediatePropagation();if(uid)location.hash='portfolio';else accountBox()}
 if(uid&&b.dataset.watch){e.stopImmediatePropagation();if(!me)return toast('Finish your profile first');mutate('watchlist',{token:b.dataset.watch},state.watch.has(b.dataset.watch))}
 if(uid&&b.dataset.follow){e.stopImmediatePropagation();info('Imported portfolio','Follow registered members in Feed → People.')}
 if(uid&&b.id==='notificationButton'){e.stopImmediatePropagation();location.hash='alerts'}
},true)
db.auth.onAuthStateChange((event,session)=>{
 const next=session?.user.id||''
 if(uid===next)return
 uid=next;generation++;me=null;people=[];posts=[];edges=[];hearts=[];replies=[];syncIssue=''
 if(!uid){location.reload();return}
 state.watch=new Set();state.following=new Set();render();setTimeout(refreshAccount,0)
})
const confirmationCode=new URL(location.href).searchParams.get('code')
if(confirmationCode){history.replaceState(null,'',location.pathname);db.auth.exchangeCodeForSession(confirmationCode).then(({error})=>error?info('Email confirmation','Try signing in with your email and password.'):location.hash='portfolio')}
render()

// Only public creation/migration events. No trade subscriptions or wallet access.
let launchSocket=null,launchState='Connecting',launchMode='New',launchRetry=0
const launches={New:[],Graduated:[]}
function launchList(){
 const arr=launches[launchMode]
 return '<div class="buttons">'+Object.keys(launches).map(k=>`<button class="${k===launchMode?'chosen':''}" onclick="launchMode='${k}';refreshLaunches()">${k}</button>`).join('')+'<small>'+launchState+'</small></div>'+arr.map(x=>`<button class="coinrow" style="display:flex;width:100%;justify-content:space-between" onclick="lookupLaunch('${x.mint}')"><span>${esc(x.name)}</span><small>${x.mint.slice(0,6)}…${x.mint.slice(-5)} ›</small></button>`).join('')+(arr.length?'':'<p>'+(launchState==='Unavailable'?'Stream unavailable. Use Solana DEX search for indexed pairs.':'Waiting for new events…')+'</p>')
}
function refreshLaunches(){if($('#launches'))$('#launches').innerHTML=launchList()}
function lookupLaunch(mint){state.marketTab='solana';state.discoverQuery=mint;state.discoverState='loading';location.hash='markets';loadDiscovery(mint)}
function pumpPage(){return '<section class="community"><div class="buttons"><a href="#overview">‹ Home</a><a href="#markets" onclick="state.marketTab=\'solana\'">Solana DEX</a></div><h2>Pump.fun</h2><p>Public launch events via PumpPortal. New tokens may take time to appear on DEX Screener.</p><div id="launches">'+launchList()+'</div></section>'}
pages.launches=mobilePages.launches=pumpPage;labels.launches='Pump.fun'
function startLaunches(){
 if(launchSocket||state.page!=='launches')return
 launchState='Connecting';refreshLaunches()
 const ws=launchSocket=new WebSocket('wss://pumpportal.fun/api/data')
 ws.onopen=()=>{if(ws!==launchSocket)return;for(const method of ['subscribeNewToken','subscribeMigration'])ws.send(JSON.stringify({method}));launchState='Connected';refreshLaunches()}
 ws.onmessage=e=>{if(ws!==launchSocket)return;let x;try{x=JSON.parse(e.data)}catch{return}
 if(x.errors||x.error){launchState='Unavailable';refreshLaunches();return}
 if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(x.mint||''))return
 const list=launches[x.txType==='migrate'||x.txType==='migration'?'Graduated':'New']
 if(list.some(t=>t.mint===x.mint))return
 list.unshift({mint:x.mint,name:String(x.symbol||x.name||'Solana token').slice(0,24)});list.splice(50);refreshLaunches()}
 ws.onclose=()=>{if(ws!==launchSocket)return;launchSocket=null;launchState='Unavailable';refreshLaunches();clearTimeout(launchRetry);launchRetry=setTimeout(startLaunches,30000)}
}
function launchRoute(){if(state.page==='launches')startLaunches();else{clearTimeout(launchRetry);const ws=launchSocket;launchSocket=null;ws?.close()}}
window.addEventListener('hashchange',launchRoute);if(location.hash==='#launches')go();launchRoute()
