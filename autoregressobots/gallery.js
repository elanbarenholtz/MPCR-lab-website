const views=Array.from(document.querySelectorAll('canvas'),c=>c.getContext('2d'))
const {sin,cos,PI}=Math,teal='#65f6d6',red='#ff816f',gold='#ffd270',lilac='#c3a2ff',blue='#79cfff'
let g,t=1.5,last=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function glow(x,y,r,c){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c+'54');f.addColorStop(1,c+'00');disk(x,y,r,f)}
function line(x,y,u,v,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function food(x,y,s=1,c=gold){
 let r=s*(11+sin(t*2+x*.01));glow(x,y,r*6,c);disk(x,y,r*2.2,c+'24');disk(x,y,r,c);disk(x-2,y-2,r*.6,'#fff6c9')
}
function swimmer(path,c,size=1){
 const [x,y,a]=path(t)
 g.save();g.lineCap='round'
 for(let j=72;j>0;j--){
  const [u,v]=path(t-j*.04),[b,d]=path(t-j*.04+.04)
  g.globalAlpha=(1-j/73)*.6;line(u,v,b,d,c,2+6*(1-j/73))
 }
 g.globalAlpha=1;g.translate(x,y);g.rotate(a);g.scale(size,size)
 glow(0,0,83,c)
 for(let s of [-1,1]){
  g.beginPath();g.moveTo(-8,s*12);g.quadraticCurveTo(-35,s*(25+7*sin(t*7)),-56,s*10);g.lineTo(-15,0);g.fillStyle=c+'80';g.fill()
  line(8,0,36,s*23,c,3);disk(36,s*23,5,'#ffffff')
 }
 g.beginPath();g.ellipse(0,0,31,22,0,0,7);g.fillStyle=c;g.fill();disk(4,0,13,'#0c2536');disk(8,-3,6,'#efffff');g.restore()
}
function orbit(x,y,w,h,v,phase=0){return z=>{let a=z*v+phase;return [x+w*cos(a),y+h*sin(a),Math.atan2(h*cos(a)*v,-w*sin(a)*v)]}}
function paint(i){
 g=views[i]
 const back=g.createLinearGradient(0,0,800,420);back.addColorStop(0,['#10374a','#251f45','#0a3c40','#172f51','#382c31','#162d46'][i]);back.addColorStop(1,'#071623');g.fillStyle=back;g.fillRect(0,0,800,420)
 for(let j=0;j<305;j++)disk((j*319.87+sin(t+j)*4)%800,(j*j*31.47)%420,1+j%4*.32,'#d7ffff38')
 if(i===0){
  for(let [x,y] of [[90,245],[652,78],[421,329],[741,301],[293,61]])food(x,y,.72)
  const chase=z=>[393+268*sin(z*.69),207+92*sin(z*1.38),Math.atan2(184*cos(z*1.38),268*cos(z*.69))]
  swimmer(z=>chase(z-1.05),red,1.14);swimmer(chase,teal,.88)
 }else if(i===1){
  let p=Array.from({length:6},(_,j)=>[400+214*cos(j*PI/3),210+151*sin(j*PI/3)])
  p.forEach(([x,y],j)=>{let [u,v]=p[(j+1)%6],f=t*1.6%1;line(x,y,u,v,lilac+'99',4);line(x,y,800-x,420-y,blue+'35');disk(x+(u-x)*f,y+(v-y)*f,6,lilac)})
  p.forEach(([x,y],j)=>{let r=23+8*sin(3*t-j);glow(x,y,3*r,lilac);disk(x,y,r,lilac);disk(x,y,r*.65,'#281e48');disk(x,y,r*.38,'#faf0ff')})
 }else if(i===2||i===5){
  for(let j=0;j<7;j++)food(75+(j*291+i*48)%660+15*sin(t*.5+j),67+(j*123)%290+18*cos(j+t*.5),1.25,i===2?gold:blue)
  swimmer(i===2?orbit(395,210,222,105,.81):z=>[400+245*sin(z*.6),210+98*sin(z*1.8),Math.atan2(294*cos(z*1.8),245*cos(z*.6))],i===2?teal:lilac,1.1)
 }else if(i===3){
  let f=t%3/3,s=Math.floor(t/3)%2?1:-1
  for(let j=0;j<6;j++){let h=30+125*(1-f)*(.6+.4*sin(j*8+t*3));g.fillStyle=blue+'92';g.fillRect(67+j*27,290-h,15,h)}
  for(let d of [-1,1]){let y=315-(s===d?35*Math.pow(f,4):0);line(500,340,500+d*130,y,blue,8);line(500+d*130-55,y,500+d*130+55,y,teal,20)}
  disk(500,340,35,blue);line(500,340,500+s*80*sin(PI*f),195,teal,6);food(500+s*130,42+210*f,1.65)
 }else{
  line(400,45,400,375,'#ffffff33')
  for(let j of [0,1]){food(190+j*395,198,1.25);food(310+j*395,329,.72);swimmer(orbit(198+395*j,205,j?129:93,111,j?-.94:1.1,j*3),j?red:teal,.85)}
 }
}
function draw(){views.forEach((v,i)=>{const r=v.canvas.getBoundingClientRect();if(r.bottom>=-150&&r.top<=innerHeight+150)paint(i)})}
function frame(now){if(now-last>=33){if(!paused){t+=Math.min(70,now-last)/1000;draw()}last=now}requestAnimationFrame(frame)}
const btn=document.getElementById('toggle')
function label(){btn.textContent=paused?'▷  Play previews':'Ⅱ  Pause previews'}
btn.onclick=()=>{paused=!paused;label()}
label();views.forEach((_,i)=>paint(i));requestAnimationFrame(frame)
if(['#methods','#results','#scene','#links'].includes(location.hash))location.replace('pursuit.html'+location.hash)
