const $=id=>document.getElementById(id),canvas=$('sea'),g=canvas.getContext('2d'),pCol='#ff896e',qCol='#50ead2'
let step,historyRows=[],index=0,arena=810001,frames=[],time=0,last=0,playing=true,loop=false,report,env
for(let i=17;i<=28;i++)$('seed').add(new Option(String(i),i))
function reset(){
 env=$('type').value==='reactive'?'duel':$('type').value
 step=Evo.experiment(+$('seed').value,env,$('type').value==='reactive')
 historyRows=[];arena=810001;$('cut').value='0';$('food').hidden=env!=='duel'
 $('preyCut').disabled=$('bothCut').disabled=env!=='duel'
 choose(0);run(true)
}
function choose(k){
 index=Math.min(100,Math.max(0,k))
 while(historyRows.length<=index)historyRows.push(step())
 $('gen').textContent='Generation '+index;$('range').value=index;$('count').textContent=index+' / 100'
 replay();graph()
}
function replay(){
 const r=historyRows[index],cut=+$('cut').value
 frames=[];time=0
 const orig=Evo.bout(r.p,r.q,arena,env),label=a=>a.caught?'caught at tick '+a.t:'escaped'
 report=Evo.bout(r.p,r.q,arena,env,cut,frames)
 $('comparison').textContent='Intact pair '+label(orig)+'. '+(cut?'With intervention, prey '+label(report)+'.':'Try removing memory and replaying this start.')
 draw()
}
function run(on){playing=on;$('play').textContent=on?'Pause':'Play';$('status').textContent=on?(loop?'REPLAY':'LIVE'):'PAUSED'}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
function line(c,x,y,u,v,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function glow(x,y,r,c){let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00');dot(g,x,y,r,h)}
const bg=document.createElement('canvas');bg.width=bg.height=900
const b=bg.getContext('2d'),h=b.createRadialGradient(400,300,30,510,440,680)
h.addColorStop(0,'#103f50');h.addColorStop(1,'#051528');b.fillStyle=h;b.fillRect(0,0,900,900)
for(let i=0;i<900;i+=60){line(b,i,0,i,900,'#87c8d710');line(b,0,i,900,i,'#87c8d710')}
for(let i=0;i<700;i++)dot(b,(i*723.051)%900,(i*131.341)%900,i%4*.43,'#d6fbff34')
function swimmer(key,color,t){
 let a=frames[t][key],s=key==='p'?1:.84
 for(let j=Math.max(1,t-80);j<=t;j++){
  let m=frames[j-1][key],n=frames[j][key]
  if(Math.abs(n[0]-m[0])<.5&&Math.abs(n[1]-m[1])<.5){
   g.globalAlpha=(1-(t-j)/81)*.74;line(g,m[0]*900,m[1]*900,n[0]*900,n[1]*900,color,1+4*g.globalAlpha)
  }
 }
 g.globalAlpha=1
 for(let dx of [-1,0,1])for(let dy of [-1,0,1]){
  const x=(a[0]+dx)*900,y=(a[1]+dy)*900;if(x< -100||x>1000||y< -100||y>1000)continue
  g.save();g.translate(x,y);g.rotate(a[2]);g.scale(s,s)
  glow(0,0,84,color+'44')
  for(let i=-3;i<=3;i++){
   g.beginPath();g.moveTo(-14,i*4);g.bezierCurveTo(-40,i*5,-58,i*3+Math.sin(time*.22)*12,-78+Math.abs(i)*8,i*6+Math.cos(time*.2+i)*7)
   g.lineWidth=1.7;g.strokeStyle=color+'99';g.stroke()
  }
  for(let d of [-1,1]){
   g.save();g.scale(1,d);g.beginPath();g.moveTo(13,14);g.quadraticCurveTo(-10,37+5*Math.sin(time*.21),-32,33);g.lineTo(-14,8);g.fillStyle=color+'88';g.fill();g.strokeStyle=color;g.stroke();g.restore()
  }
  g.beginPath();g.moveTo(-31,0);g.bezierCurveTo(-9,-30,29,-24,34,0);g.bezierCurveTo(29,24,-9,30,-31,0);g.fillStyle=color;g.fill();g.strokeStyle='#faffff99';g.lineWidth=2;g.stroke()
  for(let d of [-1,1]){line(g,23,d*10,46,d*23,color,2);dot(g,46,d*23,3,'white');dot(g,15,d*8,5,'#10303b');dot(g,16,d*7,2,'white')}
  for(let i=0;i<3;i++)line(g,-14+i*7,-7-i*2,-14+i*7,7+i*2,'#08283666',3)
  g.restore()
 }
}
function draw(){
 const t=Math.min(report.t,Math.floor(time)),f=frames[t]
 g.drawImage(bg,0,0)
 if(env==='duel')for(let [u,v] of f.food){
  let x=u*900,y=v*900
  glow(x,y,85,'#ffcf6250');dot(g,x,y,22,'#ffcc6624')
  for(let i=0;i<7;i++)dot(g,x+Math.sin(i*9)*11,y+Math.cos(i*9)*11,3.5+i%3,'#ffc664')
  dot(g,x,y,6,'#fff1b6')
 }
 swimmer('q',qCol,t);swimmer('p',pCol,t)
 $('event').textContent=t===report.t?(report.caught?'Caught':'Escaped')+' · '+t:'Tick '+t+' / 260'
}
function graph(){
 const c=$('plot').getContext('2d'),key=$('metric').value,lim=key==='units'?6:key==='edges'?6:1
 c.clearRect(0,0,660,196);c.font='22px system-ui';c.fillStyle='#46616a'
 for(let i=0;i<3;i++){line(c,68,22+65*i,639,22+65*i,'#d9e3e5',2);c.fillText((lim*(1-i/2)).toString(),5,28+65*i)}
 for(let i=0;i<=100;i+=25)c.fillText(String(i),61+i*5.57,190)
 const get=(r,k)=>key==='rate'?r.rate:r[k][key]
 for(let k of ['ps','qs']){
  if(k==='qs'&&(env!=='duel'||key==='rate'))continue
  const color=k==='ps'?'#c45034':'#008273'
  let y=0
  for(let i=0;i<=index;i++){
   const z=152-130*get(historyRows[i],k)/lim
   if(i)line(c,68+(i-1)*5.7,y,68+i*5.7,z,color,4);y=z
  }
  dot(c,68+index*5.7,y,6,color)
 }
 const r=historyRows[index]
 $('pred').textContent=key==='rate'?Math.round(64*r.rate)+' of 64 captured':'Predator '+get(r,'ps').toFixed(2)
 $('prey').textContent=key!=='rate'&&env==='duel'?'Prey '+get(r,'qs').toFixed(2):''
}
function frame(ms){
 if(playing){
  time+=Math.min(ms-last,100)*$('speed').value/1000
  if(time>report.t+Math.min(50,Number($('speed').value)*.7)){
   if(loop){run(false)}
   else if(index===100)run(false)
   else choose(index+1)
  }
  draw()
 }
 last=ms;requestAnimationFrame(frame)
}
$('play').onclick=()=>{loop=false;if(time>=report.t)time=0;run(!playing)}
$('replay').onclick=()=>{loop=true;time=0;run(true)}
$('range').oninput=()=>{choose(+$('range').value);time=report.t;draw();run(false)}
$('metric').onchange=graph
$('type').onchange=$('seed').onchange=$('reset').onclick=()=>{loop=false;reset()}
for(const [id,n] of [['back',-1],['forward',1],['end',100]])$(id).onclick=()=>{loop=true;choose(index+n);run(true)}
$('scene').onclick=()=>{arena=810001+(arena-810000)%48;replay();loop=true;run(true)}
$('cut').onchange=()=>{replay();loop=true;run(true)}
$('links').innerHTML=['duel','still','random','fixed','reactive','controls','history'].map(k=>'<a download href="'+k+'.csv">'+k+'.csv</a>').join(' · ')
reset();time=38;draw();requestAnimationFrame(frame)
