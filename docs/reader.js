const select = q => document.querySelector(q);
const articles = [...document.querySelectorAll('article')];
const entries = [...document.querySelectorAll('#index nav a')];
const mobile = matchMedia('(max-width:850px)');
const menu = select('#index'), browse = select('#browse'), main = select('main');
const papers = document.body.classList.contains('papers');
const pageTitle = document.title;
const homeSections = {kernels:'kernels', eda:'internship', distillation:'research', zhulu:'zhulu', toys:'toys'};
let active = -1;
let previousHash;
const isOpen = () => document.body.classList.contains('menu-open');

function showMenu(open) {
  const modal = mobile.matches && open && active >= 0;
  document.body.classList.toggle('menu-open', modal);
  menu.hidden = active >= 0 && mobile.matches && !modal;
  main.inert = modal;
  browse.setAttribute('aria-expanded', String(modal));
  if (modal) {
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', browse.textContent.trim());
    entries[active].focus({preventScroll:true});
    entries[active].scrollIntoView({block:'nearest'});
  } else {
    menu.removeAttribute('role');
    menu.removeAttribute('aria-modal');
    menu.removeAttribute('aria-label');
  }
}
function dismiss() {
  showMenu(false);
  browse.focus({preventScroll:true});
}
function beside(delta) {
  return (active + delta + articles.length) % articles.length;
}
function linkButton(button, delta, label) {
  const hint = document.createElement('span');
  hint.textContent = label;
  button.replaceChildren(hint, entries[beside(delta)].querySelector('b').textContent);
}
function route(restore = false) {
  previousHash = location.hash;
  active = articles.findIndex(article => '#' + article.id === location.hash);
  const catalog = active < 0;
  document.body.classList.toggle('collection', catalog);
  showMenu(false);
  articles.forEach((article, i) => {
    article.hidden = i !== active;
    if (i === active) entries[i].setAttribute('aria-current', 'page');
    else entries[i].removeAttribute('aria-current');
  });
  document.title = catalog ? pageTitle : articles[active].querySelector('h2').textContent + ' · Chengzhu Zhang';
  const origin = catalog ? './' : './#' + (papers ? 'publications' : homeSections[articles[active].id]);
  select('.back').href = origin;
  select('.mobile a').href = origin;
  if (!catalog) {
    select('#count').textContent = (active + 1) + ' / ' + articles.length;
    linkButton(select('#prev'), -1, papers ? '← Previous paper' : '← Previous project');
    linkButton(select('#next'), 1, papers ? 'Next paper →' : 'Next project →');
    if (!mobile.matches) entries[active].scrollIntoView({block:'nearest'});
  }
  const destination = catalog ? menu : articles[active];
  destination.focus({preventScroll:true});
  window.scrollTo(0, restore ? (history.state?.readerY || 0) : 0);
}
function savePosition() {
  if (previousHash === location.hash && history.state?.readerY !== window.scrollY) {
    history.replaceState({...history.state, readerY:window.scrollY}, '');
  }
}
function navigate(hash) {
  if (location.hash !== hash) {
    savePosition();
    history.pushState(null, '', hash);
  }
  route();
}
document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href]');
  if (anchor && !anchor.getAttribute('href').startsWith('#')) savePosition();
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
  if (link.hash !== '#index' && !articles.some(article => link.hash === '#' + article.id)) return;
  event.preventDefault();
  navigate(link.hash);
});
select('#prev').onclick = () => navigate('#' + articles[beside(-1)].id);
select('#next').onclick = () => navigate('#' + articles[beside(1)].id);
select('#top').onclick = () => {
  window.scrollTo(0, 0);
  articles[active].focus({preventScroll:true});
};
browse.onclick = () => showMenu(true);
select('#dismiss').onclick = dismiss;
document.addEventListener('keydown', event => {
  if (!isOpen()) return;
  if (event.key === 'Escape') dismiss();
  if (event.key === 'Tab') {
    const stops = [...menu.querySelectorAll('button,a[href]')].filter(el=>el.offsetWidth);
    const first = stops[0], last = stops.at(-1);
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }
});
history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => route(true));
window.addEventListener('hashchange', () => { if (previousHash !== location.hash) route(); });
mobile.addEventListener('change', () => {
  showMenu(false);
  if (!mobile.matches && active >= 0) {
    const y = window.scrollY;
    entries[active].scrollIntoView({block:'nearest'});
    window.scrollTo(0,y);
  }
});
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
const initialURL = location.href;
const initialPosition = history.state?.readerY;
route();
// Restore after the charts and process illustrations have acquired their height.
window.addEventListener('pageshow', event => {
  if (!event.persisted && initialURL === location.href && initialPosition != null) {
    window.scrollTo(0, initialPosition);
  }
  window.addEventListener('scrollend', savePosition);
}, {once:true});
