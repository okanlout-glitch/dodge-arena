const Arena=(()=>{
 // The iPhone app hosts or joins natively. Its multiplayer page has its own address, see ios/DodgeArena.
 const app=window.webkit?.messageHandlers?.duel
 const address=app&&location.protocol==='dodge:'?new URLSearchParams(location.search):null
 // The free camera training of the app has that address too, because the recognition cannot be loaded from a file.
 const training=!!address&&location.pathname==='/training',joined=training?null:address
 const local=training||!!document.querySelector('script[src="duel/arena.js"]')
 // The game on a public address, for whoever follows a challenge without having the app. Leave it empty to share a challenge
 // without a link. See Camerateams.md for how the page gets there.
 const site='https://okanlout-glitch.github.io/dodge-arena/'
 const main=document.querySelector('main'),root=document.createElement('section')
 root.id='arena';main.append(root)
 const sprite=new Image();sprite.src=new URL('ball.png',document.currentScript.src).href
 let profile={name:'',label:'',style:'name'}
 const clean=s=>Array.from(String(s??'').normalize().replace(/[\p{Cc}\p{Cf}]/gu,'').trim().replace(/\s+/gu,' ')).slice(0,12).join('')
 try{
  const stored=JSON.parse(localStorage.getItem('arena-profile'))
  if(stored&&['name','custom','off'].includes(stored.style))profile={name:clean(stored.name),label:clean(stored.label),style:stored.style}
 }catch{}
 // The app's multiplayer page cannot read the menu's storage, so the menu hands the player over.
 const player=()=>JSON.stringify({...profile,color:equipped,effect,sound:Sound.level,film:filming,levels:completed(),rule:weekly?week():0})
 const print=p=>p.style==='name'?p.name:p.style==='custom'?p.label:''
 function stamp(host,word){
  let mark=host.querySelector('.print')
  if(!mark){mark=document.createElement('span');mark.className='print';host.append(mark)}
  mark.textContent=word
  mark.style.fontSize=Math.min(19,113/Math.max(1,Array.from(word).length))+'cqw'
 }
 const nicknameField='<label>Spelersnaam<input id="nickname" required autocomplete="nickname" autocapitalize="off" spellcheck="false" maxlength="12" placeholder="Bijv. Legend"></label>'
 function saveProfile(next){
  profile=next
  try{localStorage.setItem('arena-profile',JSON.stringify(profile))}catch{saved=false}
 }
 function requireName(form){
  const nick=form.querySelector('#nickname'),submit=form.querySelector('[type=submit]')
  const validate=()=>{submit.disabled=!clean(nick.value)}
  nick.addEventListener('input',validate)
  validate()
 }
 function welcome(){
  const dialog=document.createElement('dialog')
  dialog.className='names welcome'
  dialog.setAttribute('closedby','none')
  dialog.setAttribute('aria-labelledby','welcomeTitle')
  dialog.innerHTML=`<div class="eyebrow"><i class="stripes"></i> DODGE ARENA</div>
   <h2 id="welcomeTitle">Kies je naam</h2>
   <form>${nicknameField}<small>Maximaal 12 tekens. Andere spelers zien deze naam tijdens de wedstrijd.</small>
   <button class="choice hot" type="submit"><strong>Verder</strong>${icon('arrow')}</button></form>`
  root.append(dialog)
  const form=dialog.querySelector('form')
  requireName(form)
  dialog.oncancel=e=>e.preventDefault()
  form.onsubmit=e=>{
   e.preventDefault()
   const name=clean(form.querySelector('input').value)
   if(!name)return
   saveProfile({...profile,name})
   dialog.close()
   home()
  }
  dialog.showModal()
 }
 function nameButton(dest){
  return `<button class="editName" data-a="${dest}">${icon('solo')}<span><bdi class="playerName"></bdi><small></small></span><i>Wijzig</i>${icon('arrow')}</button>`
 }
 function names(dest){
  const draft={...profile}
  show(`<div class="pad names">${header(dest)}<h2>Jouw speler</h2>
   <div class="display"><span class="sample tone${equipped}"><i></i></span></div>
   <form>
    ${nicknameField}
    <small>Verplicht · maximaal 12 tekens</small>
    <h3>Tekst op je bal</h3>
    <div class="styles"><button type="button" data-style="name">Spelersnaam</button><button type="button" data-style="custom">Eigen tekst</button><button type="button" data-style="off">Geen</button></div>
    <input id="inscription" maxlength="12" aria-label="Eigen tekst" placeholder="Maximaal 12 tekens" autocapitalize="off" spellcheck="false">
    <small>Andere spelers zien je naam en baltekst in de wedstrijd.</small>
    <button class="choice hot" type="submit">${icon('check')}<strong>Opslaan</strong></button>
   </form></div>`)
  const form=root.querySelector('form'),nick=form.querySelector('#nickname'),label=form.querySelector('#inscription')
  nick.value=draft.name;label.value=draft.label
  requireName(form)
  function redraw(){
   draft.name=clean(nick.value);draft.label=clean(label.value)
   label.hidden=draft.style!=='custom'
   for(const el of form.querySelectorAll('[data-style]'))el.setAttribute('aria-pressed',el.dataset.style===draft.style)
   stamp(root.querySelector('.sample'),print(draft))
  }
  for(const el of form.querySelectorAll('[data-style]'))el.onclick=()=>{
   draft.style=el.dataset.style;redraw()
   if(!label.hidden)label.focus()
  }
  form.oninput=redraw
  form.onsubmit=e=>{
   e.preventDefault();redraw()
   if(!draft.name)return
   saveProfile(draft)
   if(dest==='multi')multi();else if(dest==='home')home();else locker()
  }
  redraw()
 }

 // The red ball in another color. The iPhone cannot filter a canvas, so there the color is laid over the ball.
 const tints=[null,['hue-rotate(222deg) saturate(1.45) brightness(1.32)','#008aff'],['hue-rotate(83deg) brightness(1.65)','#7ed600',.34],['hue-rotate(286deg) brightness(1.25)','#9a2bff',.12],
  ['hue-rotate(34deg) brightness(1.5)','#ff7a00',0,0,2],['hue-rotate(322deg) brightness(1.5) saturate(.9)','#ff4fc0',0,0,1.5],['saturate(0) brightness(1.9)','#c9d2de',0,0,1.9],['hue-rotate(64deg) brightness(2.1) saturate(.85)','#ffb800',0,0,2.1],['saturate(.12) brightness(.42)','#2a2836',0,.62]],tinted=[sprite]
 function tint(color){
  if(tinted[color])return tinted[color]
  const copy=tinted[color]=document.createElement('canvas'),[filter,over,light=0,dark=0,bright=1]=tints[color]
  copy.width=sprite.naturalWidth;copy.height=sprite.naturalHeight
  const brush=copy.getContext('2d')
  if('filter' in brush)brush.filter=filter
  brush.drawImage(sprite,0,0)
  if(!('filter' in brush)){
   brush.globalCompositeOperation='color';brush.fillStyle=over;brush.fillRect(0,0,copy.width,copy.height)
   brush.globalCompositeOperation='soft-light';brush.fillStyle='rgba(255,255,255,'+light*2+')';brush.fillRect(0,0,copy.width,copy.height)
   // Dodging with grey makes everything brighter by the same factor.
   if(bright>1){brush.globalCompositeOperation='color-dodge';const grey=Math.round(255*(1-1/bright));brush.fillStyle='rgb('+[grey,grey,grey]+')';brush.fillRect(0,0,copy.width,copy.height)}
   if(dark){brush.globalCompositeOperation='source-atop';brush.fillStyle='rgba(8,6,16,'+dark+')';brush.fillRect(0,0,copy.width,copy.height)}
  }
  return copy
 }
 // Three layers of a tail, the glow around the ball and the sparks behind it: fire, ice and lightning.
 const tails=[null,['#ff471ac9','#ff9d16','#fff5a2','#fff797','#ff7629dd','#ff340000'],['#1668ffb0','#49cfff','#effdff','#ffffff','#38c4ffcc','#0a5cff00'],['#7a2bffa0','#b06bff70','#00000000','#ffffff','#a24dffdd','#5a00ff00']]
 function flame(ctx,x,y,r,dx,dy,t,kind=effect){
  if(!kind)return
  const [outer,middle,inner,core,halo,rim]=tails[kind]
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));ctx.scale(r,r)
  const glow=ctx.createRadialGradient(0,0,.7,0,0,1.55)
  glow.addColorStop(0,core);glow.addColorStop(.42,halo);glow.addColorStop(1,rim)
  ctx.fillStyle=glow;ctx.fillRect(-1.6,-1.6,3.2,3.2)
  for(let j=0;j<3;j++){
   ctx.fillStyle=[outer,middle,inner][j]
   const w=1.1-j*.21,l=3.6-j*.68+.27*Math.sin(t*46+j)
   ctx.beginPath();ctx.moveTo(0,-w)
   ctx.bezierCurveTo(-1,-w,-2,-w*.45,-l,.24*Math.sin(t*35))
   ctx.quadraticCurveTo(-1.25,w*.95,0,w);ctx.fill()
  }
  for(let j=0;j<7;j++){
   const k=(t*4+j*.43)%1
   const u=-.9-3*k,v=(j%2?1:-1)*(.65+.45*Math.sin(j*8+k*3)),n=(kind===2?.2:.1)*(1-k)
   ctx.fillStyle=kind===1?j%2?'#ff8b26':'#ffed93':kind===2?j%2?'#8fe6ff':'#ffffff':'#e3c8ff'
   ctx.beginPath()
   // Ice breaks off in splinters.
   if(kind===2){ctx.moveTo(u-n*1.6,v);ctx.lineTo(u,v-n*.55);ctx.lineTo(u+n*1.6,v);ctx.lineTo(u,v+n*.55)}else ctx.arc(u,v,n,0,7)
   ctx.fill()
  }
  if(kind===3){
   ctx.lineJoin='miter';ctx.lineCap='round'
   // Every bolt jumps about nine times a second.
   const jump=Math.floor(t*9)
   for(let j=0;j<3;j++){
    ctx.beginPath();ctx.moveTo(-.6,(j-1)*.55)
    for(let n=1;n<7;n++)ctx.lineTo(-.6-n*.52,(j-1)*(.55+n*.05)+(n%2?1:-1)*.26*(1+Math.sin(jump*7+j*5+n*3)))
    for(const [width,color] of [[.2,'#9b45ff90'],[.075,'#ffffff']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
   }
  }
  ctx.restore()
 }
 function ball(ctx,x,y,r,turn=0,word=print(profile),color=equipped){
  ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip()
  if(sprite.naturalWidth)ctx.drawImage(tint(color),4,4,422,422,-r,-r,r*2,r*2)
  else{ctx.fillStyle='#ed182a';ctx.fill()}
  if(word&&r>=15){
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='italic 900 '+r*.38+'px system-ui'
   ctx.fillStyle='white';ctx.shadowColor='#080523';ctx.shadowBlur=r*.1;ctx.shadowOffsetY=r*.03
   ctx.fillText(word,0,0,r*1.6)
  }
  ctx.restore()
 }
 const icons={
  clock:'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9ZM12 7v5l4 2',
  heart:'M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Z',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  check:'M4 12l5 5L20 6',
  style:'M3 7h6m4 0h8M3 17h9m4 0h5M9 4h4v6H9ZM12 14h4v6h-4Z',
  back:'M20 12H4m7-7-7 7 7 7',arrow:'M5 12h14m-6-6 6 6-6 6',
  solo:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  multi:'M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M2 20v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1ZM17 4a3.5 3.5 0 0 1 0 7m2 3q4 1 3 6',
  cup:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v5m-4 2h8',
  bolt:'M13 2 4 14h7l-1 8 9-12h-7Z',
  aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01',
  pause:'M8 5v14m8-14v14',play:'M6 4v16l14-8Z',retry:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17h.1',
  loud:'M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  share:'M12 15V3m-5 5 5-5 5 5M5 13v8h14v-8',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q8 10 0 20-8-10 0-20',
  camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
 }
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
 const backdrop=`<svg class="court" viewBox="0 0 420 800" aria-hidden="true">
 <defs><linearGradient id="lines" x2="0" y2="1"><stop stop-color="#aa93ff"/><stop offset="1" stop-color="#956dff" stop-opacity=".04"/></linearGradient></defs>
 <g transform="rotate(-16 210 345)" stroke="#b09bff" opacity=".58">
 <ellipse cx="210" cy="345" rx="194" ry="78"/><ellipse cx="210" cy="345" rx="210" ry="88" stroke-dasharray="72 14 4 40"/>
 <path stroke-width="4" stroke="#dcff50" d="M22 325Q72 248 270 269M397 366Q385 400 300 413"/>
 </g><g stroke="#c5afff" opacity=".6"><path d="M0 281l106-41M0 287l87-34M354 299l66-26M31 424l68-27M337 415l83-33M349 419l55-22"/>
 <path stroke="#deff62" stroke-width="3" d="M39 201v18m-9-9h18m320 137v22m-11-11h22M75 366v14m-7-7h14"/></g>
 <g stroke="url(#lines)" opacity=".42"><path d="M0 461H420M0 470H420M0 492H420M0 533H420M0 610H420M0 732H420M0 882H420M210 461v475M150 461l-280 475M270 461l280 475M95 461l-413 475M325 461l413 475M42 461l-619 475M378 461l619 475"/></g>
 </svg>`
 const levels=[
  ['Warming-up','Groot, vast doel',55,5,30],
  ['Drie vakken','Wisselende vaste doelen',43,7,30],
  ['Zijwaarts','Bewegend doel',38,8,30],
  ['Golfslag','Omhoog en opzij',33,9,30],
  ['Finale','Snelle slalom',27,10,30],
  ['Sprint','Korte bochten',25,10,25],
  ['Achtbaan','Dubbele lus',23,10,22],
  ['Overdrive','Wisselend tempo',21,10,18]
 ]
 let stats=[],saved=true
 try{stats=JSON.parse(localStorage.getItem('arena-solo-1'))||[]}catch{saved=false}
 const record=i=>stats[i]||{best:0,last:0,runs:0,clear:false}
 const completed=()=>levels.filter((_,i)=>record(i).clear).length
 const expert=()=>[0,1,2,3].every(i=>record(i).clear)
 const unlocked=()=>completed()>=4
 const fireUnlocked=()=>completed()===levels.length
 const playable=i=>!!levels[i]&&(i<4||expert())
 // The daily challenge: one task of half a minute, the same for everybody on one date. Five tasks and eight courts take turns,
 // so it takes forty days before one comes back. Every list has a number per court, because a small and fast target is harder.
 const tasks=[
  {goals:[16,15,14,12,9,10,8,8],text:n=>`Raak ${n} doelen`,value:r=>r.hits},
  {goals:[10,9,7,5,3,4,3,3],text:n=>`Raak ${n} keer achter elkaar`,value:r=>r.combo},
  {goals:[7,5,4,3,2,2,2,2],text:n=>`Raak ${n} keer het midden`,value:r=>r.centers},
  {goals:[2500,2300,2000,1600,1000,1200,900,900],text:n=>`Haal ${n} punten`,value:r=>r.score},
  {goals:[7,7,6,6,4,5,4,4],balls:[7,8,8,8,9,9,9,9],text:(n,balls)=>`Raak ${n} doelen met ${balls} ballen`,value:r=>r.hits}
 ]
 // The day changes at the same moment everywhere, together with the online leaderboard of the day.
 const today=()=>Math.floor(new Date().getTime()/864e5)
 function challenge(day=today()){
  const court=day%levels.length,{goals,balls,text,value}=tasks[day%tasks.length]
  return {day,court,goal:goals[court],balls:balls?.[court],text:text(goals[court],balls?.[court]),value}
 }
 // day and tries belong to the latest challenge, last is the latest day that was cleared and streak how many days in a row.
 // best is the highest score of that day, which counts for the leaderboard whether the task was cleared or not.
 let daily={day:0,tries:0,last:0,streak:0,best:0}
 try{for(const [k,n] of Object.entries(JSON.parse(localStorage.getItem('arena-daily'))||{}))if(k in daily&&n>0)daily[k]=Math.floor(n)}catch{}
 const keepDaily=()=>{try{localStorage.setItem('arena-daily',JSON.stringify(daily))}catch{saved=false}}
 const met=()=>daily.last===today()
 const streak=()=>daily.last>=today()-1?daily.streak:0
 const days=n=>n===1?'1 dag':n+' dagen'
 const record24=()=>daily.day===today()?daily.best:0
 // A friend's challenge: the day it belongs to, the score to beat and a name. It comes in through a link, so it can say anything.
 let dare=null
 function challenged(text){
  const [,day,score,name]=/^(\d{1,6})\.(\d{1,5})\.(.+)$/.exec(text||'')||[]
  if(!name||day>today()||day<today()-60||score<1)return
  try{dare={day:+day,score:+score,name:clean(decodeURIComponent(name))};if(!dare.name)dare=null}catch{}
 }
 const invite=score=>site&&site+'#daag='+[today(),score,encodeURIComponent(profile.name)].join('.')
 // The online leaderboard is Apple's Game Center, so only the app has it. It ranks the sum of all level records.
 const online=app&&!joined
 const total=()=>levels.reduce((sum,_,i)=>sum+record(i).best,0)
 const report=()=>{if(online&&total())app.postMessage({do:'score',value:String(total())})}
 // What multiplayer has brought so far. In the app the phone itself keeps it, because the menu and a match each have their
 // own storage, see ios/DodgeArena/Career.swift.
 const career={wins:0,catches:0,heads:0,matches:0,dailies:0}
 try{for(const [k,n] of Object.entries(window.CAREER||JSON.parse(localStorage.getItem('arena-career'))||{}))if(k in career&&n>0)career[k]=Math.floor(n)}catch{}
 career.matches=Math.max(career.matches,career.wins)
 // Everything a player does brings experience, and with it a rank. Every rank after the first has its own ball.
 const ranks=[['Beginner',0],['Talent',150],['Prof',400],['Ster',900],['Meester',2000],['Legende',4000]]
 const worth={matches:20,wins:50,catches:5,heads:3,dailies:15}
 // A match cannot read the levels, so the menu passes on how many are cleared.
 let cleared=null
 const xp=()=>Object.entries(worth).reduce((sum,[k,n])=>sum+career[k]*n,(cleared??completed())*25)
 const rank=()=>ranks.findLastIndex(([,n])=>xp()>=n)
 const progress=()=>xp()+(ranks[rank()+1]?' / '+ranks[rank()+1][1]:'')+' XP'
 // Matches won and lost against everybody this player met, the latest first: [name, won, lost].
 let rivals=[]
 try{rivals=JSON.parse(window.RIVALS||localStorage.getItem('arena-rivals')||'[]').filter(x=>typeof x[0]==='string'&&x[1]>=0&&x[2]>=0)}catch{}
 const against=name=>rivals.find(x=>x[0]===name)||[name,0,0]
 function versus(names,won){
  for(const name of new Set(names)){
   const [,w,l]=against(name)
   rivals=[[name,w+(won?1:0),l+(won?0:1)],...rivals.filter(x=>x[0]!==name)].slice(0,40)
  }
  const text=JSON.stringify(rivals)
  if(app)app.postMessage({do:'rivals',text});else try{localStorage.setItem('arena-rivals',text)}catch{}
 }
 // Name, name in the storage, and what it takes to unlock it.
 const colors=[['Rood','red'],['Blauw','blue','levels',4],['Limoen','lime','catches',10],['Paars','purple','heads',25],
  ['Oranje','orange','rank',1],['Roze','pink','rank',2],['Zilver','silver','rank',3],['Goud','gold','rank',4],['Zwart','black','rank',5]]
 const effects=[['Geen','none'],['Vuur','fire','levels',8],['IJs','ice','wins',5],['Bliksem','bolt','wins',15]]
 const have=what=>what==='levels'?completed():what==='rank'?rank():career[what]
 const available=(list,i)=>!!list[i]&&(!list[i][2]||have(list[i][2])>=list[i][3])
 const prizes=()=>[colors,effects].flatMap(list=>list.filter(([,,what],i)=>what&&available(list,i)))
 // Returns what there is to tell about it.
 function earn(...kinds){
  const before=prizes(),was=rank()
  for(const what of kinds){career[what]++;if(app)app.postMessage({do:'earned',kind:what})}
  if(!app)try{localStorage.setItem('arena-career',JSON.stringify(career))}catch{}
  if(rank()>was)return 'Nieuwe rang: '+ranks[rank()][0]+' • zie Personalisatie'
  const prize=prizes().find(p=>!before.includes(p))?.[0]
  return prize&&'Vrijgespeeld: '+prize+' • zie Personalisatie'
 }
 // The rule of the week changes every Monday and is the same for everybody. What the rules do is in match.cjs.
 const twists=[null,['Hoofdjacht','Een treffer op het hoofd telt dubbel'],['Snelle ballen','Elke bal vliegt veel sneller'],['Schildstart','Iedereen begint met een schild'],
  ['Vangfeest','Een vangst telt dubbel'],['Vuurregen','Twee treffers op rij geven al een vuurbal'],['Alles of niets','Iedereen heeft één leven','Geraakt worden kost ook een punt']]
 const week=()=>Math.floor((today()+3)/7)%6+1
 const twist=(rule,minutes)=>{const [name,line,timed]=twists[rule];return [name,minutes&&timed||line]}
 let weekly=false
 // Whether a match may film the best hit, see clip.js.
 let filming=true
 try{filming=localStorage.getItem('arena-film')!=='off'}catch{}
 let equipped=0,effect=0
 const stored=(key,list)=>{try{const i=list.findIndex(x=>x[1]===localStorage.getItem(key));return i>0&&available(list,i)?i:0}catch{return 0}}
 equipped=stored('arena-color',colors);effect=stored('arena-effect',effects)
 if(address)try{
  const {name,label,style,color,effect:tail,sound,film,levels:done,rule}=JSON.parse(address.get('player'))
  Sound.adopt(sound);filming=film!==false;cleared=Number(done)||0;weekly=rule>0
  profile={name:clean(name),label:clean(label),style:['name','custom','off'].includes(style)?style:'name'};equipped=colors[color]?color:0;effect=effects[tail]?tail:0
 }catch{}
 function equip(color,tail=effect){
  if(!available(colors,color)||!available(effects,tail))return
  equipped=color;effect=tail
  try{localStorage.setItem('arena-effect',effects[tail][1]);localStorage.setItem('arena-color',colors[color][1])}catch{saved=false}
 }
 let run=null,raf=0,kind='ffa2',searching=false,trial=false
 const back=document.createElement('button');back.id='return';back.hidden=true;back.innerHTML=icon('back');back.setAttribute('aria-label','Hoofdmenu');main.append(back)
 function show(html){
  if(searching){searching=false;app.postMessage({do:'quiet'})}
  cancelAnimationFrame(raf);root.hidden=false;back.hidden=true
  root.innerHTML=html
  const name=root.querySelector('.playerName'),detail=root.querySelector('.editName small')
  if(name)name.textContent=profile.name
  if(detail)detail.textContent=print(profile)?'Baltekst · '+print(profile):'Geen baltekst'
 }
 const button=(act,ic,name,sub='',hot=false)=>`<button data-a="${act}" class="choice ${hot?'hot':''}">${icon(ic)}<span><strong>${name}</strong>${sub?'<small>'+sub+'</small>':''}</span>${icon('arrow')}</button>`
 const toggle=(act,ic,name,sub,on)=>`<button class="item" data-a="${act}" aria-pressed="${on}">${icon(ic)}<span><strong>${name}</strong><small>${sub}</small></span><span class="right ${on?'green':''}">${on?'Aan':'Uit'}</span></button>`
 const filmToggle=()=>toggle('film','camera','Beste treffer filmen','Bekijk en deel het na de ronde',filming)
 const header=(dest='home',title='DODGE ARENA')=>`<header><button data-a="${dest}">${icon('back')} Terug</button><span><i class="stripes"></i>${title}</span></header>`
 function home(){
  if(address)return app.postMessage({do:'stop'})
  run=null
  if(dare&&profile.name)return dared()
  show(backdrop+`<div class="pad"><header><button data-a="editHome">${icon('solo')}<bdi class="playerName"></bdi></button><button data-a="scores">${icon('cup')} Scores</button></header>
   <h1>DODGE<em>ARENA</em></h1><div class="sphere tone${equipped}"></div>
   <div class="actions">${button('levels','solo','Singleplayer',met()?'8 levels  •  Train je worp':'Nieuwe uitdaging vandaag',true)}${button('multi','multi','Multiplayer','Free for All  •  Teams')}
   <button class="choice customize" data-a="locker">${icon('style')}<strong>Personalisatie</strong>${prizes().length>seen()?'<b class="new">Nieuw</b>':icon(prizes().length?'cup':'lock')}</button></div>
   <div class="foot links"><button data-a="help">${icon('help')} Zo speel je</button><button data-a="sound">${icon(Sound.level==='off'?'mute':'loud')} ${{on:app?'Geluid en stem':'Geluid aan',quiet:app?'Alleen geluid':'Geluid aan',off:'Geluid uit'}[Sound.level]}</button><button data-a="tongues" aria-label="Taal">${icon('globe')} ${language.toUpperCase()}</button></div></div>`)
  stamp(root.querySelector('.sphere'),print(profile))
  if(!profile.name)welcome()
 }
 const rivalry=name=>{for(const el of root.querySelectorAll('.rival'))el.textContent=name}
 function dared(){
  const {day,score,name}=dare,task=challenge(day)
  show(`<div class="pad">${header()}<div class="eyebrow">DAGUITDAGING</div><h2><bdi class="rival"></bdi> daagt je uit</h2>
  <div class="heroScore">${score} PT</div><center>${task.text}</center>
  <div class="block">Je hebt 30 seconden om die score te verslaan. Je mag het zo vaak proberen als je wilt.</div>
  <div class="actions">${button('accept','play','Aannemen','',true)}${!app&&/iPhone/.test(navigator.userAgent)?'<div class="foot"><button data-a="open">'+icon('share')+' Openen in de app</button></div>':''}</div></div>`)
  rivalry(name)
 }
 function accept(){
  if(!dare)return startDaily()
  const task={...challenge(dare.day),dare};dare=null;play(task.court,task)
 }
 // How many prizes the player had when the locker was last open.
 const seen=()=>{try{return Number(localStorage.getItem('arena-seen'))||0}catch{return 9}}
 const goals={levels:n=>`Haal ${n} levels`,catches:n=>`Vang ${n} ballen in multiplayer`,heads:n=>`Gooi ${n} keer raak op het hoofd in multiplayer`,wins:n=>`Win ${n} wedstrijden in multiplayer`,rank:n=>`Bereik de rang ${ranks[n][0]}`}
 // Every language is listed by its own name, so you find yours whatever the game is set to.
 function tongues(){
  show(`<div class="pad tongues">${header()}<h2>Taal</h2><div class="list">${Object.entries({nl:'Nederlands',en:'English',de:'Deutsch',fr:'Français',es:'Español'}).map(([code,name])=>
   `<button class="item" lang="${code}" data-tongue="${code}" aria-pressed="${code===language}"><strong>${name}</strong>${code===language?icon('check'):''}</button>`).join('')}</div></div>`)
  for(const el of root.querySelectorAll('[data-tongue]'))el.onclick=()=>{
   const code=el.dataset.tongue
   if(code===language)return home()
   // The app keeps the choice for its own messages and the announcer as well, and loads the menu again.
   if(app)return app.postMessage({do:'language',code})
   try{localStorage.setItem('arena-language',code)}catch{return}
   location.reload()
  }
 }
 function locker(){
  try{localStorage.setItem('arena-seen',prizes().length)}catch{}
  const group=(title,list,key)=>`<h3>${title}</h3><div class="swatches">${list.map(([name],i)=>
   `<button data-${key}="${i}" aria-label="${name}, ${available(list,i)?'beschikbaar':'vergrendeld, bekijk voorbeeld'}" aria-pressed="${i===(key==='color'?equipped:effect)}">
    <span class="sample tone${key==='color'?i:0} fx${key==='effect'?i:0}"><i></i></span>
    ${icon(available(list,i)?'check':'lock')}${name}</button>`).join('')}</div>`
  show(`<div class="pad locker">${header()}<h2>Personalisatie</h2>
    <div class="display"><span class="sample tone0 fx0"><i></i></span></div>
    ${nameButton("editLocker")}<div class="selection" aria-live="polite"></div>
    ${group('Balkleur',colors,'color').replace('swatches','swatches many')}${group('Worpeffect',effects,'effect')}
    <div class="availability"></div></div>`)
  let color=equipped,tail=effect
  function preview(){
   root.querySelector('.display span').className='sample tone'+color+' fx'+tail
   stamp(root.querySelector('.display .sample'),print(profile))
   root.querySelector('.selection').textContent=colors[color][0]+'  /  '+(tail?effects[tail][0]:'Geen effect')
   const locked=!available(effects,tail)?effects[tail]:!available(colors,color)?colors[color]:null
   if(!locked)equip(color,tail)
   root.querySelector('.availability').innerHTML=locked?
    icon('lock')+'<span>'+goals[locked[2]](locked[3])+'<small>'+(locked[2]==='rank'?xp()+' van '+ranks[locked[3]][1]+' XP':have(locked[2])+' van '+locked[3])+' voor '+locked[0]+'</small></span>':
    icon('check')+'<span>Actief<small>Deze combinatie gebruik je in het spel.</small></span>'
  }
  for(const el of root.querySelectorAll('.swatches button'))el.onclick=()=>{
   if(el.dataset.color!==undefined)color=Number(el.dataset.color)
   else tail=Number(el.dataset.effect)
   for(const option of el.parentNode.children)option.setAttribute('aria-pressed',String(option===el))
   preview()
  }
  preview()
 }
 function levelList(scores=false){
  run=null
  show(`<div class="pad campaign">${header()}<h2>${scores?'Mijn scores':'Kies je level'}</h2>
  ${scores?rankCard():`<button class="item daily" data-a="daily">${icon('sun')}<span><strong>Daguitdaging</strong><small>${challenge().text}</small></span><span class="right ${met()?'green':''}">${met()?'✓ ':''}${streak()?days(streak()):''}${record24()?`<small>${record24()} pt</small>`:streak()?'<small>op rij</small>':''}</span>${icon('arrow')}</button>`}
  <button class="prize" data-a="locker"><span class="sample tone1 ${unlocked()?'fx1':''}"><i></i></span>
   <span>${fireUnlocked()?'Alles verdiend!':unlocked()?'Win het vuureffect':'Win de blauwe bal'}<small>${completed()} van ${unlocked()?8:4} levels gehaald</small></span>${icon(fireUnlocked()?'cup':'lock')}</button>
  <div class="list">${levels.map(([name,desc,r,goal,seconds],i)=>{
    const rec=record(i),locked=!playable(i)
    const divider=i===4?'<div class="division">Expert <span>'+(expert()?'Vrijgespeeld':'Haal eerst level 1 t/m 4')+'</span></div>':''
    return divider+`<button class="item" data-a="level${i}" ${locked?'disabled':''}><b>0${i+1}</b><span><strong>${name}</strong><small>${scores?'Laatste '+rec.last+' pt  •  '+rec.runs+'× gespeeld':desc}</small></span><span class="right ${rec.clear?'green':''}">${rec.clear?'✓ ':''}${rec.runs?rec.best+' pt':'—'}<small>${scores?'Record':goal+' raak · '+seconds+' s'}</small></span>${icon(locked?'lock':'arrow')}</button>`
  }).join('')}</div>
  <div class="foot">${scores&&online?'<button data-a="ranking">'+icon('cup')+' Online ranglijst  •  '+total()+' pt</button>':saved?local?'<button data-a="classic">'+icon('camera')+' Vrije cameratraining</button>':'Scores blijven op dit apparaat.':'Opslag uit • scores gelden tot je afsluit.'}</div></div>`)
 }
 const rankCard=()=>`<button class="item daily" data-a="ladder"><span class="sample tone${rank()&&rank()+3}"><i></i></span><span><strong>${ranks[rank()][0]}</strong><small>Rang en rivalen</small></span><span class="right">${progress()}</span>${icon('arrow')}</button>`
 function ladder(){
  const now=rank(),[,from]=ranks[now],to=ranks[now+1]?.[1],part=to?(xp()-from)/(to-from):1
  show(`<div class="pad ladder">${header('scores')}<div class="eyebrow">JOUW RANG</div><h2>${ranks[now][0]}</h2>
   <div class="bar"><i style="width:${Math.round(part*100)}%"></i></div><center>${progress()}</center>
   <div class="swatches">${ranks.map(([name,n],k)=>`<div class="${k===now?'now':''}"><span class="sample tone${k&&k+3}"><i></i></span>${icon(k<=now?'check':'lock')}<b>${name}</b><small>${n} XP</small></div>`).join('')}</div>
   <p>Wedstrijd ${worth.matches} XP, winst ${worth.wins}, level 25, daguitdaging ${worth.dailies}, vangst ${worth.catches} en hoofdtreffer ${worth.heads}.</p>
   <h3>Onderlinge stand</h3><div class="rivals">${rivals.slice(0,12).map(([,w,l])=>`<div class="${w>l?'ahead':''}"><bdi class="rival"></bdi><b>${w} – ${l}</b></div>`).join('')||'<p>Speel een wedstrijd. Daarna zie je hier hoe vaak je van iedereen wint.</p>'}</div></div>`)
  root.querySelectorAll('.rival').forEach((el,k)=>{el.textContent=rivals[k][0]})
 }
 // Three short screens before the first match with others. Swiping, dodging and catching each show themselves.
 let toured=false
 try{toured=localStorage.getItem('arena-tour')==='1'}catch{}
 const figure='<svg class="figure" aria-hidden="true" viewBox="0 0 100 200"><circle cx="50" cy="24" r="17"/><path d="M50 62v52M50 62 24 98l22 6M50 62l26 36-22 6M50 114 34 184M50 114l16 70"/></svg>'
 const lessons=[
  ['swipe','Swipe om te gooien','Swipe vanaf de bal naar een speler en laat los. Daarna kun je niet meer bijsturen.','<i class="trail"></i>'+figure+'<span class="sample tone0"><i></i></span><i class="finger"></i>'],
  ['dodge','Ontwijk de bal','Wordt de rand rood? Dan komt er een bal op je af. Stap opzij voordat hij er is.',figure+'<span class="sample tone0"><i></i></span>'],
  ['catch','Of vang hem','Tik op de bal zodra hij oplicht. Elke bal komt ergens anders aan. De gooier is dan geraakt en jij krijgt een schild.','<i class="ring"></i><span class="sample tone0"><i></i></span><i class="finger"></i>']
 ]
 let next=null
 function tour(k,then=next){
  next=then
  if(k<0)return then===multi?home():then()
  if(k===lessons.length){
   toured=true
   try{localStorage.setItem('arena-tour','1')}catch{saved=false}
   return then()
  }
  const [kind,title,line,scene]=lessons[k]
  show(`<div class="pad tour"><header><button data-tour="${k-1}">${icon('back')} Terug</button><button data-tour="${lessons.length}">Overslaan</button></header>
   <div class="scene ${kind}" aria-hidden="true">${scene}</div>
   <div class="eyebrow">STAP ${k+1} VAN ${lessons.length}</div><h2>${title}</h2><p>${line}</p>
   <div class="actions"><button class="choice hot" data-tour="${k+1}"><strong>${k<lessons.length-1?'Volgende':'Begrepen'}</strong>${icon(k<lessons.length-1?'arrow':'check')}</button></div></div>`)
  for(const el of root.querySelectorAll('[data-tour]'))el.onclick=e=>{e.stopPropagation();tour(+el.dataset.tour)}
 }
 function multi(){
  if(!app&&local&&location.protocol==='https:'){
   return show(`<div class="pad">${header()}<div class="eyebrow">MULTIPLAYER</div><h2>Speel samen</h2><div class="block">Multiplayer speel je met de app op je iPhone. In de browser kun je de levels en de daguitdaging spelen.</div><div class="actions">${button('levels','solo','Singleplayer','',true)}</div></div>`)
  }
  if(!toured)return tour(0,multi)
  if(!app)return forms()
  show(`<div class="pad">${header()}<div class="eyebrow">MULTIPLAYER</div><h2>Speel samen</h2>
  <p>Eén iPhone host het spel. De anderen doen mee.</p>${nameButton("editMulti")}<div class="list">${button('forms','multi','Spel hosten','Kies de spelvorm',true)}${button('join','aim','Meedoen','Zoek een spel in de buurt')}${filmToggle()}</div>
  <div class="block">Zet op alle iPhones wifi aan en blijf bij elkaar in de buurt. Met drie of vier spelers trek je allemaal een andere kleur shirt aan.</div>
  <div class="foot"><button data-a="help">${icon('help')} Zo speel je</button>${window.TEST?'<button data-a="report">'+icon('share')+' Testrapport</button>':''}</div></div>`)
 }
 function describe(k){
  const minutes=k.match(/time([135])$/)?.[1]
  return (k.startsWith('ffa')?'Free for All  •  '+k[3]+' spelers':'Teams  •  3 of 4 spelers')+'  •  '+(minutes?minutes+' min':'Levens')
 }
 function join(){
  show(`<div class="pad">${header('multi')}<div class="eyebrow">MEEDOEN</div><h2>Kies een spel</h2><p>Laat één iPhone een spel hosten. Het verschijnt hier vanzelf.</p><div class="list games" aria-live="polite"></div></div>`)
  searching=true;found([]);app.postMessage({do:'search'})
 }
 function found(games){
  if(!searching)return
  root.querySelector('.list').innerHTML=games.map((game,k)=>button('join-'+game.code,'multi','Spel '+game.code+(game.ar?' • proef':''),game.other?'Andere versie van de app':describe(game.kind),!k)).join('')||'<div class="block">Zoeken naar spellen…</div>'
 }
 function forms(){
  show(`<div class="pad">${header(app?'multi':'home')}<div class="eyebrow">${app?'SPEL HOSTEN':'MULTIPLAYER'}</div><h2>${app?'Kies een spelvorm':'Speel samen'}</h2>
  <p>${app?'De andere spelers hoeven niets in te stellen.':'Kies op alle telefoons dezelfde spelvorm.'}</p>${app?'':nameButton("editMulti")}<div class="list">${button('ffa','aim','Free for All','Iedereen tegen iedereen',true)}${button('teams','multi','Teams','3 of 4 spelers  •  Blauw tegen rood')}</div>
  <div class="list">${app?toggle('trial','aim','Nieuwe herkenning','Proef  •  de iPhones weten waar iedereen is, zonder scannen',trial):filmToggle()}</div>
  <div class="block">${trial?'Ga eerst naast elkaar staan en richt op dezelfde plek. Lukt het koppelen niet, dan speel je met de gewone herkenning.':'Met drie of vier spelers trek je allemaal een andere kleur shirt aan. Twee donkere shirts lijken voor de camera op elkaar.'}</div>
  <div class="foot"><button data-a="help">${icon('help')} ${app?'Zo speel je':'Verbinden via wifi'}</button></div></div>`)
 }
 let selected='teams'
 function rules(mode){
  selected=mode
  const solo=mode.startsWith('ffa')
  show(`<div class="pad">${header(solo?'ffa':app?'forms':'multi')}<div class="eyebrow">${solo?'FREE FOR ALL  /  '+mode[3]+' SPELERS':'TEAMS  /  3 OF 4 SPELERS'}</div><h2>Spelmodus</h2>
  <p>Speel met drie levens per speler of verzamel ${solo?'':'samen '}zo veel mogelijk punten.</p>
  <div class="list">${button('lives','heart','Levens',solo?'Blijf als laatste over':'Schakel beide tegenstanders uit',true)}${button('timed','clock','Hoogste score','Speel 1, 3 of 5 minuten')}${toggle('weekly','bolt','Regel van de week',twists[week()][0]+' • '+twists[week()][1],weekly)}</div>
  <div class="block">Bij Hoogste score ${solo?'krijg je':'krijgt je team'} <em>3 punten</em> voor het hoofd, <em>2</em> voor de romp of een vangst en <em>1</em> voor een arm of been. Drie treffers op rij geven een vuurbal die dubbel telt. Een vangst geeft een schild. ${solo?'':'Met drie spelers krijgt wie alleen speelt iets extra. '}Wie het eerst twee rondes wint, is kampioen.</div></div>`)
 }
 function timed(){
  const solo=selected.startsWith('ffa')
  show(`<div class="pad">${header('rules')}<div class="eyebrow">${solo?'FREE FOR ALL':'TEAMS'}  /  HOOGSTE SCORE</div><h2>Speelduur</h2>
  <p>${app?'Zo lang duurt elke ronde.':'Kies op alle telefoons dezelfde speeltijd.'}</p>
  <div class="list">${[1,3,5].map(n=>button('time'+n,'clock',n===1?'1 minuut':n+' minuten','',n===3)).join('')}</div>
  <div class="block">${solo?'De speler':'Het team'} met de meeste punten wint. Bij een gedeelde eerste plaats eindigt de ronde gelijk.</div></div>`)
 }
 function ffa(){
  show(`<div class="pad">${header(app?'forms':'multi')}<div class="eyebrow">MULTIPLAYER</div><h2>Free for All</h2><p>Met hoeveel spelers doen jullie mee?</p><div class="list">${[2,3,4].map(n=>button('ffa'+n,'multi',n+' spelers','',n===2)).join('')}</div></div>`)
 }
 function help(){
  show(`<div class="pad guide">${header()}<div class="eyebrow">SPELGIDS</div><h2>Zo speel je</h2>
  <p><b>Singleplayer</b><br>Swipe vanaf de bal naar het doel en laat los. Mik iets voor bewegende doelen. Raak het midden voor extra punten. Een misser breekt je reeks.</p>
  <p><b>Multiplayer</b><br>${app?'Eén speler kiest <em>Spel hosten</em>, de anderen kiezen <em>Meedoen</em>. Ga je even naar een andere app, dan blijft je plek een halve minuut vrij.':'Start op de computer <em>Start cameraduel.cmd</em> (Windows) of <em>Start cameraduel.command</em> (Mac). Verbind alle telefoons met dezelfde wifi, scan de QR-code en kies dezelfde spelvorm.'}</p>
  <p>Swipe vanaf de bal naar een speler. Het hele lichaam telt. Bij Hoogste score levert het hoofd de meeste punten op. Met drie of vier spelers trek je allemaal een andere kleur shirt aan en scan je eerst de gevraagde speler.</p>
  <p>Komt er een bal aan? Ontwijk hem of tik op de bal zodra hij oplicht. Vang je hem, dan is de gooier geraakt en heb jij een schild tegen één treffer. In Teams met Levens komt een uitgeschakelde teamgenoot dan terug.</p>
  <p>Drie treffers op rij geven een <em>vuurbal</em> die dubbel telt. Wie het eerst twee rondes wint, is kampioen.</p>
  <div class="actions">${button('tour','help','Bekijk de uitleg','',true)}</div>${local?'<div class="foot"><button data-a="privacy">'+icon('lock')+' Privacy</button></div>':''}</div>`)
 }
 function enter(a){
  kind=a
  if(app&&a==='classic'&&!training){
   let best=0
   try{best=localStorage.dodgeBest||0}catch{}
   return app.postMessage({do:'training',player:player(),best:String(best)})
  }
  if(app&&!joined&&a!=='classic')return app.postMessage({do:'host',kind,ar:trial?'1':'0',player:player()})
  if(local&&a!=='classic'){
   show(`<div class="pad">${header('multi')}<div class="eyebrow">LOKALE WIFI</div><h2>Verbind je spelers</h2><div class="block">Open in de projectmap <em>Start cameraduel.cmd</em> (Windows) of <em>Start cameraduel.command</em> (Mac). Scan daarna met elke telefoon de QR-code op je computer.</div><p>Kies op de telefoons Multiplayer en vervolgens ${a==='teams'?'Teams → Levens':a.startsWith('time')?'Teams → Hoogste score → '+a[4]+' min':'Free for All → '+a[3]+' spelers → '+(a.length===4?'Levens':'Hoogste score → '+a.at(-1)+' min')}.</p><div class="actions">${button('home','back','Hoofdmenu','',true)}</div></div>`)
   return
  }
  root.hidden=true;back.hidden=false
 }
 function intro(ctx){
  const txt=(s,y,size,color='white')=>{ctx.fillStyle=color;ctx.font=size+'px Dash, sans-serif';ctx.textAlign='center';ctx.fillText(T(s),210,y,380)}
  txt('MULTIPLAYER',120,25,'#d5ff3e');txt(kind.startsWith('ffa')?'FREE FOR ALL':'TEAMS',192,69)
  ball(ctx,210,313,82)
  txt(kind==='teams'?'3 OF 4 SPELERS  /  LEVENS':kind.startsWith('time')?'HOOGSTE SCORE  /  '+kind[4]+' MIN':kind[3]+' SPELERS  /  '+(kind.length===4?'LEVENS':kind.at(-1)+' MIN'),457,37)
  const [first,second]=AR.wanted?['Ga naast elkaar staan','Richt allemaal op dezelfde plek']:
   kind.startsWith('ffa2')?['Geen scan nodig','Zorg dat je tegenstander goed in beeld is']:
   ['Trek allemaal een andere kleur shirt aan','Twee donkere shirts lijken te veel op elkaar']
  txt(first,501,24);txt(second,532,22,'#cac4ff')
  // People walk around while they look at a screen.
  ctx.fillStyle='#0b0d27aa';ctx.beginPath();ctx.roundRect(28,557,364,78,16);ctx.fill()
  txt('KIJK OM JE HEEN',590,28,'#ffdf6f');txt('Speel op een vrije plek zonder obstakels',619,21)
  if(joined)txt('Spel '+joined.get('code')+(joined.get('host')==='1'?' • jij bent de host':''),676,24,'#d5ff3e')
 }
 back.onclick=()=>{
  if(cam.disabled)return
  if(local){quit.onclick();home()}else stop()
 }
 function sync(){back.hidden=!root.hidden||live||(!local&&!!game)}
 function start(i){
  if(!playable(i))return levelList()
  play(i)
 }
 function play(i,task=null){
  run={i,task,t:0,hits:0,combo:0,centers:0,score:0,throws:0,shot:null,burst:null,waiting:true}
  court()
 }
 const startDaily=()=>{const task=challenge();play(task.court,task)}
 function position(r){
  const t=r.t,h=r.hits
  switch(r.i){
   case 0:return [210,312]
   case 1:return [[114,315],[311,235],[200,402]][h%3]
   case 2:return [210+126*Math.sin(t*1.35),312]
   case 3:return [210+132*Math.sin(t*1.65),310+92*Math.sin(t*2.35)]
   case 5:return [210+145*Math.tanh(1.6*Math.sin(2.35*t)),310+109*Math.cos(2.35*t)]
   case 6:return [210+151*Math.sin(t*2.35),320+103*Math.sin(t*4.7)]
   case 7:{
    const phase=t*2.6+.58*Math.sin(2.1*t)
    return [210+155*Math.sin(phase),310+117*Math.cos(phase*1.63)]
   }
   case 4:return [210+151*Math.sin(t*2.15),312+113*Math.sin(t*3.23+.6)]
  }
 }
 function court(){
  show('<canvas width="840" height="1600" aria-label="Swipe vanaf de bal naar het doel"></canvas><button class="mini" aria-label="Pauze" data-a="pause">'+icon('pause')+'</button>')
  const field=root.querySelector('canvas'),ctx=field.getContext('2d')
  fit(field,2)
  const r=run,{task}=r,[name,,size,hits,time]=levels[r.i]
  const radius=task?Math.max(28,size):size,goal=task?task.goal:hits,seconds=task?30:time
  const over=()=>task?.balls&&r.throws>=task.balls
  r.paused=false;r.hand=null
  const xy=e=>pointIn(field,e)
  field.onpointerdown=e=>{
   if(r.shot||r.hand||r.t>=seconds||over())return
   const [x,y]=xy(e)
   if(y<535)return
   field.setPointerCapture(e.pointerId);r.hand={x,y,id:e.pointerId,tx:x,ty:y}
  }
  field.onpointermove=e=>{if(r.hand?.id===e.pointerId)[r.hand.tx,r.hand.ty]=xy(e)}
  field.onpointercancel=()=>r.hand=null
  field.onpointerup=e=>{
   const h=r.hand
   if(h?.id!==e.pointerId)return
   r.hand=null
   const [x,y]=xy(e)
   if(h.y-y<20)return
   // The first ball of a challenge makes it an attempt.
   if(task?.day===today()&&r.waiting&&!met()){if(daily.day!==task.day)Object.assign(daily,{day:task.day,tries:0,best:0});daily.tries++;keepDaily()}
   r.waiting=false;r.throws++
   const [tx,ty]=position(r)
   // Extrapolate a short flick to target depth. Longer drags give full vertical control.
   const endY=y<500?y:ty
   r.shot={x:y<500?x:210+(x-h.x)*(658-endY)/(h.y-y),y:endY,t:r.t}
   Sound.play('throw');Sound.buzz('light')
  }
  const dot=(x,y,n,col)=>{ctx.beginPath();ctx.arc(x,y,n,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
  const line=(x,y,u,v,col,width=1)=>{ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
  const label=(s,x,y,n,col='#fff',face='Dash')=>{ctx.fillStyle=col;ctx.textAlign='center';ctx.font=face==='Dash'?n+'px Dash, sans-serif':'bold '+n+'px system-ui';ctx.fillText(T(s),x,y,398)}
  const lime='#d5ff3e',aqua='#62f7ff'
  let last=performance.now()
  function frame(now){
   if(run!==r||r.paused)return
   if(!r.waiting)r.t+=(now-last)/1000
   last=now
   if(!r.shot&&(r.t>=seconds||over()&&r.t-r.burst.t>.8)){task?finishDaily():finish();return}
   ctx.clearRect(0,-edge,420,800+2*edge)
   const [x,y]=position(r)
   for(let i=-5;i<=5;i++)line(210+i*46,495,210+i*(155+edge*.36),800+edge,'#aaaaff44')
   for(let i=0;i<8;i++)line(0,495+i*i*7,420,495+i*i*7,'#aaaaff44')
   line(0,495,420,495,aqua,2)
   for(let i=0;i<5;i++)for(const sx of [0,420])line(sx,166+i*55,sx+(sx?-1:1)*32,180+i*55,'#c7acff44',5)
   label(task?T('Daguitdaging').toUpperCase():'0'+(r.i+1)+'   /   '+T(name).toUpperCase(),task?198:210,54,23)
   label(Math.ceil(Math.max(0,seconds-r.t))+' s',361,55,26,lime)
   line(30,81,390,81,'#7f74af',4);line(30,81,30+360*Math.max(0,1-r.t/seconds),81,lime,4)
   label(r.score+' PT',78,130,32);const value=task?task.value(r):r.hits
   label(value+' / '+goal,210,130,32,r.won||value>=goal?lime:aqua)
   label(task?.balls?'Nog '+(task.balls-r.throws):'×'+r.combo,341,130,32)
   if(r.i===1)for(const [u,v] of [[114,315],[311,235],[200,402]]){dot(u,v,radius,'#9886ff44');dot(u,v,radius-3,'#30235f')}
   ctx.save();ctx.shadowColor=aqua;ctx.shadowBlur=23;dot(x,y,radius,aqua);ctx.restore()
   ;['#182053','#fff','#533bb1',lime].forEach((col,k)=>dot(x,y,radius*[.88,.65,.46,.26][k],col))
   if(r.shot){
    const s=r.shot,p=Math.min(1,(r.t-s.t)/.355)
    const at=f=>[210+(s.x-210)*f,658+(s.y-658)*f-96*Math.sin(Math.PI*f)]
    if(effect)flame(ctx,...at(p),54-40*p,s.x-210,s.y-658-96*Math.PI*Math.cos(Math.PI*p),r.t)
    else for(let n=4;n>0;n--){const f=Math.max(0,p-n*.025);dot(...at(f),(54-40*f)*.8,'#ff815a45')}
    ball(ctx,...at(p),54-40*p,p*3)
    if(p===1){
     const dist=Math.hypot(s.x-x,s.y-y),hit=dist<=radius+9,center=dist<=radius*.34
     r.combo=hit?r.combo+1:0
     const points=hit?100+Math.min(5,r.combo-1)*20+(center?50:0):0
     if(hit){r.hits++;r.score+=points;if(center)r.centers++;Sound.buzz(center?'success':'heavy')}
     Sound.play(hit?center?'bullseye':'hit':'miss')
     r.burst={t:r.t,x:s.x,y:s.y,hit,msg:hit?(center?'BULLSEYE  ':'')+'+'+points:'MIS'}
     r.shot=null
     // Half a minute stays half a minute: after the goal every point still counts for the day's score.
     if(task&&!r.won&&task.value(r)>=goal){r.won=true;r.burst.msg='GEHAALD!';Sound.play('champion')}
    }
   }else if(!over()){
    if(r.hand&&r.hand.ty<535){
     ctx.setLineDash([5,9]);line(210,658,r.hand.tx,r.hand.ty,'#ffffffaa',2);ctx.setLineDash([])
    }
    dot(210,702,42,'#0e0a2680');ball(ctx,210,658,54)
   }
   if(r.burst){
    const u=(r.t-r.burst.t)/.55,b=r.burst
    if(u<1){
     ctx.save();ctx.globalAlpha=1-u
     if(b.hit)for(let j=0;j<15;j++)dot(b.x+Math.sin(j*2.4)*u*112,b.y+Math.cos(j*2.4)*u*112,4,j%2?aqua:lime)
     label(b.msg,210,558-u*30,32,b.hit?lime:'#ff9788')
     ctx.restore()
    }
   }
   if(r.waiting){
    if(task)label('Je hebt 30 seconden',210,572,16,'#e1ddff','ui')
    label(task?task.text:'Raak '+goal+' doelen in '+seconds+' seconden',210,548,task?21:18,lime,'ui')
   }
   label(r.waiting?'Swipe vanaf de bal om te starten':r.i>=2?'Mik iets voor het doel':'Swipe naar het midden',210,759,16,'#e1ddff','ui')
   raf=requestAnimationFrame(frame)
  }
  raf=requestAnimationFrame(frame)
 }
 function pause(){
  if(!run||run.paused||run.done)return
  run.paused=true
  show(`<div class="pad">${header('levels')}<div class="eyebrow">${run.task?'DAGUITDAGING':'LEVEL 0'+(run.i+1)}</div><h2>Pauze</h2><p>${run.score} punten • ${run.hits} treffers</p><div class="actions">${button('resume','play','Verder spelen','',true)}${button(run.task?'daily':'level'+run.i,'retry','Opnieuw')}<div class="foot"><button data-a="home">Hoofdmenu</button></div></div></div>`)
 }
 function finish(){
  const r=run,i=r.i,rec=record(i),clear=r.hits>=levels[i][3],best=r.score>rec.best
  r.done=true
  const hadPrize=unlocked(),hadFire=fireUnlocked()
  stats[i]={best:Math.max(r.score,rec.best),last:r.score,runs:rec.runs+1,clear:clear||rec.clear}
  try{localStorage.setItem('arena-solo-1',JSON.stringify(stats))}catch{saved=false}
  report();Sound.play(clear?'win':'buzzer');Sound.buzz(clear?'success':'heavy')
  const earned=!hadPrize&&unlocked(),earnedFire=!hadFire&&fireUnlocked()
  if(earned)equip(1)
  if(earnedFire)equip(equipped,1)
  const next=levels.findIndex((_,j)=>playable(j)&&!record(j).clear)
  const follow=clear&&playable(i+1)&&!record(i+1).clear?i+1:next
  const primary=earnedFire?button('locker','cup','Vuureffect','Verdiend en actief • Bekijk',true):
   clear&&follow>=0?button('level'+follow,'play',earned?'Naar Expert':'Volgend level','0'+(follow+1)+' • '+levels[follow][0],true):button('level'+i,'retry','Opnieuw','',true)
  show(`<div class="pad">${header('levels')}<div class="eyebrow">LEVEL 0${i+1}  /  ${T(levels[i][0]).toUpperCase()}</div><h2>${clear?'Gehaald!':'Tijd voorbij'}</h2>
  <div class="heroScore">${r.score} PT</div><center>${best?'Nieuw persoonlijk record!':'Record • '+rec.best+' pt'}</center>
  <div class="block"><div>Treffers<b>${r.hits} / ${levels[i][3]}</b></div><div>Precisie<b>${Math.round(100*r.hits/Math.max(1,r.throws))}%</b></div></div>
  <div class="actions">${primary}${earned?button('locker','cup','Blauwe bal','Verdiend en actief • Bekijk'):button('scores','cup','Mijn scores')}<div class="foot"><button data-a="share">${icon('share')} Deel je score</button><button data-a="home">Hoofdmenu</button></div></div></div>`)
  root.querySelector('[data-a=share]').onclick=()=>Share.send({
   top:'SINGLEPLAYER  •  LEVEL 0'+(i+1),title:T(levels[i][0]).toUpperCase(),big:r.score+' PT',
   rows:[{name:'Treffers',value:r.hits+' / '+levels[i][3]},{name:'Precisie',value:Math.round(100*r.hits/Math.max(1,r.throws))+'%'},{name:'Mijn record',value:record(i).best+' pt'}],
   word:print(profile),color:equipped
  },r.score+' punten in Dodge Arena. Kun jij dat verslaan?')
 }
 function finishDaily(){
  const r=run,{task}=r,{dare:rival}=task,score=r.score,live=task.day===today(),beaten=rival&&score>rival.score
  r.done=true
  const first=r.won&&live&&daily.last!==task.day,best=live&&score>daily.best
  if(first){daily.streak=daily.last===task.day-1?daily.streak+1:1;daily.last=task.day;earn('dailies')}
  if(best)daily.best=score
  if(first||best)keepDaily()
  if(best&&online)app.postMessage({do:'score',board:'daily',value:String(score),day:String(task.day)})
  const good=rival?beaten:r.won
  Sound.play(good?'win':'buzzer');Sound.buzz(good?'success':'heavy')
  const tries=daily.tries===1?'1 poging':daily.tries+' pogingen'
  const again=button(rival?'accept':'daily','retry','Opnieuw',good?'Verbeter je score':'',!good),challenge=button('share','share','Uitdagen','Daag een vriend uit',good)
  if(rival)dare=rival
  show(`<div class="pad">${header('levels')}<div class="eyebrow">DAGUITDAGING</div><h2>${rival?beaten?'Verslagen!':'Net niet':r.won?'Gehaald!':'Net niet'}</h2>
  <div class="heroScore">${score} PT</div><center>${!live?'':best?'Jouw beste score van vandaag!':'Jouw beste vandaag • '+daily.best+' pt'}</center>
  <div class="block">${rival?`<div><bdi class="rival"></bdi><b>${rival.score} pt</b></div>`:''}<div>${task.text}<b>${r.won?'✓':task.value(r)+' / '+task.goal}</b></div>${live&&r.won?`<div>Gelukt in<b>${tries}</b></div><div>Dagen op rij<b>${daily.streak}</b></div>`:''}</div>
  <div class="actions">${good?challenge+again:again+(live&&score?challenge:'')}<div class="foot">${online?'<button data-a="ranktoday">'+icon('cup')+' Dagranglijst</button>':''}<button data-a="home">Hoofdmenu</button></div></div></div>`)
  if(rival)rivalry(rival.name)
  const send=root.querySelector('[data-a=share]'),top=live?daily.best:score
  if(send)send.onclick=()=>Share.send({
   top:'DAGUITDAGING',title:'VERSLA MIJ!',big:top+' PT',
   rows:[{name:task.text,value:r.won||met()?'✓':'–'},...live&&streak()?[{name:'Dagen op rij',value:String(streak())}]:[]],word:print(profile),color:equipped
  },'Ik haalde '+top+' punten in de daguitdaging van Dodge Arena. Kun jij dat verslaan?',live?invite(top):'')
 }
 root.onclick=e=>{
  const a=e.target.closest('button')?.dataset.a
  if(!a)return
  if(a==='editHome')return names('home')
  // Leaving a challenge is done with any other button.
  if(dare&&!['accept','open','share'].includes(a))dare=null
  if(a.startsWith('level')&&a!=='levels')return start(+a.slice(-1))
  if(a.startsWith('join-')){
   return app.postMessage({do:'join',code:a.slice(5),player:player()})
  }
  if(/^ffa[234]$/.test(a)||a==='teams')return rules(a)
  if(/^time[135]$/.test(a))return enter(selected==='teams'?a:selected+a)
  const actions={home,share(){},sound:()=>{
   const steps=app?['on','quiet','off']:['on','off']
   Sound.set(steps[(steps.indexOf(Sound.level)+1)%steps.length]);Sound.say(T('De omroeper staat aan'));home()
  },ranking:()=>app.postMessage({do:'ranking'}),report:()=>app.postMessage({do:'shareReport'}),privacy:()=>{location.href='privacy.html?menu'},ranktoday:()=>app.postMessage({do:'ranking',board:'daily'}),ladder,accept,open:()=>{location.href='dodgearena://daag/'+[dare.day,dare.score,encodeURIComponent(dare.name)].join('.')},weekly:()=>{weekly=!weekly;rules(selected)},locker,tongues,rules:()=>rules(selected),timed,lives:()=>enter(selected),editLocker:()=>names('locker'),editMulti:()=>names('multi'),levels:()=>levelList(),daily:startDaily,scores:()=>levelList(true),multi,forms,join,ffa,help,tour:()=>tour(0,help),trial:()=>{trial=!trial;forms()},film:()=>{filming=!filming;try{localStorage.setItem('arena-film',filming?'on':'off')}catch{saved=false};app?multi():forms()},pause,resume:court}
  if(actions[a])actions[a]();else enter(a)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 // A challenge comes in with the address of the page, or from the app when somebody opened a link there.
 const arrive=()=>{const found=/^#daag=(.+)$/.exec(location.hash);if(found){challenged(found[1]);history.replaceState(null,'',location.pathname+location.search)}}
 if(!address){arrive();challenged(window.DARE);addEventListener('hashchange',()=>{arrive();if(dare)home()})}
 if(joined)enter(joined.get('kind'));else if(training)enter('classic');else{home();report()}
 return {get identity(){return encodeURIComponent(JSON.stringify([profile.name,print(profile),equipped,effect]))},get open(){return !root.hidden},get kind(){return kind},get filming(){return filming},get rule(){return weekly?joined?JSON.parse(joined.get('player')).rule:week():0},get rank(){return {name:ranks[rank()][0],progress:progress()}},twist,against,versus,home,ball,flame,intro,sync,found,describe,earn}
})()

