/* The diagrams use a normalized clock. Measurements are shown separately. */
(() => {
const theme = getComputedStyle(document.documentElement);
const accent = theme.getPropertyValue('--acid').trim();
const reference = theme.getPropertyValue('--iris').trim();
const white='#f5f6f5',muted='#afb1bf',dark='#111217',line='#41434e',cyan='#82e5ec';
const cut=x=>Math.min(1,Math.max(0,x));
// Each scene gives the result first, then the change responsible for it.
const entries={
 kernels:['GB300 · 48 workloads','−36.1%','Decode latency','Split the sequence 16 ways, then merge the partial results with two warps.','AKO4X','25.02 μs','Tuned','15.99 μs'],
 prefill:['GB300 · 38 workloads','−33.6%','Prefill latency','Group query heads that share keys and values to avoid repeated reads.','Direct launch','12.36 μs','Tuned','8.21 μs'],
 eda:['Verda AI Lab · agentEDA','Test history','Detecting outdated results','Each run records the design and test versions. After adding test B, the old result only establishes that A passed.'],
 distillation:['DynaMOPD · Multi-teacher distillation','Overlap','Generation and training','Score finished batches and accumulate gradients while longer answers are still being generated. Update weights once per round.'],
 zhulu:['Zhulu AI · Product videos','−96%','Video production cost','The production workflow combines generated images and video with a virtual presenter.','Previous','100','New process','4'],
 translation:['Address translation · 512 MiB range','8,192 → 1','Page mappings','One 512 MiB page covers the same range as 8,192 small pages of 64 KiB each, easing pressure on the TLB.'],
 tensor:['Tensor memory · Four consumer warps','33.80% → 9.72%','Extra load cycles','Changing only the source of matrix operand A reduces the time spent waiting for loads.'],
 overlap:['Compute and communication · Equal bandwidth','10.6 pp','Extra cycles for receiving vs. sending','At matched bandwidth, transfer direction changes how much matrix multiplication slows down.']
};
const ns='http://www.w3.org/2000/svg';
function draw(root,id){
 const svg=root.querySelector('svg'), anim=[];
 function el(name,attrs,content){
  const node=document.createElementNS(ns,name);
  for(const k in attrs)node.setAttribute(k,attrs[k]);
  if(content!==undefined)node.textContent=content;
  svg.append(node);return node;
 }
 // A short wave of arrivals across the drawing, separate from playback.
 function stage(node,x,y){
  node.style.setProperty('--step',Math.round(x*.4+y*.8)+'ms');
  return node;
 }
 function rect(x,y,w,h,fill,r=8,stroke='none'){
  return stage(el('rect',{x,y,width:w,height:h,rx:r,fill,stroke,'stroke-width':1.4}),x,y);
 }
 function text(x,y,str,color=white,size=20,anchor='middle',weight=600){
  return stage(el('text',{x,y,fill:color,'font-size':size,'font-weight':weight,'text-anchor':anchor,'dominant-baseline':'central'},str),x,y);
 }
 function at(a,b,fn){anim.push(t=>fn(cut((t-a)/(b-a))))}
 function block(x,y,w,str,c=reference,start=0,h=46){
  const box=rect(x,y,w,h,'#20212b',10,c);text(x+w/2,y+h/2,str,c,Math.min(19,(w-14)/(str.length*.54)));
  at(start,start+.1,t=>box.setAttribute('fill',t>.01&&t<1?c+'44':'#1b1d25'));
 }
 function wire(points,a,b,c=accent,n=4){
  let d='M'+points[0].join(' ');
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],[u,v]=points[j],m=(x+u)/2;
   d+=' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v;
  }
  const path=stage(el('path',{d,pathLength:1,fill:'none',stroke:'#646875','stroke-width':2.4}),...points[0]);
  const length=path.getTotalLength();
  if(length>14){
   const tip=path.getPointAtLength(length-3),base=path.getPointAtLength(length-13);
   const angle=Math.atan2(tip.y-base.y,tip.x-base.x)*180/Math.PI;
   stage(el('path',{d:'M-8 -4 L0 0 L-8 4',fill:'none',stroke:c,'stroke-opacity':.85,'stroke-width':2.2,transform:'translate('+tip.x+' '+tip.y+') rotate('+angle+')'}),...points[0]);
  }
  const dots=Array.from({length:n},(_,j)=>el('circle',{r:j===0?5:3.2,fill:c}));
  at(a,b,t=>dots.forEach((dot,j)=>{
   const p=t*1.45-j*.45/Math.max(1,n-1);
   dot.style.visibility=p<=0||p>=1?'hidden':'visible';
   if(p>0&&p<1){const v=path.getPointAtLength(length*p);dot.setAttribute('cx',v.x);dot.setAttribute('cy',v.y)}
  }));
 }
 function split(){rect(14,159,532,1,line,0)}
 function title(y,label,c=reference){text(16,y,label,c,23,'start')}
 function bar(x,y,w,h,c,a,b){
  rect(x,y,w,h,c+'47',5);const r=rect(x,y,0,h,c,5);
  at(a,b,t=>r.setAttribute('width',t*w));
 }
 function order(x,y,labels,c,a,b){
  const w=(528-42*(labels.length-1))/labels.length;
  labels.forEach((str,j)=>{
   const xx=x+j*(w+42),t=a+j*(b-a)/labels.length;
   if(j)wire([[xx-42,y+23],[xx,y+23]],t-(b-a)/labels.length,t,c,3);
   block(xx,y,w,str,c,t)
  })
 }
 switch(id){
 case 'kernels': {
  title(21,'Serial',reference);
  text(540,21,'One block at a time',muted,20,'end');
  for(let i=0;i<16;i++)bar(18+i*33,54,28,36,reference,.025+i*.056,.081+i*.056);
  title(139,'Parallel',accent);
  text(540,139,'Process blocks together',muted,20,'end');
  for(let j=0;j<4;j++){
   for(let i=0;i<4;i++)bar(18+i*65,176+j*32,59,25,accent,.025+i*.084,.109+i*.084);
   wire([[276,188+j*32],[364,236]],.36,.56,accent);
  }
  block(364,205,78,'Merge',accent,.51,62);
  wire([[442,236],[485,236]],.54,.68,accent);
  block(485,205,65,'Out',white,.65,62);
  break;
 }
 case 'prefill':
  for(let row=0;row<2;row++){
   const y=row*161,c=row?accent:reference;
   title(y+19,row?'Grouped':'Repeated reads',c);
   text(540,y+19,row?'Several heads share data':'One read per head',muted,20,'end');
   block(16,y+75,110,'Key / value',c,0);
   if(row){wire([[126,y+98],[217,y+98]],.03,.32,c);block(217,y+75,115,'Reuse KV',accent,.29)}
   for(let j=0;j<3;j++){
    const yy=y+56+41*j;
    wire([[row?332:126,y+98],[429,yy]],row?.30:.02+j*.21,row?.64:.53+j*.21,c);
    block(429,yy-17,115,'Head '+(j+1),c,row?.6:.48+j*.21,34)
   }
  }break;
 case 'distillation':
  for(let j=0;j<2;j++){
   const y=161*j;
   title(y+17,j?'Overlap':'Serial',j?accent:reference);
   text(540,y+17,j?'Train on finished batches':'Score after all answers',muted,20,'end');
   const ranges=j?[[0,.44],[.16,.36],[.28,.50],[.73,.79]]:[[0,.44],[.44,.64],[.64,.86],[.86,.92]];
   const row=(k,a,b,c)=>{
    const yy=y+45+k*29;
    bar(111+a*425,yy,(b-a)*425,18,c,a,b);
   };
   ranges.forEach(([a,b],k)=>{
    const yy=y+45+k*29;
    text(15,yy+9,['Generate','Score','Gradients','Update'][k],white,17,'start');
    rect(111,yy,425,18,'#252731',4);
    const color=[reference,cyan,accent,white][k];
    if(k===3)row(k,a,b,color);
    else if(j){
     const starts=[[0,.16,.30],[.16,.30,.44],[.27,.41,.55]][k];
     const ends=[[.15,.29,.44],[.27,.41,.55],[.4,.54,.73]][k];
     starts.forEach((v,n)=>row(k,v,ends[n],color))
    }else row(k,a,b,color)
   });
   const cursor=rect(111,y+41,2,114,white,1);at(0,1,t=>cursor.setAttribute('x',111+425*t))
  }split();break;
 case 'eda':
  title(23,'Original test suite · A only');
  order(16,56,['RTL + test A','Xcelium','A passed'],reference,.01,.41);
  text(280,130,'↓ Add test B',white,19);
  split();title(189,'Check versions before running the new suite',accent);
  order(16,219,['RTL + A, B','Flag stale run','Rerun tests'],accent,.41,.99);
  text(280,298,'The previous run has no result for B',muted,18);break;
 case 'zhulu':
  title(23,'From product selection to a finished video',accent);
  order(16,54,['Reviews','Select & write','Product copy'],reference,0,.49);
  wire([[466,100],[466,154]],.34,.55,accent);
  block(386,154,158,'Images & video',accent,.5);
  wire([[386,177],[320,177]],.53,.69,accent);
  block(187,154,133,'Presenter',accent,.65);
  wire([[187,177],[128,177]],.68,.87,accent);
  block(16,154,112,'Publish',accent,.81);
  break;
 case 'translation':
  for(let j=0;j<2;j++){
   const y=161*j,c=j?accent:reference;
   title(y+20,j?'512 MiB pages · 1 mapping':'64 KiB pages · 8,192 mappings',c);
   for(let k=0;k<32;k++)bar(18+k*16.5,y+46,14,25,c,.04+k*.012,.12+k*.012);
   const count=j?1:16;
   for(let k=0;k<count;k++)bar(18+k*528/count,y+102,528/count-3,22,c,.48+.024*k,.58+.024*k);
   text(280,y+143,j?'One mapping covers the entire range':'Each lower cell represents 512 page mappings',muted,17)
  }split();break;
 case 'tensor':
 case 'overlap':
  for(let j=0;j<2;j++){
   const y=161*j,c=j?accent:reference,tm=id==='tensor';
   const value=tm?[33.8,9.72][j]:[13.64,3.04][j];
   title(y+22,tm?(j?'A from TMEM':'A from shared memory'):(j?'Sending':'Receiving'),c);
   block(16,y+51,131,tm?'MMA':'Copy engine',c,.05);
   block(206,y+51,148,tm?'TMEM':'L2 and HBM',white,.34);
   block(413,y+51,131,tm?'Consumers':'Matmul',cyan,.12);
   const left=[[147,y+74],[206,y+74]];
   for(let k=0;k<3;k++){
    wire(!tm&&j?[...left].reverse():left,.02+.27*k,.27+.27*k,c,3);
    wire([[354,y+74],[413,y+74]],.16+.27*k,.39+.27*k,cyan,3)
   }
   if(tm&&j)wire([[206,y+57],[147,y+57]],.05,.8,accent);
   text(16,y+130,'Overhead',muted,18,'start');
   bar(110,y+121,318*value/(tm?33.8:13.64),17,c,.03,.75);
   text(542,y+129,'+'+value.toFixed(2)+'%',c,21,'end')
  }split();break;
 }
 return t=>anim.forEach(fn=>fn(t));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function player(host,key){
 const root=document.createElement('div');
 root.className='viz';
 root.innerHTML='<div class="vizrow"><span class="vizname"></span><span class="viztag"></span></div><div class="headline"><strong></strong><span></span></div><div class="compare"></div><div class="vizdesc"></div><svg role="img"></svg><div class="vizfoot"><button class="vizplay"></button><input type="range" min="0" max="1000" aria-label="Animation progress"><button class="vizreset">Replay ↻</button></div>';
 const q=s=>root.querySelector(s);
 const slider=q('input'),button=q('.vizplay'),drawing=q('svg');
 host.append(root);
 let id,render,progress,playing=!reduced.matches,visible=false,frame=0,last=0,hold=0;
 // Measuring paths forces layout. Build each drawing once, when visible,
 // and reuse it across pauses, replays and trips back up the page.
 function paint(){
  slider.value=Math.round(progress*1000);
  if(!render && visible)render=draw(root,id);
  if(render)render(progress);
 }
 function tick(now){
  frame=0;
  if(!playing||!visible||document.hidden)return;
  // Let the blocks settle before sending the first signal along a wire.
  if(!last){last=now+hold;hold=0}
  if(now<last){start();return}
  progress+=Math.min(80,now-last)/7000;
  last=now;
  if(progress>1.24)progress=0;
  if(progress<=1.02)paint();
  start();
 }
 function start(){if(!frame&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 function play(value){playing=value;button.textContent=playing?'Pause':'Play';last=0;start()}
 function introduce(){
  hold=playing&&!reduced.matches?660:0;
  last=0;
  root.dispatchEvent(new Event('illustrate'));
 }
 function seek(value){
  hold=0;play(false);progress=value;paint();
  // Scrubbing and pausing should immediately show the selected frame.
  root.getAnimations?.({subtree:true}).forEach(animation=>animation.finish());
 }
 function set(next){
  if(next===id)return;
  id=next;root.dataset.scene=id;
  const [name,result,meaning,description,...pair]=entries[id];
  const nameSlot=q('.vizname');
  nameSlot.textContent=name;
  // An overview points to its own expandable explanation, never another page.
  const detail=host.classList.contains('project-visual') && host.closest('.project')?.querySelector('.project-fold');
  if(detail){
   const a=document.createElement('a');
   a.href='#'+detail.id;
   a.textContent=name+' ↓';
   a.setAttribute('aria-label','Expand project details · '+name);
   nameSlot.replaceChildren(a);
  }
  const selectable=id==='kernels'||id==='prefill';
  if(!selectable)q('.viztag').textContent=id==='zhulu'?'Base cost = 100':pair.length?'Geometric mean':'';
  q('.headline strong').textContent=result;
  q('.headline span').textContent=meaning;
  // Reserve the final dimensions even while a paper is collapsed.
  drawing.setAttribute('viewBox',id==='kernels'?'0 -10 560 328':id==='zhulu'?'0 0 560 217':'0 0 560 328');
  drawing.setAttribute('aria-label',meaning+'. '+description+' Animation timing is illustrative.');
  drawing.replaceChildren();
  render=null;
  q('.vizdesc').textContent=description;
  const comparison=q('.compare');
  comparison.replaceChildren();
  if(pair.length){
   const ratio=parseFloat(pair[3])/parseFloat(pair[1]);
   pair.forEach((_,i)=>{
    if(i%2)return;
    const row=document.createElement('div');
    row.innerHTML='<span>'+pair[i]+'</span><div><i style="width:'+(i?ratio*100:100)+'%"></i></div><b>'+pair[i+1]+'</b>';
    comparison.append(row);
   });
  }

  if(selectable&&!q('.mode')){
   const modes=document.createElement('div');modes.className='mode';
   ['kernels','prefill'].forEach((mode,i)=>{
    const b=document.createElement('button');b.textContent=i?'Prefill':'Decode';b.dataset.mode=mode;
    b.onclick=()=>{set(mode)};
    modes.append(b)
   });
   q('.viztag').replaceChildren(modes);
  }
  root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===id));
  progress=playing?0:1;paint();introduce();play(playing)
 }
 set(key);
 slider.oninput=()=>seek(+slider.value/1000);
 button.onclick=()=>{
  if(playing)return seek(Math.min(progress,1));
  if(progress>=1)progress=0;
  play(true)
 };
 q('.vizreset').onclick=()=>{progress=0;paint();play(true);introduce()};
 // A large card can appear several seconds before its drawing enters view.
 new IntersectionObserver(changes=>{
  // A direct link can queue the initial offscreen and final onscreen state together.
  const e=changes[changes.length-1];
  if(!e.isIntersecting){visible=false;last=0;return}
  if(visible)return;
  visible=true;
  paint();start();
 }).observe(drawing);
 window.addEventListener('beforeprint',()=>{
  if(!render && drawing.getClientRects().length){
   render=draw(root,id);
   render(progress);
  }
 });
 document.addEventListener('visibilitychange',()=>{last=0;start()});
 reduced.addEventListener('change',()=>{if(reduced.matches)seek(1)});
 return set
}
document.querySelectorAll('[data-project]').forEach(slot=>player(slot,slot.dataset.project));
})();
