// How the people of the survival mode look in the menu and the shop. In the room itself the iPhone app draws them in 3D, see
// ios/DodgeArena/Riders.swift. The pictures in duel/crew are made from the same figures by ios/plaatjes/maak.sh.
const Crew=(()=>{
 const tones={thrower:'#35c9ff',sprinter:'#c8ff2e',catcher:'#ffa62e',shield:'#b48aff',wall:'#ff5668',twin:'#ff74d8',coach:'#ffdf6f'}
 const names={wall:'De Muur',twin:'De Tweeling',coach:'De Coach'}
 const home=new URL('crew/',document.currentScript?.src||location.href).href
 const picture=(name,more='')=>`<img src="${home}${name}.avif" alt="" ${more}>`
 // Thirty pictures in three rows of ten. The style sheet walks through them, see .dance in arena.css.
 const dance=id=>`<i class="dance" style="background-image:url('${home}dans-${id}.avif')"></i>`
 function star(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,n=k%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*n,y+Math.sin(a)*n)}ctx.closePath();ctx.fill()
 }
 return {picture,dance,star,tones,names}
})()
