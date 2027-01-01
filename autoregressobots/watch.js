"use strict";
const $=id=>document.getElementById(id), C={mint:'#85e1cc',gold:'#f7ca78',pink:'#ed9aa1',blue:'#83bbf5',ink:'#e9f6fa',muted:'#a6bfcb',grid:'#27424e',bg:'#071923'};
const pct=x=>(100*x).toFixed(1)+'%';
function options(id,items,def){const el=$(id);el.replaceChildren(...items.map(x=>{const o=document.createElement('option');o.value=Array.isArray(x)?x[0]:x;o.textContent=Array.isArray(x)?x[1]:x;return o}));if(def!==undefined)el.value=def;return el}
const numRange=n=>Array.from({length:n},(_,i)=>i);
async function data(file){const r=await fetch('research/demo-data/'+file+'.json');if(!r.ok)throw Error('Unable to load '+file);return r.json()}
function listen(ids,fn){ids.forEach(id=>$(id).addEventListener('input',fn))}
function play(btn,slider,render,step,ms){let timer;const stop=()=>{clearInterval(timer);timer=null;$(btn).textContent='Play'};$(btn).addEventListener('click',()=>{if(timer){stop();return}const s=$(slider);if(+s.value>=+s.max)s.value=0;render();$(btn).textContent='Pause';timer=setInterval(()=>{s.value=Math.min(+s.max,+s.value+step);render();if(+s.value>=+s.max)stop()},ms)});$(slider).addEventListener('input',()=>{stop();render()});return stop}
function wipe(can){const ctx=can.getContext('2d');ctx.fillStyle=C.bg;ctx.fillRect(0,0,can.width,can.height);return ctx}
function txt(ctx,x,y,text,color=C.muted,size=14,align='left'){ctx.font=size+'px system-ui';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(text,x,y)}
function line(ctx,pts,color,width=2){if(!pts.length)return;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
function dot(ctx,x,y,color,r=4){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
function chart(can,series,xLabels,yMax,tickIndex,opts={}){
 const ctx=wipe(can),w=can.width,h=can.height,pad={l:65,r:20,t:22,b:58}, X=i=>pad.l+(w-pad.l-pad.r)*i/(xLabels.length-1),Y=v=>h-pad.b-(h-pad.t-pad.b)*v/yMax;
 for(let i=0;i<=4;i++){const y=yMax*i/4;line(ctx,[[pad.l,Y(y)],[w-pad.r,Y(y)]],C.grid,1);txt(ctx,pad.l-9,Y(y)+5,opts.percent?pct(y):y.toFixed(yMax<.1?3:1),C.muted,13,'right')}
 xLabels.forEach((v,i)=>{if(i===0||i===xLabels.length-1||xLabels.length<10||i%4===0)txt(ctx,X(i),h-pad.b+19,String(v),C.muted,12,'center')});
 if(opts.chance!==undefined){ctx.setLineDash([6,6]);line(ctx,[[pad.l,Y(opts.chance)],[w-pad.r,Y(opts.chance)]],C.muted,1);ctx.setLineDash([])}
 series.forEach(s=>{if(s.lo){ctx.beginPath();s.lo.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));s.hi.slice().reverse().forEach((v,k)=>ctx.lineTo(X(s.hi.length-1-k),Y(v)));ctx.closePath();ctx.fillStyle=s.color+'20';ctx.fill()}line(ctx,s.values.map((v,i)=>[X(i),Y(v)]),s.color,2.6);dot(ctx,X(tickIndex),Y(s.values[tickIndex]),s.color,5)});
 line(ctx,[[X(tickIndex),pad.t],[X(tickIndex),h-pad.b]],'#b0c9d2',1);
 let bx=pad.l;series.forEach(s=>{line(ctx,[[bx,h-16],[bx+18,h-16]],s.color,3);txt(ctx,bx+24,h-11,s.label,C.ink,12);bx+=24+ctx.measureText(s.label).width+19});
}
async function transfer(){
 const d=await data('transfer');const seeds=[...new Set(Object.keys(d.trials).map(k=>k.split(':')[0]))].sort();
 options('tr-seed',seeds);options('tr-map',numRange(6).map(x=>[x,'Mapping '+(x+1)]));options('tr-cue',numRange(8).map(x=>[x,'Cue '+(x+1)]));options('tr-motor',[[0,'Motor 1'],[1,'Motor 2']]);
 function trial(){
  const key=['tr-seed','tr-map','tr-cue','tr-motor'].map(id=>$(id).value).join(':'),r=d.trials[key];if(!r)return;
  const [object,donor,target,swap,...choice]=r;
  $('tr-scene').innerHTML='<div class="trial-box"><div class="tag-small">Actual object the pulse would reach</div><h3>Object '+(object+1)+'</h3><span>New response: Action '+(target+1)+'</span></div><div class="trial-box"><div class="tag-small">Independently generated donor</div><h3>Object '+(donor+1)+'</h3><span>New response: Action '+(swap+1)+'</span></div>';
  const cases=[[0,'Actual perception',target],[1,'Generated percept',target],[7,'Generated after reset',target],[2,'Feedback cut',target],[4,'Channels shuffled',target],[3,'Donor percept substituted',swap]];
  $('tr-conditions').innerHTML=cases.map(([i,name,t])=>'<div class="trial-condition"><p>'+name+'</p><span class="answer">Action '+(choice[i]+1)+'</span><span class="'+(choice[i]===t?'correct':'wrong')+'">'+(choice[i]===t?'Correct':'Incorrect')+'</span> <span class="label">· target '+(t+1)+'</span></div>').join('');
 }
 listen(['tr-seed','tr-map','tr-cue','tr-motor'],trial);trial();
 const ds=[...new Set(d.dose.map(r=>r[0]))].sort((a,b)=>a-b);
 const series=[[0,'Actual',C.mint],[1,'Generated',C.gold],[2,'Feedback cut',C.pink],[4,'Reset + generated',C.blue]].map(([mode,label,color])=>{const rows=d.dose.filter(r=>r[1]===mode).sort((a,b)=>a[0]-b[0]);return{label,color,values:rows.map(r=>r[2]),lo:rows.map(r=>r[3]),hi:rows.map(r=>r[4])}});
 function dose(){const t=+$('dose').value;chart($('dose-plot'),series,ds,1,t,{percent:true,chance:.25});$('dose').setAttribute('aria-valuetext',ds[t]+' actual encounters');$('dose-numbers').innerHTML=series.map(s=>'<div><span style="color:'+s.color+'">'+s.label+'</span><strong>'+pct(s.values[t])+'</strong><span>95% CI '+pct(s.lo[t])+'–'+pct(s.hi[t])+'</span></div>').join('')+'<div>Actual encounters<strong>'+ds[t]+'</strong></div>'}
 listen(['dose'],dose);dose();
}
async function flow(){
 const d=await data('flow'),labels={turn_band:'Familiar-band rotation',turn_interp:'Untrained intermediate rotation',turn_high:'Untrained fast rotation',turn_low:'Untrained slow rotation',translate_band:'Familiar-band translation',translate_interp:'Untrained intermediate translation',translate_high:'Untrained fast translation',mixed_band:'Never-trained combined motion',mixed_high:'Extrapolated combined motion',turn_reverse:'Rotation reversal',turn_accel:'Rotation acceleration',sequence:'Four-part sequence',stationary:'Stationary'};
 options('flow-scenario',Object.keys(d).map(k=>[k,labels[k]]),'turn_interp');
 function retina(id,a){const can=$(id),ctx=wipe(can),dx=can.width/48,dy=can.height/3;a.forEach((v,i)=>{const n=Math.round(255*Math.max(0,Math.min(1,v)));ctx.fillStyle='rgb('+n+','+n+','+n+')';ctx.fillRect(i%48*dx,Math.floor(i/48)*dy,dx,dy)})}
 const mse=(a,b)=>a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length;
 function render(){const s=d[$('flow-scenario').value],t=+$('flow-time').value,fr=t?s.frames[t]:[s.initial,s.initial,s.initial];$('flow-tick').textContent=t+' / 16';
 for(const [id,a] of [['actual',fr[0]],['generated',fr[1]],['blind',fr[2]],['initial',s.initial]])retina(id,a);
 for(const [id,a] of [['generated-error',fr[1]],['blind-error',fr[2]],['initial-error',s.initial]])$(id).textContent='MSE '+mse(fr[0],a).toFixed(4);
 const f=numRange(17).map(i=>i?s.frames[i]:[s.initial,s.initial,s.initial]);
 const series=[{label:'Generated',color:C.mint,values:f.map(r=>mse(r[0],r[1]))},{label:'Motor blind',color:C.gold,values:f.map(r=>mse(r[0],r[2]))},{label:'Held initial',color:C.pink,values:f.map(r=>mse(r[0],s.initial))}];
 chart($('flow-error'),series,numRange(17),Math.max(.003,...series.flatMap(s=>s.values))*1.07,t);
 }
 const stop=play('flow-play','flow-time',render,1,460);listen(['flow-scenario'],()=>{stop();$('flow-time').value=4;render()});render();
}
async function motors(){
 const d=await data('motors'),names={founder:'Selected founder',evolved:'Evolved for action choice',shuffled:'Same motor values, shuffled time',neutral:'Neutral evolution'},keys=['founder','evolved','shuffled','neutral'];
 options('motor-seed',Object.keys(d.traces).sort().map(x=>[x,x]));
 $('motor-grid').innerHTML=keys.map(k=>'<article class="motor-cell"><h3>'+names[k]+'</h3><canvas id="path-'+k+'" width="420" height="270" role="img" aria-label="'+names[k]+' recorded path"></canvas><canvas id="drive-'+k+'" width="420" height="102" role="img" aria-label="'+names[k]+' two wheel motor values"></canvas><p id="metrics-'+k+'"></p></article>').join('');
 function render(){const seed=$('motor-seed').value,s=d.traces[seed],t=+$('motor-time').value;$('motor-tick').textContent=t+' / 799';
 const all=keys.flatMap(k=>s[k]),xs=all.map(r=>r[0]),ys=all.map(r=>r[1]),xmin=Math.min(...xs),ymin=Math.min(...ys),xmax=Math.max(...xs),ymax=Math.max(...ys);
 keys.forEach(k=>{const a=s[k],can=$('path-'+k),ctx=wipe(can),w=can.width,h=can.height,scale=Math.min((w-44)/Math.max(.1,xmax-xmin),(h-44)/Math.max(.1,ymax-ymin)),X=x=>w/2+(x-(xmin+xmax)/2)*scale,Y=y=>h/2-(y-(ymin+ymax)/2)*scale;
 for(let gx=Math.ceil(xmin);gx<=xmax;gx++)line(ctx,[[X(gx),Y(ymin)],[X(gx),Y(ymax)]],C.grid,1);
 for(let gy=Math.ceil(ymin);gy<=ymax;gy++)line(ctx,[[X(xmin),Y(gy)],[X(xmax),Y(gy)]],C.grid,1);
 line(ctx,a.slice(0,t+1).map(r=>[X(r[0]),Y(r[1])]),k==='shuffled'?C.gold:C.mint,2.2);
 dot(ctx,X(a[0][0]),Y(a[0][1]),C.ink,3);const [x,y,th]=a[t],cx=X(x),cy=Y(y),rr=10;dot(ctx,cx,cy,C.gold,5);line(ctx,[[cx,cy],[cx+rr*Math.cos(th),cy-rr*Math.sin(th)]],C.gold,3);
 txt(ctx,10,18,'Observed path · 1-unit grid',C.muted,12);
 const c=$('drive-'+k),cc=wipe(c),start=Math.max(0,t-119),dx=(c.width-46)/119,Ym=v=>45-v*30;
 line(cc,[[36,45],[c.width-10,45]],C.grid,1);txt(cc,5,17,'+1',C.muted,11);txt(cc,5,78,'−1',C.muted,11);
 line(cc,a.slice(start,t+1).map((r,i)=>[36+dx*i,Ym(r[3])]),C.mint,1.5);line(cc,a.slice(start,t+1).map((r,i)=>[36+dx*i,Ym(r[4])]),C.gold,1.5);txt(cc,36,94,'Left wheel',C.mint,12);txt(cc,128,94,'Right wheel',C.gold,12);
 const m=d.metrics[seed][k];$('metrics-'+k).textContent='Held accuracy '+pct(m[0])+' · oscillation '+m[1].toFixed(3)+' · collision now '+(a[t][5]?'yes':'no');
 })}
 const stop=play('motor-play','motor-time',render,3,60);listen(['motor-seed'],()=>{stop();render()});render();
}
async function neural(){
 const d=await data('neural'),keys=['0','1','3'],names={'0':'Intact learned recurrence','1':'Acute recurrent cut','3':'Acute fatigue cut'};
 options('neural-seed',Object.keys(d.traces).sort());$('neural-grid').innerHTML=keys.map(k=>'<article class="neural-cell"><h3>'+names[k]+'</h3><canvas width="920" height="175" id="nn-'+k+'" role="img" aria-label="'+names[k]+' population heatmap"></canvas></article>').join('');$('neural-time').max=250;
 function render(){const seed=$('neural-seed').value,s=d.traces[seed],t=+$('neural-time').value;$('neural-tick').textContent=(t*2)+' ticks';$('neural-status').textContent='Held-out initialization 1: '+(d.qualified[seed]?'meets recurring-group criterion':'does not meet recurring-group criterion')+' (observer measured)';
 // Raw unit order, shared across conditions. Use exactly the same 0–1 scale.
 keys.forEach(k=>{const can=$('nn-'+k),ctx=wipe(can),frames=s[k],dx=(can.width-45)/frames.length,dy=(can.height-30)/48;frames.forEach((h,j)=>h.forEach((v,i)=>{const u=Math.max(0,Math.min(1,v)),r=Math.round(10+170*u),g=Math.round(26+210*u),b=Math.round(42+174*u);ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(37+j*dx,5+i*dy,dx+.1,dy+.1)}));const x=37+t*dx;line(ctx,[[x,3],[x,can.height-23]],C.gold,2);txt(ctx,4,18,'1',C.muted,12);txt(ctx,4,can.height-28,'48',C.muted,12);txt(ctx,37,can.height-6,'0',C.muted,12);txt(ctx,can.width-6,can.height-6,'500 ticks',C.muted,12,'right')});
 }
 const stop=play('neural-play','neural-time',render,3,70);listen(['neural-seed'],()=>{stop();render()});render();
}
for(const [name,fn] of [['transfer',transfer],['flow',flow],['toddling',motors],['assemblies',neural]])fn().catch(e=>{console.error(e);document.querySelector('#'+name+' .demo-panel').insertAdjacentHTML('afterbegin','<p role="alert">Unable to load the saved data. Try refreshing, or open the linked study report.</p>')});
