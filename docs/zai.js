/* A local walkthrough of the three parts of Super ZaiZai. No service or microphone access. */
(() => {
  const copy = {
      title: 'Super ZaiZai', brand: 'Conversational plush toy', label: 'Product diagram', parts: 'Explore the phone, the toy and the cloud model', next: 'Next', reset: 'Restart',
      nodes: ['Phone', 'Smart toy', 'Cloud AI'],
      lines: ['Role', 'Chat'],
      steps: [
        ['Choose a character', 'Pick a character in the WeChat Mini Program. The toy will speak and respond as that character.'],
        ['Ask the toy a question', 'When you speak, the controller inside the toy sends your question to Qiandai, a language model in the cloud.'],
        ['Hear the reply in character', 'Qiandai writes a reply in the character’s voice and sends it back to the toy. The toy reads it aloud.']
      ]
  };
  for (const root of document.querySelectorAll('[data-zai]')) {
    let state = 0;
    root.innerHTML = `
      <div class="zz-head">
        <div class="zz-brand"><img src="zai-mark.svg?v=en1" alt="" width="48" height="48"><div><b></b><span></span></div></div>
      </div>
      <div class="zz-map" role="group">
        ${['phone','toy','cloud'].map((id,i)=>`
          <button type="button" class="zz-node zz-${id}" aria-controls="zai-caption">
            <img alt="" src="${id==='toy'?'zai-plush.webp?v=moon1':'zai-'+id+'.svg?v=en1'}" width="320" height="320" loading="lazy">
            ${id==='toy' ? '<svg class="zz-board" aria-hidden="true" viewBox="-2 -2 86 82" fill="none"><rect width="82" height="73" rx="13" y="4" fill="#3f3558"/><rect width="82" height="72" rx="12" stroke="#fdf8ff" stroke-width="3" fill="#263f59"/><path d="M10 15h9l6 8h40l6-7M10 54h6l8-7h28l12 10h7M10 32h62M10 38h62" fill="none" stroke="#72cbcb" stroke-width="2"/><path d="M27 10v48m7-48v48m7-48v48m7-48v48m7-48v48M15 23h54M15 29h54M15 35h54M15 41h54M15 47h54" stroke="#ffd893" stroke-width="2.4"/><rect x="20" y="15" width="42" height="41" rx="5" fill="#101523" stroke="#6e85ab" stroke-width="2"/><g transform="translate(28 22) scale(0.3611111111111111)" fill="none" stroke="#ebedff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 63V35a31 31 0 0 1 62 0v28q0 10-10 0-6 10-14 0-7 10-14 0-7 10-14 0-10 10-10 0Z"/><circle cx="36" cy="27" r="8.8" stroke="none" fill="#ebedff"/><path d="M24 40q12 10 24 0" stroke-width="5"/></g><g fill="#f4d7a2"><circle cx="10" cy="10" r="3"/><circle cx="10" cy="61" r="3"/><circle cx="72" cy="10" r="3"/><circle cx="72" cy="61" r="3"/></g></svg>' : ''}<span></span>
          </button>`).join('')}
        <div class="zz-connect zz-left" aria-hidden="true"><span></span><i></i></div>
        <div class="zz-connect zz-right" aria-hidden="true"><span></span><i></i></div>
      </div>
      <div class="zz-caption">
        <div class="zz-meter"><span class="zz-count"></span><div aria-hidden="true"><i></i><i></i><i></i></div></div>
        <div class="zz-answer" id="zai-caption" aria-live="polite" aria-atomic="true">
          ${copy.steps.map(([title,text])=>`<div><b>${title}</b><span>${text}</span></div>`).join('')}
        </div>
        <button type="button" class="zz-next"><span></span> <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M2 10h15M10 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
      </div>`;
    const get = q => root.querySelector(q);
    const set = (q, value) => { get(q).textContent = value; };
    const nodes = [...root.querySelectorAll('.zz-node')];
    const answers = [...root.querySelectorAll('.zz-answer > div')];
    const meter = [...root.querySelectorAll('.zz-meter i')];
    function render() {
      const t = copy;
      root.dataset.stage = state;
      root.setAttribute('aria-label', t.title + ' · ' + t.label);
      set('.zz-brand b', t.title);
      set('.zz-brand span', t.brand);
      set('.zz-left span', t.lines[0]);
      set('.zz-right span', t.lines[1]);
      get('.zz-map').setAttribute('aria-label', t.parts);
      nodes.forEach((el, i) => {
        el.querySelector('span').textContent = t.nodes[i];
        el.setAttribute('aria-pressed', i === state);
        meter[i].classList.toggle('on', i === state);
        answers[i].setAttribute('aria-hidden', i !== state);
      });
      set('.zz-count', '0' + (state + 1) + ' / 03');
      set('.zz-next span', state === 2 ? t.reset : t.next);
    }
    nodes.forEach((el, i) => el.addEventListener('click', () => { state = i; render(); }));
    get('.zz-next').addEventListener('click', () => { state = (state + 1) % 3; render(); });
    render();
  }
})();
