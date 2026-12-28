let detector,target,checked=-Infinity,videoTime=-1
// The 420 x 800 stage stays centred. On a taller screen, camera and canvas run on by this much above and below it.
var edge=0
let layers=[]
function fit(canvas,density){
 layers=layers.filter(l=>l.canvas.isConnected&&l.canvas!==canvas);layers.push({canvas,density})
 resize()
}
function resize(){
 const width=document.querySelector('main').clientWidth
 if(!width)return
 edge=Math.max(0,(420*innerHeight/width-800)/2)
 for(const {canvas,density} of layers){
  canvas.width=420*density;canvas.height=(800+2*edge)*density
  const ctx=canvas.getContext('2d')
  ctx.scale(density,density);ctx.translate(0,edge)
 }
}
window.addEventListener('resize',resize)
function pointIn(canvas,e){
 const b=canvas.getBoundingClientRect()
 return [(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*(800+2*edge)/b.height-edge]
}
function torso(points,w,h){
 if(!points||!w||!h)return null
 const body=[11,12,23,24].map(i=>points[i])
 if(body.some(p=>!p||!(p.visibility>=.55)))return null
 const scale=Math.max(420/w,(800+2*edge)/h)
 const xy=body.map(p=>[210+(p.x-.5)*w*scale,400+(p.y-.5)*h*scale])
 const [x,y]=[0,1].map(i=>xy.reduce((sum,p)=>sum+p[i]/4,0))
 const [a,b,d,e]=xy
 const height=Math.hypot((a[0]+b[0]-d[0]-e[0])/2,(a[1]+b[1]-d[1]-e[1])/2)
 if(height<24||x<0||x>420||y<105||y>575)return null
 return {x,y,r:Math.max(14,Math.min(55,height*.32))}
}
function track(now){
 if(!stream||!detector||v.readyState<2||stream.getVideoTracks()[0]?.readyState!=='live'){target=null;return}
 if(now-checked>250)target=null
 if(now-checked<75||v.currentTime===videoTime)return
 videoTime=v.currentTime;checked=now
 try{target=torso(detector.detectForVideo(v,performance.now()).landmarks[0],v.videoWidth,v.videoHeight)}
 catch{target=null;stopCamera();cam.textContent='Herkenning gestopt • probeer opnieuw';live=false;quit.hidden=true;go.hidden=cam.hidden=false}
}
function stopCamera(){
 stream?.getTracks().forEach(x=>x.stop());stream=v.srcObject=target=null;videoTime=-1
 cam.textContent='Camera aanzetten'
}
window.addEventListener('pagehide',stopCamera)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&stream){stopCamera();live=false;quit.hidden=true;go.hidden=cam.hidden=false}
})
cam.onclick=async()=>{
 if(stream){stopCamera();return}
 cam.disabled=go.disabled=true
 try{
 cam.textContent='Herkenning laden…'
 detector??=await loadPose()
 cam.textContent='Geef toegang tot de camera'
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false})
 v.srcObject=stream;await v.play()
 cam.textContent='Camera uitzetten'
 }catch(err){stopCamera();cam.textContent=detector?'Geen camera • probeer opnieuw':'Model niet geladen';console.warn(err.name)}
 finally{cam.disabled=go.disabled=false}
}
function hit(ball,goal){
 return !!goal&&Math.hypot(ball.x-goal.x,ball.y-goal.y)<=goal.r+17
}

