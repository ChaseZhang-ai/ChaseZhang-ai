const select = q => document.querySelector(q);
const articles = [...document.querySelectorAll('article')];
const entries = [...document.querySelectorAll('nav a')];
const mobile = matchMedia('(max-width:850px)');
let active = 0;
function read(index, focus) {
  active=index;
  const current=articles[index];
  articles.forEach((article,i)=>{
    article.hidden=i!==index;
    if(i===index) entries[i].setAttribute('aria-current','page');
    else entries[i].removeAttribute('aria-current');
  });
  select('#count').textContent=(index+1)+' / '+articles.length;
  document.title=current.querySelector('h2').textContent+' · Chengzhu Zhang';
  if(mobile.matches) {
    if(focus) select('main').scrollIntoView();
    else window.scrollTo(0,0);
  } else {
    window.scrollTo(0,0);
    entries[index].scrollIntoView({block:'nearest'});
  }
  if(focus)current.focus({preventScroll:true});
}
function route(){
  const i=articles.findIndex(a=>'#'+a.id===location.hash);
  read(Math.max(i,0),i>=0);
}
function go(i){
  const id='#'+articles[(i+articles.length)%articles.length].id;
  if(location.hash!==id)history.pushState(null,'',id);
  route();
}
entries.forEach((entry,i)=>entry.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();go(i);
}));
select('#prev').onclick=()=>go(active-1);
select('#next').onclick=()=>go(active+1);
select('#top').onclick=()=>read(active,true);
select('#browse').onclick=()=>{window.scrollTo(0,0);entries[active].focus({preventScroll:true});entries[active].scrollIntoView({block:"nearest"})};
history.scrollRestoration='manual';
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
window.addEventListener('load',()=>{if(location.hash)requestAnimationFrame(route)});
mobile.addEventListener('change',()=>read(active,true));
document.querySelectorAll('figure[data-labels][data-values]').forEach((fig,i)=>{
  const {labels,values,unit,initial}=fig.dataset;
  const nums=values.split('|'),names=labels.split('|');
  const hints=fig.dataset.hints?.split('|');
  const result=document.createElement('output');
  const bars=names.map((name,j)=>{
    const bar=document.createElement('button');
    bar.textContent=name;
    const track=document.createElement('span'),fill=document.createElement('i'),value=document.createElement('b');
    fill.style.width=100*nums[j]/(hints?100:nums[0])+'%';
    value.textContent=nums[j]+unit;
    track.append(fill);bar.append(track,value);fig.append(bar);
    bar.onclick=()=>{
      bars.forEach((b,k)=>b.setAttribute('aria-pressed',j===k));
      result.textContent=hints?hints[j]:j===0?'基准为 '+name+'，测量值为 '+nums[j]+unit+'。':
        i===0?name+' 的吞吐为 '+names[0]+' 时的 '+(100*nums[j]/nums[0]).toFixed(2)+'%。':
        '相较'+names[0]+'，'+name+'的'+(i===1?'额外读取开销':'预测误差')+'降低了 '+(nums[0]-nums[j]).toFixed(2)+' 个百分点。';
    };
    return bar;
  });
  fig.append(result);bars[+initial].click();
});
route();
