/* A local walkthrough of the three parts of Super ZaiZai. No service or microphone access. */
(() => {
  const copy = {
      title: 'Super ZaiZai', brand: 'Conversational plush toy', label: 'Product diagram', parts: 'Explore the phone, the toy and the cloud model', next: 'Next', reset: 'Restart',
      nodes: ['Phone', 'Smart toy', 'Cloud AI'],
      lines: ['Role', 'Chat'],
      steps: [
        ['Choose a character', 'The user picks a character in the WeChat Mini Program. Our hardware lets a plush toy speak as that character.'],
        ['Ask the toy a question', 'The embedded controller inside the toy receives the question and sends the request to Qiandai, the cloud language model.'],
        ['Hear the reply in character', 'Qiandai generates a reply in character and sends it back to the toy, which speaks the answer aloud.']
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
            <img alt="" src="zai-${id}.svg?v=en1" width="320" height="320" loading="lazy"><span></span>
          </button>`).join('')}
        <div class="zz-connect zz-left" aria-hidden="true"><span></span><i></i></div>
        <div class="zz-connect zz-right" aria-hidden="true"><span></span><i></i></div>
      </div>
      <div class="zz-caption">
        <div class="zz-meter"><span class="zz-count"></span><div aria-hidden="true"><i></i><i></i><i></i></div></div>
        <div class="zz-answer" id="zai-caption" aria-live="polite" aria-atomic="true"><b></b><span></span></div>
        <button type="button" class="zz-next"><span></span> <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><path d="M2 10h15M10 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
      </div>`;
    const get = q => root.querySelector(q);
    const set = (q, value) => { get(q).textContent = value; };
    const nodes = [...root.querySelectorAll('.zz-node')];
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
      });
      set('.zz-count', '0' + (state + 1) + ' / 03');
      set('.zz-answer b', t.steps[state][0]);
      set('.zz-answer span', t.steps[state][1]);
      set('.zz-next span', state === 2 ? t.reset : t.next);
    }
    nodes.forEach((el, i) => el.addEventListener('click', () => { state = i; render(); }));
    get('.zz-next').addEventListener('click', () => { state = (state + 1) % 3; render(); });
    render();
  }
})();
