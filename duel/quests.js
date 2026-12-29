// What brings somebody back the next day: three quests a day and the row of days. This file knows nothing of a screen, so
// quests-test.cjs can play whole months by itself. How far today's quests are is kept with the coins in purse.js, so a reward can
// never be paid twice. The row of days itself is kept by arena.js, together with the daily challenge.
const Quests=(()=>{
 const purse=typeof module!=='undefined'?require('./purse.js'):Purse
 // One quest of every row each day: something short, something to do often and something to get far in. The three numbers are for a
 // record below wave 5, below wave 10 and from there. None of them needs a second player. go is the screen where you do it.
 const pools=[
  [{kind:'dailies',icon:'sun',go:'daily',goals:[1,1,1],text:()=>'Haal de daguitdaging'},
   {kind:'targets',icon:'aim',go:'levels',goals:[20,30,40],text:n=>`Raak ${n} doelen in de levels`},
   {kind:'centers',icon:'aim',go:'levels',goals:[5,10,15],text:n=>`Raak ${n} keer het midden in de levels`}],
  [{kind:'hits',icon:'ball',go:'survival',goals:[25,50,100],text:n=>`Gooi ${n} keer raak in Overleven`},
   {kind:'catches',icon:'hand',go:'survival',goals:[3,6,12],text:n=>`Vang ${n} ballen`},
   {kind:'heads',icon:'solo',go:'survival',goals:[5,10,15],text:n=>`Raak ${n} keer het hoofd`},
   {kind:'dodges',icon:'bolt',go:'survival',goals:[5,10,20],text:n=>`Ontwijk ${n} ballen in Overleven`}],
  [{kind:'waves',icon:'flame',go:'survival',goals:[5,10,15],text:n=>`Haal ${n} golven in Overleven`},
   {kind:'reach',icon:'up',go:'survival',goals:[3,5,9],best:true,text:n=>`Haal golf ${n} in Overleven`},
   {kind:'points',icon:'cup',go:'survival',goals:[4000,10000,20000],best:true,text:n=>`Haal ${n} punten in één potje Overleven`}]
 ]
 const pay=40,extra=80
 // The same day everywhere, together with the daily challenge.
 const today=()=>Math.floor(new Date().getTime()/864e5)
 const pick=day=>[pools[0][day%3],pools[1][day%4],pools[2][(day+Math.floor(day/3))%3]]
 // Today as it is kept. How hard it is stays the same all day, also when you break your record in between.
 function now(){
  const day=today(),{quests,wave}=purse.state
  return quests.day===day?quests:{day,tier:wave<5?0:wave<10?1:2,got:[0,0,0]}
 }
 function list(){
  const {day,tier,got}=now()
  return pick(day).map(({kind,icon,go,goals,best,text},k)=>({kind,icon,go,best,goal:goals[tier],text:text(goals[tier]),got:Math.min(got[k],goals[tier]),done:got[k]>=goals[tier]}))
 }
 const left=()=>list().filter(q=>!q.done).length
 // Something happened. Returns the quests that this finished, each with its coins. They are paid at once, so nobody has to collect them.
 function count(kind,n=1){
  const all=list(),k=all.findIndex(q=>q.kind===kind&&!q.done)
  if(k<0||!(n>0))return []
  const q=all[k],{day,tier}=now(),got=all.map(q=>q.got)
  got[k]=Math.min(q.goal,q.best?Math.max(q.got,n):q.got+n)
  if(got[k]===q.got)return []
  const won=got[k]<q.goal?[]:[{text:q.text,coins:pay},...all.every((x,j)=>j===k||x.done)?[{text:'Alle drie gehaald',coins:extra}]:[]]
  purse.track({day,tier,got},won.reduce((sum,x)=>sum+x.coins,0))
  return won
 }

 // ---- The row of days: {last, rest, streak} with the latest day that was cleared and the latest day that was skipped for free.
 // One day a week may be skipped. That day does not count, but the row goes on.
 const rested=({last,rest=0},day)=>last===day-2&&day-1>=rest+7
 const alive=(row,day=today())=>row.last>=day-1||rested(row,day)
 const next=(row,day=today())=>({last:day,rest:rested(row,day)?day-1:row.rest||0,streak:alive(row,day)?row.streak+1:1})
 // Coins for a row of so many days.
 const prize=n=>({3:50,7:100,14:200})[n]||(n&&n%30===0?500:0)
 // The next four that pay, and the ones that were just reached.
 const steps=n=>n<30?[3,7,14,30]:[0,1,2,3].map(k=>(Math.floor(n/30)+k)*30)
 return {pools,pay,extra,today,list,left,count,rested,alive,next,prize,steps}
})()
if(typeof module!=='undefined')module.exports=Quests
