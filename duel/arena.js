const Arena=(()=>{
 // The iPhone app hosts or joins natively. Its multiplayer page has its own address, see ios/DodgeArena.
 const app=window.webkit?.messageHandlers?.duel
 // The survival mode has its own page. It uses the player, the ball and the screens from here, see survive.js.
 const surviving=document.documentElement.dataset.page==='survive'
 const address=surviving||app&&location.protocol==='dodge:'?new URLSearchParams(location.search):null
 // The free camera training of the app has that address too, because the recognition cannot be loaded from a file.
 const training=!!address&&location.pathname==='/training'
 const joined=training||surviving?null:address
 const local=training||surviving||!!document.querySelector('script[src="duel/arena.js"]')
 // The game on a public address, for whoever follows a challenge without having the app. Leave it empty to share a challenge
 // without a link. See Camerateams.md for how the page gets there.
 const site='https://okanlout-glitch.github.io/dodge-arena/'
 const main=document.querySelector('main'),root=document.createElement('section')
 root.id='arena';main.append(root)
 // Safari ignores the page when it says it may not be enlarged, so two thumbs at once are stopped here.
 document.addEventListener('gesturestart',e=>e.preventDefault())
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
 // The balls from the shop are painted from nothing: lava with cracks, a galaxy with stars and black with lines of neon light.
 function painted(color){
  const copy=document.createElement('canvas'),b=copy.getContext('2d'),[light,base,dark]=[['#ff9a3d','#7a1408','#1b0204'],['#a26bff','#2a1470','#070320'],['#3a4660','#0d1322','#020409']][color-9]
  copy.width=copy.height=430;b.translate(215,215);b.beginPath();b.arc(0,0,211,0,7);b.clip()
  const shade=b.createRadialGradient(-70,-85,15,0,0,225);shade.addColorStop(0,light);shade.addColorStop(.5,base);shade.addColorStop(1,dark);b.fillStyle=shade;b.fillRect(-215,-215,430,430)
  // The same numbers every time, so a ball looks the same on every phone.
  let seed=color*7919;const chance=()=>(seed=seed*16807%2147483647)/2147483647
  const line=(w,col,draw)=>{b.lineWidth=w;b.strokeStyle=col;b.lineCap=b.lineJoin='round';b.beginPath();draw();b.stroke()}
  if(color===9){
   const cracks=Array.from({length:9},()=>{let x=chance()*380-190,y=chance()*380-190,a=chance()*7;return Array.from({length:7},()=>{const at=[x,y];a+=chance()*1.8-.9;x+=Math.cos(a)*46;y+=Math.sin(a)*46;return at})})
   for(const [w,col] of [[26,'#ff3d0050'],[13,'#ff7a1a'],[5,'#fff0a0']])line(w,col,()=>{for(const list of cracks)list.forEach(([x,y],k)=>k?b.lineTo(x,y):b.moveTo(x,y))})
  }else if(color===10){
   for(const [x,y,r,col] of [[-60,50,150,'#ff4fc070'],[80,-40,140,'#3f8dff70'],[20,110,100,'#8b3dff90']]){const cloud=b.createRadialGradient(x,y,0,x,y,r);cloud.addColorStop(0,col);cloud.addColorStop(1,col.slice(0,7)+'00');b.fillStyle=cloud;b.fillRect(-215,-215,430,430)}
   for(let k=0;k<90;k++){b.fillStyle='rgba(255,255,255,'+(.35+chance()*.65)+')';b.beginPath();b.arc(chance()*420-210,chance()*420-210,1+chance()*chance()*7,0,7);b.fill()}
  }else for(const [w,col] of [[16,'#d5ff3e40'],[6,'#d5ff3e']])line(w,col,()=>{
   for(const k of [-.8,-.4,0,.4,.8]){b.moveTo(0,-212);b.ellipse(0,0,Math.abs(k)*212+.5,212,0,-Math.PI/2,k<0?-Math.PI*1.5:Math.PI/2,k<0)}
   for(const k of [-.6,0,.6]){const w=212*Math.sqrt(1-k*k);b.moveTo(-w,k*212);b.quadraticCurveTo(0,k*212+34,w,k*212)}
  })
  const gloss=b.createRadialGradient(-75,-95,5,-75,-95,120);gloss.addColorStop(0,'#ffffff80');gloss.addColorStop(1,'#ffffff00');b.fillStyle=gloss;b.fillRect(-215,-215,430,430)
  return copy
 }
 function tint(color){
  if(tinted[color])return tinted[color]
  if(color>8)return tinted[color]=painted(color)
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
 const tails=[null,['#ff471ac9','#ff9d16','#fff5a2','#fff797','#ff7629dd','#ff340000'],['#1668ffb0','#49cfff','#effdff','#ffffff','#38c4ffcc','#0a5cff00'],['#7a2bffa0','#b06bff70','#00000000','#ffffff','#a24dffdd','#5a00ff00'],
  ['#ff3d6a70','#ffd23e70','#3effb870','#ffffff','#ffffffa0','#b04dff00'],['#ffb40050','#ffd95c60','#00000000','#fff6c8','#ffc83ccc','#ff9d0000']]
 function flame(ctx,x,y,r,dx,dy,t,kind=effect){
  if(!kind)return
  const [outer,middle,inner,core,halo,rim]=tails[kind]
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));ctx.scale(r,r)
  // Six bands of color, waving behind the ball.
  if(kind===4){
   ;['#ff3d5a','#ff9a2e','#ffe23e','#3ee67a','#3ea8ff','#a45cff'].forEach((color,j)=>{
    const v=(j-2.5)*.31,sway=n=>.09*Math.sin(t*22-n*1.7)
    ctx.fillStyle=color;ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(0,v-.16)
    for(let n=1;n<7;n++)ctx.lineTo(-n*.62,(v-.16)*(1-n*.06)+sway(n))
    for(let n=6;n>=0;n--)ctx.lineTo(-n*.62,(v+.16)*(1-n*.06)+sway(n));ctx.fill()
   });ctx.globalAlpha=1
  }
  const glow=ctx.createRadialGradient(0,0,.7,0,0,1.55)
  glow.addColorStop(0,core);glow.addColorStop(.42,halo);glow.addColorStop(1,rim)
  ctx.fillStyle=glow;ctx.fillRect(-1.6,-1.6,3.2,3.2)
  if(kind!==4)for(let j=0;j<3;j++){
   ctx.fillStyle=[outer,middle,inner][j]
   const w=1.1-j*.21,l=3.6-j*.68+.27*Math.sin(t*46+j)
   ctx.beginPath();ctx.moveTo(0,-w)
   ctx.bezierCurveTo(-1,-w,-2,-w*.45,-l,.24*Math.sin(t*35))
   ctx.quadraticCurveTo(-1.25,w*.95,0,w);ctx.fill()
  }
  for(let j=0;j<7;j++){
   const k=(t*4+j*.43)%1
   const u=-.9-3*k,v=(j%2?1:-1)*(.65+.45*Math.sin(j*8+k*3)),n=(kind===2?.2:.1)*(1-k)
   ctx.fillStyle=kind===1?j%2?'#ff8b26':'#ffed93':kind===2?j%2?'#8fe6ff':'#ffffff':kind>3?j%2?'#fff3b0':'#ffc83c':'#e3c8ff'
   ctx.beginPath()
   if(kind===5)for(let q=0;q<10;q++){const a=q*Math.PI/5+k*4,m=(q%2?.17:.4)*(1-k*.7);ctx.lineTo(u+Math.cos(a)*m,v*.8+Math.sin(a)*m)}else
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
  shield:'M12 2 20 5v7c0 5-3 8-8 10-5-2-8-5-8-10V5Z',flame:'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-2 2-5 1-9Z',
  ice:'M12 2v20M3 7l18 10M21 7 3 17M9 3l3 3 3-3M9 21l3-3 3 3M3 11l4-1-1-4M21 13l-4 1 1 4M3 13l4 1-1 4M21 11l-4-1 1-4',
  magnet:'M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0ZM4 7h5m6 0h5',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7l1.5 3.4 3.5.3-2.7 2.4.9 3.6L12 14.800l-3.200 1.900.9-3.600L7 10.700l3.500-.3Z',
  hand:'M7 21c-3-2-4-6-5-9l2-1 3 3V5q1.500-2 3 0v6-8q1.500-2 3 0v8-7q1.500-2 3 0v8-5q1.500-1.500 3 0v7c0 4-2 7-5 7Z',
  twice:'M14 9a5.500 5.500 0 1 1-11 0 5.500 5.500 0 1 1 11 0M15 9.500a5.500 5.500 0 1 1-5 5',three:'M9 7a3.500 3.500 0 1 1 6 0 3.500 3.500 0 0 1-6 0M9.500 16a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0M21.500 16a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0',
  bounce:'M2 7l5 11 5-9 4 9 3-5M22 9a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0',ball:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M3 12h18M5.500 6q6.500 6 0 12M18.500 6q-6.500 6 0 12',
  shop:'M5 8h14l1 13H4ZM8 10V7a4 4 0 0 1 8 0v3',up:'M12 21V4m-7 7 7-7 7 7',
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
 // The day changes at the same moment everywhere, together with the online leaderboard of the day and the quests.
 const {today}=Quests
 function challenge(day=today()){
  const court=day%levels.length,{goals,balls,text,value}=tasks[day%tasks.length]
  return {day,court,goal:goals[court],balls:balls?.[court],text:text(goals[court],balls?.[court]),value}
 }
 // day and tries belong to the latest challenge, last is the latest day that was cleared and streak how many days in a row.
 // best is the highest score of that day, which counts for the leaderboard whether the task was cleared or not. rest is the latest
 // day that was skipped without losing the row, see quests.js.
 let daily={day:0,tries:0,last:0,rest:0,streak:0,best:0}
 try{for(const [k,n] of Object.entries(JSON.parse(localStorage.getItem('arena-daily'))||{}))if(k in daily&&n>0)daily[k]=Math.floor(n)}catch{}
 const keepDaily=()=>{try{localStorage.setItem('arena-daily',JSON.stringify(daily))}catch{saved=false}}
 const met=()=>daily.last===today()
 const streak=()=>Quests.alive(daily)?daily.streak:0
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
 const career={wins:0,catches:0,heads:0,matches:0,dailies:0,waves:0}
 try{for(const [k,n] of Object.entries(window.CAREER||JSON.parse(localStorage.getItem('arena-career'))||{}))if(k in career&&n>0)career[k]=Math.floor(n)}catch{}
 career.matches=Math.max(career.matches,career.wins)
 // Everything a player does brings experience, and with it a rank. Every rank after the first has its own ball.
 const ranks=[['Beginner',0],['Talent',150],['Prof',400],['Ster',900],['Meester',2000],['Legende',4000]]
 const worth={matches:20,wins:50,catches:5,heads:3,dailies:15,waves:4}
 // Coins for the shop, on top of what the survival mode brings.
 const wages={matches:15,wins:25,dailies:25}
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
  ['Oranje','orange','rank',1],['Roze','pink','rank',2],['Zilver','silver','rank',3],['Goud','gold','rank',4],['Zwart','black','rank',5],
  // From here on they are for sale, see looks in purse.js.
  ...Purse.looks.ball.map(x=>[x.name,x.id,'ball',x.id])]
 const effects=[['Geen','none'],['Vuur','fire','levels',8],['IJs','ice','wins',5],['Bliksem','bolt','wins',15],...Purse.looks.tail.map(x=>[x.name,x.id,'tail',x.id])]
 const sold=what=>what==='ball'||what==='tail'
 const have=what=>what==='levels'?completed():what==='rank'?rank():career[what]
 const available=(list,i)=>!!list[i]&&(!list[i][2]||(sold(list[i][2])?Purse.owns(list[i][2],list[i][3]):have(list[i][2])>=list[i][3]))
 const prizes=()=>[colors,effects].flatMap(list=>list.filter(([,,what],i)=>what&&!sold(what)&&available(list,i)))
 // The quests of the day pay coins, so only the app has them. What was finished waits here for the next screen that shows it.
 let finished=[]
 function quest(kind,n){
  const won=app?Quests.count(kind,n):[]
  finished.push(...won)
  return won
 }
 const questLine=won=>(won.length>1?'Alle dagopdrachten gehaald':'Dagopdracht gehaald')+' • +'+won.reduce((sum,x)=>sum+x.coins,0)+' munten'
 // Returns what there is to tell about it.
 function earn(...kinds){
  const before=prizes(),was=rank(),won=kinds.flatMap(kind=>quest(kind))
  for(const what of kinds){career[what]++;if(app)app.postMessage({do:'earned',kind:what})}
  const coins=app?Purse.earn(kinds.reduce((sum,k)=>sum+(wages[k]||0),0)):0
  if(!app)try{localStorage.setItem('arena-career',JSON.stringify(career))}catch{}
  if(rank()>was)return 'Nieuwe rang: '+ranks[rank()][0]+' • zie Personalisatie'
  const prize=prizes().find(p=>!before.includes(p))?.[0]
  return prize?'Vrijgespeeld: '+prize+' • zie Personalisatie':won.length?questLine(won):coins?'+'+coins+' munten':undefined
 }
 // What is within reach after a game, the closest first: {icon, text, value, part}, with part from 0 to 1. Some goals only matter on
 // one screen: a round of the survival mode ({wave, score, record, top}), the levels or the row of days. A match
 // shows the rank itself, and only the quests that it counts for.
 const several=(n,one,more)=>n+' '+(n===1?one:more)
 function near({round,solo,row,match}={}){
  const out=[],put=(icon,text,value,part,level=1)=>out.push({icon,text,value,part:Math.max(0,Math.min(1,part)),level})
  if(app){
   for(const q of Quests.list())if(!q.done&&(!match||['catches','heads'].includes(q.kind)))put(q.icon,q.text,q.got+' / '+q.goal,q.got/q.goal)
   const want=Purse.wish()
   if(want)put('coin',want.short?'Nog '+several(want.short,'munt','munten')+' tot':'Genoeg munten voor',want.name,1-want.short/want.price,want.level)
   if(row&&streak()){const to=Quests.steps(streak()).find(n=>n>streak());put('sun','Nog '+several(to-streak(),'dag','dagen')+' op rij tot',Quests.prize(to)+' munten',streak()/to)}
  }
  if(round?.record){
   const {wave,score,record,top}=round
   if(wave<record)put('flame','Nog '+several(record-wave,'golf','golven')+' tot je record','Golf '+record,wave/record)
   else if(score<top)put('flame','Nog '+several(top-score,'punt','punten')+' tot je record',String(top),score/top)
  }
  if(solo&&!fireUnlocked()){const to=unlocked()?8:4;put('aim','Nog '+several(to-completed(),'level','levels')+' tot',unlocked()?'Vuur':'Blauw',completed()/to)}
  const [,from]=ranks[rank()],up=ranks[rank()+1]
  if(up&&!match)put('cup','Nog '+(up[1]-xp())+' XP tot',up[0],(xp()-from)/(up[1]-from))
  return out.sort((a,b)=>b.part-a.part)
 }
 const numeral=level=>level>1?'<i> '+'I'.repeat(level)+'</i>':''
 // The quests that were just finished and after that the closest goals, at most so many lines together.
 function goalBlock(most,where){
  // All three in one go is a single line with everything they brought.
  if(finished.length>3)finished=[{...finished.at(-1),coins:finished.reduce((sum,x)=>sum+x.coins,0)}]
  const rows=[...finished.map(x=>({icon:'check',text:x.text,value:'+'+x.coins,part:1,won:true})),...near(where)].slice(0,Math.max(most,Math.min(finished.length,most+1)))
  finished=[]
  return rows.length?`<div class="block goals">${rows.map(x=>`<div class="${x.won?'won':''}">${icon(x.icon)}<span>${x.text}<i class="bar"><i style="width:${Math.round(x.part*100)}%"></i></i></span><b>${x.won?'<i class="coin"></i>':''}${x.value}${numeral(x.level)}</b></div>`).join('')}</div>`:''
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
 if(address?.get('player'))try{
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
  if(address)return app?.postMessage({do:'stop'})
  run=null
  if(dare&&profile.name)return dared()
  const open=app?todo():0
  show(backdrop+`<div class="pad"><header><button data-a="editHome">${icon('solo')}<bdi class="playerName"></bdi></button><button data-a="scores">${icon('cup')} Scores</button></header>
   <h1>DODGE<em>ARENA</em></h1><div class="sphere tone${equipped}"></div>
   <div class="actions">${app?button('solo','solo','Singleplayer',open?'Nog '+several(open,'dagopdracht','dagopdrachten')+' vandaag':'Overleven  •  Levels  •  Dagelijks',true):button('levels','solo','Singleplayer',met()?'8 levels  •  Train je worp':'Nieuwe uitdaging vandaag',true)}${button('multi','multi','Multiplayer','Free for All  •  Teams')}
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
  const group=(title,list,key)=>`<h3>${title}</h3><div class="swatches">${list.map((x,i)=>[x[0],i,x[2]]).filter(([,,what])=>app||!sold(what)).map(([name,i])=>
   `<button data-${key}="${i}" aria-label="${name}, ${available(list,i)?'beschikbaar':'vergrendeld, bekijk voorbeeld'}" aria-pressed="${i===(key==='color'?equipped:effect)}">
    <span class="sample tone${key==='color'?i:0} fx${key==='effect'?i:0}"><i></i></span>
    ${icon(available(list,i)?'check':'lock')}${name}</button>`).join('')}</div>`
  show(`<div class="pad locker">${header()}<h2>Personalisatie</h2>
    <div class="display"><span class="sample tone0 fx0"><i></i></span></div>
    ${nameButton("editLocker")}<div class="selection" aria-live="polite"></div>
    ${group('Balkleur',colors,'color').replace('swatches','swatches '+(app?'six':'many'))}${group('Worpeffect',effects,'effect').replace('swatches','swatches '+(app?'six':''))}
    <div class="availability"></div></div>`)
  let color=equipped,tail=effect
  function preview(){
   root.querySelector('.display span').className='sample tone'+color+' fx'+tail
   stamp(root.querySelector('.display .sample'),print(profile))
   root.querySelector('.selection').textContent=colors[color][0]+'  /  '+(tail?effects[tail][0]:'Geen effect')
   const locked=!available(effects,tail)?effects[tail]:!available(colors,color)?colors[color]:null
   if(!locked)equip(color,tail)
   root.querySelector('.availability').innerHTML=locked?
    sold(locked[2])?icon('shop')+'<span>Te koop in de winkel<small>'+Purse.price(locked[2],locked[3])+' munten voor '+locked[0]+'</small></span>':icon('lock')+'<span>'+goals[locked[2]](locked[3])+'<small>'+(locked[2]==='rank'?xp()+' van '+ranks[locked[3]][1]+' XP':have(locked[2])+' van '+locked[3])+' voor '+locked[0]+'</small></span>':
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
 // ---- The survival mode, only in the app: the menu, what goes along, and the shop. See purse.js for what everything does.
 const purse=dest=>`<header><button data-a="${dest}">${icon('back')} Terug</button><span class="coins"><i class="coin"></i>${Purse.state.coins}</span></header>`
 const using=new Set()
 let aisle='gear',origin='solo'
 function solo(){
  run=null;origin='solo'
  const {wave}=Purse.state
  show(`<div class="pad solo">${purse('home')}<div class="eyebrow">SINGLEPLAYER</div><h2>Speel alleen</h2>
   <button class="item daily" data-a="quests">${icon('check')}<span><strong>Dagopdrachten</strong><small>${todo()?3-todo()+' van 3 gehaald':'Alles gehaald vandaag'}</small></span><span class="right">${Quests.list().map(q=>`<i class="dot ${q.done?'on':''}"></i>`).join('')}</span>${icon('arrow')}</button><div class="list">
   ${button('survival','flame','Overleven',wave?'Record  •  golf '+wave:'Ontwijk spelers op drones',true)}${button('daily','sun','Daguitdaging',met()?'Vandaag gehaald':challenge().text)}${button('levels','aim','Levels',completed()+' van 8 levels gehaald')}${button('shop','shop','Winkel','Items, ballen en dansjes')}</div>
   ${Crew.picture('ploeg','class="lineup"')}<div class="foot"><button data-a="scores">${icon('cup')} Mijn scores</button></div></div>`)
 }
 // The daily challenge may have been cleared before its quest was there, for instance in an earlier version of the app.
 const todo=()=>{if(met())quest('dailies');return Quests.left()}
 // The reminder is one of these hours, or 0 for none. The iPhone plans it, see ios/DodgeArena/Reminder.swift.
 let remind=Number(window.REMIND)||0
 function quests(){
  run=null;todo();finished=[]
  const n=streak(),steps=Quests.steps(n),rested=n>0&&Quests.rested(daily,today())
  show(`<div class="pad quests">${purse('solo')}<div class="eyebrow">VANDAAG</div><h2>Dagopdrachten</h2>
   <div class="list">${Quests.list().map(q=>`<button class="item ${q.done?'done':''}" data-a="${q.go}">${icon(q.done?'check':q.icon)}<span>${q.text}<i class="bar"><i style="width:${Math.round(100*q.got/q.goal)}%"></i></i></span><span class="right">${q.done?'✓':q.got+' / '+q.goal}<small><i class="coin"></i>${Quests.pay}</small></span></button>`).join('')}</div>
   <div class="bonus ${Quests.left()?'':'done'}"><span>${Quests.left()?'Haal ze alle drie':'Alle drie gehaald'}</span><b><i class="coin"></i>+${Quests.extra}</b></div>
   <h3>Dagen op rij</h3><div class="streak"><strong>${n}</strong><div class="steps">${steps.map(x=>`<span class="${n>=x?'done':''}"><b>${n>=x?'✓':x}</b><small><i class="coin"></i>${Quests.prize(x)}</small></span>`).join('')}</div></div>
   <p>${rested?'Gisteren was je rustdag. Je reeks loopt vandaag door.':'Haal elke dag de daguitdaging. Eén dag per week overslaan mag.'}</p>
   <h3>Herinnering</h3><div class="styles">${[0,16,18,20].map(h=>`<button data-a="remind${h}" aria-pressed="${h===remind}">${h?h+':00':'Uit'}</button>`).join('')}</div>
   <p>Hooguit één per dag, en alleen als je nog niet speelde.</p></div>`)
 }
 // The app answers after the iPhone asked whether it may, because that can be refused.
 function reminding(hour){remind=hour;if(root.querySelector('.quests'))quests()}
 function survival(){
  run=null;origin='survival'
  const {wave,score,worn,extras}=Purse.state,ware=id=>Purse.gear.find(x=>x.id===id)
  for(const id of using)if(!extras[id])using.delete(id)
  show(`<div class="pad survival">${purse('solo')}<div class="eyebrow">OVERLEVEN</div><h2>Hoe ver kom jij?</h2>
   <p>${wave?'Record  •  golf '+wave+'  •  '+score+' punten':'Spelers op drones vliegen om je heen en gooien naar je. Ontwijk, vang en gooi terug.'}</p>
   <h3>Neem drie items mee</h3><div class="slots">${Array.from({length:Purse.most},(_,k)=>worn[k]?`<button data-a="item-gear-${worn[k]}">${icon(ware(worn[k]).icon)}<b>${ware(worn[k]).name}</b>${pips(worn[k])}</button>`:`<button class="empty" data-a="shop">${icon('shop')}<b>Kies een item</b></button>`).join('')}</div>
   <h3>Voor dit potje</h3><div class="list">${Purse.extras.map(({id,name,icon:ic,text})=>`<button class="item" data-a="${extras[id]?'use-':'item-extra-'}${id}" aria-pressed="${using.has(id)}">${icon(ic)}<span><strong>${name}</strong><small>${text}</small></span><span class="right ${using.has(id)?'green':''}">${extras[id]?using.has(id)?'Aan':'Uit':'<i class="coin"></i>'+Purse.price('extra',id)}${extras[id]?`<small>Nog ${extras[id]}</small>`:''}</span></button>`).join('')}</div>
   <div class="actions">${button('survive','play','Beginnen','',true)}</div></div>`)
 }
 const pips=id=>{const n=Purse.gear.find(x=>x.id===id).levels.length,own=Purse.state.gear[id]||0;return n>1?'<span class="pips">'+Array.from({length:n},(_,k)=>`<i class="${k<own?'on':''}"></i>`).join('')+'</span>':''}
 const cost=(kind,id)=>{const n=Purse.price(kind,id);return n?`<i class="coin"></i>${n}`:'✓'}
 function shop(tab=aisle){
  aisle=tab
  const row=(kind,{id,name,icon:ic,text,levels})=>{
   const own=kind==='gear'?Purse.state.gear[id]||0:Purse.state.extras[id],worn=Purse.state.worn.includes(id)
   return `<button class="item ${worn?'worn':''}" data-a="item-${kind}-${id}">${icon(ic)}<span><strong>${name}</strong><small>${text||levels[Math.min(own,levels.length-1)]}</small></span><span class="right">${cost(kind,id)}${kind==='gear'?pips(id):own?`<small>Nog ${own}</small>`:''}</span></button>`
  }
  const looks=(title,kind,sample)=>`<h3>${title}</h3><div class="swatches">${Purse.looks[kind].map(x=>`<button data-a="item-${kind}-${x.id}" aria-pressed="${active(kind,x.id)}">${sample(x.id)}${Purse.owns(kind,x.id)?icon('check'):''}${x.name}${Purse.owns(kind,x.id)?'':`<small><i class="coin"></i>${x.price}</small>`}</button>`).join('')}</div>`
  show(`<div class="pad shop">${purse(origin)}<h2>Winkel</h2><div class="styles">${[['gear','Items'],['extra','Eén potje'],['looks','Uiterlijk']].map(([id,name])=>`<button data-a="aisle-${id}" aria-pressed="${id===tab}">${name}</button>`).join('')}</div>
   <div class="shelf">${tab==='gear'?`<div class="list">${Purse.gear.map(x=>row('gear',x)).join('')}</div>`:tab==='extra'?`<div class="list">${Purse.extras.map(x=>row('extra',x)).join('')}</div><div class="block">Deze items zijn na één potje op. Zet ze aan voordat je begint.</div>`:
    looks('Ballen','ball',id=>sampleOf('ball',id))+looks('Worpsporen','tail',id=>sampleOf('tail',id))+looks('Luiken','hatch',id=>sampleOf('hatch',id))+looks('Juichdansjes','dance',id=>sampleOf('dance',id))}</div>
   <div class="foot">${tab==='looks'?'Ballen en sporen gebruik je overal.':'Items werken alleen in Overleven.'}</div></div>`)
 }
 const index=(kind,id)=>(kind==='ball'?colors:effects).findIndex(x=>x[2]===kind&&x[3]===id)
 const active=(kind,id)=>kind==='ball'?equipped===index(kind,id):kind==='tail'?effect===index(kind,id):Purse.state[kind]===id
 const sampleOf=(kind,id)=>kind==='ball'?`<span class="sample tone${index(kind,id)}"><i></i></span>`:kind==='tail'?`<span class="sample tone0 fx${index(kind,id)}"><i></i></span>`:kind==='hatch'?Crew.picture('luik-'+id):Crew.dance(id)
 // One item with all its levels. Buying asks for a second tap here, so nobody buys by accident.
 function item(kind,id){
  const list=kind==='gear'?Purse.gear:kind==='extra'?Purse.extras:Purse.looks[kind],x=list.find(x=>x.id===id),n=Purse.price(kind,id),own=Purse.owns(kind,id),short=n-Purse.state.coins
  const what={gear:'ITEM',extra:'EÉN POTJE',ball:'BAL',tail:'WORPSPOOR',hatch:'LUIK',dance:'JUICHDANSJE'}[kind],level=Purse.state.gear[id]||0
  const {worn}=Purse.state,on=worn.includes(id)
  show(`<div class="pad ware">${purse('shop')}<div class="display">${kind==='gear'||kind==='extra'?'<span class="badge">'+icon(x.icon)+'</span>':sampleOf(kind,id)}</div>
   <div class="eyebrow">${what}</div><h2>${x.name}</h2>
   ${kind==='gear'?`<div class="block">${x.levels.map((line,k)=>`<div class="${k<level?'have':''}"><span>${x.levels.length>1?'<small>Niveau '+(k+1)+'</small>':''}${line}</span><b>${k<level?'✓':'<i class="coin"></i>'+x.price*(k+1)}</b></div>`).join('')}</div>`:kind==='extra'?`<p>${x.text}</p><div class="block"><div>In bezit<b>${Purse.state.extras[id]}</b></div></div>`:
    `<p>${{ball:'Voor al je worpen, ook tegen vrienden.',tail:'Achter elke bal die je gooit, ook tegen vrienden.',hatch:'Hier komen je tegenstanders uit de vloer.',dance:'Zo juich je na elke golf.'}[kind]}</p>`}
   <div class="actions">${n?`<button data-a="buy-${kind}-${id}" class="choice hot" ${short>0?'disabled':''}>${icon(short>0?'lock':'coin')}<span><strong>${level?'Verbeteren':'Kopen'}</strong><small>${short>0?'Nog '+short+' munten nodig':n+' munten'}</small></span></button>`:''}
   ${kind==='gear'&&level?`<button data-a="wear-${id}" class="choice" ${!on&&worn.length>=Purse.most?'disabled':''}>${icon(on?'check':'up')}<span><strong>${on?'Gaat mee':'Meenemen'}</strong><small>${on?'Tik om thuis te laten':worn.length>=Purse.most?'Je hebt al drie items mee':'Je kunt drie items meenemen'}</small></span></button>`:''}
   ${!['gear','extra'].includes(kind)&&own?`<button data-a="pick-${kind}-${id}" class="choice" ${active(kind,id)?'disabled':''}>${icon('check')}<strong>${active(kind,id)?'In gebruik':'Gebruiken'}</strong></button>`:''}</div></div>`)
  if(kind==='ball')stamp(root.querySelector('.sample'),print(profile))
 }
 function pick(kind,id){
  if(kind==='ball')equip(index(kind,id));else if(kind==='tail')equip(equipped,index(kind,id));else Purse.choose(kind,id)
 }
 // Everything from the shop has the kind and the name of an item in its button.
 function trade(a){
  const [act,kind,id]=a.split('-')
  if(act==='aisle')shop(kind)
  else if(act==='item')item(kind,id)
  else if(act==='use'){if(!using.delete(kind))using.add(kind);survival()}
  else if(act==='wear'){Purse.wear(kind);item('gear',kind)}
  else if(act==='pick'){pick(kind,id);item(kind,id)}
  else if(act==='buy'&&Purse.buy(kind,id)){
   Sound.play('coin');Sound.buzz('success')
   if(kind==='extra')using.add(id);else if(kind!=='gear')pick(kind,id)
   item(kind,id)
  }
 }
 function levelList(scores=false){
  run=null
  show(`<div class="pad campaign">${header(app?'solo':'home')}<h2>${scores?'Mijn scores':'Kies je level'}</h2>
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
   <p>Wedstrijd ${worth.matches} XP, winst ${worth.wins}, level 25, daguitdaging ${worth.dailies}, golf ${worth.waves}, vangst ${worth.catches} en hoofdtreffer ${worth.heads}.</p>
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
  ['catch','Of vang hem','Tik in de cirkel zodra hij oplicht. Ernaast telt niet. De gooier is dan geraakt en jij krijgt een schild.','<i class="ring"></i><span class="sample tone0"><i></i></span><i class="finger"></i>']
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
  <p>Komt er een bal aan? Ontwijk hem of tik in de cirkel zodra die oplicht. Vang je hem, dan is de gooier geraakt en heb jij een schild tegen één treffer. In Teams met Levens komt een uitgeschakelde teamgenoot dan terug.</p>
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
   if(r.waiting&&app)app.postMessage({do:'played'})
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
  quest('targets',r.hits);quest('centers',r.centers)
  report();Sound.play(clear?'win':'buzzer');Sound.buzz(clear?'success':'heavy')
  const earned=!hadPrize&&unlocked(),earnedFire=!hadFire&&fireUnlocked()
  if(earned)equip(1)
  if(earnedFire)equip(equipped,1)
  const next=levels.findIndex((_,j)=>playable(j)&&!record(j).clear)
  const follow=clear&&playable(i+1)&&!record(i+1).clear?i+1:next
  const primary=earnedFire?button('locker','cup','Vuureffect','Verdiend en actief • Bekijk',true):
   clear&&follow>=0?button('level'+follow,'play',earned?'Naar Expert':'Volgend level','0'+(follow+1)+' • '+levels[follow][0],true):button('level'+i,'retry','Opnieuw','',true)
  show(`<div class="pad result">${header('levels')}<div class="eyebrow">LEVEL 0${i+1}  /  ${T(levels[i][0]).toUpperCase()}</div><h2>${clear?'Gehaald!':'Tijd voorbij'}</h2>
  <div class="heroScore">${r.score} PT</div><center>${best?'Nieuw persoonlijk record!':'Record • '+rec.best+' pt'}</center>
  <div class="block"><div>Treffers<b>${r.hits} / ${levels[i][3]}</b></div><div>Precisie<b>${Math.round(100*r.hits/Math.max(1,r.throws))}%</b></div></div>${goalBlock(1,{solo:true})}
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
  const free=first&&daily.streak>0&&Quests.rested(daily,task.day)
  let bonus=0
  if(first){Object.assign(daily,Quests.next(daily,task.day));bonus=app?Quests.prize(daily.streak):0;Purse.earn(bonus);earn('dailies')}
  if(best)daily.best=score
  if(first||best)keepDaily()
  if(best&&online)app.postMessage({do:'score',board:'daily',value:String(score),day:String(task.day)})
  const good=rival?beaten:r.won
  Sound.play(good?'win':'buzzer');Sound.buzz(good?'success':'heavy')
  const tries=daily.tries===1?'1 poging':daily.tries+' pogingen'
  const again=button(rival?'accept':'daily','retry','Opnieuw',good?'Verbeter je score':'',!good),challenge=button('share','share','Uitdagen','Daag een vriend uit',good)
  if(rival)dare=rival
  show(`<div class="pad result">${header('levels')}<div class="eyebrow">DAGUITDAGING</div><h2>${rival?beaten?'Verslagen!':'Net niet':r.won?'Gehaald!':'Net niet'}</h2>
  <div class="heroScore">${score} PT</div><center>${!live?'':best?'Jouw beste score van vandaag!':'Jouw beste vandaag • '+daily.best+' pt'}</center>
  <div class="block">${rival?`<div><bdi class="rival"></bdi><b>${rival.score} pt</b></div>`:''}<div>${task.text}<b>${r.won?'✓':task.value(r)+' / '+task.goal}</b></div>${first&&app?`<div>Verdiend<b>${wages.dailies+bonus} munten</b></div>`:''}${live&&r.won?`<div>Gelukt in<b>${tries}</b></div><div>${free?'Dagen op rij, met een rustdag':'Dagen op rij'}<b>${daily.streak}</b></div>`:''}</div>${live?goalBlock(1,{row:r.won}):''}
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
  if(surviving)return api.act?.(a)
  if(/^(aisle|item|use|wear|pick|buy)-/.test(a))return trade(a)
  if(a==='editHome')return names('home')
  // Leaving a challenge is done with any other button.
  if(dare&&!['accept','open','share'].includes(a))dare=null
  if(a.startsWith('level')&&a!=='levels')return start(+a.slice(-1))
  if(a.startsWith('join-')){
   return app.postMessage({do:'join',code:a.slice(5),player:player()})
  }
  if(/^ffa[234]$/.test(a)||a==='teams')return rules(a)
  if(a.startsWith('remind')){reminding(+a.slice(6));return app.postMessage({do:'remind',hour:a.slice(6)})}
  if(/^time[135]$/.test(a))return enter(selected==='teams'?a:selected+a)
  const actions={home,share(){},solo,quests,survival,shop:()=>shop(),survive:()=>app.postMessage({do:'survive',player:player(),use:[...using].join(',')}),sound:()=>{
   const steps=app?['on','quiet','off']:['on','off']
   Sound.set(steps[(steps.indexOf(Sound.level)+1)%steps.length]);Sound.say(T('De omroeper staat aan'));home()
  },ranking:()=>app.postMessage({do:'ranking'}),report:()=>app.postMessage({do:'shareReport'}),privacy:()=>{location.href='privacy.html?menu'},ranktoday:()=>app.postMessage({do:'ranking',board:'daily'}),ladder,accept,open:()=>{location.href='dodgearena://daag/'+[dare.day,dare.score,encodeURIComponent(dare.name)].join('.')},weekly:()=>{weekly=!weekly;rules(selected)},locker,tongues,rules:()=>rules(selected),timed,lives:()=>enter(selected),editLocker:()=>names('locker'),editMulti:()=>names('multi'),levels:()=>levelList(),daily:startDaily,scores:()=>levelList(true),multi,forms,join,ffa,help,tour:()=>tour(0,help),trial:()=>{trial=!trial;forms()},film:()=>{filming=!filming;try{localStorage.setItem('arena-film',filming?'on':'off')}catch{saved=false};app?multi():forms()},pause,resume:court}
  if(actions[a])actions[a]();else enter(a)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 // A challenge comes in with the address of the page, or from the app when somebody opened a link there.
 const arrive=()=>{const found=/^#daag=(.+)$/.exec(location.hash);if(found){challenged(found[1]);history.replaceState(null,'',location.pathname+location.search)}}
 if(!address&&!surviving){arrive();challenged(window.DARE);addEventListener('hashchange',()=>{arrive();if(dare)home()})}
 if(joined)enter(joined.get('kind'));else if(training)enter('classic');else if(surviving)root.hidden=true;else{window.OPEN==='shop'?shop():window.OPEN==='quests'?quests():home();report()}
 const api={act:null,icon,icons,button,header,hide(){root.hidden=true;root.innerHTML=''},show(html,glass=false){show(html);root.classList.toggle('glass',glass)},get tail(){return effect},get color(){return equipped},get word(){return print(profile)},get identity(){return encodeURIComponent(JSON.stringify([profile.name,print(profile),equipped,effect]))},get open(){return !root.hidden},get kind(){return kind},get filming(){return filming},get rule(){return weekly?joined?JSON.parse(joined.get('player')).rule:week():0},get rank(){return {name:ranks[rank()][0],progress:progress()}},twist,against,versus,home,ball,flame,intro,sync,found,describe,earn,quest,questLine,goalBlock,near,reminding}
 // The balls from the shop are painted, so the page needs a picture of each.
 if(app){const style=document.createElement('style');style.textContent=[9,10,11].map(n=>{const small=document.createElement('canvas');small.width=small.height=200;small.getContext('2d').drawImage(tint(n),4,4,422,422,0,0,200,200);return `#arena .sample.tone${n} i,#arena .sphere.tone${n}{background:url(${small.toDataURL()}) center/100% 100%;filter:none}`}).join('');document.head.append(style)}
 return api
})()

