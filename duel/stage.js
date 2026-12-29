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
