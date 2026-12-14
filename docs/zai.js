/* A local walkthrough of the three parts of Super ZaiZai. No service or microphone access. */
(() => {
  const copy = {
    zh: {
      title: '超级崽崽', brand: 'SUPER ZaiZai', label: '产品示意图', parts: '选择手机、智能玩具或云端模型', next: '下一步', reset: '从头看',
      nodes: ['手机端', '玩具硬件', '千代大模型'],
      lines: ['角色', '对话'],
      steps: [
        ['在手机上选角色', '用户在微信小程序里挑选角色。接入我们自研的控制器后，毛绒玩具就能以这个角色的身份说话。'],
        ['对着玩具说话', '玩具里的嵌入式控制器接收用户的提问，把请求发给云端的千代大模型。'],
        ['云端生成回答，玩具开口说话', '千代大模型根据角色和问题生成回复，传回玩具。用户可以直接听到角色的回答。']
      ]
    },
    en: {
      title: 'Super ZaiZai', brand: '超级崽崽', label: 'Product diagram', parts: 'Explore the phone, the toy and the cloud model', next: 'Next', reset: 'Restart',
      nodes: ['Phone', 'Smart toy', 'Cloud AI'],
      lines: ['Role', 'Chat'],
      steps: [
        ['Choose a character on the phone', 'The user picks a character in the WeChat Mini Program. Our hardware lets a plush toy speak as that character.'],
        ['Ask the toy a question', 'The embedded controller inside the toy receives the question and sends the request to Qiandai, our language model in the cloud.'],
        ['The cloud answers through the toy', 'Qiandai generates a reply in character and sends it back to the toy, which speaks the answer aloud.']
      ]
    }
  };
  for (const root of document.querySelectorAll('[data-zai]')) {
    let state = 0;
    let language = new URLSearchParams(location.search).get('zai') === 'en' ? 'en' : 'zh';
    root.innerHTML = `
      <div class="zz-head">
        <div class="zz-brand"><img src="zai-mark.svg" alt="" width="48" height="48"><div><b></b><span></span></div></div>
        <div class="zz-lang" role="group" aria-label="图示语言 / Diagram language">
          <button type="button" lang="zh-CN" data-locale="zh">中文</button><button type="button" lang="en" data-locale="en">English</button>
        </div>
      </div>
      <div class="zz-map" role="group">
        ${['phone','toy','cloud'].map((id,i)=>`
          <button type="button" class="zz-node zz-${id}" aria-controls="zai-caption">
            <img alt="" src="zai-${id}.svg" width="320" height="320" loading="lazy"><span></span>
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
    const languages = [...root.querySelectorAll('[data-locale]')];
    const nodes = [...root.querySelectorAll('.zz-node')];
    const meter = [...root.querySelectorAll('.zz-meter i')];
    function render() {
      const t = copy[language];
      root.lang = language === 'zh' ? 'zh-CN' : 'en';
      root.dataset.stage = state;
      root.setAttribute('aria-label', t.title + ' · ' + t.label);
      set('.zz-brand b', t.title);
      set('.zz-brand span', t.brand);
      set('.zz-left span', t.lines[0]);
      set('.zz-right span', t.lines[1]);
      get('.zz-map').setAttribute('aria-label', t.parts);
      languages.forEach(el => el.setAttribute('aria-pressed', el.dataset.locale === language));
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
    languages.forEach(el => el.addEventListener('click', () => { language = el.dataset.locale; render(); }));
    nodes.forEach((el, i) => el.addEventListener('click', () => { state = i; render(); }));
    get('.zz-next').addEventListener('click', () => { state = (state + 1) % 3; render(); });
    render();
  }
})();
