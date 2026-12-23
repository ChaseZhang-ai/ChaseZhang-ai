(() => {
  'use strict';

  const dialog = document.getElementById('portfolio-search');
  if (typeof dialog.showModal !== 'function') return;

  const input = document.getElementById('portfolio-query');
  const list = dialog.querySelector('.search-results');
  const status = dialog.querySelector('.search-count');
  const menu = document.getElementById('portfolio-menu');
  const menuButton = document.querySelector('.header-menu');
  menuButton.hidden = false;
  menuButton.addEventListener('click', () => {
    menuButton.focus({preventScroll: true});
    menu.showModal();
  });

  const openers = document.querySelectorAll('[data-explore]');
  const mac = /Mac/.test(navigator.platform);
  for (const opener of openers) {
    opener.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
    opener.title = mac ? 'Search (⌘ K)' : 'Search (Ctrl K)';
    opener.hidden = false;
    opener.addEventListener('click', openSearch);
  }

  const paperEntries = Array.from(document.querySelectorAll('.paper-fold'), paper => {
    const title = paper.querySelector('.paper-question').textContent;
    const topic = paper.querySelector('.paper-topic').textContent.trim();
    const fullTitle = paper.querySelector('.paper-tools p[lang="en"]').textContent;
    const category = paper.closest('.subject').querySelector('h3').textContent;
    const result = paper.querySelector('.paper-result').textContent;
    return {
      id: paper.id,
      title,
      label: 'Paper · ' + category,
      category: normalize(category),
      keywords: [fullTitle, topic, result, paper.closest('.models') ? 'LLM language models AI' : 'GPU architecture hardware'].join(' ')
    };
  });

  const entries = [
    { id: 'education', title: 'Education', label: 'Section', keywords: 'CV CUFE New York University NYU Tandon computer science bridge Central University of Finance and Economics accounting Peking University PKU' },
    { id: 'highlights', title: 'Research in focus', label: 'Highlights', keywords: 'featured highlights' },
    { id: 'publications', title: 'My first-author research papers', label: 'Section', keywords: 'manuscripts publications GPU architecture LLM language models' },
    { id: 'selected', title: 'Engineering projects', label: 'Section', keywords: 'engineering demos systems portfolio' },
    { id: 'internship', title: 'agentEDA · Chip design and verification', label: 'Verda AI Lab', keywords: 'AI design internship hardware RTL simulation testbench SystemVerilog Cadence Xcelium' },
    { id: 'gpu', title: 'Interactive 3D GPU package', label: 'Computer architecture', keywords: 'chip model GPU Blackwell HBM interposer hardware Verda AI Lab' },
    { id: 'research', title: 'PKU-DAIR Lab · DynaMOPD', label: 'Experience', keywords: 'Peking University AI research distillation inference LLM language models' },
    { id: 'kernels', title: 'RSI-Kernel-Tune', label: 'Project', keywords: 'GPU engineering Triton attention GB300 Blackwell performance' },
    ...paperEntries,
    { id: 'zhulu', title: 'Zhulu AI', label: 'Startup', keywords: 'startups companies cofounder product video customer reviews Hunan Equity Exchange 310045HN' },
    { id: 'toys', title: 'Super ZaiZai', label: 'Startup', keywords: 'startups companies cofounder toys plush' },
    { id: 'iflytek', title: 'iFLYTEK (科大讯飞) investment', label: 'Super ZaiZai', keywords: 'startup funding RMB 1.5 million Jiegou Weilai' },
    { id: 'athletics', title: 'Athletics', label: 'Section', keywords: 'track field running sprint swimming sports medals photos gallery' },
    { id: 'track-story', title: 'My running story', label: 'Athletics', keywords: 'track and field story 1500 meters 1,500 race championship training one lap' },
    { id: 'about', title: 'About Chengzhu Zhang', label: 'Profile', keywords: 'contact email github bio' },
    { id: 'skills', title: 'Technical skills', label: 'About', keywords: 'CV programming Python C++ CUDA Triton' },
    { id: 'cv', title: 'Curriculum vitae', label: 'CV', keywords: 'resume download experience education publication skills' }
  ].map(entry => ({
    ...entry,
    heading: normalize(entry.title),
    index: normalize([entry.title, entry.label, entry.keywords].join(' '))
  }));
  const stopWords = new Set(['a', 'an', 'and', 'do', 'for', 'in', 'me', 'my', 'of', 'on', 'show', 'the', 'to', 'what', 'where', 'why', 'with']);

  function normalize(value) {
    return value.toLowerCase().replaceAll('科大讯飞', ' iflytek ').replaceAll('教育', ' education ')
      .replaceAll('跑步', ' running ').replaceAll('田径', ' athletics ').replaceAll('运动', ' athletics ').replaceAll('故事', ' story ')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function render() {
    const query = normalize(input.value);
    const tokens = query.split(' ').filter(token => token && !stopWords.has(token));
    const matches = tokens.length
      ? entries.filter(entry => tokens.every(token => token === 'ai' ? /\bai\b/.test(entry.index) : entry.index.includes(token)))
        .sort((a, b) => rank(b) - rank(a))
      : entries;

    function rank(entry) {
      return Number(entry.category === query) * 10 + Number(entry.heading.includes(query)) * 4 +
        tokens.filter(token => entry.heading.includes(token)).length;
    }

    status.textContent = !matches.length
      ? 'No matches. Try a paper title, topic, or project name.'
      : matches.length + (matches.length === 1 ? ' result' : ' results');

    list.replaceChildren(...matches.map(entry => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const label = document.createElement('span');
      const title = document.createElement('b');
      const arrow = document.createElement('span');
      link.href = '#' + entry.id;
      label.textContent = entry.label;
      title.textContent = entry.title;
      arrow.textContent = '↗';
      arrow.setAttribute('aria-hidden', 'true');
      link.append(label, title, arrow);
      item.append(link);
      return item;
    }));
    dialog.scrollTop = 0;
  }

  function openSearch(event) {
    event?.currentTarget.focus({preventScroll: true});
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
  }

  input.addEventListener('input', render);
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    dialog.close();
  });
  dialog.querySelector('.search-topics').addEventListener('click', event => {
    const chip = event.target.closest('[data-query]');
    if (!chip) return;
    input.value = chip.dataset.query;
    render();
    input.focus();
  });

  // Take the link through the site's normal routing so a result inside a
  // collapsed paper opens that paper and keeps reading history intact.
  input.addEventListener('keydown', event => {
    const first = list.querySelector('a');
    if (!first || !['ArrowDown', 'Enter'].includes(event.key) || event.isComposing) return;
    event.preventDefault();
    if (event.key === 'Enter') first.click();
    else first.focus();
  });

  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) ||
        event.altKey || event.shiftKey || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    openSearch();
  });
})();
