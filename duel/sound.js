// Every sound is made on the spot, so there are no files to load and a cue starts at once.
const Sound=(()=>{
 const app=window.webkit?.messageHandlers?.duel
 // on is with the announcer of the app, quiet is without.
 let ctx,out,mix,hiss,level='on'
 const pick=value=>{if(['on','quiet','off'].includes(value))level=value}
 try{pick(localStorage.getItem('arena-sound'))}catch{}
 // Browsers only start audio from a touch, and iOS pauses it after a phone call.
 function wake(){
  if(level==='off')return
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
    out=mix=ctx.createDynamicsCompressor();out.connect(ctx.destination)
    hiss=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const data=hiss.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{ctx=null}
 }
 for(const type of ['pointerdown','pointerup','click'])addEventListener(type,wake,{capture:true,passive:true})
 const ready=()=>level!=='off'&&ctx?.state==='running'
 function shape(at,length,gain){
  const g=ctx.createGain()
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+length)
  g.connect(out);return g
 }
 function tone(from,to,delay,length,gain,type='triangle'){
  const at=ctx.currentTime+delay,o=ctx.createOscillator()
  o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length)
  o.connect(shape(at,length,gain));o.start(at);o.stop(at+length+.02);return o
 }
 function noise(from,to,delay,length,gain){
  const at=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  s.buffer=hiss;f.type='bandpass';f.Q.value=.9
  f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+length)
  s.connect(f);f.connect(shape(at,length,gain));s.start(at);s.stop(at+length+.02);return s
 }
 const tune=(notes,step,gain=.25)=>notes.forEach((f,k)=>tone(f,f,k*step,k===notes.length-1?.5:step*1.4,gain))
 const cues={
  throw:()=>noise(500,2600,0,.24,.5),
  hit:()=>{noise(1500,300,0,.12,.7);tone(330,660,.02,.2,.3)},
  bullseye:()=>{noise(1500,300,0,.12,.7);tone(660,990,.02,.16,.3);tone(990,1320,.12,.24,.25)},
  ouch:()=>{noise(420,90,0,.3,1);tone(150,48,0,.4,.8,'sine')},
  catch:()=>{noise(900,500,0,.07,.7);tone(784,784,.04,.12,.3);tone(1175,1175,.13,.3,.3)},
  power:()=>{tune([392,587,784,1175],.07,.26);noise(700,3200,.05,.4,.3)},
  shield:()=>{tone(1400,500,0,.22,.3,'sine');noise(3200,900,0,.18,.4)},
  miss:()=>tone(240,150,0,.16,.16),
  dodge:()=>noise(2400,700,0,.2,.28),
  tick:()=>tone(620,620,0,.09,.25),
  go:()=>tone(1240,1240,0,.34,.3),
  buzzer:()=>tone(196,185,0,.7,.22,'sawtooth'),
  win:()=>tune([523,659,784,1047],.12),
  lose:()=>tune([392,330,262],.17,.2),
  warn:()=>{tone(880,880,0,.09,.4,'square');tone(880,880,.13,.12,.4,'square')},
  rise:()=>{noise(180,700,0,.4,.5);tone(110,220,0,.35,.22,'sine')},
  coin:()=>{tone(988,988,0,.07,.2,'square');tone(1319,1319,.07,.24,.2,'square')},
  ice:()=>{tune([2093,1760,2349,1568],.05,.16);noise(6000,2500,0,.5,.3)},
  boss:()=>{tone(73,69,0,.9,.5,'sawtooth');tone(110,104,.25,.7,.3,'sawtooth')},
  champion:()=>{tune([523,523,523,698,880,1047],.13,.28);noise(3000,6000,.7,.7,.12)}
 }
 const patterns={light:12,heavy:70,success:[18,40,28],error:[60,40,90]}
 return {
  get level(){return level},
  set(value){
   pick(value)
   try{localStorage.setItem('arena-sound',level)}catch{}
   if(level!=='off'){wake();ctx?.resume().then(()=>cues.catch()).catch(()=>{})}else ctx?.suspend().catch(()=>{})
  },
  // The multiplayer page of the app cannot read the menu's storage, so the menu passes the choice on.
  adopt:pick,
  // The announcer, see ios/DodgeArena/Announcer.swift. A browser has none.
  say(text){if(level==='on')app?.postMessage({do:'say',text})},
  // side is -1 for the left ear and 1 for the right.
  play(name,side=0){
   if(!ready())return
   try{
    if(side&&ctx.createStereoPanner){out=ctx.createStereoPanner();out.pan.value=side;out.connect(mix)}
    cues[name]()
   }catch{}
   out=mix
  },
  // Beeps that speed up until the ball arrives. Returns a function that cuts them off.
  incoming(ms){
   if(!ready())return ()=>{}
   const parts=[],total=ms/1000
   for(let t=0,gap=.26;t<total-.03;t+=gap,gap=Math.max(.075,gap*.78))parts.push(tone(460+440*t/total,520+480*t/total,t,.055,.24,'square'))
   return ()=>parts.forEach(o=>{try{o.stop()}catch{}})
  },
  // Safari and the app do not know navigator.vibrate, so the app does it itself.
  buzz(kind){
   if(app)app.postMessage({do:'buzz',kind})
   else navigator.vibrate?.(patterns[kind])
  }
 }
})()
