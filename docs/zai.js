/* All three links are bidirectional. The map is explanatory only. */
(() => {
  for (const root of document.querySelectorAll('[data-zai]')) {
    const parts = [
      ['phone', 'Phone', 'WeChat Mini Program', 'Choose a character in the Mini Program. It exchanges data with both the toy and Qiandai, the cloud model.'],
      ['toy', 'Smart toy', 'Embedded controller', 'The toy connects to your phone and Qiandai. It sends your question to the model and plays the reply aloud.'],
      ['cloud', 'Cloud LLM', 'Qiandai', 'Qiandai exchanges data with the phone and the toy. It answers your question in the voice of your chosen character.']
    ];
    const links = [
      ['phone toy', 24, 34.6, 37.1, 20.5],
      ['toy cloud', 62.9, 20.5, 76, 34.6],
      ['phone cloud', 27, 44, 70.5, 44]
    ];
    const art = {phone:'zai-phone.svg?v=studio1', toy:'zai-plush.webp?v=studio1', cloud:'zai-cloud.svg?v=studio1'};
    const arrow = (a,b) => {
      const len = Math.hypot(a,b);
      return `<path d="M1.6 -1.52 0 0 1.6 1.52 M0 0H${len} m-1.6 -1.52 1.6 1.52 -1.6 1.52"/>`;
    };
    root.innerHTML = `
      <div class="zz-head">
        <div class="zz-brand"><img src="zai-mark.svg?v=en1" alt="" width="48" height="48"><div><b>Super ZaiZai</b><span>Two-way connections</span></div></div>
      </div>
      <div class="zz-map" role="group" aria-label="The phone, toy and cloud language model each communicate with both of the others. Select a component to explore its role.">
        <svg class="zz-connections" viewBox="0 0 100 63" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          ${links.map(([pair,x,y,u,v])=>`<g data-pair="${pair}" transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">${arrow(u-x,v-y)}</g>`).join('')}
        </svg>
        ${parts.map(([id,name])=>`
          <button type="button" class="zz-node zz-${id}" aria-controls="zai-caption" aria-pressed="false">
            <i class="zz-illustration">
              <img alt="" src="${art[id]}" width="320" height="320" loading="lazy">
              ${id==='phone' ? `<img class="zz-portrait" alt="" src="${art.toy}" width="648" height="648" loading="lazy">` : ''}
            </i>
            <span>${name}</span>
          </button>`).join('')}
      </div>
      <div class="zz-caption" id="zai-caption">
        <div class="zz-answer" aria-live="polite" aria-atomic="true">
          <div><b>All three communicate both ways</b><span>Select the phone, toy or cloud model to see how it works with the other two.</span></div>
          ${parts.map(([id,name,label,copy])=>`<div aria-hidden="true"><b>${label}</b><span>${copy}</span></div>`).join('')}
        </div>
      </div>`;
    root.setAttribute('aria-label','Super ZaiZai · Two-way connections');
    root.dataset.stage='0';
    const nodes = [...root.querySelectorAll('.zz-node')];
    const answers = [...root.querySelectorAll('.zz-answer > div')];
    function select(step) {
      root.dataset.stage=String(step);
      nodes.forEach((node,i)=>node.setAttribute('aria-pressed',step===i+1));
      answers.forEach((desc,i)=>desc.setAttribute('aria-hidden',step!==i));
      for (const link of root.querySelectorAll('[data-pair]')) {
        link.classList.toggle('active',step>0 && link.dataset.pair.split(' ').includes(parts[step-1][0]));
      }
    }
    nodes.forEach((node,i)=>node.addEventListener('click',()=>{
      select(node.getAttribute('aria-pressed')==='true' ? 0 : i+1);
    }));
    root.querySelector('.zz-map').addEventListener('keydown',e=>{
      if(e.key==='Escape')select(0);
    });
  }
})();