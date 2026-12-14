/* The same three buttons work during loading and without WebGL. */
(() => {
  for (const card of document.querySelectorAll('[data-zai]')) {
    const nodes=[...card.querySelectorAll('.zz-node')];
    const answers=[...card.querySelectorAll('.zz-answer > div')];
    const links=card.querySelectorAll('[data-pair]');
    card.querySelector('.zz-guide').hidden=false;
    function select(index){
      const part=nodes[index-1]?.dataset.part;
      card.dataset.stage=String(index);
      nodes.forEach((node,i)=>node.setAttribute('aria-pressed',i+1===index));
      answers.forEach((copy,i)=>copy.setAttribute('aria-hidden',i!==index));
      for(const edge of links){
        edge.classList.toggle('active',edge.dataset.pair.split(' ').includes(part));
      }
      card.dispatchEvent(new CustomEvent('zai-select',{detail:part}));
    }
    nodes.forEach((node,i)=>{
      node.disabled=false;
      node.addEventListener('click',()=>select(node.getAttribute('aria-pressed')==='true'?0:i+1));
    });
    card.addEventListener('keydown',e=>{
      if(e.key==='Escape')select(0);
    });
  }
})();
