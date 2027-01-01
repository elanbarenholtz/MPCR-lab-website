'use strict'
const Evo=(()=>{
function rng(s){return ()=>{let z=s=(s+0x6D2B79F5)|0;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296}}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>x-Math.floor(x),dif=x=>x-Math.round(x)
const size=16,limit=260
// A pair of motor cells and up to four additional cells. Each has two sensor
// weights, a bias, a retention fraction and one optional recurrent edge.
function cell(r){return [4*r()-2,4*r()-2,r()-.5,0,-1,0]}
function mutate(G,r,reactive){
 const g=G.map(v=>v.slice()),pick=()=>Math.floor(r()*g.length)
 if(!reactive&&r()<.085&&g.length<6)g.push(cell(r))
 if(g.length>2&&r()<.055){g.pop();for(let c of g)if(c[4]>=g.length)c[4]=-1}
 for(let v of g){
  for(let k of [0,1,2,5])if(r()<.32)v[k]=clamp(v[k]+(r()+r()-1)*(k===2?.42:1.4),-6,6)
  if(!reactive&&r()<.26)v[3]=clamp(v[3]+(r()-.48)*.75,0,.96)
  if(!reactive&&r()<.13){v[4]=v[4]!==-1&&r()<.42?-1:pick();v[5]=r()*4-2}
 }
 return g
}
function body(g,x,y,a){return {g,x,y,a,h:new Float64Array(g.length),u:new Float64Array(g.length),work:0}}
function move(b,l,r,speed,off){
 const {g,h,u}=b
 for(let i=0;i<g.length;i++){
  let c=g[i],d=off?0:c[3],v=c[0]*l+c[1]*r+c[2]
  if(!off&&c[4]>=0)v+=c[5]*h[c[4]]
  u[i]=d*h[i]+(1-d)*Math.tanh(v)
  b.work+=Math.abs(u[i])
 }
 b.h=u;b.u=h
 advance(b,.15*(u[1]-u[0]),speed*(.63+.18*(u[0]+u[1])))
}
function advance(b,turn,s){b.a+=turn;b.x=wrap(b.x+s*Math.cos(b.a));b.y=wrap(b.y+s*Math.sin(b.a))}
function sense(x,y,b,k){const dx=dif(x-b.x),dy=dif(y-b.y);return 1/(1+k*(dx*dx+dy*dy))}
function fee(b){let cost=0;for(let c of b.g)cost+=.0015+.004*(c[4]>=0);return cost+.001*b.work/limit}
function bout(P,Q,seed,mode='duel',off=0,frames=null){
 const r=rng(seed),a=r()*6.283
 let p=body(P,.5+.21*Math.cos(a),.5+.21*Math.sin(a),a+Math.PI+(r()-.5)*2.6)
 let q=body(Q,.5-.21*Math.cos(a),.5-.21*Math.sin(a),r()*6.283)
 const food=Array.from({length:5},()=>({x:r(),y:r()}))
 let caught=false,meals=0,closeness=0,t=0,wander=0
 for(;t<limit;t++){
  let pc=Math.cos(p.a),ps=Math.sin(p.a),qc=Math.cos(q.a),qs=Math.sin(q.a)
  const pl=sense(p.x+.055*pc-.04*ps,p.y+.055*ps+.04*pc,q,48)
  const pr=sense(p.x+.055*pc+.04*ps,p.y+.055*ps-.04*pc,q,48)
  let xl=q.x+.045*qc-.04*qs,yl=q.y+.045*qs+.04*qc,xr=q.x+.045*qc+.04*qs,yr=q.y+.045*qs-.04*qc
  let l=-sense(xl,yl,p,48),rr=-sense(xr,yr,p,48)
  if(mode==='duel')for(let f of food){l+=.43*sense(xl,yl,f,155);rr+=.43*sense(xr,yr,f,155)}
  if(frames)frames.push({p:[p.x,p.y,p.a],q:[q.x,q.y,q.a],food:food.map(f=>[f.x,f.y]),meals})
  move(p,pl,pr,.013,off&1)
  if(mode==='duel')move(q,l,rr,.011,off&2)
  if(mode==='fixed')advance(q,clamp(2*(rr-l),-.22,.22),.008)
  if(mode==='random'){wander=.88*wander+.14*(r()-.5);advance(q,wander,.008)}
  const d=Math.hypot(dif(p.x-q.x),dif(p.y-q.y))
  closeness+=1-d
  if(mode==='duel')for(let f of food)if(dif(q.x-f.x)**2+dif(q.y-f.y)**2<.0025){meals++;f.x=r();f.y=r()}
  if(d<.043){caught=true;t++;break}
 }
 if(frames)frames.push({p:[p.x,p.y,p.a],q:[q.x,q.y,q.a],food:food.map(f=>[f.x,f.y]),meals})
 return {caught,t,meals,p:(caught?1.5-t/limit:0)+.34*closeness/t-fee(p),q:t/limit+.12*meals-fee(q)}
}
function experiment(seed=17,mode='duel',reactive=false){
 const r=rng(seed),pop=()=>Array.from({length:size},()=>[cell(r),cell(r)])
 let P=pop(),Q=pop(),gen=0
 function next(){
  const ps=P.map(()=>0),qs=Q.map(()=>0)
  let hits=0
  const sample=rng(seed*5791+gen*131)
  for(let k=0;k<4;k++){
   let shift=Math.floor(sample()*size),s=Math.floor(sample()*2147483647)
   for(let i=0;i<size;i++){
    let j=(i+shift)%size,z=bout(P[i],Q[j],s,mode)
    ps[i]+=z.p;qs[j]+=z.q;hits+=+z.caught
   }
  }
  function rank(pool,score){
   let idx=pool.map((_,i)=>i).sort((a,b)=>score[b]-score[a])
   let top=pool[idx[0]]
   const mean=f=>pool.reduce((a,g)=>a+f(g),0)/size
   let stats={keep:mean(g=>g.reduce((v,c)=>v+c[3],0)/g.length),edges:mean(g=>g.filter(c=>c[4]>=0).length),units:mean(g=>g.length)}
   let kids=idx.map((i,j)=>j<2?pool[i]:mutate(pool[idx[Math.floor(r()*5)]],r,reactive))
   return {top,stats,kids}
  }
  let p=rank(P,ps),q=rank(Q,qs)
  const row={gen:gen++,p:p.top,q:q.top,ps:p.stats,qs:q.stats,rate:hits/64}
  P=p.kids;if(mode==='duel')Q=q.kids
  return row
 }
 return next
}
return {bout,experiment,limit}
})()
if(typeof module!=='undefined')module.exports=Evo
