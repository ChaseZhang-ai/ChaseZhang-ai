/* The diagrams use a normalized clock. Measurements are shown separately. */
(() => {
const green='#c1fa48',purple='#c3b0ff',white='#f5f6f5',muted='#afb1bf',dark='#111217',line='#41434e',cyan='#82e5ec';
const cut=x=>Math.min(1,Math.max(0,x));
// Each scene gives the result first, then the change responsible for it.
const entries={
 kernels:['GB300 · 48 组负载','−36.1%','解码延迟（几何平均）','长序列拆成 16 份并行处理，再用两个线程束合并。','AKO4X 基线','25.02 μs','优化后','15.99 μs'],
 prefill:['GB300 · 38 组负载','−33.6%','预填充延迟（几何平均）','把使用相同数据的查询头放在一起，减少重复读取。','直接启动','12.36 μs','优化后','8.21 μs'],
 eda:['Verda AI Lab · agentEDA','识别过期结果','测试变更后，保留原始记录','每次仿真都记录设计和测试版本。新增用例 B 后，旧结果只能证明 A 通过。'],
 distillation:['DynaMOPD · 多教师蒸馏','边生成，边训练','短回答不用等长回答','完成一批就评分、累积梯度，所有样本仍在轮末一起更新权重。'],
 chip:['AME-Chip · 门级仿真','46 字节','RTL 与门级仿真输出一致','把同一程序交给 RTL 和综合后网表执行，对比输出摘要与周期数。'],
 zhulu:['逐鹿 AI · 带货视频','−96%','带货视频制作成本','用生成式图像、视频和虚拟主播制作带货内容。','原制作成本','100','新流程','4'],
 toys:['对话式玩具 · 微信小程序','3 万人','小程序用户','玩具把请求发给云端，模型生成回答后传回玩具。共上线 20 多个交互角色。'],
 translation:['地址翻译 · 512 MiB 地址范围','8,192 → 1','所需页映射条数','一个 512 MiB 大页覆盖 8,192 个 64 KiB 小页，减少地址翻译缓存的压力。'],
 tensor:['张量存储器 · 四个消费线程束','33.80% → 9.72%','读取的额外周期开销','只改变矩阵操作数 A 的来源，读取等待就明显减少。'],
 overlap:['计算与通信 · 相同带宽','10.6 个百分点','接收比发送多出的周期开销','同样的流量，传输方向不同，对矩阵乘法的干扰也不同。']
};
const ns='http://www.w3.org/2000/svg';
function draw(root,id){
 const svg=root.querySelector('svg'), anim=[];
 svg.replaceChildren();
 svg.setAttribute('viewBox','0 0 560 '+(id==='zhulu'?217:id==='kernels'?307:328));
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
 function title(y,label,c=purple){text(16,y,label,c,23,'start')}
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
  title(21,'顺序处理',purple);
  text(540,21,'一次处理一块',muted,20,'end');
  for(let i=0;i<16;i++)bar(18+i*33,54,28,36,purple,.025+i*.056,.081+i*.056);
  title(139,'分块并行',green);
  text(540,139,'同时处理多块',muted,20,'end');
  for(let j=0;j<4;j++){
   for(let i=0;i<4;i++)bar(18+i*65,176+j*32,59,25,green,.025+i*.084,.109+i*.084);
   wire([[276,188+j*32],[364,236]],.36,.56,green);
  }
  block(364,205,78,'合并',green,.51,62);
  wire([[442,236],[485,236]],.54,.68,green);
  block(485,205,65,'结果',white,.65,62);
  break;
 }
 case 'prefill':
  for(let row=0;row<2;row++){
   const y=row*161,c=row?green:purple;
   title(y+19,row?'分组复用':'重复读取',c);
   text(540,y+19,row?'一份数据，多头共用':'每个头单独取数',muted,20,'end');
   block(16,y+75,110,'键 / 值',c,0);
   if(row){wire([[126,y+98],[217,y+98]],.03,.32,c);block(217,y+75,115,'块内复用',green,.29)}
   for(let j=0;j<3;j++){
    const yy=y+56+41*j;
    wire([[row?332:126,y+98],[429,yy]],row?.30:.02+j*.21,row?.64:.53+j*.21,c);
    block(429,yy-17,115,'查询头 '+(j+1),c,row?.6:.48+j*.21,34)
   }
  }break;
 case 'distillation':
  for(let j=0;j<2;j++){
   const y=161*j;
   title(y+17,j?'分批重叠':'逐步串行',j?green:purple);
   text(540,y+17,j?'先完成的先训练':'全部生成后才评分',muted,20,'end');
   const ranges=j?[[0,.44],[.16,.36],[.28,.50],[.73,.79]]:[[0,.44],[.44,.64],[.64,.86],[.86,.92]];
   const row=(k,a,b,c)=>{
    const yy=y+45+k*29;
    bar(111+a*425,yy,(b-a)*425,18,c,a,b);
   };
   ranges.forEach(([a,b],k)=>{
    const yy=y+45+k*29;
    text(15,yy+9,['生成','评分','梯度累积','更新'][k],white,19,'start');
    rect(111,yy,425,18,'#252731',4);
    const color=[purple,cyan,green,white][k];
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
  title(23,'原测试：只检查 A');
  order(16,56,['RTL + 测试 A','Xcelium','通过 · A'],purple,.01,.41);
  text(280,130,'↓　加入新用例 B',white,19);
  split();title(189,'新增 B：先核对版本，再重新验证',green);
  order(16,219,['RTL + A、B','标记旧结果','重新仿真'],green,.41,.99);
  text(280,298,'旧记录不能证明新用例 B 通过',muted,18);break;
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
  title(23,'从选品到成片',green);
  order(16,54,['评论与趋势','选品与文案','商品内容'],purple,0,.49);
  wire([[466,100],[466,154]],.34,.55,green);
  block(386,154,158,'图像与视频',green,.5);
  wire([[386,177],[320,177]],.53,.69,green);
  block(187,154,133,'虚拟主播',green,.65);
  wire([[187,177],[128,177]],.68,.87,green);
  block(16,154,112,'分发',green,.81);
  break;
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
 root.innerHTML='<div class="vizrow"><span class="vizname"></span><span class="viztag"></span></div><div class="headline"><strong></strong><span></span></div><div class="compare"></div><div class="vizdesc"></div><svg role="img"></svg><div class="vizfoot"><button class="vizplay"></button><input type="range" min="0" max="1000" aria-label="演示进度"><button class="vizreset">重播 ↻</button></div>';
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
  const [name,result,meaning,description,...pair]=entries[id];
  const nameSlot=q('.vizname');
  nameSlot.textContent=name;
  if(home){
   const a=document.createElement('a');
   a.href=['translation','tensor','overlap'].includes(id)?'papers.html#'+id:'work.html#'+(id==='prefill'?'kernels':id);
   a.textContent=name+' ↗';a.setAttribute('aria-label','查看项目详解 · '+name);
   nameSlot.replaceChildren(a)
  }
  q('.viztag').textContent=id==='zhulu'?'成本按 100 归一化':pair.length?'几何平均延迟':'';
  q('.headline strong').textContent=result;
  q('.headline span').textContent=meaning;
  q('svg').setAttribute('aria-label',meaning+'。'+description+' 以下为原理示意，动画时长不代表实测耗时。');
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

  if(['kernels','prefill'].includes(id)){
   const modes=document.createElement('div');modes.className='mode';
   ['kernels','prefill'].forEach((mode,i)=>{
    const b=document.createElement('button');b.textContent=i?'预填充':'解码';b.setAttribute('aria-pressed',mode===id);
    b.onclick=()=>{set(mode)};
    modes.append(b)
   });
   q('.viztag').replaceChildren(modes);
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
  player(slot,a.id);


 })
}
})();
