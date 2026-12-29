// Coins and everything they buy for the survival mode. In the app the phone itself keeps the purse, because the menu and a match
// each have their own storage, see ios/DodgeArena/Career.swift. Items only work in that mode, so nobody can buy a win from a friend.
const Purse=(()=>{
 const app=typeof window!=='undefined'?window.webkit?.messageHandlers?.duel:null
 // Every level has its own line. The first level costs the price, the second twice and the third three times as much.
 const gear=[
  {id:'zoom',name:'Zoom',icon:'aim',price:150,levels:['Haal verre spelers twee keer zo dichtbij']},
  {id:'hunter',name:'Muntjager',icon:'coin',price:250,levels:['15% meer munten','30% meer munten','50% meer munten']},
  {id:'glove',name:'Vanghandschoen',icon:'hand',price:300,levels:['Iets meer tijd om te vangen','Meer tijd om te vangen','Veel meer tijd om te vangen']},
  {id:'guard',name:'Schild',icon:'shield',price:350,levels:['Houdt elke golf één bal tegen','Houdt elke golf twee ballen tegen','Houdt elke golf drie ballen tegen']},
  {id:'double',name:'Dubbelworp',icon:'twice',price:400,levels:['Elke vierde worp zijn twee ballen','Elke derde worp zijn twee ballen','Elke tweede worp zijn twee ballen']},
  {id:'fire',name:'Vuurbal',icon:'flame',price:450,levels:['Elke vijfde bal gaat door iemand heen','Elke vierde bal gaat door iemand heen','Elke derde bal gaat door iemand heen']},
  {id:'ice',name:'IJsbal',icon:'ice',price:450,levels:['Elke zesde treffer bevriest iedereen','Elke vijfde treffer bevriest iedereen','Elke vierde treffer bevriest iedereen']},
  {id:'magnet',name:'Magneet',icon:'magnet',price:500,levels:['Je bal buigt een beetje mee','Je bal buigt verder mee','Je bal buigt ver mee']},
  {id:'row',name:'Drie op rij',icon:'three',price:600,levels:['Na drie treffers op rij gooi je drie ballen']},
  {id:'bounce',name:'Stuiterbal',icon:'bounce',price:700,levels:['Elke derde treffer stuitert door','Elke tweede treffer stuitert door','Elke treffer stuitert door']},
  {id:'heart',name:'Extra leven',icon:'heart',price:800,levels:['Begin met vier levens','Begin met vijf levens','Begin met zes levens']}
 ]
 // Used up when a round starts, or when it saves you.
 const extras=[
  {id:'second',name:'Tweede kans',icon:'retry',price:200,text:'Ga één keer door met één leven'},
  {id:'head',name:'Voorsprong',icon:'arrow',price:250,text:'Begin meteen bij golf 5'},
  {id:'rich',name:'Dubbele munten',icon:'coin',price:300,text:'Eén potje twee keer zo veel munten'}
 ]
 // Only for the eye. The first of each kind is free. Balls and trails are in colors and effects in arena.js.
 const hatches=[{id:'neon',name:'Neon',price:0},{id:'lava',name:'Lava',price:300},{id:'portal',name:'Portaal',price:300},{id:'gold',name:'Goud',price:500}]
 const dances=[{id:'wave',name:'Zwaaien',price:0},{id:'robot',name:'Robot',price:300},{id:'spin',name:'Draaien',price:300},{id:'floss',name:'Floss',price:500}]
 const balls=[{id:'lava',name:'Lava',price:500},{id:'galaxy',name:'Galaxy',price:500},{id:'neon',name:'Neon',price:800}]
 const tails=[{id:'rainbow',name:'Prisma',price:600},{id:'stars',name:'Sterren',price:600}]
 const looks={ball:balls,tail:tails,hatch:hatches,dance:dances}
 const whole=n=>Number.isFinite(n)&&n>0?Math.min(Math.floor(n),1e7):0
 // What the storage holds can be old or damaged, so only what still makes sense comes in.
 function read(text){
  let old={}
  try{old=JSON.parse(text)||{}}catch{}
  const owned=Object.fromEntries(gear.map(({id,levels})=>[id,Math.min(whole(old.gear?.[id]),levels.length)]).filter(([,n])=>n))
  const own=Object.entries(looks).flatMap(([kind,list])=>list.map(x=>kind+'.'+x.id)).filter(id=>Array.isArray(old.looks)&&old.looks.includes(id))
  const pick=(kind,id)=>looks[kind].some(x=>x.id===id&&(!x.price||own.includes(kind+'.'+id)))?id:looks[kind][0].id
  return {
   coins:whole(old.coins),gear:owned,worn:Array.isArray(old.worn)?[...new Set(old.worn)].filter(id=>owned[id]).slice(0,most):[],
   extras:Object.fromEntries(extras.map(({id})=>[id,Math.min(whole(old.extras?.[id]),99)])),
   looks:own,hatch:pick('hatch',old.hatch),dance:pick('dance',old.dance),wave:whole(old.wave),score:whole(old.score),runs:whole(old.runs),
   // How far the quests of the day are, see quests.js.
   quests:{day:whole(old.quests?.day),tier:Math.min(whole(old.quests?.tier),2),got:[0,1,2].map(k=>whole(old.quests?.got?.[k]))}
  }
 }
 const most=3
 let state=read(null)
 function load(){
  let text=null
  try{text=(typeof window!=='undefined'&&window.PURSE)||localStorage.getItem('arena-purse')}catch{}
  state=read(text)
 }
 function save(){
  const text=JSON.stringify(state)
  if(app)app.postMessage({do:'purse',text})
  else try{localStorage.setItem('arena-purse',text)}catch{}
 }
 const find=(list,id)=>list.find(x=>x.id===id)
 // What the next level costs, or 0 when there is none.
 function price(kind,id){
  if(kind==='gear'){const x=find(gear,id),n=state.gear[id]||0;return n<x.levels.length?x.price*(n+1):0}
  if(kind==='extra')return find(extras,id).price
  return owns(kind,id)?0:find(looks[kind],id).price
 }
 const owns=(kind,id)=>kind==='gear'?!!state.gear[id]:kind==='extra'?state.extras[id]>0:!find(looks[kind],id).price||state.looks.includes(kind+'.'+id)
 function buy(kind,id){
  const cost=price(kind,id)
  if(!cost||cost>state.coins)return false
  state.coins-=cost
  if(kind==='gear'){
   state.gear[id]=(state.gear[id]||0)+1
   // Something new goes along at once while there is room.
   if(state.gear[id]===1&&state.worn.length<most)state.worn.push(id)
  }else if(kind==='extra')state.extras[id]++
  else{state.looks.push(kind+'.'+id);if(kind==='hatch'||kind==='dance')state[kind]=id}
  save();return true
 }
 // Returns false when there are already three.
 function wear(id){
  if(!state.gear[id])return false
  if(state.worn.includes(id))state.worn=state.worn.filter(x=>x!==id)
  else if(state.worn.length<most)state.worn.push(id)
  else return false
  save();return true
 }
 function choose(kind,id){if(owns(kind,id)){state[kind]=id;save()}}
 function earn(n){n=whole(n);if(n){state.coins+=n;save()}return n}
 // The quests and what they pay are kept in one go.
 function track(quests,n){state.quests=quests;state.coins+=whole(n);save()}
 function use(id){if(!(state.extras[id]>0))return false;state.extras[id]--;save();return true}
 // Returns whether this is a new record.
 function finish(wave,score){
  const best=score>state.score
  state.runs++;state.wave=Math.max(state.wave,wave);state.score=Math.max(state.score,score);save()
  return best
 }
 // What to save for: a first item as soon as there is enough, and after that whatever is just out of reach. Short is what is missing.
 function wish(){
  const items=gear.map(({id,name})=>({name,level:(state.gear[id]||0)+1,price:price('gear',id)})),shown=['ball','tail'].flatMap(kind=>looks[kind].map(({id,name})=>({name,level:1,price:price(kind,id)})))
  const cheap=(a,b)=>a.price-b.price,now=Object.keys(state.gear).length<most&&items.filter(x=>x.level===1&&x.price<=state.coins).sort(cheap).at(-1)
  const soon=[...items,...shown].filter(x=>x.price>state.coins).sort(cheap)[0]
  return now?{...now,short:0}:soon?{...soon,short:soon.price-state.coins}:null
 }
 load()
 return {gear,extras,looks,most,price,owns,buy,wear,choose,earn,track,use,wish,finish,read,load,
  // The levels of what goes along in the next round.
  get kit(){return Object.fromEntries(state.worn.map(id=>[id,state.gear[id]]))},
  get state(){return state}}
})()
if(typeof module!=='undefined')module.exports=Purse
