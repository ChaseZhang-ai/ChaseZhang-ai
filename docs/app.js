const $=q=>document.querySelector(q),tabs=[...document.querySelectorAll('.actions button')],slider=$('#select');
const studies=[
['The 16 GiB Translation Cliff','On Grace–Blackwell with 64 KiB pages, random gather throughput fell 29× as the working set grew from 16 to 20 GiB. Move through the measured points to see how quickly the drop begins.','grace-blackwell-ats-tlb-page-walk-regimes','paper/paper.pdf','Random gather / Gops per second','Working set in GiB',['16.125','16.25','16.5','17','20','64','96'],['3.508','1.863','0.940','0.437','0.124','0.0324','0.0290']],
['Blackwell Ultra’s Tensor Memory Pipeline','Changing where the matrix multiply reads operand A changes the cost of concurrent tensor memory loads. I measured this effect at four consumer warps, N = 128 and x32, then modeled stalls between cooperating thread blocks.','blackwell-ctap','docs/paper.pdf','Extra TMEM load cycles / %','Operand A source',['Shared memory','Tensor memory'],['33.80','9.72']],
['Beyond SM Isolation','Communication can slow matrix multiplication even when it uses no streaming multiprocessors. I ran over 2,800 trials on four GB300 GPUs. Compare runtime prediction errors across 60 held-out configurations.','gb300-sm-isolation','paper/gb300-sm-isolation-coupling-v03.pdf','Runtime prediction / MAPE in %','Performance model',['Linear HBM','C4 v1','C4 v2'],['10.09','4.26','2.11']]];
function show(i){
 const [title,desc,repo,pdf,metric,choice,labels,values]=studies[i];

 for(const [id,v] of Object.entries({description:desc,metric}))$('#'+id).textContent=v;
 slider.max=labels.length-1;slider.value=i===0?1:labels.length-1;
 $('.ticks').replaceChildren();
 const ticks=labels.map((l,j)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{slider.value=j;slider.oninput()};$('.ticks').append(b);return b});
 slider.oninput=()=>{
 const j=+slider.value;$('#value').textContent=values[j]+(i?'%':'');
 $('#choice').textContent=choice+' · '+labels[j];
 slider.setAttribute('aria-valuetext',labels[j]+', '+values[j]+' '+metric);
 $('.scale div').style.width=100*values[j]/values[0]+'%';
 ticks.forEach((b,k)=>b.setAttribute('aria-pressed',j===k))};
 slider.oninput()
}
const experiment=$('#experiment');
function selectStudy(i){
 tabs.forEach((b,j)=>{
  b.setAttribute('aria-expanded',i===j);
  b.textContent=i===j?'Hide data −':'View data +';
 });
 experiment.hidden=i<0;
 if(i>=0){
  tabs[i].closest('.study').append(experiment);
  show(i);
 }
}
function followLink(){
 const i=tabs.findIndex(b=>'#'+b.closest('.study').id===location.hash);
 selectStudy(i);
 if(i>=0)tabs[i].closest('.study').scrollIntoView({block:'start'});
}
tabs.forEach((b,i)=>b.onclick=()=>{
 const study=b.closest('.study'),open=b.getAttribute('aria-expanded')!=='true';
 selectStudy(open?i:-1);
 history.replaceState(null,'',open?'#'+study.id:'#papers');
 if(open && (study.getBoundingClientRect().bottom>innerHeight||study.getBoundingClientRect().top<76))study.scrollIntoView({block:'start'});
});
window.addEventListener('hashchange',followLink);
followLink();
const canvas=$('canvas'),ctx=canvas.getContext('2d'),{cos,sin,PI}=Math;
ctx.font='100px Impact,Arial,sans-serif';
if(ctx.measureText('CHENGZHU').width>475)document.documentElement.classList.add('fallback');
const points=[],colors=[];
for(let j=0;j<3;j++)for(let n=0;n<=40;n++)colors.push('rgb('+[[194,255,57],[206,195,255],[245,249,255]][j].map(v=>Math.round(v*n/40)).join(',')+')');
for(let i=0;i<172;i++)for(let j=0;j<42;j++){
 const u=i*2*PI/172,v=j*2*PI/42+u*2,r=1.28+.54*cos(3*u)+.43*cos(v),t=j*PI/21;
 const px=(i%43-21)/13,py=(j-20.5)/13,layer=Math.floor(i/43);
 const lat= Math.asin((j-20.5)/21);
 points.push([r*cos(2*u),r*sin(2*u),.67*sin(3*u)+.43*sin(v),(1.51+.61*cos(t))*cos(u),(1.51+.61*cos(t))*sin(u),.61*sin(t)+.39*cos(5*u),j<8?0:j<22?41:82,
 px,py,(layer-1.5)*.68,
 (u/PI-1)*3.8,(j-20.5)*.08,.7*sin(2*u+t)+.26*cos(3*u),
 1.95*cos(lat)*cos(u),1.95*cos(lat)*sin(u),1.95*sin(lat),
 r*cos(2*u),r*sin(2*u),.67*sin(3*u)+.43*sin(v)])
}
let angle=0,tilt=.51,mix=0,target=0,drag=null,last=0,frame=0,visible=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sections=[...document.querySelectorAll('section')],nav=[...document.querySelectorAll('nav a')];
let active=-1;
function track(){
 const i=Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.43));
 if(i===active)return;
 active=i;target=i;requestDraw();
 nav.forEach((a,j)=>a.classList.toggle('current',j===i-1));
 document.body.dataset.part=sections[i].id;
}
function draw(){
 const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));if(canvas.width!==size)canvas.width=canvas.height=size;
 ctx.setTransform(size/5.25,0,0,size/5.25,size/2,size/2);ctx.clearRect(-3,-3,6,6);
 const a=angle,b=tilt+.22*sin(angle),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),buckets=Array.from({length:41},()=>[]);
 const offset=[0,3,7,10,13],to=offset[target],ease=paused?1:.105;
 for(const p of points){
 for(let k=0;k<3;k++)p[16+k]+=(p[to+k]-p[16+k])*ease;
 const x=p[16],y=p[17],z=p[18],h=x*sa+y*ca;
 const l=Math.max(4,Math.min(40,Math.round(23+12*(h*sb+z*cb))));
 buckets[l].push(x*ca-y*sa,h*cb-z*sb,p[6])}
 buckets.forEach((v,l)=>{for(let i=0;i<v.length;i+=3){ctx.fillStyle=colors[l+v[i+2]];ctx.beginPath();ctx.arc(v[i],v[i+1],.009+.00032*l,0,2*PI);ctx.fill()}})
}
function tick(now){frame=0;if(!visible)return;
 const dt=Math.min(60,now-last);last=now;
 if(!paused&&!drag)angle+=dt*.00052;
 mix+= (target-mix)*(paused?1:1-Math.exp(-dt/190));draw();
 if(!paused||Math.abs(mix-target)>.001)requestDraw()
}
function requestDraw(){if(!frame)frame=requestAnimationFrame(tick)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)requestDraw()}).observe(canvas);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{if(!drag)return;angle+=(e.clientX-drag[0])*.012;tilt+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];requestDraw()};
canvas.onlostpointercapture=()=>drag=null;
$('#shape').onclick=()=>{target=(target+1)%5;requestDraw()};
window.addEventListener('scroll',track,{passive:true});track();
function label(){$('#pause').textContent=paused?'Play':'Pause'}
$('#pause').onclick=()=>{paused=!paused;label();requestDraw()};label();
window.addEventListener('resize',requestDraw);requestDraw()
