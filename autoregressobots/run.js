const el=id=>document.getElementById(id),ctx=el('world').getContext('2d'),slider=el('tick'),isPilot=typeof pilot!=='undefined'
let active=!matchMedia('(prefers-reduced-motion: reduce)').matches,at=0,prev=0,frames,patches,velocity,first,second
function init(){
 const m=el('mode').selectedIndex
 if(isPilot){
  frames=pilot[['frozen','weights','rewire','both','reflex'][m]];patches=pilot.food;velocity=pilot.velocity
 }else{
  const a=new Animal(3013,m),r=randomStream(50237*3013+77)
  first=9000+Math.floor(r()*2000);second=19000+Math.floor(r()*2000)
  patches=a.food.map(f=>[f.x,f.y]);velocity=a.food.map(f=>[f.dx,f.dy]);frames=[]
  while(true){
   frames.push([a.x,a.y,a.a,a.e/8,...a.food.map(f=>f.q)])
   if(a.e<=0||a.t>=30000)break
   a.step(a.t>=first&&a.t<second?-1:1)
  }
 }
 at=0;slider.max=frames.length-1;render()
}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function render(){
 const k=Math.floor(at),[x,y,a,e,...stock]=frames[k]
 ctx.fillStyle='#0a1e2d';ctx.fillRect(0,0,750,750)
 patches.forEach(([u,v],i)=>{
  let X=((u+velocity[i][0]*k)%1+1)%1*750,Y=((v+velocity[i][1]*k)%1+1)%1*750
  for(let dx of [-750,0,750])for(let dy of [-750,0,750]){
   dot(X+dx,Y+dy,34,'#ffca5627');dot(X+dx,Y+dy,3+stock[i]*90,'#ffd377')
  }
 })
 for(let j=Math.max(0,k-115);j<k;j++){ctx.globalAlpha=(1-(k-j)/116)*.55;dot(frames[j][0]*750,frames[j][1]*750,3,'#62ffcf')}
 ctx.globalAlpha=1;ctx.save();ctx.translate(x*750,y*750);ctx.rotate(a)
 dot(0,0,18,'#55e9c3')
 for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(30,s*18.75);ctx.strokeStyle='#91ffdb';ctx.lineWidth=3;ctx.stroke();dot(30,s*18.75,6,'#efffff')}
 ctx.restore();slider.value=k
 el('readout').textContent='Tick '+k+' / '+slider.max+'  ·  Energy '+(e*100).toFixed(1)+'%'+(!isPilot&&k>=first&&k<second?'  ·  Reversed':'')
 el('play').textContent=active?'Pause':k===frames.length-1?'Replay':'Play'
}
function loop(now){
 if(active){at=Math.min(frames.length-1,at+Math.min(60,now-prev)*(isPilot?.065:.25));if(at>=frames.length-1)active=false;render()}
 prev=now;requestAnimationFrame(loop)
}
el('mode').onchange=()=>{init()}
el('reset').onclick=()=>{active=true;init()}
el('play').onclick=()=>{if(at>=frames.length-1)at=0;active=!active;render()}
slider.oninput=()=>{active=false;at=+slider.value;render()}
init();requestAnimationFrame(loop)
