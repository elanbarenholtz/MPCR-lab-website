function randomStream(seed){
 let s=seed|0;return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const clip=x=>Math.min(1,Math.max(-1,x)), wrap=x=>x-Math.floor(x), diff=x=>x-Math.round(x)
class Brain{
 constructor(seed,mode){
  this.mode=mode
  this.noise=randomStream(seed*92831+21731)
  this.rand=randomStream(seed*17027+57911)
  this.x=new Float64Array(6)
  this.w=Float64Array.from({length:18},()=>this.draw())
  this.dry=0
 }
 draw(){
  const z=2*this.rand()-1
  return this.mode==='uniform'?z:Math.tanh(6*z)
 }
 act(l,r){
  const {x,w}=this
  let p=x[5]
  for(let i=0;i<6;i++){
   const old=x[i]
   const u=3*(w[3*i]*l+w[3*i+1]*r)+.13*(this.noise()-.5)
   const target=this.mode&2?Math.tanh(u+.33*w[3*i+2]*p):Math.tanh(u)
   x[i]=this.mode&1?old+.52*(target-old):target
   p=old
  }
  return [clip(.6+.65*x[0]),clip(.6+.65*x[3])]
 }
 adapt(fed){
  // One counter suffices for identical local copies receiving the same pulse.
  this.dry=fed?0:this.dry+1
  if(this.dry>=170){
   for(let i=0;i<this.w.length;i++)if(this.rand()<.35)this.w[i]=this.draw()
   this.dry=115
  }
 }
}
class Animal{
 constructor(seed,mode='learn',cost=.0006){
  const rnd=randomStream(seed*137413+124)
  this.food=Array.from({length:7},()=>({x:rnd(),y:rnd(),dx:(rnd()-.5)*.0015,dy:(rnd()-.5)*.0015,q:.22}))
  this.x=this.y=.5;this.a=rnd()*Math.PI*2; this.c=new Brain(seed,mode);this.cost=cost;this.mode=mode;this.e=8;this.t=0;this.gross=0
 }
 sample(side){
  const x=this.x+.04*Math.cos(this.a)-side*.025*Math.sin(this.a), y=this.y+.04*Math.sin(this.a)+side*.025*Math.cos(this.a)
  let s=0
  for(const f of this.food){s+=Math.exp(-(diff(x-f.x)**2+diff(y-f.y)**2)/.02)*f.q/.22}
  return Math.tanh(s)
 }
 step(polarity=1,locked=false,donor=false){
  if(this.e<=0)return
  const [l,r]=this.c.act(this.sample(1),this.sample(this.mode==='mono'?1:-1))
  this.a+=polarity*.16*(r-l)
  this.x=wrap(this.x+.004*(l+r)*Math.cos(this.a));this.y=wrap(this.y+.004*(l+r)*Math.sin(this.a))
  let gain=0
  for(const f of this.food){
   f.x=wrap(f.x+f.dx);f.y=wrap(f.y+f.dy)
   const g=diff(this.x-f.x)**2+diff(this.y-f.y)**2<.045**2?Math.min(.009,f.q):0
   gain+=g; f.q=Math.min(.22,f.q-g+.00045)
  }
  this.gross+=gain;this.e=Math.max(0,Math.min(8,this.e+gain-this.cost-.00014*(l*l+r*r)))
  this.t++
  if(!locked)this.c.adapt(this.mode==='yoked'?donor:gain>0)
  return gain>0

 }
}
const fs=require('fs'),assert=require('assert')
const count=100, T=30000
const seeds=Array.from({length:count},(_,i)=>3011+i)
function settings(seed){
 const rand=randomStream(50237*seed+77)
 return {seed,sign:seed%2?1:-1,first:9000+Math.floor(rand()*2000),second:19000+Math.floor(rand()*2000)}
}
const mode=+process.argv[2],csv=['seed,mode,life,alive,intake,food8000']
for(let i=0;i<400;i++){
 const seed=i<100?3011+i:21001+i-100
 const {first,second,sign}=settings(seed),a=new Animal(seed,mode)
 let food=0
 for(let j=0;j<T&&a.e>0;j++){
 a.step(sign*(j>=first&&j<second?-1:1))
 if(j===7999)food=a.gross
 }
 csv.push([seed,mode,a.t,+(a.e>0),a.gross,food].join(','))
 if((i+1)%100===0)fs.writeFileSync(mode+'.csv',csv.join('\n')+'\n')
}
