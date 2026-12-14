const select = q => document.querySelector(q);
const articles = [...document.querySelectorAll('article')];
const entries = [...document.querySelectorAll('nav a')];
const mobile = matchMedia('(max-width:850px)');
let active = 0;
const menu=select('#index'),browse=select('#browse');
function showMenu(open) {
  menu.hidden=mobile.matches&&!open;
  browse.setAttribute('aria-expanded',String(!menu.hidden));
  browse.textContent=mobile.matches&&open?'收起目录 ↑':browse.dataset.label;
}
browse.dataset.label=browse.textContent;
function read(index, focus) {
  active=index;
  showMenu(false);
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
browse.onclick=()=>{
  if(menu.hidden){
    showMenu(true);
    window.scrollTo(0,0);
    entries[active].focus({preventScroll:true});
    entries[active].scrollIntoView({block:'nearest'});
  }else read(active,true);
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mobile.matches&&!menu.hidden){
    read(active,false);
    browse.focus({preventScroll:true});
  }
});
history.scrollRestoration='manual';
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
window.addEventListener('load',()=>{if(location.hash)requestAnimationFrame(route)});
mobile.addEventListener('change',()=>read(active,true));
// The labels, measurements and explanatory text live next to each figure.
function makeChart(fig) {
  const {labels,values,unit,initial,hints,baseline,series}=fig.dataset;
  const rows=labels.split('|');
  const columns=baseline?[baseline.split('|'),values.split('|')]:[values.split('|')];
  const max=Number(fig.dataset.max)||Math.max(...columns.flat().map(Number));
  const notes=hints?.split('|');
  const names=series?.split('|');
  const body=fig.querySelector('.chart-body')||fig;
  const create=(tag,cls,txt)=>{
    const el=document.createElement(tag);
    el.className=cls;
    if(txt!==undefined)el.textContent=txt;
    return el;
  };
  if(names){
    const legend=create('div','legend');
    names.forEach((label,i)=>legend.append(create('span','series-'+i,label)));
    body.append(legend);
  }
  const result=create('output','explanation');
  result.setAttribute('aria-live','polite');
  const buttons=rows.map((name,i)=>{
    const button=create('button','datum');
    button.type='button';
    button.append(create('span','datum-label',name));
    const lines=create('span','bar-group');
    const description=[name];
    columns.forEach((col,j)=>{
      const line=create('span','bar-line series-'+j);
      const track=create('span','track'),fill=create('span','fill');
      fill.style.width=100*Number(col[i])/max+'%';
      track.append(fill);
      const value=col[i]+unit;
      description.push((names?.[j]||'')+' '+value);
      line.append(track,create('b','value',value));
      lines.append(line);
    });
    button.append(lines);
    button.setAttribute('aria-label',description.join('，'));
    button.addEventListener('click',()=>{
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
      result.textContent=notes?.[i]||description.join('，');
    });
    body.append(button);
    return button;
  });
  body.append(result);
  buttons[Number(initial)||0].click();
}
document.querySelectorAll('figure[data-labels][data-values]').forEach(makeChart);
route();
