// The whole portfolio is in the document. Native disclosures also work offline.
(() => {
'use strict';
const header=document.querySelector('body>header');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const folds=[...document.querySelectorAll('details.fold')];
const masters=[...document.querySelectorAll('button[data-bulk]')];
const shortcuts=Array.from(document.querySelectorAll('#selected .milestones a'),link=>{
  const fold=document.querySelector(link.hash+' .project-fold');
  link.setAttribute('aria-controls',fold.id);
  return {fold,label:link.querySelector('.shortcut-action')};
});
const groups={papers:[...document.querySelectorAll('.paper-fold')],projects:shortcuts.map(item=>item.fold)};
const toc=[...header.querySelectorAll('a[href^="#"]')];
const sections=[...document.querySelectorAll('main>section')];
const meter=header.querySelector('.reading-progress');
const floatingClose=header.querySelector('.fold-float');
const ring=floatingClose.querySelector('.fold-progress');
const aliases={papers:'publications',projects:'selected',work:'selected',startups:'ventures',resume:'cv'};
const byHash=hash=>document.getElementById(aliases[hash.slice(1)] || hash.slice(1));
const primary=fold=>fold.querySelector('summary');
const body=fold=>fold.querySelector('.fold-body');

let active,frame=0;
let readingFold=null;
function followDisclosure(atEnd){
  const top=header.offsetHeight;
  const bottom=innerHeight;
  let next=null,most=0,remaining=0;
  // More than one paper can be open. Follow the one occupying the most
  // reading space, giving a just-activated, visible summary priority.
  for(const fold of folds){
    if(!fold.open)continue;
    const box=fold.getBoundingClientRect();
    const visible=Math.min(bottom,box.bottom)-Math.max(top,box.top);
    if(visible<=0)continue;
    // At the end of the page the final CV has its own visible close button.
    if(atEnd && box.top<top && box.bottom<=bottom)continue;
    const trigger=primary(fold);
    const chosen=trigger===document.activeElement && trigger.getBoundingClientRect().bottom>top;
    if(!chosen && visible<=most)continue;
    next=fold;
    most=visible;
    const travel=box.height-(bottom-top);
    remaining=travel>0?Math.min(1,Math.max(0,(box.bottom-bottom)/travel)):0;
    if(chosen)break;
  }
  if(next!==readingFold){
    readingFold=next;
    floatingClose.hidden=!next;
    if(next){
      const label=next.querySelector('.fold-close').getAttribute('aria-label');
      floatingClose.setAttribute('aria-label',label);
      floatingClose.setAttribute('aria-controls',next.id);
    }else{
      floatingClose.removeAttribute('aria-controls');
    }
  }
  if(next)ring.style.strokeDashoffset=(remaining*100).toFixed(1);
}
function track(){
  frame=0;
  const limit=document.documentElement.scrollHeight-innerHeight;
  const y=window.scrollY;
  const edge=Math.max(header.offsetHeight+32,innerHeight*.29);
  let id='home';
  for(const section of sections) {
    if(section.getBoundingClientRect().top>edge)break;
    id=section.id;
  }
  if(id==='systems')id='selected';
  const atEnd=limit>0 && y>=limit-2;
  if(atEnd){
    const target=byHash(location.hash);
    // A tall viewport can reach the bottom while landing on About me.
    if(!target?.closest('#about') || target.getBoundingClientRect().top<header.offsetHeight-1)
      id=sections[sections.length-1].id;
    else id='about';
  }
  if(id!==active){
    active=id;
    for(const link of toc){
      const match=link.hash==='#'+id;
      link.classList.toggle('current',match);
      if(match)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  meter.style.transform='scaleX('+Math.max(0,Math.min(1,y/(limit||1)))+')';
  followDisclosure(atEnd);
}
function schedule(){if(!frame)frame=requestAnimationFrame(track)}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.querySelector('main'));

function refresh(){
  for(const {fold,label} of shortcuts){
    label.classList.toggle("revealed",fold.open);
    label.textContent=fold.open?"View ↓":"Expand";
  }
  for(const master of masters){
    const all=groups[master.dataset.bulk].every(f=>f.open);
    master.classList.toggle('is-open',all);
    const label=all?'Collapse all':'Expand all';
    master.querySelector('span').textContent=label;
    master.setAttribute('aria-label',label+' '+master.dataset.bulk);
  }
  schedule();
}
function destFold(el){
  if(!el)return null;
  if(el.matches('article.project, #cv'))return el.querySelector('details.fold');
  return el.closest('details.fold');
}
function reveal(el){
  const fold=destFold(el);
  if(!fold||fold.open)return false;
  fold.open=true;
  return true;
}
function move(el,animate=true){
  const dist=Math.abs(el.getBoundingClientRect().top-header.offsetHeight);
  const smooth=animate && !reduced.matches && dist<innerHeight*1.65;
  el.scrollIntoView({behavior:smooth?'smooth':'instant',block:'start'});
  schedule();
}
function focusStart(el){
  const start=el.matches('details')?primary(el):el;
  if(!start.hasAttribute('tabindex') && !start.matches('summary,a,button,input'))start.tabIndex=-1;
  start.focus({preventScroll:true});
}
// A link can expand an earlier item and change the document height. Save the
// item at the top of the viewport and its offset, not just a global pixel count.
let restoring=false,playing=false;
function remember(){
  if(restoring || location.hash==='#gpu-viewer')return;
  const first=document.elementFromPoint(innerWidth*.45,header.offsetHeight+28);
  const ref=first?.closest('main>section,article[id],details.fold');
  const pos={y:scrollY,id:ref?.id || '',top:ref?.getBoundingClientRect().top || 0,
    expanded:!!ref?.closest('details.fold[open]')};
  history.replaceState({...history.state,portfolio:true,pos},'');
}
// Only the opening arrow plays the whole transition. Native scrolling always
// takes precedence, including touch gestures, keyboard navigation and Back.
function playOpening(el){
  const from=scrollY;
  const end=from+el.getBoundingClientRect().top-header.offsetHeight;
  const stop=end*.782;
  if(reduced.matches || from>=end*.2 || document.querySelector('#home.motion-still')){
    move(el,false);
    return;
  }
  const control=new AbortController();
  const options={passive:true,signal:control.signal};
  playing=true;
  const cancel=()=>{
    playing=false;
    control.abort();
  };
  for(const name of ['wheel','pointerdown','touchstart','keydown','popstate','hashchange']){
    window.addEventListener(name,cancel,options);
  }
  // Links activated by assistive software may have no pointer or key event.
  // Capture only future clicks, before a new destination starts scrolling.
  window.addEventListener('click',cancel,{...options,capture:true});
  window.addEventListener('resize',()=>{
    // A phone's address bar can resize the window without moving the target.
    if(Math.abs(scrollY+el.getBoundingClientRect().top-header.offsetHeight-end)>1)cancel();
  },options);
  reduced.addEventListener('change',cancel,options);
  document.addEventListener('visibilitychange',cancel,options);
  const ease=x=>x*x*(3-2*x);
  let start;
  function step(now){
    if(control.signal.aborted)return;
    if(start===undefined)start=now;
    const elapsed=now-start;
    const y=elapsed<1850 ? from+(stop-from)*ease(elapsed/1850)
      : stop+(end-stop)*ease(Math.max(0,Math.min(1,(elapsed-2130)/610)));
    window.scrollTo({top:y,behavior:'instant'});
    if(elapsed<2740)requestAnimationFrame(step);
    else cancel();
  }
  requestAnimationFrame(step);
}
function route(el,hash,play){
  if(location.hash!==hash){
    history.scrollRestoration='manual';
    remember();
    history.pushState({portfolio:true},'',hash);
  }
  restoring=false;
  reveal(el);
  focusStart(el);
  if(play)playOpening(el);
  else move(el);
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey ||
    event.shiftKey || event.altKey || link.hasAttribute('download') || link.target)return;
  const el=byHash(link.hash);
  if(!el||el.matches('dialog'))return;
  event.preventDefault();
  const viewer=link.closest('dialog[open]');
  if(viewer) viewer.close();
  route(el,link.hash,link.matches('#home .next-section'));
});
for(const master of masters){
  const items=groups[master.dataset.bulk];
  master.hidden=false;
  master.setAttribute('aria-controls',items.map(f=>f.id).join(' '));
  master.addEventListener('click',()=>{
    const show=items.some(f=>!f.open);
    for(const fold of items)fold.open=show;
    refresh();
  });
}
function collapse(fold){
  if(!fold?.open)return;
  fold.open=false;
  focusStart(fold);
  move(fold,false);
}
floatingClose.addEventListener('click',()=>collapse(readingFold));
for(const fold of folds){
  const close=fold.querySelector('.fold-close');
  close.hidden=false;
  close.addEventListener('click',()=>collapse(fold));
  const trigger=primary(fold);
  // Leave headings in place when there is room to read. If the button was
  // near the bottom, bring the start of the newly exposed text into view.
  trigger.addEventListener('click',()=>{
    if(fold.open)return;
    requestAnimationFrame(()=>{
      if(fold.open && body(fold).getBoundingClientRect().top>innerHeight*.52)move(fold);
    });
  });
  fold.addEventListener('toggle',()=>{
    if(!fold.open && destFold(byHash(location.hash))===fold)
      history.replaceState(history.state,'',location.pathname+location.search);
    refresh();
  });
}
// Opening a bookmark also opens the corresponding disclosure. Browser history
// restores the actual reading position and leaves unrelated disclosures alone.
function followHash(){
  const el=byHash(location.hash);
  if(!el || el.matches('dialog'))return;
  if(reveal(el)||el.id!==location.hash.slice(1))move(el,false);
}
window.addEventListener('hashchange',()=>{if(!restoring)followHash()});
window.addEventListener('popstate',event=>{
  if(!event.state?.portfolio)return;
  const pos=event.state.pos;
  const el=byHash(location.hash);
  const ref=pos?.id && document.getElementById(pos.id);
  restoring=true;
  reveal(el);
  if(ref && pos.expanded)reveal(ref);
  requestAnimationFrame(()=>{
    if(!restoring)return;
    if(pos){
      const top=ref ? scrollY + ref.getBoundingClientRect().top - pos.top : pos.y;
      window.scrollTo({top,behavior:'instant'});
    }else if(el)move(el,false);
    restoring=false;
    schedule();
  });
});
window.addEventListener('scrollend',()=>{if(!playing && history.state?.portfolio)remember()});
window.addEventListener('pageshow',schedule);

// Summary figures reuse the measurements in each manuscript. No second
// list of numbers is needed when a result changes.
function paperPreview(fig, labels, columns) {
  const fold = fig.closest('.paper-fold');
  if (!fold) return;
  const rows = [...fold.querySelectorAll('.measure tbody tr')].map(row =>
    [...row.cells].map(cell => cell.textContent.trim()));
  const number = str => parseFloat(str.replaceAll(',', ''));
  const paired = columns[0].map((value, i) => [labels[i], value + fig.dataset.unit]);
  let data, heading, type, limit;
  switch (fold.id) {
    case 'translation':
      heading = 'Speedup at 32 GiB';
      data = rows.map(row => [row[0], row[3]]);
      type = 'bars';
      break;
    case 'tensor':
      heading = 'Attention proxy · TFLOP/s';
      data = rows.filter(row => row[0] === 'x32').map(row => [row[1] + ' warps', row[2].split(' ')[0]]);
      type = 'change';
      break;
    case 'overlap':
      heading = 'Mean prediction error';
      data = paired.slice(0, 3);
      type = 'columns';
      break;
    case 'readout':
      heading = 'Direct-answer accuracy';
      data = paired;
      limit = 100;
      type = 'bars';
      break;
    case 'optimizer':
      heading = 'Mean accuracy after four tasks';
      data = paired;
      limit = 100;
      type = 'change';
      break;
    case 'isothermal':
      heading = 'Gain over GRPO · pass@1 points';
      data = labels.map((label, i) => [label, '+' + (columns[1][i] - columns[0][i]).toFixed(2)]);
      type = 'columns';
      break;
    default: return;
  }

  const span = (name, text = '') => {
    const el = document.createElement('span');
    el.className = name;
    el.textContent = text;
    return el;
  };
  const plot = span('study-plot ' + type);
  plot.setAttribute('role', 'img');
  plot.setAttribute('aria-label', heading + '. ' + data.map(row => row.join(' ')).join(', ') + '.');
  const graph = span('plot-body');
  const max = limit || Math.max(...data.map(([, value]) => number(value)));
  const levels = data.map(([, value]) => 100 * number(value) / max);
  if (type === 'change') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    path.setAttribute('pathLength', '1');
    path.setAttribute('d', 'M20 ' + (100 - levels[0]) + 'L80 ' + (100 - levels[1]));
    svg.append(path);
    graph.append(svg);
  }
  data.forEach(([label, value], i) => {
    const sample = span('plot-sample');
    sample.style.setProperty('--share', levels[i] + '%');
    sample.style.setProperty('--lag', 85 * i + 'ms');
    const track = span('plot-track');
    track.append(span('plot-ink'));
    sample.append(span('plot-label', label), track, span('plot-value', value));
    graph.append(sample);
  });
  plot.append(span('plot-title', heading), graph);
  fold.querySelector('summary').append(plot);
}

// The labels, measurements and explanatory text live next to each figure.
function makeChart(fig) {
  const {labels,values,unit,initial,hints,baseline,series}=fig.dataset;
  const rows=labels.split('|');
  const columns=baseline?[baseline.split('|'),values.split('|')]:[values.split('|')];
  paperPreview(fig, rows, columns);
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
      description.push(names?.[j] ? names[j]+' '+value : value);
      line.append(track,create('b','value',value));
      lines.append(line);
    });
    button.append(lines);
    button.setAttribute('aria-label',description.join(', '));
    button.addEventListener('click',()=>{
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
      result.textContent=notes?.[i]||description.join(', ');
    });
    body.append(button);
    return button;
  });
  body.append(result);
  buttons[Number(initial)||0].click();
}
document.querySelectorAll('figure[data-labels][data-values]').forEach(makeChart);
followHash();
refresh();
})();
