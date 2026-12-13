/* The diagrams use a normalized clock. Measurements are shown separately. */
(() => {
const green='#c1fa48',purple='#c3b0ff',white='#f5f6f5',muted='#afb1bf',dark='#111217',line='#41434e',cyan='#82e5ec';
const cut=x=>Math.min(1,Math.max(0,x));
const entries={
 kernels:['GPU 解码','长序列分块，并行计算后合并','GB300 · 48 个负载','25.02 → 15.99 μs','几何平均延迟降低 36.1%','把键值序列分给多个线程块。两个线程束合并 16 份局部结果，恢复统一的归一化输出。'],
 prefill:['GPU 预填充','让多个查询头复用一次读取','GB300 · 38 个负载','12.36 → 8.21 μs','几何平均延迟降低 33.6%','同组查询头共享键和值。把它们放在一起处理，减少对同一份数据的重复读取。'],
 eda:['agentEDA','新增测试后，旧结果还有效吗？','Verda AI Lab','7 nm 芯片项目','验证记录跨会话可追溯','示例中 RTL 未变，但测试新增了边界用例。旧记录只覆盖测试 A，新组合需要重新仿真。'],
 distillation:['DynaMOPD','短回答先训练，长回答继续生成','分布式蒸馏','轮末统一更新','同一轮使用相同学生权重','先完成的样本先评分、累积梯度。未完成请求可在分块边界迁移，腾出整组 GPU。'],
 chip:['AME-Chip','一次解码如何穿过芯片','开源设计 · 门级仿真','46 字节一致','串口输出与 RTL 的 MD5 相同','控制器下发指令，DMA 分块搬运权重，矩阵引擎执行计算。最后对比 RTL 与门级仿真输出。'],
 zhulu:['逐鹿 AI','从市场反馈到带货视频','逐鹿 AI · 制作环节','制作成本降低 96%','按原成本 100 归一化','开源模型辅助选品和文案生成，图像与视频生成结合虚拟主播，形成可分发的带货视频。'],
 toys:['对话式玩具','一次对话如何往返云端','产品覆盖','20+ 个角色','微信小程序用户 3 万人','嵌入式控制器把交互接入云端模型，再将响应带回玩具。微信小程序提供配套入口。'],
 translation:['地址翻译','相同地址范围，需要多少条映射？','96 GiB · 随机读取','0.0290 → 3.7339 Gops/s','64 KiB 页与 512 MiB 页','上图以 512 MiB 地址范围为例，一个大页覆盖 8,192 个小页。相同的随机访问范围需要更少的地址映射，从而减轻页表遍历压力。'],
 tensor:['张量存储器','改变操作数 A 的来源','四个消费线程束 · x32','33.80% → 9.72%','额外读取周期占比','矩阵乘加与消费线程束同时访问 TMEM。切换 A 的来源后，实测读取开销下降。图中连线表示逻辑访问。'],
 overlap:['计算与通信','同样的带宽，不同的传输方向','冷缓存 NVFP4 · M = 256','13.64% 与 3.04%','接收与发送的额外周期占比','通信使用独立拷贝引擎，仍与计算共享缓存和显存。等带宽接收比发送带来的额外周期多 10.6 个百分点。']
};
const ns='http://www.w3.org/2000/svg';
function draw(root,id){
 const svg=root.querySelector('svg'), anim=[];
 svg.replaceChildren();
 function el(name,attrs,content){
  const node=document.createElementNS(ns,name);
  for(const k in attrs)node.setAttribute(k,attrs[k]);
  if(content!==undefined)node.textContent=content;
  svg.append(node);return node;
 }
 function rect(x,y,w,h,fill,r=8,stroke='none'){
  return el('rect',{x,y,width:w,height:h,rx:r,fill,stroke,'stroke-width':1.4});
 }
 function text(x,y,str,color=white,size=20,anchor='middle',weight=600){
  return el('text',{x,y,fill:color,'font-size':size,'font-weight':weight,'text-anchor':anchor,'dominant-baseline':'central'},str);
 }
 function at(a,b,fn){anim.push(t=>fn(cut((t-a)/(b-a))))}
 function block(x,y,w,str,c=purple,start=0,h=46){
  const box=rect(x,y,w,h,'#20212b',10,c);text(x+w/2,y+h/2,str,c,19);
  at(start,start+.1,t=>box.setAttribute('fill',t>.01&&t<1?c+'44':'#1b1d25'));
 }
 function wire(points,a,b,c=green,n=4){
  let d='M'+points[0].join(' ');
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],[u,v]=points[j],m=(x+u)/2;
   d+=' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v;
  }
  const path=el('path',{d,fill:'none',stroke:'#646875','stroke-width':2.4});
  const length=path.getTotalLength();
  if(length>14){
   const tip=path.getPointAtLength(length-3),base=path.getPointAtLength(length-13);
   const angle=Math.atan2(tip.y-base.y,tip.x-base.x)*180/Math.PI;
   el('path',{d:'M-8 -4 L0 0 L-8 4',fill:'none',stroke:c,'stroke-opacity':.85,'stroke-width':2.2,transform:'translate('+tip.x+' '+tip.y+') rotate('+angle+')'});
  }
  const dots=Array.from({length:n},(_,j)=>el('circle',{r:j===0?5:3.2,fill:c}));
  at(a,b,t=>dots.forEach((dot,j)=>{
   const p=t*1.45-j*.45/Math.max(1,n-1);
   dot.style.visibility=p<=0||p>=1?'hidden':'visible';
   if(p>0&&p<1){const v=path.getPointAtLength(length*p);dot.setAttribute('cx',v.x);dot.setAttribute('cy',v.y)}
  }));
 }
 function split(){rect(14,159,532,1,line,0)}
 function title(y,label,c=purple){text(16,y,label,c,20,'start')}
 function bar(x,y,w,h,c,a,b){
  rect(x,y,w,h,c+'21',5);const r=rect(x,y,0,h,c,5);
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
 case 'kernels':
  title(25,'单块处理 · 顺序示意');
  for(let i=0;i<16;i++)bar(18+i*30,66,24,39,purple,.04+i*.052,.092+i*.052);
  text(254,130,'同一条键值序列 · 16 个分块',muted,18);
  wire([[492,86],[542,86]],.85,.97,purple);
  title(187,'拆分后 · 多个线程块同时工作',green);
  for(let j=0;j<4;j++){
   for(let i=0;i<4;i++)bar(18+i*40,216+j*24,34,17,green,.06+i*.078,.138+i*.078);
   wire([[181,224+j*24],[285,242+Math.floor(j/2)*40]],.36,.57,green);
  }
  for(let j=0;j<2;j++){
   block(285,225+j*40,111,'线程束 '+(j+1),cyan,.52,34);
   wire([[396,242+j*40],[472,261]],.57,.74,cyan)
  }
  block(472,238,74,'合并',green,.72);break;
 case 'prefill':
  for(let row=0;row<2;row++){
   const y=row*161,c=row?green:purple;
   title(y+21,row?'查询头分组 · 块内复用':'各自读取 · 重复访问',c);
   block(16,y+75,104,'键 / 值',c,0);
   if(row){wire([[120,y+98],[211,y+98]],.04,.39,c);block(211,y+75,115,'共享数据',cyan,.34)}
   for(let j=0;j<3;j++){
    const yy=y+56+41*j;
    wire([[row?326:120,y+98],[429,yy]],row?.39:.04+j*.18,row?.74:.56+j*.18,c);
    block(429,yy-17,115,'查询头 '+(j+1),c,row?.7:.5+j*.18,34)
   }
  }split();break;
 case 'distillation':
  for(let j=0;j<2;j++){
   const y=161*j;
   title(y+18,j?'分批推进 · 先完成先训练':'逐阶段同步 · 等待最长回答',j?green:purple);
   const ranges=j?[[0,.48],[.17,.56],[.31,.69],[.69,.75]]:[[0,.48],[.48,.67],[.67,.88],[.88,.94]];
   ranges.forEach(([a,b],k)=>{
    const yy=y+43+k*29;
    text(15,yy+9,['生成','评分','梯度累积','更新'][k],white,18,'start');
    rect(113,yy,425,18,'#252731',4);
    bar(113+a*425,yy,(b-a)*425,18,[purple,cyan,green,white][k],a,b)
   });
   const cursor=rect(113,y+38,2,118,white,1);at(0,1,t=>cursor.setAttribute('x',113+425*t))
  }split();break;
 case 'eda':
  title(23,'第一次运行 · 旧结果只覆盖原输入');
  order(16,56,['RTL + 测试 A','Xcelium','通过 · A'],purple,.01,.41);
  text(280,130,'测试新增边界用例 B',white,19);
  split();title(189,'下一次会话 · 比对输入再决定是否重跑',green);
  order(16,219,['RTL + A、B','标记旧结果','重新仿真'],green,.41,.99);
  text(280,298,'保留两次验证记录，分别关联设计与测试',muted,18);break;
 case 'chip':
  title(24,'从权重搬运到矩阵计算',green);
  block(16,59,129,'RV32IM',purple,0);block(16,142,129,'二维 DMA',cyan,.05);
  wire([[145,82],[385,82]],0,.36,purple);text(265,63,'控制指令',muted,17);
  wire([[145,165],[205,165]],.06,.28,cyan);block(205,142,118,'片上缓存',cyan,.25);
  wire([[323,165],[385,129]],.26,.52,cyan);
  rect(385,47,158,146,'#1c2522',13,'#6b8742');text(464,70,'16 路乘加',green,19);
  for(let j=0;j<16;j++)bar(403+j%4*32,94+Math.floor(j/4)*23,26,17,green,.45,.64);
  wire([[464,193],[464,243]],.62,.8,green);
  block(385,243,158,'串口输出',green,.76);
  wire([[385,266],[240,266]],.78,.96,green);
  block(16,243,224,'RTL 与门级结果比对',purple,.9);break;
 case 'zhulu':
  title(23,'商家工作流程',green);
  order(16,54,['评论与趋势','选品与文案','商品内容'],purple,0,.49);
  wire([[466,100],[466,154]],.34,.55,green);
  block(386,154,158,'图像与视频',green,.5);
  wire([[386,177],[320,177]],.53,.69,green);
  block(187,154,133,'虚拟主播',green,.65);
  wire([[187,177],[128,177]],.68,.87,green);
  block(16,154,112,'分发',green,.81);
  text(16,239,'单项制作成本 · 归一化对比',white,19,'start');
  for(let i=0;i<2;i++){
   const y=262+i*32;text(16,y+9,i?'优化后':'原成本',muted,17,'start');
   bar(103,y,i?16:380,17,i?green:purple,0,.5);
   text(537,y+8,i?'4':'100',i?green:purple,19,'end')
  }break;
 case 'toys':
  title(24,'对话请求与响应',green);
  for(const x of [50,142]){el('circle',{cx:x,cy:87,r:27,fill:'#39324b',stroke:purple})}
  el('ellipse',{cx:96,cy:133,rx:74,ry:65,fill:'#282535',stroke:purple,'stroke-width':2});
  for(const x of [68,124])el('circle',{cx:x,cy:127,r:6,fill:white});
  el('path',{d:'M78 151 Q96 174 114 151',stroke:purple,'stroke-width':4,fill:'none'});
  text(96,225,'玩具控制器',purple);
  for(let j=0;j<2;j++){
   const y=102+j*67;
   wire(j?[[390,y],[169,y]]:[[169,y],[390,y]],j?.48:0,j?.94:.44,j?green:purple,6);
   text(280,y-19,j?'返回响应':'发起对话',j?green:purple,18)
  }
  block(390,99,154,'云端模型',green,.42,72);
  rect(16,257,528,54,'#242631',11);
  text(280,284,'配套入口　·　微信小程序　·　3 万用户',white,19);break;
 case 'translation':
  for(let j=0;j<2;j++){
   const y=161*j,c=j?green:purple;
   title(y+20,j?'512 MiB 大页 · 1 条映射':'64 KiB 小页 · 8,192 条映射',c);
   for(let k=0;k<32;k++)bar(18+k*16.5,y+46,14,25,c,.04+k*.012,.12+k*.012);
   const count=j?1:16;
   for(let k=0;k<count;k++)bar(18+k*528/count,y+102,528/count-3,22,c,.48+.024*k,.58+.024*k);
   text(280,y+143,j?'同一段地址由一条映射覆盖':'下排每格代表 512 条小页映射',muted,17)
  }split();break;
 case 'tensor':
 case 'overlap':
  for(let j=0;j<2;j++){
   const y=161*j,c=j?green:purple,tm=id==='tensor';
   const value=tm?[33.8,9.72][j]:[13.64,3.04][j];
   title(y+22,tm?(j?'A 来自 TMEM':'A 来自共享内存'):(j?'发送数据':'接收数据'),c);
   block(16,y+51,131,tm?'矩阵乘加':'拷贝引擎',c,.05);
   block(206,y+51,148,tm?'TMEM':'缓存与显存',white,.34);
   block(413,y+51,131,tm?'消费线程束':'矩阵乘法',cyan,.12);
   const left=[[147,y+74],[206,y+74]];
   for(let k=0;k<3;k++){
    wire(!tm&&j?[...left].reverse():left,.02+.27*k,.27+.27*k,c,3);
    wire([[354,y+74],[413,y+74]],.16+.27*k,.39+.27*k,cyan,3)
   }
   if(tm&&j)wire([[206,y+57],[147,y+57]],.05,.8,green);
   text(16,y+130,'额外周期',muted,18,'start');
   bar(110,y+121,318*value/(tm?33.8:13.64),17,c,.03,.75);
   text(542,y+129,'+'+value.toFixed(2)+'%',c,21,'end')
  }split();break;
 }
 return t=>anim.forEach(fn=>fn(t));
}
const home=!!document.querySelector('#home'), narrow=matchMedia('(max-width:900px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const players=[];
function player(host,key){
 const root=document.createElement('div');
 root.className='viz';
 root.innerHTML='<div class="vizrow"><span class="vizname"></span><span>流程示意 · 非实测时长</span></div><div class="viztitle"></div><svg viewBox="0 0 560 328" role="img"></svg><div class="vizdesc"></div><div class="vizmetric"><div></div><div></div></div><div class="vizfoot"><button class="vizplay"></button><input type="range" min="0" max="1000" aria-label="演示进度"><button class="vizreset">重播 ↻</button></div>';
 const q=s=>root.querySelector(s);
 const slider=q('input'),button=q('.vizplay');
 host.append(root);
 let id,render,progress,playing=!reduced.matches,visible=false,frame=0,last=0;
 const paint=()=>{slider.value=Math.round(progress*1000);render(progress)};
 function tick(now){
  frame=0;
  if(!playing||!visible||document.hidden)return;
  if(last)progress+=Math.min(80,now-last)/7000;
  last=now;
  if(progress>1.24)progress=0;
  if(progress<=1.02)paint();
  start();
 }
 function start(){if(!frame&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 function play(value){playing=value;button.textContent=playing?'暂停':'播放';last=0;start()}
 function set(next){
  if(next===id)return;
  id=next;root.dataset.scene=id;
  const [name,title,source,metric,detail,description]=entries[id];
  q('.vizname').textContent=name;q('.viztitle').textContent=title;
  q('svg').setAttribute('aria-label',title+'。'+description);
  q('.vizdesc').textContent=description;
  q('.vizmetric').innerHTML='<div><b>'+metric+'</b><span>'+source+'</span></div><div>'+detail+'</div>';
  q('.mode')?.remove();
  if(['kernels','prefill'].includes(id)){
   const modes=document.createElement('div');modes.className='mode';
   ['kernels','prefill'].forEach((mode,i)=>{
    const b=document.createElement('button');b.textContent=i?'预填充':'解码';b.setAttribute('aria-pressed',mode===id);
    b.onclick=()=>{const peer=document.querySelectorAll('.switch button')[i];if(peer)peer.click();else set(mode)};
    modes.append(b)
   });
   q('.viztitle').after(modes);
  }
  progress=playing ? .08 : 1;last=0;render=draw(root,id);paint();play(playing)
 }
 set(key);
 slider.oninput=()=>{play(false);progress=+slider.value/1000;paint()};
 button.onclick=()=>{if(!playing&&progress>=1)progress=0;play(!playing)};
 q('.vizreset').onclick=()=>{progress=0;paint();play(true)};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible){render=draw(root,id);paint();start()}}).observe(root);
 document.addEventListener('visibilitychange',()=>{last=0;start()});
 reduced.addEventListener('change',()=>{if(reduced.matches){play(false);progress=1;paint()}});
 players.push({root,set,host});
 return set
}
if(home){
 const groups=[...document.querySelectorAll('main section')];
 const index=[['home','kernels'],['internship','eda'],['research','distillation'],['kernels','kernels'],['chip','chip'],['zhulu','zhulu'],['toys','toys'],['about','translation']];
 const anchors=index.map(([id])=>document.getElementById(id));
 const dock=document.createElement('div');dock.className='dock';document.body.append(dock);
 const change=player(dock,'kernels');
 const fit=()=>{
  const box=dock.firstElementChild;
  box.style.transform='none';
  const height=box.offsetHeight;
  if(height)box.style.transform='scale('+Math.max(.1,Math.min(1,(innerHeight-102)/height))+')';
 };
 new ResizeObserver(fit).observe(dock);
 window.addEventListener('resize',fit);
 let active=-1;
 function track(){
  const i=Math.max(0,anchors.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.44));
  if(i===active)return;
  active=i;change(index[i][1]);
  const section=anchors[i].closest('section');
  document.body.dataset.part=section.id;
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+section.id));
  dock.dataset.anchor=index[i][0];
 }
 function layout(){
  if(narrow.matches&&players.length===1){
   anchors.forEach((anchor,j)=>{
    if(j===7)return;
    const slot=document.createElement('div');slot.className='inline-viz';
    if(!j)anchor.querySelector('.wrap').append(slot);
    else (anchor.querySelector('.case,.actions')||anchor.lastElementChild).before(slot);
    player(slot,index[j][1])
   })
  }
  active=-1;track()
 }
 window.addEventListener('scroll',track,{passive:true});
 window.addEventListener('resize',track);
 narrow.addEventListener('change',layout);
 window.addEventListener('load',track);layout();
}else{
 document.querySelectorAll('article').forEach(a=>{
  if(!entries[a.id])return;
  const slot=document.createElement('div');slot.className='in-reader';
  const old=a.querySelector('.timeline');
  if(old)old.replaceWith(slot);else (a.querySelector('.links')?.previousElementSibling?.classList.contains('lead')?a.querySelector('.links'):a.querySelector('.lead')).after(slot);
  const change=player(slot,a.id);
  if(a.id==='kernels')a.querySelectorAll('.switch button').forEach((b,j)=>b.addEventListener('click',()=>change(j?'prefill':'kernels')));
 })
}
})();
