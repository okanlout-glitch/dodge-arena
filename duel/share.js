// The result as a picture. The ball is drawn here, because a picture file would lock the canvas when opened from disk.
const Share=(()=>{
 const W=1080,H=1350,lime='#d5ff3e'
 const shades=[['#ffb1a2','#f3222f','#8c0720'],['#a5dcff','#1f97ff','#063f9c'],['#f6ffc2','#a4e312','#4b7300'],['#e6c4ff','#9a35f0','#43108a'],['#ffd9a3','#ff8a1f','#9c3f00'],['#ffd0ef','#ff5cc4','#9a1468'],['#ffffff','#b9c3d2','#5b6474'],['#fff3b8','#ffc21a','#946200'],['#77738c','#2a2738','#08070d'],['#ff9a3d','#a3240c','#2a0403'],['#c79aff','#4a22b0','#0b0430'],['#d5ff3e','#24301a','#05080c']]
 function orb(c,x,y,r,word,color){
  const light=c.createRadialGradient(x-r*.35,y-r*.42,r*.08,x,y,r)
  shades[color].forEach((shade,k)=>light.addColorStop([0,.35,1][k],shade))
  c.save();c.shadowColor='#0b0626aa';c.shadowBlur=60;c.shadowOffsetY=34
  c.fillStyle=light;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.strokeStyle='#ffffff26';c.lineWidth=5
  for(let k=-6;k<=6;k++){c.beginPath();c.ellipse(x,y,Math.abs(k)*r/6.5+1,r*1.02,.5,0,Math.PI*2);c.stroke()}
  c.restore()
  if(word){c.font='italic 900 '+r*.42+'px system-ui';c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y,r*1.65);c.textBaseline='alphabetic'}
 }
 // card: {top, title, big, rows:[{name,value,color}], extra:[{title,value}], word, color}, with color as in the locker, see colors in arena.js
 function draw(card){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
  const c=canvas.getContext('2d'),back=c.createRadialGradient(W/2,H*.38,60,W/2,H*.45,H*.8)
  back.addColorStop(0,'#5a3ec4');back.addColorStop(.45,'#282061');back.addColorStop(1,'#0b1026')
  c.fillStyle=back;c.fillRect(0,0,W,H)
  c.save();c.rotate(-.5);c.fillStyle='#a58cff12';for(let x=-1200;x<2000;x+=150)c.fillRect(x,-400,62,2600);c.restore()
  const put=(s,x,y,size,color='white',align='center',max=W-130,face='Dash, Impact, sans-serif')=>{
   c.fillStyle=color;c.textAlign=align;c.font=size+'px '+face;c.fillText(T(s),x,y,max)
  }
  put('DODGE ARENA',W/2,112,68,lime)
  put(card.top,W/2,166,38,'#d9d2ff')
  orb(c,W/2,385,165,card.word,card.color||0)
  put(card.title,W/2,680,132,'white')
  if(card.big)put(card.big,W/2,800,118,lime)
  let y=card.big?880:775
  for(const {name,value,color} of card.rows){
   c.fillStyle='#0b0d2799';c.beginPath();c.rect(90,y-8,W-180,72);c.fill()
   put(name,125,y+46,50,color||'white','left',560);put(value,W-125,y+46,50,'white','right',270);y+=84
  }
  y+=26
  for(const {title,value} of card.extra||[]){
   put(title,125,y+26,34,'#cbc4f5','left',470,'system-ui');put(value,W-125,y+26,40,lime,'right',430);y+=58
  }
  put('Trefbal met je vrienden, zonder bal',W/2,H-52,38,'#d9d2ff','center',W-130,'system-ui')
  return canvas
 }
 // A link goes behind the text, so other apps make it something to tap.
 async function send(card,text,address=''){
  text=T(text)+(address?' '+address:'')
  await document.fonts?.load('60px Dash').catch(()=>{})
  const url=draw(card).toDataURL('image/png'),app=window.webkit?.messageHandlers?.duel
  if(app)return app.postMessage({do:'share',image:url.slice(url.indexOf(',')+1),text})
  const bytes=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),ch=>ch.charCodeAt(0))
  const files=[new File([bytes],'dodge-arena.png',{type:'image/png'})]
  if(navigator.canShare?.({files}))return navigator.share({files,text}).catch(()=>{})
  const link=document.createElement('a');link.href=url;link.download='dodge-arena.png';link.click()
 }
 return {draw,send}
})()
